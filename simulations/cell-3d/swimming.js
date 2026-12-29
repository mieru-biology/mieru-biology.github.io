import {T,Q,X,Y,Z,PI,lim,range,hypot,min,max,rotation,buildScene,initial,chooseMode,advance,animateFilaments,projectScene,backdrop,phaseOf} from './swimming-model.js?v=1';
import {makeFallback} from './swimming-software.js?v=1';

// Isolate the demonstration controls from the atlas controls and shortcuts.
export function mountSwimming(host,buildBacteria,leave){
 const root=host.shadowRoot||host.attachShadow({mode:'open'});
 root.innerHTML=`<style>
:host{display:block;color-scheme:light;--ink:#163d3c;--muted:#587572;--green:#087567;--line:#dfeae6;--bg:#f6f9f7;font:16px/1.6 -apple-system,BlinkMacSystemFont,"Hiragino Sans","Yu Gothic",Meiryo,"Noto Sans CJK JP",sans-serif;color:var(--ink);background:var(--bg)}
*{box-sizing:border-box}
main{width:min(1100px,94%);margin:0 auto;padding:0 0 26px}
header,.brand,.back,.views,.tools,.foot,.ctrls,.modes,.rates,button,.hint,.detail{display:flex;align-items:center}
header{justify-content:space-between;padding:21px 1px 17px;gap:10px}
.brand{gap:10px;font-size:15px;font-weight:700;white-space:nowrap}
.brand>svg{width:39px;height:39px}
.brand span{color:#3c6761}
h1{font-size:23px;letter-spacing:.035em;margin:0 0 0 7px;padding-left:19px;border-left:1px solid #d0e0d9;line-height:1.25}
.back{gap:5px;font-size:12px;color:#55726b;background:#e8f0ec;padding:5px 11px;border-radius:24px}
.card{background:#fff;border:1px solid #d7e7df;border-radius:24px;overflow:hidden;box-shadow:0 12px 32px #21473a08}
.stage{position:relative;isolation:isolate;background:#eff8f5;height:clamp(340px,57svh,612px);min-height:330px;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}
.stage.drag{cursor:grabbing}.stage>canvas{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
button{appearance:none;font:inherit;justify-content:center;color:inherit;line-height:1.2;border:0;background:none;cursor:pointer;white-space:nowrap;gap:7px;font-weight:600;transition:background .16s,color .16s;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button:focus-visible,summary:focus-visible,.stage:focus-visible{outline:3px solid #e39947;outline-offset:-3px}
button:active{transform:scale(.98)}svg{display:block;flex:none;width:19px;height:19px;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;fill:none}
.back svg{width:14px;height:14px}
.views,.tools,.accent{position:absolute;z-index:1;background:#fffffff2;border:1px solid #d8e7e2;border-radius:13px;box-shadow:0 3px 9px #254d4307}
.views{top:18px;left:20px;padding:3px}
.views button,.accent{font-size:13px;padding:0 15px;height:33px;color:#476863;border-radius:9px}
.views button[aria-pressed=true]{background:#dff2eb;color:#096556}
.accent{top:18px;right:20px;height:40px;border-radius:13px;gap:8px}
.accent::before{display:block;content:"";width:9px;height:9px;border-radius:50%;background:#e59b32}
.accent[aria-pressed=true]{background:#fff0d5;border-color:#f1cd92;color:#9c4d06}
.tools{bottom:17px;right:20px;gap:1px;overflow:hidden}
.tools button{width:40px;height:39px;color:#31655e}
.tools button+button{border-left:1px solid #e0ebe8}
.hint{position:absolute;bottom:25px;left:23px;gap:7px;color:#5b7772;font-size:12px;pointer-events:none}
.hint svg{width:17px;height:17px}
.panel{padding:20px 25px 19px;border-top:1px solid #d9e7e2}
.ctrls{justify-content:space-between;gap:12px}
.modes,.rates{background:#f0f5f2;padding:4px;border-radius:15px;gap:3px}
.modes button{font-size:15px;padding:0 20px;height:43px;border-radius:11px}
.modes button[aria-pressed=true]{background:#087567;color:white;box-shadow:0 2px 5px #0d615723}
.modes svg{width:20px;height:20px}
.foot{gap:13px}.play{height:45px;border:1px solid #b7d5cb;border-radius:12px;color:#08695b;font-size:14px;min-width:113px}
.play svg{width:17px;height:17px;fill:currentColor;stroke:none}
.rates button{font-size:14px;font-variant-numeric:tabular-nums;padding:0 14px;color:#4f6c66;height:36px;border-radius:10px}
.rates button[aria-pressed=true]{background:#fff;box-shadow:0 1px 4px #163d3c19;color:#076c60}
.detail{margin:19px 2px 0;gap:14px;min-height:33px;font-size:15px;line-height:1.65}
.detail strong{flex:none;display:inline-flex;align-items:center;gap:7px;font-size:14px;color:#087567}
.detail strong:before{content:"";width:8px;height:8px;background:currentColor;border-radius:50%}
.detail.peeling strong,.detail.rejoin strong{color:#bd4937}
#text{color:#385954}
.notes{color:var(--muted);font-size:13px;line-height:1.8;padding:13px 7px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}
summary{cursor:pointer;font-weight:600}details[open]{flex-basis:100%}details p{margin:6px 0}details small{font-size:12px;line-height:1.55}
@media(hover:hover){button:not([aria-pressed=true]):hover{background:#e0efe9;color:#075d51}}
@media(max-width:860px){
.modes button{padding:0 13px;font-size:14px}.rates button{padding:0 11px}.play{min-width:92px}.panel{padding:17px}.foot{gap:8px}.stage{height:52svh}.detail{font-size:14px}.views,.accent{top:12px}.views,.hint{left:13px}.accent,.tools{right:13px}
}
@media(max-width:700px){
main{width:calc(100% - 24px)}header{padding:13px 2px 12px}.brand{gap:6px;font-size:12px}.brand>svg{width:33px;height:33px}.brand div{line-height:1.42}
h1{font-size:18px;padding:0;border:none;margin:1px 0 0}.brand span{font-size:11px}.back{font-size:11px;padding:5px 9px}
.card{border-radius:20px}.stage{height:clamp(309px,46svh,510px);min-height:0}
.views{left:10px;top:10px;gap:0}.views button,.accent{font-size:12px;height:33px;padding:0 10px}
.accent{height:41px;right:10px;top:10px;padding:0 11px;gap:6px}
.hint{font-size:11px;left:13px;bottom:19px;gap:4px}.hint svg{width:14px;height:14px}
.tools{bottom:10px;right:10px}.tools button{width:38px;height:37px}
.panel{padding:13px 13px 15px}.ctrls{flex-direction:column;align-items:stretch;gap:12px}
.modes button{flex:1;padding:0 7px;height:40px;gap:5px}.modes button:last-child{flex:1.36}.modes svg{width:18px}
.foot{justify-content:space-between}.play{flex:.83;height:43px;font-size:14px}.rates{flex:1.63}.rates button{flex:1;height:35px;padding:0 8px}
.detail{display:block;margin:13px 4px 0;min-height:73px}.detail strong{display:flex;gap:6px;margin-bottom:3px}.notes{font-size:12px;gap:4px;padding:10px 5px}
}
@media(min-width:701px){.brand div{display:flex;align-items:center;gap:10px}}
@media(max-width:360px){.stage{height:290px}.modes button{font-size:13px;padding:0 4px}.modes svg{display:none}.views button,.accent{font-size:11px;padding:0 8px}.panel{padding:10px}.hint{max-width:114px;bottom:14px}.play{min-width:88px}.rates button{font-size:13px;padding:0 5px}.back{padding:4px 7px}.detail{font-size:13px}}
@media(orientation:landscape) and (max-height:550px) and (min-width:680px){main{width:98%}header{padding:3px 7px}.brand>svg,.brand span{display:none}h1{font-size:16px;border:0;padding:0}.notes{display:none}.stage{height:calc(100svh - 168px);min-height:208px}.panel{padding:9px 14px}.detail{margin-top:6px}.views,.accent{top:7px}.tools{bottom:7px}}

header{position:sticky;top:0;background:var(--bg);z-index:4}
.back{min-height:38px;color:#08695b;border:1px solid #b7d5cb;background:white;font-size:14px;padding:5px 14px;border-radius:11px}
.back svg{width:16px;height:16px}
main{padding-bottom:3px}
@media(max-width:700px){.back{font-size:13px;padding:5px 10px}}
@media(max-height:550px) and (orientation:landscape){.back{min-height:32px}.brand>svg{display:none}}
@media(max-width:840px) and (min-width:701px){main{width:97%}}
#share[hidden]{display:none}
#share{margin-left:auto;background:#08695b;color:#fff;border-color:#08695b}
@media(max-width:390px){header{gap:6px}.brand>svg{display:none}.back{padding:5px 8px}}
</style>
<main>
<header>
<div class="brand">
<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="1" y="1" width="42" height="42" rx="14" fill="#087567" stroke="none"/><g transform="rotate(-37,22,22)" stroke="#fff"><rect width="26" height="15" x="9" y="14" rx="7.5"/><path d="M14 21c3-8 6 8 10 0s5 2 6 1" stroke="#aeeada"/><path d="M15 14v-3m7 3v-3m6 3v-3M15 29v3m7-3v3m6-3v3"/></g></svg>
<div><span>見える3D細胞</span><h1>見える細菌の遊泳</h1></div>
</div>
<button class="back" id="share" aria-label="この場面を共有" hidden>共有</button>
<button class="back" id="back"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7"/></svg>構造に戻る</button>
</header>
<section class="card" aria-label="大腸菌を参考にした3Dモデル">
<div class="stage" id="stage" tabindex="0" aria-label="細菌の3Dモデル。ドラッグまたは矢印キーで回転。ピンチまたはプラス、マイナスで拡大縮小。">
<canvas id="water"></canvas><canvas id="model"></canvas>
<div class="views" role="group" aria-label="視点"><button data-view="oblique">斜め</button><button data-view="side">横から</button><button data-view="rear">後方から</button></div>
<button id="accent" class="accent" aria-pressed="false">1本を強調</button>
<div class="tools">
<button id="less" aria-label="縮小"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>
<button id="home" title="視点と倍率を戻す" aria-label="視点と倍率を戻す"><svg viewBox="0 0 24 24"><path d="M4 4v6h6M4 10a8.5 8.5 0 1 1 1.7 7.4"/></svg></button>
<button id="more" aria-label="拡大"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg></button></div>
<div class="hint"><svg viewBox="0 0 24 24"><path d="M8 12V5a2 2 0 0 1 4 0v6-3a2 2 0 0 1 4 0v4-2a2 2 0 0 1 4 0v6q-.4 5-5 5h-4q-3 0-5-4l-3-5q-1-3 2-2l3 3"/></svg>ドラッグで回転</div>
</div>
<div class="panel">
<div class="ctrls">
<div class="modes" role="group" aria-label="泳ぎ方">
<button data-mode="still"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.7"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/></svg>静止</button>
<button data-mode="run"><svg viewBox="0 0 24 24"><path d="M3 12h17m-6-6 6 6-6 6"/></svg>直進</button>
<button data-mode="turn"><svg viewBox="0 0 24 24"><path d="M4 19h3q4 0 4-5v-3q0-5 5-5h5m-4-4 4 4-4 4"/></svg>方向転換</button>
</div>
<div class="foot">
<button class="play" id="play"><svg viewBox="0 0 20 20"><path id="playIcon"/></svg><span id="playText">再生</span></button>
<div class="rates" role="group" aria-label="再生速度"><button data-speed=".25">0.25倍</button><button data-speed=".5">0.5倍</button><button data-speed="1">1倍</button></div>
</div></div>
<div class="detail" aria-live="polite"><strong id="phase"></strong><span id="text"></span></div>
</div>
</section>
<div class="notes">
<span>大腸菌の周毛を6本で示した模式図です。1倍でも実際よりゆっくり再生します。</span>
<details><summary>観察のヒントと参考文献</summary>
<p>「直進」で6本が束になる様子を見たら、「1本を強調」と「後方から」を選んでみましょう。オレンジ色の鞭毛についた黄色い目印を追うと、回転がわかります。菌体の表面はその逆向きに回ります。</p>
<p>「方向転換」を選ぶと、一部の鞭毛が束から離れます。向きが変わる瞬間に一時停止し、ドラッグして付け根を探してみましょう。「静止」で最初の状態に戻ります。</p>
<p>カメラは菌体を追いかけます。矢印は進む向き、水中の点は移動を見分けるための目印です。鞭毛の太さや長さ、基部の位置、回転速度を観察用に調整しています。方向転換は2本が離れる例です。鞭毛の本数や動きは菌によって異なります。</p>
<small>Turner, Ryu &amp; Berg (2000). Real-Time Imaging of Fluorescent Flagellar Filaments. J. Bacteriol. 182, 2793–2801.<br>Darnton et al. (2007). On Torque and Tumbling in Swimming Escherichia coli. J. Bacteriol. 189, 1756–1764.</small></details></div>
</main>`;
const $=id=>root.getElementById(id);
const stageEl=$('stage'),water=$('water'),bg=water.getContext('2d');
let model=$('model'),renderer,soft=false;
const obj=buildScene(buildBacteria),s=initial();
function initRender(){
 try{
  const gl=model.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
  if(!gl)throw Error('no gpu');
  renderer=new T.WebGLRenderer({canvas:model,context:gl,antialias:true,alpha:true,preserveDrawingBuffer:true});
  renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
  model.addEventListener('webglcontextlost',()=>{fallback();resize()},{once:true});
 }catch{fallback()}
}
function fallback(){
 const c=document.createElement('canvas');c.id='model';model.replaceWith(c);model=c;
 renderer=makeFallback(model,T);soft=true;
}
const copy={
 still:['静止','菌体の表面に6本の鞭毛があります。「直進」を押して、動きを見てみましょう。'],
 joining:['束をつくる','らせん形の鞭毛が回転し、6本が菌体の後ろに集まります。'],
 run:['直進','鞭毛の束が回転して、菌体が前へ進みます。菌体も逆向きにゆっくり回ります。'],
 peeling:['方向転換','赤い2本が逆回転して束から離れ、菌体の向きが変わります。'],
 rejoin:['再び束に','離れた2本が元の回転に戻り、再び6本がそろいます。'],
 newrun:['直進を再開','向きが変わりました。6本の鞭毛がまた一緒に回転し、前に進みます。']
};
let W,H,dirty=true,tween,last=0,cache;
function updateUI(){
 const phase=phaseOf(s),key=[phase,s.mode,s.play,s.rate,s.view,s.highlight,s.queued].join();
 if(key===cache)return;cache=key;
 const active=(k,v)=>root.querySelectorAll('[data-'+k+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[k]==v)));
 active('mode',s.mode==='return'?(s.queued?'turn':'run'):s.mode);active('view',s.view);active('speed',s.rate);
 $('accent').setAttribute('aria-pressed',s.highlight);
 $('playText').textContent=s.play?'一時停止':s.age>0?'再開':'再生';
 $('playIcon').setAttribute('d',s.play?'M4 3h4v14H4zM12 3h4v14h-4z':'M5 2L18 10 5 18Z');
 const [label,message]=copy[phase];
 $('phase').parentNode.className='detail '+phase;
 if($('phase').textContent!==label)$('phase').textContent=label;
 const tip=phase==='run'&&s.view==='rear'?'後ろから見ると、鞭毛の束は反時計回りに、菌体は時計回りに回ります。':message;
 if($('text').textContent!==tip)$('text').textContent=tip;
}
function draw(dt=0){
 animateFilaments(obj,s);
 const proj=projectScene(obj,s,W/H,dt);
 backdrop(bg,W,H,s,obj,proj);
 renderer.render(obj.scene,obj.camera);
 updateUI();dirty=false;
}
function size(w,h){
 W=water.width=w;H=water.height=h;renderer.setSize(W,H,false);obj.frame=null;dirty=true;
}
function resize(){
 if(!active||!stageEl.clientWidth||!stageEl.clientHeight)return;
 obj.uiHeight=stageEl.clientHeight;
 const scale=min(soft?1.65:2.5,max(1.25,devicePixelRatio||1));
 size(Math.round(stageEl.clientWidth*scale),Math.round(stageEl.clientHeight*scale));draw();
}
function loop(now){
 if(!active)return;
 const delta=last?min(.075,(now-last)*.001):0;last=now;
 if(tween){
  const t=range(0,530,now-tween.start);
  s.cam.slerpQuaternions(tween.from,tween.to,t);obj.frame=null;dirty=true;
  if(t>=1)tween=null;
 }
 if(s.play){advance(s,delta*s.rate);dirty=true}
 if(dirty)draw(s.play?delta*s.rate:(obj.frame?0.00001:0));
 raf=requestAnimationFrame(loop);
}
function toggle(){
 if(s.mode==='still')chooseMode(s,'run');else s.play=!s.play;
 dirty=true;
}
function changeView(view){
 const qh=rotation(Z,s.yaw).multiply(rotation(Y,s.tilt));
 const before=s.cam.clone();if(s.follow)before.multiply(qh.clone().invert());
 s.follow=view==='rear';
 if(s.follow)before.multiply(qh);
 const to=view==='side'?new Q():view==='rear'?rotation(Y,PI/2):initial().cam;
 s.view=view;s.zoom=1;
 tween={start:performance.now(),from:before,to};dirty=true;
}
function rotate(dx,dy){
 if(s.follow){
  s.cam.multiply(rotation(Z,s.yaw).multiply(rotation(Y,s.tilt)).invert());s.follow=false;
 }
 tween=null;
 s.view='free';s.cam.premultiply(rotation(Y,dx)).premultiply(rotation(X,dy)).normalize();
 obj.frame=null;dirty=true;
}
function zoom(f){s.zoom=lim(f*s.zoom,.62,3.5);dirty=true}
$('home').onclick=()=>changeView('oblique');
$('accent').onclick=()=>{s.highlight=!s.highlight;dirty=true};
$('play').onclick=toggle;$('less').onclick=()=>zoom(1/1.22);$('more').onclick=()=>zoom(1.22);
root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{chooseMode(s,b.dataset.mode);obj.frame=s.mode==='still'?null:obj.frame;dirty=true});
root.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>changeView(b.dataset.view));
root.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{s.rate=+b.dataset.speed;dirty=true});
const ptr=new Map();
function dist(){const [a,b]=ptr.values();return a&&b?hypot(b.x-a.x,b.y-a.y):0}
stageEl.onpointerdown=e=>{
 if(e.target.closest('button')||e.button!==0)return;
 stageEl.setPointerCapture(e.pointerId);
 ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});stageEl.classList.add('drag');
};
stageEl.onpointermove=e=>{
 const p=ptr.get(e.pointerId);if(!p)return;
 const old=dist(),dx=e.clientX-p.x,dy=e.clientY-p.y;
 p.x=e.clientX;p.y=e.clientY;
 if(ptr.size===1)rotate(dx*.008,dy*.008);
 else if(old>4)zoom(dist()/old);
};
function end(e){ptr.delete(e.pointerId);if(!ptr.size)stageEl.classList.remove('drag')}
stageEl.onpointercancel=stageEl.onpointerup=stageEl.onlostpointercapture=end;
stageEl.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-.0014*e.deltaY))},{passive:false});
stageEl.onkeydown=e=>{
 if(e.target!==stageEl)return;
 const act={ArrowLeft:()=>rotate(-.12,0),ArrowRight:()=>rotate(.12,0),ArrowUp:()=>rotate(0,-.12),ArrowDown:()=>rotate(0,.12),'+':()=>zoom(1.22),'-':()=>zoom(1/1.22),' ':toggle,Home:()=>changeView('oblique')};
 if(act[e.key]){e.preventDefault();act[e.key]()}
};
document.addEventListener('visibilitychange',()=>{last=0});
let raf=0,active=false;
$('back').onclick=leave;
// This modal makes the lesson toolbar behind it inert.
function enableShare(){$('share').hidden=!document.querySelector('mieru-controls')}
enableShare();
if(document.readyState!=='complete')window.addEventListener('load',enableShare,{once:true});
$('share').onclick=()=>document.dispatchEvent(new CustomEvent('mieru:share'));
initRender();
const observer=new ResizeObserver(resize);
return {
 capture(){
  const motion=s.mode==='return'?(s.queued?'turn':'run'):s.mode;
  const elapsed=motion==='turn'?s.turnTime+3.45:s.age;
  return [motion,s.view==='free'?'oblique':s.view,s.rate,s.highlight,
   Math.round(1000*lim(elapsed,0,60))];
 },
 restore([motion,view,speed,highlight,ms]){
  Object.assign(s,initial());s.rate=speed;s.highlight=highlight;
  chooseMode(s,motion);advance(s,ms/1000);
  s.play=false;changeView(view);s.cam.copy(tween.to);tween=null;
  obj.frame=null;dirty=true;
 },
 show(){
  if(active)return;
  active=true;last=0;
  observer.observe(stageEl);resize();
  $('back').focus({preventScroll:true});
  raf=requestAnimationFrame(loop);
 },
 hide(){
  active=false;cancelAnimationFrame(raf);observer.disconnect();
  ptr.clear();stageEl.classList.remove('drag');s.play=false;
 }
};
}
