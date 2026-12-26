'use strict';
const $=id=>document.getElementById(id);
const world=$('world'), detail=$('detail'), sim=new Experiment(760,400);
let material='water', kind='aqp', running=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let ctx, lastTime=0, lastUI=0, view='lipid', phase=0, detailKind='aqp';
const text=(id,value)=>{if($(id).textContent!==String(value))$(id).textContent=value};
const pressed=(btn,yes)=>btn.setAttribute('aria-pressed',String(yes));
const atoms={na:'Na⁺',k:'K⁺',glucose:'グルコース',water:'水',o2:'酸素',co2:'二酸化炭素'};
function setupChoices(){
  for(const [id,m] of Object.entries(materials)){
    const b=document.createElement('button');
    b.dataset.value=id;b.title=m.name;
    const icon=sprite(44,40,3,c=>{
      const size=id==='glucose'?1.17:1.52;
      c.scale(size,size);molecule(c,id,id==='water'?Math.PI: -.46);
    });
    icon.setAttribute('aria-hidden','true');
    const label=document.createElement('span');
    const ion=id==='na'||id==='k';
    label.textContent=ion?m.formula:m.name;
    const sub=document.createElement('small');
    sub.textContent=ion?(id==='na'?'ナトリウム':'カリウム'):m.formula;
    label.append(sub);b.append(icon,label);
    b.onclick=()=>{if(material===id)return;material=id;reset()};
    $('substances').append(b);
  }
  for(const [id,name] of Object.entries(proteins)){
    const b=document.createElement('button');b.dataset.value=id;
    if(id!=='none'){
      const icon=sprite(24,29,3,c=>{c.scale(.197,.197);drawProtein(c,id,id==='glut'?-1:1,0)});
      icon.setAttribute('aria-hidden','true');b.append(icon);
    }
    b.append(document.createTextNode(id==='none'?'なし（リン脂質二重層のみ）':name));
    b.onclick=()=>{if(kind===id)return;kind=id;reset(true)};
    $('proteins').append(b);
  }
}
function fit(){
  const rect=world.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const h=406,w=Math.max(372,rect.width/rect.height*h);
  sim.setSize(w,h);
  ctx=fitCanvas(world,w,h);
  renderWorld(ctx,sim);
}
function reset(reopen=false){
  const out=+$('outside').value,ins=+$('inside').value;
  text('initOut',out);text('initIn',ins);
  sim.reset(material,kind,out,ins,reopen||!isIonChannel(kind)||sim.open!==false);
  for(const [id,choice] of [['substances',material],['proteins',kind]]){
    for(const b of $(id).children)pressed(b,b.dataset.value===choice);
  }
  $('units').textContent=material==='water'?'目印を付けた水の相対値':'相対値';
  explain();update();lastTime=0;
  if(ctx)renderWorld(ctx,sim);
}
function explain(){
  const m=sim.m;
  const absent=kind==='none';
  const type=atoms[material];
  const insertion=absent?'膜タンパク質がないため、':(sim.match?'チャネルが閉じているため、':proteins[kind]+'は'+type+'を通さないため、');
  let title,body;
  if(material==='o2'||material==='co2'){
    title=type+'はリン脂質二重層を直接通る';
    body=type+'は小さな非極性分子です。膜の内部の疎水性の部分に溶け込みやすく、膜タンパク質がなくても単純拡散で移動します。';
  }else if(material==='water'){
    title=sim.match?'水はどちらの経路を多く通る？':'水はリン脂質二重層も少しずつ通る';
    body='水は小さな極性分子です。'+(sim.match?'膜を直接通る水と、アクアポリンの細い孔を通る水の回数を比べてみよう。':'アクアポリンを選んで、同じ時間に通る水分子の数を比べてみよう。')+' 図に示すのは目印を付けた水分子だけです。';
  }else if(material==='glucose'){
    title=sim.match?'輸送体は交互に片側ずつ開く':'グルコースは膜を直接通りにくい';
    body=sim.match?'グルコースが結合すると、輸送体（GLUT）はいったん両側を閉じ、反対側に開いて分子を放します。初期濃度を逆にするとどうなるでしょう。':'グルコースは比較的大きく、極性のあるヒドロキシ基を複数もちます。グルコース輸送体（GLUT）を選び、膜を通るときの形の変化を観察しよう。';
  }else{
    title=sim.accessible?type+'は開いた'+proteins[kind]+'を通る':type+'は電荷をもつため、膜を直接通りにくい';
    body=(sim.accessible?'チャネルの孔の内側では、特定のイオンと相互作用する部分が選択性に関わります。もう一方のイオンに切り替えてみよう。':insertion+type+'の通過は起こりません。'+proteins[m.via]+'を開いてみよう。')+' 膜電位は0 mVに固定しています。';
  }
  if(sim.outside+sim.inside===0){title='観察する粒子は0個です';body='細胞外か細胞内の初期濃度を上げると、粒子が現れます。'+(material==='water'?'目印を付けていない水は両側にあります。':'')}
  text('reason',title);text('why',body);
  text('via',absent?'膜タンパク質':proteins[kind]);
  $('gate').hidden=!isIonChannel(kind);
  text('gate',sim.open?'閉じる':'開く');
  $('gate').setAttribute('aria-label',proteins[kind]+'を'+(sim.open?'閉じる':'開く'));
}
function status(){
  if(isIonChannel(kind)){
    if(!sim.open)return sim.busy?'通過後に閉じます':sim.gate>0?'閉じる途中':'閉状態';
    if(sim.gate<1)return '開く途中';
    if(sim.m.direct)return '開状態・脂質二重層を直接通過';
    return sim.match?'開状態・促進拡散':'開状態・'+atoms[material]+'は孔を通らない';
  }
  if(sim.match&&kind==='glut'){
    if(!sim.busy)return 'GLUT・'+(sim.gate<0?'細胞外側':'細胞内側')+'に開く';
    const a=sim.busy.trip,u=(a.age-a.pre)/a.duration;
    return 'GLUT・'+(u<0?'結合部位が開く':u<.31?'グルコースが結合':u<.54?'両側を閉じる':u<.71?'反対側に開く':'グルコースを放出');
  }
  if(sim.match)return '単純拡散 ＋ 促進拡散（水チャネル）';
  if(sim.m.direct)return kind==='none'?'単純拡散':'単純拡散・脂質二重層を直接通過';
  return kind==='none'?'膜をほとんど通らない':'このタンパク質は'+atoms[material]+'を通さない';
}
function update(){
  text('nowOut',sim.outside);text('nowIn',sim.inside);
  text('down',sim.down);text('up',sim.up);text('simple',sim.simple);text('mediated',sim.assisted);
  const n=sim.down-sim.up;
  text('net',n===0?'0 個':(n>0?'内へ ':'外へ ')+Math.abs(n)+' 個');
  text('timer',sim.time.toFixed(1)+' 秒');
  text('route',status());
}
function playLabel(){
  $('run').innerHTML=running?'<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-width="4.5" d="M8 5v14M16 5v14"/></svg>一時停止':'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 4v16l14-8Z"/></svg>再生';
}
function toggle(){
  running=!running;lastTime=0;playLabel();update();
}
$('run').onclick=toggle;
$('reset').onclick=()=>reset();
$('gate').onclick=()=>{
  sim.open=!sim.open;
  if(!running&&!sim.busy){sim.gate=Number(sim.open);renderWorld(ctx,sim)}
  explain();update();
};
$('outside').oninput=$('inside').oninput=()=>reset();
$('swap').onclick=()=>{
  const a=$('outside').value;$('outside').value=$('inside').value;$('inside').value=a;reset();
};
$('equal').onclick=()=>{
  const mean=Math.round((+$('outside').value + +$('inside').value)/2);
  $('outside').value=$('inside').value=mean||15;reset();
};
function animate(now){
  if(!document.hidden&&running&&!detail.open&&!$('passiveView').hidden){
    const dt=lastTime?Math.min(.1,(now-lastTime)/1000):0;
    if(dt>=1/62||!lastTime){
      lastTime=now;
      let left=dt*Number($('speed').value);
      while(left>0){
        const step=Math.min(1/60,left);
        sim.step(step);left-=step;
      }
      renderWorld(ctx,sim);
      if(now-lastUI>=80){lastUI=now;update()}
    }
  }else lastTime=0;
  requestAnimationFrame(animate);
}

