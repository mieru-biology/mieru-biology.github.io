import {SoftwareRenderer} from '../cell-3d/software.js';
import {partId} from '../cell-3d/geometry.js';
import {buildCell,buildWall,buildLipids,buildBudding,descriptions,chapters} from './models.js?v=five1';
const $=id=>document.getElementById(id),T=window.THREE,kind=document.body.dataset.kind;
if(!T){$('error').hidden=false;throw Error('Three unavailable')}
let canvas=$('scene'),renderer,software=false;
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});renderer.setClearColor(0xffffff,0);renderer.outputColorSpace=T.SRGBColorSpace;}catch{const c=canvas.cloneNode();canvas.replaceWith(c);canvas=c;try{renderer=new SoftwareRenderer(T,c);software=true;}catch{$('error').hidden=false;throw Error('描画不可')}}
$('status').textContent=software?'簡易3D描画':'3D描画';
const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.1,100),turn=new T.Group();scene.add(turn);camera.position.set(0,0,24);
scene.add(new T.HemisphereLight(0xfffdf7,0x9a9bb3,1.7));const light=new T.DirectionalLight(0xffffff,2);light.position.set(-6,8,10);scene.add(light);const fill=new T.DirectionalLight(0xf0f8ff,1);fill.position.set(8,4,-6);scene.add(fill);
let content,model,anim,type='arch',view='cut',selected='',detail='',lipidMode='membrane',zoom=1,span=7.2,center=new T.Vector3(),pending=0,playing=false,t=0,last=0,rate=1,frameTime=0,renderTime=0;
const ray=new T.Raycaster(),ptr=new T.Vector2(),pointers=new Map();
const labels=()=>kind==='atlas'?descriptions[type]:{};
function release(g){if(!g)return;const geo=new Set(),mats=new Set();g.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)mats.add(o.material)});geo.forEach(x=>x.dispose());mats.forEach(x=>x.dispose());turn.remove(g)}
function fit(){
 if(!content)return;content.position.set(0,0,0);const bounds=new T.Box3().setFromObject(content),size=bounds.getSize(new T.Vector3());
 center=bounds.getCenter(new T.Vector3());content.position.copy(center).negate();span=Math.max(size.y,size.x*.94,size.z)*1.22;zoom=1;requestRender();
}
function reset(){turn.rotation.set(-.10,.14,0);zoom=1;requestRender()}
function replace(g){release(content);content=g;turn.add(g);fit();reset()}
function togglePressed(selector,attr,val){document.querySelectorAll(selector).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[attr]===val)))}
function requestRender(){if(!pending&&!document.hidden)pending=requestAnimationFrame(frame)}
function resize(){let r=$('stage').getBoundingClientRect();if(!r.width||!r.height)return;renderer.setPixelRatio(software?1:Math.min(devicePixelRatio||1,$('quality').value==='low'?1:1.6));renderer.setSize(r.width,r.height,false);requestRender()}
function render(){const r=$('stage').getBoundingClientRect(),a=r.width/r.height,half=span/zoom/2*Math.max(1,.95/a);camera.left=-half*a;camera.right=half*a;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();renderer.render(scene,camera);$('stage').dataset.zoom=zoom.toFixed(2);$('stage').dataset.mode=view;$('stage').dataset.engine=software?'software':'webgl';}
function frame(ts){pending=0;let delta=last?Math.min(.15,(ts-last)/1000):0;last=ts;if(playing){if(!software||ts-renderTime>46){seek(t+delta*rate/20,false);render();renderTime=ts;}else if(delta>0)seek(t+delta*rate/20,false);if(playing)requestRender();}else{render();last=0}}
function style(){
 if(!content)return;content.traverse(o=>{if(!o.isMesh)return;if(!Object.hasOwn(o.userData,'baseOpacity')){o.userData.baseOpacity=o.material.opacity;o.userData.baseTransparent=o.material.transparent;o.userData.baseDepth=o.material.depthWrite;}
  if(o.userData.front)o.visible=view!=='cut'&&(!o.userData.dynamic||o.userData.active);let op=o.userData.baseOpacity;if(o.userData.front&&view==='clear')op=.12;
  if(kind==='atlas'&&selected&&!detail){let p=owners(o);if(p!==selected)op*=.28}
  if(kind==='budding'&&o.userData.front&&view==='clear')op=.13;
  o.material.opacity=op;o.material.transparent=op<.99;o.material.depthWrite=op>=.99&&o.userData.baseDepth;
 });requestRender()
}
function owners(o){for(let p=o;p&&p!==content;p=p.parent)if(p.parent===content)return p.name;return partId(o)}
function applyView(value){view=value;togglePressed('[data-mode]','mode',view);style()}
function setType(key){
 type=key==='yeast'?'yeast':'arch';detail='';selected='';view='cut';model=buildCell(T,type);replace(model.group);
 $('tag').textContent=type==='arch'?'好塩性古細菌 · H. volcanii':'出芽酵母 · S. cerevisiae';$('celltitle').textContent=type==='arch'?'古細菌の構造':'酵母の構造';
 $('speciesNote').textContent=type==='arch'?'扁平な円盤状の細胞の例。長径は数 µm 程度。核膜で囲まれた核をもちません。':'核分裂前の母細胞と小さな芽。母細胞の直径は約5 µmの例です。';
 $('parts').innerHTML=Object.entries(labels()).map(([id,[name]])=>'<button data-part="'+id+'">'+name+'</button>').join('');$('parts').querySelectorAll('button').forEach(b=>b.onclick=()=>select(b.dataset.part));$('relatedCell').href='../cell-lab.html#'+type;
 $('detail').hidden=true;$('backModel').hidden=true;$('isolate').hidden=true;$('clearPick').hidden=true;$('partInfo').textContent='名称を選ぶか模型をタップして、構造を強調できます。';togglePressed('[data-cell]','cell',type);applyView('cut');
}
function select(id){
 if(!labels()[id]||detail)return;selected=id;togglePressed('[data-part]','part',id);$('partInfo').textContent=labels()[id][1];$('isolate').hidden=false;$('clearPick').hidden=false;
 $('detail').hidden=!(id==='wall'||id==='layer'||id==='mem');$('detail').textContent=id==='mem'&&type==='arch'?'膜脂質を比較する':'表層を拡大する';style()
}
function showDetail(){
 if(selected==='mem'&&type==='arch'){if(window.parent!==window&&new URLSearchParams(location.search).get('embed')==='1')window.top.location.href=new URL('../membrane-lipids/',location.href).href;else location.href='../membrane-lipids/';return}
 detail='wall';const g=buildWall(T,type);replace(g);$('backModel').hidden=false;$('isolate').hidden=true;$('clearPick').hidden=true;$('detail').hidden=true;$('tag').textContent=type==='arch'?'S層と膜の拡大':'細胞壁と膜の拡大';$('partInfo').textContent=type==='arch'?'紫の六量体配列がS層、その下側に膜脂質を配置した模式図です。':'紫の糖タンパク質、黄土色のβ-グルカン、淡黄色のキチン、青緑の膜の模式図です。';view='outer';style();
}
function isolate(){if(!selected||!model)return;let p=model.parts[selected];if(!p)return;for(const [id,g] of Object.entries(model.parts))g.visible=id===selected;detail='isolated';$('backModel').hidden=false;$('isolate').hidden=true;$('clearPick').hidden=true;$('detail').hidden=true;content.position.set(0,0,0);turn.updateMatrixWorld(true);const b=new T.Box3().setFromObject(p),size=b.getSize(new T.Vector3());content.position.copy(b.getCenter(new T.Vector3())).negate();span=Math.max(size.x,size.y,size.z)*1.4;reset();style()}
function setLipids(mode){lipidMode=mode;replace(buildLipids(T,mode));view='outer';togglePressed('[data-lipid]','lipid',mode);$('tag').textContent='細菌';$('tagRight').textContent='古細菌'+(mode==='mono'?'（一部の種）':'');$('lipidExplain').textContent=mode==='bond'?'灰色：炭素、赤：酸素、黄：リン。結合部分の模式模型です。水素・極性頭部の残り・鎖の続きは省略し、立体配置と鎖長を簡略化しています。':mode==='mono'?'右は膜を貫くテトラエーテル脂質の模式例。H. volcanii の代表的な二分子膜とは区別してください。':'親水性頭部は水に面し、疎水性鎖は内側を向きます。古細菌の鎖の分岐に注目してください。';style()}
function setPlay(value){playing=value;$('play').textContent=value?'一時停止':'再生';last=0;requestRender()}
function seek(v,draw=true){t=Math.max(0,Math.min(1,v));anim.update(t);if(t>=1)setPlay(false);$('progress').value=Math.round(t*1000);$('time').textContent=Math.round(t*100)+'%';let j=chapters.reduce((n,c,i)=>t+1e-6>=c[1]?i:n,0);$('phase').textContent=chapters[j][0];$('phaseText').textContent=chapters[j][2];$('chapters').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===j)));content.traverse(o=>{if(o.userData.front)o.visible=view!=='cut'&&(!o.userData.dynamic||o.userData.active)});if(draw)requestRender()}
if(kind==='atlas'){
 document.querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>{location.hash=b.dataset.cell;setType(b.dataset.cell)});
 window.addEventListener('hashchange',()=>{if(type!==location.hash.slice(1))setType(location.hash.slice(1))});$('isolate').onclick=isolate;$('detail').onclick=showDetail;$('backModel').onclick=()=>setType(type);$('clearPick').onclick=()=>{selected='';$('partInfo').textContent='名称を選んで観察できます。';$('detail').hidden=true;$('isolate').hidden=true;$('clearPick').hidden=true;togglePressed('[data-part]','part','');style()};setType(location.hash.slice(1));
}else if(kind==='lipid'){document.querySelectorAll('[data-lipid]').forEach(b=>b.onclick=()=>setLipids(b.dataset.lipid));setLipids('membrane')}
else{anim=buildBudding(T);replace(anim.group);span=8.8;center.set(.25,0,0);content.position.copy(center).negate();$('chapters').innerHTML=chapters.map(([name],i)=>'<button>'+String(i+1).padStart(2,'0')+'　'+name+'</button>').join('');$('chapters').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{setPlay(false);seek(chapters[i][1])});$('progress').oninput=()=>{setPlay(false);seek(+$('progress').value/1000)};$('play').onclick=()=>{if(t>=1)seek(0);setPlay(!playing)};$('rate').onchange=()=>rate=+$('rate').value;$('prev').onclick=()=>{setPlay(false);seek(t-.025)};$('next').onclick=()=>{setPlay(false);seek(t+.025)};seek(0);applyView('cut')}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>applyView(b.dataset.mode));$('quality').onchange=resize;$('reset').onclick=reset;$('plus').onclick=()=>{zoom=Math.min(6,zoom*1.2);requestRender()};$('minus').onclick=()=>{zoom=Math.max(.5,zoom/1.2);requestRender()};
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,m:false})});
canvas.addEventListener('pointermove',e=>{const p=pointers.get(e.pointerId);if(!p)return;const others=[...pointers.entries()].filter(([id])=>id!==e.pointerId);if(others.length){const q=others[0][1],a=Math.hypot(p.x-q.x,p.y-q.y),b=Math.hypot(e.clientX-q.x,e.clientY-q.y);if(a>5)zoom=Math.max(.5,Math.min(6,zoom*b/a));p.m=q.m=true;}else{turn.rotateOnWorldAxis(new T.Vector3(0,1,0),(e.clientX-p.x)*.008);turn.rotateOnWorldAxis(new T.Vector3(1,0,0),(e.clientY-p.y)*.008);p.m=p.m||Math.hypot(e.clientX-p.sx,e.clientY-p.sy)>5}p.x=e.clientX;p.y=e.clientY;requestRender()});
canvas.addEventListener('pointerup',e=>{const p=pointers.get(e.pointerId);pointers.delete(e.pointerId);if(kind!=='atlas'||!p||p.m||detail||view==='outer')return;const r=canvas.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ptr,camera);const hits=ray.intersectObject(content,true).filter(h=>h.object.visible&&h.object.material.opacity>.3&&!h.object.userData.background);for(const hit of hits){let id=owners(hit.object);if(labels()[id]){select(id);break}}});canvas.addEventListener('pointercancel',e=>pointers.delete(e.pointerId));canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.5,Math.min(6,zoom*Math.exp(-e.deltaY*.0015)));requestRender()},{passive:false});canvas.addEventListener('keydown',e=>{let dx=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0,dy=e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0;if(dx||dy){e.preventDefault();turn.rotation.y+=dx*.15;turn.rotation.x+=dy*.15;requestRender()}else if(e.key==='+')$('plus').click();else if(e.key==='-')$('minus').click()});
new ResizeObserver(resize).observe($('stage'));document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)setPlay(false);else requestRender()});$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('stage').requestFullscreen()}catch{$('stage').scrollIntoView({block:'center'})}};
resize();requestRender();$('loading').hidden=true;
