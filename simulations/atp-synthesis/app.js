'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const model=new window.ATPMotor(), canvas=$('model');
  const view={yaw:0,pitch:.15,zoom:1,focus:false,labels:true,cut:false,membrane:true};
  const panes={chain:$('chain'),motor:canvas,channel:$('channel'),chem:$('chem')};
  const draw={chain:window.drawATPChain,motor:window.drawATPMotor,channel:window.drawATPChannel,chem:window.drawATPChem};
  let active='chain', running=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  // A single slow reaction can be replayed without seeking the measured motor.
  const sample=new window.ATPMotor();
  sample.preview=true;
  let replay=null;
  let closeUp=false;
  const stages=[...document.querySelectorAll('[data-stage]')];
  function syncTransport(){
    const chl=model.kind==='chl', fad=model.route()==='fad';
    const q=chl?'PQ':'Q', from=chl?'光化学系Ⅱ':fad?'複合体Ⅱ':'複合体Ⅰ', to=chl?'b₆f複合体':'複合体Ⅲ';
    const step=model.stage;
    stages.forEach((b,i)=>{
      if(b.getAttribute('aria-pressed')!==String(step===i))b.setAttribute('aria-pressed',String(step===i));
      b.disabled=!model.drive;
    });
    const descriptions=[
      q+'が'+from+'から電子を2個、'+model.config.low+'からH⁺を2個受け取ります。',
      q+'H₂が膜の中を移動します。2つの酸素（O）に結合した水素（H）を追ってみよう。',
      q+'H₂が'+to+'に電子を渡し、'+model.config.high+'にH⁺を2個放します。',
      '元の形に戻った'+q+'が膜の中を移動し、再び電子とH⁺を受け取ります。'
    ];
    const handoff=fad?'複合体Ⅱに結合したFADH₂が水素を手放し、FADに戻ります。':
      'NADHが複合体Ⅰに水素を渡し、NAD⁺になって離れます。';
    const current=fad?'FADH₂':'NADH';
    const overview=[model.transport<.19?handoff:
      current+'からの電子は'+from+'を通ってQへ。QはマトリックスからH⁺も2個受け取ります。',
      '電子とH⁺を受け取った補酵素Qが、QH₂として膜の中を移動します。',
      'QH₂が複合体Ⅲに電子を渡し、膜間腔にH⁺を2個放します。',
      'Qが次の電子を受け取りに戻ります。次は'+(model.route(1)==='fad'?'複合体ⅡのFADH₂':'複合体Ⅰに近づくNADH')+'に注目しよう。'];
    txt('qStep',model.drive?(closeUp||chl?descriptions[step]:overview[step]):
      '電子伝達が止まり、'+q+'による水素の運搬も止まっています。');
    if(closeUp&&!chl)txt('chainNote',fad?
       'FADH₂は複合体Ⅱに結合したまま電子を渡してFADに戻ります。複合体Ⅱ自身はH⁺をくみ出しません。':
       'NADHは複合体Ⅰに水素を渡し、NAD⁺に戻ります。膜の中を移動して水素を運ぶのは補酵素Qです。複合体Ⅰ自身も別にH⁺をくみ出します。');
    txt('qHint',model.drive?(running?'場面を選ぶと一時停止します。':'「再生」でここから続けられます。'):
      '水中のH⁺は、電子伝達が止まっている間も動き続けます。');
  }
  let last=0, lastUI=0, lastPaint=0, dirty=true, previousStep=-1;
  let width=0,height=0,ratio=1;
  const clamp=(v,a,b)=>Math.min(b,Math.max(v,a));
  const txt=(id,t)=>{const el=$(id);if(el.textContent!==String(t)) el.textContent=t};
  const buttons=attribute=>[...document.querySelectorAll('[data-'+attribute+']')];
  const steps=buttons('condense');
  const sampleAt=p=>{sample.turns=(.65+2.29*p)/3};
  function singleReaction(p,play){
    replay={previous:replay?replay.previous:running,position:p};
    sampleAt(p);running=play;last=0;update();render();
  }
  function leaveReaction(){
    if(!replay)return;
    running=replay.previous;replay=null;last=0;
  }
  function syncReaction(){
    $('reviewChem').hidden=!replay;
    $('binding').hidden=(active!=='motor'&&active!=='chem')||!!replay;
    if(active!=='chem')return;
    const s=replay?sample:model;
    const pos=!s.beta(0)&&s.atp&&s.phase<.8?3:s.beta(0)+s.phase;
    const current=pos<1.33?0:pos<2.34?1:2;
    steps.forEach((btn,i)=>{
      const state=String(i===current);
      if(btn.getAttribute('aria-pressed')!==state)btn.setAttribute('aria-pressed',state);
    });
    txt('slowChem',!replay?'スロー再生':running?'一時停止':replay.position>=1?'もう一度':replay.position?'続きから':'スロー再生');
    if(replay){
      txt('status',running?'脱水縮合をスロー再生中':replay.position>=1?'脱水縮合の観察が完了':'脱水縮合を一時停止中');
      $('status').parentElement.classList.remove('stopped');
      txt('play',running?'一時停止':'再生');
    }
  }
  function sync(){
    const m=model, c=m.config, mito=m.kind==='mito', g=m.gradient;
    txt('delta',g.toFixed(1));txt('target',m.target.toFixed(1));
    txt('highPH','pH '+(8-g).toFixed(1));txt('lowPH','pH 8.0');
    txt('ratio',Math.pow(10,g).toLocaleString('ja-JP',{maximumFractionDigits:1})+' 倍');
    $('bar').style.width=g/3*100+'%';
    txt('atp',m.atp);txt('protons',m.protons);
    txt('turns',(Math.floor(m.turns*100)/100).toFixed(2));
    // Pausing or replaying one reaction freezes model time, not the rate at this instant.
    const rate=m.rate*3;
    txt('rate',rate>0&&rate<.005?'0.01未満':rate.toFixed(2));
    txt('measurementState',replay||!running?'計測を一時停止中':rate===0?'ATP合成が停止':'計測中');
    txt('angle',Math.floor(m.turns%1*360)+'° / 360°');
    txt('play',running?'一時停止':'再生');
    txt('miniATP','ATP '+m.atp+' 個');
    const off=mito?'酸素なし':'光なし';
    const status=!running?'一時停止中':!m.substrate?'ADP・Piの供給停止で、回転と合成が停止':
      !m.enabled?(g>0?off+'。残った濃度差でATPを合成中':off+'。濃度差がなくなり、ATP合成が停止'):
      !g&&m.target===0?'濃度差をゼロに固定。ATP合成が停止':
      g<m.target?'電子伝達が再開し、濃度差が回復中':'H⁺が戻り、ATPを合成中';
    if(!replay){
      txt('status',status);
      $('status').parentElement.classList.toggle('stopped',!m.enabled||!m.substrate||!g);
    }
    $('gradient').disabled=!m.enabled;
    syncReaction();
    if(active==='chain'&&(closeUp||mito))syncTransport();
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
    const h=active==='chain'?(closeUp?(w<520?350:386):(w<520?434:w<800?418:400)):active==='chem'?(w<448?381:328):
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
    if(active==='chain'&&closeUp)window.drawATPQuinone(ctx,width,height,model,model.route());
    else draw[active](ctx,width,height,active==='chem'&&replay?sample:model,view);
    ctx.restore();
    dirty=false;
  }
  function names(){
    const c=model.config, mito=model.kind==='mito';
    const titles={chain:c.mem+'の電子伝達系',motor:'ATP合成酵素の3D模型',channel:'F₀をF₁側から見る',chem:'β1で起こる脱水縮合'};
    txt('viewTitle',titles[active]);
    txt('source',c.source);
    txt('question',mito?'酸素の供給を止めると、ATP合成はすぐに止まるだろうか？':'光を消すと、ATP合成はすぐに止まるだろうか？');
    txt('highName',c.high);txt('lowName',c.low);
    txt('ringN',model.n+' H⁺');txt('cost',(model.n/3).toFixed(2));
    txt('stoichTitle',c.species+'の酵素が1回転すると');
    txt('qName',mito?'補酵素Qを拡大':'プラストキノンを拡大');
    $('qSource').hidden=!mito;
    $('qStages').hidden=!closeUp&&!mito;
    $('qFormula').hidden=!closeUp;
    stages[0].textContent=closeUp?'受け取る':'水素を渡す';
    stages[1].textContent=closeUp?'運ぶ':'Qが運ぶ';
    txt('qFormula',mito?'Q ＋ 2e⁻ ＋ 2H⁺ ⇄ QH₂':'PQ ＋ 2e⁻ ＋ 2H⁺ ⇄ PQH₂');
    $('qLegend').hidden=closeUp;
    const summary=mito?
      'NADHとFADH₂からの電子はそれぞれⅠとⅡを経て、補酵素Qに渡ります。ⅠはH⁺をくみ出しますが、Ⅱはくみ出しません。':
      'プラストキノン（PQ）は電子とH⁺を受け取ってPQH₂になります。水の分解と電子伝達でチラコイド内腔にたまったH⁺は、ATP合成酵素を通ってストロマに戻ります。';
    txt('chainNote',closeUp&&!mito?'光化学系Ⅱは光を受け、水から取り出した電子をプラストキノン（PQ）に渡します。水の分解でも内腔にH⁺が生じます。':summary);
    $('chain').setAttribute('aria-label',closeUp?'膜内の運搬体が'+c.low+'で電子とH⁺を受け取り、'+c.high+'にH⁺を放出する拡大図。':summary);
    txt('channelNote','オレンジ色の丸2つでcサブユニット1個です。青緑の輪がついたH⁺を追ってみよう。'+c.high+'から入り、cリングの外側に結合してほぼ一周し、別の出口から'+c.low+'に放出されます。');
    txt('motorNote',view.focus?'水色のαと紫色のβ1の境目に注目しよう。青い2つの環はアデニン、緑の五角形はリボース、黄色い粒はリン酸基を表します。':
      view.pitch>1.17?'F₁側から見ると、中心軸は反時計回りに回ります。「F₁を透過」で、軸とその周りのα・βの動きを比べよう。':
      'オレンジ色のcリングと中心軸が一緒に回り、紫色のβの形が変わります。ドラッグで回転、ピンチで拡大できます。');
  }
  function update(){dirty=true;sync()}
  function selectPane(key){
    if(key!=='chem')leaveReaction();
    active=key;
    for(const b of buttons('view')){
      const here=b.dataset.view===key;
      b.setAttribute('aria-pressed',String(here));
      $(b.dataset.view+'Pane').hidden=!here;
    }
    width=0;names();measure();update();render();
  }
  function reset(){
    leaveReaction();
    model.reset();previousStep=-1;last=0;update();
  }
  for(let i=0;i<3;i++){
    const el=document.createElement('div');
    el.className='site';
    el.innerHTML='<div class="siteTop"><b>β'+(i+1)+'</b><span class="jaw" aria-hidden="true" id="jaw'+i+'"></span></div><strong id="shape'+i+'"></strong><small id="molecule'+i+'"></small>';
    $('sites').append(el);
  }
  for(const b of buttons('view'))b.onclick=()=>selectPane(b.dataset.view);
  for(const b of buttons('mode'))b.onclick=()=>{
    closeUp=b.dataset.mode==='quinone';
    for(const other of buttons('mode'))other.setAttribute('aria-pressed',String(other===b));
    selectPane('chain');
  };
  $('donor').onchange=()=>{
    model.sourceMode=$('donor').value;
    model.driveTime=0;last=0;
    names();update();render();
  };
  for(const b of stages)b.onclick=()=>{
    if(!model.drive)return;
    running=false;last=0;
    // Seeking a single quinone is illustrative. Never alter motor counters.
    const handoff=model.route()==='fad'?1.46:.93;
    model.driveTime=Math.floor(model.driveTime/10)*10+[closeUp?2.1:handoff,4.4,7.25,9][Number(b.dataset.stage)];
    update();render();
  };
  for(const b of buttons('kind'))b.onclick=()=>{
    if(b.dataset.kind===model.kind)return;
    model.kind=b.dataset.kind;
    for(const k of buttons('kind')) k.setAttribute('aria-pressed',String(k===b));
    model.enabled=$('supply').checked=true;
    reset();names();
  };
  for(const b of steps)b.onclick=()=>singleReaction([0,.59,1][Number(b.dataset.condense)],false);
  function togglePlay(){
    if(replay&&replay.position>=1){singleReaction(0,true);return}
    running=!running;last=0;update();
  }
  $('play').onclick=togglePlay;
  $('slowChem').onclick=()=>replay?togglePlay():singleReaction(0,true);
  $('backChem').onclick=()=>{leaveReaction();update();render()};
  $('reset').onclick=reset;
  $('gradient').oninput=()=>{leaveReaction();model.setGradient($('gradient').value);update()};
  $('substrate').onchange=()=>{leaveReaction();model.substrate=$('substrate').checked;update()};
  $('supply').onchange=()=>{leaveReaction();model.enabled=$('supply').checked;update()};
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
  // Restore a paused observation. The single-reaction preview has its own clock
  // and must never replace the measured motor's counters or concentration.
  const bounded=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi;
  const rounded=n=>Number(n.toFixed(5));
  window.MieruLesson={
    capture(){
      return [active,model.kind,model.sourceMode,$('speed').value,
        model.enabled,model.substrate,closeUp,view.labels,view.cut,view.membrane,view.focus,
        Math.round(model.target*10),model.gradient,rounded(model.time),rounded(model.driveTime),
        model.turns,rounded(view.yaw),rounded(view.pitch),rounded(view.zoom),replay?replay.position:-1];
    },
    restore(state){
      if(!Array.isArray(state)||state.length!==20)return false;
      const [pane,kind,sourceMode,speed,enabled,substrate,zoomQ,labels,cut,membrane,focus,
        target10,gradient,time,driveTime,turns,yaw,pitch,zoom,position]=state;
      if(!['chain','motor','channel','chem'].includes(pane)||!['mito','chl'].includes(kind)||
        !['auto','nad','fad'].includes(sourceMode)||!['.25','.5','1','2'].includes(speed)||
        ![enabled,substrate,zoomQ,labels,cut,membrane,focus].every(v=>typeof v==='boolean')||
        !Number.isInteger(target10)||!bounded(target10,0,30)||!bounded(gradient,0,target10/10)||
        !bounded(time,0,1e8)||!bounded(driveTime,0,1e8)||!bounded(turns,0,1e8)||
        !bounded(yaw,-1e6,1e6)||!bounded(pitch,-1.49,1.5708)||!bounded(zoom,.65,2.6)||
        !(position===-1||(pane==='chem'&&bounded(position,0,1))))return false;
      Object.assign(model,{kind,sourceMode,enabled,substrate,target:target10/10,gradient,time,driveTime,turns});
      Object.assign(view,{yaw,pitch,zoom,focus,labels,cut,membrane});
      $('speed').value=speed;$('donor').value=sourceMode;$('gradient').value=model.target;
      $('supply').checked=enabled;$('substrate').checked=substrate;
      for(const key of ['labels','cut','membrane'])$(key).checked=view[key];
      closeUp=zoomQ;
      for(const b of buttons('kind'))b.setAttribute('aria-pressed',String(b.dataset.kind===kind));
      for(const b of buttons('mode'))b.setAttribute('aria-pressed',String(b.dataset.mode===(zoomQ?'quinone':'whole')));
      running=false;last=0;previousStep=-1;
      replay=position===-1?null:{previous:false,position};
      if(replay)sampleAt(position);
      selectPane(pane);
      return true;
    }
  };
  function tick(now){
    const dt=last?Math.min(.15,(now-last)/1000):0;last=now;
    if(running&&!document.hidden){
      const seconds=dt*Number($('speed').value);
      if(replay){
        replay.position=Math.min(1,replay.position+seconds/7);
        sampleAt(replay.position);
        if(replay.position===1){running=false;update()}
      }else model.advance(seconds);
      if(now-lastPaint>=1000/40) dirty=true;
    }
    if(dirty){render();lastPaint=now}
    if(running&&now-lastUI>=80){sync();lastUI=now}
    requestAnimationFrame(tick);
  }
  const observer=new ResizeObserver(measure);
  observer.observe(panel);
  window.addEventListener('resize',measure);
  selectPane(new URLSearchParams(location.search).get('view')==='chem'?'chem':active);
  requestAnimationFrame(tick);
})();
