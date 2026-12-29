import {rendered} from './plant-plates.js?v=plant-v1'
// All projections and annotations use the same 800 x 600 reference frame.
const notes={
 plant:'光合成を行う葉の細胞の断面。中央に大きな液胞があり、葉緑体がその周囲に並びます。核は右上にあります。',
 chl:'葉緑体の断面。二重の包膜の内側に、チラコイドが重なったグラナと、それらをつなぐストロマラメラが見えます。',
 vac:'液胞の断面。青緑色の液胞膜が水色の細胞液を包んでいます。',
 wall:'隣り合う２細胞の一次細胞壁と中葉の断面。中央を原形質連絡が貫いています。',
 nuc:'核膜を切り開いた核。紫色の染色質が折り重なり、核内にはオレンジ色の核小体が見えます。',
 rer:'左の核の外膜が右の粗面小胞体に続きます。水色は膜に囲まれた空間、表面の粒はリボソームです。',
 rib:'大サブユニットと小サブユニットの間をmRNAが通り、ポリペプチド鎖が大サブユニットから伸びます。',
 mem:'上下に並ぶリン脂質と、細胞膜を貫くチャネルや糖タンパク質を描いた断面です。',
 mito:'ミトコンドリアの内膜がひだをつくり、マトリックスの中には環状のDNAが見えます。',
 ser:'核膜の青い外膜から青緑色の管が枝分かれする滑面小胞体。水色の内腔は核膜の内膜と外膜の間の空間につながっています。',
 gol:'ゴルジ体の扁平な袋と周囲の輸送小胞。図の上が受け取り側、下が送り出し側です。'
}
const color={chl:"#33863c",wall:"#73a43e",vac:"#299ec1",nuc:'#9252a4',nucleolus:'#ed8f31',mem:'#e4945c',rib:'#245986',rer:'#488ad2',ser:'#1da7b1',gol:'#ce443a',mito:'#e27729'}
const swatches={
 chl:{outer:'#579f33',inner:'#16895a',granum:'#218947',thylakoid:'#47aa3a',lamella:'#2dad68',stroma:'#9cae35'},
 wall:{fiber:'#4b9b4b',middle:'#de9934',matrix:'#accc5b',bridge:'#159da0'},
 vac:{tonoplast:'#0b9cbe',sap:'#76c7e8'},
 nuc:{envelope:'#76cbdc',inner:'#963ba4',outer:'#418ad7',pore:'#df963a',core:'#ed8f31'},
 rib:{small:'#23abbe',large:'#28588d',chain:'#e45d3b',rna:'#eca41f'},
 rer:{envelope:'#3686ca',bound:'#123e6c',lumen:'#78d7e7',sheet:'#4489cc'},
 ser:{envelope:'#367fb6',tubule:'#179caa',lumen:'#71d4e0'},
 gol:{entry:'#f48a65',cisterna:'#db5248',vesicle:'#ee6e4b',exit:'#b32438'},
 mem:{head:'#ee9334',tail:'#c07d2a',protein:'#994db0',channel:'#147f9f',bilayer:'#db912e'}
}
const locations={
 plant:{wall:-.108,mito:-.225,ser:-.34,chl:-.465,mem:-.58,vac:-.708,nuc:.136,nucleolus:.29,rer:.47,rib:.631,gol:.789},
 chl:{inner:-.235,granum:-.49,stroma:-.751,thylakoid:.20,lamella:.43,outer:.701},
 vac:{tonoplast:.656,sap:-.426},
 wall:{fiber:-.258,middle:-.738,bridge:.446,matrix:.726},
 nuc:{envelope:-.195,chromatin:-.365,fluid:-.535,inner:-.806,pore:.274,core:.534,outer:.775},
 rer:{envelope:-.262,sheet:-.828,bound:.207,lumen:.532},
 mem:{head:-.388,tail:-.686,protein:.215,bilayer:.52,channel:.78},
 mito:{outer:.725,gap:-.329,inner:-.793,matrix:.522,fold:-.552,dna:.312},
 rib:{large:-.329,small:-.746,chain:.215,rna:.697},
 ser:{tubule:.271,lumen:.678,envelope:-.31},
 gol:{entry:-.233,cisterna:-.558,vesicle:.241,exit:.736},
}
const shifts={
 chl:{inner:[-.6,-.93],granum:[-.98,-.33],stroma:[-.59,.86],thylakoid:[.86,-.77],lamella:[1,-.14],outer:[.8,.72]},
 wall:{fiber:[-1,-.5],middle:[-.8,.84],bridge:[1,-.47],matrix:[.86,.75]},
 vac:{tonoplast:[.87,.58],sap:[-.87,-.49]},
 mem:{head:[-.55,-1],protein:[.6,-1],tail:[-.5,1],bilayer:[1,.5],channel:[.42,1]},
 ser:{envelope:[-.74,-.79],tubule:[.52,-.91],lumen:[.91,.53]},
 rer:{envelope:[-.49,-1],sheet:[-.9,.5],bound:[.85,-.9],lumen:[.8,.7]},
 nuc:{envelope:[-.52,-.95],inner:[-.64,.73],outer:[.74,.7],chromatin:[-.98,.3],fluid:[-.52,.93],core:[.76,.37],pore:[1,-.42]},
 mito:{outer:[.85,.77],inner:[-.79,.84],gap:[-.73,-.78],fold:[-.45,1],matrix:[.56,.83],dna:[.77,-.9]},
}
export function rendererInfo(id,key){
 const side=locations[id][key]
 return {right:side>0,lineY:Math.abs(side),crop:rendered[id].pins[key][2],swatch:swatches[id]?.[key],offset:shifts[id]?.[key]}
}
function plate(id){
 const {uri,hot,pins}=rendered[id]
 const regions=Object.entries(hot).map(([part,path])=>'<g data-spot="'+part+'">'+path+'</g>').join('')
 const targets=Object.entries(pins).map(([key,[x,y]])=>'<circle data-target="'+key+'" cx="'+x+'" cy="'+y+'" r="15" fill="none" stroke="#127558" stroke-width="2.5" opacity="0" pointer-events="none"/>').join('')
 return '<svg xmlns="http://www.w3.org/2000/svg" '+(id==='plant'?'data-cell="plant" ':'')+'class="model cell-illustration renderPlate" viewBox="0 0 800 600" role="img" aria-label="'+notes[id]+'"><image width="800" height="600" href="'+uri+'" pointer-events="none"/><g fill="transparent">'+regions+'</g><g class="hotMarkers">'+targets+'</g></svg>'
}
export function plantRender(cell){
 return {...cell,colors:color,pins:Object.entries(rendered.plant.pins).map(([key,[x,y]])=>[key,x,y]),draw:()=>plate('plant')}
}
const copy={
 wall:{middle:'中央の黄土色の層が中葉です。ペクチンを多く含み、隣り合う細胞の一次細胞壁を接着しています。',bridge:'オレンジ色の細胞膜で囲まれた通路です。中央を青緑色の細い小胞体が通り、その周囲のすき間で隣の細胞と細胞質がつながっています。',fiber:'緑の線は、セルロース分子が束になった微繊維です。引っ張る力に強く、細胞の形を支えます。',matrix:'繊維のすき間を満たす薄緑色の部分です。ペクチンやヘミセルロースなどを含み、繊維とともに細胞壁をつくります。'},
 chl:{granum:'平たい袋状のチラコイドが積み重なった部分です。１つの葉緑体の中に、このような重なりがいくつも見られます。',thylakoid:'重なりの中の１枚に注目しましょう。チラコイドは平たい袋で、その膜にはクロロフィルなどがあり、光エネルギーを使ってATPとNADPHをつくる反応が進みます。'},
 vac:{tonoplast:'液胞を包む１枚の膜です。膜にあるタンパク質がイオンなどの出入りを調節します。水もこの膜を通って移動します。',sap:'水に糖や無機塩類などが溶けた液体です。図では溶けている物質を粒や輪で示しています。液胞が吸水すると、細胞の内側から細胞壁を押す力が増します。'},

 ser:{tubule:'青緑色の管は枝分かれして網目をつくり、粗面小胞体ともつながっています。膜にある酵素がリン脂質の合成などを担い、肝細胞では薬物の分解にもかかわります。'},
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
export function plantPart(id,item){
 const intro={
  wall:'細胞壁は細胞膜の外側で細胞を支えます。図は隣り合う２つの細胞の境目で、中央の通路が原形質連絡です。',
  chl:'光合成の場です。二重の包膜の内側で、緑の円盤が積み重なった部分と、そこから隣の重なりへ続く膜をたどってみましょう。',
  vac:'成熟した葉の細胞で大きく発達した液胞です。青緑色の液胞膜と、内側を満たす水色の細胞液を見分けてみましょう。',
  mem:'細胞壁のすぐ内側にあり、物質の出入りを調節します。図の上が細胞壁の側、下が細胞質の側です。',
  gol:'平たい袋が重なった構造です。タンパク質を加工して仕分けるほか、植物では細胞壁をつくる多糖類の一部も合成します。'
 }
 if(intro[id])item={...item,intro:intro[id]}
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
 plant:{wall:[62,55],mito:[217,34],ser:[349,119],chl:[62,213],mem:[50,336],vac:[243,369],nuc:[454,61],nucleolus:[587,166],rer:[623,252],rib:[634,344],gol:[512,475]}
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
