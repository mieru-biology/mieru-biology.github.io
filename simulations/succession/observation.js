// 実際に光不足で枯れる陽樹と、その隣で育つ陰樹、さらに反対側の陽樹を追跡。
const canopyRuns=new WeakMap();
function mixedExample(data){
 if(canopyRuns.has(data))return canopyRuns.get(data);
 const first=data.findIndex(s=>s.stage===5), choices=[];
 data.forEach((s,death)=>{
  for(const dead of s.fallen){
   if(dead.since||dead.kind!=='pine'||dead.cause!=='shade'||dead.h<10||death+dead.duration>500)continue;
   const trees=data[death-1].plants, a=trees.find(p=>p.id===dead.id);
   if(a.received>=a.need||a.withoutOak<a.need)continue;
   const onset=death-1-a.stress;
   for(const b of trees.filter(p=>p.kind==='oak'&&p.h>a.h*.8)){
    let gap=abs(b.x-a.x)*55;
    if(gap>=4)continue;
    for(const c of trees.filter(p=>p.kind==='pine'&&p.h>10&&(p.x-b.x)*(b.x-a.x)>0)){
     let gap2=abs(c.x-b.x)*55;
     if(gap2>6)continue;
     const ids=[a.id,b.id,c.id],get=t=>ids.map(id=>data[t].plants.find(p=>p.id===id));
     let early=onset;
     while(early>0&&get(early-1).every((p,i)=>p&&p.h>(i===1?3.5:10)))early--;
     if(early+9>=onset)continue;
     let overlap=onset-2;
     while(overlap>early+1&&get(overlap)[1].h>get(overlap)[0].h*.82)overlap--;
     const steps=[early,overlap,onset+Math.floor(a.stress*.51),death-1];
     const year=data[onset].stage===5?onset:first;
     const score=(get(early)[1].h<get(early)[0].h*.65?100:0)-40*c.decline+(year===onset?45:0)+min(3,gap,gap2)*7-abs(a.x-.5)*18-abs(death-first)*.24+(a.withoutOak-a.received)*.24;
     choices.push({a:{p:a,x:a.x*1200},b:{p:b,x:b.x*1200},ids,year,steps,death,get,score})
    }
   }
  }
 });
 const best=choices.sort((a,b)=>b.score-a.score)[0]||{year:max(0,first)};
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
let plate=null,viewChoice=0,crownTimer=0;
const crownLayers=[];
function makePlate(pair,t){
 const final=pair.get(pair.death-1),trees=pair.get(t);
 const unit=386/max(...final.map(p=>p.h));
 // 抽出した3本を同じ縮尺・位置で追跡する。奥行きを省き、左右の間隔を見やすく調整。
 const side=trees[0].x<trees[1].x?-1:1;
 const planes=trees.map((p,i)=>{
   const x=400+side*[132,0,-161][i],h=p.h*unit,w=treeWidth(p,h)*.98;
   return {p,x,h,w,y:432,layer:i}
 });
 return {pair,t,planes,side}
}
function paintCrown(c,v){
 const {p,x,y,w,h}=v;
 const mix=clamp((p.h-6)/2);
 function add(m,opacity){
   c.save();c.globalAlpha=opacity;
   c.drawImage(sprite(p.kind,p.id%5,m,false,damageOf(p)),x-w/2,y-h*.985,w,h);c.restore()
 }
 if(mix<1)add(p.h<3?0:1,1-mix);
 if(mix>0)add(2,mix)
}
function markIntersections(c){
 if(!crownLayers.length)for(let i=0;i<2;i++)crownLayers.push(surface(800,488));
 for(let ctx of crownLayers)ctx.clearRect(0,0,800,488);
 for(let v of plate.planes)paintCrown(crownLayers[v.layer===1?1:0],v);
 // 木の幹を除き、横から見たとき両方に緑の葉がある画素だけを示す。
 const im=crownLayers[0].getImageData(0,0,800,488),d=im.data,q=crownLayers[1].getImageData(0,0,800,488).data;
 let count=0;
 for(let i=0;i<d.length;i+=4){
  if(d[i+1]>d[i]+3&&q[i+1]>q[i]+3&&min(d[i+3],q[i+3])>38){
   d[i]=233;d[i+1]=45;d[i+2]=138;d[i+3]=216;count++
  }else d[i+3]=0
 }
 crownLayers[0].putImageData(im,0,0);c.drawImage(crownLayers[0].canvas,0,0);
 plate.count=count
}
function paintPlate(){
 let c=el('crownView').getContext('2d');
 c.save();c.scale(2,2);
 c.fillStyle=grad(c,0,488,'#cbe8f4','#ebf6f4','#e9f0d5');c.fillRect(0,0,800,488);
 c.fillStyle=grad(c,353,488,'#b8ce8f00','#87ab6e');c.fillRect(0,310,800,178);
 let r=rng(50);
 for(let i=0;i<760;i++){
  let x=r()*800,y=401+r()*90;
  oval(c,x,y,r()*7+2,r()*1.3+.3,i%2?'#57724b35':'#fcf2ab44',r()*.56-.28)
 }
 const {planes,t,pair}=plate;
 for(let i of [2,1,0]){
  let v=planes[i];
  if(viewChoice&&v.p.kind!==(viewChoice===1?'pine':'oak'))continue;
  oval(c,v.x,v.y,69,7,'#263c2342');paintCrown(c,v);
  let label=['陽樹 A','陰樹','陽樹 B'][i];
  c.fillStyle=i===1?'#006960':'#984310';
  c.beginPath();c.roundRect(v.x-58,441,116,39,11);c.fill();
  c.fillStyle='white';c.font='bold 26px sans-serif';c.textAlign='center';c.fillText(label,v.x,470)
 }
 if(viewChoice===0&&el('overlap').checked)markIntersections(c);
 c.restore();
 many('#crownModes button').forEach((b,i)=>pressed(b,i===viewChoice));
 el('overlap').disabled=viewChoice!==0;
 const index=pair.steps.reduce((i,t0,j)=>t>=t0?j:i,0);
 many('#crownSteps button').forEach((b,i)=>pressed(b,i===index));
 const [a,b,other]=planes.map(v=>v.p);
 el('cYear').textContent=t+'年後';
 el('crownView').setAttribute('aria-label',t+'年後。'+['陽樹2本の間の陰樹。陽樹Aは'+(plate.side<0?'左':'右')+'。'+(el('overlap').checked?'緑の葉の重なりを赤紫色で表示。':''),'アカマツの枝葉','スダジイの枝葉'][viewChoice]);
 el('heights').innerHTML='<span><i class="mark tri"></i>陽樹 A '+format(a.h)+' m</span><span><i class="mark dot"></i>陰樹 '+format(b.h)+' m</span><span><i class="mark tri"></i>陽樹 B '+format(other.h)+' m</span>';
 for(const [id,val] of [['realLight',a.received],['openLight',a.withoutOak]]){
   el(id).textContent=format(val)+'%';el(id).previousElementSibling.style.setProperty('--amount',val+'%')
 }
 el('crownText').textContent=t===pair.death-1?
  '光不足が続いた陽樹 A は翌年に枯れます。陽樹 B の樹冠には、今も開けた場所の'+Math.round(other.received)+'%の光が届きます。':
  a.decline>.1?'光不足が続き、陽樹 A は下の枝から葉が減っています。樹冠の上部と下部の明るさは、それぞれ'+Math.round(a.zones[0])+'%と'+Math.round(a.zones[2])+'%です。':
  b.h<a.h*.63?'2本のアカマツの間で、弱い光にも耐えるスダジイが育ちます。中央の木の高さに注目しましょう。':
  'スダジイがアカマツの枝の高さまで伸びました。陰樹の葉が陽樹 A に届く光をどれくらい遮っているでしょうか。';
 el('followPine').textContent=pair.death+'年後の倒木と分解を見る'
}
function crownYear(t){
 plate=makePlate(mixedExample(rows),t);paintPlate()
}
function playCrown(go){
 clearTimeout(crownTimer);crownTimer=0;
 el('crownPlay').innerHTML=ico(go?'pause':'play');
 el('crownPlay').setAttribute('aria-label',go?'成長を一時停止':'成長を再生');
 if(!go)return;
 const {pair}=plate;
 if(plate.t===pair.death-1)crownYear(pair.steps[0]);
 function next(){
   if(!el('crownDlg').open)return;
   crownYear(plate.t+1);
   if(plate.t===pair.death-1)playCrown(false);
   else crownTimer=setTimeout(next,plate.t>=pair.death-12?380:135)
 }
 crownTimer=setTimeout(next,320)
}
function openCrown(){
 goMixed();let pair=mixedExample(rows);
 if(!pair.a)return;
 viewChoice=0;el('overlap').checked=false;playCrown(false);
 crownYear(pair.steps[0]);el('crownDlg').showModal();el('crownDlg').scrollTop=0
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
   c.drawImage(sprite('oak',q.id%5,q.h<8?1:2),255+(q.x>p.x?1:-1)*dx-ww/2,320-hh*.985-z*72,ww,hh);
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
    c.globalAlpha*=.7*(1-z);c.drawImage(sprite(p.kind,p.id%5,p.h<8?1:2,false,damageOf(p)),-142,-300,284,305);c.restore()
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
 el('rotName').textContent=start+'年後　'+({pine:'アカマツ',oak:'スダジイ',shrub:'低木'})[p.kind]+'（'+(p.cause==='shade'?'光不足':'寿命')+'で枯死）';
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
 el('crownPlay').onclick=()=>playCrown(!crownTimer);
 many('#crownSteps button').forEach((b,i)=>b.onclick=()=>{playCrown(false);crownYear(plate.pair.steps[i])});
 el('crownDlg').addEventListener('close',()=>playCrown(false));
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
