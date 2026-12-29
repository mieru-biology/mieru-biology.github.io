/* Enlarged molecular view, linked to the vessel's third stage. */
(()=>{
'use strict';
const $=s=>document.querySelector(s), root=$('#fibrin'), canvas=$('#mView'),go=$('#mPlay'),seek=$('#mProgress'),text=$('#mText'),reaction=$('#mReaction'),names=$('#mNames');
const tabs=Array.from(root.querySelectorAll('.mSteps button')), speeds=Array.from(root.querySelectorAll('[data-mrate]'));
const {sin,cos,exp,hypot,floor,round,min,max,abs,sqrt,PI}=Math,TAU=2*PI;
const limit=x=>min(1,max(0,x)),mix=(a,b,x)=>a+(b-a)*x,S=(a,b,t)=>{let x=limit((t-a)/(b-a));return x*x*(3-2*x)},unit=i=>{let x=sin(i*27.239+301)*45972;return x-floor(x)};
let c=canvas.getContext('2d'),W=1120,H=480,mobile=false,font=21,now=0,playing=false,speed=1,frame=0,last=0;
const memo=new Map(), tone={
 gold:['#ffffc1','#ffe174','#f39e29','#a44916','#603524'],
 yellow:['#fff9cf','#efbd67','#c6803b','#7f4c32','#482a26'],
 violet:['#f2dbff','#bc99fe','#9460e7','#502f9a','#26164d'],
 green:['#b7ffe5','#5dd9b1','#25a28e','#12596b','#0b2e49'],
 blue:['#e5efff','#91b8ff','#6381e1','#3452a4','#1c2960'],
 water:['#d5fbff','#79e0ff','#2aa5d2','#1266a0','#143762'],
 ice:['#f7ffff','#bbf8fd','#6bdfee','#2fa1c7','#14527f'],
 orange:['#fff2c4','#ffb86c','#f67944','#ba3931','#69232d'],
 pink:['#ffe8f4','#ff9cc7','#f56398','#b92f60','#671c4a']
};
function alpha(k,fn){if(k<=0)return;c.save();c.globalAlpha*=limit(k);fn();c.restore()}
function grad(obj,col){col.forEach((v,i)=>obj.addColorStop(i/(col.length-1),v));return obj}
function radial(x,y,r,...col){return grad(c.createRadialGradient(x,y,0,x,y,r),col)}
function disk(x,y,r,col){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()}
function glow(x,y,r,col){disk(x,y,r,radial(x,y,r,col,col.slice(0,7)+'00'))}
function stroke(col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function segment(x1,y1,x2,y2,col,w){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);stroke(col,w)}
function sprite(key,w,h,fn,scale=2){
 if(!memo.has(key)){
  let b=document.createElement('canvas');b.width=w*scale;b.height=h*scale;
  const save=c;c=b.getContext('2d');c.scale(scale,scale);c.translate(w/2,h/2);c.lineCap=c.lineJoin='round';fn();c=save;memo.set(key,b)
 }
 return memo.get(key)
}
function sphere(x,y,r,key){
 let palette=tone[key];disk(x,y,r,radial(x-r*.35,y-r*.48,r*1.62,...palette));
 disk(x-.35*r,y-.48*r,r*.15,'#ffffff51')
}
// Fused rounded domains with a rough, continuously shaded solvent surface.
function domain(x,y,rx,ry,key,id=0,angle=0){
 let b=sprite('surface-'+key+id,128,128,()=>{
  let n=256,depth=new Float32Array(n*n).fill(-140),rgb=tone[key].map(v=>[1,3,5].map(k=>parseInt(v.slice(k,k+2),16)));
  for(let j=0;j<63;j++){
   let phase=j*2.399+id,z=1-2*(j+.5)/63,xy=sqrt(1-z*z),d=55+unit(j*3+id)*15;
   let cx=128+xy*cos(phase)*d,cy=128+xy*sin(phase)*d,cz=z*d,r=27+unit(j+id*223)*17;
   if(j===0){cx=cy=128;cz=0;r=76}
   for(let v=max(0,floor(cy-r));v<min(n,cy+r);v++)for(let u=max(0,floor(cx-r));u<min(n,cx+r);u++){
    let h=r*r-(u-cx)**2-(v-cy)**2;if(h<0)continue;
    let a=v*n+u,b=cz+sqrt(h),old=depth[a],s=max(0,1-abs(old-b)/9);
    depth[a]=max(b,old)+s*s*2.25
   }
  }
  const im=c.createImageData(n,n),data=im.data;
  for(let i=n;i<n*n-n;i++){
   let z=depth[i];if(z< -115)continue;
   let nx=depth[i-1]-depth[i+1],ny=depth[i-n]-depth[i+n],l=1/hypot(nx,ny,2),X=nx*l,Y=ny*l,Z=2*l,u=i%n,v=floor(i/n);
   let light=limit(.46+.29*(-.51*X-.75*Y+.48*Z)+.0011*(114-v)+.0007*(121-u)+z*.0012);
   let rim=(1-Z)**3*.39,spec=max(0,-.29*X-.48*Y+.824*Z)**18*.36;
   let a=min(3.999,4*(1-light)),j=floor(a);
   for(let k=0;k<3;k++)data[4*i+k]=mix(rgb[j][k],rgb[j+1][k],a-j)+(255-rgb[j][k])*(rim+spec);
   data[4*i+3]=255
  }
  c.putImageData(im,0,0)
 });
 c.save();c.translate(x,y);c.rotate(angle);c.drawImage(b,-rx*1.21,-ry*1.21,rx*2.42,ry*2.42);c.restore()
}
function title(label,x,y,color='#fff',size=font){
 c.font='bold '+size+'px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';c.fillStyle=color;c.textBaseline='middle';c.textAlign='center';c.fillText(label,x,y)
}
function note(msg,x,y,ax,ay,color='#bce7ff',fade=1,size=font){
 if(!names.checked||fade<=0)return;
 alpha(fade,()=>{
  c.font='bold '+size+'px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
  let hw=c.measureText(msg).width/2+10,hh=size*.84;
  x=max(-W/2+hw+9,min(W/2-hw-9,x));
  let dx=ax-x,dy=ay-y,k=min(hw/(abs(dx)||1),hh/(abs(dy)||1));
  if(k<1){
   let xx=x+dx*k,yy=y+dy*k;
   c.beginPath();c.moveTo(xx,yy);c.lineTo(ax,ay);stroke('#08192db3',4);stroke(color,1.65);
   disk(ax,ay,4.5,'#0e2339');disk(ax,ay,3.2,color)
  }
  c.beginPath();if(c.roundRect)c.roundRect(x-hw,y-hh,hw*2,hh*2,8);else c.rect(x-hw,y-hh,hw*2,hh*2);
  c.fillStyle='#092039e8';c.fill();
  if(msg==='Ca²⁺'){
   title('Ca',x-size*.36,y,color,size);
   title('2+',x+size*.64,y-size*.28,color,size*.64)
  }else title(msg,x,y,color,size)
 })
}
function halo(x,y,r,t,color='#ffe29b'){
 alpha(t,()=>{glow(x,y,r*1.75,color+'6b');c.beginPath();c.arc(x,y,r,0,TAU);stroke(color,2.1)})
}
function background(t){
 c.fillStyle=grad(c.createLinearGradient(-W/2,0,W/2,H),['#0a1b31','#143249','#123149','#081c32']);c.fillRect(-W/2,0,W,H);
 glow(14,240,401,'#107fa334');
 for(let i=0;i<98;i++){
  let v=unit(i+31),x=(unit(i+8)-.5)*W+9*sin(i*4+t*.49),y=unit(i*32)*H+11*cos(i+t*.38),r=1+unit(i*44)*2;
  if(i%5===0)glow(x,y,8+14*v,'#8fdef11f');else disk(x,y,r,'#b0e2f72e')
 }
}
function membrane(t){
 const Y=x=>363+4*cos(x*.018)+1.6*sin(x*.034+t);
 const fill=grad(c.createLinearGradient(0,352,0,451),['#bb89541e','#ba7939ac','#ac672977','#b4773599','#bb873200']);
 c.fillStyle=fill;c.fillRect(-W/2,352,W,108);
 for(let x=-576;x<=576;x+=14){
  const y=Y(x);
  for(const face of [1,-1]){
   let a=y+(face<0?65:0);
   for(const k of [-1,1]){
    c.beginPath();c.moveTo(x,a);c.lineTo(x+k*3,a+face*15);c.lineTo(x+k*3+2*sin(t+x),a+face*21);c.lineTo(x+k*3+2*cos(t*.89+x*.24),a+face*30);stroke('#e9ac5caa',3.2)
   }
   sphere(x,a,6.8,'yellow')
  }
 }
}
function enzyme(x,y,r,rotation,active=1){
 c.save();c.translate(x,y);c.rotate(rotation);
 const shape=key=>{
  domain(-.03*r,-.12*r,.87*r,.8*r,key,13);
  domain(-.49*r,r*.32,r*.53,r*.59,key,4,-.48);
  domain(.52*r,r*.31,r*.49,r*.53,key,7,.61);
 };
 if(active<1)shape('blue');
 alpha(active,()=>{shape('orange');glow(0,r*.69,r*.42,'#ffe7899c')});c.restore()
}
function ion(x,y,r=11){glow(x,y,2.4*r,'#ffd33e61');sphere(x,y,r,'gold');title('+',x,y-.5,'#713506',r*1.48)}
function activation(t){
 const dock=S(.85,4.1,t),cal=S(.2,2.75,t),cut=S(4.4,5.45,t),lift=S(5.15,8.1,t);
 const startX=mobile?-157:-201,px=mix(startX,-46,dock),py=mix(151,207,dock);
 const leave=S(7.6,9.6,t);
 c.save();c.translate(0,leave*330);membrane(t);
 // Va provides a binding surface. The protease domain of Xa faces the substrate.
 domain(127,305,52,52,'green',5,.2);domain(163,260,52,51,'green',2);
 domain(101,225,63,53,'green',4,.14);domain(142,203,44,37,'green',9);
 domain(57,331,24,23,'violet',3);
 domain(50,294,21,27,'violet',6,.2);domain(45,262,20,25,'violet',8,-.4);
 domain(21,229,45,42,'violet',2);
 for(let i=0;i<4;i++){
  let x=mix([244,264,-258,-105][i],[36,64,-49,-23][i],cal),y=mix([313,204,275,316][i],[346,345,350,346][i],cal);
  ion(x+1.9*sin(i+t),y+1.7*cos(i+t),i%2?9:11)
 }
 let ax=px+12,ay=py+125;
 segment(px,py+31,ax,ay,'#729ce7',12);
 domain(ax,ay,25,20,'blue',1);domain(ax-4,py+88,29,28,'blue',6);domain(px-4,py+58,24,20,'blue',10);
 if(cut<.98)segment(px-3,py+48,px+3,py+29,'#b5dcff',8);
 alpha(1-cut,()=>{domain(px,py+34,17,14,'blue',4)});
 c.restore();
 const ex=mix(px,0,lift),ey=mix(py,124,lift);
 enzyme(ex,ey,mix(51,42,lift),mix(-.53,.02,lift),cut);
 halo(px+19,py+33,20,S(3.6,4.4,t)*(1-S(5.01,5.65,t)));
 const off=1-S(7.42,8.7,t),dx=mobile?214:322;
 note('プロトロンビン',mobile?-177:-272,86,ex-26,ey-22,'#c4d6ff',1-S(4.22,4.96,t));
 note('トロンビン',-173,87,ex-24,ey-20,'#ffbd86',S(4.98,5.42,t)*(1-S(8,8.85,t)));
 note('第Xa因子',mobile?96:116,93,31,210,'#e1c6ff',off);
 note('第Va因子',mobile?218:291,141,157,207,'#a3f9d7',off);
 note('Ca²⁺',-dx,332,mix(-258,-49,cal),mix(275,350,cal),'#ffdf7c',off,1.14*font);
 note('活性化した血小板の膜',0,450,0,450,'#ffdea6',off);
 if(t>3.55&&t<5.95)note('切断',mobile?-202:-224,231,px+18,py+33,'#ffdd8d',S(3.55,3.96,t)*(1-S(5.55,5.95,t)));
}
// Two distal D regions, a central E region and the two three-chain coiled coils.
const half=190,step=404,offset=step/2;
function fibrinCore(bright){
 let key=bright?'ice':'water';
 return sprite('fg'+key,482,108,()=>{
  for(let sign of [-1,1]){
   c.save();c.scale(sign,1);
   segment(18,0,half,0,'#0a3b5c',19);
   for(let k=0;k<3;k++){
    let f=TAU*k/3;
    for(let i=20;i<175;i+=2){
     let a=i*.184+f,b=a+.368;
     segment(i,6*sin(a),i+2.33,6*sin(b),tone[key][cos(a)>.52?1:cos(a)>-.5?2:3],6.5)
    }
   }
   domain(168,-1,26,23,key,5);domain(193,10,27,22,key,11,-.29);
   domain(199,-14,24,19,key,4,.37);c.restore()
  }
  domain(-10,0,21,20,key,2);domain(11,0,20,21,key,3,.51)
 })
}
function fg(x,y,scale,angle,cut){
 c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(angle);
 if(cut<1)c.drawImage(fibrinCore(false),-241,-54,482,108);
 alpha(cut,()=>c.drawImage(fibrinCore(true),-241,-54,482,108));
 for(let side of [-1,1]){
  // Binding knobs near E. Outer D pockets stay in place during cleavage.
  alpha(cut,()=>{
   const xx=side*12;
   for(let dir of [-1,1]){
    segment(xx,dir*13,xx,dir*25,'#ffe88d',5.8);sphere(xx,dir*26,6.7,'gold');
    disk(side*202,dir*22,6.8,'#0f526d')
   }
  });
 }
 c.restore()
}
function peptides(x,y,s,a,u,turn){
 if(u>=1)return;
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
 for(let sign of [-1,1]){
  const dx=sign*(11+114*u),dy=-22-88*u+sign*21*u;
  c.save();c.translate(dx,dy);c.rotate(sign*(u*2.5+turn*.06));
  alpha(1-S(.8,1,u),()=>{
   for(let i=0;i<5;i++)sphere((i-2)*4.7,3*cos(1.5*i),6.8,'pink')
  });c.restore()
 }
 c.restore()
}
function formation(t){
 const small=S(13.8,16.09,t),sc=mix(1,.61,small),x1=-offset*.5*sc*small, y1=mix(252,176,small);
 const a1=.035*sin(t*2)*(1-small),detach=S(11.88,13.83,t),det2=S(16.54,18.2,t);
 const arrive=S(13.62,15.94,t),x2=offset*.5*sc,y2=mix(522,346,arrive),a2=-.1*(1-arrive);
 const x=x1,y=y1+200*(1-S(8,9.8,t));
 if(t<8.95)alpha(1-S(8.15,8.95,t),()=>activation(8.15+1.7*(t-8.15)));
 alpha(S(8,9.75,t),()=>{fg(x,y,sc,a1,S(11.85,12.65,t));peptides(x,y,sc,a1,detach,t)});
 if(t>13.6){fg(x2,y2,sc,a2,S(16.54,17.25,t));peptides(x2,y2,sc,a2,det2,t)}
 const contact=S(9.58,11.65,t),drift=S(12.08,13.61,t),stepTwo=S(13.66,16.18,t),out=S(16.75,18.46,t);
 let ex=mix(0,76,drift)+186*sin(stepTwo*PI)-15*stepTwo+237*out;
 let ey=mix(124,196,contact)-93*drift+207*stepTwo-100*out;
 const r=mix(42,27,small);
 alpha(S(8.15,8.95,t)*(1-out),()=>enzyme(ex,ey,r,.21*(1-contact)+.72*sin(stepTwo*PI)));
 halo(x,y-24*sc,38*sc,S(10.65,11.55,t)*(1-S(11.9,12.5,t)));
 halo(x2,y2-15,24,S(15.7,16.31,t)*(1-S(16.62,17.05,t)));
 let show=S(8.96,9.65,t);
 note('トロンビン',mobile?-191:-234,104,ex-23,ey-9,'#ffbf8b',show*(1-S(13.5,14.4,t)));
 note('フィブリノーゲン',0,392,x+half*.86*sc,y+9*sc,'#a0e3ff',show*(1-S(11.62,12.03,t)));
 note('短いペプチド',mobile?199:232,120,x+sc*(11+114*detach),y-sc*(22+67*detach),'#ffb2d4',S(9.2,10,t)*(1-S(13.24,13.72,t)));
 note('フィブリン',-140,mix(365,90,small),x-134*sc,y+11*sc,'#b3f7ff',S(12.12,12.75,t)*(1-S(13.65,14.03,t)));
 note('結合部位',125,362,x+12*sc,y+26*sc,'#ffe188',S(12.02,12.77,t)*(1-S(13.68,14.09,t)));
 note('フィブリン',-173,91,x-90*sc,y-9*sc,'#a9f6ff',S(14.31,15.1,t));
 note(t<16.85?'フィブリノーゲン':'フィブリン',32,431,x2+115*sc,y2+13*sc,t<16.85?'#9edeff':'#b3f7ff',S(15.48,15.94,t));
}
function row(x,y,z,n){
 for(let i=-n;i<=n;i++)for(let side of [-1,1]){
  let j=side>0?i+.25:i-.25;
  if(abs(j)*step*z<W*.5+step*z)fg(x+j*step*z,y+side*25*z,z,0,1)
 }
}
function polymer(t){
 const join=S(18,20.9,t),zoom=S(21.14,26.93,t),z=mix(.61,mobile?.254:.338,zoom);
 let baseline=261;
 const sep=mix(85,z*25,join);
 const yy1=baseline-sep,yy2=baseline+sep;
 const xx1=-offset*.5*z,xx2=-xx1;
 fg(xx1,yy1,z,0,1);fg(xx2,yy2,z,0,1);
 for(let i=1;i<=8;i++){
  const progress=S(20.73+(i-1)*.64,22.45+(i-1)*.64,t);
  if(progress===0)break;
  const odd=i%2===1;
  for(let side of [-1,1]){
   const j=side*(.25+i*.5),m=odd?-side:side;
   const x=(j*step*z+side*54*(1-progress)),y=baseline+m*(z*25+138*(1-progress));
   alpha(S(0,.62,progress),()=>fg(x,y,z,m*(1-progress)*.31,1))
  }
 }
 for(let side of [-1,1]){
   let x=side*offset*.5*z;
   halo(x,baseline,16,S(19.24,20.07,t)*(1-S(21.6,22.85,t)),'#ffdf82')
 }
 if(t<19.65){
  note('フィブリン',-173,91,xx1-90*z,yy1-10*z,'#a9f6ff',1-S(18,18.92,t));
  note('フィブリン',32,431,xx2+115*z,yy2+13*z,'#b3f7ff',1-S(18,18.92,t));
 }
 let k=S(18.65,19.4,t)*(1-S(21.55,22.4,t));
 note('分子の中央',-154,116,xx1,yy1-6,'#ffe595',k);
 note('別の分子の端',-152,388,xx1,yy2+7,'#b4f6ff',k);
 note('フィブリン分子',-111,125,xx1,yy1,'#acfbff',S(22.64,23.25,t)*(1-S(25.89,26.83,t)));
 note('半分ずつずれた2列',36,392,xx2,yy2,'#acefff',S(22.64,23.25,t)*(1-S(25.89,26.83,t)));
}
// Build branches on existing junctions. Growth propagates from the central strand.
const nodes=[
 [-.63,.55],[-.46,.51],[-.31,.55],[-.17,.52],[-.035,.54],[.10,.57],[.26,.525],[.42,.51],[.60,.48],
 [-.53,.22],[-.39,.33],[-.25,.24],[-.11,.305],[.05,.29],[.18,.38],[.32,.235],[.48,.335],[.55,.18],
 [-.52,.83],[-.407,.756],[-.272,.90],[-.15,.735],[-.045,.85],[.09,.78],[.23,.87],[.345,.716],[.475,.91],[.55,.73],
 [-.416,.09],[-.285,.06],[-.052,-.02],[.13,.105],[.328,.02],[.46,.05],[-.37,1.09],[-.174,1.04],[.02,1.12],[.235,1.13],[.431,1.02],
 [-.024,.43],[.144,.69],[-.31,.68],[.354,.424],[-.174,.155],[.03,.668]
];
const branches=[[3,12],[4,39],[5,14],[2,41],[3,21],[5,40],[6,25],[2,10],[6,42],[7,16],[1,19],[7,27],
 [39,13],[39,12],[12,11],[12,13],[14,15],[14,13],[42,15],[42,16],[41,19],[41,20],[21,22],[21,41],[40,23],[40,24],[25,24],[25,26],[10,9],[10,11],[19,18],[19,34],[16,17],
 [11,29],[10,28],[11,43],[13,30],[13,31],[15,31],[15,32],[16,33],[20,34],[20,35],[22,35],[22,36],[23,36],[24,37],[26,38],[26,27],[1,9],[8,27],[4,44],[44,21],[44,23],[43,30],[43,12],[31,32],[28,29],[19,20],[22,23],[15,16],[25,27]];
// Each fibre is composed of several loosely twisting strands.
function cable(a,b,q,r,i){
 if(q<=0)return;
 let dx=b[0]-a[0],dy=b[1]-a[1],len=hypot(dx,dy);
 if(len<.5)return;
 let ax=dy/len,ay=-dx/len;
 let bend=(unit(50+i)-.5)*len*.26,phase=i*3.47;
 for(let j=-1;j<4;j++){
  c.beginPath();
  for(let k=0;k<=22;k++){
   let s=q*k/22,d=sin(s*PI)*(bend+2.9*sin(s*7+phase))+ (j<0?0:r*(.27*cos(phase+j*1.71+s*11)+.062*sin(s*37+3*j)));
   c.lineTo(a[0]+dx*s+ax*d,a[1]+dy*s+ay*d)
  }
  if(j===-1){stroke('#0824399c',r+2);stroke('#3798b6',r*.88)}
  else stroke(['#b2f4ff','#6ccadf','#9dddea','#e6fdff'][j],max(.72,r*[.24,.23,.21,.134][j]))
 }
}
function strands(t,p,zoom){
 const emerge=S(29.9,31.26,t);
 alpha(.29*S(31.7,35.4,t),()=>{
  c.translate(0,482);c.scale(-1,-1);
  for(let i=0;i<branches.length;i++){
   let [a,b]=branches[i],start=31.5+i*.035;
   cable(p[a],p[b],S(start,start+1.6,t),2+unit(i)*2.4,i+250)
  }
 });
 alpha(emerge,()=>{
  for(let i=0;i<8;i++)cable(p[i],p[i+1],1,mix(49,8,zoom),i+30);
  for(let i=0;i<branches.length;i++){
   const at=30.6+(i<12?i*.076:i<33?1.06+(i-12)*.048:2.13+(i-33)*.041);
   let [a,b]=branches[i],weight=unit(943+i);
   let q=S(at,at+1.22+weight*.48,t);
   if(q>0)alpha(.67+.33*weight,()=>cable(p[a],p[b],q,(4.1+4.4*weight)*(1.47-.47*zoom),i+105))
  }
 });
}
function mesh(t){
 let bundle=S(27,29.7,t),zoom=S(29.42,34.6,t),Z=mix(mobile?.254:.338,.049,zoom),y=261;
 const full=1-S(29.9,31.26,t);
 if(full>0)alpha(full,()=>{
  for(let i=1;i<=2;i++)for(let sign of [-1,1]){
   let stepIn=S(27+.51*(i-1),29.22+.41*(i-1),t);
   alpha(.88*stepIn,()=>row(sign*Z*(i===1?80:130),y+sign*(i*Z*53+102*(1-stepIn)),Z,11))
  }
  row(0,y,Z,11)
 });
 const p=nodes.map(([x,v],i)=>[x*W*(1.47-.47*zoom),y+(v-.54)*480*(1.51-.51*zoom)*(i<=8?zoom:1)]);
 strands(t,p,zoom);
 shade(S(30,33,t));
 let show=S(27,27.62,t)*(1-S(29.46,30.4,t));
 note('細い線維',-146,109,-78,y-Z*65-95*(1-bundle),'#b7f5ff',show);
 note('線維の束',94,392,18,y+Z*85,'#adf6ff',S(29.1,29.74,t)*(1-S(31.35,32.2,t)));
 note('フィブリンの網目',-W*.215,113,p[3][0],p[3][1],'#edfcff',S(33.18,34.28,t));
}
// Keep the same points and curves as the camera moves away from the wound.
// After the first pullback, 10 molecular drawing units span one vessel unit.
const pullStart=34.65, duration=Number(seek.max)||52;
const clockFor=t=>16+(t-37.5)*.8;
function sync(){
 const f=now<pullStart?18.24:clockFor(now);hemostasis.sync(min(26,f),f)
}
function shade(k=1){
 alpha(k,()=>{
  c.fillStyle=grad(c.createLinearGradient(0,0,0,98),['#091d32f7','#091d32dc','#091d3200']);
  c.fillRect(-W/2,0,W,98)
 })
}
function fixedWeb(growth=1){
 const p=nodes.map(([x,v])=>[x*W,261+(v-.54)*480]);
 // Continue outer branches into the fibres already anchored across the wound.
 const joins=[[0,-95,1],[1,-85,-18],[9,-71,-26],[18,-78,55],[8,88,5],[17,66,-19],[27,88,56],
  [28,-53,-21],[30,-22,-17],[31,23,-16],[32,47,-9],[34,-60,69],[35,-38,66],[36,3,76],[37,35,59],[38,79,55]];
 for(const [i,x,y] of joins)cable(p[i],[x*10,y*10],growth,7.5+unit(i)*3.6,400+i);
 strands(36,p,1)
}
function pullback(t){
 const spread=S(pullStart,42.9,t),wide=S(42.25,50,t),appear=S(34.91,38.66,t);
 const mid=max(147,263*H/W),height=48*(mid/48)**spread*(440.82/mid)**wide;
 const focus=24+20*S(35,41.8,t)+15.6*wide,scale=H/height;
 const clock=clockFor(t);
 const patch=()=>{
  // The blue background clears behind the fibres. The fibres themselves stay in view.
  if(appear<1){
   c.save();c.setTransform(canvas.width/W,0,0,canvas.height/H,canvas.width/2,0);
   alpha(1-appear,()=>background(t));c.restore()
  }
  if(t>=49)return;
  c.scale(.1,.1);
  alpha(1-.84*S(38.7,43.8,t)-.16*S(43.8,49,t),()=>{
   if(t<35.68){
    strands(t,nodes.map(([x,v])=>[x*W,261+(v-.54)*480]),1)
   }else if(t<37.9){
    fixedWeb(S(35.68,37.9,t))
   }else{
    const sheet=sprite('woven',2020,1080,()=>{c.translate(0,-210);fixedWeb()},1);
    c.drawImage(sheet,-1010,-330,2020,1080)
   }
  })
 };
 c.save();c.setTransform(1,0,0,1,0,0);
 hemostasis.scene(c,canvas.width,canvas.height,min(26,clock),clock,false,false,{height,focus,patch,intensity:.08+.92*wide,bed:.1+.9*S(38.6,43.9,t)});
 c.restore();
 shade(1-.28*appear);
 const y=v=>240+(v-focus)*scale;
 note('フィブリンの網目',-W*.215,113,-W*.017*scale,y(25.14),'#edfcff',1-S(35.7,36.8,t));
 note('血小板',W*.305,114,25*scale,y(16),'#fff29f',S(36.85,37.65,t)*(1-S(39.66,40.53,t)));
 note('フィブリン',-W*.315,395,-W*.017*scale,y(25.14),'#bff6ff',S(36.97,37.61,t)*(1-S(38.94,39.55,t)));
 note('赤血球',-W*.295,402,-60*scale,y(48),'#ffcecb',S(39.94,40.54,t)*(1-S(43.65,44.7,t)));
 note('血小板',W*.303,110,22*scale,y(58),'#ffed9c',S(43.56,44.3,t)*(1-S(45.33,46.14,t)));
 note('血ぺい（血餅）',W*.273,112,45*scale,y(39),'#ffedca',S(46.6,47.7,t));
 if(names.checked)alpha(S(48,49.15,t),()=>{
  const x=-W*.34,cy=324;
  note('血流  →',x,cy,x,cy,'#fff')
 })
}
const chapters=['プロトロンビン → トロンビン','フィブリノーゲン → フィブリン','フィブリン分子の重合','線維の束から網目へ','フィブリンの網に血球が絡まる','④ 血ぺいの形成'];
const script=[
 [0,'Ca²⁺（カルシウムイオン）の助けで、活性化した血小板の膜に凝固因子が集まります。'],
 [3.68,'第Xa因子が第Va因子の助けを受けて、プロトロンビンを切断します。'],
 [5.7,'プロトロンビンの一部が切り離され、酵素として働くトロンビンができます。'],
 [9,'トロンビンがフィブリノーゲンの中央に近づき、短いペプチドを切り離します。'],
 [12.15,'ペプチドが外れると、ほかの分子と結合できる部位が現れます。こうしてフィブリン分子ができます。'],
 [14.48,'トロンビンは次のフィブリノーゲンにも作用し、新たなフィブリン分子ができます。'],
 [18,'フィブリン分子の中央に現れた結合部位が、別の分子の端に結合します。'],
 [22.25,'分子が半分ずつずれて結合を繰り返し、2列に並んだ細い線維が伸びます。'],
 [27,'細い線維が横に集まり、束になって太い線維になります。'],
 [30.67,'視野を広げると、線維が枝分かれしながらつながり、網目をつくる様子が見えます。'],
 [34.05,'水色のフィブリンの網に注目しましょう。視野を広げると、傷口の様子が見えてきます。'],
 [36.9,'傷口には、すでに血小板が集まっています。フィブリンの網が血小板の栓を補強します。'],
 [39.75,'流れてきた赤血球の一部が、フィブリンの網に引っかかって止まります。'],
 [43.33,'さらに血小板も加わり、赤血球や血小板の周りにフィブリンの網が広がります。'],
 [46.25,'フィブリンの網に赤血球や血小板が絡まってできた血ぺいが、傷口をふさぎます。'],
 [49.53,'傷口からの出血は止まり、血管の中では血液が流れ続けています。']
];
function draw(t){
 c.save();c.setTransform(canvas.width/W,0,0,canvas.height/H,canvas.width/2,0);c.lineCap='round';c.lineJoin='round';
 if(t>pullStart){pullback(t);c.restore();return}
 background(t);
 if(t<8)activation(t);
 else if(t<18)formation(t);
 else if(t<27)polymer(t);
 else mesh(t);
 c.restore()
}
function fit(){
 const box=canvas.getBoundingClientRect();if(!box.width||!box.height)return;
 memo.delete('woven');mobile=box.width/box.height<1.6;H=480;W=H*box.width/box.height;
 const ratio=min(2.5,max(1.4,window.devicePixelRatio||1),2300/box.width);
 canvas.width=round(box.width*ratio);canvas.height=round(box.height*ratio);
 font=max(20,min(25,13.5*W/box.width));draw(now)
}
let prev=-1,prevMsg='',prevPlay='';
function render(){
 let stage=now>=46.25?5:now>=36.9?4:min(3,floor(now/9));
 if(prev!==stage){
  reaction.textContent=chapters[stage];prev=stage;
  tabs.forEach((b,i)=>{if(i===stage)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})
 }
 const caption=script.filter(([s])=>now>=s).pop()[1];
 if(caption!==prevMsg){text.textContent=caption;prevMsg=caption}
 let label=playing?'一時停止':now===duration?'もう一度見る':now===0?'分子の動きを再生':'再生';
 if(label!==prevPlay){
  go.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+(playing?'<path d="M7 5v14M17 5v14" stroke-width="5"/>':'<path stroke="none" fill="currentColor" d="M5 3 Q5 1 7 2 L21 11 Q22 12 21 13 L7 22 Q5 23 5 21Z"/>')+'</svg><span>'+label+'</span>';prevPlay=label
 }
 seek.value=now;seek.style.setProperty('--pos',now/duration*100+'%');seek.setAttribute('aria-valuetext',chapters[stage]+'、'+round(now/duration*100)+'%');
 draw(now)
}
function tick(time){
 if(!playing)return;
 if(last)now=min(duration,now+min(.15,(time-last)/1000)*speed);
 last=time;
 if(now>=duration){playing=false;sync()}
 render();if(playing)frame=requestAnimationFrame(tick)
}
function pause(){playing=false;cancelAnimationFrame(frame);last=0}
function start(){
 pause();if(now>=duration)now=0;sync();playing=true;render();frame=requestAnimationFrame(tick)
}
function set(t){pause();now=max(0,min(duration,t));sync();render()}
function toggle(){if(playing){pause();sync();render()}else start()}
function returnView(){pause();render()}
$('#detailLaunch').addEventListener('click',()=>{now=0;start()});
$('#toVessel').addEventListener('click',()=>{returnView();sync()});
$('#mHome').addEventListener('click',()=>set(0));go.addEventListener('click',toggle);
seek.addEventListener('pointerdown',()=>{pause();render()});
seek.addEventListener('input',()=>set(Number(seek.value)));
const stills=[7.11,13.29,25.96,34.6,43.27,51.5];
tabs.forEach((b,i)=>{
 b.title='この場面で止める';b.addEventListener('click',()=>set(stills[i]))
});
speeds.forEach(b=>b.addEventListener('click',()=>{
 speed=Number(b.dataset.mrate);speeds.forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
}));
names.addEventListener('change',()=>draw(now));
document.addEventListener('vesselcontrol',()=>{if(playing)returnView()});
document.addEventListener('visibilitychange',()=>last=0);
document.addEventListener('keydown',e=>{
 if(e.target.closest('button,input,a,summary')||e.altKey||e.metaKey||e.ctrlKey||root.getBoundingClientRect().top>=innerHeight*.35)return;
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();set(now+(e.key==='ArrowRight'? .5 : -.5))}
});
if('ResizeObserver' in window)new ResizeObserver(fit).observe(canvas);
function openClot(){
 if(window.location?.hash==='#clot')set(stills[3])
}

// Each player has its own clock. Restore both without triggering a new sync.
window.MieruLesson={
 capture:()=>[
  +$('#seek').value,$('#labels').checked,+$('[data-rate][aria-pressed="true"]').dataset.rate,
  Math.round(now*1000),names.checked,speed,root.getBoundingClientRect().top<innerHeight*.35
 ],
 restore(a){
  if(!Array.isArray(a)||a.length!==7)return false;
  const [v,labels,rate,ms,mLabels,mRate,molecular]=a;
  const upper=[...document.querySelectorAll('[data-rate]')].find(b=>+b.dataset.rate===rate);
  const lower=speeds.find(b=>+b.dataset.mrate===mRate);
  if(!Number.isFinite(v)||v<0||v>26||!Number.isInteger(ms)||ms<0||ms>duration*1000||
     !upper||!lower||![labels,mLabels,molecular].every(b=>typeof b==='boolean'))return false;
  pause();now=ms/1000;names.checked=mLabels;lower.click();render();
  $('#labels').checked=labels;upper.click();
  $('#seek').value=v;$('#seek').dispatchEvent(new Event('input'));
  if(molecular)root.scrollIntoView({block:'start'});
  else if(['#fibrin','#clot'].includes(location.hash))$('#vessel').scrollIntoView({block:'start'});
  return true
 }
};

window.addEventListener('hashchange',openClot);
window.addEventListener('resize',fit);fit();render();openClot();
})();
