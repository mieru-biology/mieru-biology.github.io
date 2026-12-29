(() => {
'use strict';
const $=id=>document.getElementById(id),scenes=LIFE_SCENES,eras=LIFE_ERAS,info=LIFE_SPECIES;
const field=$('world'),ctx=field.getContext('2d',{alpha:false}), stage=$('stage'), theater=$('theater'), dialog=$('specimen');
const icons={
 tag:'M3 3H13L22 12L12 22L3 13Z M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 play:'M6 4L20 12L6 20Z', pause:'M8 5V19M16 5V19',forward:'M3 5L12 12L3 19ZM13 5L22 12L13 19Z',
 right:'M8 5L15 12L8 19',left:'M16 5L9 12L16 19',
 full:'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15',
 exit:'M9 3V9H3 M15 3V9H21 M21 15H15V21 M9 21V15H3',
 framePrev:'M5 5V19 M19 5L9 12L19 19Z',frameNext:'M19 5V19 M5 5L15 12L5 19Z',
 close:'M5 5L19 19 M19 5L5 19'
};
function icon(key){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(key==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(key==='pause'?3:1.8)+'"><path d="'+icons[key]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
function button(box,title,cb){
 const b=document.createElement('button');b.textContent=title;b.onclick=cb;box.append(b);return b;
}
function press(b,v){b.setAttribute('aria-pressed',String(v))}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), starts=[0,5,11,14,17];
const getEra=i=>i<5?0:i<11?1:i<14?2:3;
let index=5,sub=0,scene,view,cast=[],hits=[],labels=false,auto=false,project=false;
let elapsed=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,width=1,height=1;
let focusID,focusT=0,detailRunning=true,visible=true,dirty=true,last=0,quietTimer;
const detailCtx=$('large').getContext('2d');
function resize(){
 const {width:w,height:h}=field.getBoundingClientRect(); if(!w||!h)return;
 width=w;height=h;const d=Math.min(2,devicePixelRatio,2200/w);
 field.width=Math.round(w*d);field.height=Math.round(h*d);ctx.setTransform(field.width/w,0,0,field.height/h,0,0);
 dirty=true;
}
new ResizeObserver(resize).observe(stage);
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;dirty=true}).observe(theater);
for(const im of Object.values(LifeWorld.images))im.addEventListener('load',()=>{dirty=true;if($('events').open)compare(eventIndex)});
function renderLabels(){
 const avoid=[];
 const top=$('sceneTitle').getBoundingClientRect();
 if(!theater.classList.contains('quiet'))avoid.push({x:0,y:0,w:top.width+width*.04,h:top.height+height*.069});
 if(scene.views.length>1&&!theater.classList.contains('quiet')){
  const rect=$('views').getBoundingClientRect(), stageRect=stage.getBoundingClientRect();
  avoid.push({x:rect.x-stageRect.x,y:rect.y-stageRect.y,w:rect.width,h:rect.height});
 }
 for(const b of $('labels').children){
  const item=hits.filter(o=>o.id===b.dataset.id&&o.x>0&&o.x<width).sort((a,b)=>b.w-a.w)[0];
  b.hidden=!item;if(!item)continue;
  const w=b.offsetWidth,h=b.offsetHeight;
  let x=clamp(item.x-w/2,4,width-w-4),y=item.y-.5*item.h-h-3;
  const ys=[y,item.y+.5*item.h+2,y-h-4,y+h+6,y-2*h-8];
  const valid=v=>v>2&&v+h<height-2&&!avoid.some(a=>a.x<x+w+3&&a.x+a.w>x-3&&a.y<v+h+3&&a.y+a.h>v-3);
  let slot=ys.find(valid);
  // On small screens keep labels separate even when two habitats overlap.
  if(slot===undefined){
   let score=Infinity, candidate;
   for(let v=3;v+h<height-2;v+=6){
    for(let u=4;u+w<width-2;u+=8){
     const d=(u+w/2-item.x)**2+(v-y)**2;
     if(d>=score)continue;
     x=u;
     if(valid(v)){score=d;candidate=[u,v]}
    }
   }
   if(!candidate){b.hidden=true;continue}
   [x,slot]=candidate;
  }
  y=slot;
  b.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
  avoid.push({x,y,w,h});
 }
}
function paint(){
 hits=LifeWorld.render(ctx,width,height,view,elapsed);if(labels)renderLabels();
 dirty=false;
}
function tick(now){
 requestAnimationFrame(tick);
 if(document.hidden){last=0;return}
 if(last&&now-last<31)return;
 const dt=last?Math.min(.14,(now-last)/1000):0;last=now;
 if(dialog.open){
  if(detailRunning){
   focusT+=dt*(slow ? .25 : 1);
   if(sequence&&focusT>=duration){focusT=duration;detailRunning=false;syncDetailPlay()}
   showLarge();
  }
  return;
 }
 if(!visible&&!project)return;
 if(playing){
  elapsed+=dt;
  if(auto&&elapsed>=15){
   if(sub+1<scene.views.length)select(index,sub+1);
   else if(index<16)select(index+1);
   else {auto=false;playing=false;syncPlay()}
  }
 }
 if(playing||dirty)paint();
}
function syncPlay(){
 const label=playing?'一時停止':'再生';
 $('play').innerHTML=icon(playing?'pause':'play');$('play').title=label;$('play').setAttribute('aria-label',label);
 press($('auto'),auto);
}
function setLabels(){
 $('labels').replaceChildren();press($('names'),labels);
 if(labels)for(const id of cast){
  const b=button($('labels'),info[id][0],()=>openDetail(id));b.dataset.id=id;b.style.left='0';b.style.top='0';
 }
 dirty=true;
}
// Finite sequences can be scrubbed in either direction. The ordinary
// looping portraits keep their own animation clock and have no time slider.
const timelines={
 laetoli:[[0,'左から'],[4,'上から'],[8,'右から']],
 stromatolite:[[0,'粒が沈む'],[1.1,'表面に積もる'],[3.6,'層が重なる'],[12,'形成後の断面']],
 symbiosis:[[0,'共生の前'],[1.16,'膜が包む'],[4.72,'細胞内で共生'],[6.1,'世代を重ねる'],[9.7,'ミトコンドリア']]
};
const scrub=$('scrub'),duration=Number(scrub.max);
let sequence,description,comparison,comparing=false,slow=false;
const compareButton=$('compareSpecies');
const equids={
 button:'ウマを比較',title:'ウマのなかまを比較',names:['初期のウマ','ヒッパリオン'],
 scale:'左が古第三紀、右が新第三紀。倍率は異なります。',
 parts:['全体','前足の指','後ろ足の指'],
 notes:[
  '古第三紀の初期のウマと、新第三紀のヒッパリオン。前足と後ろ足を切り替えて、指の数やひづめの大きさを比べよう。',
  '左の初期のウマは四本、右のヒッパリオンは三本。コマ送りで、地面につくひづめの大きさも比べよう。',
  'どちらの後ろ足も指は三本。ヒッパリオンでは中央の指が大きく、両脇の指は地面から離れている。'
 ]
};
const whales={
 button:'クジラを比較',title:'初期のクジラを比較',names:['バシロサウルス','ドルドン'],
 scale:'始新世後期の海。左右の倍率は異なります。',
 parts:['全体','ひれ状の前脚','小さな後ろ脚'],
 notes:[
  '長い胴から尾にかけてうねる左のバシロサウルスと、尾を中心に上下に動かす右のドルドン。骨格を手がかりにした泳ぎ方の復元例を、スローで見比べよう。',
  'どちらの前脚も平たいひれの形だ。肩から先の向きが変わる様子を追ってみよう。水中で姿勢を保ち、進む向きを調節したと考えられる。',
  'どちらにも、胴の後ろに小さな脚が残っていた。「全体」に戻って、体に対してどれくらい小さいか確かめよう。'
 ]
};
function setComparison(on){
 comparing=on;
 press(compareButton,on);
 compareButton.hidden=!comparison;
 compareButton.textContent=on?'単独に戻る':comparison?.button||'';
 const labels=$('comparisonLabels');
 labels.hidden=!on;
 if(comparison){
  if(on)comparison.names.forEach((name,j)=>labels.children[j].textContent=name);
  const parts=on?comparison.parts:['全体',...LIFE_CENO_DETAILS[focusID].map(row=>row[0])];
  parts.forEach((name,j)=>$('anatomy').children[j].textContent=name);
 }
 $('large').classList.toggle('paired',on);
 $('sName').textContent=on?comparison.title:info[focusID][0];
 $('size').textContent=on?comparison.scale:info[focusID][2];
}
function describe(note,label='全体'){
 const part=inspection.frame?.part||0;
 $('sInfo').textContent=comparing?comparison.notes[part]:note||description;
 $('large').setAttribute('aria-label',comparing?comparison.names.join('と')+'の'+comparison.parts[part]:info[focusID][0]+'の'+label);
}
const inspection=PaleoDetail.setup($('large'),$('anatomy'),showLarge,describe);
compareButton.onclick=()=>{
 const part=inspection.frame?.part||0;
 setComparison(!comparing);
 // The single Basilosaurus has a jaw study instead of the flipper view.
 inspection.choose(focusID==='basilosaurus'&&part===1?0:part);
};
function advanceFrame(direction){
 detailRunning=false;
 focusT=Math.max(0,focusT+direction/30);
 syncDetailPlay();showLarge();
}
$('framePrev').onclick=()=>advanceFrame(-1);
$('frameNext').onclick=()=>advanceFrame(1);
$('slow').onclick=()=>{
 slow=!slow;press($('slow'),slow);
};
function showLarge(){
 if(!$('motionBar').hidden)$('framePrev').disabled=focusT<1e-8;
 if(comparing)LifeWorld.compareAnimals(detailCtx,focusT,inspection.frame?.part||0,comparison===whales);
 else LifeWorld.portrait(detailCtx,focusID,detailCtx.canvas.width,detailCtx.canvas.height,focusT,view,inspection.frame);
 if(!sequence)return;
 scrub.value=String(focusT);
 let phase=sequence[0][1];
 for(const [start,name] of sequence)if(focusT>=start)phase=name;
 if($('phase').textContent!==phase){
  $('phase').textContent=phase;
  scrub.setAttribute('aria-valuetext',phase);
 }
}
function syncDetailPlay(){
 $('detailPlay').textContent=detailRunning?'一時停止':sequence&&focusT>=duration?'もう一度':'再生';
}
function showDetail(id){
 if(sequence&&focusT>=duration)detailRunning=playing;
 focusID=id;focusT=0;inspection.select(id);
 const [,group,,desc]=info[id];
 description=window.LIFE_EXAMPLES?.[scene.key]?.[id]||desc;
 dialog.classList.toggle('withNotes',!!(window.LIFE_EARLY_DETAILS?.[id]||window.LIFE_CENO_DETAILS?.[id]));
 sequence=timelines[id];$('sequence').hidden=!sequence;
 $('scrubTitle').textContent=id==='laetoli'?'光の向き':'過程をたどる';
 $('group').textContent=group;
 comparison=id==='earlyhorse'||id==='horse'?equids:id==='basilosaurus'||id==='dorudon'?whales:null;
 $('motionBar').hidden=!!sequence||!window.LIFE_CENO_DETAILS?.[id];
 slow=false;press($('slow'),false);
 setComparison(false);
 describe();syncDetailPlay();
 $('back').disabled=$('forth').disabled=cast.length<=1;
 showLarge();
}
function openDetail(id){
 clearTimeout(quietTimer);detailRunning=playing;showDetail(id);
 if(!dialog.open)dialog.showModal();
}
scrub.oninput=()=>{
 focusT=Number(scrub.value);detailRunning=false;syncDetailPlay();showLarge();
};
$('detailPlay').onclick=()=>{
 if(sequence&&focusT>=duration){focusT=0;showLarge()}
 detailRunning=!detailRunning;syncDetailPlay();
};
$('back').onclick=()=>showDetail(cast[(cast.indexOf(focusID)+cast.length-1)%cast.length]);
$('forth').onclick=()=>showDetail(cast[(cast.indexOf(focusID)+1)%cast.length]);
dialog.querySelector('.close').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{last=0;wake()});
dialog.onclick=e=>{
 const r=dialog.getBoundingClientRect();
 if(e.target===dialog&&(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom))dialog.close();
};
function pick(e){
 const r=field.getBoundingClientRect(), x=e.clientX-r.left,y=e.clientY-r.top;
 let best=1.18,item=null;
 for(const o of [...hits].reverse()){
  const d=((x-o.x)/Math.max(17,.51*o.w))**2+((y-o.y)/Math.max(15,.55*o.h))**2;
  if(d<best){best=d;item=o}
 }
 return item;
}
field.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')field.style.cursor=pick(e)?'pointer':'default'});
field.onclick=e=>{wake();const o=pick(e);if(o)openDetail(o.id)};
const scaleColors=['#7e9c9c','#4d9271','#c6954c','#b97064'];
for(let i=0;i<4;i++){
 const marks=[4600,538.8,251.902,66,0],segment=document.createElement('i');
 segment.style.width=(marks[i]-marks[i+1])/46+'%';segment.style.background=scaleColors[i];$('bar').append(segment);
 const label=document.createElement('span');label.innerHTML='<i style="background:'+scaleColors[i]+'"></i>'+eras[i];$('scalelegend').append(label);
 for(const box of [$('eras'),$('miniEras')])button(box,eras[i],()=>select(starts[i]));
}
function globe(angle=0){
 if(index<4)return;
 const c=$('globe').getContext('2d');c.clearRect(0,0,330,330);c.save();c.translate(165,165);c.scale(1.6,1.6);
 drawGlobe(c,index,angle*Math.PI/180);c.restore();
}
$('rotate').oninput=e=>globe(+e.target.value);
let drag;
$('globe').onpointerdown=e=>{drag=[e.clientX,+$('rotate').value];e.target.setPointerCapture(e.pointerId)};
$('globe').onpointermove=e=>{if(!drag)return;const a=drag[1]+(e.clientX-drag[0])*1.3;$('rotate').value=((a+540)%360)-180;globe(+$('rotate').value)};
$('globe').onlostpointercapture=()=>drag=null;
function select(i,variant=0,update=true){
 const oldEra=scene?getEra(index):-1;
 index=clamp(i,0,16);scene=scenes[index];sub=scene.views[variant]?variant:0;view=scene.views[sub];elapsed=0;
 const era=getEra(index);
 for(const id of ['eras','miniEras'])[...$(id).children].forEach((b,k)=>press(b,k===era));
 if(oldEra!==era){
  $('periods').classList.toggle('early',era===0);$('periods').replaceChildren();
  for(let k=starts[era];k<starts[era+1];k++)button($('periods'),scenes[k].name,()=>select(k));
 }
 [...$('periods').children].forEach((b,k)=>press(b,k+starts[era]===index));
 stage.classList.toggle('multi',scene.views.length>1);
 $('views').replaceChildren();$('views').hidden=scene.views.length<2;
 if(scene.views.length>1)scene.views.forEach((v,k)=>press(button($('views'),v.name,()=>select(index,k)),k===sub));
 $('when').textContent=eras[era]+'　'+scene.date;
 $('period').textContent=scene.name;$('habitat').textContent=view.name;
 field.setAttribute('aria-label',scene.name+'、'+view.name+'。'+(view.mode==='track'?'足跡を選ぶと、光の向きを変えられます。':'生物は下の一覧からも選べます。'));
 $('step').textContent=(index+1)+' / 17';
 for(const [id,offset] of [['prev',-1],['next',1]]){
  const s=scenes[index+offset],b=$(id);b.disabled=!s;b.querySelector('.wide').textContent=s?.name||'';
  b.setAttribute('aria-label',(offset<0?'前の場面':'次の場面')+(s?'　'+s.name:''));
 }
 const all=[...view.cast].sort((a,b)=>b[3]-a[3]);
 cast=[...new Set(all.map(a=>a[0]))];
 $('key').hidden=cast.length===0;$('names').disabled=!cast.length;
 $('cast').replaceChildren();
 for(const id of cast){
  const b=button($('cast'),info[id][0],()=>openDetail(id));
  const cv=document.createElement('canvas');cv.width=112;cv.height=84;cv.setAttribute('aria-hidden','true');b.prepend(cv);
  LifeWorld.portrait(cv.getContext('2d'),id,112,84,1.1,view);
 }
 $('hint').textContent=view.mode==='track'?'足跡をタップして観察':era===0?'タップして細部を観察':'生物をタップして観察';
 $('caution').textContent=view.mode==='track'?view.desc:(view.desc?view.desc+'　':'')+(era===0?'色や動きは推定を含み、対象ごとに倍率が異なります。':era===1?'体色や軟らかい部分の形は推定を含みます。採餌や群れの動きは復元例です。特定の種同士の捕食関係や実際の大きさの比率を示すものではありません。':cast.length?'体色や動き、採餌や回避の様子は復元例です。生物どうしの大きさの比率は実物と異なります。':'');
 $('theme').textContent=scene.theme;$('summary').textContent=scene.summary;
 $('question').textContent=({'10-1':'ゴルゴノプス類とディキノドン類の口先を見比べよう。どの部分が食べ物の違いを推測する手がかりになるだろう。','8-0':'ダンクルオステウスの頭部と、ほかの魚の頭部を見比べよう。どこが違うだろう。','12-1':'魚竜の体は、どんな点で現在の魚やイルカに似ているだろう。','14-0':'初期のウマの前足と後ろ足を比べよう。地面に近いところで、指が何本に分かれているだろう。','14-1':'「クジラを比較」で、前脚と後ろ脚を順に観察しよう。陸上を歩いていた祖先の面影がどこに残っているだろう。','15-0':'ヒッパリオンの「ウマを比較」を押してみよう。初期のウマと指の数が違うのは、前足と後ろ足のどちらだろう。','16-1':'アオサギが獲物を狙う瞬間を0.25倍速で観察しよう。くちばしが水面に届くまで、首と脚はそれぞれどう動くだろう。'})[i+'-'+sub]||scene.question;
 $('geog').textContent=GLOBE_NOTES[index];$('earth').hidden=index<4;$('rotate').value=0;globe();
 $('paleo').textContent=index<4?'大陸の復元について':'大陸の配置（模式図）';
 const ma=index===16&&sub?0:index===15&&sub?3.66:index===10&&sub?255:scene.ma;
 $('needle').style.left=(1-ma/4600)*100+'%';
 $('markerNote').textContent='帯の長さは各区分の長さに比例します。'+(index<4?'最初の4場面の印はおおよその位置で、出現年代を確定するものではありません。':'印はこの時代の中の一時点を示します。');
 if(update)history.replaceState(null,'','#'+scene.key+(sub?'-'+(sub+1):''));
 setLabels();syncPlay();resize();paint();wake();
}
function fromHash(){
 const match=location.hash.slice(1).match(/^([a-z]+)(?:-(\d+))?$/);
 const i=match?scenes.findIndex(s=>s.key===match[1]):-1;
 select(i<0?5:i,match?.[2]?+match[2]-1:0,false);
}
window.addEventListener('hashchange',fromHash);
$('play').onclick=()=>{playing=!playing;syncPlay()};
$('auto').onclick=()=>{auto=!auto;if(auto){playing=true;if(index===16&&sub===1)select(0);elapsed=0}syncPlay()};
$('names').onclick=()=>{labels=!labels;setLabels()};
$('prev').onclick=()=>select(index-1);$('next').onclick=()=>select(index+1);
function wake(){
 if(!project)return;
 if(theater.classList.contains('quiet')){theater.classList.remove('quiet');dirty=true}
 clearTimeout(quietTimer);
 if(!dialog.open)quietTimer=setTimeout(()=>{if(!dialog.open){theater.classList.add('quiet');dirty=true}},3500);
}
function mode(on){
 project=on;document.body.classList.toggle('projecting',on);theater.classList.toggle('project',on);
 theater.classList.remove('quiet');clearTimeout(quietTimer);
 $('full').innerHTML=icon(on?'exit':'full')+'<span class="wide">'+(on?'解除':'全画面')+'</span>';
 $('full').title=on?'全画面を終了':'全画面';$('full').setAttribute('aria-label',$('full').title);
 resize();wake();
}
$('full').onclick=async()=>{
 if(project){if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});mode(false)}
 else{
  mode(true);
  if(theater.requestFullscreen)try{await theater.requestFullscreen()}catch{/* iOS uses the fixed presentation layout. */}
 }
};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)mode(false);else resize()});
for(const type of ['pointermove','pointerdown','focusin'])theater.addEventListener(type,wake);
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.target.tagName==='INPUT'||dialog.open)return;
 wake();
 if(e.key==='Escape'&&project)$('full').click();
 if(e.key==='ArrowLeft'&&index>0){e.preventDefault();select(index-1)}
 if(e.key==='ArrowRight'&&index<16){e.preventDefault();select(index+1)}
 if(e.code==='Space'&& !e.target.closest('button,summary,a')){e.preventDefault();$('play').click()}
});
const events=[
 [6,'オルドビス紀末','約4億4300万年前。寒冷化と氷床の拡大に伴う海面低下、その後の温暖化などが、浅い海にすむ多くの生物に影響した。三葉虫も大きな打撃を受けたが、生き残った系統があった。'],
 [8,'デボン紀後期','約3億7200万〜3億5900万年前ごろに複数の危機があった。海の酸素の減少などが関係したと考えられている。サンゴ礁をつくる生物が打撃を受け、紀末には板皮類が絶滅した。'],
 [10,'ペルム紀末','約2億5200万年前。大規模な火山活動に伴う温暖化や海洋の酸素不足などで、海と陸の生物が大きく減少した。三葉虫はここで絶滅した。三畳紀には単弓類の一部も生き残った。'],
 [11,'三畳紀末','約2億100万年前。火山活動による急激な環境変化などが考えられている。ワニに近い爬虫類の多くが姿を消し、生き残った恐竜の系統がジュラ紀に多様化した。'],
 [13,'白亜紀末','約6600万年前。巨大天体の衝突で光が遮られ、食物網が大きく変化した。鳥類以外の恐竜やアンモナイトが絶滅した一方で、鳥類や哺乳類の一部は生き残った。']
];
let eventIndex=4;
function compare(k){
 eventIndex=k;const [i,,desc]=events[k];
 [...$('eventsList').children].forEach((b,j)=>press(b,k===j));$('eventText').textContent=desc;
 [...$('pair').children].forEach((b,j)=>{
  const s=scenes[i+j];b.querySelector('span').textContent=s.name+'を見る →';
  const v=i===10&&j===0?1:0;
  LifeWorld.render(b.querySelector('canvas').getContext('2d'),720,390,s.views[v],0);
  b.onclick=()=>{select(i+j,v);theater.scrollIntoView({block:'start'})};
 });
}
events.forEach((a,k)=>button($('eventsList'),a[1],()=>compare(k)));
$('events').ontoggle=()=>{if($('events').open)compare(eventIndex)};
for(const [label,url] of [
 ['日本地質学会「地質年代表」','https://geosociety.jp/kiso/timeline/'],
 ['国際層序委員会「国際年代層序表」2024年12月版','https://stratigraphy.org/ICSchart/ChronostratChart2024-12.pdf'],
 ...LIFE_REFS,
 ['スミソニアン博物館「ラエトリの足跡」','https://humanorigins.si.edu/evidence/behavior/footprints/laetoli-footprint-trails'],
 ['ロンドン自然史博物館「五大大量絶滅」','https://www.nhm.ac.uk/discover/what-is-mass-extinction-and-are-we-facing-a-sixth-one.html'],
 ...GLOBE_REFS]){
 const li=document.createElement('li'),a=document.createElement('a');
 a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';li.append(a);$('refs').append(li);
}

