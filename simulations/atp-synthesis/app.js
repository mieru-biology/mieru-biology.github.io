'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const model=new window.ATPMotor(), canvas=$('model');
  const view={yaw:0,pitch:.15,zoom:1,focus:false,labels:true,cut:false,membrane:true};
  const panes={chain:$('chain'),motor:canvas,channel:$('channel'),chem:$('chem')};
  const draw={chain:window.drawATPChain,motor:window.drawATPMotor,channel:window.drawATPChannel,chem:window.drawATPChem};
  let active='chain', running=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last=0, lastUI=0, lastPaint=0, dirty=true, previousStep=-1;
  let width=0,height=0,ratio=1;
  const clamp=(v,a,b)=>Math.min(b,Math.max(v,a));
  const txt=(id,t)=>{const el=$(id);if(el.textContent!==String(t)) el.textContent=t};
  const buttons=attribute=>[...document.querySelectorAll('[data-'+attribute+']')];
  function sync(){
    const m=model, c=m.config, mito=m.kind==='mito', g=m.gradient;
    txt('delta',g.toFixed(1));txt('target',m.target.toFixed(1));
    txt('highPH','pH '+(8-g).toFixed(1));txt('lowPH','pH 8.0');
    txt('ratio',Math.pow(10,g).toLocaleString('ja-JP',{maximumFractionDigits:1})+' 倍');
    $('bar').style.width=g/3*100+'%';
    txt('atp',m.atp);txt('protons',m.protons);
    txt('turns',(Math.floor(m.turns*100)/100).toFixed(2));
    txt('rate',(running?m.rate*3:0).toFixed(2));
    txt('angle',Math.floor(m.turns%1*360)+'° / 360°');
    txt('play',running?'一時停止':'再生');
    txt('miniATP','ATP '+m.atp+' 個');
    const off=mito?'酸素なし':'光なし';
    const status=!running?'一時停止中':!m.substrate?'ADP・Piの供給停止で、回転と合成が停止':
      !m.enabled?(g>0?off+'。残った濃度差でATPを合成中':off+'。濃度差がなくなり、ATP合成が停止'):
      !g&&m.target===0?'濃度差をゼロに固定。ATP合成が停止':
      g<m.target?'電子伝達が再開し、濃度差が回復中':'H⁺が戻り、ATPを合成中';
    txt('status',status);
    $('status').parentElement.classList.toggle('stopped',!m.enabled||!m.substrate||!g);
    $('gradient').disabled=!m.enabled;
    const face=Math.abs(view.pitch)>1.17||view.focus||!view.labels;
    $('lowSide').hidden=face;$('highSide').hidden=face;
    txt('lowSide',c.low+(g?'  ·  H⁺が少ない':''));
    txt('highSide',c.high+(g?'  ·  H⁺が多い':''));
    const releasing=m.atp>0&&m.phase<.8;
    const step=m.atp*2+Number(releasing);
    if(previousStep!==step){
      previousStep=step;
      for(let i=0;i<3;i++){
        const phase=m.beta(i);
        txt('shape'+i,['O　開く','L　ゆるく結合','T　強く結合'][phase]);
        txt('molecule'+i,phase===0?(releasing?'ATPを放出':'空の部位'):phase===1?'ADP ＋ Pi':'ATPを形成');
      }
    }
    if(active==='motor'||active==='chem'){
      for(let i=0;i<3;i++)$('jaw'+i).style.setProperty('--gap',(model.opening(i)*11).toFixed(1)+'px');
    }
  }
  function measure(){
    const el=panes[active], w=el.clientWidth;
    if(!w)return;
    const h=active==='chain'?(w<520?340:w<800?320:310):active==='chem'?(w<520?338:300):
      active==='channel'?(w<520?355:390):clamp(w*.74,360,480);
    ratio=Math.min(window.devicePixelRatio||1,2);
    if(width!==w||height!==h||el.width!==Math.round(w*ratio)||el.height!==Math.round(h*ratio)){
      width=w;height=h;
      el.style.height=h+'px';
      el.width=Math.round(w*ratio);el.height=Math.round(h*ratio);
    }
    dirty=true;
  }
  function render(){
    if(!width)return;
    const ctx=panes[active].getContext('2d');
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    ctx.save();
    draw[active](ctx,width,height,model,view);
    ctx.restore();
    dirty=false;
  }
  function names(){
    const c=model.config, mito=model.kind==='mito';
    const titles={chain:c.mem+'の電子伝達系',motor:'ATP合成酵素の3D模型',channel:'F₀をF₁側から見る',chem:'β1で起こる反応'};
    txt('viewTitle',titles[active]);
    txt('source',c.source);
    txt('question',mito?'酸素の供給を止めると、ATP合成はすぐに止まるだろうか？':'光を消すと、ATP合成はすぐに止まるだろうか？');
    txt('highName',c.high);txt('lowName',c.low);
    txt('ringN',model.n+' H⁺');txt('cost',(model.n/3).toFixed(2));
    txt('stoichTitle',c.species+'の酵素が1回転すると');
    txt('chainNote',mito?
      'NADHから酸素へ電子が渡るときのエネルギーで、H⁺が膜間腔に運ばれます。右側のATP合成酵素を通って、H⁺がマトリックスに戻ります。':
      '光を受けて電子が水からNADP⁺へ渡ります。水の分解と電子伝達により、H⁺がチラコイド内腔にたまり、右側のATP合成酵素を通ってストロマに戻ります。');
    txt('channelNote','オレンジ色の丸2つでcサブユニット1個です。青緑の輪がついたH⁺を追ってみよう。'+c.high+'から入り、cリングの外側に結合してほぼ一周し、別の出口から'+c.low+'に放出されます。');
    txt('motorNote',view.focus?'水色のαと紫色のβ1の境目に注目しよう。青い2つの環はアデニン、緑の五角形はリボース、黄色い粒はリン酸基を表します。':
      view.pitch>1.17?'F₁側から見ると、中心軸は反時計回りに回ります。「F₁を透過」で、軸とその周りのα・βの動きを比べよう。':
      'オレンジ色のcリングと中心軸が一緒に回り、紫色のβの形が変わります。ドラッグで回転、ピンチで拡大できます。');
  }
  function update(){dirty=true;sync()}
  function selectPane(key){
    active=key;
    for(const b of buttons('view')){
      const here=b.dataset.view===key;
      b.setAttribute('aria-pressed',String(here));
      $(b.dataset.view+'Pane').hidden=!here;
    }
    $('binding').hidden=key!=='motor'&&key!=='chem';
    width=0;names();measure();update();render();
  }
  function reset(){
    model.reset();previousStep=-1;last=0;update();
  }
  for(let i=0;i<3;i++){
    const el=document.createElement('div');
    el.className='site';
    el.innerHTML='<div class="siteTop"><b>β'+(i+1)+'</b><span class="jaw" aria-hidden="true" id="jaw'+i+'"></span></div><strong id="shape'+i+'"></strong><small id="molecule'+i+'"></small>';
    $('sites').append(el);
  }
  for(const b of buttons('view'))b.onclick=()=>selectPane(b.dataset.view);
  for(const b of buttons('kind'))b.onclick=()=>{
    if(b.dataset.kind===model.kind)return;
    model.kind=b.dataset.kind;
    for(const k of buttons('kind')) k.setAttribute('aria-pressed',String(k===b));
    model.enabled=$('supply').checked=true;
    reset();names();
  };
  $('play').onclick=()=>{running=!running;last=0;update()};
  $('reset').onclick=reset;
  $('gradient').oninput=()=>{model.setGradient($('gradient').value);update()};
  $('substrate').onchange=()=>{model.substrate=$('substrate').checked;update()};
  $('supply').onchange=()=>{model.enabled=$('supply').checked;update()};
  for(const key of ['cut','labels','membrane'])$(key).onchange=()=>{view[key]=$(key).checked;update()};
  const look=(yaw,pitch,zoom,focus=false)=>{
    Object.assign(view,{yaw,pitch,zoom,focus});
    names();update();
  };
  const resetView=()=>look(0,.15,1);
  const setZoom=v=>{view.zoom=clamp(v,.65,2.6);dirty=true};
  $('zoomOut').onclick=()=>setZoom(view.zoom/1.17);
  $('zoomIn').onclick=()=>setZoom(view.zoom*1.17);
  $('resetView').onclick=resetView;
  $('topView').onclick=()=>look(0,Math.PI/2,1.12);
  $('focus').onclick=()=>look(-.12,.04,1,true);
  const fingers=new Map();let pinch=0;
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);pinch=0};
  canvas.onpointermove=e=>{
    if(!fingers.has(e.pointerId))return;
    const old=fingers.get(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);
    if(fingers.size===2){
      const [a,b]=fingers.values(),d=Math.hypot(a[0]-b[0],a[1]-b[1]);
      if(pinch>0)setZoom(view.zoom*d/pinch);pinch=d;
    } else if(fingers.size===1){
      look(view.yaw+.009*(e.clientX-old[0]),clamp(view.pitch+.008*(e.clientY-old[1]),-1.49,Math.PI/2),view.zoom,view.focus);
    }
  };
  const release=e=>{fingers.delete(e.pointerId);pinch=0};
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
  canvas.addEventListener('wheel',e=>{e.preventDefault();setZoom(view.zoom*Math.exp(-e.deltaY*.001))},{passive:false});
  canvas.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home',' '].includes(e.key))return;
    e.preventDefault();
    if(e.key==='ArrowLeft')view.yaw-=.15;
    if(e.key==='ArrowRight')view.yaw+=.15;
    if(e.key==='ArrowUp')view.pitch=clamp(view.pitch+.12,-1.49,Math.PI/2);
    if(e.key==='ArrowDown')view.pitch=clamp(view.pitch-.12,-1.49,Math.PI/2);
    if(e.key==='+'||e.key==='=')setZoom(view.zoom*1.12);
    if(e.key==='-')setZoom(view.zoom/1.12);
    if(e.key==='Home')resetView();
    if(e.key===' ')$('play').click();
    names();update();
  };
  // A CSS full-window option also works on iPhones without Element Fullscreen.
  const panel=$('observation');
  function fullState(){
    const isFull=panel.classList.contains('expanded')||!!document.fullscreenElement;
    txt('full',isFull?'元に戻す':'全画面');
    document.body.classList.toggle('fixed',isFull);
    measure();
  }
  $('full').onclick=async()=>{
    if(document.fullscreenElement){await document.exitFullscreen();return}
    if(!panel.classList.contains('expanded') && panel.requestFullscreen){
      try{await panel.requestFullscreen();return}catch{}
    }
    panel.classList.toggle('expanded');fullState();
  };
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('expanded'))$('full').click()});
  document.addEventListener('fullscreenchange',fullState);
  document.addEventListener('visibilitychange',()=>{last=0});
  function tick(now){
    const dt=last?Math.min(.15,(now-last)/1000):0;last=now;
    if(running&&!document.hidden){
      model.advance(dt*Number($('speed').value));
      if(now-lastPaint>=1000/40) dirty=true;
    }
    if(dirty){render();lastPaint=now}
    if(running&&now-lastUI>=80){sync();lastUI=now}
    requestAnimationFrame(tick);
  }
  const observer=new ResizeObserver(measure);
  observer.observe(panel);
  window.addEventListener('resize',measure);
  selectPane(active);
  requestAnimationFrame(tick);
})();
