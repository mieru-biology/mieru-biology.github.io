import {kit} from './geometry.js';

// Timelines are normalized, reversible and independent of the frame rate.
// The trajectories illustrate mechanisms, not calibrated rates or concentrations.
export const processes=[
 {id:'plasmolysis',name:'原形質分離と復帰',duration:16,steps:[
  {at:0,title:'最初の外液を選ぶ',text:'膨圧がほぼゼロの細胞から始めます。紫の粒は細胞壁を通れても細胞膜を通りにくい溶質です。青い粒は水の正味の移動を表します。'},
  {at:.14,title:'水の移動',text:'高張液では水が細胞から出て液胞が縮みます。低張液では水が入り、細胞壁が膨張を抑えます。等張液では正味の移動はありません。'},
  {at:.42,title:'細胞壁と細胞膜を比べる',text:'濃度を変えて、黄緑の細胞壁と赤い細胞膜の隙間を比べましょう。高張液で原形質が縮み、細胞膜が壁から離れるのが原形質分離です。細い糸のようにつながった部分が残ることもあります。'},
  {at:.55,title:'外液を水に交換',text:'外液を水に交換します。原形質分離した細胞では水が浸透によって入り、液胞が大きくなります。細胞膜が壁に戻るまで、膨圧はどうなるでしょうか。'},
  {at:.85,title:'膨圧が高まる',text:'原形質が再び細胞壁に接するのが原形質復帰です。さらに水が入ると膨圧が高まり、水の出入りがつり合います。回復できる生きた細胞の例です。'}
 ]},
 {id:'streaming',name:'原形質流動',duration:12,steps:[
  {at:0,title:'葉緑体に注目',text:'オオカナダモの葉をイメージした模型です。黄色の印を付けた葉緑体を目で追いましょう。'},
  {at:.25,title:'細胞質の通り道',text:'中央の水色は液胞です。葉緑体は液胞の外側にある薄い細胞質の層を通って移動します。'},
  {at:.54,title:'流れが生まれるしくみ',text:'ミオシンがATPを使ってアクチンフィラメント（茶色の線）に沿って小胞体などを運ぶと、周囲の細胞質に流れが生じます。葉緑体も流れに乗って動きます。'},
  {at:.82,title:'一周する間に',text:'今回の模型では周辺を一周する流れを示しました。実際の細胞では流れの向きや速さ、通り道はさまざまです。'}
 ]},
 {id:'chloroplast',name:'葉緑体の光定位',duration:15,steps:[
  {at:0,title:'弱い光',text:'葉を横から見た模型です。上から弱い青色光が当たると、葉緑体は光を受けやすい面に集まります。矢印は光の進む向きで、光の吸収を単純化しました。'},
  {at:.25,title:'集合反応',text:'葉緑体の広い面が光の進む方向に対してほぼ垂直になると、光を受ける面積が大きくなります。'},
  {at:.37,title:'強い光に変える',text:'光が強くなると、葉緑体は側面に沿って移動します。上から見た葉緑体の面積を想像してみましょう。'},
  {at:.65,title:'逃避反応',text:'光に平行な面に移動して、強い光による損傷を抑えます。葉緑体を通らずに細胞の下まで届く矢印の割合はどう変わりましたか。'},
  {at:.77,title:'再び弱い光へ',text:'弱い光に戻すと葉緑体は再び集まります。光の強さに応じて葉緑体の位置が変わる植物の例です。'}
 ]},
 {id:'photosynthesis',name:'光合成の光反応',duration:21,steps:[
  {at:0,title:'チラコイド膜を拡大',text:'上がストロマ、下がチラコイド内腔です。黄は光、赤は電子、青はH⁺です。各反応を順に示し、粒の数は省略しています。'},
  {at:.08,title:'光化学系Ⅱと水の分解',text:'左の緑色の光化学系Ⅱが光を吸収して電子を渡します。水の分解で電子が補われ、酸素と内腔側のH⁺が生じます。'},
  {at:.24,title:'電子伝達とH⁺の移動',text:'プラストキノン、シトクロムb₆f複合体（橙）、プラストシアニンの順に電子が渡されます。これに伴いH⁺がストロマから内腔へ運ばれます。'},
  {at:.44,title:'光化学系ⅠとNADPH',text:'緑色の光化学系Ⅰも光を吸収します。電子がフェレドキシンに渡され、ストロマ側でNADP⁺が還元されてNADPHができます。'},
  {at:.65,title:'ATPの合成',text:'H⁺がATP合成酵素を通ってストロマ側へ戻ると、膜の中のリングと中央の軸が回転します。紫の頭部でADPとリン酸からATPができます。'},
  {at:.90,title:'炭酸固定へ',text:'ストロマでできたNADPH（青緑）とATP（紫）は、カルビン回路でCO₂から糖の材料をつくる反応に使われます。'}
 ]},
 {id:'plate',name:'細胞板の形成',duration:14,steps:[
  {at:0,title:'核分裂のあと',text:'分裂中の植物細胞です。紫の２つの核の間に、微小管などからなるフラグモプラストができています。'},
  {at:.15,title:'小胞が中央に集まる',text:'ゴルジ体に由来する小胞が、細胞壁の材料などを運んで中央に集まり、互いに融合します。'},
  {at:.35,title:'細胞板が広がる',text:'小胞の融合でできた細胞板は、中心から周辺に向かって円板状に広がります。少し回して形を観察しましょう。'},
  {at:.76,title:'母細胞の膜と融合',text:'細胞板の縁が母細胞の細胞膜に達して融合します。小胞に由来する膜が、２つの娘細胞の新しい細胞膜になります。'},
  {at:.90,title:'２つの娘細胞',text:'細胞板に運ばれた物質などから新しい細胞壁が形成され、娘細胞どうしを隔てます。'}
 ]},
 {id:'plasmodesmata',name:'原形質連絡を通る輸送',duration:13,steps:[
  {at:0,title:'隣り合う植物細胞',text:'黄緑の細胞壁を貫く細い通路が原形質連絡です。赤い細胞膜が通路の壁を覆い、隣の細胞まで連続しています。'},
  {at:.18,title:'中央には小胞体',text:'青い管は、両側の細胞の小胞体をつなぐ圧縮された管です。その周囲の隙間で２つの細胞の細胞質基質がつながります。'},
  {at:.35,title:'小さな分子が移動',text:'黄色い粒は小さな溶質です。青い管と細胞膜の間を通るので、細胞膜そのものを横切らずに隣の細胞へ移動できます。'},
  {at:.74,title:'双方向の移動',text:'分子はどちらの向きにも動きます。通りやすさは分子の大きさや通路の状態などによって異なります。'}
 ]},
 {id:'stomata',name:'気孔の開閉',duration:16,steps:[
  {at:0,title:'２個の孔辺細胞',text:'葉の表面から見た孔辺細胞の断面です。外側の壁と、すき間に面した壁の厚さを見比べましょう。周囲の表皮細胞は省略しています。'},
  {at:.08,title:'溶質が増えて吸水',text:'青色光を受けると、孔辺細胞にK⁺などの溶質（茶色）が蓄積し、水（青）が浸透によって入ります。液胞と細胞の形がどう変わるでしょうか。'},
  {at:.40,title:'気孔が開く',text:'吸水で膨圧が高まると、壁の厚さや繊維の向きのため孔辺細胞は外側に曲がります。すき間が広がり、CO₂の取り込みや水蒸気の放出が盛んになります。'},
  {at:.56,title:'乾燥に応答する',text:'水不足になると、植物ホルモンのアブシシン酸などの作用で、陰イオンやK⁺が孔辺細胞から出ていきます。水の動きを予想しましょう。'},
  {at:.77,title:'気孔が閉じる',text:'孔辺細胞から水が出て膨圧が低くなり、すき間が狭まります。蒸散が抑えられる一方で、光合成に使うCO₂も取り込みにくくなります。'}
 ]},
 {id:'calvin',name:'カルビン回路',duration:19,steps:[
  {at:0,title:'炭素の数を追う',text:'葉緑体のストロマで起こる反応です。大きな球１個が炭素１個。左の青い列は炭素５個のRuBPが３分子、黄色はCO₂が３分子です。炭素以外の原子は省略しています。'},
  {at:.12,title:'炭酸固定',text:'ルビスコがRuBPへのCO₂の付加を触媒します。不安定な炭素６個の化合物がすぐに分かれ、炭素３個の3-ホスホグリセリン酸が合計６分子できます。'},
  {at:.37,title:'還元',text:'光反応でできたATP（紫）とNADPH（青緑）を６分子ずつ使い、炭素３個の糖リン酸であるG3P（グリセルアルデヒド3-リン酸）が６分子できます。'},
  {at:.59,title:'糖の材料として取り出す',text:'６分子のG3Pのうち、差し引き１分子分が回路から出て糖などの合成に利用されます。右下の３個を除くと炭素は何個残るでしょうか。'},
  {at:.745,title:'RuBPの再生',text:'残る５分子分の炭素15個が、ATPをさらに３分子使って３分子のRuBPに組み直されます。中間反応を省き、個々の炭素の行き先は模式的に示しました。'},
  {at:.96,title:'１分子分の収支',text:'CO₂を３分子固定し、ATPを９分子、NADPHを６分子使うと、正味でG3Pが１分子得られます。初めと終わりで回路内の炭素の数を比べましょう。'}
 ]}
];
const {cos,sin,PI}=Math, tau=2*PI;
const mix=(a,b,t)=>a+(b-a)*t;
function ease(t,a,b){
  const s=Math.max(0,Math.min(1,(t-a)/(b-a)));return s*s*(3-2*s);
}
const f=(v,n=.37)=>Math.sign(v)*Math.abs(v)**n;
const wall='#9bb959',mem='#df5b73',leaf='#54ad42',teal='#168692',violet='#9156bb',gold='#f8af25',blue='#238adc';

