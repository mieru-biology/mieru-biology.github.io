'use strict';
window.preciseAtlas=(()=>{
 const $=id=>document.getElementById(id);
 const stage=$('fineScene'),pane=$('finePane'),canvas=$('fineCanvas'),overlay=$('fineLabels'),ctx=overlay.getContext('2d');
 const T=window.THREE;
 const info={
  flu:{
   name:'インフルエンザウイルス（A型）',tag:'エンベロープあり・RNA',
   modes:{
    whole:['全体','膜から突き出すHAとNA','赤いHAと青いNAは、どちらも緑色の膜から突き出しています。「膜の拡大」で、HAの太い茎とNAの細い柄を見比べてみましょう。','球状の粒子の例　直径 約120 nm'],
    section:['断面','膜の内側には何がある？','緑の脂質二重層に沿って、橙色のM1タンパク質が並びます。さらに内側にある紫の棒は、RNAとタンパク質が結合した複合体（RNP）です。','断面の模式図'],
    membrane:['膜の拡大','膜を貫くタンパク質','赤いHAと青いNAの根元を見てみましょう。どちらも膜に埋め込まれています。間にあるピンクのM2は、水素イオンを通す小さなチャネルです。','エンベロープの一部を平らにした模型'],
    core:['8分節のRNA','中央に1本、周囲に7本','棒状の複合体（RNP）を上から見て数えましょう。1本のRNPに、1本のRNAが含まれます。「斜めから」にすると、長さの違いが見えます。','RNPの代表的な配置'],
    ha:['HA','ヘマグルチニン（HA）','細胞への結合と膜の融合に関わるタンパク質です。3つの単位を赤や橙で塗り分けました。「上から」で、中心の周りにどう並ぶか確かめましょう。','PDB 2HMG ・ 三量体'],
    na:['NA','ノイラミニダーゼ（NA）','新しいウイルス粒子が細胞から離れるのを助けます。頭部をつくる4つの単位を青系の色で塗り分けました。細長い柄は模式図です。','PDB 9MQW ・ 四量体']
   },
   options:{
    section:[['outer','突起あり'],['inside','突起なし']],
    membrane:[['patch','膜とタンパク質'],['lipids','脂質二重層']],
    core:[['top','上から'],['side','斜めから'],['single','1本を拡大'],['rna','RNAのみ']],
    ha:[['side','横から'],['top','上から']],
    na:[['side','横から'],['top','上から']]
   },
   notes:{
    inside:['膜を支えるM1','表面のHA、NA、M2を隠しています。断面の縁を拡大して、緑の膜と内側の橙色の層を見分けてみましょう。'],
    lipids:['リン脂質はどちらを向く？','緑の親水性の頭部は、膜の外側と内側でそれぞれ水に接します。黄色の疎水性の尾部は、膜の中央で向かい合います。'],
    side:['長さの異なる8本のRNP','長さの異なる8分節のRNAが、それぞれタンパク質と結合しています。回転させて、手前の棒の奥にも別の棒があることを確かめましょう。'],
    single:['1本のRNPを拡大','黄色い線は、折り返している1本のRNAです。紫の核タンパク質（NP）が並び、両端は青いポリメラーゼに結合しています。'],
    rna:['折り返した1本のRNA','周りのタンパク質を取り除いた表示です。一方の端から折り返しを通って、もう一方の端まで黄色い線をたどってみましょう。']
   },
   legend:[['#ed665c','HA','ヘマグルチニン','ha'],['#2c96d7','NA','ノイラミニダーゼ','na'],['#3bb299','エンベロープ','脂質二重層','membrane','lipids'],['#d7933e','M1','膜の内側を支える層','section','inside'],['#d95595','M2','イオンチャネル','membrane'],['#976ed3','RNP','RNAとタンパク質の複合体','core'],['#e3b02f','RNA','一本鎖の遺伝物質','core','single']],
   sources:'HAの膜から突き出た部分は<a href="https://www.rcsb.org/structure/2HMG">PDB 2HMG</a>、NAの頭部は<a href="https://www.rcsb.org/structure/9MQW">PDB 9MQW</a>のタンパク質の座標から、表面を滑らかにして描きました。M1とNPの形は<a href="https://www.rcsb.org/structure/6Z5J">6Z5J</a>と<a href="https://www.rcsb.org/structure/2IQH">2IQH</a>の一部を参考に、大きさと向きを調整しました。異なる株のデータを組み合わせ、糖鎖は省略しています。膜、M2、NAの柄、突起の数や配置、内部の配置やRNAの経路は模式図です。',
   refs:[['粒子と膜','https://doi.org/10.1073/pnas.0607614103'],['RNPの配置','https://pmc.ncbi.nlm.nih.gov/articles/PMC5013298/'],['RNPの構造','https://doi.org/10.1128/JVI.02096-13']]
  },
  adeno:{
   name:'ヒトアデノウイルス5型',tag:'エンベロープなし・DNA',
   modes:{
    whole:['全体','ファイバーはどこから伸びる？','水色の殻がカプシドです。回転させて、橙色のファイバーの根元を見てみましょう。正二十面体の12の頂点から、1本ずつ伸びています。','カプシドの直径 約90 nm'],
    section:['断面','タンパク質の殻の内側へ','手前の殻を取り外しました。紫の二本鎖DNAに、緑のコアタンパク質が結合しています。インフルエンザウイルスと違い、殻の外側に脂質の膜はありません。','内部の配置は模式図'],
    capsid:['カプシド','面と頂点で違うタンパク質','三角形の面に並ぶのは水色のヘキソン、頂点にあるのは青紫のペントン基部です。殻全体にはヘキソンが240個、ペントン基部が12個あります。','PDB 6B1T ・ 主要な殻タンパク質'],
    hexon:['ヘキソン','六角形に見えるのに三量体？','1個のヘキソンをつくる3つのタンパク質を色分けしました。「外側」と「内側」を切り替えて、3つの突起と、六角形に近い底の輪郭を見比べましょう。','PDB 6B1T ・ 三量体'],
    penton:['ペントン基部','頂点をつくる5つの単位','殻の外側から頂点を見ています。中心を囲む5つのタンパク質を数えてみましょう。中央にはファイバーの根元がつながります。','PDB 6B1T ・ 五量体'],
    fiber:['ファイバー','頂点から伸びるファイバー','青紫のペントン基部から細長い柄が伸び、先端はふくらんでいます。「頭部を拡大」で、細胞に結合する部分の形を見てみましょう。','基部と頭部は構造データ、柄は模式図'],
    core:['DNA','1本の二本鎖DNAとタンパク質','殻の中には直鎖状の二本鎖DNAが1本入っています。緑のコアタンパク質を隠すと、折りたたまれたDNAの道筋をたどれます。','DNAを短くし、らせんを強調した模式図']
   },
   options:{
    section:[['open','断面'],['outer','ファイバーあり'],['dna','DNAと殻']],
    capsid:[['face','面から'],['vertex','頂点から'],['edges','輪郭を表示']],
    hexon:[['profile','横から'],['outside','外側'],['bottom','内側']],
    penton:[['outside','外側'],['baseSide','横から'],['joint','根元と一緒に']],
    fiber:[['length','全体'],['knob','頭部を拡大'],['end','先端から']],
    core:[['bound','複合体'],['dna','DNAのみ'],['duplex','二重らせん']]
   },
   notes:{
    outer:['殻の内側と外側','橙色のファイバーは殻の外側に伸びています。内側のDNAやコアタンパク質とは、殻を隔ててどのような位置関係にありますか。'],
    vertex:['1つの頂点を囲むヘキソン','中央の青紫のペントン基部に注目しましょう。周りのヘキソンを明るい水色で示しました。5個で輪をつくっています。'],
    edges:['三角形が20面集まった殻','黄色い補助線で正二十面体の辺を示しました。回転させて、1つの頂点に三角形の面がいくつ集まっているか数えましょう。','黄色い線は形を示す補助線'],
    bottom:['内側から見たヘキソン','カプシドの内側に面した部分です。3つのタンパク質が組み合わさって、六角形に近い輪郭をつくっています。'],
    baseSide:['殻に埋まるペントン基部','上側が殻の外側、下側が内側です。回転させて、5つのタンパク質が横に張り出している様子を観察しましょう。'],
    joint:['五量体と三量体のつなぎ目','基部は5つの単位、ファイバーは3つの単位からできています。根元が見やすいように、柄を途中まで描きました。','PDB 6B1T ・ ファイバーの根元は模式図'],
    knob:['ふくらんだ頭部','細長い柄の先にある頭部は、細胞表面の受容体との結合に関わります。「先端から」に切り替えて色の違う部分を数えましょう。','PDB 1KNB ・ 三量体'],
    end:['先端から見る3つの単位','ファイバーをつくる3つのタンパク質を、黄・橙・赤で示しています。根元で支えるペントン基部の5つの単位と見比べましょう。','PDB 1KNB ・ 三量体'],
    dna:['折りたたまれた二本鎖DNA','コアタンパク質を隠しました。濃い紫と薄い紫の2本の鎖が、より合わさって1本の二本鎖DNAをつくっています。'],
    duplex:['2本の鎖をつなぐ塩基対','紫の部分は糖とリン酸が交互につながった骨格です。内側では、向かい合う塩基が対をつくっています。回して、2本の鎖のねじれ方を見てみましょう。','DNAの一部を拡大した模式図']
   },
   legend:[['#51b6e4','ヘキソン','面をつくる三量体','hexon'],['#7064df','ペントン基部','頂点の五量体','penton'],['#ed8a38','ファイバー','頂点から伸びる三量体','fiber'],['#9964c9','二本鎖DNA','遺伝情報を担う核酸','core','dna'],['#36af94','コアタンパク質','DNAと結合','core']],
   sources:'ヘキソンとペントン基部は<a href="https://www.rcsb.org/structure/6B1T">PDB 6B1T</a>、ファイバー頭部は<a href="https://www.rcsb.org/structure/1KNB">PDB 1KNB</a>の座標から表面を滑らかにして描きました。殻の補助タンパク質などは省略しています。ファイバーの柄・接続部、DNAの長さ・折りたたみ方、コアタンパク質の形と配置は模式図です。',
   refs:[['カプシドの構造','https://doi.org/10.1128/JVI.00850-17'],['形と大きさ（ICTV）','https://ictv.global/report/chapter/adenoviridae/adenoviridae']]
  }
 };
 let kind,part,model,scene,camera,renderer,W,H,zoom=1,unit,active=false,visible=true,frame=0,last=0;
 let px=0,py=0,activeView;
 const surfaceLoads={};
 const down=new Map();
 function init(){
  renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  scene=new T.Scene();camera=new T.OrthographicCamera(-1,1,1,-1,.1,900);camera.position.z=400;
  const light=new T.DirectionalLight(0xfff8f3,2.55),rim=new T.DirectionalLight(0x8bdfff,2.85);
  light.position.set(-4,6,5);rim.position.set(4,2,-3);
  const fill=new T.DirectionalLight(0xb8d8ff,.75);
  fill.position.set(3,-3,3);
  scene.add(light,rim,fill,new T.HemisphereLight(0xe7faff,0x7882af,1.22));
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()}).observe(stage);
 }
 function resize(){
  if(!active||!stage.clientWidth||!stage.clientHeight||!renderer)return;
  W=stage.clientWidth;H=stage.clientHeight;
  const dpi=Math.min(devicePixelRatio||1,1.8,Math.sqrt(1750000/W/H));
  renderer.setPixelRatio(dpi);renderer.setSize(W,H,false);
  overlay.width=Math.round(W*dpi);overlay.height=Math.round(H*dpi);ctx.setTransform(dpi,0,0,dpi,0,0);
  request();
 }
 function annotate(){
  const narrow=W<540,sz=narrow?11:13,flu=kind==='flu';
  const rule='#daeeff';
  ctx.clearRect(0,0,W,H);
  const bar=[.1,.2,.5,1,2,5,10,20,50,100,200].filter(v=>v*unit<(narrow?66:105)).pop()||.1;
  const x0=17,y0=H-16;
  ctx.beginPath();ctx.moveTo(x0,y0-5);ctx.lineTo(x0,y0);ctx.lineTo(x0+bar*unit,y0);ctx.lineTo(x0+bar*unit,y0-5);
  ctx.strokeStyle=rule;ctx.lineWidth=1.6;ctx.stroke();ctx.font='600 11px system-ui';ctx.fillStyle=rule;
  ctx.textAlign='left';ctx.textBaseline='bottom';ctx.fillText(bar+' nm',x0,y0-6);
  if(!$('nameTags').checked)return;
  ctx.font='600 '+sz+'px system-ui';ctx.textBaseline='middle';ctx.textAlign='center';
  const tmp=new T.Vector3(),groups=[[],[]];
  const front=model.root.matrixWorld.elements[10];
  for(const label of model.marks){
   const {anchors,text,height,left,c}=label;
   if(flu&&part==='section'&&front<.13&&text!=='HA'&&text!=='NA')continue;
   if(flu&&part==='core'&&activeView==='top'&&text==='中央の1本'&&
      Math.abs(model.root.matrixWorld.elements[6])<.82)continue;
   const width=ctx.measureText(text).width+(narrow?12:18);
   const edge=(narrow?7:17)+width;
   const tx=left?W*.14:W*.86,ty=height*H;
   let best=Infinity,spot;
   for(const p of anchors){
    tmp.copy(p).applyMatrix4(model.root.matrixWorld);
    const z=tmp.z;tmp.project(camera);
    const x=(1+tmp.x)*W/2,y=(1-tmp.y)*H/2;
    if(x<2||x>W-2||y<2||y>H-2)continue;
    if(part==='whole'&&z<0&&(flu||text!=='ファイバー'||Math.hypot(tmp.x*W/2-px*unit,tmp.y*H/2+py*unit)<46*unit))continue;
    if(!flu&&part==='capsid'&&z<0)continue;
    if(!flu&&part==='section'){
     if((text==='二本鎖DNA'||text==='コアタンパク質')&&front<.34)continue;
     if((text==='ヘキソン'||text==='ペントン基部'||text==='ファイバー')&&z<0&&Math.hypot(tmp.x*W/2-px*unit,tmp.y*H/2+py*unit)<35*unit)continue;
    }
    if(flu&&part==='section'&&(text==='HA'||text==='NA')&&z<0&&Math.hypot(tmp.x*W/2-px*unit,tmp.y*H/2+py*unit)<44*unit)continue;
    const distance=left?x-edge:W-edge-x;
    const penalty=!flu&&distance<13&&Math.abs(y-ty)<24?240:0;
    const d=Math.hypot(tx-x,ty-y)-(part==='whole'?.74:.43)*z*unit+penalty;
    if(d<best){best=d;spot={x,y,text,c,left,ty}}
   }
   if(spot)groups[left?0:1].push(spot);
  }
  for(const group of groups){
   let next=28;
   group.sort((a,b)=>a.ty-b.ty);
   for(const {x,y,text,c,left,ty} of group){
    const w=ctx.measureText(text).width+(narrow?12:18),h=narrow?23:28;
    const bx=left?(narrow?7:17):W-(narrow?7:17)-w;
    const by=Math.max(ty,next,!$('fluOptions').hidden?66:28);
    next=by+h+6;
    ctx.beginPath();ctx.moveTo(x,y);const end=left?bx+w:bx;
    ctx.lineTo(end+(x-end)*.28,by);ctx.lineTo(end,by);ctx.strokeStyle='#00152199';ctx.lineWidth=3;ctx.stroke()
    ctx.strokeStyle=c+'ed';ctx.lineWidth=1.25;ctx.stroke();
    ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='white';ctx.stroke();
    ctx.beginPath();if(ctx.roundRect)ctx.roundRect(bx,by-h*.5,w,h,6);else ctx.rect(bx,by-h*.5,w,h);
    ctx.fillStyle='#092032f2';ctx.fill();ctx.strokeStyle=c+'55';ctx.stroke();
    ctx.fillStyle=c;ctx.fillText(text,bx+w/2,by+.4);
   }
  }
 }
 function request(){if(active&&visible&&!frame&&model)frame=requestAnimationFrame(draw)}
 function draw(now){
  frame=0;if(!active||!visible||!W||!H||!model)return;
  const spin=$('spin').checked&&!down.size;
  if(spin&&now-last<32){request();return}
  if(spin)model.pivot.rotateOnWorldAxis(new T.Vector3(0,1,0),Math.min(80,now-last)*.00028);
  last=now;
  unit=zoom*Math.min(W*(W<510?.92:.98),H-32)/model.span;
  camera.right=W/(2*unit);camera.left=-camera.right;camera.top=H/(2*unit);camera.bottom=-camera.top;
  const bound=model.span*.38;
  px=Math.max(-bound,Math.min(bound,px));py=Math.max(-bound,Math.min(bound,py));
  camera.left-=px;camera.right-=px;camera.top+=py;camera.bottom+=py;
  model.moving?.((spin||down.size>0)&&zoom<1.85);
  camera.updateProjectionMatrix();renderer.render(scene,camera);annotate();
  if(spin)request()
 }
 function reset(){
  px=py=0;zoom=1;model?.pivot.quaternion.identity();request()
 }
 function select(k,mode){
  const data=info[kind],record=data.modes[k];
  if(!record||!renderer)return;
  const opts=data.options?.[k]||[],view=mode||opts[0]?.[0];
  const note=(view==='side'&&k!=='core'?null:data.notes?.[view])||record.slice(1,3);
  const hold=model&&part===k&&mode&&
   (kind==='adeno'?(k==='section'&&view!=='outer'&&activeView!=='outer'||k==='core'&&view!=='duplex'&&activeView!=='duplex'):
    ((k==='core'&&['single','rna'].includes(view)&&['single','rna'].includes(activeView))||
     (k==='section'&&view!==activeView)));
  const next=virusSurfaceModel(T,kind,k,view);
  if(hold)next.pivot.quaternion.copy(model.pivot.quaternion);
  if(model){scene.remove(model.pivot);model.dispose()}
  model=next;scene.add(model.pivot);part=k;activeView=view;
  $('finePart').textContent=note[0];$('fineNote').textContent=note[1];$('origin').textContent=note[2]||record[3];
  const options=$('fluOptions');
  options.hidden=!opts.length;
  if(options.dataset.part!==kind+'-'+k){
   options.dataset.part=kind+'-'+k;
   options.replaceChildren(...opts.map(([value,name])=>{
    const b=document.createElement('button');b.dataset.mode=value;b.textContent=name;
    b.onclick=()=>{ $('spin').checked=false;select(k,value) };return b
   }))
  }
  options.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===view));
  pane.querySelectorAll('[data-part]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.part===k));
  $('fineWait').hidden=true;
  if(hold)request();else reset();
 }
 // Load only the molecular surfaces for the selected viewer.
 function loadSurfaces(k){
  if(!surfaceLoads[k])surfaceLoads[k]=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src=k==='flu'?'flu-surface.js?v=flu2':'adeno-surface.js?v=adeno1';
   script.onload=()=>window[k+'Surface']?resolve():reject(new Error('Missing molecular surfaces'));
   script.onerror=()=>reject(new Error('Surface data unavailable'));
   document.head.append(script);
  });
  return surfaceLoads[k];
 }
 function show(k){
  active=true;kind=k;visible=true;
  const data=info[k];
  pane.classList.remove('fine-fallback');
  $('precise').classList.add('molecule-fine');
  pane.querySelector('.fine-guide').textContent=matchMedia('(pointer:coarse)').matches?'1本指で回転・2本指で拡大と移動':'ドラッグで回転・Shift＋ドラッグで移動';
  $('fineTitle').textContent=data.name;$('fineTag').textContent=data.tag;
  if(!window[k+'Surface']){
   if(model){scene.remove(model.pivot);model.dispose();model=null}
   $('fineWait').hidden=false;$('fineWait').textContent='立体構造を読み込んでいます…';
   $('fluOptions').hidden=true;
   $('focusRow').replaceChildren();$('legend').replaceChildren();$('fineSource').replaceChildren();
   $('finePart').textContent=$('origin').textContent=$('fineNote').textContent='';
   loadSurfaces(k).then(()=>{if(active&&kind===k)show(k)}).catch(()=>{
    delete surfaceLoads[k];
    if(active&&kind===k){
     const retry=document.createElement('button');retry.textContent='再読み込み';retry.onclick=()=>show(k);
     $('fineWait').replaceChildren('構造データを読み込めませんでした。',retry)
    }
   });
   return;
  }
  $('focusRow').replaceChildren(...Object.entries(data.modes).map(([p,[name]])=>{
   const b=document.createElement('button');b.textContent=name;b.dataset.part=p;b.onclick=()=>select(p);return b
  }));
  $('legend').replaceChildren(...data.legend.map(([color,name,note,p,mode])=>{
   const b=document.createElement('button'),dot=document.createElement('i'),strong=document.createElement('strong'),sub=document.createElement('small');
   dot.style.background=color;strong.textContent=name;sub.textContent=note;b.append(dot,strong,sub);b.onclick=()=>select(p,mode);return b;
  }));
  $('fineSource').innerHTML='<h2>モデルの根拠と省略</h2><p>'+data.sources+'</p><p>色は観察用です。スケールは模型上の目安です。</p>'+
   data.refs.map(([text,url])=>'<a href="'+url+'">'+text+' ↗</a>').join('　');
  try{
   if(!renderer)init();resize();select('whole');
  }catch(err){
   const wait=$('fineWait');
   wait.hidden=false;wait.textContent='精密3Dを表示できません。WebGLが利用できる環境でお試しください。';
   {
    const name=k==='flu'?'インフルエンザウイルス':'アデノウイルス';
    const full=document.createElement('a'),img=document.createElement('img');
    full.href=img.src=k+'-overview.jpg';
    img.alt=name+'の全体と断面の静止画を開く';
    full.append(img);wait.prepend(full);
    $('origin').textContent='静止画';
    $('finePart').textContent=name+'の全体と断面';
    $('fineNote').textContent=k==='adeno'?'左は殻とファイバー、右は殻の内側にある二本鎖DNAとコアタンパク質を示しています。画像を選ぶと拡大して観察できます。':'左は表面のHAとNA、右は膜の内側に収まるRNAとタンパク質の複合体を示しています。画像を選ぶと拡大して観察できます。';
    pane.classList.add('fine-fallback');
    $('legend').querySelectorAll('button').forEach(b=>b.disabled=true);
   }
   console.error(err)
  }
 }
 function hide(){
  active=false;down.clear();$('spin').checked=false;
  if(pane.classList.contains('expanded'))expand(false);
  if(model){scene.remove(model.pivot);model.dispose();model=null}
 }
 function scale(q){zoom=Math.min(9,Math.max(.58,zoom*q));request()}
 function rotate(dx,dy){
  if(model)model.pivot.quaternion.premultiply(new T.Quaternion().setFromEuler(new T.Euler(dy*.009,dx*.009,0,'YXZ'))).normalize();
  request()
 }
 canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0015))};
 canvas.onpointerdown=e=>{$('spin').checked=false;canvas.setPointerCapture(e.pointerId);down.set(e.pointerId,e)};
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{down.delete(e.pointerId);request()};
 canvas.onpointermove=e=>{
  const old=down.get(e.pointerId);if(!old)return;
  const dx=e.clientX-old.clientX,dy=e.clientY-old.clientY;
  if(unit&&(e.shiftKey||down.size===2)){
   px+=dx/(unit*down.size);py+=dy/(unit*down.size);request();
  }
  if(down.size===2){
   const other=Array.from(down.values()).find(p=>p!==old),dist=p=>Math.max(1,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY));
   const before=zoom;
   scale(dist(e)/dist(old));
   if(unit){
    // Keep the point between the fingers stationary as the scale changes.
    const b=canvas.getBoundingClientRect(),delta=(before/zoom-1)/unit;
    px+=((e.clientX+other.clientX)/2-b.left-b.width/2)*delta;
    py+=((e.clientY+other.clientY)/2-b.top-b.height/2)*delta;
   }
  }else if(!e.shiftKey)rotate(dx,dy);
  down.set(e.pointerId,e);
 };
 canvas.onkeydown=e=>{
  const pair={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];
  if(pair){e.preventDefault();rotate(...pair)}
  else if(['+','='].includes(e.key))scale(1.25);else if(e.key==='-')scale(.8);else if(e.key==='Home')reset()
 };
 $('less').onclick=()=>scale(.8);$('more').onclick=()=>scale(1.25);
 $('homeView').onclick=()=>{$('spin').checked=false;reset()};
 $('nameTags').onchange=$('spin').onchange=request;
 function expand(on){
  document.body.classList.toggle('fine-expanded',on);
  pane.classList.toggle('expanded',on);$('expand').setAttribute('aria-pressed',on);
  $('expand').setAttribute('aria-label',$('expand').title=on?'全画面を終了':'全画面表示');resize()
 }
 $('expand').onclick=()=>expand(!pane.classList.contains('expanded'));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active)expand(false)});
 return {show,hide};
})();
