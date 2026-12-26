// Run with node tests/pump-channels.cjs from the repository root.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname,'..','simulations','selective-permeability');
const math = Object.create(Math);
let seed=137;
math.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
const PumpCycle=vm.runInNewContext(
  ['model.js','pump-cycle.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8'))
    .join('\n;\n')+'\n;PumpCycle',{Math:math}
);
const sim=new PumpCycle(760,438);
const baseline={naOut:18,naIn:9,kOut:6,kIn:18};
const depleted={naOut:24,naIn:0,kOut:0,kIn:24};
const all={pump:true,na:true,k:true};
let start,enabled;

function counters(){
  const {na,k}=sim.channels;
  return {pump:[sim.atp,sim.naMoved,sim.kMoved,sim.cycles],na:[na.up,na.down],k:[k.up,k.down]};
}
function balance(){
  const {na,k}=sim.channels;
  const outward=sim.naMoved+na.up-na.down, inward=sim.kMoved+k.down-k.up;
  const expected={naOut:start.naOut+outward,naIn:start.naIn-outward,
                  kOut:start.kOut-inward,kIn:start.kIn+inward};
  const actual={naOut:0,naIn:0,kOut:0,kIn:0};
  for(const p of sim.particles){
    assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y));
    assert.ok(p.side===-1||p.side===1);
    actual[p.id+(p.side===-1?'Out':'In')]++;
    if(p.trip){
      assert.ok(enabled[p.id]&&!p.bound);
      assert.equal(sim.channels[p.id].trip.p,p);
    }
  }
  assert.deepEqual(actual,expected);
  assert.deepEqual({...sim.counts},expected);
}
function reset(initial,supply,active){
  start={...initial};enabled={...active};
  sim.reset({...start},supply,{...enabled});
  assert.deepEqual({...sim.active},enabled);
  assert.ok(sim.particles.every(p=>!p.bound));
  assert.deepEqual(counters(),{pump:[0,0,0,0],na:[0,0],k:[0,0]});
  balance();
}
function toggle(route,on){
  const before=counters();
  sim.setActive(route,on);
  enabled[route]=on;
  assert.deepEqual({...sim.active},enabled);
  assert.deepEqual(counters(),before);
  if(route!=='pump'&&!on)assert.ok(!sim.channels[route].trip);
  balance();
}
function run(seconds,until=null){
  const before=counters();
  for(let t=0;t<seconds*60;t++){
    if(until&&until())return;
    sim.step(1/60);
    balance();
    const now=counters();
    for(const route of Object.keys(enabled)){
      if(!enabled[route])assert.deepEqual(now[route],before[route],route+' moved while disabled or absent');
    }
  }
  if(until)assert.ok(until(),'No event: '+until+' in phase '+sim.phase+' ('+sim.blocked+')');
}

// Removing a protein during passage returns the ion to its original side.
reset(depleted,true,{pump:false,na:false,k:false});
run(2);
for(const id of ['na','k']){
  toggle(id,true);
  run(60,()=>sim.channels[id].trip);
  const p=sim.channels[id].trip.p,side=p.side;
  toggle(id,false);run(4);
  assert.equal(p.side,side);
  assert.ok(!p.trip);
  toggle(id,true);
  run(60,()=>sim.channels[id].up+sim.channels[id].down>0);
  const {down,up}=sim.channels[id];
  assert.ok(id==='na'?down>up:up>down);
  toggle(id,false);
}

// With both source pools empty, channel flux can supply the stalled pump.
reset(depleted,true,{pump:true,na:false,k:false});
run(3);
assert.equal(sim.blocked,'na');
toggle('na',true);run(240,()=>sim.blocked==='k');
assert.equal(sim.blocked,'k');
assert.equal(sim.naMoved,3);
toggle('k',true);run(240,()=>sim.cycles>0);
assert.ok(sim.cycles>0 && sim.kMoved>=2);

// Even without ATP both passive pathways conduct.
reset(baseline,false,all);
run(120,()=>['na','k'].every(id=>sim.channels[id].up+sim.channels[id].down>0));
assert.deepEqual(counters().pump,[0,0,0,0]);
for(const id of ['na','k'])assert.ok(sim.channels[id].up+sim.channels[id].down>0);

// Pausing a phosphorylated pump must not cancel that cycle or freeze diffusion.
reset(baseline,true,all);
run(180,()=>sim.atp===1);
assert.equal(sim.atp,1);
toggle('pump',false);
const prior=counters();
sim.setSize(520,480);balance();
run(120,()=>['na','k'].every(id=>sim.channels[id].up+sim.channels[id].down>prior[id][0]+prior[id][1]));
for(const id of ['na','k'])assert.notDeepEqual(counters()[id],prior[id]);
toggle('na',false);sim.setSize(850,438);toggle('pump',true);
run(180,()=>sim.cycles===1);
assert.deepEqual(counters().pump,[1,3,2,1]);
toggle('k',false);toggle('na',true);run(5);
console.log('PASS: channel removal and reinsertion, independent transport, starvation recovery, ATP and ion balance');
