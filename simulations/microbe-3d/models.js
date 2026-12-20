import {kit} from '../cell-3d/geometry.js';
const pi=Math.PI, tau=2*pi, mix=(a,b,x)=>a+(b-a)*x, clamp=x=>Math.max(0,Math.min(1,x)), smooth=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
const palette={wall:'#b79859',mem:'#368d86',cyto:'#e3d9a2',dna:'#8063b3',nuc:'#a28bd0',vac:'#83c5db',mito:'#df8b49',er:'#6ca4cc',gol:'#ce8ca6',rib:'#536cb3',layer:'#c28dba'};
export const descriptions={
 arch:{layer:['S層','糖タンパク質が六量体を基本とする格子を作ります。膜に固定された表層で、形態の維持に寄与します。曲面上の配置は模式化しています。'],mem:['細胞膜','分岐したイソプレノイド鎖がグリセロール1-リン酸骨格にエーテル結合した脂質が主体です。このモデルは二分子膜の例です。'],dna:['核様体','核膜に囲まれないDNAの領域。H. volcanii は複数のゲノムコピーをもつため、糸の本数は模式的に示しています。'],rib:['70Sリボソーム','大小のサブユニットからなるタンパク質合成の場。'],cyto:['細胞質基質','代謝反応が起こる水性の内部。']},
 yeast:{wall:['細胞壁','外側にマンノタンパク質、内側にβ-グルカンと少量のキチンが分布します。出芽痕や隔壁にはキチンが多く見られます。'],mem:['細胞膜','細胞壁の内側にある脂質二重層。エルゴステロールなどを含みます。'],nuc:['核','二重膜の核膜に包まれたDNA。核膜は小胞体へ連続します。'],vac:['液胞','分解や貯蔵、イオン環境の維持に関わる膜区画。'],mito:['ミトコンドリア','内膜のひだ（クリステ）に呼吸鎖などが存在します。'],er:['小胞体','核膜と連続する膜系。細胞周辺の膜系も示します。'],gol:['ゴルジ体','出芽酵母では積層せず、個々のシス槽が細胞質内に分散します。'],rib:['80Sリボソーム','細胞質でタンパク質を合成する大小のサブユニット。'],cyto:['細胞質基質','解糖系などの反応の場。'],bud:['芽・出芽痕','母細胞から芽が成長する様子。芽が小さい時期には核が母細胞側にあります。']}
};
function half(K,parent,pos,size,color,front,opacity=1){
 const m=K.surface(parent,(u,v)=>{let a=(front?0:pi)+pi*u,b=pi*v;return [pos[0]+size[0]*Math.sin(b)*Math.cos(a),pos[1]+size[1]*Math.cos(b),pos[2]+size[2]*Math.sin(b)*Math.sin(a)]},36,24,color,{transparent:opacity<1,opacity,depthWrite:opacity===1});m.userData.front=front;return m;
}
function shell(K,parent,pos,size,color){half(K,parent,pos,size,color,false);half(K,parent,pos,size,color,true);}
function ring(K,p,x,y,z,r,color){const pts=Array.from({length:40},(_,i)=>[x+r*Math.cos(tau*i/40),y+r*Math.sin(tau*i/40),z]);return K.tube(p,pts,.035,color,{closed:true,segments:40,radialSegments:6})}
function chromatin(K,g,center,r,phase){let pts=Array.from({length:65},(_,i)=>{let a=tau*i/64;return [center[0]+r*(.72+.18*Math.sin(5*a+phase))*Math.cos(2*a+phase),center[1]+r*.65*Math.sin(3*a+phase),center[2]+r*.32*Math.cos(5*a+phase)]});K.tube(g,pts,.041,palette.dna,{closed:true,segments:64,radialSegments:6})}
function nucleus(K,p,pos,r){
 shell(K,p,pos,[r,r*.88,r*.8],palette.nuc);
 shell(K,p,pos,[r*.91,r*.80,r*.72],'#7864ac');
 let inner=K.part(p,'chromatin');for(let i=0;i<3;i++)chromatin(K,inner,pos,r*.75,i*2);K.ellipsoid(inner,[pos[0]-.22*r,pos[1]+.28*r,pos[2]],[r*.23,r*.2,r*.2],'#654a8e',{segments:12});
}
function mitochondrion(K,p,pos,ang){
 const g=K.part(p,'mito',pos);g.rotation.z=ang;shell(K,g,[0,0,0],[.64,.28,.27],palette.mito);
 shell(K,g,[0,0,0],[.58,.23,.22],'#b96832');
 for(let i=0;i<5;i++){let x=-.38+i*.19;K.tube(g,[[x,-.17,0],[x+.08,.12,.08],[x+.16,-.17,0]],.04,'#f5c185',{segments:12,radialSegments:6})}
}
function lattice(T,K,g,size,front){
 const beads=[],zs=front?1:-1;
 for(let j=0;j<8;j++){let b=(j+.5)*pi/8,n=Math.max(3,Math.round(18*Math.sin(b)));for(let i=0;i<n;i++){let a=(i+(j%2)*.5)*pi/n;let p=new T.Vector3(size[0]*Math.sin(b)*Math.cos(a),size[1]*Math.cos(b),zs*size[2]*Math.sin(b)*Math.sin(a));let normal=new T.Vector3(p.x/size[0]**2,p.y/size[1]**2,p.z/size[2]**2).normalize(),x=new T.Vector3(0,1,0).cross(normal).normalize(),y=normal.clone().cross(x);
 for(let k=0;k<6;k++){let v=p.clone().addScaledVector(x,.105*Math.cos(k*pi/3)).addScaledVector(y,.105*Math.sin(k*pi/3));beads.push(v)}
 }}
 const mesh=new T.InstancedMesh(new T.SphereGeometry(.066,8,5),K.mat(palette.layer),beads.length),m=new T.Matrix4();beads.forEach((v,i)=>mesh.setMatrixAt(i,m.makeTranslation(v.x,v.y,v.z)));mesh.userData.front=front;g.add(mesh);
}
export function buildCell(T,type){
 const K=kit(T),group=new T.Group(),parts={},create=id=>{const g=K.part(group,id);parts[id]=g;return g};
 if(type==='arch'){
  const layer=create('layer'),mem=create('mem'),size=[3,2.28,.9];shell(K,mem,[0,0,0],[2.85,2.13,.79],palette.mem);
  lattice(T,K,layer,size,false);lattice(T,K,layer,size,true);
  const cyto=create('cyto');let c=half(K,cyto,[0,0,0],[2.76,2.04,.73],palette.cyto,false,.28);c.userData.background=true;
  const dna=create('dna');for(let i=0;i<5;i++)chromatin(K,dna,[.48*Math.cos(i*2.4),.4*Math.sin(i*2.4),-.13+i*.09],1.5-i*.07,i*1.4);
  const rib=create('rib');for(let i=0;i<52;i++){let a=i*2.399,r=1.25+ .98*((i*17%53)/53);K.ribosome(rib,[r*Math.cos(a),.76*r*Math.sin(a),.25*Math.sin(i*1.9)],.105,palette.rib,[i*.8,i*.5,0]);}
 }else{
  const wall=create('wall'),mem=create('mem'),cyto=create('cyto'),bud=create('bud'),mother=[-.65,-.1,0],baby=[2,1.05,0];
  shell(K,wall,mother,[2.35,2.60,1.95],palette.wall);shell(K,mem,mother,[2.22,2.47,1.82],palette.mem);
  half(K,cyto,mother,[2.13,2.38,1.73],palette.cyto,false,.25);
  shell(K,bud,baby,[.77,.88,.72],palette.wall);shell(K,bud,baby,[.68,.79,.62],palette.mem);
  // A neck connects mother and bud; the early bud has no independent nucleus.
  const neck=K.ellipsoid(bud,[1.55,.81,-.03],[.57,.52,.54],palette.wall,{segments:20});neck.rotation.z=.42;neck.userData.front=true;
  const scar=ring(K,bud,-1.52,1.53,1.22,.27,'#eed3a2');scar.rotation.y=.65;scar.userData.front=true;
  const nuc=create('nuc');nucleus(K,nuc,[-.65,.53,.35],.72);
  const vac=create('vac');shell(K,vac,[-.9,-1,.38],[.78,.86,.62],palette.vac);K.ellipsoid(vac,[-.9,-1,.29],[.69,.75,.53],'#9ed4e4',{transparent:true,opacity:.75,depthWrite:false});
  const mito=create('mito');for(const [p,a] of [[[-2,.3,.45],1.1],[[.8,-1.1,.45],-.8],[[.55,1.38,.22],.3],[[-.2,-1.85,-.17],.14]])mitochondrion(K,mito,p,a);
  const er=create('er');for(let i=0;i<4;i++){let r=.83+i*.12;K.tube(er,Array.from({length:27},(_,j)=>{let t=.4+j*4.4/26;return [-.65+r*Math.cos(t),.53+.76*r*Math.sin(t),-.26+i*.035]}),.045,palette.er,{segments:32,radialSegments:6})}K.tube(er,[[-1.43,.53,-.26],[-2,.15,-.2],[-2.1,-.65,-.3],[-1.9,-1.3,-.4]],.055,palette.er);
  const gol=create('gol');for(let i=0;i<4;i++){let a=i*1.9;let g=K.part(gol,'cisterna',[.35+1.07*Math.cos(a),.95*Math.sin(a),.85]);g.rotation.z=a;K.ellipsoid(g,[0,0,0],[.28,.095,.17],palette.gol);K.ellipsoid(g,[.35,.12,.05],[.08,.08,.08],palette.gol,{segments:10})}
  const rib=create('rib');for(let i=0;i<62;i++){let a=i*2.399,r=1.5+.42*((i*17%61)/61);K.ribosome(rib,[-.65+r*Math.cos(a),-.1+r*Math.sin(a),.47*Math.sin(i)],.105,palette.rib,[i*.7,i*.4,0]);}
 }
 return {group,parts};
}
export function buildWall(T,type){
 const K=kit(T),group=new T.Group();
 if(type==='arch'){
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){let x=(i-2.5)*.78+(j%2)*.38,y=(j-1.5)*.67;for(let n=0;n<6;n++){const a=n*pi/3;K.ellipsoid(group,[x+.22*Math.cos(a),y+.22*Math.sin(a),.6],[.13,.13,.105],palette.layer,{segments:10})}K.tube(group,[[x,y,.48],[x,y,-.45]],.055,'#9c6097',{segments:4})}
  lipidPatch(K,group,true,[0,0,-.65],6,4,'z');
 }else{
  for(let i=0;i<9;i++){let x=(i-4)*.55;K.tube(group,Array.from({length:17},(_,j)=>[x+.13*Math.sin(j*2),-1.6+j*.2,-.1+.14*Math.cos(j)]),.075,'#caa765',{segments:24,radialSegments:6});
   for(let j=0;j<4;j++){let y=-1.35+j*.9;K.tube(group,[[x,y,.1],[x+.1,y,.4],[x-.06,y,1]],.045,'#a588bb',{segments:10});for(let k=0;k<3;k++)K.ellipsoid(group,[x+(k-1)*.12,y,1+k*.1],[.09,.09,.09],'#9b76b4',{segments:8})}}
  for(let j=0;j<5;j++)K.tube(group,[[-2.25,-1.5+j*.75,-.23],[0,-1.3+j*.75,-.25],[2.25,-1.5+j*.75,-.23]],.055,'#e9d0a1',{segments:16});
  lipidPatch(K,group,false,[0,0,-.72],6,4,'z');
 }return group;
}
function lipidPatch(K,parent,arch,pos,nx=6,nz=3,axis='y',mono=false){
 const g=K.part(parent,'bilayer',pos);if(axis==='z')g.rotation.x=pi/2;
 const head=arch?'#9679c4':'#51a8b5',tail=arch?'#dbad53':'#dba06a';
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)for(let s of (mono?[1]:[-1,1])){
  let x=(i-(nx-1)/2)*.55,z=(j-(nz-1)/2)*.55;
  K.ellipsoid(g,[x,s*.98,z],[.19,.19,.19],head,{segments:10});
  if(mono)K.ellipsoid(g,[x,-.98,z],[.19,.19,.19],head,{segments:10});
  for(let dx of [-.10,.10]){
   const pts=Array.from({length:8},(_,k)=>[x+dx+(k%2?.045:-.045),s*(.8-k*(mono?1.60:.68)/7),z]);
   K.tube(g,pts,.038,tail,{segments:9,radialSegments:5});
   if(arch)for(let k=1;k<7;k+=2)K.tube(g,[pts[k],[pts[k][0]+(dx>0?.13:-.13),pts[k][1],z+.06]],.025,tail,{segments:3,radialSegments:5});
  }
 }return g;
}
export function buildLipids(T,mode='membrane'){
 const K=kit(T),group=new T.Group();
 if(mode==='membrane'||mode==='mono'){lipidPatch(K,group,false,[-2.55,0,0],6,3);lipidPatch(K,group,true,[2.55,0,0],6,3,'y',mode==='mono');return group;}
 // Comparable linkage fragments: explicit heavy atoms, one double bond for each ester.
 for(let arch of [false,true]){
  const g=K.part(group,arch?'arch':'bac',[arch?2.35:-2.35,0,0]),atom=(p,e)=>K.ellipsoid(g,p,[.14,.14,.14],({C:'#62696f',O:'#d95151',P:'#d3a239'})[e],{segments:14}),bond=(a,b,double=false)=>{
   for(let d of double?[-.055,.055]:[0])K.tube(g,[[a[0],a[1],a[2]+d],[b[0],b[1],b[2]+d]],.045,'#a1a8a7',{segments:3,radialSegments:7})
  };
  const carb=[[-.7,.82,0],[-.7,.24,0],[-.7,-.34,0]];carb.forEach(p=>atom(p,'C'));bond(carb[0],carb[1]);bond(carb[1],carb[2]);
  const phosphate=[-.7,1.72,0],op=[-.7,1.27,0];atom(op,'O');bond(carb[0],op);bond(op,phosphate);atom(phosphate,'P');
  for(let p of [[-.7,2.13,0],[-1.14,1.72,0],[-.26,1.72,0]]){atom(p,'O');bond(phosphate,p)}
  for(let k=1;k<=2;k++){const y=carb[k][1],o=[-.2,y,0],c=[.35,y,0];atom(o,'O');atom(c,'C');bond(carb[k],o);bond(o,c);
   if(!arch){const oxygen=[.35,y,.52];atom(oxygen,'O');bond(c,oxygen,true)}
   let prev=c;for(let j=1;j<=4;j++){let p=[.35+j*.39,y+(j%2?.13:0),0];atom(p,'C');bond(prev,p);prev=p;if(arch&&j===2){let q=[p[0],p[1],.43];atom(q,'C');bond(p,q)}}
  }
 }
 return group;
}
export const chapters=[
 ['母細胞',0,'G1期の母細胞。紫色の核を包む核膜と、細胞の外側の細胞壁を区別しましょう。'],
 ['出芽開始',.20,'母細胞の表面から芽が成長します。くびれの内側で母細胞と芽の細胞質はつながっています。'],
 ['DNA複製と紡錘体形成',.40,'DNAの複製後、核がくびれに近づきます。核膜に埋め込まれた二つの紡錘極体の間で、核内の紡錘体が伸びます。'],
 ['閉鎖型核分裂',.62,'核膜を保ったまま核がくびれを通って伸び、複製された染色体が両側へ分かれます。核膜の細い橋に注目しましょう。'],
 ['隔壁の形成',.83,'核が二つに分かれます。くびれの細胞膜が内側へ入り込み、キチンを含む隔壁が周辺から中央へ発達します。'],
 ['娘細胞の分離',1,'隔壁の一部が分解され、母細胞と娘細胞が分離します。母細胞側に残る環状の出芽痕を横から観察しましょう。']
];

