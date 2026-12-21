// Dorsal / oblique reconstructions. Hard parts are painted once per size class;
// cephalic filaments, limbs and the soft parts of the orthocone move independently.
(() => {
'use strict';
const {PI,sin,cos,abs,max}=Math,TAU=2*PI,cache=new Map();
const dark='#172525',glint='#faffddab';
function paintShell(ctx,id,t=0,cambrian=false,pose={}){
 const {yaw=0,action=0,effort=0,seed=0}=pose||{};
 const beat=seed*.739,stroke=3.8*t+beat;
 // Dorsal view pitched toward the front (+yaw) or rear (-yaw).
 // X along the animal, Y across its body, Z up from its walking surface.
 const az=yaw*.666,cr=cos(az),sr=sin(az),trilo=id==='trilobite';
 const pitch=(trilo?.736:.83)-(trilo?.19:.132)*yaw*yaw+.019*sin(beat+1.46*t);
 const rise=Math.sqrt(1-pitch*pitch);
 const offset=trilo?9.5:2.4;
 const plane=(z,dy=0,y=0)=>{
  c.save();
  c.transform(cr,sr*pitch,-sr,cr*pitch-dy*rise,0,offset-(z-y*dy)*rise);
 };
 const point=(x,y,z)=>[x*cr-y*sr,(x*sr+y*cr)*pitch+offset-z*rise];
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
 function plate(key,x,y,w,h,job,returnTexture=false){
  key+=(detail?'H':'L');
  let layer=cache.get(key);
  if(!layer){
   const k=detail?(id==='brachiopod'?4:5.25):1.6,dx=Math.ceil(w*k),dy=Math.ceil(h*k);
   layer=surface(dx,dy);
   const prev=c;c=layer.getContext('2d');c.scale(dx/w,dy/h);c.translate(-x,-y);c.lineCap=c.lineJoin='round';
   job();c=prev;cache.set(key,layer);
  }
  if(returnTexture)return layer;
  c.drawImage(layer,x,y,w,h);
 }
 // Facets follow the outer arc, under a palpebral rim in the trilobites.
 // These are on cached plates, not tessellated anew on every frame.
 function compound(x,y,angle,a,b,arthropod){
  save(x,y,angle,a,b);
  const reniform=arthropod==='eury',rim=reniform?'#c47845':old?'#cba064':'#87a898';
  const shape=reniform?'M-6.6 -.3C-6.4 -4 -4 -4.6 -1 -2.8C1 -1.4 3.5 -4.3 5.8 -2.5C9 2.2 2 4.4 -1 3.9Q-6.1 3.3 -6.6 -.3Z':
    'M-6.7 -.6C-4.9 -1.8 -.1 -.44 5.8 -2C7.9 -.7 4.1 3.4 -.4 3.7Q-5.3 3.5 -6.7 -.6Z';
  E(-.42,.24,8.61,5.27,R(0,0,8,'#181818','#170c0886','#0d0b0600'));
  P(shape,R(1,-.7,5.4,'#578689','#194449','#061319'),rim,1.29);
  L(shape,'#0f1e21',.46);
  if(detail){
   c.save();c.clip(new Path2D(shape));
   for(let j=-5;j<=6;j++)for(let i=-8;i<=8;i++){
    const u=(i+.5*(j&1))*.78, v=j*.68-.045*u*u;
    E(u,v,.33-.009*abs(u),.29-.015*abs(v),'#020e16');
    E(u+.05,v-.072,.235-.009*abs(u),.198-.01*abs(v),(j+i)%3?'#86afb4aa':'#f6ffe995');
   }
   c.restore();
  }
  if(!reniform){
   P('M-7 -.22Q-5.5 -5.2 -1 -4.5Q2 -4.8 6 -2Q-3 1.4 -7 -.22Z',V(-5,0,rim,'#362821',rim),'#231811',.31);
   L('M-6 -.68Q-1 .14 5.3 -2.1','#ffeec6ba',.47);
  }
  L('M-5 1.1Q-1 5.7 4 1.6','#84c9bb6e',.44);
  E(1.4,.15,1.1,.36,'#f7ffefa8',null,0,-.18);end();
 }
 // Sculpted granulation along cuticle margins, with a small sun-facing lip.
 function granule(x,y,r){
  E(x,y,r,r*.87,'#25160986');
  E(x+.05*r,y-.31*r,r*.82,r*.5,'#ffdfa38f');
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
    if(detail){
     for(let j=0;j<4;j++){
      save(-j*.74,0);
      L('M.32 19Q.1 29 -5.6 38',j%2?'#0d100959':shine,.22);end();
     }
     for(let j=0;j<8;j++)granule(-4.45-2.8*(j/7)**2,15+j*2.8,.39+.12*cos(j));
    }
    if(old)L('M-7 38Q-10 43 -18 46',shine,.56);
    for(let j=0;j<11;j++)E(-5.2+1.55*cos(j*53)-3*(j/10)**2,16+j*2.1,.31,.44,j%2?shine:'#000c1160');
    end()
   }
   P('M-8 -13Q-4 -14 2 -12Q5 0 2 12Q-4 14 -8 13C-6 8 -6 -8 -8 -13Z',
     V(-13,13,ramp[3],ramp[2],ramp[1],ramp[4],ramp[6],ramp[7]),sh,.4);
   P('M-8 -13Q-4 -14 2 -12Q5 0 2 12Q-4 14 -8 13C-6 8 -6 -8 -8 -13Z',
     H(-7,3,'#080f1bbf','#140d1800','#fff2b743','#180f146d'));
   L('M1 -11Q3 -2 2 4',shine,.81);
   L('M-3 -12C-1 -9 -1 9 -3 12','#251a1260',.55);
   L('M-3.5 -12C-1.5 -9 -1.5 9 -3.5 12',shine,.31);
   if(detail)for(let j=-7;j<=7;j++)granule(-4.5+.52*cos(j*7),1.55*j,.38+.18*cos(j*3));
   if(old){
    P('M-2 -1.5Q-4 -1.2 -8 0Q-4 1.27 -2 1.5Q1 0 -2 -1.5Z',V(-1.5,1.5,'#443629','#f8c780','#2d180f'),low,.25);
    L('M-2 -.7L-6.5 -.08',shine,.38);
   }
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
   if(detail){
    // Fine terrace ridges stop at the facial sutures and anterior rim.
    for(let j=0;j<4;j++){
     save(-.42*j,-.49*j);
     L('M25 41Q62 40 71 10',j%2?low:shine,.27);end();
    }
    for(let j=0;j<35;j++){
     const x=29+(j*13.14%27),y=16+(j*4.59%13);
     granule(x,y,.39+.22*cos(j*13));
    }
   }
   for(let i=0;i<19;i++){
    const a=i/19;E(24+39*a,40-17*a*a,.5,.41,shine);
   }
   end();
  }
  const g=old?'M27 -12Q40 -13 53 -13C70 -14 77 13 54 13L27 12Q25 0 27 -12Z':
    'M27 -15Q42 -18 56 -11C68 -10 71 11 56 11Q44 17 27 15Z';
  P(g,V(-14,14,ramp[0],ramp[2],ramp[1],ramp[3],ramp[6],ramp[7]),sh,1.3);
  P(g,R(55,-7,22,'#fff7c067','#f2c96900','#010b1836'));
  P('M23 -13Q26 -14 29 -12Q27 0 29 12L23 13Q25 0 23 -13Z',V(-13,13,ramp[0],ramp[2],ramp[1],ramp[4],ramp[7]),sh,.65);
  L('M25 -11Q27 -4 25 10',shine,.64);
  if(detail){
   c.save();c.clip(new Path2D(g));
   for(let j=0;j<132;j++)granule(29+(j*12.415%40),-14+(j*16.4%27),.34+.17*cos(j*49));
   c.restore();
  }
  for(let s of [-1,1]){
   save(0,0,0,1,s);
   for(let i=0;i<3;i++){
    save(34+i*8,0,0,1,old?1:1.24-i*.11);
    L('M0 12.3Q-3 7 -1 4',sh,old?1.14:2.1);
    L('M.6 12.1Q-2 7 -.5 4',shine,.59);end()
   }
   L('M43 20Q54 19 58 12',sh,1.8);L('M43 19Q54 18 58 11',shine,.8);
   compound(42,21,-.21,old?.91:1.04,old?1.11:1.23,'trilo');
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
   if(detail){
    c.lineWidth=r*.6;c.strokeStyle=old?'#c8804a':'#769b87';c.stroke();
    E(u,v-.26*r,.52*r,.31*r,'#e7cd91');
   }
   u=X;v=Y;
  }
  end();
 }
 // Map a shell's pigment to the facets of its arched carapace. The
 // two slopes project separately. Crest, rim, joints and feet have different
 // world-space heights, including when the specimen turns away.
 function vault(layer,x,y,w,h,profile){
  for(let j=1;j<profile.length;j++){
   const [y0,z0]=profile[j-1],[y1,z1]=profile[j];
   const seam=j===1?0:.48,dh=y1-y0+seam;
   plane(z0,(z1-z0)/(y1-y0),y0);
   c.drawImage(layer,0,(y0-y-seam)*layer.height/h,layer.width,dh*layer.height/h,x,y0-seam,w,dh);
   end();
  }
 }
 function tarsus(){
  joint(0,0,3.8,0,1.52,1.03);joint(3.8,0,7,0,1.06,.66);
  if(old){
   // Olenoides serratus, terminal claw with three prongs (ROM).
   joint(7,0,10.7,.03,.62,.13);
   P('M2 -.8L1 -2.7L3 -.8M5 -.7L4.7 -2.25L6 -.6','#70422d',dark,.19);
  }
  joint(7,0,10,-.84,.65,.18);joint(7,0,9.51,1.05,.48,.11);
 }
 function trilobite(){
  const feet=new Path2D(),n=old?15:19;
  const walk=t*5.8+beat;
  for(let s of [-1,1]){
   for(let i=0;i<n;i++){
    if(s<0&&!detail&&i>n-5)continue;
    const x=51-i*(old?7.26:5.82),b=walk+i*.89+s*1.34,h=(old?51:47)-16*((x-2)/62)**2;
    // A metachronal wave lifts only the recovering feet. When probing
    // the bottom, anterior appendages rake inward under the head shield.
    const sweep=action*max(0,1-i*.26);
    const reach=sin(b)*(4.2+2.2*effort)+3*sweep;
    const lift=max(0,cos(b))*(4.8+2.1*effort);
    const [u,v]=point(x-5+reach,(h-6-sweep*5)*s,3+lift);
    const [a,b0]=point(x+2+reach*.5,(h-16)*s,6.5+lift*.63);
    const [X,Y]=point(x-11+reach+2*sin(b+.64),(h+1-4*sweep)*s,.18+lift);
    if(detail){
     const dx=u-a,dy=v-b0;
     save(a,b0,Math.atan2(dy,dx),Math.hypot(dx,dy)/12,1);
     plate(old?'tibiaO':'tibiaC',-2.5,-4,17,8,()=>{
      joint(0,0,6.4,0,1.95,1.67,old);joint(6.4,0,12,0,1.7,1.4);
     });end();
    }else{feet.moveTo(a,b0);feet.lineTo(u,v)}
    if(!detail){feet.lineTo(X,Y);continue}
    save(u,v,Math.atan2(Y-v,X-u),Math.hypot(X-u,Y-v)/10,1);
    plate(old?'tarsusO':'tarsusS',-2,-3,14,6,tarsus);end();
   }
   plane(6.2+1.3*sin(beat+t*2.32+s));save(0,0,0,1,s);
   feeler(55,7,49,.2+.15*sin(2.32*t+s*.58+beat)+.19*action*sin(5*t+s),.71-.12*effort,s+beat,25);
   if(old)feeler(-60,6,39,PI-.29-.13*sin(1.94*t+s+beat),-.39,2*s,19);
   end();end();
  }
  paint(feet,null,'#211c1b',2.57);paint(feet,null,old?'#b37a48':'#7d927d',1.32);
  // Underside, free pleural margins, and a raised axial lobe.
  plane(6.7);
  P('M-63 0C-61 -27 -25 -36 21 -36C82 -37 85 36 23 36C-20 36 -60 31 -63 0Z',V(-40,39,'#372419','#211918','#3c271c','#100e10'),'#171714',.81);
  P('M39 -31C78 -27 77 27 39 31Q52 0 39 -31Z',V(-32,32,old?'#b87e49':'#88907c','#261d19',old?'#924c2b':'#3a524e','#24171a'),'#201414',.43);
  L('M47 -27Q85 0 47 27','#edbb806d',.81);
  end();
  for(let s of [-1,1]){
   const q=sin(walk+s*.8);
   plane(6.5);save(60,6*s,-.2*s+.1*q,1,s);
   plate('cephleg',-4,-4,16,16,()=>{
    joint(0,0,5,5,1.7,1.2);joint(5,5,7,8,1.2,.6);joint(7,8,10,7,.65,.16);
   });end();end();
  }
  const rocking=.36*sin(walk*2);
  const layer=plate(old?'olen':'caly',-92,-55,172,110,carapace,true);
  vault(layer,-92,-55,172,110,[[-55,3],[-42,7],[-30,11],[-13,16],[-7,19],[0,20+rocking],[7,19],[13,16],[30,11],[42,7],[55,3]]);
 }
 // Eurypterus-like swimmer, four pairs of walking appendages and a broad
 // swimming paddle on appendage VI. The telson is separate from the 12 tergites.
 function paddle(side){
  // Paddle twists edge-on in recovery, turning broadside for the power stroke.
  const q=stroke+.16*side*yaw,drive=.35*effort;
  const recovery=(1-cos(q-.33))*.5;
  save(46,13,.04+(.36+drive*.33)*sin(q),1,.88+.13*cos(q-.45));
  plate('paddle-base',-18,-6,26,36,()=>{
   joint(0,0,2,13,4.4,3.8);joint(2,13,-5,20,3.9,3.4);
   joint(-5,20,-13,25,3.6,3.8);
  });
  save(-12,25,-.21+(.32+drive*.46)*sin(q-.63),1,.99-.62*recovery);
  plate('paddle-fin',-40,-12,44,26,fin);end();end()
 }
 function fin(){
  P('M2 -4Q-2 -6 -7 -6Q-11 0 -8 9L1 3Z',V(-5,9,'#d4be85','#975439','#3e2424'),dark);
  P('M-7 -6Q-19 -11 -34 -3.5Q-40 .5 -36 2Q-27 13 -8 9Q-11 0 -7 -6Z',
    V(-9,10,'#332728','#e5a768','#a35835','#6c3529','#321e24'),dark,.6);
  L('M-9 -5Q-21 -9 -32 -3.6M-11 7Q-25 9 -34 2','#ffce8092',.72);
  L('M-9 0Q-22 -2 -35 1','#3c2423',.84);
  L('M-9 -.6Q-22 -2.8 -35 .4','#efbb83a0',.47);
  // Terminal swimming podomeres overlap along an oblique seam.
  P('M-22.5 -7.2Q-33 -6.1 -37.5 -.5Q-39 1.4 -35 3.2Q-31 6.3 -27 7.34Q-21 3.4 -22.5 -7.2Z',
    V(-7.2,8,'#874e39','#e4aa69','#9f5835','#5e3026'),dark,.5);
  L('M-24 -6Q-22 2 -28 6M-24 -5Q-30 -4 -36 .7','#ffe4a5a1',.52);
  P('M-35.5 -1Q-39 -.5 -39.1 2Q-38 2 -35.8 1.8Z','#ab724a',dark,.4);
  if(detail)for(let i=0;i<16;i++){
   const y=i*.72-4.6;
   const p=new Path2D();p.moveTo(-10,y);p.quadraticCurveTo(-16,y/1.13,-21.85-y*.22,y*.96);
   paint(p,null,i%2?'#3d202487':'#f9c38c69',.3);
  }
  for(let i=0;i<9;i++)granule(-12-i*2.7,2.42+1.58*sin(i*1.58),.53);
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
    if(detail)for(let k=0;k<8;k++){
     const y=16.8+k*.9;save(-6+.45*cos(k*1.86),y*s);
     L('M.2 -.57Q-1.73 0 .3 .57','#32161f82',.36);L('M.51 -.49Q-.91 0 .51 .49','#f3b77180',.26);end();
    }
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
   if(detail){
    for(let j=0;j<3;j++){
     save(-.55*j,-.53*j);
     L('M46 22Q70 23 76 14Q81 7 80 0',j%2?'#703b29':'#efb3698c',.24);end();
    }
    for(let j=0;j<56;j++){
     const x=47+j*9.37%28,y=5+j*18.1%13;
     granule(x,y,.27+.16*sin(j*6.5));
    }
   }
   E(58,.92,.85,.72,'#171817','#d4a36f',.19);
   E(58.3,.67,.29,.22,glint);
   compound(63,11,-.13,.96,1.03,'eury');
   end()
  }
  mineral(-65,-28,149,56,detail?1650:460);
 }
 function eurypterid(){
  save(0,0,0,.965,.96);
  const curl=.06*sin(stroke-.42)+.049*yaw;
  plane(2);save(-61,0,curl+.083*sin(stroke-1.43));
  P('M3 -4Q-9 -4 -14 -2L-40 0L-14 2Q-9 4 3 4Z',V(-5,5,'#372123','#d59552','#793519','#242129'),dark,.51);
  L('M-2 -.65L-36 -.12','#ffd693b1',.68);end();end();
  for(const side of [-1,1]){
   const lift=sin(stroke-.15)*3*side;
   plane(0,lift/42,side*13);save(0,0,0,1,side);paddle(side);end();end();
   plane(-2+action*sin(4*t+beat));save(0,0,0,1,side);
   for(let i=0;i<4;i++){
    const q=stroke-i*.77+side*.7;
    const gather=action*(.5+.5*sin(q))*(1-i*.16);
    save(71-5*i,10,-1.12+i*.388+.115*sin(q)-.27*gather,1,(i===0?.86:1+i*.08)*(1-.19*gather));
    plate('leg-base',-4,-4,11,25,()=>{
     joint(0,0,0,10,2.5,1.92);joint(0,10,3,18,1.95,1.52);
    });
    save(3,18,-.23*sin(q-.48)-.39*gather,1,1+.078*cos(q));
    plate(i<3?'spined-leg':'leg',-4,-3,18,24,()=>{
     joint(0,0,2,5,1.58,1.22,i<3);joint(2,5,6,11,1.27,.98,i<3);
     joint(6,11,8,15,.94,.56,i<3);joint(8,15,8.3,18,.62,.07);
    });
    end();end();
   }
   // Chelicerae remain short and in front of the four walking pairs.
   save(78,3.5,.076*sin(3*t)-.08*action);
   joint(0,0,4.75,-.28,1.9,1.52);
   P('M3.7 -1.5Q7 -2 9 -.64L11.1 -.89L9 .58Q5.8 2.5 4 1.1Z',V(-2,2,'#e4b56b','#a66538','#482c2d'),dark,.37);
   save(6.4,-1,-.34+.25*action+.12*sin(stroke));
   P('M0 0Q1.9 -2.2 4.4 0L3.6 -.04Q2.2 -.89 .1 .8Z','#c37f4e',dark,.31);
   end();end();end();end();
  }
  plane(0);P('M-62 -6Q-10 -21 9 -24L42 -22Q72 -24 78 -12Q87 7 72 19Q65 25 42 24Q13 28 -9 20L-62 5Z',V(-25,28,'#3b2020','#2a1510','#231918'));end();
  const layer=plate('eury',-69,-30,155,60,euryBody,true);
  vault(layer,-69,-30,155,60,[[-30,2],[-17,5.2],[-9,7.2],[0,8.9],[9,7.2],[17,5.2],[30,2]]);end();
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
  // Lamellae grow out from the umbo. Shade each curved rib along its own
  // normal so the ridges on the flanks do not flatten into vertical bars.
  for(let j=-24;j<=24;j++){
   const a=j/24,x=103*a,y=14-17*a**4;
   function rib(offset,from,col,size){
    const u=x+offset;
    const p=new Path2D();
    p.moveTo(from*u,-51+1.5*abs(a));
    p.bezierCurveTo(.29*u,-41,.87*u,-37,u,y);
    paint(p,null,col,size);
   }
   rib(-1.2,.07,'#361d1b80',1.46);rib(.7,.07,'#ffe8ba72',1.23);
   if(detail){
    rib(.25,.07,'#ffefbea1',.42);
    rib(-1.73,.07,'#55281775',.43);
    rib(1.85,.07,'#66271499',.37);
   }
  }
  for(let i=1;i<31;i++){
   save(0,-49,0,i/31,i/31);
   L('M-112 25Q-78 68 -31 59Q0 53 31 59Q74 63 112 26','#61312376',i%4===0?1.4:.59);
   L('M-112 24Q-78 67 -31 58Q0 52 31 58Q74 62 112 25','#fff4c465',.5);
   end()
  }
  P(d,H(-92,92,'#201415b9','#5c252508','#fff6b73b','#7a301f47','#fff6be14','#380f0f4a','#1a1620c5'));
  if(lower)P(d,V(-55,10,'#170e1dd0','#27131948','#7229188c'));
  for(const side of [-1,1]){
   save(0,0,0,side,1);
   P('M0 -53Q15 -40 57 -35L23 -39Q5 -40 0 -45Z',V(-52,-37,'#ffe1aaab','#a96d43a8','#45291d61'));
   L('M0 -50Q9 -42 31 -40','#ffe2a997',.51);
   if(detail){
    for(let i=0;i<22;i++){
     const x=i*3.61+4;
     granule(x,3.8+3*sin(.054*x)-.019*max(0,x-60)**2,.46);
    }
   }
   end();
  }
  L('M-96 -13Q-84 12 -33 5Q0 -.7 33 5Q76 12 95 -14','#ffe4a1b6',1.48);
  mineral(-100,-55,200,68,detail?2110:460);c.restore();
  end()
 }
 function brachiopod(){
  // The hinge stays stationary. Only the upper valve raises, while the
  // short setae follow the current in the narrow gap.
  const gap=.37+.23*sin(t*1.24+beat)+.36*action;
  const twist=.13*sr,open=7.4*gap;
  save(0,0,0,.99,1);
  c.transform(cr,twist,0,1,0,0);
  save(0,3,0,1,-.933);c.transform(1,0,-.41*sr,1,0,0);
  plate('ventral',-99,-57,198,70,()=>valve(true));end();
  E(0,-open*.29,82,8.4+open*.39,V(-10,8,'#371d25','#1a1518','#a46647'));
  const fringe=new Path2D();
  if(detail){
   const rim=new Path2D();
   for(let i=-80;i<=80;i++){
    const y=-open*.26+1.87*cos(i*.089);
    rim.lineTo(i,y);
   }
   paint(rim,null,'#e9ae7b7d',1.38);
   paint(rim,null,'#fff0be64',.57);
  }
  for(let j=-36;j<=36;j++){
   const x=j*2.06,y=-open*.37+1.5*cos(x*.105),wave=(.49+.64*gap)*sin(x*.43+t*2.3+beat);
   fringe.moveTo(x,y-2);fringe.quadraticCurveTo(x+2+.5*wave,y+2,x+.63+wave,y+3.6+gap+.57*sin(j*31));
   if(detail){
    fringe.moveTo(x-1,y+3.4);fringe.quadraticCurveTo(x+.1+.5*wave,y+1,x-.41+wave,y-2.8-.35*gap);
   }
  }
  paint(fringe,null,'#fbd49bb6',detail?.39:.71);
  save(.34*sr*open,-4-open,0,1,.985-.091*gap);
  c.transform(1,0,.41*sr,1,0,0);
  plate('dorsal',-99,-57,198,70,()=>valve(false));end();end();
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
  // Successive curved growth increments, denser and more clearly
  // resolved on the chamber occupied by the animal. No exposed septa.
  if(detail)for(let i=0;i<35;i++){
   const f=(i/35)**1.43,x=-95+131*f;
   save(x,0,0,.06+f,.048+f);
   const band='M0 -18Q-6 -7 -2 18L-3 18Q-6 -3 -2.1 -18Z';
   P(band,H(-6,0,'#ae6a3800','#6c2b227c','#fffde355','#6e332198'));
   L('M.26 -17Q-5.47 -7 -1.64 18','#fcf1cda6',.36);
   end();
  }
  P(d,G(0,-13,0,13,'#b1825368','#fffad73b','#fff7bc21','#431f1a25','#26202b81'));
  L('M-94 -.4Q-38 -4 37 -9.3','#fff8c582',.94);
  mineral(-99,-18,143,36,detail?850:180);c.restore();
  E(38,0,4.75,17.5,H(33,43,'#704326','#fff4c0','#c78853','#f3d092'));
  E(39,0,3.55,16.3,V(-17,17,'#492b20','#130f19','#5c3127'));
 }
 function orthocone(){
  const inhale=sin(t*3.4+beat),flare=.5+.5*sin(beat+t*2.76);
  const aperture=38*cr,reach=cr*(1-.12*effort-.18*action*flare);
  const radius=3.68+9*max(0,sr);
  const junction=aperture+1.36*sr;
  const lip=()=>{
   E(aperture,0,radius+1.1,17.5,H(aperture-radius,aperture+radius,'#704326','#fff4c0','#c78853','#f3d092'));
   E(aperture+.61,0,radius,16.3,V(-17,17,'#492b20','#130f19','#5c3127'));
  };
  save(0,0,0,cr,1);
  plate('conch',-102,-20,147,40,conch);end();lip();
  if(sr>0){
   save();c.globalAlpha*=Math.min(1,sr*6);
   // The folded mantle fills the foreshortened opening behind the head.
   E(junction,-.5,radius*.93,14.3,V(-14,15,'#4b2522','#b96939','#924427','#391e18','#6f3b29'));
   for(let j=0;j<7;j++){
    const v=j*3.2-10;
    const p=new Path2D();p.moveTo(junction-radius*.73,v);p.quadraticCurveTo(junction-radius*.4,v+1.5,junction,v+1.25);
    paint(p,null,'#f3b57361',.66);
   }
   end();
  }
  save(junction,0,0,cr,1+.064*inhale);c.translate(-38,0);
  P('M36 7Q42 16 48 17Q57 18 67 15L66 11Q51 14 45 5Z',V(7,18,'#663021','#cb8e5a','#976045','#44282a'),dark,.49);
  E(66.5,13,.82+.18*inhale,2.43,'#3e2021','#e2b17c',.43,-.19);end();
  // Two half-rings of articulated appendages. Project the roots and tips
  // at separate depths so that near arms can cross in front of the mouth.
  function crown(near){
   for(let i=0;i<17;i++){
    const angle=i*TAU/17,depth=cos(angle),k=sin(angle);
    if((depth>0)!==near)continue;
    const a=t*1.87+i*.88+beat,len=32+6.2*sin(i*2.9);
    const gather=action*(.5+.5*sin(a*.78-i*.58));
    const l=len*reach*(1-.18*abs(k))-(near?7:3)*sr*depth;
    const x=junction+(near?26:21)*cr-4.85*depth*sr;
    save(x,8.2*k,k*(.25-.15*gather-.11*effort)+.077*cos(2.1*t+i));
    const p=new Path2D(),mid=k*(5+5*gather)+sin(a)*4,start=-1.57,tip=4.7*sin(a+2.85)+k*(5-13*gather-3*effort);
    p.moveTo(0,start);p.bezierCurveTo(l*.43,mid-4,l*.69,tip-2,l,tip);
    p.bezierCurveTo(l*.69,tip-.8,l*.43,mid-.36,0,2.02);
    paint(p,H(0,l,near?'#b64e2c':'#602d22',near?'#d8854b':'#a45e31',near?'#f1d7a0':'#d7ac78'),'#531d1b',.35);
    if(detail){
     const line=new Path2D();line.moveTo(1,-.6);line.bezierCurveTo(l*.43,mid-3.15,l*.69,tip-2,l-.5,tip);
     paint(line,null,'#ffdda27c',.52);
     // Light and dark bars follow the flexing arm, never the screen.
     // Soft tissue is inferred. No modern squid suckers are assumed.
     c.save();c.clip(p);
     const bars=new Path2D();
     for(let j=1;j<10;j++){
      const u=(j+.18*sin(i+j))/11,v=1-u;
      const x=l*u*(1.29*v*v+2.07*v*u+u*u);
      const y=v*v*v*.21+3*v*v*u*(mid-2.18)+3*v*u*u*(tip-1.4)+u*u*u*tip;
      bars.moveTo(x-1.1*v,y-2*v);bars.quadraticCurveTo(x+.33,y,x-.62*v,y+.45);
     }
     paint(bars,null,near?'#70251453':'#37172163',.66);
     c.translate(.47,0);paint(bars,null,'#ffdda261',.28);
     c.restore();
    }
    end();
   }
  }
  crown(false);
  save(junction,0,0,cr,1+.028*inhale);c.translate(-38,0);
  plate('mantle',34,-18,38,35,head);end();
  if(sr>0){
   const x=junction+28*cr;
   E(x,0,7.8*sr,8.9,H(x-4,x+4,'#964025','#492429','#e0a569'),'#682914',.42);
   E(x+sr,0,3.7*sr,5.7,'#291816');
  }
  crown(true);
  if(sr<0){
   save();c.globalAlpha*=Math.min(1,-sr*6);
   // The camera sees the back of the lip as the head points away.
   const x=aperture,u=x-14*sr;
   const band=new Path2D();band.moveTo(x,-17.5);band.bezierCurveTo(u,-15,u,15,x,17.5);
   band.lineTo(x-3.9,16.8);band.quadraticCurveTo(x-7,0,x-3.9,-16.8);band.closePath();
   paint(band,V(-18,18,'#67482e','#fff2c4','#c69962','#7e5735','#492f20'),'#66462c',.47);
   for(let j=0;j<4;j++){
    const z=x-4+j*.22*(u-x+4);
    const p=new Path2D();p.moveTo(z,-16.8);p.bezierCurveTo(x-4+j*.34*(u-x+4),-12,x-4+j*.34*(u-x+4),12,z,16.8);
    paint(p,null,'#67382187',.47);
   }
   end();
  }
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
  if(detail){
   for(let i=0;i<39;i++){
    save(55.3,-1,i*TAU/39);
    L('M2.4 0L3.81 .14',i%2?'#230d0d87':'#f6d087a2',.21);end();
   }
  }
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
