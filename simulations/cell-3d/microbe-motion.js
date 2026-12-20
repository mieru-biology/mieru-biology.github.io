// Qualitative classroom models. Time is normalized separately in each scene.
// https://pubmed.ncbi.nlm.nih.gov/11475313/ (cell envelope and colour)
// https://openstax.org/books/microbiology/pages/9-1-how-microbes-grow
// https://pmc.ncbi.nlm.nih.gov/articles/PMC4078662/ (endospores)
import {kit} from './geometry.js';

export const processes=[
 {id:'gramStain',name:'グラム染色',duration:12,steps:[
  {at:0,title:'同じ形でも、表層が違う',text:'正面の左はグラム陽性菌、右は陰性菌の典型例です。下の拡大図では、黄土色が細胞壁のペプチドグリカン層、緑が細胞膜、青が外膜です。外側は上です。'},
  {at:.23,title:'どちらにも紫の色素が入る',text:'上の菌体の色に注目しましょう。ここでは両方とも紫色に見えます。下の拡大図で紫の粒は色素の複合体を示しています。'},
  {at:.51,title:'紫の色素を保持できるか',text:'脱色の際、厚いペプチドグリカン層のある陽性菌では紫の色素が残ります。陰性菌では外膜の構造が崩れ、薄い層を通って色素が失われやすくなります。'},
  {at:.82,title:'染め分けた結果を読む',text:'対比染色をすると、陽性菌は紫色、陰性菌は赤〜桃色に見えます。どちらの菌体も棒状です。形と染色性は別の特徴だと分かります。ここでの色は染色によって生じます。'}
 ]},
 {id:'growth',name:'増殖曲線',duration:15,steps:[
  {at:0,title:'誘導期',text:'閉じた環境での典型的な変化を模式化しました。横軸は時間、縦軸は生菌数の対数です。初めは環境に適応する時期で、生菌数はほとんど変わりません。上の菌体は数の変化を示す記号です。'},
  {at:.17,title:'対数増殖期',text:'ほぼ一定の時間ごとに生菌数が同じ倍率で増えるため、縦軸を対数にすると右上がりのほぼ直線になります。菌体の数の増え方と線の傾きを比べてみましょう。'},
  {at:.49,title:'定常期',text:'生菌数がほぼ一定になります。集団全体の数が変化しないときにも、分裂する細胞と死ぬ細胞がある場合があります。'},
  {at:.74,title:'死滅期',text:'死ぬ細胞が新しく生じる細胞より多く、生菌数は減少します。死んだ細胞も含めた全細胞数を数えたら、同じグラフになるでしょうか。'}
 ]},
 {id:'spore',name:'芽胞形成と発芽',duration:19,steps:[
  {at:0,title:'二分裂との違いを探す',text:'枯草菌の例です。複製された染色体DNAを青で示しています。細胞がつくる仕切りは、どの位置にできるでしょうか。'},
  {at:.19,title:'片方の端に隔壁ができる',text:'片側に寄った隔壁により、大きな母細胞と小さな前芽胞に分かれます。染色体DNAがそれぞれに分配される過程を簡略化しています。'},
  {at:.32,title:'母細胞が前芽胞を包む',text:'母細胞の膜が前芽胞を包み込みます。前芽胞は母細胞の中に取り込まれ、二重の膜に囲まれます。'},
  {at:.53,title:'芽胞を保護する層ができる',text:'前芽胞の周囲に厚い層が形成されて芽胞が成熟し、代謝の極めて低い休眠状態になります。保護層を黄色と褐色で強調しています。'},
  {at:.68,title:'母細胞が壊れ、芽胞が残る',text:'母細胞が壊れ、外に出た芽胞が残ります。元の1個の細胞から、何個の芽胞ができたでしょうか。'},
  {at:.84,title:'発芽とその後の成長',text:'条件が整うと芽胞が発芽し、やがて再び成長できる細胞になります。芽胞の形成から発芽まででは個体数は増えません。二分裂と比べましょう。'}
 ]}
];
const {sin,cos,PI}=Math, tau=2*PI;
function smooth(t,a,b){const f=Math.min(1,Math.max(0,(t-a)/(b-a)));return f*f*(3-2*f);}
const series=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n));

