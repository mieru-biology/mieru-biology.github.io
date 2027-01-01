'use strict';
(()=>{
const $=id=>document.getElementById(id),$$=s=>Array.from(document.querySelectorAll(s)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=v=>clamp(v,0,1)**2*(3-2*clamp(v,0,1));
const paths={
flip:'<path d="M12 2v3m0 4v6m0 4v3M8 5 2 17h6zM16 5l6 12h-6z"/><path d="M16 5l6 12h-6z" fill="currentColor" opacity=".4"/>',
help:'<circle cx="12" cy="12" r="9.6"/><path d="M9.4 9a2.65 2.65 0 1 1 4.6 1.9C12.8 12 12 12.3 12 14m0 3h.01"/>',
expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
reduce:'<path d="M9 4v5H4m11-5v5h5M4 15h5v5m6 0v-5h5"/>',
outer:'<circle cx="12" cy="12" r="9.5"/><path d="M3 12c0 5 18 5 18 0M12 2.5c-6 2.3-6 16.7 0 19m0-19c6 2.3 6 16.7 0 19"/>',
cut:'<path d="M12 2.5a9.5 9.5 0 1 0 0 19z" fill="currentColor" fill-opacity=".2"/><path d="M15.6 3.3a9.5 9.5 0 0 1 0 17.4" stroke-dasharray="2.3 3.5"/>',
xray:'<circle cx="9" cy="12" r="7"/><circle cx="15" cy="12" r="7" fill="currentColor" fill-opacity=".15"/>',
rotate:'<path d="M5.1 8.2C1 9.5.8 13.5 5.4 15.2c4.2 1.6 11.6 1.1 15-1.1 3.1-2 1.1-5.1-1-5.9M8 12.8l-3 2.6 3.1 3.1"/><path d="M6 11.8a6 6 0 1 1 12 0M10 18a6 6 0 0 0 5.6-.8"/>',
plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
focus:'<circle cx="12" cy="12" r="7.1"/><circle cx="12" cy="12" r="2.2"/><path d="M2 12h3m14 0h3M12 2v3m0 14v3"/>',
hand:'<path d="M7 14V6a1.65 1.65 0 0 1 3.3 0v6-8a1.65 1.65 0 0 1 3.3 0v8-6a1.65 1.65 0 0 1 3.3 0v7-4a1.65 1.65 0 0 1 3.3 0v6c0 4-3 7-7 7-3 0-4.3-.5-6-2.5L3 14c-1.2-1.7.8-3.7 2.3-2.3z"/>',
sliders:'<path d="M3 6h4m5 0h9M3 12h10m5 0h3M3 18h4m5 0h9"/><circle cx="9" cy="6" r="2.2"/><circle cx="16" cy="12" r="2.2"/><circle cx="9" cy="18" r="2.2"/>',
play:'<path fill="currentColor" stroke="none" d="M7 4.8q0-1.6 1.6-.8l12 7.2q1.3.8 0 1.6L8.6 20q-1.6.8-1.6-.8z"/>',pause:'<path stroke-width="4" d="M8 5.6v12.8m8-12.8v12.8"/>',
prev:'<path d="M5 5v14M18.5 5l-10 7 10 7z" fill="currentColor"/>',next:'<path d="M19 5v14M5.5 5l10 7-10 7z" fill="currentColor"/>',
back:'<path d="M3 11a9 9 0 1 1 2.5 7M3 5v6h6"/><path d="M11 8.8v6.4l5-3.2z" fill="currentColor"/>',
down:'<path d="m6 9 6 6 6-6"/>',book:'<path d="M2 5q5-2.4 10 .4 5-2.8 10-.4v14q-5-2.4-10 .4Q7 16.6 2 19zM12 5.4v14"/>',close:'<path d="M6 6l12 12M6 18 18 6"/>'
};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[n]+'</svg>';
$$('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));
const stages=[
 ['受精','受精','精子と卵','卵の上側は色素の多い<strong>動物半球</strong>、下側は卵黄の多い<strong>植物半球</strong>です。精子は動物半球側から進入します。'],
 ['受精卵','卵割の前','受精卵','受精卵はまだ1個の細胞です。次の卵割で、胚全体の大きさと細胞の数はそれぞれどう変わるでしょうか。'],
 ['2細胞','第1卵割','2細胞期','動物極から植物極へ分裂溝が進み、卵全体が2つの<strong>割球</strong>に分かれます。卵全体が分かれる卵割を<strong>全割</strong>といいます。'],
 ['4細胞','第2卵割','4細胞期','第1卵割面にほぼ直交する面で分かれます。「動物極側」から見ると、2本の溝が十字に交わっています。'],
 ['8細胞','第3卵割','8細胞期','卵割面が赤道より<strong>動物極側</strong>にずれます。上に小さな割球が4個、卵黄の多い下に大きな割球が4個できます。このような卵割を<strong>不等割</strong>といいます。'],
 ['16細胞','第4卵割','16細胞期','上下の割球がそれぞれ縦に分かれます。「動物極側」と「植物極側」から見て、割球の数と大きさを比べてみましょう。'],
 ['32細胞','第5卵割','32細胞期','割球がさらに上下に分かれ、代表的な配置では8個ずつの4段になります。胚全体はほぼ同じ大きさのままです。'],
 ['桑実胚','卵割の進行','桑実胚','小さな割球が集まり、桑の実のように見えます。卵黄の多い植物極側では、動物極側よりも分裂が遅れがちです。'],
 ['胞胚','胞胚の形成','胞胚','<strong>胞胚腔</strong>が動物極側に偏って広がります。多くの卵黄を含む大きな細胞が、胞胚腔の底をつくっています。'],
 ['初期原腸','原腸形成','初期原腸胚','背側に三日月形のくぼみが現れます。細胞は<strong>原口背唇</strong>を回り込み、胚の内側へ移動します。'],
 ['中期原腸','原腸形成','中期原腸胚','<strong>原腸</strong>が広がり、腹側でも細胞が原口の縁を回り込みます。原口から見える卵黄の多い細胞の塊を<strong>卵黄栓</strong>といいます。'],
 ['後期原腸','原腸形成','後期原腸胚','<strong>中胚葉</strong>が外胚葉の内側に広がり、<strong>原腸</strong>が背側に沿って伸びます。原口が狭まり、腹側には小さな胞胚腔が残っています。'],
 ['神経板','神経胚初期','神経板の形成','背側の外胚葉の一部が厚くなり、平らな<strong>神経板</strong>ができます。横断面は上が背側です。直下の中胚葉にある<strong>脊索</strong>を探しましょう。'],
 ['神経溝','神経胚中期','神経溝の形成','神経板の左右が盛り上がって<strong>神経ひだ</strong>となり、中央に<strong>神経溝</strong>ができます。溝の内側の面は、ひだが閉じたあと、どこにくるでしょうか。'],
 ['神経管','神経胚','神経管の形成','左右の神経ひだが合わさり、表皮の下に<strong>神経管</strong>ができます。溝の内側が管の内面になります。神経管はのちに脳と脊髄に分化します。'],
 ['尾芽胚','体の伸長','尾芽胚','頭と尾の区別がはっきりし、後端には<strong>尾芽</strong>が見えます。神経管の左右には、体節が繰り返し並んでいます。'],
 ['幼生','ふ化後','オタマジャクシ','尾びれのある尾を左右に動かして泳ぎます。眼や消化管が発達し、このあと変態を経てカエルの体になります。']
];
const motion=[
 ['受精の進行','精子と卵が融合します。卵は動物極を上にして、最初の卵割へ進みます。'],
 ['第1卵割','動物極側に現れた分裂溝が、卵黄の多い植物極側に向かって深くなっていきます。'],
 ['第2卵割','最初の卵割面とほぼ直交する方向に、2本目の分裂溝が伸びます。'],
 ['第3卵割','割球を上下に分ける溝が現れます。分裂する位置は赤道よりどちらの極に近いでしょうか。'],
 ['第4卵割','小さな割球と大きな割球が、それぞれ縦に分かれます。'],
 ['第5卵割','割球が上下に分かれ、動物極側と植物極側で大きさの差が見られます。'],
 ['第6卵割','動物極側の分裂が先に進み、割球ごとに分裂のタイミングがずれていきます。'],
 ['胞胚腔の拡大','卵割がさらに進み、内部の液体で満たされた空間が動物極側で広がっていきます。'],
 ['原口の形成','植物半球の背側がくぼみ、<strong>原口</strong>ができます。縁に近づく細胞を追いましょう。'],
 ['原腸の拡大','<strong>原口背唇</strong>を回り込んだ細胞は、外側の細胞層に沿って動物極側へ進みます。外側の層は植物極側へ広がります。'],
 ['原口の縮小','<strong>原口背唇</strong>が腹側の縁（原口腹唇）に近づき、卵黄栓の見える部分が小さくなります。'],
 ['神経板の広がり','ここからは背側に注目します。脊索などからの働きかけで、外胚葉の一部が神経組織になります。'],
 ['神経板の折れ曲がり','神経板の中央がくぼみ、<strong>神経溝</strong>が深くなります。左右で盛り上がる<strong>神経ひだ</strong>に注目しましょう。'],
 ['神経ひだの接近','左右の<strong>神経ひだ</strong>が内側に曲がり、背側の中央に近づきます。溝の内側の面を目で追ってみましょう。'],
 ['尾芽の形成','頭尾方向に胚が伸び、尾になる部分が後方へ突き出します。'],
 ['幼生への発達','ふ化を経て尾が伸び、泳ぐための筋肉やひれが発達します。']
];
// Preserve all existing stage URLs, including tailbud (15) and larva (16).
const limit=stages.length-1;
const advanced=['神経胚後期','神経胚後期','中胚葉の分化','<strong>体節</strong>のすぐ腹側にある<strong>腎節</strong>は、<strong>側板</strong>とつながっています。側板が二層に分かれ、その間の<strong>体腔</strong>が腎節の付け根まで続きます。'];
const steps=stages.map((_,i)=>i);steps.splice(15,0,14.5);
const chapterAt=i=>i===14.5?advanced:stages[i];
const tissueNotes={
 '脊索':'神経管のすぐ下を頭から尾に向かって走り、胚の体軸を支えます。神経管と脊索は由来する胚葉が異なります。',
 '体節':'脊索の左右で中胚葉が前から順に区切られます。体節は骨格筋や椎骨などのもとになります。',
 '腎節':'体節と側板の間にある中間中胚葉です。胴の前方では、その一部が膨らみ、幼生の腎臓のもとになる前腎原基ができます。',
 '側板':'体壁側と内臓側の二層に分かれます。間のすき間が体腔です。内胚葉に囲まれた原腸腔と見比べましょう。'
};
let crestRun=false,crestDone=false,crestHits=[],crestTap=null;
let focus='',neuralRun=false,kidneyRun=false,gasRun=false,freeCut=false;
const gastrulating=at=>at>=8&&at<=11;
let autoPaint=false,paintChosen=false;
let flipped=false,roll=0;
function setFlip(on){
 flipped=!!on;
 $('flipX').setAttribute('aria-pressed',flipped);
 document.querySelector('.lab').classList.toggle('mirrored',flipped);
 $('gasCompare').href='?stage=10&view=blastopore'+(flipped?'&flip=1':'');
 dirty=true;
}
$('flipX').onclick=()=>setFlip(!flipped);
const neuralStage=at=>at>=11.65&&at<=15;
const crestStage=()=>t>=11.65&&t<15.20;
const crestVisible=()=>crestStage()&&$('crest').checked;
const renalStage=at=>at>=14.38&&at<=15;
function pickTissue(value){
 focus=value;
 for(const b of $$('[data-organ]'))b.setAttribute('aria-pressed',b.dataset.organ===value);
 $('organNote').hidden=!value;$('organNote').textContent=tissueNotes[value]||'';
 dirty=true;
}

const chosen=Number(new URLSearchParams(location.search).get('stage')??4);
const start=steps.includes(chosen)?chosen:4;
let t=start,playing=false,rotating=false,clock=0,manual=false,mode='outer',heading=.31,tilt=.34,zoom=1,dirty=true,lastStage=-1,lastText='',autoCamera=true,viewTween=null;
const view=$('view'),field=$('field'),notes=$('notes'),ctx=notes.getContext('2d'),T=THREE,camera=new T.OrthographicCamera(-2,2,2,-2,.01,25),eye=new T.Vector3(),plane=new T.Plane(),scene=new T.Scene();
let renderer,software=false,W=0,H=0,px=1,scale=1,lastFrame=0,prevStamp=0;
const params={alpha:true,antialias:true,powerPreference:'high-performance',premultipliedAlpha:true};
const context=view.getContext('webgl2',params)||view.getContext('webgl',params);
if(context){renderer=new T.WebGLRenderer({...params,canvas:view,context});renderer.localClippingEnabled=true;renderer.setClearColor(0xffffff,0)}
else{renderer=makeSoftware(view);software=true}
scene.add(camera);scene.add(new T.HemisphereLight(0xfffefa,0xffe8d7,1.65));
const sun=new T.DirectionalLight(0xfffdf5,2.05),rim=new T.DirectionalLight(0xcdf9ff,1.3);
sun.position.set(-3,4,4);rim.position.set(3,3,-4);camera.add(sun,rim);
const aim=new T.Object3D();aim.position.set(0,0,-1);camera.add(aim);sun.target=rim.target=aim;
const models=[makeCleavage(),makeGastrula(),makeLarva()];
for(let m of models)scene.add(m.root);
const chapterEls=steps.map(i=>{
 const [short,cat,name]=chapterAt(i);
 let b=document.createElement('button');b.innerHTML='<img alt="" draggable="false" src="stage-'+i+'.png'+(i>=8&&i<=11?'?v=dorsal01':i===14.5?'?v=nephric2':i>=12&&i<=14?'?v=neurula3':'')+'"><span>'+short+'</span>';const title=i===14.5?short+'（'+name+'）':name;b.setAttribute('aria-label',title);b.title=title;
 b.dataset.step=i;b.onclick=()=>seek(i,true);$('chapters').append(b);return b;
});
const dots=steps.map(i=>{let d=document.createElement('b');d.style.left=100*i/limit+'%';document.querySelector('.bar').append(d);return d});
let miniTitle=document.createElement('span');miniTitle.id='theaterTitle';miniTitle.hidden=true;field.append(miniTitle);
function size(){
 const resized=W!==field.clientWidth;
 W=field.clientWidth;H=field.clientHeight;px=Math.min(devicePixelRatio||1,2);
 renderer.setPixelRatio(software?Math.min(1.4,px,Math.sqrt((playing||rotating||fingers.size?250000:820000)/(W*H))):Math.min(px,Math.sqrt(2250000/(W*H))));renderer.setSize(W,H,false);
 if(resized&&lastStage>=0)chapterScroll(lastStage,false);
 notes.width=Math.round(W*px);notes.height=Math.round(H*px);ctx.setTransform(px,0,0,px,0,0);dirty=true;
}
// Resizing clears both canvases. Do so immediately before rendering, never
// in the observer between a completed frame and the browser's paint.
new ResizeObserver(()=>{dirty=true}).observe(field);
function chapterScroll(i,live){
 let el=chapterEls[i],row=$('chapters');
 if(!el)return;
 let x=el.getBoundingClientRect(),r=row.getBoundingClientRect();
 if(x.left<r.left+10||x.right>r.right-14)row.scrollTo({left:row.scrollLeft+(x.left+x.width/2)-(r.left+r.width/2),behavior:live?'smooth':'instant'});
}
function defaultMode(at){
 return (at>=7.4&&at<11.2)||(at>=11.7&&at<14.99)?'cut':'outer';
}
function setMode(m,action=false){
 mode=m;if(action)manual=true;
 // The upper cut control follows the camera. The neurula preset fixes
 // the section in the embryo so a drag can reveal the intact far side.
 freeCut=action&&m==='cut';
 for(let b of $$('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===mode);
 $('depthRow').hidden=mode!=='cut';$('depth').value=0;
 if(action&&t>7){let [a,b]=natural(t);turn(a,b);autoCamera=true}
 if(action)showText();
 dirty=true;
}
function switchAuto(){
 if(!manual&&!kidneyRun&&!crestRun&&mode!==defaultMode(t)){
  setMode(defaultMode(t));
  if(!rotating){autoCamera=true;viewTween=null}
 }
}
function showText(){
 const detailed=renalStage(t);
 const gas=gastrulating(t);
 $('gasPlay').hidden=!gas;
 $('gasLinks').hidden=!gas;
 const gasText=gasRun?(playing?'一時停止':'続きから'):'原腸形成を再生';
 if($('gasPlay').textContent!==gasText)$('gasPlay').innerHTML=icon(gasRun&&playing?'pause':'play')+gasText;
 if(!paintChosen){
   if(t>=7.74&&t<=11&&!$('color').checked){$('color').checked=true;autoPaint=true}
   if((t<7.74||t>11)&&autoPaint){$('color').checked=false;autoPaint=false}
 }
 $('neuralPlay').hidden=!neuralStage(t);
 $('crestRow').hidden=!crestStage();
 $('crestPanel').hidden=!crestVisible();
 const crestText=crestRun?(playing?'一時停止':'続きから'):'神経堤細胞の移動を再生';
 if($('crestPlay').textContent!==crestText)$('crestPlay').innerHTML=icon(crestRun&&playing?'pause':'play')+crestText;
 const buttonText=neuralRun?(playing?'一時停止':'続きから'):'神経胚を再生';
 if($('neuralPlay').textContent!==buttonText)$('neuralPlay').innerHTML=icon(neuralRun&&playing?'pause':'play')+buttonText;
 $('organPanel').hidden=!detailed;
 const kidneyText=kidneyRun?(playing?'一時停止':'続きから'):'前腎原基の形成を再生';
 if($('kidneyPlay').textContent!==kidneyText)$('kidneyPlay').innerHTML=icon(kidneyRun&&playing?'pause':'play')+kidneyText;
 if(!detailed&&focus)pickTissue('');

 const idx=Math.min(limit,Math.floor(t+.00001)),frac=t-idx;
 let on=frac>.04&&frac<.91&&idx<limit;
 let n=Math.min(limit,idx+(frac>=.91?1:0)),stage=stages[n],name=on?motion[idx][0]:stage[2],
 kind=on?(idx>=1&&idx<7?(2**(idx-1)+' → '+2**idx+' 細胞'):stages[idx+1][1]):stage[1];
 let prose=on?motion[idx][1]:stage[3];
 if(detailed&&t>=14.58&&mode!=='outer'){
   kind='尾芽胚初期';
   if(t<14.79){
     name='腎節の膨らみ';
     prose='胴の前方で、左右の<strong>腎節</strong>の一部が厚くなります。膨らみの根元はどう変化するでしょうか。';
   }else if(t<14.96){
     name='前腎原基の分離';
     prose='膨らみの根元がくびれ、<strong>前腎原基</strong>が周囲の中胚葉から分かれます。側板に続く部分にも注目しましょう。';
   }else{
     kind='尾芽胚';name='前腎原基の形成';
     prose='左右の<strong>前腎原基</strong>に小さな管腔ができ始めます。側板の二層の間にある体腔と見比べましょう。';
   }
 }
 else if(detailed&&t<14.58){name=advanced[2];kind=advanced[1];prose=advanced[3]}
 else if(t>14.04&&t<14.38){kind='神経胚後期';name='中胚葉の分化が進む';prose='体節の腹側に、側板と連続した腎節が見えてきます。側板の中にもすき間ができます。'}
 else if(t>=13.76&&t<13.91){kind='神経胚';name='神経管の閉鎖';prose='左右の神経ひだが合わさると、溝の内側が<strong>神経管</strong>の内面になります。管は表皮から分かれていきます。'}
 const watching=gas&&mode==='cut'&&$('flow').checked;
 if(watching&&t<=9.04){
   if(name==='胞胚')prose='<strong>胞胚腔</strong>は動物極側にあり、卵黄を多く含む細胞がその底をつくります。';
   if(name==='初期原腸胚')prose='背側に三日月形のくぼみが現れ、細胞が<strong>原口背唇</strong>を回り込みます。';
   prose+=' 正中断面の<strong>白い丸</strong>は予定中胚葉の細胞です。';
 }
 if(crestDone&&crestVisible()&&t===15&&!focus){
   kind='尾芽胚';name='神経堤細胞の分化';
   prose='移動した<strong class="violet">神経堤細胞</strong>は、やがて末梢神経系の神経細胞や色素細胞などになります。紫の細胞をタップしてみましょう。';
 }else if(crestRun&&crestVisible()){
   const moving=t>=14.70;
   kind=moving?'尾芽胚':'神経胚後期';
   name=moving?'神経堤細胞の移動':'神経管の背側';
   prose=moving?'紫の細胞が<strong>神経管と体節の間</strong>を進みます。表皮に沿って進む細胞も探してみましょう。':'神経管の背側に集まった<strong class="violet">神経堤細胞</strong>が、どの組織の間を通るか見てみましょう。';
 }
 const textKey=name+(watching?'_flow':'');
 if(lastText!==textKey){
  $('stageName').textContent=miniTitle.textContent=name;$('kind').textContent=kind;
  $('description').innerHTML=prose;lastText=textKey;
 }
 const stageIndex=steps.reduce((a,v,i)=>Math.abs(v-t)<Math.abs(steps[a]-t)?i:a,0);
 if(lastStage!==stageIndex){
  chapterEls.forEach((el,i)=>el.setAttribute('aria-current',i===stageIndex));chapterScroll(stageIndex,lastStage>=0);lastStage=stageIndex;
 }
 $('time').value=t;$('time').setAttribute('aria-valuetext',name);
 document.querySelector('.bar span').style.width=t/limit*100+'%';
 dots.forEach((d,i)=>d.classList.toggle('done',steps[i]<=t));
 $('prev').disabled=t<=.0001;$('next').disabled=t>=limit-.0001;
 $('nucRow').hidden=t<.99||t>11;$('divRow').hidden=t<1||t>7;
 $('colorRow').hidden=t<3.999;$('axesRow').hidden=t>11;
 const change=(id,s)=>{let span=$(id).firstElementChild;if(span.textContent!==s)span.textContent=s};
 change('colorRow',t<=7?'割球の色分け':t<9.7?'予定胚域の色分け':'胚葉の色分け');
 change('nucRow',t<=7?'核・染色体':'核');
 let legend=$('legend'),visible=$('color').checked&&t>=4;
 legend.hidden=!visible;
 if(visible){
 const names=t<=7?['動物極側','植物極側']:t<9.7?['予定外胚葉','予定内胚葉','予定中胚葉']:t<=11?['外胚葉','内胚葉','中胚葉']:['外胚葉','内胚葉','中胚葉','神経組織'];
 const key=names.join(',');
 if(legend.dataset.set!==key){
 legend.innerHTML=names.map((n,i)=>'<span><i style="background:'+['#58addd','#f4bb4a','#e86f64','#21549b'][i]+'"></i>'+n+'</span>').join('');legend.dataset.set=key;
 }}
 for(let [i,btn] of $$('[data-cam]').entries()){
  let txt=t>11.2?['背側','側面','横断面'][i]:['動物極側','側面','植物極側'][i];
  if(i===1&&gas&&t>=8.67&&mode==='cut')txt='背側が上';
  if(btn.textContent!==txt)btn.textContent=txt;
 }
}
function natural(time){
 if(time<=7){
   const top=smooth((time-1.9)/.5)*(1-smooth((time-3.05)/.65));
   return [.30+.16*top,.125+.52*top];
 }
 if(time<=11.2)return mode==='cut'?[0,0]:[.05,.17-1.26*smooth((time-8)/2.1)];
 if(mode==='cut'){
   const oblique=neuralStage(time)&&!freeCut?1-smooth((time-14.50)/.33):0;
   return [Math.PI/2+.54*oblique,.155*oblique];
 }
 return [0,1.31-1.185*smooth((time-13.8)/1.2)];
}
function recenter(){
 manual=false;freeCut=false;switchAuto();zoom=1;$('depth').value=0;
 turn(...natural(t));autoCamera=true;
}
function seek(at,jump=false){
 gasRun=neuralRun=kidneyRun=crestRun=crestDone=false;setPlay(false);t=clamp(at,0,limit);switchAuto();
 if(autoCamera){let [a,b]=natural(t);heading=a;tilt=b;viewTween=null}
 showText();dirty=true;
}
function setPlay(play){
 if(play&&t>=limit-.001){autoCamera=true;manual=false;setRotate(false);zoom=1;seek(0,true)}
 playing=play;if(software)size();
 $('play').innerHTML=icon(play?'pause':'play');
 $('play').title=play?'一時停止':'再生';$('play').setAttribute('aria-label',$('play').title);
 prevStamp=0;dirty=true;if(neuralRun||gasRun||kidneyRun||crestRun)showText();
}
function setRotate(a){rotating=a;if(software)size();$('rotate').setAttribute('aria-pressed',a);if(a){autoCamera=false;viewTween=null}dirty=true}
function turn(a,b){
 setRotate(false);autoCamera=false;viewTween={a:heading,b:tilt,x:Math.atan2(Math.sin(a-heading),Math.cos(a-heading)),y:b-tilt,start:performance.now()};dirty=true;
}
function focusCamera(i){
 if(i===1&&gastrulating(t)&&mode==='cut'){midline();return}
 if(t>11.2){
  if(i===2){ setMode('cut',true);freeCut=false;turn(Math.PI/2,0); }
  else{if(mode==='cut')setMode('outer',true);turn(0,i===0?Math.PI/2-.0001:0)}
 }else{
  if(i!==1&&mode==='cut')setMode('outer',true);
  turn(0,i===1?0:(i===0?1:-1)*(Math.PI/2-.0001));
 }
}
function magnify(by){zoom=clamp(zoom*by,.63,3.2);dirty=true}
$('play').onclick=()=>setPlay(!playing);
function midline(){
 setRotate(false);zoom=1;viewTween=null;manual=false;
 setMode('cut');heading=tilt=0;autoCamera=true;dirty=true;
}
$('cutMap').onclick=midline;
$('gasPlay').onclick=()=>{
 if(gasRun){setPlay(!playing);return}
 midline();$('flow').checked=true;
 seek(8,true);gasRun=true;setPlay(true);
};
$('neuralPlay').onclick=()=>{
 if(neuralRun){setPlay(!playing);return}
 // Keep a chosen transverse angle for a close look at the moving folds.
 const keepView=mode==='cut'&&eye.x>.6&&(!freeCut||eye.x>.999);
 setRotate(false);manual=false;freeCut=false;viewTween=null;
 autoCamera=!keepView||(autoCamera&&eye.x<.999);
 if(!keepView){zoom=1;$('depth').value=0}
 seek(12,true);neuralRun=true;setPlay(true);
};
$('crest').oninput=()=>{dirty=true;showText()};
$('crestHelp').onclick=()=>modal(false,true);
$('kidneyPlay').onclick=()=>playTrunk(false);
$('crestPlay').onclick=()=>playTrunk(true);
function playTrunk(crest){
 if(crest?crestRun:kidneyRun){setPlay(!playing);return}
 // Replay the same two chapters in a fixed transverse view. Stop on
 // the separated primordia without changing the normal tailbud preset.
 setRotate(false);viewTween=null;manual=false;autoCamera=false;
 heading=Math.PI/2;tilt=0;zoom=1;
 setMode('cut');seek(14.5,true);
 if(focus&&(crest||focus!=='腎節'))pickTissue('');
 if(field.getBoundingClientRect().top<0)field.scrollIntoView({block:'center'});
 crestRun=crest;kidneyRun=!crest;setPlay(true);
}
$('prev').onclick=()=>seek(steps.filter(x=>x<t-.0001).pop()??0,true);
$('next').onclick=()=>seek(steps.find(x=>x>t+.0001)??limit,true);
$$('[data-organ]').forEach(btn=>btn.onclick=()=>{
 const value=btn.dataset.organ;
 if(focus===value){pickTissue('');return}
 neuralRun=kidneyRun=crestRun=crestDone=false;setPlay(false);zoom=1;setRotate(false);
 const keepAngle=mode==='cut'&&!freeCut&&eye.x>.5;
 setMode('cut');viewTween=null;manual=false;autoCamera=true;
 if(!keepAngle)[heading,tilt]=natural(t);
 pickTissue(value);showText();
});
$('rewind').onclick=()=>{autoCamera=true;manual=false;setRotate(false);zoom=1;seek(0,true);setPlay(true)};
$('time').oninput=e=>seek(+e.target.value);
$('rotate').onclick=()=>setRotate(!rotating);
$('home').onclick=recenter;$('zoomIn').onclick=()=>magnify(1.19);$('zoomOut').onclick=()=>magnify(1/1.19);
$$('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode,true));
$$('[data-cam]').forEach(b=>b.onclick=()=>focusCamera(+b.dataset.cam));
$$('.options input').forEach(el=>el.oninput=()=>{if(el.id==='color')paintChosen=true;dirty=true;showText()});
function spin(x,y){
 viewTween=null;autoCamera=false;setRotate(false);
 if(flipped)x=-x;
 // Map screen motion back to the orbit controls after camera roll.
 const c=Math.cos(roll),s=Math.sin(roll);
 heading-=x*c-y*s;tilt=clamp(tilt+x*s+y*c,-1.5707,1.5707);dirty=true;
}
const fingers=new Map();
// Treat a quick, stationary tap separately from rotation and pinch gestures.
function hitsCrest(e){
 const box=view.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
 return crestVisible()&&crestHits.some(([cx,cy,w,h])=>Math.abs(x-cx)<=w&&Math.abs(y-cy)<=h);
}
view.onpointerdown=e=>{
 crestTap=!fingers.size&&hitsCrest(e)?[e.clientX,e.clientY]:null;
 view.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);setRotate(false);viewTween=null};
view.onpointermove=e=>{
 let xy=fingers.get(e.pointerId);if(!xy)return;
 let pt=[e.clientX,e.clientY],delta=3/Math.min(W,H);
 if(crestTap){
   if(Math.hypot(pt[0]-crestTap[0],pt[1]-crestTap[1])<6)return;
   crestTap=null;
 }
 if(fingers.size===1)spin((pt[0]-xy[0])*delta,(pt[1]-xy[1])*delta);
 else{let other=[...fingers].find(([id])=>id!==e.pointerId)[1],dist=p=>Math.max(6,Math.hypot(p[0]-other[0],p[1]-other[1]));magnify(dist(pt)/dist(xy))}
 fingers.set(e.pointerId,pt)
};
view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{
 if(!fingers.delete(e.pointerId))return;
 if(crestTap&&e.type==='pointerup'&&crestVisible()&&Math.hypot(e.clientX-crestTap[0],e.clientY-crestTap[1])<6)modal(false,true);
 crestTap=null;
 if(software)size();
};
view.addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(-clamp(e.deltaY,-100,100)*.002))},{passive:false});
function modal(ref,crest=false){
 setPlay(false);$('crestInfo').hidden=!crest;$('guide').hidden=ref||crest;$('sources').hidden=!ref;$('modalTitle').textContent=crest?'神経堤細胞':ref?'モデルと参考資料':'使い方';$('modal').showModal();$('modal').scrollTop=0;
}
$('help').onclick=()=>modal(false);$('refs').onclick=()=>modal(true);$('close').onclick=()=>$('modal').close();
$('modal').onclick=e=>{if(e.target===$('modal')&&e.offsetX<0)$('modal').close()};
function theater(){
 let on=document.body.classList.toggle('theater');
 (on?field:$('headTools')).append($('expand'));miniTitle.hidden=!on;
 $('expand').innerHTML=icon(on?'reduce':'expand');$('expand').title=on?'全画面を終了':'全画面表示';$('expand').setAttribute('aria-label',$('expand').title);
 window.scrollTo(0,0);size();if(!on)chapterScroll(lastStage,false);
}
$('expand').onclick=theater;
document.addEventListener('keydown',e=>{
 if($('modal').open||$('blastopore').open)return;
 if(e.key==='Escape'&&document.body.classList.contains('theater')){theater();return}
 if(e.target.matches('select,input,button,a'))return;
 if(e.code==='Space'){e.preventDefault();setPlay(!playing);return}
 if(!e.key.startsWith('Arrow'))return;
 e.preventDefault();if(e.target===view)spin((e.key==='ArrowRight')*.16-(e.key==='ArrowLeft')*.16,(e.key==='ArrowDown')*.16-(e.key==='ArrowUp')*.16);
 else if(e.key==='ArrowLeft')$('prev').click();else if(e.key==='ArrowRight')$('next').click();
});
function project(x,y,z){
 let p=new T.Vector3(x,y,z).project(camera);return [(1+(flipped?-p.x:p.x))*W/2,(1-p.y)*H/2];
}
function drawCellMotion({paths,ventral}){
 const width=clamp(scale*.018,1.85,4.7);
 ctx.save();ctx.lineJoin=ctx.lineCap='round';
 for(const route of paths){
   const w=route===ventral?width*1.23:width;
   const points=route.map(p=>project(...p)),[x,y]=points.pop();
   const length=w*3.3;
   while(points.length>1&&Math.hypot(x-points.at(-1)[0],y-points.at(-1)[1])<length*.84)points.pop();
   const [a,b]=points.at(-1),angle=Math.atan2(y-b,x-a);
   const line=new Path2D();
   for(const p of points)line.lineTo(...p);
   line.lineTo(x-length*.66*Math.cos(angle),y-length*.66*Math.sin(angle));
   const tip=new Path2D();tip.moveTo(x,y);
   for(const k of [1,-1])tip.lineTo(x-length*Math.cos(angle+k*.46),y-length*Math.sin(angle+k*.46));
   tip.closePath();
   ctx.strokeStyle='#fff9ee';ctx.lineWidth=w+2.6;ctx.stroke(line);
   ctx.lineWidth=2.5;ctx.stroke(tip);
   ctx.fillStyle=ctx.strokeStyle=route===ventral?'#a4072b':'#c31532';ctx.lineWidth=w;ctx.stroke(line);ctx.fill(tip);
 }
 ctx.restore();
}
function drawTracer(mark){
 if(mark){
   ctx.save();
   const [x,y]=project(...mark),r=clamp(.035*scale,4,10);
   ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);
   ctx.globalCompositeOperation='destination-out';ctx.fill();ctx.globalCompositeOperation='source-over';
   ctx.lineWidth=4.7;ctx.strokeStyle='#53202f';ctx.stroke();
   ctx.lineWidth=2.7;ctx.strokeStyle='#fff';ctx.stroke();
   ctx.restore();
 }
}

function annotate(labs,opt){
 ctx.clearRect(0,0,W,H);
 const sectional=gastrulating(t)&&mode==='cut';
 const right=(eye.z<0)!==flipped;
 const hint=$('axisHint');
 hint.hidden=!(sectional&&eye.z<-.99995&&Math.abs(plane.constant)<.001);
 if(!hint.hidden){
   const axis=t<9.65?'原口背唇':'原口',head=t>=10.85?'将来の頭側':'';
   const text=t<8.67?'↑ 動物極　↓ 植物極':t<9.65?(flipped?'← 原口背唇　背側のくぼみ':'背側のくぼみ　原口背唇 →'):flipped?'← '+axis+'　背側 ↑'+(head?'　'+head+' →':''):(head?'← '+head+'　':'')+'↑ 背側　'+axis+' →';
   if(hint.textContent!==text)hint.textContent=text;
 }
 const median=sectional&&Math.abs(eye.z)>.99995&&Math.abs(plane.constant)<.001;
 $('cutMap').hidden=!sectional;$('flowRow').hidden=!sectional;
 let tracer=null;
 if(sectional){
   const guides=models[1].guides(),map=$('cutMap'),label=map.lastElementChild;
   const title=median?'正中断面':Math.abs(eye.z)>.99995?'縦断面':Math.abs(eye.y)>.99995?'水平断面':'断面の位置';
   if(label.textContent!==title)label.textContent=title;
   const side=t<8.67?'上が動物極':(t<9.65?'原口背唇が':'背側が上、原口が')+(right?'右':'左');
   const info=median?title+'・'+side:title;
   if(map.dataset.view!==info){
     map.dataset.view=info;map.setAttribute('aria-label',info+'。押すと標準の正中断面に戻ります');
   }
   drawGastrulaLocator(map.querySelector('canvas'),plane,guides.lip,guides.lipReach,guides.fold,opt.color,guides.drift,models[1].dorsalRoll());
   if(median&&$('flow').checked){drawCellMotion(guides);tracer=guides.mark}
 }
 const section=t>11&&models[2].crossSection(playing);
 crestHits=[];
 if(crestVisible()){
   const marker=drawNeuralCrest(ctx,models[2],section,project,scale,t,opt,crestHits);
   if(marker&&opt.labels){
     if(section)section.labels.unshift(['神経堤細胞',marker[0],marker[1],-1,.006,1]);
     else labs.push(['神経堤細胞',...marker]);
   }
 }
 $('sectionMap').hidden=!section;
 if(section){
   if(flipped)section.labels=section.labels.map(([s,u,v,col,...meta])=>[s,u,v,-col,...meta]);
   drawSectionLocator($('sectionMap').querySelector('canvas'),section);
   if(opt.labels&&eye.x*section.sign>.25)drawSectionLabels(ctx,section,project,scale,W,H,focus,$('legend'),crestHits);
   return;
 }
 let narrow=W<550,small=W<700;
 if(opt.axes&&t<=11){
 let u=project(0,1.19,0),v=project(0,-1.19,0);
 ctx.setLineDash([4,5]);ctx.lineWidth=1.2;ctx.strokeStyle='#1e665eb3';ctx.beginPath();ctx.moveTo(...u);ctx.lineTo(...v);ctx.stroke();ctx.setLineDash([]);
 if(Math.hypot(u[0]-v[0],u[1]-v[1])>48){labs.push(['動物極',0,1.13,0],['植物極',0,-1.13,0])}
 else labs.push([eye.y>0?'動物極':'植物極',0,Math.sign(eye.y),0])
 }
 const legend=$('legend');
 const legendBottom=!legend.hidden&&W>580&&(!sectional||legend.offsetTop<H*.5)?legend.offsetTop+legend.offsetHeight+23:0;
 let placed=[];ctx.font='600 '+(narrow?12:small?13:15)+'px -apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
 const h=narrow?24:30;
 if(sectional&&narrow&&opt.axes)labs=labs.filter(([s])=>s!=='動物極側の細胞');
 let labels=labs.filter(a=>opt.labels||['動物極','植物極'].includes(a[0])).map(([s,...point],i)=>{
 let [x,y]=project(...point);let side=x<W*.46?-1:x>W*.54?1:(i%2===0?-1:1);
 if(s==='胞胚腔'||s==='卵黄栓'||s==='神経ひだ')side=1;
 if((s==='原腸'&&t<11.2)||s==='神経溝'||s==='脊索'||s==='小さな割球'&&x<W*.57)side=-1;
 if(s==='原口'||s==='原口背唇'||s==='動物極側の細胞')side=-1;
 if(s==='大きな割球'&&Math.abs(x-W*.5)<W*.18)side=1;
 if(s==='卵黄に富む細胞'&&x>W*.4)side=1;
 if(s==='動物極'||s==='植物極')side=1;
 if(sectional&&narrow){
   if(s==='動物極'||s==='植物極')side=-1;
 }
 if(gastrulating(t)){
   const toward=right?1:-1;
   if(s==='原口'||s==='原口背唇'||s==='卵黄栓')side=toward;
   if(s==='原腸')side=t<10.44?toward:-toward;
   if(s==='胞胚腔'||s==='動物極')side=-toward;
   if(s==='動物極側の細胞')side=toward;
   if(s==='植物極')side=toward;
   if(s==='卵黄に富む細胞')side=-toward;
   if(s==='中胚葉')side=toward;
 }
 let wd=ctx.measureText(s).width+(narrow?12:20);
 return {s,x,y,side,wd};
 }).filter(o=>o.x>0&&o.x<W&&o.y>0&&o.y<H).sort((a,b)=>a.y-b.y);
 // Pack the labels on each side in anatomical order. Keep the space
 // between the two columns clear, even when the pupil flips the section.
 const compact=sectional&&W<=650;
 if(compact){
   const mag=$('magnify'),map=$('cutMap');
   const top=Math.max(mag.offsetTop+mag.offsetHeight,map.offsetTop+map.offsetHeight)+h/2+5;
   const bottom=(legend.hidden?$('cameras').offsetTop:legend.offsetTop)-h/2-6;
   for(const side of [-1,1]){
     const line=labels.filter(q=>q.side===side);
     const pitch=Math.min(h+7,(bottom-top)/Math.max(1,line.length-1));
     let prev=top-pitch;
     line.forEach((q,i)=>{
       const goal=H/2+1.18*(q.y-H/2);
       q.row=clamp(goal,prev+pitch,bottom-pitch*(line.length-i-1));
       prev=q.row;
     });
   }
 }
 for(let {s,x,y,side,wd,row} of labels){
 let ly=clamp(H*.5+(y-H*.5)*1.24,small?69:87,H-(small?70:78));

 if(s==='神経堤細胞'){ly=H*.16;side=-1}
 if(s==='神経ひだ')ly=H*.30;
 if(s==='腎節'||s==='前腎原基')ly=H*.65;
 if(s==='神経溝')ly=H*.60;
 if(s==='神経管')ly=H*.21;
 if(s==='脊索')ly=H*.52;
 if(s==='脊索'&&mode==='xray'&&t>=14.72&&t<=15.15){ly=H*.34;side=1}
 if(s==='眼'&&t>=14.46)ly=H*.27;
 if(s==='尾びれ')ly=H*.24;
 if(s==='尾の筋肉'||s==='尾芽')ly=H*.77;
 if(s==='原口'&&t>9.7)ly=H*.82;
 let high=small?68:87,low=H-(small?65:77);

 if((W<860||legendBottom)&&s==='神経管')side=1;

 if(s==='精子'&&W<580)ly=high;
 if(side<0&&legendBottom&&W/2-scale*1.14-wd-18<legend.offsetLeft+legend.offsetWidth+10)high=Math.max(high,legendBottom);

 if(!sectional&&s==='原口'&&t>9.7&&W<630)ly=H*.61;
 if(sectional){
   if(s==='原腸'&&t<9.65)ly=H*.40;
   if(s==='中胚葉')ly=H*.30;
   if(s==='動物極')ly=high;
   if(s==='植物極')ly=low;
   if(s==='胞胚腔')ly=H*(t<9.58?.408:t<10?.46:.64);
   if(s==='卵黄に富む細胞'&&narrow)ly=H*.74;
   if(s==='原口'||s==='原口背唇')ly=(opt.axes&&narrow?.585:.66)*H;
   if(s==='原腸'&&t>=9.65)ly=H*(t<10.44?.422:.27);
   if(side===1)high=Math.max(high,$('cutMap').offsetTop+$('cutMap').offsetHeight+h*.5+3);
 }
 if(s==='卵黄栓')ly=H*.82;
 if(narrow&&s==='小さな割球')ly=high;
 if(narrow&&s==='大きな割球')ly=low;
 if(!legend.hidden&&(W<=580||sectional&&legend.offsetTop>H*.5))low-=31;
 ly=clamp(ly,high,low);
 let avoid=yy=>placed.some(q=>q.side===side&&Math.abs(q.y-yy)<h+7);
 if(avoid(ly)){
 let base=ly;for(let i=1;i<10;i++){let yn=base+(i%2?1:-1)*Math.ceil(i/2)*(h+7);if(yn>=high&&yn<=low&&!avoid(yn)){ly=yn;break}}
 }
 let inside=Math.abs(ly-H/2)<(sectional&&narrow?72:78),edge=side>0&&inside?(small?51:78):(small?10:22);
 const offset=narrow?.83:1.14;
 let lx=side<0?Math.max(edge,W/2-scale*offset-wd-18):Math.min(W-edge-wd,W/2+scale*offset+18);
 if(sectional&&narrow&&side===1&&s==='卵黄に富む細胞'){lx=W-wd-8;ly=H/2+72}
 if(narrow&&side===1&&inside&&lx<x+8){
   let yy=ly<H/2?H/2-83:H/2+83;
   if(yy>=high&&yy<=low&&!avoid(yy)){ly=yy;lx=W-wd-10}
 }
 if(compact){
   ly=row;
   const gap=clamp((W*.5-scale-wd)*.36,5,20);
   lx=side<0?gap:W-wd-gap;
 }
 const crest=s==='神経堤細胞';
 if(crest)crestHits.push([lx+wd/2,ly,wd/2,h/2]);
 placed.push({side,y:ly});
 let bx=side<0?lx+wd:lx,kx=bx-side*(narrow?9:23);
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(kx,ly);ctx.lineTo(bx,ly);ctx.lineWidth=2.9;ctx.strokeStyle='#ffffffa5';ctx.stroke();ctx.lineWidth=1.2;ctx.strokeStyle=crest?'#68349d':'#377a6a';ctx.stroke();
 ctx.beginPath();ctx.arc(x,y,3.7,0,Math.PI*2);ctx.fillStyle=crest?'#8140c8':'#237d67';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#fff';ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.945)';ctx.strokeStyle='#d1e2da';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(lx,ly-h/2,wd,h,7);ctx.fill();ctx.stroke();ctx.fillStyle=crest?'#603393':'#1b5449';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(s,lx+wd/2,ly+.6);
 }
 drawTracer(tracer);
}
const softEdge=document.createElement('canvas');softEdge.id='dissolve';softEdge.style.cssText='position:absolute;inset:0;height:100%;width:100%;pointer-events:none;';view.after(softEdge);softEdge.hidden=true;
function draw(){
 if(W!==field.clientWidth||H!==field.clientHeight||px!==Math.min(devicePixelRatio||1,2))size();
 eye.set(Math.sin(heading)*Math.cos(tilt),Math.sin(tilt),Math.cos(heading)*Math.cos(tilt));
 const frame=Math.min((H-(W<590?114:143))/2.26,(W-(W<590?98:171))/2.26);
 scale=frame*zoom*(1-.18*smooth((t-14.5)/1.5)*(W/H<1.27?1:0)+.34*smooth((t-12)/2)*smooth((Math.abs(eye.x)-.73)/.23)*(mode==="cut"?1:0))*(.895+.105*smooth(t/.6))*(1-.078*(W<=580&&!$('legend').hidden));
 const gasCut=mode==='cut'&&t>=7.74&&t<=11;
 field.classList.toggle('compactGas',gasCut&&W<=650);
 const raise=gasCut&&!$('legend').hidden&&(W<=580||$('legend').offsetTop>H*.5)?14:0;
 if(gasCut&&W<=650)scale=zoom*Math.max(61,Math.min((H-118-raise*2)*.485,(W-128)*.49));
 else if(raise)scale*=.91;
 const fixed=mode==='cut'&&neuralStage(t)&&!freeCut;
 if(fixed){
  const small=W<=580,extra=small&&!$('legend').hidden?27:0;
  const radius=Math.min((H-(small?114:148)-extra)*.45,(W-(small?135:220))*.496);
  const unit=.895-.094*smooth(t-12)-.12*smooth(t-13)-.029*smooth((t-14.01)/.49);
  const side=Math.hypot(eye.y,eye.z);
  const sideFit=1+smooth((side-.55)/.45)*(.14+.35*smooth((t-12)/2));
  // Compensate for trunk narrowing as the tail extends.
  const trunk=unit-.245*smooth((t-14.5)/.5);
  scale=zoom*Math.max(65,radius)/(trunk*(1+.075*smooth(t-12)+.116*smooth(t-13))*sideFit);
 }
 camera.left=-W/2/scale;camera.right=-camera.left;camera.top=H/2/scale;camera.bottom=-camera.top;
 if(fixed){
  // Allow room for the rounded half of the embryo behind the section.
  const offset=-Math.cos(heading)*(.115+.23*smooth((t-12)/2));
  camera.left+=offset;camera.right+=offset;
 }
 camera.top-=raise/scale;camera.bottom-=raise/scale;
 camera.updateProjectionMatrix();

 const orbit=eye.clone();
 plane.constant=+$('depth').value/100;
 if(focus&&(!fixed&&Math.abs(eye.x)<.999995||mode!=='cut'))pickTissue('');
 let opt={mode,plane,eye,focus,color:$('color').checked&&t>=4,nuclei:$('nuclei').checked&&t>=1&&t<=11,axes:$('axes').checked,division:$('division').checked&&t>=1&&t<=7,labels:$('labels').checked};
 let m=t<=7?0:t<=11?1:2;
 let alpha=t>7&&t<7.15?smooth((t-7)/.15):t>11&&t<11.17?smooth((t-11)/.17):1;
 function render(i,tt){
  models.forEach((o,j)=>o.root.visible=j===i);
  // View the sagittal section from the other side so the lip starts
  // on the right. Use each model's own axes during a crossfade.
  eye.copy(orbit);
  if(i===1){eye.x=-eye.x;eye.z=-eye.z}
  if(fixed)plane.normal.set(-1,0,0);
  else plane.normal.copy(eye).negate();
  let names=models[i].update(tt,opt,clock);
  roll=i===1?-eye.z*models[1].dorsalRoll():0;
  camera.position.copy(eye).multiplyScalar(6);camera.lookAt(0,0,0);
  if(roll)camera.rotateZ(-roll);
  camera.updateMatrixWorld();
  if(i===2&&focus&&!models[2].hasFocus())pickTissue('');
  view.style.opacity=alpha;
  renderer.render(scene,camera);
  return names;
 }
 if(alpha<1){
  render(m-1,m===1?7:11);
  softEdge.width=view.width;softEdge.height=view.height;softEdge.getContext('2d').drawImage(view,0,0);
  softEdge.hidden=false;softEdge.style.opacity=1-alpha;view.style.opacity=alpha;
 }else if(!softEdge.hidden){softEdge.hidden=true;view.style.opacity=1}
 let names=render(m,t);
 if(opt.mode==='cut'&&Math.abs(opt.plane.constant)>.02&&(t<=7||t>11))names=names.filter(([s,x,y,z])=>opt.plane.distanceToPoint(new T.Vector3(x,y,z))>-.09);
 annotate(names,opt);
 $('zoomIn').disabled=zoom>=3.199;$('zoomOut').disabled=zoom<=.631;
 for(let [i,b] of $$('[data-cam]').entries()){
 let sel=t>11.2?[eye.y,eye.z,mode==="cut"?eye.x:-1][i]>.999:([eye.y,1-Math.abs(eye.y),-eye.y][i]>.999);
 b.setAttribute('aria-pressed',sel);
 }
}
function stageDuration(at){
 // Give the folding and fusion time to read at the normal playback rate.
 // Vary the pace continuously through both stage boundaries.
 if(at>=8&&at<11)return at<9?5:at<10?7.2:6;
 if(crestRun)return 18;
 if(kidneyRun)return 14;
 if(at>=12&&at<14)return 5.1+1.3*smooth((at-12)/.95)+3.2*smooth((at-13.3)/.7);
 return at<1?4.75:at<4?3.7:at<6?5.5:at<8?4.6:at>=14&&at<15?9.6:5.1;
}
function loop(now){
 requestAnimationFrame(loop);
 if(document.hidden)return;
 if(!W||!H){size();if(!W||!H)return}
 let idle=!playing&&!rotating&&!viewTween&&!dirty;
 if(idle&&(t>=1&&t<=15||matchMedia('(prefers-reduced-motion: reduce)').matches||$('modal').open))return;
 const frameGap=software?(neuralStage(t)?31:34):15;
 if(!dirty&&now-lastFrame<(idle?software?120:48:frameGap))return;
 let dt=prevStamp?Math.min(.21,(now-prevStamp)/1000):0;prevStamp=lastFrame=now;clock+=dt;
 if(playing){
  t=Math.min(limit,t+dt*Number($('rate').value)/stageDuration(t));
  switchAuto();
  if(autoCamera&&!viewTween){
   let [a,b]=natural(t),d=1-Math.exp(-5*dt);
   heading+=(a-heading)*d;tilt+=(b-tilt)*d;
  }
  if(gasRun&&t>=11){t=11;gasRun=false;setPlay(false)}
  if(neuralRun&&t>=14.5){t=14.5;neuralRun=false;setPlay(false)}
  if((kidneyRun||crestRun)&&t>=15){t=15;crestDone=crestRun;kidneyRun=crestRun=false;setPlay(false)}
  if(t>=limit)setPlay(false);showText();
 }
 if(rotating)heading+=dt*.36;
 if(viewTween){let s=smooth((now-viewTween.start)/440);heading=viewTween.a+viewTween.x*s;tilt=viewTween.b+viewTween.y*s;if(s===1)viewTween=null}
 draw();dirty=false;$('startup').hidden=true;
}
size();setMode(defaultMode(start));seek(start,true);
const displayQuery=new URLSearchParams(location.search);
setFlip(displayQuery.get('flip')==='1');
let showBlastopore;
function compareLips(){
 setPlay(false);setRotate(false);
 const panel=$('blastopore');
 if(!showBlastopore)showBlastopore=mountBlastopore(panel,makeGastrula().medianFrame,setFlip);
 panel.showModal();
 showBlastopore(t,flipped);
}
$('gasCompare').onclick=event=>{
 if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 event.preventDefault();compareLips();
};
$('blastopore').onclose=()=>{
 const url=new URL(location.href);
 if(url.searchParams.get('view')==='blastopore'){
   url.searchParams.delete('view');
   history.replaceState(history.state,'',url);
 }
};
if(displayQuery.get('view')==='blastopore')compareLips();
if((t===5&&displayQuery.get('view')==='vegetal')||(gastrulating(t)&&displayQuery.get('paint')==='1')){
 autoPaint=false;paintChosen=true;$('color').checked=true;showText();if(t===5){heading=0;tilt=-Math.PI/2+.0001;autoCamera=false}
}
$('crest').checked=displayQuery.get('crest')==='1';
if(t>=11.65){
 if(displayQuery.get('view')==='cut'){setMode('cut');heading=Math.PI/2;tilt=0;autoCamera=false}
 if(displayQuery.get('view')==='dorsal'){setMode('outer');heading=0;tilt=Math.PI/2-.0001;manual=true;autoCamera=false}
 if(displayQuery.get('paint')==='1'){$('color').checked=true;showText()}
 if(t===14.5&&displayQuery.get('focus')==='kidney')pickTissue('腎節');
 showText();
}
requestAnimationFrame(loop);
let todo=[4,1,2,5,6];
function warm(){if(todo.length){if(!playing&&!rotating&&!viewTween&&!fingers.size)models[0].prepare(todo.shift());setTimeout(warm,playing?600:270)}}
setTimeout(warm,1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPlay(false);dirty=true});
view.addEventListener('webglcontextlost',e=>{e.preventDefault();setPlay(false);$('startup').hidden=false;$('startup').textContent='3D表示を復旧しています…'});
view.addEventListener('webglcontextrestored',()=>{dirty=true});
})();

