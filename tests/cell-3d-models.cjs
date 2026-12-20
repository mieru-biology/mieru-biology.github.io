const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const T=require('../simulations/dna-atlas/three.min.js');
(async()=>{
 for(const [type,factory,count] of [['animal','buildAnimal',16],['plant','buildPlant',18],['bacteria','buildBacteria',11]]){
  const module=await import(pathToFileURL(path.join(__dirname,'../simulations/cell-3d/models',type+'.js')));
  const model=module[factory](T),keys=model.parts.map(p=>p.id),ribosomes=[],centrioles=[];
  assert.equal(keys.length,count);assert.equal(new Set(keys).size,count);
  const size=new T.Box3().setFromObject(model.group).getSize(new T.Vector3());
  assert.ok(size.x>5&&size.y>3&&size.z>3,'The model has real three-dimensional depth');
  for(const p of model.parts){assert.ok(p.name&&p.description);assert.ok(p.anchor.length===3&&p.anchor.every(Number.isFinite));}
  model.group.traverse(object=>{
   if(object.userData.subunits===2||object.userData.subunitCount===2)ribosomes.push(object);
   if(object.userData.microtubule)centrioles.push(object);
   if(object.isMesh){const p=object.geometry.attributes.position;assert.ok(p?.count>2);for(let i=0;i<p.array.length;i++)assert.ok(Number.isFinite(p.array[i]),type+' finite vertex');}
  });
  assert.ok(ribosomes.length>=30,'Separate ribosomes are represented');for(const rib of ribosomes)assert.equal(rib.children.filter(c=>c.isMesh).length,2,'Each ribosome has a large and a small subunit');
  if(type==='animal'){
   for(const id of ['pore','chrom','micro','actin','inter','cyto'])assert.ok(keys.includes(id));
   assert.ok(model.metrics.nuclearPores>0 && model.metrics.smoothERConnections>0);
   assert.ok(model.group.getObjectByName('mitochondrion-3').getObjectByName('mtDNA'));
   assert.equal(centrioles.length,54);const triplets=new Map();for(const m of centrioles){assert.equal(m.userData.hollow,true);const k=m.userData.centriole+'/'+m.userData.triplet;if(!triplets.has(k))triplets.set(k,new Set());triplets.get(k).add(m.userData.microtubule);}
   assert.equal(triplets.size,18);for(const members of triplets.values())assert.deepEqual([...members].sort(),['A','B','C']);assert.equal(model.metrics.cartwheels,0);
  }
  if(type==='plant'){assert.equal(centrioles.length,0);assert.ok(keys.includes('chl')&&keys.includes('vac'));assert.equal(model.metrics.chloroplastCount,5);assert.ok(keys.includes('pd')&&keys.includes('perox'));assert.ok(model.group.getObjectByName('tonoplast'));}
  if(type==='bacteria'){assert.ok(!keys.includes('nuc')&&!keys.includes('mito')&&!keys.includes('rer'));assert.equal(model.metrics.piliCount,32);assert.equal(model.metrics.flagellaCount,2);
   const positive=module[factory](T,'positive');
   assert.equal(positive.parts.length,9);
   for(const id of ['outer','peri']){assert.ok(keys.includes(id));assert.ok(!positive.parts.some(p=>p.id===id));}
   assert.equal(model.metrics.plasmidLoopCount,2);
  }
  if(type!=='animal'){
   const load=name=>import(pathToFileURL(path.join(__dirname,'../simulations/cell-3d',name+'.js')));
   const {paths}=await load('study'),common=await load('detail'),specific=await load(type+'-detail');
   for(const [first,...rest] of Object.values(paths[type])){
    assert.ok(keys.includes(first));
    for(const id of rest){
     const detail=specific.details[id]?specific:common;
     assert.ok(detail.details[id]?.description,id);
     assert.ok(detail.buildDetail(T,id).group.children.length,id);
    }
   }
   const motion=await load(type+'-motion');
   assert.equal(motion.processes.length,type==='plant'?6:7);
   for(const {id,steps} of motion.processes){
    const {group,update}=motion.createMotion(T,id);
    assert.ok(group.children.length);
    for(const t of [0,...steps.map(s=>s.at),1,.35,0]){
     update(t,.9);group.updateMatrixWorld(true);
     group.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),id));
    }
   }
  }
  console.log(type+': '+keys.length+' structures; '+ribosomes.length+' paired ribosomes; depth '+size.z.toFixed(2));
 }
})().catch(error=>{console.error(error);process.exit(1);});
