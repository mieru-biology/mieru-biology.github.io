import {rendered} from './yeast-plates.js?v=yeast-v1'
// All projections and annotations use the same 800 x 600 reference frame.
const notes={
 rib:'大サブユニットと小サブユニットの間をmRNAが通り、ポリペプチド鎖が大サブユニットから伸びます。',
 mem:'上下に並ぶリン脂質と、細胞膜を貫くチャネルや糖タンパク質を描いた断面です。',
 mito:'ミトコンドリアの内膜がひだをつくり、マトリックスの中には環状のDNAが見えます。',
 yeast:'核分裂前の出芽酵母の断面。右上に小さな芽があり、母細胞の表面に輪のような出芽痕が残っています。',
 nuc:'核を囲む内膜と外膜、糸状の染色質、核の縁に沿う三日月形の核小体が見えます。',
 yeastWall:'酵母の細胞壁の断面。外側からマンノタンパク質、網目状のβ-グルカンとキチン、その内側に細胞膜が見えます。',
 yeastER:'核膜の外膜に続く小胞体。右側にリボソームを伴う膜のシート、左下に網目状の管が広がります。',
 yeastGol:'酵母の細胞質に分散するゴルジ体の平たい袋と、袋の周囲の輸送小胞です。',
 cyto:'細胞質基質にある複数のリボソームが、同じmRNAからそれぞれポリペプチド鎖をつくる様子です。',
 vac:'液胞膜の一部を切り開き、内部の分解酵素がタンパク質を分解する様子を描いています。',
 bud:'母細胞と成長した芽をつなぐ細い部分を通して、核が伸びています。緑色の紡錘体が核膜の内側に見えます。'
}
const color={nuc:'#9051a2',yeastWall:'#df9b39',bud:'#cd8734',yeastGol:'#d74642',yeastER:'#397cc0',vac:'#3f97c1',cyto:'#d7a76c',mem:'#c6642a',mito:'#e4772a',rib:'#245986'}
const swatches={
 yeastWall:{mannan:'#a354b3',chitin:'#eb6e6d',glucan:'#d89e34',yeastPlasma:'#ee852e'},
 bud:{spindle:'#1c925f',nuclearBridge:'#815fbd'},
 yeastER:{erEnvelope:'#296eb3',erSheet:'#5899cd',attached:'#123e6c',tubular:'#189aa3'},
 yeastGol:{cisterna:'#de4f45',otherCisternae:'#e77755',golgiVesicle:'#c53d4b'},
 cyto:{particles:'#275d9f'},vac:{tonoplast:'#1979aa',sap:'#8dc5e7'},
 nuc:{envelope:'#76cbdc',inner:'#963ba4',outer:'#418ad7',pore:'#df963a',core:'#ed8f31'},
 rib:{small:'#23abbe',large:'#28588d',chain:'#e45d3b',rna:'#eca41f'},
 mem:{head:'#ee9334',tail:'#c07d2a',protein:'#994db0',channel:'#147f9f',bilayer:'#db912e'}
}
const locations={
 yeast:{yeastWall:-.125,mito:-.283,nuc:-.424,yeastER:-.625,mem:-.829,bud:.108,rib:.251,yeastGol:.394,vac:.61,cyto:.788},
 nuc:{envelope:-.196,chromatin:-.378,fluid:.56,inner:-.861,pore:.307,core:-.698,outer:.792},
 mem:{head:-.388,tail:-.686,protein:.215,bilayer:.52,channel:.78},
 mito:{outer:.725,gap:-.329,inner:-.793,matrix:.522,fold:-.552,dna:.312},
 rib:{large:-.329,small:-.746,chain:.215,rna:.697},
 yeastWall:{mannan:-.312,chitin:-.675,glucan:.384,yeastPlasma:.78},
 yeastER:{erEnvelope:-.359,tubular:-.74,erSheet:.414,attached:.733},
 yeastGol:{cisterna:-.29,otherCisternae:-.751,golgiVesicle:.67},
 cyto:{solution:-.297,particles:.472},vac:{tonoplast:.709,sap:-.386},
 bud:{mother:-.31,nuclearBridge:-.695,daughter:.182,spindle:.445}
}
const shifts={
 mem:{head:[-.55,-1],protein:[.6,-1],tail:[-.5,1],bilayer:[1,.5],channel:[.42,1]},
 nuc:{envelope:[-.52,-.95],inner:[-.82,.52],outer:[.74,.7],chromatin:[-.98,.3],fluid:[.65,.7],core:[.55,.72],pore:[1,-.42]},
 mito:{outer:[.85,.77],inner:[-.79,.84],gap:[-.73,-.78],fold:[-.45,1],matrix:[.56,.83],dna:[.77,-.9]},
 yeastER:{erEnvelope:[-.92,-.54],tubular:[-.85,.78],erSheet:[.67,-1],attached:[.84,.68]},
 bud:{mother:[-.6,-1],daughter:[.8,-.46],nuclearBridge:[.3,1],spindle:[-.56,-1]},
 vac:{tonoplast:[.82,.68]},cyto:{solution:[-.66,-.95],particles:[.69,-.89]}
}
export function rendererInfo(id,key){
 const side=locations[id][key]
 return {right:side>0,lineY:Math.abs(side),crop:rendered[id].pins[key][2],swatch:swatches[id]?.[key],offset:shifts[id]?.[key]}
}
function plate(id){
 const {uri,hot,pins}=rendered[id]
 const regions=Object.entries(hot).map(([part,path])=>'<g data-spot="'+part+'">'+path+'</g>').join('')
 const targets=Object.entries(pins).map(([key,[x,y]])=>'<circle data-target="'+key+'" cx="'+x+'" cy="'+y+'" r="15" fill="none" stroke="#127558" stroke-width="2.5" opacity="0" pointer-events="none"/>').join('')
 return '<svg xmlns="http://www.w3.org/2000/svg" '+(id==='yeast'?'data-cell="yeast" ':'')+'class="model cell-illustration renderPlate" viewBox="0 0 800 600" role="img" aria-label="'+notes[id]+'"><image width="800" height="600" href="'+uri+'" pointer-events="none"/><g fill="transparent">'+regions+'</g><g class="hotMarkers">'+targets+'</g></svg>'
}
export function yeastRender(cell){
 return {...cell,colors:color,pins:Object.entries(rendered.yeast.pins).map(([key,[x,y]])=>[key,x,y]),draw:()=>plate('yeast')}
}

