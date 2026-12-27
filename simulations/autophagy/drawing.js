'use strict';
const $=id=>document.getElementById(id);
const PI=Math.PI, T=2*PI,{sin,cos,sqrt,abs,max,min,pow,hypot}=Math;
const clamp=x=>max(0,min(x,1)), mix=(a,b,f)=>a+(b-a)*f;
const ease=t=>t*t*(3-2*t), ramp=(t,a,b)=>ease(clamp((t-a)/(b-a)));
const rnd=n=>{let t=sin(852.635*n+7.42)*87374.457;return t-Math.floor(t)};
let c=$('scene').getContext('2d'), W,H,pix,small,background,px,base;
function grad(g,colors){colors.forEach((co,i)=>g.addColorStop(i/(colors.length-1),co));return g}
function lin(x,y,x1,y1,...colors){return grad(c.createLinearGradient(x,y,x1,y1),colors)}
function rad(x,y,r,...colors){return grad(c.createRadialGradient(x,y,0,x,y,r),colors)}
function fill(p,co){c.fillStyle=co;c.fill(p)}
function stroke(p,co,w){c.lineWidth=w;c.strokeStyle=co;c.stroke(p)}
function ring(x,y,r,a=0,b=T){let p=new Path2D;p.arc(x,y,r,a,b);return p}
function dot(x,y,r,co){c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=co;c.fill()}
function shade(x,y,r,co,ys=1){c.save();c.translate(x,y);c.scale(1,ys);dot(0,0,r,rad(0,0,r,co,'rgba(255,255,255,0)'));c.restore()}
function ball(x,y,r,cols){dot(x,y,r,rad(x-r*.33,y-r*.45,r*1.47,...cols))}
function makeLayer(w,h,scale,fn){
 const canvas=document.createElement('canvas');canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
 const old=c;c=canvas.getContext('2d');c.lineCap=c.lineJoin='round';c.scale(scale,scale);fn();c=old;return canvas
}
function sprite(w,h,r,fn){return makeLayer(w,h,r,()=>{c.translate(w/2,h/2);fn()})}
function stamp(img,x,y,w,h,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.drawImage(img,-w/2,-h/2,w,h);c.restore()}
function field(){
 const b=makeLayer(W,H,pix,()=>{
  c.fillStyle=lin(10,0,W*.45,H*1.7,'#e0f3fa','#ecf9ff','#d0eaf7');c.fillRect(0,0,W,H);
  shade(W*.465,H*.35,W*.55,'#ffffffdf');
  for(let j=0;j<18;j++)shade(rnd(40+j)*W,rnd(200+j)*H,44+rnd(j)*160,j%2?'#88d8ef34':'#fff9');
  // Out-of-focus folds at the edge of the field of view.
  for(let side=0;side<2;side++){
   c.save();c.translate(side?W+14:-20,side?-17:H+3);c.rotate(side?PI:0);
   c.scale(small?.64:1,small?.83:1);
   for(let i=0;i<5;i++){
    const p=new Path2D();p.moveTo(-64,-282+29*i);p.bezierCurveTo(65-24*i,-231+18*i,20-12*i,-132+26*i,115-16*i,-89+36*i);p.bezierCurveTo(181-15*i,-57+29*i,220-18*i,-87+31*i,268,-44+31*i);p.bezierCurveTo(315,2+31*i,348,60+31*i,397,68+31*i);
    stroke(p,'#75b2ca24',25);stroke(p,'#63abc92b',21);stroke(p,'#b7ddea',16);stroke(p,'#8fc6e1',6);
    c.save();c.translate(0,-6);stroke(p,'#f3ffffbb',5);c.restore()
   }
   c.restore()
  }
  for(let i=0;i<520;i++){
    const x=rnd(1000+i)*W,y=rnd(1800+i)*H,r=1+pow(rnd(i+99),4)*11;
    c.globalAlpha=(.12+.24*rnd(i+30))*(.52+abs(x/W-.5));ball(x,y,r,['#ffffff','#d2f3ff','#75b5cf','#b8e7f8']);
  }
 });
 return makeLayer(W,H,pix,()=>{
  c.save();c.filter='blur('+max(3,3.8*pix)+'px)';c.drawImage(b,-10,-10,W+20,H+20);c.restore();
  c.fillStyle='rgba(246,252,255,.31)';c.fillRect(0,0,W,H);
  for(let i=0;i<W*.97;i++){
   const x=rnd(i+4)*W,y=rnd(i+9123)*H,r=.45+pow(rnd(i+830),3)*2.7;
   c.globalAlpha=.12+(.21*rnd(i+695));dot(x,y,r,i%2?'#fff':'#94cadd');
  }
  c.globalAlpha=1;
  for(let i=0;i<52;i++){
   let x=rnd(i+929)*W,y=rnd(i+750)*H,r=3+12*pow(rnd(i+155),2);
   c.globalAlpha=.13+rnd(8+i)*.27;ball(x,y,r,['#fff','#faffff9c','#abd7e669','#98caddcc']);stroke(ring(x,y,r*.92,3.7,4.55),'#fff',r*.17)
  }
 })
}
function motes(t){
 c.save();for(let i=0;i<62;i++){
  const x=rnd(i+422)*W+8*sin(.29*t+i*4),y=rnd(i+681)*H+6*cos(t*.35+4*i),r=1.6+rnd(i+738)*3;
  c.globalAlpha=.14+rnd(i+143)*.2;
  stamp(dust,x,y,r*3.1,r*2.3,i*62+.05*t)
 }c.restore()
}
const dust=sprite(25,20,2,()=>{
 for(const [x,y,r] of [[-4,-2,6.4],[4,1,5],[-1,4,5]])ball(x,y,r,['#fff','#9acee1','#628ebc'])
});
const orange=['#fff7c7','#ffba39','#f58322','#b94811'];
const purple=['#fff4ff','#cf9dfe','#9454d3','#52209a'];
const garnet=['#ffe0bb','#ff9672','#ed533a','#ab311d'];
const enzyme=sprite(36,36,3,()=>{
 let p=new Path2D('M-2 -4 Q-1 -15 6 -12 C14 -10 15 -1 10 4 C8 8 9 11 3 13 Q-4 16 -7 10 C-16 12 -18 -3 -11 -7 Q-7 -10 -2 -4Z');
 fill(p,rad(-4,-6,22,'#eacaff','#a86ce8','#7430b7','#4e1898'));
 stroke(p,'#6120a2',.85);
 for(let [x,y,r] of [[-8.4,1,6.5],[2,7,6],[7,-5,6.5]]){
  ball(x,y,r,['#f6d5ff','#c68bfc','#9040cc','#7423ac44'])
 }
});
const amino=sprite(22,22,3,()=>{ball(0,0,8.1,orange);stroke(ring(0,0,8.1),'#b14f00',.8);dot(-2.6,-3,1.55,'#fff7ca')});
const mito=sprite(234,156,3,()=>paintMito(c,1));
const healthy=sprite(234,156,3,()=>paintMito(c,0));
// Keep only the most recent in-between frame when scrubbing the timeline.
let damageStep=-1,swollen;
function mitochondrion(t){
 const k=Math.round(120*ramp(t,.6,3.8));
 if(k===0)return healthy;
 if(k===120)return mito;
 if(k!==damageStep){
  swollen=sprite(234,156,2.5,()=>paintMito(c,k/120));damageStep=k
 }
 return swollen
}
const coil=sprite(92,92,3,()=>{
 const pts=[], n=50;
 for(let i=0;i<n;i++){
  let u=i/n*T;pts.push([26*sin(2*u+.1)+6*cos(7*u+.6),23*sin(3*u)+8*sin(6*u+.4),sin(5*u+.7)+cos(2*u)])
 }
 let p=new Path2D();for(let [x,y]of pts)p.lineTo(x,y);stroke(p,'#b44620',12);
 pts.sort((a,b)=>a[2]-b[2]);for(let [x,y,z]of pts)ball(x,y,7.6,z<0?garnet:orange)
});
const clusters=[[-54,19,.95,-.34],[0,-32,1.12,.52],[55,-10,.96,.42],[-58,-37,.62,1.35],[14,26,1.12,.15],[71,35,.61,-.41]];
function proteinMass(t){
 for(let i=0;i<clusters.length;i++){
  let [x,y,s,a]=clusters[i];stamp(coil,x+2*sin(t*1.3+i),y+3*cos(t*1.1+i),92*s,92*s,a+.08*sin(t+i))
 }
}
const teal=['#087484','#15b1b0','#36dbce','#099e9e','#006d80'];
const iris=['#6536b3','#9965e1','#c398fc','#8652d4','#552a99'];
function gloss(path,x,y,r,palette,th=10){
 const g=lin(x-r*.6,y-r,x+r*.4,y+r,...palette);
 c.save();c.translate(0,2);stroke(path,'#00557d20',th+4.8);c.restore();
 stroke(path,g,th+1);stroke(path,'#011f3942',th+.4);
 stroke(path,g,th-2.7);stroke(path,'#ffffff5c',th*.51);
 c.save();c.translate(-.85,-1.45);stroke(path,'#eaffffa6',1.9);c.restore()
}
function grain(x,y,r,a,b,offset=0){
 let N=Math.round(T*r/5.45),step=T/N;
 c.save();c.translate(x,y);
 c.beginPath();
 for(let i=0;i<N;i++){let theta=a+i*step+offset;if(theta>b)break;
  for(let s of [-1,1]){
   let h=r+3.02*s,m=h*cos(theta),n=h*sin(theta);c.moveTo(m+1.19,n);c.arc(m,n,1.19,0,T)
  }
 }c.fillStyle='#ffffffa1';c.fill();c.restore()
}
function glass(path,x,y,r,lav){
 c.save();c.clip(path);const opacity=c.globalAlpha;
 const g=c.createRadialGradient(x-.09*r,y-.1*r,r*.14,x,y,r);
 g.addColorStop(0,lav?'#fbf2ff':'#f5feff');
 g.addColorStop(.54,lav?'#e5d5ff':'#d9f7fb');
 g.addColorStop(.83,lav?'#d2b6fa':'#abeae9');
 g.addColorStop(1,lav?'#a07fea':'#63cecf');fill(path,g);
 c.globalAlpha=opacity*.4;
 for(let i=0;i<145;i++){let a=i*2.39996,d=sqrt(rnd(i+24))*r;
   dot(x+d*cos(a),y+d*sin(a),.45+rnd(432+i)*1.6,i%3?'#ffffff':(lav?'#9663c3':'#37b9bb'))
 }
 c.globalAlpha=opacity;stroke(ring(x+.02*r,y+.02*r,r*.95,3.45,4.72),'#ffffff87',r*.035);
 stroke(ring(x+.02*r,y+.02*r,r*.89,3.65,4.17),'#ffffff7a',r*.021);
 c.restore()
}
function shell(x,y,r,lav){
 const p=ring(x,y,r);
 c.save();c.shadowBlur=21*pix;c.shadowOffsetY=8*pix;c.shadowColor=lav?'#7d48ba40':'#00557639';fill(p,lav?'#dfcdff':'#b1efed');c.restore();
 glass(p,x,y,r,lav);gloss(p,x,y,r,lav?iris:teal,10);grain(x,y,r,0,T)
}
function inward(x,y,r){
 const p=ring(x,y,r);glass(p,x,y,r,false);gloss(p,x,y,r,teal,10);grain(x,y,r,0,T)
}
// A section through a flattened sac bent into a cup. In the plane of the
// section the two sheets are continuous at both lips. The elliptical opening
// connects these two lips in depth, behind and in front of the cargo.
function bowl(x,y,R,I,u,front){
 const tilt=-.42,mid=(R+I)*.5;
 u=clamp(u);
 const bend=ramp(u,0,.32),join=ramp(u,.958,1),seal=ramp(u,.94,.982);
 // Arc length grows even during the early nearly planar stage.
 const r=mid*(2.25-1.25*bend),h=r-mid;
 const delta=(R-I)*.5*(.48+.52*bend),th=7+3*bend;
 const alpha=mix(28,PI*mid,u)/r,a=PI-alpha,b=PI+alpha;
 const ex=h-r*cos(alpha),ey=r*sin(alpha);
 const depth=min(.445*ey,.77*r*(1-abs(cos(alpha)))+3);
 const onEdge=PI+.385*ramp(u,.032,.235);
 const marker=[x+h*cos(tilt)+r*cos(tilt+onEdge),y+h*sin(tilt)+r*sin(tilt+onEdge)];
 if(u>=1){
  if(!front){shell(x,y,R,false);inward(x,y,I,0)}
  return marker
 }
 c.save();c.translate(x,y);c.rotate(tilt);
 const wall=new Path2D(),lip=new Path2D();
 // The rear wall is visible through the open rim. Only the thin translucent
 // front of the bowl overlays the cargo, leaving the section legible.
 const start=front ? PI/2 : -PI/2;
 wall.arc(h,0,r,a,b);
 wall.ellipse(ex,0,depth,ey,0,-PI/2,front?-PI*1.5:PI/2,front);
 wall.closePath();
 lip.ellipse(ex,0,depth,ey,0,start,start+PI);
 const depthCue=ramp(u,.055,.265)*(1-ramp(u,.805,.955));
 if(!front){
  const shade=rad(4,-15,mid*1.16,'#f5feff','#dffafb','#c0f1f1','#89ddde','#179da9');
  fill(wall,shade);
  c.save();c.clip(wall);
  fill(wall,lin(ex-depth,-max(ey,68),ex+depth,max(ey,68),'#55c5cb42','#ffffff40','#65c6cf26','#117d9526'));
  for(let i=0;i<72;i++){
   const t=i*2.39996,d=sqrt(rnd(i+24))*I;
   dot(d*cos(t),d*sin(t),.45+rnd(i+432)*1.4,i%3?'#ffffff81':'#37b9bb64')
  }
  c.restore()
 }else{
  c.globalAlpha*=depthCue;
  fill(wall,rad(-10,-14,mid,'#ffffff04','#acfff70e','#80eeec17','#2cc6c442','#0c99a56b'));
  c.save();c.clip(wall);
  stroke(ring(4,0,I-8,3.62,4.89),'#ffffff9e',4.3);
  stroke(ring(4,0,I-14,3.72,4.26),'#ffffff6b',2.3);
  c.restore()
 }
 c.save();
 c.globalAlpha*=front ? .76 : .89*depthCue;
 const w=front?13:10;
 stroke(lip,lin(0,-ey,0,ey,'#00888e',front?'#187f899a':'#2eafb68c','#006278'),w+2);
 stroke(lip,lin(0,-ey,0,ey,'#78f2e0',front?'#85e7e0a1':'#abf7f697','#44beb7'),w-2);
 c.translate(-1,-1.3);stroke(lip,front?'#ffffffa4':'#ffffff90',2.8);
 c.restore();
 if(!front){
  // The two capped ends constrict at contact. Only the short bridge across
  // the cross-section vanishes, preserving both concentric membranes.
  const section=new Path2D();
  section.arc(h,0,r+delta,a,b);
  const d=max(.001,min(delta,ey*.76));
  section.ellipse(ex,-ey,delta,d,b,0,PI);
  section.arc(h,0,r-delta,b,a,true);
  section.ellipse(ex,ey,delta,d,a,PI,T);
  section.closePath();
  c.save();c.shadowColor='#04798542';c.shadowOffsetY=7*pix;c.shadowBlur=14*pix;
  fill(section,lin(0,-R,0,R,'#acf7f1','#62d7d4','#7ee3dc','#5ac6c8'));c.restore();
  gloss(section,0,0,R,teal,th);
  grain(h,0,r+delta,a,b);grain(h,0,r-delta,a,b);
  c.save();c.globalAlpha*=1-seal;
  dot(ex-1,-ey-2,1.9,'#ffffffc7');
  dot(ex-1,ey-2,1.9,'#ffffffc7');c.restore();
  if(join>0){
   // Close the narrow bridge where the two rims have met and blend into
   // the exact two independent membrane profiles used by the next phase.
   const size=2*(R+30),scale=min(3,Math.ceil(pix*2)/2);
   if(!bowl.closed || bowl.closed.r!==R || bowl.closed.i!==I || bowl.closed.scale!==scale){
    bowl.closed={r:R,i:I,scale,img:sprite(size,size,scale,()=>{
     shell(0,0,R,false);inward(0,0,I,0)
    })}
   }
   c.rotate(-tilt);c.globalAlpha*=join;
   stamp(bowl.closed.img,0,0,size,size)
  }
 }
 c.restore();
 return marker
}

