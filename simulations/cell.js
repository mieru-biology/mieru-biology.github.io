import {microbeView} from './cell-atlas/microbe.js?v=microbe-v1'
import {yeastRender} from './cell-atlas/yeast-render.js?v=yeast-v1'
import {notes} from './cell-extra.js?v=unified1'

const $=id=>document.getElementById(id)
const work=$('work')
const illustrations={arch:microbeView('arch').render({}),yeast:yeastRender({})}
const EXT_MICROSCOPY={
 arch:{
 title:'Haloferax volcanii（古細菌）',
 url:'https://upload.wikimedia.org/wikipedia/commons/b/b6/Haloferax_volcanii.png',
 source:'https://commons.wikimedia.org/wiki/File:Haloferax_volcanii.png',
 credit:'Yejineun, Haloferax volcanii.png, 2013（Wikimedia Commons）',
 license:'CC BY-SA 3.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',
 method:'位相差顕微鏡。寒天パッド上の培養細胞。株名・撮影倍率は出典に記載なし。スケールバー：10 µm。',
 observation:'丸形・楕円形などの細胞の輪郭と大きさの違いに注目しよう。S層、細胞膜、核様体、リボソームはこの写真だけでは識別できない。',
 width:695,height:518
 },
 yeast:{
 title:'Saccharomyces cerevisiae（出芽酵母）',
 url:'https://wwwn.cdc.gov/phil/PHIL_Images/22980/22980_lores.jpg',
 source:'https://wwwn.cdc.gov/phil/Details.aspx?pid=22980',
 credit:'CDC / Dr. Hardin, 1965, Public Health Image Library (PHIL) ID 22980（CDCウェブサイトの無料提供画像）',
 license:'パブリックドメイン（出典・提供者を表示）',licenseUrl:'https://wwwn.cdc.gov/phil/Details.aspx?pid=22980',
 method:'位相差顕微鏡。原撮影倍率900倍。表示倍率は画面サイズにより異なる。株名・スケールバーは出典に記載なし。',
 observation:'丸形や楕円形の母細胞に小さな芽が付いている例を探そう。内部の個々の小器官はこの写真からは特定しない。',
 width:700,height:460
 }
};
const pdParts=[['原形質連絡の位置','Plasmodesma',40,49,'植物の細胞壁を貫く通路。図は全体図の部分拡大で、内部は省略されている。'],['細胞壁','Cell wall',25,17,'隣り合う植物細胞を隔てる壁。通路がこの壁を貫く。'],['細胞膜','Plasma membrane',58,81,'原形質連絡の内壁を裏打ちする膜と連続する。'],['デスモ小管','Desmotubule',null,null,'小胞体に連続する細管。現原画では内部のデスモ小管を判別できない。']]

function photo(type){
 const meta=EXT_MICROSCOPY[type]
 const label=type==='arch'?'アーキア（古細菌）':'出芽酵母'
 $('specimen').textContent=label+'の顕微鏡写真と模式図'
 work.innerHTML=`<div class="layout">
 <section class="panel">
  <h2>学習用模式図</h2>
  ${illustrations[type].draw()}
  <p class="muted">内部の構造が分かるように描いた図です。写真と図の縮尺は異なります。</p>
  <a href="cell.html#${type}">図鑑で構造を選んで拡大する</a>
 </section>
 <section class="panel">
  <h2>${meta.title}</h2>
  <figure>
   <img class="photo" id="micrograph" width="${meta.width}" height="${meta.height}" alt="${meta.title}の位相差顕微鏡写真" referrerpolicy="no-referrer">
   <p id="photoError" hidden>写真を読み込めませんでした。下の原典から確認できます。</p>
   <figcaption><small>${meta.credit} ／ <a href="${meta.source}" target="_blank" rel="noopener noreferrer">原典</a> ／ <a href="${meta.licenseUrl}" target="_blank" rel="noopener noreferrer">${meta.license}</a> ／ 加工なし（配信元の画像を表示用に縮小）</small></figcaption>
  </figure>
  <p>${meta.method}</p><p>${meta.observation}</p>
  <label>模式図との違い・観察した構造<textarea placeholder="図では見えるが、写真では見えない構造は？"></textarea></label>
 </section>
 </div>`
 const image=$('micrograph')
 image.onerror=()=>{$('photoError').hidden=false;image.hidden=true}
 image.src=meta.url
 $('links').innerHTML='<a href="cell.html#arch">アーキアの構造</a><a href="cell.html#yeast">酵母の構造</a><a href="membrane-lipids/">膜脂質の比較</a><a href="yeast-budding/">酵母の出芽と核分裂</a>'
}

