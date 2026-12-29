'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const icons={
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
 help:'<circle cx="12" cy="12" r="9.4"/><path d="M9 9a3 3 0 1 1 4.6 2.5Q12 12.4 12 13.8M12 17h.01"/>',
 leaf:'<path d="M3 21 15 9M6 18C1 11 7 6 13 6c3-.3 6-1.6 8-3 0 12-5 19-15 15Z"/>',
 brain:'<path d="M12 5C10 1 5 2 5 7 2 8 2 11 3 13 1 16 4 19 6 19 8 23 12 21 12 18V5c2-4 7-3 7 2 3 1 3 4 2 6 2 3-1 6-3 6-2 4-6 2-6-1M12 13c0-3 3-3 3-5m-3 9c0-3-3-3-3-5M5 7q1 2 3 1M21 13q-3-1-4 2"/>',
 society:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1q0-5 7-5t7 5v1M16 5c4 0 4 6 0 6m2 4q4 0 4 5"/>',
 eye:'<path d="M2 12q10-14 20 0-10 14-20 0Z"/><circle cx="12" cy="12" r="3"/>',
 play:'<path fill="currentColor" d="M6 4.5Q6 3 7.5 4l12 7q1.5 1 0 2l-12 7Q6 21 6 19.5Z" stroke-width="1"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="3.8"/>',
 reset:'<path d="M3 4v6h6M3.3 10A9 9 0 1 1 5 18"/>',
 expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 shrink:'<path d="M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 book:'<path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15"/>',
 bulb:'<path d="M9 17q0-2-2.5-4A6.8 6.8 0 1 1 17 13q-2 2-2 4Zm.3 3h5.4m-4 2h2.6"/>'
 };
 const icon=name=>'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
 for(const holder of document.querySelectorAll('[data-icon]'))holder.innerHTML=icon(holder.dataset.icon);
 const groups=[
  [['fish','イトヨ','かぎ刺激と固定的動作パターン'],['gull','セグロカモメ','かぎ刺激と餌ねだり'],['moth','カイコガ','定位と性フェロモン'],['planaria','プラナリア','定位と走性'],['light','ゲンゴロウ','定位と姿勢の調節'],['dance','ミツバチ','個体間のコミュニケーション']],
  [['aplysia','アメフラシ','慣れ・脱馴化・鋭敏化'],['imprint','アヒル','感受期の学習'],['pavlov','パブロフの犬','刺激と刺激の結びつき'],['operant','スキナー箱','行動と結果の結びつき']],
  [['ayu','なわばり','餌場を守る行動','アユ'],['rank','順位制','個体どうしの優劣','ニワトリ・ニホンザル'],['gorilla','リーダー制','群れの移動と防衛','ゴリラ'],['termite','分業','社会性昆虫の分業','シロアリ']]
 ];
 const cats=[...document.querySelectorAll('[data-cat]')], reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let current, category=-1, s, layer, previous=0, paused=false, observing=true, modalPause=false;
 function buildMenu(idx){
  if(idx===category)return;
  category=idx;
  cats.forEach((el,i)=>el.setAttribute('aria-pressed',i===idx));
  $('animals').toggleAttribute('data-social',idx===2);
  $('animals').innerHTML=groups[idx].map(([id,name,,species])=>{
   const label=species?'<span class="social-label">'+name+'<small>'+species.replace('・','・<wbr>')+'</small></span>':'<span>'+name+'</span>';
   return '<button type="button" data-scene="'+id+'"><svg aria-hidden="true" viewBox="0 0 100 80">'+portraits[id]+'</svg>'+label+'</button>';
  }).join('');
  $('animals').dataset.count=groups[idx].length;
 }
 function buildControls(){
  $('controls').innerHTML=current.controls.map(c=>
   c.options?'<fieldset><legend>'+c.label+'</legend><div class="options">'+c.options.map((op,j)=>{
    const marker=c.key==='red'?'<i class="color c'+j+'"></i>':c.key==='shape'?'<svg class="silhouette" aria-hidden="true" viewBox="0 0 32 20">'+(j?'<ellipse cx="16" cy="10" rx="13.5" ry="6.8"/>':'<path d="M1 10Q10 -1 24 8L31 3L30 10L31 17L24 12Q10 21 1 10Z"/><circle cx="8" cy="9" r="1.4" fill="white"/>')+'</svg>':'';
    return '<button type="button" data-choice="'+c.key+'" value="'+j+'">'+marker+op+'</button>'
   }).join('')+'</div></fieldset>':
   '<label class="slider">'+c.label+'<output id="val-'+c.key+'"></output><input type="range" data-range="'+c.key+'" aria-label="'+c.label+'" min="'+c.min+'" max="'+c.max+'" step="'+c.step+'" value="'+s[c.key]+'"></label>'
  ).join('');
  $('actions').innerHTML=current.actions.map((text,i)=>'<button type="button" value="'+i+'" class="'+(i===0?'main':'')+'">'+((current.id==='rank'||(i===0&&current.actions.length===1))?icon('play'):'')+text+'</button>').join('');
  $('actions').parentElement.classList.toggle('only-reset',!current.actions.length);
  $('reset').innerHTML=icon('reset')+(current.actions.length?'':'リセット');
  $('settings-hint')?.remove();
  if(current.id==='aplysia'||current.id==='pavlov'){
    const hint=document.createElement('p');
    hint.id='settings-hint';
    hint.textContent=current.id==='aplysia'?'リセット後、まず尾部を刺激した場合とも比べよう。':'ベルの音は、ベルの揺れと音波で表している。唾液の量は図の左下で比べよう。';
    $('controls').append(hint);
  }
  sync();
 }
 function sync(){
  if(category===2){
   const portrait=document.querySelector('#animals [data-scene="rank"] svg');
   portrait.innerHTML=portraits[current.id==='rank'&&s.species?'macaque':'rank'];
  }
  if(current.id==='rank')showRankLog();

  for(const b of $('controls').querySelectorAll('[data-choice]'))b.setAttribute('aria-pressed',s[b.dataset.choice]===+b.value);
  for(const el of $('controls').querySelectorAll('input')){
   const key=el.dataset.range, c=current.controls.find(entry=>entry.key===key);
   el.value=s[key]; $('val-'+key).textContent=s[key]+(c.unit||'');
   el.setAttribute('aria-valuetext',s[key]+(c.unit||''));
   el.style.setProperty('--percentage',(s[key]-c.min)*100/(c.max-c.min)+'%');
  }
 }
 function setPause(value){
  paused=value; previous=0;
  const name=paused?'再生':'一時停止';
  $('pause').innerHTML=icon(paused?'play':'pause')+'<span>'+name+'</span>';
  $('pause').setAttribute('aria-label',name);
 }
 function recordFish(){
  if(s.start<0||s.t-s.start<2||s.recorded)return;
  const cell=2*s.shape+s.red;
  s.observed.add(cell);s.recorded=true;
  $('records').hidden=false;
  $('progress').textContent='4条件のうち'+s.observed.size+'条件を観察';
  for(let n=0;n<4;n++){
   const item=$('cell'+n);
   item.textContent=s.observed.has(n)?(n%2?'なし':'あり'):'未観察';
   item.classList.toggle('recent',n===cell);
  }
 }
 // Keep the two species' observations and predictions separate. Replaying a
 // scene replaces the same observation, it does not add a new sampling day.
 const letters='ABC';
 function showRankLog(){
  const {species,pair,comparisons,mounts,guesses,checked}=s;
  const records=comparisons[species],count=records.filter(Boolean).length;
  const name=species?'ニホンザル':'ニワトリ',guess=guesses[species];
  const [foodButton,mountButton]=$('actions').children;
  mountButton.hidden=!species;
  foodButton.classList.toggle('main',!s.mount);
  mountButton.classList.toggle('main',s.mount);
  $('scene').setAttribute('aria-label',name+'の'+(s.mount?'マウンティング':'餌場での行動')+'の模式アニメーション');
  $('rank-count').textContent=name+'　餌場 '+count+' / 3 組';
  for(const [j,row] of [...$('rank-results').tBodies[0].rows].entries()){
   comparisons.forEach((list,i)=>{
    const record=list[j],cell=row.cells[i+1];
    cell.classList.toggle('recent',!!record&&species===i&&pair===j&&!s.mount);
    cell.classList.toggle('seen',!!record);
    if(!record){cell.textContent='未観察';return}
    const counts=document.createElement('small');
    counts.textContent=record.counts.map(({id,n})=>letters[id]+' '+n+'回').join(' / ');
    counts.setAttribute('aria-label','別の3日間に退いた回数　'+counts.textContent);
    cell.replaceChildren(...record.events.map(event=>{
     const line=document.createElement('span');
     line.textContent=event;
     return line;
    }),counts);
   });
  }
  $('mount-notes').hidden=!mounts.some(Boolean);
  $('mount-events').textContent=mounts.filter(Boolean).join(' ');
  $('rank-prompt').textContent=name+'の順位を推定しよう';
  const ready=count===3;
  for(const button of $('rank-choices').querySelectorAll('[data-animal]')){
   button.disabled=!ready||guess.includes(+button.value);
  }
  $('rank-choices').querySelector('[value="clear"]').disabled=!guess.length;
  $('rank-check').disabled=!ready||guess.length!==3||checked[species];
  $('rank-order').textContent='予想　'+[0,1,2].map(i=>letters[guess[i]]||'＿').join(' ＞ ');
  $('rank-feedback').textContent=!ready?'3組の餌場を観察し、別の日の記録と比べよう。':
   checked[species]?current.check(records,guess):
   guess.length===3?'予想が決まったら答え合わせをしよう。':'退いた回数と、餌を得た個体に注目して、上位から順に選ぼう。';
 }
 $('rank-choices').addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||current.id!=='rank'||b.disabled)return;
  const guess=s.guesses[s.species];
  if(b.value==='clear'){
   guess.length=0;
   s.checked[s.species]=false;
  }else if(b.value==='check')s.checked[s.species]=true;
  else if(!guess.includes(+b.value))guess.push(+b.value);
  showRankLog();
 });
 function recordRank(){
  if(s.recorded)return;
  const result=current.outcome(s);
  if(!result)return;
  if(s.mount)s.mounts[s.pair]=result;
  else s.comparisons[s.species][s.pair]=result;
  s.recorded=true;
  showRankLog();
 }
 function render(dt=0){
  s.t+=dt;
  layer.innerHTML=current.frame(s,dt);
  if(current.id==='fish')recordFish();
  if(current.id==='rank')recordRank();
  const summary=current.result(s);
  if($('observation').textContent!==summary)$('observation').textContent=summary;
  if(current.id==='operant'){
   for(const b of document.querySelectorAll('#actions button, #controls button'))b.disabled=s.active;
   const b=$('actions').firstElementChild;
   const name=s.active?'観察中…':current.actions[0];
   if(b.textContent!==name)b.innerHTML=icon('play')+name;
  }
 }
 function renderAplysiaChart(){
  if(current?.id!=='aplysia')return;
  const graph=$('aplysia-graph'),width=Math.max(240,Math.round(graph.clientWidth||320));
  graph.setAttribute('viewBox','0 0 '+width+' 224');
  graph.innerHTML=current.chart(s,width);
  const first=s.count-s.history.length+1;
  const values=s.history.map((v,i)=>(first+i)+'回目：'+v.force+(v.boost?'（尾部刺激後）':''));
  graph.setAttribute('aria-label','えらの引っ込みの強さ（モデル値）：'+(values.join('、')||'記録なし')+(s.boost?'。尾部刺激後、次の水管刺激待ち':''));
 }
 function restart(rebuild=false, species=0){
  s={t:0};
  $('records').hidden=true;
  if(current.id==='fish'){s.observed=new Set();$('records').open=true}
  for(const c of current.controls)s[c.key]=c.value;
  $('rank-log').hidden=current.id!=='rank';
  if(current.id==='rank'){
   Object.assign(s,{species,comparisons:[Array(3),Array(3)],mounts:Array(3),guesses:[[],[]],checked:[false,false]});
   $('rank-log').open=true;
  }
  current.init?.(s);
  if(rebuild)buildControls();
  else sync();
  setPause(reduced.matches);
  render();
  renderAplysiaChart();
 }
 function choose(route,push=true){
  // Older shared links still open the social behavior section.
  if(route==='group'||route==='kin'){
   route=route==='group'?'ayu':'termite';
   history.replaceState(null,'','#'+route);
  }
  const id=route==='macaque'?'rank':route;
  const idx=groups.findIndex(arr=>arr.some(x=>x[0]===id));
  if(idx===-1)return choose('fish',false);
  buildMenu(idx);
  current=scenes[id];
  $('sim').dataset.scene=id;
  for(const b of $('animals').children)b.setAttribute('aria-pressed',b.dataset.scene===id);
  $('concept').textContent=groups[idx].find(x=>x[0]===id)[2];
  $('subject').textContent=current.title;
  $('scene').setAttribute('aria-label',current.title+'の模式アニメーション');
  $('aplysia-chart-panel').hidden=id!=='aplysia';
  $('scene').setAttribute('viewBox',id==='aplysia'?'0 0 800 340':'0 0 800 440');
  $('scene').innerHTML=(current.background||'')+'<g id="moving"></g>';
  layer=$('moving');
  for(const key of ['note','question','ask','answer'])$(key).textContent=current[key];
  $('research').hidden=id!=='fish';
  $('rank-study').hidden=id!=='rank';
  $('solution').open=$('research').open=false;
  restart(true,route==='macaque'?1:0);
  if(push&&location.hash!=='#'+route)history.pushState(null,'','#'+route);
 }
 function change(key,value){
  if(s[key]===value)return;
  s[key]=value;
  if(current.id==='rank'){
   s.recorded=false;
   if(key==='species')history.replaceState(null,'',value?'#macaque':'#rank');
  }
  current.change?.(s,key); sync();
  if(paused&&current.id==='light')s.tilt=value;
  render();
 }
 $('controls').addEventListener('click',e=>{
  const b=e.target.closest('[data-choice]');if(b)change(b.dataset.choice,+b.value);
 });
 $('controls').addEventListener('input',e=>{if(e.target.matches('[data-range]'))change(e.target.dataset.range,+e.target.value)});
 $('actions').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  current.act(s,+b.value);s.recorded=false;sync();setPause(false);render();
  renderAplysiaChart();
  // On short screens the play button may be visible while the viewer is offscreen.
  if(current.id==='rank')$('viewer').scrollIntoView({block:'nearest'});
 });
 $('reset').onclick=()=>restart(false,current.id==='rank'?s.species:0);
 $('pause').onclick=()=>setPause(!paused);
 $('animals').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.scene!==current.id)choose(b.dataset.scene)};
 cats.forEach((b,i)=>b.onclick=()=>{if(i!==category)choose(groups[i][0][0])});
 document.querySelector('.index').addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(!a)return;
  e.preventDefault();choose(a.hash.slice(1));$('animals').scrollIntoView({block:'start'});
  $('animals').querySelector('[aria-pressed=true]').focus({preventScroll:true});
 });
 window.addEventListener('popstate',()=>choose(location.hash.slice(1)||'fish',false));
 $('how').onclick=()=>{modalPause=true;$('help').showModal()};
 $('help').onclose=()=>{modalPause=false;previous=0};
 const enlarged=document.createElement('dialog');
 enlarged.className='theater';
 enlarged.setAttribute('aria-label','観察画面の拡大表示');
 document.body.appendChild(enlarged);
 const expandLabel=on=>{
  $('expand').innerHTML=icon(on?'shrink':'expand');
  $('expand').title=on?'元の大きさに戻す':'観察画面を拡大';
  $('expand').setAttribute('aria-label',$('expand').title);
  document.documentElement.classList.toggle('frozen',on);
 };
 $('expand').onclick=()=>{
  if(enlarged.open){enlarged.close();return}
  enlarged.appendChild($('stage'));expandLabel(true);enlarged.showModal();
  $('expand').focus({preventScroll:true});
 };
 enlarged.addEventListener('click',e=>{if(e.target===enlarged)enlarged.close()});
 enlarged.onclose=()=>{
  document.querySelector('.lab').insertBefore($('stage'),document.querySelector('.settings'));
  expandLabel(false);$('expand').focus({preventScroll:true});
 };

 // The controls use the same ordered choices as the on-screen lesson.
 // Share the current stimulus and model values, never a pupil's guesses.
 const kinds=['','初回の反応','通常の反応','慣れ','脱馴化','鋭敏化'];
 const ms=v=>Math.round(v*1000);
 const whole=(v,max,min=0)=>Number.isInteger(v)&&v>=min&&v<=max;
 const flag=v=>typeof v==='boolean';
 const extraState=()=>{
  switch(current.id){
   case 'light':return [ms(s.tilt)];
   case 'rank':return [s.mount];
   case 'termite':return [s.zoom];
   case 'imprint':return [s.mode,s.memory];
   case 'pavlov':return [s.mode,s.prev,s.level,s.pairs];
   case 'operant':return [s.trial,s.active,!!s.food,s.count,s.n,...s.history.map(v=>v.food?v.value:-v.value)];
   case 'aplysia':return [s.count,s.boost,ms(s.tail),s.next,kinds.indexOf(s.kind),...s.history.map(v=>v.force+(v.boost?101:0))];
   default:return []
  }
 };
 function modelState(id,extra,time){
  const [a,b,c,d,e,...log]=extra;
  switch(id){
   case 'light':return extra.length===1&&whole(a,90000,-90000)&&{tilt:a/1000};
   case 'rank':return extra.length===1&&flag(a)&&{mount:a};
   case 'termite':return extra.length===1&&flag(a)&&{zoom:a};
   case 'imprint':return extra.length===2&&whole(a,1,-1)&&whole(b,1,-1)&&{mode:a,memory:b};
   case 'pavlov':return extra.length===4&&whole(a,2,-1)&&whole(b,4)&&whole(c,4)&&whole(d,100000)&&
      {mode:a,prev:b,level:c,pairs:d};
   case 'operant':return whole(a,100000)&&flag(b)&&flag(c)&&whole(d,5)&&whole(e,5,1)&&
      log.length===Math.min(6,a-Number(b))&&log.every(v=>whole(v,5,-5)&&v!==0)&&
      {trial:a,active:b,food:c,count:d,n:e,history:log.map(v=>({value:Math.abs(v),food:v>0}))};
   case 'aplysia':return whole(a,100000)&&flag(b)&&whole(c,time,-12000)&&whole(d,100)&&whole(e,kinds.length-1)&&
      log.length===Math.min(a,8)&&log.every(v=>whole(v,201))&&
      {count:a,boost:b,tail:c/1000,next:d,kind:kinds[e],force:(log[log.length-1]||0)%101,
       history:log.map(v=>({force:v%101,boost:v>100}))};
   default:return !extra.length&&{}
  }
 }
 window.MieruLesson={
  capture:()=>[current.id,$('speed').value,ms(s.t),ms(s.begin??s.start??-1),
    ...current.controls.map(c=>s[c.key]),...extraState()],
  restore(a){
   if(!Array.isArray(a)||a.length<4||a.length>20)return false;
   const [id,rate,time,start,...values]=a;
   if(typeof id!=='string'||!groups.some(g=>g.some(x=>x[0]===id))||
      ![...$('speed').options].some(o=>o.value===rate)||
      !whole(time,86400000)||!whole(start,time,-20000))return false;
   const fields=scenes[id].controls;
   if(!fields.every((f,i)=>f.options?whole(values[i],f.options.length-1):
      whole(values[i],f.max,f.min)&&(values[i]-f.min)%f.step===0))return false;
   const details=modelState(id,values.slice(fields.length),time);
   if(!details||(id==='rank'&&details.mount&&!values[0]))return false;
   choose(id,false);setPause(true);$('speed').value=rate;
   fields.forEach((f,i)=>s[f.key]=values[i]);
   s.t=time/1000;
   if('begin' in s)s.begin=start/1000;
   else if('start' in s)s.start=start===-1000&&s.start===null?null:start/1000;
   Object.assign(s,details);
   sync();render();renderAplysiaChart();
   return true
  }
 };

 choose(location.hash.slice(1)||'fish',false);
 if(typeof ResizeObserver==='function')new ResizeObserver(renderAplysiaChart).observe($('aplysia-graph'));
 else window.addEventListener('resize',renderAplysiaChart);
 let viewport=new IntersectionObserver(entries=>{observing=entries[0].isIntersecting;previous=0});
 viewport.observe($('viewer'));
 function animate(now){
  if(!paused&&!modalPause&&observing&&!document.hidden){
   if(!previous)previous=now;
   const delta=now-previous;
   if(delta>=32){
    previous=now;
    render(Math.min(delta*.001*(+$('speed').value),.1));
   }
  }
  requestAnimationFrame(animate);
 }
 requestAnimationFrame(animate);
})();
