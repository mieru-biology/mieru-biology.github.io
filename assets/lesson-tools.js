/* Shared lesson controls. Keep the original lesson authoritative for all changes.
   Each adapter exposes only a small, explicitly selected set of classroom settings. */
(() => {
'use strict';
const script=document.currentScript;
if(!script || self!==top || new URLSearchParams(location.search).get('embed')==='1' || document.querySelector('mieru-controls'))return;
const key=script.dataset.mieru, asset=new URL('scene-qr.js?v=1',script.src).href;
const $=s=>s&&document.querySelector(s), list=s=>s?[...document.querySelectorAll(s)]:[];
const visible=e=>!!e && !e.closest('[hidden]') && e.getClientRects().length>0 && getComputedStyle(e).visibility!=='hidden';
const first=s=>list(s).find(visible);
const on=e=>e?.matches('[aria-pressed="true"],[aria-selected="true"],[aria-checked="true"],[aria-current="true"],.active,.selected');
const press=e=>{if(e&&!e.disabled)e.click()};
const emit=(e,t)=>e.dispatchEvent(new Event(t,{bubbles:true}));
function edit(e,v){
 if(e.type==='checkbox'){ if(e.checked!==v)e.click(); return }
 e.value=String(v);emit(e,'input');emit(e,'change')
}
const frames=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));
const valid=a=>Array.isArray(a)&&a.length<=160&&a.every(x=>x===null||typeof x==='boolean'||Number.isFinite(x)||typeof x==='string'&&x.length<=160);
// Parameters in a link never supply a selector, destination, resource URL or arbitrary action.
const fields={
 'nerve-conduction':["@button[data-scene]","@button[data-option=stim]","@button[data-option=kind]","@button[data-option=change]","@button[data-option=diam]","@button[data-option=common]","#speed","#seek"],
 'synapse':["@button[data-mode]","@button[data-pol]","#count","#interval","#lag","#speed","#seek"],
 'gene-regulation':["@button[data-mode]","@button[data-view]","@button[data-bit='0']","@button[data-bit='1']","#speed","#time"],
 'genetic-recombination':["@#linked,#independent","@button[data-cross]","#arrange","#distance","#region","#total","#speed","#seek"],
 'kidney':["@button[data-scene]","@button[data-hyd]","@button[data-focus]",".playControls select"],
 'plant-tropisms':["@#mode button","@#light button","@#gravity button","#cap0","#cap1","#dose","#aux","#names","#speed","#time"],
 'blood-glucose':["@button[data-k]","@button[data-s]","#against","#speed","#slide"],
 'eye':["@button[data-mode]","@button[data-type]","#slider","#toggle","@button[data-speed]"],
 'stomata':["@button[data-scene]","#light","#supply","!#aba",".toolbar select"],
 'flowering':["@button[data-type]","#dusk","@button[data-light]","#offset","#response","#speed","#seek"],
 'natural-selection':["@button[data-mode]","#factor","@button[data-env]","@button[data-sel]","#p","#n","#pb","#rep","#speed"],
 'population':["@button[data-mode]","#inpa","#inpb","#inpr","#inps","#inpk","#inpl","#inpalpha","#inpbeta","#noise","!#scale","@button[data-speed]","#seek"],
 'membrane-2d':['@nav button','select','input[type=range]'],
 'membrane-3d':['@nav button','#heat','#zoom','#speed','!#toggle','#movie'],
 'membrane-lipids':['!#focusOne'],
 'dna-atlas':['@nav button','@#choices button','@#atomMode,#baseMode','#hyd','#bridges','#whichPair','#zoom'],
 'organelle-motion':['@#modes button','#labels','#cut','#transparent','#blocked','#neighbors','#layer0','#layer1','#layer2','@#fiberSelect button','@#fiberDetail button','@#joinSelect button','@#motionSelect button','@#stillParts button','@#fiberViews button','!#unit','!#anchorCompare','#follow','#irradiance','#speed','#time'],
 'protein-atlas':['@button[data-primary]','@button[data-residue]','@button[data-secondary]','@button[data-style]','!button[data-action="feature"]','!button[data-pr-action="peptide"]',
   '!button[data-sx-action="focus-bond"]','!button[data-sx-action="ribbon"]','!button[data-sx-action="labels"]',
   '@button[data-fx-part],button[data-fx-chain]','!button[data-fx-action="explode"]','select[data-px="chain"]','!button[data-action="chromophore"]'],
 'protein-atlas-folding':['@button[data-route]','@button[data-helper]','@button[data-hsp-path]','@button[data-plot]','@button[data-shell]','!#gro-labels','!#hsp-labels','@#hsp-cut,#hsp-full','#speed','#time','+#dapa-dialog|#open-dapa','+#ub-dialog|#open-ub','@button[data-assembly]'],
 'protein-atlas-denaturation':['#temperature','#ph','!#thermal-motion'],
 'protein-synthesis':['#progress','@#mode0,#mode1','!#labels','#speed'],
 't4-3d':['#cut','@nav button','@#dnaModes button','#fib','#tube'],
 'virus-structure':['@button[data-focus]','#cut','#transparent','#labels','#nameTags','#spin'],
 'virus-disinfection':['@button[data-method]','!#target','@#detail,#wide','#labels','#cut','#follow','#speed','#time'],
 'yeast-budding':['@button[data-mode]','#rate','#progress'],
 't4-cycle':['#film'],
 'embryology-lab':['@#chapters button[data-n]','@#organs button[data-c]','#time','#labels','#flow','#nuclei','#color','#point','#rate','@button[data-mode]'],
 frog:['#time','@button[data-mode]','#depth','#labels','#axes','#nuclei','#division','#color','@button[data-organ]','#rate'],
 'sea-urchin':['#time','@button[data-mode]','#depth','#labels','#axes','#nuclei','#division','#color','#rate']
};
function controlState(spec,set,v){
 const type=spec[0],sel=/^[@!+]/.test(spec)?spec.slice(1):spec;
 if(type==='+'){
   const [dlg,btn]=sel.split('|');
   if(!set)return !!$(dlg)?.open;
   if(v===true&&!$(dlg)?.open)press(first(btn));
   return;
 }
 const options=list(sel);
 if(type==='@'){
   if(!set){const i=options.findIndex(b=>visible(b)&&on(b));return i<0?null:i}
   const b=Number.isInteger(v)&&v>=0&&options[v];
   if(b&&visible(b)&&!on(b))press(b);
   return;
 }
 // These settings also affect the comparison when their controls are hidden.
 const retained=(key==='protein-atlas'&&sel==='select[data-px="chain"]'&&visible($('#protein-explorer')))
  ||(key==='flowering'&&sel==='#response')
  ||(key==='plant-tropisms'&&['#cap0','#cap1'].includes(sel));
 const e=retained?options[0]:options.find(visible);
 if(!e)return null;
 if(type==='!'){
   const active=key==='population'&&sel==='#numbers'?e.getAttribute('aria-expanded')==='true':key==='protein-atlas'&&e.dataset.action==='chromophore'?$('#protein-explorer').dataset.focus==='chromophore':
     key==='virus-disinfection'&&sel==='#target'?e.textContent.trim()==='膜を見る':
     key==='membrane-3d'&&sel==='#toggle'?visible($('#movie')):!!on(e);
   if(!set)return active;
   if(typeof v==='boolean'&&active!==v)press(e);
 }else if(e.tagName==='VIDEO'){
   if(!set)return +e.currentTime.toFixed(2);
   if(!Number.isFinite(v)||v<0||v>14400)return;
   const source=e.getAttribute('src');
   const seek=()=>{
    if(e.getAttribute('src')!==source||!Number.isFinite(e.duration))return;
    e.pause();
    if(key==='t4-cycle'&&v>0){$('#start').hidden=true;e.controls=true}
    e.currentTime=Math.min(e.duration,v);
   };
   if(e.readyState)seek();else{e.addEventListener('loadedmetadata',seek,{once:true});e.preload='metadata'}
 }else if(e.type==='checkbox'){
   if(!set)return e.checked;
   if(typeof v==='boolean')edit(e,v);
 }else if(e.tagName==='SELECT'){
   if(!set)return e.value;
   if(typeof v==='string'&&[...e.options].some(o=>o.value===v&&!o.disabled)&&e.value!==v)edit(e,v);
 }else if(e.type==='range'){
   if(!set)return Number(e.value);
   if(Number.isFinite(v)&&v>=Number(e.min||0)&&v<=Number(e.max||100))edit(e,v);
 }
 return null;
}
// Keep the original parameter order for shared classroom links and QR codes.
const extraFields={
 'nerve-conduction':['#probeLocation'],
 'plant-tropisms':['@#focusTabs button','@#mobileTabs button'],
 'population':['#traditional','!#numbers']
};
const schema=extraFields[key]?[...fields[key],...extraFields[key]]:fields[key];

