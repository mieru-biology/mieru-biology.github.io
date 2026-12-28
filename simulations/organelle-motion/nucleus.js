// Nuclear envelope, transcription and nucleolar assembly.
(()=>{
'use strict';
const T=THREE,{PI,cos,sin,hypot,sqrt}=Math,TAU=2*PI;
const V=(...a)=>new T.Vector3(...a), mix=(a,b,p)=>a+(b-a)*p;
function ease(x,l,h){const t=Math.min(1,Math.max(0,(x-l)/(h-l)));return t*t*(3-2*t)}
function group(root,x=0,y=0,z=0){const g=new T.Group();root.add(g);g.position.set(x,y,z);return g}
function mat(color,alpha=1){return new T.MeshStandardMaterial({color,roughness:.58,side:T.DoubleSide,transparent:alpha<1,opacity:alpha,depthWrite:alpha>=1})}
function alpha(m,a){m.transparent=a<1;m.depthWrite=a>=1;m.opacity=a}
function mesh(g,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);g.add(o);o.position.set(x,y,z);return o}
function egg(g,m,x,y,z,a,b=a,c=a){const o=mesh(g,new T.SphereGeometry(1,24,16),m,x,y,z);o.scale.set(a,b,c);return o}
function tube(g,m,r,pts){
 return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),Math.max(10,pts.length*2),r,8),m)
}
// Thin shells use the same parameterization for front and back so the cut is reversible.
function surface(g,m,u,v,point,skip){
 const geo=new T.PlaneGeometry(1,1,u,v),p=geo.attributes.position,ix=[];
 for(let j=0;j<=v;j++)for(let i=0;i<=u;i++){
  const k=j*(u+1)+i;p.setXYZ(k,...point(i/u,j/v));
  if(i<u&&j<v&&!(skip&&skip(point((i+.5)/u,(j+.5)/v))))ix.push(k,k+u+1,k+1,k+1,k+u+1,k+u+2)
 }
 geo.setIndex(ix);geo.computeVertexNormals();return mesh(g,geo,m)
}
function beads(g,n){
 const o=new T.InstancedMesh(new T.SphereGeometry(1,10,8),mat(0xffffff),n),d=new T.Object3D(),c=new T.Color();
 g.add(o);o.frustumCulled=false;o.count=0;
 return {clear(){o.count=0},put(color,x,y,z,a,b=a,h=a,r=0){
  d.position.set(x,y,z);d.scale.set(a,b,h);d.rotation.z=r;d.updateMatrix();o.setMatrixAt(o.count,d.matrix);o.setColorAt(o.count++,c.set(color))
 },commit(){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}}
}
const deep=0x6742ad,lilac=0xae88df,cargo=0xfc7913,teal=0x008c80,green=0x53ce9f;
// One ribosome type, shown with two asymmetrical subunits.
function unit(g,large){
 const p=group(g),m=mat(large?deep:lilac);
 if(large){
  egg(p,m,0,0,0,.50,.51,.46);egg(p,m,.17,.35,-.13,.31,.27,.28);
  egg(p,m,-.12,-.34,.12,.32,.30,.27);egg(p,m,.32,-.1,.21,.26,.24,.19)
 }else{
  egg(p,m,.02,0,0,.25,.52,.32);egg(p,m,.04,.34,.05,.32,.28,.32);egg(p,m,-.08,-.24,.13,.21,.23,.21)
 }return p
}
window.makeNucleus=function(root,api){
 const cx=-2.55,R=3.52,r=3.12,cap=.087,gate=.87;
 const front=group(root),back=group(root),section=group(root),staticB=beads(back,1000),staticF=beads(front,800),moving=beads(root,440);
 const outside=mat(0x549ddd),inside=mat(0x977ace),fill=mat(0xb0eaff),border=mat(0x266ea9),ib=mat(0x6e4fa7);
 const rim=mat(0x085f70),edge=mat(0x46b9b3);
 const pores=[[gate,0],[1.75,-.6],[2.36,-.75],[2.04,-2.5],[1.05,-2.68],[1.35,.8],[2.31,.85],[2,2.25],[.73,1.65],[2.84,1.54]];
 const dirs=pores.map(([a,b])=>V(cos(a),sin(a)*cos(b),sin(a)*sin(b)));
 const hole=([x,y,z])=>{const d=V(x-cx,y,z).normalize();return dirs.some(n=>d.dot(n)>.9944)};
 function sphere(a,b,k){return [cx+k*cos(a),k*sin(a)*cos(b),k*sin(a)*sin(b)]}
 function bulb(u,b){return sphere(mix(cap,PI,u),b,R)}
 // Only the outer nuclear membrane opens into the ER. The inner membrane
 // stays closed here. In section the two edges of each join are visible.
 for(const side of [-1,1]){
  const g=side>0?front:back,dots=side>0?staticF:staticB;
  surface(g,outside,96,92,(u,v)=>bulb(u,side*v*PI),hole);
  surface(g,inside,92,92,(u,v)=>sphere(u*PI,side*v*PI,r),hole);
  for(let i=0;i<62;i++){
   const a=.17+2.77*((i*.618)%1),b=side*PI*(i+.5)/62,p=sphere(a,b,R+.094);
   if(!hole(p))dots.put(deep,...p,.105)
  }
 }
 for(const b of [0,PI]){
  const ranges=b===0?[[cap,gate-.112],[gate+.112,PI]]:[[cap,PI]];
  for(const [a,c] of ranges){
   const arc=k=>Array.from({length:64},(_,i)=>sphere(mix(a,c,i/63),b,k));
   tube(section,border,.054,arc(R));tube(section,ib,.057,arc(r));
   surface(section,fill,64,1,(u,v)=>sphere(mix(a,c,u),b,mix(r,R,v)))
  }
  tube(section,ib,.057,Array.from({length:15},(_,i)=>sphere(cap*i/14,b,r)));
  surface(section,fill,20,1,(u,v)=>sphere(cap*u,b,mix(r,R,v)));
 }
 // A stack of curved, flattened sacs tangent to the envelope. Each row
 // specifies radius, lower and upper end, half depth and incoming neck y.
 const sacs=[[4.48,-3.20,2.33,1.54,0],[5.59,-3.48,2.13,1.78,.98],
             [6.70,-3.30,2.27,1.68,-.88],[7.81,-3.55,1.65,1.58,.50]];
 const neck=R*sin(cap),last=sacs.length-1;
 function span(i,y){
  const [,lo,hi]=sacs[i];
  return Math.max(0,1-((2*y-lo-hi)/(hi-lo))**10)
 }
 // The membrane closes smoothly at both the long edges and the tips.
 function wall(i,face,y,z=0){
  if(i<0)return [cx+sqrt(R*R-y*y-z*z),y,z];
  const [radius,,,width]=sacs[i];
  const d=.229*face*sqrt(Math.max(0,span(i,y)-(z/width)**6));
  const bend=sqrt((radius+d)**2-y*y-z*z)-radius-d;
  return [cx+radius+d+bend*(1+.105*i)+.047*sin(2.25*y+.62*i+1.8*z),y,z]
 }
 const tip=(lo,hi,u)=>mix(lo,hi,.5-.5*cos(PI*u));
 const sample=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n));
 let ribosome;
 for(let i=0;i<=last;i++){
  const [,lo,hi,width,entry]=sacs[i],exit=sacs[i+1]?.[4];
  const joins=[entry,exit].filter(Number.isFinite);
  const limits=[lo,...joins.flatMap(y=>[y-neck,y+neck]).sort((a,b)=>a-b),hi];
  for(let k=1;k<limits.length;k++){
   const a=limits[k-1],b=limits[k],at=u=>tip(a,b,u),n=Math.max(10,Math.ceil((b-a)*10));
   surface(section,fill,n,1,(u,v)=>wall(i,2*v-1,at(u)));
   for(const face of [-1,1]){
    const join=face<0?entry:exit,open=join!=null&&Math.abs((a+b)*.5-join)<1e-6;
    // The circular boundaries of the two holes coincide with the ends
    // of a short connecting tube. No membrane crosses the lumen.
    for(const side of [-1,1])surface(side>0?front:back,outside,n,12,(u,v)=>{
     const y=at(u),z0=open?neck*sin(PI*u):0,z1=width*span(i,y)**(1/6);
     return wall(i,face,y,side*mix(z0,z1,sin(PI*v/2)))
    });
    if(!open)tube(section,border,.043,sample(n,u=>wall(i,face,at(u))))
   }
  }
  // The ends flare to meet the walls and the centre narrows.
  function bridge(u,dy,dz){
   const radius=neck-.112*(1-(2*u-1)**4);
   const y=entry+radius*dy,z=radius*dz;
   const x0=wall(i-1,1,y,z)[0],x1=wall(i,-1,y,z)[0];
   return [tip(x0,x1,u),y,z]
  }
  for(const side of [-1,1]){
   surface(side>0?front:back,outside,12,20,(u,v)=>bridge(u,cos(PI*v),side*sin(PI*v)));
   tube(section,border,.043,sample(12,u=>bridge(u,side,0)))
  }
  surface(section,fill,12,16,(u,v)=>bridge(u,cos(PI*v),0));
  // Paired subunits sit on both cytosol-facing surfaces, leaving the
  // inter-sheet passages clear. The offset follows the local normal.
  for(const face of [-1,1])for(let row=-3;row<=3;row++){
   const dots=row>0?staticF:staticB,join=face<0?entry:exit;
   for(let j=0;j<13;j++){
    const p=j+row*3.7+i*1.8+face;
    const y=mix(lo+.34,hi-.34,(j+.16*sin(3.1*p)+.14*face)/12);
    const z=row===0?-.095:width*(row*.245+.04*cos(p*4));
    if((row!==0&&sin(p*7.21)>.53)||(join!=null&&hypot(y-join,z)<neck+.17)||span(i,y)-(z/width)**6<.16)continue;
    const at=(dy,dz)=>wall(i,face,y+dy,z+dz)[0];
    const N=V(.02,at(-.01,0)-at(.01,0),at(0,-.01)-at(0,.01)).normalize().multiplyScalar(face);
    const base=V(...wall(i,face,y,z)),large=base.clone().addScaledVector(N,.084);
    dots.put(deep,...large.toArray(),.101,.107,.106);
    dots.put(lilac,...base.addScaledVector(N,.193).toArray(),.075,.077,.078);
    if(i===last&&face===1&&row===0&&j===2)ribosome=large.toArray()
   }
  }
 }
 // Trace the centre of the lumen through the exact same necks. The
 // orange sphere is a visual guide, not a protein transport pathway.
 const trace=sample(54,u=>sphere(1.82*(1-u),PI,(r+R)/2));
 for(let i=0;i<=last;i++){
  const y=sacs[i][4],next=sacs[i+1]?.[4]??sacs[i][1]+.62;
  const a=trace[trace.length-1][0],b=wall(i,0,y)[0];
  for(let n=1;n<=8;n++)trace.push([mix(a,b,n/8),y,0]);
  for(let n=1;n<=20;n++)trace.push(wall(i,0,mix(y,next,n/20)))
 }
 const lumen=new T.CatmullRomCurve3(trace.map(p=>V(...p)));
 staticB.commit();staticF.commit();
 let gateFull,gateCut;
 for(const [i,n] of dirs.entries()){
  const p=group(n.z<=0?back:front,cx+n.x*3.32,n.y*3.32,n.z*3.32);
  p.quaternion.setFromUnitVectors(V(0,0,1),n);
  const scale=i===0?1:.84;p.scale.set(scale,scale,1);
  // In the structural section the near half of this pore opens with
  // the two membranes, exposing the passage through the envelope.
  if(i===0){
   gateFull=group(p);gateCut=group(p);gateCut.visible=false;
   for(const end of [-1,1]){
    mesh(gateCut,new T.TorusGeometry(.40,.082,8,26,PI),edge,0,0,end*.235).rotation.z=gate-PI/2
   }
   mesh(gateCut,new T.CylinderGeometry(.407,.407,.49,24,1,true,gate,PI),rim).rotation.x=PI/2
  }
  const whole=i===0?gateFull:p;
  for(const end of [-1,1]){
   mesh(whole,new T.TorusGeometry(.40,.082,8,32),edge,0,0,end*.235);
  }
  mesh(whole,new T.CylinderGeometry(.407,.407,.49,20,1,true),rim).rotation.x=PI/2;
 }
 const nuclear=group(back,-3.25,-1.17,.03),nm=mat(0xc05794);
 egg(nuclear,nm,0,0,0,1.02,.96,.89);
 const texture=beads(nuclear,128);
 for(let i=0;i<108;i++){
  const k=2*(i+.5)/108-1,q=sqrt(1-k*k),a=i*2.4;
  texture.put(i%3===0?0xe481a7:0xc34884,q*cos(a)*.862,.81*k,.76*q*sin(a),.17+.06*sin(i))
 }
 texture.commit();
 const dna=group(back),dnaA=mat(0x326bb0),dnaB=mat(0x59b7cb);
 function axis(u){return [-5.15+4.71*u,.35+.75*sin(u*2.7),.35+.14*cos(6*u)]}
 function helix(u,s){const [x,y,z]=axis(u);return [x,y+s*.205*sin(11*PI*u),z+s*.205*cos(11*PI*u)]}
 for(const s of [-1,1])tube(dna,s<0?dnaA:dnaB,.066,Array.from({length:96},(_,i)=>helix(i/95,s)));
 for(let i=0;i<36;i++)tube(dna,dnaB,.031,[helix(i/36,-1),helix(i/36,1)]);
 const loops=mat(0xb39acb,.68);
 const chromatin=(j,i)=>{
  const a=2.4*j+2*i/41;return [cx+(2.21+.32*sin(i*.98))*cos(a),(2.13+.36*cos(i*.98))*sin(a),-1.08+.31*sin(i*.74)]
 };
 for(let j=0;j<3;j++)tube(back,loops,.067,Array.from({length:42},(_,i)=>chromatin(j,i)));
 const enzyme=group(back),pol=mat(0xf29c2b);
 egg(enzyme,pol,0,0,-.08,.42,.44,.36);egg(enzyme,pol,.12,-.10,.25,.31,.27,.26);
 const parts=[unit(root,false),unit(root,true)];
 const port=k=>sphere(gate,0,k),P=port(3.43),label=(s,p,slot,c)=>api.label(s,...p,slot,c);
 const poreColor='#006669',rnaColor='#006f62',erColor='#245f98';
 const route=new T.CatmullRomCurve3([[-3.25,-1.18,.48],[-1.59,-.67,.64],[-1.33,1.25,.15],port(2.51),port(3.33),port(4.22),[1.02,3.07,.12],[3.25,2.84,.32],[5.74,2.72,.22]].map(p=>V(...p)));
 const strip=new T.CatmullRomCurve3([[-4.28,1.32,.45],[-3.48,1.73,.42],[-2.28,1.65,.32],port(2.66),port(3.35),port(4.27),[1.32,3.08,.1],[3.17,2.78,.1],[6.13,2.86,.25]].map(p=>V(...p)));
 // Localized examples of rRNA and protein within the nucleolus.
 const assembly=group(nuclear),rmat=mat(green),pmat=mat(deep);
 const path=sample(60,u=>[-.65+1.28*u+.092*sin(8*PI*u),.33*sin(3*PI*u)+.082*cos(8*PI*u),.93+.03*sin(4*PI*u)]);
 tube(assembly,rmat,.052,path);
 for(const [x,y] of [[-.4,.18],[-.11,-.25],[.42,.36],[.57,.08]]){
  egg(assembly,pmat,x,y,.97,.115,.105,.094);
  egg(assembly,pmat,x+.07,y+.078,.93,.077)
 }
 function inspect(o){
  const face=V(0,0,1).applyQuaternion(o.rotation).z;
  const open=o.transparent||o.cut&&face>.47;
  const bare=!o.cut&&!o.transparent;
  const mark=(...a)=>{if(face>.47||o.transparent)label(...a)};
  const ncolor='#922f66',violet='#5b338f';
  if(o.section===1){
   api.fit(-.85,2.55,0,4.56,3);
   mark('核膜孔',P,'t77',poreColor);
   mark('外膜',sphere(1.34,0,R),'t20',erColor);
   if(open){
    mark('内膜',sphere(1.39,0,r),'b19','#694992');
    mark('膜の間の空間',sphere(.59,0,3.32),'b79',erColor)
   }
   api.status('核膜と核膜孔','核膜は外膜と内膜からなります。核膜孔では2枚の膜がつながり、RNAやタンパク質の通り道ができます。')
  }else if(o.section===2){
   if(bare){
    api.fit(cx,0,0,8.2,8.05);mark('核膜',sphere(2.26,0,R),'t26',erColor);
    api.status('核小体の位置','手前の膜を開くか、膜を透過させると、核の中にある核小体が見えます。');return
   }
   api.fit(-3.22,-1.12,.54,4.88,3.82);
   if(open){
    mark('核小体',[-3.87,-1.52,.61],'b27',ncolor);
    mark('rRNA',V(...path[18]).add(nuclear.position).toArray(),'t23',rnaColor);
    mark('タンパク質',[-2.83,-.81,1],'t78',violet);
   }
   api.status('核小体','ピンク色の核小体には膜がありません。ここでrRNA（リボソームRNA）とタンパク質から、大小のリボソームサブユニットが組み立てられます。')
  }else if(o.section===3){
   api.fit(2.55,-.43,0,7.48,7.18);
   mark('核膜の外膜',sphere(.5,0,R),'t19',erColor);
   mark('粗面小胞体',wall(last,1,1.28),'t78',erColor);
   if(open)mark('小胞体の内腔',wall(0,0,-1.52),'b23',erColor);
   mark('リボソーム',ribosome,'b80',violet);
   api.status('核膜から続く粗面小胞体','外膜をたどると粗面小胞体の膜に続きます。核膜の内膜と外膜の間の空間は、小胞体の内腔につながっています。')
  }else{
   api.fit(-.18,0,0,12.86,7.98);
   mark('核膜',sphere(2.32,0,R),'t14',erColor);
   mark('核膜孔',P,'t47',poreColor);
   mark('粗面小胞体',wall(last,1,1.28),'t83',erColor);
   if(open){
    mark('DNA',helix(.12,1),'b12','#295d9b');
    mark('核小体',[-3.1,-1.15,.92],'b40',ncolor)
   }
   mark('リボソーム',ribosome,'b84',violet);
   if(bare)api.status('核の外側','核を包む二重の膜を核膜といいます。核膜の外膜は粗面小胞体の膜に続き、どちらにもリボソームが付いています。');
   else api.status('核と核小体','核の中の薄紫色の糸は、DNAとタンパク質からなるクロマチンです。青い二重らせんはDNAの一部を拡大したものです。')
  }
 }
 return (t,o)=>{
  const m=o.mode;
  gateCut.visible=m===3&&o.cut;gateFull.visible=!gateCut.visible;
  assembly.visible=m===3&&o.section===2;
  front.visible=!o.cut;section.visible=o.cut;
  alpha(outside,o.transparent?.23:1);alpha(inside,o.transparent?.2:1);alpha(fill,o.transparent?.32:1);
  moving.clear();enzyme.visible=m===1&&t<11.85;
  parts.forEach(p=>p.visible=m===2);
  if(m===3){moving.commit();inspect(o);return}
  let target=[0,0,0];
  if(m===0){
   target=lumen.getPointAt(ease(t,1,28)).toArray();
   target[2]=.08;
   moving.put(cargo,...target,.146);
   if(o.cut||o.transparent)label('核膜の内膜',sphere(2.3,0,r),'t15','#694992');
   label('核膜の外膜',sphere(1.42,0,R),'t42',erColor);
   label('粗面小胞体',wall(last,1,1.28),'t84',erColor);
   if(o.cut||o.transparent)label('核小体',[-3.1,-1.15,.95],'b18','#922f66');
   if(o.cut||o.transparent)label('空間の目印',target,'b54','#9c4808');
   label('リボソーム',ribosome,'b89','#5b338f');
   if(!o.cut)api.status('核に沿って重なる粗面小胞体','模型を回すと、平たい袋の広い面が見えます。紫色のリボソームは、膜の細胞質側に付いています。');
   else if(t<10)api.status('核を包む二重の膜','内膜と外膜の間にあるオレンジ色の目印を追いましょう。水色の空間はどこまで続くでしょうか。');
   else if(t<15)api.status('外膜から粗面小胞体へ','核膜の外膜が粗面小胞体の膜へと続きます。内膜は核の中身を包んでいます。');
   else if(t<22)api.status('核に沿って重なる粗面小胞体','平たい袋が核の丸みに沿って重なっています。袋の外側に並ぶ紫色の粒がリボソームです。');
   else api.status('ひと続きの空間','核膜の内膜と外膜の間は、小胞体の内側（内腔）まで続いています。オレンジ色の目印でそのつながりを示しました。');
  }else if(m===1){
   const u=ease(t,.5,11),base=axis(.08+.78*u),release=ease(t,11,15),go=ease(t,15,27);
   enzyme.position.set(...base);
   const n=Math.floor(7+u*36);
   for(let i=0;i<n;i++){
    const a=i/42,k=.18*a+(o.blocked?.092:.82)*go;
    const p=strip.getPointAt(k).toArray(),q=[base[0]-a*2.37,base[1]+.14+sqrt(a)*.74,.47+sin(7*a)*.23];
    const pos=p.map((e,j)=>mix(q[j],e,release));pos[1]+=.088*sin(a*21+t*1.35);
    moving.put(i===n-1?0x05695c:green,...pos,.11);
    if(i===Math.floor(n*.6))target=pos
   }
   label('DNA',helix(.16,1),'b15','#295d9b');label('核膜孔',P,'t49',poreColor);
   label(t<13?'転写されたRNA':'mRNA',target,t<20?'t19':'t85',rnaColor);
   if(t<11.85)label('RNAポリメラーゼ',base,'b46','#a55506');
   else label('粗面小胞体',wall(last,1,-2.46),'b82',erColor);
   if(t<11)api.status('転写','核内でRNAポリメラーゼがDNAの一方の鎖を鋳型にして、RNAを合成します。');
   else if(t<17)api.status('mRNAの準備','転写されたRNAは核内で加工され、成熟したmRNAになります。加工の細部は省略しています。');
   else if(o.blocked)api.status('核外への輸送を止めると','このmRNAは核内にとどまり、細胞質のリボソームに届きません。');
   else if(t<22)api.status('核膜孔を通る','mRNAはタンパク質とともに核膜孔を通り、核内から細胞質へ移ります。');
   else api.status('細胞質へ','DNAは核に残り、細胞質に出たmRNAの情報をもとにリボソームがタンパク質を合成します。');
  }else{
   for(let i=0;i<28;i++){
    const a=i*.97,k=1-ease(t,.1+i%4,6+i%4);
    if(k>.05)moving.put(i%3?lilac:deep,-3.25+1.82*k*cos(a),-1.17+1.42*k*sin(a),.93+.04*sin(a+t),.088*k)
   }
   for(let i=0;i<34;i++)moving.put(green,-3.3+.7*cos(i*.31+t*.17),-1.17+.65*sin(i*.5),.93,.066);
   // The exported small subunit meets an mRNA before the large subunit joins.
   const assembling=o.blocked?0:ease(t,22.8,24.2);
   if(assembling>0){
    for(let j=0;j<34;j++){
     const u=j/33;
     moving.put(teal,5.3+.092*sin(u*6.28),2.79+(u-.53)*1.82,.51,.052*assembling)
    }
    if(assembling>.6)label('mRNA',[5.22,3.48,.51],'t82',rnaColor);
   }
   parts.forEach((p,i)=>{
    const k=ease(t,4+i*2,10+i*2),a=ease(t,9+i*4,24+i*4);
    p.position.copy(route.getPointAt(Math.min(o.blocked?.32:1,a*(1-i*.18))));
    if(o.blocked&&i)p.position.y-=.89*a;
    if(!o.blocked)p.position.lerp(V(i?5.52:5.145,2.77,.41),ease(t,i?25:21.7,i?28.8:24.2));
    p.visible=k>.001;p.position.z+=.71*(1-ease(a,0,.2));p.scale.setScalar(k*.53);
    if(k>.2)label(i?'大サブユニット':'小サブユニット',p.position.toArray(),i?'b61':assembling>.6?'t55':'t82','#583383');
   });
   target=parts[0].position.clone().lerp(parts[1].position,ease(t,16,21)).toArray();
   label('核小体',[-3.87,-1.49,.6],'b18','#922f66');label('核膜孔',P,assembling>.6?'t24':'t46',poreColor);
   if(t<10)api.status('核小体で組み立てる','核小体では、リボソームRNA（rRNA）とタンパク質が集まり、リボソームの大小の部品がつくられます。');
   else if(o.blocked)api.status('核膜孔で止まると','リボソームをつくる新しい部品が、核から細胞質に出られなくなります。');
   else if(t<23.5)api.status('別々に核膜孔を通る','大サブユニットと小サブユニットは別々に核の外へ運ばれます。輸送の順番は一定ではありません。');
   else api.status('細胞質で翻訳に参加する','成熟した小サブユニットがmRNAと結合し、そこに大サブユニットが合わさって翻訳を始めます。');
  }
  moving.commit();
  if(o.follow)api.fit(...target,8.3,4.48);else if(m===0)api.fit(-.18,0,0,13.4,8.1);else api.fit(.16,0,0,14.6,7.78);
 };
};

window.organelleLessons=window.organelleLessons||{};
Object.assign(window.organelleLessons,{
 nucleus:{factory:window.makeNucleus,modes:[
  ['核膜と小胞体','内腔の目印を追う','','細胞質の側から核膜の外膜をたどると、どの膜に続いているだろう。',['977ace 核膜の内膜','549ddd 外膜・粗面小胞体の膜','b0eaff 膜の間と小胞体の内腔','fc7913 空間をたどる目印','6742ad リボソーム','c05794 核小体']],
  ['転写と核外輸送','RNAを追う','核外への輸送を止める','DNAとmRNAのうち、核膜孔を通って細胞質に出るのはどちらだろう。',['326bb0 DNA','f29c2b RNAポリメラーゼ','53ce9f RNA','085f70 核膜孔','549ddd 粗面小胞体']],
  ['核小体とリボソーム','部品を追う','核外への輸送を止める','リボソームの大小の部品がつくられる場所はどこだろう。どのような状態で核を出るだろう。',['c05794 核小体','53ce9f rRNA','6742ad 大サブユニット','ae88df 小サブユニット','085f70 核膜孔','008c80 mRNA']]
 ]}
});
})();
