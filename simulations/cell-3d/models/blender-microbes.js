// Blender cutaways and their selectable parts, in the same units as study.js.
import {decode} from './decode.js?v=4';
import {lighting} from './blender.js?v=2';

const specs={
 yeast:{
  offset:1.05,unit:5/8.30,initial:[.835,.070],
  angles:{mito:[.315,.087],nuc:[.32,.07],rib:[.18,.12],er:[.48,.08],bud:[.87,.05],scar:[1.38,.03]},
  anchors:{
   wall:[-3.94,-.46,.448],mem:[-3.73,.24,.447],bud:[5.70,3.46,.448],scar:[.040,-3.549,-.671],
   nuc:[-1.38,.21,.27],vac:[1.69,.03,.22],mito:[-.30,-2.40,.29],er:[-.09,-.66,.43],
   gol:[-2.063,1.581,.417],rib:[-.137,2.665,.281],cyto:[-2.39,.26,-.46],perox:[1.06,-1.62,.38]
  },
  details:{
   nuc:[
    ['核小体',[-1.875,.442,.64],'783999'],['核膜',[-1.31,-.76,.71],'9469c8 c29ae4 e0b8f6 8052ad b37adb'],
    ['染色質',[-1.086,-.175,.518],'9349b9 7141ac aa5ec6 a079d2 9c429f'],['核膜孔',[-.87,-.672,.618],'673a98 e6bcf6 4f2a83']
   ],
   mito:[
    ['芽に伸びる部分',[5.26,2.28,.24]],['枝分かれ',[3.60,1.885,.264]],
    ['外膜',[-3.13,.20,.233],'ee6b2e ff8736'],['クリステ',[-.186,-2.377,.331],'ffca4c f9a132'],
    ['ミトコンドリアDNA',[-.774,-2.487,.309],'953487']
   ],
   er:[['付着リボソーム',[-.344,-.124,.69],'513079 55c7c9'],['芽へ続く小胞体',[4.788,3.285,.13],'319fae']],
   rib:[['大サブユニット',[-.169,2.623,.300],'62367f'],['小サブユニット',[-.112,2.64,.323],'55c7c9']],
   vac:[['母細胞の液胞',[1.69,.03,.22]],['芽の液胞',[4.98,1.84,.19]],['液胞膜',[1.756,.824,.411],'45b1cd 85dbec']],
   gol:[['ゴルジ体',[-2.06,1.58,.417],'cd7721 e98c1e f3a926 ffbf34 ffcf53'],['輸送小胞',[-2.473,1.677,.423],'ffbd43']],
   scar:[]
  }
 },
 arch:{
  offset:0,unit:6/5.865,initial:[.727,0,.127],angles:{layer:[.89,0,.135],rib:[.12,-.27],dna:[.42,.05],plasmid:[.21,.05]},
  anchors:{layer:[.35,-2.19,-.32],mem:[-2.65,0,.15],cyto:[-1.5,-.9,-.28],dna:[.608,.543,.503],plasmid:[1.632,-1.185,.123],rib:[-.35,1.555,-.039]},
  details:{
   layer:[['五量体',[.146,-1.198,.88],'d45399'],['六量体',[.739,-.796,.937],'b57bcf af77cc af7acc ab73c9']],
   rib:[['大サブユニット',[-.3565,1.5557,-.039],'6b3a94'],['小サブユニット',[-.3085,1.5378,-.0541],'32bdc9']],
   dna:[
    ['DNA鎖①',[1.328,.517,.285],'124dab 0b5fb5 1d77bf'],['DNA鎖②',[1.602,.17,.315],'1894dd 37ade1 34bde8'],
    ['塩基対',[1.494,-.2,.366],'96ddee']
   ],
   plasmid:[
    ['DNA鎖①',[1.274,-.916,.224],'ea550e'],['DNA鎖②',[1.684,-.831,.162],'ffac1a'],
    ['塩基対',[1.632,-1.185,.123],'ffd576']
   ]
  }
 },
 bacteria:{
  offset:2.27,unit:6.66/6.44,initial:[.49,0,.207],
  angles:{flag:[.36,.035,.06],motor:[.25,.02],rib:[.18,-.05],dna:[.34,.02],plasmid:[.21,.02],pg:[.13,.02],outer:[.51,.08]},
  anchors:{
   pg:[-2.42,-1.176,.18],outer:[-2.9,-.90,.18],mem:[-.57,1.31,.18],peri:[1.36,-1.536,.155],
   flag:[4.943,1.761,-.201],motor:[-1.18,-1.35,.108],pili:[-3.077,1.51,.055],
   plasmid:[1.942,-.886,.182],dna:[1.844,-.025,.669],rib:[-.377,.99,-.022],cyto:[.7,.9,-.4]
  },
  details:{
   rib:[['50S',[-.377,.99,-.022],'6b3a94'],['30S',[-.341,1.025,-.047],'32bdc9']],
   dna:[
    ['DNA鎖①',[-1.965,.384,.200],'0b5fb5'],['DNA鎖②',[-1.450,.413,.392],'34bde8'],
    ['塩基対',[-1.456,.074,.525],'96ddee']
   ],
   plasmid:[
    ['DNA鎖①',[1.640,-.568,.160],'ea550e'],['DNA鎖②',[2.011,-.549,.185],'ffac1a'],
    ['塩基対',[1.942,-.886,.182],'ffd576']
   ],
   flag:[['基部体',[-1.18,-1.36,.108],'764db3 925acc 36608c 39916c d74257'],['フック',[-1.15,-1.982,.15],'e6a332'],['鞭毛繊維',[4.827,-2.305,.139],'159884']],
   motor:[['回転子',[-1.18,-1.231,.16],'764db3 925acc'],['固定子',[-1.03,-1.34,.11],'d74257'],['軸',[-1.18,-1.76,.14],'36608c']]
  }
 }
};