const intros={
 yeastER:'紫色の核を囲む外膜に、右のシート状の小胞体と左下の管状の小胞体が続きます。左下のオレンジ色の弧は細胞膜です。',
 bud:'全体図より芽が成長し、核分裂が進んだ時期です。左下の母細胞から右上の芽へ、核膜を保ったまま核が伸びています。',
 cyto:'細胞小器官の間を満たす水分の多い部分です。出芽の初期には、くびれを通って母細胞から芽へ続いています。',
 yeastGol:'出芽酵母のゴルジ体では、シス槽と呼ばれる平たい膜の袋が細胞質の各所に散らばっています。'
}
const copy={
 nuc:{
  envelope:'核を包む内膜と外膜を合わせて核膜といいます。２枚の膜の間には水色で示したすき間があり、核膜孔の縁で２枚の膜がつながります。',
  chromatin:'紫色の糸は、DNAとヒストンなどのタンパク質が結びついた染色質を表します。長いDNAは折り重なって核に収まっています。',
  core:'オレンジ色の三日月形の領域が核小体です。核膜の内側に沿って広がり、リボソームRNAの合成やリボソームの組み立てが進みます。'
 },
 bud:{mother:'母細胞の表面の一部が膨らみ、芽になります。下端の輪は、以前に芽が離れた跡である出芽痕です。今の芽とはくびれを通して細胞質がつながっています。'},
 cyto:{particles:'青い粒はリボソームです。複数のリボソームが１本のmRNA（オレンジ色）を読み取り、それぞれがポリペプチド鎖（赤や黄色の連なり）をつくっています。'},
 vac:{sap:'内部は酸性に保たれています。紫色の分解酵素がタンパク質（オレンジ色の鎖）を小さく分解します。アミノ酸やイオンもここに蓄えられます。'}
}
const nuclearLayers=[
 ['inner','内膜',0,0,'染色質に面した紫色の膜です。外膜との間に細いすき間があります。'],
 ['outer','外膜',0,0,'細胞質に面した青い膜です。小胞体の膜に続き、表面にはリボソームが付着することがあります。']
]
export function yeastPart(id,item){
 if(!rendered[id]?.pins)return item
 const rows=id==='nuc'?[...item.parts,...nuclearLayers]:item.parts
 const parts=rows.map(([key,label,,,old])=>{
  const [x,y]=rendered[id].pins[key]
  return [key,label,x,y,copy[id]?.[key]||old]
 })
 return {...item,parts,intro:intros[id]||item.intro,draw:()=>plate(id),color:color[id]}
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
  dialog.innerHTML='<form method="dialog"><button type="submit" aria-label="閉じる">×</button></form><h2 id="coreTitle">核小体</h2><img alt="顆粒状の部分と繊維状の部分を描いた核小体の拡大模式図" src="'+rendered.core.uri+'"><p>核小体には周囲を包む膜がありません。出芽酵母の核の縁に沿う部分を取り出し、RNAやタンパク質が集まる様子を粒と繊維で示しています。</p><button type="button" class="return-nuc">核の中で位置を見る</button>'
  ;(document.fullscreenElement||document.body).append(dialog)
  dialog.querySelector('.return-nuc').onclick=()=>dialog.close()
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  dialog.onclose=()=>{dialog.remove();btn.focus({preventScroll:true})}
  dialog.showModal()
 }
}


const positions={
 yeast:{yeastWall:[120,93],mito:[101,180],nuc:[373,182],yeastER:[192,376],mem:[66,525],bud:[741,46],rib:[431,62],yeastGol:[547,164],cyto:[507,504],vac:[551,393]}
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
 mito:{outer:'#ce612b',inner:'#bc431e',matrix:'#ffca76',fold:'#f18832',gap:'#ff9156',dna:'#8b375f'},
 rib:{large:'#376bb1',small:'#28a7ac',rna:'#e6a13d',chain:'#da6539'}
}
export function partSwatch(id,key){return palette[id]?.[key]}
