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
    ['Na⁺の結合','細胞内のNa⁺が3個結合する','熱運動で細胞内側の入口に来たNa⁺が、1個ずつ結合します。Na⁺が3個そろい、ATPも結合すると、次の反応に進みます。'],
    ['リン酸化','ATPを1分子使い、ポンプが閉じる','ATPの末端のリン酸基（P）がポンプに移り、ADPが離れます。細胞内側が閉じて、Na⁺がポンプの中に閉じ込められます。'],
    ['Na⁺の放出','Na⁺を3個、細胞外へ放出する','ポンプの形が変わり、細胞外側が開きます。Na⁺との親和性が下がり、3個のNa⁺が細胞外へ離れます。'],
    ['K⁺の結合','細胞外のK⁺が2個結合する','細胞外側に開くとK⁺が結合しやすくなります。熱運動で入口に来たK⁺が1個ずつ結合し、2個そろうと次の反応に進みます。'],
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
  // The enlarged stage diagrams show single reaction snapshots. In the
  // experiment each drawn molecule corresponds to a diffusing particle.
  function stillEnergy(c,i){
    if(i===0||i===1)moleculeKey(c,i===0,-39,97,.79,true);
    if(i>=1&&i<=3)phosphate(c,-57,63);
    if(i===4)phosphate(c,-99,107,true);
  }
  function drawNucleotideParticle(c,a,atp){
    c.save();
    c.globalAlpha=a.alpha;
    c.translate(a.x,a.y);
    c.rotate(a.angle);
    moleculeKey(c,atp,36,0,.71,true);
    c.restore();
  }
  function drawEnergy(c){
    const i=pump.phase,u=pump.u;
    for(const a of pump.atps)drawNucleotideParticle(c,a,true);
    for(const a of pump.products)drawNucleotideParticle(c,a,false);
    if(pump.dock)drawNucleotideParticle(c,pump.dock,true);
    if(pump.phosphorylated){
      const t=i===1?ease((u-.36)/.19):1;
      phosphate(c,-58+t,87-24*t);
    }else if(i===4&&u>=.57){
      const t=ease((u-.57)/.43);
      phosphate(c,-57-42*t,63+44*t,true);
    }
  }
  function drawRoutes(c,w,t){
    // Clip only where a channel is present. The lipid rows otherwise continue.
    c.save();c.beginPath();c.rect(-w/2,-90,w,180);
    for(const id of ['na','k'])if(pump.active[id])c.rect(pump.channelX(id)-40,-80,80,160);
    c.clip('evenodd');membrane(c,w,'pump',t,0);c.restore();
    for(const id of ['na','k']){
      if(!pump.active[id])continue;
      c.save();c.translate(pump.channelX(id),0);
      drawProtein(c,id,1,t);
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
    drawEnergy(c);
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
      if(pump.binding&&p.entry<1){
        disk(c,p.x,p.y,13,'#ffffffd9',p.id==='na'?'#288454':'#d54d37',1.1);
      }else disk(c,p.x,p.y,10.5,'#ffffffcd');
      drawParticle(c,p.id,p.x,p.y,0);
    }
    if(!pump.blocked){
      if(i===2&&u>.23)arrow(c,24,-60,0,-36,'#138250');
      if(i===5&&u>.23)arrow(c,-23,60,0,36,'#bb3c2c');
    }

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
        if(id==='pump')button.querySelector('b').textContent=active?'ON':'OFF';
        else{
          text(id+'Presence',active?'あり':'なし');
          canvas.setAttribute('aria-label','上が細胞外、下が細胞内。中央はNa⁺を3個外へ、K⁺を2個内へ運ぶポンプ。左にNa⁺チャネル'+(pump.active.na?'あり':'なし')+'。右にK⁺チャネル'+(pump.active.k?'あり':'なし')+'。');
        }
      }
      if(id!=='pump'){
        text(id+'Down',pump.channels[id].down);text(id+'Up',pump.channels[id].up);
      }
    }
    text('pumpTimer',pump.time.toFixed(1)+' 秒');
    const i=pump.phase,blocked=pump.blocked;
    text('pumpNumber',(i+1)+' / 6');
    let status=steps[i][1];
    if(i===0)status='細胞内のNa⁺が結合　'+pump.boundCount+' / 3 個';
    if(i===3)status='細胞外のK⁺が結合　'+pump.boundCount+' / 2 個';
    if(i===1&&pump.u===0)status='ATPが結合するのを待っています';
    if(i===5&&pump.u===1)status='K⁺を放出して1サイクル完了';
    text('pumpStatus',messages[blocked]||status);
    $('pumpStatus').classList.toggle('waiting',!!blocked);
    const hasChannel=pump.active.na||pump.active.k;
    text('pumpNext',blocked?'1秒進む':'1段階進む');
    if($('supply').getAttribute('aria-checked')!==String(pump.supply)){
      $('supply').setAttribute('aria-checked',String(pump.supply));
      $('supply').firstElementChild.textContent=pump.supply?'あり':'なし';
    }
    let hint='ATPは細胞内を拡散し、ポンプの細胞内側に結合します。';
    if(!pump.supply)hint=pump.atp>pump.cycles?'すでにATPを使ったので、今のサイクルは続きます。':'ATPがないと、Na⁺が結合してもポンプはリン酸化されません。';
    if(blocked==='pump')hint=hasChannel?'ポンプはOFFです。チャネルを通るイオンの動きを観察しましょう。':'ポンプはOFFで、チャネルもありません。イオンは膜の両側で動き続けます。';
    if(blocked==='na')hint=counts.naOut+counts.naIn<3?'Na⁺が全部で3個未満です。初期濃度を上げてみよう。':pump.active.na?'Na⁺チャネルを通って細胞内に入ったNa⁺は、ポンプに結合できます。':'Na⁺チャネルを「あり」にして、細胞内のNa⁺濃度を観察しましょう。';
    if(blocked==='k')hint=counts.kOut+counts.kIn<2?'K⁺が全部で2個未満です。初期濃度を上げてみよう。':pump.active.k?'K⁺チャネルを通って細胞外に出たK⁺は、ポンプに結合できます。':'K⁺チャネルを「あり」にして、細胞外のK⁺濃度を観察しましょう。';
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
    stillEnergy(c,i);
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
  function showMode(active=location.hash==='#pump'){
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
  window.addEventListener('hashchange',()=>showMode());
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
  // Restore the selected experiment at time zero, including manually selected
  // close-ups. Random particle paths and measured counts belong to each run.
  window.MieruLesson={
    capture(){
      if(panel.hidden)return ['passive',material,kind,+$('outside').value,+$('inside').value,
        sim.open,$('speed').value,detail.open?view:'',detail.open?phase:0];
      return ['pump',...keys.map(k=>+$(k).value),pump.active.na,pump.active.pump,pump.active.k,
        pump.supply,$('singleCycle').checked,$('pumpSpeed').value,zoom.open?stillPhase:-1,
        chem.open?molecule:'',allAtoms,chem.open&&$('formula').parentElement.classList.contains('large')];
    },
    restore(state){
      if(!Array.isArray(state))return false;
      const count=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
      const validSpeed=s=>['.25','.5','1','2','4'].includes(s);
      if(state[0]==='passive'&&state.length===9){
        const [,substance,protein,outside,inside,open,speed,closeup,stage]=state;
        if(typeof substance!=='string'||!Object.hasOwn(materials,substance)||
           typeof protein!=='string'||!Object.hasOwn(proteins,protein)||
           !count(outside,30)||!count(inside,30)||typeof open!=='boolean'||
           (!open&&!isIonChannel(protein))||!validSpeed(speed)||
           !['','lipid','protein'].includes(closeup)||(closeup==='protein'&&protein==='none')||
           !count(stage,isIonChannel(protein)?1:protein==='glut'?4:0))return false;
        showMode(false);running=false;playLabel();
        material=substance;kind=protein;sim.open=open;
        $('outside').value=outside;$('inside').value=inside;$('speed').value=speed;reset();
        if(closeup){$('zoom').click();chooseView(closeup);phase=stage;drawDetail()}
        return true;
      }
      if(state[0]!=='pump'||state.length!==15)return false;
      const initial=state.slice(1,5);
      const [na,on,k,supply,once,speed,stage,formula,atomsShown,large]=state.slice(5);
      if(!initial.every(n=>count(n,24))||![na,on,k,supply,once,atomsShown,large].every(v=>typeof v==='boolean')||
         !validSpeed(speed)||!(stage===-1||count(stage,5))||!['','ATP','ADP'].includes(formula)||
         (formula&&stage!==-1)||(large&&!formula))return false;
      showMode(true);playing=false;playState();
      keys.forEach((key,i)=>{$(key).value=initial[i]});
      $('singleCycle').checked=once;$('pumpSpeed').value=speed;
      for(const [id,active] of Object.entries({na,pump:on,k}))pump.setActive(id,active);
      pump.supply=supply;update();resetPump();
      allAtoms=atomsShown;pressed($('allAtoms'),allAtoms);
      if(stage!==-1)showStill(stage);
      if(formula){$('openATP').click();compare(formula);if(large)$('enlargeATP').click()}
      return true;
    }
  };
  resetPump();playState();showMode();requestAnimationFrame(tick);
})();
