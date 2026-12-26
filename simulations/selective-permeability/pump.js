'use strict';
(()=>{
  const panel=$('pumpView'),canvas=$('pumpCanvas'),zoom=$('pumpDetail');
  const chem=$('atpDetail');
  const switches={na:$('routeNa'),pump:$('routePump'),k:$('routeK')};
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
    pump:'ポンプを止めています',
    na:'細胞内のNa⁺が3個そろうまで待機',
    k:'細胞外のK⁺が2個そろうまで待機',
    atp:'ATPの供給を待っています'
  };
  const tracks=Array.from(panel.querySelectorAll('.phaseTrack i'));
  // A small, readable molecular key in the membrane view. The enlarged
  // structure uses explicit heteroatoms, bonds and formal charges.
  function moleculeKey(c,isATP,x,y,scale,caption){
    c.save();c.translate(x,y);c.scale(scale,scale);
    const base='#654998',sugar='#127560',phosphate='#8b500c';
    function polygon(points,fill,stroke){
      c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
      c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=1.7;c.stroke();
    }
    c.lineCap=c.lineJoin='round';
    strand(c,[[-89,-3],[-78,1],[-66,1],[-62,0],[isATP?0:-11,0]],'#735734',2.4);
    polygon([[-112,-3],[-106,-13],[-94,-13],[-88,-3],[-94,7],[-106,7]],'#d9c6f5',base);
    polygon([[-94,-13],[-82,-16],[-76,-6],[-80,2],[-88,-3]],'#e4d8fc',base);
    strand(c,[[-104,-9],[-96,-9]],base,1.2);
    strand(c,[[-108,-3],[-104,3]],base,1.2);
    strand(c,[[-83,-12],[-80,-7]],base,1.2);
    strand(c,[[-80,2],[-72,1]],sugar,2.4);
    polygon([[-73,0],[-64,-7],[-55,0],[-59,10],[-69,10]],'#9ee3cd',sugar);
    for(const dx of [-68,-60])strand(c,[[dx,10],[dx,14]],sugar,1.5);
    for(const dx of [-33,-11]){
      disk(c,dx,0,2.8,'#fff7e7',phosphate,1);
    }
    c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<(isATP?3:2);i++){
      const px=-44+i*22;
      disk(c,px,0,9.2,i===2?'#ffcc4b':'#fff1b5',phosphate,1.45);
      c.fillStyle='#653803';c.font='bold 12px system-ui,sans-serif';c.fillText('P',px,.3);
    }
    if(caption){
      c.font='800 16px system-ui,sans-serif';c.lineWidth=4;c.strokeStyle='#f2fffaf5';
      c.strokeText(isATP?'ATP':'ADP',-45,20);
      c.fillStyle=isATP?'#764300':'#573a86';c.fillText(isATP?'ATP':'ADP',-45,20);
    }
    c.restore();
  }
  function phosphate(c,x,y,free=false){
    disk(c,x,y,11,free?'#fff6bc':'#ffcf56','#935b17',1.4);
    c.save();c.textAlign='center';c.textBaseline='middle';c.font='bold 14px system-ui,sans-serif';
    c.fillStyle='#5d360a';c.fillText(free?'Pi':'P',x,y);c.restore();
  }
  function energy(c,i,u,hasATP,small=false){
    const x=small?-39:-42,scale=small?.79:.93,y=small?97:106;
    if(i===0&&hasATP)moleculeKey(c,true,x,y,scale,true);
    if(i===1&&u<.36&&hasATP){
      const t=ease(u/.36);
      moleculeKey(c,true,x+(-51-x)*t,y+(88-y)*t,scale,true);
    }
    if(i===1&&u>=.36){
      const t=ease((u-.36)/.6);
      moleculeKey(c,false,-51+(x+51)*t,88+(y-88)*t,scale,true);
    }
    if(i===1&&u>=.36){
      const t=ease((u-.36)/.18);
      phosphate(c,-51-6*t,88-25*t);
    }else if(i===2||i===3||(i===4&&u<.57)){
      phosphate(c,-57,63);
    }else if(i===4&&u>=.57){
      const t=ease((u-.57)/.43);
      phosphate(c,-57-42*t,63+44*t,true);
    }
  }
  function drawRoutes(c,w,t){
    // Leave the two aqueous pores clear of lipids.
    c.save();c.beginPath();c.rect(-w/2,-90,w,180);
    for(const id of ['na','k'])c.rect(pump.channelX(id)-40,-80,80,160);
    c.clip('evenodd');membrane(c,w,'pump',t,0);c.restore();
    for(const ch of Object.values(pump.channels)){
      const {id,gate}=ch;
      c.save();c.translate(pump.channelX(id),0);
      drawProtein(c,id,gate,t);
      if(!pump.active[id]){
        strand(c,[[-12,35],[12,35]],'#fffcfa',7);
        strand(c,[[-12,35],[12,35]],'#504662',4);
      }
      c.restore();
    }
    c.save();
    if(!pump.active.pump)c.filter='saturate(25%)';
    drawPump(c,pump.gate,pump.phosphorylated,pump.active.pump?t:0);
    c.restore();
  }
  function drawPassage(c,trip){
    const {p,age,pre}=trip;
    disk(c,p.x,p.y,11.2,'#fff9');
    drawParticle(c,p.id,p.x,p.y,0,age<pre?.98:.88);
    if(age>=pre&&age<=pre+.76){
      const y=p.y-p.side*14,ink=p.id==='na'?'#0d8249':'#be3925';
      const mark=[[p.x-5,y+p.side*4],[p.x,y],[p.x+5,y+p.side*4]];
      strand(c,mark,'white',4.2);strand(c,mark,ink,2.3);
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
    drawRoutes(c,w,pump.time);
    for(const p of pump.particles){
      if(p.bound||p.trip)continue;
      if(p.flash){
        c.save();c.globalAlpha=p.flash;
        disk(c,p.x,p.y,12+(.6-p.flash)*14,'transparent',p.id==='na'?'#11844d':'#c2432c',1.65);c.restore();
      }
      drawParticle(c,p.id,p.x,p.y,0,.97);
    }
    for(const ch of Object.values(pump.channels))if(ch.trip)drawPassage(c,ch.trip);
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
    const ratio=rect.width/rect.height,w=Math.max(520,ratio*438),h=w/ratio;
    const initialize=(!context||pump.w!==w)&&pump.time===0;
    pump.setSize(w,h);
    if(initialize)pump.reset(pump.initial,pump.supply,pump.active);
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
    for(const [id,button] of Object.entries(switches)){
      const active=pump.active[id];
      if(button.getAttribute('aria-checked')!==String(active)){
        button.setAttribute('aria-checked',String(active));
        button.querySelector('b').textContent=active?'ON':'OFF';
      }
      if(id!=='pump'){
        text(id+'Down',pump.channels[id].down);text(id+'Up',pump.channels[id].up);
      }
    }
    text('pumpTimer',pump.time.toFixed(1)+' 秒');
    const i=pump.phase,blocked=pump.blocked;
    text('pumpNumber',(i+1)+' / 6');
    text('pumpStatus',messages[blocked]||(i===5&&pump.u===1?'K⁺を放出して1サイクル完了':steps[i][1]));
    $('pumpStatus').classList.toggle('waiting',!!blocked);
    const channelsOpen=pump.active.na||pump.active.k;
    $('pumpNext').disabled=!!blocked&&!channelsOpen;
    text('pumpNext',blocked&&channelsOpen?'1秒進む':'1段階進む');
    if($('supply').getAttribute('aria-checked')!==String(pump.supply)){
      $('supply').setAttribute('aria-checked',String(pump.supply));
      $('supply').firstElementChild.textContent=pump.supply?'あり':'なし';
    }
    let hint='ATP 1分子で、Na⁺を3個外へ、K⁺を2個内へ運びます。';
    if(!pump.supply)hint=pump.atp>pump.cycles?'すでにATPを使ったので、今のサイクルは続きます。':'ATPがないと、Na⁺が結合してもポンプはリン酸化されません。';
    if(blocked==='pump')hint=channelsOpen?'ポンプはOFFです。チャネルを通るイオンの動きを観察しましょう。':'3つの経路がすべてOFFです。イオンは膜の両側で動き続けます。';
    if(blocked==='na')hint=counts.naOut+counts.naIn<3?'Na⁺が全部で3個未満です。初期濃度を上げてみよう。':'Na⁺チャネルから細胞内にNa⁺が入ると、ポンプは再び結合できます。';
    if(blocked==='k')hint=counts.kOut+counts.kIn<2?'K⁺が全部で2個未満です。初期濃度を上げてみよう。':'K⁺チャネルから細胞外にK⁺が出ると、ポンプは再び結合できます。';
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
    const active={};
    for(const [id,button] of Object.entries(switches))active[id]=button.getAttribute('aria-checked')==='true';
    pump.reset(initial,$('supply').getAttribute('aria-checked')==='true',active);
    previous=0;update();render();
  }
  function tick(now){
    if(!panel.hidden&&playing&&!zoom.open&&!chem.open&&!document.hidden){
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
    energy(c,i,1,true,true);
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
  let molecule='ATP',allAtoms=true;
  function drawFormula(){
    if(!chem.open)return;
    const el=$('formula');
    const box=el.getBoundingClientRect();
    const scale=Math.min(3,Math.max(2,window.devicePixelRatio||1));
    el.width=Math.round(box.width*scale);el.height=Math.round(box.height*scale);
    const c=el.getContext('2d');c.setTransform(el.width/760,0,0,el.height/440,0,0);
    drawNucleotide(c,molecule,allAtoms);
    const description=allAtoms?'炭素や水素を含め、すべての原子とその結合を示しています。':'炭素とそれに結合する水素の一部を省いた構造式です。';
    text('formulaNote',description+' Mg²⁺との結合を省き、ATP⁴⁻とADP³⁻を示しています。');
  }
  function compare(kind){
    const atp=kind==='ATP';
    molecule=kind;
    pressed($('seeATP'),atp);pressed($('seeADP'),!atp);
    $('formula').setAttribute('aria-label',atp?'ATPの構造式。リボースに近い方からα、β、γの3個のリン酸基とアデニン。':'ADPの構造式。アデニン、リボースとα、βの2個のリン酸基。');
    text('nucleotideName',atp?'ATP　アデノシン三リン酸':'ADP　アデノシン二リン酸');
    text('nucleotideInfo',atp?'アデニンとリボースが結合したアデノシンに、3個のリン酸基がついています。黄色で示した末端のγリン酸基がポンプに移ります。':'末端のγリン酸基がポンプに移ると、αとβの2個のリン酸基をもつADPが残り、ポンプから離れます。');
    drawFormula();
  }
  $('openATP').onclick=()=>{
    update();chem.showModal();
    $('formula').parentElement.classList.remove('large');
    pressed($('enlargeATP'),false);text('enlargeATP','拡大');
    compare('ATP');
  };
  $('seeATP').onclick=()=>compare('ATP');
  $('seeADP').onclick=()=>compare('ADP');
  $('allAtoms').onclick=()=>{
    allAtoms=!allAtoms;pressed($('allAtoms'),allAtoms);drawFormula();
  };
  $('enlargeATP').onclick=()=>{
    const box=$('formula').parentElement;
    const expanded=box.classList.toggle('large');
    pressed($('enlargeATP'),expanded);text('enlargeATP',expanded?'縮小':'拡大');
    box.scrollLeft=0;drawFormula();
  };
  $('closeATP').onclick=()=>chem.close();
  chem.onclose=()=>{previous=0};
  new ResizeObserver(drawFormula).observe($('formula'));
  const icon=$('atpIcon');icon.width=332;icon.height=128;
  const ic=icon.getContext('2d');ic.scale(2.6,2.6);moleculeKey(ic,true,115,25,1,false);
  function showMode(){
    const active=location.hash==='#pump';
    if(zoom.open)zoom.close();
    if(chem.open)chem.close();
    if(detail.open)detail.close();
    pressed($('modePassive'),!active);pressed($('modePump'),active);
    text('lessonQuestion',active?'ポンプとチャネルで、イオンの動く向きはどう変わる？':'どの物質が、細胞膜のどこを通るだろう？');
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
    playing=false;playState();
    if(pump.blocked){
      for(let j=0;j<60;j++)pump.step(1/60);
    }else pump.next();
    update();render();
  };
  for(const [id,button] of Object.entries(switches)){
    button.onclick=()=>{
      pump.setActive(id,!pump.active[id]);
      if(id!=='pump'&&!playing)pump.channels[id].gate=Number(pump.active[id]);
      update();render();
    };
  }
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
