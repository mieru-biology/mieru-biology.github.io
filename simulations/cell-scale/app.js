(()=>{
'use strict';
const $=id=>document.getElementById(id), bind=(id,f)=>$(id).addEventListener('click',f);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)), mix=(a,b,t)=>a*(1-t)+b*t;
function ease(t,a=0,b=1){t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
const scales=[
 ['動物細胞','直径',20000,'細胞は、筋肉を動かしたり物質を運んだりするときにATPを使います。呼吸で多くのATPをつくる場所が、オレンジ色のミトコンドリアです。'],
 ['ミトコンドリア','長さ',2000,'外膜と内膜の二重の膜に囲まれています。内膜は内側に折れ込んで、クリステと呼ばれるひだをつくります。ひだの一部を拡大してみましょう。'],
 ['内膜','脂質二重層の厚さ',4,'電子伝達系がH⁺をマトリックスから膜間腔側へくみ出します。赤い粒がどちらに多いか、濃度差を変えて比べてみましょう。'],
 ['ATP合成酵素','高さ',19,'H⁺がマトリックスへ戻ると、膜の中のF₀のリングと中心軸が回転します。F₁のβサブユニットの形が変わり、ADPと無機リン酸からATPができます。'],
 ['ATP','分子の長さ',1.6,'ATP（アデノシン三リン酸）には、リン酸基が3つあります。ATPがADPと無機リン酸に加水分解される反応は、細胞のさまざまな活動と結びついています。']
];
const view=$('art'),c=view.getContext('2d'), scene=view.parentElement, slider=$('slider'),motor=new ATPMotor();
const cell=new Image(), m=document.createElement('canvas');
m.width=2400;m.height=1152;
const mc=m.getContext('2d');mc.translate(0,576);mc.scale(2.4,-2.4);paintMito(mc);
let s=0,index=-1,W=0,H=0,dpr=1,labels=true,formula=false,unitNm=false,rx=-.45,ry=.18,dirty=true,anim=null,auto=false,waitUntil=0,uiWait=0,visible=true;
const prefersReduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function icon(id,name){$(id).querySelector('use').setAttribute('href','#'+name)}
function nice(v,d=2){return Number(v.toPrecision(d)).toLocaleString('en-US',{maximumFractionDigits:6})}
function length(n,d=2){return n>=999.999?nice(n/1000,d)+' µm':nice(n,d)+' nm'}
function sizeLabel(){
 const n=scales[index][2], nm=unitNm || n<1000;
 $('size').textContent='約'+(nm?nice(n,4)+' nm':nice(n/1000)+' µm');
 $('unit').hidden=n<1000;
 $('unit').textContent=nm?'µmで表示':'nmで表示';
}
function updateGradient(){
 const v=+$('gradient').value;
 motor.setGradient([0,.45,2][v]);$('strength').textContent=['回転停止','ゆっくり回転','速く回転'][v];
 $('gradient').setAttribute('aria-valuetext',['なし','小','大'][v]);
 dirty=true;
}
const stops=[],ticks=[];
scales.forEach(([name],i)=>{
 let b=document.createElement('button'),t=document.createElement('b');
 b.className='stop';b.setAttribute('aria-label',name);b.innerHTML='<canvas width="204" height="150" aria-hidden="true"></canvas><span>'+(['動物細胞','ミトコン<i class="word">ドリア</i>','内膜','ATP<i class="word">合成酵素</i>','ATP'][i])+'</span>';
 b.onclick=()=>go(i);$('stops').append(b);stops.push(b);
 document.querySelector('.ticks').append(t);ticks.push(t);
});
const drawCell=(ctx,w)=>ctx.drawImage(cell,100,185,1320,825,-656*w/1242,-412*w/1242,1320*w/1242,825*w/1242);
function thumbs(){
 stops.forEach((b,i)=>{
  let ctx=b.firstChild.getContext('2d');ctx.save();ctx.clearRect(0,0,204,150);ctx.translate(102,75);
  if(i===0&&cell.naturalWidth){ctx.rotate(-.13);ctx.globalCompositeOperation='multiply';drawCell(ctx,178)}
  if(i===1){ctx.rotate(-.29);ctx.drawImage(m,-94,-45,188,90)}
  if(i===2){ctx.rotate(-.13);ctx.beginPath();ctx.roundRect(-83,-53,166,106,20);ctx.clip();ctx.scale(18,18);ctx.translate(-17,0);paintLayer(ctx,65,0,.7)}
  if(i===3)drawATPMotor(ctx,0,58,motor,{thumb:true,unit:23,yaw:.15,pitch:.15,membrane:false,labels:false,focus:false,cut:false});
  if(i===4)molecule(ctx,0,0,105,-.6,.12);
  ctx.restore();
 });
}
function controls(){
 slider.value=Math.round(s*1000);
 document.querySelector('.track').style.setProperty('--pct',s*25+'%');
 ticks.forEach((t,i)=>t.classList.toggle('past',i<=s));
 $('minusBtn').disabled=s<.0001;$('plusBtn').disabled=s>3.9999;
 const i=Math.round(s);
 if(index===i)return;
 index=i;
 const [name,dim,n,copy]=scales[i];
 stops.forEach((b,j)=>b.setAttribute('aria-current',j===i?'true':'false'));
 $('name').textContent=name;$('dimension').textContent=dim;sizeLabel();
 $('copy').textContent=copy;$('activity').hidden=i!==2&&i!==3;
 $('chemMode').hidden=i!==4;
 $('next').querySelector('span').textContent=i===4?'動物細胞に戻る':scales[i+1][0]+'を拡大';
 icon('next',i===4?'reset':'zoom');
 $('target').querySelector('.tag span').textContent=i===4?'':scales[i+1][0];
 $('target').setAttribute('aria-label',i===4?'ATP':scales[i+1][0]+'を拡大');
 view.setAttribute('aria-label',name+'の模式図。'+copy);
 view.style.cursor=i===4&&!formula?'grab':'auto';
 view.style.touchAction=i===4&&!formula?'none':'pan-y';
}
function setS(x){s=clamp(x,0,4);controls(); dirty=true}
function resize(){
 W=scene.clientWidth;H=scene.clientHeight;dpr=Math.min(devicePixelRatio||1,2.5);
 view.width=Math.round(W*dpr);view.height=Math.round(H*dpr);dirty=true;
}
function setFormula(b){
 formula=b;
 document.querySelectorAll('[data-mode]').forEach((e,i)=>e.setAttribute('aria-pressed',String(!!i===b)));
 $('chemDesc').textContent=b?'ATP⁴⁻の構造式の一例。骨格の炭素と、炭素に結合する水素は省略しています。':'指で回転できます。灰は炭素、青は窒素、赤は酸素、黄はリンです。水素は省略しています。';
 view.style.cursor=b||index!==4?'auto':'grab';view.style.touchAction=b||index!==4?'pan-y':'none';dirty=true;
}
function tour(v){
 auto=v;waitUntil=performance.now()+1800;
 $('tour').setAttribute('aria-pressed',String(v));$('tour').querySelector('span').textContent=v?'一時停止':'自動で観察';icon('tour',v?'pause':'play');
}
function manual(){anim=null;if(auto)tour(false)}
function go(i,touring=false){
 if(!touring)manual();i=clamp(i,0,4);
 const delta=Math.abs(i-s);
 if((prefersReduced&&!touring)||delta<.002){setS(i);return}
 anim={start:performance.now(),duration:(touring?2250:800)*Math.max(.4,Math.pow(delta,.61)),from:s,to:i};
}
const forward=()=>go(Math.floor(s+.0005)+1), back=()=>go(Math.ceil(s-.0005)-1);
bind('plusBtn',forward);bind('minusBtn',back);
bind('resetBtn',reset);function reset(){manual();setFormula(false);rx=-.45;ry=.18;motor.reset();$('gradient').value=2;updateGradient();go(0)}
bind('tour',()=>{if(auto){manual();return}anim=null;if(s>=3.999){setS(0);setFormula(false)}tour(true)});
bind('next',()=>index===4?go(0):go(index+1));
bind('target',()=>go(index+1));
bind('labels',()=>{labels=!labels;$('labels').setAttribute('aria-checked',String(labels));dirty=true});
bind('unit',()=>{unitNm=!unitNm;sizeLabel()});
slider.oninput=()=>{manual();setS(+slider.value/1000)};
slider.onchange=()=>{if(Math.abs(s-Math.round(s))<.065)go(Math.round(s))};
slider.onkeydown=e=>{if(['ArrowRight','ArrowUp','ArrowLeft','ArrowDown'].includes(e.key)){e.preventDefault();(['ArrowRight','ArrowUp'].includes(e.key)?forward:back)()}};
$('gradient').oninput=()=>{if(auto)tour(false);updateGradient()};
document.querySelectorAll('[data-mode]').forEach(e=>e.onclick=()=>{manual();setFormula(+e.dataset.mode===1);if(s<4)go(4)});
function hint(text,ax,ay,bx,by,color='#31584c',size=W<560?12:14){
 c.save();c.font='650 '+size+'px system-ui,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
 const tw=c.measureText(text).width+18,th=size+12;
 bx=clamp(bx,tw/2+6,W-tw/2-6);by=clamp(by,th/2+3,H-th/2-3);
 if(ax!==null){
  c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.lineWidth=3;c.strokeStyle='#ffffffab';c.stroke();
  c.lineWidth=1.1;c.strokeStyle=color;c.stroke();c.beginPath();c.arc(ax,ay,3.2,0,7);c.fillStyle=color;c.fill();c.strokeStyle='white';c.stroke();
 }
 c.fillStyle='#ffffffed';c.strokeStyle='#dce8e1';c.lineWidth=1;
 c.beginPath();c.roundRect(bx-tw/2,by-th/2,tw,th,th/2);c.fill();c.stroke();
 c.fillStyle=color;c.textBaseline='middle';c.textAlign='center';c.fillText(text,bx,by);c.restore();
}
function target(x,y,r,dx,dy){
 if(!labels)return;
 let t=$('target'),tag=t.querySelector('.tag'),stem=t.querySelector('.stem');
 t.hidden=false;t.style.left=x+'px';t.style.top=y+'px';t.style.setProperty('--d',2*r+'px');
 const u=tag.offsetWidth*.5+9,tx=clamp(x+dx,u,W-u),ty=clamp(y+dy,W<560?65:85,H-76);
 dx=tx-x;dy=ty-y;
 tag.style.left=(dx+r)+'px';tag.style.top=(dy+r)+'px';
 const angle=Math.atan2(dy,dx);
 stem.style.left=(r+r*Math.cos(angle))+'px';stem.style.top=(r-1+r*Math.sin(angle))+'px';
 stem.style.width=Math.max(0,Math.hypot(dx,dy)-r)+'px';stem.style.transform='rotate('+angle+'rad)';
}
function scaleBar(k,scheme){
 $('ruler').hidden=scheme;$('fieldName').textContent=scheme?'構造式':'視野の幅';
 const f=length(W/k,3);
 $('field').textContent=scheme?'縮尺不同':f;
 slider.setAttribute('aria-valuetext',scales[index][0]+(scheme?' 構造式':' 視野幅 '+f));
 const ref=(W<560?74:111)/k,base=Math.pow(10,Math.floor(Math.log10(ref)));
 const best=[1,2,5,10].reduce((a,b)=>Math.abs(Math.log(ref/(a*base)))<Math.abs(Math.log(ref/(b*base)))?a:b)*base;
 $('rulerTxt').textContent=length(best);$('bar').style.width=k*best+'px';
}
const center=(ctx,x,y,fn)=>{ctx.save();ctx.translate(x,y);fn();ctx.restore()};
function paint(){
 if(!W||!H)return;
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
 const small=W<560, cx=W/2,cy=H/2+3;
 const K=[Math.min(W*(small?.89:.82), (H-(small?93:97))*1.535)/20000,
  Math.min(W*(small?.87:.82),(H-100)*2.1)/2000,
  Math.min(W/94,(H-112)/35),Math.min(W/36,(H-114)/26),Math.min(W*.85/1.78,(H-113)/1.18)];
 const j=Math.min(3,Math.floor(s)),p=s-j,k=K[j]*Math.pow(K[j+1]/K[j],p);
 const scheme=formula&&s>3.92,anchored=Math.abs(s-index)<.055;
 const targetEl=$('target');
 if(!anchored||!labels||index===4)targetEl.hidden=true;
 if(uiWait!==s||dirty){scaleBar(k,scheme);uiWait=s}
 const a=ease(s,.44,.77),b=ease(s,1.42,1.83),q=ease(s,3.28,3.68);
 if(a<1&&cell.naturalWidth){
  const u=20000/485, x=(156-295.3)*u,y=(132-233.2)*u;
  const z=ease(s,0,.78),angle=.42*z;
  
  c.save();c.translate(cx+x*k*(1-z),cy+y*k*(1-z));c.rotate(angle);c.translate(-x*k,-y*k);
  c.globalCompositeOperation='multiply';c.globalAlpha=1-a;drawCell(c,k*20000);c.restore();
  if(anchored&&index===0&&labels){
   const d=k*u,X=v=>cx+(v-295.3)*d,Y=v=>cy+(v-233.2)*d;
   target(X(156),Y(132),Math.max(21,d*32),small?106:141,small?-42:-78);
   hint('核',X(146),Y(203),X(72),Y(171),'#65447f');
   hint('細胞膜',X(480),Y(325),X(536),Y(288));
  }
 }
 if(a>0&&b<1){
  const f=ease(s,1,1.73),x=cx,y=cy+20*k*f+5*k*ease(s,1.5,2);
  c.save();c.globalAlpha=a*(1-b);c.translate(x,y);
  c.rotate(-.42*(1-ease(s,0,.78)));
  c.drawImage(m,-1000*k,-480*k,2000*k,960*k);c.restore();
  if(anchored&&index===1&&labels){
   const X=v=>x+(v-500)*2*k,Y=v=>y+v*2*k;
   target(X(500),Y(-10),Math.max(19,65*k),small?65:93,small?-87:-115);
   hint('外膜',X(185),Y(-181),X(120),Y(-263)-12);
   hint('マトリックス',X(545),Y(105),X(648),Y(249)+13);
   if(!small)hint('膜間腔',X(782),Y(177),X(907),Y(245)+6);
  }
 }
 let molX=cx,molY=cy;
 if(b>0){
  const t=ease(s,3,3.61),oy=mix(2.8,4.85,ease(s,2,3));
  const x=cx+9.6*k*t,y=cy+k*(oy*ease(s,1.5,2)+(10.5-oy)*t);
  molX=x-9.6*k;molY=y-10.5*k;
  if(q<1){
   c.save();c.globalAlpha=b*(1-q);
   let water=c.createLinearGradient(0,43,0,H-44);
   water.addColorStop(0,'#eef8ff00');water.addColorStop(.43,'#e3f4f7a1');water.addColorStop(.65,'#ffedda91');water.addColorStop(1,'#fff7e500');
   c.fillStyle=water;c.fillRect(0,0,W,H);
   c.save();c.translate(x,y);c.scale(k,k);
   paintLayer(c,(W+Math.abs(x-cx)*2)/k,motor.time,motor.gradient/2);c.restore();
   if(b>.02&&q<.995){
    c.translate(x,y);
    drawATPMotor(c,0,0,motor,{unit:k*4,yaw:-.16,pitch:.12,membrane:false,labels:false,focus:false,cut:false});
   }
   c.restore();
   if(motor.gradient>0&&labels&&anchored&&(index===2||index===3)){
    c.save();c.translate(x+12.9*k,y);c.strokeStyle='#c34238';c.lineJoin='round';c.lineCap='round';
    c.lineWidth=Math.max(1.8,.2*k);
    c.beginPath();c.moveTo(0,4.2*k);c.lineTo(0,-4.2*k);c.moveTo(-.83*k,-3.0*k);c.lineTo(0,-4.2*k);c.lineTo(.83*k,-3.0*k);c.stroke();c.restore();
   }
   if(anchored&&labels&&index===2){
    target(x,y-5.4*k,Math.max(41,10.55*k),small?44:99,-12*k-(small?23:20));
    hint('電子伝達系',x-34*k,y-2.5*k,x-33*k,y-11.6*k);
    hint('マトリックス',null,null,x-31*k,y-21*k-10);
    hint('膜間腔側',null,null,x+27*k,Math.min(H-74,y+15*k+10),'#925139');
    hint('H⁺',null,null,x-27*k,y+12*k,'#b04235');if(!small){hint('内膜',x+19*k,y+2*k,x+26*k,y+8*k)}
   }
   if(anchored&&labels&&index===3){
    target(molX,molY,Math.max(17,k*1.42),-2.7*k,-Math.max(42,3.1*k));
    hint('F₁',x+5*k,y-12*k,x+13*k,y-13*k,'#6d4693',15);
    hint('F₀',x-3*k,y,x-12*k,y-3.4*k,'#95501a',15);
    hint('H⁺',null,null,x+12.9*k,y+5.8*k,'#ad4336');
    if(!small)hint('中心軸',x,y-4.9*k,x-15*k,y-6*k,'#995117');
   }
  }
  if(s>=2.92&&!scheme){
   c.save();c.globalAlpha=ease(s,2.92,2.99);
   const atoms=molecule(c,molX,molY,k,rx,ry);c.restore();
   if(labels&&anchored&&index===4){
    const bits=[['アデニン',24,-.59,-1,'#415d95'],['リボース',16,-.13,1,'#216756'],['リン酸基',4,.54,-1,'#975507']];
    bits.forEach(([name,i,dx,side,col])=>hint(name,atoms[i][0],atoms[i][1],cx+dx*k,cy+side*(.43*k+18),col));
   }
  }
  if(scheme){
   const scale=Math.min(W*.97/1000,(H-102)/445);
   center(c,cx-500*scale,cy,()=>{c.scale(scale,scale);paintATP(c,labels)});
  }
 }
 dirty=false;
}
function modal(title,html){
 document.querySelector('.modalTitle h2').textContent=title;$('modalBody').innerHTML=html;
 manual();$('modal').showModal();$('modal').scrollTop=0;
}
bind('dismiss',()=>$('modal').close());
$('modal').addEventListener('click',e=>{if(e.target===$('modal')&&e.clientX<$('modal').getBoundingClientRect().left)$('modal').close()});
bind('instructions',()=>modal('使い方',`
<p><b>観察したい場所を選ぶ</b><br>図の緑の丸を押すと、その部分を中心に拡大します。下の絵を選ぶと、どこからでも観察できます。</p>
<p><b>大きさを見比べる</b><br>スライダーを動かすか、図の上で2本の指を開いたり閉じたりします。左上は画面の横幅に相当する長さ、左下の線は長さの目安です。</p>
<p><b>動きを観察する</b><br>「自動で観察」を押すと、ATPまで順に拡大します。内膜とATP合成酵素では、H⁺の濃度差を変えられます。ATPはドラッグで回転し、構造式に切り替えられます。</p>
<p>キーボードでは、スライダー上の左右キーで移動できます。全画面はEscキーでも解除できます。</p>`));
bind('about',()=>modal('縮尺について',`
<p><b>1 µm ＝ 1,000 nm</b><br>この模型では、直径20 µmの動物細胞を20,000 nmとして描いています。長さ2 µmのミトコンドリアを10個並べた長さに相当します。</p>
<p>観察窓の横幅を「視野の幅」として表示します。画面の大きさに合わせて、各対象が収まるように調整します。スライダーの隣り合う目印の間では、視野の幅を一定の比率で変えています。</p>
<p>大きさは代表的な値です。膜の厚さは脂質の頭部間の距離、ATPの長さはこのモデルで最も離れた重原子の中心間距離です。内膜と酵素では測っている方向が違います。</p>
<p>観察する対象が変わるところで、模式図を重ねて切り替えています。膜の太さや粒の数は強調しています。構造式は縮尺不同です。</p>
<p>H⁺の移動には濃度差と膜電位の両方が関わります。この模型は膜電位を独立に扱わず、濃度差の設定で駆動力をまとめて表します。速度は実測値ではありません。</p>`));
bind('refs',()=>modal('参考資料',`
<p>対象の大きさや構造を確認した資料です。資料を開くにはインターネット接続が必要です。</p>
<ul>
<li><a href="https://www.ncbi.nlm.nih.gov/sites/books/NBK26880/" target="_blank" rel="noopener">動物細胞の大きさ</a>（NCBI Bookshelf）</li>
<li><a href="https://www.open.edu/openlearn/mod/oucontent/view.php?id=13785&amp;section=4.10" target="_blank" rel="noopener">ミトコンドリアの形と大きさ</a>（The Open University）</li>
<li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12755900/#fig2" target="_blank" rel="noopener">ミトコンドリア内膜の厚さ</a>（図2D、脂質頭部間の距離）</li>
<li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2323265/" target="_blank" rel="noopener">ATP合成酵素の寸法と構造</a>（The EMBO Journal）</li>
<li><a href="https://www.ebi.ac.uk/pdbe-srv/pdbechem/atom/list/ATP" target="_blank" rel="noopener">ATPの理想座標</a>（PDBeChem）と<a href="https://www.ebi.ac.uk/chebi/searchId.do?chebiId=CHEBI:30616" target="_blank" rel="noopener">ATP⁴⁻の構造式</a>（ChEBI）</li>
</ul><p>ATPの立体図は中性型の理想座標に基づく球棒模型です。水素やマグネシウムイオンを省いています。ATPの形は周囲の環境により変わります。</p>`));
function full(v){
 document.body.classList.toggle('wide',v);icon('expandBtn',v?'restore':'expand');
 $('expandBtn').title=v?'全画面を終了':'全画面表示';$('expandBtn').setAttribute('aria-label',$('expandBtn').title);
 window.scrollTo(0,0);resize();
}
bind('expandBtn',()=>full(!document.body.classList.contains('wide')));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').open)full(false)});
let pinch=null,drag=null;
function distance(t){return Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY)}
scene.addEventListener('touchstart',e=>{
 if(e.touches.length===2){manual();drag=null;pinch={start:distance(e.touches),s};e.preventDefault()}
},{passive:false});
scene.addEventListener('touchmove',e=>{
 if(pinch&&e.touches.length===2){e.preventDefault();setS(pinch.s+Math.log2(distance(e.touches)/pinch.start)*.82)}
},{passive:false});
scene.addEventListener('touchend',()=>{pinch=null});
view.addEventListener('pointerdown',e=>{
 if(pinch||formula||s<3.92)return;
 manual();view.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];view.style.cursor='grabbing';
});
view.addEventListener('pointermove',e=>{
 if(!drag||pinch)return;
 ry+=(e.clientX-drag[0])*.012;rx+=(e.clientY-drag[1])*.012;drag=[e.clientX,e.clientY];dirty=true;
});
view.onlostpointercapture=view.onpointercancel=view.onpointerup=()=>{drag=null;view.style.cursor=index===4&&!formula?'grab':'auto'};
view.addEventListener('wheel',e=>{
 if(!e.ctrlKey&&!e.metaKey)return;
 e.preventDefault();manual();setS(s-clamp(e.deltaY,-120,120)*.004);
},{passive:false});
let last=0,rendered=0;
function frame(now){
 const dt=Math.min(.075,(now-last)/1000);last=now;
 if(visible&&!$('modal').open){
  if(anim){
   const a=anim,t=clamp((now-a.start)/a.duration);
   setS(mix(a.from,a.to,ease(t)));
   if(t>=1){anim=null;waitUntil=now+(s===3||s===2?5300:3400);if(auto&&s>=4)tour(false)}
  }else if(auto&&now>=waitUntil){go(Math.floor(s+.0001)+1,true)}
  const moving=s>1.42&&s<3.68;
  if(moving)motor.advance(dt);
  if(dirty||(moving&&now-rendered>32)){paint();rendered=now}
 }
 requestAnimationFrame(frame);
}
new ResizeObserver(resize).observe(scene);
document.addEventListener('visibilitychange',()=>{visible=!document.hidden});
cell.onload=()=>{thumbs();dirty=true};cell.src='../cell-motion/assets/animal-original.webp';
setFormula(false);updateGradient();setS(0);resize();thumbs();requestAnimationFrame(frame);

window.MieruLesson={
 capture:()=>[Math.round(s*1000),labels,formula,unitNm,+$('gradient').value],
 restore(a){
  if(!Array.isArray(a)||a.length!==5)return false;
  const [position,show,structure,nm,gradient]=a;
  if(!Number.isInteger(position)||position<0||position>4000||
     ![show,structure,nm].every(v=>typeof v==='boolean')||![0,1,2].includes(gradient))return false;
  manual();labels=show;unitNm=nm;
  $('labels').setAttribute('aria-checked',String(show));
  $('gradient').value=gradient;updateGradient();
  setS(position/1000);setFormula(structure);sizeLabel();
  return true;
 }
};
})();
