// Seabed animals in oblique view. Soft tissues, pigmentation and timing of
// movements are reconstructions. Only the material on a rigid part is cached.
(() => {
'use strict';
const {PI,sin,cos,sqrt,abs,max,min,hypot,atan2}=Math, tau=PI*2;
const textures=new Map();
const hash=n=>{const q=sin(n*196.4517+89.73)*47283.72;return q-Math.floor(q)};
const mix=(a,b,u)=>a+(b-a)*u;
function hallNeck(t,{seed=0,action=0,yaw=0}){
 const step=2.22*t+seed,turn=.66*yaw,cr=cos(turn),sr=sin(turn);
 const mid=x=>6+3.1*((x+18)/65)**2+1.3*sin(step*.64-x*.056);
 const headAngle=-.23+.11*sin(t*.81+.53*seed+1)+.86*action;
 // Arc-length along the neck controls the head, mouth and three probing pairs.
 function neck(u,z=0){
  const x=32+u*56*(1-.21*headAngle**2),y=mid(32)+u*u*44*headAngle;
  return [cr*x-sr*z,y+.145*(sr*x+cr*z)];
 }
 return {step,mid,headAngle,neck};
}
window.paintSeafloor=function(ctx,id,t=0,variant,pose={}){
 const {yaw=0,action=0,effort=0,seed=0}=pose;
 const beat=t*.81+.53*seed,turn=.66*yaw,cr=cos(turn),sr=sin(turn);
 // z increases toward the viewer. Far and near limbs rotate around a shared axis.
 const screen=(x,y,z=0)=>[cr*x-sr*z,y+.145*(sr*x+cr*z)];
 let c=ctx;
 const m=c.getTransform(),fine=hypot(m.a,m.b)>1.18;
 const save=(x=0,y=0,r=0,sx=1,sy=1)=>{
   c.save();const co=cos(r),si=sin(r);
   c.transform(co*sx,si*sx,-si*sy,co*sy,x,y);
 };
 const end=()=>c.restore();
 const stops=(g,colors)=>{colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const G=(x,y,a,b,...colors)=>stops(c.createLinearGradient(x,y,a,b),colors);
 const H=(x,a,...colors)=>G(x,0,a,0,...colors);
 const V=(y,b,...colors)=>G(0,y,0,b,...colors);
 const R=(x,y,r,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,r),colors);
 function paint(fill,line,w=.42){
   if(fill){c.fillStyle=fill;c.fill()}
   if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
 }
 function path(x,y){c.beginPath();c.moveTo(x,y)}
 function q(x,y,a,b,X,Y,line,w=.4){
   path(x,y);c.quadraticCurveTo(a,b,X,Y);paint(null,line,w);
 }
 function oval(x,y,w,h,fill,line,lw,angle=0){
   c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);paint(fill,line,lw);
 }
 function flecks(x,y,w,h,n,r,k){
   for(let i=0;i<n;i++){
     const a=i*3+k,p=x+w*hash(a),v=y+h*hash(a+1),s=r*(.12+.88*hash(a+2)**2);
     oval(p,v,s,.56*s,i%3?'#180d2548':'#fff3ca74',null,0,.81*cos(i));
   }
 }
 function stamp(key,x,y,w,h,job){
   let layer=textures.get(key);
   if(!layer){
     const W=w*5,H=h*5;
     if(typeof OffscreenCanvas==='function')layer=new OffscreenCanvas(W,H);
     else if(typeof document==='object'){
       layer=document.createElement('canvas');layer.width=W;layer.height=H;
     }else layer=new ctx.canvas.constructor(W,H);
     const target=c;c=layer.getContext('2d');c.scale(5,5);c.translate(-x,-y);
     c.lineCap=c.lineJoin='round';job();c=target;textures.set(key,layer);
   }
   c.drawImage(layer,x,y,w,h);
 }
 function shadow(x,y,a,b){
   save(x,y,0,a,b);
   oval(0,0,1,1,R(0,0,1,'#09182486','#08151f66','#09182200'));end();
 }
 // Royal Ontario Museum, Hallucigenia sparsa. The hindmost walking
 // lobopods lack a pair of spines. The first spines overlie thin lobopods.
 function hallucigenia(){
   const {step,mid,headAngle,neck}=hallNeck(t,pose),urge=1+.26*effort;
   const slope=x=>atan2(mid(x+1)-mid(x-1)+.29*sr,2*cr);
   const legX=i=>-77+16.2*i;
   shadow(-22*cr,51,82,7);
   // Walk using opposing waves. The return stroke lifts the foot and folds
   // the soft limb, leaving its tip almost stationary during contact.
   function leg(i,side){
     const x=legX(i),a=step-i*1.06+(side<0?PI:0),lift=max(0,sin(a))**2;
     const [X,Y]=screen(x,mid(x)+3,side*4);
     const [fx,fy]=screen(x-5+4.4*cos(a)*urge+(side<0?5:0),48-9*lift*urge,side*13);
     const dx=fx-X,dy=fy-Y,far=side<0;
     save(X,Y,-atan2(dx,dy),far?.91:1,hypot(dx,dy)/40);
     const bend=-4.4+4.1*lift+1.25*sin(a-.5),r=4.3+.42*sin(i);
     path(-r,-1);
     c.bezierCurveTo(bend-3,9,bend-2.5,19,-1.8,39);
     c.quadraticCurveTo(-.6,42,2,39);
     c.bezierCurveTo(bend+3.2,22,bend+5,13,r+1,-.4);c.closePath();
     paint(far?H(-6,4,'#132433','#37565a','#152a30'):H(-7,4,'#173645','#5d9e91','#b7d4ad','#6eaca1','#1c4851','#0f3038'),'#0e2b35',.53);
     save();c.clip();
     for(let j=0;j<12;j++){
       const y=3+j*3.1;
       q(-10,y-1,0,y+2.6,8,y-1,'#021f306a',.52);
       if(!far)q(-9,y-.38,0,y+3.3,8,y-.37,'#fff7c772',.47);
     }
     if(!far&&fine)flecks(-6,0,10,39,28,.51,i*19);
     end();
     oval(.25,39.1,2.1,1.42,far?'#284247':'#8db791','#163236',.48);
     // Two terminal hooks turn back toward the sole.
     for(let k=0;k<2;k++){
       const g=k*2.1-1;
       path(g-1,39.5);c.quadraticCurveTo(g,44,g-3.3,44.4);
       c.quadraticCurveTo(g+1.8,45.1,g+1,39.4);
       paint(V(39,45,'#f7cc96','#97513a','#201a27'),'#221926',.39);
     }
     end();
   }
   function spine(i,side){
     const x=legX(i+1)+side*1.24,z=side*5;
     const h=42+14*sin(i*PI/6),dx=-23+3.6*i;
     const [X,Y]=screen(x,mid(x)-5,z);
     const [a,b]=screen(x+dx+side*1.7,mid(x)-5-h,z+side*8);
     save(X,Y,atan2(a-X,Y-b),(side<0?.85:1)*(.92+sin(PI*i/6)*.15),hypot(a-X,b-Y)/55);
     stamp('needle'+side,-8,-57,16,63,()=>{
       path(-3.65,.5);c.quadraticCurveTo(-2,-32,0,-55);
       c.bezierCurveTo(1.4,-43,4.8,-16,3.5,1);c.closePath();
       paint(H(-3.6,3.6,'#3e282b','#c87d48','#ffdf93','#a76949','#352c38'),'#302633',.46);
       save();c.clip();
       c.fillStyle=V(-55,0,'#372435e6','#47213bbb','#fff3ba19','#653238b6');
       c.fillRect(-6,-56,12,59);
       // Shallow, distally pointing scales run in offset diagonal rows.
       // Their relief is enlarged for visibility (Smith et al. 2013).
       for(let j=0;j<45;j++){
         const y=-7-j*.85;
         for(let k=-4;k<=4;k++){
           const x=(k+(j%2)*.5)*.82,r=.83*sin(PI*(j+4)/51);
           path(x-.33,y);c.lineTo(x-.02,y-r*1.44);c.lineTo(x+.34,y+.1);
           paint('#52283189');
           q(x-.27,y-.1,x-.17,y-.82*r,x-.02,y-r*1.4,'#ffffcc87',.17);
         }
       }
       for(let j=-3;j<=3;j++)
         q(j,-8,j*.73,-28,0,-54,j%2?'#321e343b':'#ffecaf3f',.22);
       q(-2,-5,-1.7,-33,0,-54,'#fff4bdba',.46);
       flecks(-3,-51,7,50,69,.32,16);end();
       path(-6,1);c.quadraticCurveTo(-3.6,-3,-3.7,-8);
       c.quadraticCurveTo(0,-6,3.64,-8);c.quadraticCurveTo(4,-2,6,1);
       c.quadraticCurveTo(1,7,-6,1);
       paint(H(-5,6,'#284542','#c29c58','#ffe084','#4c7a6c','#1c383a'),'#294340',.5);
       save();c.clip();
       for(let j=0;j<4;j++){
         q(-5,-7+2*j,0,-4+2.25*j,5,-7+2*j,'#fff5bcb3',.47);
         q(-5,-6.6+2*j,0,-3.42+2.25*j,5,-6.6+2*j,'#1a2a3276',.53);
       }
       flecks(-6,-7,12,11,42,.47,55);end();
       if(side<0){c.globalCompositeOperation='source-atop';c.fillStyle='#061f3e82';c.fillRect(-8,-57,16,63)}
     });
     end();
   }
   function probe(i,side){
     const u=.078+i*.233,a=beat*2.86+i*.95+side;
     const [x,y]=neck(u,side*5),[tx,ty]=neck(u+.32+.09*i,side*(14+3*sin(a)));
     const Y=min(51,ty+22+5*sin(a)+9*action),X=tx+5*cos(a+.51)+side*2.6+2.2*sin(beat-.3*i);
     const bend=8*sin(a),far=side<0;
     path(x-1.85,y);c.bezierCurveTo(x+2+bend,y+16,X-11,Y-9,X,Y);
     c.bezierCurveTo(X-7,Y-10,x+6+bend,y+17,x+2.3,y);
     paint(far?'#345c61':V(y,Y,'#4d9387','#bddcae','#d4a367'),'#173842',.52);
     if(!far){path(x-.8,y);c.bezierCurveTo(x+3+bend,y+16,X-10,Y-9,X,Y);paint(null,'#ffeab192',.61)}
   }
   for(let i=0;i<7;i++){leg(i,-1);spine(i,-1)}
   for(let i=0;i<3;i++)probe(i,-1);
   // The trunk tapers behind the last legs. Its annuli are laid along a
   // rolling longitudinal curve, independently of the limbs.
   function contour(x,s){
     const r=(10.6+.48*cos(.73*x))*(x<-77?sqrt(max(0,1-((x+77)/16)**2)):1);
     const v=max(0,(x-30)/58);
     const [X,Y]=x<32?screen(x,mid(x)):neck((x-32)/56);
     return [X,Y+s*r*(1-.48*v)];
   }
   c.beginPath();for(let i=0;i<=90;i++)c.lineTo(...contour(-93+181*i/90,-1));
   for(let i=90;i>=0;i--)c.lineTo(...contour(-93+181*i/90,1));
   c.closePath();
   paint(G(...screen(0,-5),...screen(-2*sr,20),'#ffdfa3','#66bba8','#408f86','#163d4b','#112a3c'),'#102a37',.75);
   save();c.clip();
   save(0,0,atan2(.145*sr,cr),cr,1);
   stamp('trunk',-94,-18,187,68,()=>{
     for(let i=0;i<12;i++){
       const x=-87+i*15.5;
       oval(x,-2,5.7,7.6,'#b76a388a',null,0,.1);
       oval(x-1,.6,2.28,3.1,'#ffca75ae');
       oval(x+2,9,4.6,2.8,'#0c3b486b');
       oval(x+2,9,1.76,1,'#ffdc8faa');
     }
     flecks(-93,-8,187,33,1110,.94,21);
   });end();
   // Follow the changing curvature with a band of diffuse light and a narrow
   // dorsal reflection. The creases continue along the exposed neck.
   for(let j=0;j<6;j++) {
     const u=.43-.23*j;
     c.beginPath();
     for(let i=0;i<=28;i++)c.lineTo(...contour(28+i*2.12,u));
     paint(null,['#356663c2','#508679b3','#86ba9aa8','#a7d8a898','#fbe19894','#ffedb398'][j],5.5-.63*j);
   }
   for(let i=0;i<44;i++){
     const x=-90+i*4,[a,b]=contour(x,-1),[u,v]=contour(x,1);
     q(a,b,u-4,(b+v)/2,u,v,'#0c293c76',.65);
     q(a+1,b,u-3,(b+v)/2,u+1,v,'#fcf8bf6b',.46);
   }
   end();
   for(let i=0;i<7;i++){
     leg(i,1);spine(i,1);
     const x=legX(i),[a,b]=screen(x,mid(x)+4,5);
     oval(a,b,5.28,4.37,V(b-5,b+4,'#3c877900','#548980','#81b694','#4e827900'),null,0,slope(x));
   }
   for(let i=0;i<3;i++)probe(i,1);
   const [hx,hy]=neck(1);
   save(hx,hy,atan2(1.5*headAngle+.14*sr,cr),1+.058*sr,1+.058*sr);
   oval(0,0,11,7.25,R(-3,-4.8,13,'#ffedb2','#8bb698','#366963','#132d36'),'#153640',.58);
   save();c.clip();flecks(-11,-7,22,14,71,.57,38);end();
   // Small simple eyes, and a terminal rather than a ventral mouth.
   if(sr>.25)oval(6.2,-4.5,1.5,1.2,'#0d1925');
   oval(2.5-3*sr,-1.85,2.35,2.02,'#091c23','#e7cb86',.68);
   oval(1.72-3*sr,-2.52,.69,.43,'#e9fff9');
   const gape=(.43+.57*action)*(.83+.15*sin(5.5*t));
   save(9.84,1.57,.23,.34+.43*max(0,sr)+.17*gape,.79+.32*gape);
   oval(0,0,2.82,2.77,'#653037','#f1bd79',.54);
   oval(0,0,1.74+gape*.29,1.74+gape*.29,'#1f1828');
   if(fine)for(let j=0;j<14;j++){
     save(0,0,j*tau/14);
     path(-.44,-2.47);c.lineTo(.42,-2.48);c.lineTo(.17,-1.21-.42*gape);
     c.lineTo(-.23,-1.31-.42*gape);c.closePath();paint(j%2?'#e2ae72':'#ffd795');
     end();
   }
   end();
   end();
 }
 // Wiwaxia corrugata. The flattened dorsolateral blades rise between
 // overlapping bundles of ribbed sclerites. The underside stays unarmoured.
 function wiwaxia(){
   const wave=(x)=>sin(2.15*t-.077*x+seed)*(1.15+.64*effort);
   const top=x=>41-52*sqrt(max(0,1-(x/95)**2))+wave(x)+4*action*max(0,x/94);
   const foot=x=>51+3*sqrt(max(0,1-(x/91)**2))+wave(x)*.46;
   const edge='#3c202b';
   shadow(0,54,104,7.6);
   function scale(type,far){
     stamp('shell'+type+far,-3,-11,36,22,()=>{
       path(0,0);
       c.bezierCurveTo(6,-7,19,-9.5,31,-2.6);
       c.bezierCurveTo(25,3.7,13,8.9,5,4.3);
       c.quadraticCurveTo(1,4,0,0);
       const palette=[
         ['#52252d','#bc5039','#eea14e','#a2402b','#592330'],
         ['#563330','#d68642','#f1be69','#b8552d','#55253a'],
         ['#371d33','#974245','#c56038','#8f3429','#431f2c'],
         ['#542831','#dd6438','#f7b254','#9e392b','#4e2330']
       ][type];
       paint(V(-8,8,...palette),edge,.69);
       save();c.clip();
       c.fillStyle=H(0,32,'#4c142694','#f9985318','#ffc76e45','#441830a3');
       c.fillRect(-1,-10,34,21);
       for(let j=-3;j<=3;j++){
         q(1,j*.41,12,j*3.6,30,-2+j*1.11,'#54262aa2',.93);
         q(1,j*.41-.5,12,j*3.6-.67,30,-2+j*1.11,'#ffe39bca',.41);
       }
       for(let i=0;i<18;i++){
         const u=4+1.43*i;
         q(u,-7,u+3.68,-1.25,u+1,8,i%2?'#ffe9aa52':'#300f244a',.23);
       }
       q(1,-1,16,-14,31,-2,'#ffdc8cc7',.99);
       flecks(3,-8,28,16,93,.51,169*type);
       c.fillStyle=H(0,32,'#3212228b','#46163600','#ffe66a00','#ffe6a163');
       c.fillRect(-1,-10,34,21);
       if(far){c.fillStyle='#1b173364';c.fillRect(-1,-10,34,21)}
       end();
     });
   }
   function blades(side){
     for(let i=0;i<9;i++){
       const x=-61+i*15.4+side*2,y=top(x)+10,z=side*13,far=side<0;
       const h=28+27*sin(i*PI/8)+3.1*cos(i*7.32+side),sweep=-34+4.7*i+side*1.7+1.77*cos(i*15.33);
       const [X,Y]=screen(x,y,z),[u,v]=screen(x+sweep,y-h,z+side*(11+5*sin(i)));
       save(X,Y,atan2(u-X,Y-v),(.84+.22*sin(i*PI/8))*(far?.9:1),hypot(u-X,v-Y)/66);
       stamp('blade'+side,-9,-68,18,75,()=>{
         path(-3,3);c.bezierCurveTo(-11,-19,-4,-48,0,-66);
         c.bezierCurveTo(4,-50,11,-19,4,3);c.closePath();
         paint(H(-7,7,'#482030','#a73d32','#ffe69e','#e2813f','#932d2d','#361e2d'),edge,.66);
         save();c.clip();
         c.fillStyle=V(-66,2,'#2e192d','#511d39aa','#ffdf9552','#742b3249','#371c31a8');
         c.fillRect(-9,-67,18,74);
         for(let j=-3;j<=3;j++){
           q(1+j,-1,j*3,-23,0,-65,'#4e1a329e',.73);
           q(.63+j,-1,j*3-.42,-23,0,-65,'#ffd89598',.38);
         }
         for(let j=0;j<36;j++){
           const y=-54+j*1.45;
           q(-8,y-4,0,y+4,8,y-4,j%2?'#fff0ab57':'#671b285e',j%6?.29:.64);
         }
         flecks(-7,-59,14,58,116,.8,87);
         q(-4,1,-9,-27,0,-66,'#fff4b1cc',1.2);
         if(far){c.fillStyle='#1f183051';c.fillRect(-9,-67,18,74)}
         end();
       });end();
     }
   }
   blades(-1);
   // The sole progresses in shallow waves under the edge of the armour.
   save(0,0,atan2(.145*sr,cr),cr,1);
   path(-83,29);c.quadraticCurveTo(-96,47,-81,foot(-81));
   for(let x=-81;x<=91;x+=2)c.lineTo(x,foot(x));
   c.bezierCurveTo(105,54,90,24,73,19);c.lineTo(-80,20);c.closePath();
   paint(V(28,56,'#3c1b30','#7d4431','#d9935e','#542234'),edge,.83);
   for(let i=-81;i<=88;i+=3){
     const w=wave(i);
     q(i,41,i+w*1.6,47,i,foot(i),i%2?'#29173192':'#ffe7ac6e',.94);
   }
   // Anterior oral region reaches the sediment under the low leading edge.
   oval(86+4*action,48+3*action,7.8,4.7,V(46,54,'#e7a66d','#733731','#562134'),edge,.73);
   if(action>.1){
     save(89+4*action,50+3*action,.14,action,1);
     oval(0,0,3.61,1.67,'#36202b','#f5bf74',.51);
     // Glimpse of the pair of toothed plates underneath the leading edge.
     if(fine)for(const d of [-1,1]){
       const v=d*(.89+.21*sin(7*t));
       for(let j=-3;j<=3;j++){
         path(.78*j-.31,v);c.lineTo(.78*j+.32,v);
         c.lineTo(.78*j+.08,v-.63*d);paint('#f5c273');
       }
     }
     end();
   }
   path(-91,43);for(let x=-91;x<=91;x+=2)c.lineTo(x,top(x));
   c.quadraticCurveTo(92,51,0,49);c.quadraticCurveTo(-89,51,-91,43);
   paint(V(-11,49,'#e2a258','#b45a37','#823736','#391829'),edge,.88);
   save();c.clip();
   stamp('undercoat',-96,23,192,32,()=>{
     for(let k=-12;k<=12;k++){
       const x=k*7.4;
       path(x-5,33);c.quadraticCurveTo(x-4,44,x+4*sin(5*k),51);
       c.quadraticCurveTo(x+5,45,x+5,32);
       paint(H(x-5,x+5,'#2b1028','#813b2e','#a3513a','#31162c'),edge,.35);
       q(x-2,37,x-2,45,x+4*sin(5*k),50,'#ffb76266',.48);
     }
     flecks(-96,23,192,32,580,.54,123);
   });end();end();
   // Nine transverse files of imbricated bundles. Lamellae along the
   // flanks are narrower than the broad plates across the back. The two
   // long spine rows protrude from between the upper and dorsal bundles.
   for(let row=0;row<7;row++){
     if(row===2)blades(1);
     const u=row/6,angle=u*1.45-.18;
     for(let i=0;i<9;i++){
       const q=(i-4)/4,idx=i+row*9;
       for(let k=0;k<2;k++){
         const variation=hash(idx*37+k);
         const x=(74+6*u)*q+(k-.5)*(8.6+1.06*u)+(row%2)*2.8+1.9*(variation-.5);
         const height=foot(x)-top(x);
         const z=sin(angle)*38*sqrt(max(.04,1-q*q*.7));
         const y=top(x)+height*(.11+.591*u)+1.7*(k-.5)+1.72*(hash(idx)-.5);
         const [X,Y]=screen(x,y,z);
         const d=1.55+.89*q+.10*u-.19*(k-.5)+.11*(variation-.5)+.023*wave(x);
         const len=(1-.35*u)*(1-.28*q*q)*(.97+.08*variation);
         const [dx,dy]=screen(x-len*28*cos(d),y+len*18*sin(d),z+5.6*u);
         save(X,Y,atan2(dy-Y,dx-X),hypot(dx-X,dy-Y)/31,(1.08+.032*u-.075*abs(q))*(1-.08*k));
         scale(Math.floor(hash(idx*.747+k*.93)*4),row>4);end();
       }
     }
   }
 }
 // Ordovician camerate-style crown with five primary rays. Paired arms
 // and their alternating pinnules illustrate a suspension-feeding fan.
 function crinoid(){
   const current=.82*sin(beat)+.35*sin(beat*.5+1.3),open=1-.2*action;
   const stem=u=>[u*u*(6*current+3*sin(2.7*u-beat)),161-177*u];
   // Keep the near and far rays on their respective sides of the cup.
   const [X,Y]=stem(1),swirl=turn*.27+.11*sin(beat);
   shadow(0,162,32,5.8);
   // Cemented attachment disc and irregular, low flanges.
   for(let i=0;i<12;i++){
     const a=i*2.4,dx=cos(a)*(13+8*hash(i));
     path(-5,146);c.quadraticCurveTo(dx*.46,157,dx,161+sin(a)*3);
     c.quadraticCurveTo(dx*.19,165,2,156);
     paint(V(151,164,'#edbd72','#8b5848','#302738'),'#342634',.57);
   }
   for(let i=0;i<37;i++){
     const [x,y]=stem(i/37),[u,v]=stem((i+1)/37);
     const r=5.25+.43*cos(i*PI)+2.4*(1-i/37)**9+2.3*(i/37)**11;
     save(x,y,atan2(u-x,y-v),r/6,1);
     stamp('column'+i%2,-8,-7,16,10,()=>{
       path(-6,-5);c.lineTo(-6,0);c.quadraticCurveTo(0,2.5,6,0);c.lineTo(6,-5);
       c.quadraticCurveTo(0,-7,-6,-5);
       paint(H(-6,6,'#633a3b','#f5bd77','#ba744f','#5b3039','#462637'),'#432134',.47);
       oval(0,-5,5.9,1.2,'#d2a16a','#ffe694',.46);
       for(let k=-4;k<=5;k+=2)q(k,0,k-.43,-2,k,-4,'#4d28468c',.38);
       q(-5,-1,0,.81,6,-1,'#ffc4868a',.52);
       flecks(-6,-4,12,5,21,.76,i%2*14);
     });end();
   }
   const rays=[];
   // A few drifting particles enter the fan. Only near-side captures are
   // shown travelling down a groove towards the cup, for legibility.
   if(fine){
     for(let j=0;j<28;j++){
       const n=((j*.618+t*.10)%1),x=-95+190*n+4.3*current,y=-147+104*hash(j*16)+4*sin(beat+j*5);
       const r=.42+.78*hash(j*8.4);
       oval(x,y,r,r*.74,'#6885699d','#ffcf818a',.33);
     }
   }
   for(let i=0;i<5;i++){
     const az=(i+.26)*tau/5+swirl;
     rays.push({i,az,z:sin(az)});
   }
   rays.sort((a,b)=>a.z-b.z);
   // Small feather-bearing ossicles follow the tangent of their own arm.
   function feather(far,n){
     stamp('feather'+far+n,-15,-15,30,21,()=>{
       const ink=far?'#46253c':'#6c2d34';
       for(const dir of [-1,1]){
         const y=dir<0?-2:1,x=dir*(10+n);
         path(0,y+1.6);c.quadraticCurveTo(x*.75,y-1.5,x,y-10.8);
         c.quadraticCurveTo(x*.4,y-3,0,y-1.45);c.closePath();
         paint(far?'#b26350':G(0,y,x,y-11,'#983e39','#ffba60','#f8d79c'),ink,.45);
         q(0,y-1,x*.54,y-3,x,y-10.6,far?'#ffbb764e':'#fff4c9a9',.62);
         for(let j=0;j<3;j++){
           const u=.21+j*.168;
           q(x*u,y-5*u-3.2*u*u,x*u+dir*.6,y-u*6-2*u*u,x*u+dir*2,y-u*6-1.6*u*u,ink,.4);
         }
       }
       // Minute tube feet alongside the pinnules.
       for(const d of [-1,1]){
         const y=d<0?-2:1;
         for(let j=0;j<6;j++){
           const u=.24+.11*j,x=(10+n)*u*d,b=y-.61-4.2*u-4.89*u*u;
           q(x,b,x+1.7*d,b-.76,x+2.66*d,b-2.32,'#ffe1adbd',.39);
           oval(x+2.66*d,b-2.32,.32,.32,'#fff0ba');
         }
       }
       path(-2.48,3.72);c.lineTo(-2.32,-4.5);c.lineTo(2.5,-4.5);c.lineTo(2.57,3.9);c.closePath();
       paint(far?H(-2,2,'#542741','#b56651','#522437'):H(-2,2,'#873632','#ffdf87','#b65332','#593042'),ink,.38);
       q(-2.4,2.1,0,3.5,2.4,2.1,'#572339',.71);
       q(-2.4,1.37,0,2.75,2.4,1.37,'#fff6bb93',.6);
       oval(.4,-1,.68,.69,far?'#cf9761':'#fff4ab');
     });
   }
   function ray({i,az,z}){
     const far=z<0,v=cos(az);
     const ax=X+17*v,ay=Y-22+z*4;
     const forkX=ax+8*v,forkY=ay-10.7;
     q(ax,ay+3,ax+v*3,ay-7,forkX,forkY,'#4b2737',9.8);
     q(ax,ay+3,ax+v*3,ay-7,forkX,forkY,far?'#b56951':'#d5874d',7.9);
     for(let j=0;j<3;j++){
       const u=j/3;
       q(ax+8*v*u-3.4,ay-10*u,ax+8*v*u,ay-10*u+1,ax+8*v*u+3.4,ay-10*u,'#ffd37d',.83);
     }
     for(const d of [-1,1]){
       // At feeding height the branches form a filtration fan broadside to
       // the current, while the bases remain radially arranged at the cup.
       const a=az+d*.29,side=([2,0,-2,-1,1][i]*.42+d*.105);
       const curl=sin(beat*1.21+i*1.42+d)*.04;
       const spread=.86*side*open+.09*swirl*z;
       let x=forkX+d*1.7,y=forkY;
       const length=108+6*sin(a)-5*abs(side);
       const groove=fine&&!far?[[ax,ay+1],[x,y]]:null;
       for(let j=0;j<21;j++){
         const u=j/21,tip=u**3;
         const sway=sin(beat-2.71*u+i*.25)*(.064+.041*effort);
         const r=spread*(.69+.34*sin(u*PI))+.04*current+sway+curl*u
                 -side*tip*(.9+action*.78)+swirl*.1+.14*d*(1-u);
         const k=length/21,xx=x+k*sin(r),yy=y-k*cos(r);
         const size=1.14-.32*u-.46*u**5;
         save((x+xx)/2,(y+yy)/2,r,size*(1+.14*z),k/6);
         feather(far,(j+i)%2);end();x=xx;y=yy;
         if(groove)groove.push([x,y]);
       }
       if(groove){
         c.beginPath();for(const p of groove)c.lineTo(...p);
         paint(null,'#672732a1',1.34);paint(null,'#fdc581ae',.49);
         const cycle=(t*.141+hash(4*i+d))%1;
         const s=(1-cycle)*(groove.length-1),j=Math.floor(s),k=s-j;
         if(j<groove.length-1){
           const [a,b]=groove[j],[u,v]=groove[j+1],x=mix(a,u,k),y=mix(b,v,k);
           oval(x,y,1.66,1.46,'#ffd08c','#713e32',.54);
           oval(x-.43,y-.52,.72,.41,'#fffbd9');
         }
       }
       oval(x,y,1.1,1.4,far?'#cf8061':'#ffd289','#613539',.44);
     }
   }
   for(const r of rays)if(r.z<0)ray(r);
   save(X,Y,.043*current);
   path(-7,3);c.bezierCurveTo(-11,-7,-25,-11,-22,-23);
   c.quadraticCurveTo(0,-32,22,-23);c.bezierCurveTo(25,-11,11,-7,7,3);c.closePath();
   paint(H(-22,22,'#763537','#e59a59','#bc5b41','#612738','#422336'),'#442634',.87);
   save();c.clip();
   for(let row=0;row<4;row++){
     const y=-2-row*6.84;
     for(let i=-3;i<=3;i++){
       const x=(i+.5*(row%2))*8.68+turn*2;
       path(x-5,y-2.1);c.lineTo(x,y-5.4);c.lineTo(x+5,y-2.12);c.lineTo(x+4.5,y+2);
       c.lineTo(x,y+4.9);c.lineTo(x-4.54,y+1.81);c.closePath();
       paint(R(x-1,y-2,8,'#ffde8a','#cf7040','#75323a','#5b2737'),'#562a36',.68);
       oval(x,y,1.56,1.19,'#a45341','#ffcd77',.56);
     }
   }
   c.fillStyle=H(-22,22,'#53263587','#ffd8683a','#65172e4d','#211d31be');c.fillRect(-26,-32,52,36);
   if(fine)flecks(-24,-28,48,34,95,.86,58);
   end();
   oval(0,-23,21,4.83,V(-28,-18,'#db9058','#793236','#411e32'),'#f8bc6d',.58);
   end();
   for(const r of rays)if(r.z>=0)ray(r);
 }
 c.save();c.lineJoin=c.lineCap='round';
 if(id==='hallucigenia')hallucigenia();
 if(id==='wiwaxia')wiwaxia();
 if(id==='crinoid')crinoid();
 c.restore();
};
window.paintSeafloor.headPosition=(t,pose)=>hallNeck(t,pose).neck(1);
})();
