// One on-demand video player for the seven atlas entries. The 36-second film stays independent.
(() => {
 'use strict';
 const paraScenes = [
  [0,'最初から','オレンジ色の細菌は、体のどこから入るでしょうか。'],
  [2.7,'繊毛と口溝','繊毛がつくる水流に乗って、細菌が体の表面の溝（口溝）を進みます。'],
  [6.9,'細胞口','口溝の奥にある暗いくぼみに注目しましょう。ここに細胞口が開いています。'],
  [9.0,'断面','細胞口の先には、細胞咽頭（さいぼういんとう）と呼ばれる通り道があります。'],
  [11.3,'細菌が集まる','細胞咽頭の奥に細菌がたまると、膜が袋のようにふくらんでいきます。'],
  [16.0,'膜がくびれる','細菌を包む袋の付け根が、だんだん細くなります。'],
  [17.125,'食胞が離れる','細菌を包んだ食胞が離れても、細胞口は元の場所に残ります。'],
  [21.5,'全体図へ','ゾウリムシの全体図で、細菌を包んだ食胞を探しましょう。'],
  [24.0,'食胞の移動','全体図と拡大図で、同じ食胞の位置と中身を同時に追えます。'],
  [27.3,'細菌の消化','食胞の中で消化酵素が働き、細菌の成分が小さな分子に分解されます。'],
  [32.5,'栄養分の吸収','青緑色の粒は栄養分を表します。栄養分は食胞の膜を通って細胞質に移り、茶色の未消化物は食胞に残ります。'],
  [38.0,'細胞肛門','餌を取り込む細胞口とは別の場所に、未消化物を出す細胞肛門（さいぼうこうもん）があります。'],
  [44.0,'未消化物の排出','細胞肛門で食胞の膜と細胞膜が融合します。未消化物が外に出ると、開いた部分は再び閉じます。']
 ];
 const library = {
  ...window.ProtistFilms,
  para: {
   name:'ゾウリムシ', title:'食胞を追う', file:'media/paramecium-feeding.mp4',
   download:'ゾウリムシ_摂食から排出まで.mp4', duration:55,
   halves:['食胞の形成','消化と排出'], split:7, scenes:paraScenes
  }
 };
 const deepLink = /^#([a-z]+)\/(\d+)\/(feed|movie)(?:\/(\d{1,2}))?$/;
 function linkedFilm() {
  const link=deepLink.exec(location.hash);
  if(!link)return null;
  const [,key,stage,kind,chapter]=link;
  if(!Object.hasOwn(library,key)||!PROTISTS[key].stages[stage])return null;
  if((key==='para'?'feed':'movie')!==kind)return null;
  return {key,stage:Number(stage),chapter:Number(chapter)||0};
 }
 let current,scenes,cuts,base;
 const dialog = document.createElement('dialog');
 dialog.id = 'feedFilm';
 dialog.setAttribute('aria-labelledby','feedTitle');
 dialog.innerHTML = `
   <div class="feed-head">
    <h2 id="feedTitle"></h2>
    <button type="button" id="feedClose" autofocus>閉じる</button>
   </div>
   <div class="feed-grid">
    <div class="feed-frame">
     <video muted playsinline preload="none"></video>
     <button type="button" id="feedOverlay" aria-label="動画を再生"><span>▶</span></button>
    </div>
    <div class="feed-side">
     <div class="feed-controls">
      <button type="button" id="feedPlay" aria-label="再生">▶</button>
      <button type="button" id="feedStart" aria-label="最初から再生" title="最初から再生">↺</button>
      <span id="feedClock"></span>
      <select id="feedSpeed" aria-label="再生速度"><option value="0.25">0.25 倍</option><option value="0.5">0.5 倍</option><option value="1" selected>1 倍</option><option value="1.5">1.5 倍</option></select>
      <button type="button" id="feedExpand" title="全画面で見る" aria-label="全画面で見る">
       <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/></svg>
      </button>
     </div>
     <input type="range" id="feedSeek" aria-label="動画の再生位置" min="0" max="1" value="0" step=".01">
     <div class="feed-halves" role="group" aria-label="前半または後半から再生">
      <button type="button" id="feedFirst">前半<span></span></button>
      <button type="button" id="feedSecond">後半<span></span></button>
     </div>
     <div id="feedCuts" role="group" aria-label="見たい場面から再生"></div>
     <p id="feedNote" aria-live="polite"></p>
     <p id="feedError" role="alert" hidden>動画を読み込めませんでした。下の「動画だけを開く」をお試しください。</p>
     <div class="feed-links">
      <a target="_blank" rel="noopener">動画だけを開く</a>
      <a download>動画を保存</a>
     </div>
     <p class="feed-caption">観察用の模式図です。色や大きさ、時間の流れを調整しています。<span></span></p>
    </div>
   </div>`;
 document.body.append(dialog);
 const find = s => dialog.querySelector(s);
 const film = find('video'), seek = find('#feedSeek'), play = find('#feedPlay');
 const overlay = find('#feedOverlay'), speed = find('#feedSpeed');
 const halves = [find('#feedFirst'),find('#feedSecond')];
 let pending = null, active = -1;
 function button(label, handler) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.onclick = handler;
  return b;
 }
 function configure(key,stage) {
  base='#'+key+'/'+stage;
  const next=library[key];
  if(current===next)return;
  film.pause();
  pending=null;
  active=-1;
  current=next;
  scenes=current.scenes;
  const title=current.name+'の'+current.title;
  find('#feedTitle').textContent=title;
  film.setAttribute('aria-label',title+'を示す模式動画');
  seek.max=current.duration;
  halves.forEach((b,i)=>b.querySelector('span').textContent=current.halves[i]);
  for(const a of dialog.querySelectorAll('.feed-links a'))a.href=current.file;
  find('.feed-links [download]').download=current.download||title+'.mp4';
  find('.feed-caption span').textContent=current===library.para?'食胞の移動経路は一例です。':'';
  const offset=current===library.para?1:0;
  cuts=scenes.slice(offset).map(([t,label],i)=>{
   const b=button(label,()=>jump(i+offset));
   b.dataset.start=String(t);
   b.dataset.scene=String(i+offset);
   return b;
  });
  find('#feedCuts').replaceChildren(...cuts);
  find('#feedCuts').classList.toggle('even-grid',current.split===4);
 }
 function sync() {
  if(!current)return;
  const t = pending ?? film.currentTime;
  seek.value = t;
  seek.setAttribute('aria-valuetext',t.toFixed(1)+' 秒');
  find('#feedClock').textContent = t.toFixed(1)+' / '+current.duration+' 秒';
  const n = scenes.reduce((v,[at],i) => t+.0001>=at ? i : v,0);
  const closing = current===library.para && t>=51.65;
  const state = closing ? scenes.length : n;
  if(active===state) return;
  active = state;
  const later = n>=current.split;
  halves.forEach((b,i) => b.setAttribute('aria-pressed',String(i===Number(later))));
  cuts.forEach((b,i) => {
   const scene=Number(b.dataset.scene);
   b.hidden = (scene>=current.split)!==later;
   b.setAttribute('aria-pressed',String(scene===n));
  });
  find('#feedNote').textContent = closing
    ? '細菌を取り込む細胞口と、未消化物を出す細胞肛門の位置を見比べましょう。'
    : scenes[n][2];
 }
 function playback() {
  const paused = film.paused || film.ended;
  play.textContent = paused ? '▶' : 'Ⅱ';
  play.setAttribute('aria-label',paused ? '再生' : '一時停止');
  overlay.setAttribute('aria-label',paused ? '動画を再生' : '動画を一時停止');
  overlay.classList.toggle('start',paused && (film.ended || (pending ?? film.currentTime)<.04));
 }
 function run() {
  film.playbackRate = Number(speed.value);
  film.play().catch(playback);
 }
 function seekTo(t) {
  if(film.readyState===0) pending=t;
  else {pending=null;film.currentTime=t}
  sync();
 }
 function jump(i) {
  seekTo(scenes[i][0]);
  history.replaceState(history.state,'',base+(current===library.para?'/feed':'/movie')+(i?'/'+i:''));
  run();
 }
 function toggle() {
  if(!film.paused)film.pause();
  else if(film.ended)jump(0);
  else run();
 }
 function show(key,stage,i) {
  configure(key,stage);
  if(!dialog.open)dialog.showModal();
  if(film.getAttribute('src')!==current.file||film.error){
   find('#feedError').hidden=true;
   film.src=current.file;
   film.load();
  }
  dialog.scrollTop=0;
  jump(i);
 }
 function route() {
  const link=linkedFilm();
  if(link)show(link.key,link.stage,library[link.key].scenes[link.chapter]?link.chapter:0);
  else if(dialog.open)closeFilm();
 }
 film.onloadedmetadata = () => {
  if(pending!==null)seekTo(pending);
  film.playbackRate=Number(speed.value);
 };
 film.onerror = () => {find('#feedError').hidden=false};
 film.ontimeupdate = sync;
 film.onplay = film.onpause = film.onended = film.onseeked = playback;
 play.onclick = overlay.onclick = toggle;
 find('#feedStart').onclick = halves[0].onclick = () => jump(0);
 halves[1].onclick = () => jump(current.split);
 seek.oninput = () => {seekTo(Number(seek.value));playback()};
 speed.onchange = () => {film.playbackRate=Number(speed.value)};
 // Clear our URL synchronously so a queued close event cannot erase a new link.
 function closeFilm() {
  if(!dialog.open)return;
  film.pause();
  if(linkedFilm())history.replaceState(history.state,'',base);
  dialog.close();
 }
 find('#feedClose').onclick = closeFilm;
 dialog.oncancel = e => {e.preventDefault();closeFilm()};
 dialog.onkeydown = e => {
  if(e.code==='Space' && e.target===dialog){e.preventDefault();toggle()}
 };
 find('#feedExpand').onclick = async () => {
  // Preserve native playback controls when the movie is displayed on its own.
  film.controls=true;
  try {
   if(film.requestFullscreen)await film.requestFullscreen();
   else if(film.webkitEnterFullscreen)film.webkitEnterFullscreen();
   else throw new Error('No video fullscreen');
  } catch {
   film.controls=false;
   find('.feed-links a').click();
  }
 };
 document.addEventListener('fullscreenchange',() => {
  if(document.fullscreenElement!==film)film.controls=false;
 });
 film.addEventListener('webkitendfullscreen',() => {film.controls=false});
 window.addEventListener('hashchange',route);
 // Mount on the active diagram, including stages reached through a shared scene.
 function mountSpecies(key,stage,selected,names) {
  const entry=library[key];
  if(!entry||key==='para'||document.getElementById('protistLaunch'))return;
  const group=document.createElement('div');
  group.className='para-films species-films';
  const start=button('▶ '+entry.title+'（'+entry.duration+'秒）',()=>show(key,stage,0));
  start.id='protistLaunch';
  start.setAttribute('aria-haspopup','dialog');
  group.append(start);
  document.querySelector('#work .heading').after(group);
  const related=names && entry.jumps[stage]?.[selected];
  if(!related?.length)return;
  const links=document.createElement('div');
  links.className='feed-jumps';
  for(const i of related){
   const b=button('▶ '+entry.scenes[i][1],()=>show(key,stage,i));
   b.setAttribute('aria-haspopup','dialog');
   links.append(b);
  }
  document.getElementById('partInfo').append(links);
 }
 window.MountProtistFilm=mountSpecies;
 mountSpecies(id,stageNo,selected,names);
 window.ParameciumFeed = {
  mount(heading,legacy){
   const group = document.createElement('div');
   group.className='para-films';
   const start = button('▶ 食胞を追う（55秒）',() => show('para',0,0));
   start.id='feedLaunch';
   start.setAttribute('aria-haspopup','dialog');
   legacy.textContent='▶ 生命活動（36秒）';
   legacy.title='遊泳・排水・摂食・消化';
   group.append(start,legacy);
   heading.after(group);
   const name = document.querySelector('#partList [aria-pressed="true"] span:last-child')?.textContent;
   const related = {
    '繊毛':[['繊毛の動きを見る',1]],
    '口溝・細胞口':[['細胞口を通る細菌を見る',2]],
    '食胞':[['形成',4],['消化',9],['排出',12]]
   }[name];
   if(!related)return;
   const links = document.createElement('div');
   links.className='feed-jumps';
   for(const [label,i] of related){
    const b=button('▶ '+label,() => show('para',0,i));
    b.setAttribute('aria-haspopup','dialog');
    links.append(b);
   }
   document.getElementById('partInfo').append(links);
  }
 };
 route();
})();