// Relative teaching curve. A flaccid cell starts at V=1 and pressure=0.
// No turgor is generated until the displaced membrane contacts the wall.
// The two plots and the rendered vacuole share exactly the same volume ratio.
export function osmoState(t,c=.9){
 const hi=Math.max(0,(c-.55)/.45),lo=Math.max(0,(.45-c)/.45);
 const first=ease(t,0,.43),second=ease(t,.55,.946);
 const target=1-.55*hi+.10*lo;
 const volume=mix(mix(1,target,first),1.1,second);
 const pressure=Math.min(1,Math.max(0,(volume-1)*10));
 const moving=t<.55?target!==1&&first<1:target<1.1&&second<1;
 const flow=!moving?'none':t<.55&&hi>0?'out':'in';
 return {volume,pressure,flow};
}
export function createMotion(T,id){
 const k=kit(T),group=new T.Group();
 group.name='plant-process-'+id;
 const add=(p,x=0,y=0,z=0)=>{
  const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;
 };
 const ball=(p,x,y,z,s,c,n=10,o={})=>k.ellipsoid(p,[x,y,z],Array.isArray(s)?s:[s,s,s],c,{segments:n,side:T.FrontSide,...o});
 const tube=(p,pts,r,c,closed=false,n=24)=>k.tube(p,pts,r,c,{closed,segments:n,radialSegments:7});
 const axis=new T.Vector3(0,1,0);
 function arrow(p,dir,c,s){
  const g=add(p);
  const cone=new T.Mesh(new T.ConeGeometry(.12,.26,10),k.mat(c));
  cone.position.y=.165;g.add(cone);tube(g,[[0,-.26,0],[0,-.10,0],[0,.05,0]],.044,c,false,4);
  g.quaternion.setFromUnitVectors(axis,new T.Vector3(...dir).normalize());
  g.scale.setScalar(s);return g;
 }
 function boundary(p,w,h,c,r=.04,z=0){
  const pts=Array.from({length:48},(_,i)=>[w*f(cos(i*tau/48)),h*f(sin(i*tau/48)),z]);
  return tube(p,pts,r,c,true,88);
 }
 function cell(p,w,h){
  // A cutaway with a rigid side wall and an exposed cytoplasmic face.
  k.surface(p,(u,v)=>[w*f(cos(u*tau)),h*f(sin(u*tau)),-1.17+1.25*v],88,2,'#a9c777');
  boundary(p,w,h,wall,.126,.08);
  boundary(p,w,h,'#809f44',.083,-1.15);
  k.surface(p,(u,v)=>[v*w*f(cos(u*tau)),v*h*f(sin(u*tau)),-1.16],88,1,'#dfebaf');
 }
 function chloroplast(p){
  const g=add(p);
  ball(g,0,0,0,[.37,.178,.246],leaf,12);
  for(let i=-1;i<=1;i++)ball(g,i*.151,0,.166,[.063,.103,.063],'#24743b',8);
  return g;
 }
 function nucleus(p,x,y,s){
  const g=add(p,x,y,-.23);
  ball(g,0,0,0,[s,s*.94,s*.78],'#bc89d8',18);
  ball(g,.045,-.02,s*.68,s*.35,violet,14);
  return g;
 }
 function track(w,h){
  return new T.CatmullRomCurve3(Array.from({length:48},(_,i)=>new T.Vector3(w*f(cos(i*tau/48)),h*f(sin(i*tau/48)),0)),true);
 }
 function onTrack(g,path,s){
  const u=s%1;
  g.position.copy(path.getPointAt(u));const v=path.getTangentAt(u);
  g.rotation.z=Math.atan2(v.y,v.x);
 }
 function osmotic(){
  cell(group,3.76,2.07);
  const protoplast=add(group);
  const membrane=[1.62,1.88,.16];
  group.userData.labels=[
   {name:'細胞壁',anchor:[-2.65,2.01,.09]},
   {name:'細胞膜',anchor:membrane},
   {name:'液胞',anchor:[-.78,-.55,.17]}
  ];
  const tethers=[[-1.47,1.88],[2.13,-1.86],[3.56,.53],[-3.56,-.45]].map(([x,y])=>{
   const strand=k.hollowTube(group,[0,0,0],[0,1,0],.021,.01,mem,6);
   strand.quaternion.setFromUnitVectors(axis,new T.Vector3(x,y,0).normalize());
   return {x,y,strand};
  });
  const membraneRim=boundary(protoplast,3.57,1.88,mem,.054,.16);
  k.surface(protoplast,(u,v)=>[3.57*f(cos(u*tau)),1.88*f(sin(u*tau)),-1+1.16*v],88,2,'#dde699');
  k.surface(protoplast,(u,v)=>[3.57*v*f(cos(u*tau)),1.88*v*f(sin(u*tau)),-.98],88,1,'#dce7a4');
  const vac=add(protoplast,.22);
  k.roundedBox(vac,[0,0,-.30],[5.26,2.30,.87],.26,'#92d5e5');
  boundary(vac,2.68,1.18,'#459eb9',.035,.14);
  nucleus(protoplast,-3.045,0,.355);
  const path=track(3.23,1.54);
  for(let i=0;i<14;i++)if(i!==7)onTrack(chloroplast(protoplast),path,(.02+i/14)%1);
  const solute=Array.from({length:20},(_,i)=>ball(group,0,0,0,.077,'#8154a8',8));
  const water=Array.from({length:12},(_,i)=>ball(group,0,0,0,.098,blue,8));
  const direction=[-1,1].map(sign=>arrow(group,[sign,0,0],blue,1));
  return (t,c=.9)=>{
   const {volume,pressure,flow}=osmoState(t,c);
   const shrink=Math.max(0,1-volume),sx=1-.36*shrink,sy=sx,sz=1-.085*shrink;
   protoplast.scale.set(sx,sy,sz);
   vac.scale.setScalar(Math.cbrt(volume/(sx*sy*sz)));
   membrane[0]=1.62*sx;membrane[1]=1.88*sy;membrane[2]=.16*sz;
   tethers.forEach(({x,y,strand})=>{
    strand.visible=shrink>.022;
    strand.position.set(x*(sx+1.025)*.5,y*(sy+1.025)*.5,.16*sz);
    strand.scale.y=(1.025-sx)*Math.hypot(x,y);
   });
   for(let i=0;i<solute.length;i++){
    const m=solute[i],a=i*2.39996+t*.12;
    m.visible=i<Math.round(20*c*(1-ease(t,.55,.58)));
    const gap=i%3===1?ease(shrink,.1,.38):0;
    m.position.set(mix(4.28*f(cos(a),.24),3.57*(sx+1)*.5*f(cos(a)),gap),
     mix(2.52*f(sin(a),.24),1.88*(sy+1)*.5*f(sin(a)),gap),.19+.075*sin(i*4));
   }
   const out=flow==='out';
   const active=flow==='none'?0:1-(t<.55?ease(t,0,.43):ease(t,.55,.946));
   membraneRim.material.emissive.setRGB(.16*pressure,.045*pressure,0);
   water.forEach((m,i)=>{
    const u=(t*5+i*.382)%1,v=out?u:1-u;
    m.visible=active>.005;m.scale.setScalar(.110*Math.min(1,active*3)*sin(u*PI)**.32);
    m.position.set((i%2?1:-1)*mix(2.14*sx,4.79,v),.735*sin(2.4*i),.54+.08*cos(i));
   });
   direction.forEach((a,i)=>{
    const sign=i?1:-1;
    a.visible=active>.005;a.rotation.z=sign*(out?-PI/2:PI/2);a.scale.setScalar(Math.min(1,active*3));
    a.position.set(sign*3.85,0,.78);
   });
  };
 }
 function stream(){
  cell(group,4.35,2.45);boundary(group,4.16,2.26,mem,.043,.12);
  k.roundedBox(group,[0,0,-.41],[6.74,2.95,1.28],.40,'#a1ddea');
  const path=track(3.82,1.922);
  boundary(group,3.82,1.922,'#b98148',.028,-.27);
  const tagged=[0,0,0];
  group.userData.labels=[{name:'液胞',anchor:[-.64,-.53,.18]},{name:'葉緑体',anchor:tagged}];
  const arrows=[-1,1].map(sign=>{
   const a=arrow(group,[-sign,0,0],'#88592d',.94);
   a.position.set(-sign*.58,sign*1.631,.48);return a;
  });
  const chlor=Array.from({length:17},()=>chloroplast(group));
  const marker=new T.Mesh(new T.TorusGeometry(.446,.051,6,34),k.mat(gold));
  marker.position.z=.267;chlor[1].add(marker);
  const motes=Array.from({length:24},(_,i)=>ball(group,0,0,0,.034+i%3*.014,i%2?'#81bb58':'#d1ab52',7));
  return t=>{
   chlor.forEach((g,i)=>onTrack(g,path,i/17+t));
   chlor[1].position.toArray(tagged);
   arrows.forEach((a,i)=>{a.position.x=(i?1:-1)*(.52-((t*5)%1));a.visible=Math.abs(a.position.x-chlor[1].position.x)>.65;});
   motes.forEach((m,i)=>{onTrack(m,path,(i+.36)/24+t*(.916+.14*(i%2)));m.position.multiplyScalar(1+.066*cos(i*3));m.position.z=-.2;});
  };
 }
 function phototropism(){
  const cellRoot=add(group,0,-.47);
  cell(cellRoot,3.46,1.86);boundary(cellRoot,3.27,1.67,mem,.042,.14);
  k.roundedBox(cellRoot,[0,0,-.40],[4.51,1.8,1.14],.29,'#a2deec');
  const chlor=Array.from({length:8},()=>chloroplast(cellRoot));
  const transmitted=Array.from({length:11},(_,i)=>{
   const ray=arrow(group,[0,-1,0],'#4c91c5',.84);
   ray.position.x=(i-5)*.55;return ray;
  });
  const rays=Array.from({length:11},(_,i)=>{
   const ray=arrow(group,[0,-1,0],blue,1);
   ray.position.x=(i-5)*.55;return ray;
  });
  return t=>{
   const intensity=ease(t,.36,.402)-ease(t,.758,.788);
   rays.forEach((g,i)=>{
    g.visible=i%2===1||intensity>.1;
    g.position.y=2.67-((t*7)%1)*.57;
    g.scale.setScalar((1+.31*intensity)*(.78+.22*sin(PI*(t*7%1))));
   });
   chlor.forEach((g,i)=>{
    const col=i%4,sign=i<4?-1:1;
    const v=ease(t,.014,.24)-ease(t,.39,.656)+ease(t,.78,.99);
    // Equally spaced along the cortex, each chloroplast rounds the
    // corner in succession instead of intersecting its neighbours.
    const s=.761*col+2.82*v,curve=Math.max(0,Math.min(PI/2,(s-2.20)/.34));
    const x=2.925-.34*(1-cos(curve))-Math.max(0,s-2.20-.34*PI/2);
    const y=-1.145+Math.min(s,2.20)+.34*sin(curve);
    g.position.set(sign*x,y,.04*(i%3));
    g.rotation.z=sign*(PI/2+curve);
    g.rotation.x=.3;
   });
   transmitted.forEach((ray,i)=>{
    // Three-dimensional light paths are projected onto this section.
    const x=ray.position.x;
    ray.visible=rays[i].visible&&!chlor.some(g=>Math.abs(x-g.position.x)<
     Math.hypot(.39*cos(g.rotation.z),.18*sin(g.rotation.z)));
    ray.position.y=-2.69-.29*((t*7+.42)%1);
   });
  };
 }
 function photo(){
  group.userData.labels=[
   {name:'ストロマ',anchor:[-3.74,2.22,.16]},{name:'チラコイド内腔',anchor:[-.26,-2.40,.13]},
   {name:'光化学系Ⅱ',anchor:[-3.37,-.80,.67]},{name:'光化学系Ⅰ',anchor:[.60,-.80,.67]},
   {name:'ATP合成酵素',anchor:[3.22,-.80,.77]}
  ];
  k.roundedBox(group,[0,0,-.23],[8.68,.39,.69],.085,'#d4bb66');
  for(const sign of [-1,1])for(let i=0;i<37;i++)
   ball(group,(i-18)*.244,sign*.207,.12,[.118,.111,.125],'#aabd54',7);
  function protein(x,c){
   const g=add(group,x,0,.22);
   for(let i=-1;i<=1;i++){
    const sub=ball(g,.26*i,.095*i,.12*(i===0),[.259,.572-.042*i,.265],c,12);
    sub.rotation.z=.15;
   }
   return g;
  }
  const ii=protein(-3.23,'#108b5a'),b6=protein(-1.36,'#db8043'),one=protein(.61,'#219859');
  const synth=add(group,3.22,0,.24);
  const rotor=add(synth);
  for(let i=0;i<14;i++){
   const a=i*tau/14;
   ball(rotor,.29*cos(a),0,.29*sin(a),[.085,.391,.085],i===0?'#fcfaf0':violet,9);
  }
  k.hollowTube(rotor,[0,.212,0],[0,.83,0],.112,.03,'#7349a2');
  ball(rotor,.122,.49,0,.064,'#fcfaf0');
  ball(synth,.453,0,0,[.149,.379,.22],'#80639e');
  tube(synth,[[.49,.179,0],[.592,.551,0],[.441,1.002,0]],.053,'#80639e');
  const pq=ball(group,0,0,.62,.154,'#be9629');
  const pc=ball(group,0,0,.62,.159,'#92718a');
  const fd=ball(group,0,0,.62,.151,'#836050');
  ball(group,1.291,1.17,.44,[.282,.223,.247],'#318885');
  const crown=add(synth,0,.923);
  for(let i=0;i<6;i++)ball(crown,.319*cos(i*PI/3),0,.319*sin(i*PI/3),[.233,.312,.233],i%2?'#b079cc':violet);
  const water=add(group,-3.114,-1.65,.25);
  for(let i=0;i<2;i++){
   ball(water,.43*i-.23,0,0,.156,'#e0514b');
   for(const s of [-1,1])ball(water,.43*i-.23+.12*s,-.115,.018,.093,'#c9d8e1');
  }
  const oxygen=add(group);
  for(const s of [-1,1])ball(oxygen,s*.124,0,0,.154,'#e45140');
  const photons=[-3.23,.61].map(x=>{
   const g=add(group,x,0,.53);
   const pts=Array.from({length:15},(_,i)=>[.097*sin(i*1.41),-.051*i,0]);
   tube(g,pts,.034,gold,false,22);ball(g,0,-.712,0,.119,gold);return g;
  });
  const e=Array.from({length:2},()=>ball(group,0,0,.86,.108,'#db204b'));
  const h=Array.from({length:10},()=>ball(group,0,0,.844,.099,blue,9));
  const nad=add(group);
  for(let i=0;i<4;i++)ball(nad,(i-1.5)*.155,.07*sin(i*3.4+1),0,.13,i===3?'#24bb98':'#008476');
  const atp=add(group);
  for(let i=0;i<3;i++)ball(atp,(i-1)*.17,0,0,.124,i===2?'#d387d0':'#995abe');
  const phosphate=ball(group,0,0,.74,.121,'#c87bcc');
  return t=>{
   [ii,b6,one].forEach((p,i)=>{
    const v=sin(PI*ease(t,.064+i*.168,.244+i*.168));
    p.scale.setScalar(1+.16*v);
    p.children.forEach(m=>m.material.emissive.setRGB(.13*v,.16*v,.02*v));
   });
   const split=ease(t,.107,.216);
   water.visible=t<.19;water.scale.setScalar(1-.91*split);
   oxygen.visible=t>=.156;oxygen.position.set(-3.13-1.26*split,-1.62-.57*split,.23);
   oxygen.scale.setScalar(.12+.88*split);
   photons.forEach((g,i)=>{
    const q=ease(t,.018+.38*i,.13+.38*i);g.position.y=2.58-q*1.61;
    g.visible=q>0&&q<1;
   });
   const pqT=ease(t,.148,.309),pcT=ease(t,.316,.48),fdT=ease(t,.507,.626);
   pq.position.set(-2.796+.996*pqT,.056,.616);
   pc.position.set(-1.18+1.74*pcT,-.58-.23*sin(PI*pcT),.62);
   fd.position.set(.67+.39*fdT,.65+.44*fdT,.61);
   e.forEach((m,i)=>{
    const a=t-i*.025;
    m.visible=a>.122&&a<.615;
    const q=ease(a,.137,.29),v=ease(a,.31,.46),w=ease(a,.487,.611);
    m.position.set(-3.23+1.87*q+1.97*v+.74*w,.09*sin(PI*q)-.777*sin(PI*v)**.51+1.31*w,.92);
   });
   h.forEach((m,i)=>{
    const fromWater=i<4,exit=i>4;
    const a=fromWater?ease(t,.135,.27):ease(t,.216+(i-3)*.029,.39+(i-3)*.029);
    const b=exit?ease(t,.59+(i-5)*.049,.74+(i-5)*.049):0;
    const x=fromWater?mix(-3.12,-2.63+i*.656,a):
     mix(-2.32,-1.35,ease(a,.24,.54))+(i*.656-1.28)*ease(a,.61,1);
    const y=fromWater?mix(-1.66,-1.64+.26*sin(i*4.4),a):
     mix(1.36,0,ease(a,0,.31))+(-1.64+.26*sin(i*4.4))*ease(a,.51,.865);
    m.visible=fromWater?t>.16:t>.207+(i-3)*.029;
    m.position.set(mix(x,3.62,ease(b,0,.34))+.62*ease(b,.7,1),mix(y,1.51,ease(b,.32,1))+.08*sin(i*4+t*18),.815);
    m.scale.setScalar(.092*(1-.9*ease(b,.85,1)));
   });
   rotor.rotation.y=12*ease(t,.663,.948);
   const made=ease(t,.582,.646),built=ease(t,.778,.884),out=ease(t,.894,1);
   nad.visible=t>.575;nad.scale.setScalar(.107+.893*made);
   nad.position.set(1.35-.41*out,1.31+.54*made+.48*out,.80);
   atp.visible=t>.692;atp.children[2].visible=t>.82;
   atp.position.set(2.57+.65*built-.97*out,1.706+.245*built+.36*out,.836);
   phosphate.visible=t>.696&&t<.821;phosphate.position.set(4.07-.85*built,1.69+.24*built,.76);
  };
 }
 function cellPlate(){
  // The plate and the parent share the same elliptical section. Both
  // are cut along z = .10 so no growing part protrudes from the cutaway.
  const shell=(w,h,d,c)=>k.surface(group,(u,v)=>{
   const a=(u-.5)*PI,cap=f(cos(a));
   return [w*f(sin(a)),cap*h*cos(PI*v),.10-cap*d*sin(PI*v)];
  },48,20,c);
  shell(4.12,2.32,1.33,'#9abb69');
  shell(3.926,2.138,1.17,'#deeca9');
  boundary(group,4.12,2.32,wall,.126,.1);
  boundary(group,3.926,2.138,mem,.043,.116);
  group.userData.labels=[{name:'核',anchor:[-2.21,-.15,.35]},
    {name:'ゴルジ体',anchor:[2.56,1.4,.01]}];
  for(const s of [-1,1]){
   nucleus(group,2.26*s,0,.882);
   for(let i=0;i<4;i++)ball(group,2.62*s,1.05+.167*i,-.21,[.51-.032*i,.072,.194],'#e1a035');
  }
  const plate=add(group,0,0,.1);
  const disk=(x,c,r,h)=>{
   const m=new T.Mesh(new T.CylinderGeometry(r,r,h,28,1,false,PI*.5,PI),k.mat(c));
   m.rotation.z=PI/2;m.position.x=x;plate.add(m);
   const rim=new T.Mesh(new T.BoxGeometry(h,r*2,.017),k.mat(c));
   rim.position.set(x,0,.015);plate.add(rim);
  };
  disk(0,'#9ec154',1,.22);
  for(const s of [-1,1])disk(.125*s,mem,1.015,.036);
  const vesicles=Array.from({length:24},(_,i)=>{
   const g=add(group);ball(g,0,0,0,.14,'#eda837');
   ball(g,0,0,.102,.082,'#bad45a');return g;
  });
  const phrag=[];
  for(let i=0;i<10;i++){
   const angle=-i*PI/9;
   for(let s of [-1,1]){
    const f=tube(group,[[.16*s,0,0],[.61*s,.01*cos(angle),.02*sin(angle)],[1.128*s,.08*cos(angle),.06*sin(angle)]],.023,teal,false,7);
    phrag.push({f,angle});
   }
  }
  return t=>{
   const size=.11+2.015*ease(t,.243,.86);
   plate.visible=t>.205;
   plate.scale.set(.43+.57*ease(t,.28,.90),size,size*.552);
   vesicles.forEach((g,i)=>{
    const q=ease(t,.018+.0239*i,.242+.0242*i),s=i%2?1:-1,a=i*2.39996;
    g.visible=q>0&&q<1;
    g.position.set(s*mix(2.41,.054,q),mix(1.57,size*cos(a),q)+.29*sin(PI*q),
     mix(.13,.10-.54*size*Math.abs(sin(a)),q)+.161*sin(PI*q));
    g.scale.setScalar(.86+.14*sin(i*2)-.61*ease(q,.84,1));
   });
   phrag.forEach(({f,angle})=>{
    f.position.set(0,Math.min(2.1,size+.09)*cos(angle),.10+Math.min(1.13,.53*size+.14)*sin(angle));
    f.scale.x=1-.92*ease(t,.732,.865);f.visible=t<.865;
   });
  };
 }
 function transport(){
  group.userData.labels=[{name:'細胞壁',anchor:[-.55,1.936,.33]},
   {name:'細胞膜',anchor:[.92,-.87,.45]},{name:'小胞体',anchor:[-2.64,-.79,.1]}];
  // Longitudinal section: the desmotubule and the aqueous sleeve are distinct.
  for(const s of [-1,1]){
   for(const j of [-1,1]){
    k.roundedBox(group,[j*.48,s*1.729,-.19],[.89,1.69,1.07],.091,'#bccf73');
    for(let w=0;w<6;w++)
     tube(group,[[j*.14,s*(1.013+w*.26),.39],[j*.44,s*(1.17+w*.26),.389],[j*.8,s*(1.09+w*.26),.389]],.026,'#8fab55',false,6);
   }
   k.roundedBox(group,[0,s*1.73,-.17],[.11,1.696,1.11],.022,'#97b84b');
   tube(group,[[-1.05,2.61*s,.45],[-1.05,1.07*s,.45],[-.91,.85*s,.45],[0,.808*s,.45],[.91,.85*s,.45],[1.05,1.07*s,.45],[1.05,2.61*s,.45]],.065,mem,false,44);
   for(let i=-1;i<=1;i+=2){
    tube(group,[[1.89*s,0,.07],[2.4*s,.26*i,0],[2.86*s,.88*i,-.12],[3.67*s,1.18*i,-.12],[4.25*s,1.72*i,-.04]],.159,'#6eb5d9');
    tube(group,[[2.86*s,.88*i,-.12],[2.93*s,1.36*i,-.24],[3.53*s,1.85*i,-.3]],.136,'#6eb5d9');
   }
  }
  k.hollowTube(group,[-2.03,0,.07],[2.03,0,.07],.209,.052,'#4f9ec4',20);
  k.surface(group,(u,v)=>[2*u-1,.81*cos(v*PI),.45-.81*sin(v*PI)],14,28,'#f4c9b5');
  const particles=Array.from({length:12},()=>ball(group,0,0,0,.116,gold,10));
  return t=>{
   particles.forEach((m,i)=>{
    const s=i%2?1:-1,delta=.165+.037*i;
    const v=ease(t,delta,delta+.4);
    m.position.set(s*mix(-3.82-.31*sin(i),3.82+.31*cos(i),v),
      s*.505+.083*sin(i*4+t*22),.36+.132*cos(i+t*16));
   });
  };
 }
 function stomata(){
  // A longitudinal cutaway of two guard cells, viewed from the leaf surface.
  // The joined ends stay in place as the central pore opens. The thinner
  // outer wall bows out farther than the thickened pore-facing wall.
  const guardTag=[2.28,1,.12],vacTag=[-.56,-.72,.05];
  group.userData.labels=[{name:'孔辺細胞',anchor:guardTag},{name:'液胞',anchor:vacTag}];
  const parts=[],organelles=[],particles=[];
  const cap=(x,r)=>Math.sqrt(Math.max(0,1-(x/r)**2));
  function profile(x,layer,open){
   const edge=cap(x,3.47),pore=.69*open*cap(x,2.18);
   return [pore+[0,.18,.49][layer]*edge,(1.62+1.04*open-[0,.10,.32][layer])*edge];
  }
  for(const side of [-1,1]){
   for(let layer=0;layer<3;layer++){
    const shape=(u,v,q)=>{
     const x=-(3.47-[0,.122,.52][layer])*cos(PI*u);
     const [lo,hi]=profile(x,layer,q),radius=(hi-lo)*.5;
     return [side*x,side*(lo+radius*(1-cos(PI*v))),.02*layer-radius*.85*sin(PI*v)];
    };
    const surface=(fn,n,m,color)=>{
     const obj=k.surface(group,(u,v)=>fn(u,v,0),n,m,color);
     const pos=obj.geometry.attributes.position;
     const closed=pos.array.slice(),delta=closed.slice();
     for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const target=fn(i/n,j/m,1),start=3*(j*(n+1)+i);
      for(let d=0;d<3;d++)delta[start+d]=target[d]-closed[start+d];
     }
     parts.push({obj,pos,closed,delta});obj.frustumCulled=false;
    };
    surface(shape,48,9,['#7d9c43','#d2e69a','#7fcfdf'][layer]);
    if(layer<2){
     for(const edge of [0,1])surface((u,v,q)=>{
      const a=shape(u,edge,q),x2=-(3.47-[.122,.52][layer])*cos(PI*u);
      const b=profile(x2,layer+1,q);
      return [mix(a[0],side*x2,v),mix(a[1],side*b[edge],v),.02*(layer+v)];
     },48,1,layer?'#c7e787':'#91b150');
    }
   }
   for(const [x,h] of [[-2.57,.72],[-1.69,.20],[-.85,.86],[.54,.22],[1.45,.82],[2.60,.28]]){
    const leaf=chloroplast(group);leaf.scale.setScalar(.72);leaf.rotation.z=-x*.23;
    organelles.push({g:leaf,x,h,side});
   }
   const nuc=nucleus(group,0,0,.281);
   organelles.push({g:nuc,x:-2.4,h:.36,side});
   for(let i=0;i<15;i++){
    const water=i>=6,x=(i%5-2)*.75+.22*sin(i*5.1);
    const dot=ball(group,0,0,0,water?.086:.105,water?blue:'#b67524');
    particles.push({dot,x,side,water,offset:(i*2.69)%1});
   }
  }
  let previous=-1;
  return t=>{
   const q=ease(t,.143,.45)-ease(t,.688,.968);
   if(q!==previous){
    for(const {obj,pos,closed,delta} of parts){
     for(let j=0;j<closed.length;j++)pos.array[j]=closed[j]+q*delta[j];
     pos.needsUpdate=true;obj.geometry.computeVertexNormals();
    }
    for(const {g,x,h,side} of organelles){
     const [lo,hi]=profile(x,0,q);
     g.position.set(side*x,side*mix(lo,hi,h),.106);
    }
    guardTag[1]=profile(2.28,0,q)[1]-.075;
    vacTag[1]=-(.78+.78*q);
    previous=q;
   }
   for(const {dot,x,side,water,offset} of particles){
    const incoming=t<.55;
    const a=water?incoming?.11:.658:incoming?.025:.566;
    const v=(t-a-offset*.116)/.20;
    dot.visible=v>0&&v<1;
    if(!dot.visible)continue;
    const [lo,hi]=profile(x,0,q);
    dot.position.set(x,side*mix(2.98,mix(lo,hi,.52),incoming?v:1-v),.29);
    dot.scale.setScalar((water?.093:.114)*sin(PI*v)**.35);
   }
  };
 }
 function calvin(){
  // Show all 18 carbon atoms at every step. This is a carbon ledger; no
  // atom mapping is implied for the multi-enzyme regeneration reactions.
  const carbon=[],tokens=[];
  const colors=['#41789c','#3497ac','#329256','#41789c'].map(c=>new T.Color(c));
  for(let row=0;row<3;row++)for(let j=0;j<6;j++){
   const source=j===2,order=j>2?j-1:j;
   const atom=ball(group,0,0,0,.218,source?gold:colors[0],14);
   const y=(1-row)*1.5;
   const exit=row===2&&j>=3;
   const n=row*6+j;
   carbon.push({atom,source,exit,
    start:[source?.35:-3.86+.462*order,y],
    joined:[-3.56+.462*j,y],
    product:[(j<3?.43:2.47)+.462*(j%3),y],
    finish:exit?[3.37+.462*(j%3),-2.25]:[-3.86+.462*(n%5),(1-Math.floor(n/5))*1.5]});
  }
  for(let i=0;i<6;i++){
   const x=(i%2?.0:-2.04)+2.87,y=(1-Math.floor(i/2))*1.5;
   for(const sign of [-1,1]){
    const token=ball(group,0,0,0,.142,sign<0?violet:'#078778');
    tokens.push({token,x,y,sign,regen:false});
   }
  }
  for(let i=0;i<3;i++)tokens.push({token:ball(group,0,0,0,.142,violet),x:-2.95,y:(1-i)*1.5,sign:-1,regen:true});
  return t=>{
   const joined=ease(t,.05,.185),split=ease(t,.21,.365),reduced=ease(t,.411,.546);
   const exportG3p=ease(t,.59,.719),regen=ease(t,.745,.958);
   carbon.forEach(({atom,source,exit,start,joined:b,product,finish},i)=>{
    const amount=exit?exportG3p:regen,curve=sin(PI*amount);
    atom.position.set(mix(mix(mix(start[0],b[0],joined),product[0],split),finish[0],amount),
     mix(mix(start[1],b[1],joined),finish[1],amount)+curve*.25*sin(i*4.3),
     .09*cos(i*PI)+curve*.51*cos(i*2.68));
    if(!source)atom.material.color.copy(colors[0]).lerp(colors[1],split)
     .lerp(colors[2],reduced).lerp(colors[3],exit?0:regen);
   });
   for(const {token,x,y,sign,regen:late} of tokens){
    const u=late?ease(t,.799,.953):ease(t,.373,.531);
    token.visible=u>0&&u<1;
    token.position.set(x+sign*.21,y+.89-.59*u,.36);
    token.scale.setScalar(.164*sin(PI*u)**.3);
   }
  };
 }
 const update=({stomata,calvin,plasmolysis:osmotic,streaming:stream,chloroplast:phototropism,photosynthesis:photo,plate:cellPlate,plasmodesmata:transport})[id]();
 update(0);
 return id==='plasmolysis'?{group,update,osmoState}:{group,update};
}
