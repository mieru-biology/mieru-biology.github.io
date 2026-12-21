// Original, side-on palaeoart studies. Length 200 units, terrestrial feet on the baseline.
// Stride is measured in drawing units per second at natural animation speed.
(() => {
'use strict';
const PI = Math.PI, {sin,cos,max,hypot} = Math;
const profiles = {
 // velocity, distance travelled per cycle, foot lift, dorsal, base, reflected light, lowlight, stripes, accent
 dimetrodon: [15,22,3,'#d39850','#a9512b','#ffdda0','#512c25','#552c25','#e0652e'],
 edaphosaurus: [14,21,3,'#a9b464','#678456','#efdb9e','#233a36','#3d5036','#cf982e'],
 coelophysis: [49,53,9,'#d3ae79','#ac7953','#ffe7bc','#4b3131','#503735','#c04227'],
 sauropod: [12,30,3.5,'#a7a688','#75816b','#d3c7a1','#313f3a','#3f5652','#b78e5e'],
 stegosaurus: [14,28,4,'#baac76','#848950','#e8d59e','#393a26','#534831','#ac4923'],
 allosaurus: [30,44,7,'#c9a25b','#947345','#f3d597','#47362b','#46392c','#d84925'],
 trex: [24,45,7,'#9f8d60','#807149','#dfc494','#302822','#382f27','#99462a'],
 triceratops: [16,34,4,'#abb3a4','#727f7d','#d9c8a2','#333b40','#373d3b','#ae5636'],
 hadrosaur: [18,34,4,'#deaa5a','#ae7847','#ecd19b','#573c2a','#714431','#cd7739'],
 pterosaur: [58,60,5,'#d7ae74','#9a603c','#ffe3a8','#3a272b','#533c36','#bc5229']
};
const paths = new Map();
function path(d) {
  if (typeof d !== 'string') return d;
  if(!paths.has(d)) paths.set(d,new Path2D(d));
  return paths.get(d);
}
window.paintReptile = function(c,id,t) {
 if (!profiles[id]) return;
 const [v,step,lift,lit,base,belly,dark,stripe,red] = profiles[id];
 const phase = v*t/step, pulse = sin(phase*PI*4), breath = sin(1.8*t+.4), nod=sin(1.1*t+1);
 const sailer=id==='dimetrodon'||id==='edaphosaurus', rex=id==='trex', allo=id==='allosaurus', coel=id==='coelophysis';
 const sauro = id==='sauropod', steg=id==='stegosaurus', trike=id==='triceratops', duck=id==='hadrosaur';
 const transform=c.getTransform?.();
 const unit=transform ? hypot(transform.a,transform.b) : 2;
 c.save(); c.lineJoin='round'; c.lineCap='round';
 function grad(x1,y1,x2,y2,...colors) {
    const g=c.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((a,i)=> g.addColorStop(i/(colors.length-1),a));return g;
 }
 function draw(d,fill,line,w=.48) {
    const p=path(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
    return p;
 }
 function oval(x,y,rx,ry,f,r=0,s,w=.4){
    const p=new Path2D();p.ellipse(x,y,rx,ry,r,0,2*PI);return draw(p,f,s,w)
 }
 function stroke(d,s,w){return draw(d,null,s,w)}
 function line(x,y,X,Y,s,w) {
    c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 function save(x=0,y=0,a=0){c.save();c.translate(x,y);if(a)c.rotate(a)}
 const restore=()=>c.restore();
 function clip(d){c.save();c.clip(path(d))}
 function eye(x,y,r) {
   save(x,y);oval(0,0,r*1.85,r*1.4,dark,-.2);oval(0,0,r,r,'#e4ac47');oval(.14*r,0,.56*r,.76*r,'#1c1510');oval(.28*r,-.4*r,.24*r,.24*r,'#fff7d3');restore()
 }
 function skin(a,b){
    return grad(0,a,0,b,lit,base,base,belly,dark)
 }
 function speckle(x,y,w,h,count=55) {
    if(unit<.85)return;
    if(unit<1.75)count=count>>1;
    let seed=27;
    c.fillStyle='#fff2c32e';c.beginPath();
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for (let i=0;i<count;i++){
      if(i===(count>>1)){c.fill();c.beginPath();c.fillStyle='#20181b29'}
      let X=x+w*rand(),Y=y+h*rand(),r=.13+.45*rand();
      c.moveTo(X+r,Y);c.arc(X,Y,r,0,2*PI);
    }
    c.fill()
 }
 function hide(d,a,b,start,end,n,angle=.25) {
    draw(d,skin(a,b));
    clip(d);
    for(let i=0;i<n;i++){
      const q=sin(91*i+1), x=start+(end-start)*(i+.5)/n;
      save(x,a,angle+.1*q);
      c.scale(.78+q*.19, (b-a)/39*(.65+.34*cos(i*3.63)));
      draw('M-5 -8 Q-4 4 -1 8 Q-3 14 -.6 17 L.7 28 Q3 18 2 11 L4 16 L5 -8Z',grad(0,1,0,32,stripe+'de',stripe+'7c',stripe+'11'));
      if(unit>=.86)for(let j=0;j<3;j++)oval(4+j*1.1,14+j*4,.68,.97,'#ffdfa580',-.4);
      restore()
    }
    speckle(start,a,end-start,b-a,150);restore()
 }
 // Limb profiles follow the bone axis. Alternating footfall uses linear contact,
 // a smooth return swing and a raised ankle, keeping planted feet fixed in world x.
 function bone(x,y,X,Y,w,W,far,bulge=1){
    const a=Math.atan2(Y-y,X-x),l=hypot(Y-y,X-x);
    save(x,y,a);
    const p=new Path2D();
    p.moveTo(0,-w);
    p.bezierCurveTo(.42*l,-w*bulge,.75*l,-W*.91,l,-W);
    p.bezierCurveTo(l+W*1.45,-W,l+W*1.3,W,l,W);
    p.bezierCurveTo(l*.62,W*.75,l*.45,w*bulge,0,w);
    p.bezierCurveTo(-w*1.3,w,-w*1.3,-w,0,-w);
    const color=far?grad(0,-w,0,w,base,dark,'#282420'):grad(0,-w,0,w,lit,base,base,dark);
    draw(p,color,dark+'36',.32);
    if(!far && w>3 && unit>=1.45) {
       clip(p);
       speckle(-w,-w,l+w*2,2*w,24);
       for(let j=0;j<3;j++) {
         const z=l*(.47+j*.09);
         line(z,-.83*W,z+.19*W,.58*W,dark+'44',.38)
       }
       restore()
    }
    restore()
 }
 function leg(x,y,w,front,far,stance=0){
    const p=(phase+(far?.5:0)+(front?.72:0))%1, contact=.62, swing=max(0,(p-contact)/(1-contact));
    const raised=lift*sin(swing*PI)**2;
    const travel=step*(contact/2-p+swing*swing*(3-2*swing));
    const X=x+stance+travel, Y=-raised;
    const hoof=sauro||trike||steg||duck;
    const ankleX=X-(hoof?.06:.45)*w,ankleY=Y-w*(hoof?.70:.45);
    const lean=sailer?9:sauro?1.2:front?3.7:coel?11:rex?8:7;
    const kneeX=.57*x+.43*X+(front?-1:1)*(lean+raised*.5);
    const kneeY=y+(ankleY-y)*(sailer?.23:hoof?.48:.41)-raised*.45;
    const shinX=ankleX-(sailer?.8:hoof?.04:rex?.76:1.05)*w;
    const shinY=ankleY+(kneeY-ankleY)*(sailer?.32:hoof?.29:.425);
    const small=hoof?.5:.33;
    const hue=far?dark:grad(0,Y-w,0,Y,base,base,dark);
    save(X,Y,-.05*sin(swing*2*PI));
    if(!hoof && !sailer)c.scale(.76,.78);
    c.scale(w,w);
    draw(hoof?'M-.58 -.96 Q-.38 -.2 -.56 -.14 Q-.46 .04 .94 0 Q1.2 -.05 .98 -.37 L.38 -.87Z':'M-.5 -.69 L-.36 -.03 L1.68 0 Q1.79 -.21 1.07 -.37 L.36 -.74Z',hue,dark,.055);
    for(let j=0;j<3;j++){
       const a=hoof?j*.33+.03:.4+j*.5;
       if(hoof) { if(!sauro||!front) oval(a,-.16,.14,.14,far?dark:'#c3ae87',0,dark,.035); }
       else {
         line(a-.23,-.25,a+.19,-.12,far?dark:base,.24);
         save(a,-.1); draw('M0 -.19 Q.39 -.18 .61 .08 L0 -.03Z','#38271c');restore()
       }
    }
    restore();
    bone(shinX,shinY,ankleX,ankleY,w*small,w*(hoof?.49:.29),far);
    bone(kneeX,kneeY,shinX,shinY,w*(hoof?.64:.53),w*small,far,1.3);
    bone(x,y,kneeX,kneeY,w,w*(hoof?.70:.55),far,1.22);
    if(!far) {
       oval(x,y,w*.94,w*.97,grad(x-w,y,x+w,y,base+'22',base,lit+'55'),-.23);
       for(let i=0;i<3;i++)line(x-w*.51+i*w*.15,y-w*.55,x-w*.44+i*w*.17,y-w*.28,dark+'80',.45);
    }
 }
 function jawArm(x,y,far){
    save(x+(far?4:0),y+(far?-1:0),.18*sin(phase*2*PI+(far?PI:0))+(far?-.21:.1));
    c.scale(rex?.72:coel?.86:1,rex?.72:coel?.86:1);
    bone(0,0,-4,8,3.2,2.1,far);
    bone(-4,8,6,11,2,1.3,far);
    for(let j=0;j<(rex?2:3);j++){
       save(5+j*1.15,11,-.36*j);
       draw('M-1 -1 L1 -.4 L2 2 L1 4 L-.3 3.5Z',far?dark:base,dark,.3);
       draw('M-.4 3 L1.4 3.5 Q1.2 6 -.8 6 Q0 5 -.4 3Z','#2d211e');restore()
    }
    restore()
 }
 function tail(x,y,len,w,curve,band=true){
    save(x,y,cos(2*phase*PI)*.032+nod*.028);
    c.scale(len/100,w/10);
    const p=new Path2D();
    p.moveTo(0,-10);p.bezierCurveTo(-39,-7,-65,curve-2,-99,curve-1);
    p.quadraticCurveTo(-103,curve,-98,curve+.1);
    p.bezierCurveTo(-65,curve+2,-25,10,0,10);p.closePath();
    draw(p,grad(0,-10,0,curve+10,lit,base,base,belly,dark),dark,.55);
    clip(p);
    if(band) for(let j=0;j<12;j++){
      save(-7.9*(j+1),0,.18+.22*sin(j*42));
      draw('M-4 -26 Q-1 -6 -2 -2 L.7 10 Q4 2 3 -26Z',grad(0,-8,0,8,stripe+'d0',stripe+'8a',stripe+'00'));restore();
    }
    speckle(-97,-10,97,20,75);
    restore();
    if(steg)for(const [a,b] of [[-92,-16],[-83,-18],[-93,12],[-84,15]]){
       save(a,curve+.5,b>0?PI+.82:-.36);
       draw('M-2 0 Q-2 -5 -7 -16 Q-1 -11 2 0Z',grad(-4,0,2,0,belly,lit,dark),dark,.45);restore();
    }
    restore()
 }
 function theropod(){
   const h=coel?-47:-48, x=coel?5:4;
   leg(x-2,h,coel?5.6:rex?11.6:9,false,true,5);
   const off=1.12*pulse+.39*breath;save(0,off);
   tail(x+1,h-2,x+100,coel?6:rex?12:9,coel?-6:rex?4:0);
   jawArm(coel?30:35,coel?-44:-39,true);
   const trunk=coel?'M-21 -54 Q4 -58 20 -54 Q33 -51 39 -54 L41 -46 Q36 -38 25 -37 Q12 -36 2 -41 Q-13 -44 -21 -46Z':
    rex?'M-26 -57 Q-8 -63 5 -64 Q26 -64 39 -55 Q49 -52 60 -54 L59 -42 Q47 -32 34 -29 Q23 -26 10 -32 Q-4 -38 -23 -42Z':
    'M-25 -56 Q-7 -61 7 -61 Q24 -60 37 -53 Q47 -51 54 -54 L55 -41 Q46 -33 35 -32 Q18 -31 5 -37 Q-6 -42 -24 -43Z';
   hide(trunk,coel?-58:-64,coel?-34:-25,-26,52,10,.3);
   if(!coel) {
      stroke('M8 -58 Q24 -57 34 -50 M9 -56 Q25 -55 32 -48 M9 -54 Q22 -53 30 -47',belly+'70',.72);
      for(let i=0;i<6;i++)oval(8+i*5,-44+cos(i*28)*2,1.8,1.08,stripe+'a0',i*.23);
   }
   const ox=coel?31:42,oy=coel?-48:-46;
   save(ox,oy,.065*nod+.024*pulse);
   const neck=coel?'M-3 -3 C16 -3 20 -29 42 -23 L43 -17 C28 -18 26 7 -3 10Z':
    rex?'M-7 -11 C10 -2 14 -19 30 -18 L33 -2 Q21 -1 16 6 Q11 10 -6 15Z':
    'M-7 -6 C9 -4 13 -27 31 -22 L31 -10 C21 -11 21 9 -6 12Z';
   draw(neck,grad(10,-18,22,7,lit,base,base,belly));
   clip(neck);
   for(let j=0;j<6;j++)line(j*5-6,-21,j*5+1,-4+4*cos(j*.8),stripe+'91',2.5);
   speckle(0,-22,32,27,29);restore();
   save(coel?41:allo?28:24,coel?-20:allo?-17:-11,.055*breath+.04*nod);
   c.scale(coel?.90:rex?1.16:1,coel?.52:allo?.83:1.20);
   const jaw=.03+.06*Math.pow(max(0,sin(t*1.6)),4);
   save(1,2,jaw);
   draw('M-3 1 L28 2 Q29 7 25 8 L6 11 Q-1 12 -3 5Z',grad(0,4,0,11,dark,base,belly),dark,.44);
   stroke('M4 6 Q12 7 25 5',stripe+'b0',.65);restore();
   const skull=rex?'M-5 2 Q-3 -8 1 -10 L6 -12 L9 -10 Q13 -11 17 -9 L24 -8 Q30 -8 29 3 L24 5 L16 4 Q10 3 4 6 L-3 5Z':
                   'M-3 1 L-1 -9 L6 -10 L10 -9 Q14 -7 19 -7 L28 -4 Q32 -3 30 3 Q23 5 15 3 Q10 2 4 5 L-4 5Z';
   draw(skull,grad(0,-11,0,7,lit,base,base,dark),dark,.5);
   clip(skull);
   draw('M-4 -6 Q5 -8 15 -5 L17 -3 L6 -2 L-3 3Z',stripe);
   for(let j=0;j<5;j++)line(9+3*j,-1,11+3*j,2,stripe+'76',.75);
   speckle(-4,-10,34,16,60);restore();
   if(allo)draw('M2 -8 L6 -14 Q8 -14 11 -8 L12 -6 L6 -8Z',grad(5,-14,5,-7,'#f2ac57',red,dark),dark,.36);
   else stroke('M2 -8 Q5 -10 10 -8',red,1.66);
   eye(6,-5.1,coel?1.62:1.28);
   oval(24,-3.2,1.62,.82,dark,-.33);
   stroke('M3 5 Q10 2 15 3 Q24 5 29 3',dark,1);restore();restore();
   jawArm(coel?28:34,coel?-43:-39,false);
   restore();
   leg(x,h+off,coel?6.4:rex?12:10,false,false,5);
 }
 function synapsid(){
   const dim=id==='dimetrodon';
   leg(-14,-17,6.4,false,true,-7);leg(49,-17,5.4,true,true,3);
   const dy=pulse*.55+.29*breath; save(0,dy);
   tail(-11,-19,88,7,17);
   const d=dim?'M-36 -20 Q-24 -37 -16 -51 Q7 -85 40 -61 Q57 -49 65 -19Z':
               'M-41 -19 Q-26 -35 -19 -47 Q-2 -68 24 -61 Q53 -55 66 -21Z';
   draw(d,grad(0,-70,0,-25,belly,red,red,dark),dark,.68);
   clip(d);
   for(let i=0;i<20;i++){
      save(17+(i-10)*4.45,-23,(i-10)*.045-(dim?0:.23));
      draw('M-3 0 L-.7 -51 L1 -51 L3 0Z',dark+'52');
      line(0,-51,0,0,belly+'92',.87);
      if(!dim)for(let k=0;k<6;k++)line(-1.6,-k*5-4,1.7,-k*5-5,belly+'bf',.82);
      restore()
   }
   speckle(-23,-68,81,40,89);restore();
   hide('M-42 -21 Q-22 -30 -6 -32 Q16 -36 36 -31 Q58 -27 73 -25 L77 -16 Q60 -14 50 -10 Q24 -1 2 -6 Q-13 -10 -22 -12 L-43 -15Z',-34,-3,-43,74,12,.19);
   save(65,-21,.07*nod);
   if(!dim)c.scale(.84,.70);
   draw(dim?'M-3 -5 Q0 -6 4 -10 Q10 -14 20 -10 L30 -7 Q35 -6 34 -1 L32 3 L21 4 L10 9 L4 8 L-3 5Z':'M-4 -5 Q7 -14 16 -12 Q29 -10 35 1 L32 5 Q25 4 20 7 L6 8 L-4 5Z',grad(0,-11,0,9,lit,base,base,belly),dark,.5);
   draw('M1 -5 Q10 -7 23 -4 Q11 -4 2 2Z',stripe);
   eye(13,-5,1.17);oval(29,-2.1,1,.7,dark,-.44);
   stroke('M9 3 Q13 4 18 2 Q23 0 28 2 L33 1',dark,1.14);
   if(dim)draw('M23 .6 L25 .7 L24 3.5Z',belly);
   restore();restore();
   leg(-15,-17+dy,6.4,false,false,-7);leg(47,-17+dy,5.4,true,false,3)
 }
 function highNeck(){
   save(23,-56,.027*nod+.009*breath);
   const d='M-12 -14 C8 -15 13 -23 23 -39 Q40 -71 64 -64 L66 -57 Q49 -60 38 -35 C24 -2 34 10 10 19Z';
   draw(d,grad(17,-38,50,-15,lit,base,base,belly,dark));
   clip(d);
   for(let i=0;i<10;i++){
      save(i*5, -10-6*i,.55);
      draw('M0 -5 Q3 8 9 15 L4 0 L2 -6Z',stripe+'a0');restore()
   }
   stroke('M18 7 C25 -7 24 -52 59 -61',belly+'87',1.16);
   stroke('M18 11 C26 -7 27 -52 61 -59',dark+'80',.63);
   speckle(12,-63,54,66,61);restore();
   save(63,-61,.09*breath);
   draw('M-4 -1 Q-3 -7 4 -6 L7 -3 L11 -2 Q15 -1 13 4 L10 5 L5 5 Q0 6 -3 3Z',skin(-7,6),dark,.37);
   eye(2,-1.6,.87);oval(8.5,-1,.68,.5,dark);
   stroke('M4 2.5 Q9 4 13 2.8',dark,.6);restore();restore()
 }
 function plates(){
   for(let i=0;i<17;i++){
     const x=-71+i*8.5;
     const y=x< -50 ? -44+(x+71)*.032+((x+15)*(cos(2*phase*PI)*.032+nod*.028)) : -27-35*Math.exp(-((x+7)**2)/2350);
     const h= (8+22*Math.exp(-((x+14)**2)/1460))*(i%2?.88:1);
     save(x,y+(x>36?0:4),(x-9)*.0056);c.scale((h+6)/34,h/28);
     draw('M-6 4 L-9 -10 L-4 -22 L1 -28 Q9 -20 9 -9 L5 3Z',grad(-7,-24,5,1,i%2?lit:'#fcc37c',i%2?'#873c2e':red,dark),dark,.67);
     stroke('M-3 0 L-4 -16 M1 0 L0 -24 M4 0 L6 -13',belly+'6b',.68);
     restore()
   }
 }
 function stegoHead(){
   save(48,-31,.083*nod+.05*breath);
   draw('M-9 -13 C11 -6 20 2 34 4 L40 13 Q24 16 5 11 L-6 12Z',skin(-9,15));
   draw('M28 5 Q34 0 39 3 L49 9 Q54 14 48 14 L34 15 L29 12Z',skin(2,16),dark,.4);
   draw('M46 8 Q54 11 51 15 L46 14Z',dark);
   eye(37,6.8,.87);
   stroke('M37 11 Q45 13 50 12',dark,.6);restore()
 }
 function horns(){
   save(43,-42,.087*nod+.029*breath);
   const horn=grad(18,-22,23,-12,'#e4c78d','#f7e7bc','#b69867','#664f38');
   draw('M18 -13 Q35 -24 51 -27 Q32 -19 24 -7Z',horn,dark,.6);
   const frill='M13 7 Q-2 5 -13 -11 Q-21 -25 -20 -37 L-15 -40 Q-3 -43 8 -30 Q20 -19 23 -4Z';
   draw(frill,grad(-5,-40,-7,2,belly,base,dark),dark,.7);
   clip(frill);
   for(let i=0;i<7;i++){
     save(12,0,-.96+i*.15);
     draw('M-1 0 L-4 -49 L4 -46 L1 -18Z',i%2?red:stripe);
     oval(0,-35,1.33,3.36,belly);restore()
   }
   speckle(-21,-41,41,46);restore();
   for(let i=0;i<7;i++){
      save(-18+i*4.5,-38-3*sin(i*.79)+i*1.45,-.6+.23*i);
      draw('M-2 0 L0 -3.6 L2 0Z',belly,dark,.45);restore()
   }
   const skull='M-4 1 Q4 -12 19 -14 L27 -10 L31 -2 L45 5 L53 13 L53 19 L45 19 Q37 22 29 21 L21 18 Q19 21 13 17 L7 11Z';
   draw(skull,skin(-14,24),dark,.58);
   clip(skull);
   draw('M-7 -7 L17 -7 L32 5 Q14 -1 3 7Z',stripe);
   speckle(0,-11,49,34,62);restore();
   draw('M14 -11 Q33 -19 50 -21 Q27 -11 21 -5 L17 -5Z',horn,dark,.5);
   draw('M37 2 L44 -8 L45 6Z',grad(38,0,45,0,lit,belly,dark),dark,.44);
   draw('M48 7 Q58 12 55 21 L48 17Z',dark);
   draw('M11 4 L24 10 L12 17 L3 17Z',grad(9,4,15,16,lit,base,dark),dark,.42);
   eye(21,-2,1.38);oval(43,8,2.1,1.1,dark,.3);
   stroke('M27 12 Q34 15 38 14 L52 16',dark,1);
   restore()
 }
 function duckHead(){
   save(45,-43,.095*nod+.052*breath);
   draw('M-12 -8 C7 -7 14 -27 33 -19 L34 -6 Q27 -8 18 3 Q12 13 -8 12Z',grad(12,-17,23,5,lit,base,base,belly));
   draw('M23 -16 Q27 -26 34 -22 Q39 -21 45 -12 Q57 -12 55 -7 L51 -4 L40 -3 Q29 -1 26 -9Z',skin(-23,-2),dark,.4);
   draw('M45 -12 Q58 -14 56 -6 L47 -5Z','#443028');
   eye(32,-16,1.25);oval(42,-12,2,.7,dark,.47);
   stroke('M33 -7 L40 -7 Q44 -8 54 -7',dark,.78);restore()
 }
 function quadruped(){
    const [x,y,w,X,Y,W]=sauro?[-14,-47,9.4,29,-53,9.2]:
      steg?[-15,-40,10.4,36,-29,7.3]:trike?[-26,-43,12,24,-40,10.6]:[0,-43,10,39,-32,5.7];
    const dy=.63*pulse+.44*breath;
    leg(x-1,y,w,false,true,-1);
    leg(X+1,Y,W,true,true,4);
    save(0,dy);
    tail(x,y+1,x+100,sauro?11:12,sauro?15:steg?2:trike?8:10,!sauro);
    if(steg)plates();
    const d=sauro?'M-51 -46 Q-31 -54 -19 -59 Q2 -69 22 -72 Q36 -72 45 -63 Q57 -37 23 -28 Q-1 -18 -23 -32 Q-31 -38 -51 -38Z':
     steg?'M-56 -42 C-38 -60 -17 -63 0 -62 Q31 -57 53 -40 L58 -23 Q42 -15 25 -15 Q-3 -10 -25 -24 L-56 -34Z':
     trike?'M-55 -45 C-50 -56 -31 -63 -18 -63 C11 -65 19 -59 38 -58 Q54 -59 56 -42 Q53 -17 30 -16 Q-4 -7 -30 -22 Q-43 -34 -55 -34Z':
     'M-43 -45 Q-18 -59 1 -60 Q20 -58 43 -49 L53 -33 Q36 -17 11 -23 Q-3 -29 -11 -31 L-43 -34Z';
    hide(d,sauro?-73:-63,duck?-21:-10,sauro?-49:-55,50,sauro?9:12,.17);
    for(let j=0;j<5;j++) {
      save(x+w+j*3.15,y+1,.16);
      stroke('M0 -4 Q3 1 1 8',dark+'4a',.56);
      stroke('M.5 -4 Q3.5 1 1.5 8',belly+'6c',.43);restore();
    }
    if (sauro)highNeck();
    if (steg)stegoHead();
    if (trike)horns();
    if (duck)duckHead();
    restore();
    leg(x,y+dy,w,false,false,-1);
    leg(X,Y+dy,W,true,false,4);
 }
 function fly(){
    const flap=sin(t*5.75), fold=cos(t*5.75);
    c.scale(.91,.91);
    function wing(far) {
      save(15,-2,far?.38:-.22);
      const m=far?.8:1;
      // Project each span with a small phase lag at the flexible distal wing.
      const y=flap*32*m-7, tip=y+flap*16*m-fold*8;
      const sign=far?1:-1;
      const w=new Path2D();
      const edge=far?-12:15;
      w.moveTo(-30,6);w.bezierCurveTo(-39,y*.60+edge,-54+sign*9,y+edge*.72,-86,tip);
      w.quadraticCurveTo(-34+sign*8,y-4*fold,sign*18,y);
      w.quadraticCurveTo(12+sign*7,y*.4,0,0);w.closePath();
      draw(w,grad(-38,tip,1,0,far?dark:stripe,far?base:'#b86c41',far?dark:'#c59664'),dark,.7);
      clip(w);
      for(let i=0;i<14;i++)line(sign*18,y,-47-i*3,tip+edge*1.8,belly+'58',.47);
      restore();
      line(sign*18,y,-86,tip,dark,1.4);
      bone(0,0,8+sign*4,y*.47,2.8,1.94,far);
      bone(8+sign*4,y*.47,sign*18,y,2,1.56,far);
      restore()
    }
    wing(true);
    line(-18,1,-98,4+nod*4,dark,1.78);
    save(-94,4+nod*4);draw('M-15 1 L-6 -6 L8 0 L-6 6Z',red,dark,.64);restore();
    bone(-14,0,-35,7,3,1.2,true);
    draw('M-30 1 Q-11 -14 14 -9 Q25 -8 42 -15 L48 -5 Q30 -1 21 5 Q0 12 -30 1Z',skin(-11,9),dark,.44);
    save(40,-11,.073*nod);
    draw('M-3 -2 Q2 -13 16 -9 Q32 -4 66 1 Q67 4 56 4 L22 5 Q9 10 1 6Z',skin(-10,9),dark,.44);
    draw('M19 -6 Q49 -1 68 1 L60 4 L18 4Z',lit,dark,.4);
    eye(10,-3,2);oval(22,-2,1.72,.9,dark);
    stroke('M9 3 Q42 1 66 2',dark,.95);restore();
    wing(false)
 }
 if(id==='pterosaur') fly();
 else if(sailer) synapsid();
 else if(rex||allo||coel) theropod();
 else quadruped();
 c.restore()
};
})();
