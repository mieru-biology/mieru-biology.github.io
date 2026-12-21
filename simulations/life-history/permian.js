// Early Permian synapsids, articulated reconstructions. Colours, membrane outline,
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
window.paintPermian=function(ctx,id,t=0,variant,pose={}){
 if(id!=='dimetrodon'&&id!=='edaphosaurus')return;
 const D=id==='dimetrodon',v=D?15:14,stride=D?25:24,phase=t*v/stride;
 // Project an oblique skeleton. Local x points toward the muzzle, z toward
 // the near flank. The central spine and the two limb pairs sit at different depths.
 const effort=pose.effort||0,action=pose.action||0,offset=(pose.seed||0)*1.647;
 const a=(pose.yaw||0)*.698, C=cos(a), S=sin(a);
 const pulse=TAU*phase+offset, bob=(.52+.32*effort)*sin(2*pulse-.8);
 const breath=sin(t*(D?1.81:1.54)+.5+offset);
 const sway=sin(pulse-.62), heave=bob+.25*breath;
 const X=(x,z=0)=>C*x-S*z;
 const Y=(x,y,z=0)=>y+.049*((x-20)*S+z*C);
 const sizeAt=(x,z=0)=>1+((x-16)*S+z*C)/550;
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
   const px=key==='head'||key==='jaw'?8:key==='sail'?6:4;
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
    if(key==='body'){
     const shoulder=D?51:56;
     c.fillStyle=grad(shoulder-3,0,shoulder+7,0,'#000','#0006','#0000');
     c.fillRect(x,y,w,h);
    }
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
  // Light passes through the thinner tissue between the neural spines.
  // Fine tension folds curve across the membrane and fade near the roots.
  for(let i=1;i<tips.length-1;i++){
   const [x,y]=tips[i], [x1,y1]=tips[i+1];
   const lo=(D?-15:-31)+(D?79:99)*i/(tips.length-1),hi=lo+(D?79:99)/(tips.length-1);
   const ribbon=new Path2D();
   ribbon.moveTo(x,y);ribbon.lineTo(x1,y1);ribbon.lineTo(hi,-23);ribbon.lineTo(lo,-23);ribbon.closePath();
   path(ribbon,grad(x,y,lo,-28,'#fff3c85a','#ffd85a12','#5927210f','#1b110a5c'));
   for(let j=1;j<29;j++){
    const f=(j-.35+.45*sin(i*.34+j*.61))/30;
    const a=x+(lo-x)*f,b=x1+(hi-x1)*f,v=y-(23+y)*f,w=y1-(23+y1)*f;
    const g=new Path2D();g.moveTo(a,v);g.quadraticCurveTo((a+b)/2+.52,(v+w)/2+.45+.48*cos(i+j*.28),b,w);
    line(g,j%3===0?'#491c1944':'#fff4c638',.12+.04*cos(i+j));
   }
  }
  for(let i=1;i<tips.length-1;i++){
   const [x,y]=tips[i],u=(D?-15:-31)+(D?79:99)*i/(tips.length-1),z=-22;
   const l=hypot(u-x,z-y),th=atan2(x-u,z-y);
   save(x,y,th);c.scale(1,l/40);
   path('M-.3 -.5 Q-.02 23 -2.25 39 L3.3 41 Q.6 29 .64 -.4Z',grad(-1.4,0,2.2,0,'#381b1727','#3a251a6f','#2d211836','#2f23180c'));
   // Tapered, ridged supports with rounded bases where they enter the back.
   path('M-.23 0 Q.14 4 -.31 12 Q-.16 24 -1.02 37 L1.14 38 Q.8 27 .45 10 Q.24 3 .16 -.45Z',
     grad(-.89,0,1.11,0,'#34191180','#fff5b581','#eaad6257','#41231799'));
   line('M.26 .25Q1.25 18 .8 40','#2c1a165a',.54);
   line('M-.25 -.22Q.72 18 -.5 40','#ffe4aa73',.57);
   line('M-.47 1.4Q.3 14 -.13 25','#ffe8ad7e',.17);
   for(let k=0;k<4;k++){let a=rnd()*30+3;oval(1.4+rnd()*1.7,a,.37+rnd()*.5,.9+rnd()*1.4,rnd()>.52?'#351f1b31':'#fcd88539',.12)}
   pop();
   if(!D){
    for(let a=3.1+rnd();a<l-5;a+=3.5+2*rnd()){
     const X=x+(u-x)*a/l+.38,Y=y+(z-y)*a/l;
     // Small distal tubercles broaden into transverse bars lower on the spine.
     save(X,Y,-.15+.12*sin(i+a));
     c.scale(.41+1.53*a/l,.61+.87*a/l);
     glow(.61,.88,2.39,1.71,'#211909de',-.3);
     path('M-1.38 -.06 Q-1.15 -.67 -.61 -.57 Q-.2 -.53 0 -1.12 Q.2 -.57 .69 -.66 Q1.55 -.81 1.45 -.04 Q1.3 .47 .64 .56 L.12 .86 Q-.29 .46 -.85 .52 Q-1.55 .41 -1.38 -.06Z',
       grad(0,-.78,0,.72,'#fff4c0','#d0b875','#8b7944','#493919'));
     oval(1.04,-.03,.46,.56,rad(.94,-.32,.86,'#ffedb4','#ba9f61','#685832'));
     line('M-1.16 -.26 Q-.63 -.5 .19 -.22','#fdedacb7',.17);pop();
    }
   }
  }
  glow(22,-31,64,7,'#3017119f');
  texture(-32,-67,103,43,2190,.41);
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
  // Subtle skin tension over the ribs, broken up at the flank.
  for(let i=0;i<19;i++){
   save(-16+4.43*i,-25-.6*sin(i),.25*cos(.24*i));c.scale(.9,.68+.27*sin(.19*i));
   line('M-.3 -4 Q-3 5 .34 14','#2a120d2c',.29);
   line('M.25 -4 Q-2.15 5 .8 14','#ffdfa62d',.44);pop()
  }
  texture(-37,-33,123,32,4000,.42);
  glow(50,-9,10,8,'#20150fb5');
  glow(D?-1:-13,-10,12,7,'#20150fb2');
  pop();
 }
 function lowerJaw(){
  const jaw=D?'M-8 1 C-3 3 5 3.8 12 3.6 Q23 3.6 28 2.95 L29 3.2 Q28 5.7 25 6.4 Q16 8.5 12 9.2 Q6 10.8 2 9.8 Q-2 9 -9 8Z':
   'M-8 1 Q-1 3 5 2 Q9 1 16 1 L18 1.3 Q17 4 12 5 Q8 7 1 6 Q-2 7 -8 6Z';
  path(jaw,grad(0,1,0,D?10.4:7,dark,low,mid,light,low));
  clip(jaw);texture(-7,2,36,8,290,.36);
  if(D)for(let k=0;k<7;k++){save(k*1.25,4+.22*k,.6);fold('M0 0 Q-1 1 -1 5',.2);pop()}
  pop();
  if(D){
   path('M-1 3 Q11 2 27 2.6 L28.5 4 Q10 5.3 1 4.8Z','#672c24');
   line('M3 3.97 Q16 4.65 27 3.48','#f4a8839a',.41);
   for(let i=0;i<14;i++){
    save(8+i*1.45,4-.49*i/14);
    c.scale(1,i===11?1.53:.76+.3*sin(i));
    path('M-.59 -.05 Q-.32 -1.18 .02 -1.76 Q.42 -1.44 .59 0Z',grad(-.5,0,.5,0,low,cream,'#fff4cf'),'#633721',.113);pop()
   }
   line('M-.1 8 Q7 10 15 6.9 Q19 6.1 26 5.3','#ffdfa877',.31);
  }else line('M6 2.32 Q11 1.72 17 1.55','#482419',.32);
 }
 function head(){
  // Head pivots at the back of the skull. Distinct stepped tooth row and
  // elongated upper caniniform in the sphenacodontid, deep short jaw in the grazer.
  const skull=D?'M-9 -5 Q-4 -5 1 -8.7 Q4 -11.5 8 -12.1 Q11 -13.7 15 -12.2 Q21 -11 25 -8 Q30 -5.1 30 -2.3 Q30 .4 28 .8 L25 .75 Q23 -.3 22 .41 Q20 1 19.7 1.8 Q15 2.7 11 2.55 Q7 4.1 5 5 Q1 7 -7 4Z':
   'M-9 -3 Q-3 -3 1 -6 Q4 -7 6 -7 Q13 -6.9 16 -3 Q17 -2 19 0 L18.6 1 Q17 1.6 14 1.5 Q10 1 8 2 Q6 5 -3 5 L-9 4Z';
  if(D){
   // Shorter teeth behind the large recurved caniniform, then a low notch
   // before the premaxillary teeth. Keep their roots beneath the gum.
   const teeth=[[10,2.4,.43,1.35],[11.27,2.29,.52,1.59],[12.65,2.23,.58,1.79],
    [14.05,2.14,.62,1.91],[15.54,2.06,.66,2.14],[17.02,1.94,.63,2.33],
    [19.07,1.44,1.18,5.14],[21.14,.54,.76,3.15],[24.37,.16,.69,2.08],
    [26,.45,.87,2.91],[27.81,.54,.73,2.35],[29.12,.35,.55,1.8]];
   for(const [x,y,w,h] of teeth){
    save(x,y);c.scale(w,h);
    path('M-1 -.14 Q.01 -.24 .96 -.11 Q1.11 .58 -1.39 1 Q-.2 .54 -1 -.14Z',
     grad(-1,0,1,.08,'#775239','#fff5d3','#edd49b','#805335'),'#49281a',.29/h);
    line('M-.53 .12 Q-.11 .58 -1.21 .91','#9c77497a',.072);
    pop()
   }
  }else{
   for(let j=0;j<9;j++){
    save(9.74+j*1.02,1.09+.18*sin(j));
    path('M-.41 -.28 L.48 -.27 Q.59 .57 .06 1.02 Q-.38 .72 -.41 -.28Z','#e4d2ac');pop()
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
  texture(-9,D?-13:-8,D?39:28,D?19:14,828,.26);
  for(let i=0;i<6;i++){
   save(e+1.8+.32*i,y-.54+.39*i,-.32+.16*i);
   line('M-.18 .1 Q1.28 .15 3 -.47','#281c1781',.14);pop()
  }
  pop();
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
  // A wave propagates away from the hip. Roll it out in world space so
  // a turn exposes more of one side of the tail, even with the tip level.
  const x0=D?-13:-22,len=99+x0;
  const centre=u=>{
   const x=x0-u*len;
   const z=1.5*sway+(7+3*effort)*u*sin(pulse-3.9*u)+6*u*u*sin(t*.84+offset);
   const y=-18.85+11.4*u*u*(3-2*u)+(1.3+.7*effort)*sin(pulse-5.4*u)*u*u;
   return [X(x,z),Y(x,y,z)+heave*(1-u*u)];
  };
  const r=u=>(6.15*pow(1-u,1.35)+.24)*sizeAt(x0-len*u);
  const knots=Array.from({length:33},(_,i)=>centre(i/32));
  const p=new Path2D(),under=new Path2D(),gl=new Path2D();
  knots.forEach(([x,y],i)=>{
   const h=r(i/32);
   p.lineTo(x,y-h);under.lineTo(x,y+.14*h);gl.lineTo(x,y-.68*h)
  });
  for(let i=32;i>=0;i--){
   const [x,y]=knots[i];p.lineTo(x,y+r(i/32));under.lineTo(x,y+r(i/32))
  }
  p.closePath();path(p,grad(-28,-23,-27,-10,light,mid,low,dark));clip(p);
  path(under,dark+'59');
  for(let j=1;j<=13;j++){
   const u=1-pow(1-j/14,1.51),[x,y]=centre(u),h=r(u),[vx,vy]=centre(u-.012);
   save(x,y,atan2(vy-y,vx-x));c.scale(h*C,h);
   path('M-.78 -1.6 L.51 -1.8 Q.24 -.41 -.05 .44 L-.26 -.07 L-.32 .76Z',dark+'b0');
   line('M.48 -.86 Q.2 -.15 .14 .03',light+'94',.13);
   if(j<9)for(let k=0;k<6;k++){
    const q=j*13+k;
    oval(.55*cos(q*4),.72*sin(q*1.84),.083,.064,(k%2?light:low)+'95');
   }
   pop();
  }
  line(gl,light+'6d',.34);pop();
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
   if(!far){
    line('M-.5 -.59 Q.2 -.61 1.17 -.16','#d3b48096',.22);
    if(j>1){fold('M-1.1 -.78 Q-1.44 -.41 -1.3 -.04',.12);fold('M-2 -.99 Q-2.3 -.65 -2.24 -.21',.12)}
   }
   pop();
  }
 }
 function muscle(x,y,X,Y,a,b,far,upper,thickness){
  const dist=hypot(X-x,Y-y),theta=atan2(Y-y,X-x);
  const len=upper?12:14,side=cos(theta)<0?-1:1;
  save(x,y,theta);
  c.scale(dist/len,thickness);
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
   line('M1 -2 Q6 -.86 9 -.95','#ffe19f67',.47);
   line('M0 .5 Q5.7 2.35 11 .4','#33201165',.39);
   texture(-a,-a,len+a+2,2*a,upper?361:200,.42);
   for(let i=0;i<8;i++){
    const x=len*rnd(),z=-a*side*(.49+rnd()*.59);
    oval(x,z,1.37,.78,dark+'4a',-.17);oval(x-.2,z-.2,.65,.43,light+'90');
   }
  }
  pop();
  });pop();
 }
 // Two-link inverse kinematics. Each elbow points outward and back,
 // each knee outward and forward. The joints fold on the recovery stroke.
 function joint(A,B,front,side){
  const d=B.map((v,i)=>v-A[i]),l=hypot(...d),u=d.map(v=>v/l);
  const upper=front?13.1:14.9,lower=front?14.2:15.1;
  const along=(l*l+upper*upper-lower*lower)/(2*l);
  const reach=Math.sqrt(max(.06,upper*upper-along*along));
  const pole=[front?-.77:.76,-.26,.86*side];
  const dot=pole.reduce((s,v,i)=>s+v*u[i],0),out=pole.map((v,i)=>v-dot*u[i]);
  const scale=reach/hypot(...out);
  return A.map((v,i)=>v+along*u[i]+scale*out[i]);
 }
 function leg(front,far){
  const side=far?-1:1,stance=.665;
  const p=((pulse/TAU+(far?.5:0)+(front?.72:0))%1+1)%1;
  const u=max(0,(p-stance)/(1-stance));
  const lift=((front?3.06:2.82)+1.1*effort)*sin(PI*u)**2;
  const shift=stride*(stance*.5-p+u*u*(3-2*u));
  const x0=front?(D?54:60):(D?-3:-14),hipRoll=(front?-1:1)*sway;
  const root=[x0+side*1.05*cos(pulse+(front?.3:PI)),(front?-18:-17.55)+heave+.65*side*hipRoll,side*(front?7.3:8.7)+hipRoll*1.4];
  // Subtract the full, unprojected step length from the planted foot so
  // its screen speed cancels the scene's forward travel throughout stance.
  const stanceZ=side*((front?16.2:18)+lift*.42);
  const target=[x0+shift/C+(front?1.25:-4),-lift-2.83,stanceZ];
  const knee=joint(root,target,front,side);
  const x=X(root[0],root[2]),y=Y(...root),ax=X(target[0],target[2]);
  const floorY=-.08-(far?1.44:0)+.033*((x0-21)*S-44*Math.abs(S));
  const ay=floorY+target[1],kx=X(knee[0],knee[2]),ky=Y(...knee)-.62;
  const thickness=sizeAt(x0,side*14),rad=(front?5.25:7.24)*thickness;
  if(!far)glow(x-1.6,y+1.8,rad*1.52,rad*1.48,'#160e0bb8');
  save(ax,ay+2.83,-.18*sin(u*TAU)*sin(PI*u));
  c.scale((.34+.66*C)*thickness,thickness);
  plate('foot'+far+front,-5,-6,18,8,()=>foot(far,front));pop();
  muscle(kx,ky,ax,ay,front?3.81:4.49,2.38,far,false,thickness);
  muscle(x,y,kx,ky,front?5.25:7.24,front?3.56:4.21,far,true,thickness);
  if(!far){
   glow(x,y-1,rad*1.29,rad*1.17,top+'85',front?-.67:.52);
   for(let i=0;i<4;i++){
    save(x-2.55+i*.89,y-rad*.8,(front?.65:-.54)+.12*i);
    fold('M0 0 Q1.24 1.1 .3 4',.31,.76);pop()
   }
  }
 }
 function trunk(){
  // The sail sits on the midline. Its tip follows a small pelvic roll,
  // while the flank below expands outwards with each breath.
  save(X(20),Y(20,-26)+heave);
  c.transform(C,.049*S,-.051*C*sway,.996,0,0);
  c.translate(-20,26);plate('sail',-37,-71,111,54,sail);pop();
  const width=Math.sqrt(C*C+.107*S*S),near=-S*(6.1+breath*.44);
  save(X(20)+near,Y(20,-27)+heave);
  c.transform(width,.042*S,0,1+.025*breath,0,0);
  c.translate(-20,27);plate('body',-40,-38,129,39,body);
  if(Math.abs(S)>.001){
   const rear=S<0;c.globalAlpha*=Math.abs(S);
   glow(rear?-10:54,-18,16,9,light+'82',rear?-.28:.28);
   glow(rear?47:2,-17,18,10,dark+'99',rear?.32:-.32);
  }
  pop();
 }
 function muzzle(foreshorten){
  // Right and left nasal margins converge at the snout. The second nostril
  // and the front of the jaw emerge as the animal looks toward the observer.
  const w=foreshorten*(D?8.7:5.3);
  save(D?26.3:15,D?0:.38,.01);
  c.scale((w+3)/10,D?1:.67);
  if(D){
   for(let j=0;j<4;j++){
    save(j*1.65+2.31,.7);path('M-.53 0 H.7 Q.76 1 -.04 2.1 Q-.54 1 -.53 0',cream,'#553328',.125);pop()
   }
  }
  path('M-3 -7 C2 -7.4 7.8 -6.4 9 -4 Q10 -2 9.54 .42 Q6 1.7 -4 .55Z',grad(0,-7,0,1,top,mid,low));
  glow(4,-2.85,3.94,2.1,top+'b9');
  oval(8.17,-3.46,.71,.52,dark,.16);
  line('M-.74 .55 Q6 1.45 9.52 .48',cream+'8b',.32);
  pop()
 }
 function look(neckOnly){
  const yaw=a+.09*sin(pulse+.8)+action*(D?.19:.05);
  const cs=cos(yaw),sn=sin(yaw);
  const base=D?70:79, by=D?-21.5:-16.3;
  const reachX=X(base,-1.12*sway)-S*3;
  const raise=D?-3.35*action:(3.37-S*1.29)*action;
  const reachY=Math.min(Y(base,by)+heave*.68+raise,D?-16:-12.34);
  const nod=.026*sin(2*pulse+.21)+.029*sin(.88*t+.25+offset);
  const tilt=nod+.048*S+action*(D?-.202:.47+.044*sin(t*4.9));
  if(neckOnly){
   // Join the moving occiput to the shoulder with a tapered neck.
   const nx=X((D?46:51),6.2),ny=Y((D?46:51),D?-20:-18.3)+heave;
   const dx=reachX-nx,dy=reachY-ny;
   const neck=new Path2D();
   neck.moveTo(nx,ny-9.5);
   neck.bezierCurveTo(nx+dx*.48,ny-9,nx+dx*.73,reachY-5.1,reachX+3,reachY-5.35);
   neck.quadraticCurveTo(reachX+6,reachY-1,reachX+1,reachY+7.4);
   neck.bezierCurveTo(nx+dx*.74,reachY+9.1,nx+dx*.44,ny+12.12,nx,ny+11);
   neck.closePath();
   path(neck,grad(nx+dx*.6,ny+dy*.6-8,nx+dx*.6-.76*dy,ny+dy*.6+11,top,mid,low,low,cream,dark));
   clip(neck);
   for(let i=0;i<7;i++){
    const f=.42+i*.073;
    save(nx+dx*f,ny+dy*f-.8,-.22+tilt*.52);
    fold('M-1 -5 Q3 1 -.63 11',.37,.65);pop()
   }
   pop();return
  }
  save(reachX,reachY,tilt);
  const scale=sizeAt(base);
  c.scale(scale,scale);
  // Perspective exposes the opposite margin on approach and the folded
  // nape on departure. The side of the skull pivots separately from the sail.
  c.translate(-sn*(D?5.1:3.7),0);
  c.scale(cs,1);
  if(sn>.001){save();c.globalAlpha*=min(1,sn*6);muzzle(sn/cs);pop()}
  const gape=D?.027+.186*action+.014*breath:.012+.062*action*(.5+.5*sin(t*6.2+offset));
  if(D){
   const p=new Path2D();
   p.moveTo(0,1);p.lineTo(16,-.54);p.quadraticCurveTo(12,2,14,3.8+14*sin(gape));
   p.lineTo(8,4.64+7*sin(gape));p.lineTo(-2,6);p.closePath();
   path(p,grad(6,2,16,2,'#663328','#351615','#291216','#562324'));
   line('M1 2 Q3 3 6 4','#c47659a1',.54)
  }else path('M0 .1 L18 -.18 L17 3.3 L2 3.3Z','#33211c');
  save(0,0,gape);
  plate('jaw',-11,-1,43,14,lowerJaw);pop();
  plate('head',-11,-15,43,27,head);
  const shut=max(0,1-14*Math.abs(sin(t*.63+.74+offset)));
  if(shut>0){
   save(D?9.15:7.2,D?-7.21:-3.93);c.scale(D?1:.84,D?1:.83);
   c.globalAlpha*=min(1,shut*1.63);
   oval(0,0,1.65,1.13,grad(0,-1,0,1,top,mid,low));
   line('M-1.6 -.17 Q0 .72 1.59 -.24',dark,.24);pop()
  }
  if(sn<-.001){
   c.globalAlpha*=min(1,-sn*1.6);
   oval(-3,.11,7.25,D?7.18:5.42,grad(0,-7,0,7,top,mid,low,dark));
   for(let j=0;j<4;j++){save(-5+j*1.55,0,-.21);fold('M-.25 -4 Q2 -1 -1 4',.31,.75);pop()}
  }
  pop();
 }
 save();c.lineCap='round';c.lineJoin='round';
 leg(false,true);leg(true,true);
 tail();look(true);trunk();
 look();leg(false,false);leg(true,false);
 pop();

};
})();
