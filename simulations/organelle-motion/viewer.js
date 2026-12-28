'use strict';
const $=id=>document.getElementById(id);
const catalog={
 mitochondria:{factory:window.makeMito,modes:[
 ['分裂と融合','くびれを追う','融合を阻害する','外膜と内膜は同時につながるだろうか。21秒付近から低速で見てみよう。',
 ['d9644d 外膜','eda045 内膜・クリステ','8039a6 ミトコンドリアDNA','008380 分裂に関わるDrp1']],
 ['呼吸とATP合成','反応を追う','','H⁺が内膜を越える向きは、電子伝達系とATP合成酵素でどう違うだろう。',
 ['03a8c6 H⁺（水素イオン）','ffcb00 電子','59a03b ATP']],
 ['形と移動','移動を追う','','小胞輸送と比べてみよう。運ばれるものが変わっても、共通して使われる構造は何だろう。',['e87555 ミトコンドリア','ee930b キネシン','17969b 微小管']]]},
 secretion:{factory:window.makeSecret,modes:[
 ['分泌の経路','タンパク質を追う','','「分泌」で一時停止してみよう。小胞の内側は膜の融合でどことつながる？　小胞の膜はどこに残る？',
 ['f48213 追うタンパク質','e63976 糖鎖の糖（丸）','315ad2 新たに付く糖（四角）','5c46a7 リボソーム','4896d7 粗面小胞体','2db5ad ゴルジ体']],
 ['構造と槽の成熟','追っている部分を拡大','','オレンジ色のタンパク質を包む槽を追おう。槽が成熟する向きと、酵素を運ぶ小胞が戻る向きはどう違う？',
 ['ff8010 分泌タンパク質','a06316 追っている槽の縁','5c46a7 リボソーム','55a8dd 粗面小胞体','197256 前半に働く酵素','6852ba 後半に働く酵素']],
 ['翻訳を拡大','鎖の先端を追う','','リボソームがmRNAを読み進めると、合成中の鎖は膜のどちら側に伸びていくだろう。',
 ['6656b7 リボソーム','225e73 mRNA','45c29e tRNA','f48b1c アミノ酸・鎖','4896d7 小胞体膜']]]},
 cytoskeleton:{factory:window.makeCyto,modes:[
 ['腸上皮細胞','','','微絨毛の中まで入り込む繊維はどれ？　頂端から基底側に向かって並ぶ繊維はどれ？',[]],
 ['線維芽細胞','','','腸上皮細胞と比べて微小管の向きや、アクチンの集まる場所はどう変わる？',[]],
 ['細胞の結合','','','接着結合とデスモソームでは、細胞の内側につながる繊維にどんな違いがある？',['dd4158 アクチンフィラメント','d8890c 中間径フィラメント','9b93d3 核（全体図）']],
 ['動き','','','',[]],['繊維の構造','','','',[]]]}
};
const lessons=window.organelleLessons||{};
Object.assign(catalog,lessons);
window.addStructureViews(catalog);
// Several cutaways share meshes with their animations.
// Keep their original numeric modes and select the new view on entry.
const stillViews={
 vacuole:{name:'液胞',...catalog.vacuole},
 plasmodesmata:{name:'原形質連絡',...catalog.plasmodesmata},
 centrosome:{name:'中心体',...catalog.centrosome},
 peroxisome:{name:'ペルオキシソーム',...catalog.peroxisome},
 nucleus:{name:'核・核小体',parts:['全体','核膜・核膜孔','核小体','粗面小胞体'],oblique:[.24,-.42,-.03],above:.48},
 'smooth-er':{name:'滑面小胞体',parts:['全体','管の網目','内腔','粗面との境目'],oblique:[.24,-.41,-.02],above:.53},
 lysosome:{name:'リソソーム',parts:['全体','膜・輸送体','分解酵素','H⁺ポンプ'],oblique:[.2,-.36,-.03],above:.52},
 mitochondria:{name:'ミトコンドリア',parts:['全体','二重膜','クリステ','DNA・リボソーム'],oblique:[-.26,-.48,-.035],above:.61},
 chloroplast:{name:'葉緑体',parts:['全体','二重膜','チラコイド','DNA・リボソーム'],oblique:[.26,-.48,-.035],above:Math.PI/2-.57},
 secretion:{name:'粗面小胞体・ゴルジ体',parts:['全体','粗面小胞体','ゴルジ体','輸送小胞'],oblique:[.23,-.45,-.03],above:.5},
 ribosome:{name:'リボソーム',parts:['全体','大 60S','小 40S','rRNA'],oblique:[.2,-.46,0],above:.5}
};
function addStillMode(entry,question,legend){
 entry.structureMode=entry.modes.length;
 entry.modes.push(['内部構造','','',question,legend])
}
addStillMode(catalog.secretion,'核膜から粗面小胞体の膜をたどってみよう。ゴルジ体の膜まで続いているだろうか。',
 ['9299cd 核','68ace0 粗面小胞体','5b489e リボソーム','94ccff 輸送小胞',
  '90d9b7 ゴルジ体のシス側','9084cf ゴルジ体のトランス側','96e3cd 分泌小胞','ff8211 タンパク質','ed356d 糖鎖','3050df 付加された糖']);
addStillMode(catalog.ribosome,'「大 60S」と「小 40S」を見比べよう。どちらのサブユニットにも含まれる物質は何だろう。',
 catalog.ribosome.modes[0][4]);
addStillMode(catalog.nucleus,'核小体と核全体を見比べよう。膜で囲まれているのはどちらだろう。',
 ['977ace 核膜の内膜','549ddd 外膜・粗面小胞体の膜','b0eaff 膜の間と小胞体の内腔','085f70 核膜孔','326bb0 DNA','c05794 核小体','53ce9f rRNA','6742ad リボソーム・タンパク質']);
addStillMode(catalog['smooth-er'],'網目のすき間と、管の中の空間を見分けよう。粗面小胞体の内腔につながるのはどちらだろう。',
 ['429acc 小胞体膜','9fe7f3 膜の切り口','23659e 内腔側の膜','7350a3 リボソーム']);
