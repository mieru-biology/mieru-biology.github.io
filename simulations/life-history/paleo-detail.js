// Fractions of the uncropped illustration. Keep both the animal's own gait
// clock and the original canvas resolution as the observer changes framing.
(() => {
'use strict';
const areas={
 anomalocaris:[['複眼と前部付属肢',.756,.528,2.22],['ひれと尾',.29,.48,2.15]],
 opabinia:[['5つの目',.65,.385,3.25],['吻の先',.85,.68,4.6]],
 pikaia:[['頭部',.81,.55,3.1],['筋節',.46,.5,2.8]],
 trilobite:[['頭部と触角',.74,.58,2.55],['胸部と脚',.35,.56,2.42]],
 hallucigenia:[['頭部',.775,.49,3.5],['背のとげと脚',.37,.54,1.85]],
 wiwaxia:[['背のとげ',.50,.35,2.12],['体を覆う板',.49,.71,2.9]],
 orthocone:[['目と腕',.77,.53,2.6],['殻の表面',.43,.49,2.55]],
 jawless:[['頭部と口',.75,.55,2.85],['尾びれ',.23,.50,2.6]],
 brachiopod:[['殻のすき間',.5,.49,3.4],['殻の模様',.36,.34,2.65]],
 crinoid:[['枝分かれする腕',.5,.27,2.62],['柄',.50,.64,5.6]],
 graptolite:[['個虫のすむ筒',.31,.62,3.3],['枝の分かれ目',.5,.36,3.15]],
 eurypterid:[['複眼と脚',.71,.60,2.6],['遊泳脚',.515,.64,2.48]],
 cooksonia:[['胞子のう',.51,.208,4.05],['軸の分岐',.506,.565,4.1]],
 coral:[['ポリプ',.5,.36,4.6],['骨格の仕切り',.385,.575,3.8]],
 dunkleosteus:[['顎と刃',.815,.57,2.63],['頭と胴の骨板',.61,.43,2.38]],
 lobe:[['胸びれ',.57,.61,2.95],['尾と鱗',.25,.53,2.65]],
 earlyAmmonoid:[['殻の巻き方',.455,.42,2.15],['頭部と腕',.65,.74,3.12]],
 tiktaalik:[['頭と首',.75,.49,2.82],['胸びれ',.54,.60,3.2]],
 tetrapod:[['前肢と指',.63,.62,3.22],['尾と後肢',.29,.52,2.34]],
 meganeura:[['複眼と脚',.616,.52,4.55],['翅の脈',.56,.372,3.25]],
 arthropleura:[['頭部と触角',.81,.55,3.1],['背板と歩脚',.47,.57,3.2]],
 amphibian:[['頭部',.76,.58,2.8],['四肢',.46,.682,2.46]],
 lepidodendron:[['枝と葉',.50,.25,2.7],['幹の模様',.50,.613,5.75]],
 sigillaria:[['枝と葉',.50,.25,2.7],['幹の模様',.50,.613,5.75]],
 dimetrodon:[['顎と歯',.798,.62,3.02],['背中の帆',.55,.395,2.36]],
 edaphosaurus:[['頭部',.79,.65,3.2],['帆の突起',.55,.41,2.48]],
 gorgonopsian:[['犬歯と顎',.78,.426,2.58],['前脚と爪',.62,.71,2.86]],
 dicynodont:[['くちばしと牙',.775,.498,2.62],['前脚と爪',.612,.71,2.88]],
 coelophysis:[['顎と歯',.84,.28,3.46],['前肢と指',.65,.51,4.35]],
 plateosaurus:[['頭と口',.82,.35,4.5],['前肢と親指の爪',.65,.7,4.6]],
 pterosaur:[['顎と歯',.73,.45,3.4],['第4指と飛膜',.482,.62,2.46]],
 morganucodon:[['口と歯',.836,.482,4.32],['前足と毛並み',.716,.63,3.6]],
 sauropod:[['頭と口',.80,.17,4.2],['肩と前脚',.591,.717,2.18]],
 stegosaurus:[['背中の骨板',.52,.31,2.15],['尾のとげ',.2,.567,2.62]],
 allosaurus:[['顎と歯',.832,.265,2.73],['前肢と指',.67,.59,4.34]],
 archaeopteryx:[['翼と3本の指',.582,.46,3.24],['尾羽',.39,.52,2.8]],
 ammonite:[['殻の巻き方',.418,.49,1.95],['目と腕',.66,.655,2.82]],
 ichthyosaur:[['目と歯',.777,.538,2.57],['前後のひれ',.445,.659,2.25]],
 ganoid:[['ガノイン鱗',.425,.463,3.45],['えらぶたと胸びれ',.694,.558,2.62]],
 trex:[['顎と歯',.835,.35,2.27],['前肢と指',.67,.58,5.52]],
 triceratops:[['角とフリル',.744,.375,1.85],['くちばし',.84,.65,3.78]],
 hadrosaur:[['くちばし',.836,.36,3.25],['後ろ足のひづめ',.5,.796,3.86]],
 ankylosaurus:[['頭と骨板',.77,.64,2.75],['尾のこぶ',.18,.7,3.9]],
 flower:[['めしべとおしべ',.5,.398,3.09],['葉脈',.68,.67,3.95]]
};
// Head pivots are in the same side-view coordinate system as the painters.
// Each row contains a pivot, its local target and its angle during feeding.
const dinosaurs={
 coelophysis:[[31,-48,57,-18,0],[32,-44,7,10,0]],
 allosaurus:[[42,-46,43,-15,0],[35,-39,7,10,0]],
 trex:[[42,-46,42,-8,0],[35,-39,5,8,0]],
 sauropod:[[23,-56,68,-60,.155]],
 stegosaurus:[null,[-15,-39,-74,2,.11]],
 triceratops:[[43,-42,19,-9,.31],[43,-42,46,16,.31]],
 hadrosaur:[[45,-43,44,-10,.71]]
};
function dinosaurPoint(id,i,joint,t,p){
 const [x,y,u,v,tilt]=joint,theropod=!tilt;
 const angle=.69*p.yaw,C=Math.cos(angle),S=Math.sin(angle);
 const nod=Math.sin(1.1*t+1+p.seed),breath=Math.sin(1.8*t+.4+p.seed);
 if(theropod&&i===2){
  const rex=id==='trex',coel=id==='coelophysis';
  const rate=coel?49/53:rex?24/45:30/44;
  const phase=(t*rate+p.seed*.37)*Math.PI*2;
  const lift=Math.sin(phase),a=-(rex?.18:.31)*p.action+.14*lift+.09;
  const b=a+.13*lift-(rex?.13:.24)*p.action;
  const size=rex?.73:coel?.88:1.08;
  const U=-4*Math.cos(a)-8*Math.sin(a)+11*Math.cos(b)-5*Math.sin(b);
  const V=-4*Math.sin(a)+8*Math.cos(a)+11*Math.sin(b)+5*Math.cos(b);
  const arm=(coel?28:34)+size*U;
  return [C*arm-S*(coel?4:rex?11:8)*.83,(coel?-42.5:rex?-37.35:-38.5)+size*V+.044*S*arm+.39*breath];
 }
 const a=theropod?.065*nod+.32*p.action+.08*p.effort:tilt*p.action+.04*nod+.02*breath;
 const X=x+u*Math.cos(a)-v*Math.sin(a),Y=y+u*Math.sin(a)+v*Math.cos(a);
 const gape=theropod?(id==='trex'?4:2)*p.action:0;
 return [X*C,Y+.044*X*S+.43*breath+gape];
}
// Centre the inspection window on a moving feature. Movement is expressed
// relative to the same 200-unit body as the full portrait. Panning detaches it.
const headShift={dimetrodon:-6,edaphosaurus:9,gorgonopsian:-8,dicynodont:24};
function follow(id,i,x,y){
 if(['archaeopteryx','plateosaurus','ankylosaurus'].includes(id)&&window.paintMeso?.inspectPoint){
  return (t,pose,sx,sy,base)=>{
   const [u,v]=paintMeso.inspectPoint(id,t,pose,i);
   return [.5+u*sx,base+v*sy];
  };
 }
 if(id==='pterosaur')return (t,p,sx,sy)=>{
  const a=.69*p.yaw,beat=t*5.75+p.seed;
  if(i===1)return [.5+63*Math.cos(a)*sx,.5+(-6+5*p.action+2*Math.sin(a))*sy];
  const amp=.19+.048*Math.sin(t*1.35)+.056*p.effort;
  const pitch=Math.sin(beat)*amp+.31+.074*p.yaw+.035*p.action;
  return [.5+(1-50*(.18+.45*Math.sin(a))*Math.cos(pitch))*sx,.5+(49*Math.sin(pitch)-2)*sy];
 };
 if(id==='morganucodon'&&i===1)return (t,p,sx,sy,base)=>[.5+81*sx,base-(23+6*p.action)*sy];
 if(id==='hadrosaur'&&i===2)return (t,p,sx,sy,base)=>{
  const phase=(t*18/34+p.seed*.37)%1,contact=.62-.14*p.effort;
  const u=Math.max(0,(phase-contact)/(1-contact));
  const foot=34*(contact/2-phase+u*u*(3-2*u));
  return [.5+((foot+3)*Math.cos(.69*p.yaw)-11*Math.sin(.69*p.yaw))*sx,base-(7+4*Math.sin(Math.PI*u)**2)*sy];
 };
 const joint=dinosaurs[id]?.[i-1];
 if(joint)return (t,pose,sx,sy,base)=>{
  const [u,v]=dinosaurPoint(id,i,joint,t,pose);
  return [.5+u*sx,base+v*sy];
 };
 if(i===2 && id==='opabinia' && window.paintCambrian?.proboscisTip){
  return (t,pose,sx,sy)=>{
   const [u,v]=paintCambrian.proboscisTip(t,pose);
   return [.5+(u-5)*sx,.5+(v-2)*sy];
  };
 }
 if(i!==1)return null;
 if(id==='hallucigenia')return (t,pose,sx,sy)=>{
  const [u,v]=paintSeafloor.headPosition(t,pose);
  return [.5+u*sx,.5+v*sy];
 };
 if(headShift[id])return (t,pose,sx,sy)=>[
  x-(id==='dicynodont'?9:0)*pose.action*sx,y+headShift[id]*pose.action*sy
 ];
 return null;
}
// Early-life subjects range from long, thin filaments to tall fronds.
// Express their field of view in the same local units as the illustrations.
function earlyAreas(canvas,id){
 const list=window.LIFE_EARLY_DETAILS?.[id];
 if(!list)return null;
 const {width:w,height:h}=canvas,unit=LifeWorld.portraitWidth(id,w,h)/200;
 return list.map(([label,x,y,span,note],index)=>{
  const track=(t,p,sx,sy)=>{
   const [u,v]=paintEarly.inspectPoint(id,index+1,x,y,t,p);
   return [.5+u*sx,.5+v*sy];
  };
  return [label,.5+x*unit/w,.5+y*unit/h,w/(unit*span),note,track];
 });
}
function cenoAreas(canvas,id){
 const list=window.LIFE_CENO_DETAILS?.[id];
 if(!list)return null;
 const {width:w,height:h}=canvas,unit=LifeWorld.portraitWidth(id,w,h)/200;
 const {inspectPoint}=LifeWorld.specs[id].fn;
 return list.map(([label,span,note],index)=>{
  const track=(t,p,sx,sy,base)=>{
   const [u,v]=inspectPoint(id,t,p,index+1);
   return [.5+u*sx,base+v*sy];
  };
  return [label,.5,.5,w/(unit*span),note,track];
 });
}
function setup(canvas,bar,redraw,describe){
 let frame=null,grab=null,buttons=[],current;
 const fit=(n,z)=>Math.max(.5/z,Math.min(1-.5/z,n));
 function choose(i){
  const [label,x,y,zoom,note,track]=buttons[i].area;
  grab=null;
  frame=i?{x:fit(x,zoom),y:fit(y,zoom),zoom,part:i,track:track||follow(current,i,x,y)}:null;
  canvas.classList.toggle('inspect',!!frame);
  buttons.forEach(({el},j)=>el.setAttribute('aria-pressed',String(i===j)));
  describe?.(note,label);
  redraw();
 }
 function select(id){
  current=id;frame=null;grab=null;buttons=[];
  canvas.classList.remove('inspect');
  const options=cenoAreas(canvas,id)||earlyAreas(canvas,id)||areas[id];
  bar.replaceChildren();bar.hidden=!options;
  if(bar.hidden)return;
  for(const area of [['全体',.5,.5,1],...options]){
   const el=document.createElement('button'),i=buttons.length;
   el.type='button';el.textContent=area[0];el.setAttribute('aria-pressed',String(!i));
   el.onclick=()=>choose(i);
   buttons.push({el,area});bar.append(el);
  }
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!frame||!e.isPrimary||e.button!==0)return;
  const r=canvas.getBoundingClientRect();
  grab={id:e.pointerId,x:e.clientX,y:e.clientY,cx:frame.x,cy:frame.y,w:r.width,h:r.height};
  canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  if(!frame||!grab||grab.id!==e.pointerId)return;
  const z=frame.zoom;
  frame.track=false;
  const up=current==='lepidodendron'||current==='sigillaria'||current==='crinoid'||current==='charnia';
  const dx=fit(grab.cx-(e.clientX-grab.x)/grab.w/z,z)-.5;
  const span=(up?.44:.84)/z+(up?0:.28);
  frame.x=.5+Math.max(-span,Math.min(span,dx));
  frame.y=fit(grab.cy-(e.clientY-grab.y)/grab.h/z,z);
  redraw();
 });
 canvas.addEventListener('lostpointercapture',()=>{grab=null});
 return {select,choose,get frame(){return frame}};
}
window.PaleoDetail={setup};
})();
