'use strict';
const phases=[
 {start:0,pose:0,name:'隔離膜の形成',short:'膜の形成'},
 {start:6.1,pose:7.75,name:'膜の閉鎖',short:'膜の閉鎖'},
 {start:12.85,pose:15.05,name:'融合',short:'融合'},
 {start:19,pose:24.7,name:'分解',short:'分解'},
 {start:26.8,pose:34,name:'再利用',short:'再利用'}
];
function note(t){
 if(t<6.1)return mode?'隔離膜が伸びて、タンパク質を含む細胞質の一部を包み込んでいきます。':'隔離膜が伸びて、傷んだミトコンドリアを包み込んでいきます。';
 if(t<12.85)return '隔離膜の縁が閉じ、２枚の膜で囲まれたオートファゴソームができます。';
 if(t<16.55)return 'オートファゴソームの外膜が、分解酵素を含むリソソームの膜と融合します。';
 if(t<19)return '融合してできた袋をオートリソソームといいます。内膜はまだ残っています。';
 if(t<22.35)return '酸性の環境でリソソームの分解酵素が働き、まず内膜が分解されます。';
 if(t<26.8)return mode?'内膜の中にあったタンパク質が分解され、アミノ酸が生じます。':'ミトコンドリアの成分が分解されます。タンパク質からはアミノ酸が生じます。';
 if(t<30.2)return 'アミノ酸が膜の輸送体を通って、細胞質基質に戻ります。';
 return 'アミノ酸の一部は、リボソームで新しいタンパク質を合成する材料になります。'
}
function miniature(node,idx){
 let old=c;c=node.getContext('2d');c.save();c.clearRect(0,0,node.width,node.height);
 c.translate(node.width/2,node.height/2);c.scale(node.width/550,node.width/550);c.lineJoin=c.lineCap='round';
 if(idx===-1){stamp(mito,0,0,526,312,-.37)}
 else if(idx===-2){stamp(coil,0,0,494,494,.23)}
 else{
  c.scale(1.14,1.14);
  if(idx===0)cup(0,0,166,126,.625);
  else if(idx===1){shell(0,0,166,false);inward(0,0,126,0)}
  else if(idx===2){
    c.scale(.85,.85);merged(-74,0,157,102,.2,-11,180);
    inward(-67,0,124,0);
    for(let i=0;i<6;i++)stamp(enzyme,155+47*cos(i*1.05),50*sin(i*1.05),50,50,i)
  }else if(idx===3){
    shell(0,0,161,true);
    for(let i=0;i<8;i++)stamp(enzyme,112*cos(i*.795),110*sin(i*.795),51,51,i);
    for(let k=0;k<10;k++){let u=k*2.4;stamp(amino,sqrt(k)*26*cos(u),sqrt(k)*25*sin(u),47,47)}
  }else{
    shell(-64,0,132,true);
    for(let i=0;i<4;i++)stamp(enzyme,-64+76*cos(i*1.57),78*sin(i*1.57),48,48,i);
    gate(-64,0,132,-.45,31);
    for(let i=0;i<5;i++)stamp(amino,-69+63*i,-19*i+11*cos(i),45,45);
    for(let i=0;i<4;i++)stamp(amino,113+i*22,60+28*sin(i*1.7),45,45)
  }
  if(idx<3){
    if(mode)stamp(material,idx===2?-67:0,0,224,166);else stamp(mito,idx===2?-67:0,0,218,131,-.34)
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
 if(i){let tick=document.createElement('i');tick.style.left=phase.start/36*100+'%';$('ticks').append(tick)}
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
  $('scene').setAttribute('aria-label',(mode?'細胞質のタンパク質':'傷んだミトコンドリア')+'のオートファジー。'+txt)
 }
 let t=Math.floor(time);
 $('now').textContent='0:'+String(t).padStart(2,'0');
 $('time').value=time;
 $('time').setAttribute('aria-valuetext',t+'秒、'+phases[idx].name);
 $('time').parentNode.style.setProperty('--pct',time/36*100+'%');
 drawScene()
}
function seek(v){time=max(0,min(36,v));if(time===36&&playing)setPlay(false);update();if(!playing)playLabel()}
function playLabel(){
 const name=playing?'一時停止':time===36?'もう一度':'再生';
 $('toggle').querySelector('use').setAttribute('href',playing?'#pause':'#play');
 $('toggle').querySelector('span').textContent=name
}
function loop(now){
 if(!playing)return;
 if(timer){time=min(36,time+min(1,(now-timer)/1000)*rate);update()}
 timer=now;
 if(time>=36)setPlay(false);else frame=requestAnimationFrame(loop)
}
function setPlay(v){
 cancelAnimationFrame(frame);timer=0;playing=v;
 if(playing){if(time>=36)seek(0);frame=requestAnimationFrame(loop)}
 playLabel()
}
$('toggle').onclick=()=>setPlay(!playing);
$('rewind').onclick=()=>{setPlay(false);seek(0)};
$('time').oninput=e=>{setPlay(false);seek(+e.target.value)};
$('rate').onchange=e=>rate=+e.target.value;
$('labels').onchange=e=>{show=e.target.checked;drawScene()};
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
 ['リソソームの膜と融合するのは、オートファゴソームのどの膜？',['内膜','外膜','内膜と外膜の両方'],1,'外膜が融合したあとも、内膜はしばらく中身を包んでいます。',17.85],
 ['リソソームの分解酵素が働かないと、何が起こるだろう？',['内膜や中身が残る','アミノ酸が多くできる','隔離膜が伸びなくなる'],0,'内膜や中身の分解には酵素が必要です。分解が進まないと、再利用できるアミノ酸も減ります。',19.3],
 ['分解で生じたアミノ酸は、何の材料になる？',['DNA','デンプン','タンパク質'],2,'アミノ酸は細胞質基質に戻り、リボソームで新しいタンパク質を合成する材料になります。',35.9]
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
 $('observe').onclick=()=>{setPlay(false);show=$('labels').checked=true;seek(when);viewer.scrollIntoView({block:'center'})}
}
$('next').onclick=()=>{q=(q+1)%quiz.length;present()};
choose(0);present();resizeScene();
new ResizeObserver(resizeScene).observe($('tank'));