// Magnified, manually controlled cross sections. Freeze the experiment
// while inspecting a structure so that no counts are missed.
function label(c,name,x,y,tx,ty){
  const dir=x<0?1:-1;
  c.save();c.font='bold 14px system-ui,sans-serif';
  c.textAlign=x<0?'left':'right';c.textBaseline='middle';
  const edge=x+dir*(c.measureText(name).width+6);
  c.lineJoin='round';
  const pts=[[edge,y],[(edge+tx)/2,y],[tx,ty]];
  strand(c,pts,'#ffffffed',4);strand(c,pts,'#325750',1.4);
  disk(c,tx,ty,3,'#164f45','#fff',1);
  c.lineWidth=5;c.strokeStyle='#ffffffee';c.strokeText(name,x,y);
  c.fillStyle='#153e36';c.fillText(name,x,y);c.restore();
}
function drawDetail(){
  if(!detail.open)return;
  const el=$('closeup'),b=el.getBoundingClientRect();
  const W=Math.max(360,Math.min(510,b.width)),H=W*b.height/b.width;
  const c=fitCanvas(el,W,H),z=Math.min(H/186,W/244);
  const lipidView=view==='lipid',type=detailKind,carrier=type==='glut';
  const g=carrier?[-1,-1,0,1,1][phase]:type==='aqp'?1:phase;
  c.save();c.scale(z,z);
  if(lipidView){
    membrane(c,W/z,'none',0,0);
    c.fillStyle='#ffffff86';c.fillRect(-W/z/2,-H/z/2,W/z,H/z);
    for(const s of [-1,1]){
      c.save();c.translate(9.2,46*s);c.scale(-s,-s);lipid(c,0);c.restore();
    }
  }else{
    membrane(c,W/z,type,0,g);
    if(carrier)drawParticle(c,'glucose',0,[-73,0,0,0,73][phase],0,.87);
    else if(type==='aqp')for(let i=-2;i<=2;i++)drawParticle(c,'water',0,i*24,i*.6,.78);
    else drawParticle(c,type,0,g?-22:-65,0,.9);
  }
  c.restore();
  const x=W/2-12,y=H/2-17;
  let heading,info;
  if(lipidView){
    label(c,'親水性の頭部',-x,-y,9.2*z,-46*z);
    label(c,'疎水性の尾部',x,0,12*z,-18*z);
    label(c,'親水性の頭部',-x,y,9.2*z,46*z);
    heading='水に接する頭部と、内側を向く2本の尾部';
    info='リン脂質は、リン酸を含む親水性の頭部と疎水性の尾部をもちます。2層の尾部が向き合うため、電荷をもつイオンなどは膜の内部に入りにくくなります。尾部の一方にシス型二重結合による折れ曲がりを描いています。';
  }else if(carrier){
    label(c,'細胞外側',-x,-y,-24*z,-57*z);label(c,'細胞内側',x,y,24*z,57*z);
    heading=['外側に開く','グルコースが結合','両側が閉じる','内側に開く','グルコースが離れる'][phase];
    info='グルコース輸送体（GLUT）の形が変わると、結合部位が接する側が切り替わります。ここでは細胞外から内への一例を示します。逆向きにも運べます。';
  }else if(type==='aqp'){
    label(c,'水分子',-x,-y,0,-48*z);label(c,'狭い孔',x,y*.45,0,2*z);
    heading='アクアポリンの中では水分子が一列に並ぶ';
    info='孔の狭い部分の形や化学的な性質によって、水分子は通りますが、Na⁺やK⁺はほとんど通りません。図は一つの孔を通る断面です。';
  }else{
    label(c,'選択フィルター',-x,-y,-10*z,-26*z);
    label(c,'ゲート',x,y*.65,6*z*g,29*z);
    heading=proteins[type]+(phase?'が開いた状態':'が閉じた状態');
    info='選択フィルターはイオンの大きさや周囲の原子との相互作用によって、通しやすいイオンを選びます。ゲートが閉じると、そのイオンも通過できません。';
  }
  text('detailHeading',heading);text('detailText',info);
  el.setAttribute('aria-label',heading+'。'+info);
  [...$('steps').children].forEach((button,i)=>pressed(button,phase===i));
}
function chooseView(next){
  view=next;
  phase=isIonChannel(detailKind)?Number(sim.open):0;
  for(const b of $('views').children)pressed(b,b.dataset.view===view);
  $('steps').replaceChildren();
  const labels=view==='lipid'||detailKind==='aqp'?[]:detailKind==='glut'?['外向き','結合','閉塞','内向き','放出']:['閉じる','開く'];
  labels.forEach((label,i)=>{
    const b=document.createElement('button');b.textContent=label;
    b.onclick=()=>{phase=i;drawDetail()};$('steps').append(b);
  });
  drawDetail();
}
for(const b of $('views').children)b.onclick=()=>chooseView(b.dataset.view);
$('zoom').onclick=()=>{
  detailKind=kind;
  const b=$('views').lastElementChild;
  b.hidden=kind==='none';b.textContent=proteins[kind];
  update();detail.showModal();chooseView(kind==='none'?'lipid':'protein');
};
$('close').onclick=()=>detail.close();
detail.addEventListener('close',()=>{lastTime=0});
setupChoices();reset(true);playLabel();fit();
new ResizeObserver(fit).observe(world);
new ResizeObserver(drawDetail).observe($('closeup'));
document.addEventListener('visibilitychange',()=>{lastTime=0});
requestAnimationFrame(animate);
