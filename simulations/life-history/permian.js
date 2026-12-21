// Early Permian synapsids, lateral reconstructions. Colours, membrane outline,
// integument and gait are hypotheses. The two skulls, sails and trunks differ.
(() => {
'use strict';
const {PI,sin,cos,hypot,atan2,max,min,pow} = Math;
const TAU=PI*2,cache=new Map(),paths=new Map();
function shape(d){
 if(typeof d!=='string')return d;
 if(!paths.has(d))paths.set(d,new Path2D(d));
 return paths.get(d);
}
window.paintPermian=function(ctx,id,t){
 if(id!=='dimetrodon'&&id!=='edaphosaurus')return;
 const D=id==='dimetrodon',v=D?15:14,stride=D?25:24,phase=t*v/stride;
 const pulse=TAU*phase, bob=.51*sin(2*pulse-.8),inhale=.35*sin(t*1.76+.5);
 const dark=D?'#34221c':'#272c1d',low=D?'#694131':'#474b2e',mid=D?'#9f6846':'#787a4a',top=D?'#c48a56':'#a3a362',light=D?'#e8bc7a':'#d7cb87',cream='#e2cc9e';
 let c=ctx,seed=13553;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const save=(x=0,y=0,r=0)=>{c.save();c.translate(x,y);if(r)c.rotate(r)};
 const pop=()=>c.restore();
 function ramp(g,a){a.forEach((k,i)=>g.addColorStop(i/(a.length-1),k));return g}
 const grad=(x,y,X,Y,...a)=>ramp(c.createLinearGradient(x,y,X,Y),a);
 const rad=(x,y,r,...a)=>ramp(c.createRadialGradient(x,y,0,x,y,r),a);
 function path(d,f,s,w=.24){
  const p=shape(d);
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
  return p
 }
 const line=(d,s,w)=>path(d,null,s,w);
 const clip=p=>{c.save();c.clip(shape(p))};
 function oval(x,y,a,b,f,r=0){
  c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fillStyle=f;c.fill();
 }
 function glow(x,y,a,b,col,r=0){
  save(x,y,r);c.scale(a,b);oval(0,0,1,1,rad(0,0,1,col,col.slice(0,7)+'00'));pop();
 }
 function fold(d,w=.33,a=.7){
  c.save();c.globalAlpha*=a;c.translate(0,w*.93);line(d,'#ffe5a78c',w*.84);c.translate(0,-w*.93);line(d,'#231817ba',w);pop();
 }
 // Rasterize only rigid, richly textured tissue. Legs and tail retain continuous motion.
 function plate(key,x,y,w,h,fn){
  const label=id+key;
  let canvas=cache.get(label);
  if(!canvas){
   const px=4;
   try{
    canvas=typeof document!=='undefined'?document.createElement('canvas'):
     typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w*px,h*px):new ctx.canvas.constructor(w*px,h*px);
    canvas.width=w*px;canvas.height=h*px;
    const g=canvas.getContext('2d',{willReadFrequently:true});if(!g)throw Error('Unavailable canvas');
    g.scale(px,px);g.translate(-x,-y);g.lineCap='round';g.lineJoin='round';c=g;
   }catch(_){canvas=null;c=ctx}
   seed=9623+key.charCodeAt(0)*71;fn();
   if(canvas&&(key==='body'||key==='head')){
    const start=key==='head'?-9:D?-30:-37;
    c.globalCompositeOperation='destination-in';
    c.fillStyle=grad(start,0,start+(key==='head'?8:14),0,'#0000','#000b','#000');
    c.fillRect(x,y,w,h);
   }
   c=ctx;
   if(canvas)cache.set(label,canvas);
  }
  if(canvas)c.drawImage(canvas,x,y,w,h);
 }
 // Irregular pigment islands, fine pores and directional highlights, locked to the animal.
 function texture(x,y,w,h,n,sz){
  for(let i=0;i<n;i++){
   const u=x+rnd()*w,z=y+rnd()*h,a=rnd()*TAU,b=sz*(.2+pow(rnd(),3)*1.25);
   const pigment=sin(u*.61+cos(z*1.45))+cos(z*.8+sin(u*.82))+.7*cos(u*1.9+z*.29);
   oval(u,z,b,b*(.4+rnd()*.38),rnd()+pigment*.28>.59?'#fce0a943':'#20141930',a);
   if(b>.55*sz)oval(u-.11*b,z-.51*b,b*.59,b*.23,'#fff0be39',a*.15);
  }
 }
 function sail(){
  // Knob-bearing neural spines in Edaphosaurus lean towards the head.
  const tips=D?[[-19,-23],[-14,-29],[-10,-35],[-6,-42],[-3,-48],[0,-54],[4,-59],[7,-62],[11,-65],[15,-67],[19,-67.7],[23,-67.4],[27,-66.7],[31,-65.7],[35,-64],[39,-61.4],[43,-58.7],[47,-55.4],[51,-51.2],[55,-46],[58,-41],[61,-36],[63,-31],[65,-25]]:
  [[-33,-21],[-30,-26],[-26,-30],[-22,-34],[-18,-37],[-14,-40],[-10,-43],[-6,-46],[-2,-48],[2,-50],[6,-52],[10,-53.5],[14,-55.5],[18,-57.2],[22,-58.4],[26,-59.4],[30,-60.5],[34,-61],[38,-61.7],[42,-62],[46,-61.9],[50,-61.3],[54,-59.7],[58,-57.3],[62,-53.3],[65,-48.2],[67,-42],[68,-36.3],[69,-29],[69,-23]];
  const p=new Path2D();p.moveTo(...tips[0]);
  for(let i=1;i<tips.length;i++){
   const [x,y]=tips[i],[u,z]=tips[i-1];
   p.quadraticCurveTo((x+u)*.5,(y+z)*.5+(D?1.15:.68)*(.5+rnd()),x,y);
  }
  p.closePath();path(p,grad(0,D?-68:-62,0,-24,...(D?['#f5bf72','#d18141','#be5e2e','#984324','#71351f','#572d22','#553320']:['#d8ce86','#b4aa56','#909146','#778142','#525f33','#475033','#414427'])),'#442a2077',.32);
  clip(p);
  if(D){
    // Broken, concentric dorsal colour bands.
    path('M-13 -30 Q-3 -54 7 -59 C22 -65 31 -62 40 -57 Q56 -48 61 -34 L74 -60 L24 -80 L-8 -61Z','#5c231d9c');
    path('M-7 -53 Q4 -75 24 -69 Q43 -67 58 -47 C42 -64 28 -66 17 -65 Q4 -64 -7 -53Z','#ffd18ed0');
    path('M-8 -28 Q6 -56 21 -52 Q45 -51 60 -29 Q46 -46 28 -46 Q24 -48 21 -46 Q16 -47 9 -44 Q3 -43 -8 -28Z','#632420aa');
    path('M-9 -34 Q3 -57 19 -55 C37 -56 47 -48 60 -33 Q45 -46 35 -49 C19 -54 11 -54 -9 -34Z','#ffb46d79');
    glow(23,-53,24,12,'#ff9b3746');
  }else{
    path('M-24 -36 Q15 -52 48 -56 Q59 -56 70 -38 L72 -69 L20 -75Z','#2b4335b5');
    path('M-29 -26 Q-8 -36 20 -41 Q51 -49 68 -32 Q60 -47 47 -47 Q24 -49 -3 -38Z','#353a24ae');
    path('M-20 -30 C1 -43 48 -61 63 -45 C54 -63 1 -45 -20 -30Z','#f4ce6f7e');
  }
  for(let i=1;i<tips.length-1;i++){
   const [x,y]=tips[i],u=(D?-15:-31)+(D?79:99)*i/(tips.length-1),z=-22;
   const l=hypot(u-x,z-y),th=atan2(x-u,z-y);
   save(x,y,th);c.scale(1,l/40);
   path('M-.3 -.5 Q-.02 23 -2.25 39 L3.3 41 Q.6 29 .64 -.4Z',grad(-1.4,0,2.2,0,'#381b1727','#3a251a6f','#2d211836','#2f23180c'));
   line('M.26 .25Q1.25 18 .8 40','#2c1a165a',.54);
   line('M-.25 -.22Q.72 18 -.5 40','#ffe4aa73',.57);
   line('M-.47 1.4Q.3 14 -.13 25','#ffe8ad7e',.17);
   for(let k=0;k<4;k++){let a=rnd()*30+3;oval(1.4+rnd()*1.7,a,.37+rnd()*.5,.9+rnd()*1.4,rnd()>.52?'#351f1b31':'#fcd88539',.12)}
   pop();
   if(!D){
    for(let a=3.1+rnd();a<l-5;a+=3.5+2*rnd()){
     const X=x+(u-x)*a/l+.38,Y=y+(z-y)*a/l;
     glow(X+.52,Y+.8,2,1.43,'#2f241ad0',-.3);
     oval(X,Y,1.16,.69,grad(X-.3,Y-.74,X,Y+.81,'#eee0a7','#a19961','#665e36','#454023'),-.18);
     oval(X-.49,Y-.29,.5,.17,'#fff5c892',-.31);
    }
   }
  }
  texture(-32,-67,103,43,1730,.55);
  path(p,null,'#fff3bb87',.52);pop();
 }
 function body(){
  const b=D?'M-30 -20 Q-23 -23 -15 -25 Q-7 -29 0 -29 Q13 -32 30 -32 Q44 -32 56 -29 C63 -27 70 -26 76 -26 L79 -13 Q72 -10 60 -10 Q54 -8 47 -8 Q29 -3 16 -6 Q4 -8 -4 -10 Q-13 -12 -30 -13Z':
   'M-37 -21 Q-30 -24 -23 -25 Q-10 -29 3 -32 Q21 -35 32 -33 C46 -33 55 -29 63 -26 Q72 -22 82 -22 L86 -13 Q72 -10 69 -10 Q63 -8 52 -7 C27 -1 6 -1 -16 -10 Q-28 -12 -37 -13Z';
  path(b,grad(0,-34,0,-3,low,top,mid,mid,low,cream,low,dark));
  clip(b);
  glow(27,-19,41,15,D?'#df9c617e':'#adb17291');
  glow(23,-6,46,5,'#532a1e85');
  glow(D?53:59,-21,11,9,light+'9b',-.4);
  glow(D?-2:-12,-20,19,11,top+'a4');
  const stripe='M-5 -4 C-6 0 -2 4 -3 7 Q-1 9 -1 12 Q1 8 1 5 L3 9 Q2 3 5 0 L5 -5Z';
  for(let i=0;i<17;i++){
   const x=-34+i*6.7+1.1*sin(4*i),y=-25-5*sin(i*.21);
   save(x,y,.29+.2*cos(i*.42));c.scale(.53+.44*rnd(),.45+.96*rnd());
   path(stripe,grad(0,-1,0,12,dark+'cf',dark+'b2',dark+'4c',dark+'02'));
   for(let k=0;k<6;k++){
    let u=4+rnd()*3,z=2+k*1.6;
    oval(u,z,.36+rnd(),.43+rnd(),dark+'4c',rnd());oval(u-.12,z-.14,.25+rnd()*.56,.28+rnd()*.25,'#f7d39799');
   }
   pop()
  }
  for(let i=0;i<12;i++){
   save(-5+i*4,-24+.81*sin(i*.52),.17*cos(i*.38));
   glow(0,4,1.25,7,'#48231932',.15);glow(-1,4,.85,7,'#ffe2a637',.21);
   pop();
  }
  for(let i=0;i<7;i++){
   save(-9+i*1.6,-10+i*.2,.14*i);fold('M-3 -5 Q-2 -2 4 .6',.33,.85);pop();
   save(39+i*1.55,-11-.2*i,-.04*i);fold('M3 -6 Q3 -3 -1 .4',.23,.87);pop()
  }
  glow(25,-27,45,3,'#23180caf');
  fold('M-28 -16 C-7 -21 2 -15 11 -14 Q22 -11 38 -15',.47,.42);
  texture(-37,-33,123,32,2400,.57);
  glow(50,-9,10,8,'#20150fb5');
  glow(D?-1:-13,-10,12,7,'#20150fb2');
  pop();
 }
 function head(){
  // Head pivots at the back of the skull. Distinct stepped tooth row and
  // elongated upper caniniform in the sphenacodontid, deep short jaw in the grazer.
  const skull=D?'M-9 -5 Q-4 -5 1 -8.7 Q4 -11.5 8 -12.1 Q11 -13.7 15 -12.2 Q21 -11 25 -8 Q30 -5.1 30 -2.3 Q30 .4 28 .8 L25 .75 Q23 -.3 22 .41 Q20 1 19.7 1.8 Q15 2.7 11 2.55 Q7 4.1 5 5 Q1 7 -7 4Z':
   'M-9 -3 Q-3 -3 1 -6 Q4 -7 6 -7 Q13 -6.9 16 -3 Q17 -2 19 0 L18.6 1 Q17 1.6 14 1.5 Q10 1 8 2 Q6 5 -3 5 L-9 4Z';
  const jaw=D?'M-8 1 C-3 3 5 3.8 12 3.6 Q23 3.6 28 2.95 L29 3.2 Q28 5.7 25 6.4 Q16 8.5 12 9.2 Q6 10.8 2 9.8 Q-2 9 -9 8Z':
   'M-8 1 Q-1 3 5 2 Q9 1 16 1 L18 1.3 Q17 4 12 5 Q8 7 1 6 Q-2 7 -8 6Z';
  path(jaw,grad(0,1,0,D?10.4:7,dark,low,mid,light,low));
  clip(jaw);texture(-7,2,36,8,290,.36);
  if(D)for(let k=0;k<7;k++){save(k*1.25,4+.22*k,.6);fold('M0 0 Q-1 1 -1 5',.2);pop()}
  pop();
  if(D){
   path('M5 2.8 Q13 1 21 -2 L29 -.6 L28.3 4 Q16 5.2 12 4.5Z','#361916');
   line('M10 4 Q18 5 28 3.8','#f1c18b98',.28);
   for(let i=0;i<11;i++){
    const x=11.4+i*1.65, y=x<20?2.16:x<24?.22:.55;
    save(x,y,.12);c.scale(i===5?1.66:.81,i===5?2.65:i===9?1.66:1.14);
    path('M-.74 -.6 Q-.14 -.6 .47 -.34 Q.33 1.24 -.39 1.72 Q-.16 .48 -.74 -.6Z',grad(-.62,0,.38,0,'#a67a50','#fff0bf','#c59968'));
    pop();
   }
  }
  path(skull,grad(0,D?-12.5:-7,0,5,light,top,mid,low,dark));
  clip(skull);
  const e=D?9.15:7.2,y=D?-7.21:-3.93;
  glow(e-7,y+1.2,6,5,light+'cf');
  glow(e-3,y+1.95,4,3.8,dark+'ba',-.56);
  glow(e+4.3,y+1,D?6.2:3.68,1.9,dark+'b2',.16);
  glow(e+1.4,1,6,1.5,light+'ae',-.28);
  glow(e,-2.8,2.6,2.6,low+'ad');
  path(D?'M-11 -5 C-3 -3 3 -5 10 -7 Q8 -5 6 -4 Q3 0 -7 0Z':'M-9 -4 Q-4 -2 8 -4 Q6 -2 2 -1 L-9 0Z',dark+'c0');
  for(let k=0;k<9;k++){save(-6+k*1.17,-3+.3*cos(k),.63-.04*k);fold('M0 0 Q2 2 1 6',.29,.56);pop()}
  if(D){
   glow(19,-2.25,3,5.9,top+'de',.32);
   glow(19,-6.83,4,2.2,low+'b2',.3);
   glow(23,-6.53,4.4,1.08,light+'c9',.59);
   glow(7.1,-2.14,6.2,1.85,light+'c6',-.57);
   fold('M12 -7 Q16 -4 20 -5 Q23 -4 25 -1.8',.22,.6);
   fold('M5 2 Q9 -2 12 -2 Q16 -2 18 -3',.3,.76);
   fold('M23 1 Q22 .2 22 -1',.29,.83);
   fold('M16 2 Q17 1 17 -.5',.19);
   line('M10 2.5 Q17 2.4 19 1.7 Q23 -1.3 25 .51 Q29 .91 30 -.7','#ffdaa1ae',.42);
  }else{
   glow(10,-1,4,2,light+'9c');
   fold('M5 1 Q11 -1 12 -3',.19,.71);
   line('M8 1.7 Q13 .4 18 1.2','#ffdaa1b2',.42);
  }
  texture(-9,D?-13:-8,D?39:28,D?19:14,625,.36);pop();
  // Lids, supraorbital rim and corneal reflection.
  save(e,y);
  const eye=D?1.28:1.05;
  glow(-.1,.1,2.52,2.11,'#271d13e8');
  oval(0,0,eye*1.45,eye*1.13,'#342116',-.14);
  oval(.1,.05,eye*.9,eye*.81,rad(.32,.29,eye,'#f6cc70','#bb7729','#6f3c1b','#28170e'));
  oval(.19,0,.54,.6,'#130f09');
  oval(.08,-.32,.2,.15,'#fff6d6');
  line('M-1.91 -.49 Q-1.18 -1.71 .48 -1.37 Q1.42 -1.3 1.76 -.69',light+'bf',.44);
  fold('M-1.7 .47 Q-.1 1.99 1.66 .33',.22,.91);
  pop();
  save(D?26.44:16.34,D?-3.71:-1.59,-.26);
  if(!D)c.scale(.7,.7);
  oval(0,0,1.36,.87,low);oval(0,-.07,1.09,.53,'#241a13');oval(-.28,.58,.84,.19,light+'9c');pop();
  for(let k=0;k<6;k++)oval((D?23:12)+.92*k,(D?-.82:.22)+.13*sin(k),.15,.13,dark+'b7');
 }
 function tail(){
  // Curved taper, with pigment bands following the centreline.
  const x0=D?-14:-23,len=100+x0;
  function y(u){return -18.85+13.2*(u*u*(3-2*u))+2.36*sin(2.3*t-6*u)*u*u-1.9*u*u}
  const r=u=>5.97*pow(1-u,1.35)+.24;
  const p=new Path2D();
  p.moveTo(x0,y(0)-r(0));
  for(let i=1;i<=30;i++){const u=i/30;p.lineTo(x0-u*len,y(u)-r(u))}
  for(let i=30;i>=0;i--){const u=i/30;p.lineTo(x0-u*len,y(u)+r(u))}
  p.closePath();path(p,grad(-30,-23,-27,-11,light,mid,low,dark));clip(p);
  const under=new Path2D();under.moveTo(x0,y(0));
  for(let i=1;i<=30;i++){let u=i/30;under.lineTo(x0-u*len,y(u)+.16*r(u))}
  under.lineTo(-102,0);under.lineTo(x0,0);under.closePath();path(under,dark+'59');
  for(let j=1;j<=13;j++){
   const u=1-pow(1-j/14,1.51),z=y(u),h=r(u),x=x0-len*u;
   save(x,z,.16);c.scale(h,h);
   path('M-.78 -1.6 L.51 -1.8 Q.24 -.41 -.05 .44 L-.26 -.07 L-.32 .76Z',dark+'b0');
   line('M.48 -.86 Q.2 -.15 .14 .03',light+'94',.13);
   pop();
  }
  pop();
  const gl=new Path2D();gl.moveTo(x0,y(0)-r(0)*.65);
  for(let i=1;i<28;i++){let u=i/30;gl.lineTo(x0-u*len,y(u)-r(u)*.64)}
  line(gl,light+'6d',.34);
 }
 function foot(far,front){
  const tip=front?7.4:9.3;
  path('M-3 -1 Q-2.5 -3 -1 -4 Q2 -3 5.2 -1.8 L6 -.25 Q-.8 .04 -2.2 -.19Z',grad(0,-4.5,0,0,far?low:top,far?dark:mid,dark));
  for(let j=0;j<5;j++){
   const x=tip*[.68,.89,1,.83,.46][j],dy=-.19-(4-j)*.17;
   const p=new Path2D();p.moveTo(-1,-2.7+j*.36);p.bezierCurveTo(.8,-2.1+j*.24,x-3,dy-1.2,x,dy-.21);
   line(p,far?'#221c16':dark,1.03);
   c.save();c.translate(0,-.31);line(p,far?low:mid,.7);pop();
   save(x,dy);
   path('M-.54 -.72 Q.66 -.77 1.56 .12 L-.42 -.02Z',far?'#201813':'#35261d');
   if(!far)line('M-.5 -.59 Q.2 -.61 1.17 -.16','#d3b48096',.22);
   pop();
  }
 }
 function muscle(x,y,X,Y,a,b,far,upper){
  const dist=hypot(X-x,Y-y),theta=atan2(Y-y,X-x);
  const len=upper?12:14,side=cos(theta)<0?-1:1;
  save(x,y,theta);
  c.scale(dist/len,1);
  plate('muscle'+a+far+side,-11,-9,36,18,()=>{
  const p=new Path2D();
  p.moveTo(0,-a);
  p.bezierCurveTo(.45*len,-a*1.22,.8*len,-b*.84,len,-b);
  p.bezierCurveTo(len+1.14*b,-b,len+1.5*b,.9*b,len,b);
  p.bezierCurveTo(.74*len,b*.86,.36*len,a*1.19,0,a);
  p.bezierCurveTo(-a*1.32,.84*a,-a*1.06,-a,0,-a);
  const f=far?grad(0,-a*side,0,a*side,low,dark,'#211815'):
   grad(0,-a*side,0,a*side,low,top,mid,low,dark);
  path(p,f);clip(p);
  if(!far){
   glow(len*.37,-a*side*.25,len*.8,a*.68,light+'80');
   glow(len*.48,a*side*.24,len*.56,a*.24,'#36190f60');
   for(let j=0;j<5;j++){
     save(len*.67+j*.72,0);c.scale(.45,.12*a);
     fold('M-.5 -5 Q1 0 -.8 6',.56,.61); pop();
   }
   texture(-a,-a,len+a+2,2*a,upper?247:134,.51);
   for(let i=0;i<8;i++){
    const x=len*rnd(),z=-a*side*(.49+rnd()*.59);
    oval(x,z,1.37,.78,dark+'4a',-.17);oval(x-.2,z-.2,.65,.43,light+'90');
   }
  }
  pop();
  });pop();
 }
 function leg(front,far){
  const p=(phase+(far?.5:0)+(front?.72:0))%1, stance=.66, u=max(0,(p-stance)/(1-stance));
  const lift=(front?3.06:2.82)*sin(PI*u)**2;
  const shift=stride*(stance*.5-p+u*u*(3-2*u));
  const x=(front?(D?54:60):(D?-3:-14))+(far?2:0);
  const y=(front?-18:-17.55)+bob+inhale;
  const ax=x+shift+(front?2.5:-6.5),ay=-lift-2.85-(far?.94:0);
  const kx=x+(front?-1:1)*(10.2+lift*.56)+shift*.39;
  const ky=y+(front?5.8:4.65)-lift*.68+shift*(front?.13:-.1);
  const rad=front?5.25:7.24;
  if(!far)glow(x-1.6,y+1.8,rad*1.52,rad*1.48,'#160e0bb8');
  save(ax,ay+2.8,-.18*sin(u*TAU));
  plate('foot'+far+front,-5,-6,18,8,()=>foot(far,front));pop();
  muscle(kx,ky,ax,ay,front?3.81:4.49,2.38,far,false);
  muscle(x,y,kx,ky,rad,front?3.56:4.21,far,true);
  if(!far){
   glow(x,y-1,rad*1.29,rad*1.17,top+'85',front?-.67:.52);
   for(let i=0;i<4;i++){
    save(x-2.55+i*.89,y-rad*.8,(front?.65:-.54)+.12*i);
    fold('M0 0 Q1.24 1.1 .3 4',.31,.76);pop()
   }
  }
 }
 save();c.lineCap='round';c.lineJoin='round';
 leg(false,true);leg(true,true);
 save(0,bob+inhale);
 tail();plate('sail',-37,-71,111,54,sail);
 plate('body',-40,-38,129,39,body);
 save(D?70:80,D?-21.5:-16.3,.035*sin(2*pulse+.21)+.046*sin(.88*t+.25));
 plate('head',-11,-15,43,27,head);pop();pop();
 leg(false,false);leg(true,false);
 pop();
};
})();
