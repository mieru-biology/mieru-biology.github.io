// Distances in nm. Only the indicated protein surfaces derive from PDB data.
// Arrangements, colour, cutaways, envelope, fibres and nucleic acids are illustrations.
window.virusSurfaceModel=function(T,kind,part){
 const {sin,cos,sqrt,PI}=Math,tau=2*PI;
 const V=(...a)=>new T.Vector3(...a),Y=V(0,1,0),Q=()=>new T.Quaternion();
 const root=new T.Group(),marks=[],palette=new Map();
 const clip=part==='section',interior=part==='core',flu=kind==='flu';
 const colours={ha:0xf78272,na:0x4099d4,m2:0x9b67b6,lipid:0x55bcab,mat:0xe6b46d,np:0x9270c5,rna:0xffbe5e,
  shell:0x7dbad9,base:0x317397,fiber:0xee8c50,dna:0x9657b4,core:0x64b7ac};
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
 // Simplified lipid cross section with two concentric lines of head groups.
 function envelope(){
  const from=clip?PI:0,extent=clip?PI:tau;
  for(const [r,c] of [[44,colours.lipid],[40.3,0x81d6c1],[38.4,0xc99760]]){
   mesh(new T.SphereGeometry(r,72,56,from,extent),c);
  }
  if(!clip)return;
  mesh(new T.RingGeometry(40,44,150),0xf7cd82);
  mesh(new T.RingGeometry(38,40.2,150),0xab7245);
  for(let i=0;i<146;i++){
   const a=i*tau/146;
   for(const r of [44,40.35])bead(V(r*cos(a),r*sin(a),0),0x56bbae,.86);
   if(i%2===0)bead(V(38*cos(a),38*sin(a),-.6),colours.mat,1.49);
  }
  mark('脂質二重層',V(41,10,0),false,.38,'#197868');
  mark('M1',V(-34,-17,0),true,.71,'#935824');
 }
 function spikes(){
  const ha=[],na=[],stems=[],m2=[],haPins=[],naPins=[];
  const sites=287;
  // Assign unlike spikes independently of the spiral used for even spacing.
  const score=i=>Math.sin((i+7)*357.2651)*42131%1;
  const naIds=new Set(Array.from({length:sites},(_,i)=>i).filter(i=>i%41!==23)
   .sort((a,b)=>score(a)-score(b)).slice(0,40));
  for(let i=0;i<sites;i++){
   const z=1-(2*i+1)/sites,r=sqrt(1-z*z),a=i*2.3999632,
    dir=V(r*cos(a),r*sin(a),z);
   if(clip&&z>0)continue;
   const q=Q().setFromUnitVectors(Y,dir).multiply(Q().setFromAxisAngle(Y,(i*1.337)%tau));
   const pos=s=>dir.clone().multiplyScalar(s);
   if(i%41===23){
    for(let j=0;j<4;j++){
     const t=j*PI/2;
     m2.push(pose(V(.78*cos(t),0,.78*sin(t)).applyQuaternion(q).add(pos(44)),q));
    }
   }else if(naIds.has(i)){
    na.push(pose(pos(54),q));naPins.push(pos(58));
    stems.push(pose(pos(49.1),q));
   }else{
    ha.push(pose(pos(43.8),q));haPins.push(pos(55));
   }
  }
  instances(fluSurface(T,'ha'),colours.ha,ha);
  instances(fluSurface(T,'na'),colours.na,na);
  instances(new T.CylinderGeometry(1.12,1,12,9),0x3481b7,stems);
  instances(new T.CylinderGeometry(.61,.68,6,7),colours.m2,m2);
  mark('HA',haPins,true,.25,'#b94e43');
  mark('NA',naPins,false,clip?.75:.64,'#216692');
 }
 function rna(){
  // Eight hairpin-like RNPs of differing lengths. The open ends are shown in
  // one plane to make the central segment and its seven neighbours legible.
  const lens=[45,37,41,39,33,29,25,55],pins=[];
  let rnaLabel;
  for(let i=0;i<8;i++){
   const n=i===7?0:16.4,a=tau*i/7+.17;
   const len=lens[i],cx=n*cos(a),cz=n*sin(a),y0=22+(i===7?6:0);
   const arm=(t,j)=>{
    const th=t*len*.32+i*1.32+j*PI;
    return V(cx+2.86*cos(th)+1.2*sin(i+t*3),y0-len*t,cz+2.86*sin(th)+.75*cos(t*6+i));
   };
   const pts=[];
   for(let j=0;j<2;j++)for(let k=0;k<=50;k++){
    const t=j?1-k/50:k/50;
    pts.push(arm(t,j));
    if(k%5===0){
     const b=arm(t,j),u=V(cx,b.y,cz).sub(b);b.addScaledVector(u,.36);
     bead(b,i===7?0x7050a4:colours.np,2.3,2.55,2.38);
    }
   }
   tube(pts,.76,colours.rna);
   if(i===0)rnaLabel=pts[8];
   for(let k=0;k<3;k++)bead(V(cx+1.8*cos(k*tau/3),y0+1.25,cz+1.8*sin(k*tau/3)),0x455987,2.32);
   pins.push(V(cx,y0-7,cz));
  }
  if(interior){
   root.rotation.x=1.51;
   mark('RNP',pins,true,.39,'#694898');
   mark('RNA',rnaLabel,false,.62,'#986415');
  }else mark('RNP',pins,true,.41,'#694898');
 }
 function spikeDetail(which){
  const na=which==='na',y=na?10:0;
  span=na?20:18;
  const m=mesh(fluSurface(T,which,true),colours[which]);
  m.position.y=y-(na?8:7);
  if(na){
   for(let k=0;k<4;k++){
    const a=k*PI/2;
    const pts=Array.from({length:28},(_,j)=>V(.72*cos(a+j*.072),-8+j*.409,.72*sin(a+j*.072)));
    tube(pts,.57,0x449bd3);
   }
   mark('頭部',V(1,4,1),false,.32,'#25698d');mark('柄（模式）',V(0,-4,1),true,.72,'#25698d');
  }else{
   mark('頭部',V(1,3.6,1),true,.27,'#b94e43');mark('茎部',V(0,-4,1),false,.71,'#b94e43');
  }
  root.rotation.set(.28,-.48,-.18);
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
 if(flu){
  if(part==='ha'||part==='na')spikeDetail(part);
  else if(interior){span=76;rna()}
  else {envelope();spikes();if(clip)rna()}
 }else if(interior){span=58;addDNA()}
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
