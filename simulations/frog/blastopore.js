// Both cutaways and the vegetal view share one median frame and one clock.
function mountBlastopore(dialog,model,onFlip){
 let mirrored=false;
 const shadow=document.getElementById('blastoporeBody').attachShadow({mode:'open'});
 shadow.append(document.getElementById('blastoporeTemplate').content.cloneNode(true));
function edges(f){
 const dorsal=Math.atan2(f.roof[0][0],-f.roof[0][1])-.026;
 const shift=f.guides.drift,ventral=.451-shift/.97;
 return {dorsal,ventral,shift};
}
function pin(ctx,x,y,dorsal,s){
 ctx.save();ctx.beginPath();
 if(dorsal)ctx.arc(x,y,s,0,Math.PI*2);
 else {s*=1.24;ctx.moveTo(x,y-s);ctx.lineTo(x+s,y);ctx.lineTo(x,y+s);ctx.lineTo(x-s,y);ctx.closePath()}
 ctx.fillStyle=dorsal?'#423794':'#006c5d';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=s*.32;ctx.stroke();ctx.restore()
}
function overview(f,names){
 const canvas=el('ring'),c=canvas.getContext('2d'),R=217;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,620,620);c.translate(310,292);
 function circle(x,y,r,fill){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}}
 const {dorsal,ventral,shift}=edges(f);
 const sign=mirrored?-1:1;
 const l=sign*R*Math.sin(dorsal+shift),r=sign*R*Math.sin(ventral+shift),l0=sign*R*Math.sin(-.514),r0=sign*R*Math.sin(.451);
 const g=c.createRadialGradient(-75*sign,-90,10,0,0,R);
 g.addColorStop(0,'#c8edff');g.addColorStop(.8,'#84caec');g.addColorStop(1,'#5eacd5');
 circle(0,0,R,g);c.strokeStyle='#347da5';c.lineWidth=2;c.stroke();
 c.fillStyle='#15374d';c.font='600 31px "Noto Sans CJK JP",Arial,sans-serif';c.textAlign='center';
 c.fillText('背側',-233*sign,-183);c.fillText('腹側',233*sign,-183);
 c.lineWidth=3;c.setLineDash([10,8]);c.strokeStyle='#235973';circle((l0+r0)/2,0,Math.abs(r0-l0)/2);c.stroke();c.setLineDash([]);
 const radius=Math.abs(r-l)/2,center=(r+l)/2;
 const gold=c.createRadialGradient(center-sign*radius*.24,-radius*.25,0,center,0,radius);
 gold.addColorStop(0,'#ffde82');gold.addColorStop(1,'#f3ba44');
 circle(center,0,radius,gold);c.strokeStyle='#83572c';c.lineWidth=4;c.stroke();
 if(names){
    c.font='600 30px "Noto Sans CJK JP",Arial,sans-serif';
    for(const [d,x,tx,word] of [[true,l,-205*sign,'背唇'],[false,r,205*sign,'腹唇']]){
      c.fillStyle=c.strokeStyle=d?'#423794':'#006c5d';c.lineWidth=3;
      c.fillText(word,tx,13);c.beginPath();c.moveTo(tx+sign*(d?40:-40),0);c.lineTo(x,0);c.stroke();
    }
    c.strokeStyle='#614e29';c.lineWidth=2.6;c.beginPath();c.moveTo(center,radius*.45);c.lineTo(0,241);c.stroke();
    circle(center,radius*.45,4.6,'#614e29');c.fillStyle='#705125';c.fillText('卵黄栓',0,279);
 }
 pin(c,l,0,true,13);pin(c,r,0,false,13);
}
function paint(canvas,f,tilt,arrows,names,night){
 const W=Math.round(canvas.getBoundingClientRect().width);if(W<10)return;
 const H=Math.round(W*.93),dpr=Math.max(1.75,Math.min(2.5,window.devicePixelRatio||1));
 if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}
 const ctx=canvas.getContext('2d'),cx=W*.5,cy=H*.483,scale=W*.385;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const {dorsal,ventral,shift}=edges(f),A=tilt?1.116+dorsal:shift,C=Math.cos(A),S=Math.sin(A);
 // Mirror the geometry and projected points, but draw captions in untransformed space.
 const sign=mirrored?-1:1;
 const project=(x,y)=>[cx+sign*scale*((tilt?-x:x)*C-y*S),cy-scale*((tilt?-x:x)*S+y*C)];
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(cx,cy);
 ctx.scale(sign,1);ctx.rotate(-A);
 ctx.scale(tilt?-scale:scale,-scale);
 ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.clip();
 ctx.lineJoin=ctx.lineCap='round';
 const colors=night?[[87,171,222],[237,117,103],[239,186,74]]:[[90,179,229],[244,126,106],[250,193,75]];
 const edge=night?['#235b7d','#9d443b','#ac7822']:['#337da7','#b04a3b','#be882a'];
 const polygon=poly=>{ctx.beginPath();ctx.moveTo(poly[0][0],poly[0][1]);for(let i=1;i<poly.length;i++)ctx.lineTo(poly[i][0],poly[i][1]);ctx.closePath()};
 ctx.fillStyle='#f6c569';ctx.fillRect(-1,-1,2,2);
 ctx.lineWidth=.0063;
 for(const {poly,layer,noise,x,y} of f.cells){
    polygon(poly);
    const light=(noise-.5)*19+5*y-3*x;
    ctx.fillStyle='rgb('+colors[layer].map(q=>Math.floor(q+light)).join(',')+')';ctx.fill();
    ctx.strokeStyle=edge[layer];ctx.stroke();
 }
 const shade=ctx.createRadialGradient(-.1,.15,.18,0,0,1);
 shade.addColorStop(0,'rgba(255,252,220,.08)');shade.addColorStop(.86,'rgba(255,253,224,.01)');shade.addColorStop(1,'rgba(19,59,81,.105)');
 ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);
 const gut=ctx.createLinearGradient(-.77,.65,.12,-.32);
 gut.addColorStop(0,'#40233f');gut.addColorStop(.36,'#59335e');gut.addColorStop(.75,'#754e7a');gut.addColorStop(1,'#4d2958');
 const cavity=f.roof.concat(f.floor.slice().reverse());
 polygon(cavity);ctx.fillStyle=gut;ctx.fill();ctx.lineWidth=.007;ctx.strokeStyle='#512e50';ctx.stroke();
 ctx.save();ctx.clip();
 ctx.lineWidth=.061;ctx.strokeStyle='rgba(37,16,48,.13)';ctx.stroke();ctx.restore();
 if(f.bh>.004){
   ctx.save();ctx.translate(f.bx,f.by);ctx.scale(f.bw,f.bh);
   ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);
   const bc=ctx.createLinearGradient(0,1,0,-1);
   bc.addColorStop(0,'#214350');bc.addColorStop(.54,'#326d79');bc.addColorStop(1,'#579ba5');
   ctx.fillStyle=bc;ctx.fill();ctx.restore();
 }
 ctx.restore();
 ctx.beginPath();ctx.arc(cx,cy,scale,0,2*Math.PI);ctx.lineWidth=.8;ctx.strokeStyle=night?'#7ac7d0':'#6d919c';ctx.stroke();
 function drawCellMotion({paths,ventral}){
 const wd=clamp(scale*.018,1.65,4);
 ctx.save();ctx.lineJoin=ctx.lineCap='round';
 for(const route of paths){
   const w=route===ventral?wd*1.33:wd;
   const points=route.map(p=>project(...p)),[x,y]=points.pop();
   const length=w*3.7;
   while(points.length>1&&Math.hypot(x-points.at(-1)[0],y-points.at(-1)[1])<length*.84)points.pop();
   const [a,b]=points.at(-1),angle=Math.atan2(y-b,x-a);
   const line=new Path2D();
   for(const p of points)line.lineTo(...p);
   line.lineTo(x-length*.66*Math.cos(angle),y-length*.66*Math.sin(angle));
   const tip=new Path2D();tip.moveTo(x,y);
   for(const k of [1,-1])tip.lineTo(x-length*Math.cos(angle+k*.46),y-length*Math.sin(angle+k*.46));
   tip.closePath();
   ctx.strokeStyle='#fff9ee';ctx.lineWidth=w+2.15;ctx.stroke(line);
   ctx.lineWidth=2.1;ctx.stroke(tip);
   ctx.fillStyle=ctx.strokeStyle=route===ventral?'#a4072b':'#c32240';ctx.lineWidth=w;ctx.stroke(line);ctx.fill(tip);
 }
 ctx.restore();
}

 if(arrows){
    drawCellMotion(f.guides);
    if(f.mark){
      const [x,y]=project(...f.mark);
      ctx.beginPath();ctx.arc(x,y,clamp(scale*.034,3.4,9),0,2*Math.PI);
      ctx.lineWidth=3.7;ctx.strokeStyle='#6f3036';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#fffaf4';ctx.stroke();
    }
 }
 const onRim=a=>[.999*Math.sin(a),-.999*Math.cos(a)],back=onRim(dorsal),belly=onRim(ventral);
 function marks(){pin(ctx,...project(...back),true,clamp(W*.013,4,7));pin(ctx,...project(...belly),false,clamp(W*.013,4,7))}
 if(!names){marks();return}
 const fs=clamp(Math.round(W*.038),12,18);
 ctx.font='500 '+fs+'px "Noto Sans CJK JP",Arial,"Hiragino Sans","Yu Gothic",sans-serif';
 const foreground=night?'#e2f1f4':'#153647',wire=night?'#8acdd0':'#345e6a',halo=night?'#1f333d':'#ffffff';
 const mid=k=>f.roof[k].map((x,i)=>(x+f.floor[k][i])*.5);
 function label(text,point,right,fy){
    if(mirrored)right=!right;
    const [x,y]=project(...point),w=ctx.measureText(text).width;
    const tx=right?W-3:3,ty=H*fy,dir=right?-1:1;
    const from=tx+dir*(w+4),knee=from+dir*Math.max(6,W*.027);
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.textBaseline='middle';ctx.textAlign=right?'right':'left';
    ctx.beginPath();ctx.moveTo(from,ty);ctx.lineTo(knee,ty);ctx.lineTo(x,y);
    ctx.strokeStyle=halo;ctx.lineWidth=2.9;ctx.stroke();ctx.strokeStyle=wire;ctx.lineWidth=1.15;ctx.stroke();
    ctx.beginPath();ctx.arc(x,y,2.35,0,2*Math.PI);ctx.fillStyle=wire;ctx.fill();ctx.lineWidth=1.25;ctx.strokeStyle=halo;ctx.stroke();
    ctx.strokeStyle=halo;ctx.lineWidth=3.1;ctx.strokeText(text,tx,ty);ctx.fillStyle=foreground;ctx.fillText(text,tx,ty);
    ctx.restore();
 }
 const plug=[0,-.966],gap=[f.bx,f.by];
 if(tilt){
   label('原腸',mid(33),false,.13);
   label('胞胚腔',gap,false,.84);
   label('背唇',back,true,.65);
   label('卵黄栓',plug,true,.90);
 }else{
   label('原腸',mid(32),false,.167);
   label('胞胚腔',gap,true,.18);
   label('原口背唇',back,false,.915);
   label('原口腹唇',belly,true,.94);
 }
 marks();
}
const root=shadow.getElementById('xenopus-section'),el=k=>root.querySelector('#xp-'+k);
 const progress=el('progress'),button=el('play');
 let running=false,slow=false,start=0,value=0,last=-1,request=0,cached=null;
 function locate(f){
   const c=el('plane').getContext('2d');c.clearRect(0,0,140,112);
   c.save();c.translate(mirrored?73:67,55);if(mirrored)c.scale(-1,1);
   const plane=()=>{c.beginPath();c.moveTo(-27,-54);c.lineTo(29,-34);c.lineTo(29,54);c.lineTo(-27,34);c.closePath()};
   const g=c.createRadialGradient(-17,-24,0,-6,-7,51);g.addColorStop(0,'#c2e8f6');g.addColorStop(.75,'#7fbddf');g.addColorStop(1,'#5789a7');
   plane();c.fillStyle='rgba(58,167,210,.26)';c.fill();c.lineWidth=1.6;c.strokeStyle='#237ba8';c.stroke();
   c.beginPath();c.arc(0,0,40,0,2*Math.PI);c.fillStyle=g;c.fill();c.lineWidth=1.5;c.strokeStyle='#285675';c.stroke();
   c.beginPath();c.ellipse(4+(.46-f.lip)*21,34,Math.max(1,f.lip*31),Math.max(.85,f.lip*8.5),.18,0,2*Math.PI);c.fillStyle='#f6c060';c.fill();c.lineWidth=1.5;c.strokeStyle='#a14f3e';c.stroke();
   plane();c.fillStyle='rgba(19,134,200,.13)';c.fill();
   c.beginPath();c.moveTo(-3,-40);c.bezierCurveTo(-34,-32,-25,30,7,39);c.setLineDash([6,4]);c.lineWidth=3;c.strokeStyle='#144469';c.stroke();
   c.restore();
 }
 function draw(){
   if(!dialog.open)return;
   const pos=value/1500;
   const t=10+pos;
   if(!cached||Math.abs(cached.t-t)>1e-7)cached=model(t);
   const f=cached,arrows=el('arrows').checked,labels=el('labels').checked;
   const idx=t<10.32?0:t<10.83?1:2;
   const stage=['中期原腸胚　腹側でも細胞が巻き込まれる','中期から後期へ　原口の輪が縮む','後期原腸胚　胞胚腔が小さく残る'][idx];
   ['mid','late','final'].forEach((name,k)=>el(name).classList.toggle('active',k===idx));
   if(el('moment').textContent!==stage)el('moment').textContent=stage;
   progress.value=String(Math.round(value));progress.setAttribute('aria-valuetext',stage);
   el('motion').hidden=!arrows;
   el('motion').querySelector('.xp-vector').style.visibility=f.guides.paths.length?'visible':'hidden';
   el('motion').lastElementChild.style.visibility=f.guides.paths.length?'visible':'hidden';
   locate(f);overview(f,labels);
   paint(el('c1'),f,false,arrows,labels,false);
   paint(el('c2'),f,true,arrows,labels,false);
 }
 function pause(){running=false;cancelAnimationFrame(request);button.textContent=value>=1500?'もう一度':'再生'}
 function tick(now){
   if(!running)return;
   if(last<0){last=now}
   if(now-last>31){
     const ms=Math.min(130,now-last)*(slow?.5:1);last=now;
     start=Math.min(10000,start+ms);
     value=start*.15;
     if(start>=10000){value=1500;pause()}
     draw();
   }
   if(running)request=requestAnimationFrame(tick);
 }
 function seek(n){value=n;pause();draw()}
 button.onclick=()=>{
   if(running)return pause();
   if(value>=1500)value=0;
   start=value/.15;running=true;last=-1;
   button.textContent='一時停止';draw();request=requestAnimationFrame(tick);
 };
 progress.oninput=()=>seek(Number(progress.value));
 el('slow').onclick=()=>{slow=!slow;el('slow').setAttribute('aria-pressed',String(slow))};
 el('arrows').onchange=el('labels').onchange=draw;
 el('mid').onclick=()=>seek(0);el('late').onclick=()=>seek(750);el('final').onclick=()=>seek(1500);
 const views=[['up','b'],['left','a'],['below','vplant']];
 function selectView(index){
   views.forEach(([name,figure],i)=>{
     el(name).setAttribute('aria-pressed',String(index===i));
     el(figure).classList.toggle('current',index===i);
   });
 }
 views.forEach(([name],index)=>{el(name).onclick=()=>{selectView(index);draw()}});
 function setFlip(state){
   mirrored=Boolean(state);
   el('flip').setAttribute('aria-pressed',String(mirrored));
   const dorsal=mirrored?'右':'左',lip=mirrored?'左':'右';
   for(const node of root.querySelectorAll('[data-side]')){
     node.textContent=node.dataset.side==='dorsal'?dorsal:lip;
   }
   el('c2').setAttribute('aria-label','原口背唇を'+lip+'下にそろえた正中断面。原腸が背側に沿って弓状に広がる');
   el('c1').setAttribute('aria-label','背側が'+dorsal+'の正中断面。背唇が表面に沿って下へ回り込み、腹唇に近づく');
   el('ring').setAttribute('aria-label','植物極側から見た原口。背側は'+dorsal+'。卵黄栓の周囲の輪が腹側に偏りながら小さくなる');
 }
 el('flip').onclick=()=>{setFlip(!mirrored);draw();onFlip?.(mirrored)};
 if('ResizeObserver' in window){let width=-1;new ResizeObserver(entries=>{let w=entries[0].contentRect.width;if(Math.abs(w-width)>.5){width=w;draw()}}).observe(root)}
 else window.addEventListener('resize',draw);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)pause()});
 root.querySelector('.return').onclick=()=>dialog.close();
 dialog.addEventListener('close',pause);
 return (initial,flipped=false)=>{
   dialog.scrollTop=0;
   selectView(0);
   setFlip(flipped);
   seek(Math.round(1500*(Math.max(10,Math.min(11,initial))-10)));
 };
}
