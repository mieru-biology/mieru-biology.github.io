// Carboniferous tree lycopsids. Branching and phyllotaxis follow fossil evidence.
// Colour, leaf posture and the spacing of the scars are illustrative.
(() => {
'use strict';
const {sin,cos,PI,abs,hypot,atan2,max}=Math;
const plates=new Map();
const fraction=i=>{const x=1e4*sin(i*18.261+2.588);return x-Math.floor(x)};
window.paintCoalForest=function(c,id,t=0,variant,pose={}){
  const seal=id==='sigillaria';
  if(!seal&&id!=='lepidodendron')return;
  const {yaw=0,seed=0,action=0}=pose;
  const a=yaw*.69,C=cos(a),S=sin(a),trunk=seal?209:179;
  const gust=(.6*sin(.91*t+seed)+.3*sin(1.96*t+.8)+.1*sin(3.17*t)+.4*action);
  const ink=seal?'#28261a':'#1c2e20',mid=seal?'#9e8047':'#758354',rim=seal?'#efd590':'#dfe0a2';
  const save=(x=0,y=0,r=0)=>{c.save();c.translate(x,y);c.rotate(r)};
  const pop=()=>c.restore();
  const grad=(x,y,u,v,...colors)=>{
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g
  };
  function draw(d,fill,outline,width=.34){
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke(p)}
    return p
  }
  function dot(x,y,rx,ry,color){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,PI*2);c.fillStyle=color;c.fill()
  }
  // Store only anatomical components with a fixed shape. No time or angle
  // enters the atlas keys. The two leaf layers bend with separate phase lags.
  function plate(key,x,y,w,h,render){
    const k=id+key;
    let image=plates.get(k);
    if(!image){
      const scale=key==='stem'||key.startsWith('limb')?5:3;
      image=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w*scale,h*scale):
        typeof document!=='undefined'?document.createElement('canvas'):new c.canvas.constructor(w*scale,h*scale);
      image.width=w*scale;image.height=h*scale;
      const parent=c;c=image.getContext('2d');c.scale(scale,scale);c.translate(-x,-y);
      c.lineCap=c.lineJoin='round';render();c=parent;plates.set(k,image)
    }
    c.drawImage(image,x,y,w,h)
  }
  function stem(){
    // Subaerial portions of the sprawling, forked stigmarian axes.
    for(const d of [-1,1]){
      save();c.scale(d,1);
      draw('M3 -30 Q12 -18 22 -14 C33 -10 43 -12 55 -6 Q67 -5 73 -1 Q60 -4 49 -3 Q41 -2 34 1 Q22 -3 6 -1Z',
           grad(0,-16,0,0,'#847246',mid,'#4d472e',ink),ink,.66);
      draw('M19 -12 Q30 -8 43 -9 L56 -6 M32 -4 Q44 -8 51 -5',null,rim+'92',.81);
      // Subtle round scars follow the tapering, forking underground axes.
      for(let j=0;j<17;j++){
        const x=20+j*2.23,y=-8.4+j*.23+.96*sin(j*3.37+d);
        const r=(1.1-j*.036)*(.88+.15*sin(j*2.65+d));
        dot(x,y+.3,r,r*.76,rim+'92');
        dot(x,y,r,r*.76,ink+'ca');
        dot(x+.08,y+.08,r*.56,r*.45,mid)
      }
      pop()
    }
    const outline=new Path2D();
    outline.moveTo(-13,-trunk);
    outline.quadraticCurveTo(0,-trunk-9,13,-trunk);
    outline.bezierCurveTo(13,-155,16,-56,17,-32);
    outline.quadraticCurveTo(18,-15,31,-2);
    outline.quadraticCurveTo(7,1,-30,-2);
    outline.bezierCurveTo(-13,-26,-17,-33,-13,-trunk);
    draw(outline,grad(-17,0,17,0,ink,mid,rim,mid,'#50492e',ink),ink,.7);
    save();c.clip(outline);
    const n=seal?8:7;
    const cushion=new Path2D('M0 -6.9 Q1 -3.6 3.3 -.8 Q2.2 1.4 0 6.9 Q-.7 3.3 -3.3 -.8 Q-1.2 -2.6 0 -6.9Z');
    const scar=new Path2D(seal?'M-2 -1 L-.86 -2 L.96 -2 L2 -.93 L1.42 1 L0 1.75 L-1.48 1Z':'M-2.16 -1 L0 -2.58 L2.16 -1 L0 .43Z');
    const baseRelief=grad(-3,-1,3,.8,'#344128','#a6b66b','#bbbf7b','#699054','#243e29');
    const sealRelief=grad(-1.2,-2,1,1.7,'#502d15','#915932','#c6914b','#cb995b');
    const diamond=grad(0,-2.5,.21,.45,'#46512d','#a7944e','#d0bb6d','#daba6a');
    const rib=grad(-3,0,3,0,'#4d3921','#dbb161','#a27b40','#493721');
    for(let i=0;i<n;i++){
      const u=((i+.5)/n-.5)*PI;
      save(15.25*sin(u),0,0);
      c.scale(cos(u)*.98,1);
      if(seal){
        c.fillStyle=rib;c.fillRect(-3,-trunk-4,6,trunk+12);
        c.fillStyle=rim+'ab';c.fillRect(-2,-trunk,.42,trunk);
        for(let z=0;z<9;z++){
          const x=5.9*fraction(i*18+z)-3;
          c.fillStyle=z%2?'#36200b45':'#fbda8249';
          c.fillRect(x,-trunk,.1+.11*fraction(z*19+i*.4),trunk)
        }
      }
      // Staggered elongated cushions contrast with the aligned, grooved ribs.
      for(let j=0;j<24;j++){
        const y=-6-j*(seal?9.35:11.67)-(seal?.45*i:(i%2)*5.84);
        if(y < -trunk-10)break;
        const jitter=fraction(i*74.2+j*26.663);
        save(.27*(jitter-.5),y+.39*(jitter-.5),.036*(jitter-.5));
        c.scale(.975+.042*jitter,.96+.082*fraction(3*j+.62*i));
        if(!seal){
          draw(cushion,baseRelief,'#1f3728',.61);
          draw('M-2.75 -1 Q-.85 -3 -.06 -6 M-.28 .7 Q-.51 2.9 -.05 5.6',null,rim+'db',.43);
          draw('M0 -6.3 Q.6 -4 2.96 -.81 L2.32 -.92Z M.31 .6 Q.76 2.6 .05 6.26 L1.3 2.98Z','#2a321993');
          draw('M-1.02 2.79L.44 2.92 M-.62 3.72L.44 3.85 M-1.35 1.89L.75 2.04',null,'#293a2482',.24);
          for(const d of [-1,1]){
            dot(d*1.08,.8,.37,.6,rim+'b0');
            dot(d*1.08,.58,.35,.58,ink);
          }
          dot(0,-3.21,.41,.38,'#192718');
          dot(.06,-3.15,.22,.16,'#887940')
        }else{
          draw('M-2 -1.76 Q0 -3.6 1.88 -1.73 M-1.78 1.54 Q-.08 3.28 1.66 1.48',null,ink+'ac',.32);
          draw('M-1.82 2.06 Q0 3.81 1.84 2.17',null,rim+'9d',.31);
          draw('M-1.66 2.78 L-1.61 6 M1.78 2.5 L1.76 5.7',null,'#5c341869',.23)
        }
        draw(scar,seal?sealRelief:diamond,ink,.39);
        draw(seal?'M-1.48 1 L0 1.75 L1.42 1':'M-2 -1 L0 .43 L2 -1',null,rim,.47);
        // Central vascular trace and two lateral parichnos marks.
        for(let z=-1;z<2;z++){
          const h=seal?-.09:-1.04;
          dot(z*1.08,h+.18,z?.32:.36,z?.43:.28,rim);
          dot(z*1.08,h,z?.31:.36,z?.42:.26,ink)
        }
        pop()
      }
      pop()
    }
    c.fillStyle=grad(-16,0,16,0,'#1c2117d9','#fff88b09','#e8edaf22','#1b331b35','#0c1509db');
    c.fillRect(-35,-trunk-7,70,trunk+8);
    c.fillStyle=grad(0,-trunk,0,0,'#19271280','#d4e29300','#10190d36','#00000000','#362e23c9');
    c.fillRect(-35,-trunk-7,70,trunk+8);
    for(let i=0;i<220;i++){
      c.fillStyle=i%3?'#1c271c63':'#fff8b86b';
      c.fillRect(32*fraction(i)-16,-trunk*fraction(i+5.51),.32,.92+.91*fraction(i+3.09))
    }
    pop();
    for(let i=-2;i<=2;i++){
      save(i*5,-19-(i%2)*.71,-i*.34+.15*sin(4*i));
      draw('M-2 -13 Q-2 11 -6 21 Q-2 24 4 21 Q1 14 2 -11Z',grad(-4,6,4,6,ink+'e3',mid,'#5c5030',ink+'e0'));
      draw('M-.9 -5 Q-1 14 -4 20',null,rim+'72',.73);pop()
    }
  }
  function branch(level,x,y,X,Y,far,side){
    const len=hypot(X-x,Y-y),w=seal?8.9:[9,6,3.95,2.17][level];
    save(x,y,atan2(X-x,y-Y));c.scale(w/8,len/60);
    plate('limb'+level+'-'+side+'-'+far,-14,-66,28,76,()=>branchSurface(level,far,side));
    pop()
  }
  function branchSurface(level,far,side){
    const bend=(level?1:-1)*side*(seal?5:4);
    const wood=new Path2D();
    wood.moveTo(-8,3);
    wood.bezierCurveTo(-8+bend,-22,-6+bend,-44,-5.8,-60);
    wood.quadraticCurveTo(0,-66,5.8,-60);
    wood.bezierCurveTo(6+bend,-44,8+bend,-22,8,3);
    wood.quadraticCurveTo(1,8,-8,3);
    draw(wood,grad(-8,0,8,0,ink,mid,rim,mid,ink),ink,.42);
    save();c.clip(wood);
    if(seal){
      for(let q=-2;q<=2;q++){
        const p=new Path2D();
        p.moveTo(q*3-1.5,0);p.bezierCurveTo(q*3-1.5+bend,-22,q*2.6-1.5+bend,-44,q*2.4-1.5,-59);
        draw(p,null,ink+'b8',.73);
        for(let j=0;j<10;j++){
          const r=(j+.5)/10,xx=q*(3-.6*r)+3*bend*r*(1-r);
          dot(xx,-3-6*j,1.2,1.16,ink);
          dot(xx,-3-6*j,.86,.63,mid)
        }
      }
    }else{
      for(let i=0;i<9;i++){
        const r=i/8;
        save(3*bend*r*(1-r),-i*7.3);
        draw('M-6 -4 L0 0 L6 -4 L0 -7Z M0 -7 L0 -2',null,ink+'87',.86);
        draw('M-4 -4 L0 -1 L3 -3',null,rim+'ab',.78);pop()
      }
    }
    for(let i=0;i<49;i++){
      const u=fraction(i+level*11+side),x=3*bend*u*(1-u)+14*fraction(i+3.86*side)-7;
      dot(x,-60*u,.16+fraction(i+.4)*.2,.29+.37*fraction(i+.93),i%2?'#ffe2a54f':'#30190b5e')
    }
    if(far)draw(wood,'#0f281c77');
    draw(wood,grad(0,0,0,-60,'#19251591','#25181600','#55692844','#25291655'));
    pop()
  }
  // Each narrow leaf has a single folded blade with a waxy highlight along
  // its central vein. Older basal leaves arch over the newer shoots beneath.
  function leaves(front,type){
    const count=seal?69:36;
    const colors=seal?['#253418','#586b23','#96ae3c','#d1dc73']:['#102d20','#285b34','#6b9d3a','#c2db6e'];
    const random=i=>fraction(i+type*6.1+(front?31:0));
    for(let i=0;i<count;i++){
      const u=i/count,d=i%2?-1:1,spread=.72+.33*random(i);
      const rise=seal?37:17;
      const x=d*(.1+u)*spread*(seal?60:15);
      const y=-rise*(seal?1.8:1.65)+u*rise*(seal?2.21:2.29)+rise*(random(i+.5)-.52)*.63;
      const origin=-(1-u)*rise*.55+u*3.2, bend=rise*(1.08-.33*u);
      const width=(seal?2.32:1.32)*(.61+.55*random(i+1));
      const p=new Path2D();
      p.moveTo(0,origin);
      p.bezierCurveTo(x*.21-width,origin-bend,x*.86-width,y-u*rise,x,y);
      p.bezierCurveTo(x*.84+width,y-u*rise,x*.21+width,origin-bend,0,origin);
      const shade=front?(i%7?2:1):1,tip=front?3:2;
      const gloss=grad(0,origin,x||1,y,colors[0],colors[1],colors[shade],i%3?colors[tip]:colors[shade],colors[shade]);
      draw(p,gloss,colors[0]+'c0',seal?.4:.26);
      c.beginPath();c.moveTo(0,origin);
      c.bezierCurveTo(x*.21-width*.4,origin-bend,x*.86-width*.3,y-u*rise,x,y);
      c.strokeStyle=front?(i%4?'#ffffb673':'#fffb9fd9'):'#e3ffc138';c.lineWidth=seal?.49:.27;c.stroke();
      c.beginPath();c.moveTo(0,origin);
      c.bezierCurveTo(x*.21+width*.35,origin-bend,x*.86+width*.25,y-u*rise,x,y);
      c.strokeStyle='#192e2370';c.lineWidth=seal?.33:.19;c.stroke()
    }
  }
  function spray(tip){
    const {x,y,z,i,angle}=tip;
    const scale=(1+.002*z)*(tip.secondary?.81:1);
    save(x,y,angle);
    const b=seal?4:2.5;
    if(!tip.secondary)dot(0,0,b,b*.93,grad(-b,-b,b,0,ink,mid,ink));
    if(z<0)c.globalAlpha*=.89;
    for(let j=0;j<2;j++){
      const wave=gust*.056+.031*sin(1.93*t+i*.85+j*.72+seed);
      save(0,0,wave);
      c.scale(scale*(.98+.06*sin(i+j)+.05*S*(j?1:-1)),scale*(1+.09*sin(i)));
      const type=seal?i%2:i%3;
      if(seal)plate('frond'+j+type,-80,-84,160,122,()=>leaves(j,type));
      else plate('frond'+j+type,-23,-40,46,57,()=>leaves(j,type));
      pop()
    }
    pop()
  }
  // The fork points have depth. Projection moves them sideways during turns
  // without flattening the central shaft or moving the base above the soil.
  save();c.lineCap=c.lineJoin='round';
  const point=(x,h,z)=>({
    x:x*C-z*S+gust*(h/trunk)**2*1.46,
    y:-h+.062*(x*S+z*C),z:x*S+z*C
  });
  const tops=[],stems=[];
  function split(level,root,left,right,index){
    const center=(left+right)/2;
    for(const sign of [-1,1]){
      const x=seal?sign*24:center+sign*(right-left)*.25;
      const i=2*index+(sign>0?1:0);
      const h=seal?260+sign*5:[224,259,285,314][level]-(x/80)**2*(9+level*6)+4*sin(i*52);
      const z=seal?sign*13:(9+level*6)*sin(1.6*i+.91*level);
      const end=point(x+2.6*sin(i*33.1+level),h+4*sin(2.93*i),z);
      stems.push({level,root,end,side:sign,far:z<0});
      if(seal||level===3){
        const angle=seal?sign*.078:.46*x/80+.19*sin(i*.92);
        tops.push({...end,i,angle});
        tops.push({x:end.x*.64+root.x*.36,y:end.y*.64+root.y*.36,z:end.z-5,i:i+1,angle:angle+.38*sin(i*5),secondary:true})
      }
      else split(level+1,end,sign<0?left:center,sign<0?center:right,i)
    }
  }
  split(0,point(0,trunk,0),-79,79,0);
  stems.sort((a,b)=>a.level-b.level||a.end.z-b.end.z);
  tops.sort((a,b)=>a.z-b.z);
  for(const {level,root,end,side,far} of stems)branch(level,root.x,root.y,end.x,end.y,far,side);
  save();c.transform(1,0,-1.46*gust/trunk,1,0,0);
  plate('stem',-76,-trunk-8,152,trunk+15,stem);pop();
  // The paired forks grow out of the trunk, with continuous bark and
  // imbricated leaf bases over the junction.
  save(1.46*gust,-trunk);
  plate('fork',-17,-13,34,28,()=>{
    const flanks=grad(-14,0,14,0,ink,mid,rim,mid,ink);
    const fork=draw(seal?'M-12.8 2 Q-12.6 -4 -11 -10 Q-.3 -6 11 -10 Q12.3 -5 12.8 3 Q1 5 -12.8 2Z':'M-12.8 3 Q-12.7 -3 -15 -9 Q-7 -11 0 -8 Q5 -11 14 -9 Q12 -4 12.8 4 Q5 3 0 7 Q-7 3 -12.8 3Z',flanks);
    save();c.clip(fork);
    for(let i=-3;i<=3;i++){
      save(i*4,.5,-i*.084);
      if(seal)draw('M-1.7 8 Q-2 -.1 -1.43 -11',null,ink+'97',.65);
      for(let j=0;j<3;j++){
        save(0,4-j*6+(i%2)*2);
        draw(seal?'M-1 -1L0 -1.4L1 -1L1 .6L0 1.28L-1 .6Z':'M0 -4L1.9 -.47L0 3.7L-1.9 -.47Z',mid,ink+'bb',.46);
        dot(0,-.53,.82,.41,ink);dot(0,.37,.75,.24,rim);
        pop()
      }
      pop()
    }
    draw(fork,grad(0,6,0,-10,'#201e1200','#211d0d19','#15281988'));
    pop()
  });
  pop();
  for(const tip of tops)spray(tip);
  pop()
};
})();
