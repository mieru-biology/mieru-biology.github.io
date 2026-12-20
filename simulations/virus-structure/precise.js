'use strict';
window.preciseAtlas=(()=>{
 const $=id=>document.getElementById(id);
 const stage=$('fineScene'),pane=$('finePane'),canvas=$('fineCanvas'),overlay=$('fineLabels'),ctx=overlay.getContext('2d');
 const T=window.THREE;
 const info={
  flu:{
   name:'インフルエンザA型ウイルス',tag:'エンベロープあり・RNA',
   modes:{
    whole:['全体','膜に並ぶ2種類の突起','赤いHAと青いNAを見比べよう。どちらも脂質の膜に埋め込まれたタンパク質です。下のボタンで、それぞれの立体構造を取り出して観察できます。','構造データ＋模式配置'],
    section:['断面','膜のすぐ内側には何がある？','手前の膜を取り除いた断面です。緑の脂質二重層の内側にM1タンパク質の層があり、その内側にRNAとタンパク質の複合体（RNP）が収まります。','構造データ＋模式配置'],
    core:['8分節のRNA','中心に1本、周りに7本','8本の一本鎖RNAは、それぞれタンパク質と結合してRNPをつくります。上から眺めて、中央の1本と周囲の7本を数えてみましょう。','内部の模式復元'],
    ha:['HA','ヘマグルチニン（HA）','3つの単位が集まった三量体です。膜側の細長い茎部と、外に突き出た頭部を回して観察できます。細胞への結合や膜の融合に関わります。','PDB 2HMG ・ 三量体'],
    na:['NA','ノイラミニダーゼ（NA）','4つの単位が集まった四量体です。頭部は構造データを使い、膜につながる細長い柄は模式的に補いました。新しいウイルス粒子の放出を助けます。','PDB 9MQW ・ 四量体']
   },
   legend:[['#ea705e','HA','ヘマグルチニン','ha'],['#418fc8','NA','ノイラミニダーゼ','na'],['#52af9d','エンベロープ','脂質二重層','section'],['#ce9846','M1','膜の内側を支える層','section'],['#8766b4','RNP','RNAとタンパク質の複合体','core']],
   sources:'HAは<a href="https://www.rcsb.org/structure/2HMG">PDB 2HMG</a>、NAの頭部は<a href="https://www.rcsb.org/structure/9MQW">PDB 9MQW</a>の表面を簡略化して表示。異なるH3N2株の構造を組み合わせています。糖鎖は省略し、膜、内部、突起の数や位置は球形の粒子を例に模式化しました。',
   refs:[['表面の突起と膜','https://doi.org/10.1073/pnas.0607614103'],['RNPの配置','https://pmc.ncbi.nlm.nih.gov/articles/PMC5013298/']]
  },
  adeno:{
   name:'ヒトアデノウイルス5型',tag:'エンベロープなし・DNA',
   modes:{
    whole:['全体','殻の頂点から伸びる繊維','青いタンパク質が並んだ殻がカプシドです。正二十面体の12か所の頂点から、オレンジ色のファイバーが1本ずつ伸びています。','PDB 6B1T ＋ 模式復元'],
    section:['断面','殻の内側にあるもの','カプシドの手前の一部を取り外しました。殻の内側には、タンパク質と結合した二本鎖DNAが収まっています。脂質の膜はありません。','構造データ＋模式配置'],
    capsid:['カプシド','殻を組み立てる2種類の部品','ファイバーを隠すと、面に並ぶ水色のヘキソン240個と、頂点に位置する濃い青のペントン基部12個が見分けられます。','PDB 6B1T ・ 主要な殻タンパク質'],
    hexon:['ヘキソン','ヘキソンの三量体','1個のヘキソンは、3つのタンパク質からできています。回転させて上側の3つの突起と、下側の六角形に近い輪郭を見比べましょう。','PDB 6B1T ・ 三量体'],
    penton:['ペントン基部','頂点の五量体','5つのタンパク質が集まったペントン基部です。正二十面体の頂点に位置し、ファイバーを支えます。上から見ると、中央を囲む5つの単位を確認できます。','PDB 6B1T ・ 五量体'],
    core:['DNA','二本鎖DNAとタンパク質','1本の直鎖状の二本鎖DNAが、コアタンパク質と結合して収納されます。ここではDNAを短くし、二重らせんを太く描いています。','内部の模式復元']
   },
   legend:[['#80bdda','ヘキソン','面をつくる三量体','hexon'],['#25628b','ペントン基部','頂点の五量体','penton'],['#e88c4a','ファイバー','頂点から伸びる繊維','whole'],['#9361bc','二本鎖DNA','遺伝情報を担う核酸','core'],['#479b90','コアタンパク質','DNAと結合','core']],
   sources:'ヘキソンとペントン基部は、クライオ電子顕微鏡で得られた<a href="https://www.rcsb.org/structure/6B1T">PDB 6B1T</a>の座標と対称性に基づく表面モデルです。小さな補助タンパク質は省略し、ファイバーと内部のDNA・タンパク質は模式的に補いました。',
   refs:[['カプシドの構造','https://doi.org/10.1128/JVI.00850-17'],['形と大きさ（ICTV）','https://ictv.global/report/chapter/adenoviridae/adenoviridae']]
  }
 };
 let kind,part,model,scene,camera,renderer,W,H,zoom=1,unit,active=false,visible=true,frame=0,last=0;
 const down=new Map();
 function init(){
  renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  scene=new T.Scene();camera=new T.OrthographicCamera(-1,1,1,-1,.1,900);camera.position.z=400;
  const light=new T.DirectionalLight(0xfff8f3,2.18),rim=new T.DirectionalLight(0xd1efff,1.65);
  light.position.set(-4,6,5);rim.position.set(4,2,-3);
  scene.add(new T.HemisphereLight(0xf5ffff,0xe2e0eb,1.76),light,rim);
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
  const narrow=W<540,sz=narrow?11:13;
  ctx.clearRect(0,0,W,H);
  const bar=[.1,.2,.5,1,2,5,10,20,50,100,200].filter(v=>v*unit<(narrow?66:105)).pop()||.1;
  const x0=17,y0=H-16;
  ctx.beginPath();ctx.moveTo(x0,y0-5);ctx.lineTo(x0,y0);ctx.lineTo(x0+bar*unit,y0);ctx.lineTo(x0+bar*unit,y0-5);
  ctx.strokeStyle='#345846';ctx.lineWidth=1.6;ctx.stroke();ctx.font='600 11px system-ui';ctx.fillStyle='#345846';
  ctx.textAlign='left';ctx.textBaseline='bottom';ctx.fillText(bar+' nm',x0,y0-6);
  if(!$('nameTags').checked)return;
  ctx.font='600 '+sz+'px system-ui';ctx.textBaseline='middle';ctx.textAlign='center';
  const tmp=new T.Vector3(),groups=[[],[]];
  for(const label of model.marks){
   const {anchors,text,height,left,c}=label;
   const tx=left?W*.14:W*.86,ty=height*H;
   let best=Infinity,spot;
   for(const p of anchors){
    tmp.copy(p).applyMatrix4(model.root.matrixWorld);
    const z=tmp.z;tmp.project(camera);
    const x=(1+tmp.x)*W/2,y=(1-tmp.y)*H/2;
    if(x<2||x>W-2||y<2||y>H-2)continue;
    const d=Math.hypot(tx-x,ty-y)-.43*z*unit;
    if(d<best){best=d;spot={x,y,text,c,left,ty}}
   }
   if(spot)groups[left?0:1].push(spot);
  }
  for(const group of groups){
   let next=28;
   group.sort((a,b)=>a.ty-b.ty);
   for(const {x,y,text,c,left,ty} of group){
    const w=ctx.measureText(text).width+(narrow?12:18),h=narrow?23:28;
    const bx=left?(narrow?7:17):W-(narrow?7:17)-w,by=Math.max(ty,next);
    next=by+h+6;
    ctx.beginPath();ctx.moveTo(x,y);const end=left?bx+w:bx;
    ctx.lineTo(end+(x-end)*.28,by);ctx.lineTo(end,by);ctx.strokeStyle=c+'cd';ctx.lineWidth=1.2;ctx.stroke();
    ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='white';ctx.stroke();
    ctx.beginPath();if(ctx.roundRect)ctx.roundRect(bx,by-h*.5,w,h,6);else ctx.rect(bx,by-h*.5,w,h);
    ctx.fillStyle='rgba(255,255,255,.96)';ctx.fill();ctx.strokeStyle=c+'55';ctx.stroke();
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
  camera.updateProjectionMatrix();renderer.render(scene,camera);annotate();
  if(spin)request()
 }
 function reset(){
  zoom=1;model?.pivot.quaternion.identity();request()
 }
 function select(k){
  const record=info[kind].modes[k];
  if(!record||!renderer)return;
  if(model){scene.remove(model.pivot);model.dispose();model=null}
  model=virusSurfaceModel(T,kind,k);scene.add(model.pivot);part=k;
  $('finePart').textContent=record[1];$('fineNote').textContent=record[2];$('origin').textContent=record[3];
  pane.querySelectorAll('[data-part]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.part===k));
  $('fineWait').hidden=true;
  reset();
 }
 function show(k){
  active=true;kind=k;visible=true;
  const data=info[k];
  $('fineTitle').textContent=data.name;$('fineTag').textContent=data.tag;
  $('focusRow').replaceChildren(...Object.entries(data.modes).map(([p,[name]])=>{
   const b=document.createElement('button');b.textContent=name;b.dataset.part=p;b.onclick=()=>select(p);return b
  }));
  $('legend').replaceChildren(...data.legend.map(([color,name,note,p])=>{
   const b=document.createElement('button'),dot=document.createElement('i'),strong=document.createElement('strong'),sub=document.createElement('small');
   dot.style.background=color;strong.textContent=name;sub.textContent=note;b.append(dot,strong,sub);b.onclick=()=>select(p);return b;
  }));
  $('fineSource').innerHTML='<h2>モデルの根拠と省略</h2><p>'+data.sources+'</p><p>色は観察用です。スケールは模型上の目安です。</p>'+
   data.refs.map(([text,url])=>'<a href="'+url+'">'+text+' ↗</a>').join('　');
  try{
   if(!renderer)init();resize();select('whole');
  }catch(err){
   $('fineWait').hidden=false;$('fineWait').textContent='精密3Dを表示できません。WebGLが利用できる環境でお試しください。';console.error(err)
  }
 }
 function hide(){
  active=false;down.clear();$('spin').checked=false;
  if(pane.classList.contains('expanded'))expand(false);
  if(model){scene.remove(model.pivot);model.dispose();model=null}
 }
 function scale(q){zoom=Math.min(5.5,Math.max(.58,zoom*q));request()}
 function rotate(dx,dy){
  if(model)model.pivot.quaternion.premultiply(new T.Quaternion().setFromEuler(new T.Euler(dy*.009,dx*.009,0,'YXZ'))).normalize();
  request()
 }
 canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0015))};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);down.set(e.pointerId,e)};
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{down.delete(e.pointerId);request()};
 canvas.onpointermove=e=>{
  const old=down.get(e.pointerId);if(!old)return;
  if(down.size===2){
   const other=Array.from(down.values()).find(p=>p!==old),dist=p=>Math.max(1,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY));
   scale(dist(e)/dist(old));
  }else rotate(e.clientX-old.clientX,e.clientY-old.clientY);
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
