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
  const groCanvas=$('#gro-view');
  const drawGro=GroScene.viewer(groCanvas);
  const topics=all('[data-topic]'),helperButtons=all('[data-helper]'),shellButtons=all('[data-shell]');
  const originalLead=$('.lead').textContent;
  const energyLabels=stops.map(b=>b.lastChild.textContent);
  const groLabels=['鎖をとらえる','ふたをする','折りたたみ','放出'];
  const offLabels=['別々の鎖','接近','接触','凝集の始まり'];
  // Matched playback positions allow direct comparison of two possible outcomes.
  const groStops=[.20,.397,.675,.985];
  const withGro=[
    [0,0,'折りたたみ途中の鎖','大腸菌のシャペロニンGroELに、折りたたみ途中の鎖が近づきます。紫の粒はATPです。'],
    [.137,0,'鎖をとらえる','鎖の外に出ている疎水性の部分（黄色）が、GroELの入り口付近に結合します。'],
    [.228,1,'ふたをする','ATPが結合したGroELに、ふたの役割をもつGroESが結合し、空洞が広がります。'],
    [.404,2,'空洞に隔離','鎖が内壁から離れます。空洞の中では、ほかの鎖と接触せずに折りたたまれます。'],
    [.51,2,'折りたたみ','鎖が折りたたまれ、αヘリックスやβシートができます。上のリングではATPがADPとリン酸に分解されます。'],
    [.704,3,'ふたが外れる','反対側のリングにATPが結合すると、上のリングからGroESが離れます。'],
    [.865,3,'鎖の放出','折りたたまれた鎖が1本出てきます。大腸菌の酵素DapAは、こうした鎖が4本集まって働きます。']
  ];
  const withoutGro=[
    [0,0,'別々の鎖','赤い鎖の近くに別の鎖があります。黄色い部分は、外に出ている疎水性の部分です。'],
    [.228,1,'鎖どうしが接近','折りたたみ途中の鎖が近づきます。黄色い部分に注目しましょう。'],
    [.573,2,'疎水性部分が接触','この例では、異なる鎖の疎水性部分どうしがくっつき、折りたたみが妨げられます。'],
    [.784,3,'凝集の始まり','さらに鎖が集まって凝集することがあります。シャペロンがなくても自力で折りたたまれる場合もあります。']
  ];
  const groStart=()=>({x:.18,y:0,zoom:1});
  let groView=groStart(),assisting=false,helper=true,cut=true,labels=true,energyTime=0,groTime=0;
  const hspCanvas=$('#hsp-view'), drawHsp=Hsp70Scene.viewer(hspCanvas);
  const hspStart=()=>({x:.13,y:-.09,zoom:1}), hspView=hspStart();
  const pathButtons=all('[data-hsp-path]');
  let hsp=false,hspTime=0,hspPath='fold',hspLabels=true,hspCut=true;
  const cycles=all('[data-cycle]');
  let duration=26;
  let view=startView(),route=0,graph=false,position=0,phase=-1,running=false,frame=0,lastTime=0;
  const walk=()=>FoldingWalks[route];
  function updateCaption(next,step,name,message){
    if(phase!==next){
      phase=next;
      $('#phase').textContent=name;
      $('#explanation').textContent=message;
      stops.forEach((btn,i)=>{
        if(i===step)btn.setAttribute('aria-current','step');
        else btn.removeAttribute('aria-current');
      });
    }
    seek.value=Math.round(position*1000);
    seek.setAttribute('aria-valuetext',Math.round(position*100)+'%　'+name);
  }
  function draw(){
    if(hsp){
      const degrade=hspPath==='degrade',absent=hspPath==='aggregate';
      const frames=Hsp70Scene.steps(hspPath);
      const next=frames.filter(row=>row[0]<=position).length-1;
      const [,step,name,message]=frames[next];
      drawHsp(position,hspView,hspPath,hspLabels,hspCut);
      const state=position<.307?0:position<.49?1:2;
      if(hspPath==='fold')cycles.forEach((btn,i)=>{
        if((i===state)===btn.hasAttribute('aria-current'))return;
        if(i===state)btn.setAttribute('aria-current','step');
        else btn.removeAttribute('aria-current');
      });
      if(phase!==next)$('#hsp-client').textContent=degrade&&position>=.965?'短いペプチド':'タンパク質';
      updateCaption(next,step,name,message);
      $('#hsp-chip').hidden=!degrade||position<.463||position>.689;
      $('#hsp-tag').hidden=!degrade||position<.505||position>.914;
      $('#hsp-proteasome').hidden=!degrade||position<.716;
      $('#hsp-helper').hidden=absent||(degrade&&position>.734);
      $('#hsp-other').hidden=!absent||position<.196;
      $('#hsp-exposed').hidden=position<.1||(!absent&&position>(degrade?.72:.879));
    }else if(assisting){
      drawGro(position,groView,helper,cut,labels);
      const scenes=helper?withGro:withoutGro;
      const next=scenes.filter(row=>row[0]<=position).length-1;
      const [,step,name,message]=scenes[next];
      updateCaption(next,step,name,message);
    }else{
      const w=walk(),state=w.at(position),time=position*duration;
      const q=clamp((.955-state.r)/.895);
      drawMolecule(FoldingChain.sample(route,q,time),q,view);
      drawEnergy(state,w.series,position,graph);
      const next=w.cuts.filter(f=>f<=position*w.length).length-1;
      updateCaption(next,activeStep[next],...phases[next]);
    }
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
  stops.forEach((btn,i)=>btn.addEventListener('click',()=>jump(hsp?Hsp70Scene.stops(hspPath)[i]:assisting?groStops[i]:walk().stops[i]/walk().length)));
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
  function refreshTools(){
    pathButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hspPath===hspPath)));
    const description={aggregate:'Hsp70がない場合に、異なる鎖の疎水性部分が接触して凝集する例',fold:'Hsp70が変性したタンパク質をつかんで離し、折りたたみ直しを助ける例',degrade:'CHIPがユビキチン化に関わり、プロテアソームが鎖を分解する例'};
    hspCanvas.setAttribute('aria-label',description[hspPath]+'。ドラッグまたは矢印キーで回転、ピンチまたはプラス・マイナスキーで拡大縮小。');
    $('#hsp-heading').textContent=hspPath==='aggregate'?'Hsp70なし':'Hsp70あり';
    $('#hsp-cycle').hidden=hspPath!=='fold';
    $('#hsp-aggregate').hidden=hspPath!=='aggregate';
    $('#hsp-degrade').hidden=hspPath!=='degrade';
    $('#hsp-cut').setAttribute('aria-pressed',String(hspCut));
    $('#hsp-full').setAttribute('aria-pressed',String(!hspCut));
    $('#hsp-labels').setAttribute('aria-pressed',String(hspLabels));
    const names=hsp?Hsp70Scene.labels(hspPath):assisting?(helper?groLabels:offLabels):energyLabels;
    stops.forEach((b,i)=>b.lastChild.textContent=names[i]);
    helperButtons.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.helper==='on')===helper)));
    shellButtons.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.shell==='cut')===cut)));
    $('#gro-shell').hidden=!helper;
    $('#open-dapa').hidden=!helper;
    $('#gro-labels').setAttribute('aria-pressed',String(labels));
    $('#gro-heading').innerHTML=helper?'大腸菌のシャペロニン <small>GroEL・GroES</small>':'凝集が起こる例';
    $('#gro-key').textContent=helper?(cut?'上のリングの手前を一部省略':'外観を表示中'):'黄色は露出した疎水性部分';
    groCanvas.setAttribute('aria-label',(helper?'GroELとGroESの立体模型':'折りたたみ途中の鎖が凝集する一例')+'。ドラッグか矢印キーで回転、ピンチかプラス・マイナスキーで拡大縮小。');
    phase=-1;
  }
  function selectTopic(){
    if(hsp)hspTime=position;else if(assisting)groTime=position;else energyTime=position;
    if(dialog.open)dialog.close();
    if(ubDialog.open)ubDialog.close();
    assisting=location.hash==='#chaperone';
    hsp=location.hash.toLowerCase()==='#hsp70';
    position=hsp?hspTime:assisting?groTime:energyTime;
    duration=hsp?36:assisting?30:26;
    setPlay(false);
    topics.forEach(a=>{
      if(a.dataset.topic===(hsp?'hsp70':assisting?'chaperone':'energy'))a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    $('.lab').classList.toggle('assisting',assisting);
    $('.lab').classList.toggle('hsp-active',hsp);
    $('#hsp-panel').hidden=$('#hsp-paths').hidden=$('#hsp-notes').hidden=!hsp;
    $('.lead').textContent=hsp?'変性したタンパク質は、そのあとどうなる？':assisting?'大腸菌のシャペロンの一つ、GroELはどう働く？':originalLead;
    $('.views').hidden=$('.routes').hidden=$('#energy-notes').hidden=assisting||hsp;
    $('#gro-panel').hidden=$('#compare-gro').hidden=$('#gro-notes').hidden=!assisting;
    refreshTools();draw();
  }
  window.addEventListener('hashchange',selectTopic);
  pathButtons.forEach(b=>b.addEventListener('click',()=>{
    const next=b.dataset.hspPath;
    if(next===hspPath)return;
    hspPath=next;
    // Compare different outcomes at the same playhead and camera angle.
    setPlay(false);refreshTools();draw();
  }));
  cycles.forEach((btn,i)=>btn.addEventListener('click',()=>jump([.29,.405,.536][i])));
  for(const id of ['#hsp-cut','#hsp-full']){
    $(id).addEventListener('click',()=>{
      hspCut=id==='#hsp-cut';
      refreshTools();
      // Go directly to the cutting scene if the proteasome hasn't arrived yet.
      jump(position<.779?.88:position);
    });
  }
  $('#hsp-labels').addEventListener('click',()=>{hspLabels=!hspLabels;refreshTools();draw()});
  helperButtons.forEach(b=>b.addEventListener('click',()=>{
    helper=b.dataset.helper==='on';refreshTools();draw();
  }));
  shellButtons.forEach(b=>b.addEventListener('click',()=>{
    cut=b.dataset.shell==='cut';refreshTools();draw();
  }));
  $('#gro-labels').addEventListener('click',()=>{labels=!labels;refreshTools();draw()});
  function bindReset(button,state,defaults,repaint=draw){
    const reset=()=>{
      const initial=defaults();
      if(state.x===initial.x&&state.y===initial.y&&state.zoom===initial.zoom)return;
      Object.assign(state,initial);
      repaint();
    };
    // Mobile browsers can suppress the synthesized click just after a drag.
    // A subsequent click or keyboard activation is safe: reset is idempotent.
    button.addEventListener('pointerup',event=>{
      if(event.pointerType==='touch'&&button.contains(document.elementFromPoint(event.clientX,event.clientY)))reset();
    });
    button.addEventListener('click',reset);
  }
  function orbit(target,state,defaults,repaint=draw){
    const contacts=new Map();
    const separation=()=>{
      const [a,b]=contacts.values();return Math.hypot(a.x-b.x,a.y-b.y)||1;
    };
    const zoomBy=f=>{state.zoom=clamp(state.zoom*f,.6,2.5)};
    target.addEventListener('pointerdown',e=>{
      target.setPointerCapture(e.pointerId);contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    });
    target.addEventListener('pointermove',e=>{
      const prev=contacts.get(e.pointerId);if(!prev)return;
      const distance=contacts.size===2?separation():0;
      contacts.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(contacts.size===1){
        state.y+=(e.clientX-prev.x)*.012;
        state.x+=(e.clientY-prev.y)*.012;
      }else if(distance)zoomBy(separation()/distance);
      if(!running)repaint();
    });
    for(const event of ['pointerup','lostpointercapture','pointercancel'])
      target.addEventListener(event,e=>contacts.delete(e.pointerId));
    target.addEventListener('keydown',e=>{
      switch(e.key){
        case 'ArrowLeft': state.y-=.16;break;
        case 'ArrowRight': state.y+=.16;break;
        case 'ArrowUp': state.x-=.16;break;
        case 'ArrowDown': state.x+=.16;break;
        case '+':case '=':zoomBy(1.13);break;
        case '-':zoomBy(.88);break;
        case 'Home':Object.assign(state,defaults());break;
        default:return;
      }
      e.preventDefault();repaint();
    });
  }
  orbit(chain,view,startView);
  orbit(groCanvas,groView,groStart);
  orbit(hspCanvas,hspView,hspStart);
  bindReset($('#hsp-reset'),hspView,hspStart);
  bindReset($('#reset-view'),view,startView);
  bindReset($('#gro-reset'),groView,groStart);
  // The ubiquitin inspector is independent of playback, zoom and rotation.
  const ubDialog=$('#ub-dialog'),ubCanvas=$('#ub-view');
  const ubStart=()=>({x:0,y:0,zoom:1}),ubView=ubStart();
  function inspectUb(){if(ubDialog.open)HspUb.inspect(ubCanvas,ubView)}
  $('#open-ub').addEventListener('click',()=>{
    setPlay(false);
    Object.assign(ubView,ubStart());
    ubDialog.showModal();
    ubDialog.scrollTop=0;
    inspectUb();
  });
  $('#close-ub').addEventListener('click',()=>ubDialog.close());
  for(const [id,factor] of [['#ub-more',1.2],['#ub-less',1/1.2]]){
    $(id).addEventListener('click',()=>{ubView.zoom=clamp(ubView.zoom*factor,.6,2.5);inspectUb()});
  }
  bindReset($('#ub-reset'),ubView,ubStart,inspectUb);
  orbit(ubCanvas,ubView,ubStart,inspectUb);
  if('ResizeObserver' in window)new ResizeObserver(inspectUb).observe(ubCanvas);
  else window.addEventListener('resize',inspectUb);
  // Inspect the actual subunit and its tetramer without changing the paused scene.
  const dialog=$('#dapa-dialog'),molecule=$('#dapa-view'),display=DapA.viewer(molecule);
  let tetramer=false;
  const initial=()=>tetramer?{x:.18,y:.06,zoom:1}:{x:.45,y:.42,zoom:1};
  const camera=initial();
  function inspect(){if(dialog.open)display(camera,tetramer)}
  function showAssembly(four){
    tetramer=four;
    Object.assign(camera,initial());
    all('[data-assembly]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.assembly==='four')===four)));
    $('#dapa-one').hidden=four;
    $('#dapa-four').hidden=!four;
    molecule.setAttribute('aria-label',(four?'DapAの四次構造。4本の鎖を色分け。':'DapAの三次構造。赤はαヘリックス、青はβシート。')+'ドラッグまたは矢印キーで回転、ピンチまたはプラス・マイナスキーで拡大縮小。');
    inspect();
  }
  $('#open-dapa').addEventListener('click',()=>{
    setPlay(false);
    dialog.showModal();
    dialog.scrollTop=0;
    showAssembly(false);
  });
  $('#close-dapa').addEventListener('click',()=>dialog.close());
  for(const b of all('[data-assembly]'))b.addEventListener('click',()=>showAssembly(b.dataset.assembly==='four'));
  for(const [id,factor] of [['#dapa-more',1.2],['#dapa-less',1/1.2]]){
    $(id).addEventListener('click',()=>{camera.zoom=clamp(camera.zoom*factor,.6,2.5);inspect()});
  }
  bindReset($('#dapa-reset'),camera,initial,inspect);
  orbit(molecule,camera,initial,inspect);
  if('ResizeObserver' in window)new ResizeObserver(inspect).observe(molecule);
  else window.addEventListener('resize',inspect);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)setPlay(false)});
  window.addEventListener('pagehide',()=>setPlay(false));
  window.addEventListener('pageshow',draw);
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(draw);
    observer.observe(chain);observer.observe(landscape);observer.observe(groCanvas);observer.observe(hspCanvas);
  }else window.addEventListener('resize',draw);
  selectTopic();
})();
