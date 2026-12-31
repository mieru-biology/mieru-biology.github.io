'use strict';
;
(()=>{
'use strict';
const pi=Math.PI,cl=x=>Math.max(0,Math.min(1,x)),ease=(a,b,x)=>{let q=cl((x-a)/(b-a));return q*q*(3-2*q)},mix=(x,y,t)=>x+(y-x)*t;
const ink='#194f43',palette=['#da2756','#5541d4','#008b78','#c4560d'],rgb=['#ff2357','#6752ff','#00cfac','#f36307'];
const labels=['A','B','C','D'],X=450,Y=250;
let R=213,extra=0;
const s1=[[.64,.70,.317],[-.64,.70,.317],[-.91,-.34,.23],[-.10,-.966,.218]];
const s2=[.795,.363,-.083,-.656].map(y=>{let a=-3*pi/8,r=Math.sqrt(.956-y*y);return [Math.sin(a)*r,y,Math.cos(a)*r]});
const pts=[[],[],[]];
window.dyeSpots=n=>pts[n];
function path(g,arr,color,w,closed=false){
 g.beginPath();for(let [x,y] of arr)g.lineTo(x,y);
 if(closed)g.closePath();g.strokeStyle=color;g.lineWidth=w;g.stroke()
}
function dot(g,x,y,r,fill,border,w=1){
 g.beginPath();g.arc(x,y,r,0,2*pi);
 if(fill){g.fillStyle=fill;g.fill()}
 if(border){g.strokeStyle=border;g.lineWidth=w;g.stroke()}
}
const font=s=>'bold '+s+'px -apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
const fg=()=>window.compactEmbryo?28:22;
function text(g,s,x,y,h=fg(),color=ink,align='center'){
 g.fillStyle=color;g.font=font(h);g.textBaseline='middle';g.textAlign=align;g.fillText(s,x,y)
}
function under(g,a,draw){if(a<=0)return;g.save();g.globalAlpha*=cl(a);draw();g.restore()}
function box(g,x,y,w,h,border='#c9e0d8',col='#ffffffef'){
 g.beginPath();g.roundRect(x,y,w,h,10);g.fillStyle=col;g.fill();g.strokeStyle=border;g.lineWidth=1.6;g.stroke()
}
function tag(g,s,side,v,anchor,color=ink,size=fg(),point=true){
 if(window.hideLabels)return;
 g.font=font(size);
 const w=g.measureText(s).width+26,h=size+20;
 const offs=Math.max(0,Math.sqrt(Math.max(0,R*R-(v-Y)**2))-215);
 const a=side<0?Math.max(w+4,195-Math.min(46,offs*.73)):Math.min(895-w,705+Math.min(46,offs*.73));
 const left=side<0?a-w:a;
 if(anchor){
   const leader=[anchor,[a-side*23,v],[a,v]];
   path(g,leader,'#ffffffce',5);path(g,leader,color===ink?'#377a6a':color,2);
   if(point)dot(g,...anchor,5.2,color===ink?'#237d67':color,'#fff',2);
 }
 box(g,left,v-h/2,w,h,color===ink?'#c9e0d8':color);
 text(g,s,left+w/2,v+.5,size,color);
}
const locator=document.createElement('canvas'),crossMap=document.createElement('canvas');
locator.width=locator.height=264;crossMap.width=162;crossMap.height=110;
function inset(g,v,transverse){
 if(transverse)window.neuralMap(crossMap,v.section);
 else {let d=v.guides;window.frogMap(locator,v.plane,d.lip,d.lipReach,d.fold,!!window.frogColor)}
 const h=transverse?123:150;g.save();g.translate(extra*.33,-extra*.89);
 if(!window.hideLabels)box(g,720,7,144,h);
 g.drawImage(transverse?crossMap:locator,transverse?730:737,9,transverse?124:110,transverse?83:110);
 if(!window.hideLabels)text(g,transverse?'横断面':'正中断面',792,h-15,fg()-2);g.restore();
}
function stage(g,title,sub){
 if(window.hideLabels)return;
 text(g,title,110-extra*.22,43-extra*.56,fg()+2);
 if(sub)text(g,sub,110-extra*.22,85-extra*.56,fg()-2,'#49796e')
}
// Cohorts are assigned in the material coordinates of the frog model. The
// predicate never uses the current pixel, cut polygon or time of observation.
function dye(lab,index,amount){
 const color=new THREE.Color(rgb[index]);
 const family=lab===1?['ventral','dorsal','lip','plug'][index]:['dorsal','lip','fore','hind'][index];
 const target=lab===1?[.53,.495,.47,0][index]:[.464,.519,0,0][index];
 const belly=family==='ventral',margin=family==='lip',sheet=margin||belly||family==='dorsal';
 const deep=family==='fore'?[-.315,-.206]:family==='hind'?[-.208,-.65]:[-.118,-.915];
 // Use a deep lip cell whose nucleus stays in the section through the turn.
 const rank=q=>lab===1&&index===2&&q.id===4885?-1:sheet?Math.abs(q.s-target)+.012*q.row+Math.abs(q.sn)*.1:Math.hypot(q.baseX-deep[0],q.baseY-deep[1]);
 function tag(q){
  if(sheet)return q.layer===(margin?1:0)&&q.row<2&&q.cs*(belly?-1:1)>.955&&Math.abs(q.s-target)<(lab===1?.076:.153);
  if(q.layer!==2)return false;
  return rank(q)<(family==='plug'?.155:family==='fore'?.17:.176)
 }
 function skin(a,v){
  if(lab===1){
    const [x,y,z]=s1[index];
    return Math.hypot(v.x-x,v.y-y,v.z-z)<.158
  }
  const latitude=[.73,.235,-.21,-.734][index];
  return v.x<0&&Math.abs(v.z-.14)<.36&&Math.abs(v.y-latitude)<.225
 }
 return {lab,index,id:[lab,index,amount].join(':'),amount,color,rgb:color.toArray(),tag,rank,skin};
}
function tools(g,lab,c,p,anchor){
 const col=palette[c],side=lab===2||c===1||c===2?-1:1;
 const [x,y]=anchor;
 const t=ease(.19,.61,p)*(1-ease(.92,1.19,p));
 if(p<.16||p>1.21)return;
 under(g,ease(.16,.35,p)*(1-ease(.99,1.21,p)),()=>{
  g.translate(x,y);
  let vx=side,vy=lab===1?[-.24,-.24,.33,.15][c]:[-.17,-.20,.04,.25][c];
  g.rotate(Math.atan2(vy,vx));g.translate((1-t)*(lab===1?78:93),0);
  if(lab===1){
   const grad=g.createLinearGradient(0,-25,0,25);
   grad.addColorStop(0,'#fffffff5');grad.addColorStop(.4,rgb[c]+'b3');grad.addColorStop(1,col);
   g.beginPath();g.roundRect(-5,-23,34,46,7);g.fillStyle=grad;g.fill();g.lineWidth=2;g.strokeStyle='#fffc';g.stroke();
   for(const k of [-1,1]){
    const pts=[[25,18*k],[51,k*18],[96,k*12],[139,k*11]];
    path(g,pts,'#567071',9);path(g,pts,'#e6f1f0',5)
   }
  }else{
   const grad=g.createLinearGradient(0,-13,0,13);
   grad.addColorStop(0,'#85aeb8');grad.addColorStop(.33,'#fff');grad.addColorStop(1,'#b5d9e6');
   g.beginPath();g.moveTo(-8,0);g.lineTo(88,-12);g.lineTo(206,-12);g.lineTo(206,12);g.lineTo(88,12);g.closePath();g.fillStyle=grad;g.fill();g.strokeStyle='#63828a';g.lineWidth=1.9;g.stroke();
   const m=166-55*ease(.55,.9,p);
   g.beginPath();g.moveTo(0,0);g.lineTo(91,-6);g.lineTo(m,-6);g.lineTo(m,6);g.lineTo(91,6);g.closePath();g.fillStyle=col;g.fill();
   path(g,[[91,-8],[199,-8]],'#fff',3)
  }
 })
}
function whole(g,lab,c,p,t,paint){
 const head=lab===1?0:-.58*(1-ease(1.24,1.59,p));
 const tilt=lab===1?-.12*(1-ease(1,1.32,p)):0;
 const first=lab===1?s1:s2;
 const amount=paint.amount,letter=labels[c]+(lab===2?'1':'');
 const frame=frogStamp(g,X,Y,R,t,{mode:'outer',color:!!window.frogColor,heading:head,tilt,nuclei:!!window.frogNuclei,dye:amount?paint:null,cache:(amount===0||amount===1)&&((lab===1&&p<1.01)||(lab===2&&p<=1))});
 const centers=first.map(x=>frame.project(...x));
 if(p===0)pts[lab]=centers;
 const mark=centers[c];
 const title=t===6?'32細胞期':t<=7?'卵割':t<7.8?'桑実胚':t<8.55?'胞胚':'初期原腸胚';
 const coversTitle=(lab===1&&c===1||lab===2&&c===0)&&extra>12;
 under(g,coversTitle?1-ease(.02,.16,p)*(1-ease(1.18,1.32,p)):1,()=>stage(g,title,lab===1?'イモリ':'背側の割球'));
 if(lab!==1||c!==0||p<.15||p>1.21)tag(g,'動物極',1,56-extra*.72,frame.project(0,.984,.085));
 if(lab!==1||c!==3||p<.15||p>1.21)tag(g,'植物極',1,454+extra*.41,frame.project(0,-.984,.085));
 if(p<.45){
  under(g,1-ease(.11,.42,p),()=>{
   centers.forEach(([x,y],i)=>{
    if(i===c){dot(g,x,y,34,null,'#ffffffca',4);dot(g,x,y,30,null,palette[i],3)}
    dot(g,x,y,i===c?25:22,i===c?palette[i]:'#ffffffee',i===c?'white':palette[i],3);
    text(g,labels[i]+(lab===2?'1':''),x,y,lab===2?22:26,i===c?'white':palette[i])
   });
  })
 }
 if(p<1.19)tools(g,lab,c,p,mark);
 if(p>.38&&p<1.38)under(g,ease(.38,.58,p)*(1-ease(1.16,1.38,p)),()=>{
  const left=lab===2||c===1||c===2;
  const yy=lab===2?[216,289,363,232][c]:[260,260,208,322][c];
  tag(g,(lab===1?'染色部位 ':'割球 ')+letter,left?-1:1,yy,mark,palette[c],fg()-1,false);
  if(amount>.5)dot(g,...mark,12,null,'#ffffff',3)
 });
 if(p<.3&&lab===1){
  const pt=frame.project(-.86,-.49,.024);
  tag(g,'原口背唇',-1,413,pt)
 }
}
function mini(g,lab,c){
 if(window.hideLabels)return;
 g.save();g.translate(-extra*.5,-extra*.62);
 const v=frogStamp(g,111,214,68-extra*.12,lab===1?8.8:6,{mode:'outer',heading:lab===1?0:-.58,tilt:lab===1?-.12:0,color:!!window.frogColor,dye:dye(lab,c,1),cache:true});
 let xy=v.project(...(lab===1?s1:s2)[c]);
 dot(g,...xy,9,null,'#fff',4);dot(g,...xy,11,null,palette[c],2);
 text(g,(lab===1?'染色直後 ':'標識した ')+labels[c]+(lab===2?'1':''),111,314-extra*.12,fg()-2,ink);g.restore();
}
function gastrula(g,lab,c,p,t,paint){
 const v=frogStamp(g,X,Y,R,t,{mode:'cut',color:!!window.frogColor,nuclei:!!window.frogNuclei,dye:paint,flow:window.frogFlow!==false});
 stage(g,t<8.55?'胞胚':t<9.55?'初期原腸胚':t<10.52?'中期原腸胚':'後期原腸胚','左が背側');
 inset(g,v,false);mini(g,lab,c);
 const labelsAt=Object.fromEntries(v.labels.map(([s,...pt])=>[s,v.project(...pt)]));
 if(labelsAt['胞胚腔'])tag(g,'胞胚腔',1,205,labelsAt['胞胚腔']);
 if(labelsAt['原腸']){
   const side=lab===2&&c===1&&t<9.86||lab===1&&c===2&&t<9.86?1:-1;
   tag(g,'原腸',side,side===1?343:371,labelsAt['原腸']);
 }
 const lip=labelsAt['原口背唇']?'原口背唇':'原口';
 if(labelsAt[lip])tag(g,lip,-1,438,labelsAt[lip]);
 else if(t<8.67&&labelsAt['卵黄に富む細胞'])tag(g,'卵黄の多い細胞',1,385,labelsAt['卵黄に富む細胞'],ink,fg()-6);
 if(labelsAt['卵黄栓'])tag(g,'卵黄栓',1,458,labelsAt['卵黄栓']);
 let best=null;
 for(let cell of v.tracked){
   const a=cell.area.map(pt=>v.project(...pt));
   path(g,a,'#ffffffaa',1.25,true);
   if(!best||cell.quality<best.quality)best=cell
 }
 if(best){
   const xy=v.project(...best.pos);
   dot(g,...xy,10,null,'#42182b',5);
   dot(g,...xy,10,null,'#fff',3.2);
 }
 return v
}
function neurula(g,lab,c,p,t,paint){
 const key=(lab===1?['skin','neural','rod','gut']:['neural','rod','gut','gut'])[c];
 const depth=lab===1?0:[0,0,-.549,.508][c];
 let scale=R/(.895-.094*ease(12,13,t)-.12*ease(13,14,t)-.029*ease(14.01,14.5,t));
 scale*=Math.abs(depth)>.4?1.045:1;
 scale*=.895;
 const v=frogStamp(g,X,Y+17,scale,t,{mode:'cut',heading:pi/2,transverse:true,depth,color:!!window.frogColor,extent:1.05});
 const section=v.section,loc=Object.fromEntries(section.labels.map(([s,x,y])=>[s,v.project(section.center[0],section.center[1]-y*section.height,-x*section.width)]));
 stage(g,t<12.5?'初期神経胚':t<13.55?'中期神経胚':'神経胚','上が背側');
 inset(g,v,true);mini(g,lab,c);
 let ranges={neural:[-.79,.035],skin:[1.55,1.97],rod:[.11,4.94],gut:[2.58,3.62]};
 const [a,b]=ranges[key];
 const curve=Array.from({length:25},(_,i)=>v.project(...v.tissue(key,mix(a,b,i/24))));
 const width=key==='rod'?11:key==='neural'?14:11;
 path(g,curve,'#fff',width+4);path(g,curve,palette[c],width);
 for(let i=1;i<25;i+=4)dot(g,...curve[i],3.1,'#fff9');
 const nerve=loc['神経管']?'神経管':loc['神経溝']?'神経溝':'神経板';
 const result=lab===1?['表皮',nerve,'脊索','消化管上皮'][c]:[nerve,'脊索','咽頭・前腸域','後腸域'][c];
 const selected=curve[12];
 const ref=(s,side,y,code,custom)=>{const pos=key===code?selected:loc[s];if(pos)tag(g,key===code?custom||result:s,side,y,pos,key===code?palette[c]:ink,fg(),key!==code)};
 ref(nerve,1,166,'neural');
 ref('脊索',1,238,'rod');
 if(key==='skin')ref('表皮',-1,389,'skin');
 if(key==='gut')ref('内胚葉',1,349,'gut');
 else if(loc['内胚葉'])tag(g,'内胚葉',1,429,loc['内胚葉']);
 if(loc['原腸腔'])tag(g,'原腸腔',key==='skin'?1:-1,key==='skin'?314:394,loc['原腸腔']);
}
function show(g,lab,p,c,opt={}){
 R=opt.mainRadius||213;
 extra=R-213;
 if(lab===1)R-=extra*.08*(1-ease(1.06,1.32,p));
 g.save();g.lineJoin=g.lineCap='round';
 const paint=dye(lab,c,ease(.56,.87,p));
 const t=lab===1?8.8+2.2*cl((p-1.19)/1.40):p<1.02?6:p<1.53?6+1.95*cl((p-1.02)/.51):7.95+3.05*cl((p-1.53)/1.06);
 const cut=ease(lab===1?1.18:1.49,lab===1?1.36:1.66,p),cross=ease(2.59,2.705,p);
 if(cut<1)under(g,1-ease(.16,.97,cut),()=>whole(g,lab,c,p,t,paint));
 if(cut>0&&cross<1)under(g,cut*(1-ease(.16,.96,cross)),()=>gastrula(g,lab,c,p,Math.min(11,t),paint));
 if(cross>0)under(g,cross,()=>neurula(g,lab,c,p,12+2.34*cl((p-2.68)/.32),paint));
 g.restore()
}
window.draw1=(g,p,c,opt)=>show(g,1,p,c,opt);
window.draw2=(g,p,c,opt)=>show(g,2,p,c,opt);
})();

