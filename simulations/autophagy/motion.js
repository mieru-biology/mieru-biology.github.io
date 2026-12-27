'use strict';
let mode=0,time=0,playing=false,rate=1,show=true,tracking=true;
// Reuse the intact membranes. Gradients, highlights and individual lipids
// need to be drawn only once at each display density.
let atlas={};
function cacheMembrane(key,x,y,r,paint){
 let size=2*(r+33);
 atlas[key]??=sprite(size,size,min(3,Math.ceil(pix*2)/2),paint);
 stamp(atlas[key],x,y,size,size)
}
const material=sprite(234,172,3,()=>proteinMass(30));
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
function gate(x,y,r,a,t){
 let f=ramp(t,38.1,39.55);if(f<=0)return;
 c.save();c.translate(x,y);c.rotate(a);c.translate(r,0);c.globalAlpha=f;
 for(let s of [-1,1]){
  c.save();c.scale(1,s);
  let w=7.7+1.6*sin(t*5.3);
  c.translate(0,w);
  const p=new Path2D('M-18 2Q-22 14 -9 14L7 13Q18 16 18 5C17 -6 10 1 2 1Q-9 -3 -18 2Z');
  fill(p,lin(-4,-2,0,15,'#044888','#3a9de0','#8adcea','#0865b0'));stroke(p,'#0e5a90',1.4);c.restore()
 }c.restore()
}
const N=16,sector=T/N;
const sectorAngle=i=>(i-7.5)*sector;
const cutStart=i=>25.14+1.05*rnd(i+237);
const hydrolysis=(i,t)=>ramp(t,cutStart(i),cutStart(i)+2.85);
const position=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)];
function between(a,b,u){return [mix(a[0],b[0],u),mix(a[1],b[1],u)]}
function rotate(x,y,a){return [x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]}
function at(x,y,xy){return [x+xy[0],y+xy[1]]}
// Each gap opens at an enzyme contact, then advances outwards from that
// point. The membrane segments left between adjacent gaps stay connected.
function digestInner(x,y,r,t){
 if(t<=25.14){cacheMembrane('inner',x,y,r,()=>inward(0,0,r));return}
 if(t>=29.05)return;
 c.save();c.globalAlpha=1-ramp(t,25.14,27.45);
 cacheMembrane('innerGlass',x,y,r,()=>glass(ring(0,0,r),0,0,r,false));c.restore();
 for(let i=0;i<N;i++){
  const a=sectorAngle(i),f=hydrolysis(i,t),g=hydrolysis((i+1)%N,t);
  const left=a+sector*.5*f,right=a+sector*(1-.5*g);
  if(right-left<.002)continue;
  c.save();c.globalAlpha=ramp(right-left,0,.04);
  gloss(ring(x,y,r,left,right),x,y,r,teal,10-3*min(f,g));
  grain(x,y,r,left,right);
  c.restore()
 }
}
// Coordinates below are relative to the centre of the vesicle.
const digestionStart=i=>29.78+.9*rnd(i+741);
function contactSite(i,t){
 const start=digestionStart(i),k=ramp(t,start,start+4.5);
 const a=sectorAngle(i)+sector/2+(mode?0:.335);
 const v=1-k;
 return rotate(107*v*cos(a),68*v*sin(a),mode?0:-.335)
}
function enzymeSite(i,t,ly,dy,r){
 const phi=sectorAngle(i),a=i*2.39996+1.1+.14*sin(1.12*t+.5*i);
 const d=69*sqrt(i/N),dx=d*cos(a)+2.5*sin(1.6*t+i*4),yy=d*sin(a)+2.6*cos(1.25*t+i);
 if(t<=17.5)return [ly+dx,dy+yy];
 const start=18.17+(7.5-abs(i-7.5))*.24+(i>7?.11:0);
 const aim=sectorAngle(i)+.018*sin(t*2.4+i);
 if(t<25.14){
  // Cross the pore before moving around the still sealed inner membrane.
  const into=ramp(t,start,start+1.41),around=ramp(t,start+1.12,24.94);
  const side=Math.sign(phi),shift=side*min(20,(start-18)*10);
  const pore=poreGeometry(161,88,t);
  const travel=between([pore.d+dx,yy],[148.1-shift*shift/297,shift],into);
  const dist=mix(hypot(...travel),148.1+min(1,pore.q*2)*(9.9+6*sin(i*6+t)),around);
  const angle=mix(Math.atan2(travel[1],travel[0]),aim,around);
  const f=ramp(t,24.35,cutStart(i));
  return position(0,0,mix(max(dist,148),144,f),mix(angle,phi,f))
 }
 const touch=ramp(t,24.35,cutStart(i)),eaten=hydrolysis(i,t);
 const edge=position(0,0,mix(158+6*sin(i*6+t),144,touch)-7*eaten,
                     mix(aim,phi,touch)+sector*.5*eaten);
 const toFood=ramp(t,cutStart(i)+2.85,digestionStart(i));
 let site=between(edge,contactSite(i,t),toFood);
 // Follow the two cleavages either side of the marked residue.
 if(i>=6&&i<=9){
  const bond=i-8,s=ramp(t,32.08,33.27);
  const follow=(i===6||i===9)?ramp(t,33.61,35.18):0;
  const p=between(between(chainPoint(bond,t),chainPoint(bond+1,t),.5),
                  chainPoint(i<8?-3:3,t),follow);
  const sign=(i%2===0?-1:1);
  site=between(site,at(0,sign*11,p),s);
 }
 const free=i>=6&&i<=9?ramp(t,35.77,38.5+rnd(i+723)):ramp(t,32.27+rnd(25+i)*.38,35.83+rnd(i+723));
 const theta=phi+.35*sin(.91*t+i),radius=(r-23)*(.72+.25*sin(4*i+t*.57));
 return between(site,position(0,0,radius,theta),free)
}
function resting(t){return t<27?t:mix(t,30,ramp(t,27,30))}
function cargoAngle(t){return mode?0:-.335+.04*sin(.55*t)*(1-ramp(t,26,29.78))}
function cargoOffset(t){
 const motion=1-ramp(t,26,29.78);
 return [motion*1.2*sin(t*1.4),motion*2.3*sin(t*.78)]
}
let maskContext;
function digestCargo(t){
 // Reconstruct all earlier enzyme paths on seek, using the same coordinates
 // as the moving enzyme heads. The visible edge retreats along their paths.
 if(!maskContext){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=528;
  maskContext=canvas.getContext('2d')
 }
 const old=c;c=maskContext;
 c.setTransform(2,0,0,2,264,264);c.clearRect(-132,-132,264,264);
 stamp(mode?material:mito,0,0,234,mode?172:156,mode?0:-.335);
 c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-out';
 for(let i=0;i<N;i++){
  const start=digestionStart(i);if(t<=start)continue;
  const k=clamp((t-start)/4.5),a=sectorAngle(i)+sector/2;
  const [sx,sy]=contactSite(i,start),[ex,ey]=contactSite(i,t);
  const advance=min(1,hypot(ex,ey)/max(1,hypot(sx,sy))+.135*ramp(k,0,.24));
  const cut=new Path2D();
  cut.moveTo(264+2*(sx+18*cos(a)),264+2*(sy+18*sin(a)));cut.lineTo(264+sx*advance*2,264+sy*advance*2);
  const w=(53+32*ramp(k,.18,.47))*ramp(k,0,.24);
  if(w>.02){
   c.lineCap='round';stroke(cut,'#0008',w+5);stroke(cut,'black',w);
  }
 }
 c.restore();c=old;
 return maskContext.canvas
}
function drawCargo(x,y,t){
 if(t>=35.32)return;
 const [u,v]=at(x,y,cargoOffset(t));
 c.save();
 if(t<29.78){
  c.translate(u,v);c.rotate(cargoAngle(t));
  c.shadowColor='#83350729';c.shadowOffsetY=4*pix;c.shadowBlur=5*pix;
  if(mode)proteinMass(resting(t));else stamp(mitochondrion(t),0,0,234,156)
 }else{
  c.globalAlpha=1-ramp(t,34.64,35.32);
  stamp(digestCargo(t),x,y,264,264)
 }
 c.restore()
}
// Track the same residue throughout. Neighbours -1 and +1 first belong to
// the same peptide. After hydrolysis each is free to diffuse independently.
function chainPoint(j,t){
 const s=resting(t),a=cargoAngle(t);
 const [u,v]=mode?[55+2*sin(s*1.3+2),-10+3*cos(s*1.1+2)]:[51,-5];
 const original=at(...cargoOffset(t),rotate(u+j*5.4,v+6*sin(j*1.4),a));
 const group=Math.round(j/3);
 const split=ramp(t,33.35,35.1);
 const x=8+16.6*j+group*split*31,y=-19+5*sin(j*1.8)+split*group*28;
 const peptide=between(original,[x,y],ramp(t,30.36,33.15));
 let free=ramp(t,35.5+.35*abs(group),38.7);
 if(j===0)return between(peptide,[52,-24],free);
 const angle=j*2.42+.24*sin(1.2*t+j),radius=85+13*cos(1.45*t+3*j);
 return between(peptide,position(0,0,radius,angle),free)
}
function bond(a,b,w=5){
 const p=new Path2D();p.moveTo(...a);p.lineTo(...b);
 stroke(p,'#8f4115',w+1.35);stroke(p,'#ffba53',w-1)
}
function starAA(x,y,scale=1){
 if(!tracking){stamp(amino,x,y,21*scale,21*scale);return}
 const r=11*scale;
 shade(x,y,r*2.15,'#fff993c9');dot(x,y,r+2.6,'#fff');
 ball(x,y,r,['#fffef0','#fff543','#ffdc00','#efa000']);
 stroke(ring(x,y,r),'#6c4502',2.05);dot(x-.32*r,y-.38*r,r*.18,'#fff')
}
function sourceChain(x,y,t){
 if(t>30.2||tracking){
  const size=mix(11.7,21.5,ramp(t,30.1,33.2));
  for(let j=-4;j<4;j++){
   const outer=j===-2||j===1;
   const broken=outer?ramp(t,33.21,33.6):ramp(t,35.36,35.84);
   if(broken===1)continue;
   c.save();c.globalAlpha=1-broken;
   bond(at(x,y,chainPoint(j,t)),at(x,y,chainPoint(j+1,t)),size*.33);c.restore()
  }
  for(let j=-4;j<=4;j++)if(j!==0)stamp(amino,...at(x,y,chainPoint(j,t)),size,size)
 }
}
// Smaller chains show other protein segments being cut, then separate into
// individual amino acids. Only free amino acids can pass through a transporter.
function products(x,y,r,t){
 if(t<30)return;
 for(let k=0;k<10;k++){
  const i=[2,13,5,10,15,0,4,11,1,14][k];
  const start=digestionStart(i)+.45+.24*k;
  if(t<=start)continue;
  const release=ramp(t,start,start+1.28);
  const a=sectorAngle(i)+.1*sin(t+i);
  const root=between(contactSite(i,start),position(0,0,113+12*sin(i+t),a),release);
  const sep=ramp(t,start+2.41,start+4.45),chain=[];
  for(let j=-1;j<2;j++){
   const n=3*k+j+1;
   let p=at(...root,rotate(9.5*j,3*abs(j),a+PI/2+.24*sin(t)));
   const reach=(r-25)*(.28+.66*rnd(n+530));
   p=between(p,position(0,0,reach+7*cos(t+n),a+j*.56+.34*sin(.7*t+n)),sep);
   if(k%2===0&&j!==0){
    const gateAngle=.64*j,begin=39.05+.56*k+.25*j;
    const enter=ramp(t,begin,begin+1.74),through=ramp(t,begin+1.74,begin+3.02);
    const out=ramp(t,begin+3.02,begin+5.9);
    p=between(p,position(0,0,r-24+50*through,gateAngle),enter);
    p=between(p,[r+12+54*rnd(n+507)+6*sin(t+n),j*(130+45*rnd(n)+10*cos(t+n))],out)
   }
   chain.push(at(x,y,p))
  }
  c.save();c.globalAlpha=release;
  if(sep<.25){
   c.save();c.globalAlpha*=1-4*sep;bond(chain[0],chain[1],4);bond(chain[1],chain[2],4);c.restore()
  }
  for(let p of chain)stamp(amino,...p,14,14);
  c.restore()
 }
}
const trnaStart=[-106,-53],aSite=[-24,-53],pSite=[24,-53];
function trnaTip(rx,ry,t){
 const k=ramp(t,45,48.04);
 return at(rx,ry-18*sin(k*PI),between(trnaStart,aSite,k))
}
function reusePoint(x,y,r,rx,ry,t){
 if(t<39)return at(x,y,chainPoint(0,t));
 const onAxis=between([52,-24],[r-30,0],ramp(t,39,40.62));
 const across=between(onAxis,[r+24,0],ramp(t,40.62,42.58));
 const tip=trnaTip(rx,ry,t);
 const charged=between(at(x,y,across),tip,ramp(t,42.58,44.65));
 return between(charged,[rx-3,ry-116],ramp(t,50.66,53.43))
}
function transporterRNA(tip,angle){
 c.save();c.translate(...tip);c.rotate(angle);
 const path=new Path2D('M0 5L0 23Q0 28 -9 30L-17 33Q-23 37 -16 42L-4 45Q5 47 4 55L4 68Q1 73 -5 71L-5 53Q-5 50 -11 50L-19 49Q-31 45 -29 35Q-28 27 -19 25L-9 22L-9 11');
 stroke(path,'#ffffffea',9);stroke(path,'#872453',6);stroke(path,'#ec79ab',3.5);
 for(let j=0;j<3;j++){
  const stem=new Path2D();stem.moveTo(-6+6*j,69);stem.lineTo(-6+6*j,76);
  stroke(stem,'#922a5a',3.7)
 }
 for(let j=0;j<3;j++){
  const pair=new Path2D();pair.moveTo(-9,12+5*j);pair.lineTo(0,12+5*j);stroke(pair,'#b1407f',1.8)
 }
 c.restore()
}
function ribosome(rx,ry,t,aa){
 const vis=ramp(t,40.88,42.96);if(!vis)return;
 c.save();c.globalAlpha=vis;c.translate(rx,ry);c.scale(1.42,1.34);
 const bottom=new Path2D('M-48 30Q-34 19 -12 25Q-2 29 17 25C48 16 54 33 39 44Q33 59 9 57Q-2 69 -22 55C-39 60 -57 41 -48 30Z');
 const top=new Path2D('M-50 20C-73 12 -64 -19 -47 -22C-46 -51 -10 -64 8 -48Q38 -50 42 -21C68 -8 68 21 39 23Q21 26 4 17C-12 10 -18 28 -50 20Z');
 c.save();c.shadowColor='#00546a33';c.shadowOffsetY=5*pix;c.shadowBlur=8*pix;
 fill(bottom,rad(-19,34,62,'#efffff','#80e2d9','#1b9caa','#075678'));stroke(bottom,'#126687',1.5);
 fill(top,rad(-23,-33,90,'#c4f6f4','#59cac5','#158fa0','#075175'));stroke(top,'#006286',1.5);c.restore();
 for(let [a,b,r] of [[-21,-22,22],[15,-13,20],[-43,1,15],[38,4,12]]){
   c.save();c.globalAlpha*=.45;ball(a,b,r,['#d8ffff','#56c6c0','#146b9c11']);c.restore()
 }
 const windowShape=new Path2D('M-29 19Q-38 -38 -19 -43Q2 -55 20 -42Q37 -37 29 19Q-5 25 -29 19Z');
 fill(windowShape,lin(0,-44,0,20,'#2e8c95','#d6f4ef','#bcece7'));stroke(windowShape,'#065d70aa',1.4);
 c.restore();
 c.save();c.globalAlpha=vis;
 const mrna=new Path2D();mrna.moveTo(rx-126,ry+43);mrna.bezierCurveTo(rx-78,ry+26,rx-51,ry+33,rx,ry+33);
 mrna.bezierCurveTo(rx+64,ry+33,rx+74,ry+38,rx+122,ry+15);
 stroke(mrna,'#125984',6);stroke(mrna,'#67c4df',3);
 for(let i=-16;i<=16;i++){
  const dx=i*7.35,yy=ry+33+(i<0?1:-1.55)*max(0,(abs(dx)-53)/25)**2;
  const unit=new Path2D();unit.moveTo(rx+dx,yy);unit.lineTo(rx+dx,yy-7);stroke(unit,'#186493',3.5)
 }
 const trans=ramp(t,48.1,50.18),exit=ramp(t,50.2,52.5),released=ramp(t,50.66,53.43);
 c.save();c.globalAlpha*=1-.99*exit;
 transporterRNA(at(rx+81*exit,ry-24*exit,pSite),-exit*.67);c.restore();
 c.save();c.globalAlpha*=ramp(t,42.06,43.4)*(1-.74*released);
 transporterRNA(trnaTip(rx,ry,t),-.18*(1-ramp(t,44.7,48)));c.restore();
 // The existing chain is transferred from the P-site tRNA to the marked
 // amino acid on the incoming tRNA. Here it is the final residue.
 const tip=between(at(rx,ry,pSite),at(0,-13,aa),trans);
 const pts=[];
 for(let j=0;j<12;j++){
  const f=j*1.24,wiggle=2*sin(t+j*.7);
  const growing=[tip[0]+j*1.75+17*sin(j*.65),tip[1]-j*8.6+wiggle];
  const folded=[aa[0]+(j+1)*3.15+22*sin(f),aa[1]-13-20*(1-cos(f))-.7*j+wiggle];
  pts.push(between(growing,folded,released))
 }
 if(trans>.82){c.save();c.globalAlpha*=ramp(trans,.82,1);bond(aa,pts[0],6);c.restore()}
 for(let j=1;j<pts.length;j++)bond(pts[j-1],pts[j],6);
 for(let p of pts)stamp(amino,...p,18,18);
 c.restore();
 return pts[8]
}
function drawScene(){
 if(!background)return;
 const t=time,w=min(W,1400),m=small;
 c.drawImage(background,0,0,W,H);motes(t);
 const R=161,I=135,L=88;
 const y=H*.5+(m?4:0),init=W/2-(m?107:.108*w);
 const contact=W/2-(m?89:74),startL=W/2+(m?171:.206*w);
 const approach=ramp(t,12.56,17.49),rounding=ramp(t,21.75,24.85),after=ramp(t,24.85,27.3);
 const approachX=mix(init+3.3*sin(t*.98),contact,approach);
 const lx=mix(startL+3*sin(t*.92),contact+R+L,approach),ly=mix(y+5+6*cos(t*.79),y,approach);
 const recycle=ramp(t,37.7,40.84),r=mix(185,150,recycle);
 const cx=mix(mix(approachX,mix(contact+42,W*.5,after),rounding),W/2-(m?145:w*.192),recycle);
 const rib=W/2+(m?162:.23*w),ry=y+37;
 const u=ramp(t,3.8,12);
 let lip,junction;
 if(t<=17.5){
  if(t<12){
   c.save();c.globalAlpha=ramp(t,3.04,3.79);
   lip=bowl(cx,y,R,I,u,false);c.restore()
  }else cacheMembrane('outer',cx,y,R,()=>shell(0,0,R,false));
  cacheMembrane('lyso',lx,ly,L,()=>shell(0,0,L,true))
 }else if(t<24.85)junction=merged(cx,y,R,L,t);
 else if(recycle>0&&recycle<1)shell(cx,y,r,true);
 else cacheMembrane(recycle?'small':'fused',cx,y,r,()=>shell(0,0,r,true));
 if(t>=12)digestInner(cx,y,I,t);
 drawCargo(cx,y,t);
 if(t<12&&t>3.04){c.save();c.globalAlpha=ramp(t,3.04,3.79);bowl(cx,y,R,I,u,true);c.restore()}
 for(let angle of [0,-.64,.64])gate(cx,y,r,angle,t);
 products(cx,y,r,t);
 const heads=[];
 for(let i=0;i<N;i++){
  const [a,b]=at(cx,y,enzymeSite(i,t,lx-cx,ly-y,r));
  const size=(25+3*cos(i*51))*(1-.39*ramp(t,17.5,19.55)+.28*ramp(t,22.4,24.35));
  stamp(enzyme,a,b,size,size,i*5+.54*t);heads.push([a,b])
 }
 sourceChain(cx,y,t);
 const aa=reusePoint(cx,y,r,rib,ry,t);
 const protein=ribosome(rib,ry,t,aa);
 if(tracking||t>30.2)starAA(...aa,.86+.14*ramp(t,30,34));
 if(!show)return;
 const green='#00636d',violet='#563281',rust='#803326',blue='#164d72',rose='#842956';
 const upper=m?y-214:y-164,lower=m?y+216:y+150;
 if(t<12){
  if(t>=3.46)pin('隔離膜',m?cx-107:cx-244,m?lower:y+105,...lip,green);
  const name=mode?'細胞質のタンパク質':t<2.04?'ミトコンドリア':'傷んだミトコンドリア';
  pin(name,m?cx+38:cx+58,m?upper:y-177,cx+16,y-40,rust);
  if(!mode&&t<3.46)pin('クリステ',m?cx-43:cx-144,m?lower:y+108,cx-40,y+32,rust);
 }else if(t<17.5){
  pin('オートファゴソーム',m?cx+5:cx-177,m?upper:y-132,cx-122,y-105,green,m?'center':'right');
  pin('外膜',m?cx-97:cx-R-80,m?lower:y+43,cx-151.8,y+53.5,green);
  pin('内膜',m?cx+74:cx-R-26,m?lower:y+140,cx+(m?53:-79.4),y+(m?124:109.2),green)
 }
 if(t<17.5){
  pin('リソソーム',m?lx+15:lx+54,m?y-132:y-133,lx+36,ly-79,violet);
  pin('分解酵素',m?lx+4:lx+137,m?lower:y+96,...heads[13],violet)
 }else if(t<25){
  const place=junction||[cx+105,y-152];
  pin(t<18.1?'膜の接触部':t<22.4?'融合孔':'オートリソソーム',m?W/2+98:W/2+211,m?upper:y-164,...place,violet);
  pin('内膜',m?cx-82:cx-252,m?lower:y+78,cx-114.7,y+71.3,green);
  pin('分解酵素',m?W/2+124:W/2+264,m?lower:y+132,...heads[10],violet)
 }else if(t<39){
  pin('オートリソソーム',m?W/2:cx-227,m?upper:y-152,cx-.71*r,y-.704*r,violet);
  pin('分解酵素',m?W/2+129:cx+248,m?lower:y-91,...heads[t<30?10:9],violet);
  if(t<27.75)pin('内膜',m?cx-125:cx-249,m?lower:y+125,cx-124.72,y+51.67,green);
  if(t>=30.72){
   const piece=at(cx,y,chainPoint(t<35.58?-3:0,t));
   pin(t<33.46?'タンパク質':t<35.58?'ペプチド':'アミノ酸',m?W/2-116:cx-238,m?lower:y+108,piece[0]-8,piece[1]+7,rust)
  }
 }else{
  if(t<43.1)pin('輸送体',m?cx+r-107:cx+r-54,m?upper:y-167,cx+r,y-15,blue);
  if(t<48)pin('アミノ酸',m?W*.46:W*.48,m?lower:y+172,aa[0]-8,aa[1]+7,rust);
  if(t>=42.3)pin('リボソーム',m?rib+42:rib+64,m?ry+144:ry+121,rib+30,ry+62,green);
  if(t>=43.1&&t<51){
   const tip=trnaTip(rib,ry,t);
   pin('tRNA',m?W*.54:rib-133,m?upper:y-153,tip[0]-16,tip[1]+36,rose)
  }
  if(t>=48)pin('mRNA',rib-101,m?ry+144:ry+115,rib-93,ry+36,blue);
  if(t>=48&&protein){
   pin(t>50.61?'新しいタンパク質':'合成中の鎖',m?rib+37:rib+46,m?upper:y-178,...protein,rust)
  }
 }
}
