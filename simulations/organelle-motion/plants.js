/* Plant cells. Light responses and actomyosin-driven streaming are distinct phenomena.
   The same peripheral coordinate system keeps both sets of plastids outside the vacuole. */
(() => {
'use strict';
const T=THREE, {sin,cos,PI,min,max}=Math, tau=PI*2;
const ease=(a,b,t)=>{const q=min(1,max(0,(t-a)/(b-a)));return q*q*(3-2*q)};
const V=(...p)=>new T.Vector3(...p);
function put(g,obj,x=0,y=0,z=0){g.add(obj);obj.position.set(x,y,z);return obj}
const branch=(g,...p)=>put(g,new T.Group(),...p);
const mat=(c,a=1)=>new T.MeshStandardMaterial({color:c,roughness:.48,side:T.DoubleSide,transparent:a<1,depthWrite:a===1,opacity:a});
function mesh(g,geo,c,...p){return put(g,new T.Mesh(geo,c.isMaterial?c:mat(c)),...p)}
function orb(g,c,x,y,z,w,h=w,d=w){
 const m=mesh(g,new T.SphereGeometry(1,24,16),c,x,y,z);m.scale.set(w,h,d);return m;
}
function tube(g,pts,r,c,loop=false){
 const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)),loop);
 return mesh(g,new T.TubeGeometry(curve,max(18,pts.length*2),r,8,loop),c);
}
function dots(g,n,c,seg=12){
 const m=put(g,new T.InstancedMesh(new T.SphereGeometry(1,seg,seg*.65|0),mat(c),n));
 m.frustumCulled=false;
 const obj=new T.Object3D();
 return (i,x,y,z,w,h=w,d=w,a=0)=>{
  obj.position.set(x,y,z);obj.rotation.z=a;obj.scale.set(w,h,d);obj.updateMatrix();
  m.setMatrixAt(i,obj.matrix);if(i===n-1)m.instanceMatrix.needsUpdate=true;
 };
}
function aim(g,c,r,l){
 const b=branch(g);
 mesh(b,new T.CylinderGeometry(.29*r,.29*r,l,8),c,0,l/2,0);
 mesh(b,new T.ConeGeometry(r,2*r,12),c,0,l+.68*r,0);return b;
}
function outline(w,h,r){
 const path=new T.Shape();
 path.moveTo(-w+r,-h);path.lineTo(w-r,-h);path.absarc(w-r,-h+r,r,-PI/2,0);
 path.lineTo(w,h-r);path.absarc(w-r,h-r,r,0,PI/2);
 path.lineTo(-w+r,h);path.absarc(-w+r,h-r,r,PI/2,PI);
 path.lineTo(-w,-h+r);path.absarc(-w+r,-h+r,r,PI,1.5*PI);
 return path;
}
// Cross-section of the cell wall. The other three dimensions remain visible when rotated.
function plant(g,w,h,d){
 const outer=outline(w,h,1.28), inner=outline(w-.2,h-.2,1.08);
 outer.holes.push(inner);
 const wall=mesh(g,new T.ExtrudeGeometry(outer,{depth:2*d,bevelEnabled:true,bevelThickness:.055,bevelSize:.05,bevelSegments:3}),
  mat(0x56955c,.4),0,0,-d);
 const front=mesh(g,new T.ShapeGeometry(inner),mat(0x6fbc89,.42),0,0,d);
 mesh(g,front.geometry,mat(0xc9e6af,.2),0,0,-d);
 const vac=outline(w-1.18,h-1.18,.68);
 const fluid=mesh(g,new T.ExtrudeGeometry(vac,{depth:2*d-2.32,bevelThickness:.25,bevelSize:.25,bevelSegments:5}),
  mat(0x74d0ea,.22),0,0,-d+1.16);
 for(const s of [-1,1]){
  tube(g,inner.getPoints(7).slice(0,-1).map(pt=>[pt.x,pt.y,d*s]),.048,0x49845a,true);
  tube(g,vac.getPoints(6).slice(0,-1).map(pt=>[pt.x,pt.y,(d-.91)*s]),.025,0x60abc0,true);
 }
 return o=>{wall.material.opacity=o.transparent?.04:o.cut?.15:.32;front.visible=!o.cut;front.material.opacity=o.transparent?.09:.42;fluid.material.opacity=o.transparent?.07:.22};
}
// Point on a rounded rectangle, starting at the top centre and travelling clockwise.
function around(u,x,y,r){
 const arc=PI*r/2,len=x+y+arc;
 let s=((u%1+1)%1)*4*len,half=s>=2*len?-1:1;
 s%=2*len;
 const mirror=s>len;
 if(mirror)s=2*len-s;
 const a=min(PI/2,max(0,(s-x)/r));
 const px=s<x?s:x+r*sin(a), py=s>x+arc?len-s:y+r*cos(a);
 return [px*half,py*half*(mirror?-1:1),-a+(mirror?2*a-PI:0)+(half<0?-PI:0)];
}
function lenses(g,n){
 const body=dots(g,n,0x449533,22), face=dots(g,n,0x97cc43,16), grains=dots(g,n*7,0x226f30,8);
 return (i,x,y,z,a,w,h,d)=>{
  const ca=cos(a),sa=sin(a);
  body(i,x,y,z,w,h,d,a);
  face(i,x,y,z+d*.23,w*.91,h*.88,d*.84,a);
  for(let k=0;k<7;k++){
   const u=(k-3)*w*.21,v=(.28*(k%2?1:-1)+.11*sin(k))*h;
   grains(7*i+k,x+u*ca-v*sa,y+u*sa+v*ca,z+d*(1.01-.29*(u/w)**2),w*.088,h*.18,d*.095,a);
  }
 };
}
function lightMotion(g,api){
 const w=5,h=3.03,d=2.3;
 const cell=plant(g,w,h,d),draw=lenses(g,24),arrows=[];
 const sky=mat(0x2290ec,.86);
 for(let i=0;i<9;i++){
  const v=aim(g,sky,.14,.73);v.rotation.z=PI;arrows.push(v);
 }
 const rays=dots(g,72,0x3eaeff,8);
 const ring=mesh(g,new T.TorusGeometry(.65,.043,8,42),0xf79c19);ring.scale.y=.53;
 return (t,o)=>{
  cell(o);
  const q=o.light??25,bright=q>=50,off=q===0;
  let spot;
  for(let i=0;i<24;i++){
   const lane=i%3,quad=Math.floor(i/6),near=(i%6)<3;
   const initial=(near?.102:.169)+(lane-1)*.009;
   // Two adjacent chloroplasts per quadrant per layer. The bottom row is offset for top views.
   const final=bright?(near?.184:.228):(near?.039:.108)+(quad===1||quad===2?.014:-.014);
   const frac=off?0:ease(.15+lane*.42,18+lane*.8-(q%50)*.11,t);
   const u=initial+(final-initial)*frac;
   const [x,y,a]=around([u,.5-u,.5+u,1-u][quad],3.54,1.57,.81);
   const z=(1-lane)*1.4;
   draw(i,x,y,z,a,.482,.232,.57);
   if(i===18){spot=[x,y,z];ring.position.set(x,y,z+.51);ring.rotation.z=a}
  }
  const top=Math.abs(V(0,1,0).applyQuaternion(g.parent.quaternion).z)>.93;
  const count=off||top?0:bright?9:5;
  for(let i=0;i<9;i++){
   const v=arrows[i],x=(i-4)*1.043;
   v.visible=i<count;
   v.position.set(bright?x:(i-2)*2.08,4.45+.1*sin(t*4),.06);
   for(let j=0;j<8;j++){
    const yy=3.34-((t*(1.4+q*.018)+j*.88+i*.44)%7.04);
    rays(8*i+j,v.position.x,yy,-.54,i<count&&yy>-3.05?.025+q*.00034:0,.116);
   }
  }
  sky.opacity=.52+.004*q;
  if(top){ring.rotation.set(PI/2,0,0);ring.position.set(spot[0],2.86,spot[2]);ring.scale.y=1;ring.scale.x=bright?.62:1;}
  else {ring.rotation.x=0;ring.scale.set(1,.53,1)}
  api.fit(0,top?0:.49,0,top?11.9:13,top?5.6:8.8);
  if(o.follow)api.focus(...spot,1.95);
  api.label('葉緑体',...spot,'b22','#815014');
  api.label('中央液胞',0,0,0,'b69','#13708a');
  if(!off&&!top)api.label(bright?'強い光':'弱い光',0,3.9,0,'t50','#195b94');
  if(off)api.status('消灯','共通の初期配置を示します。光を当て、葉緑体がどの面に集まるかを上からも見てみましょう。');
  else if(bright)api.status('強光での逃避反応','葉緑体は光の進む向きに平行な側壁に沿って並び、強すぎる光による損傷を抑えます。');
  else api.status('弱光での集合反応','葉緑体は光の進む向きと垂直な面に広がり、効率よく光を受けます。橙色の輪を追ってみましょう。');
 };
}
function photosynthesis(g,api){
 // Rear halves expose the stroma when cut. The cut rims are the two envelope membranes.
 const front=[],shells=[];
 for(const [k,c] of [[1,0x29844d],[.939,0x84bb37]]){
  for(const s of [0,1]){
   const layer=mesh(g,new T.SphereGeometry(1,66,36,s*PI,PI),mat(c,s?.54:.67));
   layer.scale.set(6.35*k,3.24*k,2.58*k);shells.push(layer);
   if(!s)front.push(layer);
  }
  tube(g,Array.from({length:60},(_,i)=>[6.35*k*cos(i*tau/60),3.24*k*sin(i*tau/60),0]),.055,c,true);
 }
 // Flattened thylakoid stacks, with intergranal membranes and a few stromal particles.
 const stroma=dots(g,88,0x77a846,8);
 for(let i=0;i<88;i++){
  const r=Math.sqrt((i+.7)/89),a=i*2.39996;
  stroma(i,5.64*r*cos(a),2.66*r*sin(a),-1.88*Math.sqrt(1-r*r),.023+.017*(1+sin(i*2.4)));
 }
 const grana=[[-4.36,.17,-.11,6],[-2.59,-.91,.16,8],[-2.4,1.08,-.85,5],[-.64,-1.72,-.25,5],[.12,1.67,-.88,5],[3.88,1.04,-.71,4],[4.96,-.37,-.09,5]];
 const stack=branch(g);stack.rotation.x=.115;
 const discs=grana.reduce((a,p)=>a+p[3],0);
 const granum=dots(stack,discs,0x126839,32),rim=dots(stack,discs,0x478e36,24);
 let index=0;
 for(const [x,y,z,n] of grana)for(let j=0;j<n;j++){
  const y1=y+(j-(n-1)*.5)*.175;
  granum(index,x,y1,z,.89,.106,.74);
  rim(index++,x,y1+.038,z,.903,.028,.758);
 }
 for(const [i,j] of [[0,2],[0,1],[1,3],[2,4],[4,5],[5,6]]){
  const [x,y,z]=grana[i],[a,b,c]=grana[j];
  tube(stack,[[x,y,z],[x*.65+a*.35,y,z],[x*.36+a*.64,b,c],[a,b,c]],.095,0x399449);
 }
 const cycle=branch(g,1.62,.32,.37);
 for(let i=0;i<3;i++){
  const arc=branch(cycle);arc.rotation.z=-i*tau/3;
  tube(arc,Array.from({length:12},(_,k)=>[1.05*cos(-k*.145),1.05*sin(-k*.145),0]),.07,0x008891);
  const arrow=mesh(arc,new T.ConeGeometry(.19,.39,16),0x008891,-.15,-1.04,0);arrow.rotation.z=1.45;
 }
 const grain=branch(g,2.56,-1.42,.45);
 orb(grain,0xfff3d5,0,0,0,1.12,.59,.48);
 for(let i=1;i<=4;i++){
  const rim=mesh(grain,new T.TorusGeometry(i*.19,.017,6,42),0xc99e68,-.22,0,.486-.036*i*i/2);
  rim.scale.y=.55;
 }
 const photons=Array.from({length:4},(_,i)=>{const a=aim(g,0xe99504,.16,.86);a.rotation.z=PI+.23;return a});
 const atp=orb(g,0xff9300,0,0,0,.187),nadph=orb(g,0x9054c6,0,0,0,.187);
 const oxygen=branch(g),carbon=branch(g),water=branch(g);
 orb(carbon,0x373f51,0,0,0,.19);
 orb(water,0xe84033,0,0,0,.21);
 for(const s of [-1,1]){
  orb(carbon,0xe84033,.31*s,0,0,.174);
  orb(oxygen,0xe84033,.145*s,0,0,.19);
  orb(water,0xc1e6ff,s*.178,.15,0,.13);
 }
 const sugar=dots(g,6,0xe6a63a,12);
 return (t,o)=>{
  front.forEach(m=>{m.visible=!o.cut;m.material.opacity=o.transparent?.05:.43});
  shells.filter((_,i)=>i%2).forEach(m=>m.material.opacity=o.transparent?.19:.7);
  api.fit(0,.12,0,14.7,7.95);
  const a=ease(0,4.1,t),b=ease(4,11,t),c=ease(7,14,t),f=ease(11,17,t),s=ease(20.5,25.6,t);
  water.position.set(-6.71+2.35*a,-1.8+2*a,.73);water.visible=t<4.08;
  oxygen.position.set(-4.36-2.24*b,.25+2.21*b,.78);oxygen.visible=t>=4.08&&t<12;
  carbon.position.set(6.35-f*3.81,2.16-f*1.34,.74);carbon.visible=t>=10&&t<17;
  for(let i=0;i<4;i++){
   const m=photons[i],q=(t*1.5+.52*i)%3;
   m.position.set(-4.98+i*.69+.16*q,4.33-q,.34);
   m.visible=t<9;
  }
  [atp,nadph].forEach((m,i)=>{
   m.visible=t>=6.5&&t<14.3;
   m.position.set(-2.59+3.24*c,.21+.46*sin(c*PI)+(i?-.28:.28),.92);
  });
  cycle.rotation.z=-ease(14,21,t)*tau;
  for(let i=0;i<6;i++)sugar(i,1.74+s*.8+.255*cos(i*tau/6),-.38-1.08*s+.255*sin(i*tau/6),.76,t>20.5&&t<25.6?.123:0);
  grain.scale.setScalar(.27+.72*ease(23,29,t));
  const open=o.cut||o.transparent;
  if(!open){
   api.label('外膜',-4,1.65,1.5,'t25');api.label('内膜',4,-2.23,.66,'b77');
   api.status('二重の膜で囲まれた葉緑体','「断面を表示」を選び、チラコイドとその周囲のストロマを観察しましょう。');
   return;
  }
  if(t<10){
   api.label('光',-3.61,2.32,.23,'t30','#936008');
   api.label(t<4.08?'水':'酸素',...(t<4.08?water:oxygen).position.toArray(),'b13','#97382c');
   api.label('チラコイドの重なり',-2.6,-.89,.41,'b46','#1d673b');
   api.label('ストロマ',3.12,1.76,0,'t79','#426931');
   api.status('光を受けるチラコイド膜','光エネルギーを使ってATPとNADPHがつくられます。水の分解に伴って酸素が発生します。');
  }else if(t<20.5){
   if(t<14.3){api.label('ATP',...atp.position.toArray(),'t28','#8c5107');api.label('NADPH',...nadph.position.toArray(),'b25','#6e368d')}
   if(t<17)api.label('二酸化炭素',...carbon.position.toArray(),'t80','#833f37');
   else api.label('ストロマ',3.08,1.67,0,'t74','#416730');
   api.label('カルビン回路',1.78,-.66,.37,'b69','#096876');
   api.status('ストロマでの炭素固定','カルビン回路では、ATPとNADPHを使い、二酸化炭素を取り込んで糖のもとになる物質をつくります。');
  }else{
   api.label('カルビン回路',1.79,1.36,.41,'t62','#096876');
   api.label('デンプン粒',2.57,-1.39,.71,'b77','#89571c');
   api.status('デンプン粒の成長','光合成でできた糖の一部はデンプンに変えられ、ストロマに一時的に蓄えられます。');
  }
  if(o.follow)api.focus(-3.05+4.65*ease(6,15,t)+s,1.12*(1-ease(4,10,t))-1.1*s,.45,1.34);
 };
}
function circulation(g,api){
 const cell=plant(g,6.38,3.15,2.07),draw=lenses(g,20),particles=dots(g,108,0x428a98,9);
 const ring=mesh(g,new T.TorusGeometry(.69,.051,8,44),0xf59b13);
 ring.scale.y=.69;
 const arrows=Array.from({length:4},()=>aim(g,0x096974,.106,.62));
 const nucleus=orb(g,mat(0x9b7bcc,.72),-3.85,-1.02,1.56,.9,.76,.36);
 orb(g,0x7a51a7,-3.62,-.88,1.71,.28,.25,.19);
 const track=u=>around(u,4.94,1.71,.8);
 return (t,o)=>{
  cell(o);nucleus.material.opacity=o.transparent?.28:.72;
  api.fit(0,0,0,14.6,7.6);
  let spot;
  for(let i=0;i<20;i++){
   const u=t/30+i/20-.072+.004*sin(i*4),[x,y,a]=track(u);
   const z=.86*sin(2*tau*u)+.21*sin(3*i);
   draw(i,x,y,z,a,.56,.291,.39);
   if(i===0){spot=[x,y,z];ring.position.set(x,y,z+.4);ring.rotation.z=a}
  }
  for(let i=0;i<108;i++){
   const u=t/30+i*.618034,[x,y,a]=track(u),dv=.345*sin(i*9.3);
   particles(i,x-sin(a)*dv,y+cos(a)*dv,1.41*cos(i*2.5)+.058*sin(t+i),.04+.025*(1+sin(i*2)));
  }
  for(let i=0;i<4;i++){
   const [x,y,a]=track((i+.03)*.25-.014),m=arrows[i];
   m.visible=!o.blocked;
   m.position.set(x+.36*sin(a),y-.36*cos(a),1.46);m.rotation.z=a-PI/2;
  }
  if(o.follow)api.focus(spot[0]*.88,spot[1]*.84,spot[2],2.05);
  api.label('葉緑体',...spot,spot[1]>0?'t36':'b45','#82500a');
  api.label('中央液胞',1.2,.38,.31,'t74','#157084');
  api.label('核',-3.85,-1.02,1.56,'b16','#75459e');
  api.label('細胞壁',5.68,-2.9,1.83,'b84','#397242');
  if(o.blocked)api.status('流れが止まる','ミオシンの運動による流れだけを取り出したモデルです。ATPの供給を戻して、葉緑体を追ってみましょう。');
  else api.status('液胞の周囲を流れる細胞質','オオカナダモの葉で見られる原形質流動の例です。葉緑体の動きを目印に、細胞質の流れを確かめましょう。');
 };
}
function transport(g,api){
 const axis=V(0,1,0),unit=1.08;
 const strands=[dots(g,58,0xd94854,18),dots(g,58,0xe26f7e,18)];
 for(let i=0;i<58;i++){
  for(let s=0;s<2;s++){
   const x=-7.7+i*unit/4+s*unit/8,a=x*tau/3.24+s*PI;
   strands[s](i,x,-1.88+.173*sin(a),.165*cos(a),.198,.186,.192);
  }
 }
 const motor=branch(g), cargo=branch(motor,0,1.16,0);
 const membrane=mat(0x468bce,.95);
 // A small patch of moving endoplasmic reticulum, attached to the cargo-binding tail.
 const tubing=[
  [[-1.92,.31,-.31],[-1.1,.01,.1],[-.13,.06,.07],[.77,.29,-.12],[1.69,.06,-.22]],
  [[-.92,.04,.09],[-.74,.88,-.18],[.04,1.12,.16],[.51,1.19,.11],[.82,.25,-.12]],
  [[-.76,.77,-.2],[-1.11,1.04,-.21],[-1.41,1.39,.19]],
  [[.41,1.18,.11],[.93,1.01,.34],[1.83,1.33,.28]]
 ];
 for(const path of tubing){
  tube(cargo,path,.257,membrane);
  for(const p of [path[0],path[path.length-1]])orb(cargo,membrane,...p,.254);
 }
 const heads=[],arms=[];
 const tones=[0x107e78,0x27b59d],neck=[0xf5a836,0xffcf74];
 for(let i=0;i<2;i++){
  const s=i*2-1;
  const head=branch(g);heads.push(head);
  orb(head,tones[i],0,0,0,.395,.279,.282);
  orb(head,tones[i],.156,.14,.023,.251,.235,.248);
  orb(head,0xc6f2ec,-.201,.092,.224,.098);
  const arm=mesh(g,new T.CylinderGeometry(.081,.119,1,14),neck[i]);arms.push(arm);
  tube(motor,Array.from({length:24},(_,k)=>[s*.084*cos(.49*k),-.04+k*.038,s*.083*sin(k*.49)]),.071,tones[i]);
  orb(motor,tones[i],s*.134,.824,0,.216,.185,.186);
 }
 orb(motor,0x158c85,0,-.047,0,.16);
 const specks=dots(g,92,0x439fae,9),arrows=[];
 for(let i=0;i<3;i++){const a=aim(g,0x258f9d,.118,.76);a.rotation.z=-PI/2;arrows.push(a)}
 const nucleotide=orb(g,0xffbb22,0,0,0,.128);
 return (t,o)=>{
  api.fit(0,.27,0,15.8,6.45);
  const tick=t/3,k=Math.floor(tick),p=tick-k;
  const walk=ease(.14,.85,p),x=(-5+k+walk)*unit;
  motor.position.set(x,.049*sin(PI*walk),0);
  membrane.opacity=o.transparent?.35:o.cut?.89:1;
  for(let i=0;i<2;i++){
   const swing=k%2===i;
   const base=(-5+k)*unit;
   const foot=swing?base+(-.5+2*walk)*unit:base+.5*unit;
   const lift=swing?.67*sin(PI*walk):0;
   const loc=V(foot,-1.354+lift,(i?1:-1)*(.109+.26*lift));
   const vec=motor.position.clone().sub(loc);
   arms[i].position.copy(loc).addScaledVector(vec,.5);
   arms[i].scale.y=vec.length();arms[i].quaternion.setFromUnitVectors(axis,vec.normalize());
   heads[i].position.copy(loc);heads[i].rotation.z=(x-foot)*.35;
   if(swing){
    nucleotide.position.copy(loc).add(V(-.21-.69*(1-ease(0,.13,p)),.173+.44*(1-ease(0,.13,p)),.19));
    nucleotide.visible=!o.blocked&&p<.49;
   }
  }
  for(let i=0;i<92;i++){
   const y=-.86+3.77*(i*.618%1),r=.033+.032*sin(i*6.5)**2;
   const px=(i*.823+tick*(.51+.17*cos(i*.81)))%14.72-7.36;
   specks(i,px,y+.073*cos(t+i),-1+.52*sin(i*17),r);
  }
  arrows.forEach((m,i)=>{m.visible=!o.blocked;m.position.set(-5.58+i*4.75+.46*(p-.5),.23,.42)});
  if(o.follow)api.focus(x,.24,0,1.29);
  api.label('アクチン',o.follow?x-1.8:-4.34,-1.88,0,'b17','#a0273b');
  api.label('ミオシンXI',x,.22,0,'b65','#0d7065');
  api.label('小胞体',x+.38,2.32,.11,'t58','#2d6297');
  if(o.blocked)api.status('ミオシンの運動が止まる','ATPが供給されなくなるとミオシンは進めません。このモデルでは周囲の流れも止まります。');
  else api.status('ミオシンXIが小胞体を運ぶ','ATPを使うミオシンXIが、アクチンに沿って小胞体などを運びます。この運動が周囲の細胞質の流れを生みます。');
 };
}
function lesson(builders){
 return (root,api)=>{
  const modes=[];
  let selected=-1,hold=null,delay=0,last=0;
  return (t,o)=>{
   if(selected!==o.mode){
    if(selected>=0)modes[selected].node.visible=false;
    selected=o.mode;hold=null;delay=0;
    if(!modes[selected]){
     const node=branch(root);modes[selected]={node,draw:builders[selected](node,api)};
    }
    modes[selected].node.visible=true;
   }
   if(o.blocked){
    if(hold===null)hold=(30+t-delay)%30;
   }else{
    if(hold!==null)delay=(30+t-hold)%30;
    else if(t<last||t-last>.82)delay=0;
    hold=null;
   }
   last=t;
   modes[selected].draw(hold??((30+t-delay)%30),o);
  };
 };
}
window.makeChloroplast=lesson([lightMotion,photosynthesis]);
window.makeStreaming=lesson([circulation,transport]);
window.organelleLessons=window.organelleLessons||{};
Object.assign(window.organelleLessons,{
 chloroplast:{factory:window.makeChloroplast,modes:[
  ['光と葉緑体の移動','葉緑体を追う','','弱い光と強い光を当てたあと、光の来る方向から見ると葉緑体の見える面積はどう変わる？',
   ['449533 葉緑体','2290ec 上から当たる光','83cedf 中央液胞','f79c19 追跡する葉緑体の目印']],
  ['光合成とデンプン粒','反応を追う','','光を吸収する場所と、二酸化炭素を取り込んで糖の材料をつくる場所はどこだろう？',
   ['126839 チラコイド','acdb78 ストロマ','ff9300 ATP','9054c6 NADPH','008891 カルビン回路','dfbd79 デンプン粒']]
 ]},
 streaming:{factory:window.makeStreaming,modes:[
  ['細胞全体','葉緑体を追う','ミオシンへのATP供給を止める','細胞の上下で流れる向きはどう違う？　葉緑体が通らない中央部分には何がある？',
   ['449533 葉緑体','f59b13 追跡する葉緑体の目印','83cedf 中央液胞','147d88 細胞質の流れ']],
  ['流れが生まれるしくみ','ミオシンを追う','ミオシンへのATP供給を止める','ミオシンのどの部分がアクチンに触れ、どの部分が小胞体につながるだろう？',
   ['d94854 アクチンフィラメント','107e78 ミオシンXI','468bce 小胞体','ffbb22 ATP','258f9d 細胞質の流れ']]
 ]}
});
})();
