// Teaching models, not molecular coordinate data. All dimensions are schematic.
window.buildVirus=function(type,T){
 const root=new T.Group(),surface=new T.Group(),core=new T.Group(),front=new T.Group(),back=new T.Group();
 root.add(surface,core);surface.add(front,back);
 const V=(x,y,z)=>new T.Vector3(x,y,z),pi=Math.PI,tau=2*pi;
 const sphere=new T.SphereGeometry(1,16,10),mesh=(parent,g,c)=>{const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.47,side:T.DoubleSide}));parent.add(m);return m};
 const ball=(p,c,x,y,z,sx,sy=sx,sz=sx)=>{const m=mesh(p,sphere,c);m.position.set(x,y,z);m.scale.set(sx,sy,sz);return m};
 const stick=(p,c,a,b,r1,r2=r1)=>{const m=mesh(p,new T.CylinderGeometry(r1,r2,a.distanceTo(b),9),c);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return m};
 const tube=(p,c,pts,r)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts),Math.min(170,pts.length*2),r,8,false),c);
 const rnd=i=>{let x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
 const parts=[],labels=[],cutRim=new T.Group();root.add(cutRim);
 let shell,innerShell,adenovirus=type==='adeno';
 function unit(i,n){let z=1-2*(i+.5)/n,a=i*2.39996323,r=Math.sqrt(1-z*z);return V(r*Math.cos(a),r*Math.sin(a),z)}
 function addPart(n,fn){const p=new T.Group();(n.z>.02?front:back).add(p);p.position.copy(n);p.quaternion.setFromUnitVectors(V(0,1,0),n.clone().normalize());fn(p);parts.push({p,pos:p.position.clone(),q:p.quaternion.clone(),i:parts.length});return p}
 function hemisphere(r,c,p,half){
  const geo=new T.SphereGeometry(r,52,30,half?Math.PI:0,half?Math.PI:tau);
  // Three sphere azimuth maps the second half to the negative Z side.
  return mesh(p,geo,c)
 }
 if(!adenovirus){
  const R=2.35;
  const rear=hemisphere(R,0x4eaaa2,back,true);const fore=hemisphere(R,0x4eaaa2,front,false);
  // Replace full sphere in front group by positive-Z hemisphere.
  fore.geometry.dispose();fore.geometry=new T.SphereGeometry(R,52,30,0,Math.PI);
  innerShell=hemisphere(2.17,0xb8a277,back,true);
  const insideFront=hemisphere(2.17,0xb8a277,front,false);insideFront.geometry.dispose();insideFront.geometry=new T.SphereGeometry(2.17,52,30,0,Math.PI);
  shell=[rear,fore,innerShell,insideFront];
  const outerRing=mesh(cutRim,new T.TorusGeometry(2.34,.055,12,88),0x99e1c6);
  const innerRing=mesh(cutRim,new T.TorusGeometry(2.22,.055,12,88),0x99e1c6);
  for(let i=0;i<88;i++){
   const a=tau*i/88;
   for(const r of [2.32,2.18])ball(cutRim,0x7dcdb5,r*Math.cos(a),r*Math.sin(a),0,.052);
   for(const d of [-1,1])stick(cutRim,0xd7b86b,V(2.23*Math.cos(a+d*.012),2.23*Math.sin(a+d*.012),0),V(2.28*Math.cos(a+d*.008),2.28*Math.sin(a+d*.008),0),.013);
  }
  for(let i=0;i<116;i++){
   const n=unit(i,116);
   const p=addPart(n.clone().multiplyScalar(R-.03),g=>{
    const na=i%7===0,m2=i%19===0;
    if(m2){for(let k=0;k<4;k++){let a=k*pi/2;ball(g,0x8d65a7,.065*Math.cos(a),.08,.065*Math.sin(a),.064,.18,.064)}return}
    stick(g,na?0x4387c4:0xb95b58,V(0,0,0),V(0,na?.48:.30,0),.045,.065);
    if(na){for(let k=0;k<4;k++){let a=k*pi/2;ball(g,0x65a7d6,.09*Math.cos(a),.49,.09*Math.sin(a),.12,.085,.12)}}
    else for(let k=0;k<3;k++){let a=k*tau/3;const l=ball(g,0xf08d78,.092*Math.cos(a),.39,.092*Math.sin(a),.085,.19,.087);l.rotation.z=.11*Math.cos(a)}
   })
  }
  // Eight separate negative-strand RNA–protein complexes with elongated helical form.
  for(let i=0;i<8;i++){
   const a=i===7?0:i*tau/7,r=i===7?0:.86,offset=V(r*Math.cos(a),r*Math.sin(a),0);
   const g=new T.Group();core.add(g);g.position.copy(offset);g.rotation.set(.18*Math.sin(a),.17*Math.cos(a),.21*Math.cos(a));
   const len=1.1+.85*(i+1)/8,pts=[];
   for(let j=0;j<=76;j++){let u=j/76,b=u*tau*(3+i%3);pts.push(V(.14*Math.cos(b),.14*Math.sin(b),len*(u-.5)))}
   // Bend each RNP into the viewing plane and retain spatial variation.
   tube(g,0x784db0,pts,.061);
   for(let j=0;j<pts.length;j+=3){let v=pts[j];ball(g,0xb59ada,v.x,v.y,v.z,.083)}
   let v=pts.at(-1);for(let k=0;k<3;k++)ball(g,0x4e718d,v.x+.084*Math.cos(k*tau/3),v.y+.084*Math.sin(k*tau/3),v.z+.06,.1);
   g.rotation.x+=pi/2;
  }
  const ha=unit(72,116).multiplyScalar(2.80),na=unit(84,116).multiplyScalar(2.86);
  labels.push(['HA',ha],['NA',na],['エンベロープ',V(2.34,0,0)],['RNA（8分節）',V(0,-.1,.95)],['M1タンパク質',V(-1.56,-1.48,0)]);
 }else{
  const g=new T.IcosahedronGeometry(2.47,0),a=g.attributes.position,vertices=new Map(),sites=new Map(),n=5;
  function key(v){return [v.x,v.y,v.z].map(x=>Math.round(x*10000)).join(',')}
  const rearGeom=[],frontGeom=[];
  for(let i=0;i<a.count;i+=3){
   const f=[0,1,2].map(j=>V().fromBufferAttribute(a,i+j));f.forEach(v=>vertices.set(key(v),v));
   const arr=f.reduce((s,v)=>s+v.z,0)>0?frontGeom:rearGeom;
   f.forEach(v=>arr.push(v.x*.95,v.y*.95,v.z*.95));
   for(let j=0;j<=n;j++)for(let k=0;k<=n-j;k++){
    let v=f[0].clone().multiplyScalar(j/n).addScaledVector(f[1],k/n).addScaledVector(f[2],(n-j-k)/n);
    sites.set(key(v),v);
   }
  }
  function face(arr,parent){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.computeVertexNormals();return mesh(parent,geo,0x4b779b)}
  shell=[face(rearGeom,back),face(frontGeom,front)];
  for(const [id,v] of sites){
   if(vertices.has(id))continue;
   addPart(v,p=>{
    const base=mesh(p,new T.CylinderGeometry(.225,.22,.17,6),0x6b99bf);base.position.y=.02;
    for(let j=0;j<3;j++){let a=j*tau/3;ball(p,0x8bc0df,.092*Math.cos(a),.13,.092*Math.sin(a),.11,.13,.11)}
   });
  }
  for(const v of vertices.values())addPart(v,p=>{
   const pent=mesh(p,new T.CylinderGeometry(.20,.25,.18,5),0x456f9d);pent.position.y=.06;
   stick(p,0xbb7356,V(0,.12,0),V(0,.82,0),.055);
   for(let i=0;i<3;i++){let a=i*tau/3;ball(p,0xe5a07b,.097*Math.cos(a),.84,.097*Math.sin(a),.12,.12,.12)}
  });
  // Single linear dsDNA chromosome, packed with core proteins.
  const pts=[],pts2=[];
  for(let j=0;j<=390;j++){
   let t=j/390,ang=t*17*tau,x=.99*Math.cos(ang)*(1-.28*Math.cos(ang*.17)),y=1.32*Math.sin(ang*.13),z=.87*Math.sin(ang)*Math.cos(ang*.068);
   let d=.07*Math.cos(t*59*tau),e=.07*Math.sin(t*59*tau);
   pts.push(V(x+d,y+e,z));pts2.push(V(x-d,y-e,z));
  }
  tube(core,0x8461c3,pts,.036);tube(core,0xc0a2e1,pts2,.036);
  for(let i=0;i<pts.length;i+=4)stick(core,0xd4b9e9,pts[i],pts2[i],.027);
  for(let i=0;i<42;i++){let p=pts[i*9];ball(core,0xe0bc7d,p.x*.97,p.y*.97,p.z*.97,.08)}
  labels.push(['ファイバー',Array.from(vertices.values()).filter(v=>v.z<=.02).sort((a,b)=>b.y-a.y)[0].clone().multiplyScalar(1.34)],['ペントン',Array.from(vertices.values()).filter(v=>v.z<=.02).sort((a,b)=>a.x-b.x)[0].clone().multiplyScalar(1.04)],['ヘキソン',Array.from(sites.values()).filter(v=>v.z<=.02&&!vertices.has(key(v))).sort((a,b)=>(a.x+a.y)-(b.x+b.y))[0].clone().multiplyScalar(1.08)],['二本鎖DNA',V(.18,.12,.85)]);
 }
 // Merge static repeated geometry into instances for mobile rendering.
 function batch(group,keep){
  group.updateMatrixWorld(true);const inverse=group.matrixWorld.clone().invert(),map=new Map();
  group.traverse(o=>{if(!o.isMesh||keep.includes(o))return;const key=JSON.stringify([o.geometry.type,o.geometry.parameters?.path?o.geometry.uuid:o.geometry.parameters,o.material.color.getHex()]);if(!map.has(key))map.set(key,[]);map.get(key).push(o)});
  for(const list of map.values()){
   if(list.length<2)continue;
   const im=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
   for(let i=0;i<list.length;i++){im.setMatrixAt(i,inverse.clone().multiply(list[i].matrixWorld));list[i].removeFromParent()}
   group.add(im);
  }
 }
 batch(core,[]);batch(cutRim,[]);
 if(adenovirus){batch(front,shell);batch(back,shell)}
 const materials=[];surface.traverse(x=>{if(x.material)materials.push(x.material)});
 const effect=new T.Group();root.add(effect);
 const droplets=[];
 if(!adenovirus) for(let i=0;i<104;i++){
  const v=unit(i,104),g=new T.Group();effect.add(g);g.quaternion.setFromUnitVectors(V(0,1,0),v);
  ball(g,0x7dcdb5,0,0,0,.084);for(let j of [-1,1])stick(g,0xd2b264,V(j*.032,-.045,0),V(j*.061,-.23,.02),.023);
  droplets.push({g,v,i});
 }
 return {root,labels,update({cut=false,transparent=false,damage=0,t=0}={}){
  const d=adenovirus?0:Math.max(0,Math.min(1,damage));
  front.visible=!cut;cutRim.visible=!adenovirus&&cut&&d<.35;
  core.visible=cut||transparent||d>.45;
  for(const m of materials){m.transparent=transparent||d>0;m.opacity=transparent?.27:1;m.depthWrite=!m.transparent}
  for(const m of shell){m.material.opacity=(transparent?.2:1)*(1-d);m.visible=d<.995}
  for(const {p,pos,q,i} of adenovirus?[]:parts){
   const k=d*Math.min(1,Math.max(0,(d*1.9-rnd(i)*.8)));
   p.position.copy(pos).multiplyScalar(1+.46*k);p.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),k*(rnd(i+20)-.5)*5));p.scale.setScalar(1-.63*k);p.visible=d<.98||rnd(i)>.5;
  }
  effect.visible=d>.01;for(const {g,v,i} of droplets){const k=Math.min(1,Math.max(0,d*2-rnd(i)*.9));g.position.copy(v).multiplyScalar(2.32+1.44*k+.1*Math.sin(t*2+i)*k);g.scale.setScalar(k)}
 }}
}
