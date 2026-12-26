// Select neighboring individuals from the current run. No trees are added to the stand.
const canopyRuns=new WeakMap();
function crownBox(p){
 const x=p.x*1200,y=profile(x)-(1-p.z)*46,h=p.h*(13.35+1.87*p.z),w=treeWidth(p,h);
 return {p,x,y,h,w,l:x-w/2,t:y-h*.985}
}
function mixedExample(data){
 if(canopyRuns.has(data))return canopyRuns.get(data);
 const choices=[];
 data.forEach((s,yr)=>{
  if(s.stage!==5)return;
  const trees=s.plants.filter(p=>p.kind!=='shrub'&&p.h>1).map(crownBox);
  for(const a of trees.filter(u=>u.p.kind==='pine'))for(const b of trees.filter(u=>u.p.kind==='oak')){
    const dx=abs(a.x-b.x),span=(a.w+b.w)*.37;
    const v=min(a.t+a.h*.50,b.t+b.h*.68)-max(a.t,b.t);
    // Favor substantial overlap and a pair with two individually visible trunks.
    const score=min(a.h,b.h)*Math.sqrt(max(.001,v))*Math.exp(-((dx/span-.49)**2)*4)*(.49+.51*(1-abs((a.x+b.x)/2-600)/600));
    choices.push({a,b,year:yr,score})
  }
 });
 const years=data.map((s,i)=>s.stage===5?i:-1).filter(i=>i>=0);
 const best=choices.sort((a,b)=>b.score-a.score)[0]||{year:years[0]||0};
 canopyRuns.set(data,best);return best
}
function centerExample(x,t){
 forest.focus=null;forest.marks=true;el('marks').checked=true;
 forest.mode=0;el('marks').disabled=false;many('#modes button').forEach((a,j)=>pressed(a,j===0));
 forest.cx=x;forest.cy=225;forest.zoom=1;
 el('scale').textContent='1×';el('minus').disabled=true;el('plus').disabled=false;
 el('scene').style.touchAction='pan-y';el('scene').style.cursor='pointer';
 seek(t)
}
function goMixed(){
 let pair=mixedExample(rows);
 centerExample(pair.a?(pair.a.x+pair.b.x)/2:600,pair.year)
}
let plate=null,viewChoice=0;
function makePlate(pair){
 const {a,b}=pair;
 const l=min(a.l,b.l),r=max(a.l+a.w,b.l+b.w),t=min(a.t,b.t),bottom=max(a.y,b.y);
 const unit=min(742/(r-l),423/(bottom-t)),x0=400-(l+r)*unit*.5,y0=457-bottom*unit;
 const planes=[a,b].map(o=>{
   let ctx=surface(800,488,1.5);
   let p=o.p;
   const mix=clamp((p.h-6)/2);
   function add(m,opacity){
    ctx.globalAlpha=opacity;
    ctx.drawImage(sprite(p.kind,p.id%5,m),x0+o.l*unit,y0+o.t*unit,o.w*unit,o.h*unit)
   }
   if(mix<1)add(p.h<3?0:1,1-mix);
   if(mix>0)add(2,mix);
   return {pic:ctx.canvas,p,x:x0+o.x*unit,y:y0+o.y*unit}
 });
 // Compare the two rendered leaf layers, excluding bark and transparent pixels.
 const shade=surface(800,488),other=surface(800,488);
 shade.drawImage(planes[0].pic,0,0,800,488);other.drawImage(planes[1].pic,0,0,800,488);
 let im=shade.getImageData(0,0,800,488),d=im.data,q=other.getImageData(0,0,800,488).data,count=0;
 for(let i=0;i<d.length;i+=4){
  if(d[i+1]>d[i]+3&&q[i+1]>q[i]+3&&min(d[i+3],q[i+3])>38){
   d[i]=233;d[i+1]=45;d[i+2]=138;d[i+3]=216;count++
  }else d[i+3]=0
 }
 shade.putImageData(im,0,0);
 return {planes,mask:shade.canvas,count}
}
function paintPlate(){
 let c=el('crownView').getContext('2d');
 c.fillStyle=grad(c,0,488,'#cbe8f4','#ebf6f4','#e9f0d5');c.fillRect(0,0,800,488);
 c.fillStyle=grad(c,353,488,'#b8ce8f00','#87ab6e');c.fillRect(0,310,800,178);
 let r=rng(50);
 for(let i=0;i<760;i++){
  let x=r()*800,y=385+r()*110;
  oval(c,x,y,r()*7+2,r()*1.3+.3,i%2?'#57724b35':'#fcf2ab44',r()*.56-.28)
 }
 for(let v of [...plate.planes].sort((a,b)=>a.p.z-b.p.z)){
  if(viewChoice&&v.p.kind!==(viewChoice===1?'pine':'oak'))continue;
  oval(c,v.x,v.y,65,6,'#263c2342');c.drawImage(v.pic,0,0,800,488)
 }
 if(viewChoice===0&&el('overlap').checked)c.drawImage(plate.mask,0,0);
 many('#crownModes button').forEach((b,i)=>pressed(b,i===viewChoice));
 el('overlap').disabled=viewChoice!==0;
 el('crownView').setAttribute('aria-label',['陽樹と陰樹の枝葉'+(el('overlap').checked?'。葉の重なる範囲は赤紫色です。':''),'アカマツの枝葉','スダジイの枝葉'][viewChoice])
}
function openCrown(){
 goMixed();let pair=mixedExample(rows);
 if(!pair.a)return;
 plate=makePlate(pair);viewChoice=0;el('overlap').checked=true;
 el('cYear').textContent=year+'年後の混交林';
 el('heights').innerHTML='<span><i class="mark tri"></i>アカマツ '+format(pair.a.p.h)+' m</span><span><i class="mark dot"></i>スダジイ '+format(pair.b.p.h)+' m</span>';
 const next=bestFall(rows);
 el('followPine').hidden=next.p.id!==pair.a.p.id;
 el('followPine').textContent='このアカマツが倒れる様子を見る（'+(next.start-pair.year)+'年後）';
 paintPlate();el('crownDlg').showModal()
}
function bestFall(data){
 const pair=mixedExample(data);
 let choices=[];
 data.forEach((s,i)=>{
  for(let p of s.fallen)if(p.since===0&&p.kind==='pine'&&p.duration+i<=500){
   let cost=p.id===pair.a?.p.id?-1000:abs(i-pair.year)+abs(p.x-.5)*42-p.h*.6;
   choices.push({p,start:i,cost})
  }
 });
 return choices.sort((a,b)=>a.cost-b.cost)[0]
}
let specimen,rotFrame,rotRunning=false,rotTime=0,rotLast=0;

