'use strict';
const duration=Number($('time').max);
const phases=[
 {start:0,pose:8.2,name:'隔離膜の形成',short:'膜の形成'},
 {start:12,pose:13.7,name:'膜の閉鎖',short:'膜の閉鎖'},
 {start:17.5,pose:19.85,name:'融合',short:'融合'},
 {start:25,pose:34.45,name:'分解',short:'分解'},
 {start:39,pose:50.75,name:'再利用',short:'再利用'}
];
function note(t){
 if(t<3.8)return mode?'細胞質にあるタンパク質が、どう再利用されるかを見てみましょう。':'ミトコンドリアが膨らみ、内膜のひだが乱れる例を見てみましょう。';
 if(t<12)return mode?'平たい袋状の隔離膜が伸び、タンパク質を含む細胞質の一部を包みます。':'平たい袋状の隔離膜が伸びて、傷んだミトコンドリアを包みます。';
 if(t<17.5)return '隔離膜の縁が閉じ、２枚の膜で囲まれたオートファゴソームができます。';
 if(t<21.75)return '外膜とリソソームの膜が融合し、接触した場所にできた小さな孔が広がります。';
 if(t<25)return '融合してできたオートリソソームの中で、分解酵素が内膜の周りに広がります。';
 if(t<30)return '酸性の環境で分解酵素が働き、触れた部分から内膜を分解します。';
 if(t<34.7)return mode?'中身のタンパク質が、短いアミノ酸の鎖（ペプチド）に分解されます。':'ミトコンドリアのタンパク質が、短い鎖（ペプチド）に分解されます。';
 if(t<39)return 'ペプチドがさらに分解され、アミノ酸が１つずつ離れます。';
 if(t<43)return 'アミノ酸が膜の輸送体を通り、細胞質基質に戻ります。';
 if(t<45)return '酵素の働きで、アミノ酸が対応するtRNAに結合します。';
 if(t<48)return 'tRNAがアミノ酸をリボソームに運びます。';
 if(t<51)return '運ばれたアミノ酸に、合成中のタンパク質の鎖がつながります。';
 return '再利用されたアミノ酸を含む新しいタンパク質が、リボソームから離れます。'
}
function miniature(node,idx){
 let old=c;c=node.getContext('2d');c.save();c.clearRect(0,0,node.width,node.height);
 c.translate(node.width/2,node.height/2);c.scale(node.width/550,node.width/550);c.lineJoin=c.lineCap='round';
 if(idx===-1){stamp(mito,0,0,501,334,-.37)}
 else if(idx===-2){stamp(coil,0,0,494,494,.23)}
 else{
  c.scale(1.14,1.14);
  if(idx===0)bowl(0,0,166,126,.58,false);
  else if(idx===1){shell(0,0,166,false);inward(0,0,126,0)}
  else if(idx===2){
    c.scale(.85,.85);merged(-67,0,157,102,20.7);
    inward(-67,0,124,0);
    for(let i=0;i<6;i++)stamp(enzyme,155+47*cos(i*1.05),50*sin(i*1.05),50,50,i)
  }else if(idx===3){
    shell(0,0,161,true);
    for(let i=0;i<8;i++)stamp(enzyme,112*cos(i*.795),110*sin(i*.795),51,51,i);
    for(let k=0;k<10;k++){let u=k*2.4;stamp(amino,sqrt(k)*26*cos(u),sqrt(k)*25*sin(u),47,47)}
  }else{
    shell(-64,0,132,true);
    for(let i=0;i<4;i++)stamp(enzyme,-64+76*cos(i*1.57),78*sin(i*1.57),48,48,i);
    gate(-64,0,132,-.45,42);
    for(let i=0;i<5;i++)stamp(amino,-69+63*i,-19*i+11*cos(i),45,45);
    for(let i=0;i<4;i++)stamp(amino,113+i*22,60+28*sin(i*1.7),45,45)
  }
  if(idx<3){
    if(mode)stamp(material,idx===2?-67:0,0,224,166);else stamp(mito,idx===2?-67:0,0,216,144,-.34);
    if(idx===0)bowl(0,0,166,126,.58,true)
  }
 }
 c.restore();c=old
}
const tabs=phases.map((phase,i)=>{
 const btn=document.createElement('button'),thumb=document.createElement('canvas');
 thumb.width=189;thumb.height=162;thumb.setAttribute('aria-hidden','true');
 btn.append(thumb,phase.short);btn.title=phase.name;btn.setAttribute('aria-label',(i+1)+'．'+phase.name);
 btn.addEventListener('click',()=>{setPlay(false);seek(phase.pose)});
 $('steps').append(btn);
 if(i){let tick=document.createElement('i');tick.style.left=phase.start/duration*100+'%';$('ticks').append(tick)}
 return btn
});
function choose(next){
 mode=next;
 ['organelle','protein'].forEach((id,i)=>$(id).setAttribute('aria-pressed',i===mode));
 tabs.forEach((el,i)=>miniature(el.firstChild,i));update()
}
miniature($('organelle').firstElementChild,-1);miniature($('protein').firstElementChild,-2);
$('organelle').onclick=()=>choose(0);$('protein').onclick=()=>choose(1);
let prev=-1,oldText='',timer=0,frame=0,oldMode=-1;
function update(){
 const idx=phases.reduce((a,b,i)=>time>=b.start?i:a,0);
 if(prev!==idx){
  $('num').textContent=idx+1;$('name').textContent=phases[idx].name;
  tabs.forEach((el,i)=>{if(idx===i)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});prev=idx
 }
 const txt=note(time);
 if(txt!==oldText||mode!==oldMode){oldMode=mode;
  $('description').textContent=txt;oldText=txt;
  $('scene').setAttribute('aria-label',(mode?'細胞質のタンパク質':'ミトコンドリア')+'のオートファジー。'+txt)
 }
 let t=Math.floor(time);
 $('now').textContent='0:'+String(t).padStart(2,'0');
 $('time').value=time;
 $('time').setAttribute('aria-valuetext',t+'秒、'+phases[idx].name);
 $('time').parentNode.style.setProperty('--pct',time/duration*100+'%');
 drawScene()
}
function seek(v){time=max(0,min(duration,v));if(time===duration&&playing)setPlay(false);update();if(!playing)playLabel()}
function playLabel(){
 const name=playing?'一時停止':time===duration?'もう一度':'再生';
 $('toggle').querySelector('use').setAttribute('href',playing?'#pause':'#play');
 $('toggle').querySelector('span').textContent=name
}
function loop(now){
 if(!playing)return;
 if(timer){time=min(duration,time+min(1,(now-timer)/1000)*rate);update()}
 timer=now;
 if(time>=duration)setPlay(false);else frame=requestAnimationFrame(loop)
}
function setPlay(v){
 cancelAnimationFrame(frame);timer=0;playing=v;
 if(playing){if(time>=duration)seek(0);frame=requestAnimationFrame(loop)}
 playLabel()
}
$('toggle').onclick=()=>setPlay(!playing);
$('rewind').onclick=()=>{setPlay(false);seek(0)};
$('time').oninput=e=>{setPlay(false);seek(+e.target.value)};
$('rate').onchange=e=>rate=+e.target.value;
$('labels').onchange=e=>{show=e.target.checked;drawScene()};
$('track').onchange=e=>{tracking=e.target.checked;drawScene()};
$('help').onclick=()=>{setPlay(false);$('guide').showModal()};
$('dismiss').onclick=()=>$('guide').close();
$('guide').addEventListener('click',e=>{const r=$('guide').getBoundingClientRect();if(e.target===$('guide')&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))$('guide').close()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPlay(false)});
const viewer=$('viewer');
function theater(on){
 viewer.classList.toggle('big',on);document.body.classList.toggle('theater',on);
 $('expand').querySelector('use').setAttribute('href',on?'#exit':'#full');
 $('expand').title=on?'全画面を終了':'全画面表示';$('expand').setAttribute('aria-label',$('expand').title)
}
$('expand').onclick=async()=>{
 if(viewer.classList.contains('big')){
  if(document.fullscreenElement){try{await document.exitFullscreen()}catch{}}
  theater(false)
 }else{
  theater(true);try{if(viewer.requestFullscreen)await viewer.requestFullscreen()}catch{}
 }
};
document.addEventListener('fullscreenchange',()=>theater(!!document.fullscreenElement));
document.addEventListener('keydown',e=>{
 if($('guide').open||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='Escape'&&!document.fullscreenElement)theater(false);
 if(e.target.matches('input,select,summary')||e.target.closest('dialog,.more'))return;
 if(e.code==='Space'&&(!e.target.closest('button,a')||e.target.closest('#toggle'))){
  e.preventDefault();setPlay(!playing)
 }
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();setPlay(false);seek(time+(e.key==='ArrowRight'?1:-1))}
});
const quiz=[
 ['リソソームの膜と融合するのは、オートファゴソームのどの膜？',['内膜','外膜','内膜と外膜の両方'],1,'外膜が融合したあとも、内膜はしばらく中身を包んでいます。',24.9],
 ['リソソームの分解酵素が働かないと、何が起こるだろう？',['内膜や中身が残る','アミノ酸が多くできる','隔離膜が伸びなくなる'],0,'内膜や中身の分解には酵素が必要です。分解が進まないと、再利用できるアミノ酸も減ります。',25.7],
 ['分解で生じたアミノ酸は、何の材料になる？',['DNA','デンプン','タンパク質'],2,'アミノ酸は細胞質基質に戻り、リボソームで新しいタンパク質を合成する材料になります。',53.9]
];
let q=0;
function present(){
 let [text,list,answer,explain,when]=quiz[q];
 $('question').textContent='問'+(q+1)+'　'+text;
 $('choices').replaceChildren();$('result').textContent='';$('next').hidden=true;
 list.forEach((txt,i)=>{
  const el=document.createElement('button');el.textContent=txt;el.setAttribute('aria-pressed','false');
  el.onclick=()=>{
   [...$('choices').children].forEach(b=>b.setAttribute('aria-pressed',b===el));
   $('result').textContent=(answer===i?'正解です。':'答えは「'+list[answer]+'」です。')+explain;
   $('next').hidden=false;$('next').textContent=q===2?'もう一度解く':'次の問い'
  };$('choices').append(el)
 });
 $('observe').textContent=q===1?'酵素が働く様子を見る':'図で確かめる';
 $('observe').onclick=()=>{
  setPlay(false);show=$('labels').checked=true;
  seek(when);viewer.scrollIntoView({block:'center'})
 }
}
$('next').onclick=()=>{q=(q+1)%quiz.length;present()};
choose(0);present();resizeScene();
new ResizeObserver(resizeScene).observe($('tank'));

// Include the current question but do not transmit a student's answer.
window.MieruLesson={
 capture:()=>[mode,Math.round(time*1000),$('rate').value,show,tracking,$('challenge').open,q],
 restore(a){
  if(!Array.isArray(a)||a.length!==7)return false;
  const [object,ms,speed,names,trace,open,index]=a;
  if(![0,1].includes(object)||!Number.isInteger(ms)||ms<0||ms>duration*1000||
     ![...$('rate').options].some(o=>o.value===speed)||
     ![names,trace,open].every(v=>typeof v==='boolean')||
     !Number.isInteger(index)||index<0||index>=quiz.length)return false;
  setPlay(false);
  $('rate').value=speed;rate=+speed;
  show=$('labels').checked=names;
  tracking=$('track').checked=trace;
  q=index;present();$('challenge').open=open;
  choose(object);seek(ms/1000);
  return true
 }
};