;
/* 交換移植・中胚葉誘導　900 × 500 */
(()=>{
'use strict';
const pi=Math.PI, tau=2*pi, ink='#1b5449', grey='#377a6a', blue='#58addd', purple='#21549b', sg='#077f5b';
const u=v=>Math.min(1,Math.max(0,v)), ease=v=>(v=u(v),v*v*(3-2*v)), t=(p,a,b)=>ease((p-a)/(b-a)), m=(a,b,q)=>a+(b-a)*q;
const sin=Math.sin,cos=Math.cos,rand=v=>{let x=sin(123.34+v*714.695)*1345.44;return x-Math.floor(x)};
let g;
function alpha(a,f){if(a<.001)return;g.save();g.globalAlpha*=u(a);f();g.restore()}
function loc(x,y,sx,sy,f){g.save();g.translate(x,y);g.scale(sx,sy);f();g.restore()}
function stroke(c,w){g.lineJoin='round';g.lineCap='round';g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function fill(c){g.fillStyle=c;g.fill()}
function el(x,y,a,b,c,d,l=1){g.beginPath();g.ellipse(x,y,a,b,0,0,tau);if(c)fill(c);if(d)stroke(d,l)}
function dot(x,y,a,c,d,l){el(x,y,a,a,c,d,l)}
function txt(s,x,y,z=22,c=ink,align='center'){if(window.hideLabels===true)return;g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;g.font='bold '+z+'px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';g.fillText(s,x,y)}
function ln(pts,c=grey,w=1.8){g.beginPath();g.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)g.lineTo(...pts[j]);stroke(c,w)}
function lead(pts,c=grey){if(window.hideLabels===true)return;ln(pts,'#ffffffc9',5);ln(pts,c);dot(...pts[0],4,c,'#fff',1.4)}
function grad(x,y,r,s){const a=g.createRadialGradient(x,y,0,x,y,r);s.forEach((v,i)=>a.addColorStop(i/(s.length-1),v));return a}
function lin(x,y,X,Y,s){const a=g.createLinearGradient(x,y,X,Y);s.forEach((v,i)=>a.addColorStop(i/(s.length-1),v));return a}
function sh(x,y,a,b){loc(x,y,a,b,()=>dot(0,0,1,grad(0,0,1,['#294e5b38','#294e5b17','#294e5b00'])))}
function path(s,c,d,w){let p=new Path2D(s);if(c){g.fillStyle=c;g.fill(p)}if(d){g.strokeStyle=d;g.lineWidth=w||1;g.stroke(p)}return p}
const cache={};
// Cache the uncut model and take each graft from those same surface cells.
function surface(i,c){
 const k='surface'+i+c;
 if(cache[k])return cache[k];
 const sheet=document.createElement('canvas');
 sheet.width=sheet.height=960;
 const h=sheet.getContext('2d');
 h.translate(480,480);h.scale(3,3);
 if(c===2)h.rotate(pi*.5);
 window.frogStamp(h,0,0,130,[9,11,12][c],{
   mode:'outer',color:true,heading:c===2?0:(i?1:-1)*pi*.5,
   tilt:c===2?(i?-1:1)*1.569:c===1?-.45:0,nuclei:false
 });
 return cache[k]=sheet;
}
const level=(i,c)=>c===0?(i?-61:-66):c===1?(i?5:-18):i?21:-27;
function embryoSkin(i,c){
 const k='embryo'+i+c;if(cache[k])return cache[k];const can=document.createElement('canvas');can.width=can.height=624;
 const a=can.getContext('2d');a.scale(3,3);a.translate(104,104);a.beginPath();a.arc(0,0,100,0,tau);a.clip();
 // Pigment varies with latitude. Surface cells foreshorten near the limb.
 const pal=i?['#cdd384','#a9b265','#82894c','#696e3c']:['#d6e0eb','#b3c3d5','#92a7bc','#768da5'];
 let b=a.createLinearGradient(0,-100,0,100);[...pal].reverse().forEach((z,j)=>b.addColorStop(j/3,z));a.fillStyle=b;a.fillRect(-100,-100,200,200);
 let rows=34+c*4, prev=null, idx=0;
 for(let j=0;j<=rows;j++){
  let cur=[];
  for(let l=0;l<=rows;l++){
   let o=-pi/2+pi*(j+(rand(l*80+j)-.5)*.39)/rows, q=-pi/2+pi*(l+(j%2)*.34+(rand(l*49+j)-.5)*.31)/rows;
   cur.push([100.4*cos(o)*sin(q),100.4*sin(o)]);
   if(!prev||!l)continue;
   let v=rand(++idx);
   a.beginPath();a.moveTo(...prev[l-1]);a.lineTo(...prev[l]);a.lineTo(...cur[l]);a.lineTo(...cur[l-1]);a.closePath();
   a.fillStyle=v>.5?'rgba(255,252,237,'+(v-.5)*.28+')':'rgba(40,43,45,'+(.5-v)*.30+')';a.fill();a.strokeStyle='#20322c3a';a.lineWidth=.45;a.stroke();
   let [x,y]=prev[l-1].map((n,b)=>(n+cur[l][b])/2);a.beginPath();a.ellipse(x,y,.35+1.5*rand(idx),.4+1.25*rand(idx+24),v*pi,0,tau);a.fillStyle='#33352530';a.fill();
   for(let r=0;r<5;r++){a.beginPath();a.arc(x+rand(idx*r+94)*5-2.5,y+rand(idx*6+r)*5-2.5,.18+.45*rand(idx*7+r),0,tau);a.fillStyle=rand(idx+r)>.57?'#ffffff8a':'#26323652';a.fill()}
  }
  prev=cur;
 }
 b=a.createRadialGradient(-29,-40,0,-8,-15,121);[['#fffff3ba',0],['#fafcf731',.37],['#29363410',.59],['#13232178',.83],['#e6f3ffd4',1]].forEach(([v,q])=>b.addColorStop(q,v));a.fillStyle=b;a.fillRect(-100,-100,200,200);
 for(let j=0;j<110;j++){let x=-36+rand(j)*38-19,y=-50+rand(j*4)*23-10-.53*(x+36);a.fillStyle='#fffffc45';a.beginPath();a.ellipse(x,y,.24+rand(j)*1.9,.3+rand(j+44),-.4,0,tau);a.fill()}
 a.beginPath();a.arc(0,0,99.8,0,tau);a.strokeStyle='#344b5761';a.lineWidth=1.5;a.stroke();
 return cache[k]=can;
}
function newt(i,c){
  const h=c===2?148:128,w=c===2?111:129;
  sh(0,h+6,w*1.15,14);
  if(window.frogStamp){g.drawImage(surface(i,c),-160,-160,320,320);return}
  loc(0,0,w/100,h/100,()=>{
   g.drawImage(embryoSkin(i,c),-104,-104,208,208);
   if(!i){
    if(c===0){
     path('M-36 69 Q-4 40 36 69 Q0 54 -36 69',lin(0,50,0,68,['#27343e','#5d7184','#687e96']));
     path('M-37 70 Q0 51 37 70',null,'#ebf4fbc2',1.6);
     path('M-37 68 Q-3 42 36 68',null,'#3d5161',1.1);
    }else if(c===1){
     el(0,64,17,12,grad(-3,61,17,['#f1e2bc','#c3b590','#495458']),'#334551',3);
     el(0,64,20,15,null,'#e1ecf3a3',1.4);
     for(let j=0;j<25;j++){let a=j*tau/25;ln([[20*cos(a),64+15*sin(a)],[35*cos(a),64+25*sin(a)]],'#4c647948',.9)}
    }else{
     path('M-11 76 C-20 24 -51 -22 -44 -52 Q-36 -86 0 -83 Q36 -86 44 -52 C51 -22 20 24 11 76 Q0 88 -11 76',lin(-46,0,46,0,['#616c8e60','#918cbb6b','#56608385','#918cbb6b','#616c8e60']));
     for(let dir of [-1,1])loc(0,0,dir,1,()=>{
      path('M0 -83 Q44 -85 48 -48 C49 -17 20 37 12 77',null,'#51648097',7);
      path('M0 -86 Q42 -85 45 -49 C46 -18 17 38 10 75',null,'#d8e7f4cb',4);
     });
     path('M0 -79 Q-6 -50 0 76',null,'#556485',2);
    }
   }
  });
}
const edge=['#6045b3','#007b9c'];
function graft(i,r,c){
 loc(0,0,r/30,r/30,()=>{
  dot(0,0,30,'#fff','#ffffffed',7.5);
  if(window.frogStamp){
   g.save();dot(0,0,30);g.clip();
   g.drawImage(surface(i,c),-160,-160-level(i,c),320,320);
   dot(0,0,30,i?'#13cce224':'#5f2bcd26');
   g.restore();dot(0,0,30,null,edge[i],3.9);return
  }
  dot(0,0,30,i?'#a3b55f':'#b4c9d8',edge[i],3.3);
  g.save();dot(0,0,28);g.clip();
  for(let row=-3;row<=3;row++) for(let j=-2;j<=2;j++){
   let x=j*11+(row%2)*5,y=row*10,r=5.45+rand(14*row+j);
   dot(x,y,r,grad(x-1.6,y-2.4,r*1.7,i?['#f9faca','#b9c878','#7d8c45']:['#f6fbff','#b2ccdd','#87a1b6']),'#1a363c61',.8);
   dot(x,y,1.65,'#24373d57');
  }
  g.restore()
 })
}
function arrow(x,y,bx,by,cx,cy,base){
  g.save();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cx,cy,bx,by);g.setLineDash([6,7]);stroke(base,2.6);g.restore();
  loc(bx,by,1,1,()=>{g.rotate(Math.atan2(by-cy,bx-cx));path('M0 0 L-16 -7 L-13 0 L-16 7Z',base)})
}
function tag(s,x,y,z=22,c=ink,align='center'){
 if(window.hideLabels)return;
 g.save();g.font='600 '+z+'px "Hiragino Sans","Noto Sans CJK JP",sans-serif';
 const w=g.measureText(s).width+23, h=z+16;
 if(align==='left')x+=w/2-10;
 g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,8);fill('#fffffff5');stroke('#c4dcd4',1.6);
 g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y+1);
 g.restore()
}
function tissue(neural,k,r,source){
 loc(0,0,r/123,r/123,()=>{
   sh(0,106,122,14);
   dot(0,0,121,grad(-35,-54,182,['#ffffff','#f1f9fc','#dfeef3']),'#ffffff',12);
   dot(0,0,121,null,edge[source],3.4);
   g.save();dot(0,0,118);g.clip();
   // Each radial column follows a material coordinate from the initial
   // sheet into the closed tube. Scrubbing backwards reopens the same cells.
   const f=t(k,.026,.94),angle=neural?pi*f:0,span=neural?m(131,pi*63,f):m(131,165,f);
   const bend=(u,d)=>{
     if(!angle)return [u*span,d+sin(4*u)*3*f];
     const radius=span/angle;
     return [(radius+d)*sin(u*angle),radius*(cos(u*angle)-.5*(1+cos(angle)))+d*cos(u*angle)];
   };
   const tint=(color,v)=>'rgb('+color.map(a=>Math.round(Math.min(255,a*v))).join(',')+')';
   const start=[88,173,221],end=neural?[33,84,155]:[88,173,221],base=start.map((v,i)=>m(v,end[i],f));
   const n=24;
   if(!neural)alpha(f,()=>path('M-132 37 Q-10 45 132 36 L132 72 Q12 82 -132 69Z','#efc1b99e'));
   for(let j=0;j<2;j++)for(let i=0;i<n;i++){
     const seed=i+j*31;
     const pt=(h,row)=>{
       let id=(h%n)+row*n;
       let u=(h+((h===0||h===n)?0:(rand(id+51)-.5)*.27))*(2/n)-1;
       let d=[-24,0,24][row]+f*(neural?[-2,1,2][row]:[-9,-12,16][row])+(rand(id+80)-.5)*4;
       return bend(u,d)
     };
     const poly=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)];
     const center=[0,1].map(k=>poly.reduce((a,p)=>a+p[k]/4,0));
     const [x,y]=center,v=.91+.19*rand(seed);
     g.beginPath();for(const p of poly)g.lineTo(...p);g.closePath();
     fill(grad(x-1.4,y-2.4,15,[tint(base,v*1.30),tint(base,v*1.05),tint(base,v*.82)]));stroke(tint(base,.56),1.09);
     loc(x,y,1,1,()=>{
       g.rotate(-angle*((i+.5)*2/n-1));
       const w=m(2.85,neural?3.45:4.35,f),h=m(5.2,neural?5.85:j?8.2:4.25,f);
       el(0,0,w,h,grad(-1,-2,h*1.5,['#946583','#60394e','#391e33']),'#ffe5f98a',.6)
     })
   }
   if(neural&&window.frogFlow!==false)alpha(t(f,.06,.22)*(1-t(f,.67,.89)),()=>{
     for(const side of [-1,1]){
       const route=[];
       for(let i=0;i<8;i++)route.push(bend(side*(.34+i*.074),-36));
       let [x,y]=route.at(-1),[a,b]=route.at(-2);
       ln(route,'#fff9ee',7.1);ln(route,'#c31532',3.6);
       loc(x,y,1,1,()=>{g.rotate(Math.atan2(y-b,x-a));path('M11 0 L-4 -7 L-4 7Z','#c31532','#fff9ee',1.2)})
     }
   });
   g.restore();
 })
}
window.draw3=(ctx,p,c)=>{
 g=ctx;g.save();
 const open=t(p,1.25,1.98),f=t(p,.09,.94),develop=t(p,2,2.95),split=c===1?t(p,1.95,2.46):0;
 const pos=[[218,220+level(0,c)],[682,220+level(1,c)]],labels=['予定神経域','予定表皮域'];
 let xcol=[218,682];
 for(let i=0;i<2;i++){
  txt(i?'胚 B の腹側':'胚 A の背側',xcol[i],34,25);
  alpha(1-t(open,.09,.78),()=>{
   loc(xcol[i],220,1,1,()=>newt(i,c));
   const [x,y]=pos[i];
   if(f>0&&f<1){dot(x,y,31,grad(x,y-10,39,['#182e3a','#41525b','#a8bbc9']),'#f8fdff',2)}
   let a=1-t(p,.02,.19),b=t(p,.86,1.04);
   let info=j=>{
    let bottom=c===2?374:359;
    let trace=[[x+(i?31:-31),y+8],[xcol[i]+(i?145:-145),y+60],[xcol[i]+(i?145:-145),bottom+30],[xcol[i]+(i?48:-48),bottom+30]];
    lead(trace,edge[j]);tag((p>=.5?(j?'胚 B の':'胚 A の'):'')+labels[j],xcol[i],bottom+30,23,edge[j]);
   };
   alpha(a,()=>info(i));alpha(b,()=>info(1-i));
  });
 }
 alpha(1-t(open,0,.54),()=>{
  let [x,y]=pos[0],[X,Y]=pos[1];
  const ax=x+38,bx=X-38;
  arrow(ax,y-9,bx,Y-20,467,56,edge[0]);
  arrow(bx,Y+14,ax,y+20,432,395,edge[1]);
  for(let i=0;i<2;i++){
   let a=i?1-f:f;
   let gx=m(x,X,a),gy=m(y,Y,a)+(i?317:c===0?-228:-310)*a*(1-a);
   loc(gx,gy,1,1,()=>graft(i,30+sin(pi*f)*5,c));
  }
 });
 if(window.hideLabels!==true)alpha(1-t(open,0,.22),()=>{
  txt(['初期原腸胚','後期原腸胚','初期神経胚'][c],450,38,22,grey);
  alpha(t(p,.02,.15),()=>{txt('移植片の由来',450,453,21,grey);
  for(let i=0;i<2;i++){let x=xcol[i];dot(x-66,453,9,'#58addd',edge[i],3.8);txt(labels[i],x+14,453,22,edge[i])}})
 });
 alpha(open,()=>{
  let reveal=t(p,2.42,2.82);
  for(let i=0;i<2;i++){
   let x=xcol[i],source=1-i;
   alpha(t(open,.62,1),()=>txt((source?'胚 B':'胚 A')+' の'+labels[source]+'から',x,76,21,edge[source]));
   for(let j=0;j<(c===1?2:1);j++){
    let ty=m(250,j?372:169,split),ox=m(pos[i][0],x,open),oy=m(pos[i][1],ty,open),r=m(29,m(126,74,split),open);
    let neural=c===1?j===i:c===0?i===0:i===1;
    alpha(j?t(split,.12,.91):1,()=>{
     loc(ox,oy,1,1,()=>tissue(neural,develop,r,source));
     alpha(reveal,()=>tag(neural?'神経組織':'表皮',x,ty+r+24,24,neural?'#21549b':'#126783'));
    })
   }
  }
  if(c===1){
   alpha(reveal,()=>{
    txt('移植先に',450,152,22);txt('従う例',450,182,22);
    txt('元の予定運命に',450,357,22);txt('従う例',450,387,22);
   })
  }else{
   alpha(t(open,.4,.95),()=>{txt('移植片の',450,231,22,grey);txt('拡大模式図',450,263,22,grey)});
  }
 })
 g.restore()
};
// Optical section, with the excluded marginal zone kept on the left.
const R=165,cut=128,half=Math.sqrt(R*R-cut*cut);
// Record the actual polygons intersected by the sagittal plane. Each cap
// carries the same cell IDs from the cut through expansion in the dish.
function blastula(){
 if(cache.blastula)return cache.blastula;
 const a=document.createElement('canvas');a.width=a.height=840;
 const ctx=a.getContext('2d');ctx.scale(2.4,2.4);ctx.translate(175,175);
 const dye={id:'caps4',amount:0,color:{r:0,g:0,b:0},skin:()=>false,tag:()=>true,rank:()=>0};
 const stamp=window.frogStamp(ctx,0,0,R,8,{mode:'cut',heading:0,tilt:0,color:true,nuclei:false,dye});
 const caps=[[],[]];
 for(const q of stamp?.tracked||[]){
  const j=q.layer===0?0:q.layer===2?1:-1;if(j<0)continue;
  const d=j?1:-1;
  const poly=q.area.map(v=>stamp.project(...v)).map(([x,y])=>[x,d*y-cut]);
  const clipped=[];
  let [x0,y0]=poly.at(-1);
  for(const [x,y] of poly){
   if((y<0)!==(y0<0))clipped.push([m(x0,x,-y0/(y-y0)),0]);
   if(y>=0)clipped.push([x,y]);
   x0=x;y0=y;
  }
  if(clipped.length>2)caps[j].push({id:q.id,poly:clipped,depth:clipped.reduce((sum,v)=>sum+v[1],0)/clipped.length});
 }
 return cache.blastula={a,caps}
}
function followCap(i,p,induced,transfer){
 const cells=window.frogStamp&&blastula().caps[i];
 const weight=cells?.length?t(transfer,.36,.90):0;
 const d=i?1:-1;
 if(weight<1)loc(0,-d*cut,1,1,()=>{
  alpha(1-weight,()=>tissueImage(i));
  if(!i&&induced&&!cells?.length)alpha(t(p,1.86,2.87),()=>tissueImage(2));
 });
 if(!weight)return;
 const grow=t(p,1.24,2.82),respond=!i&&induced?t(p,1.56,2.82):0;
 const bend=([x,y])=>{
   const h=y/(R-cut),edge=x/half;
   return [x*(1+.10*grow*(1-h)-.1*respond*(1-h)**2),d*y*(1+grow*(.35*edge*edge+.032*cos(x*.1))+.15*respond*(1-h))];
 };
 alpha(weight,()=>{
  for(const q of cells){
   const poly=q.poly.map(bend),[x,y]=[0,1].map(h=>poly.reduce((sum,v)=>sum+v[h],0)/poly.length);
   const base=i?[244,187,74]:[88,173,221];
   const delay=q.depth*.016+.09*rand(q.id);
   const red=q.depth<15+3*rand(q.id+2)?t(respond,delay,delay+.53):0;
   const shade=.88+.17*rand(q.id+70)+.04*(i?-1:1)-x/2300;
   const tint=v=>'rgb('+base.map((a,j)=>Math.round(m(a,[232,111,100][j],red)*shade*v)).join(',')+')';
   g.beginPath();for(const pt of poly)g.lineTo(...pt);g.closePath();
   fill(grad(x-1,y-1,9,[tint(1.14),tint(1.06),tint(.9)]));stroke(tint(.70),.75);
  }
 })
}
const palettes=[
 ['#e2faff','#a7e8f4','#60bfdf','#3681a6'],
 ['#fffae0','#ffe090','#ecbb56','#bb843d'],
 ['#fff0e8','#f6aaa5','#e97e7b','#b84b5d'],
 ['#fcfaf0','#e8dfce','#cdbca6','#988b7e'],
 ['#edf9fa','#cddfe4','#b3c9d2','#7994a3']
];
function colony(rad,dist,source,type){
 // Jittered Voronoi cells, cut to the tissue outline by the caller
 let pts=[];
 for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){
  let id=(j+12)*25+i+15, x=(i+(j%2)*.5+(rand(id*3)-.5)*.52)*dist,y=(j*.88+(rand(id+25)-.5)*.53)*dist;
  if(Math.abs(x)>rad+dist*2||Math.abs(y)>rad+dist*2)continue;
  if(type==='a'&&y>-cut+dist*2||type==='b'&&y<cut-dist*2||type==='soil'&&y< -cut-dist||type==='soil'&&y>cut+dist)continue;
  pts.push([x,y,id]);
 }
 for(let [x,y,id] of pts){
  let d=dist*1.5,mx=rad+dist;
  if(Math.abs(x)>mx||Math.abs(y)>mx||source===2&&y<-cut-14)continue;
  let poly=[[x-d,y-d],[x+d,y-d],[x+d,y+d],[x-d,y+d]];
  for(let [X,Y,j] of pts){
   if(id===j||Math.abs(x-X)>dist*2.2||Math.abs(y-Y)>dist*2.2)continue;
   let valid=([a,b])=>(a-(x+X)/2)*(x-X)+(b-(y+Y)/2)*(y-Y),next=[];
   for(let i=0;i<poly.length;i++){
    let a=poly[i],b=poly[(i+1)%poly.length],da=valid(a),db=valid(b);
    if(da>=0)next.push(a);
    if(da*db<0)next.push([m(a[0],b[0],da/(da-db)),m(a[1],b[1],da/(da-db))]);
   }
   poly=next;
  }
  if(poly.length<3)continue;
  const pal=palettes[type==='soil'&&y<-12?4:source];
  g.beginPath();g.moveTo(...poly[0]);for(let v of poly.slice(1))g.lineTo(...v);g.closePath();
  fill(grad(x-dist*.15,y-dist*.17,dist*(.8+.2*rand(id+3)),pal));stroke(pal[3],1.04);
  const nx=x+dist*(rand(id+173)-.5)*.16,ny=y+dist*(rand(id+7)-.5)*.16;
  el(nx,ny,.12*dist,.14*dist,pal[3]+'c8',pal[0],.45);
  dot(nx-.034*dist,ny-.059*dist,.045*dist,pal[1]);
  if(type!=='a')for(let j=0;j<6;j++){let h=rand(id*j+123)*tau;dot(nx+dist*.26*cos(h),ny+dist*.26*sin(h),dist*(.024+.016*rand(id*j)),pal[3]+'77')}
 }
}
function capLine(n){
 g.beginPath();let a=Math.asin(cut/R);
 if(n===0)g.arc(0,0,R,pi+a,tau-a);
 else g.arc(0,0,R,a,pi-a);
 g.closePath();
}
function piece(key){
 if(cache[key])return cache[key];
 let a=document.createElement('canvas');a.width=a.height=840;
 let orig=g;g=a.getContext('2d');g.scale(2.4,2.4);g.translate(175,175);
 if(window.frogStamp&&key!==2){
  g.save();g.beginPath();
  if(key==='soil')g.rect(-175,-cut,350,cut*2);
  else capLine(key);
  g.clip();g.drawImage(blastula().a,-175,-175,350,350);g.restore();
 }else if(key==='soil'){
  g.save();dot(0,0,R);g.clip();g.beginPath();g.rect(-R,-cut,R*2,cut*2);g.clip();
  dot(0,0,R,'#e5e1d7');
  colony(R,25,3,'soil');
  el(0,-43,107,56,grad(18,-11,126,['#fafdff','#f7fbfd','#d9e8ee','#98bcca']),'#54758d',2);
  dot(0,0,R,null,'#5a686f',3.4);g.restore();
 }else{
  let top=key!==1;
  g.save();capLine(top?0:1);g.clip();if(key!==2)fill(palettes[key][1]);colony(R,top?18:31,key,top?'a':'b');
  capLine(top?0:1);if(key!==2)stroke(palettes[key][3],2.3);g.restore();
 }
 g=orig;return cache[key]=a;
}
const tissueImage=k=>g.drawImage(piece(k),-175,-175,350,350);
function dish(){
 const light='#6399ab98';
 sh(0,130,198,24);
 path('M-179 -119 L-179 90 Q-179 124 -145 124 L145 124 Q179 124 179 90 L179 -119',lin(0,-119,0,124,['#dff4fb61','#afdeef63','#9cd6e77a']),light,2);
 path('M-189 -139 L-189 92 Q-189 134 -145 134 L145 134 Q189 134 189 92 L189 -139',null,'#6893a1',3.5);
 path('M-180 -139 L-180 90 Q-180 124 -145 124 L145 124 Q180 124 180 90 L180 -139',null,light,1.8);
 ln([[-179,-119],[179,-119]],'#74a8b98f',2);
 for(let s of [-1,1]){
  el(s*184.5,-139,10,4,'#e8f7fc','#87acb9',2);
  ln([[s*184,-118],[s*184,82]],'#a9c8cf82',5);
 }
}
function divider(c){
 let base=lin(0,-8,0,8,['#4e7186','#7d9aab','#466a7e']);
 let rect=(a,b)=>{g.beginPath();g.roundRect(a,-7,b-a,14,2);fill(base);stroke('#314d5e',1.2)};
 if(c===4){rect(-180,180);return}
 let x=-180;
 for(let j=-4;j<=4;j++){rect(x,j*36-6);x=j*36+6}rect(x,180);
}
function messengers(p,c){
 for(let j=-2;j<=2;j++){
  for(let k=0;k<2;k++){
   let q=((p-1)*1.21+k*.5+rand(j+52))%1;
   let a=t(q,0,.16)*(1-t(q,.8,1));
   let y=c===4?Math.max(14,50-q*47):56-q*112,x=j*36+sin(j*4+q*8)*(c===2?7:Math.max(0,Math.abs(y)-8)*.12);
   alpha(a,()=>dot(x,y,4.7,sg,'#f2fff5',1.6))
  }
 }
 if(c!==4)for(let j of [-1,1]){
  let x=j*72;
  ln([[x,34],[x,-39]],'#ffffff',5);ln([[x,34],[x,-39]],sg,2.3);
  path('M'+x+' -47 l-7 14 7 -3 7 3Z',sg,'#f5fffd',1);
 }
}
window.draw4=(ctx,p,c)=>{
 g=ctx;g.save();
 const move=t(p,.1,.94),sw=t(p,.05,.45),arrive=t(p,.68,1),show=t(p,.59,.90),result=t(p,2.29,2.87);
 const left=m(333,166,sw),s=m(1,.68,sw),x=550,y=249;
 const selected=[c!==1,c!==0],both=c>=2,induced=c===2||c===3;
 const name=['動物極側','植物極側'],res=['外胚葉','内胚葉'],ink2=['#11648a','#905507'];
 txt('初期胞胚の断面',left,40,24);
 loc(left,y,s,s,()=>{
  sh(0,173,155,17);tissueImage('soil');
  for(let i=0;i<2;i++){
   alpha(selected[i]?move*.26:.7,()=>tissueImage(i));
   alpha(selected[i]?move:0,()=>{g.save();g.setLineDash([6,6]);capLine(i);stroke(ink2[i],2.2);g.restore()})
  }
 });
 alpha(1-t(p,0,.26),()=>{
  lead([[left+18,y-37],[541,y-37],[560,y-37]]);
  tag('胞胚腔',577,y-37,23,ink,'left');
 });
 alpha(show,()=>{
  txt('胞胚腔',left,y-40,21,'#fff');
  for(let j=0;j<2;j++){
   let h=j===0?91:406;
   txt(name[j],left,h,22,selected[j]?ink2[j]:grey);
   if(window.hideLabels!==true)ln([[left,h+(j===0?17:-17)],[left,h+(j===0?43:-43)]],selected[j]?ink2[j]:grey,1.7)
  }
  loc(x,y,1,1,dish);
  path('M298 242 H325 V233 L344 249 L325 265 V256 H298Z','#85adb9');
 });
 for(let i=0;i<2;i++){
  let d=i?1:-1;
  if(!selected[i])continue;
  const transfer=t(p,.23,.93);
  let mid=both?y+d*(c>=3?9:0):y-d*54;
  let tx=m(left,x,transfer),ty=m(y+d*cut*s,mid,transfer)+d*54*Math.sin(move*pi);
  let grow=m(1,1.11,t(p,1.24,2.82));
  let sx=m(s,1.275,transfer)*grow,sy=m(s,2.23,transfer)*grow;
  loc(tx,ty,sx,sy,()=>followCap(i,p,induced,transfer));
 }
 if(c>=3)alpha(t(p,.5,.88),()=>loc(x,y,1,1,()=>divider(c)));
 alpha(1-t(p,.06,.24),()=>{
  for(let i=0;i<2;i++){
   const d=i?1:-1,color=selected[i]?ink2[i]:grey;
   let h=y+d*142;
   if(selected[i]){
    g.save();g.setLineDash([6,5]);ln([[left-half-20,y+d*cut],[left+half+20,y+d*cut]],color,2.8);g.restore()
   }
   lead([[left+44,h],[548,h],[569,h]],color);tag(name[i],577,h,24,color,'left');
   if(selected[i])txt('切り出す領域',577,h+32,21,grey,'left');
  }
 });
 alpha(arrive,()=>{
  for(let i=0;i<2;i++){
   if(!selected[i])continue;
   let d=i?1:-1,h=y+d*191;
   let text=result>.53?res[i]+'に分化':name[i]+'の組織';
   alpha(.45+Math.abs(result-.5)*1.1,()=>tag(text,x,h,24,ink2[i]));
   let target=both?y+(c>=3?81:74)*d:y-5*d;
   lead([[x-18,target],[x-18,h-d*24]],ink2[i]);
  }
  if(c>=3&&window.hideLabels!==true){
   const a=c===3?'小孔のある':'不透過板';
   ln([[x+183,y],[756,y]],grey,1.8);
   txt(a,814,y-(c===3?15:0),21);
   if(c===3)txt('フィルター',814,y+13,21)
  }
  if(both){
   alpha(t(p,1.07,1.29)*(1-t(p,2.44,2.78)),()=>{
    loc(x,y,1,1,()=>messengers(p,c));
    if(window.hideLabels!==true)dot(769,364,5.5,sg,'#f0fff8',1.4);txt('誘導物質',825,364,21,sg);
   })
  }
  if(induced)alpha(t(p,2.31,2.74),()=>{
   lead([[x+86,y-22-(c===3?10:0)],[733,167],[768,167]],'#b1484a');tag('中胚葉',807,167,24,'#ae3a42')
  });
 });
 g.restore()
};
})();

