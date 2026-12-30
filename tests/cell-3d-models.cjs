const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const T=require('../simulations/dna-atlas/three.min.js');
(async()=>{
 for(const [type,factory,count] of [['animal','buildAnimal',17],['plant','buildPlant',18],['bacteria','buildBacteria',12],['arch','buildArch',5],['yeast','buildYeast',11]]){
  const microbe=['arch','yeast'].includes(type);
  const module=await import(pathToFileURL(path.join(__dirname,'../simulations/cell-3d/models',(microbe?'microbes':type)+'.js')));
  const model=module[factory](T),keys=model.parts.map(p=>p.id),ribosomes=[],centrioles=[];
  assert.equal(keys.length,count);assert.equal(new Set(keys).size,count);
  const size=new T.Box3().setFromObject(model.group).getSize(new T.Vector3());
  assert.ok(size.x>5&&size.y>3&&size.z>(type==='arch'?1:3),'The model has real three-dimensional depth');
  for(const p of model.parts){assert.ok(p.name&&p.description);assert.ok(p.anchor.length===3&&p.anchor.every(Number.isFinite));}
  model.group.traverse(object=>{
   if(object.userData.subunits===2||object.userData.subunitCount===2)ribosomes.push(object);
   if(object.userData.microtubule)centrioles.push(object);
   if(object.isMesh){const p=object.geometry.attributes.position;assert.ok(p?.count>2);for(let i=0;i<p.array.length;i++)assert.ok(Number.isFinite(p.array[i]),type+' finite vertex');}
  });
  assert.ok(ribosomes.length>=30,'Separate ribosomes are represented');for(const rib of ribosomes)assert.equal(rib.children.filter(c=>c.isMesh).length,2,'Each ribosome has a large and a small subunit');
  if(type==='animal'||type==='plant'){
   assert.ok(model.group.getObjectByName('pore-unit').getObjectByName('basket-ring'));
   const mito=model.group.getObjectByName(type==='animal'?'mitochondrion-3':'mitochondrion-1');
   assert.ok(mito.getObjectByName('inner-membrane'));
   assert.ok(mito.userData.labels.some(([name,point])=>name==='クリステ'&&point.every(Number.isFinite)));
  }
  if(type==='animal'){
   for(const id of ['pore','chrom','micro','actin','inter','cyto'])assert.ok(keys.includes(id));
   assert.ok(model.metrics.nuclearPores>0 && model.metrics.smoothERConnections>0);
   assert.ok(model.group.getObjectByName('mitochondrion-3').getObjectByName('mtDNA'));
   assert.equal(centrioles.length,54);const triplets=new Map();for(const m of centrioles){assert.equal(m.userData.hollow,true);const k=m.userData.centriole+'/'+m.userData.triplet;if(!triplets.has(k))triplets.set(k,new Set());triplets.get(k).add(m.userData.microtubule);}
   assert.equal(triplets.size,18);for(const members of triplets.values())assert.deepEqual([...members].sort(),['A','B','C']);assert.equal(model.metrics.cartwheels,0);
  }
  if(type==='plant'){assert.equal(centrioles.length,0);assert.ok(keys.includes('chl')&&keys.includes('vac'));assert.equal(model.metrics.chloroplastCount,5);assert.ok(keys.includes('pd')&&keys.includes('perox'));assert.ok(model.group.getObjectByName('tonoplast'));}
  if(type==='bacteria'){assert.ok(!keys.includes('nuc')&&!keys.includes('mito')&&!keys.includes('rer'));assert.equal(model.metrics.piliCount,32);
   const positive=module[factory](T,'positive');
   assert.equal(positive.parts.length,10);
   const common=['pili','pg','mem','plasmid','flag','rib','dna','cyto','capsule','motor'];
   for(const cell of [model,positive]){
    const ids=cell.parts.map(p=>p.id);
    for(const id of common)assert.ok(ids.includes(id),id);
    assert.equal(cell.metrics.flagPattern,'distributed');
    assert.equal(cell.metrics.flagellaCount,6);
    const roots=new Set();
    for(let i=1;i<=6;i++){
     const base=cell.group.getObjectByName('motor-'+i);
     const tail=cell.group.getObjectByName('flagellum-'+i);
     const hook=tail.getObjectByName('curved-hook').geometry.parameters.path;
     const filament=tail.getObjectByName('long-helical-flagellum-'+i);
     const root=new T.Vector3(0,1.73,0).applyMatrix4(base.matrixWorld);
     assert.ok(root.z<=.25,'Motor axis stays on the retained side of the cut');
     assert.ok(root.distanceTo(new T.Vector3(...filament.userData.attachment))<1e-5);
     assert.ok(hook.getPoint(1).distanceTo(filament.geometry.parameters.path.getPoint(0))<1e-5);
     roots.add(root.toArray().map(v=>v.toFixed(2)).join(','));
    }
    assert.equal(roots.size,6);
    const motor=cell.group.getObjectByName('motor-1');
    for(const component of ['rotor','stator','drive-shaft'])assert.ok(motor.getObjectByName(component),component);
    assert.equal(!!motor.getObjectByName('basal-ring-L'),cell===model);
   }
   for(const id of ['outer','peri']){assert.ok(keys.includes(id));assert.ok(!positive.parts.some(p=>p.id===id));}
   assert.equal(model.metrics.plasmidLoopCount,2);
  }
  if(microbe){
   assert.ok(keys.includes('mem')&&keys.includes('rib'));
   assert.equal(keys.includes('nuc'),type==='yeast');
   assert.ok(type==='arch'?model.metrics.hexamers>100:model.metrics.scars===3);
   if(type==='arch')assert.ok(model.metrics.pentamers>0);
   if(type==='yeast'){
    assert.ok(model.metrics.nuclearPores>0&&model.group.getObjectByName('yeast-nucleolus'));
    assert.equal(model.parts.find(p=>p.id==='bud').name,'芽');
    assert.equal(model.parts.find(p=>p.id==='scar').name,'出芽痕');
   }
   const {processes,createMotion}=await import(pathToFileURL(path.join(__dirname,'../simulations/cell-3d/five-motion.js')));
   const p=processes.find(item=>item.cell===type);
   const {group,update}=createMotion(T,p.id);
   for(const t of [0,...p.steps.map(s=>s.at),1,.2,0]){
    update(t);group.updateMatrixWorld(true);
    group.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),p.id));
   }
  }else if(type!=='animal'){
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
   const catalogue=await load(type==='plant'?'botany':'microbes');
   assert.equal(Object.keys(catalogue.details).length,type==='plant'?4:6);
   for(const [id,data] of Object.entries(catalogue.details)){
    const {group,labels}=catalogue.buildDetail(T,id);
    assert.ok(data.nmPerUnit>0 && data.description && group.children.length);
    assert.ok(labels.every(({anchor})=>anchor.length===3&&anchor.every(Number.isFinite)),id);
   }
   if(type==='plant'){
    assert.ok(model.group.getObjectByName('sap'));
    assert.ok(model.group.getObjectByName('transvacuolar-strand'));
    const {osmoState}=await load('plant-motion');
    assert.ok(osmoState(.5,1).volume<1);
    assert.equal(osmoState(.5,.5).volume,1);
    assert.ok(osmoState(1,1).pressure>0);
   }else{
    const custom=module[factory](T,'negative',{flagCount:4,flagPattern:'bipolar',conjugative:true});
    assert.equal(custom.metrics.flagellaCount,4);assert.ok(custom.parts.some(p=>p.id==='sexPilus'));
    const basal=specific.buildDetail(T,'basal').group;
    for(const c of ['回転子','固定子','回転軸','フック','繊維'])assert.ok(basal.children.some(o=>o.userData.component===c));
   }
   const modules=[await load(type+'-motion')];
   if(type==='bacteria')modules.push(await load('microbe-motion'));
   const ids=modules.flatMap(m=>m.processes.map(p=>p.id));
   assert.deepEqual(ids,type==='plant'?
    ['plasmolysis','streaming','chloroplast','photosynthesis','plate','plasmodesmata','stomata','calvin']:
    ['fission','flagellar','taxis','coupled','conjugation','respiration','osmosis','gramStain','growth','spore']);
   for(const motion of modules)for(const {id,steps} of motion.processes){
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
