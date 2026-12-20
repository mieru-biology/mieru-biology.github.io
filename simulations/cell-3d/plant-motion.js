import {kit} from './geometry.js';

// Timelines are normalized, reversible and independent of the frame rate.
// The trajectories illustrate mechanisms, not calibrated rates or concentrations.
export const processes=[
 {id:'plasmolysis',name:'原形質分離と復帰',duration:16,steps:[
  {at:0,title:'最初の外液を選ぶ',text:'膨圧がほぼゼロの細胞から始めます。紫の溶質は細胞膜を通りにくいと仮定します。青い粒は水の正味の移動を表します。'},
  {at:.14,title:'水の移動',text:'高張液では水が細胞から出て液胞が縮みます。低張液では水が入り、細胞壁が膨張を抑えます。等張液では正味の移動はありません。'},
  {at:.42,title:'細胞壁と細胞膜を比べる',text:'濃度を変えて、黄緑の細胞壁と赤い細胞膜の隙間を比べましょう。高張液で原形質が縮み、細胞壁から離れる現象が原形質分離です。'},
  {at:.55,title:'外液を水に交換',text:'ここからは水に浸します。原形質分離した細胞では、水が浸透によって入り、液胞が大きくなります。'},
  {at:.85,title:'膨圧が高まる',text:'原形質が再び細胞壁に接するのが原形質復帰です。吸水で膨圧が高まると水の出入りがつり合います。回復できる生きた細胞の例です。'}
 ]},
 {id:'streaming',name:'原形質流動',duration:12,steps:[
  {at:0,title:'葉緑体に注目',text:'オオカナダモの葉をイメージした模型です。黄色の印を付けた葉緑体を目で追いましょう。'},
  {at:.25,title:'細胞質の通り道',text:'中央の水色は液胞です。葉緑体は液胞の外側にある薄い細胞質の層を通って移動します。'},
  {at:.54,title:'流れが生まれるしくみ',text:'細胞内でミオシンがATPを使い、アクチンフィラメントに沿って小器官などを運ぶことで、細胞質に流れが生じます。'},
  {at:.82,title:'一周する間に',text:'今回の模型では周辺を一周する流れを示しました。実際の細胞では流れの向きや速さ、通り道はさまざまです。'}
 ]},
 {id:'chloroplast',name:'葉緑体の光定位',duration:15,steps:[
  {at:0,title:'弱い光',text:'葉を横から見た模型です。上から弱い青色光が当たると、葉緑体は光を受けやすい面に集まります。'},
  {at:.25,title:'集合反応',text:'葉緑体の広い面が光の進む方向に対してほぼ垂直になると、光を受ける面積が大きくなります。'},
  {at:.37,title:'強い光に変える',text:'光が強くなると、葉緑体は側面に沿って移動します。上から見た葉緑体の面積を想像してみましょう。'},
  {at:.65,title:'逃避反応',text:'光に平行な面に移動することで、強い光を受けすぎて光合成装置が傷つくのを抑えます。'},
  {at:.77,title:'再び弱い光へ',text:'弱い光に戻すと葉緑体は再び集まります。光の強さに応じて葉緑体の位置が変わる植物の例です。'}
 ]},
 {id:'photosynthesis',name:'光合成の光反応',duration:21,steps:[
  {at:0,title:'チラコイド膜を拡大',text:'上がストロマ、下がチラコイド内腔です。黄は光、赤は電子、青はH⁺です。各反応を順に示し、粒の数は省略しています。'},
  {at:.08,title:'光化学系Ⅱと水の分解',text:'左の緑色の光化学系Ⅱが光を吸収して電子を渡します。水の分解で電子が補われ、酸素と内腔側のH⁺が生じます。'},
  {at:.24,title:'電子伝達とH⁺の移動',text:'電子が橙色の複合体を経て運ばれます。電子伝達に伴ってストロマ側から内腔側へH⁺が運ばれ、濃度差が大きくなります。'},
  {at:.44,title:'光化学系ⅠとNADPH',text:'緑色の光化学系Ⅰも光を吸収します。受け渡された電子とH⁺を使って、ストロマ側でNADP⁺が還元され、NADPHができます。'},
  {at:.65,title:'ATPの合成',text:'H⁺が紫色のATP合成酵素を通ってストロマ側へ戻ります。そのエネルギーでADPとリン酸からATPができます。'},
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
 ]}
];
const {cos,sin,PI}=Math, tau=2*PI;
const mix=(a,b,t)=>a+(b-a)*t;
function ease(t,a,b){
  const s=Math.max(0,Math.min(1,(t-a)/(b-a)));return s*s*(3-2*s);
}
const f=(v,n=.37)=>Math.sign(v)*Math.abs(v)**n;
const wall='#9bb959',mem='#df5b73',leaf='#54ad42',teal='#168692',violet='#9156bb',gold='#f8af25',blue='#238adc';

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
 function chlorophyll(p){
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
  boundary(protoplast,3.57,1.88,mem,.054,.16);
  k.surface(protoplast,(u,v)=>[3.57*f(cos(u*tau)),1.88*f(sin(u*tau)),-1+1.16*v],88,2,'#dde699');
  k.surface(protoplast,(u,v)=>[3.57*v*f(cos(u*tau)),1.88*v*f(sin(u*tau)),-.98],88,1,'#dce7a4');
  const vac=add(protoplast,.22);
  k.roundedBox(vac,[0,0,-.30],[5.53,2.48,.87],.26,'#92d5e5');
  nucleus(protoplast,-2.89,0,.408);
  const path=track(3.23,1.54);
  for(let i=0;i<14;i++)if(i!==7)onTrack(chlorophyll(protoplast),path,(.02+i/14)%1);
  const solvent=Array.from({length:20},(_,i)=>ball(group,0,0,0,.077,'#8154a8',8));
  const water=Array.from({length:12},(_,i)=>ball(group,0,0,0,.098,blue,8));
  const direction=[-1,1].map(sign=>arrow(group,[sign,0,0],blue,1));
  return (t,c=.9)=>{
   const hi=Math.max(0,(c-.55)/.45),lo=Math.max(0,(.45-c)/.45),first=ease(t,.045,.43),second=ease(t,.55,.928);
   const shrink=first*hi*(1-second),turgor=mix(first*lo,1,second);
   const sx=1-.31*shrink,sy=1-.30*shrink;
   protoplast.scale.set(sx,sy,1-.31*shrink);
   vac.scale.set(.93+.07*turgor-.18*shrink,.9+.1*turgor-.22*shrink,1-.14*shrink);
   for(let i=0;i<solvent.length;i++){
    const m=solvent[i],a=i*2.39996+t*.12;
    m.visible=i<Math.round(20*c*(1-ease(t,.55,.617)));
    m.position.set(4.28*f(cos(a),.24),2.52*f(sin(a),.24),.15*sin(i*4));
   }
   const out=t<.55&&hi>0,active=t<.55?(hi+lo)*sin(PI*first):(1-lo)*sin(PI*second);
   water.forEach((m,i)=>{
    const u=(t*5+i*.382)%1,v=out?u:1-u;
    m.visible=active>.005;m.scale.setScalar(.110*Math.min(1,active*3)*sin(u*PI)**.32);
    m.position.set((i%2?1:-1)*mix(2.14*sx,4.79,v),.735*sin(2.4*i),.54+.08*cos(i));
   });
   direction.forEach((a,i)=>{
    const sign=i?1:-1;
    a.visible=active>.005;a.scale.setScalar((out?1:-1)*Math.min(1,active*3));
    a.position.set(sign*3.85,0,.78);
   });
  };
 }
 function stream(){
  cell(group,4.35,2.45);boundary(group,4.16,2.26,mem,.043,.12);
  k.roundedBox(group,[0,0,-.41],[6.74,2.95,1.28],.40,'#a1ddea');
  const path=track(3.82,1.922);
  boundary(group,3.82,1.922,'#e8b562',.025,-.27);
  const chlor=Array.from({length:17},()=>chlorophyll(group));
  const marker=new T.Mesh(new T.TorusGeometry(.446,.051,6,34),k.mat(gold));
  marker.position.z=.267;chlor[1].add(marker);
  const motes=Array.from({length:24},(_,i)=>ball(group,0,0,0,.034+i%3*.014,i%2?'#81bb58':'#d1ab52',7));
  return t=>{
   chlor.forEach((g,i)=>onTrack(g,path,i/17+t));
   motes.forEach((m,i)=>{onTrack(m,path,(i+.36)/24+t*(.916+.14*(i%2)));m.position.multiplyScalar(1+.066*cos(i*3));m.position.z=-.2;});
  };
 }
 function phototropism(){
  const cellRoot=add(group,0,-.47);
  cell(cellRoot,3.46,1.86);boundary(cellRoot,3.27,1.67,mem,.042,.14);
  k.roundedBox(cellRoot,[0,0,-.40],[4.51,1.8,1.14],.29,'#a2deec');
  const chlor=Array.from({length:8},()=>chlorophyll(cellRoot));
  const rays=Array.from({length:11},(_,i)=>{
   const ray=arrow(group,[0,-1,0],blue,1);
   ray.position.x=(i-5)*.55;return ray;
  });
  return t=>{
   const intensity=ease(t,.36,.402)-ease(t,.758,.788);
   rays.forEach((g,i)=>{
    g.visible=i%2===1||intensity>.1;
    g.position.y=2.51-((t*7)%1)*.67;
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
  for(const side of [-1,1])ball(synth,.183*side,0,0,[.171,.398,.281],violet,12);
  k.hollowTube(synth,[0,.212,0],[0,.83,0],.112,.03,'#7349a2');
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
   e.forEach((m,i)=>{
    const a=t-i*.025;
    m.visible=a>.122&&a<.603;
    const q=ease(a,.137,.29),v=ease(a,.31,.46),w=ease(a,.48,.601);
    m.position.set(-3.23+1.87*q+1.97*v+.74*w,.36*sin(PI*q)-.49*sin(PI*v)+1.31*w,.92);
   });
   h.forEach((m,i)=>{
    const fromWater=i<3,exit=i>4;
    const a=fromWater?ease(t,.135,.27):ease(t,.216+(i-3)*.029,.39+(i-3)*.029);
    const b=exit?ease(t,.59+(i-5)*.049,.74+(i-5)*.049):0;
    const x=mix(fromWater?-3.12:-1.32,-2.63+i*.656,a),y=mix(fromWater?-1.66:1.36,-1.64+.26*sin(i*4.4),a);
    m.visible=fromWater?t>.16:t>.207+(i-3)*.029;
    m.position.set(mix(x,3.22,ease(b,0,.4))+.87*ease(b,.8,1),mix(y,1.51,ease(b,.32,1))+.08*sin(i*4+t*18),.815);
    m.scale.setScalar(.092*(1-.9*ease(b,.85,1)));
   });
   crown.rotation.y=13*ease(t,.619,.93);
   const made=ease(t,.582,.646),built=ease(t,.778,.884),out=ease(t,.894,1);
   nad.visible=t>.575;nad.scale.setScalar(.107+.893*made);
   nad.position.set(1.35-.41*out,1.31+.54*made+.48*out,.80);
   atp.visible=t>.692;atp.children[2].visible=t>.82;
   atp.position.set(2.57+.65*built-.97*out,1.706+.245*built+.36*out,.836);
   phosphate.visible=t>.696&&t<.821;phosphate.position.set(4.07-.85*built,1.69+.24*built,.76);
  };
 }
 function cellPlate(){
  cell(group,4.12,2.32);boundary(group,3.926,2.138,mem,.043,.116);
  for(const s of [-1,1]){
   nucleus(group,2.26*s,0,.882);
   for(let i=0;i<4;i++)ball(group,2.62*s,1.05+.167*i,-.21,[.51-.032*i,.072,.194],'#e1a035');
  }
  const plate=add(group);
  const disk=(x,c,r,h)=>{
   const m=new T.Mesh(new T.CylinderGeometry(r,r,h,48),k.mat(c));
   m.rotation.z=PI/2;m.position.x=x;plate.add(m);
  };
  disk(0,'#9ec154',1,.22);
  for(const s of [-1,1])disk(.125*s,mem,1.015,.036);
  const vesicles=Array.from({length:24},(_,i)=>{
   const g=add(group);ball(g,0,0,0,.14,'#eda837');
   ball(g,0,0,.102,.082,'#bad45a');return g;
  });
  const phrag=[];
  for(let i=0;i<10;i++){
   const angle=i*tau/10;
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
     mix(.13,.54*size*sin(a),q)+.161*sin(PI*q));
    g.scale.setScalar(.86+.14*sin(i*2)-.61*ease(q,.84,1));
   });
   phrag.forEach(({f,angle})=>{
    f.position.set(0,(size+.106)*cos(angle),(.53*size+.14)*sin(angle));
    f.scale.x=1-.92*ease(t,.732,.865);f.visible=t<.865;
   });
  };
 }
 function transport(){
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
 const update=({plasmolysis:osmotic,streaming:stream,chloroplast:phototropism,photosynthesis:photo,plate:cellPlate,plasmodesmata:transport})[id]();
 update(0);
 return {group,update};
}
