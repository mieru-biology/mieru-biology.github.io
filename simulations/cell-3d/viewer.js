import {sizeControls} from './learning.js?v=atlas33';
import {partId} from './geometry.js';
import {SoftwareRenderer} from './software.js?v=blender3';
import {layers,unitNM,lengths} from './study.js?v=yeast4';

const $=id=>document.getElementById(id), all=selector=>Array.from(document.querySelectorAll(selector));
import {comparisonFor,defaultPair} from './comparison.js?v=yeast4';
const atlasPageTitle=document.title;
const names={animal:'動物細胞',yeast:'酵母',plant:'植物細胞',bacteria:'細菌細胞',arch:'アーキア（古細菌）'};
const primary=['animal','plant','bacteria'];
const supplement=t=>t==='arch'||t==='yeast';
async function approved(key,legacy){
 try{
  if(supplement(key)||key==='bacteria'){
   const [{loadMicrobe},fallback]=await Promise.all([import('./models/blender-microbes.js?v=yeast4'),legacy()]);
   return await loadMicrobe(key,fallback);
  }
  const {loadBlender}=await import('./models/blender.js?v=2');
  return await loadBlender(key);
 }catch(e){
  console.warn('高精細モデルを読み込めないため、従来の模型を使用します。',e);
  return legacy();
 }
}
const factories={
 arch:()=>approved('arch',()=>import('./models/microbes.js?v=atlas34').then(m=>m.buildArch)),
 yeast:()=>approved('yeast',()=>import('./models/microbes.js?v=yeast4').then(m=>m.buildYeast)),
 animal:()=>approved('animal',()=>import('./models/animal.js?v=atlas34').then(m=>m.buildAnimal)),
 plant:()=>approved('plant',()=>import('./models/plant.js?v=atlas34').then(m=>m.buildPlant)),
 bacteria:()=>approved('bacteria',()=>import('./models/bacteria.js?v=atlas35').then(m=>m.buildBacteria))
};
const builders={},pendingModels={};
async function ensureModel(key){
 if(builders[key])return;
 if(!pendingModels[key])pendingModels[key]=factories[key]().finally(()=>delete pendingModels[key]);
 builders[key]=await pendingModels[key];
}
function showError(){
 $('loading').hidden=false;$('loading').querySelector('span').textContent='模型を読み込めませんでした。';
 $('fallback').hidden=false;
}
const representatives={
 arch:{rib:'ribosome-0'},yeast:{rib:'ribosome-0'},
 animal:{lys:'lys-vesicle-1',perox:'perox-vesicle-2',pore:'pore-unit',mito:'mitochondrion-3',rib:'ribosome-35'},
 plant:{pore:'pore-unit',pd:'plasmodesma-2',perox:'peroxisome-1',mito:'mitochondrion-1',rib:'ribosome-35',chl:'chloroplast-1'},
 bacteria:{flag:'flagellum-1',motor:'motor-1',rib:'paired-ribosome-1'}
};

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
 let young=false,feature=null;
 let linked=false,gram='negative',ratio='fit',commonScale=1;
 let collection='cells',variety=null,loadModelToken=0;
 let lowFrames=0,fastFrames=0,adaptive=false;
 let allFlagella=false,helixZoom=false,bothPlasmids=false;
 let hairSettings={flagPattern:'distributed',flagCount:Number($('flagCount').defaultValue),flagLength:1,piliLength:1,conjugative:false};
 sizeControls($);
 let pair=defaultPair(type),pairTasks=[],pairOrigin=null;
 const atlasUrl=k=>'../cell.html?v=atlas6#'+k;
 const compareKeys=category=>category==='pair'?pair:primary;
 let loadToken=0;
 const checkId=id=>({bud:'wall',mem:'shell',vac:type==='plant'?'tonoplast':'vac',motor:'flag'})[id]||id;
 const enabled=id=>!Object.hasOwn(layers[type],id)||!!$(id)?.checked;
 const coverEnabled=()=>type==='arch'?enabled('layer'):(type==='plant'||type==='yeast')&&enabled('wall');
 let tool='observe',comparison=0,peers=[],extra=null;
 let width=840,height=510,zoom=1,span=10,spin=0,direction=1,pending=0,last=0,dead=false,tween=null;
 const center=V(),pan=V(),bounds=box(),pointers=new Map();
 let gesture=null,moved=false,callouts=[],painted=[];
 const part=id=>model.parts.find(p=>p.id===id);
 const defaultQ=()=>new T.Quaternion().setFromEuler(new T.Euler(-.11,.16,-.027));
 const requestRender=()=>{if(!pending&&!dead&&!document.hidden)pending=requestAnimationFrame(frame);};
 function frame(ts){
  pending=0;
  if(swimDialog.open)return;
  const dt=last?Math.min((ts-last)/1000,.35):0;last=ts;
  if($('quality').value==='auto'&&dt>0&&(spin||pointers.size)){
   lowFrames=dt>.049?lowFrames+1:Math.max(0,lowFrames-1);
   fastFrames=dt<.026?fastFrames+1:0;
   if((!adaptive&&lowFrames>=6)||(adaptive&&fastFrames>=100)){
    adaptive=!adaptive;lowFrames=fastFrames=0;setResolution();
   }
  }
  if(spin&&!pointers.size)turntable.rotateOnWorldAxis(V(0,1,0),dt*Number($('speed').value)*direction*Math.PI/180);
  if(tween){
   const k=clamp((ts-tween.time)/470,0,1),s=k*k*(3-2*k);
   center.lerpVectors(tween.a,tween.b,s);span=tween.from**(1-s)*tween.to**s;
   if(k===1)tween=null;
  }
  render();
  if(spin||tween)requestRender();else last=0;
 }
 function dispose(obj){
  if(!obj)return;
  obj.removeFromParent();const geos=new Set(),mats=new Set();
  obj.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)[o.material].flat().forEach(m=>mats.add(m));if(o.isInstancedMesh)o.dispose();});
  geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());
 }
 function removeExtra(){
  dispose(extra);extra=null;variety=null;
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
  if(!root.userData.blender)batch(root,key);
  else root.userData.microbe=['arch','yeast','bacteria'].includes(key);
  root.updateMatrixWorld(true);const list=[];
  root.traverse(o=>{
   if(!o.isMesh)return;
   const base=o.material;
   o.material=base.clone();
   if(root.userData.blender){
    o.material.onBeforeCompile=base.onBeforeCompile;
    o.material.userData.fade={value:0};
   }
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
  if(o.userData.art)return model.includes(o.userData,selected,linked,young,allFlagella,bothPlasmids);
  if(o.userData.isolatedOnly)return isolated&&!linked&&selected===o.userData.isolatedOnly;
  if(linked)return ['nuc','pore','chrom','nucleolus','rer','ser'].includes(id)||!!o.userData.attached;
  if(selected==='nuc'&&['pore','chrom','nucleolus'].includes(id))return true;
  if(selected==='flag'&&(id==='flag'||id==='motor'))return allFlagella||isRepresentative(o,id);
  if(['rer','er'].includes(selected)&&o.userData.attached)return true;
  return id===selected&&isRepresentative(o,id);
 }
 const interactivePin=p=>!!(p.region||p.colors?.length);
 const matchesPin=(p,u)=>p.region?u.partId===p.region:
  ['グラナ','チラコイド'].includes(p.name)?u.feature===p.name:p.colors?.includes(u.tint);
 function style(items,plane,peerType){
  const comparing=tool==='compare',question=questions[comparison]||questions[0];
  const pairTask=comparing&&collection==='pair'?pairTasks[comparison]:null;
  const highlight=pairTask?(comparison?'group':null):comparing?(peerType==='bacteria'&&question[4]||question[3]):selected;
  const grouped=pairTask?(pairTask.focus[pair.indexOf(peerType)]||[]):highlight==='nuc'?['nuc','nucleolus','chrom','pore']:highlight==='flag'?['flag','motor']:[highlight];
  const focus=isolated;
  const wall=comparing||enabled('wall');
  for(const item of items){
   const {id,o,base}=item,u=o.userData,m=o.material;
   if(u.art){
    o.visible=focus?belongs(item):u.visible(u,mode,wall,!comparing&&young);
    if(!comparing&&!enabled(u.layer)&&!(focus&&selected==='mp'))o.visible=false;
    if(!o.visible)continue;
    m.color.copy(base.color);
    let alpha=(u.envelope||u.surface)&&!focus&&mode==='clear'?1-Number($('opacity').value)/100:1;
    if(!comparing&&u.layer==='sap')alpha=1-Number($('sapAlpha').value)/100;
    let dim=false;
    if(focus&&feature){
     dim=!matchesPin(feature,u);
     if(!dim&&feature.name==='膜間腔')m.color.setHex(0x08b6d5);
    }else if(highlight&&!focus){
     dim=!(grouped.includes(id)||id==='bud'&&grouped.includes('wall')||(grouped.includes('rer')||grouped.includes('er'))&&u.attached||grouped.includes('mem')&&id==='mp');
    }
    m.userData.fade.value=dim?.76:0;
    if(dim&&software)m.color.lerp(new T.Color(0xf4f8f6),.72);
    if(dim&&!focus){
     if(u.envelope||u.surface||id==='mem'||id==='wall'||id==='cyto'||id==='vac')alpha*=.32;
    }
    m.opacity=alpha;m.transparent=alpha<1;m.depthWrite=!m.transparent;
    if(alpha<=0)o.visible=false;
    continue;
   }
   o.visible=focus?belongs(item):!u.isolatedOnly;
   if(u.closedSurface&&mode==='cut'&&!focus)o.visible=false;
   if(u.sectionOnly||u.cutawayOnly&&(mode!=='cut'||focus))o.visible=false;
   if(tool==='observe'&&(!enabled(u.layer==='mem'?'shell':u.layer||checkId(id))||id==='motor'&&!enabled('flag')))o.visible=false;
   m.color.copy(base.color);if(m.emissive)m.emissive.copy(base.emissive);
   m.opacity=base.opacity;m.transparent=base.transparent;m.depthWrite=base.depthWrite;
   if(u.envelope&&mode==='clear'&&!focus){
    m.opacity=1-($('opacity').value/100)**(peerType==='bacteria'?.3:1);m.transparent=true;m.depthWrite=false;
   }
   if(highlight&&!focus){
    if(grouped.includes(id)||(grouped.includes('rer')||grouped.includes('er'))&&u.attached){
     m.emissive?.setHex(0x291c08);m.color.multiplyScalar(1.16);
     if(!u.envelope&&id!=='cyto'&&u.layer!=='sap'){m.opacity=1;m.transparent=false;m.depthWrite=true;}
     else if(u.envelope){m.opacity=.78;m.transparent=true;m.depthWrite=false;}
    }else{
     m.color.lerp(new T.Color(0xd6dfdc),.68);
     if(!u.envelope||peerType!=='animal'){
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
   const clip=u.shellCut&&mode==='cut'&&(!focus||selected==='nuc'||linked);
   if(u.cutRim&&!clip)o.visible=false;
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
  const id=++loadModelToken;++loadToken;setSpin(false);
  if(!Object.hasOwn(factories,key))key='animal';
  $('fallbackLink').href=atlasUrl(key);
  if(!builders[key]){
   $('loading').hidden=false;$('explorer').setAttribute('aria-busy','true');
   try{await ensureModel(key);}catch(err){if(id===loadModelToken){showError();console.error(err);}return;}
   if(id!==loadModelToken)return;
  }
  if(model){removeExtra();dispose(model.group);}
  type=key;young=false;feature=null;
  model=builders[type](T,gram,hairSettings);meshes=prepare(model.group,type);turntable.add(model.group);
  choose('cell',type);
  for(const b of all('button[data-cell]')){
   const active=b.dataset.cell===type;
   b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;
  }
  $('stage').dataset.cell=type;
  $('stage').dataset.model=model.blender?'blender':'standard';
  if(model.blender)$('still').href='./models/'+type+(type==='yeast'?'-chromatin.jpg':model.helix?'-helix.jpg':'-blender.jpg');
  $('stage').dataset.triangles=String(meshes.reduce((n,{o})=>n+((o.geometry.index?.count||o.geometry.attributes.position.count)/3)*(o.isInstancedMesh?o.count:1),0));
  document.title=!location.hash?atlasPageTitle:'見える3D細胞｜'+names[type]+'｜見える生物学';
  $('parts').innerHTML=model.parts.map((p,i)=>'<button class="part-button '+(p.name.length>=9?'long':'')+'" data-part="'+p.id+'" style="--part:'+p.color+'"><b>'+(i+1)+'</b><span>'+p.name+'</span></button>').join('');
  listen('part',select);$('atlasTop').href=atlasUrl(type);
  $('specimen').hidden=!supplement(type);$('specimen').textContent=supplement(type)?model.note:'';
  if(pairOrigin!==type){pair=defaultPair(type);pairOrigin=type;}
  const toggles=Object.entries(layers[type]).filter(([id])=>!['outer','peri','plasmid'].includes(id)||part(id));
  $('checks').innerHTML=toggles.map(([id,name])=>'<label><input type="checkbox" checked id="'+id+'">'+name+'</label>').join('');
  for(const [id] of toggles)$(id).onchange=()=>{
   if(model.blender&&type!=='bacteria'&&mode==='outer'&&!enabled('shell')&&!coverEnabled())mode='cut';
   if(model.blender&&selected==='pd'&&!enabled('wall')&&!isolated)selected=null;
   const vacGone=type==='plant'&&selected==='vac'&&!$('tonoplast').checked&&(!$('sap').checked||+$('sapAlpha').value===100);
   if(vacGone||(type!=='plant'||selected!=='vac')&&!$(id).checked&&checkId(selected)===id){selected=null;isolated=linked=false;fit();}
   refresh();
  };
  $('sapRow').hidden=type!=='plant';$('appendages').hidden=type!=='bacteria';
  $('conjRow').hidden=gram==='positive';
  $('quickCompare').textContent=type==='arch'?'細菌と比べる':type==='yeast'?'植物と比べる':type==='plant'?'植物の4例を見る':'細菌の6例を見る';
  choose('gram',gram);
  $('gramNote').textContent=model.note||'';
  $('loading').hidden=true;await changeTool(after);
  return id===loadModelToken;
 }
 function setSpin(value){
  spin=value;if(adaptive)setResolution();pressed($('spin'),spin);$('spinControls').hidden=!spin;requestRender();
 }
 async function changeTool(value,category='pair'){
  if(!model)return;
  const token=++loadToken;let catalogue;
  $('alert').hidden=true;
  if(value==='compare'){
   setSpin(false);
   $('explorer').setAttribute('aria-busy','true');
   try{
    if(['cells','pair'].includes(category))await Promise.all(compareKeys(category).map(ensureModel));
    else catalogue=await (category==='botany'?import('./botany.js?v=atlas30'):import('./microbes.js?v=atlas35'));
    if(token!==loadToken)return;
   }catch(err){
    if(token!==loadToken)return;
    $('alert').textContent='教材を読み込めませんでした。通信状態を確認して、もう一度選んでください。';
    $('alert').hidden=false;console.error(err);return;
   }finally{if(token===loadToken)$('explorer').removeAttribute('aria-busy');}
  }
  $('explorer').removeAttribute('aria-busy');
  collection=category;
  setSpin(false);removeExtra();tool=value;linked=false;isolated=false;selected=null;mode='cut';
  resetAngles();
  choose('tool',tool);$('explorer').dataset.tool=tool;
  $('observe').hidden=tool!=='observe';$('compare').hidden=tool!=='compare';
  $('modes').hidden=tool!=='observe';
  $('gram').hidden=type!=='bacteria'||tool!=='observe';
  $('swimLink').hidden=$('gram').hidden;
  $('opacityRow').hidden=true;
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
  refresh();fit();
 }
 const highlights={
  animal:[['mito','クリステ'],['pore','核膜孔'],['rer','粗面小胞体']],
  plant:[['chl','葉緑体'],['pd','原形質連絡'],['perox','ペルオキシソーム']],
  yeast:[['nuc','核と染色質'],['mito','ミトコンドリア'],['er','小胞体']],
  bacteria:[['motor','鞭毛の基部'],['pg','細胞壁'],['outer','外膜']],
  arch:[['layer','S層'],['rib','リボソーム'],['dna','核様体']]
 };
 function observePart(key,closeUp=false,animate=true){
  setSpin(false);
  if(key==='er'&&type==='yeast')$('rib').checked=true;
  if($(checkId(key))?.type==='checkbox')$(checkId(key)).checked=true;
  selected=key;isolated=true;linked=false;mode='cut';helixZoom=closeUp;
  resetAngles();refresh();fit(true,animate);
  if(animate&&width<530)document.querySelector('.workspace').scrollIntoView({block:'start'});
 }
 function spots(){
  const row=$('spots');
  row.hidden=!!selected;
  if(selected)return;
  row.replaceChildren();
  const choices=model.helix?
   [['dna','DNAの二重らせん'],['plasmid','プラスミド'],...highlights[type].filter(([id])=>id!=='dna')]:highlights[type];
  for(const [key,title] of choices){
   if(!part(key))continue;
   const choice=document.createElement('button');
   choice.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6M10 7v6"/></svg>';
   choice.append(title);choice.dataset.spot=key;
   choice.onclick=()=>observePart(key,key==='dna'&&!!model.helix);
   row.append(choice);
  }
 }
 function info(){
  spots();
  const twoRings=type==='bacteria'&&selected==='plasmid';
  $('helixScope').hidden=!(model.helix&&isolated&&(selected==='dna'||twoRings));
  $('helixScope').textContent=twoRings?(bothPlasmids?'1つを拡大':'2つをまとめて見る'):(helixZoom?'核様体全体を見る':'二重らせんを拡大');
  const showScope=selected==='flag'&&isolated&&hairSettings.flagCount>1;
  $('flagScope').hidden=!showScope;
  if(showScope)$('flagScope').textContent=allFlagella?'1本を拡大':hairSettings.flagCount+'本をまとめて見る';
  const p=part(selected);
  $('vacuoles').hidden=type!=='plant'||!model.blender||(isolated&&selected!=='vac');
  choose('vacuole',young?'young':'mature');
  $('quick').hidden=!!p||type==='animal';
  $('linked').hidden=supplement(type)||type==='bacteria'||!['nuc','rer','ser'].includes(selected)||linked;
  $('partName').textContent=linked?'核膜から小胞体へ':p?.name||'取り出して観察';
  $('partDescription').textContent=linked?'核膜の外膜が粗面小胞体に続き、さらに管状の滑面小胞体へとつながります。回転して、膜のつながりとリボソームの分布をたどりましょう。':p?.description||'下のボタンで拡大できます。模型や番号付きの名前を選ぶと、細胞の中での位置がわかります。';
  if(model.blender&&isolated&&!linked&&!bothPlasmids&&model.details[selected]?.some(interactivePin)){
   $('partDescription').textContent+=' 図中の名称を押すと、その部分を強調できます。';
  }
  if(young&&selected==='vac')$('partDescription').textContent='小さな液胞が複数ある例です。ほかの構造は固定し、液胞の大きさと数の違いを示しています。';
  $('isolate').hidden=!p;$('isolate').textContent=isolated?'位置を確認':'取り出して観察';
  pressed($('isolate'),isolated);
  $('isolate').setAttribute('aria-label',isolated?'細胞内での位置を確認':'この部位だけを見る');
  $('clearSelection').hidden=!p;
  $('clearSelection').textContent=isolated?'全体に戻る':'解除';
  $('detailLink').hidden=!p||!!p.noDetail;
  if(p)$('detailLink').href=atlasUrl(type)+'/'+(p.detailKey||p.id);
  choose('part',selected);choose('mode',mode);
  $('opacityRow').hidden=mode!=='clear'||isolated;
 }
 function refresh(){
  feature=null;
  $('still').hidden=tool!=='observe'||!model.blender||!!model.positive;
  if(!isolated||selected!=='dna'||!model.helix)helixZoom=false;
  if(!isolated||selected!=='plasmid'||!model.helix||type!=='bacteria')bothPlasmids=false;
  if(!isolated||selected!=='flag'||hairSettings.flagCount===1)allFlagella=false;
  if(tool==='observe')info();
  const title=tool==='observe'?names[type]:variety?.name||(collection==='pair'?'2種類の細胞':'3種類の細胞');
  $('cellName').textContent=title;
  $('stageBadge').textContent=tool==='compare'?'比較':linked?'核と小胞体':helixZoom?'染色体DNAの二重らせん':bothPlasmids?'プラスミド2つ':isolated?(selected==='flag'?'鞭毛'+(allFlagella?hairSettings.flagCount:1)+'本':part(selected)?.name):{cut:'内部',outer:'外形',clear:'透過'}[mode];
  $('stageBadge').hidden=!$('stageBadge').textContent;
  Object.assign($('stage').dataset,{mode,selected:selected||'',isolated:String(isolated)});
  canvas.setAttribute('aria-label',title+'の3D模型。ドラッグまたは矢印キーで回転できます。');
  const scaled=tool==='observe'&&!isolated;
  $('modelNote').textContent=(type==='plant'&&tool==='observe'?(young?'液胞のみを若い細胞の例に切り替えています。':'成熟した葉肉細胞の一例です。'):'')+'学習用の模式模型です。色・個数・配置・大きさの比率を調整し、一部を開いて示しています。'+(scaled?'縮尺は'+(type==='bacteria'?'菌体長':type==='yeast'?'母細胞の長径':'細胞の長径')+'を約'+lengths[type]+' µmとした目安です。':'')+(software?' この端末では簡易描画を使用しています。':'')+(!model.blender&&tool==='observe'&&!(type==='bacteria'&&gram==='positive')?' 高精細モデルを読み込めなかったため、従来の模型を表示しています。':'');
  apply();makeLabels();
 }
 function select(id){
  if(tool!=='observe'||!part(id))return;
  selected=selected===id&&!isolated?null:id;
  linked=false;
  if(selected&&mode==='outer'&&!['mem','pg','wall','layer','bud','scar','flag','pili','sexPilus','motor','outer','capsule','peri'].includes(id))mode='cut';
  if(type==='plant'&&selected==='vac'&&(!$('sap').checked||+$('sapAlpha').value===100)&&!$('tonoplast').checked)$('tonoplast').checked=true;
  if(selected&&(type!=='plant'||selected!=='vac')&&Object.hasOwn(layers[type],checkId(id))&&$(checkId(id)))$(checkId(id)).checked=true;
  if(model.blender&&selected==='mp')$('shell').checked=true;
  if(model.blender&&selected==='mem'&&mode==='outer'&&coverEnabled())mode='cut';
  if(model.blender&&selected==='pd')$('wall').checked=true;
  if(isolated)resetAngles();refresh();if(isolated)fit(true,true);
  if(width<530&&selected&&$('info').getBoundingClientRect().top<$('stage').getBoundingClientRect().bottom+65)document.querySelector('.workspace').scrollIntoView({block:'start'});
 }
 function resetAngles(){
  if(model.blender&&tool==='observe'){
   const [pitch,yaw,roll=0]=helixZoom&&isolated&&selected==='dna'&&model.helix?.angles||isolated&&model.angles[linked?'link':selected]||model.initial;
   turntable.quaternion.setFromEuler(new T.Euler(-pitch,-yaw,roll,'ZXY'));return;
  }
  turntable.quaternion.copy(defaultQ());
  if(isolated&&!linked&&['plant','animal'].includes(type)){
   if(selected==='pore'){
    const unit=model.group.getObjectByName('pore-unit');
    turntable.quaternion.setFromEuler(new T.Euler(-.55,.37,.17)).multiply(unit.quaternion.clone().invert());
   }
   if(selected==='rer')turntable.quaternion.setFromEuler(new T.Euler(-.27,-.71,-.13));
   if(selected==='mito')turntable.quaternion.setFromEuler(new T.Euler(-.28,.32,-.17));
   if(selected==='gol')turntable.quaternion.setFromEuler(new T.Euler(-.28,-.14,.075));
  }
  if(isolated&&type==='bacteria'&&selected==='flag'&&!allFlagella){
   const side=hairSettings.flagPattern==='distributed';
   turntable.quaternion.setFromEuler(side?new T.Euler(-.14,.42,-.11):new T.Euler(-.14,-.61,.21));
  }
  if(isolated&&type==='plant'&&selected==='pd')turntable.quaternion.setFromEuler(new T.Euler(-.18,-.64,.04));
 }
 function fit(reset=true,animate=false){
  const prev=center.clone(),old=span/zoom;
  bounds.makeEmpty();
  if(tool==='compare'&&!variety){
   layoutCompare();bounds.set(V(-width/height,-1,0),V(width/height,1,0));
  }else if(extra){
   extra.traverse(o=>{if(o.isMesh){const shape=o.isInstancedMesh?o:o.geometry;if(!shape.boundingBox)shape.computeBoundingBox();
    const matrix=new T.Matrix4();for(let p=o;p&&p!==extra;p=p.parent){p.updateMatrix();matrix.premultiply(p.matrix);}
    bounds.union(shape.boundingBox.clone().applyMatrix4(matrix));}});
  }else {
   for(const item of meshes)if(isolated?belongs(item):!item.o.userData.isolatedOnly)bounds.union(item.bounds);
  }
  if(bounds.isEmpty())bounds.set(V(-5,-3,-2),V(5,3,2));
  // Orbit the actual chromosome segment, retaining its local curvature and base pairs.
  if(helixZoom)bounds.setFromCenterAndSize(V(...model.helix.center),V(.345,.275,.195));
  bounds.getCenter(center);
  const size=bounds.getSize(V());
  span=Math.max(size.y/Math.max(.6,1-106/height),size.x*height/width*(width<520?1.12:1.19),size.z*1.09,model.blender&&isolated?.045:.38);
  if(model.blender&&isolated&&tool==='observe'&&model.details[selected]&&!linked){
   span*=width<530?(selected==='chl'?1.48:1.31):1.16;
  }
  if(isolated&&selected==='pd')span*=1.10;
  if(tool==='compare'&&!variety)span=2;
  if(reset){zoom=1;pan.set(0,0,0);}
  tween=null;
  if(animate&&!software&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   tween={a:prev,b:center.clone(),from:old,to:span,time:performance.now()};
  }
  requestRender();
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
  if(!labelMode)return [];
  if(variety)return extra.userData.labels||[];
  if(tool==='compare')return peers.map(p=>({name:names[p.type]+(ratio==='real'?' '+lengths[p.type]+' µm':''),peer:p}));
  if(isolated){
   if(linked)return model.parts.filter(p=>['nuc','rer','ser'].includes(p.id));
   if(bothPlasmids||model.blender&&model.microbe&&selected==='flag'&&allFlagella)return [];
   if(model.blender&&(!model.microbe||model.details[selected])){
    const pins=helixZoom?model.helix.labels:model.details[selected==='vac'&&young?'young':selected]||[];
    return pins.filter(p=>!interactivePin(p)||meshes.some(({o})=>o.visible&&matchesPin(p,o.userData)));
   }
   const marked=meshes.filter(i=>i.id===selected&&belongs(i)&&i.o.visible&&i.o.userData.callout).map(i=>i.o.userData.callout);
   if(type==='bacteria'&&selected==='flag'){
    if(allFlagella)return [];
    return [{name:'基部体',anchor:part('motor').anchor},...marked];
   }
   if(marked.length)return marked;
   if(type==='yeast'&&selected==='mito')return [{name:'芽に伸びる部分',anchor:[2.21,1.13,.13]},{name:'枝分かれ',anchor:[-2.37,-.82,.12]}];
   if(type==='yeast'&&selected==='er'&&enabled('rib')){
    const rib=model.group.getObjectByName('er-bound-yeast-1-3');
    return [{name:'付着リボソーム',anchor:rib.position.toArray()},{name:'芽へ続く小胞体',anchor:[1.44,.74,-.03]}];
   }
   if((type==='yeast'||type==='arch')&&selected==='rib'){
    const rib=model.group.getObjectByName('ribosome-0');
    return rib.children.map((o,i)=>({name:i?'小サブユニット':'大サブユニット',anchor:o.position.clone().applyMatrix4(rib.matrix).toArray()}));
   }
   if(type==='arch'&&selected==='dna')return [{name:'DNA',anchor:model.group.getObjectByName('dna').children[0].geometry.parameters.path.getPointAt(.18).toArray()}];
   if(type==='yeast'&&selected==='nuc')return [{name:'核小体',anchor:[-1.18,.94,.10]},{name:'核膜',anchor:[.026,.67,.20]},{name:'染色質',anchor:[-.49,.46,.12]},{name:'核膜孔',anchor:[-1.46,.322,.148]}];
   if(type!=='bacteria'&&selected==='nuc')return model.parts.filter(p=>['pore','chrom','nucleolus'].includes(p.id));
   if(['animal','plant'].includes(type)&&['pore','rib','rer','gol'].includes(selected)){
    const g=model.group.getObjectByName(representatives[type][selected]||selected);
    const node=['gol','rer'].includes(selected)&&type==='plant'?g.children[0]:g;
    const pts=selected==='rib'?[['大サブユニット',[0,.045,0]],['小サブユニット',[0,-.055,.012]]]:node?.userData.labels;
    if(pts&&g){
     const tr=new T.Matrix4();
     for(let p=node;p&&p!==model.group;p=p.parent)tr.premultiply(p.matrix);
     return pts.map(([name,a])=>({name,anchor:V(...a).applyMatrix4(tr).toArray()}));
    }
   }
   if(type==='plant'&&selected==='chl'){
    const plastid=model.group.getObjectByName('chloroplast-1');
    return [['グラナ',[-.56,-.03,0]],['ストロマラメラ',[-.017,.054,.059]],['デンプン粒',[-.234,-.185,-.034]],['DNA',[.202,.192,0]],['ストロマ',[.47,.20,0]],['70Sリボソーム',[-.768,.06,-.03]],['膜間腔',[.706,.26,0]]]
     .filter(([name])=>name!=='膜間腔'||($('chlOuter').checked&&$('chlInner').checked))
     .filter(([name])=>width>=530||labelMode===2||!['DNA','70Sリボソーム','膜間腔'].includes(name))
     .map(([name,a])=>({name,anchor:V(...a).applyMatrix4(plastid.matrix).toArray()}));
   }
   if(type==='bacteria'&&selected==='rib'){
    const rib=model.group.getObjectByName('paired-ribosome-1');
    return [['50S',[0,.039,0]],['30S',[0,-.071,0]]].map(([name,a])=>({name,anchor:V(...a).applyMatrix4(rib.matrix).toArray()}));
   }
   
   if(['plant','animal'].includes(type)&&selected==='mito'){
    const mito=model.group.getObjectByName(representatives[type].mito);
    return mito.userData.labels
     .filter(([n])=>n!=='外膜'||$('mitoOuter').checked)
     .map(([name,a])=>({name,anchor:V(...a).applyMatrix4(mito.matrix).toArray()}));
   }
   
   return [];
  }
  const ids={arch:['mem','layer','dna','rib','plasmid'],yeast:['wall','bud','scar','nuc','mito','vac','gol'],animal:['mem','nuc','rer','mito','gol','ser'],plant:['wall','vac','nuc','chl','mito','gol'],bacteria:['pg','pili','dna','plasmid','flag']}[type];
  if(type==='bacteria'&&mode==='outer'&&part('outer')&&enabled('outer'))ids[0]='outer';
  if(model.blender&&(type==='plant'||type==='yeast')&&!enabled('wall'))ids[0]='mem';
  const visible=p=>(!model.blender||meshes.some(({o,id})=>o.visible&&id===p.id))&&(type==='plant'&&p.id==='vac'?enabled('tonoplast')||enabled('sap'):enabled(checkId(p.id)))&&(mode!=='outer'||['mem','pg','wall','layer','bud','scar','pili','sexPilus','flag','motor','capsule','outer','peri'].includes(p.id));
  const compact=p=>width<530&&['mem','rer'].includes(p.id)&&!(p.id==='mem'&&mode==='outer'&&!coverEnabled());
  return model.parts.filter(p=>visible(p)&&(labelMode===2||(selected?p.id===selected:ids.includes(p.id)&&!compact(p))));
 }
 function makeLabels(){
  const number=labelMode===2&&!extra&&!isolated;
  const few=width<530&&(extra?.userData.labels?.length>5||isolated&&!model.blender&&selected==='chl');
  $('labelsToggle').querySelector('span').textContent=labelMode===0?'非表示':few?(labelMode===2?'全て':'主要'):number&&tool==='observe'?'番号':'名称';
  $('labelsToggle').setAttribute('aria-label','ラベルを切り替える');
  let labels=labelList();
  if(few&&labelMode===1)labels=labels.slice(0,5);
  callouts=labels.map(p=>{
   const action=tool==='observe'&&(p.id||interactivePin(p));
   const b=document.createElement(action?'button':'span');
   b.className='tag'+(action?'':' static')+(number&&action?' num':'');
   b.textContent=number&&action?model.parts.indexOf(p)+1:p.name;
   if(action&&interactivePin(p)){
    b.dataset.feature=p.name;b.style.setProperty('--accent',p.hue);
    b.title=p.name+'を強調';pressed(b,feature===p);
    b.onclick=()=>{
     feature=feature===p?null:p;
     for(const c of callouts)if(interactivePin(c))pressed(c.b,c.name===feature?.name);
     apply();
    };
   }else if(action){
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
   if(line)lines+='<path d="M'+c.x+' '+c.y+' L'+x+' '+y+'"/><circle cx="'+c.x+'" cy="'+c.y+'" r="3.4"'+(c.name==='リボソーム'&&c.colors?' style="fill:none"':'')+'/>';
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
  const shortRod=small&&tool==='observe'&&type==='bacteria'&&model.blender&&!isolated&&labelMode===1;
  const singlePart=(!model.blender||selected==='flag')&&isolated&&!linked&&(small&&['chl','mito'].includes(selected)||selected==='flag')&&type!=='yeast';
  if((shortRod||singlePart)&&list.length&&list.length<=5){
   const n=Math.ceil(list.length/2),sorted=list.slice().sort((a,b)=>a.y-b.y);
   for(const [i,col] of [sorted.slice(0,n),sorted.slice(n)].entries()){
    col.sort((a,b)=>a.x-b.x);
    let edge=pad;
    col.forEach((c,j)=>{
     const w=c.b.offsetWidth||60,limit=width-pad-col.slice(j+1).reduce((a,k)=>a+k.b.offsetWidth+5,0)-w/2;
     const x=Math.min(limit,Math.max(edge+w/2,(j+.5)*width/col.length*.70+.30*c.x));
     const inset=selected==='flag'?Math.min(height*.23,small?66:100):60;
     place(c,x,i?height-inset:inset,true);edge=x+w/2+5;
    });
   }
   $('lines').innerHTML=lines;
   return;
  }
  if(isolated&&model.blender&&selected==='chl'){
   const bridge=list.find(c=>c.name==='ストロマラメラ');
   if(bridge){
    place(bridge,width*.48,small?59:75,true);
    list.splice(list.indexOf(bridge),1);
   }
  }
  if(type==='yeast'&&model.blender&&labelMode===1&&!extra&&tool==='observe'){
   const scar=list.find(c=>c.id==='scar'||c.region==='scar');
   if(scar&&scar.y>height*.57&&scar.x>width*.22&&scar.x<width*.78){
    place(scar,width*.575,height-(small?42:58),true);
    list.splice(list.indexOf(scar),1);
   }
  }
  for(const left of [true,false]){
   const col=list.filter(c=>!c.peer&&!c.num&&(c.side===undefined?c.x<width/2:c.side===0)===left).sort((a,b)=>a.y-b.y);
   const gap=Math.min(small?34:47,(height-(small?112:144))/Math.max(1,col.length-1));
   let prev=0;
   col.forEach((c,i)=>{
    const w=c.b.offsetWidth||c.name.length*13+18;
    const x=left?pad+w/2:width-pad-w/2;
    const nearEnd=extra&&['shape-vibrio','shape-spirillum'].includes(extra.name)&&c.name.includes('鞭毛');
    const idealY=helixZoom?c.y+(left?-.20:.19)*height:nearEnd?(c.y<height/2?height*.22:height*.78):c.y+(c.y-height/2)*(small?1.15:.5);
    const y=small&&isolated&&model.blender&&selected==='chl'&&col.length>2
     ?59+i*(height-118)/(col.length-1)
     :clamp(idealY,Math.max(small?56:72,prev+gap),height-(small?56:72)-gap*(col.length-i-1));
    place(c,x,y,true);prev=y;
   });
  }
  $('lines').innerHTML=lines;
 }
 function scaleBar(){
  const nm=variety?variety.nmPerUnit:tool==='compare'?(ratio==='real'?1/commonScale:null):isolated?null:unitNM[type];
  const el=$('scale');el.hidden=!nm;
  if(el.hidden)return;
  const perPixel=nm*camera.top*2/height;
  const target=perPixel*Math.min(110,width*.25),pow=10**Math.floor(Math.log10(target)),length=pow*(target/pow>=5?5:target/pow>=2?2:1);
  el.style.width=length/perPixel+'px';el.textContent='約'+(length>=1000?(length/1000)+' µm':+length.toPrecision(2)+' nm');
 }
 // Two-sided depth samples reduce darkening of flat and sloped membranes.
 // The projection is orthographic, so depth differences scale linearly.
 function contactPass(){
  if(software||!renderer.capabilities.isWebGL2||renderer.capabilities.maxSamples<2)return null;
  const target=new T.WebGLRenderTarget(2,2,{samples:Math.min(4,renderer.capabilities.maxSamples),depthBuffer:true,stencilBuffer:false});
  target.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType);
  const post=new T.Scene(), flatCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const u={albedo:{value:target.texture},distanceMap:{value:target.depthTexture},stepUV:{value:new T.Vector2()},depthFactor:{value:1}};
  const material=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`
    uniform sampler2D albedo, distanceMap;
    uniform vec2 stepUV;
    uniform float depthFactor;
    varying vec2 coord;
    float inclination(vec2 uv,float z,float r){
      float sampleZ=texture2D(distanceMap,uv).r;
      float dz=(z-sampleZ)*depthFactor;
      float near=1.-smoothstep(.9,3.8,abs(dz));
      return clamp(dz/r,-1.,1.)*near;
    }
    void main(){
      vec4 c=texture2D(albedo,coord);
      float z=texture2D(distanceMap,coord).r;
      if(z<.9999&&c.a>.98){
        float total=0.;
        vec2 turn=vec2(1.,0.);
        for(int i=0;i<16;i++){
          float r=(float(i)+1.)/16.;
          vec2 delta=stepUV*r*turn;
          float a=inclination(coord+delta,z,r);
          float b=inclination(coord-delta,z,r);
          total+=clamp(.5*(a+b)-.043,0.,1.);
          turn=mat2(.36236,.93204,-.93204,.36236)*turn;
        }
        c.rgb*=max(.50,1.-total*.077);
      }
      gl_FragColor=c;
      #include <colorspace_fragment>
    }
   `});
  post.add(new T.Mesh(new T.PlaneGeometry(2,2),material));
  return ()=>{
   const w=canvas.width,h=canvas.height;
   if((model.blender&&!extra)||w*h>2850000||adaptive&&(spin||pointers.size)||$('quality').value==='low'||mode==='clear'||tool==='compare'||selected&&!isolated||tween){
    renderer.render(scene,camera);return;
   }
   target.setSize(w,h);
   const radius=Math.max(7,Math.min(w,h)*(isolated?.044:.023));
   u.stepUV.value.set(radius/w,radius/h);
   u.depthFactor.value=(camera.far-camera.near)*h/(camera.top*2*radius);
   renderer.setRenderTarget(target);renderer.render(scene,camera);
   renderer.setRenderTarget(null);renderer.render(post,flatCamera);
  };
 }
 let paintWithDepth=null;
 try{paintWithDepth=contactPass();}catch{renderer.setRenderTarget(null);}
 function render(){
  if(!model||!width||!height)return;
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
  // for zoom and picking. Never simplify an isolated structure.
  const hidden=[];
  if(!extra&&!isolated&&$('quality').value!=='high'){
   const threshold=($('quality').value==='low'||adaptive?3:1.1)*2*half/height;
   const cull=(items,scale)=>{
    for(const {o,extent,id} of items)if(o.visible&&id!==selected&&!o.userData.envelope&&extent*scale<threshold){
     hidden.push(o);o.visible=false;
    }
   };
   if(peers.length)for(const p of peers)cull(p.list,p.pivot.scale.x);
   else cull(meshes,1);
  }
  if(software){
   const microbialView=!extra&&(peers.length?peers.some(p=>p.group.userData.microbe):model.microbe);
   renderer.depthView=microbialView?(spin||pointers.size||$('quality').value==='low'?1:2):0;
  }
  if(paintWithDepth){
   try{paintWithDepth();}catch{paintWithDepth=null;renderer.setRenderTarget(null);renderer.render(scene,camera);}
  }else renderer.render(scene,camera);
  for(const o of hidden)o.visible=true;
  positionLabels();scaleBar();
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
  const active=!!spin||!!pointers.size;
  const reduce=quality==='auto'&&adaptive&&active;
  $('qualityText').textContent=reduce?'動作に合わせて描画負荷を軽減中':'動作が重いときは「軽量」を選択';
  const target=software?Math.min(dpr,cap):reduce?.85:quality==='low'?Math.min(dpr,1):quality==='high'?Math.min(2,Math.sqrt(4800000/(width*height))):Math.min(Math.max(dpr,1.2),cap);
  if(!software&&renderer.getPixelRatio()===target&&canvas.width===Math.floor(width*target)&&canvas.height===Math.floor(height*target))return;
  renderer.setPixelRatio(target);renderer.setSize(width,height,false);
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
  const link=document.createElement('a');link.download=$('cellName').textContent+'_'+(selected||tool)+'.png';link.href=dest.toDataURL('image/png');link.click();
 }
 function rotate(dx,dy){
  turntable.rotateOnWorldAxis(V(0,1,0),dx*.008);
  turntable.rotateOnWorldAxis(V(1,0,0),dy*.008);turntable.quaternion.normalize();requestRender();
 }
 function pick(x,y){
  if(tool!=='observe')return;
  const r=canvas.getBoundingClientRect();pointer.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);
  ray.setFromCamera(pointer,camera);
  const targets=meshes.filter(({o,id})=>{
   const u=o.userData;
   if(!o.visible||!id||u.skipPick||id==='cyto'&&!isolated)return false;
   if(isolated||mode==='outer')return true;
   return !u.envelope&&!(mode==='clear'&&u.surface);
  }).map(item=>item.o);
  const hit=ray.intersectObjects(targets,false).find(h=>!h.object.material.clippingPlanes?.length||clipPlane.distanceToPoint(h.point)>=-.001);
  if(hit&&model.blender&&isolated&&!linked){
   const u=hit.object.userData;
   const pin=callouts.find(c=>interactivePin(c)&&matchesPin(c,u));
   if(pin)pin.b.click();
   else if(feature){feature=null;apply();makeLabels();}
   return;
  }
  if(hit)select(partId(hit.object));
 }
 canvas.addEventListener('pointerdown',e=>{if(e.button>0)return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});gesture={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};moved=pointers.size>1;canvas.classList.add('dragging');if(adaptive){setResolution();requestRender();}});
 canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId),all=[...pointers.values()];pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(Math.hypot(e.clientX-gesture.startX,e.clientY-gesture.startY)>5)moved=true;
  if(pointers.size===1&&e.shiftKey){pan.x+=(e.clientX-old.x)*camera.top*2/height;pan.y-=(e.clientY-old.y)*camera.top*2/height;requestRender();}else if(pointers.size===1)rotate(e.clientX-old.x,e.clientY-old.y);else{moved=true;const next=[...pointers.values()],a=Math.hypot(all[0].x-all[1].x,all[0].y-all[1].y),b=Math.hypot(next[0].x-next[1].x,next[0].y-next[1].y);if(a>1)zoom=clamp(zoom*b/a,.55,8);pan.x+=(e.clientX-old.x)*span/height/zoom*.5;pan.y-=(e.clientY-old.y)*span/height/zoom*.5;requestRender();}
 });
 const end=e=>{if(!pointers.has(e.pointerId))return;const click=!moved&&pointers.size===1;pointers.delete(e.pointerId);if(!pointers.size){canvas.classList.remove('dragging');gesture=null;if(adaptive){setResolution();requestRender();}}if(click&&e.type==='pointerup')pick(e.clientX,e.clientY);};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0012),.55,8);requestRender();},{passive:false});
 canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();rotate(e.key==='ArrowLeft'?-14:e.key==='ArrowRight'?14:0,e.key==='ArrowUp'?-14:e.key==='ArrowDown'?14:0);}if(e.key==='+'||e.key==='=')$('zoomIn').click();if(e.key==='-')$('zoomOut').click();if(e.key.toLowerCase()==='r')$('resetView').click();});
 listen('cell',key=>{
  // A deliberate tab selection starts free observation. Keep the previous
  // view URL intact in history, so Back reopens its exact view.
  if(new URLSearchParams(location.search).has('view')){
   const next=new URL(location.href);
   for(const name of ['view','part','step','process','left','right'])next.searchParams.delete(name);
   next.hash=key;
   history.pushState(null,'',next);
   openLocation();
   return;
  }
  if(location.hash==='#'+key)loadCell(key);
  else {try{location.hash=key;}catch{loadCell(key);}}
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
 $('sapAlpha').oninput=()=>{
  $('sapValue').textContent=$('sapAlpha').value+'%';
  if(+$('sapAlpha').value===100&&selected==='vac'&&!$('tonoplast').checked)$('tonoplast').checked=true;
  apply();
 };
 async function rebuildBacteria(nextGram,keep){
  if(type!=='bacteria')return;
  const previous={q:turntable.quaternion.clone(),zoom,pan:pan.clone(),mode,selected,isolated,allFlagella,helixZoom,bothPlasmids};
  const layerState=all('#checks input').map(o=>[o.id,o.checked]);
  gram=nextGram;
  await loadCell('bacteria',tool);
  if(tool==='observe'){
   mode=previous.mode;
   if(keep){
    for(const [id,checked] of layerState)if($(id))$(id).checked=checked;
    if(part(previous.selected)){selected=previous.selected;isolated=previous.isolated;allFlagella=previous.allFlagella;helixZoom=previous.helixZoom;bothPlasmids=previous.bothPlasmids;}
   }
   refresh();fit();
  }
  if(keep||!previous.isolated){turntable.quaternion.copy(previous.q);zoom=previous.zoom;pan.copy(previous.pan);}requestRender();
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
  for(const id of ['flagCount','flagLength','piliLength']){$(id).value=$(id).defaultValue;$(id).oninput();}
  hairChange();
 };
 listen('ratio',setRatio);
 $('quality').onchange=()=>{adaptive=false;lowFrames=fastFrames=0;resize();};
 listen('vacuole',value=>{
  if(type!=='plant'||!model.blender||tool!=='observe')return;
  young=value==='young';
  if(mode==='outer')mode='cut';
  if(!enabled('tonoplast')&&(!enabled('sap')||+$('sapAlpha').value===100))$('tonoplast').checked=true;
  if(!isolated&&selected!=='vac')selected=null;
  refresh();if(isolated)fit(true,true);
 });
 listen('mode',value=>{
  const reset=isolated;mode=value;linked=false;isolated=false;selected=null;if(reset)resetAngles();$('shell').checked=true;
  refresh();fit();
 });
 listen('view',value=>{
  setSpin(false);
  turntable.quaternion.setFromEuler(new T.Euler(...{front:[0,0,0],side:[0,-Math.PI/2,0],back:[0,Math.PI,0],top:[Math.PI/2,0,0]}[value]));
  if(!model.blender&&isolated&&selected==='pore'&&['animal','plant'].includes(type)){
   turntable.quaternion.multiply(model.group.getObjectByName('pore-unit').quaternion.clone().invert());
  }
  requestRender();
 });
 $('labelsToggle').onclick=()=>{
  if(feature){feature=null;apply();}
  labelMode=(tool==='observe'&&!isolated||width<530&&(extra?.userData.labels?.length>5||isolated&&!model.blender&&selected==='chl'))?(labelMode+1)%3:labelMode?0:1;makeLabels();
 };
 $('zoomIn').onclick=()=>{zoom=Math.min(8,zoom*1.25);requestRender();};
 $('zoomOut').onclick=()=>{zoom=Math.max(.55,zoom/1.25);requestRender();};
 $('resetView').onclick=()=>{setSpin(false);resetAngles();fit();};
 $('isolate').onclick=()=>{
  if(!selected)return;
  linked=false;isolated=!isolated;mode='cut';resetAngles();refresh();fit(true,true);
  if(width<530)document.querySelector('.workspace').scrollIntoView({block:'start'});
 };
 $('helixScope').onclick=()=>{
  if(selected==='plasmid'){
   bothPlasmids=!bothPlasmids;observePart('plasmid');
  }else observePart('dna',!helixZoom);
 };
 $('flagScope').onclick=()=>{
  allFlagella=!allFlagella;resetAngles();refresh();fit(true,true);
 };
 $('linked').onclick=()=>{linked=true;isolated=true;mode='cut';$('nucOuter').checked=true;resetAngles();refresh();fit(true,true);};
 $('clearSelection').onclick=()=>{const reset=isolated;linked=false;selected=null;isolated=false;if(reset)resetAngles();refresh();fit();};
 $('opacity').oninput=()=>{$('opval').textContent=$('opacity').value+'%';apply();};
 $('spin').onclick=()=>setSpin(!spin);
 $('reverse').onclick=()=>{direction*=-1;pressed($('reverse'),direction<0);};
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
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!swimDialog.open&&$('explorer').classList.contains('expanded'))expanded();});
 // Cross-cell links can differ only by fragment. History traversal
 // may dispatch both events, or just popstate if only the query changed.
 // The swimming demonstration is a separate six-flagellum example.
 // Keep the cutaway, selected parts and camera intact behind its dialog.
 const swimDialog=$('swimDialog');
 let swimming=null, currentAddress, routeToken=0;
 function stopSwimming(){
  swimming?.hide();
  if(swimDialog.open)swimDialog.close();
  last=0;requestRender();
 }
 function leaveSwimming(){
  if(history.state?.fromBacteria){history.back();return;}
  const url=new URL(location.href);
  url.searchParams.delete('view');url.hash='bacteria';
  history.replaceState(history.state,'',url);
  openLocation();
 }
 $('swimLink').addEventListener('click',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.button!==0)return;
  e.preventDefault();
  const url=new URL(location.href);url.searchParams.set('view','swim');url.hash='bacteria';
  history.pushState({fromBacteria:true},'',url);openLocation();
 });
 $('swimCancel').onclick=leaveSwimming;
 swimDialog.addEventListener('cancel',e=>{e.preventDefault();leaveSwimming();});
 async function showSwimming(token){
  if(!swimDialog.open)swimDialog.showModal();
  swimDialog.scrollTop=0;
  const loading=$('swimLoading');
  try{
   if(!swimming){
    loading.querySelector('span').textContent='遊泳モデルを準備しています…';
    // This animated model has its own six motor sites and time-dependent filaments.
    const [{mountSwimming},{buildBacteria}]=await Promise.all([
     import('./swimming.js?v=scene1'),import('./models/bacteria.js?v=atlas35')
    ]);
    if(token!==routeToken||!swimDialog.open)return;
    swimming=mountSwimming($('swimPanel'),buildBacteria,leaveSwimming);
   }
   loading.hidden=true;
   swimming.show();
  }catch(err){
   if(token!==routeToken)return;
   loading.hidden=false;
   loading.querySelector('span').textContent='遊泳モデルを読み込めませんでした。ページを再読み込みしてください。';
   console.error(err);
  }
 }
 async function openLocation(){
  const address=location.search+'|'+location.hash;
  if(currentAddress===address)return;
  const token=++routeToken;
  const url=new URL(location.href);
  const swim=url.hash==='#bacteria'&&url.searchParams.get('view')==='swim';
  const reuse=type==='bacteria'&&tool==='observe'&&model&&(swim||swimDialog.open)&&url.hash==='#bacteria';
  currentAddress=address;
  if(!swim&&swimDialog.open)stopSwimming();
  if(!reuse){
   try{await start();}catch(err){console.error(err);showError();return;}
  }
  if(token!==routeToken)return;
  if(swim&&type==='bacteria'){
   document.title='見える3D細胞｜細菌の遊泳｜見える生物学';
   await showSwimming(token);
  }else if(reuse){
   document.title='見える3D細胞｜'+names.bacteria+'｜見える生物学';
   $('swimLink').focus({preventScroll:true});
  }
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
 // Direct links open the corresponding model or its isolated structure.
 async function start(){
  if(!await loadCell(location.hash.slice(1)||'animal'))return;
  const params=new URLSearchParams(location.search),view=params.get('view');
  if(type==='yeast'&&['nuc','bud','scar'].includes(view)){
   observePart(view,false,false);
  }else if(model.helix&&(view==='helix'||view==='plasmid')){
   observePart(view==='helix'?'dna':'plasmid',view==='helix',false);
  }else if(['botany','microbes','cells','pair'].includes(view)){
   const a=params.get('left'),b=params.get('right');
   if(view==='pair'&&a!==b&&Object.hasOwn(names,a)&&Object.hasOwn(names,b))pair=[a,b];
   await changeTool('compare',view);
  }
 }
 resize();
 const initialView=openLocation();
 // Only the lesson's model keys, UI values and selected parts are shareable.
 // Retain the original URL router so links without a snapshot still work.
 const whole=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
 const flags=(...values)=>values.every(v=>typeof v==='boolean');
 const validCell=k=>typeof k==='string'&&Object.hasOwn(names,k);
 function validState(a){
  if(!Array.isArray(a))return false;
  const [cell,kind,g,labels,rate,reverse,ruler,sizeA,sizeB,...args]=a;
  if(!validCell(cell)||cell!==(location.hash.slice(1)||'animal')||
     !['positive','negative'].includes(g)||!whole(labels,0,2)||!whole(rate,5,90)||
     !flags(reverse,ruler)||!whole(sizeA,0,$('sizeA').length-1)||!whole(sizeB,0,$('sizeB').length-1))return false;
  if(kind==='swim'){
   const [motion,angle,speed,highlight,ms]=args;
   return cell==='bacteria'&&new URLSearchParams(location.search).get('view')==='swim'&&
    args.length===5&&['still','run','turn'].includes(motion)&&['oblique','side','rear'].includes(angle)&&
    [.25,.5,1].includes(speed)&&flags(highlight)&&whole(ms,0,60000);
  }
  if(kind==='botany'||kind==='microbes')return args.length===1&&whole(args[0],0,kind==='botany'?3:5);
  if(kind==='pair'||kind==='cells'){
   const [left,right,scale,question,reveal]=args;
   return args.length===5&&validCell(left)&&validCell(right)&&left!==right&&
    ['fit','real'].includes(scale)&&flags(reveal)&&
    whole(question,0,(kind==='pair'?comparisonFor([left,right],names):questions).length-1);
  }
  const [surface,key,alone,joined,group,opacity,sap,mask,pattern,count,flag,pilus,conj]=args;
  const dnaScope=alone&&(['bacteria','arch'].includes(cell)&&key==='dna'||cell==='bacteria'&&key==='plasmid');
  return kind==='observe'&&(args.length===13||(cell==='plant'||dnaScope)&&args.length===14&&flags(args[13]))&&['cut','outer','clear'].includes(surface)&&
   typeof key==='string'&&/^[a-zA-Z0-9_-]{0,40}$/.test(key)&&flags(alone,joined,group,conj)&&
   (!alone||!!key)&&(!joined||(alone&&['animal','plant'].includes(cell)&&['nuc','rer','ser'].includes(key)))&&
   (!group||(cell==='bacteria'&&alone&&key==='flag'))&&whole(opacity,0,100)&&whole(sap,0,100)&&
   whole(mask,0,(1<<Object.keys(layers[cell]).length)-1)&&
   ['distributed','polar','bipolar'].includes(pattern)&&whole(count,pattern==='bipolar'?2:1,6)&&
   whole(flag,6,20)&&whole(pilus,6,20);
 }
 function capture(){
  const base=[type,swimDialog.open?'swim':tool==='compare'?collection:tool,gram,labelMode,
   +$('speed').value,direction<0,$('ruler').open,$('sizeA').selectedIndex,$('sizeB').selectedIndex];
  if(swimDialog.open&&swimming)return [...base,...swimming.capture()];
  if(tool==='compare'){
   if(variety)return [...base,Number($('specimens').querySelector('[aria-pressed=true]').dataset.item)];
   return [...base,...pair,ratio,comparison,!$('answer').hidden];
  }
  const hidden=Object.keys(layers[type]).reduce((v,id,i)=>$(id)?.checked===false?v|(1<<i):v,0);
  return [...base,mode,selected||'',isolated,linked,allFlagella,+$('opacity').value,+$('sapAlpha').value,
   hidden,hairSettings.flagPattern,hairSettings.flagCount,Math.round(hairSettings.flagLength*10),
   Math.round(hairSettings.piliLength*10),hairSettings.conjugative,...(young||helixZoom||bothPlasmids?[true]:[])];
 }
 async function applyShared(a,token){
  await initialView;
  const [cell,kind,g,labels,rate,reverse,ruler,sizeA,sizeB,...args]=a;
  if(!model||token!==routeToken||cell!==type)return false;
  if(kind==='swim'){
   if(!swimDialog.open||!swimming)return false;
   swimming.restore(args);
   return true;
  }
  if(swimDialog.open)return false;
  const gramChanged=gram!==g;
  gram=g;
  if(kind==='observe'&&cell==='bacteria'){
   const [pattern,count,flag,pilus,conj]=args.slice(8);
   $('flagPattern').value=pattern;
   $('flagPattern').querySelector('option[value="bipolar"]').disabled=count<2;
   $('conjugative').checked=conj;
   for(const [key,value] of [['flagCount',count],['flagLength',flag],['piliLength',pilus]]){
    $(key).value=value;$(key).oninput();
   }
   hairSettings={flagPattern:pattern,flagCount:count,flagLength:flag/10,piliLength:pilus/10,conjugative:conj};
  }
  if(cell==='bacteria'&&(gramChanged||kind==='observe')){
   if(!await loadCell(cell)||token!==routeToken)return false;
  }
  if(kind==='observe'){
   const [surface,key,alone,joined,group,opacity,sap,mask]=args;
   if(key&&!part(key))return false;
   if(tool!=='observe')await changeTool('observe');
   if(token!==routeToken||tool!=='observe')return false;
   young=cell==='plant'&&!!model.blender&&!!args[13];
   helixZoom=key==='dna'&&!!model.helix&&!!args[13];
   bothPlasmids=key==='plasmid'&&!!model.helix&&!!args[13];
   mode=surface;selected=key||null;isolated=alone;linked=joined;allFlagella=group;
   $('opacity').value=opacity;$('opval').textContent=opacity+'%';
   $('sapAlpha').value=sap;$('sapValue').textContent=sap+'%';
   Object.keys(layers[type]).forEach((id,i)=>{if($(id))$(id).checked=!(mask&(1<<i))});
   resetAngles();refresh();fit();
  }else{
   const dual=kind==='pair'||kind==='cells';
   const rebuild=tool!=='compare'||collection!==kind||gramChanged||
    (kind==='pair'&&(pair[0]!==args[0]||pair[1]!==args[1]));
   if(dual)pair=args.slice(0,2);
   if(rebuild)await changeTool('compare',kind);
   if(token!==routeToken||tool!=='compare'||collection!==kind)return false;
   if(dual){
    setRatio(args[2]);compare(args[3]);
    if(args[4])$('revealCompare').onclick();
   }else $('specimens').children[args[0]]?.click();
  }
  labelMode=labels;direction=reverse?-1:1;
  $('speed').value=rate;pressed($('reverse'),reverse);setSpin(false);
  $('sizeA').selectedIndex=sizeA;$('sizeB').selectedIndex=sizeB;
  $('ruler').open=ruler;$('sizeA').onchange();
  makeLabels();requestRender();
  return true;
 }
 window.MieruLesson={
  capture,
  restore(a){
   if(!validState(a))return false;
   return applyShared(a.slice(),routeToken).catch(err=>{console.error(err);return false;});
  }
 };
}
if(window.THREE)init();else window.addEventListener('load',init,{once:true});