addStillMode(catalog.lysosome,'H⁺ポンプと分解酵素は、それぞれどこにあるだろう。膜にあるものと内側にあるものを探してみよう。',
 ['9256c9 リソソーム膜','009c68 分解酵素','fa8215 タンパク質・アミノ酸','e72d83 H⁺（水素イオン）','117f95 H⁺ポンプ','265ba9 アミノ酸の輸送体']);
// Keep existing bookmarks and allow direct links to individual observations.
const lessonRoutes={
 vacuole:['vacuole-turgor','vacuole-structure','vacuole-growth'],
 plasmodesmata:['plasmodesmata-transport','plasmodesmata-structure'],
 centrosome:['centrosome-microtubules','centrosome-spindle','centrosome-structure'],
 peroxisome:['peroxisome-oxidation','peroxisome-catalase','peroxisome-structure'],
 nucleus:['nucleus-envelope','nucleus-transcription','nucleus-nucleolus','nucleus-structure'],
 ribosome:['ribosome-rrna','ribosome-trna','ribosome-bond','ribosome-structure'],
 secretion:['secretion-pathway','secretion-structure','secretion-translation','secretion-overview'],
 'smooth-er':['smooth-er-network','smooth-er-lipids','smooth-er-metabolism','smooth-er-calcium','smooth-er-structure'],
 lysosome:['lysosome-digestion','lysosome-structure'],
 mitochondria:['mitochondria-division','mitochondria-respiration','mitochondria-network','mitochondria-structure'],
 chloroplast:['chloroplast-movement','chloroplast-photosynthesis','chloroplast-structure']
};
const motionInfo=[
 ['小胞輸送','キネシンを追う','ATP供給を止める','同じ微小管を使って、小胞が反対方向に進めるのはなぜだろう。',
 ['128794 微小管','f19a26 キネシン1と小胞','9474db ダイニンと小胞']],
 ['アクチン','ミオシンを追う','ATP供給を止める','長さが変わらなくても、フィラメントをつくる分子は入れ替わっているだろうか。',
 ['de525e アクチン','139588 ミオシンⅤと小胞','ffbc4e 加わる分子','b9608e 外れる分子']]];
