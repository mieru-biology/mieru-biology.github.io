'use strict';
const $=id=>document.getElementById(id),canvas=$('world'),ctx=canvas.getContext('2d');
const steps=[...document.querySelectorAll('#steps button')];
const initial=0;
let run=null,t=initial,cover=true,running=false,speed=1,last=0,frame=0;
let runCache={},lipSeed=4;
function useLipidRun(){
  if(!runCache[opts.ph])runCache[opts.ph]=makeRun(lipSeed,opts.ph);
  run=runCache[opts.ph];added=run.particles.filter(p=>p.manual).length
}
let flashUntil=0,flash='',added=0,camera,wide=false;
function circle(c,x,y,r,fill){
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill()
}
function bead(c,x,y,r,type=0){
  const colors=[['#e9ffff','#5ce7db','#12acae','#026876','#044859'],
    ['#fff2ff','#e4baff','#a66ce0','#7143b2','#503380'],
    ['#fffaff','#debaff','#9960ce','#8146bb','#653694']][type];
  let g=c.createRadialGradient(x-.34*r,y-.45*r,.03*r,x-.16*r,y-.18*r,r*1.18);
  [0,.25,.57,.87,1].forEach((q,i)=>g.addColorStop(q,colors[i]));
  circle(c,x+.08*r,y+.21*r,r*1.02,'#12425b19');circle(c,x,y,r,g);
  c.strokeStyle=colors[4];c.lineWidth=.08*r;c.stroke()
}
function lipid(c,x,y,a,flex=0,r=6.3){
  c.save();c.translate(x,y);c.rotate(-a);
  c.lineCap='round';c.lineJoin='round';
  c.beginPath();c.moveTo(0,-3);
  for(let j=0;j<9;j++)c.lineTo((j%2===0?1.5:-1.5)+flex*j/6,-4.6-j*2.785);
  c.lineWidth=4.45;c.strokeStyle='#ca801c';c.stroke();
  c.strokeStyle='#ffca54';c.lineWidth=3.18;c.stroke();
  c.translate(-.45,0);c.strokeStyle='#ffe797';c.lineWidth=1.05;c.stroke();
  bead(c,0,0,r);c.restore()
}
function solute(c,x,y,a,scale=1){
  c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale);
  bead(c,-4.7,1.6,5.5,2);bead(c,3,-4.4,5.3,2);bead(c,3.6,4.1,6.4,1);
  c.restore()
}
const rng=random(455);
const fluid=Array.from({length:550},(_,i)=>({x:rng()*1160-130,y:rng()*980-235,r:.65+rng()*1.6,s:rng()*TAU,i}));
function water(c,time){
  for(let {x,y,r,s,i} of fluid){
    x+=sin(time*.64+s*8)*7+cos(time*3+s)*2;
    y+=cos(time*.76+s*4)*8+sin(time*2+s)*2;
    if(i%9===0){
      c.save();c.translate(x,y);c.rotate(s+sin(time+s));
      c.globalAlpha=.18;
      circle(c,-4*r,-3*r,1.64*r,'#fff');circle(c,4*r,-3*r,1.64*r,'#fff');
      circle(c,0,0,3.28*r,'#86cada');
      circle(c,-.8*r,-.85*r,1.85*r,'#f3ffff');
      c.restore()
    }else if(i%3===0)circle(c,x,y,r*1.6,'#ffffffbb');
    else circle(c,x,y,r*.85,'#579eae36')
  }
}
function prepare(){
  const b=canvas.getBoundingClientRect(),dpr=min(2.5,window.devicePixelRatio||1);
  let W=Math.round(b.width*dpr),H=Math.round(b.height*dpr);
  if(W!==canvas.width||H!==canvas.height){canvas.width=W;canvas.height=H}
  const lip=topic==='lipid',z=lip?smooth(14.5,23,t):0;
  let cx=450,cy=255,sc=min(W/(900-245*z),H/(510-94*z));
  if(lip&&opts.ph!=='mid'&&z){
    const oil=opts.ph==='low',target=run.geometry(t).clusters[oil?0:4];
    cx=mix(cx,target.x,z);cy=mix(cy,target.y,z);
    sc=min(W/mix(900,oil?492:231,z),H/mix(510,oil?307:146,z))
  }
  camera={sc,W,H,b,cx,cy};
  ctx.setTransform(sc,0,0,sc,W*.5-cx*sc,H*.5-cy*sc);
  ctx.clearRect(cx-W/sc/2-1,cy-H/sc/2-1,W/sc+2,H/sc+2)
}
function membrane(c,geo){
  if(t<6)return;
  c.save();
  let pieces=t>=14?1:6;
  c.globalAlpha=.74*smooth(6.4,10,t);
  for(let g=0;g<pieces;g++){
    c.beginPath();
    for(let j=0;j<=96/pieces;j++){
      let b=geo.point(pieces===1?-1+j/48:mix(run.edges[g],run.edges[g+1],j/16),g);
      if(!j)c.moveTo(b.x,b.y);else c.lineTo(b.x,b.y)
    }
    if(t>=CLOSE){
      c.closePath();c.fillStyle='#90e5e95c';c.fill()
    }
    c.lineWidth=54;c.strokeStyle='#ffdf8e95';c.stroke();
    c.lineWidth=38;c.strokeStyle='#fff3b9aa';c.stroke()
  }
  c.restore()
}
function draw(){
  if(topic==='lipid'&&!run)useLipidRun();
  prepare();
  if(topic!=="lipid"){
    ctx.save();ctx.beginPath();ctx.rect(0,0,900,510);ctx.clip();
    window.lessons[topic].draw(ctx,t,opts,seed);
    ctx.restore();updateControls();return
  }
  water(ctx,t);
  const geo=run.geometry(t);
  const bilayer=opts.ph==='mid';
  const label=$('waterCaption'),what=t>18?'水中の断面・拡大':'水中の断面';
  if(label.textContent!==what)label.textContent=what;
  if(bilayer)membrane(ctx,geo);
  else for(let b of geo.clusters){
    const oil=opts.ph==='low';
    if(b.r<1)continue;
    const wash=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r);
    wash.addColorStop(0,oil?'#f5ac3e':'#ffcd5e');wash.addColorStop(1,oil?'#ffdd78':'#fff2ae');
    ctx.save();ctx.globalAlpha=b.progress*.91;circle(ctx,b.x,b.y,b.r,wash);ctx.restore()
  }
  const k=min(floor(t*FPS),N-1),q=t*FPS-k;
  for(let p of run.particles){
    if(p.k0>t*FPS+.0001)continue;
    let r=p.path,x=mix(r[2*k],r[2*k+2],q),y=mix(r[2*k+1],r[2*k+3],q);
    if(p.manual){
      ctx.beginPath();ctx.arc(x,y,14,0,TAU);ctx.strokeStyle='#9552bfaa';ctx.lineWidth=1.7;ctx.stroke()
    }
    solute(ctx,x,y,p.angle+t*.56+.65*sin(5*t+p.angle))
  }
  for(let [i,l] of run.lipids.entries()){
    const p=geo.lipid(l);
    lipid(ctx,p.x,p.y,p.a,p.flex,p.r);
    if(opts.charge&&(opts.ph==='high'||(bilayer&&i%2===0))){
      ctx.beginPath();ctx.moveTo(p.x-p.r*.68,p.y);ctx.lineTo(p.x+p.r*.68,p.y);
      ctx.lineWidth=p.r*.39;ctx.strokeStyle='#fff';ctx.stroke()
    }
  }
  if(t>=CLOSE){
    let total=run.particles.filter(p=>p.inside).length;
    const marked=run.particles.filter(p=>p.manual&&p.inside).length;
    const label=bilayer?'内側 '+total+' 個'+(added?'（追加分 '+marked+' 個）':' ・ 外側 '+(run.particles.length-total)+' 個'):'水を包む空間なし';
    if($('count').textContent!==label)$('count').textContent=label
  }
  $('count').hidden=t<CLOSE;
  canvas.style.cursor=t>=CLOSE?'default':'crosshair';
  let msg=t>=CLOSE?(bilayer?'膜が閉じました':opts.ph==='low'?'油滴':'ミセル'):'タップで分子を追加';
  if(performance.now()<flashUntil)msg=flash;
  if($('touch').textContent!==msg)$('touch').textContent=msg;
  document.querySelector('.hint svg').style.display=t>=CLOSE?'none':'';
  updateControls()
}
function updateControls(){
  const p=currentPhase();
  const line=$('pos');line.value=Math.round(t*100);
  line.style.setProperty('--percent',(100*t/END)+'%');
  line.setAttribute('aria-valuetext',steps[p].querySelector('strong').textContent+' '+Math.round(t/END*100)+'%');
  if(steps[p].getAttribute('aria-current')!=='true'){
    steps.forEach((b,i)=>b.setAttribute('aria-current',String(i===p)));
    description()
  }
}
function description(){
  $('description').textContent=matchMedia('(max-width:640px)').matches?
     steps[currentPhase()].querySelector('small').textContent:'各場面を選ぶと、その位置で止まります。'
}
function setPlay(on){
  running=on;
  $('toggle').querySelector('use').setAttribute('href',on?'#pause':'#play');
  $('toggle').querySelector('span').textContent=on?'一時停止':cover?'最初から再生':t>=END?'もう一度':'再生';
  cancelAnimationFrame(frame);
  last=performance.now();
  if(on)frame=requestAnimationFrame(tick)
}
function tick(now){
  if(!running)return;
  t=min(END,t+limit((now-last)/1000,0,.1)*speed);
  last=now;draw();
  if(t>=END)setPlay(false);else frame=requestAnimationFrame(tick)
}
function seek(to,play=false){
  cover=false;t=to;flashUntil=0;setPlay(play);draw()
}
$('toggle').onclick=()=>seek(cover||t>=END?0:t,!running);
$('pos').oninput=e=>seek(Number(e.target.value)/100);
$('resetBtn').onclick=()=>seek(0);
$('trial').onclick=()=>{
  const next=floor(Math.random()*4294967296);
  if(topic==='lipid'){lipSeed=next;runCache={};useLipidRun()}
  else seed=next;
  seek(0,true)
};
$('speed').onchange=e=>speed=Number(e.target.value);
steps.forEach((b,i)=>{b.onclick=()=>seek(data[topic].stops[i])});
function renderMarks(){
  $("marks").replaceChildren();
  for(let p of (topic==="lipid"?phases.slice(1):[7.5,15,22.5])){
  const m=document.createElement('i');m.style.left=100*p/END+'%';$('marks').append(m)
}
}
function message(s){
  flash=s;flashUntil=performance.now()+1500;draw();setTimeout(()=>{if(!running)draw()},1550)
}
canvas.addEventListener('click',e=>{
  if(topic!=='lipid'||t>=CLOSE)return;
  const {W,H,sc,cx,cy}=camera,b=canvas.getBoundingClientRect();
  let x=cx+((e.clientX-b.left)/b.width-.5)*W/sc;
  let y=cy+((e.clientY-b.top)/b.height-.5)*H/sc;
  if(added>=40){message('追加は40個までです');return}
  if(x<12||x>888||y<12||y>498){message('中央の水中に置いてみよう');return}
  let k=floor(t*FPS);
  if(run.particles.some(p=>p.k0<=k&&hypot(x-p.path[k*2],y-p.path[k*2+1])<21)||!run.add(x,y,k,true)){
    message('分子や膜から少し離してね');return
  }
  if(cover){cover=false;setPlay(false)}
  added++;
  message('追加した分子に輪を表示')
});
$('wide').onclick=()=>{
  wide=$('viewer').classList.toggle('wide');
  $('wide').querySelector('use').setAttribute('href',wide?'#shrink':'#expand');
  $('wide').title=wide?'元の大きさに戻す':'拡大表示';
  $('wide').setAttribute('aria-label',$('wide').title);
  for(let el of document.querySelectorAll('header,.intro,aside,.note,footer,#chapters,.evidence'))el.inert=wide;
  draw()
};
document.addEventListener('keydown',e=>{
  if($('info').open||$('explore').open)return;
  if(e.key==='Escape'&&wide)$('wide').click();
  if(e.code==='Space'&&e.target===document.body){e.preventDefault();$('toggle').click()}
});
$('guide').onclick=()=>{setPlay(false);$('info').showModal();$('info').scrollTop=0};
$('dismiss').onclick=()=>$('info').close();
$('info').onclick=e=>{if(e.target===$('info'))$('info').close()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)setPlay(false)});
function thumbnails(){
  steps.forEach((b,i)=>{
    let el=b.querySelector('canvas');el.width=el.height=240;
    let c=el.getContext('2d');c.scale(2,2);c.translate(60,60);
    circle(c,0,0,59,'#e4f6f9');
    if(!i){
      for(let [x,y,a] of [[-36,-21,4.4],[15,-39,2.5],[36,5,1.5],[-19,4,2.9],[12,39,.5],[-40,17,3.9]]){
        c.save();c.translate(x,y);c.scale(.91,.91);lipid(c,0,0,a,0,7.5);c.restore()
      }
      solute(c,30,28,.3,.68)
    }
    if(i===1){
      c.rotate(-.15);
      for(let h of [-1,1])for(let j=-4;j<=4;j++){
        c.save();c.translate(j*10.5,h*17);c.scale(.64,.64);lipid(c,0,0,h<0?PI:0,0,8);c.restore()
      }
    }
    if(i>=2){
      c.rotate(.22);
      for(let h of [-1,1]){
        let n=h===1?28:15;
        for(let j=0;j<n;j++){
          let a=((j+.5)/n-.5)*(i===2?4.32:TAU),r=35+11*h;
          c.save();c.translate(r*sin(a),r*cos(a));c.scale(.42,.42);lipid(c,0,0,h===1?a:a+PI,0,i===2?8:10.5);c.restore()
        }
      }
      solute(c,5,-7,1,.64);solute(c,-7,6,1,.58);if(i===2)solute(c,-6,-37,2,.66)
    }
  });
  let fa=$('fa').getContext('2d');fa.scale(3.4,3.4);lipid(fa,8,8.5,-PI/2,0,6.6);
  let s=$('sol').getContext('2d');s.scale(2.2,2.2);solute(s,13,13,.2);
  let c=$('diagram').getContext('2d');c.scale(2,2);c.translate(0,82);
  c.fillStyle='#fff0ba';c.fillRect(28,-40,244,80);
  for(let h of [-1,1])for(let i=0;i<12;i++){
    c.save();c.translate(38+i*20,h*40);c.scale(1.5,1.5);lipid(c,0,0,h<0?PI:0);c.restore()
  }
  c.font='bold 17px sans-serif';c.fillStyle='#245665';c.fillText('水',140,-58);c.fillText('水',140,71);
  for(let [y,label] of [[-40,'親水性の頭部'],[-9,'疎水性の尾部'],[40,'親水性の頭部']]){
    c.beginPath();c.moveTo(264,y);c.lineTo(323,y);c.strokeStyle='#345869';c.lineWidth=1.5;c.stroke();
    c.fillText(label,330,y+6)
  }
}
thumbnails();initLessons();
new ResizeObserver(()=>{draw();description()}).observe(document.querySelector('.water'));
