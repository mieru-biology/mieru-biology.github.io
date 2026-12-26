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
const sim = new PumpCycle(760,438);
let initial, previous;
const captures = {na:0,k:0};

function checkState(checkCapture=false){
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
    // Compare against the previous free position, not a target on the pump.
    const old=previous.get(p);
    if(checkCapture && p.bound && !old.bound){
      assert.equal(old.side,p.id==='na'?1:-1);
      assert.equal(sim.phase,p.id==='na'?0:3);
      assert.ok(Math.abs(old.x)<61 && old.side*old.y>50 && old.side*old.y<125,
        p.id+' bound without visiting the mouth at ('+old.x+', '+old.y+')');
      captures[p.id]++;
    }
    old.bound=p.bound;old.side=p.side;old.x=p.x;old.y=p.y;
  }
  assert.deepEqual(actual,expected);
  assert.deepEqual({...sim.counts},expected);
  for(const a of sim.atps){
    assert.ok(Number.isFinite(a.x)&&Number.isFinite(a.y)&&Number.isFinite(a.vx)&&Number.isFinite(a.vy));
    assert.ok(a.y>46,'ATP entered the membrane or the extracellular compartment');
  }
}
function counters(cycles,atp,na,k){
  assert.deepEqual([sim.cycles,sim.atp,sim.naMoved,sim.kMoved],[cycles,atp,na,k]);
}
function reset(changes={},supply=true){
  initial={...baseline,...changes};
  sim.reset({...initial},supply);
  previous=new Map(sim.particles.map(p=>[p,{}]));
  assert.ok(sim.particles.every(p=>!p.bound),'ions were reserved before any encounter');
  assert.equal(sim.cargo.length,0);
  if(supply)assert.ok(sim.atps.length>=2);
  else assert.equal(sim.atps.length,0);
  counters(0,0,0,0);
  checkState();
}
// Wait for chemical events, never require them to occur on a particular frame.
function run(seconds,hz=60,until=null){
  for(let i=0;i<seconds*hz;i++){
    if(until && until())return;
    sim.step(1/hz);
    checkState(hz===60);
  }
  if(until)assert.ok(until(),'No event: '+until+' in phase '+sim.phase+' ('+sim.blocked+')');
}

// Even with the pump stopped both populations must diffuse within the cytoplasm.
reset();
sim.setActive('pump',false);
const wanderers=[...sim.atps,...sim.particles.filter(p=>p.side===1&&p.id==='na')];
const positions=wanderers.map(p=>[p.x,p.y]);
run(2);
wanderers.forEach((p,i)=>{
  const [x,y]=positions[i];
  assert.ok(p.x!==x && p.y!==y,'a free molecule stayed fixed');
});
assert.ok(sim.particles.every(p=>!p.bound));
counters(0,0,0,0);

// Pump against both gradients. Changing the viewport or frame rate may
// change encounter times, but must not change balance or stoichiometry.
for(const hz of [30,60,120]){
  reset();
  run(.3,hz);
  sim.setSize(520,480);checkState();
  run(2,hz);
  sim.setSize(760,438);checkState();
  run(180,hz,()=>sim.cycles===1);
  counters(1,1,3,2);
  if(hz===60){
    run(480,hz,()=>sim.blocked==='na');
    counters(3,3,9,6);
    assert.deepEqual({...sim.counts},{naOut:27,naIn:0,kOut:0,kIn:24});
  }
}
assert.deepEqual(captures,{na:9,k:6});
// Reversing the gradients must not reverse the ATP-driven cycle in this model.
reset({naOut:0,naIn:3,kOut:2,kIn:0});
run(300,60,()=>sim.cycles===1);
counters(1,1,3,2);

// A partially filled pump keeps the ions it has encountered. It must still
// wait for the missing substrate rather than start an incomplete exchange.
for(const naIn of [0,1,2]){
  reset({naIn,naOut:4,kOut:2,kIn:3});
  run(300,60,()=>sim.blocked==='na');
  run(1);
  counters(0,0,0,0);
  assert.equal(sim.blocked,'na');
  assert.equal(sim.particles.filter(p=>p.bound&&p.id==='na').length,naIn);
}
for(const kOut of [0,1]){
  reset({kOut});
  run(300,60,()=>sim.blocked==='k');
  run(1);
  counters(0,1,3,0);
  assert.equal(sim.particles.filter(p=>p.bound&&p.id==='k').length,kOut);
}
reset({naIn:0,naOut:0,kIn:0,kOut:0});
run(2);
counters(0,0,0,0);

// Removing ATP after phosphorylation must not undo or duplicate that reaction.
reset({},false);
run(180,60,()=>sim.blocked==='atp');
counters(0,0,0,0);
sim.supply=true;
run(180,60,()=>sim.atp===1);
sim.supply=false;
run(240,60,()=>sim.blocked==='atp');
assert.equal(sim.atps.length,0);
counters(1,1,3,2);
sim.supply=true;
run(480,60,()=>sim.cycles===3);
counters(3,3,9,6);
console.log('PASS: local thermal capture, cytoplasmic ATP, stoichiometry, ion balance, supply, resize and frame rates');