;
/* Organizer experiment. The colors identify cell lineage throughout this scene. */
(()=>{
'use strict';
const TAU=Math.PI*2,{abs,sin,cos,sqrt,pow,max,min,exp,acos,atan2,hypot}=Math,ink='#17394a',host='#006c79',donor='#b14921';
let g;
const mix=(a,b,t)=>a+(b-a)*t,clip=(t,a=0,b=1)=>min(b,max(a,t)),ease=t=>(t=clip(t),t*t*(3-2*t)),phase=(p,a,b)=>ease((p-a)/(b-a));
function grad(x,y,r,stops){const f=g.createRadialGradient(x-r*.34,y-r*.41,0,x,y,r);stops.forEach(([i,c])=>f.addColorStop(i,c));return f;}
function el(x,y,rx,ry,col,stroke=null,w=1,a=0){
 g.beginPath();g.ellipse(x,y,max(.001,rx),max(.001,ry),a,0,TAU);
 if(col){g.fillStyle=col;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
}
function txt(s,x,y,col=ink,size=23,align='center'){
 if(window.hideLabels===true)return;
 g.textAlign=align;g.textBaseline='middle';g.font='700 '+size+'px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
 if(window.frogStamp&&size>21){
   const w=g.measureText(s).width,dx=align==='left'?x:x-w*.5;
   g.beginPath();g.roundRect(dx-11,y-size*.79,w+22,1.58*size,9);
   g.fillStyle='#fffffff0';g.strokeStyle='#d1e2da';g.lineWidth=1.2;g.fill();g.stroke();
 }
 g.fillStyle=col;g.fillText(s,x,y);
}
function leader(points,c=ink,w=1.8,dot=true){
 if(window.hideLabels===true&&dot)return;
 const [x,y,...rest]=points;g.lineJoin='round';g.lineCap='round';g.beginPath();g.moveTo(x,y);
 for(let i=0;i<rest.length;i+=2)g.lineTo(rest[i],rest[i+1]);g.strokeStyle='#ffffffbf';g.lineWidth=w+2.6;g.stroke();
 g.strokeStyle=c;g.lineWidth=w;g.stroke();if(dot)el(x,y,4,4,c,'white',1.4);
}
function arrow(x,y,a,color=ink,d=11){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=color;g.beginPath();g.moveTo(0,0);g.lineTo(-d*1.55,-d*.7);g.lineTo(-d*1.25,0);g.lineTo(-d*1.55,d*.7);g.closePath();g.fill();g.restore()}
function opacity(v,fn){if(v>.001){g.save();g.globalAlpha*=v;fn();g.restore()}}
function shade(x,y,w,h,alpha=1){
 g.save();g.translate(x,y);g.scale(w,h);g.globalAlpha*=alpha;let r=g.createRadialGradient(0,0,0,0,0,1);
 r.addColorStop(0,'#1548552a');r.addColorStop(.56,'#16455714');r.addColorStop(1,'#14425300');el(0,0,1,1,r);g.restore();
}
function rand(seed){return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)}
const textures=[],stamps=[];
// Both lineage views have the same viewing direction, section and optical
// relief as the main developmental model. Only their identifying hues differ.
function stain(red,r,opacity=1){
 g.save();g.globalCompositeOperation='color';
 g.globalAlpha*=opacity;
 el(0,0,r,r,red?'#ea742d':'#259a9b');
 g.globalCompositeOperation='screen';
 el(0,0,r,r,red?'#c1602d57':'#379b9c57');
 g.restore();
}
function surfaceImage(red){
 if(!window.frogStamp)return sphere(red);
 if(stamps[+red])return stamps[+red];
 const ctx=g,can=document.createElement('canvas');can.width=can.height=660;
 g=can.getContext('2d');g.translate(330,330);g.scale(2,2);
 window.frogStamp(g,0,0,147,9,{mode:'outer',color:false,heading:-.84,tilt:-.09,nuclei:false,cache:true});
 stain(red,146.5);
 g=ctx;stamps[+red]=can;return can;
}
function sphere(isDonor){
 if(textures[+isDonor])return textures[+isDonor];
 const outer=g,can=document.createElement('canvas');can.width=can.height=660;g=can.getContext('2d');g.translate(330,330);g.scale(2,2);
 const r=147,red=isDonor,random=rand(red?81:93);
 g.beginPath();g.arc(0,0,r,0,TAU);g.clip();
 let base=g.createLinearGradient(0,-r,0,r);
 (red?['#c46131','#da7543','#ed9c5b','#ffcf83','#fff2c4']:['#288890','#439ea2','#6fbdbb','#a3d7c9','#d5ebcd']).forEach((v,i)=>base.addColorStop(i/4,v));
 el(0,0,r,r,base);
 for(let i=0;i<1450;i++){
   const phi=i*2.399963,rr=sqrt((i+.5)/1450),z=1-rr*rr,scale=sqrt(1-z*z);
   const x=r*cos(phi)*scale,y=r*sin(phi)*scale,b=3.72+random()*2.45+1.1*y/r;
   el(x,y,b*z,b,red?'#fff0cc14':'#f4ffff18',red?'#5b331917':'#06455219',.85,phi);
   el(x-.55,y-.7,b*z*.53,b*.53,'#ffffff13',null,0,phi);
 }
 for(let i=0;i<2900;i++){
   const phi=random()*TAU,rr=sqrt(random()),x=cos(phi)*rr*r,y=sin(phi)*rr*r,b=.1+random()*1.25;
   g.globalAlpha=(.1+random()*.4)*(1-.75*ease(y/r+.25));g.fillStyle=random()<.43?'#fffde7':red?'#712311':'#0d4349';g.fillRect(x,y,b*1.4,b*1.4);
 }
 g.globalAlpha=1;
 el(0,0,r,r,grad(0,0,r,[[0,'#fffde872'],[.42,'#fffeed24'],[.74,'#042f3d14'],[.94,red?'#80311a79':'#13435781'],[1,red?'#a3361f6a':'#00506067']]));
 let gloss=g.createRadialGradient(-66,-83,0,-64,-83,57);gloss.addColorStop(0,'#ffffff83');gloss.addColorStop(1,'#ffffff00');el(-64,-83,57,57,gloss);
 el(-68,-89,19,8,'#ffffff44',null,0,-.56);el(-44,-103,5,4,'#ffffff47');
 el(0,0,r-3,r-3,null,'#fffff656',3);el(0,0,r-.5,r-.5,null,red?'#87351a99':'#20596299',3);
 g=outer;textures[+isDonor]=can;return can;
}
function lip(red=false){
 g.save();g.translate(82,73);g.rotate(-.54);g.scale(.8,1);
 let edge=g.createLinearGradient(0,-24,0,13);edge.addColorStop(0,'#00000000');edge.addColorStop(.68,red?'#802507aa':'#17363eb9');edge.addColorStop(1,'#fff7ccaa');
 g.fillStyle=edge;g.beginPath();g.moveTo(-43,15);g.bezierCurveTo(-40,-33,37,-35,43,15);g.quadraticCurveTo(0,-9,-43,15);g.fill();
 g.beginPath();g.moveTo(-43,15);g.bezierCurveTo(-37,-11,32,-14,43,15);g.bezierCurveTo(22,3,-21,2,-43,15);g.fillStyle=red?'#5c2616':'#103e42';g.fill();
 g.beginPath();g.moveTo(-32,13);g.quadraticCurveTo(0,1,33,14);g.strokeStyle='#fff9db8e';g.lineWidth=3;g.stroke();g.restore();
}
const A=[220,232],B=[680,232];
window.graftPoints=c=>[[A[0]+(c===1?81:79),A[1]+(c===1?1:57)],[B[0]-81,B[1]+1]];
function graft(x,y,rot,scale,kind,hole=false){
 if(window.frogStamp){
   g.save();g.translate(x,y);g.rotate(rot);g.scale(scale,scale);
   g.beginPath();g.ellipse(0,0,36,26,-.03,0,TAU);
   if(hole){g.fillStyle='#643325';g.fill()}
   else{
     g.save();g.clip();g.rotate(-rot);
     const [sx,sy]=window.graftPoints(kind)[0];
     if(kind===0)g.scale(-1,1);
     g.drawImage(surfaceImage(true),-165+(kind===0?1:-1)*(sx-A[0]),-165-sy+A[1],330,330);
     g.fillStyle='#ff721e71';g.fillRect(-50,-50,100,100);g.restore();
   }
   g.strokeStyle=hole?'#934525':'#fffef8';g.lineWidth=3;g.stroke();
   g.restore();return
 }
 g.save();g.translate(x,y);g.rotate(rot);g.scale(scale,scale*.85);
 el(0,0,36,32,hole?'#69351f':grad(0,0,37,[[0,'#ffc875'],[.5,'#ef8641'],[1,'#a73d1a']]),hole?'#aa542e':'#fffef8',2);
 if(!hole){
 const random=rand(39);
 for(let i=0;i<90;i++){
   const a=random()*TAU,d=sqrt(random());el(cos(a)*d*31,sin(a)*d*26,1.4+random()*2,2.8,random()<.5?'#ffedbb5a':'#862c103e','#87351055',.5)
 }
 if(kind===0){g.beginPath();g.moveTo(-29,15);g.bezierCurveTo(-20,3,21,3,29,15);g.quadraticCurveTo(0,5,-29,15);g.fillStyle='#812808';g.fill()}
 }
 g.restore();
}
function operation(p,c,opt){
 const [[sx,sy],[tx,ty]]=window.graftPoints(c),drag=Number.isFinite(opt.x)&&Number.isFinite(opt.y)&&p<.01;
 const travel=phase(p,.12,.92),zoom=phase(p,1.03,1.40),closeup=phase(p,1.36,1.49),cx=c===2?450:mix(B[0],450,zoom),cy=232+18*zoom;
 const sourceAlpha=1-phase(p,1.03,1.22),r=147*(1+(window.frogStamp ? .30 : .105)*zoom);
 const name=c===0?'原口背唇':'予定表皮域';
 if(c!==2){
  opacity(sourceAlpha,()=>{
   g.translate(-120*zoom,0);
   shade(A[0],394,133,15);
   g.save();g.translate(...A);
   if(c===0&&window.frogStamp)g.scale(-1,1);
   g.drawImage(surfaceImage(true),-165,-165,330,330);
   if(c===1&&!window.frogStamp){g.scale(-1,1);lip(true)}g.restore();
   if(drag||p>.008)graft(sx,sy,c===1||window.frogStamp?0:-.55,1,c,true);
   if(window.hideLabels!==true)el(134,44,9,9,'#eb7940','#b64c24',1.8);txt('移植元の胚',163,44,donor,24,'left');
   leader([sx+9,sy+25,337,415,360,415],donor);
   txt(name,360,447,donor,24);
   if(c===1){leader([137,298,86,400,65,400]);txt('原口背唇',87,433,ink,21)}
  });
 }
 shade(cx,cy+r+16,r*.92,17,1-closeup);
 g.save();g.translate(cx,cy);g.scale(r/147,r/147);g.rotate(-zoom*Math.PI/2);
 opacity(1-closeup,()=>{
   if(window.frogStamp)g.scale(-1,1);
   g.drawImage(surfaceImage(false),-165,-165,330,330);
   if(window.frogStamp)g.scale(-1,1);else lip();
   if(c!==2){
    if(travel<.999){
     el(-81,1,38,31,'#ebffff28','#fff',5);g.setLineDash([6,6]);el(-81,1,38,31,null,'#075e6e',3);g.setLineDash([]);
     el(-81,1,4,4,'#075e6e');
    }else if(window.frogStamp){
      // The graft approaches the silhouette as the host turns into profile.
      g.save();g.translate(-81-57*zoom,1+zoom*1);g.scale(1-.74*zoom,1);
      graft(0,0,0,1,c);g.restore()
    }else graft(-81,1,0,1,c)
   }
 });
 g.restore();
 opacity(1-phase(p,1.01,1.165),()=>{
  if(window.hideLabels!==true)el(cx-80,44,9,9,'#52b6b0',host,1.8);txt('宿主の胚',cx-50,44,host,24,'left');
  leader([cx+82,cy+(window.frogStamp?66:78),cx+103,415,cx+120,415],host);txt('原口背唇',cx+100,446,host,22);
  if(c!==2){
   leader([cx-89,cy+33,cx-137,397,cx-166,397],host);txt('腹側',cx-151,429,host,24);
  }else txt('移植なし',cx-94,447,host,23);
 });
 if(c!==2 && travel<1){
   opacity(1-phase(p,.65,.98),()=>{
     g.setLineDash([7,9]);g.beginPath();g.moveTo(sx+43,sy-24);
     g.quadraticCurveTo(446,139,tx-56,ty-17);g.lineWidth=3.2;g.strokeStyle='#b85b34';g.stroke();g.setLineDash([]);arrow(tx-50,ty-13,.56,donor,10);
   });
   const x=drag?opt.x:mix(sx,tx,travel),y=drag?opt.y:mix(sy,ty,travel)-sin(Math.PI*travel)*91;
   if(drag||travel>.001)shade(x+3,y+26,48,13,.8);
   graft(x,y,(c===1||window.frogStamp?0:-.55)*(1-travel),1+.18*(drag?1:sin(Math.PI*travel)),c);
 }
 opacity(closeup,()=>involution(p,c,cx,cy,r));
}
// The host follows the normal meridional movement. Rotate the same section
// so its dorsal and ventral sides align with the two later body axes.
let locator;
function lineageSection(p,c,cx,cy,r){
 const a=phase(p,1.45,1.91),time=9+1.91*a;
 g.save();g.translate(cx,cy);g.rotate(-Math.PI/2);g.scale(-1,1);
 const snap=window.frogStamp(g,0,0,r,time,{mode:'cut',color:false,heading:0,tilt:0,nuclei:false});
 const lip=snap?.guides?.lip??1.02-.86*a;
 stain(false,r*.995,.86);
 if(window.frogFlow!==false&&window.frogMotion&&snap?.guides)window.frogMotion(g,snap.guides,snap.project,r);
 g.restore();
 g.save();g.translate(cx,cy);g.scale(r/190,r/190);
 // The secondary graft is a separate layer in material coordinates. Its
 // cells keep the same neighbours and shade as the leading edge turns in.
 const path=(u,v)=>{
   const s=u+.046-(.45*a+.066*a*a),bend=.094;
   const turn=s/hypot(s,bend);
   const phi=c===1?1.57+u-.2-.33*a:
     1.327-.072*a+hypot(s,bend)-bend+max(-s,0)*1.69+.037*(1-turn);
   const rho=c===1?182+6*v:164+17*turn+(6.8+1.5*a)*v;
   return [rho*cos(phi),rho*sin(phi)]
 };
 if(c!==2){
   const rnd=rand(374),n=10;
   const q=(i,j)=>path(.4*i/n,j-1);
   for(let i=0;i<n;i++)for(let j=0;j<2;j++){
     const poly=[q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)];
     const [x,y]=path((i+.5)*.4/n,j-.5);
     g.beginPath();g.moveTo(...poly[0]);for(let k=1;k<=3;k++)g.lineTo(...poly[k]);g.closePath();
     g.fillStyle=grad(x,y,8,[[0,rnd()>.5?'#ffc875':'#ffb863'],[.72,'#f78a3f'],[1,'#dc581c']]);
     g.strokeStyle='#a7491f';g.lineWidth=1;g.fill();g.stroke();
   }
   if(c===0&&window.frogFlow!==false&&a>.02){
     opacity(phase(a,.02,.23),()=>{
       // Draw through the moving strip and into the turn.
       const from=.41+.066*a,to=-.04-.055*a+.23*phase(a,.61,1);
       const line=Array.from({length:26},(_,i)=>path(mix(from,to,i/25),0));
       const [x,y]=line.at(-1),[x0,y0]=line.at(-2),angle=atan2(y-y0,x-x0);
       for(const [color,width,d] of [['#fff9ee',6.2,9.4],['#c31532',3.3,6.6]]){
         g.beginPath();g.moveTo(...line[0]);for(const p of line.slice(1,-1))g.lineTo(...p);
         g.strokeStyle=color;g.lineWidth=width;g.stroke();arrow(x,y,angle,color,d);
       }
     });
   }
 }
 const [gx,gy]=path(.21,0);
 g.restore();
 const ax=cx+.941*r*cos(lip),ay=cy-.941*r*sin(lip);
 leader([ax,ay,665,102,686,102],host);txt('宿主の原口背唇',749,70,host,22);
 if(c!==2){
   leader([cx-.69*r,cy+.66*r,234,387,204,387],host);txt('宿主の外胚葉',158,423,host,22);
   leader([cx+gx*r/190,cy+gy*r/190,646,389,677,389],donor);txt(c===0?'移植片の巻き込み':'表面に残る移植片',731,423,donor,22);
 }else txt('正常発生',735,423,host,23);
 if(window.frogMap&&snap?.guides&&window.hideLabels!==true){
   if(!locator){locator=document.createElement('canvas');locator.width=locator.height=316}
   window.frogMap(locator,snap.plane,lip,snap.guides.lipReach,snap.guides.fold,false);
   g.save();g.translate(150,92);g.rotate(-Math.PI/2);g.scale(-1,1);g.drawImage(locator,-69,-69,138,138);g.restore();
 }
 txt('縦断面',150,174,ink,22);
}
function involution(p,c,cx,cy,r){
 if(window.frogStamp)return lineageSection(p,c,cx,cy,r);
 const a=phase(p,1.34,1.89);
 g.save();g.translate(cx,cy);g.scale(r/160,r/160);
 el(0,0,160,160,grad(0,0,160,[[0,'#edfbf9'],[.65,'#c6e9de'],[1,'#5fa9a6']]),host,2);
 const rnd=rand(210);
 for(let i=0;i<620;i++){
   const phi=i*2.39996,d=sqrt((i+.5)/620)*149,x=cos(phi)*d,y=sin(phi)*d;
   el(x,y,5.4+rnd()*2,6.6,grad(x,y,7,[[0,'#dff4e7'],[1,'#83c9bc']]),'#53999998',.7);
 }
 el(-53,2,67-24*a,70-24*a,'#fffef8','#458f92',1.5);
 for(let i=0;i<69;i++){
   const phi=TAU*i/69,x=149*cos(phi),y=149*sin(phi);
   const clone=c===1&&abs(phi-1.56)<.21;
   el(x,y,10.5,7.3,grad(x,y,10,clone?[[0,'#ffcd87'],[1,'#ed753e']]:[[0,'#8ed9cf'],[1,'#359998']]),clone?donor:'#196b78',.8,phi)
 }
 function fold(s,transplant){
   g.save();g.scale(1,s);
   const offset=transplant?0:.46,extent=.32+a*(transplant?.84:.87);
   g.beginPath();g.moveTo(152*sin(offset+.11),-152*cos(offset+.11));
   g.quadraticCurveTo(70,-41,-38*a-3,-75);g.quadraticCurveTo(56,-106,148*sin(offset-.12),-147*cos(offset-.12));
   g.fillStyle='#f3fffe';g.strokeStyle='#317f87';g.lineWidth=1.6;g.fill();g.stroke();
   for(let i=0;i<14;i++){
     const f=i/13,phi=offset+.085-extent*f,rad=148-24*sin(Math.min(1,f*4)*1.57);
     const x=rad*sin(phi),y=-rad*cos(phi),k=5.2+1.9*a;
     el(x,y,k,10,grad(x,y,9,transplant?[[0,'#ffc276'],[1,'#e8642e']]:[[0,'#79d6c8'],[1,'#147883']]),transplant?donor:host,1.2,phi);
   }
   if(transplant&&a>.17)opacity((a-.17)/.83,()=>{
    for(let i=1;i<=3;i++){
     const phi=-a*.23*i-.092;
     arrow(139*sin(phi),-139*cos(phi),phi-Math.PI*.5,donor,5);
    }
   });
   g.restore();
 }
 fold(1,false);if(c===0)fold(-1,true);
 g.restore();
 leader([cx+51,cy-121,634,76,659,76],host);txt('宿主の原口背唇',658,48,host,22);
 if(c===0){
   leader([cx-93,cy+113,242,402,212,402],host);
   txt('宿主の外胚葉',178,435,host,22);
   leader([cx-42*a,cy+121,641,373,671,373],donor);txt('移植片の巻き込み',700,406,donor,22);
 }else if(c===1){leader([cx,cy+154,640,401,666,401],donor);txt('表面に残る移植片',698,434,donor,22)}
 else txt('正常発生',450,459,host,23);
}
/* Analytic 3D surface of the paired axes, sampled as axial sections.
   Rotate around the AP axis; use a depth buffer to resolve the junction. */
let surface,frame,depth,lastRender;
const W=960,H=590,step=1.5,Wp=640,Hp=394;
const bell=(x,m,s)=>exp(-((x-m)*(x-m))/(2*s*s));
function body(c,t,ang){
 if(!surface){surface=document.createElement('canvas');surface.width=Wp;surface.height=Hp;
  frame=surface.getContext('2d').createImageData(Wp,Hp);depth=new Float32Array(Wp*Hp)}
 const key=[c,t,ang].join();
 if(lastRender===key)return surface;lastRender=key;
 const pixels=frame.data;pixels.fill(0);depth.fill(-1e5);
 const twin=c===0,C=cos(ang),S=sin(ang),eyes=phase(t,.29,.81),wf=phase(t,.02,.76);
 const gl=phase(t,.21,1),shrink=1-.07*t;
 for(let n=0;n<(twin?2:1);n++){
  let side=n?1:-1;
  const L=mix(425,893,t)*(n?shrink:1),ox=W/2-L/2+(n?8*t:0);
  let prevR=0,prevAxis=0;
  for(let px=Math.ceil(ox/step);px*step<ox+L;px++){ const ix=px*step;
   const q=(ix-ox)/L,head=bell(q,.132,.084),torso=bell(q,.39,.177),tail=bell(q,.83,.16);
   const tip=sqrt(clip(1-(1-q/.082)**2,0,1)),end=sqrt(clip(1-((q-.91)/.09)**2,0,1));
   let r1=(q<.082?tip:1)*(q>.91?end:1)*(27+51*head+60*torso-12*tail+22*bell(q,0,.051));
   let r0=sqrt(max(0,1-4*(q-.50)**2))*(twin?142:185);
   let R=mix(r0,r1,t);
   let displacement=twin?mix(43,(76+40*head+36*bell(q,0,.075)-16*torso+27*tail+32*q**5),t):t*(-29*torso+sin(q*TAU-.2)*30-26*q*q);
   let axis=side*displacement,dr=(R-prevR)/step,da=(axis-prevAxis)/step;prevR=R;prevAxis=axis;
   let y0=H/2+axis*C,z0=axis*S;
   let focus=head*.34+torso*.6,eyesX=(q-.119)*L/23.2;
   for(let py=Math.ceil((y0-R)/step);py*step<y0+R;py++){const iy=py*step;
    const h=(iy-y0)/R,v=sqrt(max(0,1-h*h)),z=z0+R*v,id=py*Wp+px;
    if(z<=depth[id])continue;depth[id]=z;
    const u=(h*C+v*S),w=v*C-h*S,dorsal=side*u;
    let nx=-dr-da*u,ny=h,nz=v;
    let k=1/sqrt(1+nx*nx),diff=max(0,(-.38*nx-.58*ny+.72*nz)*k);
    let shine=max(0,(-.2*nx-.30*ny+.932*nz)*k),sp=shine*shine;sp*=sp;sp*=sp;sp*=sp;sp*=sp;let spec=sp*(33+sp*sp*12);
    let speck=(((q*L|0)*127+(u*R|0)*531+(w*R|0)*43)%223+223)%223;
    let gran=speck<8?-20*min(1,.42+dorsal):speck>213?8:0;
    const groove=clip((dorsal-.61)*2.5);
    const ridge=wf*clip((q-.19)*13)*clip((.83-q)*9);
    const myomere=sin(153*q-2.9*abs(dorsal-.21)),arr=ridge*clip(2.5*(1-abs(dorsal-.24)*1.5));
    let light=.70+.41*diff-.12*(1-v)+gran*.003+.025*myomere*arr-.086*arr*max(0,(myomere-.68)*3.125);
    if(twin&&dorsal<-.3)light-=clip((.7-abs(axis+u*R)/R)*.26);
    const vent=clip(-dorsal*1.36+.48);
    let red=67+93*vent,green=165+46*vent,blue=166+20*vent;
    if(groove>0){
     const slit=clip((.18-abs(w))/.13),crest=clip((.2-abs(abs(w)-.3))/.2);
     const str=(.35+focus)*groove*(1-.68*t);
     red+=str*(14+22*crest-44*slit);green+=str*(-13+36*crest-61*slit);blue+=str*(10+42*crest-28*slit);
    }
    if(c===1){
     const spot=clip((1-((q-.43)/.077)**2-(w/.58)**2)*11)*clip(-4*dorsal);
     red=mix(red,242,spot);green=mix(green,142,spot);blue=mix(blue,72,spot);
    }
    if(eyes>0&&abs(eyesX)<1.3){
     const ex=eyesX/(.32+.68*eyes),ey=(dorsal-.15)*R/(23*(.32+.68*eyes));
     const d=ex*ex+ey*ey;
     if(d<1.31){
       let l=clip((1.31-d)*4)*eyes,er=26,eg=60,eb=66;
       if(d<.88){er=200;eg=181;eb=95}
       if(d<.57){er=8;eg=25;eb=40}
       if((ex+.23)**2+(ey-.29)**2<.052){er=255;eg=255;eb=249}
       red=mix(red,er,l);green=mix(green,eg,l);blue=mix(blue,eb,l);
       spec*=1-l*.89;
     }
    }
    const j=4*id;
    pixels[j]=red*light+spec;pixels[j+1]=green*light+spec;pixels[j+2]=blue*light+spec;
    pixels[j+3]=255*clip((R-abs(iy-y0))*.66);
   }
  }
 }
 surface.getContext('2d').putImageData(frame,0,0);return surface;
}
// Both transverse halves use the same tissue mesh from the neurula viewer.
// Join at the gut lumen, leaving the nerve and chord of each axis distinct.
let trunk;
function trunkImage(){
 if(trunk)return trunk;
 const img=document.createElement('canvas');img.width=img.height=900;
 const real=g;g=img.getContext('2d');
 const snap=window.frogStamp(g,450,450,480,14.2,{mode:'cut',transverse:true,heading:Math.PI/2,depth:-.18,color:false});
 if(!snap?.section){g=real;return null}
 const {center,width,height,sign,labels}=snap.section;
 const [cx,cy]=snap.project(...center);
 const anchors={};
 for(let [name,u,v] of labels){
   anchors[name]=snap.project(center[0],center[1]-v*height,center[2]-u*width*sign);
 }
 const mask=document.createElement('canvas');mask.width=mask.height=900;
 mask.getContext('2d').drawImage(img,0,0);
 g.save();g.translate(450,450);stain(false,625);g.restore();
 g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);g=real;
 trunk={img,anchors,cx,cy};return trunk;
}
function twinSection(c){
 const {img,anchors,cx,cy}=trunk,dbl=c===0;
 const y0=anchors['原腸腔'][1],sy=dbl?.483:.397,sx=.397;
 const x=618,y=dbl?240:237;
 shade(x,428,112,15);
 function single(s){
   g.save();g.translate(x,y);g.scale(sx,-s*sy);g.translate(-cx,-y0);
   if(dbl){g.beginPath();g.rect(0,0,img.width,y0+1);g.clip()}
   g.drawImage(img,0,0);
   const [rx,ry]=anchors['脊索'];
   if(s===1){
     g.save();g.globalCompositeOperation='color';
     el(rx,ry,36,36,'#fd6215');
     g.globalCompositeOperation='screen';el(rx,ry,36,36,'#fb611e88');
     g.restore();
   }else if(c===1){
     g.save();g.beginPath();
     g.moveTo(cx-76,742);g.quadraticCurveTo(cx,763,cx+76,742);
     g.lineTo(cx+74,719);g.quadraticCurveTo(cx,740,cx-74,719);g.closePath();g.clip();
     g.globalCompositeOperation='color';g.fillStyle='#ff660d';g.fillRect(cx-85,716,170,54);
     g.restore();
   }
   g.restore();
   const neural=y+s*(y0-anchors['神経管'][1])*sy,chord=y+s*(y0-ry)*sy;
   leader([x+17,neural,x+91,neural+s*39,x+127,neural+s*39],host);
   leader([x,chord,x+97,chord+s*10,x+127,chord+s*10],s===1?donor:host);
   txt('神経管',x+138,neural+s*39,host,22,'left');
   txt('脊索',x+138,chord+s*10,s===1?donor:host,22,'left');
   if(s===1){
     txt('主に宿主',x+138,neural+69,host,21,'left');
     txt('主に移植片',x+138,chord+40,donor,21,'left');
   }
 }
 single(-1);if(dbl)single(1);
 leader([x+8,y,x+94,y,x+127,y],ink);
 txt('腸管',x+138,y,ink,22,'left');
 if(c===1){leader([x,y+150,x+90,y+165,x+126,y+165],donor);txt('移植片',x+137,y+165,donor,22,'left')}
 if(window.hideLabels===true)return;
 txt('胴部の横断面',x,34,ink,24);
 el(523,466,8,8,'#57bbb0',host,1);txt('宿主由来',541,466,host,21,'left');
 if(c!==2){el(678,466,8,8,'#f78c45',donor,1);txt('移植片由来',696,466,donor,21,'left')}
}
function section(c){
 if(window.frogStamp&&trunkImage())return twinSection(c);
 const dbl=c===0;const ly=dbl?0:17;
 g.save();g.translate(618,240+ly);
 const rx=112,ry=dbl?165:139;
 shade(0,ry+12,107,13);
 el(0,0,rx,ry,grad(0,0,ry,[[0,'#f4faf0'],[.65,'#caece2'],[1,'#69c1b4']]),'#2a7e84',2);
 let rnd=rand(182);
 for(let i=0;i<470;i++){
   const phi=i*2.39996,d=sqrt((i+.5)/470),x=cos(phi)*d*(rx-9),y=sin(phi)*d*(ry-10);
   el(x,y,4.6+rnd()*2.7,6.7,'#a5dfcf','#458e8660',1,phi);
 }
 const steps=dbl?78:68;
 for(let i=0;i<steps;i++){
   const phi=TAU*i/steps,x=(rx-7)*cos(phi),y=(ry-7)*sin(phi),trans=c===1&&abs(phi-Math.PI*.5)<.46;
   el(x,y,8.3,6.1,grad(x,y,9,trans?[[0,'#ffca81'],[1,'#e7652a']]:[[0,'#a6e7d8'],[1,'#399c9c']]),trans?donor:host,.9,phi);
 }
 el(0,dbl?0:39,61,dbl?45:60,'#69b5a9',host,1.5);
 for(let i=0;i<27;i++){
   const a=i*TAU/27,x=51*cos(a),y=(dbl?0:39)+(dbl?35:50)*sin(a);
   el(x,y,10.3,7.9,grad(x,y,10,[[0,'#c1ede1'],[1,'#6cc2b0']]),'#337d80',1,a);
 }
 el(0,dbl?0:39,42,dbl?26:42,'#fbfff9','#217a76',1.3);
 function axis(s,orig){
  const ny=s*(ry-46),cy=s*(ry-93);
  for(let sign of [-1,1]){
   el(sign*51,cy+s*8,23,29,'#479e9a',host,1.4,s*sign*.34);
   for(let j=0;j<27;j++){
    let phi=j*2.39996,d=sqrt((j+.5)/27),x=sign*51+18*d*cos(phi),y=cy+s*8+24*d*sin(phi);
    let donorCells=orig&&sign<0&&x>-46&&y<cy+17;
    el(x,y,4.4,5.3,donorCells?'#f79851':'#82ccbc',donorCells?donor:'#398d8e',.8,phi)
   }
  }
  el(0,ny,25,25,'#258994','#17566f',1.6);
  for(let j=0;j<16;j++){
   let a=TAU*j/16,x=16*cos(a),y=ny+16*sin(a);
   el(x,y,9.5,3.6,grad(x,y,9,[[0,'#8cdddc'],[1,'#2e94a2']]),'#1a677b',.6,a);
  }
  el(0,ny,8,8,'#edfdfb','#1f6377',.9);
  el(0,cy,16,16,orig?'#f4833b':'#54b1a6',orig?'#aa471e':'#176477',2);
  for(let j=0;j<8;j++){
    let a=j*TAU/8;el(9*cos(a),cy+9*sin(a),5,4.3,orig?'#ffbc66':'#91d6c2',orig?'#ae501f':'#28767c',.95,a);
  }
  el(0,cy,5.3,5.3,orig?'#ffa84d':'#a6dbc9');
  leader([19,ny,93,ny+s*39,128,ny+s*39],host);
  leader([8,cy,57,cy,112,cy+s*6,128,cy+s*6],orig?donor:host);
  txt('神経管',137,ny+s*39,host,22,'left');
  txt('脊索',137,cy+s*6,orig?donor:host,22,'left');
  if(orig){
    txt('主に宿主',137,ny+s*39+28,host,21,'left');
    txt('主に移植片',137,cy+s*6+28,donor,21,'left');
  }
 }
 axis(-1,false);if(dbl)axis(1,true);
 leader([34,dbl?0:39,108,dbl?0:39,128,dbl?0:39],ink);
 txt('腸管',137,dbl?0:39,ink,21,'left');
 if(c===1){leader([0,ry-7,88,ry+14,126,ry+14],donor);txt('移植片',137,ry+14,donor,22,'left')}
 g.restore();
 if(window.hideLabels===true)return;
 txt('胴部の横断面',618,34,ink,24);
 el(523,466,8,8,'#57bbb0',host,1);txt('宿主由来',541,466,host,21,'left');
 if(c!==2){el(678,466,8,8,'#f78c45',donor,1);txt('移植片由来',696,466,donor,21,'left')}
}
function embryo(p,c,opt){
 const ext=phase(p,1.91,2.76),end=phase(p,2.60,2.947),tw=c===0;
 const ang=Number(opt.angle)||0,rot=ang+.41*sin(Math.PI*ext),co=cos(rot);
 const x=mix(450,242,end),y=245,w=mix(785,466,end),h=w*H/W; 
 shade(x,y+mix(184,128,end),w*(.26+.16*ext),19,.82);
 g.drawImage(body(c,ext,rot),x-w/2,y-h/2,w,h);
 const markerX=x-w*(.08+.02*ext);
 opacity(phase(p,2.32,2.46),()=>{
   const top=co>0?'一次胚':'二次胚',bottom=co>0?'二次胚':'一次胚';
   const left=x-w*(.09+.18*ext);
   if(tw){
     opacity(phase(abs(co),.1,.42),()=>{
       const dy=w*(.162+.028*ext)*abs(co);
       leader([left,y-dy,left+21,68,left+58,68],host);txt(top,left+58,40,host,23);
       leader([left,y+dy,left+21,424,left+58,424],host);txt(bottom,left+58,454,host,23);
     });
   }else {
     txt('一次胚',x,82,host,24);
     if(c===1&&co>.76){
       const sgn=1;
       leader([x-w*.055,y+sgn*w*.088,x+w*.02,y+sgn*w*.176,x+w*.08,y+sgn*w*.176],donor);
       txt('移植片由来の表皮',x+w*.08,y+sgn*(w*.176+29),donor,22)
     }
   }
 });
 opacity(phase(p,1.95,2)*(1-phase(p,2.22,2.32)),()=>{
   if(tw){
     const left=x-w*.067;
     if(abs(co)>.55){
       const sy=co>0?1:-1;
       leader([left,y-137*co,left-50,y-sy*185,left-77,y-sy*185],host);
       txt('一次胚の形成',left-120,y-sy*211,host,23);
       leader([left+112,y+123*co,left+166,y+sy*191,left+206,y+sy*191],host);
       txt('二次胚の形成',left+229,y+sy*218,host,23)
     }
   }else txt('胚の伸長',450,36,host,23)
 });
 opacity(phase(p,2.93,3),()=>{
   let l=tw?103:73;
   g.setLineDash([7,7]);leader([markerX,y-l-16,markerX,y+l+16],ink,2,false);g.setLineDash([]);
   arrow(markerX+10,y-l-16,0,ink,8);arrow(markerX+10,y+l+16,0,ink,8);
   section(c)
 });
}
window.draw5=(ctx,p,c,opt={})=>{
 g=ctx;g.save();g.lineCap='round';g.lineJoin='round';
 let f=phase(p,1.89,2.0);
 opacity(1-f,()=>operation(p,c,opt));opacity(f,()=>embryo(p,c,opt));
 g.restore()
};
})();

