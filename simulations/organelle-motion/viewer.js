'use strict';
const $=id=>document.getElementById(id);
const catalog={
 mitochondria:{factory:window.makeMito,modes:[
 ['分裂と融合','くびれを追う','融合を阻害する','外膜と内膜は同時につながるだろうか。21秒付近から低速で見てみよう。',
 ['d9644d 外膜','eda045 内膜・クリステ','8039a6 ミトコンドリアDNA','008380 分裂に関わるDrp1']],
 ['呼吸とATP合成','反応を追う','','H⁺が内膜を越える向きは、電子伝達系とATP合成酵素でどう違うだろう。',
 ['03a8c6 H⁺（水素イオン）','ffcb00 電子','59a03b ATP']],
 ['形と移動','移動を追う','','小胞輸送と比べてみよう。運ばれるものが変わっても、共通して使われる構造は何だろう。',['e87555 ミトコンドリア','ee930b キネシン','17969b 微小管']]]},
 secretion:{factory:window.makeSecret,modes:[
 ['分泌の経路','タンパク質を追う','','小胞の内側は、膜融合のあとどことつながるだろう。24秒付近で止めて予想しよう。',
 ['4896d7 粗面小胞体','2db5ad ゴルジ体','f48b1c 分泌タンパク質','e94985 糖鎖','6656b7 リボソーム']],
 ['翻訳を拡大','鎖の先端を追う','','リボソームがmRNAを読み進めると、合成中の鎖は膜のどちら側に伸びていくだろう。',
 ['6656b7 リボソーム','225e73 mRNA','45c29e tRNA','f48b1c アミノ酸・鎖','4896d7 小胞体膜']]]},
 cytoskeleton:{factory:window.makeCyto,modes:[
 ['小胞輸送','キネシンを追う','ATP供給を止める','同じ微小管を使って、小胞が反対方向に進めるのはなぜだろう。',
 ['128794 微小管','f19a26 キネシン1と小胞','9474db ダイニンと小胞']],
 ['中心体と微小管','＋端を追う','','微小管が急に短くなるとき、チューブリンが外れるのはどちらの端だろう。',
 ['128794 微小管','8d99dd 中心小体周辺物質','f2ac46 微小管の形成起点']],
 ['アクチン','ミオシンを追う','ATP供給を止める','長さが変わらなくても、フィラメントをつくる分子は入れ替わっているだろうか。',
 ['de525e アクチン','139588 ミオシンⅤと小胞','ffbc4e 加わる分子','b9608e 外れる分子']]]}
};
function start(){
 const T=THREE, stage=$('stage'),canvas=$('model'),line=$('lines'),ctx=line.getContext('2d');
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,4.6,-4.6,.1,120);
 camera.position.z=45;
 const group=new T.Group(),sun=new T.DirectionalLight(0xfff4de,2.02),rim=new T.DirectionalLight(0xc6edff,1.43);
 sun.position.set(-4,7,5);rim.position.set(4,2,-4);
 scene.add(group,new T.HemisphereLight(0xe9f6ff,0xffdfdb,1.66),new T.AmbientLight(0xffffff,.42),sun,rim);
 let current,active,frame,mode=0,t=0,playing=true,dragTime=false,dirty=true;
 let W,H,dpr,zoom=1,panX=0,panY=0,quality=1;
 const projected=new T.Vector3(),focus=new T.Vector3(),labels=[];
 let followZoom=1;
 const api={
  focus(x,y,z,k){focus.set(x,y,z);followZoom=k},
  status(name,explain){if($('phase').textContent!==name)$('phase').textContent=name;if($('explain').textContent!==explain)$('explain').textContent=explain},
  label(name,x,y,z){if($('labels').checked)labels.push({name,x,y,z})}
 };
 function size(){
  W=stage.clientWidth;H=stage.clientHeight;
  if(!W||!H)return;
  dpr=Math.min(2,devicePixelRatio);line.width=Math.round(W*dpr);line.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  renderer.setPixelRatio(Math.min(dpr,Math.max(1,Math.sqrt(1600000/(W*H))))*quality);
  renderer.setSize(W,H,false);dirty=true;
 }
 // Project the anchors separately from the text, keeping labels upright as the model rotates.
 function annotate(){
  ctx.clearRect(0,0,W,H);
  if(!labels.length)return;
  const font=W<510?11:W<760?12:14,high=font+12;
  ctx.font='600 '+font+'px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const placed=[],points=[];
  for(const {name,x,y,z} of labels){
   projected.set(x,y,z).applyMatrix4(group.matrixWorld).project(camera);
   const u=(projected.x+1)*W/2,v=(1-projected.y)*H/2;
   if(u<1||u>W-1||v<2||v>H-3)continue;
   const w=Math.ceil(ctx.measureText(name).width)+16;
   points.push({u,v,name,w});
  }
  const bound=(n,min,max)=>Math.max(min,Math.min(max,n));
  // Keep the label for a vesicle near the rim. Offset its motor to avoid a shared leader.
  points.sort((a,b)=>Math.abs(b.v-H*.46)-Math.abs(a.v-H*.46));
  for(const p of points){
   const {u,v,w,name}=p;
   const motor=/^キネシン|^ミオシン/.test(name);
   const moving=name==='移動するミトコンドリア';
   const guide=moving?bound(u+(u<W*.5?-1:1)*44,w/2+6,W-w/2-6):motor && points.some(q=>/小胞|移動する/.test(q.name)&&Math.abs(q.u-u)<30)
    ? u+(u<W*.5?1:-1)*(name==='キネシン'?134:W<500?66:110) : u;
   let best=Infinity,choice;
   for(const side of [v>H*.49?1:-1,v>H*.49?-1:1]){
    for(let row=0;row<3;row++){
     const y=(side<0?10+high/2:H-55-high/2)-side*row*(high+6);
     for(let i=0;i<=16;i++){
      const x=bound(guide+(i%2?1:-1)*Math.ceil(i/2)*w*.29,w/2+6,W-w/2-6);
      if(placed.some(a=>Math.abs(a.x-x)<(a.w+w)/2+5&&Math.abs(a.y-y)<high+5))continue;
      const cost=side*(v-H*.46)<-H*.03?1:0;
      const score=Math.abs(x-guide)*1.1+row*Math.max(106,W*.24)+Math.abs(v-y)*.36+cost*260+
       points.filter(q=>Math.abs(x-q.u)<w/2+7&&Math.abs(y-q.v)<high/2+10).length*100;
      if(score<best){choice={...p,x,y};best=score}
     }
    }
   }
   if(choice)placed.push(choice);
  }
  ctx.lineWidth=1.1;
  for(const {x,y,u,v} of placed){
   ctx.strokeStyle='#315d5bbb';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
   ctx.beginPath();ctx.arc(u,v,3,0,Math.PI*2);ctx.fillStyle='#204f4a';ctx.fill();ctx.strokeStyle='white';ctx.stroke();
  }
  for(const {x,y,w,name} of placed){
   ctx.beginPath();
   if(ctx.roundRect)ctx.roundRect(x-w/2,y-high/2,w,high,7);else ctx.rect(x-w/2,y-high/2,w,high);
   ctx.fillStyle='#ffffffef';ctx.fill();ctx.strokeStyle='#c0d5cf';ctx.stroke();
   ctx.fillStyle='#234339';ctx.fillText(name,x,y+.3);
  }
 }
 function draw(){
  labels.length=0;focus.set(0,0,0);followZoom=1;
  const o={mode,cut:$('cut').checked,transparent:$('transparent').checked,follow:$('follow').checked,blocked:$('blocked').checked};
  frame(t,o);
  focus.applyQuaternion(group.quaternion);
  const depth=current==='cytoskeleton'&&mode===0?10.6:current==='mitochondria'&&mode===2?10:9.2;
  const unit=Math.min(W/16,(H-34)/depth)*zoom*followZoom;
  group.position.set(panX/unit-focus.x,(panY+13)/unit-focus.y,-focus.z);
  camera.right=W/(2*unit);camera.top=H/(2*unit);camera.left=-camera.right;camera.bottom=-camera.top;
  camera.updateProjectionMatrix();
  renderer.render(scene,camera);annotate();
  $('time').value=t;
  const stamp=String(Math.floor(t)).padStart(2,'0')+' / 30秒';
  if($('stamp').textContent!==stamp)$('stamp').textContent=stamp;
  dirty=false;
 }
 function center(){
  group.quaternion.identity();panX=panY=0;zoom=1;dirty=true;
 }
 function play(on){
  playing=on;
  $('playIcon').setAttribute('d',on?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 3l15 9L6 21z');
  $('play').setAttribute('aria-label',$('play').title=on?'一時停止':'再生');
 }
 function setMode(i){
  mode=i;
  const [name,track,condition,question,legend]=active.modes[i];
  Array.from($('modes').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  $('question').textContent=question;
  $('target').textContent=track;$('condition').textContent=condition;$('intervention').hidden=!condition;
  $('cut').parentElement.hidden=current==='mitochondria'&&i!==0;
  $('cutText').textContent=current==='cytoskeleton'?(i===1?'中心小体の断面':'小胞の断面'):'断面を表示';
  $('legend').replaceChildren(...legend.map(s=>{const li=document.createElement('li'),dot=document.createElement('i');dot.style.background='#'+s.slice(0,6);li.append(dot,s.slice(7));return li}));
  $('cut').checked=true;$('follow').checked=$('transparent').checked=$('blocked').checked=false;
  t=0;center();play(true);
 }
 function choose(){
  const key=location.hash.slice(1);
  const next=Object.hasOwn(catalog,key)?key:'mitochondria';
  if(current===next)return;
  if(frame){
   const items=new Set();
   group.traverse(obj=>{if(obj.geometry)items.add(obj.geometry);if(obj.material)[].concat(obj.material).forEach(m=>items.add(m));if(obj.isInstancedMesh)items.add(obj)});
   items.forEach(o=>o.dispose());group.clear();
  }
  current=next;active=catalog[current];frame=active.factory(group,api);
  document.querySelectorAll('[data-key]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.key===current));
  $('modes').replaceChildren(...active.modes.map(([name],i)=>{const btn=document.createElement('button');btn.textContent=name;btn.onclick=()=>setMode(i);return btn}));
  setMode(0);
 }
 document.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{if(b.dataset.key!==current){history.pushState(null,'','#'+b.dataset.key);choose()}});
 window.addEventListener('hashchange',choose);
 $('play').onclick=()=>play(!playing);
 $('reset').onclick=()=>{t=0;center();play(true)};
 $('center').onclick=()=>{$('follow').checked=false;center()};
 $('time').oninput=e=>{t=+e.target.value;play(false);dirty=true};
 $('time').onpointerdown=()=>dragTime=true;
 for(const ev of ['pointerup','pointercancel'])window.addEventListener(ev,()=>dragTime=false);
 document.querySelectorAll('aside input').forEach(input=>input.onchange=()=>{if(input===$('follow'))center();dirty=true});
 function scale(f){zoom=Math.max(.45,Math.min(6,zoom*f));dirty=true}
 $('plus').onclick=()=>scale(1.25);$('minus').onclick=()=>scale(.8);
 canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0016))};
 const pointers=new Map();
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)};
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>pointers.delete(e.pointerId);
 function rotate(dx,dy){
  const step=new T.Quaternion().setFromEuler(new T.Euler(dy*.009,dx*.009,0,'YXZ'));
  group.quaternion.premultiply(step).normalize();dirty=true;
 }
 canvas.onpointermove=e=>{
  const a=pointers.get(e.pointerId);if(!a)return;
  const dx=e.clientX-a.clientX,dy=e.clientY-a.clientY;
  if(pointers.size===2){
   const other=Array.from(pointers.values()).find(p=>p!==a);
   const dist=p=>Math.max(1,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY));
   scale(dist(e)/dist(a));panX+=dx*.5;panY-=dy*.5;
  }else if(e.buttons===2||e.shiftKey){panX+=dx;panY-=dy;dirty=true}
  else rotate(dx,dy);
  pointers.set(e.pointerId,e);
 };
 canvas.onkeydown=e=>{
  const dir={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-15],ArrowDown:[0,15]}[e.key];
  if(dir){e.preventDefault();rotate(...dir)}
  if(e.code==='Space'){e.preventDefault();play(!playing)}
 };
 const studio=$('studio');
 function full(on){
  document.body.classList.toggle('expanded',on);studio.classList.toggle('large',on);
  $('full').setAttribute('aria-label',$('full').title=on?'全画面を終了':'全画面');
  $('full').querySelector('path').setAttribute('d',on?'M3 9H9V3M15 3V9H21M21 15H15V21M9 21V15H3':'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15');
  size();
 }
 $('full').onclick=async()=>{
  const on=!studio.classList.contains('large');full(on);
  try{if(on&&studio.requestFullscreen)await studio.requestFullscreen();else if(document.fullscreenElement)await document.exitFullscreen()}catch{}
 };
 document.addEventListener('fullscreenchange',()=>full(!!document.fullscreenElement));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.fullscreenElement)full(false)});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('error').hidden=false;play(false)});
 canvas.addEventListener('webglcontextrestored',()=>{$('error').hidden=true;dirty=true});
 new ResizeObserver(size).observe(stage);
 size();choose();draw();
 let last=performance.now(),prev=last,slow=0,visible=true;
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=performance.now()}).observe(stage);
 function loop(now){
  const delta=now-last;last=now;
  if(visible&&!document.hidden&&W&&H){
   if(playing&&!dragTime)t=(t+Math.max(0,Math.min(delta,240))*.001*Number($('speed').value))%30;
   if(dirty||(playing&&!dragTime&&now-prev>=1000/45)){
    if(now-prev>56&&playing)slow++;else slow=Math.max(0,slow-1);
    if(slow>12&&quality>.7){quality*=.82;slow=0;size()}
    draw();prev=now;
   }
  }
  requestAnimationFrame(loop);
 }
 requestAnimationFrame(loop);
}
try{start()}catch(err){$('error').hidden=false;console.error(err)}
