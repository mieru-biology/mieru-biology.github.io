(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const scene=$('scene'),ctx=scene.getContext('2d'), player=$('player');
  const shape=enzymeSurfaces(), steps=[...document.querySelectorAll('.steps button')];
  const rates=[...document.querySelectorAll('[data-rate]')];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI,min,max}=Math;
  const clamp=(v,l=0,r=1)=>min(r,max(l,v));
  const smooth=(a,b,v)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)};
  const lerp=(a,b,t)=>a+(b-a)*t;
  const modes=['basic','denaturation','lock','induced'];
  const denaturing=()=>mode==='denaturation';
  const matching=['近づく','結合','反応','離れる'];
  const unreactive=['近づく','合わない','反応なし','離れる'];
  let t=0,cycles=0,rate=1,running=!motion.matches,mode='basic';
  let other=location.hash==='#specificity', elapsed=0;
  let alternate=other,change=null;
  const duration=()=>cooling()?27:denaturing()?16:other?8:12;
  const countNow=()=>cycles+(!other && t>=9.9 ? 1 : 0);
  let w=1,h=1,scale=1,cy=0,dpr=1,frame=0,previous=0,lastStatus='';
  const bubbles=Array.from({length:105},(_,i)=>[
    (i*.61803399+.098)%1, (i*.37297+.81)%1, .5+3*(.5+.5*cos(i*1.19))**2, i*4.2
  ]);
  function drawWater(time) {
    ctx.save();
    for(const [u,v,r,k] of bubbles) {
      const x=u*w+sin(time*.51+k)*6, y=v*h+cos(time*.36+k)*6;
      ctx.beginPath();
      ctx.arc(x,y,r,0,PI*2);
      ctx.fillStyle=k%5<2 ? 'rgba(255,255,255,.68)' : 'rgba(54,158,164,.11)';
      ctx.fill();
    }
    ctx.restore();
  }
  function stroke(points,color,width,dash=[]) {
    ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;
    ctx.setLineDash(dash);ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
    for(const [i,p] of points.entries()) i===0 ? ctx.moveTo(...p) : ctx.lineTo(...p);
    ctx.stroke();ctx.restore();
  }
  function radiusArrow(x,y,dx) {
    const p=[[x,y],[x+dx,y],[x+dx-Math.sign(dx)*9,y-7],[x+dx,y],[x+dx-Math.sign(dx)*9,y+7]];
    stroke(p,'#fff',8);stroke(p,'#075f55',4);
  }
  function reference(initial,fit) {
    shape.reference(ctx,initial);
    if(fit>.25 && t<8.66) {
      ctx.save();ctx.globalAlpha=smooth(.25,.86,fit)*(1-smooth(7.75,8.45,t));
      for(const s of [-1,1]) radiusArrow(s*139,-56,-s*41);
      ctx.restore();
    }
  }
  function half(which,x,y,a,c=ctx) {
    c.save();c.translate(x,y);c.rotate(a);shape[which](c);c.restore();
  }
  function substrate(x,y,a,split=0,c=ctx) {
    c.save();c.translate(x,y);c.rotate(a);
    if(split<1) {
      const radius=5*(1-split);
      c.fillStyle='#b85523';c.fillRect(-19,-radius,38,2*radius);
    }
    const dx=49+4*split;
    for(const s of [-1,1])half('unit',s*dx,-11*split,0,c);
    c.restore();
  }
  // One trajectory spans the end of the previous encounter and the
  // beginning of this one. The incoming molecule crosses the top edge.
  const lead=1.9;
  function entry(wrong,age){
    const q=smooth(-lead,0,age);
    const narrow=w/scale<700;
    // On phones the gauge shifts the scene right. Enter through the
    // gap between the temperature badge and the labels switch.
    const shift=denaturing()&&w<445&&(exposure==='heat'||cooling()) ?
      min(35,.15*w)/scale*(1-smooth(.46,1,q)):0;
    return {kind:wrong?'other':'substrate',
      x:lerp(0,wrong?-13:-12,q)+8*sin(PI*q)-shift,
      y:lerp(-cy/scale-105,wrong?-112:-111,q),
      a:lerp(narrow?-1.5:-.38,wrong?-.13:.12,smooth(.23,1,q))};
  }
  function approach(wrong,time){
    const q=smooth(0,wrong?2.12:3,time),p=1-q;
    const start=entry(wrong,0);
    if(wrong)return {kind:'other',x:(start.x+7*sin(3*time))*p+4*sin(2.8*time)*q,
      y:-112+77.7*q-5*sin(2.7*(time-2.16))**2*q,
      a:start.a*p+.045*sin(4*time)*q};
    return {kind:'substrate',x:p*(start.x+sin(time*2.2)*8)+10*sin(q*PI),
      y:1+p*(-112+sin(time*2.6)*3.5+sin(time*7)*.8),
      a:p*(start.a+.12*sin(2.6*time)),split:smooth(6.05,6.58,time)};
  }
  function paintOne(o){
    if(o.kind==='substrate')substrate(o.x,o.y,o.a,o.split);
    else half(o.kind,o.x,o.y,o.a);
  }
  function products(time){
    // Start at the exact two centres used by substrate(...,1). Lift the
    // fragments clear of the pocket and separate them before the next arrival.
    const up=smooth(8.9,10.42,time),apart=smooth(9.47,11.14,time);
    const out=smooth(10.35,12,time),edge=w/(2*scale)+55;
    const span=53+110*apart+(edge-163)*out;
    return [-1,1].map(s=>({kind:'unit',x:s*span,
      y:-10-(91-s*7)*up+(96+s*18)*out,
      a:s*(.88*apart+.39*out)}));
  }
  function rejected(time){
    const u=smooth(5.2,6.69,time),v=smooth(5.72,8,time);
    const o=approach(true,time);
    o.x=lerp(o.x,w/(2*scale)+104,v);
    o.y-=83*u-123*v*v;
    o.a+=.65*v;
    return o;
  }
  function encounter(wrong,time,alternating){
    const length=wrong?8:12;
    const pieces=wrong?[rejected(time)]:time<8.9?[approach(false,time)]:products(time);
    if(time>=length-lead)pieces.push(entry(!wrong&&alternating,time-length));
    return pieces;
  }
  function cleavage(time=t){
    if(time<6||time>=7.2)return;
    const pulse=sin(PI*(time-6)/1.2), y=1-11*smooth(6.05,6.58,time);
    for(const s of [-1,1]){
      const points=[[0,y+s*8],[0,y+s*(8+10*pulse)]];
      stroke(points,'#fffae6',5*pulse);
      stroke(points,'#ac551c',2.4*pulse);
    }
  }
  // Selecting a different molecule while it is on screen also moves the
  // old one out of the field. Pausing preserves this brief transition.
  const shiftTime=1.82;
  function transitionPieces(){
    const {was,at,pairMode,age,to:other}=change;
    const list=encounter(was,at,pairMode);
    const oldCount=!was&&at>=8.9?2:1;
    const exit=smooth(0,shiftTime,age),lift=smooth(0,.72,age);
    const out=smooth(.34,shiftTime,age);
    const incoming=list.length>oldCount?list.pop():null;
    const edge=w/(2*scale)+108;
    for(const m of list){
      const sign=m.kind==='unit'&&m.x<0?-1:1;
      m.x=lerp(m.x,sign*edge,out);
      m.y=lerp(m.y,min(m.y,-106),lift)+36*out;
      m.a+=sign*.32*out;
    }
    if(incoming&&incoming.kind===(other?'other':'substrate')){
      const next=entry(other,0);
      for(const key of ['x','y','a'])incoming[key]=lerp(incoming[key],next[key],exit);
      list.push(incoming);
    }else{
      if(incoming){incoming.y=lerp(incoming.y,-cy/scale-109,exit);list.push(incoming)}
      list.push(entry(other,lead*(clamp((age-.41)/(shiftTime-.41))-1)));
    }
    return list;
  }
  function moleculeIcons() {
    for(const id of ['substrate','other']) {
      const c=$(id).querySelector('canvas').getContext('2d');
      c.save();c.translate(40,25);c.scale(.41,.41);
      if(id==='substrate')substrate(0,0,0,0,c);
      else shape.other(c);
      c.restore();
    }
  }
  function textAt(label,x,y,color,align='center',size=1) {
    const fontSize=clamp(19*scale,13,23)*size/scale;
    ctx.save();
    ctx.font='bold '+fontSize+'px system-ui, "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
    ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineJoin='round';
    ctx.lineWidth=4/scale;ctx.strokeStyle='rgba(246,255,255,.9)';ctx.strokeText(label,x,y);
    ctx.fillStyle=color;ctx.fillText(label,x,y);ctx.restore();
  }
  function leader(points,color) {
    const [x,y]=points[0];
    stroke(points,'rgba(255,255,255,.8)',3.8/scale);
    stroke(points,color,1.45/scale);
    ctx.save();ctx.beginPath();ctx.arc(x,y,3.6/scale,0,2*PI);
    ctx.fillStyle=color;ctx.fill();ctx.lineWidth=1.4/scale;ctx.strokeStyle='white';ctx.stroke();ctx.restore();
  }
  function annotate(pos) {
    const ink='#235e3d', amber='#923e10', a=min(239,w*.5/scale-10/scale);
    const compact=w/scale<670;
    const pad=compact?6/scale:9;
    const eX=compact?a-37/scale:min(231,w*.33/scale);
    if(other || t<3 || t>=6.58) {
      leader([[-95,98],[-157,143],[-eX,143]],ink);
      textAt('酵素',-eX-pad,142,ink,'right');
    }
    if(other) {
      if(t<5.83){
        const x=compact?a-62/scale:min(227,w*.31/scale);
        leader([[76,45],[119,-57],[x,-57]],ink);
        textAt('活性部位',x+pad,-58,ink,'left');
      }
      if(t<6.17) {
        const violet='#60358c',ty=min(-76,pos.y-10);
        const tx=compact?min(137,a-67/scale):212;
        const px=pos.x-29*cos(pos.a)+9*sin(pos.a);
        const py=pos.y-29*sin(pos.a)-9*cos(pos.a);
        leader([[px,py],[px-32,ty],[-tx,ty]],violet);
        textAt('別の分子',-tx-pad,ty-1,violet,'right');
      }
      return;
    }
    if(t<3) {
      const x=compact?a-62/scale:min(227,w*.31/scale);
      leader([[76,45],[119,-53],[x,-53]],ink);
      textAt('活性部位',x+pad,-54,ink,'left');
      const title=cycles>0?'次の基質':'基質';
      const target=compact?min(137,a-(title.length*14+10)/scale):212;
      const ty=min(-58,pos.y-7);
      leader([[pos.x-46,pos.y-7],[-112,ty],[-target,ty]],amber);
      textAt(title,-target-pad,ty-1,amber,'right');
    } else if(t<6.58) {
      // Label the whole complex, with one endpoint on each molecule.
      leader([[-49,-10],[-49,-63],[0,-82]],ink);
      leader([[121,-3],[121,-63],[0,-82]],ink);
      textAt('酵素基質複合体',0,-108,ink,'center',1.16);
    } else if(t<10.33) {
      const {lx=-53,ly=-10,rx=53,ry=-10}=pos;
      const ty=min(-90,ly-24);
      const out=smooth(9.47,10.3,t);
      for(const [x,y,s] of [[lx,ly,-1],[rx,ry,1]]) {
        leader([[x-s*6,y-12],[s*lerp(14,47,out),ty+21]],amber);
      }
      textAt('生成物',0,ty,amber,'center',1.06);
    }
  }
  const conditions={coldChoice:'低温',heat:'高温',acid:'強い酸性',base:'強いアルカリ性'};
  let exposure='heat';
  const cooling=()=>denaturing()&&exposure==='coldChoice';
  const coldLabels=['最適温度','低温','戻した後'];
  const coldTimes=[8.25,16.5,26.25];
  const tallyIds=['beforeCount','coldCount','afterCount'];
  const coldStage=()=>min(2,Math.floor(t/9));
  // Each strip covers exactly 9 s of animation time. These turnover counts
  // illustrate a reversible change in rate, not measured kinetic constants.
  function turnoverClock(){
    const stage=coldStage(),progress=t-9*stage;
    const phase=progress*(stage===1?1:2)/9;
    return {stage,age:12*(phase%1),done:Math.floor(phase)+(phase%1>=9.9/12?1:0)};
  }
  function configureExperiment(){
    const cold=cooling(),temp=cold||(denaturing()&&exposure==='heat');
    player.classList.toggle('thermal',temp);
    player.classList.toggle('cooling',cold);
    $('thermometer').hidden=$('tempNote').hidden=!temp;
    $('tallyTitle').hidden=$('coldInfo').hidden=!cold;
    $('denInfo').hidden=!denaturing()||cold;
    $('labelText').textContent=cold||mode==='basic'?'名称を表示':denaturing()?'元の形を表示':'結合前の輪郭';
    $('seek').setAttribute('aria-label',cold?'温度と反応速度の場面を選ぶ':denaturing()?'変性と失活の場面を選ぶ':'分子が近づいてから離れるまでの場面を選ぶ');
    steps[3].hidden=cold;
    for(const b of steps){b.removeAttribute('aria-label');b.removeAttribute('aria-current')}
    for(const id of Object.keys(conditions))$(id).setAttribute('aria-pressed',String(id===exposure));
    lastStatus='';resize();sync();
  }
  function temperature(){
    if($('thermometer').hidden)return;
    const level=cooling()?smooth(18,19.05,t)-smooth(9,10.05,t):smooth(6,7.05,t);
    const levelY=+(88-58*level).toFixed(2);
    const path='M20 168V'+levelY;
    const column=$('mercury');
    if(column.getAttribute('d')!==path)column.setAttribute('d',path);
    const state=level<-.45?'low':level>.45?'high':'optimal';
    const meter=$('thermometer');
    if(meter.className!==state){
      meter.className=state;
      meter.setAttribute('aria-label','温度計　'+({low:'低温',high:'高温',optimal:'最適温度'})[state]);
    }
  }
  function workingEnzyme(age,labels){
    const pieces=encounter(false,age,false);
    for(const item of pieces)paintOne(item);
    cleavage(age);
    if(!labels)return;
    if(age>1.7&&age<3.1)textAt('基質',0,-140,'#98451b');
    if(age>=3.1&&age<6.1)textAt('酵素基質複合体',0,-94,'#1f6047');
    if(age>=6.65&&age<9.55)textAt('生成物',0,-96,'#98451b');
  }
  function syncCooling(){
    const {stage,done}=turnoverClock();
    const key=['cold',stage,done,t>=27,$('labels').checked].join('/');
    if(lastStatus!==key){
      lastStatus=key;
      const counts=[stage>0?2:done,stage>1?1:stage===1?done:0,stage===2?done:0];
      $('count').textContent=counts.reduce((a,b)=>a+b,0);
      const title=['最適温度','低温','最適温度'][stage];
      $('condition').textContent=title;
      $('condition').className=stage===1?'changed coldChoice':'';
      $('play').querySelector('span').textContent=t>=27?'もう一度':running?'一時停止':'再生';
      const parts=[
        ['最適温度では、','基質が次々と分解されます。'],
        ['低温では酵素が<strong>変性せず</strong>、','反応がゆっくり進みます。'],
        ['最適温度に戻すと、','同じ酵素が<strong>再び活発に働きます。</strong>']
      ][stage];
      $('caption').innerHTML='<span><span>'+parts.join('</span><span>')+'</span></span>';
      const report=counts.slice(0,stage+1).map((n,j)=>coldLabels[j]+'で'+n+'回').join('、');
      $('seek').setAttribute('aria-valuetext',(stage+1)+' '+coldLabels[stage]+'、反応'+done+'回');
      scene.setAttribute('aria-label',parts.join('').replace(/<\/?strong>/g,'')+' 反応回数は'+report+'。');
      tallyIds.forEach((id,j)=>{
        const button=steps[j];
        $(id).textContent=counts[j];
        $(id).parentElement.classList.toggle('pending',j>stage);
        button.lastChild.textContent=coldLabels[j];
        button.setAttribute('aria-label',(j+1)+' '+coldLabels[j]+(j<=stage?'、反応'+counts[j]+'回':''));
        if(j===stage)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
      });
    }
    $('seek').value=Math.round(t/27*1200);
    $('seek').style.setProperty('--progress',t/27*100+'%');
    paint();
  }

  const denLabels=['反応する','変性','合わない','失活'];
  const denTimes=[2.1,9.2,11.8,16];
  const denStep=()=>t<6?0:t<9.5?1:t<12.8?2:3;
  function paintDenaturation(){
    temperature();
    if(cooling()){
      shape.enzyme(ctx,0);
      workingEnzyme(turnoverClock().age,$('labels').checked);
      return;
    }
    // First follow a complete, productive encounter, including the arrival
    // of a second substrate. Keep this same second molecule intact.
    const changeShape=smooth(6.38,9.05,t);
    shape.enzyme(ctx,-changeShape);
    if(t<6){
      workingEnzyme(t*2,true);
      return;
    }
    if($('labels').checked&&changeShape>0){
      ctx.save();ctx.globalAlpha=smooth(.05,.67,changeShape)*.82;
      shape.reference(ctx,0,true);ctx.restore();
    }
    const start=entry(false,0);
    const approach=smooth(9.45,11.33,t);
    const away=smooth(12.68,15.8,t);
    const x=lerp(start.x,0,approach)-77*away-4*sin(PI*approach);
    const y=lerp(start.y,-30,approach)-76*away-3*sin(PI*away);
    const angle=lerp(start.a,0,approach)-.22*away;
    substrate(x,y,angle);
    // The red mark is in the gap between the (intact) substrate and
    // the distorted pocket. It marks the failed binding attempt.
    const refusal=smooth(11.29,11.58,t);
    if(refusal>0){
      const r=(8+2/scale)*refusal;
      for(const sign of [1,-1]){
        const points=[[43-r,20-sign*r],[43+r,20+sign*r]];
        stroke(points,'#fff',5/scale);
        stroke(points,'#bd4024',2.8/scale);
      }
    }
    if(t>=8.5){
      const xEnd=36-2*clamp(19*scale,13,23)/scale-7/scale;
      leader([[-50,78],[-34,112],[xEnd,112]],'#226442');
      textAt('活性部位',36,112,'#175537','center',.98);
    }
    textAt('基質',x+122,y-18,'#98451b','left');
  }
  function denCaption(){
    if(t<3.1)return ['適した条件では、','基質が活性部位に結合します。'];
    if(t<6)return ['基質が分かれて、','2つの生成物ができます。'];
    if(t<9.5)return [conditions[exposure]+'で酵素の立体構造が変わります。','これが<strong>変性</strong>です。'];
    if(t<12.8)return ['活性部位の形が変わり、','同じ種類の基質が結合できません。'];
    return ['酵素が働きを失いました。','これを<strong>失活</strong>といいます。'];
  }
  function syncDenaturation(){
    if(cooling()){syncCooling();return}
    const step=denStep(),caption=denCaption(),active=t<6;
    const key=[mode,exposure,step,caption[0],t>=16,$('labels').checked].join('/');
    if(lastStatus!==key){
      lastStatus=key;
      const name=active?(exposure==='heat'?'最適温度':'適した条件'):conditions[exposure];
      $('condition').textContent=name;
      $('play').querySelector('span').textContent=t>=16?'もう一度':running?'一時停止':'再生';
      $('condition').className=active?'':'changed '+exposure;
      $('caption').innerHTML='<span><span>'+caption.join('</span><span>')+'</span></span>';
      const phrase=caption.join('').replace(/<\/?strong>/g,'');
      $('seek').setAttribute('aria-valuetext',(step+1)+' '+denLabels[step]+'、'+phrase);
      scene.setAttribute('aria-label',name+'。'+phrase+(!active&&$('labels').checked?' 点線は変性前の酵素の形です。':''));
      steps.forEach((b,i)=>{
        b.lastChild.textContent=denLabels[i];
        if(i===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
      });
    }
    $('count').textContent=t>=4.95?1:0;
    $('seek').value=Math.round(t/16*1200);
    $('seek').style.setProperty('--progress',t/16*100+'%');
    paint();
  }
  for(const id of Object.keys(conditions))$(id).onclick=()=>{
    if(!denaturing())return;
    exposure=id;
    // The same starting frame lets students compare the three conditions.
    if(typeof history!=='undefined'&&(!location.search||!location.search.includes('mb='))){
      history.replaceState(history.state,'',cooling()?'#cold':'#denaturation');
    }
    t=0;configureExperiment();run(!motion.matches);
  };
  function paint() {
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    drawWater(elapsed+t);
    ctx.save();
    ctx.translate(w/2,cy);ctx.scale(scale,scale);
    if(denaturing()){
      paintDenaturation();ctx.restore();return;
    }
    const initial=mode==='induced'?1:0;
    const fitAt=q=>smooth(3,4.52,q)*(1-smooth(8.66,9.80,q));
    const fit=change?(!change.was?fitAt(change.at)*(1-smooth(0,.68,change.age)):0):other?0:fitAt(t);
    shape.enzyme(ctx,initial*(1-fit));
    const pieces=change?transitionPieces():encounter(other,t,alternate);
    for(const item of pieces)paintOne(item);
    if(!change&&!other)cleavage();
    if($('labels').checked) {
      if(mode!=='basic')reference(initial,mode==='induced'&&!change?fit:0);
      else if(!change){
        const [left,right]=pieces;
        annotate(!other&&t>=8.9?{lx:left.x,ly:left.y,rx:right.x,ry:right.y}:left);
      }
    }
    ctx.restore();
  }
  const descriptions={
    basic:[
      '酵素が作用する物質を<strong>基質</strong>といいます。',
      '基質が活性部位に結合し、<strong>酵素基質複合体</strong>ができます。',
      '酵素の働きで、基質が<strong>2つの生成物</strong>に分かれます。',
      '生成物が離れると、<strong>同じ酵素</strong>が次の基質に作用できます。'
    ],
    lock:[
      '活性部位は、<strong>結合する前から</strong>基質に合う形です。',
      '活性部位の形は<strong>変わらず</strong>、基質がぴったりはまります。',
      '基質が反応して、<strong>2つの生成物</strong>に分かれます。',
      '生成物が離れても、<strong>活性部位の形</strong>は変わりません。'
    ],
    induced:[
      '<strong>結合する前</strong>の活性部位の形に注目しよう。',
      '基質の結合に伴って、<strong>活性部位の形が変わります。</strong>',
      '反応しやすい配置になり、基質が<strong>2つの生成物</strong>に分かれます。',
      '生成物が離れると、<strong>酵素の形が元に戻ります。</strong>'
    ]
  };
  const mismatch=[
    '同じ酵素に、<strong>別の分子</strong>が近づきます。',
    '紫色の分子の突起が<strong>活性部位に合いません。</strong>',
    'この分子は<strong>分解されません。</strong>',
    '分子は<strong>そのまま離れます。</strong><span>反応回数も増えません。</span>'
  ];
  function sync() {
    if(denaturing()){syncDenaturation();return}
    const progress=clamp(t/duration()), step=min(3,Math.floor(progress*4)), count=countNow();
    const key=[mode,other,step,count,cycles,alternate,!!change].join('-');
    if(key!==lastStatus) {
      lastStatus=key;
      $('count').textContent=count;
      $('count').parentElement.setAttribute('aria-label','反応回数 '+count+'回');
      const labels=other ? unreactive : matching;
      $('substrate').setAttribute('aria-pressed',String(!other));
      $('other').setAttribute('aria-pressed',String(other));
      player.classList.toggle('other',other);
      let caption=(other ? mismatch : descriptions[mode])[step];
      if(!other&&!step&&cycles>0)caption='<strong>同じ酵素</strong>に、次の基質が近づきます。';
      if(!other&&step===3&&alternate&&mode==='basic')caption='生成物が離れると、<strong>同じ酵素</strong>に別の分子が近づきます。';
      if(other && mode==='lock' && step===2)caption='鍵穴に合わない鍵のように、<strong>この分子は結合できません。</strong>';
      if(other && mode==='induced' && step===2)caption='酵素はこの分子を包み込まず、<strong>反応は起こりません。</strong>';
      if(change)caption=other?'同じ酵素に、別の分子が近づきます。':'同じ酵素に、基質が近づきます。';
      $('caption').innerHTML='<span><span>'+caption.replace('、','、</span><span>')+'</span></span>';
      steps.forEach((b,i)=>{
        b.lastChild.textContent=labels[i];
        if(i===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
      });
      $('seek').setAttribute('aria-valuetext',(step+1)+' '+labels[step]+'、'+$('caption').textContent);
      scene.setAttribute('aria-label',$('modeName').textContent+'。'+
        (other?'紫色の分子は形が合わず、結合も分解もされずに離れます。':
         'オレンジ色の基質が薄緑色の酵素に結合し、2つの生成物に分かれて離れます。')+
        (mode!=='basic' && $('labels').checked?'点線は結合前の活性部位の輪郭です。':''));
    }
    $('seek').value=Math.round(progress*1200);
    $('seek').style.setProperty('--progress',progress*100+'%');
    paint();
  }
  function resize() {
    w=scene.clientWidth;h=scene.clientHeight;
    if(!w || !h)return;
    dpr=min(2.5,window.devicePixelRatio||1);
    scene.width=Math.round(w*dpr);scene.height=Math.round(h*dpr);
    const top=w<650?47:5;
    const bottom=$('caption').offsetHeight;
    const available=max(10,h-top-bottom);
    scale=min(available/364,w/546);
    cy=top+available/2-17*scale;
    paint();
  }
  function setView(event,hash=location.hash.slice(1)) {
    // Earlier classroom bookmarks opened a side-by-side layout.
    const before=denaturing();
    mode=hash==='cold'?'denaturation':modes.includes(hash)?hash:(hash==='compare'?'lock':'basic');
    if(hash==='cold')exposure='coldChoice';
    else if(hash==='denaturation'&&event!==null)exposure='heat';
    const den=denaturing();
    if(den!==before||(den&&event)){
      cycles=0;elapsed=0;other=false;alternate=false;change=null;t=0;
      run(!motion.matches);
    }
    player.classList.toggle('denaturing',den);
    for(const id of ['counter','moleculeChoices','specificityInfo','usualNotes','usualExample','usualFine'])$(id).hidden=den;
    for(const id of ['condition','exposures'])$(id).hidden=!den;
    if(hash==='specificity' && !other)selectMolecule(true,false);
    for(const tab of modes) {
      const link=$(tab+'Link');
      if(tab===mode)link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
      if(tab!=='denaturation')document.querySelector('.'+tab+'Notes').hidden=tab!==mode;
    }
    $('modeName').textContent=$(mode+'Link').textContent;
    $('activation').hidden=den||mode==='basic';
    $('labels').checked=true;
    configureExperiment();
  }
  function selectMolecule(isOther,animate=true) {
    if(isOther===other&&alternate===isOther&&!change){
      if(animate)run(true);
      return;
    }
    // The orange choice repeats catalytic turnovers. Choosing purple starts
    // the original alternating comparison, beginning with the mismatch.
    if(animate){
      // Keep the path in progress even on rapid repeated taps. The most
      // recent choice takes over once the incoming molecule is in place.
      if(!change&&(other!==isOther||t>duration()-lead)){
        change={was:other,at:t,pairMode:alternate,age:0,to:isOther};
        cycles=countNow();elapsed+=t;t=0;
      }
      other=isOther;
    }else{
      change=null;cycles=countNow();elapsed+=t;
      other=isOther;t=0;
    }
    alternate=isOther;
    sync();
    if(animate)run(true);
  }
  function loop(now) {
    if(!running || document.hidden)return;
    let dt=previous?min(100,now-previous)*rate/1000:0;
    previous=now;
    if(change){
      const amount=min(dt,shiftTime-change.age);
      change.age+=amount;elapsed+=amount;dt-=amount;
      if(change.age>=shiftTime-1e-8){
        change=change.to===other?null:{was:change.to,at:0,pairMode:false,age:dt,to:other};
        if(change){elapsed+=dt;dt=0;}
      }
    }
    t+=dt;
    if(denaturing()&&t>=duration()-1e-8){
      t=duration();run(false);sync();return;
    }
    if(t>=duration()){
      const length=duration();
      cycles=countNow();elapsed+=length;t-=length;
      other=alternate&&!other;
    }
    sync();frame=requestAnimationFrame(loop);
  }
  function schedule() {
    cancelAnimationFrame(frame);previous=0;
    if(running&&!document.hidden)frame=requestAnimationFrame(loop);
  }
  function run(on) {
    if(on&&denaturing()&&t>=duration()){t=0;sync()}
    running=on;
    $('play').querySelector('path').setAttribute('d',on?'M5 3H8V17H5ZM12 3H15V17H12Z':'M5 3 17 10 5 17Z');
    $('play').querySelector('span').textContent=on?'一時停止':denaturing()&&t>=duration()?'もう一度':'再生';
    $('caption').setAttribute('aria-live',on?'off':'polite');
    schedule();
  }
  function seek(v) {
    if(running)run(false);
    change=null;t=v;sync();
  }
  $('play').onclick=()=>run(!running);
  $('reset').onclick=()=>{cycles=0;elapsed=0;other=false;alternate=false;seek(0);};
  $('substrate').onclick=()=>selectMolecule(false);
  $('other').onclick=()=>selectMolecule(true);
  $('labels').onchange=()=>{lastStatus='';sync();};
  $('seek').oninput=e=>seek(Number(e.target.value)*duration()/1200);
  $('seek').onpointerdown=()=>run(false);
  steps.forEach((b,i)=>b.onclick=()=>seek((cooling()?coldTimes:denaturing()?denTimes:other?[.55,2.62,4.65,6.89]:[.48,5.1,7.55,10.41])[i]));
  rates.forEach(b=>b.onclick=()=>{
    rate=Number(b.dataset.rate);
    rates.forEach(r=>r.setAttribute('aria-pressed',String(r===b)));
  });
  function expand(on) {
    player.classList.toggle('full',on);
    document.body.classList.toggle('expanded',on);
    $('expand').title=on?'全画面を終了':'全画面表示';
    $('expand').setAttribute('aria-label',$('expand').title);
    $('expand').querySelector('path').setAttribute('d',on?
      'M4 9H9V4m11 5h-5V4M4 15h5v5m11-5h-5v5':'M9 4H4v5m11-5h5v5m-5 11h5v-5M9 20H4v-5');
    resize();
  }
  $('expand').onclick=()=>{
    if(player.classList.contains('full')){
      if(document.fullscreenElement)document.exitFullscreen().catch(()=>expand(false));
      else expand(false);
    } else {
      expand(true);
      if(document.fullscreenEnabled&&player.requestFullscreen)player.requestFullscreen().catch(()=>{ /* CSS fallback */ });
    }
  };
  document.addEventListener('fullscreenchange',()=>expand(document.fullscreenElement===player));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !document.fullscreenElement && player.classList.contains('full'))expand(false);
    if(e.code==='Space' && e.target===document.body && !e.repeat){e.preventDefault();run(!running);}
  });
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('hashchange',setView);
  window.addEventListener('resize',resize);
  if(window.ResizeObserver)new ResizeObserver(resize).observe(scene);
