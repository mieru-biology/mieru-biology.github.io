// Stage directions for the Paleozoic dioramas. Positions are fractions of the
// viewport. Everything depends on scene time, including pauses and encounters,
// so stills, pause/resume and the projection view share the same poses.
(() => {
'use strict';
const {PI,abs,sin,cos,min,max}=Math,tau=PI*2;
const clamp=x=>max(0,min(1,x));
const wrap=(x,p)=>x-p*Math.floor(x/p);
const across=(x,margin)=>wrap(x+margin,1+margin*2)-margin;
function ramp(x,a,b){
 const k=clamp((x-a)/(b-a));return k*k*(3-2*k);
}
const pulse=(x,a,b,c,d)=>ramp(x,a,b)-ramp(x,c,d);
// Antiderivative of a smooth onset, used to slow footfalls without sliding.
function integral(x,a,b){
 const k=clamp((x-a)/(b-a));
 return (b-a)*k*k*k*(1-.5*k)+max(0,x-b);
}
function rest(t,period,start,end){
 const n=Math.floor(t/period),u=t-n*period;
 return n*(end-start)+integral(u,start-.58,start+.58)-integral(u,end-.58,end+.58);
}
function closeup(id,t){
 const yaw=.87*sin(.67*t+.58);
 return {yaw,effort:.4+.31*sin(t*1.67),action:pulse(wrap(t,6),1.6,2.65,3.2,4.1),seed:1,feed:-1};
}
// The large swimmer and the group above it follow a shared course. Each
// straggler responds later. The school is not the item caught by the appendages.
function pursuit(o,t,isCambrian,rank){
 const duration=isCambrian?24:28, n=Math.floor(t/duration),u=t-duration*n;
 const big=rank<0;
 const lag=big?0:rank*.18, z=u-lag;
 const rush=ramp(z,2.15,big?4.45:3.85), exert=pulse(z,1.75,2.65,3.55,5.2);
 const glide=pulse(z,1.05,3.65,4.28,8.2);
 const margin=big?.305:.126, start=big?.38:[.626,.742,.809,.683][rank];
 const cruise=(big?.026:.0165)*(24/duration);
 const sprint=big?.106:.164;
 const span=1+margin*2;
 // Allow a complete offscreen crossing between encounters.
 o.x=across(start+cruise*u+sprint*rush+(span-sprint-duration*cruise)*ramp(u,11.7,duration-.6),margin);
 o.dir=1;
 o.effort=exert;
 o.local=(big?.68:.94)*t+(big?.91:1.58)*(n+rush)+o.seed;
 const a=tau*u/duration;
 if(big){
  o.action=pulse(z,2.9,3.45,4.2,4.95);
  if(isCambrian)o.feed=z>=2.25&&z<=4.95?(z-2.25)/2.7:-1;
  o.y=(isCambrian?.452:.492)-.098*glide+.022*sin(a*3);
  o.yaw=.82*cos(a*2-.67)-.21*glide;
  o.depth=.58+.36*sin(a*2-.67);
  o.angle=-.255*pulse(z,1,2.25,2.77,3.84)+.129*pulse(z,4.2,5.4,6,8.4)+.028*cos(a*3);
 }else{
  const level=isCambrian?[.218,.162,.255,.326][rank]:[.296,.174][rank];
  const lift=isCambrian?[.101,.048,.105,.09][rank]:[.058,.072][rank];
  o.y=level+.028*sin(3*a-.5*rank)-glide*lift+.009*sin(a*9+o.seed);
  o.angle=-.31*exert+.086*cos(3*a-.5*rank)+.12*pulse(z,4,5,6.8,8.5);
  o.yaw=.57*cos(3*a-.45*rank)-.39*glide;
  o.depth=.27+.14*sin(3*a-.45*rank)+.056*rank;
 }
}
function move(view,i,t,ratio,spec,rank){
 const [id,px,py,pc,f]=view.cast[i],seed=2.183*i+.374,dir=f<0?-1:1;
 const fixed=id==='crinoid'||id==='coral';
 const ground=spec.ground,bed=fixed||id==='trilobite'||id==='brachiopod'||id==='hallucigenia'||id==='wiwaxia'||id==='tiktaalik';
 const shore=view.mode==='shore';
 const o={id,i,seed,dir,ground,bed,x:px/100,y:py/100,angle:0,yaw:0,depth:.5,
  local:t+seed,effort:0,action:0,feed:-1,width:pc/100};
 const speed=spec.speed*pc*ratio/20000,rate=abs(f)||1;
 const a=(.48+.067*cos(seed))*t+seed;
 const base=(t+.29*(sin(a)-sin(seed)))*rate;
 o.local=base+seed;
 if(f)o.x=across(o.x+dir*speed*base,o.width*.64);
 o.yaw=.74*cos(a);o.depth=.5+.39*sin(a);
 o.angle=dir*.067*cos(.91*a);
 o.y+=.022*sin(.91*a);
 if(id==='pikaia'||(id==='anomalocaris'&&pc>30)){
  pursuit(o,t,true,id==='pikaia'?rank%4:-1);
 }else if(id==='dunkleosteus'||(id==='lobe'&&!shore&&pc<20)){
  pursuit(o,t,false,id==='lobe'?rank%2:-1);
 }else if(id==='anomalocaris'){
  o.y=.52+.054*sin(a);o.depth=.22+.2*sin(a);o.angle=.13*cos(a);
 }else if(id==='opabinia'){
  const s=wrap(t+(pc>23?0:3.6),8);
  o.action=pulse(s,.9,2.58,3.35,4.9);
  const time=rate*(t-.68*rest(t+(pc>23?0:3.6),8,1.18,4.02));
  o.x=across(px/100+dir*speed*time,.16);
  o.y=(pc>23?.606:.785)+.066*o.action+.017*sin(a);
  o.angle=dir*(.058*cos(a)+.23*o.action);
  o.depth=.59+.26*sin(a);o.local=time+.32*t+seed;
 }else if(fixed){
  o.x=px/100;o.y=py/100;o.angle=0;o.yaw=.34*cos(a*.61);
  o.base=id==='crinoid'?.482:.465;o.depth=clamp((py-48)/45);
  o.order=py/100+.12;o.action=pulse(wrap(t+seed,8),2.3,3.2,4.7,6.5);
 }else if(id==='graptolite'){
  o.x=px/100+.054*sin(.24*t+seed);
  o.angle=.18*sin(.83*a)+.09*sin(.17*t);o.depth=.42+.21*sin(a);
  o.action=pulse(wrap(t+seed,7),1.6,2,3.6,4.7);
 }else if(id==='earlyAmmonoid'){
  const n=t+rank*1.6;
  o.action=pulse(wrap(n,5),.9,1.3,1.52,2.2);
  o.x=across(px/100+dir*speed*rate*(t+rest(n,5,1.35,1.88)),o.width*.68);
  o.angle=dir*(.12*cos(.88*a)-.055*o.action);
 }else if(bed){
  const u=wrap(t+seed,7.4);
  o.action=pulse(u,1,2,3.7,4.8);
  o.angle=dir*(.06+.09*sin(a*.54));o.yaw=.68*cos(.56*a);
  o.x=px/100;o.y=py/100;o.depth=clamp((py-60)/32);
  if(f){
   // Slow, intermittent walks along the substrate.
   const gait=(t-.72*rest(t+seed,7.4,1.6,4.6))*rate;
   o.local=gait+seed;
   o.x=across(o.x+dir*speed*gait,.135);
   o.y+=.018*(sin(a*.56)-sin(seed*.56));
  }
  if(id==='tiktaalik'){
   o.angle=.018*dir*cos(a);o.yaw*=.63;o.base=.39;
  }
 }else if(id==='orthocone'){
  o.y+=.052*sin(.51*a);o.yaw=.76*cos(.7*a);
  o.angle=dir*(.103+.09*cos(a));o.action=.5+.48*sin(a*1.2);
 }else if(view.bg==='water2'&&id==='jawless'){
  // The trailing individual takes the same bend slightly later.
  const bend=t*.75-(pc>15?0:1.35);
  o.x=across(px/100+.028*t,.115);
  o.angle=.13*cos(bend);o.y+=.035*sin(bend);
  o.yaw=.71*cos(bend*.66);
 }else if(view.bg==='extra2'&&id!=='cooksonia'){
  const u=wrap(t,32),n=Math.floor(t/32),hunter=id==='eurypterid';
  const delay=hunter?0:pc>17?.43:0;
  const j=ramp(u-delay,2.6,4.6);
  const pass=pulse(u-delay,1.6,3.7,4.6,7.5);
  o.effort=pulse(u-delay,2.3,3.1,4,5.35);o.action=pass;
  o.local=.83*t+seed+(hunter?.8:1.45)*(n+j);
  o.x=across(px/100+dir*((hunter?.022:.026)*u+(hunter?.058:.134)*j+
   (hunter?.718:.514)*ramp(u,13,31)),.24);
  o.y=py/100-(hunter?.062:.076)*pass+.018*sin(tau*u/8+seed);
  o.angle=dir*(.075*cos(tau*u/8+seed)-.22*o.effort+.126*pulse(u,4.5,5.5,6,7.6));
  o.yaw=.7*cos(tau*u/8+seed)-.22*pass;
 }else if(id==='tetrapod'||id==='lobe'){
  o.yaw=.74*cos(a);o.angle=dir*.078*cos(a);
  o.action=.5+.48*sin(a*2);o.y+=.016*sin(a*.6);
  if(id==='tetrapod'){
   // Offset the two swimmers on a common course to keep the shallows occupied.
   const glide=.014*t+.004*sin(t*.64+seed);
   o.x=across((pc>30?.704:.179)+glide,.233);
  }
  if(id==='lobe'&&!shore){
   o.y=.732+.04*sin(a);
   o.effort=pulse(wrap(t,24),2.1,3.45,4.6,6);
  }
 }else if(id==='meganeura'){
  // Bank apart on the first pass, then alternate hovering and forward flight.
  const near=pc>20, u=wrap(t,18),n=Math.floor(t/18);
  const bank=pulse(u,1.2,2.8,3.52,5.1),dash=ramp(u,1.84,4.36);
  o.x=near?across(px/100+.046*u+.123*dash+.449*ramp(u,8,16),.2):
   across(.65-.025*u-.123*dash-.827*ramp(u,3.5,9),.2);
  o.y=py/100+(near?.089:-.073)*bank+.035*sin(u*tau/6+seed);
  o.action=bank;o.effort=pulse(u,1.65,2.9,4,5);
  o.local=t+seed+.48*(n+dash);
  o.yaw=.62*cos(a)+(near?.29:-.29)*bank;o.angle=dir*(.1*cos(u*tau/6+seed)-.19*bank);
 }else if(id==='lepidodendron'||id==='sigillaria'){
  o.x=px/100;o.y=py/100;o.angle=0;o.local=t+seed;
  o.yaw=.24*sin(seed);o.depth=.35;o.order=.08;
 }else if(id==='gorgonopsian'||id==='dicynodont'){
  const grazing=id==='dicynodont',u=wrap(t,11),a=grazing?2.74:5.25,b=grazing?5.25:6.6;
  const gait=(t-rest(t,11,a,b))*rate;
  o.x=across(px/100+dir*speed*gait,o.width*.64);
  o.action=pulse(u,a-.17,a+.67,b-.51,b+.35);
  o.yaw=.74*cos(.49*gait+seed)*(1-(grazing?.91:.38)*o.action);
  o.angle=0;o.depth=clamp((py-55)/41+.08*sin(.49*gait+seed));
  o.y=py/100+.012*sin(.49*gait+seed);o.local=gait+seed;
  o.time=t;o.effort=.43*(1-o.action);
 }else if(ground){
  const syn=id==='dimetrodon'||id==='edaphosaurus';
  const forager=id==='edaphosaurus';
  const start=forager?1.7+(.5+.5*cos(seed))*1.3:syn?5.32:3.3;
  const span=forager?3.4:syn?2.2:1.4;
  const gait=(t-.93*rest(t,11,start,start+span)+.09*(sin(a)-sin(seed)))*rate*.68;
  o.local=seed+gait;
  o.action=pulse(wrap(t,11),start-.45,start+.38,start+span-.45,start+span+.48);
  o.angle=0;
  o.x=across(px/100+dir*speed*gait,pc*.0064);
  const depthAngle=.48*gait+seed;
  o.y=py/100+.016*(sin(depthAngle)-sin(seed));
  o.yaw=.76*cos(depthAngle);
  o.depth=clamp((py-55)/38+.137*sin(depthAngle));
  if(forager&&py<65)o.y+=.046;
  if(id==='cooksonia'){
   o.x=px/100;o.y=py/100;o.yaw=.38*sin(seed);o.depth=.44;o.local=t+seed;
  }
 }
 return o;
}
window.PaleoMotion={move,closeup};
})();
