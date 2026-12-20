import {buildAnimal} from './models/animal.js?v=atlas26c';
import {buildPlant} from './models/plant.js';
import {buildBacteria} from './models/bacteria.js';
import {partId} from './geometry.js';
import {SoftwareRenderer} from './software.js';
import {buildDetail,details} from './detail.js?v=atlas26a';
import {processes,createMotion} from './motion.js?v=atlas26a';
import {drawSection} from './section.js?v=atlas26a';

const $=id=>document.getElementById(id), all=selector=>Array.from(document.querySelectorAll(selector));
const names={animal:'動物細胞',plant:'植物細胞',bacteria:'細菌細胞'};
const factories={animal:buildAnimal,plant:buildPlant,bacteria:buildBacteria};
const routes={nuc:['nuc','chromosome','chromatin','nucleosome','dna'],mito:['mito','crista','atp'],mem:['mem','bilayer','lipid']};
const routeFor=id=>({chrom:'nuc',pore:'nuc',nucleolus:'nuc',nuc:'nuc',mito:'mito',mem:'mem'})[id];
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
 if(!T){$('loading').textContent='模型を読み込めませんでした。ページを再読み込みしてください。';return;}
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
 let linked=false;
 let tool='observe',axis='z',route='nuc',level=0,process,animation,t=0,playing=false,chapter=-1,comparison=0,peers=[],extra=null;
 let width=840,height=510,zoom=1,span=10,spin=0,direction=1,pending=0,last=0,dead=false,tween=null;
 const center=V(),pan=V(),bounds=box(),pointers=new Map();
 let gesture=null,moved=false,callouts=[],painted=[];
 const part=id=>model.parts.find(p=>p.id===id);
 const defaultQ=()=>new T.Quaternion().setFromEuler(new T.Euler(-.11,.16,-.027));
 const requestRender=()=>{if(!pending&&!dead)pending=requestAnimationFrame(frame);};
 function frame(ts){
  pending=0;
  const dt=last?Math.min((ts-last)/1000,.35):0;last=ts;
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
  dispose(extra);extra=null;animation=null;
  for(const p of peers)dispose(p.pivot);peers=[];
  model.group.visible=true;
 }
 function prepare(root){
  root.updateMatrixWorld(true);const list=[];
  root.traverse(o=>{
   if(!o.isMesh)return;
   const base=o.material;
   o.material=base.clone();
   const shape=o.isInstancedMesh?o:o.geometry;
   if(!shape.boundingBox)shape.computeBoundingBox();
   const matrix=new T.Matrix4();
   for(let p=o;p&&p!==root;p=p.parent)matrix.premultiply(p.matrix);
   list.push({o,base,id:partId(o),bounds:shape.boundingBox.clone().applyMatrix4(matrix)});
  });return list;
 }
 const isRepresentative=(o,id)=>{
  const single={mito:'mitochondrion-3',rib:'ribosome-35'};
  if(type!=='animal'||!single[id])return true;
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
  const comparing=tool==='compare',question=questions[comparison];
  const highlight=comparing?(peerType==='bacteria'&&question[4]||question[3]):selected;
  const grouped=highlight==='nuc'?['nuc','nucleolus','chrom','pore']:[highlight];
  const focus=isolated||tool==='detail';
  for(const item of items){
   const {id,o,base}=item,u=o.userData,m=o.material;
   o.visible=!focus||belongs(item);
   if(tool==='observe'&&type==='animal'){
    if(u.envelope&&!$('shell').checked)o.visible=false;
    if(['mitoOuter','nucOuter'].includes(u.layer)&&!$(u.layer).checked)o.visible=false;
   }
   m.color.copy(base.color);if(m.emissive)m.emissive.copy(base.emissive);
   m.opacity=base.opacity;m.transparent=base.transparent;m.depthWrite=base.depthWrite;
   if(u.envelope&&mode==='clear'&&!focus){
    m.opacity=1-$('opacity').value/100;m.transparent=true;m.depthWrite=false;
   }
   if(tool==='motion'){
    m.color.lerp(new T.Color(0xf2edeb),u.envelope?.22:.40);
   }else if(highlight&&!focus){
    if(grouped.includes(id)){
     m.emissive?.setHex(0x291c08);m.color.multiplyScalar(1.16);
     if(!u.envelope){m.opacity=1;m.transparent=false;m.depthWrite=true;}
    }else{
     m.color.lerp(new T.Color(0xd6dfdc),.68);
     if(!u.envelope){m.opacity*=.22;m.transparent=true;m.depthWrite=false;}
    }
   }
   if(id==='cyto'&&type==='animal'&&selected==='cyto'){m.opacity=.45;m.transparent=true;m.depthWrite=false;}
   const clip=tool==='slice'||(u.shellCut&&mode==='cut'&&(!focus||selected==='nuc'||linked));
   if(!!m.clippingPlanes?.length!==!!clip)m.needsUpdate=true;
   m.clippingPlanes=clip?[plane]:[];
  }
 }
 function apply(){
  if(tool==='compare')for(const p of peers)style(p.list,p.plane,p.type);
  else if(model.group.visible)style(meshes,clipPlane,type);
  requestRender();
 }
 function loadCell(key){
  if(!Object.hasOwn(factories,key))key='animal';
  if(model){removeExtra();dispose(model.group);}
  type=key;model=factories[type](T);meshes=prepare(model.group);turntable.add(model.group);
  choose('cell',type);
  for(const b of all('button[data-cell]')){
   const active=b.dataset.cell===type;
   b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;
  }
  $('stage').dataset.cell=type;
  $('stage').dataset.triangles=String(meshes.reduce((n,{o})=>n+((o.geometry.index?.count||o.geometry.attributes.position.count)/3)*(o.isInstancedMesh?o.count:1),0));
  document.title=names[type]+'｜見える3D細胞｜見える生物学';
  $('parts').innerHTML=model.parts.map((p,i)=>'<button class="part-button '+(p.name.length>=9?'long':'')+'" data-part="'+p.id+'" style="--part:'+p.color+'"><b>'+(i+1)+'</b><span>'+p.name+'</span></button>').join('');
  listen('part',select);$('atlasTop').href='../cell.html#'+type;
  $('layers').hidden=type!=='animal';
  for(const x of ['shell','nucOuter','mitoOuter'])$(x).checked=true;
  for(const id of ['slice','motion','detail'])document.querySelector('button[data-tool="'+id+'"]').hidden=type!=='animal';
  $('loading').hidden=true;changeTool('observe');
 }
 function setSpin(value){
  spin=value;pressed($('spin'),spin);$('spinControls').hidden=!spin;requestRender();
 }
 function changeTool(value){
  setSpin(false);setPlay(false);removeExtra();tool=value;linked=false;isolated=false;selected=null;mode='cut';
  localPlane.set(V(0,0,-1),.25);turntable.quaternion.copy(defaultQ());
  choose('tool',tool);$('explorer').dataset.tool=tool;
  for(const id of ['observe','detail','motion','slice','compare'])$(id).hidden=id!==tool;
  $('modes').hidden=tool!=='observe';$('playbar').hidden=tool!=='motion';
  $('labelsToggle').hidden=['motion','slice'].includes(tool);
  $('opacityRow').hidden=true;
  if(tool==='detail'){showDetail(0);return;}
  if(tool==='motion'){showProcess(0);return;}
  if(tool==='compare')setupCompare();
  if(tool==='slice'){axis='z';$('offset').value=0;setAxis(axis);}
  refresh();fit();
 }
 function info(){
  const p=part(selected);
  $('linked').hidden=type!=='animal'||!['nuc','rer','ser'].includes(selected)||linked;
  $('partName').textContent=linked?'核膜から小胞体へ':p?.name||'どこを観察する？';
  $('partDescription').textContent=linked?'核膜の外膜が粗面小胞体に続き、さらに管状の滑面小胞体へとつながります。回転して、膜のつながりとリボソームの分布をたどりましょう。':p?.description||'模型や下の名前を選ぶと、その構造を強調して、形や働きを確認できます。';
  $('isolate').hidden=!p;$('isolate').textContent=isolated?'全体を見る':'取り出して観察';
  pressed($('isolate'),isolated);
  $('isolate').setAttribute('aria-label',isolated?'細胞全体を見る':'この部位だけを見る');
  $('clearSelection').hidden=!p;$('more').hidden=!(type==='animal'&&routeFor(selected));
  $('detailLink').hidden=!p||!!p.noDetail;
  if(p)$('detailLink').href='../cell.html#'+type+'/'+(p.detailKey||p.id);
  choose('part',selected);choose('mode',mode);
  $('opacityRow').hidden=mode!=='clear'||isolated;
 }
 function refresh(){
  if(tool==='observe')info();
  const title={observe:names[type],slice:'動物細胞',detail:details[level===-1?'network':routes[route][level]]?.name||part(selected)?.name,motion:process?.name,compare:'3種類の細胞'}[tool];
  $('cellName').textContent=title;
  $('stageBadge').textContent={observe:linked?'核と小胞体':isolated?part(selected)?.name:{cut:'内部',outer:'外形',clear:'透過'}[mode],slice:'断面',compare:'比較'}[tool]||'';
  $('stageBadge').hidden=!$('stageBadge').textContent;
  Object.assign($('stage').dataset,{mode,selected:selected||'',isolated:String(isolated)});
  canvas.setAttribute('aria-label',title+'の3D模型。ドラッグまたは矢印キーで回転できます。');
  const scaled=type==='animal'&&['observe','slice','detail'].includes(tool);
  $('modelNote').textContent='学習用の模式模型です。色・個数・配置・大きさの比率を調整し、一部を開いて示しています。'+(scaled?'縮尺は細胞の長径を約20 µmと仮定した目安です。分子の模型には個別の概算値を用いています。':'')+(software?' この端末では簡易描画を使用しています。':'');
  apply();makeLabels();
 }
 function select(id){
  if(tool!=='observe'||!part(id))return;
  selected=selected===id&&!isolated?null:id;
  linked=false;
  if(selected&&mode==='outer'&&!['mem','pg','wall','flag','pili'].includes(id))mode='cut';
  if(selected==='mem')$('shell').checked=true;
  refresh();if(isolated)fit(true,true);
 }
 function resetAngles(){
  turntable.quaternion.copy(['observe','compare'].includes(tool)?defaultQ():new T.Quaternion());
 }
 function fit(reset=true,animate=false){
  const prev=center.clone(),old=span/zoom;
  bounds.makeEmpty();
  if(tool==='motion'){
   const r=process.id==='secretion'?5.9:5;bounds.set(V(-r,-3.35,-2),V(r,3.35,2));
   if(model.group.visible)bounds.expandByPoint(V(0,-3.6,0)).expandByPoint(V(0,3.6,0));
  }else if(tool==='compare'){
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
  if(tool==='compare')span=2;
  if(reset){zoom=1;pan.set(0,0,0);}
  tween=null;
  if(animate&&!software&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   tween={a:prev,b:center.clone(),from:old,to:span,time:performance.now()};
  }
  requestRender();
 }
 // Share the clipping plane between the volume and the orthographic section.
 function cut(){
  const yaw=$('yaw').value*Math.PI/180,pitch=$('pitch').value*Math.PI/180;
  const n={x:V(-1,0,0),y:V(0,-1,0),z:V(0,0,-1),free:V(-Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))}[axis];
  const offset=Number($('offset').value);
  localPlane.set(n,offset/100*Math.hypot(5*n.x,3.44*n.y,2.18*n.z));
  $('offsetVal').textContent=offset?(offset>0?'+':'')+offset+'%':'中央';
  drawSection(T,$('section'),model,localPlane);requestRender();
 }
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
  const keys=routes[route],key=i===-1?'network':keys[i],data=details[key]||part(key);
  isolated=!i;selected=i?null:key;
  resetAngles();
  if(i){
   const item=buildDetail(T,key);extra=item.group;extra.userData.labels=item.labels;
   model.group.visible=false;turntable.add(extra);
  }
  mark('routes',Object.keys(routes).indexOf(route));
  controls('steps',keys.map((k,j)=>'<small>0'+(j+1)+'</small>'+(details[k]||part(k)).name),showDetail);
  mark('steps',level);$('detailName').textContent=data.name;$('detailText').textContent=data.description;
  $('network').hidden=route!=='mito'||level===-1;
  $('related').hidden=route==='mito';
  $('related').href=route==='mem'?'../membrane/3d.html':'../dna-atlas/';
  refresh();fit(true,!i);
  if(i&&!software&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
   tween={a:center.clone(),b:center.clone(),from:span*1.46,to:span,time:performance.now()};
 }
 function seek(x){
  t=clamp(x,0,1);animation.update(t);$('progress').value=Math.round(t*1000);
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
  controls('chapters',process.steps.map((s,i)=>'<small>0'+(i+1)+'</small>'+s.title),j=>{seek(process.steps[j].at);setPlay(false);});
  seek(0);setPlay(false);refresh();fit();
 }
 function setupCompare(){
  model.group.visible=false;comparison=0;
  peers=Object.keys(factories).map(key=>{
   const data=factories[key](T),pivot=new T.Group(),list=prepare(data.group);
   const bb=new T.Box3().setFromObject(data.group);
   const size=bb.getSize(V());bb.getCenter(data.group.position).negate();
   pivot.add(data.group);scene.add(pivot);
   return {type:key,pivot,group:data.group,list,plane:new T.Plane(),size,pos:V()};
  });
  compare(0);
 }
 function layoutCompare(){
  const a=width/height,wide=a>1.78;
  const maxH=2-216/height;
  peers.forEach((p,i)=>{
   const w=(wide?2*a/3:i===2?1.5*a:a)*.94,h=wide?maxH:i===2?maxH*.37:maxH*.63;
   p.pos.set(wide?(i-1)*a*2/3:i===2?0:(i-.5)*a,wide?-.04:i===2?-.42:.235,0);
   p.pivot.scale.setScalar(Math.min(w/p.size.x,h/p.size.y));
  });
 }
 function compare(i){
  comparison=i;mark('comparisons',i);$('question').textContent=questions[i][1];$('answer').textContent=questions[i][2];apply();
 }
 function labelList(){
  if(!labelMode||['slice','motion'].includes(tool))return [];
  if(tool==='compare')return peers.map(p=>({name:names[p.type],peer:p}));
  if(extra)return extra.userData.labels;
  if(isolated){
   if(linked)return model.parts.filter(p=>['nuc','rer','ser'].includes(p.id));
   if(type==='animal'&&selected==='nuc')return model.parts.filter(p=>['pore','chrom','nucleolus'].includes(p.id));
   if(type==='animal'&&selected==='mito'){
    const mito=model.group.getObjectByName('mitochondrion-3');
    return [['クリステ',[.3,0,.02]],['環状DNA',[0,.09,.17]],['マトリックス',[-.42,.23,-.18]],['外膜',[.64,.79,0]]]
     .filter(([n])=>n!=='外膜'||tool==='detail'||$('mitoOuter').checked)
     .map(([name,a])=>({name,anchor:V(...a).applyMatrix4(mito.matrix).toArray()}));
   }
   if(type==='animal'&&selected==='gol')return [{name:'シス面',anchor:[2.02,0,.25]},{name:'トランス面',anchor:[2.98,0,.25]}];
   return [];
  }
  const ids={animal:['mem','nuc','rer','mito','gol','ser'],plant:['wall','vac','nuc','chl','mito','gol'],bacteria:['pg','pili','dna','plasmid','flag']}[type];
  const visible=p=>!(p.id==='mem'&&type==='animal'&&!$('shell').checked)&&(mode!=='outer'||['mem','pg','wall','pili','flag'].includes(p.id));
  return model.parts.filter(p=>visible(p)&&(labelMode===2||(selected?p.id===selected:ids.includes(p.id)&&!(width<530&&['mem','rer'].includes(p.id)))));
 }
 function makeLabels(){
  const number=labelMode===2&&!extra&&!isolated;
  $('labelsToggle').querySelector('span').textContent=labelMode===0?'非表示':number&&tool==='observe'?'番号':'名称';
  $('labelsToggle').setAttribute('aria-label','ラベルを切り替える');
  callouts=labelList().map(p=>{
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
   place(c,c.x,Math.max(60,c.y-c.peer.size.y*c.peer.pivot.scale.y*height*zoom/4-18));
  }else if(c.num){
   let y=c.y;
   for(let k=0;k<6&&painted.some(p=>Math.hypot(p.l-c.x,p.top-y)<(small?23:29));k++)y+=small?23:29;
   place(c,clamp(c.x,15,width-15),clamp(y,54,height-54),y!==c.y);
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
  const nm=extra?details[routes[route][level]]?.nmPerUnit:isolated?null:2000;
  const el=$('scale');el.hidden=!nm||type!=='animal'||!['observe','slice','detail'].includes(tool);
  if(el.hidden)return;
  const perPixel=nm*camera.top*2/height;
  const target=perPixel*Math.min(110,width*.25),pow=10**Math.floor(Math.log10(target)),length=pow*(target/pow>=5?5:target/pow>=2?2:1);
  el.style.width=length/perPixel+'px';el.textContent='約'+(length>=1000?(length/1000)+' µm':+length.toPrecision(2)+' nm');
 }
 function render(){
  if(!model||!width||!height)return;
  model.group.position.copy(center).negate();turntable.position.copy(pan);
  if(extra)extra.position.copy(model.group.position);
  turntable.updateMatrixWorld(true);clipPlane.copy(localPlane).applyMatrix4(model.group.matrixWorld);
  for(const peer of peers){
   peer.pivot.quaternion.copy(turntable.quaternion);peer.pivot.position.copy(peer.pos).add(pan);
   peer.pivot.updateMatrixWorld(true);peer.plane.copy(localPlane).applyMatrix4(peer.group.matrixWorld);
  }
  let needed=span;
  if(!tween&&tool!=='compare'){
   const sz=bounds.getSize(V()),r=new T.Matrix4().makeRotationFromQuaternion(turntable.quaternion).elements;
   const extent=i=>Math.abs(r[i])*sz.x+Math.abs(r[i+4])*sz.y+Math.abs(r[i+8])*sz.z;
   needed=Math.max(span,extent(0)*1.04*height/width,extent(1)*1.09);
  }
  const half=needed/zoom/2;
  camera.left=-half*width/height;camera.right=-camera.left;camera.top=half;camera.bottom=-half;
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  renderer.render(scene,camera);positionLabels();scaleBar();
  $('stage').dataset.orientation=turntable.quaternion.toArray().map(n=>n.toFixed(3)).join(',');
  $('stage').dataset.zoom=zoom.toFixed(2);
 }
 function resize(){
  const rect=$('stage').getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  width=rect.width;height=rect.height;renderer.setSize(width,height,false);if(model)fit(false);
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
  const targets=meshes.filter(({o,id})=>o.visible&&id&&!o.userData.skipPick&&(id!=='cyto'||isolated)&&(!o.userData.envelope||mode==='outer'||isolated)).map(item=>item.o);
  const hit=ray.intersectObjects(targets,false).find(h=>!h.object.material.clippingPlanes?.length||clipPlane.distanceToPoint(h.point)>=-.001);
  if(hit)select(partId(hit.object));
 }
 canvas.addEventListener('pointerdown',e=>{if(e.button>0)return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});gesture={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};moved=false;canvas.classList.add('dragging');});
 canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId),all=[...pointers.values()];pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(Math.hypot(e.clientX-gesture.startX,e.clientY-gesture.startY)>5)moved=true;
  if(pointers.size===1&&e.shiftKey){pan.x+=(e.clientX-old.x)*camera.top*2/height;pan.y-=(e.clientY-old.y)*camera.top*2/height;requestRender();}else if(pointers.size===1)rotate(e.clientX-old.x,e.clientY-old.y);else{moved=true;const next=[...pointers.values()],a=Math.hypot(all[0].x-all[1].x,all[0].y-all[1].y),b=Math.hypot(next[0].x-next[1].x,next[0].y-next[1].y);if(a>1)zoom=clamp(zoom*b/a,.55,8);pan.x+=(e.clientX-old.x)*span/height/zoom*.5;pan.y-=(e.clientY-old.y)*span/height/zoom*.5;requestRender();}
 });
 const end=e=>{if(!pointers.has(e.pointerId))return;const click=!moved&&pointers.size===1;pointers.delete(e.pointerId);if(!pointers.size){canvas.classList.remove('dragging');gesture=null;}if(click&&e.type==='pointerup')pick(e.clientX,e.clientY);};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0012),.55,8);requestRender();},{passive:false});
 canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();rotate(e.key==='ArrowLeft'?-14:e.key==='ArrowRight'?14:0,e.key==='ArrowUp'?-14:e.key==='ArrowDown'?14:0);}if(e.key==='+'||e.key==='=')$('zoomIn').click();if(e.key==='-')$('zoomOut').click();if(e.key.toLowerCase()==='r')$('resetView').click();});
 listen('cell',key=>{
  if(location.hash==='#'+key)loadCell(key);
  else location.hash=key;
 });
 const tabs=all('button[data-cell]');
 tabs.forEach((b,i)=>b.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();const j=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowLeft'?2:1))%3;
  tabs[j].focus();tabs[j].click();
 }));
 listen('tool',changeTool);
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
  labelMode=tool==='observe'&&!isolated?(labelMode+1)%3:labelMode?0:1;makeLabels();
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
 $('more').onclick=()=>{route=routeFor(selected);changeTool('detail');};
 $('network').onclick=()=>showDetail(-1);
 $('backCell').onclick=()=>changeTool('observe');
 $('opacity').oninput=()=>{$('opval').textContent=$('opacity').value+'%';apply();};
 for(const id of ['shell','mitoOuter','nucOuter'])$(id).onchange=()=>{
  if(!$('shell').checked&&selected==='mem'){selected=null;isolated=false;fit();}
  refresh();
 };
 $('spin').onclick=()=>setSpin(!spin);
 $('reverse').onclick=()=>{direction*=-1;pressed($('reverse'),direction<0);};
 for(const id of ['offset','yaw','pitch'])$(id).oninput=cut;
 $('face').onclick=()=>{setSpin(false);face();};
 $('middle').onclick=()=>{$('offset').value=0;cut();};
 controls('routes',['核','ミトコンドリア','細胞膜'],i=>{route=Object.keys(routes)[i];showDetail(0);});
 controls('processes',processes.map(p=>p.name),showProcess);
 controls('comparisons',questions.map(a=>a[0]),compare);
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
 window.addEventListener('hashchange',()=>loadCell(location.hash.slice(1)));
 window.addEventListener('pagehide',()=>{dead=true;if(pending)cancelAnimationFrame(pending);pending=0;});
 window.addEventListener('pageshow',()=>{dead=false;last=0;requestRender();});
 resize();loadCell(location.hash.slice(1)||'animal');
}
if(window.THREE)init();else window.addEventListener('load',init,{once:true});
