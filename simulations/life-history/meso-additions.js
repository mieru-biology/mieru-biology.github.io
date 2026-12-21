// Mesozoic profiles. The colours, behavioural timing and soft tissues are
// illustrative. The two terrestrial species use the same planted-foot clock.
(() => {
'use strict';
const {sin,cos,PI,abs,max,min,hypot,atan2}=Math,tau=2*PI;
const textures=new Map(),shapes=new Map();
function shape(d){
 if(typeof d!=='string')return d;
 if(!shapes.has(d))shapes.set(d,new Path2D(d));
 return shapes.get(d);
}
window.paintMeso=function(ctx,id,t=0,variant,pose={}){
 const plate=id==='plateosaurus',bird=id==='archaeopteryx',armour=id==='ankylosaurus';
 if(!plate&&!bird&&!armour)return;
 const yaw=.694*(pose.yaw||0),C=cos(yaw),S=sin(yaw),action=pose.action||0,effort=pose.effort||0,seed=pose.seed||0;
 const stride=plate?36:22,cycle=(plate?19:13)*t/stride+seed*.14,phase=tau*cycle;
 const nod=sin(phase*2+.32)*.75*(1+.22*effort),breath=.31*sin(t*1.7+seed);
 const X=(x,z=0)=>x*C-z*S;
 const Y=(x,y,z=0)=>y+(.07*x*S+.107*z*C);
 let c=ctx;
 function at(x,y,a=0,s=1,q=s){c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(s,q)}
 const end=()=>c.restore();
 function grad(x,y,u,v,...cols){
  const g=c.createLinearGradient(x,y,u,v);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g
 }
 function P(d,f,s,w=.28){
  const p=shape(d);
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
  return p
 }
 const L=(d,s,w)=>P(d,null,s,w);
 function E(x,y,a,b,f,r=0){
  c.beginPath();c.ellipse(x,y,a,b,r,0,tau);c.fillStyle=f;c.fill()
 }
 function stroke(x,y,u,v,s,w=.3){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=s;c.stroke()
 }
 function stamp(tag,x,y,w,h,paint){
  const key=id+tag;
  let tex=textures.get(key);
  if(!tex){
   const k=4, W=w*k,H=h*k;
   tex=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(W,H):
    typeof document!=='undefined'?document.createElement('canvas'):new ctx.canvas.constructor(W,H);
   tex.width=W;tex.height=H;
   const dest=c;c=tex.getContext('2d');c.scale(k,k);c.translate(-x,-y);c.lineCap=c.lineJoin='round';
   paint();c=dest;textures.set(key,tex);
  }
  c.drawImage(tex,x,y,w,h)
 }
 function texture(p,x,y,w,h,n,r=.55){
  let state=4519;
  const rand=()=>(state=state*16807%2147483647)/2147483647;
  c.save();c.clip(shape(p));
  for(let i=0;i<n;i++){
   const u=x+rand()*w,v=y+rand()*h,a=(.28+.96*rand())*r;
   E(u,v,a,a*.78,i%3===0?'#ffedba52':'#2013094c',.3*sin(u));
   if(i%3)E(u,v-a*.42,a*.84,a*.42,'#fff0ba46')
  }
  end()
 }
 function eye(x,y,r){
  E(x,y,r*1.56,r*1.45,'#201212');E(x,y,r*1.19,r*1.17,'#e7ac46');E(x+.08*r,y,r*.91,r,'#0d1512');E(x-r*.35,y-r*.48,.34*r,.29*r,'#fffcec')
 }
 const edge=plate?'#472c21':'#272124',shadow=plate?'#552d1f':'#333032',mid=plate?'#b27542':'#76634b',sun=plate?'#e2b575':'#c6af7f';
 const hide=(top,btm)=>grad(0,top,0,btm,sun,mid,shadow,mid,'#d5b27a','#634530');
 // Convex keeled osteoderms, arranged in alternating rows over the flank.
 function shield(x,y,r,tilt,v=1){
  at(x,y,tilt,r,r*v);
  P('M-1 .17L-.94 -.18 -.51 -.54 .25 -.74 .85 -.35 1 .04 .63 .34 -.28 .46Z',grad(0,-.78,0,.47,'#ead298','#a78655','#6e583d','#312928'),edge,.045);
  P('M-1 .17L-.51 -.54 .28 -.61 .76 -.25 .38 -.32Z','#eed6977d');
  L('M-.96 .08L.1 -.44 .8 -.24','#f6daa688',.058);
  L('M-.15 .29L.3 -.22 .78 -.08','#20191994',.042);end()
 }
 function torso(){
  if(plate)stamp('body',-35,-65,90,48,()=>{
   const p=P('M-31 -45C-23 -54 -14 -59 -4 -59C10 -60 23 -57 37 -55Q49 -52 49 -42C48 -33 40 -27 29 -26C17 -23 3 -25 -11 -31Q-24 -36 -31 -45Z',hide(-60,-24),edge,.41);
   c.save();c.clip(p);
   for(let i=0;i<10;i++){
    at(i*8-27,-58+2*sin(i),-.3+.23*cos(i*13),.78+sin(i)*.2,1+.28*sin(i*12));
    P('M-5 -7 Q-1 6 1 17 Q3 10 2.4 8 L6 5 5 -8Z','#4824169e');end()
   }
   E(18,-35,32,6,'#f6c17957',.03);
   for(let i=0;i<8;i++){
    at(10+i*3.6,-46,.12);
    L('M0 -6 Q5 4 1 16','#43291d62',.7);L('M.6 -5 Q5.6 4 1.6 16','#f8cf874a',.53);end()
   }
   for(let i=0;i<120;i++)E(-20+i*.58,-42+sin(i*23)*3.6,.4+.34*cos(i*7),.46,'#ffe5ad83');
   end();texture(p,-32,-61,82,39,1550,.63);
   L('M-7 -58 Q5 -60 27 -55','#ffda9196',.89);
  });
  else stamp('body',-45,-55,120,49,()=>{
   const p=P('M-40 -27C-34 -37 -17 -44 5 -46C30 -48 54 -41 65 -34Q72 -27 65 -19C54 -10 33 -9 11 -10Q-26 -11 -40 -27Z',hide(-48,-10),edge,.46);
   texture(p,-40,-48,110,40,2550,.63);
   for(let r=0;r<4;r++){
    const step=[9.8,10.6,9.2,6.4][r];
    for(let x=-31+(r%2)*5;x<64;x+=step){
     const a=(x-12)/54,y=-46+12*a*a+r*(6.4-2.5*a*a);
     shield(x,y,step*.55,.46*a+.08*sin(x),r===0?1.13:.81)
    }
   }
   for(let i=0;i<9;i++)shield(-28+i*11.6,-26+2.8*sin(.65*i),6.1,.27*sin(i*.45),.94);
  });
 }
 // The neck and tail are tapered ribbons around a curved segmented spine.
 function spine(knots,widths,neck=false){
  const p=new Path2D(),a=[],b=[];
  for(let i=0;i<knots.length;i++){
   const [x,y]=knots[i],[u,v]=knots[max(0,i-1)],[j,k]=knots[min(knots.length-1,i+1)];
   const s=atan2(k-v,j-u),r=widths[i],dx=r*sin(s),dy=r*cos(s);
   a.push([x+dx,y-dy]);b.push([x-dx,y+dy]);
  }
  p.moveTo(...a[0]);for(const v of a)p.lineTo(...v);
  for(let j=b.length-1;j>=0;j--)p.lineTo(...b[j]);p.closePath();
  P(p,mid,edge,.32);
  c.save();c.clip(p);
  for(let i=0;i<a.length-1;i++){
   const [x,y]=a[i],[u,v]=b[i];
   const quad=new Path2D();quad.moveTo(x,y);quad.lineTo(...a[i+1]);quad.lineTo(...b[i+1]);quad.lineTo(u,v);quad.closePath();
   P(quad,grad(x,y,u,v,sun,mid,shadow,mid,'#ebc787','#89613f'));
   if(i%5<2)stroke(x,y,x+(u-x)*.37,y+(v-y)*.37,'#4824198f',1.6);
   stroke(x+(u-x)*.41,y+(v-y)*.41,u,v,'#40271852',.32);
   for(let s=0;s<5;s++){
    const q=.08+.79*((i*1.279+s*.317)%1);
    E(x+(u-x)*q,y+(v-y)*q,.27,.21,'#ffe0a580')
   }
  }
  end();
  if(armour)for(let i=1;i<knots.length-2;i+=3)shield(a[i][0],a[i][1],2.4+1.8*i/knots.length,-.19,.76)
 }
 function tail(){
  const knots=[],widths=[];
  const angle=yaw*.82+(.07+.43*action)*sin(phase*1.01+.64);
  for(let i=0;i<=32;i++){
   const u=i/32,k=1-u;
   if(plate){
    const x=-99+86*u,z=9*sin(phase+.057*i)*k;
    knots.push([X(x,z),Y(x,-44+17*k*k+4*k*sin(phase*.57+u*3),z)]);
    widths.push(.45+11.64*u**2.33);
   }else{
    knots.push([X(-21)-66*k*cos(angle),Y(-21,-27+8*k)-13*k*sin(angle)]);
    widths.push(2.36+8.78*u**3);
   }
  }
  spine(knots,widths);
  if(armour){
   at(...knots[0],-.11+sin(angle)*.19,.77+.22*cos(angle),1);
   stamp('club',-15,-10,29,19,()=>{
    const p=P('M-13 -.7 Q-12 -6 -5 -6.7 Q4 -7 10 -2 L11 2Q2 9 -8 6Q-14 5 -13 -.7Z',grad(0,-7,0,7,'#c4b487','#847157','#493729','#a38258'),edge,.34);
    L('M-13 0 Q-4 -2 9 -.3 M-10 4 Q-3 2 8 3','#30251f9e',.55);texture(p,-14,-7,26,15,168,.58);
   });end()
  }
 }
 function joint(x,y,u,v,r,s,far){
  const d=hypot(u-x,v-y);
  at(x,y,atan2(v-y,u-x),d/20,r/6);
  const k=s/r,W=5.6*k;
  const p=new Path2D();p.moveTo(-2,-5);p.quadraticCurveTo(6,-8,20,-W);p.quadraticCurveTo(24,0,20,W);
  p.quadraticCurveTo(6,7,-2,5);p.quadraticCurveTo(-6,0,-2,-5);
  P(p,far?grad(0,-6,0,6,'#523828','#745035','#322219'):grad(0,-6,0,6,shadow,mid,sun,mid,shadow),edge,.32);
  if(!far){
   L('M1 -2Q9 2 18 -.8 M3 3Q8 4 16 2','#4c332469',.54);
   for(let i=0;i<45;i++)E(1+(i*.327%1)*16,sin(i*17)*2.62,.29,.33,'#3f211f66');
  }end()
 }
 function leg(far,front){
  const z=(far?-1:1)*(plate?6:10);
  const turns=cycle+Math.ceil(abs(seed))+(far?.5:0)+(front?.34:0),q=turns%1;
  const contact=plate?.57:.66,k=max(0,(q-contact)/(1-contact));
  const step=stride*(contact*.5-q+k*k*(3-2*k));
  const lift=(plate?6:3.7)*sin(k*PI)**2;
  const ex=plate?-4:(front?50:-13);
  const footX=X(ex+step,z),floor=(far?-1.24:-.4)-lift;
  const hipX=X(ex,z),hipY=Y(ex,(plate?-43:-23)+nod,z);
  const kneeX=hipX+(front?-5:plate?11:5)+step*.46*C;
  const kneeY=hipY+(plate?16:9)-lift*.56;
  at(footX,floor,-.18*sin(k*tau));
  stamp(far?'sole2':'sole',-7,-9,25,11,()=>{
   const p=P(plate?'M-4 -6Q0 -10 4 -6Q4 -3 12 -2L15 -.4L-1 0Q-5 0 -4 -6Z':'M-6 -5Q-3 -8 4 -6L9 -2Q8 0 2 0L-5 -.2Z',grad(0,-6,0,0,far?shadow:mid,'#916d46','#2b201c'),edge,.44);
   for(let j=0;j<(plate?3:4);j++){
    at((plate?13:7)-j*2.4,-.6-j*.36,-.06,.8,.78);
    P('M-4 -2Q.6 -3 2 -.2Q-1 -1 -3 -.3Z','#3b3025','#201816',.32);end();
   }texture(p,-6,-8,20,8,90,.46)
  });end();
  if(plate){
   const ankleX=footX-4*C-3*lift/6,ankleY=floor-13;
   joint(ankleX,ankleY,footX,floor-4,3.6,3.13,far);
   joint(kneeX,kneeY,ankleX,ankleY,5,3.62,far)
  }else joint(kneeX,kneeY,footX,floor-4,6.12,4.86,far);
  joint(hipX,hipY,kneeX,kneeY,plate?9.5:7.46,plate?5.76:6.23,far);
  if(!far&&armour)for(let j=0;j<3;j++)shield(hipX-3+j*3.4,hipY+sin(j*3)*2,2.1,-.36,.74);
 }
 function hand(far){
  const z=far?-6:6,a=(far?1:-1)*sin(phase),u=X(35,z),v=Y(35,-42+nod,z);
  const elbow=X(27+a*3,z),w=v+12;
  joint(u,v,elbow,w,5,3,far);joint(elbow,w,elbow+10,w+8-a*2,3.6,2.5,far);
  at(elbow+10,w+8-a*2,.35+a*.32);
  E(1,.3,3.6,2.17,far?shadow:mid);
  for(let j=4;j>=0;j--){
   at(2-j*.52,1.1,-.44+j*.25,1-j*.11,1-j*.09);
   L('M0 0Q4 .3 4.7 3',far?shadow:mid,1.5);
   P(j===0?'M3 1Q8 2 5 7Q5 4 2 2Z':'M3 1Q7 3 5 5L3 2Z','#31251f','#201811',.29);end()
  }end()
 }
 const hx=plate?82-14*action:68,hy=(plate?-61-17*action:-23)+nod+.96*sin(phase+.4);
 const chin=action*max(0,sin(phase*2.72));
 function neck(){
  if(!plate)return;
  const knots=[],widths=[];
  for(let i=0;i<=23;i++){
   const u=i/23,k=1-u,x=33*k+hx*u,y=(-44+nod)*k+hy*u+3.9*sin(u*tau);
   knots.push([X(x),Y(x,y)]);widths.push(3.24+5.56*k*k)
  }
  spine(knots,widths);
 }
 function head(){
  at(X(hx),Y(hx,hy),plate?.12-.34*action+.054*sin(phase):.14+.055*sin(phase*.58),.42+.58*C,1);
  if(plate){
   at(0,2,.12*chin);
   P('M-2 0L15 -.36Q14 2 11 2.1L5 3Q0 4 -2 0Z',grad(0,0,0,3,'#231818','#d6af78','#8f572e'),edge,.34);
   end();
   stamp('head',-7,-10,26,19,()=>{
    const p=P('M-5 1Q-5 -6 1 -6.2L5 -5.8Q8 -3.3 14 -3L16 -1.6L16 2Q10 1.56 6 2.2L2 2.5L-2 3Z',grad(0,-6,0,3,'#ffd589','#b36738','#7b331d','#cea46d'),edge,.37);
    P('M-4 -3L3 -4 9 0 2 -1 -3 2Z','#41231c');
    texture(p,-5,-6,22,10,196,.32);
    eye(2,-2.2,1.38);E(13.2,-1.31,1,.43,'#351c15',-.27);
    L('M-1 -4 Q2 -5.6 5 -3.47M5 .6 Q11 -.37 15 .6','#f7c777c9',.58);
    L('M2 2.4Q11 .82 15 1.87','#352319',.47);
   });
  }else{
   stamp('head',-19,-19,52,34,()=>{
    const p=P('M-10 0L-8 -7Q-2 -12 7 -12L19 -9 26 -6 29 0 26 5 17 7Q8 12 -2 8Z',grad(0,-12,0,11,'#b39e70','#8c714c','#46342b','#b18c64','#372c25'),edge,.5);
    texture(p,-11,-13,41,24,570,.58);
    P('M17 -1L27 -4 Q32 -2 29 4L27 3L22 6Z',grad(20,-3,30,5,'#857865','#312c28','#1b1b1f'),edge,.36);
    L('M10 4Q19 5 29 2','#291f1d',.76);
    E(24,-1.7,1.8,.96,'#282021',-.36);
    P('M4 -8Q-6 -9 -16 -15Q-13 -5 -6 -2L3 -1Z',grad(0,-14,0,-2,'#edd7a4','#7a6440','#352a22'),edge,.4);
    P('M5 1L-6 3 -13 9Q-3 11 3 8Z',grad(0,2,0,10,'#eed5a1','#92744e','#4b3931'),edge,.3);
    for(let j=0;j<5;j++)shield(j*5+1,-10+cos(j)+j,3.2,.1*j,.97);
    for(let j=0;j<4;j++)shield(j*4-.3,3.6+.4*sin(j),2.5,-.34,.78);
    E(9,-2,4,3.4,'#342320');eye(9.4,-1.9,1.54);
    shield(7,-5.4,5,-.27,.81);shield(15,-5,3.75,.43,.86)
   });
  }end()
 }
 // Individual pennaceous feathers. Each is anchored at its calamus (0,0).
 function feather(x,y,u,v,w,kind){
  at(x,y,atan2(v-y,u-x),hypot(u-x,v-y)/48,w/10);
  stamp('plume'+kind,-2,-7,52,15,()=>{
   const cols=[['#73919b','#253f4d','#11202b'],['#8cb1b0','#356866','#132f39'],['#f9c580','#ad5527','#6f3023'],['#4f585e','#1c2930','#101825']][kind];
   const p=P('M0 0C8 -3 20 -5 32 -4Q44 -3.8 48 2Q40 5.8 30 5.1L27 4.8 25 3.7 25.6 4.8C16 4 6 2 0 0Z',grad(0,-4,0,6,...cols),'#15222a',.36);
   c.save();c.clip(p);
   for(let i=2;i<42;i+=1.72){
    stroke(i,0,i+6,-5,'#ffdeb543',.28);stroke(i,0,i+4,6,'#f6ddd237',.26)
   }end();
   L('M0 0Q30 -1 47 2','#efe3bc8a',.38)
  });end()
 }
 function wing(far,beat){
  const side=far?-1:1;
  const bend=sin(beat-.48)-sin(beat);
  const shoulder=X(39,side*7),sy=-4+side*4;
  const pitch=.507*sin(beat)+side*(.312+.10*action);
  // Humerus, forearm and hand articulate in sequence. Outer vanes
  // follow the hand through a slightly delayed recovery stroke.
  const flip=side;
  const ex=shoulder-13*C,ey=sy+17*pitch;
  const wx=ex+15*C,wy=ey+18*(pitch+bend*.43);
  for(let i=0;i<12;i++){
   const q=i/11,a=1.24-q*1.03-.19*sin(beat-.7);
   const x=wx-q*9,y=wy+q*9*pitch;
   const reach=37+15*sin(q*PI);
   feather(x,y,x-reach*sin(a),y+reach*cos(a)*(pitch+bend*.91),flip*(12.2-q*2),far?3:0);
  }
  for(let i=0;i<10;i++){
   const q=i/9,x=ex+(wx-ex)*q,y=ey+(wy-ey)*q;
   feather(x,y,x-(30+q*17),y+19*pitch+3*sin(beat),flip*12,far?3:0);
  }
  for(let i=0;i<9;i++){
   const q=i/8,x=shoulder+(ex-shoulder)*q,y=sy+(ey-sy)*q;
   feather(x,y,x-31,y+12*pitch,flip*10,far?3:1)
  }
  stroke(shoulder,sy,ex,ey,'#233d40',8);
  stroke(ex,ey,wx,wy,'#20373b',7);
  for(let i=0;i<10;i++){
   const q=i/9,x=ex+(wx-ex)*q,y=ey+(wy-ey)*q;
   feather(x+1,y,x-17,y+18*pitch,flip*8,far?0:1);
   feather(x+2,y,x-10,y+8*pitch,flip*6,far?3:2);
  }
  for(let j=0;j<3;j++){
   at(wx-2*j,wy+j*3*pitch,-.27*j*flip,1,flip);
   L('M0 0Q4 2 6 7','#c58551',1.74);
   P('M5 5Q11 8 6 11Q8 8 4 6Z','#1d1919');end()
  }
 }
 function fly(){
  const beat=t*10.3+seed;
  at(0,0,-.08+.043*cos(beat)-.15*action);
  wing(true,beat);
  const twitch=.13*sin(t*2.9+seed)+.17*action;
  at(2,1,twitch,C,.77+.27*action);
  for(let j=21;j>=0;j--){
   const x=-3.73*j,y=.00125*x*x;
   for(const s of [-1,1])feather(x,y,x-19,y+s*(11-4*(j/21)**3),s*6.1,j>17?0:1)
  }
  L('M0 0 Q-35 0 -82 8','#966340',1.5);
  L('M0 0 Q-35 0 -82 8','#fed189',.43);end();
  for(const s of [-1,1]){
   at(X(12,s*7),7+.6*s,-.49+.07*sin(beat+s),C,1);
   L('M0 -6 Q5 7 -14 4L-24 2','#63371e',3.6);
   L('M0 -6 Q5 6 -14 3L-24 1','#d4a35b',1.9);
   for(let j=0;j<3;j++){
    at(-23,2,.28*j-.24);
    L('M0 0L-9 0','#bd8243',1.31);L('M-8 0Q-11 0 -10 4','#201d20',1.1);end()
   }end()
  }
  at(0,0,0,C,1);
  stamp('body',-18,-35,120,58,()=>{
   const p=P('M-15 -1Q-4 -5 4 -10Q25 -18 51 -12L63 -19C68 -25 80 -24 84 -18L98 -12 95 -9 79 -9Q67 -6 58 4Q39 21 14 13Q4 11 -15 -1Z',grad(0,-22,0,15,'#d48946','#954322','#413030','#c7894b','#e5bc7d'),edge,.52);
   texture(p,-10,-25,98,40,1210,.54);
   for(let j=0;j<17;j++){
    const x=3+j*3.6;
    feather(x+4,-8,x-14,-5+sin(j*.23)*4,7,1);
    feather(x+1,-2,x-13,3+sin(j*.32)*4,8,0);
   }
   P('M53 -12Q69 -18 84 -17L91 -13 78 -13 60 -8Z','#2c2423');
   L('M57 -15 Q73 -24 83 -17.6','#fbc887',1.24);
   P('M82 -16L98 -12 96 -9 80 -9 86 -11Z',grad(82,-16,87,-9,'#e2b171','#844a26','#ce8543'),edge,.36);
   E(87,-13.4,1.28,.48,'#302022',.3);
   L('M79 -11.2L97 -11','#251b1a',.56);
   eye(74,-15.8,2.2)
  });end();
  wing(false,beat);end()
 }
 c.save();c.lineCap=c.lineJoin='round';
 if(bird)fly();
 else{
  leg(true,false);if(plate)hand(true);else leg(true,true);
  tail();neck();
  at(0,nod+breath,0,C,1);torso();end();
  leg(false,false);if(plate)hand(false);else leg(false,true);
  head()
 }
 c.restore()
};
})();
