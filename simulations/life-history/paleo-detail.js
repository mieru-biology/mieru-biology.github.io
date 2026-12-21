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
 dicynodont:[['くちばしと牙',.775,.498,2.62],['前脚と爪',.612,.71,2.88]]
};
// Centre the inspection window on a moving feature. Movement is expressed
// relative to the same 200-unit body as the full portrait. Panning detaches it.
const headShift={dimetrodon:-6,edaphosaurus:9,gorgonopsian:-8,dicynodont:24};
function follow(id,i,x,y){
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
function setup(canvas,bar,redraw){
 let frame=null,grab=null,buttons=[],current;
 const fit=(n,z)=>Math.max(.5/z,Math.min(1-.5/z,n));
 function choose(i){
  const [,x,y,zoom]=buttons[i].area;
  grab=null;
  frame=i?{x:fit(x,zoom),y:fit(y,zoom),zoom,track:follow(current,i,x,y)}:null;
  canvas.classList.toggle('inspect',!!frame);
  buttons.forEach(({el},j)=>el.setAttribute('aria-pressed',String(i===j)));
  redraw();
 }
 function select(id){
  current=id;frame=null;grab=null;buttons=[];
  canvas.classList.remove('inspect');
  bar.replaceChildren();bar.hidden=!areas[id];
  if(bar.hidden)return;
  for(const area of [['全体',.5,.5,1],...areas[id]]){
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
  const up=current==='lepidodendron'||current==='sigillaria'||current==='crinoid';
  const dx=fit(grab.cx-(e.clientX-grab.x)/grab.w/z,z)-.5;
  const span=(up?.44:.84)/z+(up?0:.28);
  frame.x=.5+Math.max(-span,Math.min(span,dx));
  frame.y=fit(grab.cy-(e.clientY-grab.y)/grab.h/z,z);
  redraw();
 });
 canvas.addEventListener('lostpointercapture',()=>{grab=null});
 return {select,get frame(){return frame}};
}
window.PaleoDetail={setup};
})();