;
(()=>{
'use strict';
let g;
const tau=2*Math.PI, ink='#153448', blue='#2789a8', pur='#6555ae', pink='#b74c59', ochre='#985810';
const L=(a,b,t)=>a+(b-a)*t, S=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
function stops(v,c){c.forEach((s,i)=>v.addColorStop(i/(c.length-1),s));return v}
const gradient=(x,y,X,Y,...c)=>stops(g.createLinearGradient(x,y,X,Y),c),rad=(x,y,r,...c)=>stops(g.createRadialGradient(x,y,0,x,y,r),c);
function path(d,fill,line,w=1.5){let q=typeof d==='string'?new Path2D(d):d;if(fill){g.fillStyle=fill;g.fill(q)}if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke(q)}return q}
function ellipse(x,y,a,b,col,line,w,rot=0){let q=new Path2D();q.ellipse(x,y,a,b,rot,0,tau);return path(q,col,line,w)}
function text(s,x,y,z=23,col=ink,align='center'){if(window.hideLabels===true)return;g.font='bold '+z+'px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y)}
function leader(s,x,y,tx,ty,col=ink,size=23){
 if(window.hideLabels===true)return;
 const h=size*1.83;
 g.save();g.font='600 '+size+'px -apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
 const w=g.measureText(s).width+24;
 x=Math.max(w/2+8,Math.min(x,892-w/2));
 const side=Math.sign(x-tx),along=Math.abs(x-tx)>w*.5+21;
 const bx=along?x-side*w*.5:x,by=along?y:y+Math.sign(ty-y)*h*.5;
 const pts=new Path2D();pts.moveTo(tx,ty);pts.lineTo(bx-(along?side*18:0),by+(along?0:Math.sign(ty-y)*14));pts.lineTo(bx,by);
 path(pts,null,'#ffffffcc',4.6);path(pts,null,'#377a6a',1.7);
 ellipse(tx,ty,4.4,4.4,'#237d67','#fff',1.7);
 let box=new Path2D();box.roundRect(x-w/2,y-h/2,w,h,9);
 path(box,'#fffffff4','#c4dcd4',1.5);g.fillStyle='#164f42';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y+.5);g.restore()
}
function at(x,y,fn,sc=1,sy=sc){g.save();g.translate(x,y);g.scale(sc,sy);fn();g.restore()}
function fade(alpha,fn){if(alpha<=0)return;g.save();g.globalAlpha*=alpha;fn();g.restore()}
function arrow(x,y,X,Y,p,c='#208a9c',w=3){
 const len=Math.hypot(Y-y,X-x);if(len<19)return;
 g.save();g.translate(x,y);g.rotate(Math.atan2(Y-y,X-x));
 const stroke=new Path2D(),head=new Path2D();stroke.moveTo(0,0);stroke.lineTo(len-9,0);
 head.moveTo(len,0);head.lineTo(len-14,-7);head.lineTo(len-14,7);head.closePath();
 path(stroke,null,'#fff9ee',w+3);path(head,null,'#fff9ee',2.8);
 path(stroke,null,'#c31532',w+.6);path(head,'#c31532');g.restore()
}
function spark(x,y,X,Y,p,c){let t=(p*3)%1;for(let i=0;i<3;i++){let q=(t+i*.33)%1;fade(Math.sin(q*Math.PI),()=>ellipse(L(x,X,q),L(y,Y,q),3.8,3.8,c,'#fff',1))}}
function cubic(a,b,c,d,t){let k=1-t;return k*k*k*a+3*t*k*k*b+3*t*t*k*c+t*t*t*d}
function curve(points){let a=[];for(let n=0;n<points.length-1;n+=3)for(let i=0;i<(n+3===points.length-1?25:24);i++){
 let q=points[n].map((v,j)=>cubic(v,points[n+1][j],points[n+2][j],points[n+3][j],i/24));a.push(q)}
 return a}
const mirror=a=>a.concat(a.slice(0,-1).reverse().map(([x,y,w])=>[x,500-y,w]));
// Build a cellular epithelium from its centerline, following the curvature of the folds.
// A fixed material coordinate runs through every cell of a sheet. Sampling
// by arc length with a fixed count keeps nuclei attached as the sheet folds.
function tissue(points,theme,count,stretch=0){
 const [outline,bright,nuc,dark]=theme;
 let cumulative=[0],l=[],r=[],a=[],marks=[];
 for(let i=1;i<points.length;i++)cumulative.push(cumulative[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
 const n=count*5;
 for(let j=0,i=1;j<=n;j++){
   const u=cumulative.at(-1)*j/n;
   while(i<points.length-1&&u>cumulative[i])i++;
   const t=(u-cumulative[i-1])/Math.max(.00001,cumulative[i]-cumulative[i-1]);
   a.push(points[i-1].map((v,k)=>L(v,points[i][k],t)));
   if(j%5===0)marks.push(j);
 }
 for(let i=0;i<=n;i++){
  const [x,y,w]=a[i],u=a[Math.min(i+1,n)],v=a[Math.max(0,i-1)],ang=Math.atan2(u[1]-v[1],u[0]-v[0]),dx=-Math.sin(ang)*w/2,dy=Math.cos(ang)*w/2;
  l.push([x+dx,y+dy]);r.push([x-dx,y-dy]);
 }
 let q=new Path2D();l.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));for(let j=r.length-1;j>=0;j--)q.lineTo(...r[j]);q.closePath();
 path(q,bright,outline,2);
 for(let j=1;j<marks.length;j++){
  const h=marks[j-1],k=marks[j],i=Math.round((h+k)/2),[x,y,w]=a[i],A=l[i],B=r[i],ang=Math.atan2(A[1]-B[1],A[0]-B[0]);
  let cell=new Path2D();cell.moveTo(...l[h]);for(let v=h+1;v<=k;v++)cell.lineTo(...l[v]);for(let v=k;v>=h;v--)cell.lineTo(...r[v]);cell.closePath();
  const pitch=cumulative.at(-1)/count,noise=Math.sin(j*73.58);
  const grad=gradient(...A,...B,dark,bright,bright,dark);
  path(cell,grad,outline+'96',1.2);
  const alpha=(.13+.10*noise).toFixed(3);
  const shine=rad(x-2,y-2,w*.62,'rgba(255,255,255,'+alpha+')','#ffffff0a','#0e233c25');
  path(cell,shine);
  const offset=noise*w*.11,ox=x+Math.cos(ang)*offset,oy=y+Math.sin(ang)*offset;
  const r0=Math.min(w*.21,7),r1=Math.min(r0,pitch*.27,4.6);
  const toward=stretch*S(.16,.29,j/count)*S(.87,.73,j/count);
  if(toward<1){
   const alpha=g.globalAlpha;
   g.globalAlpha*=1-toward;
   ellipse(ox,oy,r0,r1,rad(ox-1.55,oy-1.65,r0,'#c199ad',nuc,'#381e35'),null,0,ang);
   g.globalAlpha=alpha;
  }
 }
 path(q,null,outline,1.45);
}
const ect=['#205888','#7ecdf1','#60394e','#458bb8'],neur=['#333975','#918be0','#60394e','#5952a6'],pig=['#202a4f','#484584','#60394e','#2d2c51'];
function mixPalette(a,b,p){return a.map((v,i)=>'#'+[1,3,5].map(j=>Math.round(L(parseInt(v.slice(j,j+2),16),parseInt(b[i].slice(j,j+2),16),p)).toString(16).padStart(2,'0')).join(''))}
function brain(){
 let q='M48 130 C96 80 181 110 191 187 Q195 227 169 250 Q195 273 191 313 C181 390 96 420 48 370';
 let b=curve([[48,130,28],[96,80,28],[181,110,38],[191,187,33],[195,227,35],[178,240,33],[169,250,28]]);
 path(q,gradient(60,110,165,335,'#fafaff','#e2e1fa','#eeeefe'));
 tissue(mirror(b),neur,37);
}
function optic(f,t,release,tr){
 const k=f;
 // Outer pigmented layer and inner prospective neural retina share the rim.
 const w=L(30,17,k),v=L(30,49,k);
 let start=tr?235:158;
 let a=curve([[start,227,28],[188,224,28],[235,225,28],[266-16*k,213,29],[280-16*k,126-11*k,w],[360,101-40*k,w],[438+28*k,118-20*k,w],
 [492+10*k,129-18*k,w],[530+7*k,140-11*k,w],[550-20*k,166-13*k,w]]);
 if(tr||release>0){let free=curve([[236,250,28],[236,232,28],[239,216,28],[247,199,29],[270,126-11*k,w],[360,101-40*k,w],[438+28*k,118-20*k,w],
 [492+10*k,129-18*k,w],[530+7*k,140-11*k,w],[550-20*k,166-13*k,w]]);
 a=tr?free:a.map((v,i)=>v.map((n,j)=>L(n,free[i][j],release)));}
 let b=curve([[550-20*k,166-13*k,w],[566-47*k,185-24*k,26],[577-79*k,199-52*k,30+8*k],[581-149*k,218-87*k,v],
 [584-238*k,229-111*k,v],[585-298*k,239-71*k,v],[585-298*k,250,v]]);
 let inside=mirror(a.concat(b.slice(1)));
 let q=new Path2D();inside.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();path(q,rad(400,250,180,'#f7f6ff','#e3e0fa','#ccc7e8'));
 const layer=mixPalette(neur,pig,S(.23,.77,k));
 for(let [xx,yy] of [[550-20*k,166-13*k],[550-20*k,334+13*k]])ellipse(xx,yy,w/2,w/2,layer[3],layer[0],1.8);
 tissue(a,layer,tr?26:32);
 tissue(a.map(([x,y,w])=>[x,500-y,w]),layer,tr?26:32);
 tissue(mirror(b),neur,23);
}
function surface(p,on){
 if(!on)p=0;
 const grow=S(1,1.42,p),fold=S(1.38,2.24,p),seal=S(1.93,2.29,p),m=S(2.29,2.96,p),cor=S(2.41,2.99,p);
 const x=524-19*m,r=54+9*m,w=L(27+20*grow,18,fold)-6*m;
 // The lens placode starts as the middle stretch of surface ectoderm.
 // Both lips close over the same arc before lens fibres lengthen inward.
 const band=[];
 for(let j=0;j<=64;j++){
   const u=j/64,ang=L(1.5,0,fold)+(Math.PI-L(1.5,0,fold))*u;
   const xx=L(616-11*grow*S(0,.34,u),x+r*Math.cos(ang),fold);
   const yy=L(180+70*u,250-r*Math.sin(ang),fold);
   band.push([xx,yy,L(27,w,S(0,.27,u)+fold*(1-S(0,.27,u)))]);
 }
 let [bx,by,bw]=band[0];
 const rootX=L(bx,616+19*cor,seal),rootY=L(by,250,seal);
 let stem=curve([[616,64,27],[616,103,27],[616,128,27],[616,153,27],
 [616,165+40*fold,27],[616+19*cor,rootY-12,27-14*cor],[rootX,rootY,L(bw,27-14*cor,seal)]]);
 if(seal<1)for(let y of [by,500-by])ellipse(bx,y,bw/2,bw/2,ect[3],ect[0],1.4);
 tissue(stem,ect,13);tissue(stem.map(([x,y,w])=>[x,500-y,w]),ect,13);
 if(fold>.88)fade(S(.88,1,fold),()=>ellipse(x,250,r,r,rad(x-20,224,100,'#fff','#d2f7ff','#84cfe3','#3087ab')));
 if(m>0){
   const R=r-.34*w;
   // Posterior lens cells elongate toward the anterior epithelium.
   g.save();g.clip(ellipse(x,250,R,R,null));
   for(let i=0;i<17;i++){
     let y0=250+R*(2*i/17-1),y1=y0+2*R/17;
     const chord=y=>Math.sqrt(Math.max(0,R*R-(y-250)**2));
     const left=y=>x-chord(y)-5,right=y=>x+chord(y)*(m*2-1);
     let f=new Path2D();f.moveTo(left(y0),y0);f.lineTo(right(y0),y0);f.lineTo(right(y1),y1);f.lineTo(left(y1),y1);f.closePath();
     path(f,gradient(x-R,250,x+R,250,'#458bb8','#beecfa','#89caec'),'#5394c99e',1);
   }
   g.restore()
 }
 tissue(mirror(band),ect,24,S(.12,.86,m));
 if(m>0)fade(.68*m,()=>ellipse(x-20,220,22,11,'#ffffffa0',null,0,-.42));
}
window.draw6=(ctx,p,c)=>{
 g=ctx;g.save();g.lineJoin='round';g.lineCap='round';
 const transfer=c>=2,on=c===0||c===2,rem=c===1,t=S(.03,.97,p),k=on?S(1.08,2.33,p):0;
 const scale=transfer?L(.68,1,t):rem?.74-.45*t:L(.74,1,t);
 const dx=transfer?L(-37,0,t):rem?45+85*t:45*(1-t);
 const dy=rem?-198*t:transfer?-23*(1-t):0;
 const tx=x=>dx+scale*x,ty=y=>250+dy+(y-250)*scale;
 if(!transfer)brain();
 if(rem&&p>.025)fade(S(.025,.18,p),()=>{
  path('M164 221 Q207 221 207 250 Q207 279 164 279','#e4dfff');
  tissue(curve([[167,222,21],[198,220,24],[207,234,27],[207,250,27],[207,266,27],[198,280,24],[167,278,21]]),neur,9)
 });
 if(rem&&p<.95){
  fade(1-S(.6,.95,p),()=>{g.setLineDash([6,6]);path('M221 199V301',null,'#d95e55',3);g.setLineDash([]);arrow(263,150,252,45,p,'#c55c53')})
 }
 if(!rem||p<1)fade(rem?1-S(.54,.98,p):1,()=>at(dx,250+dy,()=>{g.translate(0,-250);optic(k,t,rem?S(.02,.18,p):0,transfer)},scale));
 surface(p,on);
 const gap=601-tx(585)-15*scale;
 if(!rem&&gap>25)arrow(tx(585)+21,250,598,250,p,transfer?pur:blue);
 if(!transfer)leader('脳',94,53,144,135,pur);
 if(rem&&p>.65){
  fade(S(.65,1,p),()=>{leader('眼胞を除去',336,115,213,246,'#af4450');
   if(p>1.35)fade(S(1.35,1.64,p),()=>leader('肥厚しない表皮',744,320,615,251,blue,22));
   if(p>2.51)fade(S(2.51,2.86,p),()=>text('水晶体はできない',427,437,25))})
 }else{
  const head=k>.65?'眼杯':transfer?(p<.93?'移植用の眼胞':'移植した眼胞'):'眼胞';
  fade(rem?1-S(.12,.57,p):1,()=>leader(head,transfer?tx(385):tx(418),46,tx(393),ty(113-k*20),pur,24));
  if(k>.63)fade(S(.63,.87,k),()=>leader(p>2.47?'網膜（神経網膜）':'眼杯の内層',323,449,cubic(581-149*k,584-238*k,585-298*k,585-298*k,.64),500-cubic(218-87*k,229-111*k,239-71*k,250,.64),pur,22));
 }
 const skinTitle=transfer?(c===2?'頭部の表皮':'体幹の表皮'):'表皮（外胚葉）';
 leader(skinTitle,746,74,615,141,blue,22);
 if(on&&p>1.21){
  let z=S(1.38,2.24,p);
  fade(S(1.21,1.49,p),()=>leader(p>2.68?'水晶体':p>2.23?'水晶体胞':'水晶体原基',746,405,605-135*z+38*S(2.29,2.95,p),250+18*z,blue,23));
  if(p>2.53)fade(S(2.53,2.97,p),()=>leader('角膜上皮',753,221,634,251,blue,23))
 }
 if(c===3&&p>1.4)fade(S(1.40,1.62,p),()=>{
  leader('肥厚しない表皮',755,320,615,250,blue,22);
  if(p>2.51)fade(S(2.51,2.86,p),()=>text('水晶体はできない',427,447,25))
 });
 if(!rem&&p>.92&&p<1.68)fade(S(.92,1.08,p)*(1-S(1.43,1.68,p)),()=>{for(let i=-1;i<=1;i++){
   let x=545-k*250;arrow(x,250+i*31,600,250+i*31,p,'#d17228',3.4)
  }});
 if(on&&p>2.3&&p<2.97)fade(S(2.30,2.42,p)*(1-S(2.79,2.97,p)),()=>{for(let i=-1;i<=1;i++)arrow(573,250+i*27,620,250+i*26,p,'#d17228',3)});
 g.restore()
};
function bird(){
 const bodyedge='#aa7640';
 ellipse(101,207,84,9,rad(101,207,88,'#74899742','#74899700'));
 for(let i of [1,0])at(54+43*i,135-6*i,()=>{
   path('M7 -7L32 -6L22 33L20 58L36 64Q37 68 30 67L15 64L-9 68Q-17 65 -10 62L8 57L11 33Z',gradient(7,5,26,5,'#bf7635','#ffcb65','#e09639'),'#976026',1.7);
   for(let j=0;j<5;j++)path('M10 '+(35+j*4)+'l10 1',null,'#ba6d25',1.2);
   path('M14 62L-3 71',null,'#b56b25',4)
 });
 path('M33 70C18 24 76 5 99 53C108 76 117 83 142 81Q182 74 200 52C204 59 204 67 197 75L210 71Q213 84 201 96L210 96Q207 108 195 118C191 151 154 161 137 163L126 170L112 165Q100 172 91 160L79 171L73 165L64 170L59 157Q14 143 26 105Q34 87 33 70Z',
 gradient(112,35,101,166,'#fff3bd','#fff7cb','#ffe192','#e4a756'),bodyedge,2.6);
 path('M37 53Q27 40 45 39C37 22 52 16 60 28C64 7 81 17 79 30C98 24 98 37 88 43Q60 35 37 53Z',gradient(60,17,57,45,'#ff956c','#c85136'),'#aa5533',2);
 path('M34 79 Q20 103 37 104 Q52 103 43 84',gradient(30,80,38,101,'#d66146','#f89d71'),'#b66436',1.4);
 path('M34 62Q13 64 4 79L36 81L43 70Z',gradient(24,63,26,81,'#ffdfa0','#f5a741','#bd7135'),'#9c6229',2);path('M8 77L37 75',null,'#ae6732');
 ellipse(58,57,9,9,'#f9dc88','#e3b568',1.5);ellipse(58,57,6,6,'#243a47');ellipse(56,55,2.6,2.6,'white');
 for(let i=0;i<4;i++)at(77+i*4,77+i*7,()=>path('M-15 0Q-9 13 -3 6Q2 12 10 1',null,'#dea45c',1.2));
 path('M82 108Q100 84 136 97Q162 101 184 89 Q181 99 167 106L182 103Q177 116 161 121L171 122C151 156 59 148 82 108Z',
 gradient(109,94,115,145,'#fff8df','#f6d692','#da9748'),bodyedge,1.5);
 for(let i=0;i<4;i++)at(105+i*13,106-i,()=>path('M-8 4Q-4 17 15 16 M-7 12Q-1 28 17 24',null,'#c187456b',1.5));
}
const skinW=361,shear=99,rise=65;
function slab(x,y,h,top,condense,plum){
 const edge=top?'#257d9a':'#ae515a',W=skinW,D=shear,R=rise;
 at(x,y,()=>{
  const period=plum?85:72,origin=plum?34:36;
  const phase=x=>tau*(x-origin)/period;
  const placode=x=>Math.pow(.5+.5*Math.cos(phase(x)),2);
  path('M0 0L'+D+' -'+R+'h'+W+'L'+W+' 0Z',gradient(20,0,250,-56,...(top?['#58addd','#92d4f2','#69b7e1']:['#e86f64','#ffa587','#ef8c77'])),edge,1.7);
  g.save();g.transform(1,0,-D/R,1,0,0);g.beginPath();g.rect(0,-R,W,R);g.clip();
  for(let i=0;i<6;i++)for(let j=0;j<14;j++){
   let xx=29*j+(i%2)*14,yy=-i*14;
   const shift=top?condense*6*Math.sin(phase(xx)):0;
   const tone=Math.cos(i*431.2+j*3.41);
   at(xx-shift,yy,()=>{
    const cell='M-15 -5L0 -10L15 -5L15 5L0 10L-15 5Z';
    path(cell,top?rad(-2,-1,14,'#e5faff7f','#a4daf039','#1f47703e'):rad(-2,-1,14,'#ffd6c56e','#ffcbbb31','#9e464729'),top?'#2b668b98':'#9b464591',1.2);
    path(cell,tone<0?'rgba(255,255,255,'+(-tone*.1)+')':'rgba(25,45,66,'+(tone*.1)+')');
    ellipse(0,0,3.9,2.9,'#60394e9d');
   });
  }
  g.restore();
  path('M0 0H'+W+'v'+h+'H0Z',gradient(0,0,0,h,...(top?['#cef1fa','#89cbe0','#5aa7c7']:['#be5667','#fca49f','#e58383','#c87574'])),edge,1.7);
  path('M'+W+' 0l'+D+' -'+R+'v'+h+'l-'+D+' '+R+'Z',gradient(W,0,W+D,0,...(top?['#4794b1','#69b6c5','#367f99']:['#bf6870','#d98081','#bc6067'])),edge,2);
  if(top){
   let line=[];for(let i=0;i<=180;i++){
     const x=W*i/180;
     const height=condense*(plum?11:7)*placode(x)*S(0,27,x)*S(W,W-27,x);
     line.push([x,h/2-height*.33,h-2+height*.66]);
   }
   tissue(line,ect,23);
   g.save();g.transform(1,-R/D,0,1,W,0);
   for(let i=0;i<5;i++){let x=i*D/5;ellipse(x+10,h/2,3.5,h*.24,'#255975aa');path('M'+x+' 0v'+h,null,edge,1.3)}
   g.restore();path('M1 1H'+(W-1),null,'#d1f6fc',2);
  }else{
   for(let side=0;side<2;side++){
    g.save();if(side)g.transform(1,-R/D,0,1,W,0);let length=side?D:W;g.beginPath();g.rect(0,1,length,h-1);g.clip();
    for(let i=0;i<8;i++)for(let j=0;j<11;j++){
     let xx=j*37+(i%2)*17+Math.sin(53*i+j)*7,yy=6+i*9+Math.cos(42*j+i)*3;
     if(!side){
       const move=condense*S(62,0,yy);
       xx-=move*9*Math.sin(phase(xx));yy-=move*8*placode(xx)*S(2,21,yy);
     }
     at(xx,yy,()=>{g.rotate(Math.sin(j*38+i*4)*.42);path('M-24 0Q-8 -1 4 -4Q15 -6 28 1',null,side?'#ffad9980':'#ffddc895',1.4);if((i+j)%2)ellipse(1,0,8,2.5,side?'#643748df':'#773f54df')})
    }
    g.restore()
   }
  }
 })
}
function feather(x,y,h,k,lean,seed){
 if(k<.005)return;
 at(x,y,()=>{
  let grow=S(.05,.95,k),barbs=S(.32,.96,k),r=12*grow+4;
  ellipse(1,1,r*1.42,r*.46,'#316a8770');
  g.rotate(lean*grow);let len=h*k;
  const edge=mixPalette(['#205888'],['#955e2d'],S(.06,.47,k))[0];
  const plumage=mixPalette(['#3982af','#a0daf2','#6ebde3','#2d76a7'],['#bc782f','#ffefb3','#eab968','#b07237'],S(.06,.47,k));
  let plume=gradient(-r,0,r,0,...plumage);
  path('M-'+(5+8*(1-grow))+' 1C-'+(6+r*(1-grow))+' '+(-len*.3)+' -'+(8+r*(1-grow))+' -'+len+' 0 -'+len+'Q'+(9+r*(1-grow))+' -'+len+' '+(5+8*(1-grow))+' 1Z',plume,edge,1.6);
  if(k<.48)fade(1-S(.21,.48,k),()=>{
    for(let i=0;i<4;i++)for(let side of [-1,1]){
      let off=(i+.4)*len/5;
      ellipse(side*5,-off,2.6,Math.min(3,len/11),'#60394ed0')
    }
  });
  if(barbs>.005){
   g.save();g.scale(barbs,1);
   let rad=27+(seed%3)*2;
   let curveA='M0 '+(-len*.17)+' C-'+(rad+9)+' '+(-len*.29)+' -'+(rad+13)+' '+(-len*.72)+' 0 -'+len+' C'+(rad+20)+' '+(-len*.7)+' '+(rad+4)+' '+(-len*.27)+' 0 '+(-len*.17)+'Z';
   let shape=path(curveA,gradient(-rad,-len*.33,rad,-len*.46,'#ca8a43','#f6cb70','#fff5ce','#ffe6a0','#da964a'),edge,1.25);
   g.clip(shape);
   for(let i=0;i<23;i++){
    let yy=-len*(.14+.034*i);
    for(let sign of [-1,1]){
     let d='M0 '+yy+' Q'+(sign*rad*.85)+' '+(yy-len*.093)+' '+(sign*rad*1.6)+' '+(yy-len*.32);
     path(d,null,i%3?'#a76c346e':'#a76c34b2',1.5);
     path('M0 '+(yy+2)+' Q'+(sign*rad*.85)+' '+(yy+2-len*.093)+' '+(sign*rad*1.6)+' '+(yy+2-len*.32),null,'#fffce1c0',1.5)
    }
   }
   path('M-3 0Q-2 '+(-len*.55)+' 0 -'+len+' L2 0Z','#fffbd9','#c79454',1);
   g.restore()
  }
 })
}
function scales(x,y,k){
 if(k<.005)return;
 at(x,y,()=>{
  let top='M0 0l'+shear+' -'+rise+'h'+skinW+'L'+skinW+' 0Z';
  g.save();g.clip(new Path2D(top));g.transform(1,0,-shear/rise,1,0,0);
  for(let row=0;row<5;row++){
   for(let i=0;i<7;i++)at((i-.2+.5*(row%2))*73,-row*16,()=>{
    const angle=L(.45,1,k);
    g.scale(angle,angle);
    let d='M-36 -16Q-12 -23 36 -16L36 -4Q35 10 0 12Q-35 10 -36 -4Z';
    path(d,gradient(0,-18,0,11,'#ad6936','#e2a354','#ffcf7d','#ffe8a6'), '#a3642f',1.8);
    path('M-30 -4Q-22 6 5 6Q23 6 31 0',null,'#fff2c9',1.7);
    for(let b=-2;b<3;b++)path('M'+(b*10)+' -12l'+(b*2)+' 7',null,'#ad713e52',1)
   })
  }
  g.restore();
  path(top,null,'#9c692f',1.9);
  for(let i=0;i<5;i++)at(36+i*72,0,()=>{
   let h=10+10*k;
   path('M-36 -6 Q-28 -'+h+' 0 -'+h+' Q29 -'+h+' 36 -6L36 1Q32 11 0 11Q-33 11 -36 1Z',gradient(0,-h,0,11,'#b87330','#f4b564','#ffdc8b','#bf7b34'),'#9e6229',1.7);
   path('M-30 -5Q1 -13 29 -5',null,'#fff0bbab',3)
  },L(.42,1,k),k)
 })
}
function source(x,y,col,dx,dy){
 g.save();g.setLineDash([4,7]);path('M'+x+' '+y+' C'+(x+58)+' '+y+' '+(dx-42)+' '+dy+' '+dx+' '+dy,null,col,2.3);g.restore();
 ellipse(x,y,10,10,'#fff',col,2);ellipse(x,y,6.5,6.5,col);ellipse(dx,dy,4.5,4.5,col,'white',1.5)
}
window.draw7=(ctx,p,c)=>{
 g=ctx;g.save();g.lineJoin='round';g.lineCap='round';
 const plum=c===1||c===2,dorsal=c===2,leg=c===3,m=S(.03,.98,p),k=S(1.68,2.96,p);
 const x=L(254,291,m),y=L(155,305,m),h=39;
 ellipse(516,424,250,23,rad(516,424,246,'#58758635','#68809000'));
 const condense=S(1.12,1.92,p);
 slab(291,344,80,false,condense,plum);
 if(p<.86)fade(1-S(.56,.86,p),()=>{for(let i=0;i<3;i++)arrow(x+80+105*i,y+h+12,371+105*i,322,p,'#31859e',3.2)});
 slab(x,y,h,true,condense,plum);
 if(p>1.02&&p<2.28)fade(S(1.02,1.33,p)*(1-S(1.91,2.28,p)),()=>{
  for(let i=0;i<4;i++){let xx=341+87*i;arrow(xx,389,xx,317,p,'#a44052',3.6);spark(xx+7,388,xx+7,328,p,'#fff3d7')}
 });
 if(plum){
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
   let n=i+j*4,hf=(j?142:180)+Math.sin(n*36)*21,fx=x+(j?51:111)+i*85,fy=y-(j?11:47)+Math.cos(i*43)*2;
   feather(fx,fy,hf,S(1.57+n*.023,2.95+n*.002,p),.23+.07*Math.sin(32*n),n);
  }
 }else fade(Math.min(1,k*2),()=>scales(x,y,k));
 at(17,141,bird,.95);
 if(!leg&&!dorsal){
  source(145,220,blue,x+6,y+18);source(125,305,pink,296,391);
  text('背',165,180,21,blue);text('脚',138,371,21,pink)
 }else{
  let sx=leg?125:145,sy=leg?303:220;
  source(sx-(leg?1:14),sy-(leg?9:7),blue,x+6,y+18);source(sx+2,sy+6,pink,296,391);
  text(leg?'脚':'背',leg?138:165,leg?371:180,21,ink)
 }
 text('採取部位',123,78,23,ink);
 const lx=811,ly=y-76;
 leader('表皮',lx,ly,x+407,y-9,blue,25);
 text(c===0||c===2?'5日胚の背':c===1?'8日胚の背':'脚',lx,ly-40,22,ink);
 leader('真皮',lx,401,698,369,pink,25);
 text(dorsal?'背':'15日胚の脚',lx,441,22,ink);
 if(p>2.22)fade(S(2.22,2.62,p),()=>{
    if(plum)leader('羽毛',806,70,667+34*k,254-140*k,ochre,26);
    else leader('鱗（うろこ）',533,124,503,263,ochre,26)
 });
 g.restore();
};
})();