// The two sides of each envelope share a rim. At an open neck the rim
// encloses a hole, never a disk. Front and back use the very same profile.
function buddingSurface(K,parent,name,color,depth,columns=42,bands=20){
 const node=K.part(parent,name);
 const halves=[false,true].map(front=>{
  const mesh=K.surface(node,()=>[0,0,0],columns,bands,color);
  mesh.userData.front=front;mesh.frustumCulled=false;
  const cs=[],sn=[];
  for(let j=0;j<=bands;j++){
   const angle=j*pi/bands;
   cs.push(Math.cos(angle));sn.push((front?1:-1)*depth*Math.sin(angle));
  }
  return {geo:mesh.geometry,cs,sn};
 });
 const X=new Float32Array(columns+1),R=new Float32Array(columns+1);
 return {node,shape(profile){
  for(let i=0;i<=columns;i++){
   const [x,r]=profile(i/columns);X[i]=x;R[i]=r;
  }
  for(const {geo,cs,sn} of halves){
   const pos=geo.attributes.position;
   for(let j=0;j<=bands;j++)for(let i=0;i<=columns;i++){
    pos.setXYZ(j*(columns+1)+i,X[i],cs[j]*R[i],sn[j]*R[i]);
   }
   pos.needsUpdate=true;geo.computeVertexNormals();
  }
 }};
}
export function buildBudding(T){
 const K=kit(T),group=new T.Group(),axis=K.part(group,'mother-bud-axis');
 axis.rotation.z=.20;
 const seam=.80;
 // Each profile runs from the distal pole to the bud neck, so mother and
 // bud have one continuous wall and plasma membrane up to cytokinesis.
 const surfaces=[-1,1].map(sign=>{
  const side=K.part(axis,sign<0?'mother':'daughter');
  const wall=buddingSurface(K,side,'wall',palette.wall,.84);
  const mem=buddingSurface(K,side,'mem',palette.mem,.84);
  const cyt=buddingSurface(K,side,'cytoplasm','#e3e9c8',.56);
  const sept=buddingSurface(K,side,'septum','#d38b46',.84,6,14);
  const contents=K.part(side,'organelles');
  const ribCount=sign<0?30:15;
  for(let i=0;i<ribCount;i++){
   const a=i*2.39996,r=.65+.16*((i*13%19)/19);
   if(Math.abs(Math.sin(a))<.33)continue;
   const x=(sign<0?1.88:1.05)*Math.cos(a)*r;
   const y=(sign<0?2.02:1.23)*Math.sin(a)*r;
   K.ribosome(contents,[x,y,.13*Math.sin(i*3.6)],.072,palette.rib,[i*.8,i*.4,0]);
  }
  return {sign,side,wall,mem,cyt,sept,contents};
 });
 const mother=surfaces[0].contents;
 K.ellipsoid(mother,[-.32,-1.04,-.12],[.62,.70,.59],palette.vac,{segments:18});
 mitochondrion(K,mother,[-1.13,.63,0],1.20);
 mitochondrion(K,mother,[.29,1.26,-.08],.32);
 // A small vacuolar compartment and a mitochondrion pass through the neck
 // before spindle elongation. Their motion is schematic and reversible.
 const vac=K.ellipsoid(axis,[0,0,0],[1,1,1],palette.vac,{segments:14});
 vac.name='vacuole-transfer';
 const inherited=K.part(axis,'mitochondrial-transfer');
 mitochondrion(K,inherited,[0,0,0],0);
 const scar=K.part(axis,'bud-scar',[seam,0,0]);
 const scarMesh=new T.Mesh(new T.TorusGeometry(.53,.055,8,36),K.mat('#efc074'));
 scarMesh.rotation.y=pi/2;scarMesh.scale.y=1;scar.add(scarMesh);scar.scale.z=.84;
 // Two nuclear lobes are closed at their outer poles, joined around a
 // common aperture at the centre, then sealed at the end of anaphase.
 const halves=[-1,1].map(sign=>{
  const outer=buddingSurface(K,axis,'nuclear-envelope',palette.nuc,.90,29,11);
  const inner=buddingSurface(K,axis,'inner-nuclear-envelope','#c7b8e8',.90,29,11);
  const dna=K.part(axis,'chromatin');
  for(let i=0;i<2;i++)chromatin(K,dna,[0,0,0],.34,sign*(.6+i*1.72));
  const pole=K.ellipsoid(axis,[0,0,0],[.085,.095,.088],'#e4a63c',{segments:12});
  return {sign,outer,inner,dna,pole};
 });
 const fibers=Array.from({length:3},(_,i)=>{
  const fiber=new T.Mesh(new T.CylinderGeometry(.016,.016,1,7),K.mat('#388151'));
  fiber.rotation.z=pi/2;axis.add(fiber);return fiber;
 });
 function update(t){
  t=clamp(t);
  const b=smooth(.055,.74,t)**.78,neckOpen=smooth(.012,.055,t);
  const close=smooth(.77,.895,t),gap=.68*smooth(.91,1,t);
  const mouth=Math.min(.55,1.16*b);
  const lumen=Math.min(.405,.81*b)*(1-close);
  const width=2.59*b;
  for(const {sign,side,wall,mem,cyt,sept,contents} of surfaces){
   const left=sign<0;
   side.position.x=left?0:gap;
   side.visible=left||b>.0005;
   if(!side.visible)continue;
   const d=left?4.0:width,rad=left?2.22:1.43*b;
   const fraction=left?1:Math.min(1,b*4);
   // Cosine sampling puts more vertices near the poles and the narrow neck.
   const contour=(edge,tip,radius,mouthRadius,ingress=0)=>u=>{
    const angle=pi*u,q=(1-Math.cos(angle))*.5;
    const x=mix(tip,edge,q);
    const rounded=radius*Math.sin(angle);
    const rim=mouthRadius*q**4;
    const rr=Math.sqrt(rounded*rounded+rim*rim);
    // At cytokinesis the membrane turns towards the septum from both sides.
    const collar=ingress*smooth(.82,1,u);
    return [x,mix(rr,mouthRadius+(rr-mouthRadius)*.18,collar)];
   };
   const tip=seam+sign*d;
   const lip=seam+sign*((left?.12:0)*(1-neckOpen)+.128*close);
   wall.shape(contour(seam,tip,rad,mouth));
   mem.shape(contour(lip,tip-sign*.12*fraction,rad-.12*fraction,lumen,close));
   cyt.shape(contour(lip+sign*(.055*(1-neckOpen)+.022*close)*fraction,
     tip-sign*.20*fraction,rad-.20*fraction,lumen*.91,close));
   sept.node.visible=close>.0001;
   if(sept.node.visible)sept.shape(q=>[
    seam+sign*(.128*close)*(1-q*q*q),mix(lumen,mouth,q)
   ]);
   contents.position.x=left?-1.20:seam+width*.5;
   contents.scale.setScalar(left?1:b);
  }
  scar.position.x=seam;scar.visible=t>.89;
  const v=smooth(.29,.465,t),m=smooth(.36,.532,t);
  vac.position.set(mix(-.20,seam+width*.50+gap,v),mix(-.78,-.575-.26*smooth(.45,.73,t),v)*(1-.87*Math.sin(v*pi)),-.03);
  const vr=.20+.117*smooth(.44,.75,t)-.117*Math.sin(pi*v);
  vac.scale.set(vr*1.04,vr,vr*.84);
  inherited.position.set(mix(-.12,seam+width*.60+gap,m),mix(.86,.60+.15*smooth(.48,.72,t),m)*(1-.88*Math.sin(m*pi)),.02);
  inherited.rotation.z=mix(-.63,.32,m);
  inherited.scale.setScalar(.54+.06*m-.20*Math.sin(pi*m));
  const align=smooth(.25,.48,t),elongate=smooth(.47,.715,t);
  const split=smooth(.70,.772,t),retract=smooth(.772,.815,t);
  const shared=mix(-1.12,-.04,align);
  const centerL=mix(shared,-.92,elongate),centerR=mix(shared,1.96,elongate)+gap;
  const junction=mix(shared,seam,elongate);
  const r=mix(.64,.53,elongate);
  const tunnel=mix(r,.205,smooth(.48,.625,t))*(1-split);
  const dup=smooth(.17,.39,t);
  for(const {sign,outer,inner,dna,pole} of halves){
   const left=sign<0,base=left?centerL:centerR;
   const end=mix(junction,base-sign*r,retract);
   const makeShell=thin=>u=>{
    const radius=r-thin;
    const tip=base+sign*radius;
    const x=mix(tip,end+sign*thin*retract,.5-.5*Math.cos(pi*u));
    const dx=(x-base)/radius;
    const ellipse=radius*Math.sqrt(Math.max(0,1-dx*dx));
    const join=tunnel*(1-thin/r);
    // The lobe passing through the neck narrows inside the plasma membrane.
    const constriction=.287+1.23*Math.abs(x-seam);
    const union=mix(Math.max(ellipse,sign*dx<0?join:0),join,
      smooth(.86,1,u)*(1-retract));
    const R=Math.min(constriction*(1-thin/r),union);
    return [x,R];
   };
   outer.shape(makeShell(0));inner.shape(makeShell(.05));
   const crossing=1-.47*Math.exp(-((base-seam)**2)/.16);
   dna.position.set(base+sign*.115*dup*(1-elongate),sign*.105*(1-elongate),.015);
   dna.scale.setScalar(crossing*(left?1:dup)*mix(1,.92,elongate));
   dna.visible=left||dup>.01;
   pole.position.set(base+sign*(r-.024),0,0);
   pole.visible=t>.27&&t<.79;
  }
  const a=halves[0].pole.position.x,c=halves[1].pole.position.x;
  for(let i=0;i<fibers.length;i++){
   const f=fibers[i];
   f.visible=t>.29&&t<.739;
   f.scale.y=c-a;f.position.set((a+c)/2,(i-1)*.042,.042);
  }
 }
 update(0);return {group,update};
}
