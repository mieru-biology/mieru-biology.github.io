// Oblique palaeoart reconstructions. Colours and patterns are conjectural. Length 200 units, terrestrial feet on the baseline.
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
const paths = new Map(), textures = new Map();
function path(d) {
  if (typeof d !== 'string') return d;
  if(!paths.has(d)) paths.set(d,new Path2D(d));
  return paths.get(d);
}
window.paintReptile = function(c,id,t=0,variant,pose={}) {
 if (!profiles[id]) return;
 const [v,step,lift,lit,base,belly,dark,stripe,red] = profiles[id];
 const {yaw=0,effort=0,action=0,seed=0}=pose, C=cos(.69*yaw), S=sin(.69*yaw);
 const phase = v*t/step + (seed*.37%1+1)%1, pulse = sin(phase*PI*4-.6);
 const breath = sin(1.8*t+.4+seed), nod=sin(1.1*t+1+seed);
 const chew=action*(.5+.5*sin(5.8*t+seed));
 const sailer=id==='dimetrodon'||id==='edaphosaurus', rex=id==='trex', allo=id==='allosaurus', coel=id==='coelophysis';
 const sauro = id==='sauropod', steg=id==='stegosaurus', trike=id==='triceratops', duck=id==='hadrosaur';
 const depth = sauro||trike||steg?14:rex||duck?11:coel?4:8;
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

 // Project a central plane and offset the paired appendages along the transverse axis.
 function plane(y=0,z=0){
    save(-S*z,y+.044*z*C);
    c.transform(C,.044*S,0,1,0,0);
 }
 // Static hide is painted once in local coordinates. This also locks the scale
 // pattern to its anatomical segment when the body turns or changes speed.
 function texture(part,x,y,w,h,render){
    const key=id+part;
    let canvas=textures.get(key);
    if(!canvas){
       const scale=5;
       canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w*scale,h*scale):
         typeof document!=='undefined'?document.createElement('canvas'):new c.canvas.constructor(w*scale,h*scale);
       canvas.width=w*scale;canvas.height=h*scale;
       const parent=c;c=canvas.getContext('2d');
       c.lineJoin='round';c.lineCap='round';
       c.scale(scale,scale);c.translate(-x,-y);
       render();c=parent;textures.set(key,canvas)
    }
    c.drawImage(canvas,x,y,w,h)
 }
 function pebbles(x,y,w,h,d=.88){
   let n=5781;
   const rand=()=>((n=n*16807%2147483647)/2147483647);
   // Minute, paired facets form one recessed edge and a raised centre.
   for(let i=0;i<h/d;i++){
     for(let j=0;j<w/d;j++){
       const X=x+(j+rand()*.53+(i%2)*.5)*d,Y=y+(i+rand()*.51)*d;
       const r=(.29+.43*rand())*d;
       c.fillStyle=rand()>.6?'#190d1540':'#190d1525';
       c.fillRect(X,Y,r,r*.84);
       c.fillStyle=rand()>.72?'#fff5cb57':'#fff5cb31';
       c.fillRect(X,Y-.07,r*.84,r*.39);
     }
   }
 }
 function eye(x,y,r) {
   save(x,y);
   oval(0,0,r*2.5,r*2,grad(0,-r*2,0,r*2,dark,base,belly+'99'),-.2);
   c.scale(1-.16*Math.abs(S),1-.91*max(0,cos(t*1.75+seed))**400);
   oval(0,0,r*1.85,r*1.4,dark,-.2);oval(0,0,r,r,'#e4ac47');oval(.14*r,0,.56*r,.76*r,'#1c1510');oval(.28*r,-.4*r,.24*r,.24*r,'#fff7d3');restore()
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
    texture('hide',-60,-78,130,75,()=>{
      draw(d,grad(0,a,0,b,belly,lit,base,base,belly,base,dark),dark,.52);
      clip(d);
      if(coel||duck) {
        save(2,coel?-48:-42);c.scale(1,coel?.5:1);
        draw('M-58 5 Q-14 -14 9 -9 T55 -7 L57 1 Q9 -7 -58 11Z',stripe+'ca');
        stroke('M-58 5 Q-14 -14 9 -9 T55 -7',belly,.9);
        restore()
      }
      for(let i=0;i<n;i++){
        const q=sin(91*i+1), x=start+(end-start)*(i+.5)/n;
        save(x,a,angle+.15*q);
        c.scale(.86+q*.2, (b-a)/39*(.87+.25*cos(i*3.63)));
        draw(sauro||trike?'M-6 -8 Q-3 1 -4 10 Q-1 18 3 13 Q7 4 5 -8Z':
          'M-5 -8 Q-4 4 -1 8 Q-3 14 -.6 17 L.7 28 Q3 18 2 11 L4 16 L5 -8Z',
          grad(0,1,0,32,stripe+'ef',stripe+'a3',stripe+'11'));
        for(let j=0;j<5;j++){
          const y=14+j*2.2, r=(1+sin(i*6+j*2)*.6)*(sauro?1.8:1);
          oval(j%2*4,y,r,r*1.3,stripe+'88',-.4);
          oval(j%2*4,y-.5,r*.6,r*.56,belly+'a9',-.4)
        }
        restore()
      }
      for(let j=0;j<24;j++){
        save(-38+j*3.6,b-8+3*cos(.3*j),-.34+.04*j);
        stroke('M0 -18 Q3 -9 0 3',dark+'4b',.59);
        stroke('M.6 -18 Q3.6 -9 .6 3',belly+'72',.5);
        restore()
      }
      stroke(d,grad(0,a,0,b,'#fff6d991',base+'11',dark+'ab'),1.8);
      pebbles(-56,a,115,b-a,trike?1.28:coel?.68:.91);
      restore();

    })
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
    const color=far?grad(0,-w,0,w,base,dark,'#282420'):grad(0,-w,0,w,base,lit,base,base,dark);
    draw(p,color,dark+'36',.32);
    if(!far && w>3 && unit>=1.45) {
       clip(p);
       speckle(-w,-w,l+w*2,2*w,55);
       save();c.scale(l,w);
       draw('M-.78 -.44 C.13 -.89 .51 -.69 .94 0 Q.42 -.38 -.78 -.44Z',belly+'70');
       draw('M-.45 .71 Q.29 .41 .85 .01 Q.38 .55 .25 1Z',dark+'56');
       draw('M-.72 -.22 Q-.15 .33 .42 .16 Q-.28 .54 -.72 -.22Z',stripe+'74');
       restore()
       for(let j=0;j<3;j++) {
         const z=l*(.47+j*.09);
         line(z,-.83*W,z+.19*W,.58*W,dark+'44',.38)
       }
       restore()
    }
    restore()
 }
 function leg(x,y,w,front,far,stance=0){
    const z=depth*(far?-1:1);
    plane(0,z);
    y+=.38*sin(2*PI*phase+(far?PI:0));
    const p=(phase+(far?.5:0)+(front?.72:0))%1, contact=.62-.14*effort, swing=max(0,(p-contact)/(1-contact));
    const raised=lift*(1+.41*effort)*sin(swing*PI)**2;
    const travel=step*(contact/2-p+swing*swing*(3-2*swing));
    const X=x+stance+travel, Y=-raised-.044*(X*S+z*C)-(far?1.45:0);
    const hoof=sauro||trike||steg||duck;
    const ankleX=X-(hoof?.06:.45)*w,ankleY=Y-w*(hoof?.70:.45);
    const lean=sailer?9:sauro?1.2:front?3.7:coel?11:rex?8:7;
    const kneeX=.57*x+.43*X+(front?-1:1)*(lean+raised*.5);
    const kneeY=y+(ankleY-y)*(sailer?.23:hoof?.48:.41)-raised*.45;
    const shinX=ankleX-(sailer?.8:hoof?.04:rex?.76:1.05)*w;
    const shinY=ankleY+(kneeY-ankleY)*(sailer?.32:hoof?.29:.425);
    const small=hoof?.5:.33;
    const hue=far?dark:grad(0,Y-w,0,Y,base,base,dark);
    if(!far && Y>-1.2)oval(X+w*.2,Y,w*1.22,.54,'#26170857');
    save(X,Y,-.044*S+.22*sin(swing*2*PI));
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
       save(x,y);c.scale(w/10,w/10);
       texture('leg',-11,-12,22,28,()=>{
          clip(oval(0,0,9.6,10.1,base+'38'));
          pebbles(-10,-10,22,22,.89);restore()
       });
       restore();
       oval(x,y,w*.94,w*.97,grad(x-w,y,x+w,y,base+'1a',base+'32',lit+'34'),-.23);
       save(x,y);c.scale(w/10,w/10);
       stroke('M-8 1 C-8 -5 -4 -9 2 -9 M-6 1 Q-6 -5 0 -7',belly+'7a',.61);
       stroke('M7 -4 Q10 0 8 5 M6 1 Q8 5 7 8',dark+'6f',.61);
       restore();
       for(let i=0;i<3;i++)line(x-w*.51+i*w*.15,y-w*.55,x-w*.44+i*w*.17,y-w*.28,dark+'80',.45);
    }
    restore()
 }
 function jawArm(x,y,far){
    save(x+(far?3:0)+(far?1:-1)*S*depth/C,y+(far?-1:0),-.48*action+.18*sin(phase*2*PI+(far?PI:0))+(far?-.21:.1));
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
    save(x,y,cos(2*phase*PI)*.032+nod*.028+action*(steg?.11:-.042));
    c.scale(len/100,w/10);
    const p=new Path2D();
    p.moveTo(0,-10);p.bezierCurveTo(-39,-7,-65,curve-2,-99,curve-1);
    p.quadraticCurveTo(-103,curve,-98,curve+.1);
    p.bezierCurveTo(-65,curve+2,-25,10,0,10);p.closePath();
    texture('tail',-104,-16,108,38,()=>{
    draw(p,grad(0,-10,0,curve+10,lit,base,base,belly,dark),dark,.55);
    clip(p);
    if(band) for(let j=0;j<12;j++){
      save(-7.9*(j+1),0,.18+.22*sin(j*42));
      draw('M-4 -26 Q-1 -6 -2 -2 L.7 10 Q4 2 3 -26Z',grad(0,-8,0,8,stripe+'d0',stripe+'8a',stripe+'00'));restore();
    }
    stroke('M-96 6 Q-37 -4 -1 2 M-53 4 Q-21 1 0 5',belly+'75',.64);
    pebbles(-101,-10,104,27,1.02);restore();
    });
    if(steg)for(const [a,b] of [[-92,-16],[-83,-18],[-93,12],[-84,15]]){
       save(a+(b>0?-4:4)*S,curve+.5,b>0?PI+.82:-.36);
       draw('M-2 0 Q-2 -5 -7 -16 Q-1 -11 2 0Z',grad(-4,0,2,0,belly,lit,dark),dark,.45);restore();
    }
    restore()
 }
 function theropod(){
   const h=coel?-47:-48, x=coel?5:4;
   leg(x-2,h,coel?5.6:rex?11.6:9,false,true,5);
   const off=(1.08+.8*effort)*pulse+.39*breath;plane(off);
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
   save(ox,oy,.065*nod+.024*pulse+.32*action+.08*effort);
   const neck=coel?'M-3 -3 C16 -3 20 -29 42 -23 L43 -17 C28 -18 26 7 -3 10Z':
    rex?'M-7 -11 C10 -2 14 -19 30 -18 L33 -2 Q21 -1 16 6 Q11 10 -6 15Z':
    'M-7 -6 C9 -4 13 -27 31 -22 L31 -10 C21 -11 21 9 -6 12Z';
   texture('neck',-10,-30,58,48,()=>{
   draw(neck,grad(10,-18,22,7,lit,base,base,belly));
   clip(neck);
   for(let j=0;j<6;j++)line(j*5-6,-21,j*5+1,-4+4*cos(j*.8),stripe+'91',2.5);
   stroke('M-5 6 C17 3 11 -14 38 -16 M-5 9 C17 5 14 -12 39 -14',belly+'91',.74);
   pebbles(-7,-24,49,39,.87);restore();
   });
   save(coel?41:allo?28:24,coel?-20:allo?-17:-11,.055*breath+.04*nod);
   c.scale(coel?.90:rex?1.16:1,coel?.52:allo?.83:1.20);
   // A hinged dentary, a stretching cheek and recurved teeth inside the lips.
   const jaw=.014+.05*max(0,sin(t*1.6))**4+action*(.25+.087*breath);
   const breadth=rex?7:allo?4:2.7;
   c.scale(1+S*(rex?.16:.1),1+.1*S);
   save(1,3);c.scale(1,1+jaw*4.86);
   draw('M-3 -1 L26 0 Q17 .3 12 3 L-3 3Z',grad(3,0,11,2,'#331d23','#692427','#ae5847'));
   restore();
   function teeth(lower){
     const n=coel?14:rex?9:11;
     for(let i=0;i<n;i++){
       const u=i/n, x=8+u*21, y=3.4+.56*sin(7*u+3.3);
       save(x,y+(lower?.55:-.31));
       const len=(rex?3.13:2.88)*(.79+.28*sin(9*u));
       c.scale(10/n,(lower?-.77:1)*len*Math.min(1,jaw*6));
       draw('M-.7 0 Q-.6 .6 -.61 1 Q.22 .65 .68 0Z',grad(0,0,0,1,'#987962','#efe5bd','#fffcda'),dark,.1); restore()
     }
   }
   teeth(false);
   save(0,3,jaw);c.translate(0,-3);teeth(true);
   draw('M-4 2 Q2 6 10 4 Q20 3 29 4 Q30 7 25 8 L6 11 Q-1 12 -4 5Z',grad(0,4,0,11,dark,base,belly),dark,.48);
   stroke('M4 6 Q12 7 25 5',stripe+'b0',.65);
   stroke('M4 8 Q14 8 22 6',belly+'97',.43);restore();
   if(allo){
      save(1.8+S*6,-1);draw('M2 -8 L6 -14 Q8 -14 11 -8Z',red,dark,.36);restore()
   }
   const skull=rex?'M-5 2 Q-6 -8 1 -10 L6 -12 L9 -10 Q13 -11 17 -9 L24 -8 Q30 -8 29 3 L24 5 L16 4 Q10 3 4 6 L-3 5Z':
     coel?'M-4 3 L-3 -5 Q2 -10 8 -8 Q14 -6 19 -5 L27 -4 Q32 -6 30 4 Q27 6 24 3 Q17 3 5 5 L-3 5Z':
     'M-4 1 L-1 -9 L6 -10 L10 -9 Q14 -7 19 -7 L28 -4 Q32 -3 30 3 Q23 5 15 3 Q10 2 4 5 L-4 5Z';
   texture('skull',-8,-16,42,26,()=>{
     draw(skull,grad(0,-11,0,7,belly,lit,base,base,dark),dark,.48);
     clip(skull);
     draw('M-6 -8 Q5 -8 15 -5 L17 -3 L6 -2 L-4 4Z',stripe);
     draw('M10 -6 Q18 -6 23 -2 L14 0Z',grad(12,-6,14,1,dark+'ac',base),belly+'40',.4);
     draw('M-6 5 Q3 6 10 -1 L7 4 L1 7Z',grad(1,1,2,6,lit,base,dark));
     stroke('M-2 4 L7 1 Q11 -2 9 -6 M12 -7 Q21 -7 26 -5',belly+'b0',.53);
     for(let j=0;j<11;j++)oval(10+j*1.64,1+.46*cos(j),.5,.83,dark+'80',-.24);
     pebbles(-6,-12,38,19,.66);restore();
   });
   save(-S*breadth,0);
   if(allo)draw('M2 -8 L6 -14 Q8 -14 11 -8 L12 -6 L6 -8Z',grad(5,-14,5,-7,'#f2ac57',red,dark),dark,.36);
   else stroke('M2 -8 Q5 -10 10 -8',red,1.66);
   eye(6,coel?-4.1:-5.1,coel?1.62:1.24);
   stroke('M2 -6 Q5 -9 10 -6',lit,.69);
   restore();
   oval(25-S*2,coel?-1.9:-2.9,1.6,.86,dark,-.33,lit,.37);
   stroke('M3 5 Q10 2 15 3 Q24 5 29 3',dark,.77);restore();restore();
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
   save(23,-56,.027*nod+.009*breath+.155*action);
   const d='M-12 -14 C8 -15 13 -23 23 -39 Q40 -71 64 -64 L66 -57 Q49 -60 38 -35 C24 -2 34 10 10 19Z';
   texture('reach',-14,-70,84,93,()=>{
   draw(d,grad(17,-38,50,-15,lit,base,base,belly,dark));
   clip(d);
   for(let i=0;i<10;i++){
      save(i*5, -10-6*i,.55);
      draw('M0 -5 Q3 8 9 15 L4 0 L2 -6Z',stripe+'a0');restore()
   }
   stroke('M18 7 C25 -7 24 -52 59 -61',belly+'87',1.16);
   stroke('M18 11 C26 -7 27 -52 61 -59',dark+'80',.63);
   for(let j=0;j<13;j++){
     save(29+j*.9,-19-j*2,.28);
     stroke('M-4 -3 Q1 -2 7 2',dark+'5e',.5);restore()
   }
   pebbles(-12,-65,80,82,1.01);restore();
   });
   save(63,-61,.09*breath+.36*action+.05*chew);
   draw('M-3 1 Q9 2 13 3 L10 6 Q3 7 -2 5Z',belly,dark,.4);
   save(0,1,-.14*chew);
   draw('M-4 -1 Q-3 -7 4 -6 L7 -3 L11 -2 Q15 -1 13 4 L10 5 L5 5 Q0 6 -3 3Z',skin(-7,6),dark,.37);
   draw('M-4 0 Q2 -4 7 -2 Q1 -1 -3 3Z',stripe);
   speckle(-3,-5,14,9,24);
   eye(2-S*2,-1.6,.87);oval(8.5,-1,.68,.5,dark);
   stroke('M4 2.5 Q9 4 13 2.8',dark,.6);restore();restore();restore()
 }
 function plates(){
   for(let i=0;i<17;i++){
     const x=-71+i*8.5;
     const y=x< -50 ? -44+(x+71)*.032+((x+15)*(cos(2*phase*PI)*.032+nod*.028)) : -27-35*Math.exp(-((x+7)**2)/2350);
     const h= (8+22*Math.exp(-((x+14)**2)/1460))*(i%2?.88:1);
     save(x+S*(i%2?3:-3),y+(x>36?0:4)-action*max(0,-x-18)*.1,(x-9)*.0056);c.scale((h+6)/34,h/28);
     draw('M-6 4 L-9 -10 L-4 -22 L1 -28 Q9 -20 9 -9 L5 3Z',grad(-7,-24,5,1,i%2?lit:'#fcc37c',i%2?'#873c2e':red,dark),dark,.67);
     stroke('M-3 0 L-4 -16 M1 0 L0 -24 M4 0 L6 -13',belly+'6b',.68);
     stroke('M-8 -11 L-4 -21 L1 -27 Q7 -19 8 -12',belly+'d7',1.1);
     for(let k=-2;k<=2;k++){
       save(k*2,-4,.057*k);
       stroke('M0 5 Q1 -9 0 -15 M0 -8 L1 -13',dark+'ac',.51);restore()
     }
     restore()
   }
 }
 function stegoHead(){
   save(48,-31,.05*nod+.035*breath+.215*action);
   texture('reach',-11,-17,55,36,()=>{
   draw('M-9 -13 C11 -6 20 2 34 4 L40 13 Q24 16 5 11 L-6 12Z',skin(-9,15));
   stroke('M-5 -8 Q22 1 34 6 M-5 -5 Q19 2 28 7',stripe+'9c',1.24);
   clip('M-9 -13 C11 -6 20 2 34 4 L40 13 Q24 16 5 11 L-6 12Z');
   pebbles(-9,-12,44,27,.78);restore();
   });
   save(29,8,.07*chew);c.translate(-29,-8);
   draw('M28 5 Q34 0 39 3 L49 9 Q54 14 48 14 L34 15 L29 12Z',skin(2,16),dark,.4);
   draw('M46 8 Q54 11 51 15 L46 14Z',dark);
   oval(45,9.2,1,.51,dark);
   eye(37-2*S,6.8,.87);
   stroke('M37 11 Q45 13 50 12',dark,.6);restore();restore()
 }
 function horns(){
   save(43,-42,.048*nod+.023*breath+.31*action+.026*chew);
   const horn=grad(18,-22,23,-12,'#e4c78d','#f7e7bc','#b69867','#664f38');
   save(9*S,-1);draw('M18 -13 Q35 -24 51 -27 Q32 -19 24 -7Z',horn,dark,.6);restore();
   const frill='M13 7 Q-2 5 -13 -11 Q-21 -25 -20 -37 L-15 -40 Q-3 -43 8 -30 Q20 -19 23 -4Z';
   save(8,0);c.scale(1+.21*Math.abs(S),1);c.translate(-8,0);
   texture('frill',-25,-49,52,60,()=>{
   draw(frill,grad(-5,-40,-7,2,belly,base,dark),dark,.7);
   clip(frill);
   for(let i=0;i<7;i++){
     save(12,0,-.96+i*.15);
     draw('M-1 0 L-4 -49 L4 -46 L1 -18Z',i%2?red:stripe);
     oval(0,-35,1.33,3.36,belly);restore()
   }
   pebbles(-21,-41,46,50,1.15);restore();
   for(let i=0;i<7;i++){
      save(-18+i*4.5,-38-3*sin(i*.79)+i*1.45,-.6+.23*i);
      draw('M-2 0 L0 -3.6 L2 0Z',belly,dark,.45);restore()
   }
   });restore();
   texture('face',-7,-17,65,43,()=>{
   const skull='M-4 1 Q4 -12 19 -14 L27 -10 L31 -2 L45 5 L53 13 L53 19 L45 19 Q37 22 29 21 L21 18 Q19 21 13 17 L7 11Z';
   draw(skull,skin(-14,24),dark,.58);
   clip(skull);
   draw('M-7 -7 L17 -7 L32 5 Q14 -1 3 7Z',stripe);
   draw('M28 1 Q38 5 41 11 L31 10Z',stripe+'96');
   stroke('M7 7 Q18 2 29 7 L40 7 M23 -9 Q30 4 41 4',belly+'a7',.86);
   pebbles(0,-13,54,36,1.15);restore();
   });
   save(-8*S,0);
   draw('M14 -11 Q33 -19 50 -21 Q27 -11 21 -5 L17 -5Z',horn,dark,.5);
   stroke('M16 -10 Q29 -16 45 -20',belly,.65);
   eye(21,-2,1.38);restore();
   draw('M37 2 L44 -8 L45 6Z',grad(38,0,45,0,lit,belly,dark),dark,.44);
   draw('M48 7 Q58 12 55 21 L48 17Z',dark);
   draw('M11 4 L24 10 L12 17 L3 17Z',grad(9,4,15,16,lit,base,dark),dark,.42);
   oval(43-S*3,8,2.1,1.1,dark,.3,lit,.72);
   draw('M31 15 Q41 17 52 16 L48 21 Q40 22 31 20Z',grad(42,16,42,21,base,belly,dark));
   save(26,12,-chew*.061);c.translate(-26,-12);
   stroke('M27 12 Q34 15 38 14 L52 16',dark,1);restore();
   restore()
 }
 function duckHead(){
   save(45,-43,.05*nod+.034*breath+.71*action);
   texture('reach',-17,-25,57,43,()=>{
   draw('M-12 -8 C7 -7 14 -27 33 -19 L34 -6 Q27 -8 18 3 Q12 13 -8 12Z',grad(12,-17,23,5,lit,base,base,belly));
   stroke('M-4 -5 Q6 -6 18 -14 L31 -16',stripe,3.16);
   stroke('M-4 -7 Q7 -7 17 -15 L31 -17',belly,.74);
   stroke('M-4 6 Q3 9 20 -7 M1 7 Q7 8 20 -5',dark+'76',.64);
   clip('M-12 -8 C7 -7 14 -27 33 -19 L34 -6 Q27 -8 18 3 Q12 13 -8 12Z');
   pebbles(-12,-20,47,34,.94); restore();
   });
   save(26,-12,-action*.21+.09*chew);c.translate(-26,12);
   draw('M23 -16 Q27 -26 34 -22 Q39 -21 45 -12 Q57 -12 55 -7 L51 -4 L40 -3 Q29 -1 26 -9Z',skin(-23,-2),dark,.4);
   draw('M25 -15 Q32 -20 42 -15 Q32 -15 26 -10Z',stripe);
   stroke('M28 -18 Q32 -21 39 -17',belly,.66);
   draw('M45 -12 Q58 -14 56 -6 L47 -5Z','#443028');
   eye(32-3*S,-16,1.25);oval(42,-12,2,.7,dark,.47);
   stroke('M33 -7 L40 -7 Q44 -8 54 -7',dark,.78);restore();restore()
 }
 function quadruped(){
    const [x,y,w,X,Y,W]=sauro?[-14,-47,9.4,29,-53,9.2]:
      steg?[-15,-40,10.4,36,-29,7.3]:trike?[-26,-43,12,24,-40,10.6]:[0,-43,10,39,-32,5.7];
    const dy=(.53+.28*effort)*pulse+.44*breath;
    leg(x-1,y,w,false,true,-1);
    leg(X+1,Y,W,true,true,4);
    plane(dy);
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
    const wingbeat=t*5.75+seed, amplitude=.73+.2*sin(t*1.35)+.17*effort;
    const flap=sin(wingbeat)*amplitude, fold=cos(wingbeat)*amplitude;
    const bank=.65*yaw+.28*action;
    c.scale(.91,.91);
    function wing(far) {
      save(15,-2,far?.38+.21*bank:-.22-.28*bank);
      const m=far?.81:1;
      // Project each span with a small phase lag at the flexible distal wing.
      const y=flap*32*m-7+(far?-9:10), tip=y+flap*16*m-fold*8+(far?-8:9);
      const sign=far?1:-1;
      const w=new Path2D();
      const edge=far?12:-15;
      c.transform(1+sign*S*.43,0,.11*fold,1,0,0);
      // A single continuous membrane attaches behind the elbow. The stretched
      // fourth finger is the leading edge, keeping the wrist from piercing it.
      w.moveTo(-35,5);
      w.quadraticCurveTo(-34,y*.5+edge*.93,-86,tip);
      w.quadraticCurveTo(-34+sign*8,(y+tip)*.5,sign*18,y);
      w.lineTo(8+sign*4,y*.47);w.lineTo(0,0);w.closePath();
      draw(w,grad(-38,tip,1,0,far?dark:stripe,far?base:'#b86c41',far?dark:'#c59664'),dark,.7);
      clip(w);
      for(let i=0;i<14;i++)line(sign*18,y,-47-i*3,tip+edge*1.8,belly+'58',.47);
      for(let i=0;i<6;i++){
        const x=-39-6*i, level=tip*.84+edge*.46;
        line(sign*18,y,x,level,'#66302074',.93);
        line(x,level,x+4,level+edge*.61,'#76352270',.52);
      }
      stroke(w,belly+'aa',2.3);
      restore();
      line(sign*18,y,-86,tip,dark,1.4);
      save(sign*18,y,far?-.56:.71);
      for(let i=-1;i<2;i++){
        save(i*1.44,0,i*.31);
        draw('M-.55 0 L-.59 -3 Q-1 -5 1 -5 L.47 -4 L.7 0Z',base,dark,.33);restore()
      }
      restore();
      bone(0,0,8+sign*4,y*.47,2.8,1.94,far);
      bone(8+sign*4,y*.47,sign*18,y,2,1.56,far);
      restore()
    }
    wing(true);plane();
    line(-18,1,-98,4+nod*4,dark,1.78);
    save(-94,4+nod*4);draw('M-15 1 L-6 -6 L8 0 L-6 6Z',red,dark,.64);restore();
    bone(-14,0,-35,7,3,1.2,true);
    draw('M-30 1 Q-11 -14 14 -9 Q25 -8 42 -15 L48 -5 Q30 -1 21 5 Q0 12 -30 1Z',skin(-11,9),dark,.44);
    bone(-12,2,-33,5,3.4,1.3,false);
    for(let j=-1;j<2;j++)line(-33,5,-39,6+j*1.63,dark,.95);
    stroke('M-24 -1 Q-6 -11 19 -6 L34 -12',stripe,3.2);
    stroke('M-17 -3 Q-4 -10 19 -8 L31 -11',belly,.77);
    speckle(-14,-6,27,10,66);
    save(40,-11,.073*nod+.19*action);
    c.scale(.93,1.11);
    save(10,3,.135*action);draw('M0 2 Q19 -1 53 -1 Q49 4 0 5Z',skin(-1,5),dark,.45);restore();
    draw('M-3 -2 Q2 -13 16 -9 Q32 -4 66 1 Q67 4 56 4 L22 5 Q9 10 1 6Z',skin(-10,9),dark,.44);
    draw('M19 -6 Q49 -1 68 1 L60 4 L18 4Z',lit,dark,.4);
    draw('M-2 -4 Q9 -9 19 -3 Q7 -4 1 1Z',stripe);eye(10-2*S,-3,2);oval(22,-2,1.72,.9,dark);
    stroke('M9 3 Q42 1 66 2',dark,.95);restore();
    restore();wing(false)
 }
 if(id==='pterosaur') fly();
 else if(sailer) synapsid();
 else if(rex||allo||coel) theropod();
 else quadruped();
 c.restore()
};
})();
