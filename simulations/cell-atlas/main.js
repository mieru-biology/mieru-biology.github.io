import {microbeView} from './microbe.js?v=microbe-v1'
import * as yeastView from './yeast-render.js?v=yeast-er2'
import * as plantView from './plant.js?v=plant-v1'
import * as animalView from './animal.js?v=animal-er1'
import {lessonLinks,cellMap,markLocation,prepareLoupe,closeUp,magnifyLabel} from './observe.js?v=microbe-v1'
import {showNotes} from '../cell-extra.js?v=microbe-v1'
import {cutaway} from './cutaways.js?v=2'
import {plates} from './data.js?v=yeastpaint1'
import {cells as originalCells,forCell} from './five-cells.js?v=yeastpaint1'
import {drawing,point} from './art.js?v=rib3'
import * as originalPlates from './approved.js?v=atlas16'
import {paramecium} from './para-plates.js?v=blender1'
import {illustration,illustrations} from './cell-illustrations.js?v=yeastpaint1'
const bacteriaView=microbeView('bacteria'),archView=microbeView('arch')
const cells={...originalCells,bacteria:bacteriaView.render(originalCells.bacteria),arch:archView.render(originalCells.arch),yeast:yeastView.yeastRender(originalCells.yeast),plant:plantView.plantRender(originalCells.plant),animal:animalView.animalRender(originalCells.animal)}
const renderedViews={
 bacteria:bacteriaView,arch:archView,
 yeast:{...yeastView,part:yeastView.yeastPart},
 animal:{...animalView,part:animalView.animalPart},
 plant:{...plantView,part:plantView.plantPart}
}
let view
const pageTitle=document.title
const icons={
 yeast:'<ellipse cx="9" cy="14" rx="7" ry="8" transform="rotate(22 9 14)"/><circle cx="9" cy="13" r="2.4"/><path d="M13 7a4.8 4.8 0 1 1 3 4"/>',
 arch:'<path d="M3 8C6 2 18 2 21 9S18 21 10 20 0 13 3 8Z"/><path d="M6 11q3-5 6 1t6-1M7 15q3 3 5-2t5 2"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 2.8q-1 .5-1 2M12 17h.01"/>',
 book:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14"/>',
 click:'<path d="m8 8 12 5-5 2 4 4-2 2-4-4-2 5zM4 4l1.8 1.8M10 2v2M2 10h2M14 6l2-2M4 16l2-2"/>',
 scope:'<path d="M5 21h15M9 18h5a7 7 0 0 0 1-14M4 14h9M11 18a4 4 0 0 0-4 3"/><path d="m6 10 3-8 5 2-3 8zM8 11l-.9 2"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 shrink:'<path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"/>',
 reset:'<path d="M3 8V4a1 1 0 0 1 1-1h4m8 0h4a1 1 0 0 1 1 1v4m0 8v4a1 1 0 0 1-1 1h-4m-8 0H4a1 1 0 0 1-1-1v-4"/><circle cx="12" cy="12" r="4"/>',
 minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
 close:'<path d="M6 6l12 12M6 18 18 6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.2"/>',
 animal:'<path d="M3 10Q4 4 11 3c6-1 11 4 10 10s-6 9-12 8q-8-2-6-11Z"/><circle cx="10" cy="11" r="3.6"/><path d="M16 8h.1m-1 8q2 0 2-3M9 17h.1"/>',
 bacteria:'<rect x="2" y="7" width="16" height="10" rx="5" transform="rotate(-30 10 12)"/><path d="M16 8c4-2 0-6 6-5M7 13l2-1 1 1 3-3"/>',
 para:'<ellipse cx="12" cy="12" rx="10" ry="6" transform="rotate(35 12 12)"/><circle cx="10" cy="10" r="2"/><path d="M15 12l2 3m-3-1 4-1"/>',
 phage:'<path d="M6 4l6-3 6 3v6l-6 3-6-3zM12 13v6m-2-4h4m-4 2h4m-2 2-6 2v2m6-4 6 2v2m-6-4v4"/>',
 plant:'<path d="M3 7 8 3h10l3 4v10l-5 4H6l-3-4Z"/><path d="M6 9q1-4 5-3h5l2 3v6l-3 3H9q-4-1-3-6Z"/><circle cx="10" cy="10" r="2"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/>',
 down:'<path d="m6 9 6 6 6-6"/>',search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6M10 7v6"/>'
}
const icon=id=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+icons[id]+'</svg>'
const $=id=>document.getElementById(id)
const all=(q,p=document)=>Array.from(p.querySelectorAll(q))
const small=matchMedia('(max-width:780px)')
all('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon))
all('[data-pop]').forEach(b=>b.onclick=()=>$(b.dataset.pop).showModal())
all('#more a[data-species]').forEach(a=>a.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault();$('more').close();route(a.dataset.species)
})
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})
let type,id,pins,current,organs,zoom=1,dx=0,dy=0,labels=true,drag=null,suppressClick=false,focus='',scale0=1
const clamp=(n,l,h)=>Math.min(h,Math.max(l,n))
const zoomSteps=[.75,1,1.25,1.5,1.75,2,2.5,3]
const canvas=$('canvas'),body=document.body
let following=false,hasContext=false
const wide=matchMedia('(min-width:1080px)')
function placeMap(){
 if(!hasContext)return
 const btn=$('focusPart')
 if(btn){
  const where=small.matches?document.querySelector('.bottom'):$('reading')
  if(btn.parentElement!==where){if(small.matches)where.prepend(btn);else where.append(btn)}
 }
 const parent=wide.matches?$('context'):$('heading').querySelector('.hero')
 if($('locate').parentElement!==parent){
  if(wide.matches) parent.prepend($('locate'))
  else parent.append($('locate'))
 }
}
small.addEventListener('change',placeMap)
wide.addEventListener('change',()=>{placeMap();layout()})
function reset(){following=false;zoom=1;dx=dy=0;layout()}
function route(target,restore=false,origin=null){
 if(body.classList.contains('enlarged'))exitFull()
 history.pushState({returnView:restore,origin},'', '#'+target)
 build()
}
function goBack(){
 if(history.state?.returnView)history.back()
 else route(type)
}
function choose(key,origin=null){
 if(id){
  if(!pins.some(p=>p.key===key))return
  current=key
  history.replaceState(history.state,'','#'+type+'/'+id+'/'+key)
  explain()
  layout()
  if(small.matches){
   let end=$('reading')
   if(hasContext&&!$('studyLinks').hidden){
    const links=$('studyLinks').getBoundingClientRect()
    const top=canvas.getBoundingClientRect().top
    if(links.height&&links.bottom-top<=window.innerHeight-12)end=$('studyLinks')
   }
   if(end.getBoundingClientRect().bottom>window.innerHeight-2)end.scrollIntoView({block:'end',behavior:'instant'})
  }
 }else if((plates[type]||cells[type]).pins.some(p=>p[0]===key)){
  const el=organs[key]
  history.replaceState({...history.state,zoom,dx,dy,labels,focusKey:key,offset:scrollY},'')
  route(type+'/'+(el.target?el.target+'/'+el.part:key),true,origin)
 }
}
function build(back=false){
 if(hasContext){$('focusPart')?.remove();$('context').prepend($('locate'))}
 following=false;hasContext=false
 let [a,b,c]=location.hash.slice(1).split('/')
 const page=document.body.dataset.plate
 const destinations={para:'protist-observe.html',phage:'viruses.html'}
 if(Object.hasOwn(destinations,a)&&a!==page){
  location.replace(destinations[a]+location.hash)
  return
 }
 if(page&&a!==page){
  a=page;b=c=undefined
 }
 const title=a==='para'?'見える原生生物':'見えるウイルス'
 // Keep bookmarks for additional species and specialist views.
 if((['arch','yeast'].includes(a)&&b==='photos') || (a==='plant'&&b==='pd')){
  location.replace('cell-lab.html#'+a+'/'+b)
  return
 }
 const isPlate=Object.hasOwn(plates,a)
 const catalog=isPlate?{[a]:plates[a]}:cells
 type=Object.hasOwn(catalog,a)?a:'animal'
 view=renderedViews[type]
 organs=forCell(type)
 if(type==='arch')b=({mem:'archMem',dna:'archDNA',layer:'archLayer'})[b]||b
 if(type==='yeast')b=({wall:'yeastWall',er:'yeastER',gol:'yeastGol'})[b]||b
 body.classList.toggle('plate',isPlate)
 $('scaleLink').hidden=!isPlate
 $('scaleLink').href='cell-size.html?v=rib3#'+type
 $('other').hidden=isPlate
 if(['compare','photos','size','quiz'].includes(b)){history.replaceState(null,'','#'+type);b=null}
 if(type==='bacteria'){
  if(['om','peri','bactEnvelope'].includes(b)){c=b;b='pg'}
  if(b==='plasmid'){b='dna';c='extra'}
 }
 if(b==='nucleolus'&&catalog[type].pins.some(([k])=>k==='nuc')){
  b='nuc'
  c='core'
  history.replaceState(history.state,'','#'+type+'/nuc/core')
 }
 const cell=catalog[type]
 const plateView=type==='para'?paramecium:originalPlates
 id=cell.pins.some(p=>p[0]===b)&&organs[b]?.parts?b:null
 const motionName=cells[type]?.name
 const extras=$('cellExtras')
 if(extras){
  const additional=type==='yeast'||type==='arch'
  extras.hidden=!additional
  if(additional){
   const yeast=type==='yeast'
   $('feature').href=yeast?'yeast-budding/':'membrane-lipids/'+(id==='archMem'?'#bonds':'')
   $('feature').textContent=yeast?'酵母の出芽と核分裂を3Dで見る':'細菌とアーキアの膜脂質を構造式で比べる'
   $('microPhoto').href='#'+type+'/photos'
   $('studyView').onclick=()=>showNotes(type,id,cell,organs)
  }
 }
 const motionCallout=$('motionCallout'),motionLink=$('cellMotionLink'),motionLabel=$('cellMotionLabel'),motionRelated=$('cellMotionRelated')
 if(motionCallout)motionCallout.hidden=!!id||isPlate||!motionName
 if(motionLink&&motionName)motionLink.href='cell-3d/#'+type
 if(motionLabel&&motionName)motionLabel.textContent=(type==='arch'?'アーキア':motionName)+'を3Dで観察する'
 if(motionRelated)motionRelated.href='cell-3d/#'+(motionName?type:'animal')
 let item=view&&id?view.part(id,organs[id]):cutaway(id,organs[id],type)
 if(isPlate&&id){
  const titles={macro:'大核と小核',groove:'餌の取り込み',capsid:'頭部の断面',sheath:'尾部と基盤'}
  if(titles[id])item={...item,name:titles[id]}
 }
 if(type==='bacteria'&&id==='mem')item={...item,intro:'細胞質を囲む膜です。大腸菌では呼吸の電子伝達系がここにあります。図の上は細胞壁の側、下は細胞質の側です。',parts:item.parts.filter(p=>p[0]!=='protein')}
 $('external').hidden=type!=='plant'||!!id
 body.classList.toggle('detail',!!id)
 body.classList.toggle('precise',!!view)
 body.dataset.diagram=id||type
 body.classList.toggle('approved-cells',!isPlate&&!id)
 let st=back?history.state:null
 zoom=st?.zoom||1;dx=st?.dx||0;dy=st?.dy||0;drag=null;focus=''
 labels=st?.labels??true
 if(!id){
 if(isPlate){
  const home=type==='para'?'<a class="species-home" href="protists.html?v=split1#para">← 原生生物一覧</a>':''
  const en=type==='para'?'Protist Atlas':'Virus Atlas'
  $('heading').innerHTML='<div class="hero"><div class="title-line"><h1>'+title+'</h1><span class="en" lang="en">'+en+'</span></div><div class="subject">'+home+icon(type)+cell.name+'</div></div>'
 }else{
 $('heading').innerHTML='<div class="hero"><div class="title-line"><h1>見える細胞図鑑</h1><span class="en" lang="en">Cell Atlas</span></div><div class="tabs" role="group" aria-label="細胞の種類">'+Object.entries(catalog).map(([key,el])=>'<button data-cell="'+key+'" aria-label="'+el.tab+'" aria-pressed="'+(type===key)+'">'+icon(key)+'<span>'+el.tab.replace(/（.*）/,'<span class="qualifier">$&</span>')+'</span></button>').join('')+'</div></div>'
 }
 all('.tabs [data-cell]').forEach(b=>b.onclick=()=>{if(type!==b.dataset.cell){const next=b.dataset.cell,byKey=b.matches(':focus-visible');route(next);if(byKey)document.querySelector('[data-cell="'+next+'"]').focus()}})
 }else{
 $('heading').innerHTML='<div class="hero"><div class="way"><button id="back">'+icon('grid')+'細胞全体に戻る</button><span> /　'+cell.name+'</span></div><div class="title-line"><h1>見える'+item.name+'</h1><span class="en" lang="en">'+item.en+'</span></div><label class="drawer"><select aria-label="観察する構造を切り替える"><option value="">他の構造を見る</option>'+cell.pins.filter(([k])=>k!==id).map(([k])=>'<option value="'+k+'">'+organs[k].name+'</option>').join('')+'</select>'+icon('down')+'</label><p class="intro">'+item.intro+'</p></div>'
 if(isPlate)$('back').lastChild.textContent='全体に戻る'
 $('back').onclick=goBack
 $('heading').querySelector('select').onchange=e=>{const k=e.target.value;if(!k)return
 let el=organs[k]
 history.replaceState({...history.state,origin:null},'','#'+type+'/'+(el.target?el.target+'/'+el.part:k))
 build()}
 }

 document.title=!location.hash?pageTitle:(isPlate?title:'見える細胞図鑑')+'｜'+(item||cell).name+'｜見える生物学'
 $('mode').innerHTML=icon(id?'search':'scope')+(id?'拡大観察':'自由観察')
 if(!id&&!isPlate)$('mode').innerHTML=icon('scope')+'<span class="watchLabel">自由観察</span><span class="tapTip">タップで拡大</span>'
 $('hint').textContent=id?'部位を選ぶと、下に解説が表示されます。':isPlate?'図や名称を選ぶと、内部を観察できます。':'図や名前を選ぶと、その構造の拡大図が開きます。'
 $('art').innerHTML=isPlate?plateView.observation(type,id,item?item.parts.map(([k,l,x,y])=>[k,x,y]):cell.pins):id?(item.draw?item.draw():drawing(type,id)):(cell.draw?cell.draw():illustration(type))
 $('canvas').setAttribute('aria-label',(item||cell).name+'の模式図')
 hasContext=!!(id&&!isPlate&&$('context'))
 if($('context'))$('context').hidden=!hasContext
 body.classList.toggle('observe',hasContext)
 if(hasContext){
  cellMap($('locate'),cell,cell.draw?cell.draw():illustration(type),goBack)
  prepareLoupe($('art').firstElementChild)
  $('reading').innerHTML='<svg aria-hidden="true" class="loupe" id="loupe" viewBox="0 0 90 90"><use href="#atlas-anatomy"/></svg><div class="partCopy"><h3></h3><p></p></div><button id="focusPart" type="button" aria-controls="canvas"></button>'
  if(view){
   const inset=$('art').querySelector('image').cloneNode(false)
   $('loupe').replaceChildren(inset)
  }
  placeMap()
  $('focusPart').onclick=()=>{
   if(following)return reset()
   following=true;zoom=2;hover('');layout()
   if(small.matches){
    const view=canvas.getBoundingClientRect()
    if(view.top<0||view.bottom>innerHeight)canvas.scrollIntoView({block:'start',behavior:'instant'})
   }
  }
  $('hint').textContent='部位を選ぶと、下の拡大図と解説が変わります。'
 }else if($('context')){
  $('locate').replaceChildren()
  $('studyLinks').replaceChildren()
  $('reading').replaceChildren()
 }
 $('reading').hidden=!id
 $('note').innerHTML=icon('info')+(id?'学習用の模式図です。色や大きさの比率は実際とは異なります。':(plateView.note||cell.note)+' 図は模式図で、各構造の縮尺は統一していません。')
 const shortName={archLayer:'S層',archMem:'細胞膜',archDNA:'核様体',bud:'芽・出芽痕'}
 const data=item?item.parts.map(([k,label,x,y,desc])=>[k,x,y,label,desc]):cell.pins
 pins=data.map(([key,x,y,label,desc],i)=>{
  let [px,py]=isPlate?plateView.position(id||type,x,y,key):item?.draw?[x,y]:point(id,x,y)
  let right=i>=Math.ceil(data.length/2)
  if(isPlate)right=px>400
  if(!id&&type==='phage')right=['genome','portal','longFiber','spike'].includes(key)
  if(id==='groove')right=key!=='foodV'
  if(id==='sheath')right=['longFiber','spike'].includes(key)
  if(id==='flag')right=i===2
  if(id==='cent')right=i===2
  if(id==='mem')right=i>=2
  if(id==='lys')right=i===2
  const color=!isPlate&&!id?(cell.colors||illustrations[type].colors)?.[key]||organs[key].color:(item||organs[key]).color
  const hint=view?view.rendererInfo(id||type,key):{}
  const swatch=view&&id?view.partSwatch(id,key):null
  return {...hint,key,x:px,y:py,label:label||shortName[key]||organs[key].name,desc,right:hint.right??right,color:hint.swatch||swatch||color}
 })
 if(id){
  let order={cent:['mt','centriole','material']}
  if(order[id])pins.sort((a,b)=>order[id].indexOf(a.key)-order[id].indexOf(b.key))
  current=pins.some(p=>p.key===c)?c:pins[0].key
 }else current=null
 $('labels').innerHTML=pins.map((p,i)=>'<button class="hit" style="--swatch:'+p.color+'" data-key="'+p.key+'"><span class="swatch"></span><b aria-hidden="true">'+(i+1)+'</b>'+p.label+'</button>').join('')
 $('marks').innerHTML=pins.map((p,i)=>'<span class="pin" data-key="'+p.key+'">'+(i+1)+'</span>').join('')
 $('leaders').innerHTML=pins.map(p=>'<g data-key="'+p.key+'"><path class="connector"/><circle class="anchor" r="5" fill="#315e54" stroke="white" stroke-width="2.1"/><circle fill="transparent" r="10" pointer-events="all" cursor="pointer"/></g>').join('')
 pins.forEach((p,i)=>{
  p.btn=$('labels').children[i];p.mark=$('marks').children[i];p.line=$('leaders').children[i]
  p.btn.onclick=()=>choose(p.key)
  p.btn.onfocus=()=>hover(p.key)
  p.btn.onblur=()=>hover('')
 })
 for(let right of [false,true]){
  let list=pins.filter(p=>p.right===right)
  if(isPlate||!id||organs[id]?.draw||(view&&(id==='nuc'||id==='rer')))list.sort((a,b)=>a.y-b.y)
  list.forEach((p,i)=>{p.index=i;p.count=list.length})
 }
 toggleLabels()
 if(id)explain()
 layout()
 window.scrollTo(0,st?.offset||0)
 if(st?.focusKey&&labels&&document.activeElement===body){let b=pins.find(p=>p.key===st.focusKey)?.btn;b?.focus({preventScroll:true})}
}
function explain(){
 let p=pins.find(p=>p.key===current)
 if(hasContext){
  $('reading').querySelector('h3').textContent=p.label
  $('reading').querySelector('p').textContent=p.desc
  if(type==='bacteria'&&id==='dna')view.attachPlasmid($('reading'),p.key==='extra')
  if(view&&id==='nuc') view.attachCore($('reading'),p.key==='core')
  markLocation($('locate'),cells[type],id,current,organs,history.state?.origin)
  lessonLinks($('studyLinks'),type,id,current)
  $('focusPart').setAttribute('aria-label',p.label+'の拡大表示')
 }else $('reading').innerHTML='<h3>'+p.label+'</h3><p>'+p.desc+'</p>'
 pins.forEach(t=>{
  t.btn.setAttribute('aria-pressed',String(t===p))
  t.btn.classList.toggle('active',t===p)
  t.mark.classList.toggle('active',t===p)
 })
 highlight()
}
function highlight(){
 for(let p of pins){
  let on=p.key===focus
  p.btn.classList.toggle('hover',on)
  p.line.classList.toggle('hot',on||p.key===current)
 }
 if(view)for(let target of all('[data-target]',$('art')))target.setAttribute('opacity',target.dataset.target===focus?'1':'0')
 for(let el of all('[data-spot]',$('art')))el.classList.toggle('lit',el.dataset.spot===(focus||(hasContext&&labels?current:'')))
}
function hover(k){if(k!==focus){focus=k;highlight()}}
function toggleLabels(){
 $('toggle').setAttribute('aria-checked',String(labels))
 body.classList.toggle('nolabel',!labels)
}
function layout(){
 const isPlate=Object.hasOwn(plates,type)
 if(!pins)return
 const w=canvas.clientWidth,h=canvas.clientHeight,mobile=small.matches
 if(!w||!h)return
 const reserve=mobile?0:w>1100?398:w>920?345:298
 scale0=Math.min((w-reserve)/800,h/600)
 const scale=scale0*zoom
 if(hasContext){
  const p=pins.find(p=>p.key===current)
  if(following){
   const [cx,cy]=view?[p.x,p.y]:({archMem:{ether:[190,142],ester:[610,142]},mem:{bilayer:[665,330],channel:[486,304],protein:[260,225]}})[id]?.[current]||[p.x,p.y]
   dx=(400-cx)*scale;dy=(300-cy)*scale
  }
  closeUp($('loupe'),id,p,scale0)
  magnifyLabel($('focusPart'),following)
 }
 const maxX=Math.max(0,scale*400-w/2+reserve/2+10,following?Math.abs(dx):Math.abs(drag?.dx||0))
 const maxY=Math.max(0,scale*300-h/2+10,following?Math.abs(dy):Math.abs(drag?.dy||0))
 dx=zoom>1?clamp(dx,-maxX,maxX):0;dy=zoom>1?clamp(dy,-maxY,maxY):0
 const model=$('art').firstElementChild
 const sharp=body.classList.contains('precise')
 const s=sharp?scale:scale0
 model.style.width=800*s+'px';model.style.height=600*s+'px'
 if(sharp){
  model.style.left=((w-800*s)/2+dx)+'px';model.style.top=((h-600*s)/2+dy)+'px'
  model.style.transform='none'
 }else model.style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')'
 $('percent').textContent=Math.round(zoom*100)+'%'
 $('in').disabled=zoom>=3;$('out').disabled=zoom<=.75
 canvas.classList.toggle('drag',zoom>1);$('board').classList.toggle('zoomed',zoom>1)
 if(!labels)return
 const dims=pins.map(p=>p.btn.offsetWidth)
 const margin=Math.max(14,Math.min(w*.112,(w-800*scale0)*.5-(w>=1050?161:146)))
 let spots=[]
 const shifts={envelope:[-1,-1],pore:[1,-1],chromatin:[-1,.4],core:[1,.5],fluid:[0,1],outer:[-.8,-1],inner:[-.48,1],gap:[-1,-.65],dna:[.5,1],fold:[-.7,-1],matrix:[1,-.7],thylakoid:[.55,-1],granum:[-.4,1],stroma:[.44,1],lamella:[.22,-1],head:[-.55,-1],tail:[-.42,1],protein:[-1,-1],channel:[0,1],bilayer:[.7,1],skin:[-1,-1],tonoplast:[-1,-.6],mt:[.2,-1],centriole:[-.6,1],material:[1,-.8],entry:[-1,-1],exit:[.6,1],vesicle:[.8,-.7],bound:[1,.6],sheet:[-1,.4],lumen:[0,1],tubule:[-.65,-1],bridge:[.55,-1],fiber:[-.25,-1],middle:[-.85,.45],chain:[.94,-.45],rna:[.4,1]}
 pins.forEach((p,i)=>{
  const x=w*.5+dx+(p.x-400)*scale,y=h*.5+dy+(p.y-300)*scale
  const off=x<=5||x>=w-5||y<=5||y>=h-5
  if(mobile){
   p.btn.removeAttribute('data-off')
   let [rx,ry]=id?(shifts[p.key]||[p.right?1:-1,p.y>300?.66:-.66]):[0,0]
   if(id==='archMem'&&['ether','ester'].includes(p.key))ry=.19
   if(id==='wall'&&p.key==='matrix'){rx=.57;ry=1}
   if(p.offset){rx=p.offset[0];ry=p.offset[1]}
   let px=clamp(x+rx*31,15,w-15),py=clamp(y+ry*31,15,h-15)
   if(sharp&&!id){
    const [ox,oy]=view.numberOffset(type,p,scale)
    px=clamp(x+ox,15,w-15);py=clamp(y+oy,15,h-15)
   }
   if(isPlate&&!id){
    px=clamp(x+(p.right?1:-1)*36,15,w-15)
    py=clamp(y,15,h-15)
   }
   if(!off){
    for(let c=0;c<10;c++){
     const near=spots.find(q=>Math.hypot(px-q[0],py-q[1])<26)
     if(!near)break
     let a=Math.atan2(py-near[1],px-near[0])
     px=clamp(near[0]+Math.cos(a)*27,14,w-14);py=clamp(near[1]+Math.sin(a)*27,14,h-14)
    }
    spots.push([px,py])
   }
   p.line.style.visibility=(off||(!sharp&&!isPlate&&!id))?'hidden':'visible'
   p.line.firstElementChild.setAttribute('d','M'+px+' '+py+'L'+x+' '+y)
   for(let c of p.line.querySelectorAll('circle')){c.setAttribute('cx',x);c.setAttribute('cy',y)}
   p.mark.style.cssText='left:'+px+'px;top:'+py+'px;'+(off?'display:none':'')
   return
  }
  let ratio=(p.index+.5)/p.count
  const t=p.count===1?.5:((p.index/(p.count-1))-.5)*(id?.57:p.count===6?.76:.714)+.5
  let ly=h*t
  // Keep the callouts below both chemical formulas.
  if(id==='archMem'&&['ether','ester'].includes(p.key)&&zoom===1)ly=y
  if(id==='nuc'&&p.key==='core')ly=h*.57
  if(id==='rer'&&p.key==='sheet')ly=h*.84
  if(id==='mem')ly=h*({head:.31,tail:.71,protein:hasContext?.19:.115,channel:.76,bilayer:.415}[p.key]||t)
  if(id==='mito')ly=h*({outer:.27,gap:.54,inner:.805,matrix:.21,fold:.48,dna:.76}[p.key]||t)
  if(p.lineY)ly=h*p.lineY
  let inset=margin+Math.max(0,Math.abs(ratio-.5)-.17)*Math.max(0,Math.min(155,(w-800*scale0-340)*.53))
  const width=dims[i]
  inset=Math.min(inset,Math.max(12,(w-800*scale0)*.5-width+10))
  p.btn.style.top=ly+'px'
  p.btn.style.left=p.right?'auto':inset+'px';p.btn.style.right=p.right?inset+'px':'auto'
  let start=p.right?w-inset-width+3:inset+width-3
  let dir=p.right?-1:1
  const bend=x-dir*Math.min(Math.abs(y-ly)*.95,Math.max(0,(x-start)*dir-19),112)
  p.line.style.visibility=off||((x-start)*dir<-4&&zoom>1)?'hidden':'visible'
  p.line.firstElementChild.setAttribute('d','M'+start+' '+ly+'H'+bend+'L'+x+' '+y)
  for(let c of p.line.querySelectorAll('circle')){c.setAttribute('cx',x);c.setAttribute('cy',y)}
 })
}
function changeZoom(inc){
 following=false
 const old=zoom
 zoom=zoomSteps[clamp(zoomSteps.indexOf(old)+inc,0,zoomSteps.length-1)]
 dx*=zoom/old;dy*=zoom/old;layout()
}
$('toggle').onclick=()=>{labels=!labels;toggleLabels();hover('');highlight();layout()}
$('out').onclick=()=>changeZoom(-1)
$('in').onclick=()=>changeZoom(1)
$('reset').onclick=reset
function fullscreen(on){
 body.classList.toggle('enlarged',on)
 const b=$('fullscreen')
 b.title=on?'全画面を終了':'全画面で観察';b.setAttribute('aria-label',b.title)
 b.innerHTML=icon(on?'shrink':'expand')
 layout()
}
function exitFull(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 fullscreen(false)
}
$('fullscreen').onclick=async()=>{
 if(body.classList.contains('enlarged'))return exitFull()
 fullscreen(true)
 try{await $('board').requestFullscreen?.()}catch{}
}
document.addEventListener('fullscreenchange',()=>fullscreen(!!document.fullscreenElement))
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&body.classList.contains('enlarged'))exitFull()
})
function keyOf(node){return node.closest('[data-key]')?.dataset.key||node.closest('[data-spot]')?.dataset.spot||''}
document.querySelector('.space').addEventListener('pointerover',e=>{if(!drag&&e.pointerType!=='touch')hover(keyOf(e.target))})
document.querySelector('.space').addEventListener('pointerleave',()=>hover(''))
let diagramTouch=null
canvas.addEventListener('click',e=>{
 const at=e.pointerType==='touch'&&diagramTouch&&performance.now()-diagramTouch.time<1000?diagramTouch:null
 diagramTouch=null
 if(suppressClick){suppressClick=false;return}
 let k=at?.key||keyOf(e.target)
 if(!k)return
 let origin=null
 if(!id&&cells[type]&&e.target.closest('#art [data-spot]')&&e.isTrusted){
  const matrix=$('art').firstElementChild.getScreenCTM()
  if(matrix){
   const {x,y}=new DOMPoint(at?.x??e.clientX,at?.y??e.clientY).matrixTransform(matrix.inverse())
   if(x>=0&&x<=800&&y>=0&&y<=600)origin={key:k,x,y}
  }
 }
 choose(k,origin)
})
canvas.addEventListener('pointerdown',e=>{
 diagramTouch=null
 if(e.isPrimary&&e.pointerType==='touch'&&view&&e.target.closest('#art [data-spot]')){
  const x=e.clientX,y=e.clientY
  const hit=document.elementFromPoint(x,y)?.closest('#art [data-spot]')
  if(hit)diagramTouch={key:hit.dataset.spot,x,y,time:performance.now()}
 }
 suppressClick=false
 if(zoom>1&&e.isPrimary&&e.button===0)drag={x:e.clientX,y:e.clientY,dx,dy}
})
canvas.addEventListener('pointermove',e=>{
 if(!drag||!e.isPrimary)return
 const x=e.clientX-drag.x,y=e.clientY-drag.y
 if(!suppressClick&&Math.hypot(x,y)<5)return
 if(!suppressClick){canvas.setPointerCapture(e.pointerId);hover('');canvas.classList.add('busy')}
 suppressClick=true;following=false
 dx=drag.dx+x;dy=drag.dy+y
 layout()
})
for(let event of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(event,()=>{drag=null;canvas.classList.remove('busy')})
window.addEventListener('popstate',()=>{if(body.classList.contains('enlarged'))exitFull();build(true)})
window.addEventListener('pageshow',e=>{
 if(e.persisted) for(const d of all('dialog[open]'))d.close()
})
history.scrollRestoration='manual'
build()
new ResizeObserver(layout).observe(canvas)
small.addEventListener('change',layout)
document.fonts.ready.then(layout)

// The atlas already routes species, structure and pin in the fragment.
// Keep the current drawing and its viewport independent of the recipient's screen size.
window.MieruLesson={
 capture(){
  return [type,id||'',current||'',labels,zoom,following,
   Math.round(dx/(scale0||1)),Math.round(dy/(scale0||1)),
   $('level')?.value||'1',!!$('english')?.checked]
 },
 restore(a){
  if(!Array.isArray(a)||a.length!==10||!pins)return false
  const [species,organ,pin,show,z,track,x,y,level,english]=a
  if(species!==type||organ!==(id||'')||pin!==(current||'')||
     ![show,track,english].every(v=>typeof v==='boolean')||
     !zoomSteps.includes(z)||(track&&(!hasContext||z!==2))||
     ![x,y].every(v=>Number.isInteger(v)&&Math.abs(v)<=1800)||
     !['0','1','2'].includes(level))return false
  labels=show;zoom=z;following=track;dx=x*scale0;dy=y*scale0
  if($('level'))$('level').value=level
  if($('english'))$('english').checked=english
  toggleLabels();highlight();layout()
  return true
 }
}
