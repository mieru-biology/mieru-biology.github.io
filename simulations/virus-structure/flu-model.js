// nm. Protein surfaces use fluSurface. Particle layout, lipids, matrix,
// membrane anchors and the folded RNPs are deliberately schematic.
window.fluParticle = function(T,part,view){
 const {sin,cos,sqrt,PI}=Math,tau=2*PI,cut=part==='section';
 const V=(...a)=>new T.Vector3(...a), Q=()=>new T.Quaternion(),Y=V(0,1,0);
 const movingMeshes=[];
 const root=new T.Group(),pivot=new T.Group(),marks=[],materials=new Map(),pools=new Map();
 pivot.add(root);
 let span=134;
 const ink={ha:'#ff9582',na:'#75d3ff',m2:'#ff9fda',lipid:'#7ae1ce',m1:'#ffbf75',
           np:'#cbb5ff',rna:'#ffdc67',pol:'#a4c2ff'};
 function mark(text,c,pts,left,height){
  marks.push({text,c:ink[c],anchors:Array.isArray(pts)?pts:[pts],left,height});
 }
 function mat(color,vc=false){
  const key=color+'/'+vc;
  if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({
   color,vertexColors:vc,roughness:.63,metalness:.035,side:T.DoubleSide
  }));
  const material=materials.get(key);
  if(part==='whole'||cut){
   // Large-scale directional shading over the separate protein meshes.
   material.onBeforeCompile=shader=>{
    shader.vertexShader='varying float lightEnvelope;\n'+shader.vertexShader.replace('#include <project_vertex>',
     '#include <project_vertex>\nvec3 ray=vec3(mvPosition.xy,mvPosition.z-modelViewMatrix[3].z);\nlightEnvelope=mix(0.48,1.19,smoothstep(-42.,48.,dot(ray,vec3(-.46,.73,.47))));');
    shader.fragmentShader='varying float lightEnvelope;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight*=lightEnvelope;\n#include <opaque_fragment>');
   };
  }
  return material;
 }
 function add(g,c,p=V(),q=Q()){
  const m=new T.Mesh(g,mat(c,!!g.attributes.color));m.position.copy(p);m.quaternion.copy(q);root.add(m);return m
 }
 function pool(key,p,c,s,q=Q(),gain=1){
  if(!pools.has(key))pools.set(key,[]);
  pools.get(key).push([new T.Matrix4().compose(p,q,s),new T.Color(c).multiplyScalar(gain)]);
 }
 function rod(a,b,r,c,gain=1){
  const d=b.clone().sub(a),length=d.length();
  pool('rod',a.clone().lerp(b,.5),c,V(r,length,r),Q().setFromUnitVectors(Y,d.normalize()),gain);
 }
 function tube(path,r,c,res=path.length*2){
  add(new T.TubeGeometry(new T.CatmullRomCurve3(path),res,r,9,false),c);
 }
 function proteinGeo(detail){
  const g=new T.IcosahedronGeometry(1,detail),a=g.attributes.position;
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
   const r=1+.09*sin(5*x+3*y)*cos(5*z-2*y)+.05*cos(6*y+3*z)+.04*sin(8*x-2*z);
   a.setXYZ(i,x*r,y*r,z*r);
  }
  g.computeVertexNormals();
  const n=g.attributes.normal;
  for(let i=0;i<n.count;i++){
   const v=V().fromBufferAttribute(a,i).normalize().lerp(V().fromBufferAttribute(n,i),.44).normalize();
   n.setXYZ(i,v.x,v.y,v.z)
  }
  return g;
 }
 function batches(){
  for(const [key,list] of pools){
   let g;
   switch(key){
    case 'ha':case 'na':g=fluSurface(T,key);break;
    case 'np':case 'm1':g=fluSurface(T,key,part==='membrane'||view==='single');break;
    case 'heads':g=new T.IcosahedronGeometry(1,0);break;
    case 'rod':g=new T.CylinderGeometry(.93,1,1,7);break;
    case 'unit':g=proteinGeo(4);break;
    default:g=new T.SphereGeometry(1,10,7);
   }
   const m=new T.InstancedMesh(g,mat(0xffffff,!!g.attributes.color),list.length);
   list.forEach(([m4,col],i)=>{m.setMatrixAt(i,m4);m.setColorAt(i,col)});
   if(part==='whole'||cut||part==='core'&&view!=='single'){
    if(['np','m1','ha','na'].includes(key))movingMeshes.push([m,g,fluSurface(T,key,false,false,true)]);
    if(key==='heads')movingMeshes.push([m,g,null]);
   }
   root.add(m);
  }
 }
 function scatter(i,n){
  const z=1-(2*i+1)/n,r=sqrt(Math.max(0,1-z*z)),a=i*2.39996323;
  return V(r*cos(a),r*sin(a),z)
 }
 const align=(d,a)=>Q().setFromUnitVectors(Y,d).multiply(Q().setFromAxisAngle(Y,a));
 const axis=(d,k)=>d.clone().multiplyScalar(k);
 function shell(r,c){
  add(new T.SphereGeometry(r,104,70,cut?PI:0,cut?PI:tau),c);
 }
 function spikes(){
  const pins={ha:[],na:[]};
  const noise=i=>{const x=Math.sin((i+1)*52.58)*22367.485;return x-Math.floor(x)};
  const nas=new Set(Array.from({length:316},(_,i)=>i).filter(i=>i%59!==20)
   .sort((i,j)=>noise(i)-noise(j)).slice(0,48));
  for(let i=0;i<316;i++){
   const d=scatter(i,316).add(V(.016*cos(i*6.9),.014*sin(i*3.8),.018*cos(i*3.1))).normalize();
   if(cut&&d.z>.001)continue;
   const m2=i%59===20,na=nas.has(i),type=na?'na':'ha';
   const q=align(d,i*1.337),at=(x,y,z)=>V(x,y,z).applyQuaternion(q);
   const tilt=Q().setFromEuler(new T.Euler(.072*sin(i*5),0,.064*cos(7*i)));
   const sq=q.clone().multiply(tilt),stalk=(x,y,z)=>V(x,y,z).applyQuaternion(sq).add(axis(d,43.7));
   if(m2){
    for(let k=0;k<4;k++){
     const u=cos(k*PI/2),v=sin(k*PI/2);
     rod(at(.87*u,40,.87*v),at(.86*u,46.2,.86*v),.61,0xe556a4);
     pool('round',at(.86*u,46.2,.86*v),0xf971bd,V(.68,.92,.68),q)
    }
    continue;
   }
   const scale=1+.025*sin(i*3.28);
   pool(type,stalk(0,na?9.7:0,0),0xffffff,V(scale,scale,scale),sq,.95+.13*cos(i*2.56));
   if(na){
    for(let j=0;j<4;j++){
     const a=j*PI/2;
     rod(at(.68*cos(a),43,.68*sin(a)),stalk(.86*cos(a+.8),11.4,.86*sin(a+.8)),.56,0x328acc)
    }
   }else rod(at(0,43.2,0),stalk(0,1.2,0),1.15,0xb7444e);
   pins[type].push(stalk(0,na?13.7:11.6,0))
  }
  mark('HA','ha',pins.ha,true,.26);mark('NA','na',pins.na,false,cut?.72:.64);
 }
 function envelope(){
  shell(43.7,0x166c70);
  const N=14800;
  for(let i=cut?N/2:0;i<N;i++){
   const d=scatter(i,N),h=.72+.055*sin(8.2*i);
   pool('heads',axis(d,43.92+.08*sin(3*i)),0x40b4a7,V(h,.55,h),align(d,2.7*i),.67+.19*cos(2.29*i))
  }
  if(!cut)return;
  shell(40.2,0x298d84);shell(38.36,0x5b342a);
  add(new T.RingGeometry(40.2,43.7,180),0x377d71);
  add(new T.RingGeometry(38.3,40.2,180),0x945224);
  for(let i=0;i<198;i++){
   const a=i*tau/198,along=(r,dx,z=.12)=>V(r*cos(a)-dx*sin(a),r*sin(a)+dx*cos(a),z);
   for(const dir of [1,-1]){
    const r=42+dir*1.88;
    pool('round',along(r,0),0x68d9c7,V(.68,.63,.63),Q().setFromAxisAngle(V(0,0,1),a));
    for(const side of [-1,1])rod(along(r,side*.22),along(42+dir*.07,side*.29,.3),.18,0xafdbaa)
   }
  }
  for(let row=0;row<15;row++){
   const b=row*.106,n=Math.max(1,Math.round(64*cos(b)));
   for(let i=0;i<n;i++){
    const a=(i+row*.32)*tau/n,d=V(cos(a)*cos(b),sin(a)*cos(b),-sin(b));
    const q=Q().setFromEuler(new T.Euler(0,0,a-PI/2)).multiply(Q().setFromAxisAngle(V(1,0,0),-b));
    const exposure=.09+.96*Math.pow(cos(b),8);
    pool('m1',axis(d,37.85),0xf7a854,V(1.17,1,1.05),q,exposure*(.94+.09*sin(i*2.51)));
   }
  }
  const edge=(a,r)=>V(cos(a)*r,sin(a)*r,.5);
  mark('脂質二重層','lipid',edge(.54,42.6),false,.29);
  mark('M1','m1',edge(3.9,37.3),true,.78)
 }
 function stalk(x,y,z,tint=false){
  const shades=[0x389dd4,0x385cb5,0x6ac4dc,0x6580d4];
  for(let i=0;i<4;i++){
   const pts=[];
   for(let j=0;j<=26;j++){
    const t=j/26,a=i*PI/2+t*1.67,r=.75+.29*t**4;
    pts.push(V(x+r*cos(a),y+11.6*t,z+r*sin(a)));
   }
   tube(pts,.56,tint?shades[i]:0x358fcb);
  }
 }
 function spikeDetail(){
  const na=part==='na',top=view==='top',h=na?8:7.1;
  span=top?(na?14.8:10.5):(na?21:18.6);
  add(fluSurface(T,part,true,true),0xffffff,V(0,(na?9.7:0)-h,0));
  if(na)stalk(0,-h,0,true);
  if(!top){
   mark('頭部',part,V(1,na?5:3.4,1),false,.3);
   mark(na?'柄（模式）':'茎部',part,V(0,-4,1),true,.71);
  }
  root.rotation.set(top?PI/2:.24,na?-.08:-.12,top?0:-.12);
 }
 // A magnified, flattened piece of envelope. Each leaflet faces the water on its side.
 function membrane(){
  const bare=view==='lipids';
  span=bare?17.6:33;
  const offset=bare?2.05:-4.55;
  const ha=-6,na=5.7,z=-.85,mz=2.65;
  const stop=bare?7:14;
  for(let i=-stop;i<=stop;i++)for(let j=-5;j<=5;j++){
   const x=i*.84+.08*cos(3.4*j+2*i),w=j*.76+.08*cos(i+3*j);
   if(!bare&&(Math.hypot(x-ha,w-z)<1.5||Math.hypot(x-na,w-z)<1.55||Math.hypot(x,w-mz)<1.65))continue;
   for(const sign of [1,-1]){
    const y=offset+.045*sin(i*3+j)+.1*cos(x*.7+w*1.3)+(sign-1)*1.89;
    const dir=-sign;
    pool('round',V(x,y,w),sign===1?0x54d7bf:0x49bbaa,V(.431,.41,.427),Q(),.86+.15*cos(i*4+j));
    for(const s of [1,-1]){
     const a=V(x+s*.18,y+.29*dir,w);
     const b=V(x+s*.22+.08,y+1.07*dir,w+.06*sin(i+j));
     const c=V(x+s*.19-.04,offset-1.89+.06*sign,w+.07*cos(j));
     rod(a,b,.105,0xffdc8e);rod(b,c,.105,0xeaae61);
    }
   }
  }
  if(bare){
   mark('親水性の頭部','lipid',V(-3,offset,3.8),true,.26);
   mark('疎水性の尾部','rna',V(3.5,.55,3.8),false,.56);
   root.rotation.set(.16,-.22,-.055);return
  }
  add(fluSurface(T,'ha',true),0xffffff,V(ha,offset-.1,z));
  add(fluSurface(T,'na',true),0xffffff,V(na,offset+9.7,z));
  stalk(na,offset,z);
  for(const [x,n,c] of [[ha,3,0xda5352],[na,4,0x357fc2],[0,4,0xea5da7]]){
   for(let k=0;k<n;k++){
    const a=tau*k/n,at=t=>V(x+.85*cos(a+t*.6),offset-4.24+t*(x?5.2:6.4),(x?z:mz)+.85*sin(a+t*.6));
    tube(Array.from({length:9},(_,i)=>at(i/8)),.56,c);
    if(!x)pool('unit',at(1),0xff78bd,V(.62,1.08,.66));
   }
  }
  for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++){
   const x=i*3.55+.2*cos(j*4),y=offset-5.83+.13*sin(i);
   pool('m1',V(x,y,j*3.18),0xf8aa54,V(1.1,.99,.92),Q().setFromAxisAngle(Y,.23));
  }
  root.rotation.set(.245,-.22,.025);
  mark('HA','ha',V(ha,offset+10,z+1),true,.26);
  mark('NA','na',V(na,offset+12.7,z+1),false,.22);
  mark('M2','m2',V(0,offset+2.12,mz+.65),false,.5);
  mark('脂質二重層','lipid',V(-9,offset-1.4,3.7),true,.62);
  mark('M1','m1',V(7.1,offset-6,3.45),false,.84);
 }
 function genome(){
  const single=view==='single'||view==='rna',bare=view==='rna',top=view==='top';
  const lengths=[40,36,42,34,31,27,24,50],caps=[],bodies=[],strands=[];
  for(let i=single?7:0;i<8;i++){
   const a=i*tau/7+.14,dist=i===7?0:15.3,L=lengths[i],y0=i===7?25:19.6;
   const center=t=>V(dist*cos(a)+.78*sin(i+3*t),y0-L*t,dist*sin(a)+.64*cos(4*t+i));
   // Both arms below form one continuous strand, joined by the turn at its distal end.
   const arm=(t,j,r)=>{
    const th=i*1.33+t*L*.292+j*PI;
    return center(t).add(V(r*cos(th),0,r*sin(th)))
   };
   const path=[],hue=i===7?0x935dd4:0xb188e8;
   for(const j of [0,1]){
    for(let k=0;k<=72;k++){
     const t=j?1-k/72:k/72;
     path.push(arm(t,j,4.3-.98*Math.exp(-40*t)));
     if(k>15&&k<57)strands.push(path.at(-1));
    }
    if(!j)for(let k=1;k<16;k++){
     const b=k*PI/16,th=i*1.33+L*.292;
     path.push(center(1).add(V(4.3*cos(b)*cos(th),-3.5*sin(b),4.3*cos(b)*sin(th))));
    }
    if(bare)continue;
    const n=Math.round(L/3.36);
    for(let k=0;k<n;k++){
     const t=(k+.54)/n,p=arm(t,j,2.2),a=i*1.33+t*L*.292+j*PI;
     const rot=Q().setFromEuler(new T.Euler(.25,-a,.18,'YXZ'));
     pool('np',p,hue,V(.65,.88,.78),rot,.98+.16*cos(2.1*k+i));
     if(t>.19&&t<.79)bodies.push(p)
    }
   }
   tube(path,.54,0xffcf50,192);
   if(bare)continue;
   pool('unit',center(1).add(V(0,-1.06,0)),hue,V(2.86,2.18,2.97));
   const cap=center(0);caps.push(cap.clone().add(V(0,2,0)));
   for(let k=0;k<3;k++){
    const b=tau*k/3+i;
    pool('unit',cap.clone().add(V(1.88*cos(b),1.22+.35*sin(b),1.88*sin(b))),
     [0x637cc4,0x739ce0,0x4e66b3][k],V(2.48,2.15,2.23),Q().setFromAxisAngle(Y,b))
   }
  }
  if(cut){
   mark('RNP','np',bodies,true,.48);return
  }
  if(single){
   span=66;root.rotation.set(.1,.32,-.32);
   mark('一本鎖RNA','rna',strands,false,.61);
   if(!bare){
    mark('NP','np',bodies,true,.58);
    mark('ポリメラーゼ','pol',caps,false,.23)
   }
  }else if(top){
   span=55;root.rotation.set(PI/2,0,0);
   mark('周囲の7本','np',caps.slice(0,7),true,.3);
   mark('中央の1本','np',caps[7],false,.46)
  }else{
   span=74;root.rotation.set(.67,.21,-.21);
   mark('RNP','np',bodies,true,.41);mark('RNA','rna',strands,false,.63)
  }
 }
 switch(part){
  case 'ha':case 'na':spikeDetail();break;
  case 'membrane':membrane();break;
  case 'core':genome();break;
  default:
   envelope();
   if(view!=='inside')spikes();
   if(cut){
    genome();root.rotation.set(.48,-.12,-.28);
    if(view==='inside')span=107;
   }else root.rotation.set(.29,-.39,.16);
 }
 batches();
 function moving(fast){
  for(const [mesh,full,lite] of movingMeshes){
   if(lite)mesh.geometry=fast?lite:full;
   else mesh.visible=!fast;
  }
 }
 return {pivot,root,span,marks,moving,dispose(){
  moving(false);for(const [,,lite] of movingMeshes)lite?.dispose();
  root.traverse(m=>{if(m.isInstancedMesh)m.dispose();if(m.geometry)m.geometry.dispose()});
  materials.forEach(m=>m.dispose())
 }};
};