// Start shared lesson state

  window.MieruLesson={
    capture:()=>denaturing()?[mode,exposure,Math.round(t*1000),rate,$('labels').checked]:[mode,other,Math.round(t*1000),cycles,rate,$('labels').checked,Math.round(elapsed*1000),alternate,
      ...(change?[change.was,Math.round(change.at*1000),change.pairMode,Math.round(change.age*1000),change.to]:[])],
    restore(a){
      if(!Array.isArray(a))return false;
      if(a[0]==='denaturation'){
        const [view,id,ms,speed,names]=a;
        const choice=rates.find(b=>+b.dataset.rate===speed);
        if(a.length!==5||!Object.keys(conditions).includes(id)||typeof names!=='boolean'||
           !Number.isInteger(ms)||ms<0||ms>(id==='coldChoice'?27000:16000)||!choice)return false;
        exposure=id;setView(null,view);run(false);choice.click();
        $('labels').checked=names;lastStatus='';seek(ms/1000);return true;
      }
      if(![7,8,13].includes(a.length))return false;
      // The original seven-value bookmarks used alternating playback.
      const [view,mismatch,ms,count,speed,names,prior,alternating=true,was,at,fromPair,age,to]=a;
      if(typeof alternating!=='boolean'||(mismatch&&!alternating))return false;
      if(a.length===13&&(typeof to!=='boolean'||typeof was!=='boolean'||typeof fromPair!=='boolean'||
         !Number.isInteger(at)||at<0||at>(was?8000:12000)||!Number.isInteger(age)||age<0||age>shiftTime*1000))return false;
      const choice=rates.find(b=>+b.dataset.rate===speed);
      if(!modes.includes(view)||typeof mismatch!=='boolean'||typeof names!=='boolean'||
         !Number.isInteger(ms)||ms<0||ms>(mismatch?8000:12000)||!choice||
         !Number.isInteger(count)||count<0||count>100000||
         !Number.isInteger(prior)||prior<0||prior>1200000000)return false;
      if(denaturing())setView(null,view);
      run(false);alternate=alternating;
      change=a.length===13?{was,to,at:at/1000,pairMode:fromPair,age:age/1000}:null;
      other=mismatch;t=ms/1000;cycles=count;elapsed=prior/1000;
      setView(null,view);choice.click();
      $('labels').checked=names;lastStatus='';sync();
      return true;
    }
  };
// End shared lesson state
  moleculeIcons();setView();run(running);
})();