function partName(k){
 if(k.startsWith('rib'))return 'rib';
 if(k==='plasmidAlt')return 'plasmid';
 if(/^motor|^flag/.test(k))return k.replace(/\d+$/,'');
 return ({rimWall:'wall',topWall:'wall',rimBud:'bud',topBud:'bud',rimMem:'mem',topMem:'mem',topLayer:'layer'})[k]||k;
}
const shell=id=>['wall','mem','layer','bud'].includes(id);
const rodShell=id=>['outer','pg','mem','peri'].includes(id);
function createMesh(T,geom,tint){
 const mat=new T.MeshBasicMaterial({color:'#'+tint,side:T.DoubleSide});
 mat.onBeforeCompile=lighting;
 return new T.Mesh(geom,mat);
}

// Retain the functional surface model (including porin channels and the
// peptidoglycan mesh), and use its adjustable filaments for custom settings.
function addRodParts(group,reference,flagControl,piliControl){
 for(const part of [...reference.children]){
  const id=part.userData.partId;
  const closed=rodShell(id)||id==='pili'&&!piliControl;
  if(!closed&&id!=='capsule'&&id!=='sexPilus'&&!(flagControl&&['motor','flag'].includes(id))&&!(piliControl&&id==='pili'))continue;
  part.traverse(o=>{
   if(!o.isMesh)return;
   o.userData.closedSurface=closed;
   if(id==='capsule')o.material.opacity=.17;
  });
  group.add(part);
 }
}

