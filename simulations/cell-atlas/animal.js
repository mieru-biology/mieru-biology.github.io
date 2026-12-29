import {rendered} from './animal-plates.js?v=animal-er1'
// All projections and annotations use the same 800 x 600 reference frame.
const notes={
 animal:'動物細胞の断面。核の下に粗面小胞体、左に滑面小胞体とゴルジ体、右上に中心体が見えます。',
 nuc:'核膜を切り開いた核。紫色の染色質が折り重なり、核内にはオレンジ色の核小体が見えます。',
 rer:'左の核の外膜が右の粗面小胞体に続きます。水色は膜に囲まれた空間、表面の粒はリボソームです。',
 rib:'大サブユニットと小サブユニットの間をmRNAが通り、ポリペプチド鎖が大サブユニットから伸びます。',
 mem:'上下に並ぶリン脂質と、細胞膜を貫くチャネルや糖タンパク質を描いた断面です。',
 mito:'ミトコンドリアの内膜がひだをつくり、マトリックスの中には環状のDNAが見えます。',
 lys:'リソソームの断面。膜に囲まれた酸性の内腔に分解酵素が見えます。',
 ser:'核膜の青い外膜から青緑色の管が枝分かれする滑面小胞体。水色の内腔は核膜の内膜と外膜の間の空間につながっています。',
 cent:'中心体。ほぼ直角に並ぶ2本の中心小体と、その周りから伸びる微小管が見えます。',
 gol:'ゴルジ体の扁平な袋と周囲の輸送小胞。図の上が受け取り側、下が送り出し側です。'
}
const color={nuc:'#9252a4',nucleolus:'#ed8f31',mem:'#e4945c',cent:'#198e9d',rib:'#245986',rer:'#488ad2',ser:'#1da7b1',gol:'#ce443a',lys:'#ca3965',mito:'#e27729'}
const swatches={
 nuc:{envelope:'#76cbdc',inner:'#963ba4',outer:'#418ad7',pore:'#df963a',core:'#ed8f31'},
 rib:{small:'#23abbe',large:'#28588d',chain:'#e45d3b',rna:'#eca41f'},
 rer:{envelope:'#3686ca',bound:'#123e6c',lumen:'#78d7e7',sheet:'#4489cc'},
 lys:{skin:'#c63869',acid:'#f39ead',enzyme:'#3574b6'},
 ser:{envelope:'#367fb6',tubule:'#179caa',lumen:'#71d4e0'},cent:{mt:'#60b6bc',material:'#eeb153',centriole:'#147a92'},
 gol:{entry:'#f48a65',cisterna:'#db5248',vesicle:'#ee6e4b',exit:'#b32438'},
 mem:{head:'#ee9334',tail:'#c07d2a',protein:'#994db0',channel:'#147f9f',bilayer:'#db912e'}
}
const locations={
 animal:{nuc:-.112,mito:-.256,ser:-.41,rib:-.55,gol:-.73,cent:.158,nucleolus:.332,mem:.461,lys:.574,rer:.736},
 nuc:{envelope:-.195,chromatin:-.365,fluid:-.535,inner:-.806,pore:.274,core:.534,outer:.775},
 rer:{envelope:-.516,sheet:-.828,bound:.207,lumen:.532},
 mem:{head:-.388,tail:-.686,protein:.215,bilayer:.52,channel:.78},
 mito:{outer:.725,gap:-.329,inner:-.793,matrix:.522,fold:-.552,dna:.312},
 rib:{large:-.329,small:-.746,chain:.215,rna:.697},
 ser:{tubule:.271,lumen:.678,envelope:-.506},
 cent:{mt:-.225,centriole:.675,material:.265},
 gol:{entry:-.233,cisterna:-.558,vesicle:.241,exit:.736},
 lys:{skin:-.285,acid:-.617,enzyme:.594}
}
const shifts={
 mem:{head:[-.55,-1],protein:[.6,-1],tail:[-.5,1],bilayer:[1,.5],channel:[.42,1]},
 ser:{envelope:[-.74,-.79],tubule:[.52,-.91],lumen:[.91,.53]},
 rer:{envelope:[-.49,-1],sheet:[-.9,.5],bound:[.85,-.9],lumen:[.8,.7]},
 nuc:{envelope:[-.52,-.95],inner:[-.64,.73],outer:[.74,.7],chromatin:[-.98,.3],fluid:[-.52,.93],core:[.76,.37],pore:[1,-.42]},
 mito:{outer:[.85,.77],inner:[-.79,.84],gap:[-.73,-.78],fold:[-.45,1],matrix:[.56,.83],dna:[.77,-.9]},
 cent:{mt:[-.96,-.5],material:[.46,-.92],centriole:[.58,.81]}
}
export function rendererInfo(id,key){
 const side=locations[id][key]
 return {right:side>0,lineY:Math.abs(side),crop:rendered[id].pins[key][2],swatch:swatches[id]?.[key],offset:shifts[id]?.[key]}
}
function plate(id){
 const {uri,hot,pins}=rendered[id]
 const regions=Object.entries(hot).map(([part,path])=>'<g data-spot="'+part+'">'+path+'</g>').join('')
 const targets=Object.entries(pins).map(([key,[x,y]])=>'<circle data-target="'+key+'" cx="'+x+'" cy="'+y+'" r="15" fill="none" stroke="#127558" stroke-width="2.5" opacity="0" pointer-events="none"/>').join('')
 return '<svg xmlns="http://www.w3.org/2000/svg" '+(id==='animal'?'data-cell="animal" ':'')+'class="model cell-illustration renderPlate" viewBox="0 0 800 600" role="img" aria-label="'+notes[id]+'"><image width="800" height="600" href="'+uri+'" pointer-events="none"/><g fill="transparent">'+regions+'</g><g class="hotMarkers">'+targets+'</g></svg>'
}
export function animalRender(cell){
 return {...cell,colors:color,pins:Object.entries(rendered.animal.pins).map(([key,[x,y]])=>[key,x,y]),draw:()=>plate('animal')}
}
const copy={
 ser:{tubule:'青緑色の管は枝分かれして網目をつくり、粗面小胞体ともつながっています。膜にある酵素がリン脂質の合成などを担い、肝細胞では薬物の分解にもかかわります。'},
 lys:{enzyme:'青い粒は分解酵素、黄橙色の鎖は分解される物質を表しています。酵素はタンパク質や脂質、核酸などを加水分解します。'},
 cent:{mt:'細い線は、中心小体の周囲から伸びる微小管です。微小管はチューブリンでできた管で、中心小体の壁にも３本ずつ９組、環状に並びます。'}
}
// These two cutaways have additional parts, distinct from other cells.
const sections={
 "nuc": {
  "intro": "細胞のDNAの大部分を収めています。ここでDNAの情報がRNAに写し取られます。",
  "parts": [
   [
    "envelope",
    "核膜のすき間",
    0,
    0,
    "核を包む2枚の膜を合わせて核膜といいます。水色のすき間を挟む2枚の膜は、核膜孔の縁でつながります。"
   ],
   [
    "chromatin",
    "染色質",
    0,
    0,
    "DNAとヒストンなどのタンパク質が結びついたものです。分裂していない細胞の核の中で、糸状の染色質が折り重なる様子を紫色で表しています。"
   ],
   [
    "fluid",
    "核質",
    0,
    0,
    "核の内部を満たす部分です。染色質の周りには、DNAの複製やRNAの合成にかかわる酵素などが含まれています。"
   ],
   [
    "inner",
    "内膜",
    0,
    0,
    "核膜のうち、核の内側に面した膜です。染色質の一部は、内膜にあるタンパク質などを介して核の周辺部につなぎとめられます。"
   ],
   [
    "pore",
    "核膜孔",
    0,
    0,
    "核と細胞質の間で物質が行き来する通り道です。黄色い輪は、核膜孔を取り囲むタンパク質の複合体です。"
   ],
   [
    "core",
    "核小体",
    0,
    0,
    "膜に包まれていない領域です。核小体ではリボソームRNAの大部分がつくられ、タンパク質と結びついて大小のサブユニットができます。"
   ],
   [
    "outer",
    "外膜",
    0,
    0,
    "核膜のうち、細胞質に面した膜です。小胞体の膜とつながり、細胞質側にはリボソームが付着することがあります。"
   ]
  ]
 },
 "rer": {
  "intro": "核の右側に沿って、粗面小胞体の平たい袋が並んでいます。左の核から、水色の部分をたどってみましょう。",
  "parts": [
   [
    "envelope",
    "核膜とのつながり",
    0,
    0,
    "核を包む2枚の膜のうち、青色の外膜はそのまま小胞体の膜につながります。紫色の内膜は核の内部に面しています。"
   ],
   [
    "sheet",
    "小胞体の膜",
    0,
    0,
    "青色の膜が平たい袋をつくり、内腔と細胞質基質を隔てます。重なって見える袋は、ところどころでつながっています。"
   ],
   [
    "bound",
    "リボソーム",
    0,
    0,
    "紺色と青緑色の粒がリボソームです。膜の細胞質側に付着し、分泌タンパク質などを合成します。合成中の鎖は膜の通路を通って内腔に入ります。"
   ],
   [
    "lumen",
    "内腔",
    0,
    0,
    "袋の内部を水色で示しています。核膜の内膜と外膜の間の空間とつながり、ここで分泌タンパク質などが折りたたまれます。"
   ]
  ]
 }
}
export function animalPart(id,item){
 if(sections[id])item={...item,...sections[id]}
 if(!rendered[id])return item
 if(id==='ser'){
  const junction=['envelope','核膜とのつながり',0,0,'青い外膜から青緑色の管が続いています。水色の内腔は核膜の２枚の膜の間に通じ、紫色の内膜が核の内部と隔てています。']
  item={...item,intro:'表面にリボソームが付着していない小胞体で、脂質の合成などを担います。左の核膜から、青緑色の管をたどってみましょう。',parts:[...item.parts,junction]}
 }
 let parts=item.parts.map(([key,label,,,old])=>{
  const [x,y]=rendered[id].pins[key]
  return [key,label,x,y,copy[id]?.[key]||old]
 })
 return {...item,parts,draw:()=>plate(id),color:color[id]}
}
export function attachCore(reading,active){
 reading.querySelector('.inspect-core')?.remove()
 if(!active)return
 const btn=document.createElement('button')
 btn.type='button';btn.className='inspect-core';btn.textContent='核小体を単独で見る'
 reading.querySelector('p').append(' ',btn)
 btn.onclick=()=>{
  const dialog=document.createElement('dialog')
  dialog.className='core-alone'
  dialog.setAttribute('aria-labelledby','coreTitle')
  dialog.innerHTML='<form method="dialog"><button type="submit" aria-label="閉じる">×</button></form><h2 id="coreTitle">核小体</h2><img alt="顆粒状の部分と繊維状の部分を描いた核小体の拡大模式図" src="'+rendered.core.uri+'"><p>核小体には周囲を包む膜がありません。RNAやタンパク質などが集まった領域を、粒と繊維で模式的に示しています。</p><button type="button" class="return-nuc">核の中で位置を見る</button>'
  ;(document.fullscreenElement||document.body).append(dialog)
  dialog.querySelector('.return-nuc').onclick=()=>dialog.close()
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  dialog.onclose=()=>{dialog.remove();btn.focus({preventScroll:true})}
  dialog.showModal()
 }
}

const positions={
 animal:{mem:[747,282],nuc:[318,87],nucleolus:[487,204],rer:[482,459],rib:[148,325],mito:[148,95],cent:[581,80],ser:[168,242],gol:[169,447],lys:[632,323]},
}
export function numberOffset(type,p,scale){
 const t=positions[type]?.[p.key]
 if(!t)return [0,0]
 const x=t[0]-p.x,y=t[1]-p.y,d=Math.hypot(x,y)||1
 const factor=Math.max(23/d,Math.min(48/d,scale))
 return [x*factor,y*factor]
}
const palette={
 nuc:{inner:'#ba5b9b',outer:'#714bad',core:'#f29539',fluid:'#e4cbf4',pore:'#e99636',chromatin:'#743497',envelope:'#8053ac'},
 rer:{envelope:'#3169aa',sheet:'#317ac1',bound:'#414886',lumen:'#63cae3'},
 mito:{outer:'#ce612b',inner:'#bc431e',matrix:'#ffca76',fold:'#f18832',gap:'#ff9156',dna:'#8b375f'},
 rib:{large:'#376bb1',small:'#28a7ac',rna:'#e6a13d',chain:'#da6539'}
}
export function partSwatch(id,key){return palette[id]?.[key]}
