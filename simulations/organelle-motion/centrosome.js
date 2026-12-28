// Animal centrosome. Coordinates in the close-ups and spindle are schematic.
(()=>{
'use strict';
const T=THREE,{PI,cos,sin,acos,sqrt,abs,min,max}=Math,tau=2*PI;
const V=(...p)=>new T.Vector3(...p),Y=V(0,1,0);
const clamp=x=>max(0,min(1,x)),ease=(t,l,r)=>{const x=clamp((t-l)/(r-l));return x*x*(3-2*x)};
const hues=[0x116899,0x20a7a5,0x67d5ac],ink=['#145a86','#006d71','#137c5a'],violet='#6953a5',ochre='#934c04';
function group(g,x=0,y=0,z=0){
 const p=new T.Group();g.add(p);p.position.set(x,y,z);return p
}
function paint(color,a=1){
 return new T.MeshPhongMaterial({color,shininess:30,specular:0x444444,side:T.DoubleSide,
   transparent:a<1,depthWrite:a===1,opacity:a})
}
function mesh(g,geo,c,a){const b=new T.Mesh(geo,paint(c,a));g.add(b);return b}
function ball(g,x,y,z,w,h,d,c,a){
 const m=mesh(g,new T.SphereGeometry(1,22,14),c,a);
 m.scale.set(w,h,d);m.position.set(x,y,z);return m
}
function rod(b,p,q,r){
 const dir=q.clone().sub(p),l=dir.length();
 b.position.copy(p).lerp(q,.5);b.scale.set(r,l,r);
 b.quaternion.setFromUnitVectors(Y,dir.normalize())
}
function batch(g,geo,count){
 const b=new T.InstancedMesh(geo,paint(0xffffff),count),pose=new T.Object3D(),color=new T.Color();
 b.frustumCulled=false;g.add(b);
 let k=0;
 function put(c){pose.updateMatrix();b.setMatrixAt(k,pose.matrix);b.setColorAt(k++,color.set(c))}
 return {
   dot(p,r,c){pose.position.copy(p);pose.scale.setScalar(r);pose.quaternion.identity();put(c)},
   line(p,q,r,c){rod(pose,p,q,r);put(c)},
   flush(){b.count=k;b.instanceMatrix.needsUpdate=true;if(k)b.instanceColor.needsUpdate=true;k=0}
 }
}
// A forms a complete tube. B and C are truncated against the outer
// surface of the preceding tubule, which closes the adjacent lumen.
const R=.166,r=.112,d=.252;
function shell(full,half,segments){
 const pos=[],norm=[],idx=[],a0=full?PI:PI-acos(d/(2*R)),a1=full?PI:PI-acos((d*d+r*r-R*R)/(2*d*r));
 function band(kind){
  const start=pos.length/3;
  for(let i=0;i<=segments;i++)for(let j=0;j<2;j++){
   const u=2*i/segments-1,outer=kind<2?kind===0:j===0,
     front=kind<2?j===1:kind===2,rad=outer?R:r,a=u*(outer?a0:a1);
   pos.push(rad*cos(a),rad*sin(a),front?half:-half);
   if(kind<2)norm.push((outer?1:-1)*cos(a),(outer?1:-1)*sin(a),0);
   else norm.push(0,0,front?1:-1);
   if(j&&i){
    const n=start+2*i;
    if(kind===0||kind===2)idx.push(n-2,n,n-1,n-1,n,n+1);
    else idx.push(n-2,n-1,n,n-1,n+1,n)
   }
  }
 }
 for(let k=0;k<4;k++)band(k);
 const geo=new T.BufferGeometry();geo.setIndex(idx);
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));return geo
}
function centriole(g,half,single=false){
 const count=single?1:9,pose=new T.Object3D();
 const markers=[];
 for(let j=0;j<3;j++){
  const b=new T.InstancedMesh(shell(!j,half,single?64:24),paint(hues[j]),count);
  g.add(b);b.frustumCulled=false;
  for(let k=0;k<count;k++){
   const a=k*tau/9+.11,dir=single?0:a+.86;
   const base=single?V(-d,0,0):V(.85*cos(a),.85*sin(a),0);
   const p=base.add(V(j*d*cos(dir),j*d*sin(dir),0));
   pose.position.copy(p);pose.rotation.z=dir;pose.updateMatrix();b.setMatrixAt(k,pose.matrix);
   if(k===0)markers.push(p)
  }
 }
 return markers
}
function pair(g){
 const l=group(g,-1.97,.1,.1),b=group(g,1.97,-.08,.1);
 const axis=V(.83,.46,0).normalize(),z=V(0,0,1);
 l.quaternion.setFromUnitVectors(z,axis);
 b.quaternion.setFromUnitVectors(z,V(-axis.y,axis.x,.57).normalize());
 centriole(l,1.69);centriole(b,1.69);
 return [l,b]
}
function cloud(g,scale=1){
 const dust=batch(g,new T.SphereGeometry(1,7,5),360);
 const dots=group(g);
 for(const s of [-1,1]){
  const m=ball(dots,s*1.68,0,-.22,2.58,2.29,1.98,0xa595db,.085);
  m.scale.multiplyScalar(scale)
 }
 for(let i=0;i<360;i++){
  const a=i*2.4,h=1-(i+.5)/180,v=sqrt(1-h*h),t=.62+.38*((i*.7824)%1);
  const pt=V((i%2?1:-1)*1.68+2.37*t*v*cos(a),2.24*t*h,1.92*t*v*sin(a)-.24);
  dust.dot(pt,.026+.038*((i*.406)%1),i%3?0x9680c6:0xb4acdc)
 }
 dust.flush()
}
function nucleator(g,p,q,size){
 const u=q.clone().sub(p).normalize();
 const rim=mesh(g,new T.TorusGeometry(size*1.04,size*.31,10,32),0xf39c23);
 rim.position.copy(p);rim.quaternion.setFromUnitVectors(V(0,0,1),u);
 const ray=mesh(g,new T.CylinderGeometry(1,1,1,18,1,true),0x1196a0);
 rod(ray,p,q,size);
 const lip=mesh(g,new T.TorusGeometry(.92*size,.085*size,6,20),0x54ded1);
 lip.position.copy(q);lip.quaternion.copy(rim.quaternion)
}
function model(root,api){
 const build=[
  g=>{
   pair(g);cloud(g);
   for(let i=0;i<14;i++){
    const a=i*tau/14+.17,c=cos(a),s=sin(a),z=.42*sin(3*a)-.55;
    const p=V(3.89*c,2.03*s,z),q=V(5.48*c,3.28*s,z+.65*cos(4*a));
    nucleator(g,p,q,.084)
   }
   return o=>{
    api.fit(0,0,0,12,7.53);
    api.label('中心小体',-2.38,.28,1,'t24',ink[0]);
    api.label('中心小体',1.68,.56,1.21,'t69',ink[0]);
    api.label('中心小体周辺物質',-.93,-1.5,.08,'b31',violet);
    api.label('微小管',4.54,-.73,-.56,'b84',ink[1]);
    api.status('動物細胞の中心体','典型的な動物細胞では、2本の中心小体がほぼ直角に並び、タンパク質が周囲を包みます。中心体全体を包む膜はありません。')
   }
  },
  g=>{
   centriole(g,1.77);
   return o=>{
    const a=V(0,0,1).applyQuaternion(o.rotation),f=x=>3.82*abs(x)+3.18*sqrt(max(0,1-x*x));
    api.fit(0,0,0,f(a.x),f(a.y));
    api.label('三連微小管',.055,1.0,1.77,'t49',ink[1]);
    api.label('中心小体の内側',0,0,1.75,'b52',ink[0]);
    api.status('中心小体を端から見る','3本の微小管がまとまった組を、円周に沿って数えてみましょう。1本の中心小体には、三連微小管が9組並びます。')
   }
  },
  g=>{
   centriole(g,.41,true);
   return o=>{
    const a=V(0,0,1).applyQuaternion(o.rotation);
    api.fit(0,0,0,1+.68*abs(a.x),.58+.84*abs(a.y));
    for(let j=0;j<3;j++)api.label(['A小管','B小管','C小管'][j],(j-1)*d,.142,.41,['t19','t50','t81'][j],ink[j]);
    api.label('共有する壁',-.117,-.049,.41,'b47',violet);
    api.status('三連微小管の断面','A小管は一周つながった管です。B小管はA小管と、C小管はB小管と壁の一部を共有しています。')
   }
  },
  g=>{
   const cent=group(g,-2.59,-.37,-1.01);cent.rotation.set(.22,-.67,.35);
   centriole(cent,1.66);
   ball(g,-2.12,-.14,-.89,2.88,2.49,2.33,0xa094df,.14);
   const dust=batch(g,new T.SphereGeometry(1,8,6),215);
   for(let i=0;i<215;i++){
    const a=i*2.4,t=sqrt(i/215);
    dust.dot(V(-2.12+2.76*t*cos(a),2.3*t*sin(a),-.85+sin(i*2.89)*1.45),.043+.045*(i*.16%1),0xa894d5)
   }
   dust.flush();
   nucleator(g,V(.05,0,.43),V(4.37,.89,1.74),.35);
   nucleator(g,V(-.72,1.49,-1.2),V(2.57,2.63,-.94),.16);
   nucleator(g,V(-.69,-1.71,-.55),V(3.81,-2.53,-.01),.2);
   return o=>{
    api.fit(-.27,0,0,10.7,6);
    api.label('中心小体周辺物質',-1.21,1.19,.07,'t24',violet);
    api.label('微小管',3.35,.74,1.83,'t79',ink[1]);
    api.label('γチューブリン環複合体',.05,-.35,.46,'b53',ochre);
    api.status('微小管が伸び始める場所','微小管は中心小体の周りにあるタンパク質の集まりから伸びます。オレンジ色のγチューブリン環複合体が形成の起点です。')
   }
  }
 ];
 const parts=[];
 return o=>{
  if(!parts[o.section]){
   const node=group(root);parts[o.section]={node,show:build[o.section](node)}
  }
  parts.forEach(({node},i)=>node.visible=i===o.section);
  parts[o.section].show(o)
 }
}
function spindle(root,api){
 const envelope=ball(root,0,0,0,2.7,2.78,2.36,0x7c76cb,.16);
 ball(root,0,0,0,6.93,4.31,4.31,0x42baac,.064);
 const sides=[-1,1],poles=sides.map(s=>{
  const a=group(root);a.scale.setScalar(.164);a.rotation.z=s*.7;
  pair(a);ball(a,0,0,0,4.3,2.84,2.64,0x9273c7,.24);return a
 });
 const dna=[[-.91,1.29,-.48],[-.39,-.44,.49],[1.34,-.83,-.28]].map(([x,y,z],i)=>{
  const a=group(root);
  for(const s of sides){
   const points=[V(.55*s,.64,0),V(.32*s,.4,.07),V(.13*s,0,0),V(.3*s,-.4,-.05),V(.45*s,-.65,0)];
   const col=s>0?0xc260b3:0x9853b1;
   mesh(a,new T.TubeGeometry(new T.CatmullRomCurve3(points),18,.128,9),col);
   for(const p of [points[0],points[4]])ball(a,p.x,p.y,p.z,.128,.128,.128,col);
   ball(a,s*.242,0,0,.078,.135,.157,0xfb9b23)
  }
  return {x,y,z,node:a}
 });
 const rays=batch(root,new T.CylinderGeometry(1,1,1,7),550);
 function fiber(p,q,offset,f,r,c){
  if(f<=0)return;
  const n=12;let a=p;
  for(let j=1;j<=n;j++){
   const u=j*f/n;
   const b=p.clone().lerp(q,u).addScaledVector(offset,sin(PI*u));
   rays.line(a,b,r,c);a=b
  }
 }
 return (t,o)=>{
  const split=ease(t,0,8),attach=o.blocked?0:ease(t,8,16),aligned=o.blocked?0:ease(t,16,25);
  envelope.visible=t<9;envelope.material.opacity=.16*(1-ease(t,5,9));
  for(let j=0;j<dna.length;j++){
   const {x,y,z,node}=dna[j];
   node.position.set(x*(1-aligned),y+(1.74*(1-j)-y)*aligned,z*(1-aligned));
   node.rotation.set(.18*(j-1)*(1-aligned),.32*sin(3*j+1)*(1-aligned),(.5-j*.4)*(1-aligned))
  }
  for(let i=0;i<2;i++){
   const s=sides[i],a=split*1.33+.24,p=V(s*4.72*sin(a),3.33*cos(a),0);
   poles[i].position.copy(p);
   if(o.blocked)continue;
   for(let j=-4;j<=4;j++){
    const b=j*.49,aim=V(s*sin(a)*cos(b)+s*cos(a)*sin(b),cos(a)*cos(b)-sin(a)*sin(b),.28*sin(j*3.17+2)).normalize();
    const end=p.clone().addScaledVector(aim,1.58+.21*sin(t*1.64+j));
    if(end.x*end.x/48+end.y*end.y/18<1)rays.line(p,end,.028,0x46b9ae)
   }
   for(let j=0;j<3;j++){
    const node=dna[j].node;
    const dest=V(.27*s,0,0).applyQuaternion(node.quaternion).add(node.position);
    const start=p.clone().add(V(-.18*s,.15*(1-j),0));
    for(let k=-1;k<=1;k++){
     const curve=V(0,.59*(1-j)+k*.09,.26*(1-j)+k*.11);
     fiber(start,dest,curve,ease(attach,.055*j,.81+.07*j),.034,0x007b8a)
    }
   }
   for(const v of sides)for(let k=-1;k<=1;k++){
    const end=V(-1.35*s,v*(2.73+.09*s),k*.37);
    fiber(p,end,V(0,v*1.12,k*.4),ease(t,8,17),.032,0x46b9ae)
   }
  }
  rays.flush();
  if(o.follow)api.fit(poles[0].position.x,poles[0].position.y,0,5.3,4.3);
  else api.fit(0,0,0,14.67,9.36);
  const pole=(i,slot)=>api.label('中心体',...poles[i].position.toArray(),slot,ink[0]);
  pole(0,'t17');pole(1,'t83');
  if(!o.follow){
   const lower=dna[2].node;
   const site=V(-.32,-.4,-.05).applyQuaternion(lower.quaternion).add(lower.position);
   api.label('染色体',...site.toArray(),'b41',violet);
   if(t<6)api.label('核膜',-2.08,-1.7,.35,'b17',violet);
   if(!o.blocked&&t>=14){
    const top=dna[0].node,pt=V(.24,0,0).applyQuaternion(top.quaternion).add(top.position);
    api.label('動原体',...pt.toArray(),'t60',ochre)
   }
   if(!o.blocked&&t>=16){
    const dst=V(.27,0,0).applyQuaternion(lower.quaternion).add(lower.position);
    const near=poles[1].position.clone().add(V(-.18,-.15,0)).lerp(dst,.5).add(V(0,-.59,-.26));
    api.label('紡錘糸',...near.toArray(),'b81',ink[1])
   }
  }
  if(o.blocked)api.status('微小管の形成を阻害','中心体の位置を同じにして比べます。微小管が伸びないと、紡錘体ができず、染色体が細胞の中央に整列できません。');
  else if(t<8)api.status('2つの中心体が離れる','分裂に先立って複製された中心体が、核の両側に分かれていきます。核膜がしだいに崩れます。');
  else if(t<16)api.status('紡錘体ができる','中心体から伸びた微小管の一部が、染色体の動原体に結合します。反対側から伸びた微小管どうしが重なる部分にも注目しましょう。');
  else if(t<25)api.status('染色体が中央に集まる','姉妹染色分体の動原体に、それぞれ反対の極から伸びる微小管が結合し、染色体が移動します。');
  else api.status('分裂中期の紡錘体','染色体が両極のほぼ中間に並んでいます。各染色体の動原体から紡錘糸をたどると、左右の極につながります。')
 }
}
function factory(root,api){
 const fixed=group(root),moving=group(root);
 const show=model(fixed,api);let animate;
 return (t,o)=>{
  fixed.visible=o.mode===1;moving.visible=!fixed.visible;
  if(fixed.visible)show(o);
  else{
   if(!animate)animate=spindle(moving,api);
   animate(t,o)
  }
 }
}
window.organelleLessons=window.organelleLessons||{};
window.organelleLessons.centrosome={
 factory,structureMode:1,parts:['全体','中心小体','三連微小管','周辺物質'],oblique:[.28,-.53,.05],above:.68,modes:[
  ['紡錘体の形成','左の中心体を追う','微小管の形成を阻害する','左右の中心体から伸びた微小管は、染色体のどこにつながるだろう。',
   ['116899 中心小体','007b8a 動原体につながる微小管','46b9ae その他の微小管','9853b1 染色体','fb9b23 動原体']],
  ['内部構造','','','1本の中心小体を端から見たとき、微小管の3本組はいくつあるだろう。',
   ['116899 A小管','20a7a5 B小管','67d5ac C小管','9680c6 中心小体周辺物質','f39c23 γチューブリン環複合体','1196a0 微小管']]
 ]
};
})();
