import {atpArt} from './cell-size-atp.js?v=scale2'
import {specimenArt} from './cell-size-art.js?v=scale2'
const $=id=>document.getElementById(id)
const items=[
 ['atom','原子',.1,'原子の大きさは元素や測り方によって変わります。ここでは長さの基準として示しています。'],
 ['water','水分子',.3,'酸素原子1個と水素原子2個からなる分子です。細胞の中には大量の水があります。'],
 ['atp','ATP分子',1.5,'アデニン（青）にリボース（紫）が結合し、リボースの5′側にリン酸基（黄）が3つ連なります。分子の形によって長さは変わり、ここでは約1.5 nmの例を示しています。'],
 ['rib','リボソーム',25,'RNAとタンパク質でできた、タンパク質合成の場です。この図ではATP分子の長さの約17倍です。'],
 ['phage','T4ファージ',220,'大腸菌に感染するウイルスです。頭部には二本鎖DNAが収まり、尾部には尾鞘や基盤があります。長尾繊維を除き、頭部の先から尾部の先までを比べます。'],
 ['mito','ミトコンドリア',2000,'呼吸に関わる細胞小器官です。形や長さは変化します。ここでは長径を2 µmとしました。内部のクリステは内膜の折り込みです。'],
 ['ecoli','大腸菌',2000,'菌体の長さは約2 µm。菌体の幅はこの例で約0.72 µm。鞭毛や線毛は長さに含めません。ミトコンドリアの例と同じ長さです。'],
 ['platelet','血小板',2500,'血小板は巨核球からできる核のない細胞の断片です。静止時は薄い円盤状で、活性化すると突起を伸ばします。比較するのは突起を除いた本体の代表径（約2.5 µm）です。'],
 ['chl','葉緑体',5000,'光合成を行う細胞小器官です。二重膜に囲まれ、グラナをストロマラメラがつないでいます。赤血球と同じオーダーの大きさです。'],
 ['red','ヒトの赤血球',7000,'直径は約7 µm。ミトコンドリアの長径の約3.5倍です。両面の中央がくぼんだ円盤形で、厚い部分は約2 µmです。成熟したヒト赤血球には核がありません。'],
 ['neutrophil','白血球（好中球）',12000,'白血球の一種、好中球の例です。分葉した核と細胞質の顆粒が特徴です。移動するときは仮足を伸ばします。ここでは丸みのある状態の横幅を約12 µmとしています。'],
 ['animal','肝細胞',20000,'ヒトの肝細胞は多角形で、丸い核をもちます。糖の貯蔵やタンパク質の合成などを担い、ミトコンドリアや小胞体が豊富です。図は横幅約20 µmの例です。'],
 ['egg','ヒトの卵細胞',100000,'直径約0.1 mm。肉眼で見分けられるかどうかの境目に近い大きさです。'],
 ['para','ゾウリムシ',200000,'体長は約0.2 mm。ヒトの赤血球を約29個並べた長さです。全体が1つの細胞です。'],
 ['frog','ヒキガエルの卵',3000000,'ゼリー状の部分を除いた卵の直径の例です。ゾウリムシの長さの約15倍です。'],
 ['yolk','ニワトリの卵黄',30000000,'直径約3 cm。卵黄の直径に沿ってヒキガエルの卵を約10個並べられます。']
].map(([key,name,n,desc])=>({key,name,n,desc,z:Math.log10(n)}))
const pos=key=>items.findIndex(d=>d.key===key)
const initial=pos('red')
// Allow a short pan between equally sized specimens at fixed magnification.
items[pos('ecoli')].z+=.048
const end=items.length-1, field=$('field'),range=$('range'),clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
function unit(n){return n>=1e7?n/1e7+' cm':n>=1e6?n/1e6+' mm':n>=1e3?n/1e3+' µm':n+' nm'}
let activePlatelet=true
let z=(items.find(d=>d.key===location.hash.slice(1))||items[initial]).z,index=-1,anim=0,playing=false,drag=null
range.max=items[end].z
// Width of the measured anatomical reference (not the SVG canvas) fixes
// the scale; the image may include surrounding flagella or blank margins.
function setArt(d){
 const {svg,reference}=specimenArt(d.key,activePlatelet)
 const [, ,w,h]=svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number)
 d.height=h/w
 d.span=d.n*w/reference
 d.el.dataset.referenceWidth=String(reference)
 d.el.dataset.viewWidth=String(w)
 d.el.innerHTML='<img alt="" draggable="false"><span class="caption">'+d.name+'<small>'+unit(d.n)+'</small></span>'
 d.el.firstChild.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
}
function positionSpecimens(){
 for(let i=0;i<=end;i++){
  const d=items[i],prev=items[i-1]
  // Keep the entire drawing (including appendages) clear of its
  // neighbour. Only the smaller specimen sets the free space between them.
  const gap=prev ? .08*Math.min(prev.n,d.n) : 0
  d.x=prev?prev.x+(prev.span+d.span)/2+gap:0
 }
}
for(let i=0;i<=end;i++){
 const d=items[i]
 d.el=document.createElement('button');d.el.className='spec';d.el.dataset.id=d.key
 d.el.setAttribute('aria-label',d.name+' 約'+unit(d.n))
 setArt(d)
 d.el.onclick=()=>{if(!moved)go(i)}
 $('objects').append(d.el)
 for(const id of ['a','b','target'])$(id).add(new Option(d.name+(id==='target'?'':' · '+unit(d.n)),i))
}
positionSpecimens()
for(let i=-1;i<=7;i++){
 const label=document.createElement('span')
 label.textContent=unit(10**i)
 label.style.left=100*(i+1)/(items[end].z+1)+'%'
 $('ticks').append(label)
}
// Measure both forms once at each font size. During a pan we can pack
// the labels without forcing layout for every animation frame.
const brief={red:'赤血球',neutrophil:'好中球',egg:'卵細胞'}
const narrow=matchMedia('(max-width:680px)')
function measureCaptions(){
 const probe=document.createElement('button')
 probe.className='spec'
 probe.style.visibility='hidden'
 for(const d of items){
  const full=d.el.lastChild.cloneNode(true)
  full.hidden=false
  full.firstChild.nodeValue=d.name
  probe.append(full)
  const short=full.cloneNode(true)
  short.firstChild.nodeValue=brief[d.key]||d.name
  probe.append(short)
 }
 field.append(probe)
 items.forEach((d,i)=>{
  d.radii=[0,1].map(k=>Math.ceil(probe.children[2*i+k].getBoundingClientRect().width/2))
 })
 probe.remove()
}
measureCaptions()
function nearestSpecimen(value,lower=items.findLastIndex(d=>d.z<=value)){
 return lower===end||value-items[lower].z<=items[lower+1].z-value?lower:lower+1
}
function draw(value){
 z=clamp(value,-1,items[end].z)
 range.value=z
 const same=items[pos('mito')],coli=items[pos('ecoli')],platelet=items[pos('platelet')]
 const n=z<same.z||z>=platelet.z?10**z:z<=coli.z?same.n:same.n*(platelet.n/same.n)**((z-coli.z)/(platelet.z-coli.z))
 const w=field.clientWidth,h=field.clientHeight,base=Math.min(w*.27,(h-102)/1.9),scale=base/n
 const origin=w*.5
 const j=items.findLastIndex(d=>d.z<=z),left=items[j],right=items[j+1]||left
 const t=left===right?0:left.n===right.n?(z-left.z)/(right.z-left.z):(n-left.n)/(right.n-left.n)
 const cx=left.x+(right.x-left.x)*t
 const chosen=nearestSpecimen(z,j)
 if(chosen!==index){
  index=chosen
  const d=items[index]
  $('target').value=index
  $('title').textContent=d.name
  $('measure').textContent='約 '+unit(d.n)
  $('description').textContent=d.desc+(d.key==='platelet'?(activePlatelet?'（図：活性化状態）':'（図：静止状態）'):'')
  $('observe').hidden=!['phage','para'].includes(d.key)
  if(!$('observe').hidden)$('observe').href=d.key==='para'?'protist-observe.html#para':'virus-structure/#t4'
  $('bond').hidden=d.key!=='atp'
  $('plateletState').hidden=d.key!=='platelet'
  $('method').textContent=d.n<.2?'原子の尺度':(d.n<200||d.key==='phage')?'電子顕微鏡':d.n<1e5?'光学顕微鏡':'肉眼の目安'
  $('prev').disabled=index===0;$('next').disabled=index===end
 }
 range.setAttribute('aria-valuetext',items[index].name+'付近')
 const available=w<600?78:125
 const step=10**Math.floor(Math.log10(available/scale))
 const length=[5,2,1].find(k=>k*step*scale<=available+.001)*step
 $('bar').style.width=length*scale+'px'
 $('barText').textContent=unit(+length.toPrecision(4))
 $('grid').style.backgroundSize=length*scale/2+'px '+length*scale/2+'px'
 const tags=[]
 for(let i=0;i<=end;i++){
  const d=items[i],width=d.span*scale,x=origin+(d.x-cx)*scale,y=h-74
  const show=x+width/2>0&&x-width/2<w&&width>=.7&&width<6*w
  d.el.hidden=!show
  if(!show)d.el.removeAttribute('aria-current')
  if(!show)continue
  const height=width*d.height
  d.el.setAttribute('aria-current',String(i===index))
  d.el.style.cssText='width:'+width+'px;height:'+height+'px;transform:translate3d('+(x-width/2)+'px,'+(y-height)+'px,0)'
  const label=d.el.lastChild
  label.hidden=true
  if(x>=0&&x<=w&&width>=9)tags.push({x,label,width,i})
 }
 // Reserve the selected label first, then its immediate neighbours.
 // Keep one row and never move a label across an adjacent specimen.
 const used=[]
 for(const {x,label,width,i} of tags.sort((a,b)=>Math.abs(a.i-index)-Math.abs(b.i-index))){
  const d=items[i]
  const options=brief[d.key]&&i!==index?[0,1]:[0]
  for(const k of options){
   const hw=d.radii[k]
   let lo=hw+3,hi=w-hw-3
   for(const [j,mid,r] of used){
    if(i<j)hi=Math.min(hi,mid-r-hw-3)
    else lo=Math.max(lo,mid+r+hw+3)
   }
   const mid=clamp(x,lo,hi)
   if(lo>hi||Math.abs(mid-clamp(x,hw+3,w-hw-3))>Math.min(18,width*.42+3))continue
   used.push([i,mid,hw])
   const name=k?brief[d.key]:d.name
   if(label.firstChild.nodeValue!==name)label.firstChild.nodeValue=name
   label.style.top='calc(100% + 13px)'
   label.style.marginLeft=mid-x+'px'
   label.hidden=false
   break
  }
 }
}
function stop(){
 if(!playing)paused=false
 cancelAnimationFrame(anim);playing=false;$('play').textContent='▶ 自動再生'
}
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)')
function glide(to,ms,done){
 const start=performance.now(),from=z
 function frame(now){
  const t=clamp((now-start)/ms,0,1)
  draw(t===1?to:from+(to-from)*t*t*(3-2*t))
  if(t<1)anim=requestAnimationFrame(frame)
  else if(done)done()
 }
 anim=requestAnimationFrame(frame)
}
function go(i){
 stop();const to=items[clamp(i,0,end)].z
 if(lowMotion.matches)draw(to);else glide(to,Math.min(2500,480+Math.abs(to-z)*360))
}
function tour(i){
 if(i===0){stop();return}
 const start=performance.now()
 function wait(now){
  if((now-start)*Number($('speed').value)<1450)anim=requestAnimationFrame(wait)
  else glide(items[i-1].z,1250/Number($('speed').value),()=>tour(i-1))
 }
 anim=requestAnimationFrame(wait)
}
let paused=false
$('play').onclick=()=>{
 if(playing){paused=true;stop();return}
 const resume=paused;stop();playing=true;$('play').textContent='Ⅱ 一時停止'
 if(!resume||index===0)draw(items[end].z)
 paused=false
 if(z>items[index].z+.001)glide(items[index].z,650,()=>tour(index))
 else tour(index)
}
$('reset').onclick=()=>{paused=false;go(initial)}
function setPlatelet(active){
 activePlatelet=active
 setArt(items[pos('platelet')]);positionSpecimens()
 $('plateletState').textContent=activePlatelet?'静止状態を見る':'活性化状態を見る'
 $('plateletState').setAttribute('aria-pressed',String(!activePlatelet))
 if(index===pos('platelet'))$('description').textContent=items[pos('platelet')].desc+(activePlatelet?'（図：活性化状態）':'（図：静止状態）')
 draw(z)
}
$('plateletState').onclick=()=>{stop();setPlatelet(!activePlatelet)}
$('target').onchange=e=>go(+e.target.value)
$('prev').onclick=()=>go(index-1)
$('next').onclick=()=>go(index+1)
$('help').onclick=()=>{if(playing){paused=true;stop()}$('guide').showModal()}
$('bond').onclick=()=>{
 if(playing){paused=true;stop()}
 $('structure').src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(atpArt(true).svg)
 $('molecule').showModal()
}
range.oninput=()=>{stop();draw(+range.value)}
let moved=false
field.onpointerdown=e=>{
 if(!e.isPrimary)return
 stop();moved=false;drag={x:e.clientX,z}
}
field.onpointermove=e=>{
 if(!drag||!e.isPrimary)return
 const dx=e.clientX-drag.x
 if(Math.abs(dx)>5){field.setPointerCapture(e.pointerId);moved=true}
 if(moved)draw(drag.z-dx/field.clientWidth*1.4)
}
field.onpointerup=field.onpointercancel=()=>{drag=null;setTimeout(()=>moved=false,50)}
field.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||Math.abs(e.deltaY)>Math.abs(e.deltaX)&&!e.shiftKey)return
 e.preventDefault();stop();draw(z+(e.deltaX||e.deltaY)*.002)
},{passive:false})
function refreshLabels(){measureCaptions();draw(z)}
narrow.addEventListener('change',refreshLabels)
document.fonts.ready.then(refreshLabels)
new ResizeObserver(()=>draw(z)).observe(field)
$('a').value=initial;$('b').value=pos('mito')
function pair(){
 const [big,small]=[items[$('a').value],items[$('b').value]].sort((a,b)=>b.n-a.n)
 const r=big.n/small.n
 const number=Number(r.toPrecision(4)).toLocaleString('ja-JP',{maximumFractionDigits:3})
 $('result').innerHTML=big.name+'（'+unit(big.n)+'）は、'+small.name+'（'+unit(small.n)+'）の <b>約'+number+'個分</b> の長さです。'
 const count=Math.floor(r)
 $('rows').innerHTML='<small>'+big.name+'　'+unit(big.n)+'</small><div class="strip"><div class="quant" style="width:100%"></div></div><small>'+small.name+'　'+unit(small.n)+'ずつ</small><div class="strip" id="repeat"></div>'
 const row=$('repeat')
 if(r<=100){
  for(let i=0;i<count;i++){
   const el=document.createElement('div')
   el.style.cssText='height:20px;flex:none;box-sizing:border-box;background:#df8850;border-right:1px solid white;width:'+100/r+'%'
   row.append(el)
  }
  if(r>count)row.insertAdjacentHTML('beforeend','<div style="background:#f6cfac;height:20px;flex:1"></div>')
 }else{
  const group=10**Math.floor(Math.log10(r/10))
  row.innerHTML='<div style="width:100%;height:20px;background:repeating-linear-gradient(90deg,#df8850 0 calc('+100*group/r+'% - 1px),white calc('+100*group/r+'% - 1px) '+100*group/r+'%)"></div>'
  $('result').append(' 橙色の1区切りは'+group.toLocaleString('ja-JP')+'個分です。')
 }
}
$('a').onchange=$('b').onchange=pair
draw(z);pair()


window.MieruLesson={
 capture(){
  return [z,items[$('a').value].key,items[$('b').value].key,activePlatelet,$('speed').value,$('molecule').open]
 },
 restore(a){
  if(!Array.isArray(a)||a.length!==6)return false
  const [value,first,second,active,rate,molecule]=a
  if(!Number.isFinite(value)||value<items[0].z||value>items[end].z||
     pos(first)<0||pos(second)<0||typeof active!=='boolean'||
     typeof molecule!=='boolean'||(molecule&&nearestSpecimen(value)!==pos('atp'))||
     !Array.from($('speed').options).some(o=>o.value===rate))return false
  stop();paused=true
  $('speed').value=rate
  if(active!==activePlatelet)setPlatelet(active)
  $('a').value=pos(first);$('b').value=pos(second)
  draw(value);pair()
  if(molecule&&!$('molecule').open)$('bond').click()
  return true
 }
}