export function createMotion(T,id){
 const group=new T.Group(),k=kit(T);
 group.name=id;
 const mesh=(parent,geo,color,pos=[0,0,0])=>{
   const item=new T.Mesh(geo,k.mat(color,{side:T.FrontSide}));item.position.set(...pos);
   parent.add(item);return item;
 };
 const label=(name,anchor)=>(group.userData.labels??=[]).push({name,anchor});
 const capsule=(parent,x,y,r,d,color,n=14)=>mesh(parent,new T.CapsuleGeometry(r,d,5,n).rotateZ(PI/2),color,[x,y,0]);
 const dot=(parent,x,y,z,r,color)=>k.ellipsoid(parent,[x,y,z],[r,r,r],color,{segments:10,side:T.FrontSide});
 const bar=(x,y,z,w,h,d,c)=>mesh(group,new T.BoxGeometry(w,h,d),c,[x,y,z]);
 if(id==='gramStain'){
   const neutral=new T.Color('#bed1d2'),violet=new T.Color('#7636b7'),rose=new T.Color('#db476c');
   const panels=[-2.34,2.34].map((x,i)=>{
     label(i?'グラム陰性菌':'グラム陽性菌',[x,1.64,0]);
     const cell=capsule(group,x,1.46,.7,1.62,neutral,22);
     cell.rotation.z=i?-.21:.21;
     const wall=bar(x,i?-1.22:-1.03,-.07,3.57,i?.13:.92,.68,'#cf9136');
     for(let j=0;j<(i?1:5);j++)bar(x,i?-1.22:-.67-j*.18,.3,3.57,.042,.064,'#ffcc6f');
     const membrane=(y,color)=>{
       const layer=bar(x,y,0,3.58,.22,.77,color);
       layer.material.transparent=true;
       return layer;
     };
     membrane(-1.7,'#309379');
     const outer=i?membrane(-.66,'#4689b8'):null;
     const dots=Array.from({length:11},(_,j)=>{
       const x0=x-1.47+j*.294,y0=-2.12-.36*(j%2);
       const o=dot(group,x0,y0,.28,.112,violet);
       o.material.transparent=true;o.material.depthWrite=false;
       return {o,x0,y0};
     });
     label(i?'薄い層':'厚い層',[x,wall.position.y,.32]);
     return {cell,dots,outer};
   });
   return {group,update(t){
     const entry=smooth(t,.10,.25),loss=smooth(t,.44,.69),contrast=smooth(t,.72,.88);
     panels.forEach(({cell,dots,outer},i)=>{
       cell.material.color.copy(neutral).lerp(violet,entry*(i?1-loss:1)).lerp(rose,i?contrast:0);
       if(outer)outer.material.opacity=1-.83*loss;
       dots.forEach(({o,x0,y0},j)=>{
         const travel=i?smooth(t,.44+j%4*.022,.64+j%4*.022):0;
         const red=i&&t>=.71;
         o.position.set(x0,y0+(red?0:travel*2.58),.28);
         o.material.opacity=red?contrast:entry*(1-smooth(travel,.66,1));
         o.material.color.copy(red?rose:violet);
       });
     });
   }};
 }
 if(id==='growth'){
   const dark='#38595b',green='#067a71',gold='#e5792c',x=t=>-3.9+7.83*t;
   // A straight segment on a log axis marks exponential growth. The symbols
   // above the plot show the corresponding nonlinear change in population.
   const log=t=>Math.min(1,Math.max(0,(t-.17)/.32))-.82*Math.max(0,(t-.74)/.26);
   const y=t=>-1.94+2.74*log(t);
   label('生菌数の対数',[-4.09,1.12,0]);label('時間',[4.1,-2.56,0]);
   bar(-4.09,-.62,0,.053,3.95,.053,dark);bar(.02,-2.56,0,8.26,.053,.053,dark);
   mesh(group,new T.ConeGeometry(.105,.25,12),dark,[-4.09,1.38,0]);
   mesh(group,new T.ConeGeometry(.105,.25,12),dark,[4.16,-2.56,0]).rotation.z=-PI/2;
   for(const sep of [.17,.49,.74]){
     for(let j=0;j<8;j++)bar(x(sep),-2.29+j*.44,-.12,.031,.24,.03,'#9ab8b2');
   }
   const intervals=[0,.17,.49,.74,1],segments=[];
   for(let j=1;j<intervals.length;j++){
     const a=intervals[j-1],b=intervals[j],dx=x(b)-x(a),dy=y(b)-y(a);
     const len=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
     const rod=bar(0,0,0,len,.1,.1,green);rod.rotation.z=angle;
     segments.push({a,b,rod,dx,dy});
   }
   const cursor=dot(group,x(0),y(0),.09,.155,gold);
   const guide=bar(0,0,-.01,.032,1,.032,gold);
   const cells=Array.from({length:32},(_,j)=>{
     const i=(13*j+8)%32;
     const o=capsule(group,(i%16-7.5)*.455,2.39-.49*Math.floor(i/16),.124,.17,'#259b8a',8);
     o.rotation.z=sin(i*4.6)*.9;
     return o;
   });
   return {group,update(t){
     for(const {a,b,rod,dx,dy} of segments){
       const f=Math.min(1,Math.max(0,(t-a)/(b-a)));
       rod.visible=f>0;rod.scale.x=Math.max(.0001,f);
       rod.position.set(x(a)+dx*f/2,y(a)+dy*f/2,0);
     }
     cursor.position.set(x(t),y(t),.09);
     guide.position.set(x(t),(y(t)-2.56)/2,-.01);
     guide.scale.y=y(t)+2.56;
     const count=2*2**(4*log(t));
     cells.forEach((o,j)=>{
       const f=Math.min(1,Math.max(0,count-j));
       o.visible=f>.001;o.scale.setScalar(Math.max(f,.0001));
     });
   }};
 }
 if(id!=='spore')throw new RangeError('Unknown microbial animation: '+id);
 // A longitudinal cutaway. The narrow end compartment becomes a single
 // dormant spore; the larger compartment disappears before outgrowth.
 const mother=new T.Group(),single=new T.Group(),newCell=new T.Group();
 group.add(mother,single,newCell);
 function cellShell(parent){
   const half=2.17,r=1.04;
   // Joining a straight cylinder to two hemisphere caps.
   const point=(u,v)=>{
     const a=u*PI,b=Math.max(0,Math.min(PI,2*PI*(v-.25)));
     const p=v<.25?(v-.25)*tau:v>.75?(v-.75)*tau:0;
     return [(b/PI*2-1)*half+r*sin(p),r*cos(p)*cos(a),-r*cos(p)*sin(a)];
   };
   k.surface(parent,point,14,40,'#f4dcce');
   const edge=series(24,t=>point(0,t)).concat(series(24,t=>point(1,1-t)).slice(1,-1));
   k.tube(parent,edge,.079,'#8766a5',{segments:90,closed:true,radialSegments:6});
 }
 function dna(p,x){
   const path=series(60,t=>[.53*cos(t*tau)+.065*cos(5*t*tau),.262*sin(t*tau)+.084*sin(8*t*tau),.13*cos(6*t*tau)]);
   const strand=k.tube(p,path.slice(0,-1),.043,'#2861ac',{closed:true,segments:90,radialSegments:6});
   strand.position.x=x;return strand;
 }
 cellShell(mother);cellShell(newCell);
 const old=dna(mother,-1.18);
 old.scale.set(2.54,1.53,1);
 for(let j=0;j<15;j++)dot(mother,-2.38+j*.217,.7*cos(j*2.3),-.31,.072,'#936bac');
 const inherited=dna(single,0);
 // The curved, open half membrane changes from a flat septum to a cup.
 const n=28,m=12,meshAt=(u,v)=>[u,v,0];
 const cup=k.surface(single,meshAt,n,m,'#76bca0');
 // The edge-on septum needs a rim. Each ribbon follows the live cup profile.
 const rims=[1,-1].map(()=>k.surface(single,meshAt,n,1,'#197363'));
 rims.forEach(o=>o.frustumCulled=false);
 cup.frustumCulled=false;
 const arc=(color,r,start=0,stop=tau)=>{
   const path=series(44,t=>[1.365*r*cos(start+t*(stop-start)),r*sin(start+t*(stop-start)),0]);
   return k.tube(single,path,.088,color,{segments:56,radialSegments:7});
 };
 const cortex=arc('#f6bc47',.652);
 const coats=[arc('#a9692d',.80,0,PI),arc('#a9692d',.80,PI,tau)];
 const fade=(p,v)=>{
   p.visible=v>.01;
   for(const o of p.children){
     o.material.opacity=v;
     o.material.transparent=v<1;o.material.depthWrite=v===1;
   }
 };
 return {group,update(t){
   const septum=smooth(t,.12,.24),wrap=smooth(t,.25,.46),coat=smooth(t,.46,.61);
   const release=smooth(t,.63,.74),germ=smooth(t,.8,.9),out=smooth(t,.86,1);
   fade(mother,1-release);
   single.position.x=(2.18-.51*wrap)*(1-release);
   inherited.scale.set(1.2-.19*wrap+3.03*out,1.1-.22*wrap+.83*out,1);
   cup.visible=septum>0&&germ<1;
   for(const o of rims)o.visible=cup.visible;
   if(cup.visible){
     const pos=cup.geometry.attributes.position;
     for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
       const a=j/m*PI,u=i/n;
       const x=-.93*(1-wrap)-.92*cos(u*PI)*wrap;
       const radius=(1-wrap)*(1-septum+u*septum)*1.04+wrap*sin(u*PI)*(.84-.25*coat);
       pos.setXYZ(j*(n+1)+i,x,radius*cos(a),-radius*sin(a));
     }
     pos.needsUpdate=true;cup.geometry.computeVertexNormals();
     rims.forEach((o,j)=>{
       const rp=o.geometry.attributes.position;
       for(let i=0;i<=n;i++){
         const k=j*m*(n+1)+i,prev=i?k-1:k,next=i<n?k+1:k;
         const x=pos.getX(k),y=pos.getY(k),dx=pos.getX(next)-pos.getX(prev),dy=pos.getY(next)-pos.getY(prev);
         const scale=.046/Math.max(1e-6,Math.hypot(dx,dy));
         rp.setXYZ(i,x-dy*scale,y+dx*scale,.01);
         rp.setXYZ(i+n+1,x+dy*scale,y-dx*scale,.01);
       }
       rp.needsUpdate=true;o.geometry.computeVertexNormals();
     });
   }
   for(const [i,o] of [cortex,...coats].entries()){
     o.visible=coat>.01&&germ<1;
     o.scale.setScalar(.92+.08*coat);
     o.position.y=(i===0?0:i===1?.54:-.54)*germ;
     o.material.transparent=true;o.material.opacity=coat*(1-germ);
   }
   fade(newCell,smooth(t,.81,.88));
   newCell.scale.set(.29+.71*out,.65+.35*out,.65+.35*out);
 }};
}