function startRot(go){
 rotRunning=go;cancelAnimationFrame(rotFrame);
 let b=el('rotPlay');b.innerHTML=ico(go?'pause':'play');b.setAttribute('aria-label',go?'一時停止':'再生');
 if(go){
  if(rotTime>=1)rotTime=0;
  rotLast=performance.now();rotFrame=requestAnimationFrame(rotTick)
 }
}
function rotTick(now){
 if(!rotRunning)return;
 rotTime=clamp(rotTime+min(120,now-rotLast)/14600);rotLast=now;paintRot();
 if(rotTime>=1)startRot(false);else rotFrame=requestAnimationFrame(rotTick)
}
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
function forestBackdrop(p){
 const c=surface(800,420),r=rng(524);
 c.drawImage(bg,0,0,800,356);
 for(let i=0;i<10;i++){
  const h=154+r()*154;
  c.drawImage(sprite(i%2?'oak':'pine',i%5,2),i*108-146,305-h,h*.93,h)
 }
 c.fillStyle=grad(c,0,315,'#def3ec7a','#d9ebce88','#97b17b96');
 c.fillRect(0,0,800,330);
 c.fillStyle=grad(c,288,340,'#667b43','#39482c','#745230');c.fillRect(0,288,800,132);
 for(let j=0;j<80;j++){
  let h=15+r()*57; c.drawImage(sprite(j%6?'fern':'herb',j%5,2,true),r()*850-35,300-h+r()*25,h,h)
 }
 for(let i=0;i<1000;i++){
  let x=r()*800,y=305+r()*34;oval(c,x,y,1+r()*5,.6+r(),i%2?'#c2945266':'#34261980',r()-.5)
 }
 c.drawImage(earthTex,0,332,800,184);
 c.fillStyle=grad(c,332,417,'#28180bea','#4d291699','#9e5c220a');c.fillRect(0,330,800,90);
 return c.canvas
}
function openLog(p,start){
 setPlaying(false);
 specimen={p,start,back:forestBackdrop(p)};
 rotTime=0;paintRot();el('rotDlg').showModal();
 startRot(!matchMedia('(prefers-reduced-motion: reduce)').matches)
}
function goLog(){
 const {p,start}=bestFall(rows);
 centerExample(p.x*1200,start-1);openLog(p,start)
}
function paintRot(){
 const {p,start,back}=specimen,c=el('rotView').getContext('2d'),t=rotTime;
 const f=clamp((t-.03)/.135),z=smooth((t-.18)/.105),d=clamp((t-.25)/.75);
 const n=Math.round(p.duration*d),step=t<.25?0:t<.51?1:t<.77?2:3;
 let alive=rows[start+n]?.fallen.find(o=>o.id===p.id);
 // The close-up uses the same stock curve even for a log that decays beyond the last year.
 const fraction=alive?alive.fraction:Math.pow(1-n/p.duration,1.5);
 c.drawImage(back,0,-z*72,800,420);
 const pair=mixedExample(rows);
 if(p.id===pair.a?.p.id&&z<1){
  const q=rows[start-1].plants.find(q=>q.id===pair.b.p.id);
  if(q){
   const hh=308*q.h/p.h,ww=treeWidth(q,hh);
   c.save();c.globalAlpha=1-z;
   const dx=clamp(abs(p.x-q.x)*1200*308/(p.h*14.5),68,155);
   c.drawImage(sprite('oak',q.id%5,q.h<8?1:2),255-dx-ww/2,320-hh*.985-z*72,ww,hh);
   c.restore()
  }
 }
 c.fillStyle=grad(c,315,420,'#8a512e00','#603a1f');c.fillRect(0,315,800,105);
 if(z>0){
   c.drawImage(earthTex,0,330-72*z,800,175);
   c.fillStyle=grad(c,330-72*z,419,'#261809e6','#48271986','#92604033');c.fillRect(0,330-72*z,800,175)
 }
 const ground=330-z*72;
 c.save();c.translate(255-154*z,ground);
 if(f<1)fallingSprite(c,p,f,308,treeWidth(p,308));
 if(f>.77){
  c.globalAlpha=clamp((f-.77)*5);
  if(z<1){
    c.save();c.translate(0,-6);c.rotate(PI/2);c.scale(.14,1);
    c.globalAlpha*=.7*(1-z);c.drawImage(sprite(p.kind,p.id%5,p.h<8?1:2),-142,-300,284,305);c.restore()
  }
  paintLog(c,257+341*z,16+67*z,d,p.id,p.kind,true)
 }
 if(d>.11){
  let r=rng(753);
  c.globalAlpha=clamp((d-.11)*2.4);
  for(let i=0;i<610;i++){
   let x=r()*608,y=r(),delay=r()*.46+.09;
   let k=smooth((d-delay)*2.8);
   if(k===0)continue;
   oval(c,x,1+k*86*y*y,1+2.6*r(),1+r(),i%4?'#28170fa6':'#d49a5d7d',r()-.5)
  }
  if(d<.91){
   c.globalAlpha=clamp((d-.11)*6)*clamp((.91-d)*6);
   for(let i=0;i<3;i++){
    let k=(d*4.6+i*.31)%1;
    c.save();c.globalAlpha*=sin(PI*k);
    let x=135+i*150+sin(6*k+i)*8,y=-58*(1-d)-45-k*78;
    oval(c,x,y,31,18,'#fffffff0');c.fillStyle='#436858';c.font='bold 19px sans-serif';c.textAlign='center';c.fillText('CO₂',x,y+6);
    c.restore()
   }
  }
 }
 c.restore();
 if(d>.56){
  let r=rng(71),k=smooth((d-.56)*2.4);
  c.globalAlpha=k;
  for(let i=0;i<16;i++){
   let h=(25+r()*73)*k;
   c.drawImage(sprite('fern',i%5,2,true),4+760*r()-h*.5,ground-h,h*1.2,h)
  }
  c.globalAlpha=1;
  c.fillStyle='#fffbef';c.font='bold 23px sans-serif';c.textAlign='center';c.fillText('土壌に残る有機物',400,355);
 }
 el('rotSince').textContent=f<.06?'倒れる前':f<.94?'倒木':n?'倒れてから '+n+' 年':'倒れた直後';
 el('rotSlider').value=Math.round(t*1000);el('rotSlider').setAttribute('aria-valuetext',el('rotSince').textContent);
 el('rotName').textContent=start+'年後に倒れる'+({pine:'アカマツ',oak:'スダジイ',shrub:'低木'})[p.kind];
 el('rotFraction').textContent='残った木材 '+(fraction>0&&fraction<.01?'1%未満':Math.round(fraction*100)+'%');
 el('rotNote').textContent='分解期間はモデル上で'+p.duration+'年です。倒れる方向は模式的に示し、倒れた後は幹と土壌を拡大しています。';
 el('rotText').textContent=[
 '木が倒れると林冠にすき間ができ、林床まで光が届きやすくなります。地面には倒れた幹や枝が残ります。',
 '菌類が木材の中に菌糸を伸ばし、有機物を分解します。分解者は呼吸によって二酸化炭素を放出します。',
 '分解の進んだ幹はもろくなります。小さくなった木片が落ち葉や土の粒と混ざっていきます。',
 '木材に含まれていた炭素の一部は、分解者の体やその遺骸などを経て、土壌中の有機物として残ります。'
 ][step];
 many('#rotSteps button').forEach((b,i)=>pressed(b,step===i))
}
function initObservation(){
 el('toCrown').onclick=openCrown;el('toLog').onclick=goLog;
 el('followPine').onclick=()=>{el('crownDlg').close();goLog()};
 many('#crownModes button').forEach((b,i)=>b.onclick=()=>{viewChoice=i;paintPlate()});
 el('overlap').onchange=paintPlate;
 el('rotPlay').onclick=()=>startRot(!rotRunning);
 el('rotReset').onclick=()=>{startRot(false);rotTime=0;paintRot()};
 el('rotSlider').oninput=e=>{startRot(false);rotTime=Number(e.target.value)/1000;paintRot()};
 many('#rotSteps button').forEach((b,i)=>b.onclick=()=>{
  startRot(false);rotTime=[0,.48,.68,.91][i];paintRot();if(i===0)startRot(true)
 });
 el('rotDlg').addEventListener('close',()=>startRot(false));
 function route(){
  if(!['#mixed','#fallen','#climax'].includes(location.hash))return;
  for(let d of many('dialog[open]'))d.close();
  if(location.hash==='#mixed')openCrown();
  if(location.hash==='#fallen')goLog();
  if(location.hash==='#climax')centerExample(600,350)
 }
 window.addEventListener('hashchange',route);route()
}
