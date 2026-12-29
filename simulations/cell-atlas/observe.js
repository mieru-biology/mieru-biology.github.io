// Use only lesson routes supported by the organelle viewer.
const site='https://mieru-biology.github.io/simulations/'
const base=site+'organelle-motion/#'
const icons={
 box:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
 play:'<circle cx="12" cy="12" r="9.4"/><path d="m10 8 6 4-6 4z" stroke-width="1.4" fill="currentColor"/>',
 open:'<path d="M6 18 18 6M7 6h11v11"/>',
 target:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
 plus:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16l5.5 5.5m-11-15v8m-4-4h8"/>',
 minus:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16l5.5 5.5m-15-11h8"/>'
}
const icon=key=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">'+icons[key]+'</svg>'
const routes={
 mito:['mitochondria-structure','mitochondria-respiration','呼吸とATP合成'],
 chl:['chloroplast-structure','chloroplast-photosynthesis','光合成のしくみ'],
 nuc:['nucleus-structure','nucleus-envelope','核膜と小胞体'],
 rer:['secretion-overview','secretion-translation','タンパク質の合成'],
 gol:['secretion-overview','secretion-pathway','タンパク質の分泌'],
 ser:['smooth-er-structure','smooth-er-lipids','脂質の合成'],
 lys:['lysosome-structure','lysosome-digestion','物質の分解'],
 cent:['centrosome-structure','centrosome-microtubules','中心体と微小管'],
 rib:['ribosome-structure','ribosome-trna','tRNAの動き'],
 vac:['vacuole-structure','vacuole-growth','液胞の成長'],
 wall:['plasmodesmata-structure','plasmodesmata-transport','物質の移動','原形質連絡の3D'],
 yeastER:['nucleus-structure','nucleus-envelope','核膜とのつながり','核の立体構造'],
 yeastGol:['secretion-overview',null,null,'重なったゴルジ体と比較']
}
function related(type,id,key){
 const to=(slug,title,style='box')=>[style,title,base+slug]
 if(type==='arch'&&id==='archLayer'&&key==='slFilm')return ['膜脂質の比較',['box','細菌とアーキアの違い',site+'membrane-lipids/#bonds']]
 if((type==='bacteria'||type==='arch')&&((id==='cyto'&&key==='particles')||(id==='archDNA'&&key==='hvRib')))return ['見える細胞小器官',to('ribosome-structure','ヒトのリボソームと比較')]
 if(id==='mem')return ['リン脂質二重層',['play','膜の流動性を見る',site+'membrane/2d.html']]
 if(id==='flag'&&type==='bacteria')return ['見える3D細胞',['play','鞭毛で泳ぐ様子',site+'cell-3d/?view=swim#bacteria']]
 if(type==='yeast'&&id==='cyto')return ['見える細胞小器官',to('ribosome-structure','リボソームの3D'),to('ribosome-trna','tRNAの動き','play')]
 if(type==='yeast'&&id==='yeastWall'){
  if(key==='yeastPlasma')return ['リン脂質二重層',['play','膜の流動性を見る',site+'membrane/2d.html']]
  return ['酵母の出芽と核分裂',['play','出芽を3Dで見る',site+'yeast-budding/']]
 }
 if(id==='bud')return ['酵母の出芽と核分裂',['play','出芽を3Dで見る',site+'yeast-budding/']]
 if(id==='archMem')return ['膜脂質の比較',['box','結合の違いを見る',site+'membrane-lipids/#bonds']]
 if(id==='vac'&&type==='yeast')return ['見える細胞小器官',to('vacuole-structure','植物の液胞と比較')]
 if(id==='rib'&&['bacteria','arch'].includes(type))return ['見える細胞小器官',to('ribosome-structure','ヒトのリボソームと比較')]
 if(!Object.hasOwn(routes,id))return []
 let [structure,motion,caption,name]=routes[id]
 if(id==='nuc'&&key==='core'){motion='nucleus-nucleolus';caption='核小体とリボソーム'}
 if(id==='nuc'&&['chromatin','fluid'].includes(key)){motion='nucleus-transcription';caption='転写のしくみ'}
 if(id==='rib'&&key==='chain'){motion='ribosome-bond';caption='ペプチド結合'}
 if(id==='vac'&&key==='sap'){motion='vacuole-turgor';caption='膨圧のしくみ'}
 if(id==='cent'&&key==='centriole'){motion='centrosome-spindle';caption='紡錘体の形成'}
 if(id==='yeastER'&&key==='attached'){structure='ribosome-structure';name='リボソームの3D';motion='secretion-translation';caption='タンパク質の合成'}
 if((type==='animal'||type==='plant')&&['rer','ser'].includes(id)&&key==='envelope'){motion='nucleus-envelope';caption='核膜と小胞体'}
 if(id==='rer'&&key==='sheet'){motion='secretion-pathway';caption='タンパク質の分泌'}
 const list=['見える細胞小器官',to(structure,name||'立体構造を見る')]
 if(motion)list.push(to(motion,caption,'play'))
 return list
}
export function lessonLinks(container,type,id,key){
 const [title,...links]=related(type,id,key)
 container.hidden=!links.length
 const markup=links.length?'<h3>'+title+'</h3>'+links.map(([symbol,label,url])=>
  '<a href="'+url+'" target="_blank" rel="noopener noreferrer" aria-label="'+title+'　'+label+'（新しいタブ）">'+icon(symbol)+'<span>'+label+'</span>'+icon('open')+'</a>').join(''):''
 if(container.innerHTML!==markup)container.innerHTML=markup
}
const svgNS='http://www.w3.org/2000/svg'
export function cellMap(button,cell,source,onBack){
 button.innerHTML='<span class="mapTitle">'+icon('target')+'全体での位置</span><span class="specimen">'+source+'</span><span class="mapLabel">'+cell.name+'</span>'
 const svg=button.querySelector('svg.model')
 svg.setAttribute('aria-hidden','true')
 svg.removeAttribute('data-cell')
 for(const el of svg.querySelectorAll('[data-spot]'))el.remove()
 // Scope IDs used by the archaeal drawing separately from the enlarged plate.
 for(const el of svg.querySelectorAll('[id]'))el.id='map-'+el.id
 for(const el of svg.querySelectorAll('[href^="#"],[fill^="url(#"],[stroke^="url(#"],[clip-path^="url(#"]')){
   for(const attr of ['fill','stroke','clip-path','href']){
    const v=el.getAttribute(attr)
    if(v&&v.startsWith('url(#'))el.setAttribute(attr,v.replace('url(#','url(#map-'))
    else if(attr==='href'&&v?.startsWith('#'))el.setAttribute(attr,'#map-'+v.slice(1))
   }
 }
 const target=document.createElementNS(svgNS,'g')
 target.setAttribute('class','where')
 target.innerHTML='<circle r="53" fill="none" stroke="white" stroke-width="22"/><circle r="53" fill="none" stroke="#a93720" stroke-width="11"/>'
 svg.append(target)
 button.onclick=onBack
}
export function markLocation(button,cell,id,key,organs,origin){
 const choice=cell.pins.find(([k])=>organs[k]?.target===id&&organs[k]?.part===key)||cell.pins.find(([k])=>k===id)
 if(!choice)return
 const [k,x,y]=choice
 const junction=cell.name==='酵母細胞'&&id==='yeastER'&&key==='erEnvelope'?[295,325]:cell.name==='酵母細胞'&&id==='nuc'&&key==='core'?[268,219]:key==='envelope'&&({'動物細胞':{rer:[387,291],ser:[295,208]},'植物細胞':{rer:[538,223],ser:[467,159]}})[cell.name]?.[id]
 const xy=junction||(origin?.key===k&&Number.isFinite(origin.x)&&Number.isFinite(origin.y)?[origin.x,origin.y]:[x,y])
 button.querySelector('.where').setAttribute('transform','translate('+xy.join(' ')+')')
 const label=cell.name+'の中の'+organs[k].name+'の位置。細胞全体に戻る'
 button.setAttribute('aria-label',label)
 button.title=label
}
// All anatomical plates share an 800 x 600 coordinate system. Reuse the
// original SVG paths in the loupe. No second copy of the gradient IDs.
export function prepareLoupe(svg){
 const scene=document.createElementNS(svgNS,'g')
 scene.id='atlas-anatomy'
 for(const child of [...svg.children]){
  if(!['defs','title','style','desc'].includes(child.localName))scene.append(child)
 }
 svg.append(scene)
}
// A leader may point to a bracket or run below a formula. Fit those
// features in the inset instead of magnifying their label anchors.
const crops={
 mem:{bilayer:[641,331,231],protein:[261,196,175],channel:[486,272,129]},
 archMem:{ether:[201,146,222],ester:[600,135,182]},
 nuc:{envelope:[0,0,110]},dna:{extra:[0,0,130]},rib:{large:[0,0,138],small:[0,0,138]},
 chl:{granum:[0,0,126],thylakoid:[0,0,110]},archDNA:{hvHelix:[0,0,126]},
 mito:{dna:[0,0,111]},archLayer:{slUnit:[0,0,151]}
}
export function closeUp(loupe,id,p,scale){
 const size=Math.max(44,Math.min(132,(loupe.clientWidth||84)/Math.max(.1,2*scale)))
 const [x,y,span]=p.crop?[p.x,p.y,p.crop]:crops[id]?.[p.key]||[p.x,p.y,size]
 const view=[(x||p.x)-span/2,(y||p.y)-span/2,span,span].join(' ')
 if(loupe.getAttribute('viewBox')!==view)loupe.setAttribute('viewBox',view)
}
export function magnifyLabel(button,active){
 const value=String(active)
 if(button.getAttribute('aria-pressed')!==value){
   button.setAttribute('aria-pressed',value)
   button.innerHTML=icon(active?'minus':'plus')+'<span>'+(active?'拡大を解除':'選択部を拡大')+'</span>'
 }
}
