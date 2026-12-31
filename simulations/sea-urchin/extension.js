// A patch of the archenteron wall, unfolded. Voronoi boundaries are
// recalculated between neighbouring cell centres as the rows intercalate.
(() => {
 'use strict';
 let open;
 function create(){
  const dialog=document.createElement('dialog');
  dialog.id='extension';
  dialog.setAttribute('aria-labelledby','extTitle');
  dialog.innerHTML=`<div class="modalHead"><h2 id="extTitle">原腸が細長くなるしくみ</h2><button aria-label="閉じる">✕</button></div>
  <canvas aria-label="左は胚の断面。右は原腸の壁を広げた図。隣り合った細胞が互いの間に入り、幅が狭まり縦に伸びます。"></canvas>
  <div class="extBar"><button data-toggle>再生</button><input aria-label="細胞の並び替え" type="range" min="0" max="1000" value="0"><button data-reset>最初から</button></div>
  <div class="extSteps"><button>伸びる前</button><button>並び替え</button><button>伸びた後</button></div>
  <p><strong>白い輪のついた２個の細胞</strong>を追いましょう。横に並んだ細胞が互いの間に入り込み、原腸が細くなりながら縦に伸びます。この動きを<strong>収束伸長</strong>といいます。</p>
  <small>細胞の並び替えを示す模式図です。細胞数は例示です。実際の伸長には、細胞の形の変化や原腸の先端から伸びる突起も関わります。</small>`;
  document.body.append(dialog);
  const cv=dialog.querySelector('canvas'),c=cv.getContext('2d'),slider=dialog.querySelector('input'),
   toggle=dialog.querySelector('[data-toggle]'),steps=[...dialog.querySelectorAll('.extSteps button')];
  let pos=0,anim=0,last=0;
  const PI=Math.PI,clamp=v=>Math.max(0,Math.min(v,1)),mix=(a,b,f)=>a+(b-a)*f;
  function paint(){
   const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,window.devicePixelRatio||1);
   if(!w||!h)return;
   if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
   c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
   const t=pos*pos*(3-2*pos),small=w<530,ft=small?12:15;
   const X=w*.214,Y=h*.48,R=Math.min(w*.175,h*.33),C=w*.701;
   function text(x,y,s,color='#174e48'){
    c.fillStyle=color;c.font='600 '+ft+'px "Hiragino Sans","Noto Sans CJK JP",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y);
   }
   function circle(x,y,r,fill,stroke,line){
    c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=fill;c.fill();c.lineWidth=line;c.strokeStyle=stroke;c.stroke();
   }
   function arrow(x,y,dx,dy){
    c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
    const l=Math.hypot(dx,dy),a=small?5:7;
    c.beginPath();c.moveTo(0,0);c.lineTo(l,0);c.lineTo(l-a,-a*.6);c.moveTo(l,0);c.lineTo(l-a,a*.6);
    c.lineWidth=small?2.4:3;c.lineCap='round';c.strokeStyle='#b33139';c.stroke();c.restore();
   }
   text(X,22,'胚の断面');text(C,22,'原腸の壁を広げた図');
   c.save();c.translate(X,Y);c.scale(R,R);
   circle(0,0,1,'#d4eee9','#4596b5',.11);
   const width=.265-.116*t,top=.48-1.12*t;
   const path=new Path2D();
   path.moveTo(-width-.08,.99);path.quadraticCurveTo(-width,.9,-width,.77);path.lineTo(-width,top+.14);
   path.bezierCurveTo(-width,top-.13,width,top-.13,width,top+.14);
   path.lineTo(width,.77);path.quadraticCurveTo(width,.9,width+.08,.99);
   c.fillStyle='#b28bb9';c.fill(path);c.lineWidth=.116;c.strokeStyle='#bd7521';c.stroke(path);
   c.lineWidth=.09;c.strokeStyle='#f5bd57';c.stroke(path);
   c.strokeStyle='#186458';c.lineWidth=.025;c.setLineDash([.06,.04]);
   const y=mix(top,.84,.65);c.strokeRect(width-.13,y-.16,.26,.32);
   c.restore();text(X,Y+R+ft+7,'原口');
   const unit=Math.min(w*.065,(h-115)/8.2,45),span=6-3*t,L=24/span;
   const W=unit*span,H=unit*L;
   c.beginPath();c.moveTo(X+(width+.13)*R,Y+(y-.16)*R);c.lineTo(C-W*.5,Y-H*.5);
   c.moveTo(X+(width+.13)*R,Y+(y+.16)*R);c.lineTo(C-W*.5,Y+H*.5);
   c.setLineDash([4,4]);c.strokeStyle='#548578';c.lineWidth=1.2;c.stroke();c.setLineDash([]);
   c.save();c.translate(C,Y);
   const cells=Array.from({length:24},(_,i)=>{
    const x=i%6,j=Math.floor(i/6),dir=(x%2)*2-1;
    return [unit*((Math.floor(x/2)-1)*span/3+dir*.5*(1-t)),unit*((j-1.5)*L/4+dir*.5*t+.045*dir*Math.sin((1-t)*PI))];
   });
   for(const [i,[x,y]] of cells.entries()){
    let poly=[[-W/2,-H/2],[W/2,-H/2],[W/2,H/2],[-W/2,H/2]];
    for(const [j,[u,v]] of cells.entries()){
     if(i===j)continue;
     const dist=([a,b])=>(a-(x+u)/2)*(u-x)+(b-(y+v)/2)*(v-y);
     const next=[];
     for(let k=0;k<poly.length;k++){
      const a=poly[k],b=poly[(k+1)%poly.length],m=dist(a),n=dist(b);
      if(m<=0)next.push(a);
      if((m>0)!==(n>0))next.push([mix(a[0],b[0],m/(m-n)),mix(a[1],b[1],m/(m-n))]);
     }
     poly=next;
    }
    const marked=i===8||i===9;
    const grad=c.createRadialGradient(x-unit*.17,y-unit*.18,0,x,y,unit*.76);
    grad.addColorStop(0,marked?'#ffdc6c':'#ffe6a2');grad.addColorStop(1,marked?'#d56121':'#e99d32');
    c.beginPath();
    for(const [k,a] of poly.entries()){
     const prev=poly[(k+poly.length-1)%poly.length],b=poly[(k+1)%poly.length];
     c[k?'lineTo':'moveTo'](mix(a[0],prev[0],.16),mix(a[1],prev[1],.16));
     c.quadraticCurveTo(...a,mix(a[0],b[0],.16),mix(a[1],b[1],.16));
    }
    c.closePath();c.fillStyle=grad;c.fill();c.lineWidth=1.3;c.strokeStyle='#ab651c';c.stroke();
    if(marked)circle(x,y,unit*.29,'#93482a','#fff',Math.max(1.5,unit*.075));
    else circle(x,y,unit*.129,'#b57f46','#965528',.7);
   }
   const l=Math.min(30,w*.042);
   for(const s of [-1,1]){
    arrow(s*(W/2+l+5),0,-s*l,0);
    arrow(0,s*(H/2+4),0,s*17);
   }
   c.restore();
   text(C,h-19,pos<.05?'横に並ぶ２個に注目':pos>.95?'細く、長くなる':'互いの間に入り込む');
   slider.value=Math.round(pos*1000);
   steps.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===(pos<.18?0:pos>.82?2:1)));
  }
  function stop(){cancelAnimationFrame(anim);anim=0;toggle.textContent='再生'}
  function frame(now){
   if(!dialog.open)return stop();
   pos=clamp(pos+Math.min(100,now-last)/6500);last=now;paint();
   if(pos>=1)stop();else anim=requestAnimationFrame(frame);
  }
  function start(){if(pos>=1)pos=0;last=performance.now();toggle.textContent='一時停止';anim=requestAnimationFrame(frame)}
  toggle.onclick=()=>anim?stop():start();
  slider.oninput=()=>{stop();pos=+slider.value/1000;paint()};
  dialog.querySelector('[data-reset]').onclick=()=>{stop();pos=0;paint();start()};
  steps.forEach((button,i)=>button.onclick=()=>{stop();pos=i/2;paint()});
  dialog.querySelector('.modalHead button').onclick=()=>dialog.close();
  dialog.addEventListener('close',stop);
  new ResizeObserver(()=>{if(dialog.open)paint()}).observe(cv);
  return ()=>{stop();dialog.showModal();dialog.scrollTop=0;pos=0;paint();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)start()};
 }
 window.openExtension=()=>{if(!open)open=create();open()};
})();