function start(){
 const T=THREE, stage=$('stage'),canvas=$('model'),line=$('lines'),ctx=line.getContext('2d');
 let renderer,software=false;
 try{
  const config={alpha:true,antialias:true,powerPreference:'low-power',stencil:true};
  const context=canvas.getContext('webgl2',config)||canvas.getContext('webgl',config)||canvas.getContext('experimental-webgl',config);
  if(!context)throw Error('WebGL unavailable');
  renderer=new T.WebGLRenderer({canvas,context,...config});
 }catch(err){
  if(!window.makeOrganelleProjection)throw err;
  renderer=window.makeOrganelleProjection(canvas,T);
  software=true;
  $('hint').textContent='簡易3D表示 ・ ドラッグで回転';
 }
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,4.6,-4.6,.1,120);
 camera.position.z=45;
 const group=new T.Group(),sun=new T.DirectionalLight(0xfff4de,2.02),rim=new T.DirectionalLight(0xc6edff,1.43);
 sun.position.set(-4,7,5);rim.position.set(4,2,-4);
 scene.add(group,new T.HemisphereLight(0xe9f6ff,0xffdfdb,1.66),new T.AmbientLight(0xffffff,.42),sun,rim);
 let current,active,frame,mode=0,t=0,playing=true,dragTime=false,dirty=true;
 let W,H,dpr,zoom=1,panX=0,panY=0,quality=1;
 const projected=new T.Vector3(),focus=new T.Vector3(),labels=[];
 let followZoom=1,fit=0,duration=30,chapter=-1;
 const chapters=$('chapters');
 const routeStops=Array.from(chapters.children);
 const modelStops=['粗面小胞体','シス槽','中間槽','トランス槽'].map((title,i)=>{
  const b=document.createElement('button');b.textContent=title;b.dataset.at=i*6;return b;
 });
 let stops=routeStops;
 const lesson=()=>Object.hasOwn(lessons,current);
 let section=0,previousTransparency=false;
 const growth=()=>current==='vacuole'&&mode===2;
 const microtubules=()=>current==='centrosome'&&mode===0;
 const still=()=>active?.structureMode===mode||growth();
 const lightMode=()=>current==='chloroplast'&&mode===0;
 const isModel=()=>current==='secretion'&&mode===1;
 const ribo=()=>current==='ribosome'&&!still();
 const staged=()=>isRoute()||isModel()||ribo();
 const symbols=[];
 const isRoute=()=>current==='secretion'&&mode===0;
 let pairNodes=null;
 const api={
  width(){return W},
  symbol(text,point,radius,color='white'){
   if($('labels').checked)symbols.push({text,point,radius,color})
  },
  pair(left,right){pairNodes=[left,right]},
  focus(x,y,z,k){focus.set(x,y,z);followZoom=k},
  // Frame the subject with space for the names above and below the model.
  fit(x,y,z,w,h){focus.set(x,y,z);fit=Math.min(W/w,Math.max(H-(atlas()?94:106),H*.55)/h)},
  status(name,explain){if($('phase').textContent!==name)$('phase').textContent=name;if($('explain').textContent!==explain)$('explain').textContent=explain},
  label(name,x,y,z,slot,tint,via){if($('labels').checked)labels.push({name,x,y,z,slot,tint,via})}
 };
 const cytoLinks=['cytoskeleton','cytoskeleton-fibroblast','cytoskeleton-junctions','cytoskeleton-motion'];
 const joinLinks=[cytoLinks[2],'cytoskeleton-tight','cytoskeleton-adherens','cytoskeleton-desmosome',
  'cytoskeleton-gap','cytoskeleton-hemidesmosome','cytoskeleton-compare'];
 const cyto=()=>current==='cytoskeleton';
 const fiberLinks=['cytoskeleton-microtubule','cytoskeleton-actin','cytoskeleton-intermediate','cytoskeleton-diameters'];
 const fiberInfo=[
  ['微小管','端からのぞくと、中央と周囲にはどんな違いが見えるだろう。',['64d9c8 αチューブリン','00849a βチューブリン']],
  ['アクチンフィラメント','濃い赤のアクチンだけを端から順にたどってみよう。どんな形に並んでいるだろう。',['da294e アクチン（1列目）','ff857b アクチン（2列目）']],
  ['中間径フィラメント','細いタンパク質の鎖がどのように組み合わさって、太い繊維になっているだろう。',['ffbe35 タンパク質鎖','e8761e 対になる鎖']],
  ['繊維の太さの比較','中間径フィラメントの「中間」とは、どの2種類の繊維の間を表すのだろう。',['007e85 微小管','d8890c 中間径フィラメント','dc4055 アクチンフィラメント']]
 ];
 let fiber=0,showUnit=false;
 const closeup=()=>cyto()&&mode===4;
 const atlas=()=>cyto()&&mode!==3;
 const compare=()=>cyto()&&mode<2;
 const layers=[0,1,2].map(i=>$('layer'+i));
 const pressed=(id,i)=>Array.from($(id).children).forEach((btn,n)=>btn.setAttribute('aria-pressed',n===i));
 let view=0,join=0,motion=0,singleJoin=5;
 const fiberNotes=[
  [
   ['小腸の吸収上皮細胞','微絨毛のある側が腸の内腔を向いています。色の付いたボタンで、3種類の繊維を同じ角度から見比べましょう。'],
   ['アクチンフィラメント','微絨毛の中では束になり、根元で網をつくります。細胞膜のすぐ下や、細胞を取り囲む接着帯にもあります。'],
   ['微小管','分化した小腸上皮では、頂端側から基底方向へ縦に並ぶ微小管が多く見られます。線維芽細胞と比べてみましょう。'],
   ['中間径フィラメント（ケラチン）','微絨毛のすぐ下に網が発達しています。側面のデスモソームや底面のヘミデスモソームにもつながります。']
  ],[
   ['培養面に広がった線維芽細胞','核と中心体を目印にして、細胞の縁、核の周り、細胞全体にどの繊維が広がるかを見てみましょう。'],
   ['アクチンフィラメント','細胞膜のすぐ下で網をつくり、培養面に接する側には長い束も見られます。'],
   ['微小管','核の近くにある中心体から、細胞の周辺に向かって放射状に伸びています。'],
   ['中間径フィラメント（ビメンチン）','核を取り囲むように集まり、そこから細胞質の中へ曲がりながら網状に広がります。']
  ]
 ];
 const joinNotes=[
  ['隣の細胞や基底膜とつながる場所','①〜④は隣り合う細胞の間、⑤は細胞の底面にあります。番号を選ぶと、結合に関わる分子を拡大して観察できます。'],
  ['① 密着結合','隣り合う細胞の膜にあるクローディンなどが帯状につながり、細胞のすき間を通る物質の移動を制限します。'],
  ['② 接着結合（接着帯）','隣り合う細胞のカドヘリンどうしが結合します。細胞の内側ではカテニンなどを介してアクチンの束につながります。'],
  ['③ デスモソーム','隣り合う細胞のカドヘリンの仲間が結合します。両側の細胞で、接着板に中間径フィラメント（ケラチン）がつながります。'],
  ['④ ギャップ結合','隣り合う細胞のチャネルが向き合って通路をつくり、イオンや小さな分子が細胞間を移動できます。'],
  ['⑤ ヘミデスモソーム（半接着斑）','中間径フィラメント（ケラチン）は接着板のプレクチンを介して、インテグリンにつながります。インテグリンが基底膜のラミニンに結合し、細胞を固定します。'],
  ['③と⑤の結合相手を比べよう','③を90°回して、ケラチンと接着板の向きをそろえました。③はカドヘリンで隣の細胞と、⑤はインテグリンで基底膜とつながります。']
 ];
 function updatePanels(){
  const flags=layers.map(b=>b.checked),n=flags.filter(Boolean).length;
  const preset=n===3?0:n===1?flags.indexOf(true)+1:-1;
  pressed('fiberSelect',preset);
  pressed('fiberViews',view);
  pressed('joinSelect',join);
  pressed('motionSelect',motion);
  if(compare()){
   const names=['アクチン','微小管','中間径フィラメント'].filter((s,i)=>flags[i]);
   const notes=n===0?['細胞の外形と核','色の付いたボタンや「重ねて見る」で、繊維を表示できます。']:
    n===2?[names.join('と'),'同じ場所に集まる部分と、片方だけが目立つ部分を探してみましょう。']:fiberNotes[mode][preset];
   api.status(...notes);
  }
  if(atlas()&&mode===2)api.status(...joinNotes[join]);
  dirty=true;
 }
 function applyView(i){
  view=i;group.quaternion.identity();
  if(closeup()){
   if(i===0){
    if(fiber===3)group.rotation.set(.02,-.88,0,'XYZ');
    else if(fiber===0&&!showUnit)group.rotation.set(.04,-1.01,.34,'XYZ');
    else if(fiber===1&&!showUnit)group.rotation.set(.05,-.93,.39,'XYZ');
    else group.rotation.set(.12,-.40,.24,'XYZ')
   }else if(i===2)group.rotation.set(0,Math.PI/2,0,'XYZ')
  }else if(still()){
   const preset=stillViews[current];
   if(i===0)group.rotation.set(...preset.oblique,'XYZ');
   if(i===2)group.rotation.set(preset.above,0,0,'XYZ');
  }else if(lightMode()){
   group.rotation.set(i===2?Math.PI/2:i===0?.29:0,i===0?-.25:0,0,'XYZ');
  }else if(compare()){
   if(!mode)group.rotation.set(i===2?Math.PI/2:i===0?.26:0,i===0?-.4:0,0,'XYZ');
   else group.rotation.set(i===2?0:i===1?-1.47:-.46,i===0?.065:0,0,'XYZ');
  }
  panX=panY=0;zoom=1;dirty=true;
  pressed('fiberViews',view);
 }
 function modeUI(){
  const model=atlas(),layersOn=compare(),detail=closeup(),joining=model&&mode===2;
  $('studio').classList.toggle('fibers',detail);
  $('fiberDetail').hidden=!detail;
  $('unit').hidden=!detail||fiber===3;
  if(detail){
   pressed('fiberDetail',fiber);
   $('unit').setAttribute('aria-pressed',showUnit);
   $('unit').lastElementChild.textContent=showUnit?'繊維に戻る':'構成単位'
  }
  $('studio').classList.toggle('cyto',cyto());
  $('studio').classList.toggle('atlas',model);
  $('studio').classList.toggle('lesson',lesson());
  $('studio').classList.toggle('light',lightMode());
  $('fiberSelect').hidden=$('layerPanel').hidden=!layersOn;
  $('fiberViews').hidden=!(layersOn||detail||lightMode()||still());
  $('studio').dataset.topic=current;
  $('studio').classList.toggle('hasStill',active.structureMode!==undefined);
  $('studio').classList.toggle('still',still());
  $('fiberViews').children[2].textContent=detail?'端から':still()&&current!=='chloroplast'?'斜め上':'上から';
  $('stillNote').hidden=!still();
  $('stillParts').hidden=!still()||growth();
  if(!$('stillParts').hidden){
   stillViews[current].parts.forEach((title,i)=>$('stillParts').children[i].textContent=title);
   pressed('stillParts',section)
  }
  $('fiberViews').children[1].textContent=detail||lightMode()?'横から':'正面';
  $('lightPanel').hidden=!lightMode();
  $('cellLink').href='../cell-3d/#'+(['chloroplast','vacuole','plasmodesmata'].includes(current)?'plant':'animal');
  $('joinSelect').hidden=!joining;
  const anchor=joining&&(join===3||join===5||join===6),pair=anchor&&join===6;
  $('studio').classList.toggle('anchorScene',anchor);
  $('anchorCompare').hidden=!anchor;
  $('anchorCompare').setAttribute('aria-pressed',pair);
  $('compareText').textContent=pair?'1つずつ見る':'③と⑤を比較';
  $('anchorNames').hidden=!pair||!$('labels').checked;
  $('model').setAttribute('aria-label',pair?'左はデスモソーム、右はヘミデスモソーム。ドラッグで両方を回転、ピンチで拡大します。':'細胞小器官の立体模型。ドラッグで回転、ピンチで拡大、矢印キーで回転します。');
  $('motionSelect').hidden=!(cyto()&&!model);
  $('displayTitle').textContent=(model||still())?'表示設定':'表示と追跡';
  $('neighborRow').hidden=!(layersOn&&mode===0);
  $('modelNote').hidden=!model;
  $('animNote').hidden=document.querySelector('.player').hidden=model||still();
  document.querySelector('.legend').hidden=layersOn;
  const info=cyto()&&!model?motionInfo[motion]:active.modes[mode];
  const [,track,condition,question,legend]=info;
  if(detail)$('model').setAttribute('aria-label',fiberInfo[fiber][0]+(showUnit?'の構成単位':'')+'の静止3D模型。ドラッグや矢印キーで回転、ピンチで拡大します。');
  $('target').parentElement.hidden=model||!track;
  $('question').textContent=detail?fiberInfo[fiber][1]:anchor?'③と⑤で、接着板につながる繊維は同じかな？　膜を貫くタンパク質は、それぞれ何と結合しているだろう？':question;
  $('target').textContent=track;$('condition').textContent=condition;$('intervention').hidden=!condition;
  $('cut').parentElement.hidden=detail||(current==='mitochondria'&&mode!==0)||(joining&&join!==4);
  $('cutText').textContent=model?(joining?'通路の断面':'手前の膜を開く'):
   microtubules()?'中心小体の断面':cyto()?'小胞の断面':'断面を表示';
  if(still()){
   $('model').setAttribute('aria-label',(growth()?'若い細胞と成熟した細胞の液胞の比較':stillViews[current].name+'の内部構造')+'。静止した立体模型をドラッグや矢印キーで回転、ピンチで拡大します。');
   $('cut').parentElement.hidden=false;
   $('cutText').textContent=current==='ribosome'?'内部を表示':'手前の膜を開く';
  }
  if(ribo())$('cutText').textContent=['内部を表示','塩基を表示','元素記号を表示'][mode];
  $('transparent').parentElement.hidden=detail||ribo()&&mode===2;
  $('transparentText').textContent=current==='ribosome'?
    (still()||mode===0?'タンパク質を透過':'リボソームも表示'):still()?'膜を透過':'透過表示';
  if(current==='vacuole'||current==='plasmodesmata'){
   $('cutText').textContent='手前を切り開く';
   $('transparentText').textContent='細胞壁と膜を透過'
  }
  if((current==='centrosome'&&!microtubules())||(current==='peroxisome'&&!still())){
   $('cut').parentElement.hidden=$('transparent').parentElement.hidden=true
  }
  const key=detail?fiberInfo[fiber][2]:joining&&join?[
    [],['7546ad クローディン','dd4158 アクチンフィラメント','4585bd 裏打ちタンパク質'],
    ['cf2964 カドヘリン','7950ac カテニンなど','dd4158 アクチンフィラメント'],
    ['d8890c 中間径フィラメント','8755ad 接着板','cf2964 カドヘリンの仲間'],
    ['4f70c5 コネクソン','ee9200 イオン'],
    ['d8890c 中間径フィラメント','8755ad 接着板（プレクチンなど）','128576 インテグリン','3662b6 ラミニン','79a7bd 基底膜の網目'],
    ['d8890c 中間径フィラメント','8755ad 接着板','cf2964 カドヘリンの仲間','128576 インテグリン','3662b6 ラミニン']
  ][join]:legend;
  $('legend').replaceChildren(...key.map(s=>{const li=document.createElement('li'),dot=document.createElement('i');dot.style.background='#'+s.slice(0,6);li.append(dot,s.slice(7));return li}));
  updatePanels();
 }
 function connect(id,fn){Array.from($(id).children).forEach((btn,i)=>btn.onclick=()=>fn(i))}
 connect('stillParts',i=>{
  if(current==='ribosome'){
   const box=$('transparent');
   if(section!==3&&i===3)previousTransparency=box.checked;
   if(i===3)box.checked=true;
   else if(section===3)box.checked=previousTransparency;
  }
  section=i;
  if(current==='plasmodesmata')$('cut').parentElement.hidden=$('transparent').parentElement.hidden=i===3;
  $('cut').checked=true;
  pressed('stillParts',section);
  center()
 });
 connect('fiberSelect',n=>{layers.forEach((input,i)=>input.checked=n===0||n===i+1);updatePanels()});
 connect('fiberViews',i=>{if(lightMode())$('follow').checked=false;applyView(i)});
 $('irradiance').oninput=e=>{
  const n=+e.target.value;
  $('lightReadout').value=n===0?'消灯':n<50?'弱光':'強光';
  e.target.setAttribute('aria-valuetext',$('lightReadout').value+' '+n);
  if(lightMode()){t=0;play(true);dirty=true}
 };
 function selectJoin(n){
  if(n===3||n===5)singleJoin=n;
  join=n;
  history.replaceState(null,'','#'+joinLinks[n]);
  center();modeUI();
 }
 function selectFiber(n){
  history.replaceState(null,'','#'+fiberLinks[n]);
  setMode(4,n)
 }
 function selectedFiber(){
  // Distribution buttons use actin, microtubules, IF in that order.
  const selected=layers.filter(b=>b.checked);
  return selected.length===1?[1,0,2][layers.indexOf(selected[0])]:0
 }
 connect('fiberDetail',selectFiber);
 $('unit').onclick=()=>{showUnit=!showUnit;center();modeUI()};
 connect('joinSelect',selectJoin);
 $('anchorCompare').onclick=()=>selectJoin(join===6?singleJoin:6);
 connect('motionSelect',n=>{motion=n;setMode(3)});
 function size(){
  W=stage.clientWidth;H=stage.clientHeight;
  if(!W||!H)return;
  dpr=Math.min(2,devicePixelRatio);line.width=Math.round(W*dpr);line.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  renderer.setPixelRatio(Math.min(dpr,Math.max(1,Math.sqrt(1600000/(W*H))))*quality);
  renderer.setSize(W,H,false);dirty=true;
 }
 // Project the anchors separately from the text, keeping labels upright as the model rotates.
 // Project the reverse trip on the same plane as the cut. Leave a gap
 // around the actual vesicle so the arrow cannot obscure its enzyme.
 let trace;
 api.trace=(path,tint,p)=>{trace={path,tint,p}};
 function drawFlow(){
  if(!trace)return;
  const {path,tint,p}=trace;
  const [xx,yy,zz]=p;
  projected.set(xx,yy,zz).applyMatrix4(group.matrixWorld).project(camera);
  const cx=(projected.x+1)*W/2,cy=(1-projected.y)*H/2,rr=.26*W/(camera.right-camera.left);
  const xy=path.map(([x,y,z])=>{
   projected.set(x,y,z).applyMatrix4(group.matrixWorld).project(camera);
   return [(projected.x+1)*W/2,(1-projected.y)*H/2];
  });
  const [ex,ey]=xy[xy.length-1],[ax,ay]=xy[xy.length-4];
  const angle=Math.atan2(ey-ay,ex-ax);
  const length=Math.hypot(ex-xy[0][0],ey-xy[0][1]);
  if(length<20)return;
  ctx.save();ctx.strokeStyle=tint;ctx.fillStyle=tint;
  ctx.globalAlpha=.84;
  ctx.lineWidth=W<500?1.5:2;
  ctx.setLineDash([4,3]);
  ctx.beginPath();let connected=false;
  for(const [x,y] of xy){
   if(Math.hypot(x-cx,y-cy)<rr){connected=false;continue}
   if(connected)ctx.lineTo(x,y);else ctx.moveTo(x,y);
   connected=true;
  }
  ctx.stroke();
  if(Math.hypot(ex-cx,ey-cy)>rr){
    ctx.translate(ex,ey);ctx.rotate(angle);ctx.beginPath();
    ctx.moveTo(1,0);ctx.lineTo(-7,4.3);ctx.lineTo(-7,-4.3);
    ctx.closePath();ctx.fill();
  }
  ctx.restore();
 }
 // Atom and nucleotide symbols stay upright when the 3D model turns.
 // Only draw symbols that fit inside the visible discs. Nearer atoms win.
 function drawSymbols(){
  const unit=W/(camera.right-camera.left),items=[];
  for(const {text,point,radius,color} of symbols){
   projected.set(...point).applyMatrix4(group.matrixWorld).project(camera);
   const x=(projected.x+1)*W/2,y=(1-projected.y)*H/2,r=radius*unit;
   if(x<r||x>W-r||y<r||y>H-r||r<5)continue;
   items.push({x,y,z:projected.z,r,text,color})
  }
  const seen=[];
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
  for(const a of items.sort((a,b)=>a.z-b.z)){
   if(seen.some(s=>Math.hypot(s.x-a.x,s.y-a.y)<s.r+.55*a.r))continue;
   seen.push(a);
   let size=Math.min(23,Math.max(a.text==='H'?10:0,Math.round(a.r*1.32)));
   ctx.font='bold '+size+'px Arial,sans-serif';
   const width=ctx.measureText(a.text).width;
   if(width>a.r*1.95)size=Math.max(9,Math.floor(size*a.r*1.95/width));
   ctx.font='bold '+size+'px Arial,sans-serif';
   ctx.fillStyle=a.color;
   ctx.fillText(a.text,a.x,a.y+.4)
  }
  ctx.restore()
 }
 function annotate(){
  ctx.clearRect(0,0,W,H);
  if(!labels.length){if(symbols.length)drawSymbols();return}
  if(trace)drawFlow();
  const font=W<510?11:W<760?12:14,high=font+12;
  ctx.font='600 '+font+'px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const placed=[],points=[];
  for(const {name,x,y,z,slot,tint,via} of labels){
   projected.set(x,y,z).applyMatrix4(group.matrixWorld).project(camera);
   const u=(projected.x+1)*W/2,v=(1-projected.y)*H/2;
   if(u<1||u>W-1||v<2||v>H-3)continue;
   const caption=atlas()&&name==="中間径"&&W>=630?"中間径（ケラチン）":name;
   const w=Math.ceil(ctx.measureText(caption).width)+16;
   const marker=symbols.find(({point:p})=>p[0]===x&&p[1]===y&&p[2]===z);
   const radius=marker?marker.radius*W/(camera.right-camera.left):0;
   points.push({u,v,name:caption,w,slot,tint,radius,via});
  }
  const bound=(n,min,max)=>Math.max(min,Math.min(max,n));
  // Use stable positions throughout each tracking shot. Short leaders leave
  // the molecule unobstructed, even when it occupies only a few pixels.
  if(staged()||atlas()||(lesson()&&!microtubules())||still()){
   const gap=W<490?7:16;
   for(const p of points){
    const {slot="t50",w,u,v,tint}=p, top=slot[0]==='t';
    const edge=slot[0]==='r'||slot[0]==='l',f=Number(slot.slice(1))/100;
    const margin=Math.max(gap,(W-H*1.45)*.39);
    const x=edge?(slot[0]==='l'?margin+w/2:W-margin-w/2):bound(W*f,w/2+gap,W-w/2-gap);
    const y=edge?(H-47)*f:top?high/2+9:H-high/2-(still()&&W>620?57:51);
    if(placed.some(a=>a.y===y&&Math.abs(a.x-x)<(a.w+w)/2+4))continue;
    placed.push({...p,x,y});
    const color=tint||'#284f4e';
    // A bend in an atom label can keep the line clear of nearby H atoms.
    let ax=x,ay=y;
    ctx.beginPath();ctx.moveTo(x,y);
    if(p.via){
     projected.set(...p.via).applyMatrix4(group.matrixWorld).project(camera);
     const bx=(projected.x+1)*W/2,by=(1-projected.y)*H/2;
     if(bx>0&&bx<W&&by>y+high/2&&by<v){
      ax=bx;ay=by;ctx.lineTo(ax,ay)
     }
    }
    const length=Math.hypot(ax-u,ay-v)||1;
    const d=p.radius?Math.min(length,p.radius+2):(atlas()||lesson()||still())?0:Math.min(length*.4,tint?6:2);
    const tx=u+(ax-u)*d/length,ty=v+(ay-v)*d/length;
    ctx.lineTo(tx,ty);
    ctx.strokeStyle='#ffffffbf';ctx.lineWidth=3;ctx.stroke();
    ctx.strokeStyle=color;ctx.lineWidth=1.25;ctx.stroke();
    ctx.beginPath();ctx.arc(tx,ty,2.55,0,Math.PI*2);
    ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='white';ctx.stroke();
   }
   if(symbols.length)drawSymbols();
   for(const {name,x,y,w,tint} of placed){
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(x-w/2,y-high/2,w,high,7);else ctx.rect(x-w/2,y-high/2,w,high);
    ctx.fillStyle='#fffffff7';ctx.fill();ctx.lineWidth=1;
    ctx.strokeStyle=tint||'#abc6bf';ctx.stroke();
    ctx.fillStyle=tint||'#184239';ctx.fillText(name,x,y+.4);
   }
   return;
  }
  // Keep the label for a vesicle near the rim. Offset its motor to avoid a shared leader.
  points.sort((a,b)=>Math.abs(b.v-H*.46)-Math.abs(a.v-H*.46));
  for(const p of points){
   const {u,v,w,name}=p;
   const motor=/^キネシン|^ミオシン/.test(name);
   const moving=name==='移動するミトコンドリア';
   const guide=moving?bound(u+(u<W*.5?-1:1)*44,w/2+6,W-w/2-6):motor && points.some(q=>/小胞|移動する/.test(q.name)&&Math.abs(q.u-u)<30)
    ? u+(u<W*.5?1:-1)*(name==='キネシン'?134:W<500?66:110) : u;
   let best=Infinity,choice;
   for(const side of [v>H*.49?1:-1,v>H*.49?-1:1]){
    for(let row=0;row<3;row++){
     const y=(side<0?10+high/2:H-55-high/2)-side*row*(high+6);
     for(let i=0;i<=16;i++){
      const x=bound(guide+(i%2?1:-1)*Math.ceil(i/2)*w*.29,w/2+6,W-w/2-6);
      if(placed.some(a=>Math.abs(a.x-x)<(a.w+w)/2+5&&Math.abs(a.y-y)<high+5))continue;
      const cost=side*(v-H*.46)<-H*.03?1:0;
      const score=Math.abs(x-guide)*1.1+row*Math.max(106,W*.24)+Math.abs(v-y)*.36+cost*260+
       points.filter(q=>Math.abs(x-q.u)<w/2+7&&Math.abs(y-q.v)<high/2+10).length*100;
      if(score<best){choice={...p,x,y};best=score}
     }
    }
   }
   if(choice)placed.push(choice);
  }
  ctx.lineWidth=1.1;
  for(const {x,y,u,v} of placed){
   ctx.strokeStyle='#315d5bbb';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
   ctx.beginPath();ctx.arc(u,v,3,0,Math.PI*2);ctx.fillStyle='#204f4a';ctx.fill();ctx.strokeStyle='white';ctx.stroke();
  }
  for(const {x,y,w,name} of placed){
   ctx.beginPath();
   if(ctx.roundRect)ctx.roundRect(x-w/2,y-high/2,w,high,7);else ctx.rect(x-w/2,y-high/2,w,high);
   ctx.fillStyle='#ffffffef';ctx.fill();ctx.strokeStyle='#c0d5cf';ctx.stroke();
   ctx.fillStyle='#234339';ctx.fillText(name,x,y+.3);
  }
 }
 // Each half has the same camera orientation, magnification and framing.
 // Clip them separately even if the user zooms or pans beyond the divider.
 let tile=null;
 function drawPair(){
  const half=Math.floor(W/2);
  camera.left*=.5;camera.right*=.5;
  camera.updateProjectionMatrix();
  if(software){
   if(!tile){
    const image=document.createElement('canvas');
    tile={image,raster:window.makeOrganelleProjection(image,T),output:canvas.getContext('2d')};
   }
   if(tile.w!==canvas.width||tile.h!==canvas.height){
    tile.w=canvas.width;tile.h=canvas.height;
    tile.raster.setSize(Math.ceil(tile.w/2),tile.h);
   }
   tile.output.clearRect(0,0,tile.w,tile.h);
  }else renderer.setScissorTest(true);
  try{
   for(let k=0;k<2;k++){
    pairNodes[0].visible=k===0;pairNodes[1].visible=k===1;
    if(software){
     tile.raster.render(scene,camera);
     const x=Math.floor(tile.w/2);
     tile.output.drawImage(tile.image,k*x,0,k?tile.w-x:x,tile.h);
    }else{
     const x=k*half,w=k?W-half:half;
     renderer.setViewport(x,0,w,H);renderer.setScissor(x,0,w,H);
     renderer.render(scene,camera);
    }
   }
  }finally{
   for(const n of pairNodes)n.visible=true;
   if(!software){renderer.setScissorTest(false);renderer.setViewport(0,0,W,H)}
   camera.left*=2;camera.right*=2;camera.updateProjectionMatrix();
  }
 }
 function draw(){
  pairNodes=null;
  trace=null;symbols.length=0;labels.length=0;focus.set(0,0,0);followZoom=1;fit=0;
  const o={mode,cut:$('cut').checked,transparent:$('transparent').checked,follow:$('follow').checked,blocked:$('blocked').checked};
  if(still()){o.section=section;o.rotation=group.quaternion;o.names=$('labels').checked}
  if(lightMode())o.light=+$('irradiance').value;
  if(staged()){
   const next=stops.reduce((n,b,i)=>t>=+b.dataset.at?i:n,0);
   if(next!==chapter){
    chapter=next;
    stops.forEach((b,i)=>i===chapter?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
   }
   const action=o.follow?'全体を見る':'追跡に戻る';
   if($('routeView').textContent!==action)$('routeView').textContent=action;
  }
  if(compare()&&!mode){
   const q=group.quaternion;
   const tilt=Math.abs(2*(q.y*q.z+q.w*q.x));
   o.topView=Math.max(0,Math.min(1,(tilt-.81)/.19))**2;
  }
  if(closeup())Object.assign(o,{fiber,unit:showUnit,rotation:group.quaternion});
  if(cyto())Object.assign(o,{layers:layers.map(input=>input.checked),join,motion,view,neighbors:$('neighbors').checked});
  frame(t,o);
  focus.applyQuaternion(group.quaternion);
  const depth=cyto()&&motion===0?10.6:current==='mitochondria'&&mode===2?10:9.2;
  const unit=(fit||Math.min(W/16,(H-34)/depth))*zoom*followZoom;
  group.position.set(panX/unit-focus.x,(panY+13)/unit-focus.y,-focus.z);
  camera.right=W/(2*unit);camera.top=H/(2*unit);camera.left=-camera.right;camera.bottom=-camera.top;
  camera.updateProjectionMatrix();
  line.hidden=Boolean(pairNodes)||!$('labels').checked;
  if(pairNodes)drawPair();else renderer.render(scene,camera);
  $('anchorNames').hidden=!pairNodes||!$('labels').checked;
  annotate();
  $('time').value=t;
  const stamp=String(Math.floor(t)).padStart(2,'0')+' / '+duration+'秒';
  if($('stamp').textContent!==stamp)$('stamp').textContent=stamp;
  dirty=false;
 }
 function center(){
  if(still()){applyView(1);return}
  if(atlas()||lightMode()){applyView(0);return}
  group.quaternion.identity();panX=panY=0;zoom=1;dirty=true;
 }
 function play(on){
  playing=on&&!still();
  on=playing;
  $('playIcon').setAttribute('d',on?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 3l15 9L6 21z');
  $('play').setAttribute('aria-label',$('play').title=on?'一時停止':'再生');
 }
 function setMode(i,detail=0){
  mode=i;chapter=-1;section=0;
  const route=isRoute();
  $('studio').classList.toggle('pathway',staged()&&!ribo());
  $('studio').classList.toggle('ribosome',current==='ribosome');
  $('studio').classList.toggle('maturation',isModel());
  $('studio').classList.toggle('secretion',current==='secretion');
  $('routeView').hidden=!route;
  chapters.hidden=!staged();
  stops=ribo()?active.steps[i].map(([at,title,seek=at])=>{
    const b=document.createElement('button');b.dataset.at=at;b.textContent=title;
    b.onclick=()=>{t=seek;center()};return b
  }):isModel()?modelStops:routeStops;
  chapters.replaceChildren(...stops);
  chapters.setAttribute('aria-label',ribo()?active.modes[i][0]+'の場面を選ぶ':isModel()?'粗面小胞体の構造と槽の成熟を場面から見る':'分泌の経路を場面から見る');
  duration=isModel()?24:route?40:30;
  $('time').max=duration;$('duration').textContent=duration;

  for(const b of $('modes').children)b.setAttribute('aria-pressed',i===Number(b.dataset.mode));
  if(closeup()){fiber=detail;showUnit=false}
  if(atlas()&&i===2){join=detail;singleJoin=detail===3?3:5}
  modeUI();
  $('cut').checked=true;$('follow').checked=route;$('transparent').checked=$('blocked').checked=false;
  t=0;center();play(!atlas()&&!still());
 }
 // Shorten only the longest animation titles on narrow phones.
 const narrow=matchMedia('(max-width:440px)');
 const shortTitles={
  nucleus:['核膜と小胞体','転写と輸送','核小体の働き'],
  'smooth-er':['管のつながり','脂質合成','薬物代謝','Ca²⁺輸送']
 };
 function modeTitles(){
  for(const b of $('modes').children){
   const i=Number(b.dataset.mode),name=active.modes[i][0];
   b.textContent=(narrow.matches&&shortTitles[current]?.[i])||name;
   b.title=name
  }
 }
 narrow.addEventListener('change',modeTitles);
 function choose(){
  let key=location.hash.slice(1);
  // Old destination bookmarks open the new structural overview.
  if(/^ribosome-(secretion|membrane|lysosome)$/.test(key)){
   key='ribosome';history.replaceState(null,'','#'+key)
  }
  const detail=joinLinks.indexOf(key);
  const target=key==='cytoskeleton-structure'?0:fiberLinks.indexOf(key);
  const which=target>=0?4:detail>=0?2:cytoLinks.indexOf(key);
  const selected=target>=0?target:Math.max(0,detail);
  const route=Object.keys(lessonRoutes).find(id=>Object.hasOwn(catalog,id)&&lessonRoutes[id].includes(key));
  const next=route?route:which>=0?'cytoskeleton':Object.hasOwn(catalog,key)?key:'mitochondria';
  const sub=route?lessonRoutes[route].indexOf(key):-1;
  const entry=sub>=0&&sub<catalog[next].modes.length?sub:(catalog[next].structureMode??0);
  if(current===next){
   if((route||active.structureMode!==undefined)&&mode!==entry)setMode(entry);
   if(cyto()&&(mode!==which||which===2&&join!==detail||which===4&&(fiber!==target||showUnit)))setMode(which,selected);
   return;
  }
  if(frame){
   const items=new Set();
   group.traverse(obj=>{if(obj.geometry)items.add(obj.geometry);if(obj.material)[].concat(obj.material).forEach(m=>items.add(m));if(obj.isInstancedMesh)items.add(obj)});
   items.forEach(o=>o.dispose());group.clear();
  }
  current=next;active=catalog[current];
  if(cyto()){layers.forEach(input=>input.checked=true);$('neighbors').checked=false;motion=0;}
  frame=active.factory(group,api);
  document.querySelectorAll('[data-key]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.key===current));
  // Put the cutaway first without renumbering the animation modes.
  const buttons=active.modes.map(([name],i)=>{const btn=document.createElement('button');btn.dataset.mode=i;btn.textContent=name;btn.onclick=()=>{
   if(lessonRoutes[current])history.replaceState(null,'','#'+(lessonRoutes[current][i]||current));
   if(cyto()&&i===4){selectFiber(closeup()?fiber:selectedFiber());return}
   if(cyto())history.replaceState(null,'','#'+cytoLinks[i]);
   setMode(i);
  };return btn});
  if(active.structureMode!==undefined)buttons.unshift(...buttons.splice(active.structureMode,1));
  if(current==='vacuole')buttons.splice(1,0,buttons.pop());
  if(cyto())buttons.splice(2,0,buttons.pop());
  $('modes').replaceChildren(...buttons);modeTitles();
  setMode(which>=0?which:entry,selected);
 }
 document.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{if(b.dataset.key!==current){history.pushState(null,'','#'+b.dataset.key);choose()}});
 window.addEventListener('hashchange',choose);
 document.querySelectorAll('details a[href$="-structure"], details a[href="#secretion-overview"], details a[href^="#cytoskeleton-"], details a[href^="#vacuole-"], details a[href^="#centrosome-"], details a[href^="#peroxisome-"], details a[href^="#plasmodesmata-"]').forEach(link=>link.addEventListener('click',()=>{
  requestAnimationFrame(()=>$('studio').scrollIntoView({block:'start'}))
 }));
 $('routeView').onclick=()=>{$('follow').checked=!$('follow').checked;center()};
 [...routeStops,...modelStops].forEach(b=>b.onclick=()=>{t=+b.dataset.at;center()});
 $('play').onclick=()=>play(!playing);
 $('reset').onclick=()=>{t=0;center();play(true)};
 $('center').onclick=()=>{$('follow').checked=false;center()};
 $('time').oninput=e=>{t=+e.target.value;play(false);dirty=true};
 $('time').onpointerdown=()=>dragTime=true;
 for(const ev of ['pointerup','pointercancel'])window.addEventListener(ev,()=>dragTime=false);
 document.querySelectorAll('aside input').forEach(input=>input.onchange=()=>{
  if(still()&&(current==='mitochondria'||current==='chloroplast')&&!$('cut').checked&&!$('transparent').checked&&section){
   section=0;pressed('stillParts',0);center()
  }
  if(layers.includes(input))updatePanels();if(input===$('follow')){
  if(lesson()&&input.checked&&!$('cut').checked&&!$('transparent').checked)$('cut').checked=true;
  center();
 }dirty=true});
 function scale(f){zoom=Math.max(.45,Math.min(6,zoom*f));dirty=true}
 $('plus').onclick=()=>scale(1.25);$('minus').onclick=()=>scale(.8);
 canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0016))};
 const pointers=new Map();
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)};
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>pointers.delete(e.pointerId);
 function rotate(dx,dy){
  if(compare()||lightMode()||still()||closeup()){view=-1;pressed('fiberViews',-1)}
  const step=new T.Quaternion().setFromEuler(new T.Euler(dy*.009,dx*.009,0,'YXZ'));
  group.quaternion.premultiply(step).normalize();dirty=true;
 }
 canvas.onpointermove=e=>{
  const a=pointers.get(e.pointerId);if(!a)return;
  const dx=e.clientX-a.clientX,dy=e.clientY-a.clientY;
  if(pointers.size===2){
   const other=Array.from(pointers.values()).find(p=>p!==a);
   const dist=p=>Math.max(1,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY));
   scale(dist(e)/dist(a));panX+=dx*.5;panY-=dy*.5;
  }else if(e.buttons===2||e.shiftKey){panX+=dx;panY-=dy;dirty=true}
  else rotate(dx,dy);
  pointers.set(e.pointerId,e);
 };
 canvas.onkeydown=e=>{
  const dir={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-15],ArrowDown:[0,15]}[e.key];
  if(dir){e.preventDefault();rotate(...dir)}
  if(e.code==='Space'&&!atlas()&&!still()){e.preventDefault();play(!playing)}
 };
 const studio=$('studio');
 function full(on){
  document.body.classList.toggle('expanded',on);studio.classList.toggle('large',on);
  $('full').setAttribute('aria-label',$('full').title=on?'全画面を終了':'全画面');
  $('full').querySelector('path').setAttribute('d',on?'M3 9H9V3M15 3V9H21M21 15H15V21M9 21V15H3':'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15');
  size();
 }
 $('full').onclick=async()=>{
  const on=!studio.classList.contains('large');full(on);
  try{if(on&&studio.requestFullscreen)await studio.requestFullscreen();else if(document.fullscreenElement)await document.exitFullscreen()}catch{}
 };
 document.addEventListener('fullscreenchange',()=>full(!!document.fullscreenElement));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.fullscreenElement)full(false)});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('error').hidden=false;play(false)});
 canvas.addEventListener('webglcontextrestored',()=>{$('error').hidden=true;dirty=true});
 new ResizeObserver(size).observe(stage);
 size();choose();draw();
 let last=performance.now(),prev=last,slow=0,visible=true;
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=performance.now()}).observe(stage);
 function loop(now){
  const delta=now-last;last=now;
  if(visible&&!document.hidden&&W&&H){
   if(playing&&!dragTime)t=(t+Math.max(0,Math.min(delta,software?550:240))*.001*Number($('speed').value))%duration;
   if(dirty||(playing&&!dragTime&&now-prev>=1000/(software?24:45))){
    if(now-prev>56&&playing)slow++;else slow=Math.max(0,slow-1);
    if(slow>12&&quality>.7){quality*=.82;slow=0;size()}
    draw();prev=now;
   }
  }
  requestAnimationFrame(loop);
 }
 requestAnimationFrame(loop);
}
try{start()}catch(err){$('error').hidden=false;console.error(err)}
