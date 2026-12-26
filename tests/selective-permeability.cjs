// Run with node tests/selective-permeability.cjs from the repository root.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..', 'simulations', 'selective-permeability');
const math = Object.create(Math);
let seed = 42;
math.random = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296;
const {Experiment, materials, proteins} = vm.runInNewContext(
  fs.readFileSync(path.join(root, 'model.js'), 'utf8')+'\n;({Experiment, materials, proteins})',
  {Math:math}
);
function simulate(id,kind,outside,inside,seconds,open=true){
  const sim=new Experiment(740,406);
  sim.reset(id,kind,outside,inside,open);
  for(let tick=0;tick<seconds*60;tick++){
    if(tick===60)sim.setSize(385,406);
    if(tick===360)sim.setSize(830,406);
    sim.step(1/60);
    if(tick%10) continue;
    assert.equal(sim.outside+sim.inside, outside+inside);
    assert.equal(sim.outside, outside-sim.down+sim.up);
    assert.equal(sim.inside, sim.particles.filter(p=>p.side===1).length);
    assert.equal(sim.down+sim.up,sim.simple+sim.assisted);
    for(const p of sim.particles){
      assert.ok(Number.isFinite(p.x+p.y));
      if(!p.trip)assert.ok(p.side*p.y>=sim.wall(p.x)-.001);
      if(p.trip?.protein){
        assert.equal(materials[id].via,kind);
        if(Math.abs(p.y)<55)assert.ok(Math.abs(p.x)<1.1);
        if(kind==='glut'&&Math.abs(sim.gate)<.98)assert.ok(Math.abs(p.y)<.01||Math.abs(p.y)>65);
      }else if(p.trip)assert.ok(materials[id].direct);
    }
  }
  return sim;
}
for(const id of Object.keys(materials)){
  for(const kind of Object.keys(proteins)){
    const sim=simulate(id,kind,24,6,24);
    assert.equal(sim.simple>0,materials[id].direct>0);
    assert.equal(sim.assisted>0,materials[id].via===kind);
    if(sim.assisted+sim.simple===0)assert.equal(sim.outside,24);
  }
  const kind=materials[id].via||'none';
  const zero=simulate(id,kind,0,0,4);
  assert.equal(zero.up+zero.down,0);
  const same=simulate(id,kind,15,15,70);
  assert.ok(same.down>0&&same.up>0);
  const inward=simulate(id,kind,30,0,15);
  const outward=simulate(id,kind,0,30,15);
  assert.ok(inward.down>inward.up && outward.up>outward.down);
}
for(const id of ['na','k']){
  const sim=simulate(id,id,30,0,6,false);
  assert.equal(sim.down+sim.up,0);
  sim.open=true;
  for(let t=0;t<50;t++)sim.step(1/60);
  assert.ok(sim.busy);
  sim.open=false;
  for(let t=0;t<300;t++)sim.step(1/60);
  assert.equal(sim.gate,0);
  assert.equal(sim.assisted,1);
}
console.log('PASS: 30 substance/protein pairings, particle counts, direction reversal, zero concentrations, bidirectional exchange and ion gating');
