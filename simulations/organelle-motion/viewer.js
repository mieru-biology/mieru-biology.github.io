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
 ['分泌の経路','タンパク質を追う','','「分泌」で一時停止してみよう。小胞の内側は膜の融合でどことつながる？　小胞の膜はどこに残る？',
 ['f48213 追うタンパク質','e63976 糖鎖の糖（丸）','315ad2 新たに付く糖（四角）','5c46a7 リボソーム','4896d7 粗面小胞体','2db5ad ゴルジ体']],
 ['構造と槽の成熟','追っている部分を拡大','','オレンジ色のタンパク質を包む槽を追おう。槽が成熟する向きと、酵素を運ぶ小胞が戻る向きはどう違う？',
 ['ff8010 分泌タンパク質','a06316 追っている槽の縁','5c46a7 リボソーム','55a8dd 粗面小胞体','197256 前半に働く酵素','6852ba 後半に働く酵素']],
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
 let followZoom=1,fit=0,duration=30,chapter=-1;
 const chapters=$('chapters');
 const routeStops=Array.from(chapters.children);
 const modelStops=['粗面小胞体','シス槽','中間槽','トランス槽'].map((title,i)=>{
  const b=document.createElement('button');b.textContent=title;b.dataset.at=i*6;return b;
 });
 let stops=routeStops;
 const isModel=()=>current==='secretion'&&mode===1;
 const staged=()=>isRoute()||isModel();
 const isRoute=()=>current==='secretion'&&mode===0;
 const api={
  focus(x,y,z,k){focus.set(x,y,z);followZoom=k},
  // Frame the subject with space for the names above and below the model.
  fit(x,y,z,w,h){focus.set(x,y,z);fit=Math.min(W/w,Math.max(H-106,H*.55)/h)},
  status(name,explain){if($('phase').textContent!==name)$('phase').textContent=name;if($('explain').textContent!==explain)$('explain').textContent=explain},
  label(name,x,y,z,slot,tint){if($('labels').checked)labels.push({name,x,y,z,slot,tint})}
 };
 function size(){
  W=stage.clientWidth;H=stage.clientHeight;
  if(!W||!H)return;
  dpr=Math.min(2,devicePixelRatio);line.width=Math.round(W*dpr);line.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  renderer.setPixelRatio(Math.min(dpr,Math.max(1,Math.sqrt(1600000/(W*H))))*quality);
  renderer.setSize(W,H,false);dirty=true;
 }
 // Project the anchors separately from the text, keeping labels upright as the model rotates.
 // Project the reverse trip on the same plane as the cut. Leave a gap
 // around the actual vesicle so the arrow cannot obscure its enzyme.
 let trace;
 api.trace=(path,tint,p)=>{trace={path,tint,p}};
 function drawFlow(){
  if(!trace)return;
  const {path,tint,p}=trace;
  const [xx,yy,zz]=p;
  projected.set(xx,yy,zz).applyMatrix4(group.matrixWorld).project(camera);
  const cx=(projected.x+1)*W/2,cy=(1-projected.y)*H/2,rr=.26*W/(camera.right-camera.left);
  const xy=path.map(([x,y,z])=>{
   projected.set(x,y,z).applyMatrix4(group.matrixWorld).project(camera);
   return [(projected.x+1)*W/2,(1-projected.y)*H/2];
  });
  const [ex,ey]=xy[xy.length-1],[ax,ay]=xy[xy.length-4];
  const angle=Math.atan2(ey-ay,ex-ax);
  const length=Math.hypot(ex-xy[0][0],ey-xy[0][1]);
  if(length<20)return;
  ctx.save();ctx.strokeStyle=tint;ctx.fillStyle=tint;
  ctx.globalAlpha=.84;
  ctx.lineWidth=W<500?1.5:2;
  ctx.setLineDash([4,3]);
  ctx.beginPath();let connected=false;
  for(const [x,y] of xy){
   if(Math.hypot(x-cx,y-cy)<rr){connected=false;continue}
   if(connected)ctx.lineTo(x,y);else ctx.moveTo(x,y);
   connected=true;
  }
  ctx.stroke();
  if(Math.hypot(ex-cx,ey-cy)>rr){
    ctx.translate(ex,ey);ctx.rotate(angle);ctx.beginPath();
    ctx.moveTo(1,0);ctx.lineTo(-7,4.3);ctx.lineTo(-7,-4.3);
    ctx.closePath();ctx.fill();
  }
  ctx.restore();
 }
 function annotate(){
  ctx.clearRect(0,0,W,H);
  if(!labels.length)return;
  if(trace)drawFlow();
  const font=W<510?11:W<760?12:14,high=font+12;
  ctx.font='600 '+font+'px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const placed=[],points=[];
  for(const {name,x,y,z,slot,tint} of labels){
   projected.set(x,y,z).applyMatrix4(group.matrixWorld).project(camera);
   const u=(projected.x+1)*W/2,v=(1-projected.y)*H/2;
   if(u<1||u>W-1||v<2||v>H-3)continue;
   const w=Math.ceil(ctx.measureText(name).width)+16;
   points.push({u,v,name,w,slot,tint});
  }
  const bound=(n,min,max)=>Math.max(min,Math.min(max,n));
  // Use stable positions throughout each tracking shot. Short leaders leave
  // the molecule unobstructed, even when it occupies only a few pixels.
  if(staged()){
   const gap=W<490?7:16;
   for(const p of points){
    const {slot,w,u,v,tint}=p, top=slot[0]==='t';
    const x=bound(W*Number(slot.slice(1))/100,w/2+gap,W-w/2-gap);
    const y=top?high/2+9:H-high/2-51;
    if(placed.some(a=>a.y===y&&Math.abs(a.x-x)<(a.w+w)/2+4))continue;
    placed.push({...p,x,y});
    const color=tint||'#284f4e';
    const length=Math.hypot(x-u,y-v)||1;
    const d=Math.min(length*.4,tint?6:2);
    const tx=u+(x-u)*d/length,ty=v+(y-v)*d/length;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);
    ctx.strokeStyle='#ffffffbf';ctx.lineWidth=3;ctx.stroke();
    ctx.strokeStyle=color;ctx.lineWidth=1.25;ctx.stroke();
    ctx.beginPath();ctx.arc(tx,ty,2.55,0,Math.PI*2);
    ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='white';ctx.stroke();
   }
   for(const {name,x,y,w,tint} of placed){
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(x-w/2,y-high/2,w,high,7);else ctx.rect(x-w/2,y-high/2,w,high);
    ctx.fillStyle='#fffffff7';ctx.fill();ctx.lineWidth=1;
    ctx.strokeStyle=tint||'#abc6bf';ctx.stroke();
    ctx.fillStyle=tint||'#184239';ctx.fillText(name,x,y+.4);
   }
   return;
  }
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
  trace=null;labels.length=0;focus.set(0,0,0);followZoom=1;fit=0;
  const o={mode,cut:$('cut').checked,transparent:$('transparent').checked,follow:$('follow').checked,blocked:$('blocked').checked};
  if(staged()){
   const next=stops.reduce((n,b,i)=>t>=+b.dataset.at?i:n,0);
   if(next!==chapter){
    chapter=next;
    stops.forEach((b,i)=>i===chapter?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
   }
   const action=o.follow?'全体を見る':'追跡に戻る';
   if($('routeView').textContent!==action)$('routeView').textContent=action;
  }
  frame(t,o);
  focus.applyQuaternion(group.quaternion);
  const depth=current==='cytoskeleton'&&mode===0?10.6:current==='mitochondria'&&mode===2?10:9.2;
  const unit=(fit||Math.min(W/16,(H-34)/depth))*zoom*followZoom;
  group.position.set(panX/unit-focus.x,(panY+13)/unit-focus.y,-focus.z);
  camera.right=W/(2*unit);camera.top=H/(2*unit);camera.left=-camera.right;camera.bottom=-camera.top;
  camera.updateProjectionMatrix();
  renderer.render(scene,camera);annotate();
  $('time').value=t;
  const stamp=String(Math.floor(t)).padStart(2,'0')+' / '+duration+'秒';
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
  mode=i;chapter=-1;
  const route=isRoute();
  $('studio').classList.toggle('pathway',staged());
  $('studio').classList.toggle('maturation',isModel());
  $('studio').classList.toggle('secretion',current==='secretion');
  $('routeView').hidden=!route;
  chapters.hidden=!staged();
  stops=isModel()?modelStops:routeStops;
  chapters.replaceChildren(...stops);
  chapters.setAttribute('aria-label',isModel()?'粗面小胞体の構造と槽の成熟を場面から見る':'分泌の経路を場面から見る');
  duration=isModel()?24:route?40:30;
  $('time').max=duration;$('duration').textContent=duration;
  const [name,track,condition,question,legend]=active.modes[i];
  Array.from($('modes').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  $('question').textContent=question;
  $('target').textContent=track;$('condition').textContent=condition;$('intervention').hidden=!condition;
  $('cut').parentElement.hidden=current==='mitochondria'&&i!==0;
  $('cutText').textContent=current==='cytoskeleton'?(i===1?'中心小体の断面':'小胞の断面'):'断面を表示';
  $('legend').replaceChildren(...legend.map(s=>{const li=document.createElement('li'),dot=document.createElement('i');dot.style.background='#'+s.slice(0,6);li.append(dot,s.slice(7));return li}));
  $('cut').checked=true;$('follow').checked=route;$('transparent').checked=$('blocked').checked=false;
  t=0;center();play(true);
 }
 function choose(){
  const key=location.hash.slice(1);
  const model=key==='secretion-structure';
  const next=model?'secretion':Object.hasOwn(catalog,key)?key:'mitochondria';
  if(current===next){
   if(current==='secretion'&&model!==isModel())setMode(model?1:0);
   return;
  }
  if(frame){
   const items=new Set();
   group.traverse(obj=>{if(obj.geometry)items.add(obj.geometry);if(obj.material)[].concat(obj.material).forEach(m=>items.add(m));if(obj.isInstancedMesh)items.add(obj)});
   items.forEach(o=>o.dispose());group.clear();
  }
  current=next;active=catalog[current];frame=active.factory(group,api);
  document.querySelectorAll('[data-key]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.key===current));
  $('modes').replaceChildren(...active.modes.map(([name],i)=>{const btn=document.createElement('button');btn.textContent=name;btn.onclick=()=>{
   if(current==='secretion')history.replaceState(null,'',i===1?'#secretion-structure':'#secretion');
   setMode(i);
  };return btn}));
  setMode(model?1:0);
 }
 document.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{if(b.dataset.key!==current){history.pushState(null,'','#'+b.dataset.key);choose()}});
 window.addEventListener('hashchange',choose);
 $('routeView').onclick=()=>{$('follow').checked=!$('follow').checked;center()};
 [...routeStops,...modelStops].forEach(b=>b.onclick=()=>{t=+b.dataset.at;center()});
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
   if(playing&&!dragTime)t=(t+Math.max(0,Math.min(delta,240))*.001*Number($('speed').value))%duration;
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
