// All lengths are in nm. The fiber shaft and the folded genome are schematic.
window.virusSurfaceModel=function(T,kind,part,view){
 if(kind==='flu')return fluParticle(T,part,view);
 const {sin,cos,PI}=Math,tau=2*PI;
 const V=(...a)=>new T.Vector3(...a),Y=V(0,1,0),Q=()=>new T.Quaternion();
 const root=new T.Group(),pivot=new T.Group(),marks=[],palette=new Map();
 const nearVertex=view==='vertex';
 const movingMeshes=[];
 const cut=part==='section',shell=cut||part==='whole'||part==='capsid';
 const ink={hex:'#84e4ff',pent:'#b3baff',fiber:'#ffbd75',dna:'#deb3ff',core:'#70ebca',pair:'#ffdf93'};
 pivot.add(root);
 let span=158;
 function mat(c,vc=false){
  const key=c+':'+vc;
  if(palette.has(key))return palette.get(key);
  const m=new T.MeshStandardMaterial({color:c,vertexColors:vc,roughness:.62,metalness:.035,side:T.DoubleSide});
  // A soft gradient across the shell makes its facets legible even at small sizes.
  if(shell||part==='core'&&view!=='duplex')m.onBeforeCompile=shader=>{
   shader.vertexShader='varying float relief;\n'+shader.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\nvec3 pos=vec3(mvPosition.xy,mvPosition.z-modelViewMatrix[3].z);\nrelief=mix(.43,1.23,smoothstep(-40.,41.,dot(pos,vec3(-.46,.73,.48))));');
   if(part==='core')shader.vertexShader=shader.vertexShader.replace('-40.,41.', '-24.,25.');
   shader.fragmentShader='varying float relief;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=relief;\n#include <opaque_fragment>');
  };
  if(part==='core'&&view!=='duplex')m.customProgramCacheKey=()=> 'adeno-core';
  palette.set(key,m);return m;
 }
 function mesh(g,c=0xffffff,p=V()){
  const m=new T.Mesh(g,mat(c,!!g.attributes.color));root.add(m);m.position.copy(p);return m;
 }
 function instances(geo,color,transforms){
  const m=new T.InstancedMesh(geo,mat(color,!!geo.attributes.color),transforms.length);
  transforms.forEach((q,i)=>m.setMatrixAt(i,q));root.add(m);return m;
 }
 function pose(p,q=Q(),s=V(1,1,1)){return new T.Matrix4().compose(p,q,s)}
 function rod(a,b,r){
  const v=b.clone().sub(a),len=v.length();
  return pose(a.clone().lerp(b,.5),Q().setFromUnitVectors(Y,v.normalize()),V(r,len,r));
 }
 function mark(text,c,anchors,left,height){
  marks.push({text,c:ink[c],anchors:Array.isArray(anchors)?anchors:[anchors],left,height});
 }
 // Reuse the same three intertwined strands at all twelve vertices.
 function fibers(transforms,detail=false){
  const heads=transforms.map(m=>m.clone().multiply(new T.Matrix4().makeTranslation(0,32,0)));
  instances(adenoSurface(T,'knob',detail),0xffffff,heads);
  const colors=[0xff9340,0xffc454,0xe96937];
  const steps=detail?360:92;
  for(let i=0;i<3;i++){
   const path=Array.from({length:steps+1},(_,j)=>{
    const t=j/steps,phase=t*tau*1.72+i*tau/3;
    const radius=.84+.21*t**8+(detail?.074*sin(t*21*tau):0);
    return V(radius*cos(phase),-1.9+t*32.8,radius*sin(phase));
   });
   const g=new T.TubeGeometry(new T.CatmullRomCurve3(path),steps,.76,detail?12:7,false);
   instances(g,colors[i],transforms);
  }
 }
 function capsid(){
  const {units,vertices}=makeAdenoCapsid(T),hex=[],pent=[],tips=[],stems=[];
  for(const [i,unit] of units.entries()){
   const base=unit.name==='penton',transforms=[],neighbours=[];
   for(const matrix of unit.matrices){
    const c=unit.center.clone().applyMatrix4(matrix);
    if(cut&&c.z>8.5)continue;
    if(nearVertex&&!base&&c.distanceTo(vertices[0])<12){
     neighbours.push(matrix);
    }else transforms.push(matrix);
    if(!nearVertex||c.distanceTo(vertices[0])<12)
     (base?pent:hex).push(c.clone().setLength(c.length()+4.2));
   }
   if(neighbours.length)instances(unit.geometry,0x91fff1,neighbours);
   const hue=base?0x7064e7:nearVertex?0x4888bd:[0x53b3e3,0x65c9ed,0x66c0ee,0x72d5ef][i];
   const partMesh=instances(unit.geometry,hue,transforms);
   movingMeshes.push([partMesh,unit.geometry,adenoMovingShell(T,unit.geometry,i)]);
  }
  if(part==='whole'||(cut&&view==='outer')){
   for(const p of vertices){
    if(cut&&p.z>8.5)continue;
    const d=p.clone().normalize();
    stems.push(pose(p,Q().setFromUnitVectors(Y,d)));
    tips.push(p.clone().addScaledVector(d,32));
   }
   fibers(stems);
   mark('ファイバー','fiber',tips,false,.26);
  }
  mark('ヘキソン','hex',hex,true,.31);
  mark('ペントン基部','pent',pent,false,cut?.78:.72);
  if(part==='whole'){
   // Start just off a symmetry axis so the front and rear fibers are distinguishable.
   root.quaternion.setFromUnitVectors(vertices[0].clone().normalize(),V(.18,.23,.96).normalize());
   root.rotateOnWorldAxis(V(0,0,1),-.19);
  }else if(cut){
   root.rotation.set(.13,-.12,view==='outer'?-.28:.23);
   span=view==='outer'?158:105;
  }else{
   span=104;
   if(view==='vertex')root.quaternion.setFromUnitVectors(vertices[0].clone().normalize(),V(0,0,1));
   if(view==='edges'){
    // The guide sits just outside the molecular surface. Each vertex has five neighbours.
    const points=vertices.map(p=>p.clone().setLength(53.7)),edges=[];
    for(const [i,a] of points.entries())for(const b of points.slice(i+1)){
     if(a.distanceTo(b)<58)edges.push(rod(a,b,.19));
    }
    instances(new T.CylinderGeometry(1,1,1,6),0xffcf68,edges);
    root.rotation.set(.19,.25,-.13);span=115;
   }
  }
 }
 function protein(){
  const knob=part==='fiber';
  if(knob&&view==='length'){
   mesh(adenoSurface(T,'penton'),0xffffff,V(0,-17.5,0));
   fibers([pose(V(0,-15.5,0))],true);
   mark('頭部','fiber',V(0,17,1),false,.22);
   mark('柄','fiber',V(0,1,1),true,.46);
   mark('ペントン基部','pent',V(0,-17,3),false,.79);
   root.rotation.set(.22,0,-.59);root.position.y=1.8;span=47;
   return;
  }
  const g=adenoSurface(T,knob?'knob':part);
  mesh(g);span=knob?9.9:part==='hexon'?15.8:16.1;
  if(view==='bottom')root.rotation.x=-PI/2;
  else if(view==='profile'||view==='baseSide'||view==='knob')root.rotation.x=.23;
  else root.rotation.x=PI/2;
  if(part==='penton'&&view==='joint'){
   // Only the root of the fiber is shown at this magnification.
   for(let i=0;i<3;i++){
    const path=Array.from({length:48},(_,j)=>{
     const t=j/47,a=t*3.3+i*tau/3;
     return V(.85*cos(a),.4+10*t,.85*sin(a));
    });
    const hue=[0xff9340,0xffc454,0xe96937][i];
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),48,.76,12,false),hue);
    mesh(new T.SphereGeometry(.76,16,12),hue,path[47]);
   }
   root.rotation.x=.46;root.position.y=-1.7;span=21;
   mark('ファイバーの根元','fiber',V(.5,8.1,.5),false,.26);
   mark('ペントン基部','pent',V(-3,1,3),true,.69);
  }
 }
 // One continuous open duplex. The path and the number of turns are illustrative.
 function dna(){
  const close=view==='duplex',showCore=!close&&view!=='dna';
  // Spaced control points keep the folded centerline from crossing itself.
  const path=[
   [2.67,-4.1,-9.24],[4.53,-5.59,-5.33],[6.34,-6.81,-1.32],[7.97,-7.63,2.87],[9.18,-8.06,7.25],[9.68,-8.22,11.76],
   [9.21,-8.2,16.24],[7.51,-7.91,20.28],[4.45,-7.0,23.19],[0.44,-5.93,24.32],[-3.74,-5.18,23.59],[-7.32,-4.94,21.09],
   [-9.88,-5.2,17.44],[-11.6,-5.77,13.25],[-12.94,-6.44,8.88],[-14.47,-7.04,4.56],[-16.22,-7.43,0.3],[-17.63,-7.6,-4.06],
   [-18.13,-7.57,-8.57],[-17.44,-7.18,-12.99],[-15.61,-6.24,-16.98],[-12.91,-4.68,-20.2],[-9.68,-2.49,-22.46],[-6.23,0.14,-23.77],
   [-2.67,2.93,-24.2],[1.09,5.46,-23.83],[4.97,7.56,-22.73],[8.82,9.17,-20.93],[12.49,10.2,-18.46],[15.88,10.57,-15.47],
   [18.92,10.18,-12.13],[21.41,8.94,-8.56],[23.11,6.92,-4.86],[24.04,4.48,-1.12],[24.22,1.91,2.64],[23.6,-0.5,6.46],
   [22.19,-2.42,10.31],[19.99,-3.54,14.05],[17.03,-3.6,17.36],[13.43,-2.52,19.65],[9.52,-0.62,20.45],[5.9,1.81,19.74],
   [3.13,4.78,17.91],[1.47,8.24,15.58],[0.79,12.13,13.34],[0.71,16.14,11.16],[1.01,19.7,8.38],[1.68,22.44,4.9],
   [2.63,24.01,0.83],[3.7,24.18,-3.49],[4.7,23.01,-7.66],[5.44,20.5,-11.2],[5.77,16.79,-13.5],[5.92,12.46,-14.15],
   [6.25,8.18,-13.16],[6.96,4.51,-10.77],[8.14,1.78,-7.42],[9.82,0.02,-3.62],[11.72,-0.85,0.39],[13.43,-0.75,4.56],
   [14.55,0.36,8.75],[14.76,2.32,12.76],[13.84,4.79,16.33],[11.69,7.48,19.09],[8.52,10.13,20.71],[4.75,12.51,21.13],
   [0.76,14.51,20.46],[-3.12,16.09,18.74],[-6.73,17.31,16.26],[-10.05,18.17,13.28],[-13.02,18.49,9.85],[-15.48,18.12,6.08],
   [-17.23,17.03,2.08],[-17.95,15.17,-1.93],[-17.55,12.65,-5.6],[-16.14,9.69,-8.67],[-13.98,6.52,-11.07],[-11.37,3.27,-12.93],
   [-8.58,-0.01,-14.47],[-5.52,-3.24,-15.37],[-2.11,-6.24,-15.45],[1.65,-8.75,-14.98],[5.74,-10.64,-14.37],[10.06,-11.74,-13.67],
   [14.34,-11.96,-12.37],[18.14,-11.45,-10.11],[20.97,-10.54,-6.82],[22.5,-9.71,-2.75],[22.7,-9.43,1.69],[21.67,-9.9,6.0],
   [19.61,-11.07,9.81],[16.72,-12.7,12.87],[13.18,-14.5,15.06],[9.11,-16.05,16.34],[4.77,-17.35,16.69],[0.4,-18.46,16.1],
   [-3.8,-19.34,14.59],[-7.66,-19.87,12.26],[-10.95,-20.01,9.16],[-13.36,-19.6,5.41],[-14.52,-18.41,1.29],[-14.29,-16.39,-2.65],
   [-12.87,-13.59,-5.79],[-10.76,-10.14,-7.69],[-8.32,-6.39,-8.26],[-5.65,-2.76,-7.72],[-2.81,0.44,-6.29],[0.07,2.76,-3.8],
   [2.62,3.9,-0.36],[4.42,3.72,3.68],[5.18,2.3,7.78],[4.76,-0.21,11.4],[3.28,-3.36,14.19],[1.0,-6.73,16.14],
   [-1.92,-9.9,17.38],[-5.58,-12.36,17.73],[-9.73,-13.64,17.01],[-13.83,-13.48,15.4],[-17.41,-11.96,13.27],[-20.0,-9.28,10.96],
   [-20.91,-5.71,8.65],[-19.91,-1.94,6.58],[-17.71,1.68,4.91],[-15.31,5.4,3.62],[-12.92,9.21,2.55],[-10.53,12.96,1.35],
   [-8.16,16.43,-0.39],[-5.83,19.23,-2.99],[-3.8,20.89,-6.51],[-2.39,20.98,-10.62],[-1.78,19.44,-14.65],[-2.21,16.65,-18.01],
   [-3.8,13.28,-20.36],[-6.4,9.88,-21.55],[-9.65,6.81,-21.57],[-13.12,4.17,-20.51],[-16.45,2.07,-18.34],[-19.34,0.73,-15.17],
   [-21.7,0.29,-11.36],[-23.41,0.74,-7.2],[-24.38,1.97,-2.96],[-24.58,3.76,1.19],[-23.78,5.88,5.05],[-21.57,7.91,8.26],
   [-17.98,9.53,10.14],[-13.69,10.62,10.45],[-9.35,11.27,9.43],[-5.17,11.65,7.57],[-1.09,11.77,5.41],[2.98,11.61,3.25],
   [6.89,10.87,0.95],[10.43,9.4,-1.57],[13.36,7.3,-4.38],[15.47,4.72,-7.5],[16.78,1.99,-10.89],[16.98,-0.85,-14.37],
   [15.75,-3.71,-17.54],[13.11,-6.36,-19.96],[9.51,-8.66,-21.42],[5.48,-10.7,-21.95],[1.43,-12.7,-21.36],[-2.29,-14.69,-19.67],
   [-5.44,-16.71,-17.09],[-7.81,-18.66,-13.74],[-9.19,-20.42,-9.8],[-9.46,-21.87,-5.51],[-8.6,-22.88,-1.19],[-6.65,-23.43,2.84],
   [-3.69,-23.49,6.22],[0.04,-23.04,8.64],[4.18,-21.98,9.83],[8.24,-20.21,9.62],[11.62,-17.79,8.11],[13.9,-14.95,5.56],
   [14.9,-12.05,2.3],[14.73,-9.37,-1.32],[13.66,-7.08,-5.09],[11.9,-5.21,-8.88],[9.65,-3.74,-12.59],[7.22,-2.75,-16.34],
   [4.86,-2.35,-20.25],[2.58,-2.31,-24.24]
  ].map(p=>V(...p));
  const line=new T.CatmullRomCurve3(path);line.arcLengthDivisions=3000;
  const n=close?280:2340,frames=line.computeFrenetFrames(n,false);
  const left=[],right=[],pairs=[],partners=[],proteins=[],pins=[],corePins=[],centers=[],sugars=[[],[]];
  for(let i=0;i<=n;i++){
   const t=i/n,p=close?V(0,9.52*(t-.5),0):line.getPointAt(t);
   const x=close?V(1,0,0):frames.normals[i],z=close?V(0,0,-1):frames.binormals[i];
   const a=t*tau*(close?28/10.5:98);
   const point=phase=>p.clone().addScaledVector(x,.96*cos(phase)).addScaledVector(z,.96*sin(phase));
   const u=point(a),v=point(a+2.54);left.push(u);right.push(v);
   if(close&&i%10===0){
    const mid=u.clone().lerp(v,.5);
    centers.push(mid);
    pairs.push(rod(u,mid,.087));partners.push(rod(mid,v,.087));
    sugars[0].push(pose(u));sugars[1].push(pose(v));
   }else if(!close&&i%3===0)pairs.push(rod(u,v,.15));
   if(i%5===0)pins.push(u);
   if(showCore&&i%27===9){
    const dir=x.clone().multiplyScalar(cos(i)).addScaledVector(z,sin(i));
    const c=p.clone().addScaledVector(dir,2.05);
    proteins.push(pose(c,Q().setFromEuler(new T.Euler(i,i*1.7,t)),V(2.13,1.64,2.34)));
    corePins.push(c);
   }
  }
  for(const [i,points] of [left,right].entries()){
   mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),n,close?.155:cut?.41:.34,close?12:7,false),i?0xd9a1ff:0x905de5);
  }
  const rung=new T.CylinderGeometry(1,1,1,close?16:6);
  instances(rung,0xffce61,pairs);
  if(close){
   instances(rung,0xff9356,partners);
   const joint=new T.SphereGeometry(.197,12,10);
   instances(joint,0xaf74ff,sugars[0]);instances(joint,0xe4b6ff,sugars[1]);
  }
  if(showCore){
   const g=new T.IcosahedronGeometry(1,4),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const r=1+.13*sin(4*x+2*z)*cos(5*y)+.08*sin(7*z-3*y);
    p.setXYZ(i,x*r,y*r,z*r);
   }
   g.computeVertexNormals();
   const normal=g.attributes.normal;
   for(let i=0;i<p.count;i++){
    const v=V().fromBufferAttribute(p,i).normalize().lerp(V().fromBufferAttribute(normal,i),.47).normalize();
    normal.setXYZ(i,v.x,v.y,v.z);
   }
   instances(g,0x36c6a4,proteins);
   mark('コアタンパク質','core',corePins,false,cut?.48:.34);
  }
  if(close){
   span=11.7;root.rotation.z=-.56;
   mark('糖とリン酸','dna',pins,true,.59);
   mark('塩基対','pair',centers,false,.35);
  }else{
   if(!cut)span=62;
   mark('二本鎖DNA','dna',pins,true,.68);
  }
 }
 if(shell)capsid();
 if(part==='core'||cut)dna();
 if(!shell&&part!=='core')protein();
 function moving(fast){
  for(const [m,full,lite] of movingMeshes)m.geometry=fast?lite:full;
 }
 return {pivot,root,span,marks,moving,dispose(){
  moving(false);
  for(const [,,lite] of movingMeshes)lite.dispose();
  const used=new Set();
  root.traverse(o=>{if(o.geometry)used.add(o.geometry);if(o.isInstancedMesh)used.add(o)});
  used.forEach(o=>o.dispose());palette.forEach(m=>m.dispose());
 }};
};
