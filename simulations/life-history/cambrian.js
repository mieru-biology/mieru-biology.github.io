// Burgess Shale reconstructions after ROM (A. canadensis, O. regalis)
// and Mussini et al. 2024 (Pikaia, doi:10.1016/j.cub.2024.05.026).
// Individual swimming lobes, tail blades, eyes, endites and mouthparts use local
// joint frames. Pigmentation, articulation phases and soft tissues are illustrative.
(() => {
'use strict';
const {PI,sin,cos,sqrt,max,min}=Math, tau=2*PI;
const textures=new Map(), shapes=new Map();
let c, op, t, fine, alpha, advance, depth, slope, thrust, feeding, phase, feed;
// Body-space x is forward, z is lateral (near side positive). The view
// looks slightly down on the dorsal surface. Keep the eye, limb and stalk
// cross-sections round, even as the distance along the spine shortens.
function pivot(x,y,z,angle=0,sx=1,sy=sx){
 const lateral=-depth*z/advance,scale=1+.0014*(depth*x+advance*z);
 at(x+lateral,y-slope*lateral+z*.10*(advance-1),angle,sx*scale,sy*scale)
}
function lens(x,y,r,a){
 at(x,y,-slope*.7,1/advance,1);eye(0,0,r,a);end()
}
const shell='#48262787', gold='#ffe3afc5', deep='#12393b96', cool='#daffefd0';
const mark=(i)=>{let u=sin(i*781.174+4.19)*43758.5453;return u-Math.floor(u)};
function at(x,y,a=0,sx=1,sy=sx){
 const co=cos(a),si=sin(a);
 c.save();c.transform(co*sx,si*sx,-si*sy,co*sy,x,y)
}
function end(){c.restore()}
function stops(g,clrs){clrs.forEach((v,i)=>g.addColorStop(i/(clrs.length-1),v));return g}
const grad=(x,y,X,Y,...colors)=>stops(c.createLinearGradient(x,y,X,Y),colors);
const rad=(x,y,r,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,r),colors);
function path(d){
 if(!shapes.has(d))shapes.set(d,new Path2D(d));
 return shapes.get(d);
}
function draw(p,f,s,w=.34){
 if(f){c.fillStyle=f;c.fill(p)}
 if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
}
const P=(d,f,s,w)=>draw(path(d),f,s,w);
function E(x,y,rx,ry,f,a=0,s,w){
 const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,tau);draw(p,f,s,w);
}
function Q(x,y,u,v,X,Y,s,w=.32){
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,X,Y);c.strokeStyle=s;c.lineWidth=w;c.stroke()
}
function crop(d){c.save();c.clip(path(d))}
function stamp(key,x,y,w,h,render,r=5){
 // Only static parts are raster-cached. Joint transforms remain per frame.
 key=(op?'o':'a')+key;
 let cache=textures.get(key);
 if(!cache){
  const tw=Math.ceil(w*r),th=Math.ceil(h*r);
  let a;
  if(typeof OffscreenCanvas==='function')a=new OffscreenCanvas(tw,th);
  else if(typeof document==='object'){a=document.createElement('canvas');a.width=tw;a.height=th}
  else try{a=new c.canvas.constructor(tw,th)}catch{render();return}
  const current=c;c=a.getContext('2d');c.scale(r,r);c.translate(-x,-y);c.lineJoin=c.lineCap='round';
  render();c=current;cache=a;textures.set(key,cache);
 }
 c.drawImage(cache,x,y,w,h)
}
function stipple(x,y,w,h,n,r,seed=0){
 // Pigment cells organised in patches; fixed in animal coordinates.
 for(let i=0;i<n;i++){
  const k=seed+3*i, u=x+mark(k)*w,v=y+mark(k+1)*h;
  const a=mark(k+2),d=.45+.41*sin(u*.48+cos(v))+.26*cos(v*1.43+u*.6);
  E(u,v,r*(.09+a*a*.8),r*(.07+a*.35),d>.6?'#fff3c66b':d<.2?'#061f2c58':'#ffead331',1.3*cos(i))
 }
}
function eye(x,y,r,angle){
 at(x,y,angle,r,r);
 stamp('eye',-1.4,-1.4,2.8,2.8,()=>{
  E(.02,.05,1.17,.99,grad(0,-1.02,0,1,'#d2f3d9','#7f6b49','#1a2526','#c9a66b'));
  E(0,0,1.08,.89,rad(-.42,-.55,1.59,'#9db9ab','#366267','#203e48','#101d2c','#1e282e','#785748'));
  for(let i=-6;i<=6;i++)for(let j=-7;j<=7;j++){
   const px=.134*(j+.5*(i%2)),py=i*.111,s=px*px+py*py*1.45;
   if(s<.99)E(px,py,.053*sqrt(1-s),.055*sqrt(1-s),i<0?'#c3fffd53':'#e3895a42')
  }
  P('M-.87 -.35Q-.52 -.98 .46 -.72Q-.04 -.67 -.21 -.45Q-.63 -.49 -.87 -.35','#c5f9fc94');
  E(-.32,-.55,.16,.065,'#fbffffde',-.25);
  E(.71,.3,.095,.045,'#ffba7378',-.55)
 },23);
 end()
}
function lobe(far,variant){
 stamp('fin'+Number(far)+variant,-23,-5,34,38,()=>{
  const shape=op?'M-6 -2Q.5 -3 6 0 C9 7 5 18 -5 23 Q-14 28 -20 27 Q-15 22 -15 17 C-15 9 -8 6 -6 -2Z':
   'M-6 -2Q1 -4 6 0 C10 11 2 21 -9 25 Q-17 28 -21 30 Q-16 23 -15 17 Q-13 8 -6 -2Z';
  const ink=op?deep:shell;
  const color=op?['#12545a','#1c7074','#68ada0','#f0c384','#286b6c']:['#682525','#ba4e30','#dc803f','#f3b55d','#ad402d'];
  P(shape,grad(-6,1,1,27,...color),ink,.3);crop(shape);
  P(shape,grad(6,8,-9,1,'#3c1e1f66','#ffeec528','#ffe2a223','#161f268e'));
  for(let k=0;k<4;k++){
   const g=k*5+variant,off=mark(g+17)*1.7;
   Q(-13,off+7+5*k,-4,off+14+4*k,10,off+6+3*k,op?'#023c494b':'#721e253f',1.1+mark(g+50)*1.25)
  }
  for(let j=0;j<14;j++){
   const u=j/14;
   Q(-5+11*u,-1,-6+22*u,9+8*u,-20+.86*j,29-.31*j,j%3===0?'#54292752':'#fff3d84f',.18+.055*mark(j))
  }
  P('M4 0 C8 10 1 20 -9 24Q-17 27 -20 29',null,'#fff1b69a',.36);
  P('M5 0 Q7 13 -3 21 Q2 13 1 8Z','#fff4e436');
  E(1,15+variant*.45,1.38,2.47,op?'#124e4f88':'#72212b9d',.63);
  E(1.22,14.68+variant*.45,.59,1.05,'#ffdd86ad',.63);
  stipple(-17,1,25,28,147,.78,variant*121);
  if(far){c.fillStyle=op?'#00283441':'#421e2d56';c.fillRect(-24,-3,34,38)}
  end();
 },4);
}
function fan(){
 const sweep=sin(t*2.35+.2+phase);
 const steer=-alpha*.013+(.08+.046*thrust)*sweep;
 at(op?-68:-62,op?4:1,steer,op?.86:1,op?.82:1);
 for(let side=-1;side<=1;side+=2){
  for(let j=0;j<3;j++){
   const opening=.073*sin(t*2.7+.51*j+phase)+.054*thrust;
   // Six vanes steer and open independently about the tail peduncle.
   pivot(-3+5*j,side*2,side*3,.037+.29*j+.08*side+opening,1-j*.042,1-j*.064);
   c.transform(1+depth*side*(.42-.079*j),side*depth*.05,0,1,0,0);
   stamp('fan'+side,-40,-21,49,28,()=>{
    const shape='M6 3Q-13 4 -25 -3Q-32 -7 -37 -18C-26 -15 -10 -17 5 -4Z';
    P(shape,op?grad(-23,-18,-26,-3,'#afe4cc','#64aaa4','#13606a','#7bae8e'):grad(-22,-17,-24,0,'#ffc771','#bf4528','#722523','#c66634'),op?deep:shell);
    crop(shape);
    for(let k=0;k<9;k++){
     Q(4,-k*.8,-19,-3-k*1.55,-37,-9-k*1.37,k%2?'#ffffdb53':'#06232750',.23)
    }
    E(-27,-11,3.3,1.89,op?'#0d393f9c':'#52192a94',.6);
    E(-27,-11,1.9,.86,op?'#87dec5b0':'#ffbe74b8',.6);
    stipple(-36,-20,38,22,226,.76,41);
    P('M-37 -18C-26 -15 -10 -17 5 -4',null,'#fff7ca9f',.72);
    if(side<0){c.fillStyle='#0a24384b';c.fillRect(-40,-22,48,26)}
    end()
   });end();
  }
 }
 if(op){P('M1 3L-17 7 -2 4 -9 8 5 4Z','#1c4747',cool,.24)}
 end()
}
function flaps(far){
 const n=op?15:16;
 for(let i=0;i<n;i++){
  const u=i/(n-1), x=op?-60+i*6.1:i<13?-56+i*6.83:31.3+(i-13)*4.4;
  const k=op?.38+.48*sin(.21+u*2.36):i<13?.29+.81*sin(.18+i*.178):.725-.16*(i-12);
  // Front to back phase delay, with independent pitch and blade elevation.
  const side=far?-1:1, q=4.75*t+.58*i+phase+side*.22*alpha;
  const f=sin(q), a=op?1.9:0, pitch=.14+.067*thrust;
  const y=a+side*k*(6.5+f*.86);
  const height=((far?.47:.68)*(.3+.7*advance)+side*(.245+thrust*.075)*f)*k;
  // The near and far flaps sweep in opposite screen directions as the
  // animal banks. Each blade hinges on the corresponding flank.
  pivot(x,y,side*7*k,side*(-.1-pitch*cos(q)),op?.71:.64+.32*k,1);
  c.transform(1,0,-depth*side*k*(.86+.12*cos(q))/advance,side*max(.11,height),0,0);
  lobe(far,i%3);end()
 }
}
function torso(){
 stamp('trunk',-75,-21,141,42,()=>{
  const shape=op?'M-73 4 C-49 -6 -23 -11 15 -10 C30 -10 43 -9 44 -3Q51 10 33 12C-8 16 -57 11 -73 4Z':
    'M-69 1C-40 -5 -14 -18 21 -15 Q29 -14 38 -12 Q59 -16 62 -5 Q64 2 56 8 C45 14 14 14 -8 11Q-34 9 -69 1Z';
  P(shape,op?grad(0,-11,0,12,'#155c62','#63b9a6','#e5dba2','#658972','#153f45','#a7aa75'):
   grad(0,-15,0,13,'#833337','#de6e36','#fbbc61','#c45b29','#87352a','#481d21','#cd8a58'),op?deep:shell);
  crop(shape);
  // Deep folds follow the posterior taper and are lighter on the upturned ridge.
  for(let i=0;i<(op?15:16);i++){
   const x=op?-64+i*6.16:i<13?-60+i*6.83:28.3+(i-13)*4.4;
   const k=op?.38+.58*sin(.13+i*.17):i<13?.25+.76*sin(.12+i*.168):.73;
   at(x,op?1:0,0,1,k);
   P('M-3 -19L5 -18 C-1 -9 -4 3 3 14L-3 13Q-10 -1 -3 -19Z',grad(-6,0,3,0,op?'#173d447d':'#6f20246f','#3620233d','#ffffe027','#4713210f'));
   P('M4 -17C-2 -10 -5 5 3 14',null,op?'#13342d99':'#621d1d9c',.86);
   P('M4.9 -17C-1 -9 -4 4 4 14',null,'#fffbea86',.42);
   P('M0 -11C-2 -6 -2 1 .4 2Q-1 -5 1 -10Z','#fffdec52');
   for(let j=0;j<5;j++){
    const v=mark(756+i*13+j);
    E(2+1.6*mark(i*61+j),-14+2.25*j,.35+v,2.3*v,op?'#0e453e76':'#75232b84',.97)
   }
   end()
  }
  for(let k=0;k<144;k++){
   const x=-65+122*mark(81*k+6);
   const y=sin(x*.421)*1.6+1.6*sin(x*.178)-3+3*sin(.17*x+2)*mark(k*14);
   E(x,y,.26+.71*mark(k),.2+.36*mark(k+32),k%6===0?'#3f281874':'#fff5ca88',cos(k))
  }
  const stripe=op?'M-71 3Q-23 -9 21 -7L43 -7':'M-68 1 C-40 -3 -11 -16 20 -13 Q36 -10 47 -11';
  P(stripe,null,op?'#97f9e353':'#fffec94a',1.68);
  P(stripe,null,'#e1fff697',.37);
  P(shape,null,'#d7f8f672',1);
  stipple(-69,-16,133,32,1750,.73,718);
  end()
 });
}
function branchiae(){
 // Fine overlapping setal blades along the swimming flaps. Exact attachment
 // is uncertain, in particular in Opabinia.
 const n=op?15:13;
 for(let j=0;j<n;j++){
  const k=.35+.64*sin(.15+j*(op?.17:.18)),q=sin(4.75*t+.58*j+phase+.22*alpha);
  pivot(op?-61+6.1*j:-56+6.83*j,op?1+2*k:1.15*k,5*k,.05*q+.29*depth,.95*k,k*(.96+q*.12));
  stamp('blades',-10,-5,18,19,()=>{
   for(let l=0;l<10;l++){
    const k=l/10;
    at(5-10*k,-1.4*sin(PI*k),.2+.44*k,.79,.72+.28*sin(PI*k));
    P('M0 -1Q2 4 0 10 Q-.9 6 0 -1Z',op?grad(0,0,0,10,'#b8e7c7','#ecc489','#286d6d'):grad(0,-1,0,10,'#ffd47e','#cb723e','#5f2426'),op?'#1848417d':'#6524228c',.22);
    end()
   }
  });
  end()
 }
}
function claw(far){
 // 14 articulated podomeres with paired ventral endites. A receding row
 // of denticles can be seen through the front row from this direction.
 const side=far?-1:1,q=t*1.4+phase+(far?.56:0),base=far?-.23:.245;
 const closing=feeding*feeding,reach=thrust*(1-closing);
 const fold=feed<0?0:step(.42,.79,feed)*(1-step(.80,.99,feed));
 // Open during acceleration, then flex towards the ventral oral cone.
 pivot(far?57:53,far?-6:2,side*8.2,base+.04*sin(q)-reach*.14+closing*(far?.245:-.10)+fold*.46);
 const rot=.4+.6*(.5+.5*cos(q));
 c.scale(1-side*.135*depth,1);
 for(let j=0;j<14;j++){
  c.rotate(.01+j*(.015+.006*rot-.0055*reach)+closing*(.044+.057*sin(j*.32))+fold*.039);
  const k=1-.043*j,len=(4.6-.163*j)*(far?1.06:1);
  at(0,0,0,len/4,k);
  const variant=j===13?4:j===12?3:j===0?0:1+j%2;
  stamp('ring'+Number(far)+variant,-5,-5,13,23,()=>{
  if(variant!==4){
   for(let n=0;n<2;n++){
    const h=([.46,1.03,.88,.73][variant])*(n?1:.82);
    at(n?2:.85,1.2,n?.09:.05,.98,h);
    P('M-.95 0 C-.45 4 -.1 7 -2.4 12.2L-.5 10.8L-1.8 14L.4 11.2L1.3 12.5Q.43 10.8 .93 6.4L1.28 4.1L1.17 0Z',
      n&&!far?grad(-.9,3,.8,3,'#6e3125','#ffcc7b','#f4ac65','#5c2a27'):'#65332b',shell,.19);
    end();
   }
  }
   P('M-1.1 -3.2L4.5 -3.4L4.8 2.3Q2.7 4.7 -.2 2.7Z','#401f23');
   const shape='M-1.17 -3.4Q1.4 -4.85 4.21 -3.38 Q3.25 -.7 3.9 3 Q1.1 4.05 -.41 2.42Z';
   P(shape,far?grad(0,-4,0,3,'#e5914b','#9b4e31','#622924','#412729'):
    grad(0,-4,0,3.4,'#fee3a6','#df7c37','#ac4927','#742626','#4c1b20','#e58c44'),shell,.26);
   P('M-.95 -3.2Q.26 -1 -.05 2.2M.26 -2.68L.88 -.42M.69 -3L2.8 -3.36',null,'#fff1bca8',.27);
   P('M1 -1L3.4 -3L3.2 -1L1.2 .44Z','#fbba5b65');
  },7);
  if(j>10)P('M1 -3 Q5 -3.8 7 -6 Q6 -3.8 4 -2Z',far?'#69322d':'#d6914e',shell,.24);
  end();c.translate(len,0);
 }
 P('M-1 -1L3 -1.8L.7 0L2 1L-1 1Z','#dfae74',shell,.3);end()
}
function step(a,b,x){
 const u=max(0,min(1,(x-a)/(b-a)));return u*u*(3-2*u)
}
// A hypothetical soft morsel, not an identified fossil or dietary claim.
// Follow the cupped appendages, then pass beneath the head to the oral cone.
function morsel(){
 if(!(feed>0&&feed<.86))return;
 const catchUp=step(0,.36,feed),carry=step(.34,.79,feed),ingest=step(.69,.86,feed);
 const x=119-33*catchUp-35*carry,y=6+8*catchUp+8.2*sin(carry*PI)+.6*carry-6.1*ingest;
 const k=1-.89*ingest;
 pivot(x,y,(1-catchUp)*5, .31*sin(t*4)*(1-catchUp)+.74*carry, k,k);
 c.globalAlpha*=step(0,.09,feed)*(1-ingest);
 const a=sin(3.7*t+phase);
 at(-2,0,.28*a);
 P('M3 0 C-2 -4 -5 -1 -11 -3 Q-10 0 -7 .4 Q-10 1 -12 4 Q-7 4 1 1Z',grad(0,-3,0,3,'#e8fae5','#6fb5a6','#e5efd8'),deep,.23);end();
 P('M-7 0Q-3 -4 4 -3.3Q10 -3 9 .7 Q7 4 1 3 Q-4 2 -7 0Z',rad(3,-2,6,'#fffeda','#ffd985','#d99b4e','#95704a'),shell,.26);
 for(let n=0;n<5;n++)Q(-5+n*2.1,-1.7, -6+n*2.1,0,-5+n*2.1,1.7,'#ffedbaac',.39);
 Q(-2,-2.4,1,-3.6,5,-2.4,'#fffef0',.55);
 end()
}
function mouth(){
 at(50.5,8.4,.065,1+.06*feeding,.45+.17*feeding);
 stamp('mouth',-11,-11,22,22,()=>{
  E(0,0,9.35,9.35,rad(0,0,9,'#100d17','#441e29','#762520','#eabd75'));
  for(let j=0;j<24;j++){
   at(0,0,j*PI/12,1,j%8===0?.73:1);
   P('M-1 9L-.77 5.3L0 3.8L.77 5.3L1 9Z',grad(0,4,0,9,'#ffe5b1','#a45434','#d29d63'),shell,.25);
   end()
  }
 });end()
}
function headA(){
 pivot(48,-3,0,0,1+.21*alpha*alpha,1);
 stamp('cap',-18,-15,36,29,()=>{
  const h='M-13 -7C-10 -11 8 -13 13 -6Q19 -.5 9 8 Q5 12 -10 12Q-4 5 -13 -7Z';
  P(h,rad(3,-6,17,'#ffd88d','#f0934b','#ca5327','#8b3623','#561623'),shell);
  crop(h);
  P('M-14 -6 Q5 3 14 -8L12 1 Q-6 6 -12 0Z','#7525288a');
  P('M-6 -9Q5 -11 11 -6M-9 -5Q-1 -.5 7 -4',null,gold,.54);
  E(5,4,4,4,rad(5,4,4,'#351615','#35161500'));
  stipple(-16,-12,30,24,377,.86,24);end()
 });
 end();
 if(depth>0){
  // Rounded front sclerite revealed between the paired appendages.
  c.save();c.globalAlpha*=depth/.65;
  at(55,-3,-.17,depth*1.44,1);
  P('M-3 -9 Q8 -9 10 -5Q13 4 6 9 L-3 11 Q3 2 -3 -9Z',grad(3,-9,5,10,'#ffdd8e','#dd6731','#853326','#552329'),shell);
  Q(2,-7,7,-6,9,-3,gold,.55);end();end()
 }
 const a=.3*sin(t*1.4+phase);
 pivot(44.5,-4,6.6,-.04+a*.1,.99,1);
 c.transform(1-.55*depth,0,0,1,0,0);
 P('M-4 5Q3 -.5 10 -3.8 L12 -.5 Q5 2 0 7Z',grad(1,0,3,4,'#692e27','#da7d37','#823428','#472327'),shell);
 Q(1,2,5,-1,9,-2.4,gold,.36);
 c.transform(1/(1-.55*depth),0,0,1,0,0);
 lens(10.9*(1-.55*depth),-2.65,4.28,-.31);end();
}
function headO(){
 const shift=.06*cos(t*1.87);
 // Two bilateral pairs, staggered in depth, plus the central fifth eye.
 function stalk(x,y,dx,dy,r,z=0){
  pivot(x,y,z*.45,shift);
  dx-=depth*z*.55/advance;dy+=slope*depth*z*.55/advance;
  Q(0,0,dx*.48,dy*.77,dx,dy,'#255356',2.9);
  Q(-.64,0,dx*.48-.67,dy*.77,dx-.45,dy,'#a8d6a3',.72);lens(dx,dy,r,-.14);end()
 }
 stalk(34,-7,-5,-12.6,2.53,-6);stalk(40,-6,3,-12.4,2.58,-6);
 stamp('head',22,-14,29,29,()=>{
  const h='M26 -9 Q44 -13 46 -3Q49 7 40 10Q36 13 27 12Q33 3 26 -9Z';
  P(h,rad(39,-8,19,'#98d9c7','#55aa98','#276567','#164f52','#113337'),deep);
  crop(h);stipple(26,-12,24,26,220,.84,555);
  P('M29 -9Q38 -11 42 -8M37 3Q40 1 45 1',null,cool,.48);
  end();
  E(32,11.7,3.9,1.12,'#c09263',-.09);
 });
 stalk(36,-8,-.25,-5.1,3.02);
 stalk(33,-4,-6,-3.5,2.83,6);stalk(41,-3,5,-4.7,2.86,6);
 // A soft ringed proboscis with a flexible centreline, capped by opposing jaws.
 at(41,5);
 for(let j=0;j<29;j++){
  const u=j/28;
  const search=.30*cos(3.6*u+t*.79+phase)+.16+.18*sin(2.6*u-1.1*t)+.28*u;
  const a=(1-feeding)*search+feeding*(.09+.75*u+.22*sin(PI*u+1.9*t+phase))-.041*max(0,alpha);
  at(0,0,a,1,1-.51*u);
  stamp('annulus',-2,-4,6,8,()=>{
   P('M-1.12 -2.93Q1 -3.4 2.7 -2.88 Q1.7 .4 2.65 2.9Q.6 3.46 -.91 2.76Z',grad(0,-3,0,3,'#8bddbd','#6caa85','#457960','#436957','#c99b59','#744c33'),deep,.26);
   Q(-.2,-2.35,-1,.31,.1,2.5,'#f9edac87',.32)
  },7);
  end();c.translate(1.85*cos(a),1.85*sin(a));
  if(j===28)c.rotate(a)
 }
 for(const n of [-1,1]){
  at(-.4,n*.7,n*((.15+.14*sin(3.9*t+phase))*(1-feeding)+feeding*(.14+.13*sin(5.7*t))),1,n);
  P('M-2 -1Q5 -.2 11 0Q10 2.8 6 2.2Q1 2.37 -2 1Z',grad(0,-1,0,2,'#984d23','#f5b566','#915331'),shell,.25);
  for(let j=0;j<5;j++){
   at(2+j*2,.2,0,1,.7+.38*mark(j));
   P('M-.44 .2L0 -1.84L.67 .35Z','#ffe398',shell,.18);end()
  }
  end()
 }
 end()
}
function radiodont(){
 fan();flaps(true);
 if(!op){
  claw(true);
  pivot(46,-7,-8.2,-.08+.023*sin(t*2+phase));
  P('M-6 1Q-5 -7 4 -13L7 -10 Q2 -7 -1 0Z',grad(-4,-9,3,-7,'#e38b41','#8f3622','#512021'),shell);
  Q(-3,-3,-2,-9,3,-11.2,gold,.58);lens(5.38,-11.88,3.73,-.35);end();
 }
 torso();flaps(false);branchiae();
 if(op)headO();
 else{mouth();morsel();claw(false);headA()}
}
function pikaia(){
 // Mussini et al. 2024 orient the paired filaments dorsally. Myomeres
 // and the dorsal cord follow the animal's travelling lateral undulation.
 const wave=x=>sin(4.6*t+.042*x)*(.74+(85-x)*(.076+.018*thrust));
 const ht=x=>(1.19+9.55*sqrt(max(0,1-((x-10)/109)**2))*(.84+.16*sin(.027*x+1.04)))*min(1,(x+99)/12);
 const ys=[],hs=[];
 const px=x=>x-depth*wave(x)*.85;
 const cross=(x,u)=>px(x)-depth*sqrt(max(0,1-u*u))*ht(x)*.64;
 for(let x=-100;x<=90;x+=2){ys.push(wave(x));hs.push(ht(x))}
 const arc=(x,u)=>{const i=x*.5+50,k=i|0,w=i-k;return (ys[k]+hs[k]*u)*(1-w)+(ys[k+1]+hs[k+1]*u)*w};
 function band(a,b,top,bot,paint){
  const p=new Path2D();
  for(let x=a;x<=b;x+=2)p.lineTo(cross(x,top),arc(x,top));
  for(let x=b;x>=a;x-=2)p.lineTo(cross(x,bot),arc(x,bot));
  p.closePath();draw(p,paint);
 }
 for(let j=0;j<9;j++){
  const xx=84-j*2.86;
  at(cross(xx,-.72),arc(xx,-.72),-.23+.123*sin((fine?4:4.6)*t+.6*j),.88,.64+.31*sin(.41*j+.12));
  P('M-1 1 C-.6 -4 -1 -8 -3 -13 Q2 -12 1 1Z',grad(0,-12,0,-2,'#edbe90a6','#ca7646de','#7a5243'),deep,.27);
  if(fine)Q(-1,-2,-.2,-6,-2.2,-11,'#fff8d5bb',.33);end()
 }
 const b=new Path2D();
 for(let x=-98;x<=88;x+=2)b.lineTo(px(x),arc(x,-1));
 for(let x=88;x>=-98;x-=2)b.lineTo(px(x),arc(x,1));
 b.closePath();
 draw(b,grad(0,-20,0,21,'#506d7499','#7baaafc2','#dfd8aecf','#e1ce96c7','#87bcc4aa'),'#253c427a',.45);
 c.save();c.clip(b);
 band(-98,88,-1,-.68,'#25536294');band(-98,88,-.82,-.71,'#d8f8f8a9');
 band(-98,88,-.5,-.32,'#f2fffbc2');band(-92,86,.39,.6,'#a05a37a7');
 band(-90,84,.42,.49,'#ffe7abec');band(-98,88,.66,.99,'#f5e9bd9f');
 // Sloping muscle partitions; individual fibres converge on the flexure.
 const shaded=new Path2D(),lit=new Path2D();
 for(let i=0;i<93;i+=fine?1:2){
  const x=-97+i*1.91,a=ht(x)*.35;
  const p=i%2?lit:shaded;p.moveTo(cross(x,-.85),arc(x,-.85));
  p.bezierCurveTo(cross(x,-.43)+.33*a,arc(x,-.43),cross(x,-.22)+a,arc(x,-.22),cross(x,.06)+a,arc(x,.06));
  p.lineTo(cross(x,.83)-.6*a,arc(x-.6*a,.83));
 }
 draw(shaded,null,'#41545294',fine?.62:.87);
 if(fine)draw(lit,null,'#fff9cc94',.62);
 if(fine){
  const specks=new Path2D();
  for(let k=0;k<133;k++){
  const x=175*mark(k)-94;
   const y=arc(x,1.7*mark(k+998)-.86),r=.32+.44*mark(k+183);
   specks.moveTo(x+r,y);specks.ellipse(x,y,r,.22,0,0,tau)
  }
  draw(specks,'#ffffe08a')
 }
 end();
 at(px(84),wave(84),.08*sin(t*4.6+3.3));
 P('M-1 -7C5 -9 12 -5 14 -1Q11 3 13 5Q10 9 0 7Q3 1 -1 -7Z',grad(6,-7,6,7,'#366172','#a6bbad','#fff1c2','#ddac67','#a48563'),'#5d68586c');
 P('M10 0 Q14 -1 15 2Q12 1 10 2','#512f28');
 for(let n=0;n<2;n++){
  pivot(10-n*2,3,(n-.5)*5,.12*sin(t*(fine?2.8:4.6)+n)+n*.21);
  P('M0 0Q12 6 0 17Q9 7 -2 1Z',n?'#e3c894':'#bc9869','#60453585',.31);end()
 }
 end()
}
window.paintCambrian=function(ctx,id,seconds=0,variant,pose={}){
 c=ctx;t=seconds;op=id==='opabinia';
 alpha=max(-1,min(1,pose.yaw||0));advance=cos(.70*alpha);depth=sin(.70*alpha);
 slope=depth*(id==='pikaia'?.076:.15);
 feed=pose.feed??-1;thrust=pose.effort||0;feeding=pose.action||0;phase=(pose.seed||0)*.37;
 const tr=c.getTransform();fine=tr.a*tr.a+tr.b*tr.b>1.1;
 c.save();c.lineJoin=c.lineCap='round';
 if(id==='pikaia'){
  c.translate(-2,0);c.transform(.97*advance,.97*slope,0,.97,0,0);
  if(fine||thrust>.01||Math.abs(alpha)>.18)pikaia();
  else{
   // Small distant shoals share a cycle while swimming straight.
   const frame=Math.round(4.6*t*64/tau)%64;
   t=frame*tau/(64*4.6);depth=0;
   stamp('pikaia'+frame,-101,-25,208,52,pikaia,1.25)
  }
 }else if(op||id==='anomalocaris'){
  c.translate(0,op?-7:-3);c.transform(.931*advance,.931*slope,0,.931,0,0);
  radiodont()
 }
 c.restore()
};
})();
