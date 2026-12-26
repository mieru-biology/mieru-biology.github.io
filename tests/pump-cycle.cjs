// Run with node tests/pump-cycle.cjs from the repository root.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..', 'simulations', 'selective-permeability');
const math = Object.create(Math);
let seed = 73;
math.random = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
const PumpCycle = vm.runInNewContext(
  ['model.js','pump-cycle.js'].map(file => fs.readFileSync(path.join(root,file),'utf8'))
    .join('\n;\n')+'\n;PumpCycle', {Math:math}
);
const baseline = {naOut:18,naIn:9,kOut:6,kIn:18};
const sim = new PumpCycle(760,406);
let initial;

function checkState(){
  const {atp,cycles,naMoved,kMoved,gate} = sim;
  for(const n of [cycles,atp,naMoved,kMoved]) assert.ok(Number.isInteger(n)&&n>=0);
  assert.ok(gate>=-1 && gate<=1);
  // One exchange can be partly finished. Sodium leaves before potassium enters.
  assert.ok(cycles<=atp && atp<=cycles+1);
  assert.ok(3*cycles<=naMoved && naMoved<=3*atp);
  assert.ok(2*cycles<=kMoved && kMoved<=2*Math.floor(naMoved/3));
  const expected = {
    naOut:initial.naOut+naMoved, naIn:initial.naIn-naMoved,
    kOut:initial.kOut-kMoved, kIn:initial.kIn+kMoved
  };
  const actual = {naOut:0,naIn:0,kOut:0,kIn:0};
  for(const p of sim.particles){
    assert.ok(p.id==='na'||p.id==='k');
    assert.ok(p.side===-1||p.side===1);
    assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y));
    actual[p.id+(p.side===-1?'Out':'In')]++;
  }
  assert.deepEqual(actual,expected);
  assert.deepEqual({...sim.counts},expected);
}
function counters(cycles,atp,na,k){
  assert.deepEqual([sim.cycles,sim.atp,sim.naMoved,sim.kMoved],[cycles,atp,na,k]);
}
function reset(changes={},supply=true){
  initial={...baseline,...changes};
  sim.reset({...initial},supply);
  counters(0,0,0,0);
  checkState();
}
function run(seconds,hz=60,until=()=>false){
  for(let i=0;i<seconds*hz&&!until();i++){
    sim.step(1/hz);
    checkState();
  }
}

// Start with more Na outside and more K inside. Pump against both gradients.
for(const hz of [30,60,120]){
  reset();
  run(1,hz);
  sim.setSize(372,406);
  run(6,hz);
  sim.setSize(760,406);
  run(51,hz);
  counters(3,3,9,6);
  assert.equal(sim.blocked,'na');
  assert.deepEqual({...sim.counts},{naOut:27,naIn:0,kOut:0,kIn:24});
}
// Reversing the gradients must not reverse the ATP-driven cycle in this model.
reset({naOut:0,naIn:3,kOut:2,kIn:0});
run(20);
counters(1,1,3,2);

// Sodium must be available on the inside. Potassium is needed after Na release.
for(const naIn of [0,1,2]){
  reset({naIn});
  run(17);
  counters(0,0,0,0);
  assert.equal(sim.blocked,'na');
}
for(const kOut of [0,1]){
  reset({kOut});
  run(25);
  counters(0,1,3,0);
  assert.equal(sim.blocked,'k');
}
reset({naIn:0,naOut:0,kIn:0,kOut:0});
run(4);
counters(0,0,0,0);

// Removing ATP after phosphorylation must not undo or duplicate that reaction.
reset({},false);
run(18);
assert.equal(sim.blocked,'atp');
counters(0,0,0,0);
sim.supply=true;
run(18,60,()=>sim.atp===1);
assert.equal(sim.atp,1);
sim.supply=false;
run(24);
assert.equal(sim.blocked,'atp');
counters(1,1,3,2);
sim.supply=true;
run(42);
counters(3,3,9,6);
console.log('PASS: pump stoichiometry, ion balance, supply interruption, missing substrates, resize and frame rates');