;
const ex=[null,{
short:'局所生体染色',title:'局所生体染色実験',species:'イモリ',topic:'予定運命と原基分布図',q:'染めた細胞は、どこへ移動する？',
select:'染色する位置',choices:['A　腹側上部','B　背側上部','C　原口背唇付近','D　植物極付近'],def:1,
prompt:'染めた細胞はどの組織に加わる？',answers:['神経管','脊索','消化管の上皮','表皮'],key:[3,0,1,2],
steps:['位置を選ぶ','局所染色','原腸形成','神経胚'],
body:['初期原腸胚を横から見ています。左が背側です。表面の A〜D から、追跡したい場所を選びましょう。','色素を含ませた小さな寒天片を当てます。表面の一部だけに色がつき、周りの細胞と区別できます。','縦断面で見てみましょう。原口から内側へ巻き込まれる細胞と、表面に広がる細胞があります。'],
results:['A の細胞は表面に広がり、表皮の一部になりました。','B の細胞は背側で神経板に加わり、やがて神経管の一部になりました。','C の細胞は原口から内側へ巻き込まれ、神経管の下にある脊索の一部になりました。','D の細胞は胚の内側に入り、消化管の内側を覆う上皮の一部になります。'],
insight:'正常な発生で、その場所の細胞が将来つくる組織を「予定運命」といいます。各部の予定運命を胚の上に示すと原基分布図になります。',
think:'同じ細胞を別の場所に移しても、同じ組織になるといえるでしょうか。③の交換移植で確かめてみましょう。',
note:'フォークトの局所生体染色法をもとにした模式図です。A〜D はこの教材の記号です。原腸形成では染色した細胞群と、その中で注目する細胞を白い輪で示します。神経胚の横断面では分化先の一例を示します。',pair:[1,2,1,0],
},{
short:'割球の追跡',title:'割球の追跡実験',species:'アフリカツメガエル',topic:'細胞系譜と原腸形成',q:'一つの割球の子孫は、どこに分布する？',
select:'標識する割球',choices:['A1','B1','C1','D1'],def:0,
prompt:'図で追う子孫はどこに加わる？　実際には複数の組織に分布します。',answers:['後腸','神経組織','脊索','咽頭・前腸'],key:[1,2,3,0],
steps:['32細胞期','割球を標識','原腸形成','子孫を追跡'],
body:['背側の割球に注目します。動物極に近い A1 から植物極に近い D1 まで、追跡したい割球を選びましょう。','一つの割球に色素で印をつけます。その割球が分裂すると、色素は娘細胞にも受け継がれます。','正中断面で、白い輪を目印に細胞の動きを追いましょう。原腸が広がるとき、標識された細胞はどう動くでしょうか。'],
results:['A1 の子孫の一部は神経板に広がり、脳や脊髄になる部分に加わりました。','B1 の子孫の一部は原口背唇を回り込んで内側へ移動し、脊索に加わりました。','C1 の子孫の一部は胚の内側を前方へ移動し、咽頭や前腸になる部分に加わりました。','D1 の子孫の一部は内胚葉に加わり、後腸になる部分に分布しました。'],
insight:'一つの割球の子孫は、複数の組織に分布します。図ではその一部を選び、移動経路を簡略化して示しました。',
think:'A1 と B1 の子孫の位置を比べましょう。二つの細胞集団が上下に重なるのは、どんな動きの結果ですか。',
note:'32細胞期の背側にある代表的な4割球を示します。子孫の分布は個体によって異なり、ほかの選択肢の組織に寄与する場合もあります。',pair:[1,0,3,2],
},{
short:'交換移植',title:'交換移植実験',species:'イモリ',topic:'分化の決定',q:'移植先が変わると、細胞の運命も変わる？',
select:'移植する時期',choices:['初期原腸胚','後期原腸胚','初期神経胚'],def:0,
prompt:'二つの移植片は何に従って分化する？',answers:['移植先の予定運命','元の予定運命','どちらの例もある'],key:[0,2,1],
steps:['時期を選ぶ','交換移植','移植片を追跡','分化を比較'],
body:['同じ発生段階の胚を二つ用意します。胚 A の背側にある予定神経域と、胚 B の腹側にある予定表皮域に注目します。','二つの領域を入れ替えます。紫の枠は元の予定神経域、青の枠は元の予定表皮域です。','移植先で発生を続けさせ、移植片を拡大します。枠の色で由来を、組織の形で分化の結果を見分けましょう。'],
results:['両方とも移植先に従いました。予定表皮域は神経組織に、予定神経域は表皮になりました。','移植先の予定運命に従う例と、移植前の予定運命に従う例が見られます。図の上下は別々の例です。','移植先が変わっても、予定神経域は神経組織に、予定表皮域は表皮になりました。'],
insight:'移植しても元の予定運命に従って分化するとき、運命が決定したと判断します。決定は発生が進むにつれて起こります。',
think:'初期原腸胚と初期神経胚の結果を比べて、予定運命と決定の違いを説明しましょう。',
note:'シュペーマンの交換移植をもとにした模式図です。後期原腸胚の2例は出現割合を示していません。',pair:[2,0,0],
},{
short:'中胚葉誘導',title:'中胚葉誘導実験',species:'カエル',topic:'中胚葉誘導と誘導物質',q:'中胚葉の形成に、細胞の接触は必要？',
select:'培養する条件',choices:['動物極側だけ','植物極側だけ','両者を接着','小孔フィルター','不透過板（仮定）'],def:2,
prompt:'この条件で中胚葉はどこから生じる？',answers:['動物極側から','植物極側から','どちらからも生じない'],key:[2,2,0,0,2],
steps:['領域を選ぶ','組織を分離','培養','分化を確認'],
body:['初期胞胚の動物極側と植物極側を使います。中胚葉になる赤道付近の細胞は取り除き、二つの領域の働きに注目します。','選んだ条件で組織を培養します。小孔のあるフィルターは、細胞の接触を防ぎ、一部の物質を通します。','緑の粒は植物極側から出る誘導物質の模式図です。どこまで届くかを追いましょう。'],
results:['動物極側の組織だけを培養すると、外胚葉性の組織に分化しました。','植物極側の組織だけを培養すると、内胚葉性の組織に分化しました。','動物極側のうち、植物極側に近い部分が中胚葉に分化しました。','細胞が直接触れなくても、動物極側の一部に中胚葉が生じました。','誘導物質を完全に遮ると仮定したモデルでは、中胚葉は生じません。'],
insight:'植物極側の細胞が出す物質が動物極側の細胞に働き、中胚葉への分化を促します。これが中胚葉誘導です。',
think:'接着した場合と小孔フィルターを挟んだ場合の共通点から、誘導の仕組みをどう説明できますか。',
note:'不透過板は誘導物質が一切届かないと仮定した思考実験です。緑の粒の個数は濃度を表しません。',pair:[2,2,3,4,3],
},
{
short:'原口背唇移植',title:'原口背唇の移植実験',species:'イモリ',topic:'形成体と神経誘導',q:'原口背唇を腹側に移すと、何が起こる？',
select:'腹側に移す組織',choices:['原口背唇','予定表皮域','移植しない'],def:0,
prompt:'体の前後を結ぶ軸は何本できる？',answers:['1本','2本','体軸はできない'],key:[1,0,0],
steps:['移植片を選ぶ','腹側へ移植','体軸の形成','横断面を観察'],
body:['オレンジは移植元、青緑は宿主の初期原腸胚です。移植片を点線の位置にドラッグするか、再生して動きを追いましょう。','移植先は本来、表皮になる腹側の領域です。移した組織と、すぐ隣にある宿主の細胞の両方に注目します。','原腸形成を経て、胚が伸びます。胚を左右にドラッグして、体の軸がいくつできたか観察しましょう。'],
results:['二次胚が形成されました。その神経管は主に宿主、脊索は主に移植片に由来します。','予定表皮域は表面の一部になりました。二次胚はできず、体軸は1本です。','通常の発生が進み、神経管と脊索をもつ体軸が1本できました。'],
insight:'原口背唇は周囲の細胞に働きかけ、神経組織などの形成を促します。このように体の構造を組織化する領域を形成体といいます。',
think:'二次胚の神経管がどちらの胚に由来するかを根拠に、原口背唇の働きを説明しましょう。',
note:'シュペーマンとマンゴルトの実験をもとに、二次胚がよく形成された例を模式化しました。体軸の形成後は胚を左右に回転できます。横断面の向きは固定です。',pair:[1,0,0],
},{
short:'眼の形成',title:'眼の形成実験',species:'イモリ',topic:'誘導の連鎖',q:'眼胞と表皮は、どう関わって眼をつくる？',
select:'眼胞の操作',choices:['正常発生','接触前に除去','頭部へ移植','体幹へ移植'],def:0,
prompt:'観察する場所で水晶体はどうなる？',answers:['表皮からできる','眼胞からできる','形成されない'],key:[0,2,0,2],
steps:['眼胞を確認','条件を設定','表皮の応答','水晶体を確認'],
body:['脳の一部が外へ膨らんだ構造を眼胞といいます。眼胞に面する表皮の細胞に注目しましょう。','眼胞をそのままにするか、取り除くか、別の場所へ移します。移植では移植先の表皮の変化を観察します。','表皮が厚くなり、内側へくぼむかを観察します。表皮と眼胞は色分けして示しています。'],
results:['表皮の一部が水晶体になりました。眼胞は眼杯となり、眼杯の内層から神経網膜ができます。水晶体は角膜上皮の分化にも関わります。','このモデルでは、眼胞を早期に取り除くと、向かいの表皮に水晶体は形成されません。','反応できる頭部の表皮から水晶体が形成され、角膜上皮の分化が進みました。','このモデルの体幹の表皮は眼胞の働きかけに応答せず、水晶体は形成されません。'],
insight:'誘導が起こるには、信号を出す側と、その信号を受けて反応できる側が必要です。誘導された組織がさらに別の組織の分化に関わることもあります。',
think:'同じ眼胞を頭部と体幹に移植して結果が違うとき、表皮について何がいえますか。',
note:'眼胞による誘導に注目した高校生物の簡略モデルです。実際の水晶体形成にはそれ以前の相互作用も関わり、除去・移植の結果は種や時期、部位によって異なります。',pair:[1,0,3,2],
},{
short:'表皮の誘導',title:'ニワトリの表皮の誘導実験',species:'ニワトリ',topic:'誘導に対する反応性',q:'羽毛と鱗のどちらになるかは、何で決まる？',
select:'表皮と真皮の組み合わせ',choices:['5日胚の背の表皮 ＋ 15日胚の脚の真皮','8日胚の背の表皮 ＋ 15日胚の脚の真皮','5日胚の背の表皮 ＋ 背の真皮','脚の表皮 ＋ 15日胚の脚の真皮'],def:0,
prompt:'表皮には何が形成される？',answers:['羽毛','鱗（うろこ）','どちらもできない'],key:[1,0,0,1],
steps:['材料を選ぶ','組み合わせる','培養','表面を観察'],
body:['皮膚を、外胚葉に由来する表皮と中胚葉に由来する真皮に分けます。表皮を採る胚の日齢と部位を確認しましょう。','青い表皮と赤い真皮を重ねます。脚の真皮を共通にして表皮の日齢だけを変えると、何がわかるでしょうか。','真皮から表皮への働きかけを矢印で示しました。表面に現れる突起の形を観察しましょう。'],
results:['背の表皮に鱗が形成されました。5日胚の背の表皮は、脚の真皮の働きかけに応答しています。','背の表皮に羽毛が形成されました。8日胚の背の表皮は、この条件で脚の真皮による鱗の誘導に応答しませんでした。','背の表皮と背の真皮を重ねると、羽毛が形成されました。','脚の表皮と脚の真皮を重ねると、鱗が形成されました。'],
insight:'同じ真皮と組み合わせても、表皮がどう応答するかは発生の段階によって変わります。誘導に応答する能力を反応能といいます。',
think:'真皮はどちらも15日胚の脚から採ります。背の表皮だけを5日胚から8日胚に変えるのはなぜですか。',
note:'脚は鱗のできる部位です。日齢はふ卵開始からの日数を示します。背と背、脚と脚の組み合わせは対照です。',pair:[1,0,0,0]
}];
function narrative(i,c,k){
const d=ex[i];
if(k===3)return d.results[c];
if(i===5&&c===2)return ['宿主の胚をそのまま発生させます。ほかの条件と比べるための対照です。','組織を移さずに、宿主自身の原口背唇から細胞が巻き込まれる様子を追います。',d.body[2]][k];
if(i===4&&c<2&&k===2)return '切り出した組織だけを培養します。赤道付近の細胞が含まれていないことを確認しましょう。';
if(i===4&&c===4&&k===2)return 'ここだけは仮想条件です。板を通って誘導物質が届かない場合を考えましょう。';
return d.body[k]
}

