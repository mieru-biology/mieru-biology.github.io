'use strict';
(()=>{
const $=id=>document.getElementById(id),$$=s=>Array.from(document.querySelectorAll(s)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=v=>clamp(v,0,1)**2*(3-2*clamp(v,0,1));
const paths={
lens:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16l5 5M7 10.5h7m-3.5-3.5v7"/>',
repeat:'<path d="M16 2l4 4-4 4M20 6H8a5 5 0 0 0-5 5m5 11-4-4 4-4M4 18h12a5 5 0 0 0 5-5"/>',
route:'<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 6h8a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h8"/>',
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
 ['受精','受精','精子と卵','精子が卵と融合すると、卵の表面から<strong>受精膜</strong>が持ち上がります。卵の中では、精子と卵に由来する前核が近づきます。'],
 ['受精卵','受精','受精卵','受精膜の内側に、まだ分裂していない1個の細胞があります。ここから、胚全体がほとんど大きくならずに<strong>卵割</strong>が進みます。'],
 ['2細胞','第1卵割','2細胞期','動物極と植物極を通る面で卵が二分されます。卵割によって生じた細胞を<strong>割球</strong>といいます。'],
 ['4細胞','第2卵割','4細胞期','第1卵割面と直交し、動物極と植物極を通る面で分かれます。動物極側から見ると、4個の割球が並びます。'],
 ['8細胞','第3卵割','8細胞期','動物極と植物極を結ぶ軸にほぼ垂直な面で分かれます。動物極側に<strong>4個</strong>、植物極側に<strong>4個</strong>の割球が並びます。'],
 ['16細胞','第4卵割','16細胞期','動物極側に<strong>中割球8個</strong>、植物極側では不等割によって<strong>大割球4個</strong>と<strong>小割球4個</strong>が生じます。植物極側から小割球を探しましょう。'],
 ['32細胞','第5卵割','32細胞期','このウニでは中割球と大割球が先に分かれ、一時的に28細胞になります。遅れて小割球が不等割し、32細胞になります。'],
 ['桑実胚','卵割の進行','桑実胚','分裂のタイミングがずれてきます。このモデルでは小割球の子孫の一部が分裂せず、<strong>60細胞</strong>に達した時点を示しています。'],
 ['胞胚','胞胚の形成','胞胚','細胞が一層に並び、内部に<strong>胞胚腔</strong>が広がります。表面には繊毛が生え、胚は受精膜から出て泳ぎ始めます。'],
 ['間充織胞胚','原腸形成の始まり','間充織胞胚','植物極側の細胞層から<strong>一次間充織細胞</strong>が離れ、胞胚腔の中を移動します。のちに幼生の骨格をつくります。'],
 ['初期原腸胚','原腸形成','初期原腸胚','植物極側の細胞層がくぼみ、<strong>原腸</strong>ができ始めます。原腸の内側（原腸腔）は、<strong>原口</strong>を通して外とつながります。'],
 ['後期原腸胚','原腸形成','後期原腸胚','原腸が<strong>胞胚腔</strong>の中を伸びます。原腸の内側が<strong>原腸腔</strong>です。先端付近の二次間充織細胞が突起を伸ばします。'],
 ['プリズム','幼生の形成','プリズム期','胚は角ばった形になり、消化管と骨格が発達します。口になるくぼみが原腸の先端に近づきます。この段階ではまだ口は開いていません。'],
 ['初期幼生','幼生の形成','プルテウス幼生Ⅰ','<strong>口</strong>が原口とは別の場所に開き、消化管がつながります。原口は<strong>肛門</strong>になります。左右に短い腕が見え始めます。'],
 ['4腕幼生','浮遊生活','4腕プルテウス幼生','骨格に支えられた腕が左右に2本ずつ伸びます。腕に沿った<strong>繊毛帯</strong>を使って泳ぎ、餌を口へ運びます。'],
 ['6腕幼生','浮遊生活','6腕プルテウス幼生','新たに左右1対の<strong>後背腕</strong>が伸び、腕が6本になります。回転させて、奥にある腕も数えてみましょう。'],
 ['8腕幼生','浮遊生活','8腕プルテウス幼生','さらに左右1対の<strong>口前腕</strong>が伸びます。幼生の体の左側では、稚ウニの体のもとになる<strong>成体原基</strong>が育っています。'],
 ['変態直前','成体原基の発達','変態直前の幼生','左右相称の幼生の中で、<strong>成体原基</strong>に5本の第一管足が現れます。このときすでに、成体の五放射相称の配置が見られます。'],
 ['着底・変態','浮遊生活から底生生活へ','着底・変態','幼生は体の<strong>左側を下</strong>にし、第一管足で海底につかまります。稚ウニの背に、幼生の腕がまだ残っています。'],
 ['稚ウニ','底生生活','稚ウニ','幼生の腕が吸収され、<strong>5本の第一管足</strong>と棘のある稚ウニになります。管足を伸び縮みさせて海底を移動します。'],
 ['成体','底生生活','成体','管足が増え、殻の外側を多くの棘が覆います。<strong>口側</strong>から、管足の並ぶ帯が口を中心に5方向に広がる様子を観察しましょう。']
];
const LAST=stages.length-1;
const animTitles=['受精膜の形成','第1卵割','第2卵割','第3卵割','第4卵割','第5卵割','第6卵割','胞胚腔の拡大','間充織細胞の移動','原腸の陥入','原腸の伸長','胚の変形','腕が伸び始める','4本の腕の伸長','後背腕の形成','口前腕の形成','成体原基の成長','左側を下にして着底','幼生の腕の吸収','稚ウニの成長'];
const animDescs=[
'受精膜が卵の表面から離れ、2つの前核が接近します。','卵の表面から分裂溝が深まり、ほぼ同じ大きさの2つの割球に分かれます。','最初の分裂面と直交する面で、それぞれの割球が2つに分かれます。','これまでの卵割面と直交する面で、上下に分かれていきます。','動物極側は等割、植物極側は<strong>不等割</strong>です。小さな割球がどこに現れるかに注目しましょう。','まず中割球と大割球が分かれます。小割球の分裂は少し遅れて始まります。','分裂のタイミングが割球ごとにずれてきます。細胞の数が増すにつれ、一つ一つの割球が小さくなります。','細胞層が薄くなり、胚の内側の空間が広がっていきます。やがて胚は受精膜から出ます。','植物極側が平らになり、一次間充織細胞が細胞層から離れて胞胚腔に移動します。','植物極側の細胞層が折れ込みます。折れ込んだ管の内側は、原口を通じて外界とつながっています。','原腸が細長くなり、先端が将来の口の位置に向かって曲がります。','胚全体が三角形に近づき、原腸が消化管へと変化していきます。','口が開き、骨格が伸びるにつれて腕が形成されます。腕に沿って繊毛帯が発達します。',
'左右に2本ずつ腕が伸び、内部にある細長い骨格が腕を支えます。',
'左右に新しい腕が1本ずつ加わります。先にできた4本と見分けてみましょう。',
'4対目の腕が伸びます。幼生の左側では、表皮が内側にくぼみ、水腔と接して成体原基ができます。',
'成体原基が大きくなり、第一管足と棘が育ちます。まだ幼生の腕があるうちに、稚ウニの体ができ始めます。',
'幼生は左側を海底に向けます。成体原基から伸びた第一管足が海底に触れます。',
'成体原基が外に現れ、幼生の腕が次第に短くなります。管足は海底についたままです。',
'殻が大きくなり、棘や管足が増えます。管足は5つの帯に沿って並びます。'];
let t=4,playing=false,rotating=false,clock=0,manual=false,mode='outer',heading=.31,tilt=.34,zoom=1,dirty=true,lastStage=-1,lastText='',autoCamera=true,viewTween=null;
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
const models=[makeCleavage(),makeGastrula(),makeLifeCycle(makeLarva())];
for(let m of models)scene.add(m.root);
const chapterEls=stages.map(([short,cat,name],i)=>{
 let b=document.createElement('button');b.innerHTML='<img alt="" draggable="false" src="stage-'+i+'.png?v=u31"><span>'+short+'</span>';b.setAttribute('aria-label',name);b.title=name;
 b.onclick=()=>seek(i,true);$('chapters').append(b);return b;
});
const dots=stages.map((_,i)=>{let d=document.createElement('b');d.style.left=100*i/LAST+'%';document.querySelector('.bar').append(d);return d});
let miniTitle=document.createElement('span');miniTitle.id='theaterTitle';miniTitle.hidden=true;field.append(miniTitle);
function size(){
 W=field.clientWidth;H=field.clientHeight;px=Math.min(devicePixelRatio||1,2);
 renderer.setPixelRatio(software?Math.min(1.4,px,Math.sqrt((playing||rotating||fingers.size?250000:820000)/(W*H))):Math.min(px,Math.sqrt(2250000/(W*H))));renderer.setSize(W,H,false);
 notes.width=Math.round(W*px);notes.height=Math.round(H*px);ctx.setTransform(px,0,0,px,0,0);dirty=true;
}
new ResizeObserver(size).observe(field);
function chapterScroll(i,live){
 let el=chapterEls[i],row=$('chapters');
 if(!el)return;
 let x=el.getBoundingClientRect(),r=row.getBoundingClientRect();
 if(x.left<r.left+10||x.right>r.right-14)row.scrollTo({left:row.scrollLeft+(x.left+x.width/2)-(r.left+r.width/2),behavior:live?'smooth':'instant'});
}
function setMode(m,action=false){
 mode=m;if(action)manual=true;
 for(let b of $$('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===mode);
 $('depthRow').hidden=mode!=='cut';$('depth').value=0;
 if(action&&mode==='cut'&&t>7&&t<11.8){turn(Math.PI/2,0);autoCamera=true}
 dirty=true;
}
const sequences={cleave:[1,7],fourth:[4,5],gastrula:[8,11],larva:[11,16],lineage:[5,14],metamorphosis:[17,19]};
let study='',focus='',hold=0,previousDivision=false;
const focusButtons=$$('[data-focus]'),studyButtons=$$('[data-study]');
function selectStudy(key){
 if(study==='fourth')$('division').checked=previousDivision;
 if(key==='fourth')previousDivision=$('division').checked;
 study=key;hold=0;focus=key==='lineage'?'lineage':'';
 for(const b of studyButtons)b.setAttribute('aria-pressed',b.dataset.study===key);
}
function observe(key){
 setPlay(false);
 if(study===key){selectStudy('');switchAuto();showText();dirty=true;return}
 selectStudy(key);
 setRotate(false);viewTween=null;zoom=1;autoCamera=true;manual=false;$('depth').value=0;
 if(key==='gastrula'){$('flow').checked=true;$('cavities').checked=true}
 if(key==='larva')$('rings').checked=true;
 if(key==='metamorphosis'){$('rudiment').checked=true;$('motionFoot').checked=true}
 if(key==='cleave')$('outline').checked=true;
 if(key==='fourth'||key==='lineage')$('color').checked=true;
 seek(sequences[key][0],true);
 setPlay(true);
}
function explain(){
 const gastrula=t>=7.73&&t<=11;
 $('inspect').hidden=!gastrula;
 $('flowRow').hidden=!gastrula||mode==='outer';
 $('spaceRow').hidden=t<7.32||t>11||mode!=='cut';
 $('ringsRow').hidden=t<9.55||t>17;
 $('rudimentRow').hidden=t<15.1||t>=19;
 $('motionFootRow').hidden=t<16.25;
 $('symmetryRow').hidden=t<13;
 const sym=t<17.8?'左右相称を表示':'五放射相称を表示';
 if($('symmetryRow').firstElementChild.textContent!==sym)$('symmetryRow').firstElementChild.textContent=sym;
 $('outlineRow').hidden=t<1||t>7;
 $('division').disabled=study==='fourth';
 if(study==='fourth')$('division').checked=true;
 for(const b of focusButtons)b.setAttribute('aria-pressed',b.dataset.focus===focus);
 let msg='';
 if(focus==='primary')msg='一次間充織細胞は植物極側から先に離れ、胞胚腔の壁に沿って移動します。幼生の骨片を作ります。';
 else if(focus==='secondary')msg='二次間充織細胞は原腸の先端付近に現れ、突起を伸ばします。一部は筋肉や色素細胞などになります。';
 else if(study==='lineage'){
  msg=t<5.48?'ピンクの印は植物極側の小割球です。次の分裂でできる大きいほうの娘細胞を追います。':
      t<=7?'印は小割球から生じた、大きいほうの娘細胞とその子孫です。':
      t<8.5?'これから植物極側の細胞層を離れる、小割球の子孫に注目しましょう。':
      t<=11?'印は小割球の子孫の一部である一次間充織細胞です。やがて左右に集まります。':
      '一次間充織細胞が作る骨片を強調しています。伸びた骨片が幼生の腕を支えます。';
 }else if(study==='fourth')msg='青緑の面は動物極側、紫の面は植物極側の分裂面です。「第4卵割」をもう一度押すと繰り返しを終了します。';
 else if(t>=17.8&&$('symmetry').checked)msg='5方向の並びを「口側」から確かめてみましょう。';
 else if(t>17&&t<19)msg='「変態を拡大」で、着底の前後をゆっくり観察できます。';
 else if(t>=15.1&&t<=17&&$('rudiment').checked)msg='「側面」で幼生の左側を正面から観察できます。';
 else if(t>=13&&$('symmetry').checked)msg='点線をたどって、左右で対応する腕を探しましょう。';
 else if(t>=11.01&&t<=17&&$('rings').checked)msg=t<=12?'赤橙の輪が原口の位置です。別の場所に口のくぼみができます。':'赤橙の輪が肛門、青緑の輪が口です。透過で消化管をたどれます。';
 else if(t>7&&t<8.45&&$('color').checked)msg='ここから色は予定胚域を示します。割球ごとの色と一対一には対応しません。';
 else if(gastrula&&mode==='cut'&&$('flow').checked)msg=t<9.3?'白い丸は層に残る細胞です。先に離れる一次間充織細胞と見比べましょう。':'白い丸は陥入する細胞です。小図を押すと基準の断面に戻ります。';
 else if(t>=1&&t<=7&&$('outline').checked)msg='点線は受精卵の輪郭です。胚全体と割球一つの大きさを見比べましょう。';
 if(gastrula&&!focus&&mode==='cut'&&$('flow').checked&&(Math.sin(heading)*Math.cos(tilt)<.9999||+$('depth').value!==0))msg='小図を押すと基準の断面に戻り、白い丸と移動の矢印を追えます。';
 const el=$('hint');if(el.textContent!==msg)el.textContent=msg;el.hidden=!msg;
}
function switchAuto(){
 if(!manual){let m=t>=7.32&&t<11.68?'cut':t>=11.68&&(study==='lineage'||study==='larva')?'xray':'outer';if(m!==mode){setMode(m);if(m==='cut'&&!rotating){autoCamera=true;viewTween=null}}}
}
function showText(){
 explain();
 const idx=Math.min(LAST,Math.floor(t+.00001)),frac=t-idx;
 let on=frac>.04&&frac<.91&&idx<LAST;
 let n=Math.min(LAST,idx+(frac>=.91?1:0)),stage=stages[n],name=on?animTitles[idx]:stage[2],
 kind=on?(idx>=1&&idx<7?['','1 → 2 細胞','2 → 4 細胞','4 → 8 細胞','8 → 16 細胞','16 → 32 細胞','32 → 60 細胞'][idx]:stages[idx+1][1]):stage[1];
 if(idx===5&&frac>=.60&&frac<=.71){name='28細胞期';kind='第5卵割の途中'}
 if(lastText!==name){
  $('stageName').textContent=miniTitle.textContent=name;$('kind').textContent=kind;
  $('description').innerHTML=on?animDescs[idx]:stage[3];lastText=name;
 }
 const stageIndex=Math.min(LAST,Math.round(t));
 if(lastStage!==stageIndex){
  chapterEls.forEach((el,i)=>el.setAttribute('aria-current',i===stageIndex));chapterScroll(stageIndex,lastStage>=0);lastStage=stageIndex;
 }
 $('time').value=t;$('time').setAttribute('aria-valuetext',name);
 document.querySelector('.bar span').style.width=t/LAST*100+'%';
 dots.forEach((d,i)=>d.classList.toggle('done',i<=t));
 $('prev').disabled=t<=.0001;$('next').disabled=t>=LAST-.0001;
 $('nucRow').hidden=t<.99||t>11.10;$('divRow').hidden=t<1||t>7;
 $('colorRow').hidden=t<3.999||t>17;$('axesRow').hidden=t>11.4;
 const change=(id,s)=>{let span=$(id).firstElementChild;if(span.textContent!==s)span.textContent=s};
 change('colorRow',t<=7?'割球の色分け':t<9.25?'予定胚域の色分け':'胚葉の色分け');
 change('nucRow',t<=7?'核・染色体':'核');
 let legend=$('legend'),visible=$('color').checked&&t>=4&&t<=17;
 legend.hidden=!visible;
 if(visible){
 const names=t<4.44?['動物極側','植物極側']:t<=7?(t>5.32?['中割球由来','大割球由来','小割球由来']:['中割球','大割球','小割球']):t<9.25?['予定外胚葉','予定内胚葉','予定中胚葉']:['外胚葉','内胚葉','中胚葉'];
 if(legend.dataset.set!==names[0]){
 const title=t<4.44?'位置':t<=7?(t>5.32?'由来':'種類'):t<9.25?'予定胚域':'胚葉';
 legend.setAttribute('aria-label',title+'の色分け');
 legend.innerHTML='<b>'+title+'</b>'+names.map((n,i)=>'<span><i style="background:'+(t<4.44?['#6dadd7','#f6ab54']:['#58addd','#f4bb4a','#e86f64'])[i]+'"></i>'+n+'</span>').join('');legend.dataset.set=names[0];
 }}
 for(let [i,btn] of $$('[data-cam]').entries()){
  let txt=t>=17.8?['口側','側面','反口側'][i]:t>11.4?['正面','側面','背面'][i]:['動物極側','側面','植物極側'][i];
  if(btn.textContent!==txt)btn.textContent=txt;
 }
}
function natural(time){
 if(study==='fourth')return [.37,-.28];
 if(study==='lineage'&&time<7.32)return [.26,-1.46+.49*smooth((time-5.65)/1.35)];
 if(time<7.32)return [.31,.34-.56*smooth((time-4.32)/.6)+.48*smooth((time-5.25)/1.8)];
 if(time<=11.4)return [Math.PI/2,0];
 const unfold=smooth(time-14),eight=smooth(time-15),left=smooth(time-16),land=smooth((time-17.03)/.95),grow=smooth((time-18.2)/1.8);
 return [.26-.18*unfold-.055*eight+1.075*left-1.33*land+.52*grow,.12-.29*unfold+.21*eight+.06*left+.04*land+.29*grow];
}
function recenter(){
 const [a,b]=natural(t);zoom=1;$('depth').value=0;
 turn(a,b);autoCamera=true;
}
function seek(at,jump=false){
 setPlay(false);t=clamp(at,0,LAST);hold=0;
 if(study&&(t<sequences[study][0]||t>sequences[study][1]))selectStudy('');
 if(focus!=='lineage'&&(t<7.73||t>11||focus==='secondary'&&t<10.42))focus='';
 switchAuto();
 if(autoCamera){let [a,b]=natural(t);heading=a;tilt=b;viewTween=null}
 if(jump&&t>=7.32&&t<11.4&&mode==='cut'&&!manual){heading=Math.PI/2;tilt=0;autoCamera=true;viewTween=null}
 if(jump&&t>11.4&&Math.abs(tilt)>1.2)recenter();
 showText();dirty=true;
}
function setPlay(play){
 if(play&&study&&t>=sequences[study][1]-.0005)seek(sequences[study][0],true);
 else if(play&&!study&&t>=LAST-.001)seek(0,true);
 playing=play;if(software)size();
 $('play').innerHTML=icon(play?'pause':'play');
 $('play').title=play?'一時停止':'再生';$('play').setAttribute('aria-label',$('play').title);
 prevStamp=0;dirty=true;
}
function setRotate(a){rotating=a;if(software)size();$('rotate').setAttribute('aria-pressed',a);if(a){autoCamera=false;viewTween=null}dirty=true}
function turn(a,b){
 setRotate(false);autoCamera=false;viewTween={a:heading,b:tilt,x:Math.atan2(Math.sin(a-heading),Math.cos(a-heading)),y:b-tilt,start:performance.now()};dirty=true;
}
function focusCamera(i){
 if(t>=17.8)turn(0,[.0001-Math.PI/2,0,Math.PI/2-.0001][i]);
 else if(t>11.4){turn([0,Math.PI/2,Math.PI][i],0)}
 else if(i===1)turn(t>=7.25?Math.PI/2:0,0);
 else turn(0,(i===0?1:-1)*(Math.PI/2-.0001))
}
function magnify(by){zoom=clamp(zoom*by,.63,3.2);dirty=true}
$('play').onclick=()=>setPlay(!playing);
$('prev').onclick=()=>seek(Math.ceil(t-.0001)-1,true);
$('next').onclick=()=>seek(Math.floor(t+.0001)+1,true);
$('rewind').onclick=()=>{selectStudy('');viewTween=null;autoCamera=true;manual=false;setRotate(false);zoom=1;seek(0,true);setPlay(true)};
$('time').oninput=e=>seek(+e.target.value);
$('rotate').onclick=()=>setRotate(!rotating);
$('home').onclick=recenter;$('zoomIn').onclick=()=>magnify(1.19);$('zoomOut').onclick=()=>magnify(1/1.19);
$$('[data-mode]').forEach(b=>b.onclick=()=>{setMode(b.dataset.mode,true);explain()});
$$('[data-cam]').forEach(b=>b.onclick=()=>focusCamera(+b.dataset.cam));
$$('.options input').forEach(el=>el.oninput=()=>{dirty=true;showText()});
for(const b of studyButtons)b.onclick=()=>observe(b.dataset.study);
for(const b of focusButtons)b.onclick=()=>{
 const key=b.dataset.focus;
 if(focus===key){focus='';explain();dirty=true;return}
 selectStudy('');focus=key;
 setRotate(false);viewTween=null;autoCamera=true;manual=false;zoom=1;
 $('depth').value=0;
 // Keep both populations in the same frame when comparing them at late gastrula.
 seek(t>=10.68&&t<=11?t:key==='primary'?9:11,true);
};
for(const id of ['metaZoom','compare'])$(id).onclick=()=>{
 setPlay(false);setRotate(false);openLifeDialog(id,models[2],renderer,scene,camera,models,()=>{size();dirty=true});
};
$('fertZoom').onclick=()=>{setPlay(false);setRotate(false);openFertilization()};
$('elongate').onclick=()=>{setPlay(false);setRotate(false);openExtension(t)};
$('cutMap').onclick=()=>{
 setRotate(false);viewTween=null;$('depth').value=0;zoom=1;
 heading=t>7&&t<=11?Math.PI/2:0;tilt=0;autoCamera=t>7&&t<=11;dirty=true;
};
function spin(x,y){viewTween=null;autoCamera=false;setRotate(false);heading-=x;tilt=clamp(tilt+y,-1.5707,1.5707);dirty=true}
const fingers=new Map();
view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);setRotate(false);viewTween=null};
view.onpointermove=e=>{
 let xy=fingers.get(e.pointerId);if(!xy)return;
 let pt=[e.clientX,e.clientY],delta=3/Math.min(W,H);
 if(fingers.size===1)spin((pt[0]-xy[0])*delta,(pt[1]-xy[1])*delta);
 else{let other=[...fingers].find(([id])=>id!==e.pointerId)[1],dist=p=>Math.max(6,Math.hypot(p[0]-other[0],p[1]-other[1]));magnify(dist(pt)/dist(xy))}
 fingers.set(e.pointerId,pt)
};
view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{if(fingers.delete(e.pointerId)&&software)size()};
view.addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(-clamp(e.deltaY,-100,100)*.002))},{passive:false});
function modal(ref){
 setPlay(false);$('guide').hidden=ref;$('sources').hidden=!ref;$('modalTitle').textContent=ref?'モデルと参考資料':'使い方';$('modal').showModal();$('modal').scrollTop=0;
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
 if(document.querySelector('dialog[open]'))return;
 if(e.key==='Escape'&&document.body.classList.contains('theater')){theater();return}
 if(e.target.matches('select,input,button,a'))return;
 if(e.code==='Space'){e.preventDefault();setPlay(!playing);return}
 if(!e.key.startsWith('Arrow'))return;
 e.preventDefault();if(e.target===view)spin((e.key==='ArrowRight')*.16-(e.key==='ArrowLeft')*.16,(e.key==='ArrowDown')*.16-(e.key==='ArrowUp')*.16);
 else if(e.key==='ArrowLeft')$('prev').click();else if(e.key==='ArrowRight')$('next').click();
});
function project(x,y,z){
 let p=new T.Vector3(x,y,z).project(camera);return [(1+p.x)*W/2,(1-p.y)*H/2];
}
function annotate(labs,opt){
 ctx.clearRect(0,0,W,H);
 const map=$('cutMap');map.hidden=mode!=='cut'||t>17;
 if(!map.hidden){
   const normal=opt.eye,center=Math.abs(opt.plane.constant)<.001,median=normal.x>.9999&&center;
   const title=Math.abs(normal.y)>.9999?'水平断面':t>7&&t<=11&&median?'正中断面':Math.abs(normal.y)<.001?'縦断面':'切断位置';
   if(map.lastElementChild.textContent!==title)map.lastElementChild.textContent=title;
   if(map.dataset.median!==String(median)){map.dataset.median=String(median);explain()}
   drawUrchinLocator(map.firstElementChild,plane,t,opt.color,models[2].larva);
 }
 if(t>7&&t<=11)drawGastrulaGuide(ctx,t,opt,project,scale,models[1]);
 if(t<=17)drawTrajectory(ctx,t,opt,project,scale,models);
 let narrow=W<550,small=W<700;
 if(opt.axes&&t<=11.4){
 let u=project(0,1.19,0),v=project(0,-1.19,0);
 ctx.setLineDash([4,5]);ctx.lineWidth=1.2;ctx.strokeStyle='#1e665eb3';ctx.beginPath();ctx.moveTo(...u);ctx.lineTo(...v);ctx.stroke();ctx.setLineDash([]);
 if(Math.abs(u[1]-v[1])>48){labs.push(['動物極',0,1.13,0],['植物極',0,-1.13,0])}
 else labs.push([eye.y>0?'動物極':'植物極',0,Math.sign(eye.y),0])
 }
 const legend=$('legend'),legendBottom=legend.offsetTop>H/2;
 let placed=[];ctx.font='600 '+(narrow?12:small?13:15)+'px -apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
 const h=narrow?24:30;
 let labels=labs.filter(a=>opt.labels||['動物極','植物極'].includes(a[0])).map(([s,...point],i)=>{
 let [x,y]=project(...point);let side=x<W*.46?-1:x>W*.54?1:(i%2===0?-1:1);
 if(s==='受精膜')side=-1;
 if(s==='原腸腔'||s==='原腸')side=-1;
 if(s==='二次間充織細胞'||s==='一次間充織細胞')side=-1;
 if(s==='胞胚腔')side=1;
 if(s==='原口')side=1;
 if(W<600&&s==='原口（将来の肛門）')s='原口→肛門';

 if(s==='割球'&&x>W*.35)side=1;
 if(s==='動物極'||s==='植物極')side=1;
 let wd=ctx.measureText(s).width+(narrow?12:20);
 return {s,x,y,side,wd};
 }).filter(o=>o.x>0&&o.x<W&&o.y>0&&o.y<H).sort((a,b)=>a.y-b.y);
 for(let {s,x,y,side,wd} of labels){
 let ly=clamp(H*.5+(y-H*.5)*1.24,small?69:87,H-(small?70:78));
 if(W<580&&s==='大割球'&&Math.abs(eye.y)<.84)ly=H*.51;
 if(s==='小割球'&&eye.y<-.84)ly=Math.max(ly,H*.52);
 if(narrow&&labels.length>1&&s==='割球')ly=Math.max(ly,H*.68);
 if(s==='受精膜'&&!legend.hidden&&!legendBottom)ly=Math.max(ly,legend.offsetTop+legend.offsetHeight+20);
 let high=small?68:87,low=H-(small?65:77);
 if(side<0&&!legend.hidden&&!legendBottom&&W/2-scale*1.14-wd-18<150)high=Math.max(high,legend.offsetTop+legend.offsetHeight+h/2+6);
 if(W<860&&s==='二次間充織細胞')ly=Math.min(ly,H*.33);
 if(W<860&&s==='一次間充織細胞'&&t<10.35)ly=H*.54;

 if(!map.hidden&&side>0&&W/2+scale*1.14+wd>map.offsetLeft-18)high=Math.max(high,map.offsetTop+map.offsetHeight+h*.5+4);
 if(s==='精子'&&W<580)ly=high;
 if(legendBottom&&!legend.hidden)low=Math.min(low,legend.offsetTop-h/2-4);
 if(W<860&&(s==='植物板'||s==='原腸腔'&&t<10.35))ly=low;
 if(t>=7.73&&t<=11&&W<860&&s==='胞胚腔')ly=H*.365;
 if(high>low)high=low;
 ly=clamp(ly,high,low);
 let avoid=yy=>placed.some(q=>q.side===side&&Math.abs(q.y-yy)<h+7);
 if(avoid(ly)){
 let base=ly;for(let i=1;i<10;i++){let yn=base+(i%2?1:-1)*Math.ceil(i/2)*(h+7);if(yn>=high&&yn<=low&&!avoid(yn)){ly=yn;break}}
 }
 let inside=Math.abs(ly-H/2)<78,edge=side>0&&inside?(small?51:78):(small?10:22);
 const offset=narrow?.83:1.14;
 let lx=side<0?Math.max(edge,W/2-scale*offset-wd-18):Math.min(W-edge-wd,W/2+scale*offset+18);
 if(narrow&&side===1&&inside&&ly<H/2+78&&lx<x+8&&s!=='胞胚腔'){
   let yy=ly<H/2?H/2-83:H/2+83;
   if(yy>high&&yy<low&&!avoid(yy)){ly=yy;lx=W-wd-10}
 }
 placed.push({side,y:ly});
 let bx=side<0?lx+wd:lx,kx=bx-side*(narrow?9:23);
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(kx,ly);ctx.lineTo(bx,ly);ctx.lineWidth=2.9;ctx.strokeStyle='#ffffffa5';ctx.stroke();ctx.lineWidth=1.2;ctx.strokeStyle='#377a6a';ctx.stroke();
 ctx.beginPath();ctx.arc(x,y,3.7,0,Math.PI*2);ctx.fillStyle='#237d67';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#fff';ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.945)';ctx.strokeStyle='#d1e2da';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(lx,ly-h/2,wd,h,7);ctx.fill();ctx.stroke();ctx.fillStyle='#1b5449';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(s,lx+wd/2,ly+.6);
 }
}
const softEdge=document.createElement('canvas');softEdge.id='dissolve';softEdge.style.cssText='position:absolute;inset:0;height:100%;width:100%;pointer-events:none;';view.after(softEdge);softEdge.hidden=true;
function draw(){
 const frame=Math.max(1,Math.min((H-(W<590?114:143))/2.26,(W-(W<590?98:171))/2.26));
 scale=frame*zoom*(.895+.105*smooth(t/.6))*(1-.10*(W<=580&&!$('legend').hidden)-.06*(W<600&&t>7&&t<=11));
 camera.left=-W/2/scale;camera.right=-camera.left;camera.top=H/2/scale;camera.bottom=-camera.top;camera.updateProjectionMatrix();
 eye.set(Math.sin(heading)*Math.cos(tilt),Math.sin(tilt),Math.cos(heading)*Math.cos(tilt));
 camera.position.copy(eye).multiplyScalar(6);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 plane.normal.copy(eye).negate();plane.constant=+$('depth').value/100;
 let opt={mode,plane,eye,software,rudiment:$('rudiment').checked,symmetry:$('symmetry').checked&&t>=13,
  motionFoot:$('motionFoot').checked,color:$('color').checked&&t>=4&&t<=17,nuclei:$('nuclei').checked&&t>=1&&t<=11.1,axes:$('axes').checked,division:$('division').checked&&t<=7,labels:$('labels').checked,
  motion:$('flow').checked,cavities:$('cavities').checked,rings:$('rings').checked,outline:$('outline').checked,fourth:study==='fourth',focus};
 let m=t<=7?0:t<=11?1:2;
 let alpha=t>7&&t<7.15?smooth((t-7)/.15):t>11&&t<11.17?smooth((t-11)/.17):1;
 function render(i,tt){
  models.forEach((o,j)=>o.root.visible=j===i);
  let names=models[i].update(tt,opt,clock);renderer.render(scene,camera);return names;
 }
 if(alpha<1){
  render(m-1,m===1?7:11);
  softEdge.width=view.width;softEdge.height=view.height;softEdge.getContext('2d').drawImage(view,0,0);
  softEdge.hidden=false;softEdge.style.opacity=1-alpha;view.style.opacity=alpha;
 }else if(!softEdge.hidden){softEdge.hidden=true;view.style.opacity=1}
 let names=render(m,t);
 if(opt.mode==='cut'&&Math.abs(opt.plane.constant)>.02)names=names.filter(([s,x,y,z])=>opt.plane.distanceToPoint(new T.Vector3(x,y,z))>-.09||s==='受精膜');
 annotate(names,opt);
 $('zoomIn').disabled=zoom>=3.199;$('zoomOut').disabled=zoom<=.631;
 for(let [i,b] of $$('[data-cam]').entries()){
 let sel=t>=17.8?[-eye.y,eye.z,eye.y][i]>.999:t>11.4?[eye.z,eye.x,-eye.z][i]>.999:([eye.y,1-Math.abs(eye.y),-eye.y][i]>.999);
 b.setAttribute('aria-pressed',sel);
 }
}
function loop(now){
 requestAnimationFrame(loop);
 if(document.hidden||$('lifeDialog').open||!W||!H||(!dirty&&($('fertilization')?.open||$('extension')?.open)))return;
 let idle=!playing&&!rotating&&!viewTween&&!dirty;
 if(idle&&(t>=19&&!$('motionFoot').checked||t>1&&t<=7||matchMedia('(prefers-reduced-motion: reduce)').matches||$('modal').open))return;
 if(!dirty&&now-lastFrame<(idle?software?120:48:software?34:15))return;
 let dt=prevStamp?Math.min(.21,(now-prevStamp)/1000):0;prevStamp=lastFrame=now;clock+=dt;
 if(playing){
  const end=study?sequences[study][1]:LAST;
  if(study==='fourth'&&t===5){
   hold+=dt;if(hold>.95){t=4;hold=0}
  }else t=Math.min(end,t+dt*Number($('rate').value)/(t<1?4.75:t<4?3.7:t<6?5.5:t<8?4.6:t<11?5.45:t>=17&&t<19?6.4:t>=13&&t<16?3.6:5.1));
  if(end-t<.0005)t=end;
  if(t>11&&focus!=='lineage')focus='';
  switchAuto();
  if(autoCamera&&!viewTween){
   let [a,b]=natural(t),d=1-Math.exp(-5*dt);
   heading+=(a-heading)*d;tilt+=(b-tilt)*d;
  }
  if(t>=end&&study!=='fourth')setPlay(false);showText();
 }
 if(rotating)heading+=dt*.36;
 if(viewTween){let s=smooth((now-viewTween.start)/440);heading=viewTween.a+viewTween.x*s;tilt=viewTween.b+viewTween.y*s;if(s===1)viewTween=null}
 draw();dirty=false;$('startup').hidden=true;
}
// Keep the nine fields in older classroom links in their original order.
const modes=['outer','cut','xray'],switches=['labels','axes','nuclei','division','color','flow','cavities','rings','outline'];
window.MieruLesson={
 capture(){
   const checks=switches.map(id=>$(id).checked);
   if(study==='fourth')checks[3]=previousDivision;
   return [+t.toFixed(4),modes.indexOf(mode),+$('depth').value,...checks.slice(0,5),$('rate').value,
    ...checks.slice(5),study,focus,heading,tilt,zoom,manual,autoCamera,$('rudiment').checked,$('symmetry').checked,$('motionFoot').checked];
 },
 restore(state){
   if(![9,20,23].includes(state.length))return false;
   const [at,m,d,labels,axes,nuc,div,paint,speed,flow,spaces,rings,outline,part,highlight,az,el,mag,manualMode,automatic]=state;
   if(!Number.isFinite(at)||at<0||at>(state.length===23?LAST:13)||!Number.isInteger(m)||!modes[m])return false;
   if(part&&!studyButtons.some(b=>b.dataset.study===part))return false;
   // Older links use a single interval between the prism and completed four-arm larva.
   const position=state.length===23||at<=12?at:at<=12.64?12+(at-12)/.64:13+(at-12.64)/.36;
   selectStudy(part||'');seek(position,true);
   ['rudiment','symmetry','motionFoot'].forEach((id,i)=>{if(typeof state[20+i]==='boolean')$(id).checked=state[20+i]});
   if(highlight==='primary'||highlight==='secondary')focus=highlight;
   [labels,axes,nuc,div,paint,flow,spaces,rings,outline].forEach((v,i)=>{if(typeof v==='boolean')$(switches[i]).checked=v});
   if(study==='fourth')previousDivision=div===true;
   if([...$('rate').options].some(o=>o.value===speed))$('rate').value=speed;
   setMode(modes[m]);manual=manualMode===true||state.length===9;
   if(Number.isFinite(d))$('depth').value=clamp(d,-72,72);
   if(Number.isFinite(az)&&Number.isFinite(el)&&Number.isFinite(mag)){
     heading=az%(Math.PI*2);tilt=clamp(el,-1.5707,1.5707);zoom=clamp(mag,.63,3.2);autoCamera=automatic===true;
   }
   showText();dirty=true;return true;
 }
};
size();setMode(mode);showText();
const requestedStage=new URLSearchParams(location.search).get('stage');
if(requestedStage!==null&&/^(?:[0-9]|1[0-9]|20)$/.test(requestedStage)){
 const legacy=requestedStage==='13'&&!new URLSearchParams(location.search).has('v');
 seek(legacy?14:Number(requestedStage),true);
}
const displayQuery=new URLSearchParams(location.search);
if((t===5&&displayQuery.get('view')==='vegetal')||(t===8&&displayQuery.get('paint')==='1')){
 $('color').checked=true;showText();if(t===5){heading=0;tilt=-Math.PI/2+.0001;autoCamera=false}
}
if(displayQuery.get('study')==='metazoom'){seek(17,true);$('metaZoom').click()}
else if(displayQuery.get('study')==='compare'){seek(14,true);$('compare').click()}
else if(displayQuery.get('study')==='fertilization')$('fertZoom').click();
else if(displayQuery.get('study')==='extension'){seek(10,true);$('elongate').click()}
else if(studyButtons.some(b=>b.dataset.study===displayQuery.get('study')))observe(displayQuery.get('study'));
requestAnimationFrame(loop);
let todo=[4,1,2,5,6];
function warm(){if(todo.length){if(!playing&&!rotating&&!viewTween&&!fingers.size)models[0].prepare(todo.shift());setTimeout(warm,playing?600:270)}}
setTimeout(warm,1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPlay(false);dirty=true});
view.addEventListener('webglcontextlost',e=>{e.preventDefault();setPlay(false);$('startup').hidden=false;$('startup').textContent='3D表示を復旧しています…'});
view.addEventListener('webglcontextrestored',()=>{dirty=true});
})();
