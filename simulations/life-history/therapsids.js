// Two late Permian therapsids. Skin patterns, soft tissues and gait are
// reconstructions. The paired teeth, beak and limb proportions distinguish them.
(() => {
'use strict';
const {PI,sin,cos,hypot,atan2,max,min,sqrt}=Math, tau=PI*2;
const masks=new Map(), parts=new Map();
function shape(s){
  if(typeof s!=='string')return s;
  if(!masks.has(s))masks.set(s,new Path2D(s));
  return masks.get(s)
}
window.paintTherapsid=function(ctx,id,t=0,variant,pose={}){
  const hunter=id==='gorgonopsian';
  if(!hunter && id!=='dicynodont')return;
  const {yaw=0,action=0,effort=0,seed=0}=pose;
  const a=.698*yaw,C=cos(a),S=sin(a),X=(x,z=0)=>x*C-z*S;
  const stride=hunter?48:35,speed=hunter?36:22,cycle=t*speed/stride+seed;
  const wave=tau*cycle,roll=sin(wave),bob=(.72+effort*.65)*cos(wave*2+.36);
  const clock=pose.time??t,breathe=sin(2.32*clock+seed);
  const [dark,shade,base,lit,rim,pale]=hunter?
    ['#241b1c','#573328','#945738','#bc7945','#eeb878','#efd7ad']:
    ['#202425','#3d4240','#646e5c','#919376','#d7c28d','#e9d6a9'];
  let c=ctx,random=191;
  const rng=()=>((random=random*16807%2147483647)/2147483647);
  function push(x=0,y=0,r=0,sx=1,sy=1){
    c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(sx,sy)
  }
  function pop(){c.restore()}
  function blend(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
  const grad=(x,y,u,v,...cols)=>blend(c.createLinearGradient(x,y,u,v),cols);
  const down=(y,v,...cols)=>grad(0,y,0,v,...cols);
  function paint(s,fill,stroke,width=.5){
    const p=shape(s);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
    return p
  }
  function ink(s,color,w){paint(s,null,color,w)}
  function clip(s){c.save();c.clip(shape(s))}
  function oval(x,y,rx,ry,color,r=0){
    c.beginPath();c.ellipse(x,y,rx,ry,r,0,tau);c.fillStyle=color;c.fill()
  }
  function glow(x,y,rx,ry,color,r=0){
    push(x,y,r,rx,ry);
    oval(0,0,1,1,blend(c.createRadialGradient(0,0,0,0,0,1),[color,color.slice(0,7)+'00']));
    pop()
  }
  function crease(s,w=.45){
    push(0,.77*w);ink(s,'#ffeabd66',w);pop();ink(s,'#281d18a8',w)
  }
  // Cache the skin of each rigid bone at high resolution. Only the skeleton,
  // tongue, eyelids, neck and tail need to be evaluated at animation speed.
  function tissue(key,x,y,w,h,fn){
    const tag=id+key;
    let sheet=parts.get(tag);
    if(!sheet){
      const res=key==='head'||key==='jaw'?7:4;
      if(typeof OffscreenCanvas!=='undefined')sheet=new OffscreenCanvas(w*res,h*res);
      else if(typeof document!=='undefined')sheet=document.createElement('canvas');
      else sheet=new ctx.canvas.constructor(w*res,h*res);
      sheet.width=w*res;sheet.height=h*res;
      c=sheet.getContext('2d');c.scale(res,res);c.translate(-x,-y);
      c.lineJoin=c.lineCap='round';random=17299+key.charCodeAt(0)*13;
      fn();
      parts.set(tag,sheet);c=ctx
    }
    c.drawImage(sheet,x,y,w,h)
  }
  function pores(x,y,w,h,count,size){
    for(let i=0;i<count;i++){
      const u=x+rng()*w,v=y+rng()*h,s=size*(.19+rng()**2),d=rng()*2-1;
      const mottled=.31*sin(u*.48+sin(v*1.8))+.22*cos(v*.59+d);
      oval(u,v,s,.61*s,rng()+mottled>.57?'#ffde9e49':'#1d171937',d);
      if(s>size*.7)oval(u-.13*s,v-.43*s,s*.58,.24*s,'#ffe7b038',d*.5)
    }
  }
  function torso(){
    const skin=hunter?
      'M-61 -47 Q-59 -62 -47 -68 C-35 -75 -25 -71 -16 -70 C2 -68 13 -76 26 -71 Q39 -68 44 -60 L42 -40 Q35 -28 22 -26 Q10 -21 -6 -25 C-27 -32 -32 -36 -47 -33 Q-61 -34 -61 -47Z':
      'M-83 -49 Q-80 -66 -62 -72 C-47 -79 -24 -78 -10 -76 Q13 -75 27 -68 Q43 -63 49 -49 L50 -31 Q44 -18 20 -15 C-8 -8 -42 -11 -60 -19 Q-85 -25 -83 -49Z';
    const belly=hunter?-24:-10;
    paint(skin,down(hunter?-73:-78,belly,rim,lit,base,base,shade,pale,shade),dark+'ad',.41);
    clip(skin);
    glow(-8,-48,57,25,lit+'88',-.14);
    glow(-42,-58,22,17,rim+'6e');
    glow(16,-53,17,25,rim+'83',.38);
    glow(-5,belly,47,10,'#331d1793');
    // A broken dorsal band gives way to smaller, lower-contrast flank markings.
    for(let i=0;i<17;i++){
      const x=-80+7.8*i,y=(hunter?-70:-76)+.0018*(x+16)**2;
      push(x,y,.14+.22*sin(i),.68+.71*rng(),.62+rng()*.68);
      if(hunter){
        paint('M-6 -6 Q-5 3 -3 7 L-1 8 L-2 17 L1 14 L1 22 Q2 11 5 7 L3 6 L6 -4Z',down(0,22,dark+'dc',shade+'b7',shade+'20'));
        ink('M-3 2 Q-1 6 -1 9 M1 16 Q1 9 4 5',rim+'82',.55)
      }else{
        paint('M-6 -3 Q-7 8 -2 13 Q1 18 5 8 L8 -4Z',down(0,15,'#353a38c7','#5953468d',base+'20'));
        glow(1,7,6,5,'#bc875463')
      }
      for(let j=0;j<14;j++){
        const u=rng()*9-3,v=5+rng()*18,r=.35+rng()*1.3;
        oval(u,v,r,.69*r,shade+'7a',-.68);oval(u-.2,v-.34,r*.5,r*.42,rim+'77')
      }
      pop()
    }
    for(let i=0;i<12;i++){
      push(-31+i*4,-45,-.2+.036*i);
      glow(0,0,3,14,dark+'21');glow(1.6,-2,2.13,12,rim+'2d');
      ink('M0 5 Q-.3 9 -2 12',dark+'70',.27);pop()
    }
    for(const dir of [-1,1]){
      for(let i=0;i<5;i++){
        push(dir*(20+i*2)-5,belly-7,-dir*(.85-i*.11));
        crease('M0 -10 Q2 -5 0 2',.6);pop()
      }
    }
    glow(-40,-32,21,14,dark+'75');glow(26,-27,19,15,dark+'a6');
    // Broad light planes for the shoulders, ribs and deep abdomen. Wrinkles
    // run into the leg pockets rather than forming an even series of stripes.
    glow(-4,-42,41,15,lit+'50',.16);
    glow(14,-38,12,22,shade+'73',.53);
    glow(22,-55,14,19,rim+'57',.61);
    glow(-40,-48,15,19,lit+'74',-.36);
    for(let i=0;i<6;i++){
      push(14+1.83*i,-41+.4*i,.26-.09*i);
      ink('M-3 -8 Q3 2 -3 13',shade+'68',.57);ink('M-2 -7 Q4 2 -2 13',rim+'52',.45);
      pop()
    }
    for(let i=0;i<8;i++){
      push(-40+1.38*i,belly-6+i*.4,-.3+.067*i);
      ink('M-6 -12 Q-5 -5 5 3',shade+'7a',.44);ink('M-5 -12 Q-4 -5 6 3',rim+'53',.59);
      pop()
    }
    for(let i=0;i<95;i++){
      const x=-61+101*rng(),y=-63+24*rng(),size=.38+1.17*rng();
      if(sin(x*.33+.34*cos(y*.25))+.028*(y+44)<.1)continue;
      push(x,y,.44*cos(y/5),size,size);
      oval(0,0,1.5,1.08,dark+'51');
      oval(.1,.04,.91,.75,lit+'8c');
      oval(-.1,-.26,.56,.27,rim+'8a');pop()
    }
    pores(-85,-78,140,69,5800,.52);
    ink(skin,'#f4dcad94',1.13);pop()
  }
  function tail(){
    const start=hunter?-44:-67,n=22;
    const outline=new Path2D(),under=new Path2D(),nodes=[];
    for(let i=0;i<=n;i++){
      const u=i/n,z=(1+effort*.7)*(u*8*sin(wave-u*2.61)-2*roll);
      const x=X(start-(100+start)*u,z);
      const y=(hunter?-52:-49)+bob+(hunter?21:15)*u*u*(3-2*u)+u*u*2.3*sin(2.45*t+seed);
      const radius=(hunter?11:13)*(1-u)**1.24+.48;
      nodes.push([x,y,radius]);outline.lineTo(x,y-radius);under.lineTo(x,y+radius*.32)
    }
    for(let i=n;i>=0;i--){
      const [x,y,r]=nodes[i];outline.lineTo(x,y+r);under.lineTo(x,y+r)
    }
    outline.closePath();
    paint(outline,down(-61,-33,rim,base,shade,dark),dark,.54);clip(outline);
    paint(under,'#21140e4a');
    for(let i=5;i<n;i+=3){
      const [x,y,r]=nodes[i];
      push(x,y,-.3,r*.54,r);
      paint('M-1 -1.5 L1 -1.5 Q1 .2 0 .5 Q-.2 -.4 -1 -.5Z',dark+'97');
      ink('M1 -1 Q1 0 .2 .2',rim+'a1',.16);pop()
    }
    pop()
  }
  function muscle(w,h,far){
    const p=new Path2D();
    p.moveTo(-w,0);p.bezierCurveTo(-w*1.23,10,-h,16,-h,22);
    p.bezierCurveTo(-h,22+h*1.32,h,22+h*1.32,h,22);
    p.bezierCurveTo(h,17,w*1.13,9,w,0);
    p.bezierCurveTo(w,-w*1.32,-w,-w*1.32,-w,0);
    const cols=far?[dark,shade,dark,'#191619']:[shade,base,lit,base,shade];
    paint(p,grad(-w,0,w,0,...cols),dark+'44',.37);clip(p);
    if(!far){
      glow(w*.31,6,w*.65,13,rim+'84',.14);
      glow(-w*.26,11,w*.62,12,dark+'89',-.17);
      push(0,0,.03,w/10,1);
      glow(-4,6,4,13,shade+'91',-.13);
      glow(3,2,4,15,rim+'8c',-.15);
      ink('M-6 -3 Q-1 3 -1.8 10 Q-2 13 2 19',dark+'53',.7);
      ink('M-5 -4 Q-.6 1 -.74 10 Q-.83 13 2.7 18',rim+'6a',.69);
      for(let i=0;i<4;i++){
        push(-2.3+.4*i,15+1.69*i,-.55+.124*i,.55+.08*i,1);
        crease('M-4 -.7 Q1 2 7 .34',.42);pop()
      }
      pop();
      pores(-w,-w,2*w,22+w+h,550,.51)
    }
    pop()
  }
  function bone(A,B,w,h,far){
    const dx=B[0]-A[0],dy=B[1]-A[1];
    push(...A,atan2(-dx,dy),1,hypot(dx,dy)/22);
    tissue('limb'+w+'-'+h+far,-18,-17,36,51,()=>{
      muscle(w,h,far);
      // Blend the proximal muscle into the shoulder or thigh.
      if(!far&&w>=10){
        c.globalCompositeOperation='destination-in';c.fillStyle=down(-w,w*.65,'#0000','#000b','#000');
        c.fillRect(-18,-17,36,51);c.globalCompositeOperation='source-over';
      }
    });pop()
  }
  function toes(far){
    paint('M-6 -1 Q-5 -10 2 -8 Q5 -7 7 -4 L11 -.5 L-4 0Z',down(-8,0,far?shade:lit,far?dark:base,dark));
    for(let i=0;i<5;i++){
      const toe=[9,12,13,11,7][i];
      push(.4*i,-2.52+.56*i,0,toe/12,1);
      ink('M-2 -2 Q4 -4 11 -1.5',dark,3.45);
      ink('M-2 -2.6 Q5 -4 11 -2.1',far?shade:base,2.56);
      if(!far){
        ink('M2 -3.35 Q5 -4 9 -3.3',lit,1.1);
        crease('M4 -4.4 Q3.4 -4.1 3.1 -2.73 M7.7 -4.2 Q6.97 -4 6.72 -2.4',.3);
        ink('M7.6 -3.37 Q8.12 -4 9.8 -3.19',rim+'ad',.47)
      }
      paint(hunter?'M9 -3.6 Q13 -3.2 14 0 L9 -1.8Z':'M9 -3.9 Q15 -3.6 14 -.3 L9 -.9Z',down(-4,0,'#bb9f7b','#664f40',dark),dark,.26);
      pop()
    }
  }
  function limb(front,far){
    // A foot sweeps back at the scene's speed until toe-off. Recover it on a
    // smooth arc, solving the outward elbow or knee in three dimensions.
    const side=far?-1:1,contact=hunter?.625:.684;
    const p=(cycle+(far?.5:0)+(front?.76:0))%1;
    const swing=max(0,(p-contact)/(1-contact));
    const travel=stride*(contact/2-p+swing*swing*(3-2*swing));
    const lift=((hunter?6:4)+effort*3)*sin(PI*swing)**2;
    const x=front?23:hunter?-40:-55;
    const sway=roll*(front?1:-1),depth=hunter?12:17;
    const root=[x+1.5*side*sway,(hunter?(front?-45:-48):-39)+bob+side*sway,side*depth+2*sway];
    const ankle=[x+(front?2:-6)+travel/C,-6-lift,side*(depth+(front?10:6)+lift*.42)];
    const v=ankle.map((n,i)=>n-root[i]),length=hypot(...v),unit=v.map(k=>k/length);
    const upper=hunter?(front?24:27):22,lower=hunter?25:23;
    const d=(length*length+upper*upper-lower*lower)/(2*length);
    const pole=[front?-1:1,-.22,side*(front?1.15:.74)];
    const dot=pole.reduce((s,q,i)=>s+q*unit[i],0),out=pole.map((q,i)=>q-dot*unit[i]);
    const r=sqrt(max(.25,upper*upper-d*d))/hypot(...out);
    const joint=root.map((q,i)=>q+d*unit[i]+r*out[i]);
    const project=([x,y,z])=>[X(x,z),y-.05*(depth-z)];
    const A=project(root),B=project(joint),D=[X(ankle[0],ankle[2]),ankle[1]-(far?1.85:0)];
    const w=hunter?(front?10:11):14,h=hunter?(front?7:6):8;
    push(D[0],D[1]+6,-.21*sin(tau*swing)*sin(PI*swing),.41+.59*C);
    tissue('foot'+far,-8,-12,27,14,()=>toes(far));pop();
    if(far)oval(A[0],A[1],w*.85,w*.73,shade);
    oval(B[0],B[1],h*.92,h*.98,far?dark:shade);
    bone(B,D,h,4,far);bone(A,B,w,h,far);
    if(!far){
      glow(A[0],A[1]-2,w*1.46,w*1.51,lit+'b3');
      glow(A[0]+w*.27,A[1]-4,w*.57,w*1.22,rim+'97',front?.29:-.53);
      glow(B[0],B[1],h*1.41,h*1.25,base+'ea');
      push(A[0],A[1],front?.51:-.45);
      ink('M-7 -8 Q-.4 -5 1 6',shade+'9c',.48);
      ink('M-6 -8 Q.9 -5 1.7 6',rim+'7f',.42);
      ink('M-8 -6 Q-4 -4 -2 2',shade+'75',.42);
      for(let j=0;j<17;j++)oval(w*.62*cos(7.3*j),w*.67*sin(3.57*j),.64,.38,j%2?lit+'ad':shade+'99',j*.5);
      pop()
    }
  }
  function skull(){
    const head=hunter?
      'M-11 1 Q-10 -16 -2 -18 Q5 -22 15 -19 Q19 -22 24 -18 Q29 -16 38 -16 Q48 -15 51 -10 Q53 -6 51 -1 Q46 1 40 1 Q37 4 31 2 Q26 .4 17 3 L5 7 Q-7 7 -11 1Z':
      'M-12 -1 Q-13 -15 -7 -20 Q0 -25 12 -21 Q23 -24 30 -16 Q40 -14 43 -4 L42 5 L31 6 Q27 9 21 6 Q13 5 7 8 Q-7 10 -12 -1Z';
    paint(head,down(-22,7,rim,lit,base,shade,dark),shade,.57);clip(head);
    glow(3,-13,14,12,lit+'bb');glow(6,-4,9,9,dark+'ed');
    glow(20,-11,10,10,dark+'de');glow(35,-8,7,10,rim+'b4',.31);
    glow(14,1,18,4.76,lit+'dc',-.28);
    paint('M-12 -16 Q-1 -6 12 -12 L21 -14 L36 -6 Q29 -7 21 -8 Q14 -9 9 -6 Q4 -1 -8 -4Z',dark+'87');
    for(let i=0;i<7;i++){
      push(i*1.28-9,-6+.66*sin(i),-.34);crease('M-2 -6 Q2 -.3 0 8',.36);pop()
    }
    crease('M2 2 Q7 -1 15 -2 Q24 -3 28 -7',.62);
    crease('M6 3 Q11 .4 17 0 Q23 -1 26 -4',.28);
    if(hunter){
      glow(42,-11,11,5,lit+'c8');
      glow(34,-6,4,11,rim+'a4',.27);
      crease('M26 -12 Q31 -8 37 -9 Q41 -8 40 0');
      crease('M32 -15 Q36 -12 45 -13',.32);
      ink('M19 2 Q26 0 32 1 Q37 3 40 .24 L51 -1',pale+'8a',1);
      for(let i=0;i<12;i++)oval(40+.9*i,-2-.48*(i%3),.27,.35,dark)
    }else{
      glow(27,-3,7,12,lit+'dc',-.17);
      glow(27,3,6,7,rim+'a7');
      crease('M20 5 Q26 0 22 -5');crease('M30 6 Q34 0 30 -7');
      ink('M-5 -19 Q1 -21 10 -18 M28 -15 Q33 -15 38 -10',rim+'c0',1.7)
    }
    // Relief over the zygomatic arch, the temporal muscles and the muzzle.
    glow(11,-3.9,13,2.55,rim+'93',-.31);
    glow(2,-13,7,8,lit+'ab',.47);
    ink('M-4 -17 Q1 -22 10 -16 M9 -15 Q11 -12 10 -8',rim+'9d',.57);
    ink('M7 -4 Q10 -5 13 -10 M10 -2 Q15 -2 19 -6',shade+'bd',.49);
    if(hunter){
      glow(33.7,-4.3,4.32,8.1,rim+'ac',.06);
      ink('M29 1 Q28 -6 32 -11 M37 -9 Q35 -4 38 0',shade+'9c',.52);
      ink('M29.5 0 Q29 -5 32 -10 M36 -9 Q34 -4 37 -.2',rim+'be',.37);
      ink('M38 -4 Q43 -3 50 -5 M40 -5 Q43 -4 44 -5',dark+'64',.43)
    }else{
      glow(25,-.3,4,7,lit+'92',-.32);
      ink('M22 1 Q28 -3 25 -10 M28 -11 Q32 -6 32 -.44',rim+'ae',.73)
    }
    for(let i=0;i<9;i++){
      push(13.2+i*1.04,-12+.32*sin(i),.22*i-.78);
      ink('M-.08 -2.8 Q-1 -4.2 -.78 -5.2',shade+'95',.28);pop()
    }
    pores(-11,-22,64,34,1770,.46);pop();
    if(!hunter){
      // Keratinous beak. The toothless margin hooks over the lower jaw.
      const beak='M31 -6 Q35 -10 38 -10 Q46 -4 44 10 Q43 14 41 13 Q38 6 30 5 Q33 -1 31 -6Z';
      paint(beak,grad(30,2,45,0,'#513929','#bb9063','#d8b47e','#74503c',dark),dark,.44);
      clip(beak);
      for(let i=0;i<21;i++){
        push(29+i*.74,-10+.62*cos(i));ink('M-1 -1 Q4 9 1 20',i%2?'#5a321e8b':'#fbe5b789',.2+.13*sin(i));pop()
      }
      pop()
    }
  }
  function tooth(far){
    const fang=hunter?
      'M-3 -2 Q-1 -4 3 -1 Q4.2 8 -2.9 16 Q-1 8 -3 -2Z':
      'M-3 -2 Q0 -3 3 -2 Q3 7 -4 15 Q-1 7 -3 -2Z';
    paint(fang,grad(-3,1,3,2,...(far?['#866747','#d4b784','#836145']:['#806347','#ead4a3','#fff4cd','#ae875f'])),'#4a3426',.35);
    clip(fang);
    ink('M.95 0 Q1 6 -1.53 10.35','#7b573966',.31);
    ink('M-1.25 -1 Q.12 8 -2.87 14.3','#fff8da99',.48);
    ink('M-1.95 -1 Q-.63 6 -2.58 14.28','#8e673b8a',.29);
    if(hunter)ink('M-2.71 -1 Q-1.1 7 -2.93 15.9','#684431a3',.23);
    else for(let j=0;j<7;j++){
      push(-j*.25,3+j*1.63,.15);ink('M-3 0 Q0 .71 3 -1','#83553272',.21);pop()
    }
    glow(.31,.12,5,5,shade+'ac');pop()
  }
  function lowerJaw(){
    const jaw=hunter?
      'M-6 1 Q3 -1 9 3 Q19 5 31 4 L46 2.5 Q51 2.5 50 5.7 Q47 9 42 9 Q24 10 15 13 Q4 15 -4 9Z':
      'M-5 1 Q11 7 26 6 L39 9 Q37 15 26 15 C13 20 -7 15 -5 1Z';
    paint(jaw,down(1,16,dark,shade,lit,pale,shade),dark,.5);clip(jaw);
    glow(13,9,12,5,dark+'8b');
    for(let j=0;j<6;j++){
      push(4+1.72*j,9,.3);crease('M-1 -5 Q1 1 -2 7',.35);pop()
    }
    pores(-5,2,58,16,399,.61);
    pop();
    if(hunter){
      paint('M7 2 Q27 -1 48 2 L48 4 Q23 7 7 4Z','#732e28');
      ink('M15 3 Q28 .72 40 2.17','#d68c7e',1.4);
      paint('M9 2 Q25 -.1 32 2 Q28 3 11 3Z','#a95853');
      ink('M12 2.65 Q22 1.6 28 2','#d4857a',.48);
      for(let j=0;j<4;j++){
        push(20.2+2.73*j,3);
        paint('M-1 .41 Q-.59 -1 -.67 -2.04 Q.54 -1.08 1 .25Z',pale,shade,.21);pop()
      }
      push(36,3.43);
      paint('M-1.41 .24 Q-1.76 -3.75 -1.02 -5.11 Q.72 -3.54 1.43 0Z',grad(-1,0,1,0,'#b39771',pale,'#ffe7c5'),shade,.24);pop()
      for(let i=0;i<4;i++){
        push(40+2*i,2.84);
        paint('M-1 0 Q-.12 -2.5 1 -3.2 L.74 0Z',pale,shade,.22);pop()
      }
    }else{
      paint('M28 8 Q35 10 40 6 Q40 13 31 15 Q26 12 28 8Z',down(6,15,dark,'#65513d','#d1a16e',shade));
      crease('M30 12 Q36 12 39 9',.38)
    }
  }
  function eye(){
    const lid=1-.94*max(0,1-19*Math.abs(sin(clock*.73+seed+.75)));
    glow(0,.2,7.1,6.1,'#24141abf');
    ink('M-5 -.5 Q-.5 -6.2 4.4 -1.1',rim+'d9',1.18);
    crease('M-5 .24 Q-.45 5.81 4.49 .43',.65);
    push(0,0,0,1,lid);
    oval(0,0,3.61,2.56,dark,-.13);
    oval(.3,.16,2.19,2.08,down(-2,2,'#47271e','#a85d2f','#e6ad54'));
    for(let k=0;k<23;k++){
      const r=k*tau/23;
      oval(.33+1.7*cos(r),.06+1.72*sin(r),.29,.087,k%2?'#f1ba5bab':'#5f291b95',r)
    }
    oval(.52,0,1.25,1.67,'#181113');
    oval(.84,-.88,.54,.42,'#fffae2');
    oval(-.42,-.37,.21,.15,'#ffdac5');pop()
  }
  const nod=.024*sin(wave*2)+.023*breathe;
  const tilt=hunter?.055+nod-.244*action:.04+nod*(1-action)+action*(.605+.015*sin(6.5*clock));
  const headX=hunter?47:54;
  const headY=hunter?-51-5*action+bob*.64:-43+5*action+bob*.63*(1-action);
  const headYaw=a+.055*roll+action*(hunter?.15*sin(clock*2):0);
  const hc=cos(headYaw),hs=sin(headYaw);
  function neck(){
    const bx=X(20,3),by=(hunter?-51:-46)+bob,tx=X(headX),ty=headY-4;
    const reach=tx-bx;
    const outline=new Path2D();
    outline.moveTo(bx,by-18);
    outline.bezierCurveTo(bx+reach*.64,by-20,tx-9,ty-14,tx+7,ty-15);
    outline.lineTo(tx+9,ty+13);
    outline.bezierCurveTo(tx-4,ty+21,bx+reach*.55,by+20,bx,by+22);
    outline.closePath();
    paint(outline,down(ty-16,ty+20,rim,lit,base,shade,pale,shade));clip(outline);
    for(let j=0;j<74;j++){
      const q=sin(j*8.187)*.53+.51;
      oval(bx+q*reach,by+(ty-by)*q+14*sin(j*4.75),.83,.54,j%3?rim+'53':dark+'59',.84)
    }
    for(let i=0;i<12;i++){
      const f=(i+.5)/12;
      push(bx+reach*f,by+(ty-by)*f,.43-.62*f+tilt*.64);
      crease('M0 -9 Q-2 -2 .4 6 Q1 9 -1 16',.38+.17*cos(i));pop()
    }
    glow(tx-2,ty+1,16,17,dark+'ab');pop()
  }
  function face(){
    push(X(headX),headY,tilt);
    const fangX=hunter?34:26,fangY=hunter?2:6;
    push(hc*fangX+7*hs,fangY-.21,0,.87,.92);tooth(true);pop();
    // The lower jaw pivots at the back of the skull. The herbivore also
    // slides its toothless cutting edge backwards during the closing stroke.
    const chew=sin(7.3*clock+seed);
    const gape=hunter?.012+.011*breathe+action*(.32+.09*chew):.008+action*(.026+.026*chew);
    push(0,0,0,hc,1);
    if(!hunter)paint('M16 2 L39 1 L39 9 L16 12Z','#311c1b');
    push(hunter?0:-action*1.7*(1-chew),hunter?-2.42*(1-action):0,gape);
    tissue('jaw',-8,-3,61,23,lowerJaw);pop();
    if(hunter){
      const cheek=new Path2D();
      cheek.moveTo(0,1);cheek.lineTo(18,1);cheek.lineTo(15,4+15*sin(gape));cheek.lineTo(-1,7);
      paint(cheek,grad(4,0,17,0,shade,'#7c3c33','#4c2020'));
      for(let j=0;j<10;j++){
        const incisor=j>=5;
        push((incisor?41:19)+j%5*(incisor?2.04:2.2),incisor?.02:2.04,-.065+.05*sin(j),.92,incisor?.95+.11*sin(j*1.57):.67+.11*j);
        paint(incisor?'M-1 -.8 L1 -1 Q1.3 2 -.5 3.7Z':'M-1 -.7 L.9 -1 L-.17 2.45Z',grad(-1,0,1,0,'#a28056',pale,'#fff0c9'),dark,.21);
        pop()
      }
    }
    pop();
    // Front rim of the nose comes into view when turning towards the viewer.
    if(hs>.001){
      push((hunter?51:43)*hc,-4,0,hs,1);
      c.globalAlpha*=min(1,hs*5);
      if(hunter){
        paint('M-5 -8 Q5 -8 7 -4 Q10 0 6 4 Q2 5 -6 4Z',down(-9,5,lit,base,shade,dark));
        ink('M-2 4 L6 3',rim,.49);
        oval(4.4,-3,1.7,1.2,dark)
      }else{
        paint('M-6 -5 Q5 -4 6 5 Q5 15 -5 17Z',grad(-3,0,6,0,shade,'#af8659','#4a3927'));
        ink('M0 -2 Q4 4 0 13','#e4bb8375',1.2)
      }
      pop()
    }
    push(hc*fangX-hs*6,fangY,0,.47+.53*hc,1);tooth(false);pop();
    push(0,0,0,hc,1);
    tissue('head',-15,-26,71,43,skull);
    glow(-6,-5,12,11,base+'bc');
    glow(-5,-11,11,6,lit+'8b');pop();
    push((hunter?19:17)*hc-hs*12,hunter?-11:-11.6,0,.38+.62*hc,1);
    eye();pop();
    push((hunter?46:35)*hc-hs*4,hunter?-7:-8,-.22,.42+.58*hc,1);
    glow(-.22,.2,4,3,dark+'b8');
    oval(0,0,2.02,1.31,'#211719');ink('M-2 1 Q0 2 2 .5',rim,.52);pop();
    if(hs<-.01){
      push(0,-6);c.globalAlpha*=min(1,-hs*1.2);
      glow(-3,-2,19,16,lit+'de');
      for(let j=0;j<5;j++){
        push(j*1.38-6,0,-.25);crease('M0 -6 Q3 2 0 9',.49);pop()
      }
      pop()
    }
    pop()
  }
  push();c.lineCap=c.lineJoin='round';
  limb(false,true);limb(true,true);
  tail();neck();
  push(X(-13,3),-54+bob,.021*S,sqrt(C*C+.122*S*S),1+.016*breathe);
  c.translate(13,54);
  tissue('body',-87,-81,142,75,torso);pop();
  limb(false,false);limb(true,false);face();
  pop()
};
})();
