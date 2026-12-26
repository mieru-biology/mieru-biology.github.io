'use strict';
(()=>{
  const panel=$('pumpView'),canvas=$('pumpCanvas'),zoom=$('pumpDetail');
  const pump=new PumpCycle(760,406);
  const keys=['naOut','naIn','kOut','kIn'];
  let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  let context,previous=0,updated=0,stillPhase=0;
  const steps=[
    ['Na⁺の結合','細胞内のNa⁺が3個結合する','細胞内側に開いたポンプに、細胞内のNa⁺が3個結合します。この状態では、Na⁺が結合しやすくなっています。'],
    ['リン酸化','ATPを1分子使い、ポンプが閉じる','ATPの末端のリン酸基（P）がポンプに移り、ADPが離れます。細胞内側が閉じて、Na⁺がポンプの中に閉じ込められます。'],
    ['Na⁺の放出','Na⁺を3個、細胞外へ放出する','ポンプの形が変わり、細胞外側が開きます。Na⁺との親和性が下がり、3個のNa⁺が細胞外へ離れます。'],
    ['K⁺の結合','細胞外のK⁺が2個結合する','細胞外側に開いたポンプはK⁺が結合しやすい状態です。細胞外のK⁺が2個結合します。'],
    ['脱リン酸化','ポンプが閉じ、リン酸が離れる','細胞外側が閉じ、K⁺が閉じ込められます。ポンプに結合していたリン酸基が無機リン酸（Pi）として離れます。'],
    ['K⁺の放出','K⁺を2個、細胞内へ放出する','ポンプは再び細胞内側に開きます。K⁺との親和性が下がって2個のK⁺が離れ、次のNa⁺が結合できる状態に戻ります。']
  ];
  const messages={
    na:'細胞内のNa⁺が3個未満のため停止',
    k:'細胞外のK⁺が2個未満のため停止',
    atp:'ATPの供給を待っています'
  };
  const tracks=Array.from(panel.querySelectorAll('.phaseTrack i'));
  function badge(c,what,x,y){
    c.save();c.translate(x,y);c.lineWidth=1.35;
    const phosphate=what==='P'||what==='Pi',adp=what==='ADP';
    c.fillStyle=phosphate?'#fff4a0':adp?'#f8f2ff':'#ffeca5';
    c.strokeStyle=phosphate?'#915500':adp?'#6c508a':'#ae660c';
    c.beginPath();
    if(phosphate)c.arc(0,0,11,0,Math.PI*2);
    else c.roundRect(-22,-11.7,44,23.4,7);
    c.fill();c.stroke();c.fillStyle=adp?'#513472':'#6d3704';
    c.font='bold 14px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(what,0,.3);
    c.restore();
  }
  function energy(c,i,u,hasATP){
    if(i===0&&hasATP)badge(c,'ATP',-107,107);
    if(i===1&&u<.36&&hasATP){
      const t=ease(u/.36);
      badge(c,'ATP',-107+42*t,107-22*t);
    }
    if(i===1&&u>=.36){
      const t=ease((u-.36)/.52);
      badge(c,'ADP',-66-48*t,88+20*t);
    }
    if((i===1&&u>=.36)||i===2||i===3||(i===4&&u<.57)){
      badge(c,'P',-57,63);
    }
    if(i===4&&u>=.57){
      const t=ease((u-.57)/.43);
      badge(c,'Pi',-57-43*t,63+47*t);
    }
  }
  function arrow(c,x,y,dx,dy,color){
    c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
    const len=Math.hypot(dx,dy);
    c.lineJoin=c.lineCap='round';
    for(const [col,w] of [['#ffffffea',5],[color,2.5]]){
      strand(c,[[0,0],[len,0]],col,w);
      strand(c,[[len-6,-5],[len,0],[len-6,5]],col,w);
    }
    c.restore();
  }
  function render(){
    if(!context||panel.hidden)return;
    const c=context,{w,h,phase:i,u}=pump;
    c.clearRect(-w/2,-h/2,w,h);
    membrane(c,w,'pump',pump.time,0);
    drawPump(c,pump.gate,pump.phosphorylated,pump.time);
    for(const p of pump.particles){
      if(p.bound)continue;
      if(p.flash){
        c.save();c.globalAlpha=p.flash;
        disk(c,p.x,p.y,12+(.6-p.flash)*14,'transparent',p.id==='na'?'#11844d':'#c2432c',1.65);c.restore();
      }
      drawParticle(c,p.id,p.x,p.y,0,.97);
    }
    for(const p of pump.cargo){
      if(!p.bound)continue;
      disk(c,p.x,p.y,10.5,'#ffffffcd');
      drawParticle(c,p.id,p.x,p.y,0);
    }
    if(!pump.blocked){
      if(i===0&&u<.9)arrow(c,24,98,0,-34,'#138250');
      if(i===2&&u>.23)arrow(c,24,-60,0,-36,'#138250');
      if(i===3&&u<.9)arrow(c,-23,-98,0,35,'#bb3c2c');
      if(i===5&&u>.23)arrow(c,-23,60,0,36,'#bb3c2c');
    }
    energy(c,i,u,pump.supply);
  }
  function fitPump(){
    if(panel.hidden)return;
    const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
    const h=406,w=Math.max(358,rect.width/rect.height*h);
    const initialize=!context&&pump.time===0;
    pump.setSize(w,h);
    if(initialize)pump.reset(pump.initial,pump.supply);
    context=fitCanvas(canvas,w,h);render();
  }
  function playState(){
    $('pumpRun').innerHTML=playing?
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-width="4.5" d="M8 5v14M16 5v14"/></svg>一時停止':
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 4v16l14-8Z"/></svg>再生';
  }
  function update(){
    const counts=pump.counts;
    for(const key of keys)text('current'+key[0].toUpperCase()+key.slice(1),counts[key]);
    text('used',pump.atp);text('turns',pump.cycles);
    text('exported',pump.naMoved);text('imported',pump.kMoved);
    text('pumpTimer',pump.time.toFixed(1)+' 秒');
    const i=pump.phase,blocked=pump.blocked;
    text('pumpNumber',(i+1)+' / 6');
    text('pumpStatus',messages[blocked]||(i===5&&pump.u===1?'K⁺を放出して1サイクル完了':steps[i][1]));
    $('pumpStatus').classList.toggle('waiting',!!blocked);
    $('pumpNext').disabled=!!blocked;
    if($('supply').getAttribute('aria-checked')!==String(pump.supply)){
      $('supply').setAttribute('aria-checked',String(pump.supply));
      $('supply').firstElementChild.textContent=pump.supply?'あり':'なし';
    }
    let hint='ATP 1分子で、Na⁺を3個外へ、K⁺を2個内へ運びます。';
    if(!pump.supply)hint=pump.atp>pump.cycles?'すでにATPを使ったので、今のサイクルは続きます。':'ATPがないと、Na⁺が結合してもポンプはリン酸化されません。';
    if(blocked==='na'||blocked==='k')hint='初期濃度を変えるか、「やり直す」で最初の状態に戻せます。';
    text('atpNote',hint);
    tracks.forEach((el,j)=>{el.className=j===i?'on':j<i?'past':''});
    for(const [j,button] of [...$('story').children].entries()){
      if(j===i)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
    }
  }
  function resetPump(){
    const initial={};
    keys.forEach(key=>{
      const el=$(key);
      initial[key]=Number(el.value);el.nextElementSibling.value=el.value;
    });
    pump.reset(initial,$('supply').getAttribute('aria-checked')==='true');
    previous=0;update();render();
  }
  function tick(now){
    if(!panel.hidden&&playing&&!zoom.open&&!document.hidden){
      const dt=previous?Math.min(.1,(now-previous)/1000):0;
      if(dt>=1/62||!previous){
        previous=now;
        let left=dt*Number($('pumpSpeed').value);
        const cycles=pump.cycles,stop=$('singleCycle').checked;
        while(left>1e-9){
          const delta=Math.min(1/60,left);
          pump.step(delta,stop);left-=delta;
          if(stop&&pump.cycles!==cycles){playing=false;playState();break}
        }
        render();
        if(!playing||now-updated>=80){updated=now;update()}
      }
    }else previous=0;
    requestAnimationFrame(tick);
  }
  // Still images illustrate the end of each stage independently of the
  // live run. They never consume ATP or move particles in the experiment.
  function snapshot(el,i,large){
    const w=large?360:280,h=large?284:246;
    const c=fitCanvas(el,w,h);
    membrane(c,w,'pump',0,0);
    drawPump(c,pumpGate(i,1),i>=1&&i<=3,0);
    if(i===0||i===1)for(const y of [-21,0,21])drawParticle(c,'na',-21,y,0);
    if(i===2){
      for(const [x,y] of [[-31,-90],[0,-105],[31,-90]])drawParticle(c,'na',x,y,0);
      arrow(c,-3,-39,0,-37,'#147745');
    }
    if(i===3||i===4)for(const y of [-12,12])drawParticle(c,'k',21,y,0);
    if(i===5){
      for(const x of [-17,17])drawParticle(c,'k',x,100,0);
      arrow(c,0,38,0,38,'#bd3b2e');
    }
    energy(c,i,1,true);
    if(large){
      c.save();c.fillStyle='#235d79';c.font='bold 13px system-ui,sans-serif';c.fillText('細胞外',-165,-116);
      c.fillStyle='#1b614c';c.fillText('細胞内',-165,129);c.restore();
    }
  }
  function showStill(i){
    stillPhase=(i+6)%6;
    const [name,title,body]=steps[stillPhase];
    text('pumpDetailTitle','段階図　'+name);text('stillTitle',title);text('stillInfo',body);
    text('stillIndex',(stillPhase+1)+' / 6');
    if(!zoom.open){update();zoom.showModal()}
    $('still').setAttribute('aria-label',title);
    snapshot($('still'),stillPhase,true);
  }
  function showMode(){
    const active=location.hash==='#pump';
    if(zoom.open)zoom.close();
    if(detail.open)detail.close();
    pressed($('modePassive'),!active);pressed($('modePump'),active);
    text('lessonQuestion',active?'2種類のイオンは、どちらへ何個ずつ動くだろう？':'どの物質が、細胞膜のどこを通るだろう？');
    $('passiveView').hidden=active;panel.hidden=!active;
    previous=lastTime=0;
    if(active){fitPump();update()}else fit();
  }
  function selectMode(active){
    if(active===!panel.hidden)return;
    const url=new URL(location.href);url.hash=active?'pump':'';
    history.pushState(null,'',url.href);
    showMode();
  }
  $('modePassive').onclick=()=>selectMode(false);
  $('modePump').onclick=()=>selectMode(true);
  window.addEventListener('hashchange',showMode);
  for(const key of keys)$(key).oninput=resetPump;
  $('pumpEqual').onclick=()=>{keys.forEach(key=>$(key).value='12');resetPump()};
  $('pumpDefault').onclick=()=>{keys.forEach(key=>$(key).value=$(key).defaultValue);resetPump()};
  $('pumpRun').onclick=()=>{playing=!playing;previous=0;playState();update()};
  $('pumpNext').onclick=()=>{
    playing=false;playState();pump.next();update();render();
  };
  $('pumpRestart').onclick=resetPump;
  $('supply').onclick=()=>{pump.supply=!pump.supply;update();render()};
  $('pumpZoom').onclick=()=>showStill(pump.phase);
  $('prevStill').onclick=()=>showStill(stillPhase-1);
  $('nextStill').onclick=()=>showStill(stillPhase+1);
  $('closePump').onclick=()=>zoom.close();
  zoom.onclose=()=>{previous=0};
  steps.forEach(([label],i)=>{
    const b=document.createElement('button'),el=document.createElement('canvas');
    el.setAttribute('aria-hidden','true');
    b.append(el,document.createTextNode(label));b.onclick=()=>showStill(i);
    $('story').append(b);
    new ResizeObserver(()=>{if(!panel.hidden)snapshot(el,i,false)}).observe(el);
  });
  new ResizeObserver(fitPump).observe(canvas);
  new ResizeObserver(()=>{if(zoom.open)snapshot($('still'),stillPhase,true)}).observe($('still'));
  resetPump();playState();showMode();requestAnimationFrame(tick);
})();
