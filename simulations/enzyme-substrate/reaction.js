(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const scene=$('scene'),ctx=scene.getContext('2d'), player=$('player');
  const shape=enzymeSurfaces(), steps=[...document.querySelectorAll('.steps button')];
  const rates=[...document.querySelectorAll('[data-rate]')];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI,min,max,abs}=Math;
  const clamp=(v,l=0,r=1)=>min(r,max(l,v));
  const smooth=(a,b,v)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)};
  const lerp=(a,b,t)=>a+(b-a)*t;
  const modes=['basic','lock','induced'];
  const matching=['近づく','結合','反応','離れる'];
  const unreactive=['近づく','合わない','反応なし','離れる'];
  let t=0,cycles=0,rate=1,running=!motion.matches,mode='basic';
  let other=location.hash==='#specificity', elapsed=0;
  const duration=()=>other ? 8 : 12;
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
  function hinge(side,angle,draw) {
    ctx.save();
    ctx.translate(side*83,106);
    ctx.rotate(angle*side);
    ctx.translate(-side*83,-106);
    draw(ctx);ctx.restore();
  }
  function shade(x,y,rx,ry,opacity) {
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(7,64,67,'+opacity+')');g.addColorStop(1,'rgba(7,64,67,0)');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function enzyme(angle) {
    shade(4,178,167,23,.15);
    shape.core(ctx);
    hinge(-1,angle,shape.left);
    hinge(1,angle,shape.right);
  }
  function radiusArrow(x,y,dx) {
    const p=[[x,y],[x+dx,y],[x+dx-Math.sign(dx)*9,y-7],[x+dx,y],[x+dx-Math.sign(dx)*9,y+7]];
    stroke(p,'#fff',8);stroke(p,'#075f55',4);
  }
  // Dashes trace the original, unoccupied inner rims of the active site.
  function reference(angle,fit) {
    const l=[[-80,-18],[-71,-11],[-69,5],[-66,17],[-57,23],[-53,32],[-48,33]];
    const r=[[82,-21],[72,-15],[69,2],[65,17],[55,24],[50,31]];
    for(const s of [-1,1]) hinge(s,angle,()=>{
      const p=s===-1?l:r;
      stroke(p,'rgba(255,255,255,.94)',5.6);
      stroke(p,'#154f56',3.3,[5,5]);
    });
    stroke([[-31,34],[-20,32],[-10,23],[0,17],[9,21],[18,29],[31,31]],'#174d55',2.6,[4,5]);
    if(fit>.25 && t<8.66) {
      ctx.save();ctx.globalAlpha=smooth(.25,.86,fit)*(1-smooth(7.75,8.45,t));
      for(const s of [-1,1]) radiusArrow(s*127,-62,-s*40);
      ctx.restore();
    }
  }
  function half(which,x,y,a,c=ctx) {
    c.save();c.translate(x,y);c.rotate(a);shape[which](c);c.restore();
  }
  function substrate(x,y,a,split=0,turn=0,alpha=1,c=ctx) {
    c.save();c.globalAlpha=alpha;c.translate(x,y);c.rotate(a);
    if(split<1) {
      const g=c.createLinearGradient(0,-7,0,7);
      g.addColorStop(0,'#985020');g.addColorStop(.27,'#ffdf93');
      g.addColorStop(.6,'#ef933d');g.addColorStop(1,'#9f4c1e');
      c.fillStyle=g;c.scale(1,1-split);c.fillRect(-20,-6,40,12);c.scale(1,1/(1-split));
    }
    half('gold',-36-3*split,-3*split,-turn,c);
    half('red',36+3*split,-4*split,turn,c);
    c.restore();
  }
  function incoming(time) {
    const q=smooth(0,3,time), p=1-q;
    return {
      x:p*(-32+sin(time*2.2)*11+sin(5*time)*2)+15*sin(q*PI),
      y:p*(-111+sin(time*2.6)*3.5+sin(time*7)*.8),
      a:p*(.14+.146*sin(2.6*time))
    };
  }
  function drawMolecules(fit) {
    const pose=incoming(t);
    const contact=smooth(2.45,3,t)*(1-smooth(8.65,9.65,t));
    if(contact>0) {
      shade(-35,28,46,20,.35*contact);shade(35,27,42,21,.33*contact);
      if(fit>.45) {
        // Highlight where the two differently shaped groups are held.
        ctx.save();ctx.globalAlpha=contact*smooth(.45,.95,fit);
        for(const s of [-1,1]) {
          stroke([[s*72,5],[s*58,1]],'#fcffff',2.8,[3,4]);
          stroke([[s*52,34],[s*44,20]],'#fcffff',2.8,[3,4]);
          stroke([[s*23,35],[s*24,24]],'#fcffff',2.8,[3,4]);
        }
        ctx.restore();
      }
    }
    if(t<8.9) {
      const cleave=smooth(6.05,6.58,t);
      substrate(pose.x,pose.y,pose.a,cleave,cleave*.075);
      if(t>=6 && t<7.2){
        const halo=sin(PI*(t-6)/1.2);
        ctx.save();ctx.globalAlpha=halo;
        for(const s of [-1,1]){
          stroke([[0,s*9],[0,s*(11+7*halo)]],'#fffae6',5);
          stroke([[0,s*9],[0,s*(11+7*halo)]],'#b87121',2.4);
        }
        ctx.restore();
      }
      return pose;
    }
    const rise=smooth(8.9,10.5,t), apart=smooth(9.40,11.55,t), drift=smooth(10.55,12,t);
    const x=39+116*apart+57*drift, y=-3-97*rise-48*drift;
    const lx=-x+5*sin(rise*6)*rise,ly=y-11*rise,rx=x+3*sin(rise*8),ry=y-1+12*rise;
    ctx.save();ctx.globalAlpha=1-smooth(10.75,11.47,t);
    half('gold',lx,ly,-.075-.83*apart);
    half('red',rx,ry,.075+1.1*apart);ctx.restore();
    if(t>11.15) {
      const u=smooth(11.15,12,t);
      ctx.save();ctx.globalAlpha=u;
      half('other',lerp(-9,-25,u),lerp(-148,-112,u),lerp(.1,-.17,u));
      ctx.restore();
    }
    return {lx,ly,rx,ry};
  }
  function drawOther() {
    // The molecule's projecting centre meets the ridge around y=13.
    // It never enters the pocket, drives the hinge, or breaks into products.
    const approach=smooth(0,2.12,t), away=smooth(5.2,7.55,t);
    const leaving=smooth(6,7.8,t);
    const x=-25*(1-approach)+9*sin(3*t)*(1-approach)+4*sin(2.8*t)*approach+145*leaving;
    // Let the tips meet briefly, then drift apart without fitting together.
    const contact=4.3*(1-smooth(.04,.45,abs(t-2.16)));
    const y=-112+77*approach-5*sin(2.7*(t-2.16))**2*approach-78*away+contact;
    const a=-.17*(1-approach)+.06*sin(4*t)*approach+.72*leaving;
    ctx.save();ctx.globalAlpha=1-smooth(7.3,7.95,t);
    half('other',x,y,a);ctx.restore();
    if(t>7.1) {
      const u=smooth(7.1,8,t);
      substrate(lerp(-88,-32,u),lerp(-147,-111,u),lerp(-.2,.14,u),0,0,u);
    }
    return {x,y,a};
  }
  function moleculeIcons() {
    for(const id of ['substrate','other']) {
      const c=$(id).querySelector('canvas').getContext('2d');
      c.save();c.translate(40,24);c.scale(.56,.56);
      if(id==='substrate')substrate(0,0,.02,0,0,1,c);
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
  function annotate(pos,angle) {
    const ink='#07585a', amber='#934207', a=min(239,w*.5/scale-10/scale);
    const compact=w/scale<670;
    const pad=compact?6/scale:9;
    const eX=compact?a-37/scale:min(231,w*.33/scale);
    if(other || t<3 || t>=6.58) {
      leader([[-114,106],[-157,143],[-eX,143]],ink);
      textAt('酵素',-eX-pad,142,ink,'right');
    }
    if(other) {
      if(t<6.1){
        const x=compact?a-62/scale:min(227,w*.31/scale);
        leader([[54+angle*65,33],[90,-57],[x,-57]],ink);
        textAt('活性部位',x+pad,-58,ink,'left');
      }
      if(t<7.12) {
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
      leader([[51+angle*76,32],[85,-53],[x,-53]],ink);
      textAt('活性部位',x+pad,-54,ink,'left');
      const title=cycles>0?'次の基質':'基質';
      const target=compact?min(137,a-(title.length*14+10)/scale):212;
      const ty=min(-58,pos.y-7);
      leader([[pos.x-46,pos.y-7],[-112,ty],[-target,ty]],amber);
      textAt(title,-target-pad,ty-1,amber,'right');
    } else if(t<6.58) {
      // Label the whole complex, with one endpoint on each molecule.
      leader([[-37,-12],[-37,-63],[0,-82]],ink);
      leader([[104,-18],[104,-63],[0,-82]],ink);
      textAt('酵素基質複合体',0,-108,ink,'center',1.16);
    } else if(t<10.65) {
      const {lx=-39,ly=-3,rx=39,ry=-4}=pos;
      const ty=min(-90,ly-24);
      const out=smooth(9.55,10.3,t);
      for(const [x,y,s] of [[lx,ly,-1],[rx,ry,1]]) {
        leader([[x-s*6,y-12],[s*lerp(14,47,out),ty+21]],amber);
      }
      textAt('生成物',0,ty,amber,'center',1.06);
    }
  }
  function paint() {
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    drawWater(elapsed+t);
    ctx.save();
    ctx.translate(w/2,cy);ctx.scale(scale,scale);
    const initial={basic:.098,lock:0,induced:.34}[mode];
    const fit=other ? 0 : smooth(3,4.52,t)*(1-smooth(8.66,9.80,t));
    const angle=initial*(1-fit);
    enzyme(angle);
    const pos=other ? drawOther() : drawMolecules(fit);
    if($('labels').checked) {
      if(mode==='basic')annotate(pos,angle);
      else reference(initial,mode==='induced' ? fit : 0);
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
    const progress=clamp(t/duration()), step=min(3,Math.floor(progress*4)), count=countNow();
    const key=[mode,other,step,count,cycles].join('-');
    if(key!==lastStatus) {
      lastStatus=key;
      $('count').textContent=count;
      $('count').parentElement.setAttribute('aria-label','反応回数 '+count+'回');
      const labels=other ? unreactive : matching;
      $('substrate').setAttribute('aria-pressed',String(!other));
      $('other').setAttribute('aria-pressed',String(other));
      player.classList.toggle('other',other);
      let caption=(other ? mismatch : descriptions[mode])[step];
      if(!other && !step && cycles>0 && mode==='basic')caption='<strong>同じ酵素</strong>に、次の基質が近づきます。';
      if(other && mode==='lock' && step===2)caption='鍵穴に合わない鍵のように、<strong>この分子は結合できません。</strong>';
      if(other && mode==='induced' && step===2)caption='酵素はこの分子を包み込まず、<strong>反応は起こりません。</strong>';
      $('caption').innerHTML='<span><span>'+caption.replace('、','、</span><span>')+'</span></span>';
      steps.forEach((b,i)=>{
        b.lastChild.textContent=labels[i];
        if(i===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
      });
      $('seek').setAttribute('aria-valuetext',(step+1)+' '+labels[step]+'、'+$('caption').textContent);
      scene.setAttribute('aria-label',$('modeName').textContent+'。'+
        (other?'紫色の分子は形が合わず、結合も分解もされずに離れます。':
         '黄と赤がつながった基質が青緑色の酵素に結合し、2つの生成物に分かれて離れます。')+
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
    mode=modes.includes(hash) ? hash : (hash==='compare'?'lock':'basic');
    if(hash==='specificity' && !other)selectMolecule(true,false);
    for(const tab of modes) {
      const link=$(tab+'Link');
      if(tab===mode)link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
      document.querySelector('.'+tab+'Notes').hidden=tab!==mode;
    }
    $('modeName').textContent=$(mode+'Link').textContent;
    $('activation').hidden=mode==='basic';
    $('labelText').textContent=mode==='basic'?'名称を表示':'結合前の輪郭';
    $('labels').checked=true;
    lastStatus='';resize();sync();
  }
  function selectMolecule(isOther,animate=true) {
    // Only an encounter that has already released products counts.
    cycles=countNow();elapsed+=t;
    other=isOther;t=0;
    sync();
    if(animate)run(true);
  }
  function loop(now) {
    if(!running || document.hidden)return;
    if(previous) t+=min(100,now-previous)*rate/1000;
    previous=now;
    if(t>=duration()){
      const length=duration();
      cycles=countNow();elapsed+=length;t-=length;
      other=!other;
    }
    sync();frame=requestAnimationFrame(loop);
  }
  function schedule() {
    cancelAnimationFrame(frame);previous=0;
    if(running&&!document.hidden)frame=requestAnimationFrame(loop);
  }
  function run(on) {
    running=on;
    $('play').querySelector('path').setAttribute('d',on?'M5 3H8V17H5ZM12 3H15V17H12Z':'M5 3 17 10 5 17Z');
    $('play').querySelector('span').textContent=on?'一時停止':'再生';
    $('caption').setAttribute('aria-live',on?'off':'polite');
    schedule();
  }
  function seek(v) {
    if(running)run(false);
    t=v;sync();
  }
  $('play').onclick=()=>run(!running);
  $('reset').onclick=()=>{cycles=0;elapsed=0;other=false;seek(0);};
  $('substrate').onclick=()=>selectMolecule(false);
  $('other').onclick=()=>selectMolecule(true);
  $('labels').onchange=()=>{lastStatus='';sync();};
  $('seek').oninput=e=>seek(Number(e.target.value)*duration()/1200);
  $('seek').onpointerdown=()=>run(false);
  steps.forEach((b,i)=>b.onclick=()=>seek((other?[.55,2.62,4.65,6.89]:[.48,5.1,7.55,10.41])[i]));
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
    capture:()=>[mode,other,Math.round(t*1000),cycles,rate,$('labels').checked,Math.round(elapsed*1000)],
    restore(a){
      if(!Array.isArray(a)||a.length!==7)return false;
      const [view,mismatch,ms,count,speed,names,prior]=a;
      const choice=rates.find(b=>+b.dataset.rate===speed);
      if(!modes.includes(view)||typeof mismatch!=='boolean'||typeof names!=='boolean'||
         !Number.isInteger(ms)||ms<0||ms>(mismatch?8000:12000)||!choice||
         !Number.isInteger(count)||count<0||count>100000||
         !Number.isInteger(prior)||prior<0||prior>1200000000)return false;
      run(false);other=mismatch;t=ms/1000;cycles=count;elapsed=prior/1000;
      setView(null,view);choice.click();
      $('labels').checked=names;lastStatus='';sync();
      return true;
    }
  };
// End shared lesson state
  moleculeIcons();setView();run(running);
})();