;
window.fateMap=function(g){
g.save(); g.lineJoin='round';g.lineCap='round';
const tag=(x,y,t,s=23,k='#173e50',align='left')=>{g.font='bold '+s+'px "Noto Sans CJK JP",sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=k;g.fillText(t,x,y)};
const area=(d,col)=>{let path=new Path2D(d);g.fillStyle=col;g.fill(path);g.strokeStyle='white';g.lineWidth=2.6;g.stroke(path)};
let colors=['#58addd','#21549b','#e86f64','#f4bb4a','#b2354a'];g.save();g.translate(518,0);g.scale(-1,1);
g.beginPath();g.arc(259,243,185,0,Math.PI*2);g.fillStyle=colors[0];g.fill();g.save();g.clip();
area('M232 104 Q284 60 328 82 C368 88 407 122 450 153 L475 188 L461 248 Q379 242 327 219 C282 199 254 136 232 104Z',colors[1]);
area('M52 268 Q94 236 187 243 C273 247 287 212 325 207 Q390 198 456 205 L461 390 L36 390Z',colors[2]);
area('M400 205 Q408 199 464 205 L459 329 L423 311 Q389 274 400 205Z',colors[4]);
area('M51 336 Q190 336 319 315 Q397 294 459 327 L460 443 L60 459Z',colors[3]);
let gl=g.createRadialGradient(205,134,3,259,243,187);
gl.addColorStop(0,'#ffffff70');gl.addColorStop(.63,'#ffffff0c');gl.addColorStop(1,'#16374c34');g.fillStyle=gl;g.fillRect(59,50,397,400);
g.restore();g.strokeStyle='#456778';g.lineWidth=1.6;g.stroke();g.beginPath();g.moveTo(410,318);g.quadraticCurveTo(427,293,434,303);g.strokeStyle='#674632';g.lineWidth=5;g.stroke();g.restore();
tag(259,23,'動物極',22,'#446575','center');tag(259,463,'植物極',22,'#446575','center');tag(36,236,'背側',20,'#446575','center');tag(483,236,'腹側',20,'#446575','center');
tag(17,342,'原口',20,'#4c5354');
for(let [x,y,c] of [[181,166,'A'],[370,150,'B'],[423,273,'C'],[288,375,'D']]){
x=518-x;g.beginPath();g.arc(x,y,18,0,Math.PI*2);g.fillStyle='#274655c9';g.fill();tag(x,y,c,22,'#fff','center')}
tag(543,63,'領域',21,'#506c79');tag(711,63,'分化先の例',21,'#506c79');
[['外胚葉','A　表皮',0],['外胚葉','B　神経管',1],['中胚葉','C　脊索',4],['中胚葉','体節・側板',2],['内胚葉','D　消化管上皮',3]].forEach(([l,t,j],i)=>{
let y=124+i*69;g.beginPath();g.arc(552,y,12,0,Math.PI*2);g.fillStyle=colors[j];g.fill();tag(580,y,l);tag(702,y,t,22)
});
g.restore()
}

;
const thumbs=[null,"data:image/webp;base64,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","data:image/webp;base64,UklGRvYfAABXRUJQVlA4WAoAAAAwAAAAvwAAdwAASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZBTFBIvQkAAAEhNW0bsDgdZyL6H6aPpAmIiPAlQZJt2lb32vtc3/u+bdu2bdu2bdu2bdu2ZrZtn9kf7T2PmIAJ8Idtm+FY2/9dV1V1p5PJLGS0bGN027Zt27Zt27Zt28ayxxNMkkbxfvw8K9XZnj8jYgIQjD3KqCvDSAFNeGcSugyq6czuo4Z0B5GQyhgDiEiZk0g25VY8na2G9psaFoJICKW0NsYAAAISQqnjJFKDE3MerWpGXrasrxRwrqRSRmvzD2gAEQhBShl1EsnaujHndFQno7Yb11H0OZdSS2WU0cYYA2AAAQERCSGUMMdJpAaNWvzKiurjps5+P+JCKamV1kr/O4CAgIgECSGUMieRTNeNOqG6mHX4okLAhVRKaaUU0Xqq3mm3PcwTa95pjvxqT3jmqefwD0RJCCGUUcf10kMn3vtr1TDrmLmFgCullNYqatl3Hfjvf3jv1wlCKGOO66Uz02//rTq4ZUnel9JobZS6eGYa/tfF749ihFLmJrx0w8Tj448u97sDbrQBo0feCivrtospcZjjpQYPT2PMxTDQ4gGuDSLobfaDlfnqB1zKHDdZU3dVJtbWOKGrQAESAudOhpX9h/0oY46X+unQR+NLWaybxKLRhFKy2R5QiVc+yqjr9i389D4aU0m01l4aQR6U0cmnQ6Xu9RtjpVzHJxeOjaVeXhkmFj8PxWGXNEDlLt3KCf2B3j/2OjGGGlvlsWj8HAoNuwQqe3MeBsXsQtwvdprZ5ZYIH01QJVtDpR8lorCUXzZ4/5jZoKs7wrwUQRNA5R/1kYjCcr4j/USsbNVVOiEORQmZAkyY+TXNI3+g65NnYqSZLjIL8dAoliHAkJ828sgvdH5wQGw0s91tAR5CxNEfGPOdBh4Fxa7BB8VEdNotIV6kJNAfGPTdUSLyBzoyQ2Mhiar6C/MhJZZhwKiv1wkeFlccPToGlHZ6i8mLlMRGAsO+P5JHfn7JsdR+E7URh4eiKAuAcV83PPLzc6+3XiWzRPhpguYDAz+jOC/3z9vOcvHEt1+QQ0AdYOKpe0selXpaGu02XnPReZD4rTcjwVm+iMLi0iusVtI4aXgIBcQIKRARAQH8s0/FXX/DjTfedPPNt956+ylaKh4UftjYZkVt4eNQXH7nwX8KqPiTTzrxxBOOP/7YY4++bpErRFTu3dBinfUSg4cAxylg7B9BirC05DhrxfXNEx4aRRwHBv81JUSQTzfZaoRWotFIzARGv01LXu4831IBN8Xm0ERCCZhtleFCRANLUnZarLkwDcR+YPi3tOB+9312uiE5hyb+8DAdCCWi4s9W6qGvCA3oJjD+T1KKsOckG8XygEOhjMD8ielKhAP1Forriug0IXqxAJyipQw6muwzQxMBApT8bLCmUSIq3Gif69JQFMoArDhdS+H/bJ1sDgvSCDazw9NKySjbYpsWZvAiEmQH0Fry0iG2eS1MEwBz1JCABTpuNUqJsNcy5awVoBDBDBs89k88UxVhsI/bR45e+wZttIqym9ulhJ28gARAbovFAkZf//sVP61qjNZKBhvZBb7TFHJRMpOB+TPPjjNGKxE4dvnKQxBQdlOAFd9vNUarqGQVn1f8BFEWQ4Aln5mttZJ5zyatTOehEEwB1rzOaC39A23yVGwKASRlj9HaGMV7bdLAMhoQgU2NVmJnm7wQGwGlZpNJRmuZt8k7EQq5XMIiyhit+mzykwOANgGLPmuMlqFNflOIwLLGGGmRxO5yAABZxRjQcpQ9/gEC4fKzSRLAGKksIlwEFjZgT5eLyAVkFwNgjD0IwEVgWQRAsIgLrIxoDwEucNkHbfJZdH8BuL7zs0iAiOiU7AFHLSyUw2/iBAAQSdYi58/Nl6MX46RjJBpk3CLX/pkrR+MmxsiJzYCkpmCRe7/t96Pxr8QIGiQwOGuRhz/uL4fypRiZP8Ug1coi+37cU47EbzGCgMBeBYuyIV3lkF8RHy/PBCTsYZu4p64oBuLQ7WNj4SRATBZtApcvLAQ8PCEuzB0tgLSmxyq3/ZQPuFwDY2L/GZIgw8Aqm//cX46EfCQmvp6JQJynwa4t3WUupBMPs6YiEJJ8xjI3LiuGXCq/qeHko+fMmZO1UbYX4CbvEVIzKYmAbEiXZe7/OR9woc5/Y+6862+fOnVqxkKZBoAT8vt3fHAhAKGUliwz8pd+n0s1Z7+pg4eAzYfAsNUfQyCYOgFse2pnmQt5F8TgR9MRgTV9aZ1jfisEXK2xQQw8OMsQ6n4L1h1Smw2EDB6IgU+bCdDam+0Dly0vRVz+bj+eVkjcob9aqGFOMZT6btd638wGwrzjwcZn9/lCqnWsd0QrQafhWyutP78USXWA7a5tJkiT94Kdd82FQqrTLPdgGxJ35H2W2mluKVJqbbsd3kyQJZ8CW6+Tj4RUV9osO6cdmFN3k7UynT5XWmUstk4rEpY6Aex9bS6USu1urwuaNaHeiE8txlb4Qmpzhq38N9sJceq3AJu39YZSa56yVFsbEJa+G+x+cEkobTw7tbQISr2GRy0H+VAoY9a10THNjNBEw+Zg++Yc10abg+3znd9OCRt0Ddi/wVfaGOPY5ucb2pE4Na9CHG7AlTYAwi7fXd9GCPPY47EAI6Q2Bgza5Pub2pAwb8LmEI+YUwYA0LHHL9e2AaFe07oQlwb+AaBkiy9uaUPCEsO3hPiskwCIgA/a4QhoR2SJxgMgTrUmBBHxE00qTs9qXgUJ8zKHQLzmPEIQCeKLkyts3s4tgMTxhm0HcYv1DqWEoNzwloo67sM2QOp4U1aD+DVdCUYICiU+aKyYno0cisicGnd9iOWXaxyHRVyo2Y9VyD6/UMchzB381DMQ099lUm4p5ELKvc6pgMueYMxJJFiy6QCI77C/tmvA51wodfnm3koVvn0Ooa7jpgaliwdBrL902B+5UsiFknLyldNWmj/PnMcYddxkzdDpl/wEcX/A8M4BPxRCKaVfnrhSLNieEsqYm0gNGtHxEFSDZ4qekh8JKZXW6oTdh/5Pck/fRAklzHHcVLrRuRKqxPpbvukrhpGQShql5YjDAHb0AB7bpxg0Qk+y9rF9AMIXAe7pYIQio8xJeLV1axzbB9Vj5pRC30AYCamU0kZr0AYMGPjnCIiASAgSSilzPK+2fvD1/VBd0quDzkIQRVJqpbU2xvyDAcB/hgQJoYSxRCI5eHjiTAVVaOvRS7KlgAuplNbaGAMG/ikiIiGEUuYkvHTdmNt/hKp1wk5D+0tBJKRWyhgNBgAQCCKllDmuV1uXe2EhVLnutH1JthRxobTW/4QQQh03kc7oR//kUC0fkt2p5EuuNRDispr083X3wv8pAQBWUDggQhQAAHBJAJ0BKsAAeAA+HQyFQaEF1pdiBABxLGAa1BAZXPo/yV9krl3tL96eDOC/Ml2dfpPuX+aXpO8wr9Ov7N1ePMP+vX7Pe8J/lf9N/iveN/jf1J9wD/Cf1r0vfZV9AD+Rfzf0t//N/rfhU/t3+6/a/2cv/B7AHoAcJF/KPoA4D/EB7T/avP6xL9Vmpf8z/BX7/zI71filqBfk/9F83/43tKNq/2voBeAf+l4nOoR4i9gDym/6ngb+kewF+gv+v6vGbl69/+HuD/r1/0PXn9hH7qeyp+16SzACuBN5keOP/bEUxiG2b9W0oYVet2iBRPxc8bigByibxXkl2KlKEbdZD8hcZnfzXJhYCmMqCRjU9aNJIUUPERWy636d3dn0Tt51iBSXap/8y8kCE4bpqjE4hB/b2gVWocSHLEHt8Fz3uqOxfrbYUJhENkCXOawM/5MvAW1/Bg9+nSpXl1hLXXKn6OsXUxGsw8YckWriIMya8uPMIo6v8IqC5qifRQ/tAa5MSwn+5hjqqV7BaTzqiL2xBjwSBzr81TyKOx8oUy9CCPFe/l4D+lbYdP2t8OG4sOFvNvv7dVsIG8Qv6X2a5MeSOipePZBOq3cOrCUK7pxyqGQdHovj9dCVv5VnIg63h25G9pqKRXuyopdgZOfEaHiCj2k//i4n7enSPj8j6kVacQnRxrLYHoY2H1wLDrd/sM5LUIQUNFWAwPR3vzaMnWnwzZ9F6qQrH7NhhGmxbRhsNetn9SNkFerCIS1reUe1rWsYewVtEL5TIz0bUd1D/uUSQ5PZ9e4wAP7/j7w+f6n6iz/3Pvo/9Bb00ZxE8A0BI0W3VnG+XMsZ02sTBOj70u/5Spqrii371ANNFZV1H5F9UFscRmfm6uRcgFvPAMFT3XKWmuJHuGrgTlyOnNfli4mS9ra5OK/xyk4VJIzH2UgJGjhx05Upid53O+fcvxT8MDL6gHDFs8PtO+p2WIEdez3zvlangWSVVO4NmaqimMTNR4kSt96dlSxOUiIB/JEm0Swn3TKlqjIRcwRsULej07ow9TUEun8Ka9n7DwElgMduY2XGxVlAvl3ALLDuu0GkF6//fKfWXICbiIuOIu+TebbPSTjLPgC+dhC3ryKCektjJTod3a+KLdX6chHSS98npmhXWzafx0DNKutrWHmxkzdDnJDSaPZkMhijddIpU3mkCpzPmSZdvbO3NJmPjdIWHeqLFnPLz0JKd3uLhrvj7U9z7ZOrtvB3mLgu0wo5FZlQnMm06Sly1saIPrg7fG+vS2MbYMlEEEJu/7fNw7V8a/w8VhOEfqnStaC1O8fNAx8Lxm6W3Smx1dTVhjvYxx2hzxM5p/+5Dglt4UDwabd7c5Jpb5v2KWH0E5k1gUS6cJxQUFw/UVPgANX+p+oz8eqTxP+YQ4wB5UB8/00c6sKRNkQA17fl6QHubtExX6L91A0xB9qpR197ir5WpwbBHvpozCNYX1id7cjW45ARkeWVu1/h4P+/z0bP9ayuEa7FWXRAe7WGSJYWjXcyxdUOw08ZApBvEjbJrjIJTkAz/NScwdRxxP1hwhmVh9RyFCB4FLm5/MM4vo45rtIqoude42Oxhk7yydfZ2sWeak09JEN0RT90iRVMtoH4ALitptYZoeqF3B0CT3DQWcVkT3qYZ+ufr4SvtyTViuA4pZ5vkJvPMubJWvbiGA+Rei2RFUhfOMcmBYoZp9JWCkfrJ9w/RMpie3Iw6vMFMBOFjpP8pKeLNJZ/tD7FXmWo47BVWuOBYY+PmohJv/ObnVkyTQCd2ytQ5JQqtDL0l2vAZTtDyetzgNSwFIjsXXi/+4wKvxPF7fLTgcd48ATEl+2g5oRK0fe/u6GmwmfjDqMLvoTOHHPf4PczbPFPzsRqirETxZ1LSFInpe7bmZ4bTBYE1IlLygyYcEdk1UthErkGjEuuWZ6/hDY+9CBIgqaE+mU6a7XOsleOlzWeUwB41pv5CrGWNFC6rUSTAtfScfe1dZ3C+1WH1q+HOmhc313HkEQyFYD7UQXdUirzZYCgvTXrUd3zUqI3RRN0wGP36WAsCKSUqBPj3/NYKRG5G2639jU1RQSwqu+Pv+r3zSeZtcC9cjPMqMDiEgmtSai3hDa8uhbhKJVNEMDjoj84kX2vUMqa9YbVpZudAmdnmzsxUBBDknPSCQ3cDfY8VhUSWNK0H+mn6AbFncqw/aV8atwYUJiEe26rUMpn6FdXWvf/0ykzH/nVhOd++V/BWBjH1hrxf9nkSf6Uf/GEJEIkjubLBJdxCyi4whPBRJ5nECAiVJTmxNT9fiJ/lFaTYDIzCdn29NuoR7fdLjfPqsZTBGNI6d7F354U7mAgJBxV4ibFUWhQdoO+hkPvcX2Qfni75vHXWaw495G/lnMXoVIXK/fnfVvdCnUSefYRRW+ZXlg4svVk3iJMBsXAqDxjBHmIxKtud4syr/l5RbAhOeGGhmOisdEzALEDyZjaox4Q8yY/BrcBW7hQq4ftZ63QcppOymFDjtxDPXSMN46SRPHMFyAxV4vlH3B3C0+tMXLM3q1eplUH/WoucG6LKljJB+D2XbfCfEI9EAwMlRe5mhR+P6SE+mmK/hezG/o5p1eBDjOsop3SNn/DJZn3KgZo186oo9tjbbNEwE8PfudgQY/vFlt/aHZctgf82hrwNQy5DVXG4LLdaEcAUmGcRDEMA5OySEAuKdu2hDimnSvbdfkurbnZz3ztjWKCpOoQK4UEjXSreCTLKgNNEbiU3PmJ5AT2FOh53ixVTAfOFz+qCaOYIJWzhkamGRsQJUZ/L8Ell4CplAgyrK2/EVZab3N7/8Cg2FuwNrAwe9Rha/MCs54wt4rXLh+BXcjGQiiK8+nCF2V1WzSZ3NbFZB1YXlso2dN5/jzEwFTMmPmvZyjR7jyrIQFFqBkl0jne7bu6pq1kzhTevz/V0Rv8RjgDEIzMPMOq4je4X7TJutFlzELhC3EL79ANed6VHXiCB7hMvf79Kr9n8BQCAc5Bhy1edZ+rhSxerBqT80+CW50lAkpntzl7sz0cf6yrQKawhstbZTpDIpxYciRPdXN74cZMuRRZwnQ/htyPsTy89wO4ZzeSEt1vMw3ClHSeESvuhQqZ559zxd59KSef8Kg36ftJY1eRcLGdbr0C19J0mI/aQ/7LD0aRtvXcsiugdiz5PnTYspf4B3xthTPn4wEhqXXetLD2cFywqOvdu4yAsTcI9uLaIgOoYozhu8EImnudzUkE9gqon7/68GLM8uKm7ZKPuZCdFWsfhnLOJzoKt9OZa9FZc1zOhOZQvah9cjvcXZj4TpyJJm7qxO0Qnhywl60E5qxNYdWCBZUvgc8SM4s03wVZo3s0Jvqhk1AENbgjqolrW6Nr8IUWLVdJTwAEgoxBZNdsvhWgmDz4taoCcylOemDc2wQOm3uxXv+pk0YsR6qdpxooEZC9fJ1zYAETrihkNECX1CD+DwHepcsqkbHF/6C/T7dcjpqGIx7GkRh5ebLNRr4Kz3wikGVmjstdR5zLrfM1cikXyJhrhb9mMdeS8FIrCDQC27zlzOL8y8NTsdV1ARKh220Dm+ZpfwO6Oqq9jjnrRPaNj/CaW1LFuwz8loBXPdeddW93Bwn0XFMcOhL/y6tmWhJ37B69GTptjLlf+tYEwfS/mG8VSlbpXpTLgi1zipn29tmXtmM2BLA0ef/tRYd7hpTBl2ySZWS4OWI79Pe7SsjCfY4tkRd9XSBL0o10jg8Cc2iVdpORlEm1C1RiL81LPvk5e2k4GJ2zBHqKWAllNPd5cNKU9/P5ldFarhrP7DbDucnzcCL/IvVrg3lK9/IP/SdP81mbxZz6KSspopgj3h2Btkcn8PmkrBV9B2gk6m+nzKvwAKLUiXACT6wDQxMczpEdsM0XmUhL9in4467a0nX/G9nmVd/vs9f5NRETO3Vij2KCpA1HPsQWmQaBk8DtLaPYeDnz8lvyoo3r1fj89N9+aju1sRVExoT7QbaMtcxDWq3eknp2ribT28Hby5DYcNfcjaAw4xU6nOaAvfm4RksLqhlLZ3Y2pHja/C85I+JDNuIF2fxw1MFDehpUh3Dqn6afbwBRDB9+P6l1zkWMtZTHNXL6fJ8dYYa7n4K8i6JePXP9dh8HxLrbgTACVtvJSexIu+o004EJcPybLgSUxOJQ8G5sb6HT3yHHt8fMXBy/7AAGHjhFVCf/0+xEOMtNtGWdsom3KREdnTB37all/bWr5rt5l/WVZeFZZxdq7x7H2YYbdKiX69FFjKWu+c11ayPAXbp7mrxFLjUxKiw5S9NzOA6dNCH3i1k8Yd6PUU9yepYbJ9YB2gENyrBmzYVa0v7Ca6lnWogH5lvRR7nWnnd3MGWS1k6kn55Lh2rUPQ1FW7Eaj3gOeK4cWppIQa5BBVdpenHlSuBz42N+Cn96QJ7diu/gBBzhkEY8VeB6eRovmIBannhN7j3etn0oOEkq21Td2EFg4M67W6BwKJKoyZV1GYdC5ZC6TTSYEBlcmUMcd/uCav3K4BPx1dxwwbd87PHXGcTi/t9G6w7TAxO7RS7o/H8R6sTx+HRa4/ZdTKnSOpq0potOgZIZf/ZhrlpjJ9St3FaLTjRdSue4viM55ZSrwjuqO0Mp++0SLqAT22AfbYaNQF831RKKwrLkeoXHFTZSVGg7sGFqYnY/D3+qyvQ8DMhLWtNkVBB2yTpVuejzgznAyuMUOmcrRs7mMdsG2m8qIdquWJp9gkUt/C1CT8bDiCrscykhAaCLg3wOeT/rSk0CdYFcALKPEYHOZ6spwcrqUXlpqQvvurrwJ+TwH/XbBlm5WxMXKz1wS2CO6R7odY1QcSAoA+NCp0uVYjyUB6xdXDMnoa8tmhNggoyHs23gpO4KVQmPt/zFNL8em0aspUgY+5xC8abLu9TxnaRnXs0yBXXnlXU3RnF1dEDb7ACPtaYrGfQSbtf32mq/GY45sm7yQE7Im69zGqpJwZoj92GZIYH6XeYUCj+gSMpvZ5QS10O3jMaI0F4AAFbOPBZ15u2dC7R+JwLv5x/X9rPbv960Jeswqn23y6udNe4AN2AX13AZp8/EheKKIJri5bykwDguQRkJuMO/mK8afuDvc9QcaCYLFEIkjSMUOuXAkuv91958Rg3md1jEupsjux8UCdMul5yP3KOWzDR3Lew7WwMJqKX/s5N5YGH8MbXd8GvkDIj4EUoq/FY3oKH9z7fJ8jQDz5bnnMcScXoQ+RLBxEqk40KwCLcbbtknCvxxixJD0tvMOexZIYSSfcclXEIT1+7cX1d+3BOAFplIh5A8a5bQstfjmqw7jxDoB8Y+Sl7lnqtPXoko5A2OqRLlL6TJZZ8S6aXe1znnqk9gTcoit24W1cFlawA2wQDJBU5UcE3EKUDIteUtGgPieXb1tYZh5SjQ5z/s5SRGO9AUcWK8u2WuLldgL2odJqfcNQpd+QlraGrn1ffT/KcLaX3Ph9wUKBlFvAQD/3WuQJWkjbWBKHKDmhL1Nm4PWC7P3SdmpJEkG8nNjSUFZVD0/Tiz4Y/L2i94+s5nVsZfhtWITXQR6bkbucHOngcoQtifhPuWeh/n/DY+NK/lmQCkNeovygtkTBIH0ajFy3sxw8+jqKTlpGKe0/Y32+OLNudv34MMl1QtGGt9CiywGkVSjB81Ow94uOWfgpNOp00bdgFMzaYcWoeOD3vQ3Gcru5o7xsvg4mKFs0rNsNUStOTh8X8GC9yYoVv1HpDbbZzKcFsriy0W2w0DNBaLarhJ6C0VC0eVJ0KCae3wwyLMg0xVephjwGXPHBa1qZiMReAWjk1+gZlQ/8Fyij8gngO4TLcMCtPs//q/PaTAky0BucfXFSh1n20xd/mMJyBbH0OsULI7w3KwcubCa8yNZQZggowkKMOM0jQhAALS//Z6/D98br33RP8Sqk337l7RA9v/oYll/ccph//yUBm3AO1roU7VblmfvihzLt6wTv5DiDpKjzMR2cLrFx6+Qpx2n6MLnDdyrdXOxncJMwylF1HB6LaH0pbwUUV66Mua8RnhN3V3VPNtBS/rHp8eZKVXISPOw5hY5/rMSkcdrJKcHmiVpasNSBvW08YrutPiE5nySwX0qaloDyUlgJiPPfj8+3ao5Z9RiJDEVnBaB4khm0n1Yj6I1+qTyjzR2mU/QXHBFHSuZQEYhGZcx2uXox20VWbYE65aDw1PrHOLter82wIRHYo1UDzRAf6DfwW9747uNeQNqvL+cGAi2euJ9Dnj2QoLAlyeYUgwP3tckWHMBYXY2p1vYq+3M631rpDA34bAKqXN5Qm5eZmCAHWfuauMaaJsNguzdEgoAuA+s7LD2NzYDf8zYjOLbAuXnNa0nRIwYNfnyJEmlzagNdek6dQeEEaLj+bLkhEnMWBCp7mMTVW4bYL4ZbFGjcS/xNyahxVL305TmYrbNulvLRbf5RNyEbRX3SvwMnLmDMZdUDqXBBTi1k/LpMT7FIZ6s0r7KG+izoKS5kotJscgosSSr5LuJWf5OAuoUVO7nB/tv/DhqkjaEk7IKSyjvhYoLjEscM70zsTpLLesj9zCcP9gWHOD1/82KsbMT3FEFl1H0QoHrZs9ten/9AIh0qEhefgdOXx7BXHcKYLQvif3D4B/pH1D/4xjbq05nVYAB/soAkRC0EaYT/nVFbCT7fhvcwJhTq1Suu+KG9qaxFYMXmyHYHpYspD95NrVaJ4lszh0NyrfsRqU0EvOA9RuksEZEVqf/Czk26r1K6nMIfuQNIzfBWtwED/+qfSXzSfDhUr4fmiHaOMRBD2+LRoFh+INEO8yRTynkUicZxCX9WWoLUz+0DLIedcKH8xBH9adZMe6kDrrX48l04DjXWlKv/YuA1OQ/Is/fS/T5haoDa5IUdy/56SFi984Rqsy8U5F+RTvvHUGKXz3/+r8gACQiAAA","data:image/webp;base64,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","data:image/webp;base64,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","data:image/png;base64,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","data:image/webp;base64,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","data:image/webp;base64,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"];

;
const blindThumb={"4":"data:image/webp;base64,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","5":"data:image/webp;base64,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","6":"data:image/webp;base64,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","7":"data:image/webp;base64,UklGRtQiAABXRUJQVlA4WAoAAAAwAAAAvwAAdwAASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZBTFBIuQEAAA2QRFvbsS3nzrZt27Zt2zWybdv1zbJt27Zt2z3D/1vv9zx3roiYAP77/99sz0Z1VtioVlhaDYe/sECug6g+/FN0fyQNqq8zD9UnvoHurwuuNmKFgb1xt2DBfHtxthFs+BhnGxEsuLQazjbBsGCd+TjbiBD0j54L8RKHC37Me9xjcjo1zjaCH5dXw+Pdh+JsI0LQH8TF43Fv4XDBjyne4u3Qj9Dl8B54fHoTVHk4Fx4vtBNdxsTzO1FljaWofmEdVP8xGqo3aW+g+hE9UP2dJKj+czR0386H6vcURPWvI6P78rtRva8lVhSH/TG3QjRnhZ1hhZAvcXgbCwQ7lwxnG8GCvQfgbCNC4Me/icOFwA/9BN37GqD64ltQfZTnONuIFbZlxd2CBTuOQfUJb+FsI1a4GhJ3Cxb0NcfZRrBgppM424gQ+MFe4nDBgtsK42wjWLDMOhwuBH70x+j+Qgx0b/hzZQHlra2A6h/ERffJ36H6UV1R/dEcqN7EQvcN5qH6FVVR/eeoqN7kOonqJ7ZH9c9io/rP8b6h+k6TUP3JrKj+bTR0X30jqp/dCBvO/eysNHmxYwOcfYHvcQBWUDggJB8AAFBdAJ0BKsAAeAA+HQqDQaEGaxAEAHEoA1uFBfrvZTdS7d8wHybcx9wft/v5+QG8qFZ7lP3H3M/O//MeoT+0+oJ+lX91+4D54/8H1E/2T/K/8z2C/yX+tf9n/Ae9V/y/9j/jvcT/f/UA/rP9a9Jn2A/1r9gD9X/Tf/aL4L/7t/yv23+Ar9eP/J+f/yAf//2wv4BwgH8A7U/8F4K/i/yn9y/sf7Zf3r19ce/UXqQfJftt+j/s37s+nH+g/tv42egv5F+bf5L8x/7h8gX4z/L/8T/Yf3S9vP27/YdoVmv9I/13qC+o/yr/K/2//Bf8L+++jn/qegH1r9gD+Zf1L/memX+e/63ib/U/89+2HwBf0P+6f9f7pvpF/bP+J/jP9T/5v9d7Jvy/+y/8T++f6P/4f5r7BP5N/P/9X/cf8l/7v8t/////9wv/x9vf7O//D3R/1+/7v5/tgJFs3wPO+2B5BTyDw/hyMS3m8MNvrG1oMItXTpPfkhWaGKaGSzacPgNzG2AnYz0EX2+L7MOZpGZfjElvp+Xfa2fXCkfSev5r1/iXicWVntA7Otim5QfXs7ACEzNcEhh0co/QfMbuOyMq/06HoTrVIPxKR+j7cSYn590tvYWGRG4bLbiNa9731/LbVfd8mtTkxW47UgOG9dI6PJB/R1kN/3YysBcCwk5+eE4VtfHz+6osD2vv+x/mKaVbsxP+/25S8+WjyO0Q/Zuvmonmn3NdLhB/4/YumR8Rstx/Ssc/ahWu3YJLUJ4caQ5dUOkteBj7B3qWSLmZeflmYr1Rb1GPfmKC2rfP1/ppNF37Fqcf8HK6kFgrZuZ6fiEs0qn0rRbdHyCk3cedwU4tyQC4k2z3qV3/nc68uzTmXoRIPuqPr8ZFkACmL030K6qN1PUe+dQBmnwmfnv7EBasaPpqmApGpx0QsQxqAdMGv5/bwn68s6Sytmnom2r3zXkSaRd2ZG32sqaTM6EpUt7aq6BjmZyZXuPJqfgSe/wD9YadJFgAAP7/uv9AAAABD//HwHuU1jilaZPFM18HWjN+oZmUAOnKDB8QxyQ4f+92Q/N1AsW8YAkP9TbPD3gGdRW1XdOrt+6hWUUTT31TK+MWdqzLddRDWzMLFpyqwFLmnGOWhCdpNF6de88F0ki8wc0h817RYD3/H0jsJy7POKVC7zoI8hHJuES6OYwJwvkILc9Is10KDsGHa58eeK7MbBbDXh5L42Fyvn2BxwejTXpxH8ZGTCYcMcVhupepNf6tkklzIQ9Z2NQRSTgfBuTRQkxFOZTF4TI/AZdMcqch2MclyrzRWauvNRMbcH5dZ6yVGmZ14OJ2H15ysy0vUHJh18nW1h3ToL4+ZY+IMcHaaABPs0n9LBVbo7BHTgVul/mxQ2FR3DqcUH+JJfAMj8UtPZSwa0McM49yB9k/n5mEncCUgUXaDuOseNsp++cyQ/EU2j4jcAKkdBMcoFKJgPF5JeQOA2cW6jCZcve2xf46LCUN1GNX2pjoacASJc13VhA69BTdxrnZMempapGoq//hWvhWC6LRSMdj8Sxsj4zmZFVbrBmWST79gk5mUjch8V6X6s/h/nBg/7ryTXVpntgHJ6NXHyqE02PvvEwrHS89NLGZ0hyrufwpV/3EXczGGx9WKj11+puHOrsgqoohNYeiQZIko9yHn2LlMlgA4PQOHnZpXP1JOg73L1QxVufghb/sKNsq9XZ00FAyUHoCqe+CVxLL+oe5sjgk9I5LYEaJx0mj3LtNKlO5bY9d05Dgz2dm36u6Tbtn4xBHR0NOj3XsmDJkTZJE9qU7X0Wlp/w29xn8FRJFOK827k0qcqbFrYFM0cFdBIA10MK4DuIHms/ZWGV1G9zSUSDdi6cA46c/wQe1ZhoXDOMDG0gBfcrbzrZaF3X4ZVynLjgXuaNMM3dKD+F1zJy/CuGNDnPP+4zzOlPuef8uTiKsr0pb2CDzjCdi/ba7QfOf+ljtNoCE9gmdD5VJeFeCDnsHqjOzxyo1B2lBIws1qFl/8k7pSU6Lr/iLJjKWCn0Vw266FrdGwPHJc65VgrfFGnZIgEhar7LgaO1mVYNhX1n3HLftccDqxHBkP2RN/tcL0ZgY5Et7/h3EdLzWP8KHGOW0cOzupoZ+IriV847bveoBSORRjOQ/KnoqSReG6hh9KzcHcOsPwJkDQ91L/323SiD0FMksXKrxVr64rr+g+eoPBrPdao3c4TnVsWnUvQgo9azpi8XoV47qtErSLvSNUFaZPcrB43HtivldVuatZq4Wdll3PpMiTBORaetUgtk/5E+VV3xShzy7o7Nsm4ARV7z/icPVDnRwDHkgY2SgVHCvcDKd/NCOE05nTfdcS6plB5BMxr5TzwblvmSBeWb5RxJEachM9qa3dskReKNILBsKfPkFrF3bsE1+TKR2LTFGkUjFn8QMcSKTfqdqtM8i93nM2hOYAS7rNrTGr7KD6n4/NdL21mtc3sLnPmrSfX6a4iMmGkmw2Mg42Loyw03CRH5IULkfJ0Phj1F1qufvpITCnOT6N/+GTgRIobmIXoCMgi9ms8UIMBnOnP17UGiPMPWTjfFsmmVxJaGazayyXbNa00q3XhYjcHujGhOxgDoeqM69F0Eqjaqh0VxY9vF+JgL+BNcUTxuTqfTsqZPepPK5zmbjy21Heu/LmLfJmEzNlcubU4FSmLVHn41q5l1p4uc4e6AajjrlwsCKU/QakdQvgTVWhk79Po0txF1rLOZ2Q+9eefEUhDZS0fwbP752KvPcUn4haPlORhjvn+H6s1jDQz80pO1L52KurTbu82fQuZF8/D2F4PUgxZmTZGRMD/YMHDMGBGUSf/dWpDCy+BI7K0k8RSEMi+CfJa2RnaPmVFPsueSr7MbIplHI8ATnzNptYnqJ+dftQuk+Xq2O7aOy4rwJ7bki8BWR9nM6Erm0AImDvNy1Nz/F+Yi6SGyXCQgqW8mh/wcv5ZvEnw+Gg64BJLrhdH6X7xAD1lSM6fFWuDThT/8YZ02Szz59dr1kJWI0ysc6TQ/x1plzlTJSqj+BEqIv3gThDDFS7rRxxYbLcA8zm8IjYOsmUzfYy53onog5m+QbhLkx+P5MM65QsCTrwF0HNKUJ1o7pZpkllYKNBNJ3PnMBGnRniIkuH8/5Pqzo9aEalIJSvcjpJi//nH9Dfk8/DhxJi3hoHKcts11eeo/byn/M94me+0D2Szynn708Xn5bFbPkMb1kTAl35vqNP3mF4AVEavgc3EvdjPIm0PxTJp8JGyWYBUnyKxrXl93UOWdlj0TTuOF5PZ0Jl3bwkdqsnWgEmpYEFKxFZOEdc+yWhIpVeVVHy0geD1Ue6LlfbAzcjZ5JWAi1iYv5DCLokFj5lBzMiKfnSqMNsVeU9NKXsMxRpBCaOWHZU3ujZxXw+6IyxqZB9BEXYI33auf1zD4j3jhVVHRrq+/pROvI8InU+9K1B1ANjWIDW8UJqfwUTE717aGc+1sKZdnP+f/D24gfyKzuj0RkP80L6pRJb5XAjzbYQu0D3zPGSQ+iH3342VpB2cDfT59+DH7tTxkTXTXgwNPrJfcOf8kPyRq1POxUf0WpqJdPrlDi6oz7TI60/LJOhlyTbO6wfkBmrnxvqfss9tPmYAbWvUG4L6c+1nMJixNP8orw3agaNDgU28qxZelghyCZU6MEzVomdKU8HTjv0UmbtWvieksPY652DcRx9GBoiBfXjcPRVfvl4EhNAVYSOHeuDZc78A4vlKrxPrqsu7DmYa/guUf7TbBoKxRTJQsBakE7Xf0PQT36yzu9Ci7qio5JNShksOh5KXMgm0PHYuWuTWY3/jUT+8g+/JBM3W+Qrzre3vRhvdgApEFwxKK3cUWMWCG0V4KGHx+jrKVTO0oJK53/Q5XLQFYcMtv1prxCixI3RdPmgtEDP9Boa54J1oASf9kSph6EAk0qEVC48+/DWu5nm6rl5nyNQzPoe9BP120zemuf+p8pGdb0qvYvtmYHjCCzNIL5kPSWWPGWBxDnkuSsYciioAuFJSFv+tHaXYOUcErNHg+ngdwvBNDhq3O0fxsXccqQfCl8d5yvH9CyOfh+KVojnw3PyusOqb0FK1XJtloNsdE4pchQCC4TzzpIfOR9M/pD2652gEFt0y5Ml5nVh4MqcTaBbwYotTuyUrlHlqyKsET//N6YkovCiS3ne5CmM1wH3Qow1Jirgaltdn5inC7PEVi0E4DxerHPFbdWRBeqv00vRA5UxoRjKADWH52+GuhZOYPcZQZLLjzTf6f3OD00O0jdT3yufPuGhf52NgRfMYHg477v4XqoQS1xlcQRbNjGgx5zOo6RDGUfmJGEm27UQcMgy1Q7Ab/MDc/1mDJVo5/OzWW0n4GCunbF1HOogheZdLuoPdnt8pJv0DorrB2AlI4DdayXy/ootL4rvAqwa5eijuGYJYn9ZTFd8NQmZrEbIMgFpLXZfetg1D6H8uk49p+sBBa3Yi+ZGk3ZTx2PSu/a8k9Uk4eub5tNt+M8rvyXw/Nq1nYLg2b2IZiGhmCU4OO9FnkF+/zPwMLXjnIgKDVKh3FOxMqgS1n1HxylC+fwFNWsGD9tOW5XjyPtJqza6lzcMrHaOwDVPhdq/NwR2wOcybv7ngROLNr6MK2hpZ7zGnFDInD4vNCJHroiSrwmHg2UUwcJNhzTyz7nttLpWdh5RnUowJalsEq6M3n4pDlYyE4wQbrMxJfGZcquY0qLPgqNJVudvv1bJ4pHoaWt7AGoXm98SSjqTyu0Zk+RYYwdoNbQNEW01VB6C7pmhBnbek9EL9z2wDZG9z9MtoaSI5VBU0MM+fgwTKpv8WLciuCR/CFdods53Mq5+A3Pb3t7cfAT9zj1AaH1S2q83BeDFpgohCdmeKrQSlzNgrzI60iG5ad3UPLHIufVy8glSATUnL9RiNI0JkNei06wBl+3uA7nK7DvYtXJ3MXjuncnA1tVnpQrNOlwqpuTw7N0RaPmMgi38kxmMv/bVADD1tguYigYa7Ef40pNC6EmJz8VXnN88jj43rE6ORYkjo41wiy4Zb78BdKDMcGbaOIxbRBOXEORvqKnVO3FhzC7YfwIr1vv6KtV/Yq5P3X6gCc+IG/xObSMsxgj9dRujkzZ/4v+EWB/rkQ9d82chb7WGtHkItipgb+pnQ6BsVgTHg/8P4bau5HdRwwmnsPZvCytEgxOv+TXfZ0MIlbzlP///5BQuA5xVmw4f2HtXh5QBk/ckrKDCZBbIQGm9NBU8+vQDu8kFjB7dEG2KxjzAUgP/KGdcCDoIYTVdqocq8JPTS83EK/VnI9M4ww7agmQs8QzI5wmLoRIHbloYKD/OVR1TUXLD+O6sIrixObj/eJYdw6F784Rv+dX3yNMkWDOQoUqsSzibf0joqAzKoTn+2eq7Und4fxP8hCpL7mn+UNYuJj+TpWq+5oyNCy4GXPUxgpq9Vz6wSiSf4daIEIMZVUCNU6o10fZJJ0l2QlWmGnnj9X4a7wxP+hqsfMFHrUGbloxC60HpUEhIlb/EPpBtnCKSjpfA0pxskftemCsN480ewMu67pIYDYErJ0QnY7I3aFzOJzYUoaUPB5RY92LBVG4qdJdHwhpIkAXqMaTw489trkmibOIjGqh28wYNBoev0TeiwtRMyGdUXr15DIFdSKc2WQDqYdL7GbKb19h2D8q8urF/o/FefWWAM/ASKR6nhRBWY99MgfJDQ1pktZ2V3IpX5r73aXGI1f5X8y1m6RF0y3MIsITlHq+9oMG0Y8T5ZFQH6kLwjUrBCTVZvH8uIUR+RMZE3EEZw1E7W2Co9LIGPJsEnpe0RQtTkIyRgGY/KYAR4rmXyVh2BhsD34RR7hlG18+bDZnnRBopMyzwk/Y5BwaMZW08elApQzcjMcNaLcBPE/FN5JogVA70+H3dzSKzDC6Ycz7DV1wEN2wv+2x6MW4YB0S8gQ+smpGiBEYkSmWDuWaZbsYrrj0lM6knS7rYvo34r2f6P768836dCzAWf7M+ukuzf/kLvTrAgfPyFPhr/1cSCCSBsiupQRUr9yHAZfW0OZ4fpgi46SYS8nZIpSeBoYYB2ZmCC7bxsxymdYDO37I5HBS0KyUNycYZAkoNOy9gRySLzH7H35d4PRzJNg3O5qfMOo38Hrsv5N2eofx9VrP/ijR9yoHNww2U8jQQMH1Ku2BAhE0tG5ykwAiVorHfv43WgOaesg8lwya9N/KYUYKzIurDSrEq5lqNZa4qVUTAG34NTLqIeCf7XQ4ZcPMmR9/wDU/3UB3E5/3EBd08MnjhUK5f/c0EsD55w9A9s/qKRoh6aq1C8k6Qnm3FUiEDMCIR/5xcE0U7WIiQbjbBnQyVMF4PQy9V64nzeyOgUh+GZa3ZXEbJzT2Y/cMuA2lAx7rGZ2/XQe+kkV6vIwoN7I/oSU7meJSitJLkQlsfWrNBzXG143lgU08D6dG9baJsavt9T8iMSWeQKh8tqOB/gtFKfp2GmoJ7bz4kQu3eUsIQ9KfyuzViR5spUumDGL+rIPHfq3R+4aHv19K08GVSJzc6fXcsHM/UjIktei8DN7naXDaSSght65AIqmWFTAW8vANCrqZtJirb51i+u5aUp/ZXb00gZzwJtIiLAmZrdjvm+c1Ibj5+eax6Nz/5AB27KJeH64FOmQ0Fcsdlr4A1AOH5474unbBBlOTIcxAxi6gWC/p+3JvIbGlLfU4wYjh4NOTi3ADWF0nayE2IoLAJe65CaZagJecckQfBZsmxxv5s0i0+hp4p43ny6Kl+wzbDv2c5RNdak+U9hRSUF/8C0DVZ74OjLh+O3uhNo1pmG751PejOBDR0m60eb/WFk0OpOSXfKLqpYwuR8z5vb8sJz0/DiXMQSDkyVprsuZsLuM0naXrE3dqVAhykDazUIAS55fbwL4gSLWCVg/I+OEXLQgoLVN0GEwE6wB5GeEXIcEXjvO5UbZqkcr4cX7B712ouZQ5BtyJgzXk4sYXITUTlpI7brxFxWTPOyvYkFUH3BnH7mRuXEiQLAa7c+cYToMou8Z+XNQWWlhk+uxc3rxO38BKin8oS1A4+5M69v3BEdQeYuD0vkVZKjNWGUY9kkCN4fK+55/ZSoEF2SGpKU7Lb7g5N0gGqQVFWupERD43JycCnzGkui6nuLWEkiYsouaqUBZhP0VVi6bEHQ1BAWYxKGQNPzuQ2HvXboosaBgo9DEuvptqcEAhhl5mVSU3HzsBmFxfQp1r9COU55j/vjw7f5VU0KQoa/WZWFji8kxPkBcnWfYCKpRbAnRr+vSiFbGlvD7sLfY1qbt1ZyZYFL9N3nO6C8Vbn7rTJyjFxq+gKRQAtYW/FDzs/EjI3ptX5MLWGp6KebaRu3nXarCgivCyG2jRcNB4g2eVCMnyK5KwCMX5CiqLF6NRymKRJYzK8jw0+gletzWvMgsBeeXSlUpMrPdi+fK1MpdJF29YdssP+LyqMzcx4/ioRCIraMIcyhuseoUSWF4NF5JSwv7YwmjCWteOWxX0M9HbbuyqSoAtLGkWLLZsgTDLfOZqxCvJKq36kNicg2iybhz7XSfzUAKNQYa1VIrhQYUcjhESL5IIgQgdQG7qY78g9w54Gm5do8mbWalVzb5pMJlho5xTNDw4xDde/btauBNWXQwDgyq+hACh/bTxXGpq1iycDVXRBUAjh7UiVje8IkLIJWTYrMsRA3Y19Ok8OLCBr2f8Jqae6BbiM0vh4PLPTdJ2EVPjUv4sh1W+V3zCAptguAQmjlMblYKfIJvejdP2xHxQ1686WIBuG2I9E7OFNNu3GegqwvWvfbXOcHdntnK/6Ix2L3eOXBFd2WnX9WIEK9jsAFXN3bwziPZimciWZg+fGnuF/mgrw3WsC1fj2ZtqZO1BOvoylel79qVSOgXPSYreQQqOBYgUkDd2A+lWT5lY0HmmirpavN38SFiUldVIvmfp1/LcljHrD0Z5CIFbuH4wkA7rq1As3ue2dtez8GwtVqNnvRJhR5QqiOE/VwCt6fg6/yfdpWt9Jcyyx8YcKRBTpF6OhnMHPvW2ZXmpBsxkycFLJ6yS9VC8A8onw53u2hRfK1gfLAhBj0n+/B68EQJRDMk2tvhRFZXFCOlMAFGjqHBj11F8sxG5HJHLTyslQYzHwrKpkb/jSTokplYlXlH7C/86MEg0S3DPJg+hkMRLF17iDh5Ss73H7jyJp/X9mw2zLoXpyoox2pS74XqsBojb7NjbRYZ40fqjSfojKAxDwgh+fjh/Qn23JRHXIELWhoiUbLcR3OXZBTu+EQwCCCURTo0JrVVtgT/WK71jss7fIsweanG/ejDPWTgz7JPaoElL53AbK5nea+1LAf8iaPYcNNz518psyyJ9yyXIXtiDHyXGGKvoKPb3nE3KRktRbI5vvK+v0IUgMOOgFsR4M/aukzsZO0gT0QQPJiT9UFAtVVTDqPFKTfLA1GH80SwPQ1Vk1sVpLTuwxoF1lHe9dcdaEN8ir6bOTmf6BdGMztoQpNOU9Ki3M9rxTXz+LPPjvGIUFhB2aaa0LmQpRjlNFCshbuNhRy8ks/ur4WfF23BRmxoxZ054im285AeJ5GQMMmvn20z6jVlVkpczTuZnbsyn+jn4ty8RZJhj/0c3X64VIjzL5h8zcIHp64pPiSXXBJI17I6/G+qMGXevZ2nkb9vaj1bUgEwwJ/4tk+GQ0PMXyYS7YU56mIOmrVw1eazXNcsPBiFAUNaUdEK+LrF11hhodVusXvw0PNuY/mfpOA0SVY9xvxZPfIv3b4rh2SUj4jT9jCJwSLx9gKncCFaCTjLjj/yTMl0Cnl+xAw/KTkQEWBEo1KTm8zSvwVLjZZWyQo90wTNstcFiJStKOLBaJmnQ9b4/0iwI5lS/SQHObvSdfVvQhnbojLn/ES6yujDLgYw4g2gpqWC4XNswzvKGDZKYh8sK9OkcLVe1S9VXD46D2iKgeZDgHPbL+SjqyWyuU0lg7wd9ZR2Tg1CpFqWYSgKBIufV9Tugv5NRkTkavkRGDz2p2B02cXrCtOZmqSBwvW14JWnl32AO0vlROA0X4D9muCmcCU6PnNZ/uz/ulkeWdbDpgXPiWkXhUCGs3FwLHZfN/sa8diqe/EcnMZOCB7UvrqINsQuwpJWjmTwbwTN8TCnYdvmnQN/h0dYBEiAbykcF4OFnt4oBpvzZiZXswjjJio84o1JojC4Z0BLVtbJiYhz/Vb/2RwKHhKhC76aFbfFt88EgVIwn72FvMNn7lIBg3ssncdORQmsp8tq1xz1AmgV69hgLc2Bhym6WexeG367OjnuZU5W9wr5flVvvzvGixmsvPelwtdzvfEXRup3lO1KW1RR/qr1XBcKHeVyVKmxiTrJtIMtvclnzaloITTtzYMgs4wlt89lNQl2V1P+jkVSVJukZ+SjJWX53gSbdaz/oCAsamQ58TmqaduFy8HMrjmh7+zk/gfs5p9dMHTfNIKMmqfoZpxP3Tc9Po0/GqlgKpTrjcfVnZQc6fDN5E43CqJ2NgDV3mBEOGTVeEg5X23XmUAYP3BiK+43PKb5sJ6tIUn4Upqxf64HLjmJcFTggazZvYou4s1nXoav9orkSPXRd2pkuPCtAgGoLfH6tE1cLNkzLMOAqWwA2chl5YzuF1CKBv637wWpQrGW2j8j8ftf+7VvE6I0/J5SGSzR5IJqPNLB8lDMX/6vmsYII0IdrpcNSaUjIL53VaYcK6GKUYy3d73ArP4v3avhB31M+QY2XF55rM1cBsPge/7IYQqonmOAN7ShnJCptNyqN3SBBCXdB/m0zsDJU9ibSyZI1bd37k4c5MxPIZdtsdgA8hmyD6ZY4a9VJtlcwZ7D3X9ZtNgmTrAJY6hRkOBibNl+oW/HMwk6s0e+B0cNDAYUbDGNYT+cDTMoDP+1aAB1rq5IHA9WVUv5AxAR80sOfBJN/N/M7Lr8QCfC1P6GUWk4kfeGCGgQ3GcXgIkd4mbk2uSjytqZef0GUD0ip4ykVlhSTTlPUnrHGys0UwFV8i/S8Y92UHMOkmfAuA3BeSmkLJdh+C7buruClpXnPD+9XsiM+WUF3UZivbBvJ0xYxuPBPS38P2wnKv6jpA7CEADuhqzjQTAPmz70PEgdGFAOcArCabw6th5MV+rpILQPZQo95l0PD18Z1SRLPSR/3ZAhzpsQcKrFbMsXwiKS3Ekxp+AZMV13qtWVoUrsRfAPev8s6Jl5gucRTaBeBgLdNw2syAuTzQybAE8UfnAF643hbPjFkmlTN8F7K9puYUqNIrNmyD8j4AxjMIq6QY44l0E3y3qazOHiaI+wnmkdNY7703ryArzEbl+RYgChYIS4/51MfS7qqsUkxHNZdNHc97XxeZT3H2wauYFF16I8ZOaZwZwwmjXLd4MuwZlQvAQZFcAwcr31eCgyaM+QykF74Fs7AASvbFZ1bAKQ9i1BPaACYFRf2Trb+ohthpgVUai9rtiro53Tmr5Edhh9mMcsK1RM6mLR/8/AEAA6Au1N6RCGjmu3H0B6uRJXpDPqsmHW+F4ntYJqiVOZT/Si/q1ytZjYsz/NNDk4M98RDGreBS8uvCRTodsOmgoqnQoehEdb5QOdI+rTPuM6tjLWBxib7s6LQOqAU3ohWdcLYrr4XVPA9mcABkkX3/9tf16zMWgAAAAA="};

;
const icons={
lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM7 10V7a5 5 0 1 1 10 0v3M12 14v3',
book:'M2.5 5Q7 3 12 6Q17 3 21.5 5V20Q17 18 12 21Q7 18 2.5 20ZM12 6V21',
note:'M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1M3 8h4M3 12h4M3 16h4M11 8h5M11 12h4',
flask:'M8 3H16M10 3V10L4 19Q3 21 5 21H19Q21 21 20 19L14 10V3M7 15H17',
sliders:'M3 6H6M10 6H21M3 12H14M18 12H21M3 18H8M12 18H21M6 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M14 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M8 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
zoom:'M3 9V4h5M16 4h5v5M3 15v5h5M16 20h5v-5',small:'M3 9h6V3M15 3v6h6M3 15h6v6M15 21v-6h6',
play:'M7 4 L20 12 L7 20 Z',pause:'M7 5h3v14H7ZM15 5h3v14h-3Z',reset:'M4 11a8 8 0 1 1 2 7M4 5v6h6',
back:'M6 5v14M18 5 9 12l9 7Z',forward:'M18 5v14M6 5l9 7-9 7Z',
next:'M4 12H20M14 6l6 6-6 6',close:'M6 6l12 12M18 6 6 18',check:'M4 13l5 5L20 6',compare:'M3 5h7v14H3ZM14 5h7v14h-7Z',
light:'M9 17v-1C2 11 6 3 12 3s10 8 3 13v1ZM10 21h4',
pointer:'M9 12V5a1.8 1.8 0 0 1 3.6 0V11M12.6 10q1-3 3.4-.5q2-1 3 1q3 0 2 4l-2 6H10l-6-8q-.5-2 2-2L9 14M3 7Q3 3 6 2',
save:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',info:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M12 11v5M12 7v.25',
rotate:'M6 7c7-3 16 1 16 5s-10 8-18 3M7 11 2 15l5 5M12 3v18',
pen:'M5 15 17 3l4 4-12 12-6 2Z M14 6l4 4'
};
function icon(k,size=19){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}

;
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const canvas=$('#view'),g=canvas.getContext('2d'),dlog=$('#dialog');
let n=1,c=1,p=0,trial=false,guess=-1,started=false,done=false,playing=false,theta=0,drag=null,notes=[],current=null,segment=-1,prev=0,anim=0,comp=0,insist=false;
const pad=i=>('0'+i).slice(-2),colors=['#da2756','#5541d4','#008b78','#c4560d'];
const set=(q,s)=>$(q).innerHTML=s;
const elbtn=(ident,k,t,klass='secondary',disabled=false)=>'<button class="'+klass+'" id="'+ident+'" '+(disabled?'disabled':'')+'>'+icon(k,18)+t+'</button>';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function act(sel,f){let t=$(sel);if(t)t.onclick=f}
const pressed=(e,v)=>e.setAttribute('aria-pressed',v?'true':'false');

;
const paths={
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
const frogIcon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[n]+'</svg>';
$$('[data-i]').forEach(el=>el.outerHTML=frogIcon(el.dataset.i));

;
function block(){return trial&&!started}
function allowed(){return !block()||guess>=0}

;
function tips(i,j,k){
const t=[null,
['一部の細胞だけを染め、発生が進んだあとも同じ色の印を追います。','寒天片が触れた場所と、印の位置を確かめましょう。','左の小図は染色直後の胚です。赤い矢印を手がかりに、白い輪の位置の変化を追いましょう。'],
['一つの細胞に印をつけ、分裂してできた子孫を追います。','隣の割球まで色が広がっていないか注目しましょう。','赤い矢印は細胞の移動方向です。左の小図で標識した割球の子孫を、同じ色で示します。'],
['移植する領域をそろえ、発生段階だけを変えます。','移植片はどちらの胚から来たのか、枠の色を確認します。','新しい場所と元の場所のどちらに対応する形になるでしょうか。'],
['単独、接着、仕切りを挟む条件で、組織の変化を比べます。','青い部分と黄色い部分を分けて追います。','赤い細胞が現れるかを観察しましょう。'],
['原口背唇を移した胚と、予定表皮域を移した胚を比べます。','組織の色は細胞の由来を表します。','胴部を輪切りにすると、どちらの胚に由来する組織かがわかります。'],
['眼胞の有無と、眼胞に接する表皮の場所を変えて比べます。','操作後の眼胞と表皮の位置を確認しましょう。','水色の表皮と紫色の眼胞の境目に注目します。'],
['真皮の条件をそろえ、日齢の異なる表皮を組み合わせます。','上に重ねた表皮の採取部位と日齢を確認します。','培養して表皮の変化を観察します。']
];return t[i][k]
}

;
function seen(){return [...new Set(notes.filter(r=>r.n===n).map(r=>r.c))]}

;
function modal(title,html,wide=false){
stop();auto(false);sync(true);$('#dTitle').textContent=title;set('#dBody',html);dlog.className=wide?'compare':'';dlog.showModal();dlog.scrollTop=0
}
dlog.onclose=()=>{cancelAnimationFrame(comp);comp=0};
dlog.onclick=e=>{let r=dlog.getBoundingClientRect();if(e.target===dlog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dlog.close()}
function compareView(){
let d=ex[n],pool=trial?seen():d.choices.map((_,i)=>i);if(pool.length<2)return;
let first=pool.includes(c)?c:pool[0],second=pool.includes(d.pair[first])?d.pair[first]:pool.find(k=>k!==first);
let fixed=[first,second],pos=3,last=0;
modal('条件を並べて比較　｜　'+d.short,
'<div class="twins">'+fixed.map((v,i)=>'<section class="twin"><select aria-label="比較条件'+(i+1)+'">'+pool.map(j=>'<option value="'+j+'" '+(v===j?'selected':'')+'>'+d.choices[j]+'</option>').join('')+'</select><canvas width="1170" height="650"></canvas><p></p></section>').join('')+'</div><div class="cpControl"><button class="play" aria-label="同期再生" id="cpPlay">'+icon('play',20)+'</button><span id="cpStep"></span><input id="cpRange" type="range" min="0" max="300" value="300" aria-label="比較する場面"><button class="btn" id="cpEnd">結果</button></div><div class="concept"><strong>'+icon('light',16)+'考えてみよう</strong>'+d.think+'</div>',true);
let views=$$('.twin');
function redraw(){
let k=pos===3?3:pos>=1.65?2:pos>=.43?1:0;
views.forEach((el,i)=>{let cn=el.querySelector('canvas'),ct=cn.getContext('2d');ct.clearRect(0,0,1170,650);ct.save();ct.scale(1.3,1.3);window['draw'+n](ct,pos,fixed[i],{angle:0,x:null,y:null});ct.restore();
el.querySelector('p').textContent=narrative(n,fixed[i],k)});
$('#cpRange').value=pos*100;$('#cpStep').textContent=d.steps[k]
}
function pause(){cancelAnimationFrame(comp);comp=0;set('#cpPlay',icon('play',20));$('#cpPlay').setAttribute('aria-label','同期再生')}
function frame(t){pos=Math.min(3,pos+(Math.min(t-last,90)/5100)*Number($('#rate').value));last=t;redraw();if(pos<3&&dlog.open)comp=requestAnimationFrame(frame);else pause()}
views.forEach((el,i)=>el.querySelector('select').onchange=e=>{let val=+e.target.value;if(fixed[1-i]===val){fixed[1-i]=fixed[i];views[1-i].querySelector('select').value=fixed[i]}fixed[i]=val;redraw()});
$('#cpPlay').onclick=()=>{if(comp)pause();else{if(pos>=3)pos=0;last=performance.now();comp=requestAnimationFrame(frame);set('#cpPlay',icon('pause',19));$('#cpPlay').setAttribute('aria-label','一時停止')}};
$('#cpRange').oninput=e=>{pause();pos=e.target.value/100;redraw()};
$('#cpEnd').onclick=()=>{pause();pos=3;redraw()};redraw()
}
function notebook(){
modal('実験ノート　'+notes.length+'件',notes.length?
'<div class="row"><p class="subtle">記録はこの画面を閉じると消えます。<br>残す場合はテキストで保存できます。</p><button class="btn" id="save">'+icon('save',17)+'保存</button></div>'+
notes.map((a,i)=>{let d=ex[a.n];return '<div class="note"><h3>'+pad(a.n)+'　'+d.title+'</h3><strong>'+d.choices[a.c]+'</strong><p>予想　'+d.answers[a.guess]+'</p><p>結果　'+d.results[a.c]+'</p><p class="subtle">'+d.think+'</p><textarea data-record="'+i+'" rows="2" maxlength="1800" aria-label="考察'+(i+1)+'" placeholder="観察したこと・考察">'+esc(a.memo)+'</textarea></div>'}).join(''):
'<p class="text">実験モードで予想を選び、結果まで観察すると、ここに条件・予想・結果が記録されます。気づいたことも書き込めます。</p><br>'+elbtn('tryNow','flask','実験モードへ','primary'));
act('#tryNow',()=>{dlog.close();if(!trial)loadExperiment(n,c,true);toSetup()});
$$('[data-record]').forEach(t=>t.oninput=()=>{let r=notes[+t.dataset.record];r.memo=t.value;if(r===current&&$('#memo'))$('#memo').value=r.memo});
act('#save',()=>{
let content='見える発生実験　実験ノート\n\n'+notes.slice().reverse().map((a,i)=>{let d=ex[a.n];return [(i+1)+'　'+d.title,'条件　'+d.choices[a.c],'予想　'+d.answers[a.guess],'結果　'+d.results[a.c],'問い　'+d.think,'考察　'+a.memo].join('\n')}).join('\n\n');
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+content],{type:'text/plain;charset=utf-8'}));a.download='見える発生実験_実験ノート.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
})
}

