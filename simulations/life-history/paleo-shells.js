// Dorsal / oblique reconstructions. Hard parts are painted once per size class;
// cephalic filaments, limbs and the soft parts of the orthocone move independently.
(() => {
'use strict';
const {PI,sin,cos,abs,max}=Math,TAU=2*PI,cache=new Map();
const dark='#172525',glint='#faffddab';
function paintShell(ctx,id,t=0,cambrian=false){
 let c=ctx;
 const m=c.getTransform(),detail=m.a*m.a+m.b*m.b>1.45;
 const stop=(g,colors)=>{colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g};
 const G=(x,y,X,Y,...inks)=>stop(c.createLinearGradient(x,y,X,Y),inks);
 const V=(y,Y,...inks)=>G(0,y,0,Y,...inks);
 const H=(x,X,...inks)=>G(x,0,X,0,...inks);
 const R=(x,y,r,...inks)=>stop(c.createRadialGradient(x,y,0,x,y,r),inks);
 function save(x=0,y=0,r=0,a=1,b=1){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(a,b)}
 const end=()=>c.restore();
 function paint(p,f,s,w=.38){
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
 }
 function P(d,f,s,w){paint(new Path2D(d),f,s,w)}
 function E(x,y,r,h,f,s,w,rot=0){let p=new Path2D();p.ellipse(x,y,r,h,rot,0,TAU);paint(p,f,s,w)}
 function L(d,s,w){P(d,null,s,w)}
 function joint(x,y,X,Y,r,r2,spines=false){
  const dx=X-x,dy=Y-y,l=Math.hypot(dx,dy);save(x,y,Math.atan2(dy,dx));
  E(0,0,r*.95,r,dark);
  const p=new Path2D();p.moveTo(-r*.52,-r*.52);p.quadraticCurveTo(.65*l,-r*1.02,l,-r2);
  p.quadraticCurveTo(l+r2*.86,0,l,r2);p.quadraticCurveTo(l*.45,r*.63,-r*.52,r*.52);
  p.closePath();paint(p,V(-r,r,'#423124','#eece93','#9e633f','#442b29','#213132'),dark,.19);
  if(spines)for(let i of [.57,.84]){save(l*i,0,.4);P('M0 -.6L-1.1 -3.2L-.93 -.6 M0 .6L-1.1 3.2L-.93 .6','#3b281e');end()}
  end()
 }
 // Multiscale mineral flecks and pores in the pigment, in specimen coordinates.
 function mineral(x0,y0,w,h,amount){
  let seed=70777;
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  const k=detail?3:1.4,map=surface(Math.ceil(w*k),Math.ceil(h*k));
  const pigment=map.getContext('2d');
  pigment.scale(k,k);pigment.fillStyle='#14202142';
  for(let i=0;i<amount;i++){
   const x=random()*w,y=random()*h,r=(.22+random()**3*2.4)*(i%13?.34:.82);
   if(i%3===0)pigment.fillStyle='#fcdea336';
   if(r>.6){
    pigment.beginPath();pigment.ellipse(x,y,r,r*.65,0,0,TAU);pigment.fill();
   }else pigment.fillRect(x-r,y-r*.65,r*2,r*1.3);
   if(i%3===0){
    pigment.fillStyle='#fff2c84f';pigment.fillRect(x-r*.75,y-r*.62,r*1.16,r*.8);
    pigment.fillStyle='#14202142';
   }
  }
  c.save();c.globalCompositeOperation='source-atop';c.drawImage(map,x0,y0,w,h);c.restore();
 }
 function surface(dx,dy){
  if(typeof OffscreenCanvas==='function')return new OffscreenCanvas(dx,dy);
  if(typeof document==='object'){
   const el=document.createElement('canvas');el.width=dx;el.height=dy;return el;
  }
  return new ctx.canvas.constructor(dx,dy)
 }
 // Paint each fixed structure into a transparent surface at the resolution needed for the scene or portrait.
 function plate(key,x,y,w,h,job){
  key+=(detail?'H':'L');
  let layer=cache.get(key);
  if(!layer){
   const k=detail?4:1.6,dx=Math.ceil(w*k),dy=Math.ceil(h*k);
   layer=surface(dx,dy);
   const prev=c;c=layer.getContext('2d');c.scale(dx/w,dy/h);c.translate(-x,-y);c.lineCap=c.lineJoin='round';
   job();c=prev;cache.set(key,layer);
  }
  c.drawImage(layer,x,y,w,h);
 }
 function compound(x,y,angle,a,b,side){
  save(x,y,angle,a,b*side);
  P('M-7 0C-5 6 4 5 7 .2C4 -6 -4 -5 -7 0',V(-4,4,'#100e11','#ad9363','#f7d59b','#554831'));
  P('M-6 -.1Q0 1 6 -1C4 4 -4 5 -6 -.1',R(2,.35,4,'#65988e','#1c4040','#071314'),'#141b1e',.35);
  for(let i=-7;i<=7;i++)for(let j=0;j<4;j++){
   let u=i*.56+.25*(j%2),v=.5+.52*j;
   if(v<2.85-u*u*.1)E(u,v,.193,.17,'#cee5ba77');
  }
  L('M-5 -.3Q0 -4 5 -.9','#f9eeb5a9',.48);
  E(2,.6,.88,.28,'#faffedb5');end();
 }
 const old=cambrian;
 function carapace(){
  // Olenoides-like exoskeleton with seven free tergites, six pygidial axial rings,
  // five marginal spine pairs. Later form is a generalized calymenid.
  const n=old?7:13,dx=old?7.18:5.4,base=old?-27:-47;
  const bronze=['#432e25','#a87247','#dfbc76','#5d4d35','#4c3525','#c48c4a','#6a442b','#282325'];
  const tin=['#1c3134','#51807b','#b3b99a','#416560','#17303a','#729489','#3b5851','#12272d'];
  const ramp=old?bronze:tin;
  const shine=old?'#ffdaa88c':'#daf3ce86',low=old?'#4c281d':'#112732',sh=old?'#35231b':'#122227';
  const k=old?1:.66;
  save(base,0,0,k,old?.95:.82);
  P('M9 -42C-19 -43 -45 -26 -45 0C-44 26 -19 43 9 42Z',V(-42,42,...ramp),sh);
  for(let side of [-1,1]){
   save(0,0,0,1,side);
   for(let i=4;i>=0;i--){
    const a=(i+.65)*.287;save(-1,0,-a,old?1-i*.039:1,1);
    const f=side<0?['#482a1d','#fcd288','#966432','#513620']:['#301e1c','#cc934b','#725131','#301e1c'];
    const shape=old?'M1 -4Q-25 -7 -44 -6Q-47 -4 -61 2Q-51 2 -43 6C-28 8 -13 6 1 4Z':'M1 -4C-16 -5 -44 -7 -44 -1Q-47 7 1 5Z';
    P(shape,old?V(-6,6,...f):V(-6,6,'#1b3337','#98aa90','#5f7971','#1a3637'),sh,.54);
    L('M-12 -1Q-32 0 -42 -2','#26211790',.67);L('M-15 -.5Q-33 .8 -42 -1.5',shine,.44);
    end()
   }
   end()
  }
  for(let i=5;i>=0;i--){
   save(-i*6,0,0,1,1-i*.108);
   P('M-5 -12Q-12 0 -5 12L2 13Q-2 0 2 -13Z',V(-13,13,...ramp),sh,.64);
   L('M-4 -9Q-7 0 -4 9',shine,.73);end()
  }
  end();
  P(old?'M-24 -31Q-6 -36 26 -38L26 38Q-6 36 -24 31Z':'M-46 -30Q-12 -44 26 -39L26 38Q-11 44 -46 30Z',sh);
  for(let i=n-1;i>=0;i--){
   const x=23-i*dx,scale=1-.14*(i/(n-1))**2;
   save(x,0,0,dx/7.2,scale);
   for(let side of [-1,1]){
    save(0,0,0,1,side);
    const shape=old?'M2 10C2 27 -1 32 -4 39Q-6 43 -21 48Q-17 44 -12 38C-8 28 -8 18 -8 10Z':'M2 10C2 27 -1 39 -7 41Q-16 44 -12 38C-8 28 -8 18 -8 10Z';
    P(shape,side===-1?V(10,43,ramp[0],ramp[2],ramp[1],ramp[2],ramp[0]):V(10,43,ramp[7],ramp[5],ramp[6],ramp[7]),sh,.66);
    L('M-1 13Q-2 26 -11 39','#1617169f',1.12);
    L('M-2 14Q-3 26 -12 39',shine,.58);
    L('M.8 14Q.7 30 -6 40',shine,.48);
    if(old)L('M-7 38Q-10 43 -18 46',shine,.56);
    for(let j=0;j<11;j++)E(-5.2+1.55*cos(j*53)-3*(j/10)**2,16+j*2.1,.31,.44,j%2?shine:'#000c1160');
    end()
   }
   P('M-8 -13Q-4 -14 2 -12Q5 0 2 12Q-4 14 -8 13C-6 8 -6 -8 -8 -13Z',
     V(-13,13,ramp[3],ramp[2],ramp[1],ramp[4],ramp[6],ramp[7]),sh,.4);
   P('M-8 -13Q-4 -14 2 -12Q5 0 2 12Q-4 14 -8 13C-6 8 -6 -8 -8 -13Z',
     H(-7,3,'#080f1bbf','#140d1800','#fff2b743','#180f146d'));
   L('M1 -11Q3 -2 2 4',shine,.81);
   E(-2,-7,1.6,2.4,shine);E(-3,-2,1.1,1.9,'#180d133f');
   end();
  }
  // Head border, glabella, paired palpebral lobes and facial sutures.
  P(old?'M0 -46Q18 -45 24 -43C85 -42 94 43 24 43Q18 45 0 46Q23 37 23 31L23 -31Q23 -37 0 -46Z':
    'M17 -40Q26 -46 45 -40C88 -30 89 30 45 40Q26 46 17 40Q24 37 23 30L23 -30Q24 -37 17 -40Z',
    G(52,-43,46,43,...ramp),sh,.7);
  for(let s of [-1,1]){
   save(0,0,0,1,s);
   const f='M25 11C32 13 56 17 66 7C59 26 43 36 24 36L29 31Z';
   P(f,R(42,26,24,s<0?ramp[2]:ramp[5],ramp[6],ramp[0]),sh,.45);
   L('M22 39Q62 38 70 8',shine,1.2);
   L('M22 38Q62 37 70 7',sh,.7);
   L('M24 36C41 26 48 25 46 19Q45 14 62 9',low,.64);
   L('M24 35C41 25 48 24 46 18Q45 13 62 8',shine,.47);
   L('M31 14Q28 25 25 32','#e5c58860',.9);
   for(let i=0;i<19;i++){
    const a=i/19;E(24+39*a,40-17*a*a,.5,.41,shine);
   }
   end();
  }
  const g=old?'M27 -12Q40 -13 53 -13C70 -14 77 13 54 13L27 12Q25 0 27 -12Z':
    'M27 -15Q42 -18 56 -11C68 -10 71 11 56 11Q44 17 27 15Z';
  P(g,V(-14,14,ramp[0],ramp[2],ramp[1],ramp[3],ramp[6],ramp[7]),sh,1.3);
  P(g,R(55,-7,22,'#fff7c067','#f2c96900','#010b1836'));
  for(let s of [-1,1]){
   save(0,0,0,1,s);
   for(let i=0;i<3;i++){
    save(34+i*8,0,0,1,old?1:1.24-i*.11);
    L('M0 12.3Q-3 7 -1 4',sh,old?1.14:2.1);
    L('M.6 12.1Q-2 7 -.5 4',shine,.59);end()
   }
   L('M43 20Q54 19 58 12',sh,1.8);L('M43 19Q54 18 58 11',shine,.8);
   compound(42,21,-.24,old?.91:1.05,old?.93:1.19,s);
   end();
  }
  mineral(-82,-48,158,96,detail?3600:730)
 }
 function feeler(x,y,l,angle,amp,seed,n){
  save(x,y,angle);let u=0,v=0;
  if(!detail)n=8;
  for(let j=0;j<n;j++){
   const b=(j+1)/n,a=amp*(sin(t*2.64+b*5+seed)*.35+.75*b);
   const X=u+l/n*cos(a),Y=v+l/n*sin(a),r=(1-b)*.9+.29;
   c.beginPath();c.moveTo(u,v);c.lineTo(X,Y);c.lineWidth=r*1.36;c.strokeStyle='#372b21';c.stroke();
   if(detail&&j%2===0)E(u,v-.26*r,.52*r,.31*r,'#e7cd91');
   u=X;v=Y;
  }
  end();
 }
 function foot(){
  joint(4,-8,0,0,1.65,1);joint(0,0,-4,4,.94,.37);
  joint(-4,4,-7,4.8,.36,.13);joint(-4,4,-6,5.9,.37,.08);
 }
 function trilobite(){
  for(let s of [-1,1]){
   save(0,0,0,1,s);
   const feet=new Path2D();
   for(let i=0;i<(old?15:19);i++){
    const x=51-i*(old?7.26:5.82),b=t*5.8+i*.68+s*.93,h=(old?49:45)-16*((x-2)/62)**2;
    const u=x-6+3.7*sin(b),v=h+1.7*cos(b);
    if(!detail){feet.moveTo(x,h-12);feet.lineTo(u+2,v-4);feet.lineTo(u-2,v);feet.lineTo(u-5,v+.9);continue}
    save(u+2,v-4,-.23*sin(b));plate('tarsus',-8,-11,15,19,foot);end()
   }
   if(!detail){paint(feet,null,'#271d1c',1.52);paint(feet,null,'#d29159',.57)}
   feeler(56,7,49,.17+.14*sin(2.32*t+s*.58),.74,s,25);
   if(old)feeler(-60,6,39,PI-.29-.13*sin(1.94*t+s),-.39,2*s,19);
   end()
  }
  plate(old?'olen':'caly',-92,-55,172,110,carapace)
 }
 // Eurypterus-like swimmer, four pairs of walking appendages and a broad
 // swimming paddle on appendage VI. The telson is separate from the 12 tergites.
 function paddle(){
  const q=3.8*t;
  save(46,13,.04+.35*sin(q),1,.88+.13*cos(q-.45));
  plate('paddle-base',-18,-6,26,36,()=>{
   joint(0,0,2,13,4.4,3.8);joint(2,13,-5,20,3.9,3.4);
   joint(-5,20,-13,25,3.6,3.8);
  });
  save(-12,25,-.21+.31*sin(q-.63),1,.94-.24*cos(q+.32));
  plate('paddle-fin',-40,-12,44,26,fin);end();end()
 }
 function fin(){
  P('M2 -4Q-2 -6 -7 -6Q-11 0 -8 9L1 3Z',V(-5,9,'#d4be85','#975439','#3e2424'),dark);
  P('M-7 -6Q-19 -11 -34 -3.5Q-40 .5 -36 2Q-27 13 -8 9Q-11 0 -7 -6Z',
    V(-9,10,'#332728','#e5a768','#a35835','#6c3529','#321e24'),dark,.6);
  L('M-9 -5Q-21 -9 -32 -3.6M-11 7Q-25 9 -34 2','#ffce8092',.72);
  L('M-9 0Q-22 -2 -35 1','#3c2423',.84);
  L('M-9 -.6Q-22 -2.8 -35 .4','#efbb83a0',.47);
  for(let i=0;i<9;i++)E(-12-i*2.3,3.3+1.8*sin(i*1.58),.55,.31,'#eec8879d');
 }
 function euryBody(){
  P('M-66 -5Q-21 -15 1 -24Q21 -28 45 -23L45 23Q21 28 1 24Q-21 15 -66 5Z','#281c23');
  const limits=[43,37,30,22,14,5,-5,-15,-25,-35,-45,-55,-65];
  const radii=[24,26,27.3,27.8,27.4,25.9,23,20,17,14,11.5,9.7,8.6];
  for(let i=11;i>=0;i--){
   const w=limits[i]-limits[i+1],h=radii[i];
   save(limits[i],0,0,w/10,h/25);
   const s='M1 -24.7Q5 0 1 24.7L-11 26Q-7 21 -11 13Q-9 0 -11 -13Q-7 -21 -11 -26Z';
   P(s,V(-26,26,'#331c21','#985336','#e6a266','#bf6e36','#99522e','#6e3725','#65372a','#482327','#281c23'),dark,.57);
   P(s,H(-10,2,'#100f1a94','#240e0900','#ffc58624','#140a1a61'));
   L('M-8.6 -23Q-5 -18 -9 -13Q-7.5 0 -9 13Q-5 17 -8 23','#fad1976e',.79);
   for(let s of [-1,1]){
    E(-4,s*17,1.76,3,'#431d1a74',null,0,.33*s);
    E(-3.65,s*15.7,.83,1.64,'#f7b8776d');
    for(let j=0;j<6;j++){
     save(-4+1.67*cos(j*7),s*(j*2.1+2));L('M0 -1Q-1.6 .4 0 1','#482728ba',.54);
     L('M.65 -.8Q-.2 0 .65 .8','#ffd89c80',.36);end()
    }
   }
   end()
  }
  const head='M41 -25C53 -25 68 -24 74 -20C85 -14 85 14 74 20Q67 25 41 25Q44 0 41 -25Z';
  P(head,G(60,-26,57,25,'#382525','#975936','#f1b16e','#b76532','#703621','#401c1c','#221922'),dark,.63);
  P(head,R(63,-8,25,'#ffe2a264','#ffc07806','#220b1254'));
  L('M43 -23Q70 -24 76 -15Q85 0 76 15Q71 23 43 23','#4e291da4',1.9);
  L('M43 -23Q70 -24 76 -15Q85 0 76 15Q71 23 43 23','#fcd48b98',.7);
  L('M43 -20Q46 0 43 20','#f1c19799',.67);
  for(let side of [-1,1]){
   save(0,0,0,1,side);
   L('M45 19Q50 8 56 8Q67 10 74 4','#452b25a3',1.2);
   L('M45 18Q51 7 56 7Q67 9 74 3','#ffca8769',.48);
   E(58,.92,.85,.72,'#171817','#d4a36f',.19);
   E(58.3,.67,.29,.22,glint);
   compound(63,11,-.13,.97,.92,side);
   end()
  }
  mineral(-65,-28,149,56,detail?1650:460);
 }
 function eurypterid(){
  save(-61,0,.115*sin(t*3));
  P('M3 -4Q-9 -4 -14 -2L-40 0L-14 2Q-9 4 3 4Z',V(-5,5,'#372123','#d59552','#793519','#242129'),dark,.51);
  L('M-2 -.65L-36 -.12','#ffd693b1',.68);end();
  for(const side of [-1,1]){
   save(0,0,0,1,side);
   paddle();
   for(let i=0;i<4;i++){
    const q=t*4.26-i*.83+side*.7;
    save(71-5*i,10,-1.12+i*.388+.092*sin(q),1,(i===0?.86:1+i*.08));
    plate('leg-base',-4,-4,11,25,()=>{
     joint(0,0,0,10,2.5,1.92);joint(0,10,3,18,1.95,1.52);
    });
    save(3,18,-.23*sin(q-.48),1,1+.078*cos(q));
    plate(i<3?'spined-leg':'leg',-4,-3,18,24,()=>{
     joint(0,0,2,5,1.58,1.22,i<3);joint(2,5,6,11,1.27,.98,i<3);
     joint(6,11,8,15,.94,.56,i<3);joint(8,15,8.3,18,.62,.07);
    });
    end();end();
   }
   save(79,3,.075*sin(3*t));
   P('M0 -1Q4 -3 5 0L7 2L4 1Q2 3 0 2Z',V(-2,2,'#e4b56b','#48302c'),dark);
   end();end()
  }
  plate('eury',-69,-30,155,60,euryBody);
 }
 // An orthid-like attached form viewed from the anterior side. Opposed
 // valves, transverse hinge and a mantle fringe visible in the small gape.
 function valve(lower){
  const w=lower?1:.91;
  save(0,0,0,1,w);
  const d='M-84 -31Q-74 -34 -23 -42C-6 -46 -5 -53 0 -53C5 -53 6 -46 23 -42Q74 -34 84 -31C100 -26 97 13 31 8Q0 2 -31 8C-97 13 -100 -26 -84 -31Z';
  const shade=lower?['#5e3330','#ac6244','#cd8662','#773e31']:['#b06445','#f6d499','#db9864','#a85833'];
  P(d,V(-51,11,...shade),'#502f29',.9);
  c.save();c.clip(new Path2D(d));
  for(let j=-25;j<25;j++){
   const u=j/25,x=105*u,edge=-14*u**2,dx=4.8;
   let p=new Path2D();p.moveTo(.23*x,-48);p.quadraticCurveTo(.97*x,-40,x,edge+15);
   p.lineTo(x+dx,edge+15);p.quadraticCurveTo(.97*(x+dx),-40,.23*(x+dx),-48);
   p.closePath();paint(p,G(x,-8,x+dx,-9,'#3a241ba4','#f8d495b5','#fff5ba98','#66312884','#68362195'));
  }
  for(let i=1;i<31;i++){
   save(0,-49,0,i/31,i/31);
   L('M-112 25Q-78 68 -31 59Q0 53 31 59Q74 63 112 26','#61312376',i%4===0?1.4:.59);
   L('M-112 24Q-78 67 -31 58Q0 52 31 58Q74 62 112 25','#fff4c465',.5);
   end()
  }
  P(d,H(-92,92,'#201415b9','#5c252508','#fff6b73b','#7a301f47','#fff6be14','#380f0f4a','#1a1620c5'));
  if(lower)P(d,V(-55,10,'#170e1dd0','#27131948','#7229188c'));
  L('M-96 -13Q-84 12 -33 5Q0 -.7 33 5Q76 12 95 -14','#ffe4a1b6',1.48);
  mineral(-100,-55,200,68,detail?2110:460);c.restore();
  end()
 }
 function brachiopod(){
  save(0,2,0,1,-1);
  plate('ventral',-99,-57,198,70,()=>valve(true));end();
  E(0,0,82,8,V(-8,8,'#371d25','#1a1518','#a46647'));
  const fringe=new Path2D();
  for(let j=-36;j<=36;j++){
   const x=j*2.18,y=-1+1.6*cos(x*.105),wave=.81*sin(x*.5+t*2);
   fringe.moveTo(x,y-2);fringe.quadraticCurveTo(x+2+.5*wave,y+3,x+.8+wave,y+5);
  }
  paint(fringe,null,'#fbd49b78',.71);
  const gap=sin(t*1.78+.62);
  save(0,-2-gap*2.6,0,1,.976-.044*gap);
  plate('dorsal',-99,-57,198,70,()=>valve(false));end()
 }
 // Longiconic shell, fine growth lines crossing dorsal pigment bands.
 // The number and form of circumoral appendages are illustrative.
 function conch(){
  const d='M-100 -.45Q-40 -8 38 -17.5Q40 0 38 17.5Q-41 8 -100 .45Z';
  P(d,V(-17.5,17.5,'#45332d','#d59862','#ffeec2','#c18056','#713d2f','#472729'),'#372a27',.57);
  c.save();c.clip(new Path2D(d));
  for(let i=-48;i<=48;i++){
   const u=i/48,p=new Path2D();
   p.moveTo(-100,0);p.lineTo(44,18*u);p.lineTo(44,18*(u+.025));p.closePath();
   const value=.39+.56*max(0,cos((u+.29)*2.42))+.16*Math.exp(-((u+.5)**2)*95);
   paint(p,'rgb('+[248,214,158].map(v=>Math.min(255,v*value|0)).join(',')+')');
  }
  for(let j=-4;j<4;j++){
   let q=new Path2D();
   for(let i=0;i<=141;i++){
    const y=(i/140)*(-8+j*2.3+1.06*sin(i*.254+j*1.2)+.36*sin(i*.81+j));
    q.lineTo(i-100,y);
   }
   c.strokeStyle=j%2?'#673828d1':'#581f17ba';c.lineWidth=j%2?1.37:.75;c.stroke(q);
  }
  for(let i=0;i<130;i++){
   let f=(i/130)**1.36,x=-96+134*f;
   save(x,0,0,.14+f,.04+f);
   L('M0 -18Q-6 -7 -2 18','#47291c64',i%6===0?.86:.3);
   L('M.55 -18Q-5.4 -7 -1.45 18','#ffe6b783',.34);end();
  }
  P(d,G(0,-13,0,13,'#b1825368','#fffad73b','#fff7bc21','#431f1a25','#26202b81'));
  L('M-94 -.4Q-38 -4 37 -9.3','#fff8c582',.94);
  mineral(-99,-18,143,36,detail?850:180);c.restore();
  E(38,0,4.75,17.5,H(33,43,'#704326','#fff4c0','#c78853','#f3d092'));
  E(39,0,3.55,16.3,V(-17,17,'#492b20','#130f19','#5c3127'));
 }
 function orthocone(){
  plate('conch',-102,-20,147,40,conch);
  save(0,0,0,1,1+.039*sin(t*3.4));
  P('M36 7Q42 16 48 17Q57 18 67 15L66 11Q51 14 45 5Z',V(7,18,'#663021','#cb8e5a','#976045','#44282a'),dark,.49);
  E(66.5,13,.8,2.43,'#3e2021','#e2b17c',.43,-.19);end();
  for(let i=0;i<17;i++){
   const f=i%2?1:-1,k=f*(i+1)/17,l=(33+8*sin(i*2.9))*(1-.19*abs(k)),a=t*1.87+i*.88;
   save(58,8.3*k,k*.28+.077*cos(2.1*t+i));
   const p=new Path2D(),mid=k*5+sin(a)*4,start=-1.75,tip=5.3*sin(a+2.85)+k*6;
   p.moveTo(0,start);p.bezierCurveTo(l*.43,mid-4,l*.69,tip-2,l,tip);
   p.bezierCurveTo(l*.69,tip-.8,l*.43,mid-.36,0,2.1);
   paint(p,H(0,l,i%2?'#7c3825':'#b64e2c','#d8854b','#f1d7a0'),'#531d1b',.35);
   if(detail){p.moveTo(1,-.6);p.bezierCurveTo(l*.43,mid-3.15,l*.69,tip-2,l-.5,tip);paint(p,null,'#ffdda248',.4)}
   end();
  }
  plate('mantle',34,-18,38,35,head);
 }
 function head(){
  const mantle='M39 -14Q54 -17 63 -9Q69 -7 68 -2L66 8Q53 16 39 13Q35 2 39 -14Z';
  P(mantle,V(-15,15,'#58271c','#ce7c4a','#a84929','#be7248','#eab978','#5c2b29'),'#462123',.59);
  P('M39 -13Q52 -20 68 -10L62 -8Q54 -10 42 -4Z',V(-16,-5,'#6a3529','#d78b56','#713525'));
  L('M41 -13Q50 -17 63 -11','#efc693',.69);
  c.save();c.clip(new Path2D(mantle));mineral(35,-15,34,30,detail?385:93);c.restore();
  for(let j=0;j<11;j++)E(42+j*2,-9+sin(j*1.7)*1.45,.77,.48,'#ffe6b6a2');
  E(55,-1,5.8,5.02,V(-6,4,'#542619','#733322','#faa96b','#fff0bf'));
  E(55.3,-1,4.74,4.16,R(56,-2,4.9,'#8e935d','#b5803e','#46301d','#19141a'));
  E(55.4,-1.07,2.88,2.3,'#100f15');
  E(56.1,-2.7,.85,.51,'#fffdddcc');
  L('M51.6 -2Q53 -5 56.8 -4.2','#f0fdc770',.44)
 }
 save();c.lineCap=c.lineJoin='round';
 switch(id){
  case 'trilobite':trilobite();break;
  case 'eurypterid':eurypterid();break;
  case 'brachiopod':brachiopod();break;
  case 'orthocone':orthocone();break;
 }
 end()
}
window.paintShell=paintShell;
})();
