// Distances in nm. Only the indicated protein surfaces derive from PDB data.
// Arrangements, colour, cutaways, envelope, fibres and nucleic acids are illustrations.
window.virusSurfaceModel=function(T,kind,part,view){
 if(kind==='flu')return fluParticle(T,part,view);
 const {sin,cos,sqrt,PI}=Math,tau=2*PI;
 const V=(...a)=>new T.Vector3(...a),Y=V(0,1,0),Q=()=>new T.Quaternion();
 const root=new T.Group(),marks=[],palette=new Map();
 const clip=part==='section',interior=part==='core';
 const colours={shell:0x7dbad9,base:0x317397,fiber:0xee8c50,dna:0x9657b4,core:0x64b7ac};
 let span=132;
 function mat(c,vc=false){
  const key=c+':'+vc;
  if(!palette.has(key))palette.set(key,new T.MeshStandardMaterial({color:c,vertexColors:vc,roughness:.59,metalness:.03,side:T.DoubleSide}));
  return palette.get(key);
 }
 function mesh(g,c){
  const m=new T.Mesh(g,mat(c,!!g.attributes.color));root.add(m);return m
 }
 function instances(geo,color,transforms){
  const m=new T.InstancedMesh(geo,mat(color,!!geo.attributes.color),transforms.length);
  transforms.forEach((q,i)=>m.setMatrixAt(i,q));root.add(m);return m;
 }
 function pose(p,q=Q(),s=V(1,1,1)){return new T.Matrix4().compose(p,q,s)}
 const beads=new Map();
 function bead(p,c,r,ry=r,rz=r,q){
  if(!beads.has(c))beads.set(c,[]);
  beads.get(c).push(pose(p,q,V(r,ry,rz)));
 }
 function tube(pts,r,c,resolution=pts.length){
  return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),resolution,r,8,false),c);
 }
 function mark(text,anchors,left,height,c){
  marks.push({text,anchors:Array.isArray(anchors)?anchors:[anchors],left,height,c})
 }
 function addFibre(p){
  const d=p.clone().normalize(),q=Q().setFromUnitVectors(Y,d);
  for(let k=0;k<3;k++){
   const a=tau*k/3;
   const pts=Array.from({length:57},(_,j)=>{
    const t=j/56,b=a+t*tau*1.6;
    return V(.98*cos(b),-1.2+34*t,.98*sin(b)).applyQuaternion(q).add(p);
   });
   tube(pts,.66,k===0?0xd27240:colours.fiber);
   bead(V(1.6*cos(a),33.3,1.6*sin(a)).applyQuaternion(q).add(p),colours.fiber,2.12,3.2,2.1,q);
  }
  return p.clone().addScaledVector(d,33);
 }
 function adenoShell(){
  const isolated=part==='hexon'||part==='penton';
  const {units,vertices}=isolated?makeAdenoDetail(T):makeAdenoCapsid(T),shellPins=[],pentonPins=[],fibPins=[];
  units.forEach((unit,i)=>{
   const penton=unit.name==='penton',color=penton?colours.base:[0x79b7d5,0x7fbdde,0x8fc8df,0x83bbd9][i];
   if(isolated){
    if(unit.name!==part){unit.geometry.dispose();return}
    const m=mesh(unit.geometry,penton?0x438cba:0x8bc7e1);
    m.position.copy(unit.center).negate();root.quaternion.setFromUnitVectors(unit.center.clone().normalize(),V(.05,.22,.97).normalize());
    span=15.2;return;
   }
   const transforms=[];
   for(const matrix of unit.matrices){
    const c=unit.center.clone().applyMatrix4(matrix);
    if(clip&&c.z>11)continue;
    transforms.push(matrix);
    (penton?pentonPins:shellPins).push(c.clone().multiplyScalar(1.07));
   }
   instances(unit.geometry,color,transforms);
  });
  if(isolated)return;
  if(part!=='capsid'){
   vertices.forEach(p=>{
    if(!clip||p.z<=11)fibPins.push(addFibre(p));
   });
   mark('ファイバー',fibPins,false,.24,'#b85928');
  }
  mark('ヘキソン',shellPins,true,.32,'#286a86');
  mark('ペントン基部',pentonPins,false,.7,'#245975');
  if(clip)root.rotation.set(.13,-.085,.21);
  else root.quaternion.setFromUnitVectors(vertices[0].clone().normalize(),V(.085,.12,.99).normalize());
 }
 function addDNA(){
  // A short illustrative duplex, folded within the core. Not to genomic scale.
  const at=t=>{
   const a=t*14.7*tau,b=t*5.6*tau;
   const r=17.4+4.85*cos(3*b);
   return V(r*cos(a),15.3*sin(b)+3*cos(a*2),r*sin(a));
  };
  const left=[],right=[],pins=[];
  for(let i=0;i<=1520;i++){
   const t=i/1520,p=at(t),u=at(t+.0002).sub(at(t-.0002)).normalize();
   const x=V().crossVectors(Y,u).normalize(),z=V().crossVectors(u,x);
   const e=60*tau*t,delta=x.multiplyScalar(1.05*cos(e)).addScaledVector(z,1.05*sin(e));
   left.push(p.clone().add(delta));right.push(p.clone().sub(delta));
   if(i%5===0)bead(p,0xe8ca9a,.48,.48,1.05,Q().setFromUnitVectors(V(0,0,1),delta.clone().normalize()));
   if(i%20===0)pins.push(p);
   if(i%16===0){
    const q=p.clone().multiplyScalar(.88);
    bead(q,colours.core,2.16,2.27,2.4);
   }
  }
  tube(left,.66,0x7f57b3);tube(right,.66,0xbc86cd);
  mark('二本鎖DNA',pins,true,.67,'#71469c');
 }
 if(interior){span=58;addDNA()}
 else {span=part==='capsid'?101:163;adenoShell();if(clip)addDNA()}
 if(beads.size){
  const g=new T.SphereGeometry(1,12,9);
  for(const [c,items] of beads)instances(g,c,items);
 }
 const pivot=new T.Group();pivot.add(root);
 return {pivot,root,span,marks,dispose(){
  const used=new Set();
  root.traverse(o=>{if(o.geometry)used.add(o.geometry);if(o.isInstancedMesh)used.add(o)});
  used.forEach(o=>o.dispose());palette.forEach(m=>m.dispose());
 }};
};
