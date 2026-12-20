'use strict';
(() => {
const $=id=>document.getElementById(id), canvas=$('model'), ctx=canvas.getContext('2d');
const TAU=Math.PI*2, clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), mod=(x,n)=>((x%n)+n)%n;
const config={
 mito:{n:8, high:'膜間腔',low:'マトリックス',mem:'ミトコンドリア内膜',text:'ミトコンドリア内膜の呼吸鎖がH⁺をマトリックスから膜間腔へくみ出します。H⁺はATP合成酵素を通ってマトリックスに戻り、F₁側でATPが生成されます。'},
 chl:{n:14,high:'チラコイド内腔',low:'ストロマ',mem:'チラコイド膜',text:'光化学反応と電子伝達によってチラコイド内腔側にH⁺が蓄積します。H⁺はストロマへ戻り、ストロマ側に突き出したF₁でATPが生成されます。'}
};
let kind='mito', turns=0, running=!matchMedia('(prefers-reduced-motion: reduce)').matches, yaw=-.22,pitch=.18,zoom=1, last=0, lastUI=0, lastSites=-1, dirty=true, w=0,h=0, ratio=1, colors={rotor:'#eab56a',beta:'#8c7abe',alpha:'#69aebf',stator:'#879b96',H:'#e85e50',lipid:'#90c8b7',lipidTail:'#b9ab6e'};
const stateNames=['O 開いた状態','L ゆるく結合','T 強く結合'];
const stateText=['ATPを放出し、次の反応に備える','ADPとPiを取り込む','ATPが形成される'];
const conf=()=>config[kind];
const gradient=()=>Number($('gradient').value);
// Pedagogical rate, deliberately not a kinetic or thermodynamic fit. All counters
// share one rotation coordinate. Each turn contributes n transported protons / 3 ATP.
function revolutionsPerSecond(){return gradient()>0&&$('substrate').checked ? .52*gradient()/(gradient()+1.2) : 0}
function rate(){return running?revolutionsPerSecond():0}
function setKind(k){kind=k;turns=0;lastSites=-1;document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===k)));const c=conf();
 $('highName').textContent=c.high;$('lowName').textContent=c.low;
 $('ringN').textContent=c.n+' H⁺';$('cost').textContent=(c.n/3).toFixed(2);
 $('lowSide').textContent='低H⁺側　'+c.low;$('highSide').textContent='高H⁺側　'+c.high;
 $('contextText').textContent=c.text;updateUI();dirty=true;
}
function stateOf(i){return mod(i+Math.floor(turns*3+1e-9),3)}
function updateUI(){
 const d=gradient(), c=conf(), speed=rate();
 $('delta').textContent=d.toFixed(1);$('highPH').textContent='pH '+(8-d).toFixed(1);$('lowPH').textContent='pH 8.0';
 $('ratio').textContent=(Math.pow(10,d)).toLocaleString('ja-JP',{maximumFractionDigits:1})+' 倍';
 $('lowSide').textContent=(d?'低H⁺側　':'同じH⁺濃度　')+c.low;$('highSide').textContent=(d?'高H⁺側　':'同じH⁺濃度　')+c.high;
 $('atp').textContent=String(Math.floor(turns*3+1e-8));$('protons').textContent=String(Math.floor(turns*c.n+1e-8));$('turns').textContent=turns.toFixed(2);
 $('rate').textContent=(speed*3).toFixed(2);
 $('play').textContent=running?'一時停止':'再生';
 const msg=!running?'一時停止中':!d?'濃度差がなく、回転とATP生成が停止':!$('substrate').checked?'ADP・Piの供給なし：模型を停止':'H⁺の移動に伴って回転・ATP合成中';
 if($('status').textContent!==msg)$('status').textContent=msg;
 let step=Math.floor(turns*3+1e-9);
 if(step!==lastSites){lastSites=step;$('sites').innerHTML=[0,1,2].map(i=>{
  const s=stateOf(i), mol=s===0?'<span class="base">空</span>':'<span class="base">A</span><span class="p">P</span><span class="p">P</span><span class="p '+(s===1?'separate':'')+'">P</span>';
  return '<div class="site"><b>β'+(i+1)+'</b><strong>'+stateNames[s]+'</strong><div class="mol" aria-label="'+(s===0?'空の部位':s===1?'ADPとPi':'ATP')+'">'+mol+'</div><small>'+stateText[s]+'</small></div>'
 }).join('')}
 $('progress').style.width=mod(turns,1)*100+'%';$('angle').textContent='中心軸の角度 '+Math.floor(mod(turns,1)*360)+'° / 360°　｜　120°ごとに触媒状態が切り替わる';
}
const mesh=[];let scale,cy,cx,C,S,cp,sp;
const p=(x,y,z)=>[x,y,z];
function project(v){let x=v[0],y=v[1],z=v[2],a=x*C-z*S,b=x*S+z*C;return [cx+a*scale,cy-(y*cp-b*sp)*scale,b*cp+y*sp]}
function vec(angle,r,y){return [Math.cos(angle)*r,y,Math.sin(angle)*r]}
function add(a,b){return a.map((v,i)=>v+b[i])}
function mix(a,b,t){return a.map((v,i)=>v+(b[i]-v)*t)}
function ell(center,axes,color,opacity=1,az=0){
 let pos=project(center),u=[Math.cos(az)*axes[0],0,Math.sin(az)*axes[0]],v=[0,axes[1],0],q=[-Math.sin(az)*axes[2],0,Math.cos(az)*axes[2]];
 // Project the three principal axes of a true ellipsoid. Eigenvectors of
 // the 2×2 projected covariance give the screen silhouette for any camera.
 let xx=0,yy=0,xy=0;
 for(const a of [u,v,q]){const b=project(add(center,a)),dx=b[0]-pos[0],dy=b[1]-pos[1];xx+=dx*dx;yy+=dy*dy;xy+=dx*dy}
 let s=(xx+yy)/2,t=Math.hypot((xx-yy)/2,xy),rx=Math.sqrt(s+t),ry=Math.sqrt(Math.max(.001,s-t)),angle=.5*Math.atan2(2*xy,xx-yy);
 mesh.push({z:pos[2],paint(){ctx.save();ctx.translate(pos[0],pos[1]);ctx.rotate(angle);ctx.scale(rx,ry);ctx.globalAlpha=opacity;
  let g=ctx.createRadialGradient(-.32,-.40,.06,0,0,1.12);g.addColorStop(0,shade(color,.54));g.addColorStop(.48,color);g.addColorStop(1,shade(color,-.30));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,1,0,TAU);ctx.fill();ctx.strokeStyle=shade(color,-.16);ctx.lineWidth=Math.min(.05,1.15/rx);ctx.stroke();ctx.restore()}})
}
const ball=(v,r,col,a=1)=>ell(v,[r,r,r],col,a)
function shade(hex,amount){const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));return '#'+rgb.map(v=>Math.round(amount>=0?v+(255-v)*amount:v*(1+amount)).toString(16).padStart(2,'0')).join('')}
function rod(a,b,r,col,opacity=1){
 const A=project(a),B=project(b);mesh.push({z:(A[2]+B[2])/2,paint(){ctx.save();ctx.globalAlpha=opacity;ctx.lineCap='round';ctx.lineWidth=2*r*scale;ctx.strokeStyle=shade(col,-.12);ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke();ctx.lineWidth=r*scale*1.4;ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(A[0]-.12*r*scale,A[1]-.12*r*scale);ctx.lineTo(B[0]-.12*r*scale,B[1]-.12*r*scale);ctx.stroke();ctx.restore()}})
}
function peptide(a,b,r,col){for(let j=0;j<4;j++)rod(mix(a,b,j/4),mix(a,b,(j+1)/4),r,col)}
function path(points,r,col){for(let j=1;j<points.length;j++)rod(points[j-1],points[j],r,col)}
function pointOnPath(points,t){let j=clamp(t,0,.99999)*(points.length-1),ix=Math.floor(j);return mix(points[ix],points[ix+1],j-ix)}
function render(){
 if(!w||!h)return;mesh.length=0;ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
 C=Math.cos(yaw);S=Math.sin(yaw);cp=Math.cos(pitch);sp=Math.sin(pitch);
 scale=Math.min(w/9.5,h/9.2)*zoom;cx=w*.5;cy=h*.53+scale*1.4*cp;
 const phi=turns*TAU,n=conf().n,headAlpha=$('cut').checked?.37:1;
 // The two lipid leaflets occupy the same slab as c-ring and stator a.
 if($('membrane').checked){
 for(let ix=-6;ix<=6;ix++)for(let iz=-4;iz<=4;iz++){
  const x=ix*.59,z=iz*.66;if(Math.hypot(x,z)<1.55||x>0.6&&x<2.45&&Math.abs(z)<.85)continue;
  for(const f of [-1,1]){
   let y=f*.58, col=iz%2===0?'#9ac9b5':'#84b7a6';ball(p(x,y,z),.205,col,.85);
   for(const k of [-1,1])rod(p(x+k*.07,y-f*.15,z),p(x+k*.14,f*.10,z+.055*k),.048,'#bca970',.78);
  }
 }
 }
 // Membrane rotor: one c-subunit per site, joined to the orange asymmetric
 // central shaft. The stator's a subunit remains beside the ring.
 for(let i=0;i<n;i++){
  const a=phi+i*TAU/n;const r=n===14?1.14:1.03;
  for(const off of [-.12,.12]){let a2=a+off*(8/n);
   ell(vec(a2,r,0),[.21,.60,.19],colors.rotor,1,a2);
  }
  const site=mod(a-.26,TAU);if(site<TAU-.54)ball(vec(a,r+.20,0),.095,colors.H);
 }
 const shaftColor='#dc9850';
 ell([0,.50,0],[.50,.23,.50],shaftColor);
 peptide([0,.42,0],[0,2.87,0],.27,shaftColor);
 const bump=vec(phi+.4,.31,2.14);ell(bump,[.28,.70,.24],shaftColor,1,phi);
 // Four separated a-subunit domains and two visibly distinct half channels.
 ell([1.66,0,0],[.60,.63,.65],colors.stator,.88);
 ell([1.87,.12,-.25],[.38,.58,.30],'#a1b2a9',.92);
 const r=n===14?1.34:1.23;
 const inlet=[[2.09,-1.55,.56],[2.02,-.73,.56],[1.70,-.44,.38],vec(.26,r,0)];
 const outlet=[vec(-.28,r,0),[1.61,.38,-.45],[2.02,.76,-.48],[2.10,1.5,-.48]];
 path(inlet,.072,'#358d7e');path(outlet,.072,'#358d7e');
 // Transport is synchronized to c-subunit pitch. Bound protons travel with
 // their c-subunits around the ring; moving particles depict access/release.
 let f=mod(turns*n,1);
 if(gradient()&&$('substrate').checked||turns>0){
  ball(pointOnPath(inlet,f),.13,colors.H);ball(pointOnPath(outlet,f),.13,colors.H);
 }
 // Reservoir markers illustrate relative concentration, not literal numbers.
 const highCount=6+Math.round(gradient()*9),lowCount=6;
 for(let i=0;i<highCount+lowCount;i++){
  const below=i<highCount,j=below?i:i-highCount;
  let a=j*2.399963+turns*.45,rad=2.15+(j%5)*.30,y=(below?-1:1)*(1.02+(j%4)*.30);
  let v=vec(a,rad,y);ball(v,.10,colors.H,below?.85:.60);
 }
 // Peripheral stalk (stator) is a rigid off-axis brace that anchors the head.
 path([[1.89,.36,-.20],[2.22,1.1,-.25],[2.22,2.48,-.25],[1.63,3.42,-.3],[.27,3.65,-.1]],.13,colors.stator);
 ell([.22,3.58,-.06],[.46,.22,.42],colors.stator);
 // Alternating alpha/beta subunits in a fixed hexamer. Changing beta
 // domains represent the binding-change cycle, with a rotating gamma stalk.
 const sites=[];
 for(let i=0;i<6;i++){
  const a=i*TAU/6, beta=i%2===0, s=beta?stateOf(i/2):1, col=beta?colors.beta:colors.alpha;
  const open=beta&&s===0?.28:beta&&s===1?.105:0;
  const r0=1.02, r1=1.12+open;
  ell(vec(a,r0,2.72),[.62,.69,.55],col,headAlpha,a);
  ell(vec(a,r0,3.23),[.50,.42,.49],shade(col,.11),headAlpha,a);
  ell(vec(a,r1,2.07-open*.37),[.52,.47,.49],shade(col,-.07),headAlpha,a);
  ball(vec(a,1.48+open*.3,2.46),.15,beta?'#cbb9e9':'#8ad0d7',headAlpha);
  if(beta){sites.push({a,s,i:i/2});
   if(s===0&&turns>=1/3){
    const phase=mod(turns*3,1);
    if(phase<.72){
     const distance=phase/.72,v=vec(a,1.62+distance*.92,2.49+distance*.37);
     ball(v,.14,'#5e9fb4',1-distance*.45);
     for(let q=0;q<3;q++)ball(add(v,vec(a,.16+q*.13,.02)),.075,'#e7b35c',1-distance*.45)
    }
   }
   if(s!==0){
    const v=vec(a,1.47+open,2.43);ball(v,.14,'#5e9fb4');
    for(let q=0;q<3;q++){const t=q===2&&s===1?.28:.14;ball(add(v,vec(a,.16+q*.12+t,.03)),.07,'#e7b35c')}
   }
  }
 }
 mesh.sort((a,b)=>a.z-b.z);for(const obj of mesh)obj.paint();
 if($('labels').checked){
  const small=w<530, labels=[
   {at:[-1.0,3.35,0],str:'F₁  α₃β₃',side:-1,dy:-22,color:'#675491'},
   {at:vec(phi,.32,1.48),str:'中心軸 γ',side:-1,dy:7,color:'#a46c2c'},
   {at:[0,-.16,1.0],str:'F₀  c'+(n===8?'₈':'₁₄')+'リング',side:-1,dy:18,color:'#a46c2c'},
   {at:[2.18,2.30,-.25],str:'固定子',side:1,dy:-8,color:'#516e64'},
   {at:[1.86,-.06,.25],str:'a サブユニット',side:1,dy:14,color:'#516e64'},
   {at:[2.08,-1.26,.55],str:'H⁺ 入口',side:1,dy:25,color:'#ac4e42'}
  ];
  ctx.font=(small?11:13)+'px system-ui,sans-serif';ctx.lineWidth=1;
  for(const l of labels){const v=project(l.at),pad=small?6:14,tx=l.side<0?pad:w-pad,tw=ctx.measureText(l.str).width,y=clamp(v[1]+l.dy,43,h-105),end=l.side<0?tx+tw+6:tx-tw-6;
   ctx.strokeStyle=l.color+'98';ctx.beginPath();ctx.moveTo(v[0],v[1]);ctx.lineTo(end,y);ctx.stroke();
   ctx.fillStyle=l.color;ctx.beginPath();ctx.arc(v[0],v[1],2.7,0,TAU);ctx.fill();
   ctx.fillStyle='#ffffffdf';ctx.fillRect(l.side<0?tx-3:tx-tw-3,y-10,tw+6,19);
   ctx.textAlign=l.side<0?'left':'right';ctx.textBaseline='middle';ctx.fillStyle=l.color;ctx.fillText(l.str,tx,y);
  }
  const exits=project(outlet.at(-1));ctx.font=(small?11:13)+'px system-ui,sans-serif';ctx.textAlign='center';ctx.fillStyle='#a94f42';ctx.fillText('H⁺ 出口',exits[0]+(small?8:13),exits[1]-10);
 }
}
function resize(){const box=canvas.getBoundingClientRect();w=box.width;h=box.height;ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);dirty=true}
new ResizeObserver(resize).observe(canvas);
function resetView(){yaw=-.22;pitch=.18;zoom=1;dirty=true}
function setZoom(v){zoom=clamp(v,.65,2.4);dirty=true}
$('play').onclick=()=>{running=!running;last=0;updateUI();dirty=true};
$('reset').onclick=()=>{turns=0;lastSites=-1;last=0;updateUI();dirty=true};
$('gradient').oninput=$('substrate').onchange=()=>{updateUI();dirty=true};
for(const id of ['labels','membrane','cut'])$(id).onchange=()=>{dirty=true};
for(const b of document.querySelectorAll('[data-kind]'))b.onclick=()=>setKind(b.dataset.kind);
$('zoomOut').onclick=()=>setZoom(zoom/1.17);$('zoomIn').onclick=()=>setZoom(zoom*1.17);$('resetView').onclick=resetView;
$('topView').onclick=()=>{pitch=1.44;zoom=.92;dirty=true};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.querySelector('.observation').requestFullscreen)await document.querySelector('.observation').requestFullscreen();else throw Error()}catch{document.querySelector('.observation').scrollIntoView({block:'start'});setZoom(1.16)}};
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'全画面を終了':'全画面'});
const fingers=new Map();let pinch=0;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);pinch=0};
canvas.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return;const old=fingers.get(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);
 if(fingers.size===2){const [a,b]=fingers.values(),d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch>0)setZoom(zoom*d/pinch);pinch=d}
 else if(fingers.size===1){yaw+=.009*(e.clientX-old[0]);pitch=clamp(pitch+.008*(e.clientY-old[1]),-1.45,1.45);dirty=true}
};
const release=e=>{fingers.delete(e.pointerId);pinch=0};canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
canvas.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.001))},{passive:false});
canvas.onkeydown=e=>{const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home',' '];if(!keys.includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')yaw-=.15;if(e.key==='ArrowRight')yaw+=.15;if(e.key==='ArrowUp')pitch=clamp(pitch+.12,-1.45,1.45);if(e.key==='ArrowDown')pitch=clamp(pitch-.12,-1.45,1.45);if(e.key==='+'||e.key==='=')setZoom(zoom*1.12);if(e.key==='-')setZoom(zoom/1.12);if(e.key==='Home')resetView();if(e.key===' ')$('play').click();dirty=true};
document.addEventListener('visibilitychange',()=>{last=0});
function tick(now){let dt=last?Math.min(.075,(now-last)/1000):0;last=now;
 if(running&&revolutionsPerSecond()>0&&!document.hidden){turns+=dt*revolutionsPerSecond()*Number($('speed').value);dirty=true}
 if(dirty){render();dirty=false}
 if(now-lastUI>100){updateUI();lastUI=now}
 requestAnimationFrame(tick)
}
resize();setKind(kind);requestAnimationFrame(tick);
})();
