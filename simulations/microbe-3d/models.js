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
 ['母細胞',0,'G1期。母細胞の核と細胞小器官を確認します。'],
 ['出芽開始',.20,'細胞表面の一部に芽が生まれ、成長します。核にはDNA複製が始まる時期です。'],
 ['DNA複製と紡錘体形成',.40,'染色体が複製され、核膜に埋め込まれた紡錘極体から微小管が伸びます。'],
 ['閉鎖型核分裂',.65,'核膜を保ったまま核が伸長し、複製された染色体が母細胞側と芽側へ移動します。'],
 ['隔壁の形成',.83,'娘細胞側に核が分配され、くびれに隔壁が形成されます。'],
 ['娘細胞の分離',1,'隔壁が再構成され、母細胞と娘細胞が分離します。母細胞の表面には出芽痕が残ります。']
];
export function buildBudding(T){
 const K=kit(T),group=new T.Group(),mother=K.part(group,'mother',[-1.15,0,0]),baby=K.part(group,'baby',[.8,.45,0]),outer=K.part(mother,'wall'),bwall=K.part(baby,'wall');
 shell(K,outer,[0,0,0],[2,2.28,1.68],palette.wall);shell(K,outer,[0,0,0],[1.87,2.15,1.55],palette.mem);
 shell(K,bwall,[0,0,0],[1.6,1.75,1.28],palette.wall);shell(K,bwall,[0,0,0],[1.48,1.63,1.15],palette.mem);
 half(K,mother,[0,0,0],[1.76,2.03,1.43],palette.cyto,false,.27);half(K,baby,[0,0,0],[1.4,1.55,1.08],palette.cyto,false,.27);
 shell(K,mother,[-.48,-.93,.15],[.62,.72,.53],palette.vac);shell(K,baby,[.15,-.61,0],[.45,.50,.39],palette.vac);
 mitochondrion(K,mother,[-1.1,.63,.28],1.1);mitochondrion(K,mother,[.65,-1.10,.28],-.4);mitochondrion(K,baby,[.62,-.18,.12],.9);
 for(let [g,r] of [[mother,1.35],[baby,.98]])for(let i=0;i<27;i++){let a=i*2.399;K.ribosome(g,[r*Math.cos(a),r*Math.sin(a),.24*Math.sin(i)],.075,palette.rib,[i*.8,i*.4,0])}
 const neck=K.ellipsoid(group,[.7,.55,-.25],[.37,.40,.42],palette.wall,{segments:20});neck.userData.front=true;neck.userData.dynamic=true;
 const n1=K.part(group,'nucleus'),n2=K.part(group,'nucleus'),bridge=K.part(group,'nucleus');
 const envelopes=[];
 // Two lobes and connecting neck represent a continuous closed nuclear envelope.
 for(const g of [n1,n2]){const envelope=K.part(g,'envelope');shell(K,envelope,[0,0,0],[.66,.62,.54],palette.nuc);envelopes.push(envelope);for(let i=0;i<3;i++)chromatin(K,g,[0,0,.04],.43,i*1.9);K.ellipsoid(g,[0,-.13,.04],[.15,.15,.15],'#69508c',{segments:12})}
 // Connected membrane surface, deformed continuously around the DNA lobes.
 const surfaces=[false,true].map(front=>{const mesh=K.surface(bridge,(u,v)=>[u,v,0],40,24,palette.nuc);mesh.userData.front=front;mesh.frustumCulled=false;return mesh});
 function stretch(a,b,r1,r2,constrict){
  const direction=b.clone().sub(a);const length=direction.length();direction.normalize();
  const normal=new T.Vector3(-direction.y,direction.x,0).normalize(),bin=new T.Vector3(0,0,1),left=-r1,right=length+r2;
  for(let k=0;k<2;k++){
   const g=surfaces[k].geometry,positions=g.attributes.position;
   for(let j=0;j<=24;j++)for(let i=0;i<=40;i++){
    const x=mix(left,right,i/40),rA=r1*Math.sqrt(Math.max(0,1-(x/r1)**2)),rB=r2*Math.sqrt(Math.max(0,1-((x-length)/r2)**2));
    let neck=x>0&&x<length?.23*(1-constrict):0;let r=Math.max(rA,rB,neck),theta=(k?0:pi)+pi*j/24;
    const v=a.clone().addScaledVector(direction,x).addScaledVector(normal,r*Math.cos(theta)).addScaledVector(bin,r*.89*Math.sin(theta));positions.setXYZ(j*41+i,v.x,v.y,v.z)
   }positions.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
  }
 }
 const poles=[K.ellipsoid(group,[0,0,0],[.11,.11,.11],'#e4a63c',{segments:12}),K.ellipsoid(group,[0,0,0],[.11,.11,.11],'#e4a63c',{segments:12})];
 const fibers=Array.from({length:4},(_,i)=>{let m=new T.Mesh(new T.CylinderGeometry(.023,.023,1,6),K.mat('#65a476'));group.add(m);return m});
 const septum=K.ellipsoid(group,[.86,.52,0],[.07,.48,.48],'#eed4a2',{segments:24}),scar=ring(K,group,.74,.54,0,.37,'#e9cc9b');scar.rotation.y=pi/2;scar.visible=false;
 function update(t){
  const grow=smooth(.08,.79,t),sep=smooth(.88,1,t),move=smooth(.43,.78,t),split=smooth(.74,.85,t),b=mix(.06,.82,grow);
  baby.scale.setScalar(b);baby.position.set( .72+b*1.28+sep*.85,.47+grow*.20+sep*.1,0);baby.visible=t>.08;
  neck.userData.active=t>.12&&t<.93;neck.visible=neck.userData.active;neck.scale.setScalar(mix(.35,1,grow)*(1-sep));septum.visible=t>.76&&t<.985;septum.scale.y=.48*smooth(.76,.87,t);septum.scale.z=.48*smooth(.76,.87,t);scar.visible=t>.94;
  n1.position.set(-.96-move*.42,.32,.21);n2.position.set(mix(-.86,baby.position.x,move),mix(.32,baby.position.y+.13,move),.21);n2.scale.setScalar(mix(.60, .85,grow));n2.visible=t>.32;
  n1.scale.set(mix(1, .80,move),mix(1,.86,move),mix(1,.87,move));
  bridge.visible=t>.32&&t<.84;envelopes.forEach(g=>g.visible=!bridge.visible);const a=n1.position,c=n2.position;if(bridge.visible)stretch(a,c,.66*n1.scale.x,.66*n2.scale.x,split*.88);
  poles[0].position.copy(a).add(new T.Vector3(-.42,.1,0));poles[1].position.copy(n2.visible?c:a).add(new T.Vector3(.42,.1,0));
  for(let p of poles)p.visible=t>.28&&t<.88;
  for(let i=0;i<fibers.length;i++){let f=fibers[i],a=poles[0].position.clone(),b=poles[1].position.clone();a.z+=(i-1.5)*.08;b.z+=(i-1.5)*.08;let v=b.clone().sub(a);f.position.copy(a).lerp(b,.5);f.scale.y=v.length();f.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());f.visible=t>.30&&t<.855}
 }
 update(0);return {group,update};
}