function plasmodesma(){
 $('specimen').textContent='植物細胞'
 work.innerHTML=`<h2 id="detailTitle">原形質連絡</h2>
 <div class="tools">
  <label>解説レベル <select id="level"><option value="0">基礎</option><option value="1" selected>標準</option><option value="2">発展</option></select></label>
  <label><input id="english" type="checkbox"> 英語名称を併記</label>
 </div>
 <p id="intro"></p>
 <div class="layout">
  <div class="panel">
   <div class="tools"><button id="minus" aria-label="縮小">−</button><button id="plus" aria-label="拡大">＋</button>
    <button id="reset">全体表示</button><output id="zoomValue">100%</output>
    <button id="nameToggle" aria-pressed="false">名称を隠す</button>
    <a href="ai-images/pd.webp" download="pd.webp">原画を保存</a>
   </div>
   <div id="figure" tabindex="0" aria-label="原形質連絡の拡大図">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 830 600" role="group" aria-label="植物細胞の細胞壁の拡大図">
     <image href="ai-images/pd.webp" width="830" height="600"/>
     ${pdParts.map(([, ,x,y],i)=>x===null?'':`<g data-subpart="${i}" tabindex="0" role="button" transform="translate(${8.3*x} ${6*y})">
      <path d="M0 0l-44 -44" stroke="#185e49" stroke-width="3"/><circle r="6"/><circle cx="-44" cy="-44" r="28"/><text x="-44" y="-35" text-anchor="middle">${i+1}</text></g>`).join('')}
    </svg>
   </div>
   <small>植物細胞の全体図から一部を拡大した模式図です。</small>
  </div>
  <section class="panel">
   <h2>内部の部位</h2>
   <div id="partInfo" aria-live="polite"></div>
   <div id="partList">${pdParts.map((_,i)=>`<button data-subpart="${i}"></button>`).join('')}</div>
  </section>
 </div>`
 $('links').innerHTML='<a href="cell.html#plant">← 細胞全体に戻る</a><a href="cell.html#plant/wall/bridge">細胞壁の断面で見る</a>'
 let selected=null, labels=true, zoom=1
 function update(){
  const en=$('english').checked
  const name=i=>labels?pdParts[i][0]+(en?' / '+pdParts[i][1]:''):'部位 '+(i+1)
  $('detailTitle').textContent=labels?'原形質連絡'+(en?' / Plasmodesma':''):'構造の詳細'
  $('intro').textContent=labels?notes.pd.slice(0,Number($('level').value)+1).join(''):'形態から名称と機能を考えてみましょう。'
  $('nameToggle').textContent=labels?'名称を隠す':'名称を表示'
  $('nameToggle').setAttribute('aria-pressed',String(!labels))
  for(const el of work.querySelectorAll('[data-subpart]')){
   const i=Number(el.dataset.subpart)
   el.setAttribute('aria-pressed',String(i===selected))
   if(el.tagName==='BUTTON')el.textContent=(i+1)+'　'+name(i)+(pdParts[i][2]===null?'（図では判別不可）':'')
   else el.setAttribute('aria-label',name(i))
  }
  $('partInfo').innerHTML=selected===null?'図の番号または部位名を選ぶと、説明が表示されます。':
   '<h3>'+name(selected)+'</h3><p>'+(labels?pdParts[selected][4]:'名称を表示すると、説明を確認できます。')+'</p>'
 }
 for(const el of work.querySelectorAll('[data-subpart]')){
  el.onclick=()=>{selected=Number(el.dataset.subpart);update()}
  if(el.tagName!=='BUTTON')el.onkeydown=e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();el.onclick()}
  }
 }
 function setZoom(value){
  zoom=Math.min(3,Math.max(1,value))
  $('figure').firstElementChild.style.width=zoom*100+'%'
  $('zoomValue').textContent=zoom*100+'%'
  if(zoom===1)$('figure').scrollTo(0,0)
 }
 $('minus').onclick=()=>setZoom(zoom-.25)
 $('plus').onclick=()=>setZoom(zoom+.25)
 $('reset').onclick=()=>setZoom(1)
 $('level').onchange=$('english').onchange=update
 $('nameToggle').onclick=()=>{labels=!labels;update()}
 update()
}
function build(){
 const [type,view]=location.hash.slice(1).split('/')
 if(!['#arch/photos','#yeast/photos','#plant/pd'].includes(location.hash)){
  return
 }
 $('main-atlas').href='cell.html#'+type
 if(view==='photos')photo(type)
 else plasmodesma()
 document.title=(view==='photos'?$('specimen').textContent:'原形質連絡')+'｜細胞図鑑｜見える生物学'
}
window.addEventListener('hashchange',()=>{window.directAtlas();build()})
build()
