// All paths and gestures are functions of the same scene clock. Velocities in
// the body painters are in units per second (one body length = 200 units).
(() => {
'use strict';
const {abs,sin,cos,min,max,floor,PI}=Math, tau=PI*2;
const clamp=x=>min(1,max(0,x)), wrap=(x,p)=>x-floor(x/p)*p;
const cross=(x,m)=>wrap(x+m,1+2*m)-m;
function ramp(t,a,b){
 const k=clamp((t-a)/(b-a));return k*k*(3-2*k);
}
const pulse=(t,a,b,c,d)=>ramp(t,a,b)-ramp(t,c,d);
function integral(t,a,b){
 const k=clamp((t-a)/(b-a));
 return (b-a)*k*k*k*(1-.5*k)+max(0,t-b);
}
// Integral of a repeating smooth pause. Using this distance as the gait clock
// keeps planted feet still while an animal looks around or lowers its head.
function rest(t,period,a,b){
 const n=floor(t/period),u=t-n*period;
 return n*(b-a)+integral(u,a-.5,a+.5)-integral(u,b-.5,b+.5);
}
const roots={charnia:.46,stromatolite:.42,alga:.46,bangio:.46,tribrachidium:.25};
const crawlers=new Set(['kimberella','spriggina','dickinsonia']);
const flight=new Set(['pterosaur','archaeopteryx','swallow']);
// Approximate muzzle coordinates in the feeding pose, relative to the feet.
const mouths={sauropod:[104,102],plateosaurus:[82,79],stegosaurus:[95,5],triceratops:[89,5],hadrosaur:[90,16],reindeer:[69,4],mammoth:[78,6],rhino:[57,6],gomphothere:[78,7],earlyhorse:[94,5],horse:[94,6]};
const pauses={sauropod:4.4,stegosaurus:2.9,plateosaurus:3.6,triceratops:3.6,hadrosaur:7.5,earlyhorse:3.2,
 mammoth:5,rhino:2.8,gomphothere:4.6,horse:7.2,reindeer:3.4,ankylosaurus:5.4,gastornis:3.6,human:5.1,deer:3.8};
function stop(id,rank){return (pauses[id]||4)+rank*.95}
function closeup(id,t){
 const u=wrap(t,7);
 return {yaw:.85*sin(.69*t+.34),effort:.53+.38*sin(1.6*t),seed:1,action:id==='heron'?pulse(u,2,2.36,2.44,3.16):pulse(u,1.8,2.9,3.9,5),feed:-1};
}
// The fish/whale ahead veers first. The pursuer reaches the same point later.
// A shared orbit keeps their separation stable for extended projections.
function pursuit(o,t,z,rank){
 const fish=o.id==='ganoid',prey=fish||o.id==='dorudon';
 const whale=!fish&&o.id!=='ichthyosaur';
 const period=(whale?26:24)/z, lag=fish?rank*.14:0;
 const a=t*tau/period, offset=prey?.93+lag:0;
 const u=wrap(t,period), burst=pulse(u,1.7+offset,3+offset,4.1+offset,6.3+offset);
 const surge=pulse(u,2.5+lag,4.7+lag,6.1+lag,10+lag);
 const progress=t/period-.016*sin(a)+.039*(1-cos(a));
 const pull=prey?.055*surge:.035*pulse(u,0,2.8,4.4,8.8);
 o.x=cross(o.x+(whale?1.66:1.5)*progress+pull,whale?.33:.25);
 const lift=(fish?.135+.025*cos(2*rank):whale?.16:.093);
 o.y+=.043*sin(a*2-.3+lag)-lift*(prey?surge:pulse(u,3,5.8,7.5,11));
 o.yaw=.51*cos(2*a+.7)+burst*(prey?.37:-.44);
 o.angle=.045*cos(2*a)-.18*burst+.09*surge;
 o.depth=.58+.23*sin(2*a+.7)+(prey?-.1:.06);
 o.effort=.32+.6*burst;o.action=prey?surge:burst;
 o.local=(fish?1.43:whale?.68:.89)*(period*progress+pull*period*.53)+o.seed;
}
function move(view,i,t,z,spec,rank){
 const [id,px,py,pc,f]=view.cast[i],seed=2.183*i+rank*.68,dir=f<0?-1:1,width=pc*.01;
 const ground=spec.ground,bed=id in roots||crawlers.has(id),base=roots[id]??.32;
 const wave=t*.62+seed,drift=.54*sin(wave)+.21*sin(t*.91+seed);
 const o={id,i,seed,dir,width,ground,bed,base,x:px*.01,y:py*.01,yaw:drift,depth:clamp(.17+width*1.45+.12*cos(wave)),
  angle:0,local:t+seed,effort:.42+.18*cos(wave),action:0,feed:-1};
 if(bed){
  o.yaw=drift*.59;o.depth=clamp((py-40)*.017+width);o.order=o.y+width*.2;
  if(crawlers.has(id)){
   // Short excursions over a mat. The speculative Spriggina movement is
   // intentionally slight. Kimberella pauses while reaching for the mat.
   const travel=id==='spriggina'?.009:id==='kimberella'?.023:.052;
   o.x+=dir*travel*sin(t*.144);o.angle=(id==='spriggina'?.018:.05)*sin(.31*t+seed);
   o.action=pulse(wrap(t+seed,8),1.3,2.5,4.4,5.8);o.local=t*.63+seed;
  }
 }else if(view.mode==='micro'||view.mode==='oxygen'||view.mode==='cell'){
  o.noShadow=true;o.order=.75+width;
  if(id==='symbiosis'){o.local=t;o.depth=.65}
  if(f){
   o.x+=dir*.033*sin(t*.52)+.014*cos(wave);
   o.y+=.036*sin(t*.72+seed)+.013*sin(wave);
   o.angle=.095*dir*cos(.72*t+seed);o.depth=.55+.32*sin(.4*t+seed);
  }
  o.action=pulse(wrap(t+rank*.52,9),2.4,3.7,4.8,6.5);
 }else if(id==='flower'){
  o.noShadow=true;o.order=1.1;o.depth=.9;
 }else if(id==='swallow'){
  // Shared circuit so one swallow remains in view. Tilt into the tangent of
  // each arc, then fold the wings during the shallower stretch of the glide.
  const a=1.38*t+rank*2.7, b=.72*t+rank*3.5, travel=t+.13*sin(a)+.085*sin(b);
  const speed=.19*z,margin=.09*z,dy=.107*cos(a)+.031*cos(b);
  o.x=cross(o.x+speed*travel,margin);
  o.y+=.078*sin(a)+.043*sin(b);
  o.angle=Math.atan2(dy*.47,speed*(1+.18*cos(a)+.061*cos(b)));
  o.yaw=.62*sin(a-.54)+.26*cos(b);
  o.local=t+seed;
  o.effort=clamp(.54-2.9*dy);
  o.action=clamp(.29+3*dy+.18*cos(b));
  o.depth=.52+.24*sin(b)+.16*sin(a);o.noShadow=true;o.order=.88;
 }else if(flight.has(id)){
  const speed=spec.speed*width*abs(f)*z/200, u=t*1.03+rank*.53;
  o.local=t*(.98+.05*cos(seed))+seed;
  o.x=cross(o.x+dir*speed*(t+.21*sin(u)),width*.66*z);
  o.y+=.065*sin(u)+.026*sin(.48*u);
  o.yaw=.82*cos(.68*u);o.angle=dir*.18*cos(u);
  o.effort=.5+.4*sin(u);o.action=.5+.5*cos(u);o.order=.87;
  o.depth=.44+.36*sin(.68*u);o.noShadow=true;
 }else if(view.mode==='sea'){
  if(id==='ganoid'||dir===1&&id!=='ammonite')pursuit(o,t,z,rank);
  else{
   const u=t*.7+seed,shell=id==='ammonite';
   if(id==='dorudon'||id==='basilosaurus'){
    // Two depth planes counter the motion of the foreground swimmers.
    const distance=z*(.032*t+.012*sin(u));
    o.local=distance*200/(z*width*spec.speed)+seed;
    o.x=cross(o.x-distance,.22);
   }else{
    o.local=abs(f)*(t+.29*sin(u))+seed;
    o.x=cross(o.x+dir*spec.speed*width*z*(o.local-seed)/200,width*z*.65);
   }
   o.y+=.04*sin(u);o.angle=dir*(shell?.15:.075)*cos(u);
   o.action=.5+.5*sin(u*2);o.depth=clamp(.34+width*.96+.14*sin(wave));
  }
 }else if(ground){
  o.depth=clamp((py-53)/46);
  const at=stop(id,rank), u=wrap(t,13),a=at-1.15,b=at+1.15;
  const stride=z*width*spec.speed/200;
  let baseSpeed=abs(f)*(.86+.044*sin(seed+1));
  if(view.bg==='late3'){
   // Walk in parallel lanes in the steppe. The foreground animals have
   // different strides but share a mean ground speed and a common wrap.
   baseSpeed=(dir===1?.0165:.016)*z/stride;
  }
  let walking=t,alert=0;
  if(id in pauses){
   walking-=rest(t,13,a,b);
   o.action=pulse(u,a-.12,a+.66,b-.62,b+.15);
   o.yaw*=1-.84*o.action;
   o.effort*=1-o.action;
  }
  if(id==='heron'){
   o.action=pulse(wrap(t,6.6),2.6,2.96,3.08,3.85);
   o.yaw*=.34;o.noShadow=true;
   return o;
  }
  if(id==='notharctus'){
   // A short excursion to the fork, pausing at each end to look around.
   const v=wrap(t,20),back=v>6&&v<16;
   const walk=v-rest(v,20,5.05,15.05)-rest(v,20,6.95,16.95);
   o.action=pulse(v,4.7,5.4,6.55,7.25)+pulse(v,14.7,15.4,16.55,17.25);
   o.x=px*.01+.029*walk;o.dir=back?-1:1;
   o.yaw=.5*sin(wave)*(1-o.action)+o.action;
   o.turn=1-.68*max(pulse(v,5.45,6,6,6.55),pulse(v,15.45,16,16,16.55));
   o.local=(t-rest(t,20,5.05,6.95)-rest(t,20,15.05,16.95))*.029/stride+seed;
   return o;
  }
  if(id==='morganucodon'){
   const v=wrap(t,11);
   alert=pulse(v,1.6,2.2,4,5.6);
   o.action=pulse(v,.24,1.1,1.7,2.5);
   walking+=1.31*rest(t,11,2.4,4.6)-rest(t,11,.66,1.68);
  }
  // Momentarily lower the muzzle and open the jaws. Integrate the pause
  // into distance travelled, keeping the footfall and the ground together.
  if(id==='allosaurus'||id==='coelophysis'){
   const at=(id==='allosaurus'?5.6:3.3)+rank*2.55;
   walking-=.76*rest(t,13,at-.48,at+.69);
   o.action=pulse(u,at-.91,at-.05,at+.39,at+1.18);
   o.effort*=1-.7*o.action;
   o.yaw*=1-.63*o.action;
  }
  if(id==='machairodus'||id==='horse'||id==='hadrosaur'||id==='trex'){
   const stalk=id==='machairodus'||id==='trex',delay=stalk?0:.86+.18*rank;
   alert=pulse(u,1+delay,2.1+delay,3.6+delay,4.8+delay);
   walking+=(stalk?.62:.83)*rest(t,13,1.55+delay,4.2+delay);
   if(stalk)o.action=alert;
  }
  const gait=walking*baseSpeed;
  o.local=gait+seed;o.effort=clamp(o.effort+.56*alert);
  const wrapMargin=view.bg==='late3'?(dir===1?.238:.136):width*.61;
  o.x=cross(o.x+dir*gait*stride,z*wrapMargin);
  o.y+=.012*sin(.46*gait+seed);o.depth=clamp(o.depth+.073*sin(.46*gait+seed));
  o.yaw+=.12*alert;
 }
 return o;
}
// Draw the food at the point where the head comes to rest. The branch
// stays rooted as the animal walks up to it and the tips bend on contact.
function shoot(c,x,y,size,height,age,t,snow){
 c.save();c.translate(x,y);c.scale(size/200,size/200);
 c.globalAlpha=clamp((9-abs(age))/3);
 const tall=height>35,bite=ramp(age,-.6,.12);
 const leaf=(x,y,r,len,col)=>{
  c.save();c.translate(x,y);c.rotate(r);c.fillStyle=col;c.beginPath();
  c.moveTo(-.6,0);c.quadraticCurveTo(-2,-len*.65,0,-len);
  c.quadraticCurveTo(2.2,-len*.35,.5,0);c.fill();c.restore();
 };
 if(tall){
  c.fillStyle='#58462c';c.beginPath();c.moveTo(-7,1);
  c.quadraticCurveTo(-6,-height*.43,2,-height-13);
  c.quadraticCurveTo(-.3,-height*.52,-2,1);c.fill();
  for(let j=0;j<12;j++){
   const d=j%2?1:-1,h=height*(.44+.051*j),len=29-1.44*j;
   const sway=sin(t*1.54+j)*.56+(j>9?bite*2:0);
   c.strokeStyle='#674729';c.lineWidth=1;c.beginPath();c.moveTo(-2,-h);
   c.quadraticCurveTo(d*len*.52,-h-3,d*len,-h-10+sway);c.stroke();
   for(let k=0;k<11;k++)leaf(-1+d*len*k/11,-h-8*k/11+sway*k/11,d*(k%2?.74:1.85),5+2*sin(k+j),['#5c7234','#405a2a','#889a4e'][k%3]);
  }
 }
 const palette=snow?['#a99567','#6f653b','#b9965d']:['#728135','#acb754','#587231','#607c37'];
 for(let j=0;j<22;j++){
  const p=j*2.41,s=sin(p),len=(tall?11:height+5)+3*cos(p*3.7);
  leaf(12*s,tall?-height+4:1.2*cos(p*1.3),.76*s+.08*sin(t*1.5+p),len*(1-.49*bite*(1-abs(s))),palette[j%palette.length]);
 }
 c.restore();
}
function branch(c,w,h,t){
 const y=.44*h;
 c.save();c.translate(0,y);c.scale(w/1000,h/480);
 const wood=c.createLinearGradient(0,0,0,50);
 ['#8c9758','#6b5233','#403626','#241e16'].forEach((k,i)=>wood.addColorStop(i/3,k));
 c.fillStyle=wood;c.beginPath();c.moveTo(-7,-2);c.lineTo(408,-1);c.lineTo(393,6);c.lineTo(402,13);
 c.bezierCurveTo(293,17,126,26,-7,59);c.fill();
 for(let j=0;j<65;j++){
  const x=384*(j*.618%1),b=4+(1-x/421)*(6+13*(1+sin(6.53*j)));
  c.beginPath();c.moveTo(x,b);c.lineTo(x+25+15*sin(j),b-2.1);c.lineWidth=1.6;c.strokeStyle=j%2?'#281f136b':'#ad904e77';c.stroke();
  c.beginPath();c.ellipse(x,1.4*sin(j),7+3*sin(j),2+1.8*cos(3*j),.04*sin(t+j),0,tau);
  c.fillStyle=j%3?'#6a7b37':'#95a748';c.fill();
 }
 c.restore();
}
// The heron and the pool share the same local waterline, even at mobile scale.
function water(c,o){
 const {x,y,size}=o;
 c.save();c.translate(x,y);c.scale(size/200,size/200);
 c.save();c.scale(1,.28);
 const pool=c.createRadialGradient(13,3,8,13,3,191);
 pool.addColorStop(0,'#45787b');pool.addColorStop(.47,'#638f8bd6');
 pool.addColorStop(.78,'#85aca247');pool.addColorStop(1,'#a9bb8c00');
 c.fillStyle=pool;c.fillRect(-188,-195,399,395);c.restore();
 c.lineCap='round';
 for(let j=0;j<65;j++){
  const a=j*4.913,z=j*.289%1;
  const X=18+142*sin(a)+1.8*cos(o.local+j),Y=-18+43*z;
  c.strokeStyle=j%4?'#d2eee650':'#25474854';
  c.lineWidth=.34+.51*z;c.beginPath();c.moveTo(X,Y);
  c.quadraticCurveTo(X+6,Y+.95*sin(a+o.local*2),X+8+4*cos(j),Y);c.stroke();
 }
 c.restore();
}
// Broken reflection of the actual leg and wing pose. Distortion increases
// with distance from the waterline and when the beak touches the surface.
function ripples(c,o,layer,t){
 const {x,y,size,local}=o;
 const [tip,depth]=paintCeno.beakPoint(local,o);
 const elapsed=layer?wrap(t-2.935,6.6):wrap(t-2.335,7);
 c.save();c.translate(x,y);c.scale(size/200,size/200);
 if(layer){
  const k=layer.px/200,img=layer.ctx.canvas;
  c.save();c.scale(1,-1);
  for(let j=0;j<19;j++){
   const dy=j*1.22,sy=layer.origin-(dy+1.22)*k*3.6;
   if(sy<0)break;
   c.globalAlpha=.33*(1-j/19)**1.3;
   const xShift=(1+.32*j)*sin(t*3.1+j*1.42);
   c.drawImage(img,0,sy,img.width,k*4.42,xShift-img.width/(2*k),-dy-1.22,img.width/k,1.3);
  }
  c.restore();
 }
 const oval=(u,v,r,a)=>{
  c.globalAlpha=a;
  c.lineWidth=.78;c.strokeStyle='#f6f9dc';c.beginPath();
  c.ellipse(u,v,r,r*.19,0,.23,PI*1.61);c.stroke();
  c.strokeStyle='#295350';c.beginPath();c.ellipse(u,v+1,r,r*.19,0,.45,2.79);c.stroke();
 };
 for(const u of [-47,-36])oval(u,1,11+2*sin(t*3+u),.68);
 if(depth>0){
  c.fillStyle='#609296';c.globalAlpha=.71;c.beginPath();
  c.ellipse(tip-2,depth*.5,5,depth*.65+.74,0,0,tau);c.fill();
  oval(tip,0,6,.86);
 }
 if(elapsed<1.74){
  // Re-evaluate the point of impact, so the ripples stay on the surface
  // after the bird raises its head. No frame-history state is required.
  const at=local-elapsed+.025;
  const yaw=layer?.34*(.54*sin(.62*(at-o.seed)+o.seed)+.21*sin(.91*(at-o.seed)+o.seed)):closeup('heron',at).yaw;
  const impact=paintCeno.beakPoint(at,{...o,action:1,yaw})[0];
  for(let j=0;j<3;j++){
   const f=(elapsed-.16*j)/1.42;
   if(f>0&&f<1)oval(impact,0,3+40*f,.91*(1-f));
  }
  for(let j=0;j<12;j++){
   const r=elapsed/(.29+.12*sin(j*11));if(r>1)continue;
   c.globalAlpha=.8*(1-r*r);
   c.fillStyle='#ecfffa';c.beginPath();
   c.ellipse(impact+r*23*sin(7*j),-4*r*(1-r)*(10+7*sin(13*j)),.7,1.3,r-.5,0,tau);c.fill();
  }
 }
 c.restore();
}
function habitat(c,w,h,view,t,scale,specs){
 if(view.mode!=='land')return;
 const ranks={};
 for(const [i,[id]] of view.cast.entries()){
  if(id==='notharctus')branch(c,w,h,t);
  if(!mouths[id])continue;
  const rank=ranks[id]||0;ranks[id]=rank+1;
  const n=floor(t/13),[mx,my]=mouths[id];
  for(let cycle=n-1;cycle<=n+1;cycle++){
   const at=cycle*13+stop(id,rank),age=t-at;
   if(abs(age)>=9)continue;
   const a=move(view,i,at,scale/w,specs[id],rank);
   const size=scale*a.width*(1+.109*(a.depth-.5));
   shoot(c,a.x*w+a.dir*mx*size/200*cos(.69*a.yaw),a.y*h,size,my,age,t,view.bg==='late3');
  }
 }
}
window.EraMotion={move,closeup,habitat,water,ripples};
})();