// Stop at the selected habitat even when automatic advance was enabled.
window.MieruLesson={
 capture:()=>[scene.key,sub,Math.round(elapsed*1000),labels,auto,+$('rotate').value,$('events').open,eventIndex,
  ...(dialog.open?[focusID,Math.round(focusT*1000),slow,comparing,inspection.frame?.part||0,
      ...(inspection.frame?.track===false?[Math.round(inspection.frame.x*100000),Math.round(inspection.frame.y*100000)]:[])]:[])
 ],
 restore(a){
  if(!Array.isArray(a)||![8,13,15].includes(a.length))return false;
  const [key,v,ms,names,advance,angle,opened,event,subject,frameMs,quarter,pair,part,x,y]=a;
  const i=scenes.findIndex(x=>x.key===key);
  if(i<0||!Number.isInteger(v)||v<0||v>=scenes[i].views.length||
     !Number.isInteger(ms)||ms<0||ms>86400000||
     ![names,advance,opened].every(x=>typeof x==='boolean')||
     !Number.isInteger(angle)||Math.abs(angle)>180||
     !Number.isInteger(event)||event<0||event>=events.length)return false;
  if(a.length>8){
   // Only species available in this habitat can open a specimen dialog.
   if(!scenes[i].views[v].cast.some(row=>row[0]===subject)||
      !Number.isInteger(frameMs)||frameMs<0||frameMs>(timelines[subject]?duration*1000:86400000)||
      typeof quarter!=='boolean'||typeof pair!=='boolean'||
      (pair&&!['earlyhorse','horse','basilosaurus','dorudon'].includes(subject))||
      !Number.isInteger(part)||part<0||part>(pair?2:8)||
      (a.length===15&&(!part||![x,y].every(n=>Number.isInteger(n)&&n>=0&&n<=100000))))return false;
  }
  if(dialog.open)dialog.close();
  playing=false;auto=advance;labels=names;
  select(i,v,false);elapsed=ms/1000;paint();
  $('rotate').value=angle;globe(angle);
  eventIndex=event;$('events').open=opened;
  if(opened)compare(event);
  if(a.length>8){
   openDetail(subject);
   detailRunning=false;focusT=frameMs/1000;
   slow=quarter;press($('slow'),slow);
   if(pair)setComparison(true);
   if(part&&$('anatomy').children[part])inspection.choose(part);
   if(inspection.frame&&a.length===15)Object.assign(inspection.frame,{x:x/100000,y:y/100000,track:false});
   syncDetailPlay();showLarge();
  }
  return true
 }
};

mode(false);fromHash();requestAnimationFrame(tick);
})();
