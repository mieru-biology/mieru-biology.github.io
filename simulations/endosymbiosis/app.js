'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const scene=$('#scene'),world=$('#world'),art=$('#art'),viewer=$('#viewer'),g=world.getContext('2d',{alpha:false}),seek=$('#seek');
let page=0,green=false,labels=true,large=false,playing=false,t=0,last=0,lastPaint=0;
let w=0,h=0,dpr=1,chapter=-1,story=[],sequence=[],duration=36;
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function setStory(){
 const extra=green||page===1?0:formation.extra;
 duration=page===1?20:36+extra;
 seek.max=duration;$('#duration').textContent=fmt(duration);
 const name=green?'葉緑体':'ミトコンドリア';
 const guest=green?'シアノバクテリア':'好気性細菌';
 story=[
 [0,'出会い',green?'ミトコンドリアをもつ真核細胞とシアノバクテリア':'宿主細胞と好気性細菌の出会い',green?'ミトコンドリアをもつ真核生物の一部の系統で、光合成をするシアノバクテリアとの共生が始まった。':'宿主となったのはアーキア（古細菌）の仲間と考えられている。ミトコンドリアの祖先は、酸素を使って呼吸する細菌の仲間だった。'],
 [5.6,'取り込み','細菌が宿主の中に入る',green?'シアノバクテリアはもともと内膜と外膜をもち、宿主に取り込まれた後も光合成を続けたと考えられる。この取り込みの模式図だけでは、どの膜が葉緑体の外膜になったかはわからない。':'ここでは、宿主の膜が伸びて細菌を包むという仮説を描いている。細菌が入り込んだ詳しい仕組みや、核ができた時期との前後関係はまだわかっていない。'],
 [14,'細胞内共生','細菌が細胞の中で分裂する','細胞内で生き続けた'+guest+'は、分裂して数を増やした。宿主の子孫にも共生する細菌が受け継がれ、共生関係が続いた。'],
 [21,'遺伝子の移行','共生した細菌の遺伝子の一部が核に移る','長い進化の間に、共生した細菌の遺伝子の一部は宿主の核のDNAに組み込まれ、別の遺伝子は失われた。細菌がもつ遺伝子の数は減っていった。'],
 [25.1,null,'細胞質でつくられたタンパク質が運び込まれる','核に移った遺伝子の一部は、細胞質でのタンパク質合成に使われるようになった。つくられたタンパク質が共生相手の内部で働くと、両者の結びつきがさらに強まる。'],
 [29,'細胞小器官へ',name+'への進化',green?'長い進化の結果、シアノバクテリアは葉緑体になった。葉緑体は光エネルギーを使って二酸化炭素から有機物をつくる。光合成をする細胞にもミトコンドリアがある。':'長い進化の結果、共生していた細菌はミトコンドリアになった。ミトコンドリアは呼吸によってATPを合成し、細胞のさまざまな活動を支えている。']
 ];
 if(extra){
   // The time spent on the membrane model only extends the mitochondrial story.
   for(const part of story)if(part[0]>=21)part[0]+=extra;
   story.splice(3,0,
    [formation.start,'核膜と小胞体','細胞膜が内側に折れ込む（陥入）','核膜と小胞体の起源を説明する仮説の一つを見てみよう。宿主の細胞膜の一部が、細胞の内側へ深く折れ込んでいく。'],
    [formation.wrap,null,'折れ込んだ膜がDNAを囲む','この仮説では、折れ込んだ膜が平たい袋のように広がる。袋の両面が宿主のDNAを取り囲み、核膜の内膜と外膜になる。'],
    [formation.er,null,'核膜の外側に小胞体が広がる','このモデルでは、膜の一部が枝分かれして小胞体になり、細胞表面の膜とのつながりが閉じていく。'],
    [formation.closed,null,'核膜の外膜と小胞体の膜はつながっている','現在の真核細胞では、核膜の内膜と外膜の間の空間は、小胞体の内部に続いている。核と細胞質の間では、核膜孔を通って物質が出入りする。']
   );
 }
 if(page===1)story=[
  [0,'出会い','取り込まれた細菌はどうなる？','マクロファージの食作用と、'+name+'の起源を示すモデルを見比べよう。どちらも、初めは細菌が細胞の外にいる。'],
  [5.6,'取り込み','膜が細菌を包み込む','マクロファージは仮足を伸ばし、細菌を食胞に取り込む。共生のモデルでは、細菌が宿主の中に入る様子を似た動きで表している。'],
  [14,'その後','分解される細菌と、生き続ける細菌','食作用では、リソソームの酵素などが細菌を分解する。細胞内共生のモデルでは、細菌は宿主の中で分裂し、宿主の子孫にも受け継がれる。']
 ];
 sequence=story.filter(a=>a[1]);chapter=-1;
 $('.chapters').classList.toggle('six',sequence.length===6);
 $('.chapters').replaceChildren(...sequence.map(([start,name])=>{
    const b=document.createElement('button');const compact={'細胞内共生':'共生','遺伝子の移行':'核へ移行','細胞小器官へ':'小器官化'}[name];
    if(compact){b.innerHTML='<span class="wideName">'+name+'</span><span class="shortName">'+compact+'</span>';b.setAttribute('aria-label',name)}else b.textContent=name;
    b.onclick=()=>{jump(start);b.blur()};return b;
 }));
 $('.markers').replaceChildren(...sequence.slice(1).map(([start])=>{
    const z=document.createElement('span');z.style.left=start/duration*100+'%';return z;
 }));
 $('#note span').textContent=page===1?'二つの現象は比較のために時間と大きさをそろえています。共生に至った経路が、現在の食作用と同じだったかはわかっていません。':green?'葉緑体の内膜と外膜の両方がシアノバクテリアに由来するという説があります。根拠は「共生の証拠」で紹介しています。図は長い進化を縮めたもので、大きさや時間の比は実際と異なります。':'細菌の取り込み方や、細胞膜の陥入から核膜と小胞体が生じる過程は、仮説の一例です。核の成立とミトコンドリアの祖先との共生のどちらが先かは、まだわかっていません。大きさや時間の比は実際と異なります。';
}
function layout(){
 if(page===2)return;
 w=art.clientWidth;h=art.clientHeight;
 if(!w||!h)return;
 dpr=Math.min(window.devicePixelRatio||1,2.35,2250/w,1560/h);
 world.width=Math.round(w*dpr);world.height=Math.round(h*dpr);
 g.setTransform(world.width/w,0,0,world.height/h,0,0);
 paint()
}
function buttonState(){
 const title=playing?'一時停止':t>=duration?'もう一度再生':'再生';
 $('#run use').setAttribute('href',playing?'#pause':t>=duration?'#restart':'#start');
 $('#run').setAttribute('aria-label',title);$('#run').title=title;
}
function renderStatus(){
 seek.value=t;$('.track').style.setProperty('--fill',t/duration*100+'%');
 $('#elapsed').textContent=fmt(t);
 seek.setAttribute('aria-valuetext',fmt(t)+' / '+fmt(duration));
 const index=story.filter(([start])=>start<=t).length-1;
 if(index!==chapter){
   chapter=index;
   const a=story[chapter];
   $('#heading').textContent=a[2];$('#description').textContent=a[3];
   world.setAttribute('aria-label',a[2]+(a[2].endsWith('？')?'':'。')+a[3]);
   const current=sequence.filter(s=>s[0]<=t).length-1;
   all('.chapters button').forEach((b,i)=>b.setAttribute('aria-current',current===i))
 }
}
function paint(){
 if(page===2||!w||!h)return;
 drawScene(g,w,h,t,green,page===1,labels);
 renderStatus();
}
function jump(value){
 t=Math.max(0,Math.min(value,duration));
 if(t>=duration)playing=false;
 last=performance.now();buttonState();paint()
}
function play(on){
 if(page===2)return;
 if(on&&t>=duration)t=0;
 playing=on;buttonState();last=performance.now();
 if(on){cancelAnimationFrame(play.handle);play.handle=requestAnimationFrame(tick)}else paint()
}
function tick(now){
 if(!playing)return;
 const delta=Math.max(0,Math.min(now-last,120));last=now;
 t=Math.min(duration,t+delta/1000*Number($('#speed').value));
 if(t>=duration){play(false);return}
 if(now-lastPaint>31){paint();lastPaint=now}
 play.handle=requestAnimationFrame(tick)
}
function load(){
 if(page===2)return;
 setStory();t=0;buttonState();layout()
}
function changePage(n){
 if(page===n)return;
 play(false);page=n;
 all('[data-page]').forEach((b,i)=>b.setAttribute('aria-pressed',n===i));
 viewer.hidden=$('#note').hidden=n===2;$('#evidence').hidden=n!==2;
 scene.classList.toggle('split',n===1);
 if(n===2){
   all('figure canvas').forEach((c,i)=>{
    const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
    if(i===0)cellRod(ctx,false,277,175,361,-.25,.1,.95);
    else paintOrganelle(ctx,i===1?'mito':'chloro',325,175,440,-.29)
   })
 }else load();
}
all('[data-page]').forEach((b,i)=>b.onclick=()=>{
 changePage(i);
 if(i===2||location.hash==='#evidence'||location.hash==='#envelope'){
  history.replaceState(history.state,'',location.pathname+location.search+(i===2?'#evidence':''));
 }
});
all('[data-kind]').forEach((b,i)=>{
 const c=b.querySelector('canvas');paintOrganelle(c.getContext('2d'),i?'chloro':'mito',49,36,92,-.38);
 b.onclick=()=>{
  if(green===!!i)return;
  green=!!i;play(false);
  all('[data-kind]').forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
  load()
 }
});
$('#run').onclick=()=>play(!playing);
$('#reset').onclick=()=>{play(false);jump(0)};
$('#labels').onclick=()=>{
 labels=!labels;$('#labels').setAttribute('aria-checked',labels);paint()
};
function expand(on){
 large=on;viewer.classList.toggle('large',on);
 $('#full use').setAttribute('href',on?'#shrink':'#expand');
 $('#full').title=on?'元の大きさに戻す':'拡大表示';
 $('#full').setAttribute('aria-label',$('#full').title);
 if(on)document.querySelector('header').inert=$('.mast').inert=true;
 else document.querySelector('header').inert=$('.mast').inert=false;
 layout();
}
$('#full').onclick=()=>expand(!large);
seek.oninput=()=>jump(Number(seek.value));
let resume=false;
seek.onpointerdown=()=>{resume=playing;play(false)};
function stopSeek(){if(resume&&t<duration)play(true);resume=false}
window.addEventListener('pointerup',stopSeek);
window.addEventListener('pointercancel',stopSeek);
all('[data-open]').forEach(b=>{
 const dialog=$('#'+b.dataset.open);
 b.onclick=()=>{play(false);dialog.showModal()};
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog){
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 }}
});
document.addEventListener('keydown',e=>{
 if($('dialog[open]')||page===2)return;
 if(e.key==='Escape'&&large){expand(false);return}
 if(e.altKey||e.metaKey||e.ctrlKey||e.target.matches('select'))return;
 if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();if(!e.repeat)play(!playing)}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();jump(t+(e.key==='ArrowRight'?1:-1))}
});
mac.onload=()=>{if(page===1)paint()};
new ResizeObserver(layout).observe(art);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)play(false)});
load();
// Shareable links for class use. Preserve the existing #nucleus entry.
function openLessonSection(){
 if(location.hash==='#evidence'||location.hash==='#envelope'){
   if(large)expand(false);
   changePage(2);
   if(location.hash==='#envelope')$('#envelope').scrollIntoView();
   else window.scrollTo(0,0);
   return;
 }
 if(location.hash!=='#nucleus')return;
 changePage(0);
 if(green)$('[data-kind="0"]').click();
 play(false);jump(formation.start);
}
window.addEventListener('hashchange',openLessonSection);
openLessonSection();

// Share the selected lesson and a still frame, including the comparison view.
window.MieruLesson={
 capture:()=>[page,green,page===2?0:Math.round(t*1000),labels,$('#speed').value],
 restore(a){
  if(!Array.isArray(a)||a.length!==5)return false;
  const [section,chloro,ms,show,rate]=a;
  if(![0,1,2].includes(section)||typeof chloro!=='boolean'||typeof show!=='boolean'||
     !Number.isInteger(ms)||ms<0||ms>1000*[36+(chloro?0:formation.extra),20,0][section]||
     ![...$('#speed').options].some(o=>o.value===rate))return false;
  play(false);
  green=chloro;labels=show;
  $('#speed').value=rate;$('#labels').setAttribute('aria-checked',labels);
  all('[data-kind]').forEach((b,i)=>b.setAttribute('aria-pressed',!!i===green));
  if(page===section)load();else changePage(section);
  if(page!==2)jump(ms/1000);
  return true
 }
};
