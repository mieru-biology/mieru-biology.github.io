import {sequence,sizeControls,journal,plot} from './learning.js?v=atlas30';
import {partId} from './geometry.js';
import {SoftwareRenderer} from './software.js';
import {layers,paths,unitNM,lengths,guide,inquiry} from './study.js?v=atlas30';
import {guidePolygon,scaledSection,drawSection} from './section.js?v=atlas30';

const $=id=>document.getElementById(id), all=selector=>Array.from(document.querySelectorAll(selector));
import {comparisonFor,defaultPair} from './comparison.js?v=atlas30';
const names={animal:'動物細胞',plant:'植物細胞',bacteria:'細菌細胞',arch:'古細菌',yeast:'酵母'};
const primary=['animal','plant','bacteria'];
const supplement=t=>t==='arch'||t==='yeast';
const flatDetails={
 surface:{name:'S層と細胞膜',description:'細胞外から細胞質へ向かって、S層と膜が並ぶ順番を追いましょう。'},
 bonds:{name:'結合の構造式',description:'グリセロールと疎水性鎖の間で、酸素の隣の炭素に注目しましょう。'},
 backbone:{name:'グリセロール骨格',description:'グリセロール骨格の立体配置とリン酸の位置を比べましょう。'},
 chains:{name:'鎖の分岐',description:'イソプレノイドに由来するフィタニル基の分岐をたどりましょう。'},
 monolayer:{name:'二分子膜と一分子膜',description:'この模型の古細菌は二分子膜の例です。一部の古細菌には膜を貫く脂質もあります。'}
};
const factories={
 arch:()=>import('./models/microbes.js?v=atlas30').then(m=>m.buildArch),
 yeast:()=>import('./models/microbes.js?v=atlas30').then(m=>m.buildYeast),
 animal:()=>import('./models/animal.js?v=atlas30').then(m=>m.buildAnimal),
 plant:()=>import('./models/plant.js?v=atlas30').then(m=>m.buildPlant),
 bacteria:()=>import('./models/bacteria.js?v=atlas30').then(m=>m.buildBacteria)
};
const builders={};
async function ensureModel(key){
 if(!builders[key])builders[key]=await factories[key]();
}
function showError(){
 $('loading').hidden=false;$('loading').querySelector('span').textContent='模型を読み込めませんでした。';
 $('fallback').hidden=false;
}
const representatives={
 arch:{rib:'ribosome-0'},yeast:{rib:'ribosome-0'},
 animal:{mito:'mitochondrion-3',rib:'ribosome-35'},
 plant:{mito:'mitochondrion-1',rib:'ribosome-35',chl:'chloroplast-1'},
 bacteria:{rib:'paired-ribosome-1'}
};
const checkId=id=>({mem:'shell',vac:'tonoplast'})[id]||id;
const questions=[
 ['全体を見比べる','何が共通している？','どの細胞も細胞膜に囲まれ、DNAとリボソームをもちます。色や大きさだけで判断せず、構造を選んで探しましょう。'],
 ['核と核様体','DNAがある場所は？','動物と植物ではDNAの大部分が核膜に包まれた核にあります。細菌では核様体に染色体DNAがあり、核膜はありません。','nuc','dna'],
 ['ミトコンドリア','植物も呼吸をする？','動物細胞にも植物細胞にもミトコンドリアがあります。細菌にはなく、酸素呼吸をする細菌では細胞膜に呼吸鎖があります。','mito'],
 ['細胞壁','細胞膜の外側に何がある？','この植物細胞と細菌には細胞壁があります。主な成分は植物ではセルロース、この細菌ではペプチドグリカンです。','wall','pg'],
 ['葉緑体','どの細胞で見つかる？','ここでは葉の細胞に見られます。植物の細胞でも、地中の根のように通常は葉緑体をもたないものがあります。','chl'],
 ['リボソーム','タンパク質をつくる場所は？','3種類の細胞すべてにリボソームがあります。見分けやすいよう、実際の比率より大きくしています。','rib']
];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function pressed(b,value){b.setAttribute('aria-pressed',String(value));}
function choose(key,value){for(const b of all('button[data-'+key+']'))pressed(b,b.dataset[key]===value);}
function listen(key,fn){for(const b of all('button[data-'+key+']'))b.onclick=()=>fn(b.dataset[key]);}
function controls(id,items,fn){
 $(id).innerHTML=items.map((s,i)=>'<button data-item="'+i+'">'+s+'</button>').join('');
 Array.from($(id).children).forEach((b,i)=>b.onclick=()=>fn(i));
}
function mark(id,index){Array.from($(id).children).forEach((b,i)=>pressed(b,i===index));}
function init(){
 const T=window.THREE;
 if(!T){showError();return;}
 let canvas=$('scene'),renderer,software=false;
 try{
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setClearColor(0xffffff,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.localClippingEnabled=true;
 }catch{
  const replacement=canvas.cloneNode();canvas.replaceWith(replacement);canvas=replacement;
  renderer=new SoftwareRenderer(T,canvas);software=true;
 }
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
 $('stage').dataset.engine=software?'software':'webgl';
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,6,-6,.1,120),turntable=new T.Group();
 scene.add(turntable);camera.position.set(0,0,35);
 scene.add(new T.HemisphereLight(0xfffcfa,0x9988a4,1.65));
 const key=new T.DirectionalLight(0xfff8ed,1.72);key.position.set(-6,9,12);scene.add(key);
 const fill=new T.DirectionalLight(0xe7f7ff,.94);fill.position.set(7,2,-5);scene.add(fill);
 const V=(...args)=>new T.Vector3(...args),box=()=>new T.Box3();
 const localPlane=new T.Plane(V(0,0,-1),.25),clipPlane=new T.Plane(),ray=new T.Raycaster(),pointer=new T.Vector2();
 let type='animal',model,meshes=[],selected=null,isolated=false,mode='cut',labelMode=1;
 let linked=false,gram='negative',ratio='fit',commonScale=1,task='inquiry',taskIndex=0;
 let collection='cells',variety=null,loadModelToken=0,planesPending=0,serialTimer=0,serialEpoch=0,lesson=[];
 let lowFrames=0,fastFrames=0,adaptive=false;
 let hairSettings={flagPattern:'distributed',flagCount:2,flagLength:1,piliLength:1,conjugative:false};
 const notes=journal($);sizeControls($);
 let pair=defaultPair(type),pairTasks=[],pairOrigin=null;
 let figureObserver;
 const flat=$('flatFigure');
 function closeFigure(){
  $('flatPanel').hidden=true;$('stage').hidden=false;
  figureObserver?.disconnect();if(flat.getAttribute('src'))flat.removeAttribute('src');
 }
 flat.addEventListener('load',()=>{
  if($('flatPanel').hidden)return;
  const main=flat.contentDocument?.querySelector('main');
  if(!main)return;
  const fitDiagram=()=>{flat.style.height=Math.ceil(main.getBoundingClientRect().height+16)+'px';};
  figureObserver?.disconnect();figureObserver=new ResizeObserver(fitDiagram);
  figureObserver.observe(main);fitDiagram();
 });
 const atlasUrl=k=>supplement(k)?'../cell-lab.html#'+k:'../cell.html#'+k;
 const compareKeys=category=>category==='pair'?pair:primary;
 const taskMemory={};
 let routes,details={},processes=[],buildDetail,createMotion,loadToken=0;
 const routeFor=id=>routes[id]?id:({chrom:'nuc',pore:'nuc',nucleolus:'nuc',outer:'pg',peri:'pg',capsule:'pg'})[id];
 const enabled=id=>!Object.hasOwn(layers[type],id)||!!$(id)?.checked;
 let tool='observe',axis='z',route='nuc',level=0,process,animation,t=0,playing=false,chapter=-1,comparison=0,peers=[],extra=null;
 let width=840,height=510,zoom=1,span=10,spin=0,direction=1,pending=0,last=0,dead=false,tween=null;
 const center=V(),pan=V(),bounds=box(),pointers=new Map();
 let gesture=null,moved=false,callouts=[],painted=[];
 const part=id=>model.parts.find(p=>p.id===id);
 const defaultQ=()=>new T.Quaternion().setFromEuler(new T.Euler(-.11,.16,-.027));
 const requestRender=()=>{if(!pending&&!dead&&!document.hidden)pending=requestAnimationFrame(frame);};
 function frame(ts){
  pending=0;
  const dt=last?Math.min((ts-last)/1000,.35):0;last=ts;
  if($('quality').value==='auto'&&dt>0&&(playing||spin||pointers.size)){
   lowFrames=dt>.049?lowFrames+1:Math.max(0,lowFrames-1);
   fastFrames=dt<.026?fastFrames+1:0;
   if((!adaptive&&lowFrames>=6)||(adaptive&&fastFrames>=100)){
    adaptive=!adaptive;lowFrames=fastFrames=0;setResolution();
   }
  }
  if(spin&&!pointers.size)turntable.rotateOnWorldAxis(V(0,1,0),dt*Number($('speed').value)*direction*Math.PI/180);
  if(playing)seek(t+dt*Number($('rate').value)/process.duration);
  if(tween){
   const k=clamp((ts-tween.time)/470,0,1),s=k*k*(3-2*k);
   center.lerpVectors(tween.a,tween.b,s);span=tween.from**(1-s)*tween.to**s;
   if(k===1)tween=null;
  }
  render();
  if(playing||spin||tween)requestRender();else last=0;
 }
 function dispose(obj){
  if(!obj)return;
  obj.removeFromParent();const geos=new Set(),mats=new Set();
  obj.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)[o.material].flat().forEach(m=>mats.add(m));if(o.isInstancedMesh)o.dispose();});
  geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());
 }
 function removeExtra(){
  dispose(extra);extra=null;animation=null;variety=null;
  for(const p of peers)dispose(p.pivot);peers=[];
  model.group.visible=true;
 }
 // Keep one ribosome unbatched for isolated views. Batch the others by
 // subunit and attachment, and the repeated discs within each plastid.
 function batch(root,key){
  const sets=new Map();
  root.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh)return;
   const disc=o.userData.layer==='grana',rib=partId(o)==='rib';
   if(!disc&&(!rib||o.parent.name===representatives[key].rib))return;
   const parent=disc?o.parent:o.parent.parent;
   const id=[parent.uuid,o.geometry.uuid,o.material.color.getHex(),!!o.userData.attached].join('/');
   if(!sets.has(id))sets.set(id,{parent,items:[]});
   sets.get(id).items.push(o);
  });
  for(const {parent,items} of sets.values()){
   if(items.length<3)continue;
   const first=items[0],batch=new T.InstancedMesh(first.geometry,first.material,items.length);
   batch.userData={...first.userData};batch.name=first.name;
   items.forEach((o,i)=>{
    o.updateMatrix();o.parent.updateMatrix();
    batch.setMatrixAt(i,o.parent===parent?o.matrix:o.matrix.clone().premultiply(o.parent.matrix));
    o.removeFromParent();
   });
   parent.add(batch);
  }
 }
 function prepare(root,key){
  batch(root,key);
  root.updateMatrixWorld(true);const list=[];
  root.traverse(o=>{
   if(!o.isMesh)return;
   const base=o.material;
   o.material=base.clone();
   const shape=o.isInstancedMesh?o:o.geometry;
   if(!shape.boundingBox)shape.computeBoundingBox();
   const matrix=new T.Matrix4();
   for(let p=o;p&&p!==root;p=p.parent)matrix.premultiply(p.matrix);
   const bounds=shape.boundingBox.clone().applyMatrix4(matrix);
   list.push({o,base,id:partId(o),bounds,extent:bounds.getSize(V()).length()});
  });return list;
 }
 const isRepresentative=(o,id)=>{
  const single=representatives[type];
  if(!single[id])return true;
  for(let p=o;p;p=p.parent)if(p.name===single[id])return true;
  return false;
 };
 function belongs(item){
  const {o,id}=item;
  if(linked)return ['nuc','pore','chrom','nucleolus','rer','ser'].includes(id)||!!o.userData.attached;
  if(selected==='nuc'&&['pore','chrom','nucleolus'].includes(id))return true;
  if(selected==='rer'&&o.userData.attached)return true;
  return id===selected&&isRepresentative(o,id);
 }
 function style(items,plane,peerType){
  const comparing=tool==='compare',question=questions[comparison]||questions[0];
  const pairTask=comparing&&collection==='pair'?pairTasks[comparison]:null;
  const highlight=pairTask?(comparison?'group':null):comparing?(peerType==='bacteria'&&question[4]||question[3]):selected;
  const grouped=pairTask?(pairTask.focus[pair.indexOf(peerType)]||[]):highlight==='nuc'?['nuc','nucleolus','chrom','pore']:[highlight];
  const focus=isolated||tool==='detail';
  const shown=tool==='study'&&task==='lesson'?new Set(lesson.slice(0,taskIndex+1).map(item=>item[0])):null;
  for(const item of items){
   const {id,o,base}=item,u=o.userData,m=o.material;
   o.visible=!focus||belongs(item);
   if(u.sectionOnly&&tool!=='slice'||u.rimOnly&&tool==='slice'||u.cutawayOnly&&(tool==='slice'||mode!=='cut'||focus))o.visible=false;
   if(tool==='observe'&&!enabled(u.layer==='mem'?'shell':u.layer||checkId(id)))o.visible=false;
   m.color.copy(base.color);if(m.emissive)m.emissive.copy(base.emissive);
   m.opacity=base.opacity;m.transparent=base.transparent;m.depthWrite=base.depthWrite;
   if(u.envelope&&mode==='clear'&&!focus){
    m.opacity=1-($('opacity').value/100)**(peerType==='bacteria'?.3:1);m.transparent=true;m.depthWrite=false;
   }
   if(tool==='motion'){
    m.color.lerp(new T.Color(0xf2edeb),u.envelope?.22:.40);
   }else if(highlight&&!focus){
    if(grouped.includes(id)){
     m.emissive?.setHex(0x291c08);m.color.multiplyScalar(1.16);
     if(!u.envelope&&id!=='cyto'&&u.layer!=='sap'){m.opacity=1;m.transparent=false;m.depthWrite=true;}
     else if(u.envelope){m.opacity=.78;m.transparent=true;m.depthWrite=false;}
    }else{
     m.color.lerp(new T.Color(0xd6dfdc),.68);
     if(!u.envelope||peerType!=='animal'||tool==='study'){
      m.opacity*=u.envelope?.12:.22;m.transparent=true;m.depthWrite=false;
     }
    }
   }
   if(id==='cyto'&&(highlight==='cyto'||pairTask&&grouped.includes('cyto'))){m.opacity=.45;m.transparent=true;m.depthWrite=false;}
   if(u.layer==='sap'&&!highlight){m.opacity=1;m.transparent=false;m.depthWrite=true;}
   if(tool==='observe'&&u.layer==='sap'){
    m.opacity=(1-Number($('sapAlpha').value)/100)*(highlight&&highlight!=='vac'?.22:1);
    m.transparent=m.opacity<1;m.depthWrite=!m.transparent;
    if(m.opacity===0)o.visible=false;
    if(software&&m.transparent&&!focus&&!u.cutawayOnly&&mode==='cut')o.visible=false;
   }
   if(shown){
    const key=['chrom','nucleolus','pore'].includes(id)?'nuc':id;
    if(!shown.has(key))o.visible=false;
    else if(key!==selected){
     m.color.copy(base.color).lerp(new T.Color(0xd6dfdc),.17);
     m.opacity=u.envelope?.50:Math.min(.76,base.opacity);m.transparent=true;m.depthWrite=false;
    }
   }
   const clip=tool==='slice'||(u.shellCut&&mode==='cut'&&(!focus||selected==='nuc'||linked));
   if(u.cutRim&&(!clip||tool==='slice'))o.visible=false;
   if(!!m.clippingPlanes?.length!==!!clip)m.needsUpdate=true;
   m.clippingPlanes=clip?[plane]:[];
  }
 }
 function apply(){
  if(tool==='compare')for(const p of peers)style(p.list,p.plane,p.type);
  else if(model.group.visible)style(meshes,clipPlane,type);
  requestRender();
 }
 async function loadCell(key,after='observe'){
  const id=++loadModelToken;++loadToken;stopSection();setPlay(false);setSpin(false);closeFigure();
  if(!Object.hasOwn(factories,key))key='animal';
  $('fallbackLink').href=atlasUrl(key);
  if(!builders[key]){
   $('loading').hidden=false;$('explorer').setAttribute('aria-busy','true');
   try{await ensureModel(key);}catch(err){if(id===loadModelToken){showError();console.error(err);}return;}
   if(id!==loadModelToken)return;
  }
  if(model){removeExtra();dispose(model.group);}
  type=key;routes=paths[type];route=Object.keys(routes)[0];level=0;details={};process=null;
  model=builders[type](T,gram,hairSettings);meshes=prepare(model.group,type);turntable.add(model.group);
  choose('cell',type);
  for(const b of all('button[data-cell]')){
   const active=b.dataset.cell===type;
   b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;
  }
  $('stage').dataset.cell=type;
  $('stage').dataset.triangles=String(meshes.reduce((n,{o})=>n+((o.geometry.index?.count||o.geometry.attributes.position.count)/3)*(o.isInstancedMesh?o.count:1),0));
  document.title=names[type]+'｜見える3D細胞｜見える生物学';
  $('parts').innerHTML=model.parts.map((p,i)=>'<button class="part-button '+(p.name.length>=9?'long':'')+'" data-part="'+p.id+'" style="--part:'+p.color+'"><b>'+(i+1)+'</b><span>'+p.name+'</span></button>').join('');
  listen('part',select);$('atlasTop').href=atlasUrl(type);
  $('specimen').hidden=!supplement(type);$('specimen').textContent=supplement(type)?model.note:'';
  if(pairOrigin!==type){pair=defaultPair(type);pairOrigin=type;}
  const toggles=Object.entries(layers[type]).filter(([id])=>!['outer','peri'].includes(id)||part(id));
  $('checks').innerHTML=toggles.map(([id,name])=>'<label><input type="checkbox" checked id="'+id+'">'+name+'</label>').join('');
  for(const [id] of toggles)$(id).onchange=()=>{
   const vacGone=type==='plant'&&selected==='vac'&&!$('tonoplast').checked&&(!$('sap').checked||+$('sapAlpha').value===100);
   if(vacGone||(type!=='plant'||selected!=='vac')&&!$(id).checked&&checkId(selected)===id){selected=null;isolated=linked=false;fit();}
   refresh();
  };
  $('sapRow').hidden=type!=='plant';$('appendages').hidden=type!=='bacteria';
  $('conjRow').hidden=gram==='positive';
  $('quickDetail').textContent=type==='arch'?'膜の分子構造':type==='yeast'?'出芽と核分裂':type==='plant'?'葉緑体を拡大':'表層を比較';
  $('quickCompare').textContent=type==='arch'?'細菌と比べる':type==='yeast'?'植物と比べる':type==='plant'?'植物の4例を見る':'細菌の6例を見る';
  choose('gram',gram);
  $('gramNote').textContent=model.note||'';
  $('sliceTask').textContent=guide[type];
  for(const axis of ['x','y'])document.querySelector('[data-axis="'+axis+'"]').textContent=
   (axis==='x')===(type==='bacteria')?'横断':'縦断';
  $('loading').hidden=true;await changeTool(after);
  return id===loadModelToken;
 }
 function setSpin(value){
  spin=value;pressed($('spin'),spin);$('spinControls').hidden=!spin;requestRender();
 }
 async function changeTool(value,category='pair',initialLevel=0){
  if(!model)return;
  const token=++loadToken;let catalogue;
  $('alert').hidden=true;
  if(value==='detail'||value==='motion'||value==='compare'){
   setPlay(false);setSpin(false);
   $('explorer').setAttribute('aria-busy','true');

   try{
    if(value==='compare'){
     if(['cells','pair'].includes(category))await Promise.all(compareKeys(category).map(ensureModel));
     else catalogue=await (category==='botany'?import('./botany.js?v=atlas30'):import('./microbes.js?v=atlas30'));
     if(token!==loadToken)return;
    }else if(value==='detail'){
     const [common,special]=await Promise.all([import('./detail.js?v=atlas26a'),
      supplement(type)?import('./five-detail.js?v=atlas30'):type==='plant'?import('./plant-detail.js?v=atlas30'):type==='bacteria'?import('./bacteria-detail.js?v=atlas30'):null]);
     if(token!==loadToken)return;
     details={...common.details,...special?.details,...(type==='arch'?flatDetails:{})};
     buildDetail=(T,key)=>(special?.details[key]?special:common).buildDetail(T,key);
    }else{
     const mod=await (supplement(type)?import('./five-motion.js?v=atlas30'):type==='plant'?import('./plant-motion.js?v=atlas30'):type==='bacteria'?import('./bacteria-motion.js?v=atlas30'):import('./motion.js?v=atlas26a'));
     if(token!==loadToken)return;
     ({processes,createMotion}=mod);
     if(supplement(type))processes=processes.filter(p=>p.cell===type);
     if(type==='bacteria'){
      const addition=await import('./microbe-motion.js?v=atlas30');
      if(token!==loadToken)return;
      processes=[...mod.processes,...addition.processes];
      createMotion=(T,id)=>(addition.processes.some(p=>p.id===id)?addition:mod).createMotion(T,id);
     }
    }
   }catch(err){
    if(token!==loadToken)return;
    $('alert').textContent='教材を読み込めませんでした。通信状態を確認して、もう一度選んでください。';
    $('alert').hidden=false;console.error(err);return;
   }finally{if(token===loadToken)$('explorer').removeAttribute('aria-busy');}
  }
  $('explorer').removeAttribute('aria-busy');
  stopSection();closeFigure();collection=category;
  setSpin(false);setPlay(false);removeExtra();tool=value;linked=false;isolated=false;selected=null;mode='cut';
  localPlane.set(V(0,0,-1),.25);turntable.quaternion.copy(defaultQ());
  choose('tool',tool);$('explorer').dataset.tool=tool;
  for(const id of ['observe','detail','motion','slice','compare','study'])$(id).hidden=id!==tool;
  $('modes').hidden=tool!=='observe';$('playbar').hidden=tool!=='motion';
  $('labelsToggle').hidden=['motion','slice','study'].includes(tool);
  $('osmo').hidden=true;$('gradientControl').hidden=true;
  $('planeGuide').hidden=tool!=='slice'||!$('showPlane').checked;
  $('gram').hidden=type!=='bacteria'||!['observe','slice'].includes(tool);
  $('opacityRow').hidden=true;
  if(tool==='detail'){
   controls('routes',Object.keys(routes).map(k=>part(k).name),i=>{route=Object.keys(routes)[i];showDetail(type==="arch"&&route==="mem"?1:0);});
   showDetail(initialLevel||(type==='arch'&&route==='mem'?1:0));return;
  }
  if(tool==='motion'){controls('processes',processes.map(p=>p.name),showProcess);showProcess(0);return;}
  if(tool==='study'){const previous=taskMemory[type];showTask(previous?.kind||'inquiry',previous?.index||0);return;}
  if(tool==='compare'){
   choose('collection',collection);
   $('pairPanel').hidden=collection!=='pair';
   $('threeCells').dataset.comparison=collection;
   $('varieties').hidden=!catalogue;$('threeCells').hidden=!!catalogue;
   if(catalogue){
    const keys=Object.keys(catalogue.details);
    const show=i=>{
     removeExtra();model.group.visible=false;setSpin(false);
     const key=keys[i],item=catalogue.buildDetail(T,key);
     variety=catalogue.details[key];
     extra=item.group;extra.userData.labels=item.labels;turntable.add(extra);
     mark('specimens',i);$('varTitle').textContent=variety.name;$('varText').textContent=variety.description;
     $('varSource').hidden=!variety.source;if(variety.source)$('varSource').href=variety.source;
     resetAngles();refresh();fit();
    };
    controls('specimens',keys.map(key=>catalogue.details[key].name),show);show(0);return;
   }
   setupCompare();
  }
  if(tool==='slice'){axis='z';$('offset').value=0;apply();setAxis(axis);readPin();}
  refresh();fit();
 }
 function info(){
  const p=part(selected);
  $('quick').hidden=!!p||type==='animal';
  $('linked').hidden=supplement(type)||type==='bacteria'||!['nuc','rer','ser'].includes(selected)||linked;
  $('partName').textContent=linked?'核膜から小胞体へ':p?.name||'どこを観察する？';
  $('partDescription').textContent=linked?'核膜の外膜が粗面小胞体に続き、さらに管状の滑面小胞体へとつながります。回転して、膜のつながりとリボソームの分布をたどりましょう。':p?.description||'模型や下の名前を選ぶと、その構造を強調して、形や働きを確認できます。';
  $('isolate').hidden=!p;$('isolate').textContent=isolated?'全体を見る':'取り出して観察';
  pressed($('isolate'),isolated);
  $('isolate').setAttribute('aria-label',isolated?'細胞全体を見る':'この部位だけを見る');
  $('clearSelection').hidden=!p;$('more').hidden=!routeFor(selected);
  $('detailLink').hidden=!p||!!p.noDetail;
  if(p)$('detailLink').href=atlasUrl(type)+'/'+(p.detailKey||p.id);
  $('more').textContent=type==='arch'&&selected==='mem'?'2Dで結合を比べる':'分子まで拡大';
  choose('part',selected);choose('mode',mode);
  $('opacityRow').hidden=mode!=='clear'||isolated;
 }
 function refresh(){
  if(tool==='observe')info();
  const title={observe:names[type],slice:names[type],study:names[type],detail:level?details[level===-1?'network':routes[route][level]]?.name:part(selected)?.name,motion:process?.name,compare:variety?.name||(collection==='pair'?'2種類の細胞':'3種類の細胞')}[tool];
  $('cellName').textContent=title;
  $('stageBadge').textContent={observe:linked?'核と小胞体':isolated?part(selected)?.name:{cut:'内部',outer:'外形',clear:'透過'}[mode],slice:'断面',compare:'比較',study:task==='lesson'?'段階提示':'課題'}[tool]||'';
  $('stageBadge').hidden=!$('stageBadge').textContent;
  Object.assign($('stage').dataset,{mode,selected:selected||'',isolated:String(isolated)});
  canvas.setAttribute('aria-label',title+'の3D模型。ドラッグまたは矢印キーで回転できます。');
  const scaled=['observe','slice','study'].includes(tool)&&!isolated;
  $('modelNote').textContent=(type==='plant'&&['observe','slice'].includes(tool)?'成熟した葉肉細胞の一例です。':'')+'学習用の模式模型です。色・個数・配置・大きさの比率を調整し、一部を開いて示しています。'+(scaled?'縮尺は'+(type==='bacteria'?'菌体長':type==='yeast'?'母細胞の長径':'細胞の長径')+'を約'+lengths[type]+' µmとした目安です。':'')+(software?' この端末では簡易描画を使用しています。':'');
  apply();makeLabels();
 }
 function select(id){
  if(tool!=='observe'||!part(id))return;
  selected=selected===id&&!isolated?null:id;
  linked=false;
  if(selected&&mode==='outer'&&!['mem','pg','wall','layer','bud','flag','pili','sexPilus','outer','capsule','peri'].includes(id))mode='cut';
  if(type==='plant'&&selected==='vac'&&(!$('sap').checked||+$('sapAlpha').value===100)&&!$('tonoplast').checked)$('tonoplast').checked=true;
  if(selected&&(type!=='plant'||selected!=='vac')&&Object.hasOwn(layers[type],checkId(id)))$(checkId(id)).checked=true;
  refresh();if(isolated)fit(true,true);
 }
 function resetAngles(){
  turntable.quaternion.copy(['observe','compare','study'].includes(tool)?defaultQ():new T.Quaternion());
 }
 function fit(reset=true,animate=false){
  const prev=center.clone(),old=span/zoom;
  bounds.makeEmpty();
  if(tool==='motion'){
   const r=process.id==='secretion'?5.9:5;bounds.set(V(-r,-3.35,-2.8),V(r,3.35,2.8));
   if(extra?.userData.frameBounds)bounds.set(...extra.userData.frameBounds.map(a=>V(...a)));
   if(model.group.visible)bounds.expandByPoint(V(0,-3.6,0)).expandByPoint(V(0,3.6,0));
  }else if(tool==='compare'&&!variety){
   layoutCompare();bounds.set(V(-width/height,-1,0),V(width/height,1,0));
  }else if(extra){
   extra.traverse(o=>{if(o.isMesh){const shape=o.isInstancedMesh?o:o.geometry;if(!shape.boundingBox)shape.computeBoundingBox();
    const matrix=new T.Matrix4();for(let p=o;p&&p!==extra;p=p.parent){p.updateMatrix();matrix.premultiply(p.matrix);}
    bounds.union(shape.boundingBox.clone().applyMatrix4(matrix));}});
  }else {
   for(const item of meshes)if(!isolated||belongs(item))bounds.union(item.bounds);
  }
  if(bounds.isEmpty())bounds.set(V(-5,-3,-2),V(5,3,2));
  bounds.getCenter(center);
  const size=bounds.getSize(V());
  span=Math.max(size.y/Math.max(.6,1-106/height),size.x*height/width*(width<520?1.12:1.19),size.z*1.09,.38);
  if(tool==='compare'&&!variety)span=2;
  if(reset){zoom=1;pan.set(0,0,0);}
  tween=null;
  if(animate&&!software&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   tween={a:prev,b:center.clone(),from:old,to:span,time:performance.now()};
  }
  requestRender();
 }
 // Share the clipping plane between the volume and the orthographic section.
 function yeastReach(n,offset){
  let reach=0;
  const point=V(),direction=offset>=0?-1:1;
  for(const {o,id} of meshes){
   if(id!=='wall'||o.userData.cutawayOnly)continue;
   const xyz=o.geometry.attributes.position;
   const matrix=new T.Matrix4();
   for(let p=o;p&&p!==model.group;p=p.parent)matrix.premultiply(p.matrix);
   for(let i=0;i<xyz.count;i++)reach=Math.max(reach,direction*n.dot(point.fromBufferAttribute(xyz,i).applyMatrix4(matrix)));
  }
  return reach||3;
 }
 function cut(){
  const yaw=$('yaw').value*Math.PI/180,pitch=$('pitch').value*Math.PI/180;
  const n={x:V(-1,0,0),y:V(0,-1,0),z:V(0,0,-1),free:V(-Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))}[axis];
  const offset=Number($('offset').value);
  const reach=type==='arch'?Math.hypot(3*n.x,2.32*n.y,n.z):
   type==='yeast'?yeastReach(n,offset):type==='plant'?4.33*Math.abs(n.x)+2.955*Math.abs(n.y)+1.605*Math.abs(n.z)+.72:
   type==='bacteria'?1.6*Math.abs(n.x)+1.73:Math.hypot(5*n.x,3.44*n.y,2.18*n.z);
  localPlane.set(n,offset/100*reach);
  $('offsetVal').textContent=offset?(offset>0?'+':'')+offset+'%':'中央';
  sectionReach=reach;
  if(!planesPending)planesPending=setTimeout(paintSection,width<600||adaptive?85:50);
  requestRender();
  if($('serial').open)queueSeries();
 }
 let sectionReach=1;
 const pins=new Map();
 const pinKey=()=>type+(type==='bacteria'?'-'+gram:'');
 function stopSection(){
  clearTimeout(planesPending);planesPending=0;clearTimeout(serialTimer);serialEpoch++;
 }
 function sectionTitle(){
  return (axis==='free'?'斜め '+$('yaw').value+'° / '+$('pitch').value+'°':
   document.querySelector('[data-axis="'+axis+'"]').textContent)+'　'+$('offsetVal').textContent;
 }
 function paintSection(){
  clearTimeout(planesPending);planesPending=0;
  if(tool!=='slice')return;
  scaledSection(T,$('section'),model,localPlane,unitNM[type],sectionTitle());
 }
 function queueSeries(){
  const epoch=++serialEpoch;
  clearTimeout(serialTimer);
  const group=$('serialCuts');group.replaceChildren();
  const current=Number($('offset').value);
  const before=clamp(Math.floor((current+98)/20),0,2);
  const index=Math.max(before,4-Math.floor((98-current)/20));
  const depths=Array.from({length:5},(_,i)=>current+20*(i-index));
  let i=-2;
  function step(){
   if(epoch!==serialEpoch||!$('serial').open||tool!=='slice')return;
   const depth=depths[i+2],plane=localPlane.clone();
   plane.constant=(type==='yeast'?yeastReach(plane.normal,depth):sectionReach)*depth/100;
   const thumb=document.createElement('canvas'),b=document.createElement('button');
   thumb.width=296;thumb.height=208;
   drawSection(T,thumb,model,plane);
   b.textContent=(depth>0?'+':'')+depth+'%';b.prepend(thumb);
   pressed(b,depth===Number($('offset').value));
   b.onclick=()=>{$('offset').value=depth;cut();};
   group.append(b);
   if(++i<=2)requestAnimationFrame(step);
  }
  serialTimer=setTimeout(step,180);
 }
 function readPin(){
  const key=pinKey();
  if(!pins.has(key))try{
   const item=JSON.parse(localStorage.getItem('cell3d-section-v1-'+key));
   if(item&&['x','y','z','free'].includes(item.axis)&&['yaw','pitch','offset'].every(k=>Number.isFinite(item[k])))pins.set(key,item);
  }catch{}
  const saved=pins.get(key);
  $('restore').disabled=!saved;
  $('pinNote').textContent=saved?'記録済み　'+saved.label:'';
 }
 $('pin').onclick=()=>{
  const item={axis,offset:+$('offset').value,yaw:+$('yaw').value,pitch:+$('pitch').value,label:sectionTitle()};
  pins.set(pinKey(),item);readPin();
  try{localStorage.setItem('cell3d-section-v1-'+pinKey(),JSON.stringify(item));}
  catch{$('pinNote').textContent+='（このページを閉じるまで）';}
 };
 $('restore').onclick=()=>{
  const saved=pins.get(pinKey());if(!saved)return;
  for(const k of ['yaw','pitch','offset'])$(k).value=saved[k];
  setSpin(false);setAxis(saved.axis);
 };
 $('showPlane').onchange=()=>{$('planeGuide').hidden=!$('showPlane').checked;requestRender();};
 $('serial').ontoggle=()=>{if($('serial').open&&tool==='slice')queueSeries();else serialEpoch++;};

 function face(){
  const eye=localPlane.normal.clone().negate(),up=Math.abs(eye.y)>.999?V(0,0,-Math.sign(eye.y)):V(0,1,0);
  turntable.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(eye,V(),up)).invert();requestRender();
 }
 function setAxis(value){
  axis=value;choose('axis',axis);$('oblique').hidden=axis!=='free';cut();face();
  turntable.rotateOnWorldAxis(V(0,1,0),.39);turntable.rotateOnWorldAxis(V(1,0,0),-.22);
 }
 function showDetail(i){
  removeExtra();level=i;
  const keys=routes[route],key=i===-1?'network':keys[i],data=i?details[key]:part(key);
  const diagram=type==='arch'&&Object.hasOwn(flatDetails,key);
  closeFigure();
  if(diagram){
   model.group.visible=false;$('stage').hidden=true;$('flatPanel').hidden=false;
   flat.src='../membrane-lipids/?embed=1&panel='+key+'#'+key;
  }
  isolated=!i;selected=i?null:key;
  resetAngles();
  if(i&&!diagram){
   const item=buildDetail(T,key);extra=item.group;extra.userData.labels=item.labels;
   model.group.visible=false;turntable.add(extra);
  }
  $('mechanism').hidden=!['basal','motor'].includes(key);
  $('mechanism').replaceChildren();
  if(!$('mechanism').hidden){
   const options=key==='basal'?['全体','固定子','回転子','回転軸','フック','繊維']:['全体','固定子','回転子','回転軸'];
   const labels=extra.userData.labels;
   controls('mechanism',options,j=>{
    mark('mechanism',j);
    extra.traverse(o=>{if(o.isMesh)o.visible=j===0||o.userData.component===options[j];});
    extra.userData.labels=j===0?labels:labels.filter(o=>o.name===options[j]);
    makeLabels();requestRender();
   });
   mark('mechanism',0);
  }
  mark('routes',Object.keys(routes).indexOf(route));
  controls('steps',keys.map((k,j)=>'<small>0'+(j+1)+'</small>'+(!j&&route==='mem'&&type==='arch'?'細胞膜の位置':(j?details[k]:part(k)).name)),showDetail);
  mark('steps',level);$('detailName').textContent=data.name;$('detailText').textContent=data.description;
  $('scaleNote').textContent=data.nmPerUnit?'縮尺バーはこの段階の長さの目安です。各段階で倍率が変わります。':'構造を見やすくした模式図です。各部の大きさの比率を調整しています。';
  $('network').hidden=route!=='mito'||level===-1;
  $('related').hidden=!['nuc','mem'].includes(route)&&!diagram;
  $('related').textContent=diagram?'膜脂質の比較を全画面で読む ↗':'関連教材を開く ↗';
  $('related').href=type==='arch'?'../membrane-lipids/#'+(diagram?key:'surface'):route==='mem'?'../membrane/3d.html':'../dna-atlas/';
  refresh();fit(true,!i);
  if(diagram){$('scaleNote').textContent='分子図は結合や位置関係を強調した模式図です。';return;}
  if(i&&!software&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
   tween={a:center.clone(),b:center.clone(),from:span*1.46,to:span,time:performance.now()};
 }
 function seek(x){
  t=clamp(x,0,1);
  if(process.id==='plasmolysis'){
   const c=Number($('tonicity').value)/100;
   animation.update(t,c);
   $('tonicText').textContent=c>.55?'高張':c<.45?'低張':'等張';
   plot($,animation.osmoState,t,c);
  }else if(['taxis','flagellar'].includes(process.id)){
   const c=Number($('gradient').value)/100;
   animation.update(t,c);
   $('gradientText').textContent=process.id==='taxis'?(c===.5?'一様':(c<.5?'左ほど濃い':'右ほど濃い')+' '+Math.round(Math.abs(2*c-1)*100)+'%'):Math.round(100*c)+'%';
  }else animation.update(t);
  $('progress').value=Math.round(t*1000);
  const k=process.steps.reduce((k,s,i)=>s.at<=t?i:k,0);
  if(k!==chapter){
   chapter=k;mark('chapters',k);$('stepName').textContent=process.steps[k].title;$('stepText').textContent=process.steps[k].text;
  }
  if(t===1)setPlay(false);
 }
 function setPlay(value){
  playing=value;$('play').textContent=playing?'一時停止':t===1?'もう一度':'再生';requestRender();
 }
 function showProcess(i){
  removeExtra();resetAngles();chapter=-1;process=processes[i];mark('processes',i);
  animation=createMotion(T,process.id);extra=animation.group;turntable.add(extra);
  model.group.visible=process.id==='secretion';
  $('osmo').hidden=process.id!=='plasmolysis';
  $('gradientControl').hidden=!['taxis','flagellar'].includes(process.id);
  $('gradientLabel').textContent=process.id==='taxis'?'誘引物質の濃度勾配':'H⁺の電気化学的勾配';
  $('gradient').value='100';$('reroll').hidden=process.id!=='taxis';
  $('labelsToggle').hidden=!extra.userData.labels?.length;
  controls('chapters',process.steps.map((s,i)=>'<small>0'+(i+1)+'</small>'+s.title),j=>{seek(process.steps[j].at);setPlay(false);});
  seek(0);setPlay(false);refresh();fit();
 }
 function setupCompare(){
  model.group.visible=false;comparison=0;
  const dual=collection==='pair';
  pairTasks=dual?comparisonFor(pair,names):[];
  if(dual){
   $('pairA').value=pair[0];$('pairB').value=pair[1];
  }
  controls('comparisons',dual?pairTasks.map(x=>x.name):questions.map(q=>q[0]),compare);
  peers=compareKeys(collection).map(key=>{
   const data=builders[key](T,gram),pivot=new T.Group(),list=prepare(data.group,key);
   const bb=new T.Box3().setFromObject(data.group);
   const size=bb.getSize(V());bb.getCenter(data.group.position).negate();
   pivot.add(data.group);scene.add(pivot);
   // A projected bacterium can be just 5 pixels long at the same scale.
   // Use a solid silhouette then, so the software renderer cannot drop all faces.
   let silhouette=null;
   if(key==='bacteria'){
    const geometry=new T.CapsuleGeometry(1.73,3.2,3,8);
    geometry.rotateZ(Math.PI/2);
    silhouette=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0x166558}));
    silhouette.position.copy(data.group.position);pivot.add(silhouette);
   }
   return {type:key,pivot,group:data.group,list,plane:new T.Plane(),size,pos:V(),silhouette};
  });
  compare(0);setRatio(ratio);
 }
 function layoutCompare(){
  const a=width/height,wide=a>1.78;
  const available=Math.max(105,height-164),upper=.65*available;
  peers.forEach((p,i)=>{
   if(collection==='pair'){
    const radius=Math.max(p.size.x,p.size.y,p.size.z);
    const halfW=a*.91,halfH=2*Math.max(.40,1-132/height);
    p.pos.set((i-.5)*a,0,0);
    p.fitScale=Math.min(halfW/radius,halfH/radius);
    return;
   }
   const w=(wide?2*a/3:i===2?1.5*a:a)*.93;
   const h=wide?Math.max(100,height-145):i===2?available-upper:upper;
   const mid=wide?height/2+10:i===2?118+upper+h/2:82+h/2;
   p.pos.set(wide?(i-1)*a*2/3:i===2?0:(i-.5)*a,1-2*mid/height,0);
   p.fitScale=Math.min(w/p.size.x,2*h/(height*p.size.y));
  });
  commonScale=Math.min(...peers.map(p=>p.fitScale/unitNM[p.type]));
  for(const p of peers)p.pivot.scale.setScalar(ratio==='real'?unitNM[p.type]*commonScale:p.fitScale);
 }
 function setRatio(value){
  ratio=value;choose('ratio',value);
  const caption=k=>names[k]+(k==='yeast'?'（母細胞）':k==='bacteria'?'（菌体）':'')+' '+lengths[k]+' µm';
  $('ratioNote').textContent=collection==='pair'?(ratio==='real'?'同じ縮尺で表示。':'形を比べるため、表示倍率を個別に調整。')+'長さの例　'+pair.map(caption).join(' ／ '):ratio==='real'?'長さの例を動物20 µm、植物40 µm、細菌2 µm（菌体のみ）として、同じ縮尺で表示します。細菌が小さいときは菌体の輪郭を示します。':'形を見比べるため、各模型を別々の倍率で表示します。';
  fit();makeLabels();
 }
 function showTask(kind,index=0){
  task=kind;taskIndex=index;taskMemory[type]={kind,index};
  const teaching=kind==='lesson';$('record').hidden=kind!=='inquiry';
  $('lessonSteps').replaceChildren();$('lessonPrev').hidden=!teaching;
  $('another').textContent='次の問い →';$('labelsToggle').hidden=!teaching;
  if(teaching){
   lesson=sequence(type,gram);taskIndex=index%lesson.length;
   const [id,name,description]=lesson[taskIndex];
   selected=id;isolated=linked=false;choose('task',kind);
   $('prompt').textContent=(taskIndex+1)+' / '+lesson.length+'　'+name;
   $('hint').textContent=description;$('choices').replaceChildren();
   $('feedback').textContent='';$('reveal').hidden=true;
   $('another').textContent=taskIndex===lesson.length-1?'初めから':'次の構造 →';
   $('lessonPrev').disabled=taskIndex===0;
   controls('lessonSteps',lesson.map((v,i)=>(i+1)+'　'+v[1]),i=>showTask(kind,i));
   Array.from($('lessonSteps').children).forEach((b,i)=>b.classList.toggle('visited',i<taskIndex));
   mark('lessonSteps',taskIndex);
   if(!index){resetAngles();fit();}
   refresh();return;
  }
  const quiz=kind==='quiz',list=quiz?model.parts:inquiry[type],entry=list[index%list.length];
  choose('task',kind);$('feedback').textContent='';$('choices').replaceChildren();
  $('reveal').hidden=false;
  selected=quiz?entry.id:null;isolated=false;linked=false;
  $('prompt').textContent=quiz?'強調されている部位はどれ？':entry[0];
  $('hint').textContent=quiz?'回転・拡大して形と位置を確かめましょう。':entry[1];
  if(!quiz)notes(names[type]+'　'+entry[0]);
  const reveal=()=>{
   selected=quiz?entry.id:entry[3];
   $('feedback').textContent=quiz?entry.name+'　'+entry.description:entry[2];
   $('reveal').hidden=true;refresh();
  };
  $('reveal').onclick=reveal;
  if(quiz){
   const choices=list.filter(p=>p!==entry);
   for(let j=choices.length-1;j>0;j--){
    const k=Math.floor(Math.random()*(j+1));[choices[j],choices[k]]=[choices[k],choices[j]];
   }
   choices.length=3;choices.splice(Math.floor(Math.random()*4),0,entry);
   controls('choices',choices.map(p=>p.name),i=>{
    if(choices[i]===entry){
     mark('choices',i);reveal();$('feedback').textContent='正解です。'+entry.description;
    }else $('feedback').textContent=choices[i].name+'の特徴を思い出して、もう一度選んでみましょう。';
   });
  }
  resetAngles();refresh();fit();
 }
 function compare(i){
  comparison=i;mark('comparisons',i);
  const item=collection==='pair'?pairTasks[i]:null;
  $('question').textContent=item?item.prompt:questions[i][1];
  $('answer').textContent=item?item.description:questions[i][2];
  $('answer').hidden=true;$('revealCompare').textContent='解説を見る';
  $('revealCompare').setAttribute('aria-expanded','false');
  $('compareLipids').hidden=!item||item.name!=='膜脂質';apply();
 }
 function labelList(){
  if(tool==='study'&&task==='quiz'&&selected)return [{...part(selected),name:'？'}];
  if(!labelMode||tool==='slice'||!$('flatPanel').hidden)return [];
  if(tool==='study')return task==='lesson'?lesson.slice(0,taskIndex+1).map(([id])=>part(id)).filter(Boolean):[];
  if(variety)return extra.userData.labels||[];
  if(tool==='compare')return peers.map(p=>({name:names[p.type]+(ratio==='real'?' '+lengths[p.type]+' µm':''),peer:p}));
  if(extra)return extra.userData.labels||[];
  if(isolated){
   if(linked)return model.parts.filter(p=>['nuc','rer','ser'].includes(p.id));
   if(type==='yeast'&&selected==='nuc')return [{name:'核小体',anchor:[-1.03,.8,.05]},{name:'核膜',anchor:[-.08,.94,.14]},{name:'染色質',anchor:[-.49,.46,.12]}];
   if(type!=='bacteria'&&selected==='nuc')return model.parts.filter(p=>['pore','chrom','nucleolus'].includes(p.id));
   if(type==='plant'&&selected==='chl'){
    const plastid=model.group.getObjectByName('chloroplast-1');
    return [['グラナ',[-.56,-.03,0]],['デンプン粒',[-.234,-.185,-.034]],['DNA',[.202,.192,0]],['ストロマ',[.47,.20,0]],['70Sリボソーム',[-.768,.06,-.03]],['膜間腔',[.706,.26,0]]]
     .filter(([name])=>name!=='膜間腔'||tool==='detail'||($('chlOuter').checked&&$('chlInner').checked))
     .map(([name,a])=>({name,anchor:V(...a).applyMatrix4(plastid.matrix).toArray()}));
   }
   if(type==='bacteria'&&selected==='rib'){
    const rib=model.group.getObjectByName('paired-ribosome-1');
    return [['50S',[0,.039,0]],['30S',[0,-.071,0]]].map(([name,a])=>({name,anchor:V(...a).applyMatrix4(rib.matrix).toArray()}));
   }
   if(type==='plant'&&selected==='gol')return [{name:'シス面',anchor:[-2.475,-2.16,.15]},{name:'トランス面',anchor:[-2.475,-2.76,.15]}];
   if(['plant','animal'].includes(type)&&selected==='mito'){
    const mito=model.group.getObjectByName(representatives[type].mito);
    return [['クリステ',[.3,0,.02]],['環状DNA',[0,.09,.17]],['マトリックス',[-.42,.23,-.18]],['外膜',[.64,.79,0]]]
     .filter(([n])=>n!=='外膜'||tool==='detail'||$('mitoOuter').checked)
     .map(([name,a])=>({name,anchor:V(...a).applyMatrix4(mito.matrix).toArray()}));
   }
   if(type==='animal'&&selected==='gol')return [{name:'シス面',anchor:[2.02,0,.25]},{name:'トランス面',anchor:[2.98,0,.25]}];
   return [];
  }
  const ids={arch:['mem','layer','dna','rib'],yeast:['wall','bud','nuc','mito','vac','gol'],animal:['mem','nuc','rer','mito','gol','ser'],plant:['wall','vac','nuc','chl','mito','gol'],bacteria:['pg','pili','dna','plasmid','flag']}[type];
  const visible=p=>(type==='plant'&&p.id==='vac'?enabled('tonoplast')||enabled('sap'):enabled(checkId(p.id)))&&(mode!=='outer'||['mem','pg','wall','layer','bud','pili','sexPilus','flag','capsule','outer','peri'].includes(p.id));
  return model.parts.filter(p=>visible(p)&&(labelMode===2||(selected?p.id===selected:ids.includes(p.id)&&!(width<530&&['mem','rer'].includes(p.id)))));
 }
 function makeLabels(){
  const number=labelMode===2&&!extra&&!isolated;
  const few=width<530&&extra?.userData.labels?.length>5;
  const primary={
   '葉緑体の内部':['外膜','内膜','膜間腔','グラナ','ストロマ'],
   '細菌の表層':['陽性菌・厚い細胞壁','陰性菌・薄い細胞壁','外膜','ペリプラズム','細胞膜'],
   'チラコイド膜':['光化学系Ⅱ','光化学系Ⅰ','ATP合成酵素','内腔のH⁺','ストロマ']
  };
  $('labelsToggle').querySelector('span').textContent=labelMode===0?'非表示':few?(labelMode===2?'全て':'主要'):number&&tool==='observe'?'番号':'名称';
  $('labelsToggle').setAttribute('aria-label','ラベルを切り替える');
  let labels=labelList();
  if(few&&labelMode===1){
   const keep=primary[$('cellName').textContent];
   labels=keep?labels.filter(p=>keep.includes(p.name)):labels.slice(0,5);
  }
  callouts=labels.map(p=>{
   const action=tool==='observe'&&p.id;
   const b=document.createElement(action?'button':'span');
   b.className='tag'+(action?'':' static')+(number&&action?' num':'');
   b.textContent=number&&action?model.parts.indexOf(p)+1:p.name;
   if(action){
    b.dataset.label=p.id;b.setAttribute('aria-label',p.name);pressed(b,selected===p.id);b.onclick=()=>select(p.id);
   }
   return {...p,b,num:number&&action};
  });
  $('labels').replaceChildren(...callouts.map(c=>c.b));requestRender();
 }
 function positionLabels(){
  const small=width<530,pad=small?9:17;
  let lines='';painted=[];
  const list=callouts.map(c=>{
   const v=c.peer?c.peer.pivot.position.clone():V(...c.anchor).applyMatrix4((extra||model.group).matrixWorld);
   v.project(camera);const x=width*(v.x+1)/2,y=height*(1-v.y)/2;
   c.b.hidden=x<0||x>width||y<0||y>height;
   return {...c,x,y};
  }).filter(c=>!c.b.hidden);
  function place(c,x,y,line=false){
   if(line)lines+='<path d="M'+c.x+' '+c.y+' L'+x+' '+y+'"/><circle cx="'+c.x+'" cy="'+c.y+'" r="3.4"/>';
   c.b.style.left=x+'px';c.b.style.top=y+'px';painted.push({...c,l:x,top:y,line});
  }
  for(const c of list)if(c.peer){
   place(c,c.x,Math.max(60,c.y-c.peer.size.y*c.peer.pivot.scale.y*height*zoom/4-20));
  }else if(c.num){
   const gap=small?25:30;
   let x=clamp(c.x,15,width-15),y=clamp(c.y,54,height-54);
   for(let k=0;k<90&&painted.some(p=>Math.hypot(p.l-x,p.top-y)<gap);k++){
    const d=gap*(1+Math.floor(k/10)),a=k*2.4;
    x=clamp(c.x+Math.sin(a)*d,15,width-15);y=clamp(c.y+Math.cos(a)*d,54,height-54);
   }
   place(c,x,y,Math.hypot(c.x-x,c.y-y)>5);
  }
  for(const left of [true,false]){
   const col=list.filter(c=>!c.peer&&!c.num&&(c.x<width/2)===left).sort((a,b)=>a.y-b.y);
   const gap=Math.min(small?38:47,(height-126)/Math.max(1,col.length-1));
   let prev=0;
   col.forEach((c,i)=>{
    const w=c.b.offsetWidth||c.name.length*13+18;
    const x=left?pad+w/2:width-pad-w/2;
    const y=clamp(c.y+(c.y-height/2)*(small?1.15:.5),Math.max(62,prev+gap),height-62-gap*(col.length-i-1));
    place(c,x,y,true);prev=y;
   });
  }
  $('lines').innerHTML=lines;
 }
 function scaleBar(){
  const nm=variety?variety.nmPerUnit:tool==='compare'?(ratio==='real'?1/commonScale:null):extra?details[level===-1?'network':routes[route][level]]?.nmPerUnit:isolated?null:unitNM[type];
  const el=$('scale');el.hidden=!nm||tool==='motion';
  if(el.hidden)return;
  const perPixel=nm*camera.top*2/height;
  const target=perPixel*Math.min(110,width*.25),pow=10**Math.floor(Math.log10(target)),length=pow*(target/pow>=5?5:target/pow>=2?2:1);
  el.style.width=length/perPixel+'px';el.textContent='約'+(length>=1000?(length/1000)+' µm':+length.toPrecision(2)+' nm');
 }
 function render(){
  if(!model||!width||!height||!$('flatPanel').hidden)return;
  model.group.position.copy(center).negate();turntable.position.copy(pan);
  if(extra)extra.position.copy(model.group.position);
  turntable.updateMatrixWorld(true);clipPlane.copy(localPlane).applyMatrix4(model.group.matrixWorld);
  for(const peer of peers){
   if(peer.silhouette){
    peer.silhouette.visible=ratio==='real'&&6.66*peer.pivot.scale.x*height*zoom/2<18;
    peer.group.visible=!peer.silhouette.visible;
   }
   peer.pivot.quaternion.copy(turntable.quaternion);peer.pivot.position.copy(peer.pos).add(pan);
   peer.pivot.updateMatrixWorld(true);peer.plane.copy(localPlane).applyMatrix4(peer.group.matrixWorld);
  }
  let needed=span;
  if(!tween&&(tool!=='compare'||variety)){
   const sz=bounds.getSize(V()),r=new T.Matrix4().makeRotationFromQuaternion(turntable.quaternion).elements;
   const extent=i=>Math.abs(r[i])*sz.x+Math.abs(r[i+4])*sz.y+Math.abs(r[i+8])*sz.z;
   needed=Math.max(span,extent(0)*1.04*height/width,extent(1)*1.09);
  }
  const half=needed/zoom/2;
  camera.left=-half*width/height;camera.right=-camera.left;camera.top=half;camera.bottom=-half;
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  // Cull only subpixel details while drawing. The full geometry is retained
  // for zoom, sections and picking. Never simplify an isolated structure.
  const hidden=[];
  if(!extra&&!isolated&&tool!=='slice'&&$('quality').value!=='high'){
   const threshold=($('quality').value==='low'||adaptive?3:1.1)*2*half/height;
   const cull=(items,scale)=>{
    for(const {o,extent,id} of items)if(o.visible&&id!==selected&&!o.userData.envelope&&extent*scale<threshold){
     hidden.push(o);o.visible=false;
    }
   };
   if(peers.length)for(const p of peers)cull(p.list,p.pivot.scale.x);
   else cull(meshes,1);
  }
  renderer.render(scene,camera);
  for(const o of hidden)o.visible=true;
  positionLabels();scaleBar();
  if(tool==='slice'&&$('showPlane').checked)$('planeGuide').querySelector('polygon').setAttribute('points',guidePolygon(T,model,localPlane,type,camera,width,height));
  $('stage').dataset.orientation=turntable.quaternion.toArray().map(n=>n.toFixed(3)).join(',');
  $('stage').dataset.zoom=zoom.toFixed(2);
 }
 function resize(){
  const rect=$('stage').getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const crossing=(width<530)!==(rect.width<530);
  width=rect.width;height=rect.height;
  setResolution();if(model){fit(false);if(crossing)makeLabels();}
 }
 function setResolution(){
  const quality=$('quality').value,dpr=window.devicePixelRatio||1;
  const cap=quality==='low'?1:quality==='high'?2:software?1:width<600?1.4:1.75;
  const reduce=quality==='auto'&&adaptive;
  $('qualityText').textContent=reduce?'動作に合わせて描画負荷を軽減中':'動作が重いときは「軽量」を選択';
  renderer.setPixelRatio(Math.min(dpr,reduce?.85:cap));renderer.setSize(width,height,false);
 }
 function save(){
  render();
  const dest=document.createElement('canvas'),ratio=canvas.width/width;
  dest.width=canvas.width;dest.height=canvas.height;
  const g=dest.getContext('2d');g.fillStyle='#f5faf7';g.fillRect(0,0,dest.width,dest.height);
  g.drawImage(canvas,0,0);g.scale(ratio,ratio);
  g.fillStyle='#163e33';g.font='bold 15px sans-serif';g.fillText($('cellName').textContent,15,26);
  g.font='bold '+(width<530?11:13)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';
  for(const {x,y,l,top,b,line} of painted){
   if(line){g.strokeStyle='#34554b';g.beginPath();g.moveTo(x,y);g.lineTo(l,top);g.stroke();g.fillStyle='#185540';g.beginPath();g.arc(x,y,3,0,7);g.fill();}
   g.fillStyle='white';g.fillRect(l-b.offsetWidth/2,top-13,b.offsetWidth,26);
   g.fillStyle='#124533';g.fillText(b.textContent,l,top);
  }
  const bar=$('scale');
  if(!bar.hidden){const w=parseFloat(bar.style.width);g.fillText(bar.textContent,16+w/2,height-27);g.fillRect(16,height-17,w,2);}
  g.textAlign='right';g.font='12px sans-serif';g.fillText('見える生物学 ｜ 模式図',width-12,height-18);
  const link=document.createElement('a');link.download=$('cellName').textContent+'_'+(tool==='study'?'課題':selected||tool)+'.png';link.href=dest.toDataURL('image/png');link.click();
 }
 function rotate(dx,dy){
  turntable.rotateOnWorldAxis(V(0,1,0),dx*.008);
  turntable.rotateOnWorldAxis(V(1,0,0),dy*.008);turntable.quaternion.normalize();requestRender();
 }
 function pick(x,y){
  if(tool!=='observe')return;
  const r=canvas.getBoundingClientRect();pointer.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);
  ray.setFromCamera(pointer,camera);
  const targets=meshes.filter(({o,id})=>o.visible&&id&&!o.userData.skipPick&&(id!=='cyto'||isolated)&&(!o.userData.envelope||mode==='outer'||isolated)).map(item=>item.o);
  const hit=ray.intersectObjects(targets,false).find(h=>!h.object.material.clippingPlanes?.length||clipPlane.distanceToPoint(h.point)>=-.001);
  if(hit)select(partId(hit.object));
 }
 canvas.addEventListener('pointerdown',e=>{if(e.button>0)return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});gesture={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};moved=pointers.size>1;canvas.classList.add('dragging');});
 canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId),all=[...pointers.values()];pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(Math.hypot(e.clientX-gesture.startX,e.clientY-gesture.startY)>5)moved=true;
  if(pointers.size===1&&e.shiftKey){pan.x+=(e.clientX-old.x)*camera.top*2/height;pan.y-=(e.clientY-old.y)*camera.top*2/height;requestRender();}else if(pointers.size===1)rotate(e.clientX-old.x,e.clientY-old.y);else{moved=true;const next=[...pointers.values()],a=Math.hypot(all[0].x-all[1].x,all[0].y-all[1].y),b=Math.hypot(next[0].x-next[1].x,next[0].y-next[1].y);if(a>1)zoom=clamp(zoom*b/a,.55,8);pan.x+=(e.clientX-old.x)*span/height/zoom*.5;pan.y-=(e.clientY-old.y)*span/height/zoom*.5;requestRender();}
 });
 const end=e=>{if(!pointers.has(e.pointerId))return;const click=!moved&&pointers.size===1;pointers.delete(e.pointerId);if(!pointers.size){canvas.classList.remove('dragging');gesture=null;}if(click&&e.type==='pointerup')pick(e.clientX,e.clientY);};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0012),.55,8);requestRender();},{passive:false});
 canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();rotate(e.key==='ArrowLeft'?-14:e.key==='ArrowRight'?14:0,e.key==='ArrowUp'?-14:e.key==='ArrowDown'?14:0);}if(e.key==='+'||e.key==='=')$('zoomIn').click();if(e.key==='-')$('zoomOut').click();if(e.key.toLowerCase()==='r')$('resetView').click();});
 listen('cell',key=>{
  // A deliberate tab selection starts free observation. Keep the previous
  // lesson URL intact in history, so Back reopens its exact view.
  if(new URLSearchParams(location.search).has('view')){
   const next=new URL(location.href);
   for(const name of ['view','part','step','process','left','right'])next.searchParams.delete(name);
   next.hash=key;
   history.pushState(null,'',next);
   openLocation();
   return;
  }
  if(location.hash==='#'+key)loadCell(key);
  else location.hash=key;
 });
 const tabs=all('nav[role=tablist] button[role=tab]');
 tabs.forEach((b,i)=>b.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();const j=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowLeft'?tabs.length-1:1))%tabs.length;
  tabs[j].focus();tabs[j].click();
 }));
 listen('tool',changeTool);
 listen('collection',key=>changeTool('compare',key));
 $('quickCompare').onclick=()=>{
  if(supplement(type)){pair=defaultPair(type);return changeTool('compare','pair');}
  return changeTool('compare',type==='plant'?'botany':'microbes');
 };
 $('quickDetail').onclick=()=>{
  if(type==='yeast')return changeTool('motion');
  route=type==='arch'?'mem':type==='plant'?'chl':'pg';return changeTool('detail','cells',1);
 };
 $('lessonPrev').onclick=()=>showTask('lesson',Math.max(0,taskIndex-1));
 $('sapAlpha').oninput=()=>{
  $('sapValue').textContent=$('sapAlpha').value+'%';
  if(+$('sapAlpha').value===100&&selected==='vac'&&!$('tonoplast').checked)$('tonoplast').checked=true;
  apply();
 };
 $('gradient').oninput=()=>{seek(t);requestRender();};
 $('reroll').onclick=()=>{animation.reroll();seek(t);requestRender();};

 async function rebuildBacteria(nextGram,keep){
  if(type!=='bacteria')return;
  const previous={axis,offset:$('offset').value,q:turntable.quaternion.clone(),zoom,pan:pan.clone(),mode,selected,isolated};
  const layerState=all('#checks input').map(o=>[o.id,o.checked]);
  gram=nextGram;
  await loadCell('bacteria',tool);
  if(tool==='slice'){$('offset').value=previous.offset;setAxis(previous.axis);}
  else if(tool==='observe'){
   mode=previous.mode;
   if(keep){
    for(const [id,checked] of layerState)if($(id))$(id).checked=checked;
    if(part(previous.selected)){selected=previous.selected;isolated=previous.isolated;}
   }
   refresh();fit();
  }
  turntable.quaternion.copy(previous.q);zoom=previous.zoom;pan.copy(previous.pan);requestRender();
 }
 listen('gram',value=>{if(value!==gram)rebuildBacteria(value,false);});
 function hairChange(){
  const flagCount=+$('flagCount').value;
  if(flagCount===1&&$('flagPattern').value==='bipolar')$('flagPattern').value='polar';
  $('flagPattern').querySelector('option[value="bipolar"]').disabled=flagCount<2;
  hairSettings={flagCount,flagPattern:$('flagPattern').value,flagLength:+$('flagLength').value/10,
   piliLength:+$('piliLength').value/10,conjugative:$('conjugative').checked};
  rebuildBacteria(gram,true);
 }
 for(const id of ['flagCount','flagLength','piliLength','flagPattern','conjugative']){
  const el=$(id);el.onchange=hairChange;
  if(el.type==='range')el.oninput=()=>{el.nextElementSibling.textContent=id==='flagCount'?el.value+'本':(el.value/10).toFixed(1)+'倍';};
 }
 $('resetHairs').onclick=()=>{
  $('flagPattern').value='distributed';$('conjugative').checked=false;
  for(const id of ['flagCount','flagLength','piliLength']){$(id).value=id==='flagCount'?2:10;$(id).oninput();}
  hairChange();
 };
 listen('ratio',setRatio);
 listen('task',kind=>showTask(kind));
 $('another').onclick=()=>showTask(task,taskIndex+1);
 $('quality').onchange=()=>{adaptive=false;lowFrames=fastFrames=0;resize();};
 listen('mode',value=>{
  mode=value;linked=false;isolated=false;selected=null;$('shell').checked=true;
  refresh();fit();
 });
 listen('axis',setAxis);
 listen('view',value=>{
  setSpin(false);
  turntable.quaternion.setFromEuler(new T.Euler(...{front:[0,0,0],side:[0,-Math.PI/2,0],back:[0,Math.PI,0],top:[Math.PI/2,0,0]}[value]));requestRender();
 });
 $('labelsToggle').onclick=()=>{
  labelMode=(tool==='observe'&&!isolated||width<530&&extra?.userData.labels?.length>5)?(labelMode+1)%3:labelMode?0:1;makeLabels();
 };
 $('zoomIn').onclick=()=>{zoom=Math.min(8,zoom*1.25);requestRender();};
 $('zoomOut').onclick=()=>{zoom=Math.max(.55,zoom/1.25);requestRender();};
 $('resetView').onclick=()=>{setSpin(false);resetAngles();fit();};
 $('isolate').onclick=()=>{
  if(!selected)return;
  linked=false;isolated=!isolated;mode='cut';resetAngles();refresh();fit(true,true);
 };
 $('linked').onclick=()=>{linked=true;isolated=true;mode='cut';$('nucOuter').checked=true;resetAngles();refresh();fit(true,true);};
 $('clearSelection').onclick=()=>{linked=false;selected=null;isolated=false;refresh();fit();};
 $('more').onclick=()=>{route=routeFor(selected);return changeTool('detail','cells',type==='arch'&&route==='mem'?2:0);};
 $('network').onclick=()=>showDetail(-1);
 $('backCell').onclick=()=>changeTool('observe');
 $('opacity').oninput=()=>{$('opval').textContent=$('opacity').value+'%';apply();};
 $('spin').onclick=()=>setSpin(!spin);
 $('reverse').onclick=()=>{direction*=-1;pressed($('reverse'),direction<0);};
 for(const id of ['offset','yaw','pitch'])$(id).oninput=cut;
 $('face').onclick=()=>{setSpin(false);face();};
 $('middle').onclick=()=>{$('offset').value=0;cut();};
 $('saveSection').onclick=()=>{
  paintSection();const link=document.createElement('a');
  link.download=names[type]+'_'+(model.gram||'')+'_断面_'+axis+'_'+$('offset').value+'.png';
  link.href=$('section').toDataURL('image/png');link.click();
 };
 $('tonicity').oninput=()=>{if(process?.id==='plasmolysis'&&animation){seek(t);requestRender();}};
 $('prev').onclick=()=>{seek(t-1/(30*process.duration));setPlay(false);};
 $('next').onclick=()=>{seek(t+1/(30*process.duration));setPlay(false);};
 for(const [index,id] of ['pairA','pairB'].entries()){
  $(id).innerHTML=Object.entries(names).map(([k,n])=>'<option value="'+k+'">'+n+'</option>').join('');
  $(id).onchange=()=>{
   const value=$(id).value;
   if(!Object.hasOwn(names,value))return;
   const next=pair.slice();
   if(next[1-index]===value)next[1-index]=next[index];
   next[index]=value;pair=next;
   return changeTool('compare','pair');
  };
 }
 $('swapCells').onclick=()=>{pair=pair.slice().reverse();return changeTool('compare','pair');};
 $('revealCompare').onclick=()=>{
  $('answer').hidden=!$('answer').hidden;
  $('revealCompare').textContent=$('answer').hidden?'解説を見る':'解説を隠す';
  $('revealCompare').setAttribute('aria-expanded',String(!$('answer').hidden));
 };
 $('progress').oninput=()=>{seek(Number($('progress').value)/1000);setPlay(false);};
 $('play').onclick=()=>{if(t>=1)seek(0);setPlay(!playing);};
 $('save').onclick=save;
 const expanded=()=>{
  $('explorer').classList.toggle('expanded');
  $('fullscreen').setAttribute('aria-label',$('explorer').classList.contains('expanded')?'全画面を終了':'全画面');
  $('explorer').scrollIntoView({block:'start'});resize();
 };
 $('fullscreen').onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else if($('explorer').requestFullscreen)await $('explorer').requestFullscreen();
   else expanded();
  }catch{expanded();}
 };
 new ResizeObserver(resize).observe($('stage'));
 document.addEventListener('fullscreenchange',()=>{$('fullscreen').setAttribute('aria-label',document.fullscreenElement?'全画面を終了':'全画面');resize();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('explorer').classList.contains('expanded'))expanded();});
 // Cross-cell lesson links can differ only by fragment. History traversal
 // may dispatch both events, or just popstate if only the query changed.
 let currentAddress;
 function openLocation(){
  const address=location.search+'|'+location.hash;
  if(currentAddress===address)return;
  currentAddress=address;
  
  start().catch(err=>{console.error(err);showError();});
 }
 window.addEventListener('hashchange',openLocation);
 window.addEventListener('popstate',openLocation);
 document.addEventListener('visibilitychange',()=>{
  last=0;
  if(document.hidden){if(pending)cancelAnimationFrame(pending);pending=0;}
  else requestRender();
 });
 window.addEventListener('pagehide',()=>{dead=true;if(pending)cancelAnimationFrame(pending);pending=0;});
 window.addEventListener('pageshow',()=>{dead=false;last=0;requestRender();});
 // Lesson links select an existing view from a fixed set. Ordinary hash
 // links and subsequent cell switches still open free observation.
 async function start(){
  if(!await loadCell(location.hash.slice(1)||'animal'))return;
  const params=new URLSearchParams(location.search),view=params.get('view');
  if(view==='detail'){
   const key=params.get('part');
   if(Object.hasOwn(routes,key))route=key;
   const step=routes[route].indexOf(params.get('step'),1);
   await changeTool('detail','cells',step<0?1:step);
  }else if(view==='motion'){
   await changeTool('motion');
   const i=processes.findIndex(p=>p.id===params.get('process'));
   if(tool==='motion'&&i>0)showProcess(i);
  }else if(view==='lesson'){
   await changeTool('study');showTask('lesson');
  }else if(view==='slice')await changeTool('slice');
  else if(['botany','microbes','cells','pair'].includes(view)){
   const a=params.get('left'),b=params.get('right');
   if(view==='pair'&&a!==b&&Object.hasOwn(names,a)&&Object.hasOwn(names,b))pair=[a,b];
   await changeTool('compare',view);
  }
 }
 resize();openLocation();
}
if(window.THREE)init();else window.addEventListener('load',init,{once:true});