const generic={
 capture:()=>schema.map(s=>controlState(s,false)),
 async restore(a){
  if(extraFields[key]&&a.length===fields[key].length)a=a.concat(extraFields[key].map(()=>null));
  if(!schema||a.length!==schema.length)return false;
  // Explorer ignores style and highlighting commands until the PDB model is loaded.
  if(key==='protein-atlas'&&visible($('#protein-explorer')))await $('#protein-explorer').proteinExplorer?.ready;
  for(let i=0;i<schema.length;i++){
   const s=schema[i];
   if(a[i]===null)continue;
   // Let the DNA atlas finish centering before zoom input cancels its 740 ms animation.
   if(key==='dna-atlas'&&s==='#zoom'&&[1,2,3,4].includes(a[0])&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     await new Promise(r=>setTimeout(r,750));await frames();
   }
   controlState(s,true,a[i]);
   if(s==='@nav button'||s==='#time'&&['frog','sea-urchin'].includes(key))await frames();
  }
  if(key==='membrane-2d'&&/一時停止/.test($('#play').textContent))press($('#play'));
  return true;
 }
};
function adapter(){return window.MieruLesson || (schema?generic:null)}
const pack=data=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data)))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const unpack=token=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))));
const original=new URL(location.href);
function sceneURL(){
 const from=new URL(location.href),url=new URL(from.pathname,from.origin);
 for(const name of ['view','left','right','stage']){
  const v=from.searchParams.get(name);
  if(v&&/^[\w.-]{1,40}$/.test(v))url.searchParams.set(name,v);
 }
 if(key==='frog'&&$('#crest')?.checked)url.searchParams.set('crest','1');
 if(key==='frog'&&$('#flipX')?.getAttribute('aria-pressed')==='true')url.searchParams.set('flip','1');
 if(/^#[\w/-]{1,120}$/.test(from.hash))url.hash=from.hash;
 const state=adapter()?.capture();
 if(!valid(state))throw Error('state');
 url.searchParams.set('mb',pack([1,key,state]));
 if(url.href.length>2200)throw Error('length');
 return url.href
}
async function restore(){
 const token=original.searchParams.get('mb');
 if(!token)return;
 if(token.length>2200||!/^[\w-]+$/.test(token))throw Error('format');
 const [version,id,state]=unpack(token);
 if(version!==1||id!==key||!valid(state))throw Error('version');
 if(!adapter()||await adapter().restore(state)===false)throw Error('restore');
}
// Existing lesson controls supply their state, labels and permitted speeds.
// Each entry maps playback, restart, speed, full-screen and reference controls.
const presets={
 'nerve-conduction':["#play","#reset","#speed",null],
 'synapse':["#run","#rewind","#speed","#full","#help"],
 'gene-regulation':["#play","#reset","#speed","#full","#help"],
 'genetic-recombination':["#play","#start,#seek","#speed","#expand","#help"],
 'kidney':[".playControls .play",".playControls .reset",".playControls select",null,"#helpBtn"],
 'plant-tropisms':["#play","#reset","#speed",null,"#help"],
 'blood-glucose':["#play","#reset","#speed","#full","#help"],
 'eye':["#play","#reset","button[data-speed]","#full","#help"],
 'stomata':[".toolbar .play",".toolbar .replay",".toolbar select",null,"[data-open=refs]"],
 'flowering':["#play","#reset","#speed","#full","#help"],
 'natural-selection':["#play","#rewind","#speed",null,"#rules"],
 'population':["#play","#reset","button[data-speed]","#full","#theory"],
 'adaptive-immunity':['#run','#reset','#speed','#fullscreen','#help'],
 'animal-behavior':['#pause','#reset','#speed','#expand','#how'],
 'atp-synthesis':['#play','#reset','#speed','#full'],
 autophagy:['#toggle','#rewind','#rate','#expand','#help'],
 biomagnification:['#play','#reset','[data-speed]','#full','#info'],
 'blood-coagulation':['#start','#reset','[data-rate]','#expand'],
 'cell-3d':['#spin','#resetView',null,'#fullscreen'],
 'cell-scale':['#tour','#resetBtn',null,'#expandBtn','#refs'],
 cell:[null,'#reset',null,'#fullscreen'],
 'protist-observe':[null,'#reset',null,'#fullscreen'],
 protists:['#protist-motion-toggle,#para-motion-toggle','#tools button:nth-child(3)'],
 'chemical-evolution':['#toggle','#resetBtn','#speed','#wide','#guide'],
 'dna-atlas':[null,'#home'],
 endosymbiosis:['#run','#reset','#speed','#full','[data-open="refs"]'],
 'enzyme-substrate':['#play','#reset','[data-rate]','#expand'],
 'embryology-lab':['#play','#rewind','#rate','#expand','#refs'],
 frog:['#play','#rewind','#rate','#expand','#refs'],
 'sea-urchin':['#play','#rewind','#rate','#expand','#refs'],
 'immune-cells':['#play','#reset','#speed','#expand','#help'],
 'life-history':['#play',null,null,'#full','#refs'],
 'membrane-2d':['#play','input[type=range]','select'],
 'membrane-3d':['#play','#reset','#speed'],
 'membrane-lipids':[],
 metabolism:['#together','#reset'],
 'motor-proteins':['#play','#reset','#speed','#full','#how'],
 muscle:['#play','#reset','#speed','#full','#how'],
 'nitrogen-assimilation':['#play','#reset','#rate','#full'],
 'organelle-motion':['#play','#reset','#speed','#full'],
 osmosis:['#toggle,#memPlay','#rewind,#tubeReset','[data-speed]','#fullBtn','#openInfo'],
 'protein-atlas':[],
 'protein-atlas-denaturation':['#thermal-motion','#reset'],
 'protein-atlas-folding':['#play','#rewind','#speed'],
 'protein-synthesis':['#playBtn','#restart','#speed','#full','#help'],
 'selective-permeability':['#run,#pumpRun','#reset,#pumpRestart','#speed,#pumpSpeed'],
 succession:['#play','#reset','#speed','#wide','#help'],
 't4-3d':['#play','#reset'],
 't4-cycle':['#film','#film','#film'],
 'vesicle-transport':['#toggle','#rewind','#rate','#full','#help'],
 'virus-structure':['#spin','#reset,#homeView',null,'#expand'],
 'virus-disinfection':['#play','#reset','#speed','#full'],
 'yeast-budding':['#play','#progress','#rate','#fullscreen'],
 keystone:['#action','#reset',null,'#expand,#mapExpand','#glossary'],
 disturbance:['#play,#i-play','#reset,#i-reset','#speed,#i-speed','#wide','[data-modal="info"]']
};
const paths={
 play:'M8 5v14l11-7z', pause:'M8 5v14M16 5v14',
 reset:'M3 10a9 9 0 1 1 1.8 8M3 4v6h6',
 speed:'M3 17a10 10 0 1 1 18 0M12 14l5-6M11 15h2',
 full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 notes:'M12 6q-4-3-10-1v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 share:'M12 15V3m-5 5 5-5 5 5M5 11H3v10h18V11h-2',
 back:'M10 5l-7 7 7 7M3 12h18'
};
function icon(n){return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[n]+'"/></svg>'}
const css=`
 :host{all:initial;display:block;box-sizing:border-box;width:100%;min-width:0;line-height:1.45;text-align:left;font:500 14px/1.45 system-ui,"Noto Sans JP",sans-serif;color:#153d36}
 *{box-sizing:border-box}[hidden]{display:none!important}
 .strip{display:flex;align-items:center;justify-content:center;background:white;gap:3px;padding:5px 10px;border-bottom:1px solid #d6e5df;flex-wrap:wrap}
 button,a,input{appearance:none;font:inherit;color:inherit;line-height:1.4}
 button,a{display:inline-flex;gap:6px;align-items:center;justify-content:center;border:0;border-radius:9px;background:transparent;min-height:38px;min-width:38px;padding:6px 11px;text-decoration:none;cursor:pointer;touch-action:manipulation;white-space:nowrap;font-weight:650}
 button:hover,a:hover{background:#eef6f2}button:active{background:#dceddf}button:disabled{opacity:.45;cursor:default}
 .primary{background:#156350;color:white}.primary:hover{background:#124c40}
 :focus-visible{outline:3px solid #ce8f24;outline-offset:1px}
 dialog{padding:0;border:1px solid #d6e3de;background:#fff;box-shadow:0 15px 60px #0e322b33;color:inherit;border-radius:18px;width:min(410px,94vw);max-height:92dvh;overflow:auto;overscroll-behavior:contain;font:inherit;text-align:left}
 dialog::backdrop{background:#102d2a66}
 .body{padding:16px 20px 20px}.row{display:flex;align-items:center;gap:8px}.row h2{margin:0 auto 0 0;font-size:19px}.row .close{font-size:23px}.actions{display:flex;gap:6px;flex-wrap:wrap}
 p{margin:8px 0 12px;line-height:1.7}#mb-addr{background:#f3f7f5;width:100%;border-radius:8px;padding:9px;border:1px solid #cedbd6;margin-bottom:10px;font-size:16px}
 #mb-qr{margin:6px auto;text-align:center}canvas{width:min(100%,300px);height:auto;image-rendering:pixelated}
 #mb-msg{font-weight:650;color:#1d654e}#mb-msg:empty{margin:0}
 .tiny{min-width:32px;min-height:32px;padding:5px;background:#e1f3ed;color:#135b4b}
 .notice{padding:8px;text-align:center;background:#fff6de}
 @media(max-width:740px){.strip{padding:4px 5px;gap:2px;justify-content:space-evenly} .strip button,.strip a{padding:5px 6px;gap:4px;min-height:40px} .strip :is(a,button:not(.primary)):not(#mb-speed) span{display:none}.strip #mb-speed svg{display:none}.strip #mb-speed{font-size:14px}.strip .primary{padding:6px 9px}}
 @media(max-width:359px){.strip button,.strip a{min-width:34px;padding:4px}.strip .primary svg{display:none}}
`;
const host=document.createElement('mieru-controls'),ui=host.attachShadow({mode:'open'});
const labels={play:'再生',reset:'最初から',speed:'速度',full:'全画面',notes:'資料',share:'共有'};
const btn=(k,v)=>'<button type="button" id="mb-'+k+'" title="'+v+'" aria-label="'+v+'" '+(k==='share'?'class="primary" aria-haspopup="dialog"':'')+'>'+icon(k)+'<span>'+v+'</span></button>';
ui.innerHTML='<style>'+css+'</style><div class="strip" role="group" aria-label="教材の共通操作"><a title="教材一覧" aria-label="教材一覧" href="https://mieru-biology.github.io/#library">'+icon('back')+'<span>教材一覧</span></a>'+Object.entries(labels).map(e=>btn(...e)).join('')+'</div><div class="notice" role="status" hidden></div><dialog aria-labelledby="mb-title"><div class="body"><div class="row"><h2 id="mb-title">この場面を共有</h2><button class="close" aria-label="閉じる">×</button></div><div id="mb-content"></div><p role="status" id="mb-msg"></p></div></dialog>';
const q=s=>ui.querySelector(s),modal=q('dialog'),body=q('#mb-content'),msg=q('#mb-msg');
ui.addEventListener('keydown',e=>e.stopPropagation());
ui.addEventListener('keyup',e=>e.stopPropagation());
ui.addEventListener('click',e=>e.stopPropagation());
q('.close').onclick=()=>modal.close();
modal.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();modal.close()}});
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
function openBox(title){
 q('#mb-title').textContent=title;msg.textContent='';body.replaceChildren();
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
let qrReady;
function qrScript(){
 if(window.MieruQR)return Promise.resolve();
 return qrReady||(qrReady=new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src=asset;s.onload=resolve;s.onerror=()=>{qrReady=null;reject()};document.head.append(s)
 }));
}
async function share(){
 let url;
 try{url=sceneURL()}catch{openBox('この場面を共有');msg.textContent='場面を取得できませんでした。読み込み後にもう一度お試しください。';return}
 openBox('この場面を共有');
 body.innerHTML='<p id="mb-subject"></p><div id="mb-qr" aria-live="polite">QRコードを準備中…</div><input id="mb-addr" aria-label="この場面のリンク" readonly><div class="actions"><button type="button" class="primary" id="mb-copy">リンクをコピー</button><button type="button" id="mb-send">端末で共有</button></div><p>場面と主な観察条件を共有します。視点や粒子の位置、再生時刻などは異なる場合があります。</p>';
 q('#mb-subject').textContent=document.title.split('｜')[0];
 const input=q('#mb-addr'),qr=q('#mb-qr');input.value=url;input.onclick=()=>input.select();
 q('#mb-copy').onclick=async()=>{
  let done=false;
  try{await navigator.clipboard.writeText(url);done=true}catch{
   input.focus();input.select();input.setSelectionRange(0,url.length);
   try{done=document.execCommand('copy')}catch{}
  }
  msg.textContent=done?'リンクをコピーしました。':'選択したリンクをコピーしてください。';
 };
 q('#mb-send').hidden=!navigator.share;
 q('#mb-send').onclick=()=>navigator.share({title:document.title,url}).catch(e=>{if(e.name!=='AbortError')msg.textContent='リンクをコピーして共有してください。'});
 try{await qrScript();qr.replaceChildren(window.MieruQR(url))}catch{qr.textContent='QRコードを表示できません。リンクをお使いください。'}
}
const modeLabels={
 'cell-3d':'視点を戻す','cell':'視点を戻す','protist-observe':'視点を戻す',protists:'全体表示','virus-structure':'視点を戻す',
 'atp-synthesis':'計測リセット','animal-behavior':'リセット','protein-atlas-denaturation':'初期条件に戻す'
};
const sources=/参考|出典|モデル|模型|復元の根拠|資料|解説|見方/;
function refs(){
 const summary=list('details > summary').find(el=>visible(el)&&sources.test(el.textContent));
 const local=first(presets[key]?.[4]);
 return local?.matches('#refs, #info, #openInfo, [data-open],[data-modal]')?local:summary||local||first('.mieru-study')||first('details > summary');
}
function help(){
 const e=refs();
 if(e?.matches('button')){press(e);return}
 if(e){
  for(let n=e;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;
  e.scrollIntoView({block:'center'});if(e.matches('summary'))e.focus({preventScroll:true});
  return;
 }
 openBox('操作とモデルの見方');
 body.innerHTML='<p>観察したい対象や条件を選んでください。図は構造や変化を見やすくした模式図です。実際の比率や時間とは異なる場合があります。</p><p>「共有」で選択中の場面のリンクとQRコードを発行できます。</p>';
}
const controls=()=>presets[key].slice(0,4).map(first);
function playing(e){
 if(e.matches('video'))return !e.paused;
 if(e.matches('input'))return e.checked;
 const txt=e.textContent.trim(),alt=e.getAttribute('aria-label')||'';
 if(/一時停止|停止中/.test(txt)&&!/再生\s*[/／]/.test(txt))return !/停止中/.test(txt);
 if(/^(停止|止める|同時に停止|ポーズ)|⏸/.test(txt))return true;
 if(/一時停止/.test(alt)&&!/再生/.test(alt))return true;
 return !!on(e)&&!e.matches('#start,#action')&&!/^(再生|もう一度|続き)/.test(txt);
}
const speeds=el=>el?.matches('video')?[.5,1,1.5,2].map(v=>[v+'×',()=>el.playbackRate=v]):
 el?.matches('select')?[...el.options].filter(o=>!o.disabled).map(o=>[o.textContent,()=>edit(el,o.value)]):
 el?.matches('[data-rate],[data-speed]')?list(presets[key][2]).filter(visible).map(b=>[b.textContent.trim(),()=>press(b)]):[];
function speedLabel(el){
 if(el.matches('video'))return el.playbackRate+'×';
 if(el.matches('select'))return el.selectedOptions[0]?.textContent;
 if(el.matches('[data-rate],[data-speed]'))return list(presets[key][2]).find(b=>on(b)&&visible(b))?.textContent||'速度';
 return el.textContent.trim().match(/[.\d]+[倍×x]/)?.[0]||'速度';
}
function setText(name,text,pic=name,desc=text){
 const b=q('#mb-'+name);
 if(b.title!==desc||b.dataset.icon!==pic||b.querySelector('span').textContent!==text){
  b.innerHTML=icon(pic)+'<span></span>';b.querySelector('span').textContent=text;
  b.title=desc;b.setAttribute('aria-label',desc);b.dataset.icon=pic;
 }
}
let lastPlay,lastSpeed;
const watcher=new MutationObserver(()=>requestSync());
function sync(){
 const [p,r,s]=controls();
 for(const [id,e] of [['play',p],['reset',r],['speed',s]]){
  const b=q('#mb-'+id);b.hidden=!e;b.disabled=!!e?.disabled;
 }
 if(p){
  const active=playing(p);
  const label=active?'一時停止':p.matches('#spin,#rotate')||key==='t4-3d'?'自動回転':key==='protein-atlas-denaturation'?'熱運動':key==='blood-coagulation'&&p.textContent.includes('傷つける')?'傷つける':'再生';
  setText('play',label,active?'pause':'play');
 }
 if(r)setText('reset',modeLabels[key]||'最初から');
 if(s){const rate=speedLabel(s)||'速度';setText('speed',rate,'speed','再生速度 '+rate)}
 const expanded=!!document.fullscreenElement||document.body.classList.contains('mieru-wide');
 setText('full',expanded?'元に戻す':'全画面');
 if(p!==lastPlay||s!==lastSpeed){
   lastPlay=p;lastSpeed=s;watcher.disconnect();
   for(const el of [p,s])if(el)watcher.observe(el,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','aria-pressed','disabled']});
 }
}
let scheduled=false;
function requestSync(){
 if(scheduled)return;
 scheduled=true;requestAnimationFrame(()=>{scheduled=false;sync()});
}
function runPlay(){
 const [p]=controls();if(!p)return;
 if(p.matches('video')){if(p.paused)p.play().catch(()=>{});else p.pause()}
 else {
  const group=key==='osmosis'&&p.id==='memPlay'?[$('#tubePlay')]:[];
  const was=playing(p);press(p);
  for(const b of group)if(visible(b)&&playing(b)===was)press(b);
 }
 requestSync();
}
function restart(){
 const r=controls()[1];if(!r)return;
 if(r.matches('video')){r.pause();r.currentTime=0}
 else if(r.matches('input[type=range]'))edit(r,r.min||0);
 else press(r);
 requestSync();
}
function speed(){
 const s=controls()[2];if(!s)return;
 const choices=speeds(s);
 if(!choices.length){press(s);requestSync();return}
 openBox('再生速度');
 const row=document.createElement('div');row.className='actions';body.append(row);
 for(const [label,fn] of choices){
  const b=document.createElement('button');b.textContent=label;
  if(label===speedLabel(s))b.className='primary';
  b.onclick=()=>{fn();modal.close();requestSync()};row.append(b);
 }
}
function pageWide(){
 const off=document.body.classList.toggle('mieru-wide');
 let style=$('#mieru-wide-style');
 if(off&&!style){
   style=document.createElement('style');style.id='mieru-wide-style';
   style.textContent='body.mieru-wide,body.mieru-wide main{max-width:none!important;width:100%!important;margin-inline:auto!important}body.mieru-wide>header{display:none!important}body.mieru-wide>mieru-controls{position:sticky;top:0;z-index:5000}';
   document.head.append(style);
 }
 requestSync();window.dispatchEvent(new Event('resize'));
}
async function full(){
 const e=controls()[3];
 if(document.fullscreenElement){await document.exitFullscreen();return}
 if(document.body.classList.contains('mieru-wide')){pageWide();return}
 if(e){press(e);requestSync();return}
 try{await document.documentElement.requestFullscreen()}catch{pageWide()}
}
function addDialogActions(){
 // Preserve each lesson's native dialog layout and controls.
 for(const box of list('dialog:is(#lesson,#kinesin-3d,#detail,#pumpDetail,#atpDetail,#meal,#greenling,#ub-dialog,#dapa-dialog,#specimen,#crownDlg,#rotDlg,#explore,#molecule)')){
  const head=box.querySelector('.dialogHead,h2,h3');if(!head)continue;
  const slot=document.createElement('mieru-share');const root=slot.attachShadow({mode:'open'});
  root.innerHTML='<style>'+css+':host{display:inline-flex;width:auto;vertical-align:middle;flex:none;margin-inline:4px}</style><button class="tiny" type="button" aria-label="この場面を共有" title="この場面を共有">'+icon('share')+'</button>';
  root.querySelector('button').onclick=e=>{e.stopPropagation();share()};
  root.addEventListener('keydown',e=>e.stopPropagation());
  const close=head.querySelector('button');
  if(close)close.before(slot);else head.after(slot);
 }
}
async function install(){
 if(!presets[key]||!document.body||document.querySelector('mieru-controls'))return;
 document.body.prepend(host);
 for(const [id,fn] of Object.entries({play:runPlay,reset:restart,speed,full,notes:help,share}))q('#mb-'+id).onclick=fn;
 addDialogActions();
 document.addEventListener('mieru:share',share);
 for(const type of ['input','change','click','play','pause','ratechange','fullscreenchange','close','keyup'])document.addEventListener(type,requestSync,true);
 for(const type of ['resize','hashchange','pageshow','load'])window.addEventListener(type,requestSync);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&document.body.classList.contains('mieru-wide'))pageWide()});
 sync();
 await frames();
 try{await restore()}catch{
  const n=q('.notice');n.hidden=false;n.textContent='共有された場面を復元できませんでした。教材の操作はそのまま使えます。';
 }
 requestSync();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();
