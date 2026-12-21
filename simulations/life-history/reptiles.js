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
 const close=pose.i===undefined&&unit>1.02;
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
    // Do not allocate a close-up texture for every distant animal in a herd.
    const key=id+part+(close?':detail':':scene');
    let canvas=textures.get(key);
    if(!canvas){
       // A small head, hand or set of toes occupies much of the detail view.
       const scale=close?(w<50&&h<32?12:w<70&&h<60?9:5):3;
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
   if(!close){
     // Textures can be initialised by the small selector thumbnails. Keep
     // their grain independent of which view the visitor saw first.
     let q=121;
     const rnd=()=>((q=q*16807%2147483647)/2147483647);
     for(let i=0;i<w*h*.25;i++){
       c.fillStyle=i%3?dark+'3c':belly+'59';
       c.fillRect(x+w*rnd(),y+h*rnd(),.62,.52);
     }
     return
   }
   let n=5781;
   const rand=()=>((n=n*16807%2147483647)/2147483647);
   // The outline, lit rim and face share the same irregular cell. The
   // hide is cached in bone coordinates, so patterns turn with the body.
   for(let i=0;i<h/d;i++){
     const banks=[new Path2D(),new Path2D(),new Path2D()],rims=new Path2D();
     for(let j=0;j<w/d;j++){
       const X=x+(j+rand()*.26+(i%2)*.5)*d,Y=y+(i+rand()*.32)*d;
       const r=(.27+.25*rand())*d,q=r*(.67+.32*rand());
       const v=rand(),p=banks[v<.13?2:v<.61?1:0];
       p.moveTo(X-r,Y);p.lineTo(X-.51*r,Y-q);p.lineTo(X+.47*r,Y-.86*q);
       p.lineTo(X+r,Y+.17*q);p.lineTo(X+.55*r,Y+q);p.lineTo(X-.71*r,Y+.84*q);p.closePath();
       rims.moveTo(X-r*.77,Y);rims.quadraticCurveTo(X-.49*r,Y-q*1.31,X+.51*r,Y-q*.61);
     }
     banks.forEach((p,i)=>{c.fillStyle=[dark+'35',dark+'22',belly+'49'][i];c.fill(p)});
     c.strokeStyle=belly+'66';c.lineWidth=.16*d;c.stroke(rims);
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
    if(!far && w>3 && (close||unit>=1.85)) {
       clip(p);
       speckle(-w,-w,l+w*2,2*w,55);
       save();c.scale(l,w);
       draw('M-.78 -.44 C.13 -.89 .51 -.69 .94 0 Q.42 -.38 -.78 -.44Z',belly+'70');
       draw('M-.45 .71 Q.29 .41 .85 .01 Q.38 .55 .25 1Z',dark+'56');
       draw('M-.72 -.22 Q-.15 .33 .42 .16 Q-.28 .54 -.72 -.22Z',stripe+'74');
       restore()
       for(let j=0;j<5;j++) {
         const z=l*(.61+j*.076),a=(j-2)*.067;
         save(z,0,a);c.scale(W*.112,W*.112);
         stroke('M0 -7 Q3.8 -.3 .4 6.8',dark+'73',.59);
         stroke('M-.62 -7 Q3.1 -.3 -.22 6.8',belly+'87',.37);
         restore()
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
    if(!far && raised<1.2)oval(X+w*.27,Y,w*(hoof?1.14:1.42),.54,'#26170857');
    save(X,Y,-.044*S+.22*sin(swing*2*PI));
    if(!hoof && !sailer)c.scale(.76,.78);
    c.scale(w,w);
    const toeColor=far?dark:grad(0,-.79,.09,0,lit,base,base,dark);
    draw(hoof?'M-.58 -.96 Q-.39 -.47 -.58 -.22 Q-.66 .02 -.13 0 L.89 0 Q1.27 -.07 .87 -.53 L.42 -.88Z':'M-.55 -.71 Q-.38 -.31 -.41 -.18 Q-.27 -.02 .31 -.09 L1.11 -.12 Q1.62 -.23 .84 -.47 L.12 -.69Z',toeColor,dark,.04);
    if(hoof){
       // The front foot of a sauropod forms a column. The duckbill has
       // three separate weight-bearing hoof sheaths on the hindfoot.
       if(!front||!sauro){
         const keratin=far?'#423229':grad(0,-.42,0,0,duck?'#62432c':'#796653','#dfc790','#9d805e','#504334');
         for(let j=2;j>=0;j--){
           save(.12+.405*j,(j-1)*-.015);c.scale(duck&&!front?1.22:.93,duck&&!front?1.05:.77);
           draw('M-.32 -.51 Q-.22 -.58 .08 -.45 L.23 -.22 Q.32 -.02 .07 -.01 L-.13 -.02 Q-.31 -.03 -.32 -.51Z',toeColor,dark+'a0',.028);
           if(!front||!duck){
             draw('M-.135 -.25 Q-.03 -.5 .135 -.36 Q.27 -.24 .32 -.061 Q.19 -.005 -.15 -.03Z',keratin,dark,.024);
             if(close&&!far)for(let k=0;k<5;k++){
               const p=-.089+k*.054;
               line(p,-.242-.07*sin(.75*k),p+.053,-.08,k%2?dark+'88':'#ffedbbbd',.012);
             }
           }
           restore()
         }
       }
       if(!far){
         stroke('M-.49 -.44 Q-.06 -.54 .52 -.67 M-.47 -.32 Q-.28 -.32 -.11 -.42',belly+'8a',.031);
         stroke('M-.5 -.41 Q-.21 -.42 .48 -.62',dark+'a6',.024);
       }
    }else{
       // Perspective separates the three forward toes. Each has a pad,
       // curved tip, and transverse scales running over its upper surface.
       for(const j of [-1,0,1]){
         save(-.12+j*.056,-.1+.068*j);
         c.scale(j===0?1.04:j===1?.81:.93,.84);
         draw('M-.12 -.46 Q.58 -.42 .91 -.3 Q1.34 -.35 1.5 -.16 L1.47 -.03 Q1.04 .03 .84 -.04 Q.55 .065 .3 -.03 Q.03 .02 -.12 -.1Z',far?dark:grad(0,-.39,0,.01,lit,base,dark),dark,.041);
         draw('M1.33 -.23 Q1.6 -.37 1.98 .02 Q1.66 -.11 1.39 -.066Z',grad(1.51,-.27,1.52,0,'#312523','#a39070','#44322a','#1f1d1c'),dark,.031);
         if(close&&!far)for(let k=0;k<7;k++){
           const a=.36+k*.147;
           line(a,-.34+.014*k,a-.053,-.116,dark+'9c',.035);
           line(a+.032,-.32+.014*k,a-.017,-.188,belly+'ab',.024);
         }
         restore()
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
    // The hands face each other. Functional digits I–III in Coelophysis
    // and Allosaurus, I–II in T. rex. The reduced fourth ray of the former
    // is embedded in the palm (doi:10.1073/pnas.96.9.5111).
    const swing=sin(phase*2*PI+(far?PI:0)),curl=.08*sin(3*t+seed)+.21*action;
    const arm=rex?.73:coel?.88:1.08;
    save(x+(far?2.6:0)+(far?1:-1)*S*depth*.83/C,y+(far?-.5:rex?1.65:.5),-(rex?.18:.31)*action+.14*swing+(far?-.18:.09));
    c.scale(arm,arm);
    const upper=rex?3.12:coel?2.18:3.32,lower=coel?1.34:2.08;
    bone(0,0,-4,8,upper,lower,far,1.3);
    if(!far){
      stroke('M1 -.8 Q-.3 4.5 -3.2 7.9',belly+'83',.51);
      stroke('M-.5 -.9 Q-2.3 5 -4.5 6.9',stripe+'99',.52);
      for(let j=0;j<5;j++)line(-1.95-j*.51,j*1.2-1,-.4-j*.48,j*1.2-.23,dark+'64',.34);
    }
    save(-4,8,.13*swing-(rex?.13:.24)*action);
    bone(0,0,10,2.64,lower,coel?1:1.5,far,1.17);
    if(!far){
      stroke('M-1 -.65 Q3.6 .65 9.3 2.05 M2.6 1.48 Q5 2.43 8.7 2.45',belly+'8b',.37);
      stroke('M-1 .66 Q4 2.63 9.5 2.98',dark+'86',.36);
      for(let j=0;j<5;j++)line(7+.59*j,.86+.17*j,6.74+.59*j,2.61+.17*j,stripe+'a6',.22);
    }
    save(9.9,2.7,.15*swing+curl);
    draw('M-1 -1.2 Q1.8 -1.44 3.65 .2 L1.9 2.6 Q.1 2.8 -1 1.92 Q-1.56 .21 -1 -1.2Z',far?dark:grad(0,-1,1,2.6,lit,base,dark),dark,.28);
    // Three jointed, unequal digits. The innermost one bears a strong,
    // recurved claw. Spread the projected rays slightly for a readable grip.
    for(let j=0;j<(rex?2:3);j++){
       const short=j===0,length=short?.83:j===1?1.11:.91;
       const turn=(rex?.44:.25)-(rex?.72:.5)*j+.078*sin(j+4*t);
       save(.45+j*1.28,1.03-j*.4,turn);
       c.scale(short?1.14:j===1?1:.77,length);
       bone(0,0,.46,1.83,.81,.66,far);
       save(.46,1.83,curl*.62);
       bone(0,0,.12,2.03,.71,.54,far);
       if(!far){
          line(-.45,.44,.57,.5,dark+'b0',.25);
          line(-.33,1,.49,1.09,belly+'b9',.24);
          oval(.19,-.17,.42,.3,belly+'88');
       }
       save(.09,1.85,.13+curl*.41);
       const nail=short&&allo?1.31:coel?.83:1;
       c.scale(nail,nail);
       draw('M-.71 -.2 Q.13 -.63 .71 -.13 Q.77 2.65 -1.5 3.68 Q-.35 2.18 -.71 -.2Z',
         far?'#2b201e':grad(-.68,.3,.68,1.02,'#38241e','#92775c','#48352a','#261d18'),dark,.24);
       if(!far)stroke('M.16 .16 Q.35 1.7 -.84 2.94','#fce4af99',.19);
       restore();restore();restore();
    }
    restore();restore();
    restore()
 }
 function tail(x,y,len,w,curve,band=true){
    save(x,y,cos(2*phase*PI)*.032+nod*.028+action*(steg?.11:-.042));
    c.scale(len/100,w/10);
    const p=new Path2D();
    p.moveTo(0,-10);p.bezierCurveTo(-39,-7,-65,curve-2,-99,curve-1);
    p.quadraticCurveTo(-103,curve,-98,curve+.1);
    p.bezierCurveTo(-65,curve+2,-25,10,0,10);p.closePath();
    texture('tail',-104,-18,108,40,()=>{
    if(duck){
      // Narrow, soft-tissue spikes along the tail in E. annectens.
      for(let j=0;j<19;j++){
        const u=.15+j*.042,v=1-u;
        const x=-117*v*v*u-195*v*u*u-99*u*u*u;
        const y=-10*v*v*v-21*v*v*u+(curve-2)*3*v*u*u+(curve-1)*u*u*u;
        save(x,y+.5,-.33-.23*u);c.scale(1-.47*u,1-.73*u);
        draw('M-1.86 1 Q-1.32 -1.36 -1 -5.4 Q1.58 -2.81 1.81 1Z',grad(-1,0,1.6,0,'#70422d',red,lit,dark),dark,.27);
        restore();
      }
    }
    draw(p,grad(0,-10,0,curve+10,lit,base,base,belly,dark),dark,.55);
    clip(p);
    if(band) for(let j=0;j<12;j++){
      save(-7.9*(j+1),0,.18+.22*sin(j*42));
      draw('M-4 -26 Q-1 -6 -2 -2 L.7 10 Q4 2 3 -26Z',grad(0,-8,0,8,stripe+'d0',stripe+'8a',stripe+'00'));restore();
    }
    stroke('M-96 6 Q-37 -4 -1 2 M-53 4 Q-21 1 0 5',belly+'75',.64);
    pebbles(-101,-10,104,27,1.02);restore();
    });
    if(steg)for(const side of [-1,1])for(const baseX of [-93,-81]){
       const near=side>0;
       save(baseX-side*2*S,curve-.64+side*.48);
       c.transform(.96,0,.37+.25*S*side,near?-.74:.92,0,0);
       oval(0,-.2,3,1.93,grad(-3,0,3,0,dark,lit,base,dark));
       draw('M-2.46 .04 Q-2.82 -6.8 -5 -17.95 Q-.16 -11 2.35 -.2 Q.99 1.47 -2.46 .04Z',grad(-3.3,-5,1.14,-6,dark,lit,belly,lit,dark),dark,.35);
       stroke('M-.32 -.7 Q-.8 -5.4 -3.97 -15.44',belly+'bd',.33);
       stroke('M-2.17 -.8 Q-.1 .25 2.09 -.93 M-2.24 -1.75 Q-.1 -.74 1.78 -1.92',dark+'9a',.27);
       restore();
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
   // Following the scapula and flanks rather than the screen keeps the
   // mottling and lateral folds registered through each stride.
   texture('flank',-17,-66,73,42,()=>{
      clip(trunk);
      const y=coel?-52:-56;
      save(5,y,.17);c.scale(coel?.79:1,coel?.52:1);
      draw('M0 2 Q13 -4 24 2 Q34 8 28 13 Q13 5 0 2Z',grad(0,0,0,12,base+'00',lit+'7f',dark+'57'));
      for(let j=0;j<5;j++){
        save(24+j*.74,6+j*.96,.05*j);
        stroke('M-11 -3 Q2 -3 8 5',j%2?belly+'6f':dark+'66',.34);restore();
      }
      for(let j=0;j<16;j++){
        save(-10+j*2.41,10+cos(j*.47)*1.3,.82-.062*j);
        stroke('M0 -1 Q1.91 3 .11 13',dark+'49',.26);
        stroke('M.53 -.21 Q2.46 3 .64 12',belly+'42',.28);restore();
      }
      restore();
      for(let i=0;i<550;i++){
        const x=-16+71*((i*17.1132)%1),y=-64+38*((i*17.8191)%1),r=(.3+.16*sin(i*71.3))*(coel?.76:1);
        oval(x,y,r,r*.76,i%3?dark+'35':belly+'37',-.42);
        if(i%3)oval(x-.17*r,y-.49*r,.59*r,.27*r,belly+'7d',-.41);
      }
      restore()
   });
   if(!coel) {
      stroke('M8 -58 Q24 -57 34 -50 M9 -56 Q25 -55 32 -48 M9 -54 Q22 -53 30 -47',belly+'70',.72);
      for(let i=0;i<6;i++)oval(8+i*5,-44+cos(i*28)*2,1.8,1.08,stripe+'a0',i*.23);
   }
   const ox=coel?31:42,oy=coel?-48:-46;
   save(ox,oy,.065*nod+.024*pulse+.32*action+.08*effort);
   const neck=coel?'M-6 -4 C13 -3 21 -28 43 -23 L44 -16 C28 -17 26 7 -3 10Z':
    rex?'M-10 -6 C9 -8 7 -23 28 -21 L31 -2 Q21 -1 16 6 Q11 10 -6 15Z':
    'M-9 -4 C8 -5 11 -28 31 -23 L31 -10 C21 -11 21 9 -6 12Z';
   texture('neck',-16,-30,64,48,()=>{
   draw(neck,grad(10,-18,22,7,lit,base,base,belly));
   clip(neck);
   for(let j=0;j<6;j++)line(j*5-6,-21,j*5+1,-4+4*cos(j*.8),stripe+'91',2.5);
   stroke('M-5 6 C17 3 11 -14 38 -16 M-5 9 C17 5 14 -12 39 -14',belly+'91',.74);
   for(let j=0;j<12;j++){
      save(9+j*1.8,5-.8*j-.045*j*j,.21-.08*j);
      stroke('M-1.21 -4.4 Q.2 -.5 4 1',dark+'7e',.34);
      stroke('M-.63 -4.3 Q.69 -.5 4.51 .76',belly+'5e',.36);restore();
   }
   stroke(neck,grad(8,-21,15,5,belly+'d8',lit+'22',dark+'7b'),1.16);
   pebbles(-7,-24,49,39,.87);restore();
   // Soften only the overlapping end of the neck, keeping the throat edge
   // crisp where the neck leaves the shoulder.
   c.save();c.globalCompositeOperation='destination-in';
   c.fillStyle=grad(coel?-6:-9,0,coel?1:-.5,0,'#0000','#0005','#000c','#000');
   c.fillRect(-16,-30,64,48);c.restore();
   });
   save(coel?41:allo?28:24,coel?-20:allo?-17:-11,.055*breath+.04*nod);
   c.scale(coel?.90:rex?1.16:1,coel?.52:allo?.83:1.20);
   // Soft tissue covering the marginal teeth at rest is a reconstruction
   // following Cullen et al. 2023, doi:10.1126/science.abo7877.
   // Both tooth rows are rigid. The opening between lip margins masks the
   // unexposed portions while the dentary rotates around its posterior joint.
   const jaw=.004+.036*max(0,sin(t*1.6))**4+action*(.294+.068*breath);
   const breadth=rex?5.9:allo?4:2.1;
   c.scale(1+S*(rex?.136:.1),1+.095*S);
   const sn=sin(jaw),cs=cos(jaw);
   const gape=new Path2D();
   gape.moveTo(-3,1);gape.quadraticCurveTo(12,-1,29,2.3);
   gape.lineTo(28*cs-2*sn,3+28*sn+2*cs);gape.lineTo(5,9);gape.lineTo(-3,7);gape.closePath();
   clip(gape);
   draw('M-4 1 L23 0 Q13 5 20 14 L-4 14Z',grad(5,3,15,7,'#27151e','#461e26','#8e4844'));
   save(0,3,jaw);c.translate(0,-3);
   c.globalAlpha*=Math.min(1,4*jaw);
   draw('M2 3 Q11 1 15 2 Q23 2 26 5 L7 8Z',grad(11,1,11,6,'#e99788','#843734','#320f17'));
   stroke('M10 2.61 Q16 1.67 21 3.21','#ffbf9e98',.37);
   restore();
   function teeth(lower){
     const n=coel?16:rex?11:14;
     // Robust tyrannosaurid crowns, narrower curved allosaurid blades,
     // and a slender row with a small subnarial gap in the early form.
     texture(lower?'lower-row':'upper-row',5,-1,26,10,()=>{
       const ivory=grad(4,lower?4:3,4,lower?1:6,'#b48150','#ecdaae','#fffce5');
       for(let i=0;i<n;i++){
         const u=(i+.42)/n,x=6.6+u*22+(lower?-.43:0)+(coel&&!lower?(u>.8?.45:-.42):0);
         const y=3.38+.42*sin(u*6.3+2.44);
         const len=(rex?3.64:allo?3.16:3.96)*(.61+.47*sin(u*PI)+.108*cos(i*1.92))*(lower?.81:1);
         save(x,y+(lower?.68:-.56));
         c.scale((rex?1.11:coel?.78:.91)*(.8+.21*sin(u*PI)),lower?-len:len);
         const crown=rex?'M-.81 -.12 L.81 -.12 Q.93 .43 -.4 .99 Q-.63 1.05 -.61 .88 Q-.53 .39 -.81 -.12Z':
           'M-.72 -.09 L.72 -.09 Q.61 .44 -1.02 1 Q-.5 .42 -.72 -.09Z';
         draw(crown,ivory,'#663b24',.065);
         draw(rex?'M.44 0 Q.37 .52 -.42 .9 Q.14 .41 -.09 0Z':'M.3 0 Q.18 .42 -.8 .81 Q-.12 .49 -.11 0Z','#ffffefbb');
         draw(rex?'M-.72 0 Q-.4 .45 -.59 .84 Q-.03 .39 -.36 0Z':'M-.68 0 L-.22 0 Q-.34 .37 -.73 .76Z','#a777525e');
         restore()
       }
     });
   }
   if(jaw>.016){
     c.globalAlpha*=Math.min(1,7*(jaw-.016));
     teeth(false);
     save(0,3,jaw);c.translate(0,-3);teeth(true);restore();
   }
   restore();
   save(0,3,jaw);c.translate(0,-3);
   texture('dentary',-6,1,37,13,()=>{
     const mandible=rex?'M-4 2 Q4 3.6 10 3.35 Q20 3.3 28.5 3.69 Q30 7.95 24 9.33 Q9 10 6 11.15 Q-3 12.36 -4 4Z':
       coel?'M-4 2 Q3 3.5 11 3.16 Q23 3.11 29.24 3.77 Q29 7.8 25 8.1 Q13 8.56 7 10.61 Q-3 11.3 -4 4Z':
       'M-4 2 Q2 3.4 10 3.27 Q24 3 29 3.68 Q29.83 7.55 24 8.62 Q9 10.91 4 10.45 Q-3 9.91 -4 4Z';
     draw(mandible,grad(0,3.13,0,11,dark,base,base,lit,belly,base),dark,.38);
     clip(mandible);
     draw('M-4 6 Q5 7 21 5 Q10 7 0 9Z',dark+'77');
     stroke('M-1 6 Q10 6.2 19 4.91 M4 8 Q16 7.1 26 6.7',belly+'94',.41);
     stroke('M8 8 Q15 7.13 25 6.12',stripe+'a1',.32);
     pebbles(-4,4,34,8,.56);
     for(let i=0;i<14;i++){
       const x=6.43+1.57*i,y=4.53+.18*cos(i*.6);
       oval(x,y,.44,.28,stripe+'b0',-.12);
       oval(x+.12,y+.24,.34,.09,belly+'99');
       line(x+.82,y-.41,x+.69,y+.39,stripe+'94',.16)
     }
     restore();
   });
   restore();
   const cheek=new Path2D();
   cheek.moveTo(-3,3);cheek.lineTo(9.6,2.64);
   cheek.quadraticCurveTo(5.1,3.8+4.4*sn,8.73*cs,4.52+8.73*sn);
   cheek.quadraticCurveTo(2,9,-3,5.81);
   draw(cheek,grad(2,3,7,5+6*sn,base,dark,'#ad6753'));
   for(let j=0;j<4;j++)line(1+j*1.5,4.07,2.4+j*1.24,6.11+j*1.28*sn,belly+'62',.22);
   // Lacrimal bosses on the far and near sides of Allosaurus overlap
   // in profile. Their bases remain buried inside the snout in oblique view.
   function crest(far){
      save(2+(far?S*5:-S*4),far?.18:0);
      draw('M.2 -7.45 Q3.25 -11.4 4.92 -13.5 Q6.74 -15.31 8.4 -12.41 L11.42 -6.55 Q5 -8.88 .2 -7.45Z',
        far?grad(2,-13,6,-7,'#d17d43','#793d2a',dark):grad(5,-14,5,-6,'#f9cb7c',red,'#963e24',base),dark,.32);
      for(let j=0;j<4;j++)line(5.35+j*.55,-13.07+.15*j,2.83+j*1.86,-8.87,far?dark+'7c':'#fee9b27b',.25);
      stroke('M2.24 -9.25 Q5.87 -15.68 7.41 -12.87',belly+'b6',.34);
      restore()
   }
   if(allo)crest(true);
   const skull=rex?'M-5 2 Q-6 -7 -1 -9.5 Q2 -12 6 -12 L9 -10 Q13 -11 17 -9 L24 -8 Q30 -7.25 29.35 3.52 Q26 4.65 22 4.21 Q10 2.01 4 5.64 L-3 5Z':
     coel?'M-4 3 L-3 -5 Q2 -10 8 -8 Q14 -6 19 -5 L27 -4 Q31 -5 30 3.86 Q26 4.75 24 3.51 Q22 2.66 20 3.65 Q12 3 5 5 L-3 5Z':
     'M-4 1 Q-4 -9 1 -9 L7 -10 L10 -9 Q14 -7 19 -7 L28 -4 Q32 -3 30 3.65 Q24 4.52 16 3.54 Q10 2.91 4 5.3 L-4 5Z';
   texture('skull',-8,-16,42,26,()=>{
     draw(skull,grad(0,-11,0,7,belly,lit,base,base,dark),dark,.45);
     clip(skull);
     draw('M-6 -8 Q5 -8 15 -5 L17 -3 L6 -2 L-4 4Z',grad(0,-9,5,3,stripe,stripe+'e9',base+'85'));
     draw('M10 -6 Q18 -6 23 -2 Q20 -1 14 .18 Q11 -1 10 -6Z',grad(12,-6,14,1,dark+'b9',base),belly+'5a',.31);
     draw('M-6 5 Q3 6 10 -1 L7 4 L1 7Z',grad(1,1,2,6,lit,base,dark));
     stroke('M-2 4 L7 1 Q11 -2 9 -6 M12 -7 Q21 -7 26 -5',belly+'bc',.46);
     if(rex){
       draw('M9 -8 C13 -10 20 -7.53 24 -6.3 Q12 -7.41 11 -5Z',grad(11,-10,11,-5,belly,base,stripe));
       for(let i=0;i<8;i++)oval(11+1.47*i,-8.25+.23*i,.86,.69,grad(0,-9,0,-6,lit,base,dark),0,stripe+'89',.15);
     }
     for(let j=0;j<15;j++){
       const x=8+j*1.46,y=1.77-.46*sin(.37*j),r=.46+.1*cos(j*1.47);
       oval(x,y,r,.68,dark+'8a',-.27);
       oval(x+.04,y-.18,.76*r,.43,lit+'cf',-.29);
       line(x+.63,y+.17,x+.48,y+1.12,stripe+'ba',.19);
     }
     pebbles(-6,-12,38,19,.53);
     for(let j=0;j<16;j++)oval(9+j*1.28,2.38-.32*sin(j*.33),.44,.19,belly+'72',-.09);
     stroke('M-4 -6 Q5 -11 8 -9 M-2 2 Q.35 .4 1 -2',belly+'70',.46);
     restore()
   });
   save(-S*breadth,0);
   if(allo)crest(false);
   else draw(coel?'M2 -7 Q6 -9 10 -6 Q5 -7 2 -6Z':'M.13 -7 Q3 -11 6 -11 Q9 -11 11 -7.34 Q6 -9 2 -6Z',
       grad(2,-11,2,-6,lit,red,stripe),dark,.24);
   const eyeY=coel?-3.62:rex?-5.2:-4.83,r=coel?1.54:1.22;
   eye(5.41,eyeY,r);
   save(5.41,eyeY);
   stroke('M-2.65 -.17 Q-1.25 -2.7 2.73 -1.27 M-2.66 .31 Q-1.14 2.9 2.17 .96',belly+'88',.33);
   stroke('M-2.36 -1.83 Q.11 -3.04 2.79 -1.77',stripe+'ca',.51);
   for(let k=0;k<9;k++){
      const a=-2.56+.26*k;
      oval(3.17*cos(a),2.49*sin(a),.37,.25,k%2?lit:base,a+.6);
   }
   restore();
   restore();
   save(25.65-S*1.49,coel?-1.33:rex?-3.85:-1.54,-.33);
   oval(0,0,2.01,1.07,grad(0,-1,0,1.1,lit,dark,belly));
   oval(.13,.02,1.32,.61,'#271917');
   stroke('M-1.34 -.41 Q-.04 -1.11 1.53 -.39',belly+'b6',.28);restore();
   stroke('M3 5 Q10 2.57 15 3.35 Q24 4.32 29 3.61',dark,.55);restore();restore();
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
   for(let j=0;j<10;j++){
     save(22+j*.55,-22-j*3,.18+j*.036);
     stroke('M-8 -2 Q1 -1 11 3',dark+'5e',.27);
     stroke('M-8 -1.6 Q1 -.55 11 3.4',belly+'7c',.22);restore();
   }
   stroke('M3 -13 C20 -18 17 -32 34 -50 Q42 -61 58 -63',belly+'ad',.6);
   scutes(-12,-65,80,82,.91);restore();
   });
   save(63,-61,.09*breath+.36*action+.05*chew);
   const gape=.012+.12*chew;
   draw('M0 1 L12.48 2 L11.82 3.39 L4 3.22Z','#482421');
   save(1,2,gape);
   const jaw='M-3 .4 Q5 .22 12 .12 L11.68 1.3 Q10.75 3.3 7 3.38 Q.6 3.4 -3 1.7Z';
   draw(jaw,grad(0,0,0,3.6,dark,base,belly,lit),dark,.24);
   stroke('M-.2 1.1 Q3.5 2.63 10.8 1.86',belly,.24);
   restore();
   const skull='M-4 1.5 Q-4.5 -3 -.6 -5 Q2 -6.15 5 -4.6 Q6.12 -4 7.9 -2.9 Q13 -2.37 13.52 .12 Q13.8 1.9 12.84 2.85 Q10 2.7 6.25 2.41 Q2.1 2.55 -.2 3.46 Q-3 3.01 -4 1.5Z';
   draw(skull,grad(0,-5,0,3.4,belly,lit,base,lit,belly),dark,.23);
   clip(skull);
   draw('M-5 .4 Q-.5 -4 6 -1.87 Q2 -.81 -1.87 2.13Z',stripe);
   draw('M6 -3 Q10 .63 14 0 L14 -2Z',dark+'6c');
   texture('headSkin',-5,-6,20,10,()=>scutes(-5,-6,20,10,.49));
   stroke('M-1.8 -2.1 Q1.6 -4.1 5.24 -2.59 M5.9 -2.5 Q9.34 .1 12 .26',belly+'cc',.27);
   stroke('M-2 2.85 Q1.97 .92 4.72 1.5 M5.95 .91 Q11 2.5 14 1.85',dark+'84',.28);
   restore();
   // Both mandibles meet along the lip line. The nostril lies toward the
   // front of the raised nasal region, not on the crown of the skull.
   creaseEye(1.16-S*1.4,-1.56,.87);
   nostril(8.94-S*.65,-1.43,.89,.28);
   stroke('M.49 2.97 Q3.62 1.71 6.6 2.3 Q10.31 2.71 12.88 2.66',dark,.37);
   restore();restore()
 }
 // Small polygons are fixed to the corresponding local surface. Their
 // dimensions and tonal contrast are exaggerated to remain legible in class.
 function scutes(x,y,w,h,d){
   if(!close){pebbles(x,y,w,h,d);return}
   let z=4583;
   const rnd=()=>((z=z*16807%2147483647)/2147483647);
   for(let i=0;i<h/d;i++)for(let j=0;j<w/d;j++){
     const X=x+(j+.16*rnd()+.5*(i%2))*d,Y=y+(i+.17*rnd())*d,r=d*(.31+.18*rnd());
     c.fillStyle=rnd()>.63?'#130e173a':'#25162121';
     c.beginPath();c.moveTo(X-r,Y);c.lineTo(X-r*.4,Y-r*.86);c.lineTo(X+r*.6,Y-r*.8);
     c.lineTo(X+r,Y);c.lineTo(X+r*.48,Y+r*.85);c.lineTo(X-r*.5,Y+r*.76);c.fill();
     c.fillStyle=rnd()>.71?'#fff8bb83':'#fffada3a';c.fillRect(X-.49*r,Y-.72*r,1.1*r,.47*r);
   }
 }
 function creaseEye(x,y,r){
   save(x,y);c.scale(r,r);
   draw('M-3.42 .7 Q-2.2 -3 1.07 -2.18 Q2.59 -1.76 3.65 .68 Q.17 -1.95 -3.42 .7Z',grad(0,-2.7,0,.5,belly,lit,base,dark));
   stroke('M-3.8 .45 Q-1.5 -2.86 1.72 -1.65 M-2.67 1.24 Q-.02 2.93 2.69 .32',dark+'a0',.22);
   stroke('M-2.26 1.82 Q-.44 2.81 2.5 1.15',belly+'94',.24);
   for(let k=0;k<6;k++)oval(-1.98+.68*k,-2.05+.15*(k-2.5)**2,.31,.18,belly+'88',.26*(k-2.5));
   eye(0,0,1);
   stroke('M-2 -.11 Q-.62 -1.61 1.46 -.85',dark+'9e',.23);
   restore();
 }
 function nostril(x,y,r,a){
   save(x,y,a);c.scale(r,r);
   oval(0,0,1.36,.71,grad(0,-.64,0,.81,dark,lit,belly));
   oval(.07,-.06,.89,.44,'#261b1c',-.07);
   stroke('M-.52 .01 Q.01 -.42 .87 -.15',lit+'a5',.16);restore();
 }
 function plates(){
   // Successive plates alternate on either side of the midline. Draw the
   // distant row first so the overlap reverses naturally in oblique views.
   for(let row=1;row>=0;row--)for(let i=row;i<18;i+=2){
     const x=-74+i*8.24;
     const y=x<-50?-44+(x+71)*.032+(x+15)*(cos(2*phase*PI)*.032+nod*.028):
       -27-35*Math.exp(-((x+7)**2)/2350);
     const h=(6.3+22*Math.exp(-((x+14)**2)/1460))*(.96+.05*cos(8*i));
     const hinge=.05*nod+.035*breath+.215*action;
     const baseY=x>36?-49+(.625*(x-36)):y+3;
     save(x+S*(row?2.6:-2.6),baseY-action*max(0,-x-18)*.1+max(0,x-48)*hinge,(x-9)*.0056+(x>48?hinge:0));
     c.scale((h+6)/34,h/28);
     texture('plate'+(i%4),-13,-31,26,39,()=>{
       const shape=i%4<2?'M-6 6 Q-8 1 -9.8 -10 Q-8.3 -19 .67 -28.4 Q6.1 -23.6 9.5 -13 Q9.23 -6 5.7 6Z':
          'M-6 6 Q-9 -3 -9.6 -14 Q-8.8 -19 -.56 -27.9 Q6 -22 9 -12 Q8.38 .4 5 6Z';
       draw(shape,grad(-3,-28,3,5,row?'#cfb26e':'#f6d387',row?'#9c592b':'#cb6833',row?'#623322':red,'#562e20',dark),dark,.56);
       clip(shape);
       draw('M-10 -25 L0 -29 L10 -17 Q1 -24 -10 -11Z',belly+'6b');
       for(let k=-4;k<=4;k++){
         save(k*1.54,1,-.049*k);
         const len=1+.13*sin(k*5+i);c.scale(1,len);
         stroke('M0 3 Q-.81 -4 0 -10 T.16 -27 M-.14 -8 Q1 -10 1.81 -16 M.29 -16 L-1.55 -21',dark+'98',.46);
         stroke('M.38 3 Q-.43 -4 .36 -10 T.39 -26 M.11 -8 Q1.29 -10 2 -15',belly+'80',.31);
         restore();
       }
       scutes(-10,-29,21,34,.8);stroke(shape,grad(-7,-21,7,-6,belly+'eb',belly+'28',dark+'de'),1.8);restore();
     });restore();
   }
 }
 function stegoHead(){
   save(48,-31,.05*nod+.035*breath+.215*action);
   texture('reach',-11,-17,55,36,()=>{
     const neck='M-9 -13 C11 -6 20 2 34 4 L40 13 Q24 16 5 11 L-6 12Z';
     draw(neck,skin(-9,15));
     clip(neck);
     stroke('M-5 -8 Q22 1 34 6 M-5 -5 Q19 2 28 7',stripe+'9c',1.24);
     for(let i=0;i<6;i++){
       save(7+i*4,3+i*.56,.3);
       stroke('M1 -4 Q-2 1 .4 9',dark+'71',.38);
       stroke('M1.4 -4 Q-1.5 1 .8 9',belly+'88',.3);restore();
     }
     scutes(-9,-12,44,27,.79);restore();
     // A patch of small ossicles protects the ventral neck.
     for(let i=0;i<26;i++){
       const x=17+i*.64,y=12.69+sin(.12*i)+.64*sin(i*4);
       oval(x,y,.68,.74,grad(x,y-.74,x,y+.74,belly,lit,dark),.4,dark+'92',.15);
     }
   });
   save(29,8,.07*chew);c.translate(-29,-8);
   draw('M30 11 Q43 10 50 12 L47.9 13.49 L33 13.15Z','#502221');
   save(33,11,.124*chew);c.translate(-33,-11);
   draw('M29 10 Q38 11 50 12 Q50 14 47 14.37 L36 15 Q30 15 29 10Z',grad(0,10,0,15,dark,base,lit,belly),dark,.32);
   stroke('M35 13 Q39 14.6 46 13.32',belly,.36);
   draw('M45.73 11.56 L50.52 11.74 Q50.32 14.5 46.87 14.38Z',grad(46,12,49,14,dark,base,dark));restore();
   const skull='M27 7 C28 3 34 1.54 37 2.6 Q40.4 3.44 42.52 6.03 Q48.16 7.94 50.16 10.32 L50 12 Q45 12.75 41 11.91 Q36 10.83 33 12.3 Q27 12.3 27 7Z';
   draw(skull,grad(0,2,0,12,belly,lit,base,base,lit),dark,.29);
   clip(skull);
   draw('M26 5 Q36 5 41 7.3 Q34 6.32 29 11Z',stripe+'de');
   texture('headSkin',26,1,25,13,()=>scutes(26,1,25,13,.58));
   stroke('M29.6 4 Q38 1.69 41.7 6.47 M41.45 7 Q45.4 9 47.4 8.76',belly+'a6',.34);
   stroke('M30 9 Q37 10.44 42 10.1 M35 8.5 Q40 9.7 43 9.86',stripe+'b1',.38);restore();
   draw('M47 8.36 Q53 10.28 51.01 13.31 L46.07 11.94Z',grad(46,9,50,13,lit,stripe,'#241d16'),dark,.23);
   stroke('M47.67 9.35 Q50 10.62 50.72 12',belly+'b3',.26);
   nostril(44.7,8.49,1.14,.26);
   creaseEye(36.46-1.23*S,6.32,.92);
   stroke('M33.48 12 Q35.42 10.76 41 11.88 Q46 12.63 50 12.19',dark,.45);
   restore();restore()
 }
 function horns(){
   save(43,-42,.048*nod+.023*breath+.31*action+.026*chew);
   // The brow horns project forward in mature Triceratops. The rim of the
   // adult frill has low, merged scallops (Horner & Goodwin, 2006).
   function browHorn(far){
     save((far?7.1:-7.1)*S,far?-1.6:0,far?-.043:0);
     const horn=far?'M16 -12 Q23 -19 35 -21 Q46 -23 50 -23.5 Q34 -18 28.66 -13 Q25 -8.3 22 -7.4Z':
       'M13 -10 Q20 -17.8 30 -18.9 Q42 -20 51.8 -23.07 C36 -16.05 30 -17 24 -7.4 Q21 -4.72 16 -6.6Z';
     texture(far?'hornBack':'hornNear',11,-27,43,23,()=>{
       draw(horn,grad(24,-19,28,-8,'#7c5b3b','#ceb173','#fff1c6','#c8aa75','#825c3b','#45342b'),'#42372b',.48);
       clip(horn);
       draw('M28 -21 C39 -21 47 -21 54 -26 L54 -17 Q45 -22 36 -17Z','#8b674a72');
       for(let i=0;i<19;i++){
          save(17+1.66*i,-11.48-2.9*Math.log(1+i)-i*.11,-.32);
          c.scale(1,1-i*.044);
          stroke('M.32 -8 Q-1.51 -3 0 0 Q1.63 2 2.03 7','#68403063',.34);
          stroke('M.63 -8 Q-1.2 -3 .31 0 Q1.92 2 2.34 7','#fff5ce92',.26);restore();
       }
       stroke('M16 -11 Q23 -18 32 -18.44 Q43 -20 51 -22.8 M19 -10.66 Q23 -15.54 31 -17.5','#fff8dcb5',.34);
       stroke('M19 -7 Q24 -13.83 33 -16 L49 -22','#50332087',.33);
       if(far)draw(horn,'#291e2051');
       restore();
     });
     if(!far){
        draw('M11.7 -10 Q13.89 -12.5 17.2 -13.96 Q16.8 -8.3 23.5 -7.4 Q22.9 -4.6 19.4 -3.56Z',grad(16,-13,21,-5,lit,base,dark,base));
        stroke('M13 -10 Q16.59 -7 19.48 -5.61 M16 -12.75 Q16 -8.66 23 -6.37',belly+'9c',.49);
     }
     restore();
   }
   browHorn(true);
   const frill='M11 6 Q-4 4 -12 -8 Q-18 -15 -20 -24 Q-26 -39 -15 -41 Q-8 -43 1 -37 Q12 -31 19 -17 L22 -3Z';
   save(8,0);c.scale(1+.23*Math.abs(S),1);c.translate(-8,0);
   texture('frill',-26,-46,52,57,()=>{
     draw(frill,grad(-8,-42,-8,4,belly,lit,base,base,dark),dark,.59);
     clip(frill);
     for(let i=0;i<8;i++){
       save(12,0,-1.13+i*.17);
       draw('M-.9 -5 Q1 -23 -4.48 -49 L3.4 -48 L1 -18Z',grad(0,-42,0,-4,i%2?red:stripe,i%2?red+'d6':stripe+'bf',dark+'45'));
       stroke('M1 -18 Q.7 -36 .1 -50 M-1 -23 Q-.59 -31 -2 -42',dark+'92',.57);
       stroke('M1.67 -17 Q1.13 -33 .55 -50',belly+'62',.42);
       const r=1.13+.28*sin(i*5.36);
       oval(0,-35,r,2.56,belly+'ad',.13);
       oval(.1,-30,r*.54,1.12,belly+'83',.13);restore();
     }
     save(-6,-18,-.56);
     for(let i=0;i<12;i++){
       const y=-20+i*2.38;
       stroke(new Path2D('M-15 '+y+' Q0 '+(y+3)+' 18 '+y),dark+'35',.73);
     }
     restore();
     scutes(-23,-42,46,50,1.07);
     stroke(frill,grad(-8,-44,9,-4,belly+'c5',stripe+'7c',dark),3.12);
     restore();
     for(const [x,y,a] of [[-18,-18,-1.96],[-20.4,-23.6,-1.8],[-22,-29,-1.55],[-22,-34,-1.33],[-20,-38.7,-.8],[-15.5,-41.2,-.28],[-10.2,-41.5,.12],[-4.7,-40,.35],[.8,-37,.59],[5.36,-33.7,.69],[9.6,-29.7,.84],[13.2,-25,.97],[16.5,-20,1.11]]){
        save(x,y,a);
        draw('M-3 .32 Q-.6 -2.83 2.88 .26 Q.69 1.55 -3 .32Z',grad(0,-1.14,0,1.35,belly,lit,base),dark+'aa',.29);
        stroke('M-2.03 .11 Q.4 -1.32 2.01 .04',belly+'b0',.34);restore();
     }
   });restore();
   // Independent lower jaw and keratinous cropping edges.
   draw('M20 10 L53 15 L49 20 Q31 18 20 16Z','#402725');
   save(23,11,.105*chew);c.translate(-23,-11);
   draw('M15 7 Q27 11 40 14 L52 16 Q48 22 40 21 Q31 23 25 21 Q18 17 15 7Z',grad(0,12,0,23,dark,base,lit,belly,base),dark,.34);
   stroke('M26 16 Q29 20 41 18.86 M30 16 Q36 18 41 17.65',dark+'7d',.44);
   stroke('M26 16.77 Q30.07 20.72 41.37 19.48',belly+'c1',.48);
   draw('M43.31 15.6 L53.18 16 Q52.02 20 45.7 20.48Z',grad(46,15.1,48.4,21,dark,base,stripe),dark,.3);
   restore();
   texture('face',-8,-17,65,43,()=>{
     const skull='M-4 1 Q4 -12 19 -14 Q24 -14.41 27 -9 L31 -2 L44 4 Q50 7 52 13 L52 16 Q42 15.76 37 15.04 Q33 15.14 29 14.47 Q21 19 13 17 L7 11Z';
     draw(skull,skin(-14,24),dark,.48);
     clip(skull);
     draw('M-7 -7 L17 -7 L32 5 Q14 -1 3 7Z',stripe);
     draw('M28 1 Q38 5 41 11 L31 10Z',stripe+'96');
     draw('M18 4 Q27 4 32 7 Q26 10 22 14Z',dark+'64');
     stroke('M7 7 Q18 2 29 7 L40 7 M23 -9 Q30 4 41 4',belly+'a7',.86);
     stroke('M27.3 -.5 Q31.1 4 39 6 M31.3 8 Q36.87 10 39.2 13 M27 9 L33 13',dark+'8e',.43);
     stroke('M21 2 Q26 3.14 28 4.1 M30 7.91 Q35.82 12 37.52 12.39',belly+'84',.42);
     scutes(-4,-13,57,36,.87);
     for(let i=0;i<9;i++){
       const x=35+i*1.86,y=14.04+.76*sin(.68*i-1);
       oval(x,y,.78,.6,grad(x,y-.75,x,y+.72,belly,base),.12,dark+'72',.17);
     }
     restore();
   });
   browHorn(false);
   creaseEye(20.47-6*S,-2,1.32);
   draw('M36.8 2 Q42.53 -3.28 43.42 -8 Q45.86 -3.48 45.63 5.11 Q40.06 5.66 36.8 2Z',grad(38,0,45,0,base,'#dbc69d','#fff0c5','#aa8b60','#574737'),dark,.4);
   stroke('M38 2 Q41 3 45 3.51 M39 .48 Q41 1.43 45 1.66 M41 -1.61 Q42.53 -.71 44.48 -.63','#7c613cbc',.42);
   draw('M48 7 Q58.9 11.86 54.7 20.63 Q53.5 16.11 47.43 15.55Z',grad(48,8,54.3,17.9,base,'#8d7960','#4b4037','#1e2324'),dark,.42);
   stroke('M49 8.59 Q54 11.69 54.46 15 M48.74 10 Q52.95 13.37 53.01 15',belly+'98',.38);
   save(-7*S,0);
   draw('M11 4 Q21 6.57 24 10 Q16.4 14 11 17 Q6.31 17.44 3 16 Q10.67 11.6 11 4Z',grad(9,4,15,16,lit,base,dark),dark,.36);
   stroke('M6 15.4 Q12.08 11.64 20.46 10 M8 16.11 Q14 13 21 10',lit+'ad',.51);restore();
   nostril(43.6-S*2.3,8.8,2.51,.32);
   stroke('M27 12 Q34 15 38 14.85 L51 16',dark,.87);
   restore()
 }
 // Fleshy midline crest reconstructed after the clay casts of
 // Edmontosaurus annectens (Sereno et al. 2025). The nape flexes with the neck.
 function crest(){
   const a=.05*nod+.034*breath+.71*action;
   const X=(x,y)=>45+x*cos(a)-y*sin(a),Y=(x,y)=>-43+x*sin(a)+y*cos(a);
   const d=new Path2D();
   d.moveTo(-13,-55);
   d.bezierCurveTo(-4,-69,16,-68,32,-64);
   d.bezierCurveTo(45,-60,X(10,-26),Y(10,-26),X(30,-20),Y(30,-20));
   d.lineTo(X(17,-6),Y(17,-6));
   d.bezierCurveTo(46,-33,11,-44,-13,-55);
   draw(d,grad(0,-69,0,-43,'#bb6940','#d59954','#a66d3e',dark),dark,.45);
   clip(d);
   if(close||unit>1.4)for(let j=0;j<30;j++){
     const x=-13+j*3.2;
     line(x,-70,x+4,-38,dark+'3b',.41);
     line(x+.53,-70,x+4.6,-38,belly+'4d',.29);
   }
   stroke(d,belly+'8a',1.5);restore();
 }
 function duckHead(){
   save(45,-43,.05*nod+.034*breath+.71*action);
   texture('reach',-17,-25,57,43,()=>{
     const neck='M-12 -8 C7 -7 14 -27 33 -19 L34 -6 Q27 -8 18 3 Q12 13 -8 12Z';
     draw(neck,grad(12,-17,23,5,lit,base,base,belly));
     clip(neck);
     stroke('M-4 -5 Q6 -6 18 -14 L31 -16',stripe,3.16);
     stroke('M-4 -7 Q7 -7 17 -15 L31 -17',belly,.74);
     stroke('M-4 6 Q3 9 20 -7 M1 7 Q7 8 20 -5',dark+'76',.64);
     for(let i=0;i<8;i++){
       save(6+i*2.61,1-i*1.04,-.38+.04*i);
       stroke('M1 -8 Q-1 1 .65 9',dark+'66',.36);
       stroke('M1.42 -8 Q-.62 .9 1.07 9',belly+'71',.31);restore();
     }
     scutes(-12,-20,47,34,.85);restore();
   });
   save(26,-12,-action*.21+.09*chew);c.translate(-26,12);
   draw('M31 -9 Q44 -6 54 -8 L52 -5.36 L33 -5.86Z','#4b2820');
   save(31-.63*chew,-8,.102*chew);c.translate(-31,8);
   draw('M25 -10 Q32 -10 39 -8 Q48 -6 54 -8 L53 -5 Q45 -3.61 40 -3.48 Q31 .13 26 -7Z',grad(0,-9,0,-3,stripe,base,lit,belly),dark,.26);
   draw('M46 -6.6 L54.4 -7 L53.87 -5.51 Q51.4 -4.09 46 -4.24Z',grad(0,-8,0,-4,dark,base,stripe),dark,.23);
   stroke('M35 -5 Q39 -4.53 45 -5.38',belly,.39);restore();
   const skull='M22.6 -14 Q23.89 -21.03 30 -22 Q35.07 -22.65 38 -19 Q42 -14 47.42 -12.41 L50.05 -8 Q39 -7.76 36 -6 Q29 -4.44 26.13 -9Z';
   draw(skull,grad(0,-22,0,-6,belly,lit,base,base,lit,belly),dark,.34);
   clip(skull);
   draw('M22 -14 Q27 -20 42 -15 Q32 -15 26 -10Z',stripe);
   draw('M37 -16 Q41 -13 48 -12 Q46 -8 40 -10Z',stripe+'8f');
   texture('headSkin',22,-24,31,21,()=>scutes(22,-24,31,21,.67));
   stroke('M27 -18 Q32 -22 39 -17 M35 -14 Q37 -9 47 -9 M40 -14 Q45 -11 48 -11',belly+'cc',.44);
   stroke('M25 -9 Q30 -13 36 -10 M28 -8 Q33 -12 37 -9',dark+'92',.51);
   restore();
   // Slight dorsal tilt exposes the broad cutting rim in oblique view.
   save(46,-10);c.transform(1,.05*S,-.47*S,1+.18*Math.abs(S),0,0);
   draw('M-.65 -2 Q2.34 -3.17 5 -2.49 Q11.48 -2.34 10.74 3.19 Q9.96 4.96 5.16 3.7 L.53 2.66Z',grad(2,-2.6,3,4,'#684129','#ba8551','#74513b','#412621',dark),dark,.34);
   stroke('M.36 -1.86 Q5.83 -2.86 9.18 -.38 M.68 -1.29 Q4.44 -2.37 8.45 -.38',belly+'a3',.31);
   for(let k=0;k<10;k++)line(k*.92+.57,-.65,k*.83+1.91,2.74,belly+'51',.21);
   restore();
   creaseEye(31.75-2.1*S,-16,1.13);nostril(42.21-S*1.12,-12.05,1.75,.42);
   stroke('M32 -6.27 Q36 -5.83 40 -7.11 Q44 -8.13 52 -6.55 L55 -6.33',dark,.55);
   restore();restore()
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
    if(duck)crest();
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
    // Long-tailed Triassic pterosaur, with Eudimorphodon-like heterodonty.
    // The soft-tissue pattern and colours of the flight membranes are inferred.
    const beat=t*5.75+seed,amp=.19+.048*sin(t*1.35)+.056*effort;
    const bank=.31+.074*yaw+.035*action;
    const strokeAngle=sin(beat)*amp, sweep=.18+S*.45;
    c.scale(.91,.91);
    const ink='#341e21',gold='#ffe1a2',ivory='#fff1c2';
    const seg=(a,b,k,r)=>line(a[0],a[1],b[0],b[1],k,r);
    const lerp=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
    function wing(far){
      const side=far?-1:1;
      // A single chain from shoulder to elbow and wrist, then the four
      // phalanges of digit IV. Lag increases toward the tip. Preserve the
      // free distal edge and the attachment near the ankle as the wing flexes.
      function project(x,z,y){
        const theta=strokeAngle+side*bank-amp*.38*cos(beat)*z/110;
        return [x*C-side*z*sweep*cos(theta), y+z*sin(theta)+x*S*.044];
      }
      const shoulder=project(14,5,-2),elbow=project(-1,19,-3);
      const wrist=project(17,37,-2),ankle=project(-36,13,3);
      const finger=[wrist,project(11,58,-3),project(0,77,-3),project(-15,94,-2),project(-34,108,-1)];
      const tip=finger[4],lead=project(29,7,-5);
      const w=new Path2D();
      w.moveTo(...ankle);w.bezierCurveTo(...project(-27,47,1),...project(-25,76,1.5),...tip);
      for(let j=3;j>=0;j--)w.lineTo(...finger[j]);
      w.quadraticCurveTo(...project(24,20,-2),...lead);
      w.lineTo(...shoulder);w.closePath();
      draw(w,grad(...tip,...shoulder,far?'#6a3a34':'#573134',far?'#965239':'#b2633c',far?'#bc8052':'#efb16a',far?'#6b402e':'#a15b38'),ink,.62);
      clip(w);
      // Distal actinofibrils, a secondary oblique weave, and a warmer
      // proximal web. Clip them together to avoid gaps near the joints.
      const fine=unit>1.2;
      if(fine){
        for(let i=0;i<54;i++){
          const x=23-i*1.1;
          const ray=new Path2D();
          ray.moveTo(...project(x,31,-2));
          ray.quadraticCurveTo(...project(x-6,78,-3),...project(x-39,115,-3));
          stroke(ray,i%3===1?'#672c2770':'#fff0b669',i%3===1?.32:.21)
        }
        for(let i=0;i<39;i++)seg(project(11-i*1.41,41,0),project(-44-i*1.2,107,0),'#590e1a39',.23);
      }
      for(let i=0;i<15;i++){
        const f=i/15,a=lerp(ankle,shoulder,f);
        seg(a,project(-29+40*f,49-8*f,0),'#56272b62',.36);
        seg(a,project(-28+40*f,49-8*f,0),'#ffedbd63',.25)
      }
      for(let i=0;i<8;i++){
        const a=lerp(wrist,elbow,i*.122),b=project(-24+i*2,64-4*i,.4);
        const m=lerp(a,b,.57);
        seg(a,m,'#7c322679',.47);seg(m,b,'#7c32266a',.31);
        seg(m,project(-29+2*i,49-3*i,.2),'#78271c53',.3);
      }
      stroke(w,'#ffdc83a8',1.98);restore();
      seg(wrist,lead,ink+'a5',.73);
      seg(wrist,project(21,20,-1),gold+'c7',.89);
      for(let i=0;i<4;i++){
        const a=finger[i],b=finger[i+1],r=2.29-i*.41;
        seg(a,b,ink,r+.58);seg(a,b,far?'#90503a':base,r);
        seg(a,b,far?'#df9d65':'#ffdea0',r*.36);
        if(i<3)oval(...b,r*.76,r*.68,grad(0,b[1]-r,0,b[1]+r,lit,base,dark),0,ink,.29)
      }
      bone(...shoulder,...elbow,3.12,2.02,far,1.08);
      bone(...elbow,...wrist,2,1.54,far);
      oval(...wrist,2.3,1.85,grad(0,wrist[1]-2,0,wrist[1]+2,lit,base,dark),0,ink,.45);
      // The other three fingers are short, mobile and carry curved claws.
      for(let i=-1;i<=1;i++){
        save(wrist[0]+.72*i,wrist[1]+side*.9*i,side*(i*.31+.15*sin(beat+.6*i)));
        c.scale(1-.12*i,side);
        draw('M0 -.66 L3.8 -.59 Q5 -.8 5.17 1 L4.45 1.6 L3.6 .62 L0 .64Z',lit,ink,.38);
        line(2.86,-.45,2.86,.52,base,.49);
        draw('M4.15 1 Q5.5 -.42 6.12 1.4 Q6.4 2.8 4.76 3.5 Q5.66 2 4.15 1Z',ivory,ink,.32);
        restore()
      }
    }
    wing(true);plane();
    const drift=3*sin(beat*.53)+3*nod;
    save(-14,1,-.038-drift*.011);
    draw('M0 -2.6 Q-26 -1.7 -89 -.36 L-89 .36 Q-32 1.3 0 3.1Z',grad(0,-2,0,2,lit,base,dark),dark,.41);
    line(-12,-.68,-78,-.25,gold,.34);
    draw('M-94 0 Q-84 -6 -75 -.38 Q-83 6 -94 0Z',grad(0,-3,0,3,red,lit,red),ink,.46);
    line(-75,0,-93,0,stripe,.46);restore();
    function foot(far){
      const z=far?-1:1,Y=3+z*12*bank+12*strokeAngle;
      bone(-14,0,-23,Y-3,3.25,1.81,far);
      bone(-23,Y-3,-36-z*sweep*12/C,Y,1.73,.91,far);
      save(-36-z*sweep*12/C,Y);
      for(let j=0;j<4;j++){
        const h=(j-1.5)*1.2,l=5+(j%3);
        line(0,0,-l,h,dark,1.11);line(0,0,-l,h,lit,.53);
        line(-l,h,-l-.67,h+.51,ivory,.45)
      }
      restore()
    }
    foot(true);
    texture('flightPelt',-32,-17,84,29,()=>{
      const body='M-30 1 Q-11 -14 14 -9 Q25 -8 42 -15 L48 -5 Q30 -1 21 5 Q0 12 -30 1Z';
      draw(body,skin(-11,9),dark,.44);
      clip(body);
      stroke('M-24 -1 Q-6 -11 19 -6 L39 -13',stripe,3.2);
      stroke('M-17 -3 Q-4 -10 19 -8 L37 -12',belly,.77);
      for(let i=0;i<900;i++){
        const x=(i*11.872)%73-26,y=(i*15.183)%25-15;
        line(x,y,x-2.5+.83*sin(i),y+.46+.61*cos(i*13),i%2?gold+'65':ink+'6a',.22)
      }
      restore()
    });
    foot(false);
    save(38,-11,.07*nod+.147*action);
    const gape=.039+.167*action+.024*sin(2*t+seed);
    c.scale(.89,1.11);
    save(9,4);
    c.scale(1,gape*6);
    draw('M-1 0 L51 -.39 Q31 4 2 5Z','#5b2025');
    draw('M-1 0 Q16 1.25 28 3 L1 4Z','#ac5442');
    restore();
    function dentition(lower){
      for(let i=0;i<18;i++){
        const u=i/17,large=i>13;
        save(19+u*43+(lower?.77:0),3.5-.88*u+.43*sin(u*PI));
        c.scale(large?.85:1,lower?-.86:1);
        draw(large?'M-1 -.42 L1 -.47 Q.88 .7 -.44 3.21Z':'M-1.17 -.48 L1.13 -.44 L.85 1.1 L.46 .71 L0 1.83 L-.47 .75 L-.94 1.08Z',grad(0,-.23,0,2,'#ae7149',ivory,'#f7dda7'),ink,.19);
        restore()
      }
    }
    save(9,4,gape);c.translate(-9,-4);
    dentition(true);
    draw('M5 3 Q34 4 67 2.26 Q61 6.8 36 7.57 Q15 8.6 6 9Z',grad(0,3,0,9,'#915237',gold,base),ink,.44);
    stroke('M11 5.17 Q35 6.1 61 3.65',stripe,.46);
    restore();
    dentition(false);
    const profile='M-3 -2 C.41 -13 14 -15 23 -9.4 Q36 -4.2 59 -2.1 Q67 -2.6 68 2.43 Q58 3.25 42 3.67 L18 4 Q12 9.4 1 6.2Z';
    draw(profile,grad(0,-12,0,7,gold,lit,'#b66738',base,belly),ink,.47);
    clip(profile);
    draw('M16 -6 Q27 -5 41 -.3 L59 -.21 Q32 1.8 17 .39Z','#803d2e91');
    stroke('M-2 -5 Q5 -10 21 -6 Q37 -.78 58 -1',stripe,2.7);
    stroke('M0 -6 Q8 -12 21 -7.7 Q37 -2.4 58 -2',gold,.63);
    stroke('M4 3.6 Q10 1.87 22 2.25 Q45 3 66 1.47',gold,.59);
    speckle(0,-9,70,14,234);restore();
    oval(47,-1.03,3.82,1.39,lit,.11,base,.47);
    oval(47,-1.02,2.74,.68,dark,.08);
    stroke('M0 -6 Q10 -12 20 -6.9','#783f31',.73);
    eye(11-2*S,-4.2,2.57);
    restore();restore();wing(false)
 }
 if(id==='pterosaur') fly();
 else if(sailer) synapsid();
 else if(rex||allo||coel) theropod();
 else quadruped();
 c.restore()
};
})();
