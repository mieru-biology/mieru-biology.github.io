(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const all=s=>Array.from(document.querySelectorAll(s));
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const chain=$('#chain'),landscape=$('#landscape'),seek=$('#time'),play=$('#play');
  const drawMolecule=FoldingViews.molecule(chain), drawEnergy=FoldingViews.landscape(landscape);
  const stops=all('[data-stop]'),routes=all('[data-route]'),plots=all('[data-plot]');
  const phases=[
    ['ほどけた鎖','鎖はさまざまな形をとれます。自由エネルギーは高く、赤い点は上の方にあります。'],
    ['部分的な折りたたみ','鎖の一部がまとまり、全体として自由エネルギーの低い方へ移っていきます。'],
    ['浅い谷','鎖は形を少しずつ変えながら、一時的に安定しています。この谷からどう抜け出すでしょうか？'],
    ['山を越える','熱運動によるゆらぎで、自由エネルギーが一時的に高い状態にも移れます。'],
    ['深い谷へ','離れていた部分が近づき、鎖全体がまとまります。自由エネルギーは浅い谷のときよりも低くなります。'],
    ['天然状態','この条件で安定な立体構造です。細かくゆらいでも、全体の形はほとんど変わりません。']
  ];
  const activeStep=[0,0,1,2,2,3];
  const startView=()=>({x:-.44,y:-1.8,zoom:1});
  const duration=26;
  let view=startView(),route=0,graph=false,position=0,phase=-1,running=false,frame=0,lastTime=0;
  const walk=()=>FoldingWalks[route];
  function draw(){
    const w=walk(), state=w.at(position), time=position*duration;
    const q=clamp((.955-state.r)/.895);
    drawMolecule(FoldingChain.sample(route,q,time),q,view);
    drawEnergy(state,w.series,position,graph);
    const next=w.cuts.filter(f=>f<=position*w.length).length-1;
    if(phase!==next){
      phase=next;
      const [name,message]=phases[phase];
      $('#phase').textContent=name;
      $('#explanation').textContent=message;
      stops.forEach((btn,i)=>{
        if(i===activeStep[phase])btn.setAttribute('aria-current','step');
        else btn.removeAttribute('aria-current');
      });
    }
    seek.value=Math.round(position*1000);
    seek.setAttribute('aria-valuetext',Math.round(position*100)+'%　'+phases[phase][0]);
  }
  function setPlay(on){
    cancelAnimationFrame(frame);
    running=on;
    if(on&&position>=1)position=0;
    play.querySelector('span').textContent=on?'一時停止':position>=1?'もう一度':'再生';
    play.querySelector('path').setAttribute('d',on?'M5 4h5v16H5z M14 4h5v16h-5z':'M5 3v18l16-9z');
    if(on){
      lastTime=performance.now();
      frame=requestAnimationFrame(tick);
    }
  }
  function tick(now){
    if(!running)return;
    const dt=clamp(now-lastTime,0,100);
    if(dt<1000/45){frame=requestAnimationFrame(tick);return}
    lastTime=now;
    position=clamp(position+dt*Number($('#speed').value)/(duration*1000));
    draw();
    if(position>=1)setPlay(false);
    else frame=requestAnimationFrame(tick);
  }
  function jump(f){
    position=clamp(f);setPlay(false);draw();
  }
  play.addEventListener('click',()=>setPlay(!running));
  $('#rewind').addEventListener('click',()=>jump(0));
  seek.addEventListener('input',()=>jump(Number(seek.value)/1000));
  seek.addEventListener('pointerdown',()=>setPlay(false));
  stops.forEach((btn,i)=>btn.addEventListener('click',()=>jump(walk().stops[i]/walk().length)));
  routes.forEach((btn,i)=>btn.addEventListener('click',()=>{
    if(i===route)return;
    // Keep the same teaching moment when comparing stopped pathways.
    const w=walk(),selected=w.stops.findIndex(s=>Math.abs(position*w.length-s)<.001);
    route=i;
    if(selected>=0)position=walk().stops[selected]/walk().length;
    routes.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===route)));
    draw();
  }));
  plots.forEach((btn,i)=>btn.addEventListener('click',()=>{
    graph=i===1;
    plots.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    landscape.setAttribute('aria-label',graph?
      '横軸は時間、縦軸は相対的な自由エネルギー。赤い点は現在の状態です。':
      '自由エネルギーの地形。赤い点は現在の鎖に対応する状態です。');
    $('#how-to-read').textContent=graph?'上下しながら変化':'低いほど安定';
    draw();
  }));
  const contacts=new Map();
  const separation=()=>{
    const [a,b]=contacts.values();return Math.hypot(a.x-b.x,a.y-b.y)||1;
  };
  const zoomBy=f=>{view.zoom=clamp(view.zoom*f,.6,2.5)};
  chain.addEventListener('pointerdown',e=>{
    chain.setPointerCapture(e.pointerId);contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  });
  chain.addEventListener('pointermove',e=>{
    const prev=contacts.get(e.pointerId);if(!prev)return;
    const distance=contacts.size===2?separation():0;
    contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(contacts.size===1){
      view.y+=(e.clientX-prev.x)*.012;
      view.x+=(e.clientY-prev.y)*.012;
    }else if(distance)zoomBy(separation()/distance);
    if(!running)draw();
  });
  for(const event of ['pointerup','lostpointercapture','pointercancel'])
    chain.addEventListener(event,e=>contacts.delete(e.pointerId));
  chain.addEventListener('keydown',e=>{
    switch(e.key){
      case 'ArrowLeft': view.y-=.16;break;
      case 'ArrowRight': view.y+=.16;break;
      case 'ArrowUp': view.x-=.16;break;
      case 'ArrowDown': view.x+=.16;break;
      case '+':case '=':zoomBy(1.13);break;
      case '-':zoomBy(.88);break;
      case 'Home':view=startView();break;
      default:return;
    }
    e.preventDefault();draw();
  });
  $('#reset-view').addEventListener('click',()=>{view=startView();draw()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)setPlay(false)});
  window.addEventListener('pagehide',()=>setPlay(false));
  window.addEventListener('pageshow',draw);
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(draw);
    observer.observe(chain);observer.observe(landscape);
  }else window.addEventListener('resize',draw);
  draw();
})();