// Fixed oblique view from the dorsal and vegetal sides. The plane and its
// intersection with the unit sphere follow the live cut in embryo coordinates.
function drawGastrulaLocator(canvas,plane,lip,lipReach,fold,paint,drift=0,angle=0){
 const ctx=canvas.getContext('2d'),V=THREE.Vector3;
 const {sin,cos,acos,atan2,hypot,sqrt,min,max,abs,PI}=Math;
 const az=-.94,el=.37,eye=new V(-sin(az)*cos(el),-sin(el),cos(az)*cos(el));
 const right=new V(cos(az),0,sin(az)),down=right.clone().cross(eye);
 const project=p=>[right.dot(p),down.dot(p)];
 const axis=new V(0,0,1);
 const orient=p=>p.set(-p.x,p.y,-p.z).applyAxisAngle(axis,angle);
 const n=orient(plane.normal.clone()),center=n.clone().multiplyScalar(-plane.constant);
 const u=n.clone().cross(abs(n.y)>.994?new V(0,0,1):new V(0,1,0)).normalize();
 const v=u.clone().cross(n),sheet=new Path2D();
 let extent=1.47;
 for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const [x,y]=project(center.clone().addScaledVector(u,1.17*a).addScaledVector(v,1.15*b));
   extent=max(extent,abs(x)+.07,abs(y)+.07);
   sheet.lineTo(x,y);
 }
 sheet.closePath();
 const half=canvas.width/2,scale=half/extent;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.setTransform(scale,0,0,scale,half,half);ctx.lineJoin=ctx.lineCap='round';
 const disk=new Path2D();disk.arc(0,0,1,0,2*PI);
 function line(path,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path)}
 function fill(path,color){ctx.fillStyle=color;ctx.fill(path,'evenodd')}
 // For the cap axis·p >= d, the visible edge has eye·p >= 0.
 // Close that arc along the silhouette to paint only the exposed surface.
 function cap(axis,d){
   const [x,y]=project(axis),z=eye.dot(axis),h=hypot(x,y),a=atan2(y,x),r=sqrt(1-d*d);
   const edge=new Path2D(),area=new Path2D(),hidden=abs(d)>=h&&z*d<0;
   const angle=abs(d)>=h?PI:acos(max(-1,min(1,-z*d/(h*r))));
   for(let i=0;i<=88;i++){
     const f=angle*(i/44-1),p=h*d-z*r*cos(f),q=r*sin(f);
     edge.lineTo(cos(a)*p-sin(a)*q,sin(a)*p+cos(a)*q);
   }
   if(hidden){
     if(d<0)area.addPath(disk);
     return {edge,area,hidden};
   }
   area.addPath(edge);
   if(abs(d)<h){
     const b=acos(d/h);
     area.arc(0,0,1,a+b,a-b,true);
   }else if(z<0)area.addPath(disk);
   return {edge,area};
 }
 function plate(){
   fill(sheet,'#53b9ff66');line(sheet,'#117cbd',.05);
 }
 plate();
 const vegetal=orient(new V(sin(drift),-cos(drift),0));
 fill(disk,paint?'#80c6ea':'#9d7156');
 if(paint)fill(cap(vegetal,cos(lip+.56*(1-fold)+.16*max(0,min(1,(lip-.46)/.56)))).area,'#f28772');
 fill(cap(vegetal,cos(lip+(paint?0:.34*(1-fold)))).area,paint?'#ffc048':'#ffe2a1');
 const light=ctx.createRadialGradient(-.34,-.41,.07,-.17,-.18,1.2);
 light.addColorStop(0,'#ffffff86');light.addColorStop(.56,'#ffffff09');light.addColorStop(1,'#4226145e');
 fill(disk,light);line(disk,'#624738',.045);
 if(fold>0&&lipReach>0){
   const groove=new Path2D(),arc=min(PI,lipReach),zAxis=new V(0,0,1);
   let drawing=false;
   for(let i=-56;i<=56;i++){
     const f=arc*i/56,p=new V(-sin(lip)*cos(f),-cos(lip),sin(lip)*sin(f)).applyAxisAngle(zAxis,drift);
     orient(p);
     if(eye.dot(p)<0){drawing=false;continue}
     if(drawing)groove.lineTo(...project(p));else groove.moveTo(...project(p));
     drawing=true;
   }
   ctx.globalAlpha=fold;
   line(groove,'#ffedbe',.12);line(groove,'#802d23',.071);
   ctx.globalAlpha=1;
 }
 const sign=eye.dot(n)>0?-1:1;
 const {area,edge,hidden}=cap(n.clone().multiplyScalar(sign),-sign*plane.constant);
 ctx.save();ctx.clip(area,'evenodd');plate();ctx.restore();
 // A deep cut can lie entirely behind the visible hemisphere.
 if(hidden)ctx.globalAlpha=.43;
 ctx.setLineDash([.18,.16]);line(edge,'#ffffff',.137);line(edge,'#00529e',.081);
 ctx.restore();
}