export async function loadMicrobe(key,legacy){
 const spec=specs[key],rod=key==='bacteria';
 const {meshes,positions,normals,ao,indices}=await decode(key);
 const toUnits=a=>a.map(n=>n*spec.unit);
 for(let i=0;i<positions.length;i++){
  positions[i]=(positions[i]+(i%3===0?spec.offset:0))*spec.unit;
 }
 // The source models remain the single source of the atlas links and copy.
 let metadata;
 return (T,gram='negative',options={})=>{
  // Use the same chromosome, plasmids and ribosomes inside both rod envelopes.
  const positive=rod&&gram==='positive';
  const useMesh=id=>!positive||['dna','plasmid','rib'].includes(id);
  const customFlag=rod&&((options.flagPattern||'distributed')!=='distributed'||(options.flagLength??1)!==1);
  const customPili=rod&&(options.piliLength??1)!==1;
  const count=options.flagCount??6;
  let source;
  if(rod)source=legacy(T,gram,options);
  else if(!metadata){
   const {parts,note}=legacy(T);
   metadata={parts,note};
  }
  const {parts:rows,note}=source||metadata;
  const parts=rows.map(p=>{
   const anchor=(!useMesh(p.id)||customFlag&&['flag','motor'].includes(p.id)||customPili&&p.id==='pili')?null:spec.anchors[p.id];
   return {...p,anchor:anchor?toUnits(p.id==='flag'&&count===1?[4.827,-2.305,.139]:anchor):p.anchor};
  });
  if(key==='yeast'){
   // Preserve the existing part numbers, appending the scar after the peroxisome.
   parts.splice(parts.findIndex(p=>p.id==='scar'),0,{id:'perox',name:'ペルオキシソーム',color:'#c98448',description:'脂肪酸の分解などを行う細胞小器官です。',anchor:toUnits(spec.anchors.perox),noDetail:true});
   parts.find(p=>p.id==='mito').description='呼吸に関わる二重膜の細胞小器官です。枝分かれした管が母細胞から芽へと続きます。内部が見えるように4か所を開き、内膜のひだ（クリステ）を示しています。';
  }
  if(key==='arch'){
   parts.push({id:'plasmid',name:'プラスミド',color:'#ea6717',anchor:toUnits(spec.anchors.plasmid),noDetail:true});
  }
  if(key==='arch'||rod){
   const dna=parts.find(p=>p.id==='dna'),plasmid=parts.find(p=>p.id==='plasmid');
   dna.description=(rod?'核膜のない領域に、1分子の環状の染色体DNAが折り畳まれた例です。紫の粒はDNAに結合するタンパク質です。複数の染色体や線状の染色体をもつ細菌もいます。':dna.description)+
    '青と水色の2本の鎖が二重らせんをつくり、間の棒が塩基対を示します。らせんは拡大して示しています。';
   plasmid.description='染色体とは別に複製されるDNAです。ここでは橙色と黄色の2本の鎖が二重らせんをつくり、環状に閉じた例を示しています。'+
    (rod?'プラスミドをもたない細菌もいます。':'プラスミドをもたない古細菌もいます。')+'らせんの太さや巻き数は模式的です。';
  }
  const details={};
  for(const [id,labels] of Object.entries(spec.details)){
   if(!useMesh(id)||customFlag&&(id==='motor'||id==='flag'))continue;
   details[id]=labels.map(([name,point,palette])=>({
    name,anchor:toUnits(point),colors:palette?palette.split(' '):[],hue:palette?'#'+palette.slice(0,6):'#18806d'
   }));
  }
  // The mother and bud share a continuous cell wall and the same material.
  // Identify them by their mesh regions when the wall is shown in isolation.
  if(key==='yeast'){
   details.bud=['bud','scar'].map(id=>{
    const p=parts.find(row=>row.id===id);
    return {name:p.name,anchor:p.anchor,region:id,hue:p.color,colors:[]};
   });
  }
  const group=positive?source.group:new T.Group();
  if(positive){
   for(const o of [...group.children])if(useMesh(o.userData.partId))group.remove(o);
  }
  group.userData.blender=true;
  function visible(u,mode){
   const k=u.art,id=u.partId;
   if(rod){
    if(rodShell(id)||id==='pili')return mode==='cut';
    if(['flag','motor'].includes(id))return true;
   }
   if(k.startsWith('top'))return mode!=='cut';
   if(k.startsWith('rim'))return mode==='cut';
   if(mode==='outer')return shell(id)||id==='scar';
   if(mode==='clear'&&id==='cyto')return false;
   return true;
  }
  function includes(u,selected,linked,young,allFlagella,bothPlasmids){
   if(rod&&rodShell(selected)||rod&&selected==='pili')return false;
   // Keep both bacterial rings in the cell, and frame a single ring in isolation.
   if(selected==='plasmid')return u.art==='plasmid'||bothPlasmids&&u.art==='plasmidAlt';
   if(selected==='rib')return u.art==='ribSample';
   if(selected==='flag'||selected==='motor'){
    return (u.partId===selected||selected==='flag'&&u.partId==='motor')&&
     (selected==='flag'&&allFlagella||u.art.endsWith('1'));
   }
   if(selected==='wall'||selected==='bud'){
    if(u.partId==='scar')return selected==='bud';
    return (u.partId==='bud'||u.partId==='wall')&&!u.art.startsWith('rim');
   }
   if(selected==='er'&&u.attached)return true;
   return selected===u.partId&&!u.art.startsWith('rim');
  }
  for(const [art,tint,a,n,t,l] of meshes){
   const id=partName(art);
   if(!useMesh(id))continue;
   if(rod&&(['motor','flag'].includes(id)&&(customFlag||Number(art.slice(-1))>count)||customPili&&id==='pili'))continue;
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(positions.subarray(3*a,3*(a+n)),3));
   geo.setAttribute('normal',new T.BufferAttribute(normals.subarray(3*a,3*(a+n)),3));
   geo.setAttribute('ambient',new T.BufferAttribute(ao.subarray(a,a+n),1));
   geo.setIndex(new T.BufferAttribute(indices.subarray(3*t,3*(t+l)),1));
   const o=createMesh(T,geo,tint);
   o.name=art+'-'+tint;
   o.userData={art,tint,partId:id,layer:id==='mem'?'shell':id==='motor'?'flag':id==='bud'?'wall':id,
    attached:art==='ribBound',surface:!rod&&shell(id),visible};
   group.add(o);
  }
  if(rod&&!positive)addRodParts(group,source.group,customFlag,customPili);
  // Match each close-up to three real points on an unobstructed turn of the helix.
  const helix=rod?{
   center:[.493,-.671,.189],angles:[0,.8,.658],
   pins:[[.441,-.636,.241],[.632,-.673,.124],[.533,-.662,.162]]
  }:key==='arch'?{
   center:[-1.322,-.342,.052],angles:[-.4,-.4,.8485],
   pins:[[-1.237,-.388,.117],[-1.373,-.303,.021],[-1.304,-.349,.064]]
  }:null;
  if(helix){
   helix.center=toUnits(helix.center);
   helix.labels=details.dna.map((pin,i)=>({...pin,anchor:toUnits(helix.pins[i])}));
  }
  return {group,parts,blender:true,microbe:true,positive,helix,details,includes,angles:spec.angles,initial:spec.initial,note};
 };
}
