'use strict';
let mode=0,time=0,playing=false,rate=1,show=true;
// Reuse the intact membranes. Gradients, highlights and individual lipids
// need to be drawn only once at each display density.
let atlas={};
function cacheMembrane(key,x,y,r,paint){
 let size=2*(r+33);
 atlas[key]??=sprite(size,size,min(3,Math.ceil(pix*2)/2),paint);
 stamp(atlas[key],x,y,size,size)
}
const material=sprite(234,172,3,()=>proteinMass(21.9));
function resizeScene(){
 const box=$('tank').getBoundingClientRect(),dpr=min(2.5,window.devicePixelRatio||1),node=$('scene');
 if(!box.width||!box.height)return;
 small=box.width<680||box.width/box.height<1.53;
 base=small?min(box.width/640,box.height/535):min(box.width/856,box.height/452);
 W=box.width/base;H=box.height/base;
 px=1/base;pix=min(4,base*dpr);
 node.width=Math.round(W*pix);node.height=Math.round(H*pix);
 c=node.getContext('2d');c.setTransform(pix,0,0,pix,0,0);c.lineCap=c.lineJoin='round';
 atlas={};background=field();drawScene()
}
// Divide the illustrated organelle into irregular, adjoining regions. Progressively
// remove them where hydrolysis is taking place, with the same result when seeking.
function fragments(){
 const pts=Array.from({length:49},(_,i)=>[i%7*34-103+rnd(i)*21-10,Math.floor(i/7)*24-72+rnd(72+i)*21-10]);
 return pts.map(([x,y],i)=>{
  let v=[[-124,-93],[124,-93],[124,93],[-124,93]];
  pts.forEach(([u,w],j)=>{
   if(j===i)return;
   const side=([a,b])=>(a-x)**2+(b-y)**2-(a-u)**2-(b-w)**2;
   let out=[];
   v.forEach((a,k)=>{
    const b=v[(k+1)%v.length],f=side(a),g=side(b);
    if(f<=0)out.push(a);
    if((f<0&&g>0)||(g<0&&f>0))out.push([mix(a[0],b[0],f/(f-g)),mix(a[1],b[1],f/(f-g))])
   });
   v=out
  });
  let path=new Path2D();v.forEach(([a,b])=>path.lineTo(a,b));path.closePath();
  return {path,x,y,start:22.05+rnd(190+i)*1.55+1.35*(1-min(1,hypot(x,y)/95))}
 })
}
const pieces=fragments();
function cargo(x,y,t){
 if(t>26.6)return;
 c.save();c.translate(x,y);c.rotate(mode?0:-.335+.04*sin(t*.55));
 c.translate(1.2*sin(t*1.4),2.3*sin(t*.78));
 if(t<22){
  c.save();c.shadowColor='#83350726';c.shadowOffsetY=4*pix;c.shadowBlur=4*pix;c.globalAlpha=1-ramp(t,21,22);
  if(!mode)stamp(mito,0,0,226,134);else proteinMass(t);c.restore();
  if(t>21){c.save();c.globalAlpha=ramp(t,21,22);if(!mode)stamp(mito,0,0,226,134);else proteinMass(t);c.restore()}
 }else{
  for(let i=0;i<pieces.length;i++){
   let {x:a,y:b,path,start}=pieces[i];
   const s=ramp(t,start,start+1.61);if(s>.995)continue;
   c.save();c.translate(a+s*(a*.17+9*cos(i)),b+s*(b*.22+10*sin(i)));c.rotate(.32*s*sin(7*i));c.scale(1-.93*s,1-.93*s);c.translate(-a,-b);c.clip(path);c.globalAlpha=1-s*s;
   if(mode)stamp(material,0,0,234,172);else stamp(mito,0,0,226,134);c.restore()
  }
 }
 c.restore()
}
function pin(txt,tx,ty,x,y,color='#285065',align='center',size=1){
 if(!show)return;
 c.save();
 const fs=(small?max(21,min(26,13.5*px)):max(17,min(21,16.5*px)))*size;
 c.font='bold '+fs+'px -apple-system,BlinkMacSystemFont,"Hiragino Sans","Yu Gothic UI","Noto Sans CJK JP",Meiryo,sans-serif';
 c.textBaseline='middle';c.textAlign='center';
 let len=c.measureText(txt).width;
 let center=align==='right'?tx-len/2:align==='left'?tx+len/2:tx;
 center=min(W-len/2-13*px,max(len/2+13*px,center));
 let Y=ty, diff=center-x;
 let tipX=center,tipY=Y;
 const p=new Path2D();p.moveTo(x,y);
 const sign=diff>0?1:-1;
 if(abs(diff)>len/2+26&&abs(y-Y)<100){
    tipX=center-sign*(len/2+11);
    p.lineTo(tipX-sign*min(abs(tipX-x)*.45,45),tipY);p.lineTo(tipX,tipY);
 }else{
   tipX=center+max(-len*.37,min(len*.37,-diff));
   tipY+=Math.sign(y-Y)*fs*.92;
   if(abs(diff)>len*.35+14&&abs(y-Y)>55){
    p.lineTo(tipX,mix(tipY,y,.34))
   }p.lineTo(tipX,tipY)
 }
 const sw=small?2.1:1.52;
 stroke(p,'#ffffffbc',sw+2.4);stroke(p,color,sw);
 dot(x,y,sw*2.45+1.65,'white');dot(x,y,sw*2.45,color);
 c.strokeStyle='#f2fbfff2';c.lineWidth=fs*.33;c.strokeText(txt,center,Y);
 c.fillStyle=color;c.fillText(txt,center,Y);c.restore()
}
function enzymePosition(i,t,x,y,ly,lyY,L,u,C,B){
 let a=i*2.39996+1.1+.14*sin(1.12*t+.5*i);
 let d=i===0?0:(L-17)*sqrt(i/16),xx=ly+d*cos(a)+2.4*sin(1.6*t+4*i),yy=lyY+d*sin(a)+2.6*cos(1.25*t+i);
 if(u>0){
  // Enzymes stay in the lumen outside the intact internal membrane.
  const slots=[.5,-2.5,-1.5,4.5,-5.5,2.5,6.5,-4.5,5.5,-6.5,1.5,7.5,-7.5,3.5,-3.5,-.5];
  const phi=slots[i]/8*PI;
  let finalAngle=phi*ramp(t,13.48,19.7)+.03*sin(1.3*t+i);
  const cx=mix(x,C,u),sep=(161+L)*(1-.73*u);
  let ax=sep+d*cos(a)+2.4*sin(1.6*t+4*i),ay=d*sin(a)+2.6*cos(1.25*t+i);
  const spread=ramp(t,13.15+.14*(7.5-abs(slots[i])),16.5+.15*(7.5-abs(slots[i])));
  const ang=mix(Math.atan2(ay,ax),finalAngle,spread);
  const cap=148+u*20,dr=156+5*sin(i+t);
  const limit=abs(ang)<.54&&sep*abs(sin(ang))<75?max(cap,sep*cos(ang)+sqrt(max(0,75*75-(sep*sin(ang))**2))):cap;
  const dist=min(limit,max(148,mix(hypot(ax,ay),dr,spread)));
  xx=cx+dist*cos(ang);yy=y+dist*sin(ang);
  const follow=ramp(t,18.95+i%3*.2,20.3);
  let r1=144+3*cos(3*t+i);
  xx=mix(xx,C+r1*cos(finalAngle),follow);yy=mix(yy,y+r1*sin(finalAngle),follow);
  const dive=ramp(t,20.96+rnd(i)*.65,22.7+rnd(20+i)*.42);
  let newA=finalAngle+.23*sin(1.75*t+i);
  xx=mix(xx,C+(92+9*sin(i+2*t))*cos(newA),dive);yy=mix(yy,y+(58+10*sin(i+2*t))*sin(newA),dive);
  let wander=ramp(t,23.45,26.75),an=phi+i*.4+.21*(t-24);
  let radius=(B-27)*(.54+.36*sin(i*4.5+t*.65));
  xx=mix(xx,C+radius*cos(an),wander);yy=mix(yy,y+radius*sin(an),wander)
 }
 return [xx,yy]
}
function gate(x,y,r,a,t){
 let f=ramp(t,25.8,27.15);if(f<=0)return;
 c.save();c.translate(x,y);c.rotate(a);c.translate(r,0);c.globalAlpha=f;
 for(let s of [-1,1]){
  c.save();c.scale(1,s);
  let w=7.7+1.6*sin(t*5.3);
  c.translate(0,w);
  const p=new Path2D('M-18 2Q-22 14 -9 14L7 13Q18 16 18 5C17 -6 10 1 2 1Q-9 -3 -18 2Z');
  fill(p,lin(-4,-2,0,15,'#044888','#3a9de0','#8adcea','#0865b0'));stroke(p,'#0e5a90',1.4);c.restore()
 }c.restore()
}
function peptide(j,t){
 const fold=ramp(t,34.32,35.96),a=j*1.09;
 // A short section of the polypeptide leaves the large subunit and folds.
 return [mix(-8+sin(j*.67)*19+j*2.7,12+19*sin(a)+8*cos(2.1*a),fold),
   mix(-40-j*8+5*cos(1.3+j*.79),-111+16*cos(a)+12*sin(a*.52),fold)]
}
function ribosome(x,y,t){
 let vis=ramp(t,27,28.45);if(vis===0)return;
 c.save();c.globalAlpha=vis;c.translate(x+25*(1-vis),y);
 const rna=new Path2D('M-107 24Q-72 36 -40 27T33 25Q71 27 93 13');
 stroke(rna,'#145b95',5);stroke(rna,'#6bc2e3',2);
 for(let i=-10;i<9;i++){
  let xx=i*10+1,yy=25-4*sin(xx*.05)-max(0,xx-66)*.6;
  const p=new Path2D();p.moveTo(xx,yy);p.lineTo(xx-1.3,yy-7);stroke(p,'#348bc1',2.7)
 }
 const bottom=new Path2D('M-48 30Q-34 19 -12 25Q-2 29 17 25C48 16 54 33 39 44Q33 59 9 57Q-2 69 -22 55C-39 60 -57 41 -48 30Z');
 fill(bottom,rad(-19,34,62,'#efffff','#80e2d9','#1b9caa','#075678'));stroke(bottom,'#126687',1.5);
 const top=new Path2D('M-50 20C-73 12 -64 -19 -47 -22C-46 -51 -10 -64 8 -48Q38 -50 42 -21C68 -8 68 21 39 23Q21 26 4 17C-12 10 -18 28 -50 20Z');
 fill(top,rad(-23,-33,90,'#c4f6f4','#59cac5','#158fa0','#075175'));stroke(top,'#006286',1.5);
 for(let [a,b,r] of [[-21,-22,22],[15,-13,20],[-43,1,15],[38,4,12]]){
   c.save();c.globalAlpha*=.45;ball(a,b,r,['#d8ffff','#56c6c0','#146b9c11']);c.restore()
 }
 const n=12*ramp(t,29.72,34.38);
 let pts=[];
 for(let i=0;i<=Math.ceil(n);i++){
   let j=min(i,n);
   if(n>0)pts.push(peptide(j,t))
 }
 if(pts.length>1){
  const chain=new Path2D();pts.forEach(([a,b])=>chain.lineTo(a,b));stroke(chain,'#b85124',6);
 }
 pts.forEach(([a,b],i)=>stamp(amino,a,b,18,18));c.restore()
}
function products(t,x,y,r,rx,ry){
 if(t<22.35)return null;
 let target=null;
 for(let i=0;i<38;i++){
  let a=i*2.39996+.21*sin(t*1.11+i);
  let f=ramp(t,22.37+rnd(45+i)*2.93,23.95+rnd(45+i)*2.93);
  if(f<=0)continue;
  let d=(r-28)*(.28+.66*sqrt(rnd(i+127)))+9*cos(i*.56+t);
  let xx=x+mix(71,d,f)*cos(a),yy=y+mix(43,d,f)*sin(a);
  if(i<23){
   const gateA=[0,-.61,.63][i%3],start=26.9+i*.197;
   let p=ramp(t,start,start+1.18),q=ramp(t,start+1.18,start+1.83),k=ramp(t,start+1.83,start+3.64);
   const outX=x+(r+21)*cos(gateA),outY=y+(r+21)*sin(gateA);
   xx=mix(xx,x+(r-21)*cos(gateA),p);yy=mix(yy,y+(r-21)*sin(gateA),p);
   xx=mix(xx,outX,q);yy=mix(yy,outY,q);
   let enter=(i%3===0||i%3===1)&&i<=18;
   const drift=ramp(t,start+3.3,start+4.2);
   const ex=rx-99+(i%3===2?42*sin(i*1.21):24*cos(i*1.2))+drift*9*sin(1.3*t+i);
   const ey=ry+(i%3===2?90+24*cos(i*2.4):-47-25*cos(i*3.2))+drift*7*cos(1.7*t+i);
   xx=mix(xx,enter?rx-40:ex,k);
   yy=mix(yy,enter?ry+7:ey,k)+sin(k*PI)*12*sin(i*41+t*2);
   if(enter)f*=1-ramp(k,.85,1);
   if(i===2&&t>29)target=[xx,yy]
  }
  if(f<.015)continue;
  if(i===35&&t<=29)target=[xx,yy];
  stamp(amino,xx,yy,21*f,21*f)
 }
 return target
}
function drawScene(){
 if(!background)return;
 const t=time,w=min(W,1400),m=small;
 c.drawImage(background,0,0,W,H);motes(t);
 const R=161,I=135,L=88,B=185;
 const y=H*.5+(m?18:10),init=W/2-(m?107:.108*w);
 const contact=W/2-(m?89:74),startL=W/2+(m?171:.206*w);
 const approach=ramp(t,8.25,12.75),fusion=ramp(t,12.85,17.7),after=ramp(t,17.7,19.65);
 const x=mix(init+3.3*sin(t*.98),contact,approach),ly=mix(startL+3*sin(t*.92),contact+R+L,approach);
 const lyY=mix(y+5+6*cos(t*.79),y,approach);
 const recycle=ramp(t,25.8,28.5);
 const C=mix(mix(contact+42,W*.5,after),W/2-(m?115:w*.17),recycle);
 const cx=mix(x,C,fusion);
 const r=mix(B,m?163:172,recycle);
 const rib=W/2+(m?175:w*.221),ry=y+32;
 let f=.55+.45*ramp(t,-.2,7.15);
 const sealed=f>.972;
 if(fusion===0){
   if(!sealed)cup(x,y,R,I,f);else cacheMembrane("outer",x,y,R,()=>shell(0,0,R,false));
   cacheMembrane("lyso",ly,lyY,L,()=>shell(0,0,L,true));
 }else if(fusion<1)merged(x,y,R,L,fusion,C,r);
 else cacheMembrane("fused",C,y,r,()=>shell(0,0,r,true));
 if(sealed&&t<=19.45)cacheMembrane("inner",cx,y,I,()=>inward(0,0,I,t));else if(t>19.45&&t<22.35)inward(cx,y,I,t);
 cargo(cx,y,t);
 let focus;
 for(let i=0;i<16;i++){
  let [a,b]=enzymePosition(i,t,x,y,ly,lyY,L,fusion,C,r);
  let size=(26+5*cos(i*51))*(1-.20*ramp(t,17,21));
  stamp(enzyme,a,b,size,size,i*5+.54*t);
  if(i===(t<12.85?13:t<19?5:t<23.45?(m?3:2):3))focus=[a,b]
 }
 if(t>25)for(let angle of [0,-.61,.63])gate(C,y,r,angle,t);
 const aa=products(t,C,y,r,rib,ry);
 ribosome(rib,ry,t);
 // Direct labels are kept outside the cutaway, with leader endpoints on the moving structures.
 const green='#00636d',violet='#563281',rust='#803326',blue='#164d72';
 const upper=m?y-211:y-159,lower=m?y+216:y+147;
 const cargoName=mode?'細胞質のタンパク質':'傷んだミトコンドリア';
 if(t<6.1){
  pin('隔離膜',m?x-105:x-R-116,m?upper:y-55,x-(m?110:141),y+(m?-99:57),green);
  pin(cargoName,m?W*.67:x+132,m?upper:y-167,x+43,y-44,rust);
 }else if(t<12.85){
  pin('オートファゴソーム',m?x+5:x-R-20,m?upper:y-104,x-122,y-92,green,m?'center':'right');
  pin('外膜',m?x-97:x-R-80,m?lower:y+43,x-151.8,y+53.5,green);
  pin('内膜',m?x+74:x-R-26,m?lower:y+140,x+(m?53:-79.4),y+(m?124:109.2),green)
 }
 if(t<12.85){
  pin('リソソーム',m?ly+15:ly+54,m?y-132:y-133,ly+36,lyY-79,violet);
  pin('分解酵素',m?ly+4:ly+137,m?lower:y+96,focus[0],focus[1],violet)
 }else if(t<19){
  let {r:nr,d:nd,h:nh}=neck(R,L,fusion);
  const at=min(nr-.1,(nr*nr-L*L+nd*nd)/(2*nd));
  let ax=mix(at,125,ramp(fusion,.55,.95));
  pin(t<16.55?'膜の融合部':'オートリソソーム',m?W/2+69:W/2+239,m?upper:y-150,cx+ax,y-nh(ax),violet);
  pin('内膜',m?cx-82:cx-252,m?lower:y+78,cx-114.7,y+71.3,green);
  if(t>16.55)pin('分解酵素',m?C+116:C+249,m?lower:y+118,focus[0],focus[1],violet)
 }else if(t<26.8){
  pin('オートリソソーム',m?W/2:cx-231,m?upper:y-140,C-131,y-130,violet);
  pin('分解酵素',m?W/2+124:C+256,m?lower:y-71,focus[0],focus[1],violet);
  if(t<20.05)pin('内膜',m?C-125:C-249,m?lower:y+125,C-117,y+68,green);
  if(t>=24.35&&aa)pin('アミノ酸',m?C-108:C-240,m?lower:y+103,aa[0],aa[1],rust)
 }else{
  pin('輸送体',m?C+48:C+129,m?upper:y-169,C+r*cos(.61),y-r*sin(.61),blue);
  if(aa)pin('アミノ酸',m?W*.54:C+201,m?lower:y+172,aa[0],aa[1],rust);
  if(t>=28.1)pin('リボソーム',m?rib+27:rib+57,m?ry+123:ry+107,rib+21,ry+37,green);
  if(t>30.2){
   let n=12*ramp(t,29.72,34.38),[xx,yy]=peptide(n,t);
   pin(t>34.5?'新しいタンパク質':'合成中のタンパク質',m?rib:rib+29,m?upper:y-155,rib+xx,ry+yy,rust)
  }
 }
}