// Two tangent circular profiles meet at a small pore. The two rounded lips
// are tangent to both profiles. Only after the aperture widens do we round up.
function poreGeometry(R,L,t){
 const u=ramp(t,17.5,21.75),q=ramp(t,21.75,24.85);
 const gap=64*u,lip=.01+20*u,h=gap+lip;
 const at=sqrt((R+lip)**2-h*h),right=sqrt((L+lip)**2-h*h);
 return {gap,lip,h,at,d:at+right,a:Math.atan2(h,at),b:Math.atan2(h,right),q,u}
}
function merged(x,y,R,L,t){
 const {gap,lip,h,at,d,a,b,q,u}=poreGeometry(R,L,t);
 const half=[],p=new Path2D();
 function segment(cx,cy,r,from,to,end1,end2,count){
  for(let i=0;i<=count;i++){
   const f=i/count,theta=mix(from,to,f),dest=mix(end1,end2,f);
   half.push([mix(cx+r*cos(theta),185*cos(dest),q),mix(cy+r*sin(theta),185*sin(dest),q)])
  }
 }
 segment(0,0,R,PI,T-a,PI,T-1.06,110);
 segment(at,-h,lip,PI-a,b,T-1.06,T-.88,22);
 segment(d,0,L,PI+b,T,T-.88,T,78);
 for(let [xx,yy] of half)p.lineTo(x+xx,y+yy);
 for(let i=half.length-1;i>=0;i--)p.lineTo(x+half[i][0],y-half[i][1]);
 p.closePath();
 c.save();c.shadowColor='#3c5f9844';c.shadowBlur=17*pix;c.shadowOffsetY=6*pix;fill(p,'#d8e5ff');c.restore();
 const edge=mix(x+at,x-315,q),span=6+u*105+q*42;
 c.save();c.clip(p);
 fill(p,lin(edge-span,y,edge+span,y,'#87dedc','#ceecff','#d6b5fb'));
 if(q<.52){
  c.save();c.globalAlpha=1-ramp(q,0,.52);
  glass(ring(x,y,R),x,y,R,false);glass(ring(x+d,y,L),x+d,y,L,true);c.restore()
 }
 fill(p,rad(x-40,y-46,245,'#ffffff9e','#fff4','#a07cdd33'));
 // Blend the lysosomal contents across the throat without leaving an internal border.
 if(q<.52){
  c.save();c.globalAlpha=ramp(u,0,.16)*(1-ramp(q,0,.52));
  fill(p,rad(x+at,y,1.62*(gap+lip),'#dfebff','#d9e6ff99','#cfdeff00'));c.restore()
 }
 if(q>0){
  const path=ring(x,y,185);
  c.save();c.globalAlpha=q;glass(path,x,y,185,true);c.restore()
 }
 c.restore();
 const g=lin(edge-span,y,edge+span,y,'#068e99','#52bcd5','#7542bd');
 stroke(p,g,11.2);stroke(p,'#e3ffff72',7.8);
 c.save();c.translate(-1,-1.5);stroke(p,'#fafcffbd',2.3);c.restore();
 c.save();
 c.beginPath();
 for(let i=0;i<half.length;i++){
  const [xx,yy]=half[i],[xa,ya]=half[max(0,i-1)],[xb,yb]=half[min(i+1,half.length-1)];
  if(i&&i<half.length-1&&hypot(xb-xa,yb-ya)<1)continue;
  const dir=Math.atan2(yb-ya,xb-xa);
  for(let side of [-1,1])for(let side2 of [-3,3]){
   let tx=x+xx+side2*sin(dir),ty=y+side*(yy-side2*cos(dir));
   c.moveTo(tx+1,ty);c.arc(tx,ty,1,0,T)
  }
 }
 c.fillStyle='#ffffff85';c.fill();c.restore();
 if(q>.52){c.save();c.globalAlpha=ramp(q,.52,1);gloss(p,x,y,185,iris);c.restore()}
 return [x+mix(at,105,q),y-mix(gap,152,q)]
}