;
const v=$('#field'), time=$('#time'), track=$('.bar span'), media=q=>matchMedia(q).matches;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x)), dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let autoId=0,spinning=false,spun=0,Z=1,dx=0,dy=0,W=0,H=0,M=1,X=0,Y=0,DPR=1;
const pointers=new Map();
const optWords=[null,['腹側上部','背側上部','原口背唇付近','植物極付近'],['動物極寄り','上から2段目','上から3段目','植物極寄り'],null,null,null,null,[['5日胚の背','15日胚の脚'],['8日胚の背','15日胚の脚'],['5日胚の背','背'],['脚','15日胚の脚']]];
const chapters=$('#chapters');
for(const el of $$('[data-icon]'))el.outerHTML=icon(el.dataset.icon);
chapters.innerHTML=ex.slice(1).map((d,i)=>'<button data-n="'+(i+1)+'" aria-label="'+(i+1)+' '+d.title+'" title="'+d.title+'"><img src="'+thumbs[i+1]+'" alt="" draggable="false"><span>'+d.short+'</span><span class="done"></span></button>').join('');
for(let t=0;t<4;t++){let b=document.createElement('b');b.style.left=100*t/3+'%';$('.bar').append(b)}
const dots=$$('.bar b');
function navScroll(){
let b=$('#chapters [aria-current="true"]');if(!b||!chapters.clientWidth)return;
let x=chapters.getBoundingClientRect(),r=b.getBoundingClientRect();if(r.right>x.right-2||r.left<x.left+2)chapters.scrollLeft+=r.left-x.left+(r.width-x.width)/2;
}
function renderNav(){
pressed($('#learn'),!trial);pressed($('#try'),trial);
$$('#chapters button').forEach((b,j)=>{b.setAttribute('aria-current',j+1===n?'true':'false');let img=b.querySelector('img'),src=trial&&blindThumb[j+1]?blindThumb[j+1]:thumbs[j+1];if(img.getAttribute('src')!==src)img.src=src;b.querySelector('.done').innerHTML=notes.some(r=>r.n===j+1)?icon('check',15):''});
$('.count').textContent=notes.length;$('.count').hidden=!notes.length;
requestAnimationFrame(navScroll);
}
function loadExperiment(i,cond=ex[i].def,mode=trial){
stop();auto(false);n=i;c=cond;trial=mode;p=0;guess=-1;started=done=insist=false;segment=-1;current=null;drag=null;pointers.clear();Z=1;dx=dy=theta=0;
const d=ex[n];renderNav();$('aside').scrollTop=0;
$('#stageName').textContent=n===7?'表皮の誘導実験':d.title;
$('#kind').textContent='実験 '+pad(n)+'　'+d.species;
$('#condTitle').textContent=n===7?'表皮 ＋ 真皮の組み合わせ':d.select;
let div=$('#organs');
div.className=({3:'three',5:'three',4:'five',7:'skin'})[n]||'';
div.innerHTML=d.choices.map((v,j)=>{
let word=v;
if(n<3)word='<span class="letter" style="--dye:'+colors[j]+'">'+v.split('　')[0]+'</span>'+optWords[n][j];
if(n===7)word='<span>'+optWords[n][j][0]+'</span><span>＋</span><span>'+optWords[n][j][1]+'</span>';
return '<button data-c="'+j+'" aria-label="'+v+'" title="'+v+'" aria-pressed="'+(j===c)+'">'+word+'</button>'
}).join('');
set('#cameras',d.steps.map((t,j)=>'<button data-p="'+j+'">'+(n===5&&c===2&&j===1?'移植なし':t)+'</button>').join(''));
sync(true);size()
}
function size(){
 W=v.clientWidth;H=v.clientHeight;if(!W||!H)return;
 let small=W<=580,stageH=H-(small?104:136);window.compactEmbryo=W<620;
 let side=small?39:62;
 M=Math.min((W-side)/900,stageH/500);
 X=(W-side)/2+(small?3:6);Y=H*.5+3;
 DPR=Math.min(2.7,Math.max(devicePixelRatio||1,1.65),2450/Math.max(W,H));
 let w=Math.round(W*DPR),h=Math.round(H*DPR);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 bound();draw();
}
function bound(){
 let mx=Math.max(0,Math.min(900*M*(Z-1)*.76,450*M*Z-W*.14)),my=Math.max(0,Math.min(500*M*(Z-1)*.79,250*M*Z-H*.08));
 dx=clamp(dx,-mx,mx);dy=clamp(dy,-my,my)
}
function displaySettings(){
 $('#flowRow').hidden=n>3&&n!==5;
 $('#nucRow').hidden=n>2||p>=2.69;
 $('#colorRow').hidden=n>2;
 const cleavage=n===2&&p<=1.29;
 const kind=cleavage?'割球の色分け':'胚葉の色分け';
 if($('#paintName').textContent!==kind)$('#paintName').textContent=kind;
 const key=$('#keyRow');
 key.hidden=n>2||!window.frogColor;
 if(!key.hidden&&key.dataset.kind!==kind){
  key.dataset.kind=kind;
  key.innerHTML=(cleavage?[['#58addd','動物極側'],['#f4bb4a','植物極側']]:[['#58addd','外胚葉'],['#e86f64','中胚葉'],['#f4bb4a','内胚葉']]).map(([col,label])=>'<span><i style="background:'+col+'"></i>'+label+'</span>').join('')
 }
}
function draw(){
 if(!W||!H)return;
 displaySettings();window.slowPreview=playing||!!drag;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);
 g.save();g.scale(DPR,DPR);g.translate(X+dx,Y+dy);g.scale(M*Z,M*Z);g.translate(-450,-250);
 const mainRadius=W<=580?clamp((H-125)/(2.25*M),213,285):W<820?clamp((H-142)/(2.25*M),213,252):216;
 window['draw'+n](g,p,c,{mainRadius,angle:theta,x:drag?.kind==='move'?drag.x:null,y:drag?.kind==='move'?drag.y:null});g.restore();
}
function zoom(z,x=X,y=Y){
 let k=clamp(z,.78,3.7);dx=x-X-(x-X-dx)*k/Z;dy=y-Y-(y-Y-dy)*k/Z;Z=k;bound();draw();cue()
}
function resetView(){
 auto(false);theta=0;dx=dy=0;Z=1;drag=null;draw();cue()
}
function pos(e){let b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
function pt(q){return [(q[0]-X-dx)/(M*Z)+450,(q[1]-Y-dy)/(M*Z)+250]}
function spin(t){if(!spinning)return;theta+=(t-spun)*.00061;spun=t;draw();autoId=requestAnimationFrame(spin)}
function auto(on){
 spinning=on;cancelAnimationFrame(autoId);pressed($('#rotate'),on);if(on){spun=performance.now();autoId=requestAnimationFrame(spin)}
}
function stop(){playing=false;cancelAnimationFrame(anim);anim=0}
function expanded(force){
 document.body.classList.toggle('theater',force);
 const b=$('#expand');(force?v:$('#headTools')).append(b);
 b.title=force?'全画面を終了':'全画面表示';b.setAttribute('aria-label',b.title);b.innerHTML=frogIcon(force?'reduce':'expand');
 $('#theaterTitle').hidden=!force;window.scrollTo(0,0);size();if(!force)requestAnimationFrame(navScroll);cue()
}
function cue(){
 let msg='';
 if(Z>1.01)msg='ドラッグで移動';
 else if(n<=2&&!p)msg='記号を選択';
 else if(n===5&&p===0&&c!==2)msg='移植片をドラッグ';
 else if(n===5&&p>=2)msg='ドラッグで回転';
 if(block()&&guess<0)msg='結果を予想';
 set('#gesture',msg?frogIcon('hand')+msg:'');
 $('#rotate').hidden=!(n===5&&p>=2);
 $('#compare').hidden=trial&&seen().length<2;
 $('#need').hidden=!(block()&&guess<0&&document.body.classList.contains('theater'));
 $('#cameras').hidden=!$('#need').hidden;
 canvas.style.cursor=Z>1||n===5&&p>=2||n===5&&!p&&c!==2?'grab':n<=2&&!p?'pointer':'default';
 $('#zoomIn').disabled=Z>=3.7;$('#zoomOut').disabled=Z<=.78;
}
function sides(k){
 const d=ex[n],pre=block(),result=p===3;
 $('#neuralPlay').hidden=n!==1||(trial&&seen().length!==4);
 let intro=pre?'条件を選び、結果を予想してから実験を始めましょう。':narrative(n,c,k);
 if(n<3&&k===2&&p>=2.67)intro='横断面に切り替わりました。上が背側です。神経板が曲がって管になる間、色のついた部分はどこにあるでしょうか。';
 let headline=n<3&&k===2&&p>=2.67?'神経胚の横断面':k===0?d.q:result?'観察結果':n===5&&c===2&&k===1?'移植なし':d.steps[k];
 set('#description','<strong>'+headline+'</strong>'+intro);
 $('#theaterTitle').textContent=d.short+'　'+(n===5&&c===2&&k===1?'移植なし':d.steps[k]);
 $('#organNote').hidden=!$('#point').checked||pre;
 let tip=result?(trial?d.think:d.insight):tips(n,c,k);
 if(n<3&&k===2&&p>=2.67)tip='左の小図は最初に標識した位置です。右上の赤い破線が、いま見ている断面の位置を示しています。';
 if(n===5&&p===0&&c===2)tip='移植を行った場合と体軸の数を比べます。';
 set('#organNote',(result&&!trial?'<strong>'+d.topic+'</strong><br>':'')+tip);
 const exp=$('#experimentArea');exp.hidden=!trial;
 if(!trial){exp.innerHTML='';return}
 let a='';
 if(pre){
  a='<h3>結果を予想する</h3>'+d.prompt+'<div class="predict">'+d.answers.map((s,j)=>'<button type="button" aria-pressed="'+(guess===j)+'" data-a="'+j+'">'+s+'</button>').join('')+'</div>'+elbtn('go','flask','実験を始める','primary',guess<0)
 }else{
  a='<p>予想　'+d.answers[guess]+'</p>';
  if(result){
   a+='<p><strong>この図の結果　'+d.answers[d.key[c]]+'</strong></p><details><summary>解説を読む</summary><p>'+d.insight+'</p></details>'+elbtn('write','pen','考察をノートに書く')+elbtn('again','flask','別の条件で実験する','primary');
   if(seen().length===1)a+='<p class="subtle">もう1条件試すと、2つの結果を並べて比較できます。</p>'
  }
 }
 exp.innerHTML=a;act('#go',toggle);act('#again',()=>{loadExperiment(n,d.pair[c]);toSetup()});act('#write',()=>{notebook();let z=$('[data-record="0"]');if(z)z.focus()})
}
function sync(force=false){
 if(p===3&&trial&&started&&!done){done=true;current={n,c,guess,memo:''};notes.unshift(current);renderNav()}
 const k=p===3?3:p>=1.65?2:p>=.43?1:0;
 time.value=p;track.style.width=p/3*100+'%';
 dots.forEach((e,i)=>e.classList.toggle('done',p>=i));
 $('#prev').disabled=p<=.001;$('#next').disabled=p===3||block();
 if(n<3&&(p>=2.67)!==(v.dataset.transverse==='yes')){
   v.dataset.transverse=p>=2.67?'yes':'no';force=true
 }
 if(k===segment&&!force)return;
 if(k!==segment&&k===3)$('aside').scrollTop=0;
 segment=k;
 if(p<2&&spinning)auto(false);
 let d=ex[n];
 sides(k);cue();
 time.setAttribute('aria-valuetext',d.steps[k]);
 canvas.setAttribute('aria-label',d.title+'、'+d.choices[c]+'。'+(window.hideLabels?d.steps[k]:narrative(n,c,k)));
 let b=$('#play');b.disabled=!allowed();b.title=playing?'一時停止':p>=3?'もう一度再生':'再生';b.setAttribute('aria-label',b.title);
 b.innerHTML=frogIcon(playing?'pause':'play');
 $$('#cameras button').forEach((el,j)=>{pressed(el,j===k);el.disabled=block()&&j>0});
 time.disabled=block();$('#rewind').disabled=!allowed()
}
function refresh(force=false){sync(force);draw()}
function tick(t){
 if(!playing)return;
 let pre=p;p=Math.min(3,p+clamp(t-prev,0,120)*Number($('#rate').value)/5100);prev=t;
 if(p>=3){stop();refresh(true);return}
 refresh();if(pre===0||pre<2&&p>=2)cue();anim=requestAnimationFrame(tick)
}
function toggle(){
 if(!allowed()){toSetup();return}
 if(playing){stop();refresh(true);return}
 let launch=block();started=true;if(p>=3){p=0;resetView()}
 playing=true;prev=performance.now();drag=null;refresh(true);anim=requestAnimationFrame(tick);
 if(launch)$('aside').scrollTop=0;
 if(launch&&media('(max-width:790px)'))$('.lab').scrollIntoView({block:'start'})
}
function seek(x){
 if(block()&&x>0)return;
 stop();p=clamp(x,0,3);if(p<2)theta=0;drag=null;refresh(true)
}
function toSetup(){if(document.body.classList.contains('theater'))expanded(false);if(media('(max-width:790px)')){
 let want=trial?$('#experimentArea'):$('aside');
 if(trial&&window.innerHeight>=645){
 let bottom=want.getBoundingClientRect().bottom;
 window.scrollBy(0,bottom-window.innerHeight+24)
 }else want.scrollIntoView({block:'nearest'})
}}
function rewind(){if(!allowed())return;stop();resetView();p=0;toggle()}
function mapView(){
 modal('イモリの原基分布図','<canvas id="fate" style="display:block;width:100%" width="1440" height="800"></canvas><div class="concept"><strong>予定運命と決定</strong>正常な発生で各領域が何になるかを色分けした図です。領域の境界は模式的に表しています。別の場所に移した場合も同じ運命をたどるかどうかは、交換移植で調べられます。</div>');
 let ct=$('#fate').getContext('2d');ct.scale(1.6,1.6);fateMap(ct)
}
act('#learn',()=>{if(trial)loadExperiment(n,c,false)});
act('#try',()=>{if(!trial){loadExperiment(n,c,true);if(media('(max-width:790px)'))toSetup()}});
act('#expand',()=>expanded(!document.body.classList.contains('theater')));
act('#play',toggle);act('#rewind',rewind);act('#prev',()=>seek(Math.ceil(p-.001)-1));act('#next',()=>seek(Math.floor(p+.001)+1));
act('#book',notebook);act('#close',()=>dlog.close());act('#compare',compareView);act('#neuralPlay',mapView);
act('#zoomIn',()=>zoom(Z*1.24));act('#zoomOut',()=>zoom(Z/1.24));act('#home',resetView);act('#rotate',()=>auto(!spinning));
act('#help',()=>modal('使い方',$('#guide').innerHTML));
act('#refs',()=>{modal('モデルと参考資料',$('#sources').innerHTML);$('#extra').textContent=ex[n].note});
act('#need button',toSetup);
$('#labels').onchange=e=>{window.hideLabels=!e.target.checked;refresh(true)};
$('#point').onchange=()=>sync(true);
function settings(){
 window.frogColor=$('#color').checked;
 window.frogNuclei=$('#nuclei').checked;
 window.frogFlow=$('#flow').checked
}
for(let el of [$('#color'),$('#nuclei'),$('#flow')])el.onchange=()=>{settings();refresh(true)};
time.oninput=e=>seek(+e.target.value);
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return;
 let {n:i,c:j,p:r,a}=b.dataset;
 if(i){loadExperiment(+i,undefined,trial);if(trial)toSetup();else if(media('(max-width:790px)'))v.scrollIntoView({block:'nearest'})}
 if(j!==undefined&&+j!==c){loadExperiment(n,+j);if(trial)toSetup();else if(media('(max-width:790px)')&&window.innerHeight<645)v.scrollIntoView({block:'start'})}
 if(a!==undefined){guess=+a;sync(true);$('.predict [aria-pressed=true]')?.focus({preventScroll:true})}
 if(r!==undefined)seek(+r)
});
document.addEventListener('keydown',e=>{
 if(dlog.open)return;
 if(e.key==='Escape'&&document.body.classList.contains('theater'))expanded(false);
 if(!['BODY','CANVAS'].includes(e.target.tagName))return;
 if(e.key===' '){e.preventDefault();toggle()}
 if(e.key==='ArrowRight')seek(Math.floor(p+.001)+1);if(e.key==='ArrowLeft')seek(Math.ceil(p-.001)-1)
 if(e.key==='+'||e.key==='=')zoom(Z*1.2);if(e.key==='-')zoom(Z/1.2)
});
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Z*Math.exp(-clamp(e.deltaY,-140,140)*.0017),...pos(e))},{passive:false});
canvas.onpointerdown=e=>{
 if(e.button!==0)return;let q=pos(e),xy=pt(q);
 pointers.set(e.pointerId,q);canvas.setPointerCapture(e.pointerId);
 if(pointers.size>=2){
  let [a,b]=[...pointers.values()];
  drag={kind:'pinch',d:Math.max(1,dist(a,b)),z:Z,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2};return
 }
 if(n<3&&p<.01&&!playing){
  let j=window.dyeSpots(n).map(pt=>dist(xy,pt)),idx=j.indexOf(Math.min(...j));if(Math.min(...j)<(W<580?58:40)){drag={kind:'select',q,idx};return}
 }
 if(n===5&&p<.01&&c<2&&!playing&&dist(xy,graftPoints(c)[0])<63){
  if(!allowed()){toSetup();return}
  p=0;drag={kind:'move',x:xy[0],y:xy[1]};draw();return
 }
 if(n===5&&p>=2&&xy[0]<465&&Z<=1.01){
  stop();auto(false);drag={kind:'rotate',x:xy[0],a:theta};sync(true);return
 }
 drag={kind:'pan',q,dx,dy}
};
canvas.onpointermove=e=>{
 if(!pointers.has(e.pointerId)||!drag)return;
 let q=pos(e);pointers.set(e.pointerId,q);let [x,y]=pt(q);
 if(drag.kind==='pinch'&&pointers.size>=2){let [a,b]=[...pointers.values()];zoom(drag.z*dist(a,b)/drag.d,drag.x,drag.y);return}
 if(drag.kind==='rotate')theta=drag.a+(x-drag.x)*.018;
 else if(drag.kind==='move'){drag.x=x;drag.y=y}
 else if(drag.kind==='pan'||drag.kind==='select'&&dist(q,drag.q)>10){
  if(drag.kind==='select')drag={kind:'pan',q:drag.q,dx,dy};
  dx=drag.dx+q[0]-drag.q[0];dy=drag.dy+q[1]-drag.q[1];bound()
 }
 draw()
};
canvas.onpointerup=e=>{
 pointers.delete(e.pointerId);if(!drag)return;
 let last=drag;drag=null;
 if(last.kind==='move'&&dist(pt(pos(e)),graftPoints(c)[1])<65){
  started=true;p=1;resetView();toggle()
 }else if(last.kind==='select'&&last.idx!==c){
  let saved=[Z,dx,dy];loadExperiment(n,last.idx);[Z,dx,dy]=saved;cue();draw()
 }else{draw();if(last.kind==='move')set('#gesture',frogIcon('hand')+'点線内に移植')}
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(pointers.has(e.pointerId)){pointers.delete(e.pointerId);drag=null;draw()}};
window.addEventListener('resize',()=>{size();navScroll()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();auto(false);sync(true)}});
new ResizeObserver(size).observe(v);
window.hideLabels=!$('#labels').checked;
settings();
const query=new URLSearchParams(location.search),initial=Number(query.get('lab'))||1;
if(query.get('paint')==='1'){$('#color').checked=true;settings()}
const labStart=Number.isInteger(initial)&&ex[initial]?initial:1;
const condition=query.has('c')?Number(query.get('c')):-1;
loadExperiment(labStart,Number.isInteger(condition)&&ex[labStart].choices[condition]?condition:ex[labStart].def);
if(query.has('part')&&Number.isFinite(+query.get('part')))seek(+query.get('part'));
