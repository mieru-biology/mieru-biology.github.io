'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const lab=$('lab'), methods=[...document.querySelectorAll('[data-method]')];
 const components=['#20ac9e 親水性の頭部','#efad4f 疎水性の尾部'];
 const info={
  none:{
   labels:components,
   rows:[[0,'リン脂質はどちらを向いている？','緑の頭部は水に触れ、黄の尾部は膜の内側で向かい合います。上の薬剤を選ぶと、同じ部分がどう変わるかを観察できます。']],
   question:'2種類のウイルスのうち、リン脂質二重層をもつのはどちらでしょう。膜がなくても、消毒剤の作用を受ける部分はあるでしょうか。'
  },
  soap:{
   labels:[...components,'#326bcf 界面活性剤（尾部1本）'],
   rows:[[0,'界面活性剤が膜に近づく','青い分子の動きに注目しましょう。リン脂質と同じように、水になじむ頭部と、水になじみにくい尾部があります。'],
    [.22,'尾部が膜の内側に入り込む','界面活性剤の頭部は水側に残り、尾部がリン脂質の尾部の間に入り込みます。'],
    [.45,'脂質の並びが変わり、膜がちぎれる','界面活性剤とリン脂質が混ざった部分が曲がり、膜の連続性が失われていきます。'],
    [.78,'脂質と界面活性剤が混合ミセルをつくる','青と緑の頭部が水側を向き、尾部を内側に包み込みます。もとの二重層が失われ、膜が担っていた働きが損なわれます。']],
   question:'リン脂質二重層と混合ミセルを比べてみましょう。形が変わっても、親水性の頭部と疎水性の尾部の向きにはどんな共通点がありますか。'
  },
  alcohol:{
   labels:['#34485e 炭素 C','#f05449 酸素 O','#f5f9ff 水素 H',...components],
   rows:[[0,'エタノール分子が近づく','エタノール（CH₃CH₂OH）の赤と白の組がヒドロキシ基（–OH）です。「分子を追う」で拡大できます。'],
    [.22,'リン脂質の頭部付近に入り込む','水になじむ –OH と、水になじみにくいエチル基をもつエタノールが、頭部と尾部の境界付近に入り込みます。'],
    [.46,'脂質の間隔や尾部の向きが変わる','尾部が傾き、膜が局所的に薄くなる例です。膜の厚さと、隣り合う頭部の間隔を見比べてください。'],
    [.75,'膜の並びが崩れ、すき間ができる','膜の透過性が高まり、物質を隔てる働きが弱まる様子を誇張しています。アルコールはタンパク質の変性にも関わります。']],
   question:'界面活性剤を選んだときと比べて、膜から離れた脂質の集まり方や膜の厚さに、どんな違いが見えましたか。'
  },
  chlorine:{
   labels:['#65af38 塩素 Cl','#f05449 酸素 O','#f5f9ff 水素 H','#f4c631 硫黄 S','#ffae23 酸化部位'],
   rows:[[0,'次亜塩素酸がタンパク質に近づく','塩素系消毒剤の作用を、次亜塩素酸（H–O–Cl）を例に示します。白・赤・緑の3つの原子に注目しましょう。'],
    [.26,'タンパク質の側鎖で反応する','黄色の球は、アミノ酸の一つであるメチオニンの硫黄です。次亜塩素酸と反応する部分を拡大しています。'],
    [.49,'メチオニンが酸化される','硫黄に酸素が結合し、メチオニンスルホキシドになる例です。オレンジ色はタンパク質の酸化された部分を表します。'],
    [.75,'外形が残っていても働きが変わる','タンパク質が酸化されると、感染に必要な働きが損なわれることがあります。エンベロープのないウイルスにも起こり得る変化です。']],
   question:'アデノウイルスのカプシドが形を保っていても、感染性が失われることがあります。どのような分子の変化が関係しているでしょうか。'
  }
 };
 const present={flu:['脂質二重層をもつ','膜の表面には、細胞への結合や侵入に関わるタンパク質が並びます。'],adeno:['カプシドが露出','タンパク質でできた殻が二本鎖DNAを包みます。']};
 let method='none',progress=0,playing=false,showBoth=false,capsid=false;
 let lens,flu,adeno,watch=true,changed=true,elapsed=0,slow=0,lastState='';
 const setText=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text};
 function compare(){
  let a=present.flu,b=present.adeno;
  if(method!=='none'&&progress>0){
   if(method==='soap'){
    a=progress<.4?['膜に分子が入り込む','界面活性剤が脂質と混ざり始めます。']:progress<.78?['膜構造が乱れる','膜にすき間ができ、脂質が分散します。']:['膜が崩れて不活化','エンベロープを失い、細胞に侵入する働きが損なわれます。'];
    b=['脂質膜が存在しない','脂質膜への作用だけでは、カプシドは崩れません。'];
   }else if(method==='alcohol'){
    a=progress<.45?['膜とタンパク質に作用','エタノールが脂質の頭部付近に入り込みます。']:['脂質膜や突起が変形','膜の乱れやタンパク質の変性が不活化につながります。'];
    b=['抵抗性を示す場合','膜がないため、同じ膜への作用はありません。型や製剤により効果が異なります。'];
   }else{
    a=progress<.35?['膜タンパク質に注目','脂質膜の表面から突き出したタンパク質に作用します。']:['膜タンパク質の酸化','オレンジ色の部分で、感染に関わるタンパク質の働きが変わり得ます。'];
    b=progress<.35?['カプシドに注目','殻を構成するタンパク質も作用を受けます。']:['カプシドの酸化','膜をもたない粒子でも、タンパク質への作用で不活化が起こり得ます。'];
   }
  }
  for(const [id,data] of [['flu',a],['adeno',b]]){setText(id+'Title',data[0]);setText(id+'Desc',data[1])}
 }
 function render(){
  const infoNow=info[method],row=infoNow.rows.filter(r=>r[0]<=progress).pop();
  setText('phase',row[1]);setText('explain',row[2]);setText('question',infoNow.question);
  setText('play',playing?'一時停止':progress>=1?'もう一度':'再生');
  setText('progress',progress<=0?'開始前':progress>=1?'変化後':'変化中');
  $('time').value=Math.round(100*progress);
  $('time').setAttribute('aria-valuetext',row[1]);
  $('play').disabled=$('time').disabled=method==='none';
  if(!showBoth)lens?.show({method,p:progress,time:elapsed,labels:$('labels').checked,follow:$('follow').checked,adeno:capsid});
  const state=[method,progress,$('cut').checked,showBoth].join('/');
  if(state!==lastState){
   const o={labels:false,method,cut:$('cut').checked,damage:progress,t:progress*8};
   flu?.set(o);adeno?.set(o);compare();lastState=state;
  }
  changed=false;
 }
 function updateTitle(){
  setText('subject',capsid?'アデノウイルスの殻':method==='chlorine'?'膜タンパク質の酸化':'エンベロープの断面');
  setText('target',capsid?'膜を見る':'カプシドを見る');
  $('target').hidden=method!=='chlorine';
 }
 function choose(k){
  method=k;progress=0;capsid=false;elapsed=0;
  playing=method!=='none';$('follow').disabled=!playing;
  $('follow').checked=false;lens?.reset();
  methods.forEach(b=>b.setAttribute('aria-pressed',b.dataset.method===k));
  $('legend').replaceChildren(...info[k].labels.map(label=>{const item=document.createElement('span'),icon=document.createElement('i');icon.style.setProperty('--key',label.slice(0,7));item.append(icon,label.slice(8));return item}));
  updateTitle();render();
 }
 function layout(both){
  showBoth=both;lab.classList.toggle('overview',both);
  $('detail').setAttribute('aria-pressed',!both);$('wide').setAttribute('aria-pressed',both);render();
 }
 $('wide').onclick=()=>layout(true);$('detail').onclick=()=>layout(false);
 methods.forEach(b=>b.onclick=()=>choose(b.dataset.method));
 $('play').onclick=()=>{if(progress>=1){progress=0;elapsed=0}playing=!playing;render()};
 $('time').oninput=e=>{progress=Number(e.target.value)/100;elapsed=progress*13;playing=false;render()};
 $('reset').onclick=()=>{progress=0;elapsed=0;playing=false;$('follow').checked=false;lens?.reset();flu?.reset();adeno?.reset();render()};
 $('labels').onchange=$('cut').onchange=render;
 $('follow').onchange=()=>{lens?.reset();render()};
 $('target').onclick=()=>{capsid=!capsid;lens?.reset();updateTitle();render()};
 $('minus').onclick=()=>lens?.scale(.8);$('plus').onclick=()=>lens?.scale(1.25);
 $('center').onclick=()=>{$('follow').checked=false;lens?.reset();render()};
 function expand(on){
  document.body.classList.toggle('expanded',on);lab.classList.toggle('expanded',on);
  $('full').setAttribute('aria-label',$('full').title=on?'全画面を終了':'全画面で観察');
  $('full').querySelector('path').setAttribute('d',on?'M3 9H9V3M15 3V9H21M21 15H15V21M9 21V15H3':'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15');changed=true;
 }
 $('full').onclick=async()=>{
  const on=!lab.classList.contains('expanded');expand(on);
  try{if(on&&lab.requestFullscreen)await lab.requestFullscreen();else if(document.fullscreenElement)await document.exitFullscreen()}catch{}
 };
 document.addEventListener('fullscreenchange',()=>expand(!!document.fullscreenElement));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.fullscreenElement)expand(false)});
 function init(){
  try{lens=createMolecularView($('molecular'))}catch(err){$('noWebGL').hidden=false;console.error(err)}
  try{flu=makeVirusView($('flu'),'flu');adeno=makeVirusView($('adeno'),'adeno')}catch(err){console.error(err);for(const id of ['flu','adeno'])if(!$(id).querySelector('canvas'))$(id).textContent='3D表示を開始できませんでした。'}
  choose('none');
  let last=performance.now(),prev=last;
  new IntersectionObserver(([e])=>{watch=e.isIntersecting;last=performance.now();changed=true}).observe(lab);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(now){
   const delta=minDelta(now-last);last=now;
   if(!document.hidden&&watch){
    if(playing){
     progress=Math.min(1,progress+delta*Number($('speed').value)/13000);
     elapsed=progress*13;
     if(progress>=1)playing=false;
     changed=true;
    }else if(method==='none'&&!reduced&&!showBoth){elapsed+=delta*.001;changed=true}
    if(changed&&now-prev>=(playing?33:64)){
     if(playing&&now-prev>88)slow++;
     if(slow===12){lens?.economy();slow++}
     render();prev=now;
    }
   }
   requestAnimationFrame(loop);
  }
  function minDelta(t){return Math.max(0,Math.min(t,220))}
  requestAnimationFrame(loop);
 }
 init();
})();
