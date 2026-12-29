(() => {
'use strict';
const TAU=Math.PI*2, PI=Math.PI, {sin,cos,sqrt,hypot,abs,min,max,floor}=Math;
const unit=x=>min(1,max(0,x)), mix=(a,b,p)=>a+(b-a)*p;
function sm(a,b,t){const u=unit((t-a)/(b-a));return u*u*(3-2*u)}
const grad=(g,...stops)=>{for(const [t,color] of stops)g.addColorStop(t,color);return g};
const disk=(ctx,x,y,r,color)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill()};
function noise(seed=3){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function surfaceMolecule(g,x,y,height,angle,kind,fine=height>=14){
 if(height<=0)return;
 g.save();g.translate(x,y);g.rotate(angle);g.scale(height/100,height/100);
 g.lineCap=g.lineJoin='round';
 const stress=kind==='stress',foreign=kind==='viral';
 const edge=stress?'#99480c':'#22548b',base=stress?'#f99829':'#599bd7';
 const gloss=stress?'#ffe3a2':'#c7ecff';
 function coat(line=3.2){
  g.fillStyle=grad(g.createLinearGradient(-28,-12,32,-6),[0,gloss],[.34,base],[1,edge]);
  g.fill();g.strokeStyle=edge;g.lineWidth=line;g.stroke()
 }
 g.strokeStyle=edge;g.lineWidth=fine?15:22;g.beginPath();g.moveTo(0,8);g.lineTo(0,-48);g.stroke();
 if(fine){g.strokeStyle=gloss;g.lineWidth=5;g.stroke()}
 if(stress){
  g.beginPath();g.moveTo(-9,-96);g.quadraticCurveTo(0,-106,9,-96);g.lineTo(35,-66);g.quadraticCurveTo(42,-56,30,-47);g.lineTo(10,-29);g.quadraticCurveTo(0,-22,-10,-29);g.lineTo(-30,-47);g.quadraticCurveTo(-42,-56,-35,-66);g.closePath();coat(fine?4:11);
  g.fillStyle='#fff2c4';g.beginPath();g.ellipse(-7,-72,6,12,.7,0,TAU);g.fill();g.restore();return
 }
 if(fine){
  for(const s of [-1,1]){g.beginPath();g.ellipse(14*s,s===1?-41:-39,14.6,s===1?21:24,-s*.27,0,TAU);coat()}
 }
 g.beginPath();g.moveTo(-42,-83);g.bezierCurveTo(-37,-94,-24,-76,0,-76);
 g.bezierCurveTo(24,-76,37,-94,42,-83);g.bezierCurveTo(50,-58,30,-54,11,-54);
 g.bezierCurveTo(-14,-51,-49,-53,-42,-83);g.closePath();coat(fine?3.5:11);
 // Self fragments are a straight chain. The example viral peptide bends up.
 const col=foreign?'#ca176d':'#007970',glint=foreign?'#ff92b6':'#60edcf';
 const contour=foreign?'#891246':'#005d58';
 if(fine){
  for(let i=-3;i<=3;i++){
   const a=10.9*i,b=-87-i*i*.48-(foreign?max(0,2-abs(i))*6.7:0);
   disk(g,a,b,7.4,contour);disk(g,a,b,5.95,col);disk(g,a-1.4,b-2.1,2.85,glint)
  }
 }else{
  g.beginPath();g.moveTo(-34,-91);g.lineTo(0,foreign?-113:-91);g.lineTo(34,-91);
  g.lineWidth=51;g.strokeStyle='#fffafa';g.stroke();g.lineWidth=35;g.strokeStyle=col;g.stroke()
 }
 g.restore()
}
const {drawVirion,drawHost}=(()=>{
 const {sin,cos,PI,max,min,round,exp,sqrt}=Math,full=PI*2;
 const mix=(a,b,p)=>a+(b-a)*p;
 function smooth(a,b,v){const k=min(1,max(0,(v-a)/(b-a)));return k*k*(3-2*k)}
 const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function color(a,b,p){
  const x=parseInt(a,16),y=parseInt(b,16);
  return 'rgb('+[16,8,0].map(i=>round(mix(x>>i&255,y>>i&255,p))).join(',')+')'
 }
 function gradient(gr,...s){for(const [v,c] of s)gr.addColorStop(v,c);return gr}
 function circle(g,x,y,r,col){g.beginPath();g.arc(x,y,r,0,full);g.fillStyle=col;g.fill()}
 function line(g,p,width,col){g.strokeStyle=col;g.lineWidth=width;g.stroke(p)}
 function contour(n,point){
  const p=new Path2D();let x,y;
  for(let j=-1;j<=n;j++){
   const [a,b]=point(full*j/n);
   if(!j)p.moveTo((a+x)/2,(b+y)/2);
   else if(j>0)p.quadraticCurveTo(x,y,(a+x)/2,(b+y)/2);
   x=a;y=b
  }
  p.closePath();return p
 }
 function buffer(g,s){
  if(typeof OffscreenCanvas==='function')return new OffscreenCanvas(s,s);
  if(typeof document!=='undefined'){const a=document.createElement('canvas');a.width=a.height=s;return a}
  try{return new g.canvas.constructor(s,s)}catch{return null}
 }
 let grain;
 function texture(g,p,w=1060,opacity=.17){
  if(!grain){
   grain=buffer(g,256);if(!grain)return;
   const b=grain.getContext('2d'),n=rng(7254);
   for(let i=0;i<3600;i++){
    const r=.35+(i%4?1.45:6)*n();
    circle(b,256*n(),256*n(),r,i%2?'#ffffff6b':'#41196030')
   }
  }
  g.save();g.clip(p);g.globalAlpha*=opacity;g.drawImage(grain,-w/2,-w/2,w,w);g.restore()
 }
 function shell(g,p,high,base,rim,edge,r=448){
  g.save();g.lineJoin='round';
  g.fillStyle=gradient(g.createRadialGradient(-r*.32,-r*.50,0,0,0,r*1.07),
    [0,high],[.57,base],[1,rim]);
  g.fill(p);texture(g,p,r*2.56,.11);
  g.clip(p);
  line(g,p,r*.16,'#5e36450b');line(g,p,r*.095,'#ffffff45');
  const lighting=gradient(g.createLinearGradient(0,-r,0,r),[0,'#ffffffd9'],[.56,'#ffffff78'],[1,'#44246627']);
  line(g,p,r*.055,lighting);line(g,p,r*.025,edge);
  g.restore();line(g,p,r*.008,edge)
 }
 function nuclear(g,p,r,condense=0){
  const a=condense;
  g.save();g.lineJoin='round';
  g.fillStyle=gradient(g.createRadialGradient(-r*.31,-r*.47,1,0,0,r*1.1),
   [0,color('d183d0','9651ac',a)],[.65,color('ac52af','672b82',a)],[1,color('793298','45205e',a)]);
  line(g,p,r*.13,'#7944961a');g.fill(p);
  texture(g,p,2.66*r,.33);
  g.clip(p);
  line(g,p,r*.13,'#72287422');line(g,p,r*.048,'#6c2a764d');
  line(g,p,r*.021,'#fff6ff59');g.restore()
 }
 // Build compact, antialiased sprites once. Rotate the actual particles,
 // leaving the host cell membrane and the individual particles independent.
 const virusImages=[];
 function virionShape(g,detail){
  g.lineCap='round';g.lineJoin='round';
  const count=detail?13:8;
  for(let k=0;k<count;k++){
   const a=k*full/count+.035*sin(k*4),c=cos(a),s=sin(a);
   g.beginPath();g.moveTo(56*c,56*s);g.lineTo(87*c,87*s);
   g.lineWidth=detail?7:11;g.strokeStyle='#8f2064';g.stroke();
   circle(g,89*c,89*s,detail?8.8:11,'#8a175a');
   if(detail)circle(g,89*c-1.2,89*s-1.8,5,'#f677b5')
  }
  circle(g,0,0,70,'#881557');
  circle(g,0,0,63,gradient(g.createRadialGradient(-23,-27,3,0,0,66),
     [0,'#ffbcdd'],[.5,'#f45e9c'],[.82,'#ca337d'],[1,'#ff8ab3']));
  if(detail){
   const p=contour(6,a=>[49*cos(a),49*sin(a)]);
   g.fillStyle='#91206c';g.fill(p);line(g,p,3.6,'#ffd4eb');
   p.closePath();
   g.beginPath();g.moveTo(-24,-4);g.bezierCurveTo(-8,-48,18,6,-1,15);
   g.bezierCurveTo(-19,24,-18,-19,7,-12);g.bezierCurveTo(21,-8,24,6,18,14);
   g.strokeStyle='#ffbed9';g.lineWidth=6;g.stroke()
  }else circle(g,1,3,30,'#921661')
 }
 function virion(g,x,y,r,t=0){
  if(!(r>.1))return;
  const tier=r<15?0:r<44?1:2,s=[28,88,256][tier];
  if(!virusImages[tier]){
   const img=buffer(g,s);
   if(img){const ctx=img.getContext('2d');ctx.translate(s/2,s/2);ctx.scale(s/208,s/208);virionShape(ctx,tier>0);virusImages[tier]=img}
  }
  g.save();g.translate(x,y);g.rotate(t*.68);
  if(virusImages[tier]){g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';g.drawImage(virusImages[tier],-r,-r,r*2,r*2)}
  else{g.scale(r*.01,r*.01);virionShape(g,tier>0)}
  g.restore()
 }
 function host(g,x,y,size,t=0,infection=0,death=0,seed=0,style='typical'){
  if(!(size>0))return;
  const m=smooth(.04,.81,infection),d=smooth(.02,.94,death),pinch=smooth(.12,.69,death);
  const shrivel=1-.64*d,rot=seed*2.4,rnd=rng(round(129031+seed*301.41));
  g.save();g.translate(x,y);g.scale(size/1000,size/1000);
  const bleb=(i)=>smooth(.13+.034*i,.52+.028*i,death);
  for(let i=0;i<7&&death>.13;i++){
   const a=i*full/7+.16*cos(i*2.9)+rot,k=bleb(i);
   if(!k)continue;
   const r=(73+23*sin(i*1.72+rot))*k;
   const reach=mix(375*shrivel,314+37*cos(i*2.1),smooth(.44+.03*i,.93+.01*i,death));
   const px=reach*cos(a),py=reach*sin(a);
   g.save();g.translate(px,py);
   const q=contour(18,b=>[r*cos(b),r*.91*sin(b)]);
   shell(g,q,'#f8daed','#e6b7d3','#d895c2','#a76594',r);
   if(i%2===0)circle(g,-.13*r,.1*r,.43*r,'#7b3b8d');
   g.restore()
  }
  g.scale(shrivel,shrivel);
  const radius=a=>{
   const b=a+rot;
   const r=438+27*sin(3*b+.06*t)+15*cos(5*b+.15*sin(.6*t))+8*sin(7*b-.6*t)
    +9*cos(2*b+.21*t)+pinch*(32*cos(8*b+rot+t*.4)+12*sin(13*b));
   return r
  };
  const p=contour(62,a=>{
   const r=radius(a);return [r*cos(a)*1.026,r*sin(a)*.956]
  });
  shell(g,p,color('fff2db','ffdded',m),color('ffcfad','eeabd1',m),color('f1a789','d78ebb',m),color('c17964','a14986',m));
  g.save();g.clip(p);
  g.save();g.translate(-30+cos(rot)*27,18*sin(rot));g.rotate(.17+.47*cos(rot));
  g.scale(1-.35*pinch,1-.40*pinch);
  const nucleus=contour(34,a=>{
   const r=1+.029*sin(3*a+rot)+.013*cos(5*a+rot)+.14*pinch*cos(4*a);
   return [r*176*cos(a),r*150*sin(a)]
  });
  nuclear(g,nucleus,169,pinch);g.restore();
  if(infection>.12){
   for(let i=0;i<13;i++){
    const k=smooth(.12+i*.057,.29+i*.057,infection)*(1-smooth(.06,.72,death));if(!k)continue;
    const a=rot+i*2.40+.044*sin(1.27*t+2*i),r=263+74*rnd()+15*cos(t*1.5+i);
    virion(g,r*cos(a),r*sin(a),k*(40+15*rnd()),t+i*3.71)
   }
  }
  g.restore();
  if(typeof style==="function")style(g,radius);
  g.restore()
 }
 return {drawVirion:virion,drawHost:host};
})();


// All coordinates represent a schematic field. Time is shared by both pathways.
const times=[0,6,18,34,50,74,84];
const phaseAt=t=>max(0,times.slice(0,-1).filter(v=>v<=t).length-1);
const colors={b:'#007a75',h:'#3569ac',k:'#6845ad',v:'#a82a68',d:'#237751',m:'#8b5716',ink:'#203f53'};
const family='"Hiragino Sans","Yu Gothic",Meiryo,"Noto Sans CJK JP",sans-serif';
const styles={
 b:['#effffb','#bdf4ea','#74d6cf','#1d9f9a'],
 h:['#f2f8ff','#dceeff','#9ac5ff','#5a76b7'],
 k:['#f9f4ff','#e8dbff','#bfa0f5','#7f5cbb']
};
function save(g,fn){g.save();fn();g.restore()}
function fade(g,k,fn){if(k>.001)save(g,()=>{g.globalAlpha*=unit(k);fn()})}
function ell(g,x,y,rx,ry,a,c,s,w=1){g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}}
function segment(g,x,y,X,Y,w,c){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function glow(g,x,y,r,col){
 disk(g,x,y,r,grad(g.createRadialGradient(x,y,0,x,y,r),[0,col+'9a'],[.55,col+'44'],[1,col+'00']))
}
function cap(g,x,y,X,Y,w,a,b){
 segment(g,x,y,X,Y,w,a);segment(g,x,y,X,Y,w*.7,b);
 segment(g,x-w*.1,y-w*.12,X-w*.1,Y-w*.12,w*.19,'#ffffff8a')
}
// The two variable domains form a single concave binding site at each tip.
// The same radius and centre are used to draw the antigen and its complementary arc.
const armAngle=Math.atan2(19,24), armLength=Math.hypot(19,24);
const headRadius=r=>.10*r, seat=(s,head)=>armLength*s+.71*head;
function antibody(g,x,y,s,angle=0,head=5.75*s,halfAngle=armAngle){
 save(g,()=>{
  g.translate(x,y);g.rotate(angle);g.scale(s,s);
  g.lineCap=g.lineJoin='round';
  const line='#00656b',a=head/s,L=seat(1,a),edge=1.8;
  const radius=a+edge/2,bend=1.22,lip=L-radius*cos(bend),w=radius*sin(bend),width=a+2.8;
  for(const side of [-1,1]){
   segment(g,side*2.55,0,side*2.55,21,6.7,line);
   segment(g,side*2.55,0,side*2.55,21,4.05,'#12bbb3');
   segment(g,side*2.55-.6,6,side*2.55-.6,19,1.28,'#acf9ef');
  }
  for(const side of [-1,1])save(g,()=>{
   g.rotate(-PI/2+side*halfAngle);
   segment(g,0,0,19,0,10.1,line);
   segment(g,.6,0,19,0,7.1,'#0ab3ae');
   segment(g,5,-1.5,16,-1.5,1.6,'#a7fff6');
   // The inner edge of the outline exactly touches the pink protein.
   g.beginPath();g.moveTo(16.7,-5.1);
   g.bezierCurveTo(19,-5.5,23,-width,lip-2.5,-width);
   g.quadraticCurveTo(lip+1.4,-width,lip,-w);
   g.arc(L,0,radius,PI+bend,PI-bend,true);
   g.quadraticCurveTo(lip+1.4,width,lip-2.5,width);
   g.bezierCurveTo(23,width,19,5.5,16.7,5.1);
   g.bezierCurveTo(13.8,4.1,13.7,1,15.8,0);
   g.bezierCurveTo(13.7,-1,13.8,-4.1,16.7,-5.1);
   g.closePath();
   g.fillStyle=grad(g.createLinearGradient(19,-width,26,width),[0,'#47d8c8'],[.33,'#a8fff0'],[.73,'#41dbce'],[1,'#13b3b9']);
   g.strokeStyle=line;g.lineWidth=edge;g.fill();g.stroke();
   segment(g,15.5,0,L-radius,0,1.32,'#08787d');
   segment(g,18,-3,24,-width*.53,1.54,'#f1fffa');
  });
  disk(g,0,0,3.5,'#0db4ad')
 })
}
function membranePath(g,r,t,rough=.014){
 g.beginPath();
 for(let i=0;i<=112;i++){
  const a=i*TAU/112,b=r*(1+rough*(sin(3*a+.64*t)+.56*cos(7*a-.72*t)+.48*sin(12*a+t)));
  if(i)g.lineTo(b*cos(a),b*sin(a));else g.moveTo(b*cos(a),b*sin(a))
 }g.closePath()
}
function nucleus(g,x,y,r,t,special=false){
 save(g,()=>{
  g.translate(x,y);g.scale(1,.96);
  membranePath(g,r,t*.63,.021);
  g.fillStyle=grad(g.createRadialGradient(-r*.33,-r*.42,1,0,0,1.05*r),[0,'#dfb4f2'],[.38,'#b884dc'],[.84,'#915bbb'],[1,'#7641a1']);
  g.fill();g.strokeStyle='#764294';g.lineWidth=1.6;g.stroke();g.clip();
  for(let j=0;j<146;j++){
   const a=j*2.39996,b=r*Math.sqrt((j+.4)/146),q=b*cos(a)+1.35*cos(3*j),z=b*sin(a)+1.51*sin(5*j);
   ell(g,q,z,r*(.046+.029*cos(2*j)),r*(.076+.042*sin(7*j)),a,j%3?'#602a8a16':'#f7e1fc31')
  }
  for(let j=0;j<(special?9:5);j++){
   const a=j*TAU/(special?9:5);
   ell(g,.79*r*cos(a),.79*r*sin(a),r*.16,r*.11,a,special?'#5b258752':'#642d8e1e')
  }
  glow(g,-.4*r,-.42*r,r*.65,'#fae1ff')
 })
}
// Each exocytosis event uses the same membrane position for docking and release.
const dockingOrder=[4,11,5,10,3,12];
const granuleTime=j=>11.02+dockingOrder.indexOf(j)*.363;
const granuleAngle=j=>(j-7.5)*.133;
function lymph(g,x,y,r,type,t,activation=0,focus=0,plasma=0,skip=false,releaseTime=-1){
 save(g,()=>{
  g.translate(x,y);g.scale(r/90,r/90);
  const pal=styles[type],B=type==='b';
  if(activation>0)fade(g,activation,()=>{
   glow(g,0,0,130,pal[2]);
   for(let j=0;j<2;j++){
    const p=(.46*t+j*.5)%1;ell(g,0,0,92+p*24,92+p*24,0,null,pal[3]+Math.round(126*(1-p)).toString(16).padStart(2,'0'),2)
   }
  });
  if(B)fade(g,1-sm(.01,.24,plasma),()=>{
   for(let j=0;j<8;j++){
    if(skip&&j===0)continue;
    const a=j*TAU/8+(r<55?.32:0)+.035*sin(t+j*4);
    antibody(g,104.8*cos(a),104.8*sin(a),.82,a+PI/2)
   }
  });
  g.scale(1+.13*plasma,1-.052*plasma);
  membranePath(g,90,t);
  g.fillStyle=grad(g.createRadialGradient(-24,-36,4,0,0,93),[0,pal[0]],[.64,pal[1]],[.91,pal[2]],[.986,pal[1]],[1,pal[3]]);
  g.fill();g.strokeStyle=pal[3];g.lineWidth=2.15;g.stroke();
  g.clip();g.lineWidth=7;g.strokeStyle='#ffffff73';g.stroke();
  for(let i=0;i<91;i++){
   const a=i*2.3998,b=(59+i*29%32),r0=1+1.8*(.5+.5*sin(38*i));
   disk(g,b*cos(a),b*sin(a),r0,i%3?'#ffffff9c':pal[3]+'4a')
  }
  // Five simplified ER cisternae curve around the right side of the nucleus.
  if(plasma>0)fade(g,plasma,()=>{
   g.lineCap='round';
   for(let j=0;j<5;j++){
    const x=-3+14.3*j,h=55-2.2*j-.6*j*j,bend=24-2.5*j;
    g.beginPath();g.moveTo(x,-h);
    g.bezierCurveTo(x+bend,-.58*h,x+bend,.58*h,x,h);
    g.strokeStyle='#22647c';g.lineWidth=7.2;g.stroke();
    g.strokeStyle='#a3e2e4';g.lineWidth=2.8;g.stroke()
   }
  });
  const left=type==='k'?(-3-15*max(0,focus)):2.6;
  nucleus(g,mix(left,-34,plasma),mix(-1.6,6,plasma),mix(type==='k'?58:64,39,plasma),t,plasma>.5);
  if(type==='k'&&focus>=0){
   for(let j=0;j<16;j++){
    const a=(j-7.5)*TAU/16+.11*sin(3*j+t*.35),a2=granuleAngle(j);
    const b=73+4*cos(j*9)+1.1*sin(t+4*j),r2=63+j%2*15;
    const age=dockingOrder.includes(j)?releaseTime-granuleTime(j):-2;
    if(age>.2)continue;
    const d=mix(mix(b,r2,focus),89,sm(-.42,.08,age)),theta=mix(a,a2,focus);
    const X=d*cos(theta),Y=d*sin(theta),R=3.7+(j%3)*.68+1.23*focus;
    fade(g,1-sm(-.02,.19,age),()=>{
     disk(g,X,Y,R,'#88346a');disk(g,X,Y,R*.77,'#fdabd1');
     for(let n=0;n<3;n++)disk(g,X+R*.39*cos(n*TAU/3),Y+R*.39*sin(n*TAU/3),R*.24,'#bd276a')
    })
   }
  }
  g.beginPath();g.arc(0,0,84,3.43,4.73);g.lineWidth=3.6;g.strokeStyle='#ffffffae';g.stroke()
 })
}
// The enlarged particle has the same 13 spikes, pink envelope and RNA as drawVirion.
function spikeAngle(i){return TAU*i/13+.035*sin(4*i)}
function closeVirus(g,x,y,r,a){
 save(g,()=>{
  g.translate(x,y);g.rotate(a);g.scale(r/100,r/100);
  for(let i=0;i<13;i++)save(g,()=>{
   g.rotate(spikeAngle(i));cap(g,60,0,89,0,8,'#a11e60','#ec579d');
   disk(g,90,0,10,'#9d1856');disk(g,90,0,8.1,grad(g.createRadialGradient(87,-3,1,90,0,10),[0,'#ffe5f3'],[.44,'#f777b5'],[1,'#af2367']))
  });
  disk(g,0,0,72,'#9d1b5e');
  disk(g,0,0,69.5,grad(g.createRadialGradient(-28,-26,2,0,0,70),[0,'#ffe3f1'],[.48,'#ff91bf'],[.87,'#da3b86'],[1,'#ff96bd']));
  for(let k=0;k<42;k++){
   const b=k*TAU/42;disk(g,65*cos(b),65*sin(b),2.25,'#ffd8eaad')
  }
  g.beginPath();for(let i=0;i<=6;i++){
   const b=(i+.5)*TAU/6;g.lineTo(49*cos(b),49*sin(b))
  }g.closePath();g.fillStyle=grad(g.createLinearGradient(-10,-45,10,45),[0,'#c04e92'],[1,'#862563']);g.fill();
  g.strokeStyle='#ffe0ed';g.lineWidth=3.1;g.stroke();
  g.strokeStyle='#ffcde6';g.lineWidth=5;
  g.beginPath();g.moveTo(-28,-8);g.bezierCurveTo(-2,-51,26,1,-2,13);g.bezierCurveTo(-26,24,-17,-20,6,-13);g.bezierCurveTo(24,-6,24,8,15,20);g.stroke()
 })
}
function coated(g,x,y,r,a,t,k=1,s=1){
 closeVirus(g,x,y,r,a);
 const seq=[0,3,6,8,11];
 for(let j=0;j<seq.length;j++){
  const b=a+spikeAngle(seq[j]),join=sm(j*.126,.47+j*.126,k);
  const dist=(1-join)*min(55+22*cos(j*8),j===1?26:j===3?36:70),S=s*(1+.05*sin(j*6)),R=.9*r+seat(S,headRadius(r))+dist;
  const side=j%2?1:-1;
  // Align one antigen-binding tip, rather than the hinge, to a spike.
  const A=b-PI/2-side*armAngle+(1-join)*.32*sin(t+j*7);
  antibody(g,x+R*cos(b),y+R*sin(b),S,A,headRadius(r))
 }
}
function receptor(g,x,y,r,dir){
 save(g,()=>{g.translate(x,y);g.rotate(dir);g.scale(r/100,r/100);
  for(const s of [-1,1]){
   cap(g,0,9*s,54,10*s,19,'#55358c','#a587e1');
   cap(g,36,11*s,54,11*s,30,'#59348d','#b790f1');
   cap(g,74,15*s,91,18*s,31,'#543184','#bd9bf8')
  }
 })
}
function mhcII(g,x,y,length){
 save(g,()=>{
  g.translate(x,y);g.scale(length/100,length/100);
  for(const side of [-1,1]){
   cap(g,-3,side*14,45,side*15,16,'#22548b','#74bfec');
   cap(g,36,side*17,69,side*21,30,'#22548b','#74bfec');
   cap(g,69,side*4,72,side*36,20,'#22548b','#5ba3da')
  }
  for(let j=-4;j<=4;j++){
   const X=86+abs(j)*1.5+11*max(0,1-abs(j)*.6),Y=10*j;
   disk(g,X,Y,7,'#94154a');disk(g,X,Y,5.6,'#ff5197')
  }
 })
}
const mainMHC=210, mainTCR=47;
function target(g,x,y,r,t,death=0){
 drawHost(g,x,y,r/.446,t,1,death,1.11,(g,rad)=>{
  fade(g,1-sm(.04,.43,death),()=>{
   for(let j=0;j<8;j++){
    const a=PI+TAU*j/8,rr=rad(a)-4;
    surfaceMolecule(g,rr*cos(a)*1.026,rr*sin(a)*.956,j===0?mainMHC:115,a+PI/2,j%3===0?'viral':'self',true)
   }
  })
 })
}
function arrows(g,x,y,X,Y,c){
 const a=Math.atan2(Y-y,X-x);
 g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);
 g.moveTo(X-10*cos(a-.56),Y-10*sin(a-.56));g.lineTo(X,Y);g.lineTo(X-10*cos(a+.56),Y-10*sin(a+.56));g.stroke()
}
// The cup, trailing body and ruffles share one continuous membrane.
// Positive distances are cytoplasm. The open channel turns into a closed
// phagosome only where the two advancing lips actually touch.
// Three particles. Each outer antibody binds one particle at two points.
// Three more antibodies span neighbouring particles. Their binding pockets
// are placed on the actual spike heads, even as the complex changes scale.
function immuneComplex(t){
 const r=17.4,s=.405,L=seat(s,headRadius(r)),orbit=27.2;
 const p=sm(52.3,56.8,t),delta=15*(1-p),rot=-.21*(1-sm(52,59,t))+.10*sm(65,67,t);
 const particles=[],bonds=[];
 for(let i=0;i<3;i++){
  const d=rot+i*TAU/3,a=d+PI-(spikeAngle(2)+spikeAngle(-2))*.5;
  particles.push({x:(orbit+delta)*cos(d),y:(orbit+delta)*sin(d),a,d})
 }
 function site(i,n,fixed){
  const v=particles[i],d=v.a+spikeAngle(n),R=orbit+(fixed?0:delta);
  return [R*cos(v.d)+.9*r*cos(d),R*sin(v.d)+.9*r*sin(d)]
 }
 function join(i,bridge){
  const [a,b]=bridge?[site(i,-2,true),site((i+1)%3,2,true)]:[site(i,5,false),site(i,8,false)];
  const dx=(b[0]-a[0])*.5,dy=(b[1]-a[1])*.5,half=hypot(dx,dy);
  const x=(a[0]+b[0])*.5,y=(a[1]+b[1])*.5;
  const flip=dy*x-dx*y>0?1:-1;
  const axis=Math.atan2(-dx*flip,dy*flip),q=i===0?1:i===1?2:0;
  const start=bridge?52.12+.47*q:49.86+.42*q,end=bridge?56.8:52.26+.48*q;
  const away=1-sm(start,end,t);
  const offset=sqrt(max(0,L*L-half*half))+away*(bridge?37:i===0?13:20);
  const X=x+offset*cos(axis),Y=y+offset*sin(axis);
  const theta=axis+away*.24*sin(t*.88+i*3);
  const bend=mix(Math.asin(half/L),armAngle,away);
  bonds.push({X,Y,theta,bend,bridge,opacity:sm(start-.36,start+.37,t),
   tipX:X+21*s*cos(theta),tipY:Y+21*s*sin(theta)})
 }
 for(let i=0;i<3;i++){join(i,false);join(i,true)}
 return {particles,bonds,r,s}
}
function paintComplex(g,z,model){
 const {particles,bonds,r,s}=model;
 save(g,()=>{
  g.translate(z.px,z.py);g.scale(z.magnify,z.magnify);
  for(const v of particles)closeVirus(g,v.x,v.y,r,v.a);
  for(const m of bonds)fade(g,m.opacity,()=>antibody(g,m.X,m.Y,s,m.theta-PI/2,headRadius(r),m.bend))
 })
}
function complexScene(t){
 const z=phagocyte.geometry(max(0,t-59.4),t);
 const frame=sm(56.7,60.5,t);
 z.px=mix(157,z.px,frame);
 z.magnify=mix(1.78,1,frame);
 return z
}

const phagocyte=(()=>{
 const N=248,mid=N/2,S=.5,scale=3;
 let model;
 function canvasFor(g,size){
  if(typeof OffscreenCanvas==='function')return new OffscreenCanvas(size,size);
  if(typeof document!=='undefined'){const e=document.createElement('canvas');e.width=e.height=size;return e}
  return new g.canvas.constructor(size,size)
 }
 function setup(g,pic){
  const f=new Float32Array(N*N),canvas=canvasFor(g,N*scale),out=canvas.getContext('2d'),img=out.createImageData(N*scale,N*scale);
  const pal=[[255,239,190],[248,210,115],[183,129,30]];
  // Extract only the kidney-shaped nucleus of the original cell illustration.
  const nuc=canvasFor(g,420),ctx=nuc.getContext('2d');
  ctx.drawImage(pic,0,0,420,420);
  const n=ctx.getImageData(0,0,420,420),v=n.data;
  for(let i=0;i<v.length;i+=4)v[i+3]*=sm(1,29,v[i+2]-v[i+1])*sm(2,29,v[i]-v[i+1]);
  ctx.putImageData(n,0,0);
  return {f,canvas,out,img,nuc,N,mid,gsize:S,pal,kind:0,lighting:colorsFor({pal,kind:0}),pixels:new Uint32Array(img.data.buffer)}
 }
function sweep(c,x1,y1,x2,y2,r1,r2,blend){
 const {N,mid,gsize:S,f}=c;
 const pad=max(r1,r2)+blend+4;
 const x0=max(0,floor(mid+S*(min(x1,x2)-pad))),xe=min(N,Math.ceil(mid+S*(max(x1,x2)+pad)));
 const y0=max(0,floor(mid+S*(min(y1,y2)-pad))),ye=min(N,Math.ceil(mid+S*(max(y1,y2)+pad)));
 const dx=x2-x1,dy=y2-y1,inv=1/max(1e-10,dx*dx+dy*dy),dr=r2-r1;
 const scale=.25/blend;
 for(let j=y0;j<ye;j++){
  let v=(j-mid)/S-y1;
  for(let k=x0,i=j*N+x0;k<xe;k++,i++){
   const u=(k-mid)/S-x1,p=unit((u*dx+v*dy)*inv);
   const a=u-p*dx,b=v-p*dy;
   const d=r1+p*dr-sqrt(a*a+b*b),old=f[i],m=max(0,blend-abs(d-old));
   f[i]=max(old,d)+m*m*scale;
  }
 }
}
function colorsFor(c) {
 const lut=new Uint32Array(65*256),[base,shade,lip]=c.pal;
 for(let i=0;i<=64;i++){
  const n=i/32-1;
  for(let j=0;j<256;j++){
   const z=j/255;
   const a=Math.exp(-z*3.62)*(.9-.20*n);
   const b=Math.exp(-z*(c.kind===2?15:26))*(c.kind===2?.97:.87);
   const ridge=Math.exp(-((z-.133)**2)*295)*(.46+.36*n)+.075*Math.exp(-((z-.25)**2)*43);
   let color=0xff000000;
   for(let k=0;k<3;k++){
    const m=mix(mix(base[k],shade[k],a),lip[k],b);
    color|=Math.round(mix(m,255,unit(ridge)))<<(k*8);
   }
   lut[i*256+j]=color;
  }
 }
 return lut;
}
function depthField(c){
 const {f,N,gsize}=c;
 const inc=1/gsize,diag=1.4142*inc,limit=inc*1.05;
 for(let j=1;j<N-1;j++)for(let i=j*N+1,end=i+N-2;i<end;i++)if(f[i]>limit){
   let low=min(f[i-1],f[i-N])+inc;
   let side=min(f[i-N-1],f[i-N+1])+diag;
   f[i]=min(low,side,24);
 }
 for(let j=N-2;j>0;j--)for(let i=(j+1)*N-2,end=j*N;i>end;i--)if(f[i]>limit){
   const low=min(f[i+1],f[i+N])+inc,side=min(f[i+N+1],f[i+N-1])+diag;
   f[i]=min(f[i],low,side);
 }
}
 // Reuse the light falloff of the immune-cell illustrations, measured from the
 // current boundary, including the surface facing the captured particle.
 function drawSurface(c){
  const {f,img,out,pixels,lighting}=c,W=N*scale;
  const thin=.51/(S*scale),offset=(1/scale-1)/2;
  pixels.fill(0);
  for(let y=scale;y<W-scale;y++){
   const gy=y/scale+offset,iy=gy|0,wy=gy-iy;
   for(let x=scale,i=y*W+scale;x<W-scale;x++,i++){
    const gx=x/scale+offset,ix=gx|0,k=iy*N+ix;
    if(f[k]<-3.2)continue;
    const wx=gx-ix,A=f[k],B=f[k+1],C=f[k+N],D=f[k+N+1];
    const a=A+(B-A)*wx,b=C+(D-C)*wx,d=a+(b-a)*wy;
    if(d< -thin)continue;
    let col;
    if(d>=21)col=0xffbeefff;
    else{
     const dx=(B-A)*(1-wy)+(D-C)*wy;
     const light=min(64,max(0,32.5+7.3*dx+14.2*(b-a)))|0;
     col=lighting[light*256+max(0,d*255/21)|0];
    }
    if(d<thin)col=(col&0xffffff)|((255*(.5+S*scale*d))<<24);
    pixels[i]=col
   }
  }
  out.putImageData(img,0,0)
 }
 // Cross-section of a maturing phagosome and the lysosome approaching it.
 const lr=19.5, docking=-.834;
 const direction=[-.13,.85,-1.55,2.29,-2.5];
 function chemistry(z){
  const {x,y,px,py,R,t}=z,travel=sm(65.64,68.10,t),relax=sm(68.10,70.17,t);
  const D=R+lr-(2*lr+.24)*relax;
  const lx=mix(x+50,px+D*cos(docking),travel),ly=mix(py-63,py+D*sin(docking),travel)-6.4*sin(PI*travel);
  const visible=sm(65.14,65.94,t);
  const enzymes=[];
  for(let i=0;i<5;i++){
   const q=TAU*[0,1,4,2,3][i]/5-.82,t0=68.78+.05*[4,1,2,0,0][i];
   const drift=10.75+.8*sin(2.4*t+i*2),start=q+.126*sin(1.85*t+i);
   const sx=lx+drift*cos(start),sy=ly+drift*sin(start);
   const flow=sm(t0,t0+.84,t),fan=sm(68.80,70.18+.11*i,t);
   const bite=sm(70.09+.22*i,72.31+.18*i,t),retreat=sm(72.42+.14*i,73.99,t);
   const rad=55+sin(PI*fan)*(i===0?4:i<3?-11:-1)-44*bite+(13+4*(i%3))*retreat;
   const a=docking+direction[i]*fan+.18*sin(t*2.08+i)*bite;
   const X=mix(sx,px+rad*cos(a),flow),Y=mix(sy,py+rad*sin(a),flow);
   enzymes.push({X,Y,flow,bite,retreat})
  }
  return Object.assign(z,{lx,ly,visible,relax,D,enzymes,ex:enzymes[0].X,ey:enzymes[0].Y})
 }
 // The two membranes meet tangentially. A pair of concave arcs grows
 // around the pore, then smooths out as the smaller lobe merges.
 function lumen(g,z){
  const {px,py,R,D,lx,ly,t,visible,relax}=z;
  const mixed=sm(68.8,70.9,t),join=t>68.10&&D>R-lr+.001;
  const edge=grad(g.createLinearGradient(0,0,101,0),[0,'#be8028'],[.60,'#bc7d29'],[.88,'#597da5'],[1,'#2858a9']);
  save(g,()=>{
   g.translate(px,py);g.rotate(docking);
   g.beginPath();
   if(join){
    const k=.001+29*sm(68.10,69.85,t);
    const u=(D*D+(R+k)**2-(lr+k)**2)/(2*D),v=sqrt(max(0,(R+k)**2-u*u));
    const alpha=Math.atan2(v,u),beta=Math.atan2(v,D-u);
    g.arc(0,0,R,alpha,TAU-alpha);
    g.arc(u,-v,k,PI-alpha,beta,true);
    g.arc(D,0,lr,beta-PI,PI-beta);
    g.arc(u,v,k,-beta,alpha-PI,true)
   } else g.arc(0,0,R,0,TAU);
   g.closePath();
   g.fillStyle=grad(g.createRadialGradient(-10,0,1,0,0,R),[0,'#fbffff'],[.82,'#fffdfa'],[1,'#fee9b2']);g.fill();
   save(g,()=>{
    g.clip();
    if(t>68.1){
     const r=lr+118*mixed;
     g.fillStyle=grad(g.createRadialGradient(D,0,0,D,0,r),[0,'#cce3ff'],[.6,'#d7edffbc'],[1,'#eaf8ff00']);g.fillRect(-R-2,-R-2,2*R+2*lr+4,2*R+4)
    }
   });
   g.strokeStyle=t<68.1?'#c18832':edge;g.lineWidth=2.05;g.stroke();
   g.beginPath();g.arc(0,0,R-2,3.32-docking,4.67-docking);g.strokeStyle='#fffefa';g.lineWidth=2.4;g.stroke()
  });
  if(t<=68.10)fade(g,visible,()=>{
   const fill=grad(g.createRadialGradient(lx-5,ly-6,2,lx,ly,lr),[0,'#f6fdff'],[.83,'#cae6ff'],[1,'#93c0f0']);
   ell(g,lx,ly,lr,lr,0,fill,'#2858a9',2.05);
   g.beginPath();g.arc(lx,ly,lr-2.12,3.52,4.74);g.lineWidth=1.55;g.strokeStyle='#fff';g.stroke()
  })
 }
 // Blue enzyme symbols follow the expanding lumen. They cannot pass the
 // membrane until the fusion pore has opened.
 function hydrolases(g,z){
  const {enzymes,t,visible}=z;
  fade(g,visible,()=>enzymes.forEach(({X,Y,flow},i)=>save(g,()=>{
   g.translate(X,Y);g.rotate(.92*sin(2.5*t+i)+i*1.7);
   const r=4.65+flow*.39;
   g.beginPath();g.arc(0,0,r,.49,TAU-.49);g.quadraticCurveTo(-.76,0,r*cos(.49),r*sin(.49));g.closePath();
   g.fillStyle=grad(g.createLinearGradient(-r,-r,r,r),[0,'#83bbff'],[.5,'#3579dc'],[1,'#183eaa']);g.fill();
   g.lineWidth=1.16;g.strokeStyle='#143d8a';g.stroke();
   disk(g,-1.8,-1.65,.99,'#e7f9ff')
  })))
 }

 function degrade(g,z,model){
  const {px,py,t,enzymes}=z;
  if(t<=70.09){paintComplex(g,z,model);return}
  // Each enzyme removes part of the coat along its own trajectory.
  // Opaque, undigested regions retain the original projections and colours.
  save(g,()=>{
   for(let i=0;i<5;i++){
    const {bite}=enzymes[i],theta=docking+direction[i];
    if(!bite)continue;
    for(let j=0;j<=6;j++){
     const q=j/6;
     const first=sm(.82*q,.82*q+.22,bite);
     if(first<.001)continue;
     const d=54-43*q,b=theta+.16*sin(q*5+2*i)*q;
     const X=px+d*cos(b),Y=py+d*sin(b);
     const r=(16.5+5.5*sin(PI*q)+3*q)*first+sm(.85*q+.15,1.03,bite)*6;
     g.beginPath();g.rect(px-75,py-75,150,150);g.moveTo(X+r,Y);
     g.arc(X,Y,r,TAU,0,true);g.closePath();g.clip('evenodd')
    }
   }
   fade(g,1-sm(72.58,73.20,t),()=>paintComplex(g,z,model))
  });
  for(let i=0;i<5;i++){
   const {bite}=enzymes[i];
   const theta=docking+direction[i],turn=model.bonds[i].theta;
   for(let j=0;j<7;j++){
    const q=(j+.32)/7,roll=sm(q-.055,q+.27,bite);
    if(roll<=0)continue;
    const coat=j<2,step=i*7+j;
    const angle=mix(coat?turn:theta,theta+.71*sin(step*2.4)+.24*sin(2*t+step),roll);
    const r=mix(coat?48-j*5:36-j*4.5,11+41*abs(sin(1.78*step+1.24))+.8*sin(step+t),roll);
    const X=px+r*cos(angle),Y=py+r*sin(angle);
    const size=1-.41*sm(72.28,73.90,t);
    fade(g,roll,()=>ell(g,X,Y,(3.6+1.21*sin(step*3))*size,(1.93+.62*cos(step))*size,angle+step+t*.73,
     coat?'#21c9c1':'#ee77b0',coat?'#026c6d':'#aa295e',1.05))
   }
  }
 }
 function geometry(u,t){
  const shrink=sm(-.5,.82,u),approach=sm(.01,1.73,u),advance=sm(1.54,5.36,u);
  const upper=sm(1.42,5.76,u),lower=sm(1.76,5.68,u);
  const seal=sm(5.18,5.66,u),inner=sm(5.42,7.43,u),digest=sm(70.1,73.55,t);
  const px=mix(209,187,shrink)+11*approach+8*advance+39*inner;
  const py=155+3*cos(u*1.41)+2*inner;
  const x=px+175.5+50*(1-approach)-73.5*advance-53*inner;
  const y=py+1.8*sin(u*1.05),R=66.5+2.81*sm(68.24,70.16,t)-3.25*sm(72,73.90,t);
  return chemistry({px,py,x,y,R,shrink,approach,advance,upper,lower,seal,inner,digest,u,t})
 }
 function body(g,pic,z){
  if(!model)model=setup(g,pic);
  const c=model,{f}=c;
  const {x,y,px,py,R,advance,seal,inner,upper,lower,u,t}=z;
  const mx=336,my=156,ox=x-mx,oy=y-my,vx=px-mx,vy=py-my;
  const rx=109+12*advance+12*inner,ry=105-5*advance+5*inner;
  // A slow contraction on the far side and short ruffles mirror the movement
  // of the advancing cytoplasm. The leading edge remains free for the cup.
  for(let j=0,k=0;j<N;j++){
   const b=((j-mid)/S-oy)/ry;
   for(let i=0;i<N;i++,k++){
    const a=((i-mid)/S-ox)/rx;
    f[k]=(1-sqrt(a*a+b*b))*rx
   }
  }
  const lobes=[[-2.31,12,14],[-1.98,12,12],[-1.65,15,14],[-1.22,9,12],[-.91,19,14],[-.46,9,10],[-.15,17,18],[.34,12,11],[.67,14,12],[1.06,10,12],[1.47,16,18],[1.92,11,11],[2.36,10,15]];
  for(let j=0;j<lobes.length;j++){
   const [base,d,w]=lobes[j],ph=u*1.52+2.6*j;
   const b=base+.064*sin(ph*.66),a=b+.07*cos(ph*.57);
   const extra=d+6.5*sin(ph)-w-2*advance;
   sweep(c,ox+(rx-28)*cos(b),oy+(ry-28)*sin(b),ox+(rx+extra)*cos(a),oy+(ry+extra)*sin(a),w+6,w,14)
  }
  for(const sign of [-1,1]){
   const h=sign<0?upper:lower;
   if(h<.0001)continue;
   const extent=h*PI*1.014;
   const size=sm(.005,.168,h);
   let prevX,prevY,w0;
   for(let j=0;j<=33;j++){
    const p=j/33,a=extent*p;
    const w=(23-12*p*p+1.32*sin(4.9*a+sign+1.4*u)+8.6*seal)*size;
    const d=R+w-2.5+2*sm(.72,1,p);
    const X=vx+d*cos(a),Y=vy+sign*d*sin(a);
    if(j)sweep(c,prevX,prevY,X,Y,w0,w,5.5);
    prevX=X;prevY=Y;w0=w
   }
   if(h>.07){
    const a=min(1.18,extent*.84),d=R+21,k=sm(.07,.22,h);
    sweep(c,ox-24,oy+sign*45,vx+d*cos(a),vy+sign*d*sin(a),29*k,17*size*k,18*k)
   }
  }
  // The body follows the cup and the outer folds settle after closure.
  for(const sign of [-1,1]){
   const h=sign<0?upper:lower,amp=sm(.41,.87,h)*(1-sm(.28,.98,inner));
   if(amp<=0)continue;
   const a=sign*(1.74+.085*sin(1.66*t+sign)),ex=1.0+sin(2*t+sign)*.19;
   sweep(c,vx+81*cos(a),vy+81*sin(a),vx+(83+14*amp*ex)*cos(a+.094),vy+(83+14*amp*ex)*sin(a+.094),13*amp,12*amp,9*amp);
  }
  // Once the tips have sealed, the outer cytoplasm fills in behind the
  // phagosome. Its lumen still comes from the same exclusion surface.
  if(seal>.001)sweep(c,vx,vy,ox,oy,(R+29)*seal,73*seal,17);
  for(let j=0,k=0;j<N;j++){
   const b=(j-mid)/S-vy;
   for(let i=0;i<N;i++,k++){
    const a=(i-mid)/S-vx;
    f[k]=min(f[k],sqrt(a*a+b*b)-R)
   }
  }
  depthField(c);drawSurface(c);
  fade(g,seal,()=>{
   disk(g,px,py,R+3,grad(g.createRadialGradient(px-16,py-21,1,px,py,R),[0,'#fbffff'],[.82,'#fffdfa'],[1,'#fee9b2']))
  });
  g.drawImage(c.canvas,mx-mid/S,my-mid/S,N/S,N/S);
  const nx=x+26+15*advance+26*inner,ny=y+2.6*cos(.74*u)+14*sm(5.26,6.39,u);
  save(g,()=>{
   g.translate(nx,ny);g.rotate(-.038+.067*sin(.78*u));
   g.scale(-1+.08*advance,1+.07*advance);
   g.drawImage(c.nuc,-72,-106,228,228)
  });
  fade(g,seal,()=>{
   if(t>65.1){lumen(g,z);return}
   ell(g,px,py,R+.45,R+.45,0,null,'#c18832',1.85);
   g.beginPath();g.arc(px,py,R-2,3.32,4.67);g.strokeStyle='#fffefa';g.lineWidth=2.4;g.stroke()
  })
 }
 // Reuse a resting image before contact instead of rebuilding the
 // membrane field for every frame in the overview.
 let still;
 function waiting(g,pic){
  if(!still){
   still=canvasFor(g,640);
   const p=still.getContext('2d');
   p.scale(2,2);p.translate(-275,0);
   body(p,pic,geometry(0,59.4))
  }
  g.drawImage(still,275,0,320,320)
 }
 return {body,geometry,hydrolases,degrade,waiting}
})();

// The main and close-up views follow the same cell fragments. Stop the
// phagosome clock at sealing, before the separate virus-digestion sequence.
function remainsGeometry(t){
 const X=408+2.2*sin(t*.7),Y=156+2.3*cos(t*.63);
 const wide=sm(59.75,63.6,t),slide=sm(60.4,64,t);
 const z=phagocyte.geometry(max(-.5,(t-62.2)*.8),64.9);
 const px=mix(X,198,wide)+55*z.inner,py=Y;
 const dx=px-z.px+74*(1-slide),dy=py-z.py;
 return {px,py,mx:dx+z.x,my:dy+z.y,z,dx,dy,wide}
}
const field=[560,312],portraitField=[310,480];
function paint(g,side,t,tall,labels,images,focus=null,flowPart=null){
 const [W,H]=tall?portraitField:field, b=side==='b', step=phaseAt(t),local=t-times[step],C=colors;
 g.save();g.lineJoin=g.lineCap='round';
 const seed=noise(432+(b?0:5)),col=b?'#4cc5bd':'#ad96ea';
 for(let i=0;!flowPart&&i<37;i++){
  const x=seed()*W+3*sin(i+t*.48),y=seed()*H+4*cos(i+t*.4);
  if(abs(x/W-.5)<.29&&abs(y/H-.5)<.28)continue;
  const r=1.1+seed()*3;
  if(i%4)disk(g,x,y,r,col+'30');
  else ell(g,x,y,r*1.7,r*1.7,0,col+'0e',col+'30',1.1)
 }
 const tr=(x,y)=>tall?[155-(y-156)*.778,240+(x-280)*.778]:[x,y];
 function pane(fn){
  save(g,()=>{
   if(tall){g.translate(155,240);g.scale(.778,.778);g.rotate(PI/2);g.translate(-280,-156)}
   fn()
  })
 }
 function textAt(txt,x,y,color,size=tall?25:18.5){
  g.font='700 '+size+'px '+family;g.textBaseline='middle';g.textAlign='center';
  g.lineWidth=5;g.strokeStyle='#ffffffee';g.strokeText(txt,x,y);g.fillStyle=color;g.fillText(txt,x,y)
 }
 // Use vertical margins for labels in the narrow two-panel view.
 function tag(txt,x,y,X,Y,color,slot,offset=0,sub=""){
  if(!labels)return;
  [X,Y]=tr(X,Y);const f=tall?min(25,(W-10)/txt.length):18.5;
  if(tall){x=W/2+offset;y=slot===0?21:slot===1?H-21:240}
  let dy=Y<y?-1:1,xx=x,yy=y+dy*f*.79+(sub?f*1.02:0);
  const start=yy+dy*min(abs(yy-Y)*.46,20);
  g.beginPath();g.moveTo(xx,yy);g.lineTo(xx,start);g.lineTo(X,Y);
  g.strokeStyle='#ffffffdf';g.lineWidth=4;g.stroke();
  g.strokeStyle=color+'bd';g.lineWidth=tall?2:1.45;g.stroke();
  disk(g,X,Y,4.35,'#fff');disk(g,X,Y,2.8,color);textAt(txt,x,y,color,f);
  if(sub)textAt(sub,x,y+1.12*f,color,.9*f)
 }
 function sideLabel(txt,X,Y,color,right,dy=0){
  if(!tall||!labels)return;
  const [a,b]=tr(X,Y),cx=right?W-48:48;
  const xx=cx+(right?-1:1)*40;
  const yy=b+(right?6:-9)+dy;
  textAt(txt,cx,yy,color,23);
  segment(g,xx,yy,a,b,4,'#ffffffd6');
  segment(g,xx,yy,a,b,1.8,color);
  disk(g,a,b,4.2,'#fff');disk(g,a,b,2.9,color)
 }
 function subtitle(msg,c,at=28){
  if(labels&&!tall)textAt(msg,W/2,at,c,17.5)
 }
 function overview(){
  if(!b){attack(0,true);return}
  const r=87,angle=-.12+.046*sin(t*.85),x=280+3.6*sin(t),y=156+3*sin(t*.82);
  let leftTip=spikeAngle(8)+angle;
  pane(()=>{
   coated(g,x,y,r,angle,t,1,1.14);
   const free=[[78,183,.93,1.02],[123,254,.68,1.8],[463,72,.86,-1.54],[490,145,.65,-.87]];
   free.forEach(([a,z,sz,dir],i)=>antibody(g,a+8*sin(t*.68+i*4),z+5*cos(t+i*1.2),sz,dir+.15*sin(t+i)))
  });
  tag('抗体',99,46,x+(r+34)*cos(leftTip),y+(r+34)*sin(leftTip),C.b,0);
  tag('ウイルス',466,260,x+40,y+21,C.v,1);
  const tip=spikeAngle(11)+angle,X=x+(r+6)*cos(tip),Y=y+(r+6)*sin(tip);
  if(tall)sideLabel('可変部',x+(r+6)*cos(spikeAngle(3)+angle),y+(r+6)*sin(spikeAngle(3)+angle),C.b,false,-39);
  else tag('可変部',393,24,X,Y,C.b,2)
 }
 function present(u){
  const a=sm(1.25,5.35,u),lit=sm(5.1,6.4,u),x=133+5*a,y=157+1.5*cos(t);
  const mid=x+81, mhc=48, tip=mid-1+mhc, tx=tip+mainTCR+72+61*(1-a),ty=y+12*(1-a);
  pane(()=>{
   g.beginPath();g.moveTo(x+34,y-17);g.bezierCurveTo(x+55,y-5,mid+4,y-16,mid+1,y);g.bezierCurveTo(mid+3,y+12,x+60,y+7,x+34,y+18);g.closePath();
   g.fillStyle=grad(g.createLinearGradient(x,y-14,x,y+14),[0,'#79cf8b'],[.55,'#b8f0ce'],[1,'#5ac580']);g.fill();g.lineWidth=1.6;g.strokeStyle='#52b678';g.stroke();
   save(g,()=>{g.translate(x,y);g.rotate(-.05+.045*sin(t*.51));g.drawImage(images.dc,-124,-124,248,248)});
   fade(g,.83*lit,()=>glow(g,tip,y,56+4*cos(3*t),'#ffc83f'));
   if(b)mhcII(g,mid-1,y,mhc);
   else surfaceMolecule(g,mid-1,y,mhc,PI/2,'viral',true);
   lymph(g,tx,ty,73,b?'h':'k',t,lit*.94,b?0:-1);
   receptor(g,tx-72,ty,mainTCR,PI);
   // The two yellow membrane proteins are an example of B7–CD28 co-stimulation.
   // Each half is anchored to its own cell. Only the T-cell side signals inward.
   const z=sm(2.1,2.98,u),sy=y+41;
   fade(g,z,()=>{
    const meet=tip+5,contact=tx-114;
    fade(g,lit,()=>glow(g,meet,sy,27+2*cos(t*3),'#ffbf27'));
    cap(g,mid-18,y+4,mid+6,sy,9,'#946021','#ffc54b');
    cap(g,mid+5,sy,mid+20,sy,14,'#95601a','#ffcc59');
    cap(g,mid+23,sy,meet-9,sy,19,'#96601a','#ffda68');
    cap(g,tx-58,ty+41,tx-96,ty+41,10,'#904e19','#ffb73d');
    cap(g,contact+9,ty+41,tx-86,ty+41,19,'#974918','#ffad27');
    fade(g,lit,()=>{
     const p=(u-5.1)*.95%1;
     glow(g,tx-54,ty+36,24,'#ffd45e');
     if(p>0)fade(g,sin(PI*p),()=>{
      const cx=tx-54+p*17,cy=ty+36-p*10;
      ell(g,cx,cy,5+8*p,5+8*p,0,null,'#cf7303',2.6)
     })
    })
   })
  });
  fade(g,sm(4.58,4.99,u),()=>{
   if(tall)sideLabel('共刺激',tip+5,y+41,'#925005',false,19);
   else tag('共刺激',252,278,tip+5,y+41,'#955109',2)
  });
  tag('樹状細胞',69,26,x-23,y-29,C.d,0);
  const tLabel=b?(lit<1?'ヘルパーT細胞（活性化前）':'ヘルパーT細胞')
                :(lit<1?'キラーT細胞（活性化前）':'キラーT細胞');
  tag(tLabel,425,281,tx+25,ty+37,b?C.h:C.k,1);
  sideLabel(b?'MHCⅡ':'MHCⅠ',mid+26,y+11,'#245993',false,-6);
  sideLabel('受容体',tx-104,ty-9,C.k,true);
  if(labels&&!tall){
   tag(b?'MHCクラスⅡ':'MHCクラスⅠ',219,27,mid+24,y-10,'#245993',2);
   tag('T細胞の受容体',404,27,tx-106,ty-10,C.k,2)
  }
 }
 function capture(u){
  // Here the membrane is a single continuous outline until the neck closes.
  const approach=sm(.08,2.15,u),zoom=sm(2.36,3.56,u)*(1-sm(8.08,9.07,u));
  const inv=sm(3.38,4.71,u),pinch=sm(4.70,5.98,u),sealed=u>=5.98;
  const move=sm(5.98,7.19,u),split=sm(6.86,7.51,u),gone=sm(7.83,8.19,u);
  const antigen=sm(8.39,9.1,u),help=sm(8.62,10.32,u),signal=sm(10.26,10.85,u);
  const r=73+144*zoom, x=146+16*approach-25*zoom, y=156+1.4*sin(t), edge=x+r;
  const tip=edge+44,tx=tip+45+55+89*(1-help);
  const rc=mix(46,32,zoom),bcr=mix(1.34,.76,zoom);
  const throat=115*inv+5*pinch;
  const cx=sealed?edge-60-76*move:edge-throat+60,cy=y;
  const floorX=sealed?cx-60:edge-throat;
  const hinge=floorX+20*bcr,reach=.9*rc,theta=(spikeAngle(8)-spikeAngle(6))/2;
  const length=seat(bcr,headRadius(rc)),bend=Math.asin(reach*sin(theta)/length);
  const vx=hinge+length*cos(bend)+reach*cos(theta)+99*(1-approach);
  if(focus)Object.assign(focus,{hinge,vx,cx,cy,split,move});
  // Reflect the upper contour below the midline. Its tangent at fission is
  // shared by the cell boundary and the new vesicle, not an overlaying circle.
  function outline(){
   const p=new Path2D();
   if(inv===0||sealed){p.arc(x,y,r,0,TAU);p.closePath();return p}
   const alpha=Math.asin(110/r),a0=Math.sqrt(r*r-110*110)-r;
   const heights=[110,96,86,73,64,54,44,36,29,22,15,8,0];
   const bay=[[a0,-110],[-16,-82],[4,-63],[-5,-52],[-11,-43],[-24,-43],[-36,-49],
              [-42,-54],[-47,-60],[-55,-60],[-88,-60],[-115,-33],[-115,0]];
   const closed=[[a0,-110],[-10,-74],[0,-37],[0,0],[0,0],[0,0],[0,0],
                 [0,-33.137],[-26.863,-60],[-60,-60],[-93.137,-60],[-120,-33.137],[-120,0]];
   let points=heights.map((h,i)=>{
    const dx=Math.sqrt(r*r-h*h)-r;
    return [edge+mix(dx,mix(bay[i][0],closed[i][0],pinch),inv),mix(-h,mix(bay[i][1],closed[i][1],pinch),inv)]
   });
   p.arc(x,y,r,alpha,TAU-alpha);
   for(let j=1;j<=12;j+=3){
    const [a,b,c]=points.slice(j,j+3);p.bezierCurveTo(a[0],y+a[1],b[0],y+b[1],c[0],y+c[1])
   }
   for(let j=11;j>0;j-=3){
    const a=points[j],b=points[j-1],c=points[j-2];p.bezierCurveTo(a[0],y-a[1],b[0],y-b[1],c[0],y-c[1])
   }
   p.closePath();return p
  }
  function membrane(p){
   g.strokeStyle='#127f80';g.lineWidth=2.5+4.8*zoom;g.stroke(p);
   g.strokeStyle='#8cead8';g.lineWidth=.9+2.1*zoom;g.stroke(p)
  }
  pane(()=>{
   const boundary=outline();
   fade(g,1-zoom,()=>{
    for(let j=1;j<8;j++){
     const a=j*TAU/8+.035*sin(t+j*4);
     antibody(g,x+(r+12)*cos(a),y+(r+12)*sin(a),.665,a+PI/2)
    }
   });
   fade(g,signal,()=>glow(g,x,y,r+25,'#63e2c0'));
   save(g,()=>{
    g.fillStyle=grad(g.createRadialGradient(x-21,y-30,1,x,y,r+4),[0,'#effffb'],[.7,'#bdf4ea'],[.94,'#84dcd1'],[1,'#c1fae9']);
    g.fill(boundary);g.clip(boundary);
    g.strokeStyle='#ffffff85';g.lineWidth=11+7*zoom;g.stroke(boundary);
    for(let j=0;j<89;j++){
     const a=j*2.3998,d=(.70+(j*29%32)/110)*r;
     disk(g,x+d*cos(a),y+d*sin(a),1.3+1.3*(.5+.5*sin(38*j)),j%3?'#ffffffb8':'#239a9934')
    }
    nucleus(g,x+2-120*zoom,y,r*.71-64*zoom,t);
   });
   membrane(boundary);
   if(sealed)fade(g,1-gone,()=>{
    const vesicle=new Path2D();vesicle.arc(cx,cy,60,0,TAU);
    g.fillStyle='#fbfffe';g.fill(vesicle);membrane(vesicle)
   });
   fade(g,1-split,()=>{
    closeVirus(g,vx,y,rc,PI-theta-spikeAngle(6));
    antibody(g,hinge,y,bcr,PI/2,headRadius(rc),bend)
   });
   fade(g,split*(1-gone),()=>{
    for(let j=0;j<5;j++){
     const an=j*TAU/5+.36,rho=12+18*split;
     const X=cx+rho*cos(an),Y=y+rho*sin(an);
     for(let k=-1;k<=1;k++){
      disk(g,X+7*k*cos(2*an),Y+7*k*sin(2*an),4.5,'#9c1956');
      disk(g,X+7*k*cos(2*an),Y+7*k*sin(2*an),3.2,'#fa68a9')
     }
    }
   });
   fade(g,antigen,()=>{
    glow(g,tip,y,50,'#ffd862');mhcII(g,edge-1,y,45)
   });
   fade(g,sm(8.68,9.4,u),()=>{
    lymph(g,tx,y,57,'h',t,.3);receptor(g,tx-55,y,45,PI);
    fade(g,signal,()=>{
     for(let j=0;j<11;j++){
      const p=((u-10.16)*.66+j/11)%1;
      fade(g,sin(p*PI),()=>{
       const X=tx-45-118*p,Y=y+(j%2?1:-1)*(40+10*sin(j*5+t*.5));
       disk(g,X,Y,4.6,'#ce8018');disk(g,X-1,Y-1,3.1,'#ffda62')
      })
     }
    })
   })
  });
  tag('B細胞',54,33,x-36,y-30,C.b,0);
  fade(g,1-sm(5.90,6.18,u),()=>tag('ウイルス',456,265,vx+rc*.34,y+rc*.34,C.v,1));
  fade(g,sm(6.11,6.38,u)*(1-sm(7.77,8.10,u)),()=>tag('小胞',430,254,cx+42,y+42,C.b,1));
  fade(g,sm(8.76,9.42,u),()=>tag('ヘルパーT細胞',438,272,tx+16,y+30,C.h,1));
  fade(g,1-sm(2.52,3.32,u),()=>{
   if(tall)sideLabel('受容体',hinge+7,y+6,C.b,false);
   else tag('B細胞の受容体',275,32,hinge+14,y-12,C.b,2)
  });
  fade(g,sm(3.25,3.63,u)*(1-sm(7.6,8.08,u)),()=>{
   const anchor=edge-16;
   if(tall)sideLabel('細胞膜',anchor,y-82,C.b,true);
   else tag('細胞膜',421,44,anchor,y-82,C.b,2)
  });
  fade(g,sm(8.91,9.46,u),()=>{
   if(tall){
    sideLabel('MHCⅡ',x+94,y+8,'#245993',false);
    sideLabel('受容体',tx-85,y-8,C.k,true)
   }else{
    tag('MHCクラスⅡ',218,33,x+94,y-8,'#245993',2);
    tag('T細胞の受容体',403,33,tx-85,y-8,C.k,2)
   }
  });
  if(u>10.3&&!tall)fade(g,signal,()=>tag('サイトカイン',234,279,tip,y+41,'#945510',2))
 }
 function helpT(u){
  const a=sm(.3,3.45,u),x=124+48*a,y=156+3*sin(t*.8),tx=399-25*a;
  pane(()=>{
   lymph(g,x,y,74,'h',t,.38);lymph(g,tx,y,78,'k',t,a,-1);
   for(let j=0;j<14;j++){
    const p=(u*.41+j/14)%1;
    const X=mix(x+60,tx-62,p),Y=y+42*sin(j*2.4+.21*t)+7*sin(j+p*7);
    fade(g,sin(p*PI)*sm(.3,1.5,u),()=>{disk(g,X,Y,4.7,'#c88215');disk(g,X-1,Y-1,3,'#ffdf67')})
   }
  });
  tag('ヘルパーT細胞',116,35,x-25,y-36,C.h,0);tag('キラーT細胞',450,273,tx+16,y+35,C.k,1);
  if(!tall)fade(g,sm(.4,1.35,u),()=>tag('サイトカイン',322,36,276,y-23,'#945510',2))
 }
 function sisters(x,y,r,c,u,sep,vertical){
    const dist=sep*u;
    const member=(p)=>lymph(g,x+(vertical?0:p),y+(vertical?p:0),r,c,t,.15,.05);
    if(u<.005){member(0);return}
    if(dist>=r*1.01){member(-dist);member(dist);return}
    save(g,()=>{
      g.translate(x,y);if(vertical)g.rotate(PI/2);
      const w=r+dist,h=r*(1-.225*min(1,dist/r)),m=unit(dist/r),pinch=m*m*m;
      const pal=styles[c];g.beginPath();
      for(let j=0;j<=160;j++){
        const z=TAU*j/160,dx=w*cos(z);
        const edge=sin(z)*(h+14*m*(sin(2*z)**2))*(1-pinch*Math.exp(-dx*dx/(r*r*.083)));
        g.lineTo(dx,edge)
      }
      g.closePath();g.fillStyle=grad(g.createLinearGradient(0,-h,0,h),[0,pal[2]],[.39,pal[0]],[.74,pal[1]],[1,pal[2]]);
      g.strokeStyle=pal[3];g.lineWidth=1.7;g.fill();g.stroke();
      
      if(b)for(let j=0;j<10;j++){
       const z=TAU*j/10,dx=w*cos(z);
       const edge=sin(z)*(h+14*m*(sin(2*z)**2))*(1-pinch*Math.exp(-dx*dx/(r*r*.083)));
       antibody(g,dx+8*cos(z),edge+8*sin(z),.47,z+PI/2)
      }
      const nr=r*(.71-.21*sin(PI*m)-.09*m);
      for(const k of [-1,1])nucleus(g,k*(dist+.17*r*sin(PI*m)),0,nr,t);
    })
 }
 function clone(u,progress){
  const c=b?'b':'k',k1=sm(0,.48,progress),k2=sm(.5,.95,progress);
  pane(()=>{
   const X=280,Y=155;
   if(k2===0)sisters(X,Y,74-13*k1,c,k1,91,false);
   else for(let dir of [-1,1])sisters(X+dir*91,Y,61-17*k2,c,k2,63,true);
  });
  if(labels){
   const txt=b?'B細胞の増殖':'キラーT細胞の増殖';
   textAt(txt,W/2,tall?27:21,C[c],tall?24:18)
  }
 }
 function plasma(u){
  const a=sm(.46,2.77,u),x=156+2*a,y=161+3*sin(t*.76);
  pane(()=>{
   // Counter the portrait layout rotation so the nucleus stays on the left.
   save(g,()=>{
    g.translate(x,y);
    if(tall)g.rotate(-PI/2);
    lymph(g,0,0,82,'b',t,0,0,a)
   });
   for(let j=0;j<16;j++){
    const p=(u-1.05-j*.46)/5.2;if(p<=0||p>=1)continue;
    const X=x+80+p*275,Y=y+(27+81*p)*sin(j*5.1+1)+8*sin(t*1.36+4*j+p);
    fade(g,sm(0,.09,p)*(1-sm(.84,1,p)),()=>antibody(g,X,Y,.67+.25*sm(0,.5,p),j*2+.7*p+.36*cos(j+t*.53)))
   }
  });
  tag(u<1.15?'B細胞':'形質細胞',78,17,x-28,tall?y+32:y-42,C.b,0,0,u<1.15?'':'（抗体産生細胞）');
  if(u>1.7&&labels)fade(g,sm(1.7,2.7,u),()=>{textAt('抗体',tall?W/2:510,tall?H-25:22,C.b)})
 }
 // Keep the apoptotic body's membrane and blebs continuous as the field
 // widens. The macrophage approaches from the right, after the T cell leaves.
 function collectRemains(death){
  const {px,py,mx,my,z,dx,dy,wide}=remainsGeometry(t);
  if(focus)Object.assign(focus,{px,py,mx,my,z,dx,dy});
  pane(()=>{
   fade(g,sm(60.35,61.7,t),()=>{
    g.translate(dx,dy);
    phagocyte.body(g,images.mac,z)
   });
   target(g,px,py,100-39*wide,t,death)
  });
  fade(g,sm(62.7,63.4,t),()=>{
   tag('マクロファージ',min(459,mx+44),293,mx+14,my+55,C.m,1)
  });
  fade(g,sm(61.7,62.2,t),()=>{
   const closed=z.seal>.96;
   tag(closed?'食胞':'細胞の断片',122,26,px-(closed?.71*z.R:9),py-(closed?.71*z.R:12),closed?C.m:C.v,0)
  });
  fade(g,sm(64.5,65.4,t)*(1-sm(67.7,68.55,t)),()=>{
   const angle=PI*z.upper*1.014;
   const x=px+76*cos(angle),y=py-76*sin(angle);
   if(tall)sideLabel('仮足',x,y,C.m,true,25);
   else tag('仮足',355,29,x,y,C.m,2)
  })
 }
 function attack(u,opening=false){
  // A killer T cell recognizes a peptide–MHC complex; it never targets a free particle.
  const touch=opening?1:sm(0,7.3,u),release=opening?0:sm(11,13,u),death=opening?0:sm(13.6,21.6,u),leave=opening?0:sm(15,21,u);
  const a=opening?1:sm(7.2,10.6,u),X=408+2.2*sin(t*.7),Y=156+2.3*cos(t*.63);
  const ang=PI+1.11*2.4;
  const radius=438+27*sin(3*ang+.06*t)+15*cos(5*ang+.15*sin(.6*t))+8*sin(7*ang-.6*t)+9*cos(2*ang+.21*t);
  const meet=X-100/446*((radius-4)*1.026+mainMHC);
  const pan=opening?0:sm(59.75,63.6,t);
  const tx=meet-80-mainTCR-34*(1-touch)-34*leave-310*pan,ty=Y+9*(1-touch)-8*leave;
  if(pan>0)collectRemains(death);
  pane(()=>{
   fade(g,touch*(1-max(death,leave)),()=>glow(g,meet,Y,40+6*cos(t*2.3),'#ffcf48'));
   if(!pan)target(g,X,Y,100,t,death);
   fade(g,1-sm(59.75,flowPart?61.3:62,t),()=>{
    lymph(g,tx,ty,82,'k',t,.06,a*(1-leave),0,false,opening?-1:u);
    receptor(g,tx+80,ty,mainTCR,0)
   });
   if(release>0)for(const j of dockingOrder){
    const theta=granuleAngle(j),age=u-granuleTime(j);
    const x0=tx+81*cos(theta),y0=ty+81*sin(theta);
    if(age>0&&age<.42)fade(g,sin(PI*age/.42),()=>glow(g,x0,y0,13,'#ff82b3'));
    // The granule membrane stays with the T cell. Small dots represent the proteins.
    for(let h=0;h<3;h++){
     const p=unit((age-.09*h)/(1.10+h*.10));
     if(p<=0||p>=1)continue;
     fade(g,sm(0,.08,p)*(1-sm(.84,1,p)),()=>{
      const x=mix(x0,X-83,p),y=y0+(h-1)*8*sin(p*PI*.85)+3*sin(p*PI*2);
      disk(g,x,y,3.24,'#8a175a');disk(g,x-.24,y-.4,2.15,'#fd6da8')
     })
    }
   }
  });
  fade(g,1-sm(59.7,60.65,t),()=>tag('キラーT細胞',90,29,tx-35,ty-32,C.k,0));
  fade(g,1-sm(60.8,61.55,t),()=>tag(death>.67?'細胞の断片':'感染細胞',458-145*pan,280,X-210*pan+31,Y+32,C.v,1));
  if(tall)fade(g,opening?1:1-sm(11,12,u),()=>{
    sideLabel('受容体',tx+109,ty+9,C.k,false);
    sideLabel('MHCⅠ',meet+20,Y-9,'#245993',true)
  });
  if(!tall&&(opening||u<5.7)){
   const alpha=opening?1:1-sm(5.0,5.7,u);
   fade(g,alpha,()=>tag('T細胞の受容体',231,280,tx+109,ty+10,C.k,2))
  }
  if(!opening&&u>8.15&&u<11.1)fade(g,sm(8.15,9.2,u)*(1-sm(10.52,11.1,u)),()=>{
    if(tall)sideLabel('顆粒',tx+55,ty-32,'#922e60',true,-20);
    else tag('細胞傷害性顆粒',135,277,tx+53,ty+30,'#922e60',2)
  });
  if(!opening&&tall&&u>11&&u<14.6)fade(g,sm(11.4,12,u)*(1-sm(13.8,14.55,u)),()=>{
   sideLabel('放出物',meet+3,Y-34,'#932759',true,-3)
  });
  if(!opening&&!tall){
   if(u>5.7&&u<11)fade(g,sm(5.7,6.7,u)*(1-sm(10,11,u)),()=>tag('抗原の断片',274,27,meet,Y-15,C.v,2));
   if(u>11&&u<14.7)fade(g,sm(11.08,11.7,u)*(1-sm(13.8,14.45,u)),()=>tag('放出されたタンパク質',269,27,meet+3,Y-34,'#932759',2));
   if(u>15)fade(g,sm(15,16,u)*(1-sm(61,61.7,t)),()=>subtitle('アポトーシス',C.v))
  }
 }
 function clear(u){
  const z=complexScene(t),{px,py,x,y,R,advance,upper,inner,magnify}=z;
  const model=immuneComplex(t);
  pane(()=>{
   if(t<=59.4)phagocyte.waiting(g,images.mac);
   else phagocyte.body(g,images.mac,z);
   // Receptors on the cup contact the stems of the outer antibodies.
   for(const m of model.bonds){
    if(m.bridge)continue;
    const ang=Math.atan2(m.tipY,m.tipX),extent=(ang<0?upper:z.lower)*PI*1.014;
    const contact=abs(ang)<.35?sm(59.5,60.7,t):sm(abs(ang),abs(ang)+.15,extent);
    fade(g,contact*(1-sm(65.5,66.5,t)),()=>{
     const reach=abs(ang)<.35?max(R,x-px-(109+12*advance+12*inner)):R;
     const tip=hypot(m.tipX,m.tipY)*magnify;
     const site=max(tip+3.4,reach-12);
     save(g,()=>{
      g.translate(px,py);g.rotate(ang);
      cap(g,reach+3,0,site+2,0,5.7,'#995314','#f6aa48');
      g.beginPath();g.arc(site-3.3,0,4.25,-1.25,1.25);
      g.lineWidth=3.8;g.strokeStyle='#9a581d';g.stroke();
      g.lineWidth=1.5;g.strokeStyle='#ffd577';g.stroke()
     })
    })
   }
   phagocyte.degrade(g,z,model);phagocyte.hydrolases(g,z)
  });
  const joined=sm(55.95,56.86,t);
  const m=model.bonds[1],v=model.particles[2];
  fade(g,(1-joined),()=>tag('ウイルス',101,23,px+v.x*magnify,py+v.y*magnify,C.v,0));
  if(!tall)fade(g,sm(50.55,51.65,t)*(1-joined),()=>{
   const m=model.bonds[2];tag('抗体',61,287,px+m.X*magnify,py+m.Y*magnify,C.b,2)
  });
  fade(g,joined*(1-sm(64.27,64.8,t)),()=>tag('抗原抗体複合体',116,26,px-11,py-17,C.b,0));
  tag('マクロファージ',min(443,x+5),290,x-3,y+65,C.m,1,tall?-30:0);
  if(u>2&&u<5.3)fade(g,sm(2.02,2.66,u)*(1-sm(4.09,4.51,u)),()=>{
   const a=upper*PI*1.014-.09,dx=px+75*cos(a),dy=py-75*sin(a);
   if(tall)sideLabel('仮足',dx,dy,C.m,true,14);
   else tag('仮足',335-110*advance,27,dx,dy,C.m,2)
  });
  const shift=sm(65.45,66.04,t),ink='#204f9e';
  fade(g,sm(5.32,5.9,u)*(1-sm(68.56,69.18,t)),()=>tag('食胞',155+12*inner,29,px-.708*R,py+(tall?.706:-.706)*R,C.m,0,tall?-83*shift:0));
  fade(g,shift*(1-sm(68.41,69.02,t)),()=>tag('リソソーム',417,27,z.lx+13,z.ly-14,ink,0,tall?48:0));
  fade(g,sm(69.04,69.63,t)*(1-sm(71.31,71.95,t)),()=>tag('分解酵素',384,27,z.ex+3.3,z.ey-3.3,ink,0,tall?34:0))
 }
 function memory(u){
  const p=sm(.1,4,u),c=b?'b':'k',color=C[c];
  pane(()=>{
   for(let j=0;j<3;j++){
    const y=156+(j-1)*94;
    fade(g,1-sm(1.1,5,u)*.76,()=>lymph(g,136+5*sin(j+t),y,36,c,t+j))
   }
   const x=236+p*124,r=43+28*p;
   if(p>.18)fade(g,p,()=>arrows(g,190,156,max(192,x-1.5*r-9),156,color+'b0'));
   glow(g,x,156,118,b?'#9debd8':'#e3d3ff');
   lymph(g,x,156,r,c,t,.24*p)
  });
  tag(b?'B細胞':'T細胞',50,35,125,60,color,0);
  tag(b?'記憶B細胞':'記憶T細胞',438,274,239+p*130,178,color,1)
 }
 function cross(u,at,f1,f2){
  const m=sm(at-.8,at,u);
  fade(g,1-m,f1);fade(g,m,f2)
 }
 // The overview reuses the same cell movements at a smaller scale.
 if(flowPart){
  const [name,u]=flowPart;
  if(name==='present')present(u);
  if(name==='capture')capture(u);
  if(name==='clone')clone(0,u);
  if(name==='attack')attack(u);
  if(name==='clear')clear(u);
  g.restore();return
 }
 if(step===0)overview();
 if(step===1)present(local);
 if(step===2){
  const at=b?12.6:6.55;
  cross(local,at,()=>b?capture(local):helpT(local),()=>clone(local,(local-at)/(b?5.9:8.8)))
 }
 if(step===3){
  if(b)cross(local,4.9,()=>clone(local,(local+3.4)/5.9),()=>plasma(local-4.4));
  else cross(local,5.4,()=>clone(local,1),()=>attack(max(0,local-5.4)))
 }
 if(step===4){
  if(b)clear(local-9.4);
  else attack(local+10.6)
 }
 if(step===5)memory(local);
 g.restore()
}

const chapters=['標的の違い','抗原提示','活性化','増殖・分化','標的への作用','免疫記憶'];
// Text between square brackets is emphasized in both the interactive view and the movie.
const linesB=[
 [0,'抗体は細胞の外にあるウイルスに結合します。腕の先の[可変部]が、抗原の形にぴったり合います。'],
 [6,'樹状細胞がウイルスの断片を[MHCクラスⅡ]に載せて提示します。'],
 [11,'ヘルパーT細胞（活性化前）は、抗原の認識と黄色い分子が伝える[共刺激]で活性化します。'],
 [18,'[B細胞]が表面の受容体でウイルスの抗原を捉えます。'],
 [21.2,'B細胞の膜がくぼみ、ウイルスを包んで取り込みます。これが[エンドサイトーシス]です。'],
 [24,'[小胞]が細胞膜から離れ、中のウイルスが分解されます。'],
 [26.5,'B細胞が抗原の断片を提示し、[ヘルパーT細胞]の助けで活性化します。'],
 [30.5,'活性化した[B細胞が分裂]し、同じ抗原を認識する細胞が増えます。'],
 [38.7,'増えたB細胞の一部が[形質細胞]に分化し、抗体を分泌します。'],
 [44.9,'分泌された[抗体]は、血液やリンパ液などを通って広がります。'],
 [50,'抗体の腕の先にある[可変部]が、ウイルス表面の抗原に結合します。'],
 [52.8,'抗体がウイルスの細胞への付着や侵入を妨げる働きを[中和]といいます。'],
 [55.8,'抗体が別々のウイルスをつなぎ、大きな[抗原抗体複合体]ができます。'],
 [59.7,'[マクロファージ]が、ウイルスに結合した抗体の根元を認識します。'],
 [61.9,'マクロファージは仮足で複合体を包み、まとめて取り込みます。これが[食作用]です。'],
 [64.9,'複合体を包む膜の袋を[食胞]といいます。'],
 [67.1,'分解酵素を含む[リソソーム]が、食胞と融合します。'],
 [70,'食胞の中に広がった[分解酵素]が、ウイルスと抗体を細かく分解します。'],
 [74,'増えたB細胞の一部は、[記憶B細胞]として体内に長く残ります。'],
 [79,'同じ抗原が再び入ると、[記憶B細胞]は速やかに増殖し、形質細胞に分化できます。']
];
const linesK=[
 [0,'キラーT細胞は[ウイルスに感染した細胞]を狙います。'],
 [6,'樹状細胞が同じウイルスに由来する断片を[MHCクラスⅠ]に載せて提示します。'],
 [11,'キラーT細胞（活性化前）は、抗原の認識と[共刺激]によって活性化します。'],
 [18,'ヘルパーT細胞が放出する[サイトカイン]も、キラーT細胞の増殖を助けます。'],
 [24.5,'活性化した[キラーT細胞]が分裂し、同じ抗原を認識する細胞が増えます。'],
 [34,'同じ目印を認識する[キラーT細胞]が増え、感染した組織へ向かいます。'],
 [39.4,'[感染細胞]は、細胞内で作られたウイルスタンパク質の断片を表面に提示します。'],
 [45,'キラーT細胞が、感染細胞の表面で[断片とMHCクラスⅠの組み合わせ]を認識します。'],
 [50,'キラーT細胞の顆粒から、[パーフォリンとグランザイム]などが放出されます。'],
 [54.3,'グランザイムが[アポトーシス]を誘導し、感染細胞が縮んで核も凝縮します。'],
 [59.7,'感染細胞は[膜に包まれた小片]に分かれ、この細胞でのウイルスの増殖は止まります。'],
 [62,'[マクロファージ]が、死んだ感染細胞の断片に近づきます。'],
 [64.8,'マクロファージが仮足を伸ばし、[食作用]で細胞の断片を取り込みます。'],
 [69.4,'仮足の先が閉じ、感染細胞の断片がマクロファージの[食胞]に取り込まれました。'],
 [74,'増えたT細胞の一部は、[記憶T細胞]として体内に長く残ります。'],
 [79,'同じウイルスに再び感染すると、[記憶T細胞]が初回より速く反応します。']
];
const notes=[
 '同じウイルスに対し、体液性免疫と細胞性免疫は連携して感染の広がりを抑えます。',
 'MHCは、抗原の断片を細胞表面に示すタンパク質です。2種類のMHCを比べてみましょう。',
 'ヘルパーT細胞は、B細胞の活性化にも、キラーT細胞が増える過程にも関わります。',
 'B細胞の一部は抗体を分泌する形質細胞に分化します。キラーT細胞は感染細胞を探します。',
 '抗体は細胞への新たな感染を防ぎ、キラーT細胞はウイルスが増える場所を減らします。',
 '免疫記憶があるため、同じ抗原に再び出会うと、初回よりも速く強い反応が起こります。'
];
function caption(side,t){
 const rows=side==='b'?linesB:linesK;
 let i=0;while(i<rows.length-1&&t>=rows[i+1][0])i++;
 return rows[i][1]
}

// The two pathways share an antigen source and a helper T-cell response.
// Positions are a spatial summary. All movements can be sought in either direction.
function flowCaption(side,t){
 if(t<6)return side==='k'?'[樹状細胞]がウイルスを取り込み、リンパ節でT細胞に抗原を提示します。':'[B細胞]は、同じウイルスの表面にある抗原を直接認識できます。';
 return caption(side,t)
}
function flowCenter(t){
 return 150+176*sm(3,8,t)+63*sm(16,21,t)+192*sm(27,34,t)+179*sm(35,41,t)+272*sm(37.5,45,t)-309*sm(73.8,76.4,t)
}
function paintFlow(g,t,labels,images){
 const C=colors,K=C.k,B=C.b,H=C.h,D=C.d,A='#9b5a08',V=C.v,ink=C.ink;
 const top=106,mid=235,bot=373;
 const previewStrength=.43+.25*(1-sm(.1,4,t));
 const alpha=(start,end)=>mix(previewStrength,1,sm(start-1.4,start,t))-.17*sm(end,end+2,t);
 const k=alpha(6,24),h=alpha(6,31),bc=alpha(18,34),memory=sm(74,76.4,t);
 const at=(start,end)=>sm(start,start+.75,t)*(1-sm(end-.75,end,t));
 g.save();g.lineCap=g.lineJoin='round';g.textBaseline='middle';g.textAlign='center';
 function label(str,x,y,c=ink,sz=18,opacity=1){
  if(!labels||opacity<.01)return;
  fade(g,opacity,()=>{
   g.font='700 '+sz+'px '+family;g.strokeStyle='#ffffffef';g.lineWidth=4.6;
   g.strokeText(str,x,y);g.fillStyle=c;g.fillText(str,x,y)
  })
 }
 function lane(text,x,y,c){
  g.fillStyle=c;g.beginPath();g.roundRect(x-76,y-18,152,36,18);g.fill();
  g.font='700 21px '+family;g.fillStyle='white';g.fillText(text,x,y)
 }
 function part(side,name,u,x,y,scale,refX,refY,time,op){
  fade(g,op,()=>{
   g.translate(x,y);g.scale(scale,scale);g.translate(-refX,-refY);
   paint(g,side,time,false,false,images,null,[name,u])
  })
 }
 function route(x,y,cx,cy,X,Y,col,start,end,dashed=false){
  const point=f=>[mix(mix(x,cx,f),mix(cx,X,f),f),mix(mix(y,cy,f),mix(cy,Y,f),f)];
  const prog=sm(start,end,t),a=Math.atan2(Y-cy,X-cx);
  save(g,()=>{
   function line(q,c,w){
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);
    g.quadraticCurveTo(mix(x,cx,q),mix(y,cy,q),...point(q));g.stroke()
   }
   if(dashed)g.setLineDash([6,7]);
   line(1,'#ffffffdf',8);line(1,col+'79',4.2);
   if(prog)line(prog,col+'dc',4.2);
   g.setLineDash([]);
   g.translate(X,Y);g.rotate(a);
   g.beginPath();g.moveTo(3,0);g.lineTo(-12,-8);g.lineTo(-10,0);g.lineTo(-12,8);g.closePath();
   g.fillStyle=prog>.95?col:'#a7beba';g.fill()
  });
  if(prog>.001&&prog<.99){
   const [px,py]=point(prog);glow(g,px,py,20,col);disk(g,px,py,6,'white');disk(g,px,py,4,col)
  }
  return point
 }
 function traffic(path,c,start,end,count,r){
  for(let j=0;j<count;j++){
   const p=unit((t-start-j*.79)/(end-start-(count-1)*.79));
   if(p<=0||p>=1)continue;
   const [x,y]=path(p);fade(g,sm(0,.12,p)*(1-sm(.88,1,p)),()=>lymph(g,x,y,r,c,t+j))
  }
 }
 function signals(path,start,end){
  const f=at(start,end);
  if(f)fade(g,f,()=>{for(let j=0;j<8;j++){
   const p=(.47*(t-start)+j/8)%1,[x,y]=path(p);
   const X=x+4*cos(j*3+t),Y=y+6*sin(1.3*j+p*5);
   disk(g,X,Y,4.1,'#b46607');disk(g,X-.4,Y-.6,2.65,'#ffdc5f')
  }})
 }
 // A lymph node is drawn as one continuous compartment across the two rows.
 g.fillStyle=grad(g.createLinearGradient(0,0,0,480),[0,'#fcf6f9'],[.55,'#fffaf7'],[1,'#fff4ed']);g.fillRect(0,0,1200,480);
 g.beginPath();g.moveTo(284,5);g.lineTo(742,5);
 g.bezierCurveTo(904,5,873,99,882,150);
 g.bezierCurveTo(887,185,912,198,934,208);
 g.bezierCurveTo(967,224,968,259,929,275);
 g.bezierCurveTo(874,302,896,326,880,393);
 g.bezierCurveTo(869,451,821,475,737,475);
 g.lineTo(289,475);g.bezierCurveTo(147,475,187,356,162,301);
 g.bezierCurveTo(137,245,166,219,175,158);g.bezierCurveTo(183,93,160,5,284,5);
 g.closePath();g.fillStyle=grad(g.createLinearGradient(0,0,0,480),[0,'#f4f4ff'],[.48,'#ecf8f6'],[1,'#e1f7f1']);g.fill();
 g.lineWidth=7;g.strokeStyle='#ceebe0';g.stroke();g.lineWidth=1.4;g.strokeStyle='#8ac4b3';g.stroke();
 g.fillStyle='#f1f8fc';g.fillRect(0,0,51,480);
 for(const i of [-3,-2,-1,1,2,3]){
  const y=240+i*76;g.beginPath();g.roundRect(37,y-36,32,71,9);g.fillStyle='#ffe4cf';g.fill();
  g.strokeStyle='#e8b999';g.lineWidth=1.6;g.stroke();ell(g,53,y,7.7,14,.06,'#dcafb2')
 }
 lane('細胞性免疫',92,26,K);lane('体液性免疫',92,454,B);
 label('リンパ節',757,27,'#396f61',19);
 label('感染した組織',1030,18,'#875042',19);
 // The incoming virion and the antigen-presenting cells.
 route(163,194,193,121,218,116,D,3.2,6.65);
 route(184,235,202,235,218,235,D,3.2,6.65);
 route(126,318,154,368,205,373,B,15,19.3);
 const intake=sm(.2,3.8,t);
 const dx=136+5*intake,dy=234;
 fade(g,.85+.15*at(0,7),()=>{
  g.drawImage(images.dc,dx-61,dy-61,122,122);
  const vx=mix(21,125,intake),vy=232+6*sin(PI*intake);
  if(t<4.9)fade(g,1-sm(3.6,4.9,t),()=>closeVirus(g,vx,vy,19-6*intake,-.55*t));
  fade(g,sm(3.6,4.6,t),()=>{for(let j=0;j<4;j++){
   disk(g,dx-18+7*cos(j*1.56),dy+7*sin(j*1.56),3.4,'#dc427f')
  }});
  closeVirus(g,25,283,12,.4);
  closeVirus(g,98+4*sin(min(t,16)),313,17,.1*min(t,17))
 });
 label('ウイルス',104,131,V,18);label('の侵入',104,154,V,18);
 label('樹状細胞',149,292,D,18);
 // Presentation, clonal expansion and migration share the same time as the detailed views.
 route(444,top,484,top,526,top,K,13,19);
 route(429,bot,482,bot,516,bot,B,29,32.5);
 const helpK=route(414,217,473,198,545,151,'#ae680b',18,23,true);
 const helpB=route(382,273,388,309,369,336,H,20,27.6);
 const migrate=route(690,top,769,top,857,top,K,34.4,42.6);
 route(680,bot,696,bot,713,bot,B,37.3,40.9);
 const mk=route(652,157,657,185,679,195,K,74,76.7,true);
 const mb=route(648,321,659,294,679,286,B,74,76.7,true);
 for(const isK of [true,false]){
  const s=isK?'k':'b',c=isK?K:H,y=isK?top:mid;
  const u=min(11,max(0,t-6)),x=377+28*(1-sm(1.25,5.35,u));
  const op=isK?k:h;
  part(s,'present',u,261,y,.467,138,157,6+u,op);
  label(isK?'キラーT細胞':'ヘルパーT細胞',x,y-65,c,18);
  if(t<12.4)label('（活性化前）',x,y-45,c,16);
  label(isK?'MHCⅠ':'MHCⅡ',277,y+52,'#235490',16);
  const p=at(10.8,16);
  if(p)label('共刺激',338,y+45,A,16,p);
 }
 label('抗原提示',255,34,D,18);
 label('活性化',484,77,K,17);
 label('サイトカイン',503,215,A,17);
 signals(helpK,18,24.5);
 traffic(helpB,'h',21.1,27.4,1,18);
 label('活性化',467,345,B,17);
 const u=min(12.4,max(0,t-18)),f=sm(2.36,3.56,u)*(1-sm(8.08,9.07,u));
 const S=.49/(1+1.55*f);
 part('b','capture',u,258,bot,S,146+16*sm(.08,2.15,u)-25*f,156,18+u,bc);
 label('B細胞',257,439,B,19);
 label(u<3?'抗原の認識':u<8.3?'取り込み':'抗原提示',345,434,B,16);
 for(const isK of [true,false]){
  const s=isK?'k':'b',c=isK?K:B,y=isK?top:bot;
  const a=isK?24.55:30.6,b=isK?33.35:36.5;
  const fraction=unit((t-a)/(b-a));
  const start=sm(a-1.76,a-.45,t);
  part(s,'clone',1,600,y,.52,280,155,b,previewStrength*(1-start));
  if(start&&fraction<1)glow(g,600,y,99,c==K?'#d7bfff':'#9bedde');
  part(s,'clone',fraction,600,y,.52,280,155,min(b,max(t,a)),start*alpha(a-1,b+3));
  label(isK?'キラーT細胞の増殖':'B細胞の増殖',600,isK?27:455,c,18);
  const my=isK?203:277,point=isK?mk:mb;
  const [px,py]=point(memory);
  if(memory>0&&memory<1)fade(g,sin(memory*PI),()=>lymph(g,px,py,19,s,t));
  fade(g,mix(previewStrength,1,memory),()=>{
   if(memory>0)glow(g,709,my,49,isK?'#c5a6ff':'#77d9c6');
   lymph(g,709,my,22.5+2.8*memory,s,74+10*memory,.16*memory)
  });
  label(isK?'記憶T細胞':'記憶B細胞',795,my,c,18,.68+.32*memory)
 }
 traffic(migrate,'k',34,43.5,3,23);
 label('血液で移動',774,73,K,17);
 const attackT=min(73.9,max(39.4,t)),pan=sm(59.75,63.6,t);
 save(g,()=>{
  g.beginPath();g.rect(858,31,342,154);g.clip();
  part('k','attack',attackT-39.4,1080,top+3,.535,408,156,attackT,alpha(39,74));
 });
 label('キラーT細胞',924,190,K,17,1-sm(59.7,60.7,t));
 label(t<59?'感染細胞':t<69.3?'細胞の断片':'食胞',1094-125*pan+29*sm(69,71.5,t),190,t<69.3?V:C.m,18);
 label('マクロファージ',1118,190,C.m,17,sm(62.65,63.7,t));
 if(t>=49&&t<54.5)label('顆粒の中身を放出',1027,224,'#953567',17);
 if(t>=54.5&&t<62.5)label('アポトーシス',1088,222,V,18,1-sm(61.6,62.5,t));
 if(t>=64)label('食作用',1052,222,C.m,18,sm(64,65,t));
 // A clone differentiates into a plasma cell and releases antibodies.
 const diff=sm(38.86,41.33,t),startPlasma=sm(36.9,38.45,t);
 fade(g,previewStrength*(1-startPlasma),()=>lymph(g,772,bot,43,'b',43,0,0,1));
 fade(g,startPlasma*alpha(38.7,57),()=>lymph(g,772,bot,43,'b',min(max(38.7,t),53),0,0,diff));
 if(t>=37.85&&t<39.8)label('B細胞',773,440,B,19);
 else{label('形質細胞',773,439,B,19);label('（抗体産生細胞）',773,462,B,16)}
 label('分化',701,343,B,16);
 const trail=previewStrength*(1-sm(37,39,t))+.82*sm(55,59,t);
 fade(g,trail,()=>{for(let j=0;j<3;j++){
  antibody(g,845+j*29,bot+[-18,17,-8][j],.52,j*2+.2)
 }});
 for(let j=0;j<10;j++){
  const q=unit((t-40.2-j*1.07)/7.3);
  if(q<=0||q>=1)continue;
  const x=820+83*q,y=bot+(19+31*q)*sin(j*2.45+.4)+6*cos(5*q+j);
  fade(g,sm(0,.10,q)*(1-sm(.81,1,q)),()=>antibody(g,x,y,.54,j+q*1.35))
 }
 label('抗体',862,302,B,18);
 const tB=min(73.9,max(49.4,t)),guide=alpha(49.2,74);
 part('b','clear',tB-59.4,967,bot,.54,182,156,tB,guide);
 const stage=t<56.5?'細胞外のウイルス':t<61.9?'抗原抗体複合体':t<65?'食作用':t<67?'食胞':t<70?'リソソームの融合':'複合体の分解';
 label(stage,991,283,t<56.5?V:t<61.9?B:A,18);
 label('マクロファージ',1105-51*sm(61.4,67,t),457,C.m,18);
 g.restore()
}

// Molecular views, in a 600 × 418 field. All geometry follows the seek position.
function drawDetail(g,kind,t,images){
  const {cos,sin,PI,min,max,abs}=Math, tau=2*PI;
  const ease=(a,b)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
  const arrived=ease(.45,4.35), away=1-arrived, lit=ease(3.45,4.4);
  const drift=1.75*sin(1.1*t), pulse=.5+.5*cos(3.5*(t-4.4));
  const colors={
    helper:['#eaf6ff','#b0d2fb','#4979ba','#2d5186'],
    killer:['#f5eeff','#cfb9fa','#8263b8','#563a8c'],
    b:['#eafffd','#a3e6df','#218c8e','#146667'],
    dc:['#edfff2','#a9edc0','#309469','#196443'],
    host:['#fff0f5','#f1bddc','#b55287','#8a315f']
  };
  g.save(); g.beginPath(); g.rect(0,0,600,418); g.clip();
  g.lineCap='round';g.lineJoin='round';
  function dot(x,y,r,c){
    g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill();
  }
  function grade(p,...stops){
    stops.forEach((c,i)=>p.addColorStop(i/(stops.length-1),c));return p;
  }
  function shine(x,y,r,a,b,c){
    return grade(g.createRadialGradient(x-.35*r,y-.45*r,0,x,y,r),a,b,c);
  }
  function link(x,y,u,v,w,c){
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=c;g.stroke();
  }
  function shape(fill,line,w=2.2){
    g.closePath();g.fillStyle=fill;g.fill();
    if(line){g.lineWidth=w;g.strokeStyle=line;g.stroke()}
  }
  function label(txt,x,y,c,size=24){
    g.font='700 '+size+'px "Hiragino Sans","Yu Gothic",Meiryo,"Noto Sans JP","Noto Sans CJK JP",sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    if(['complex','phago','lyso','debris'].includes(kind)){g.lineWidth=6;g.strokeStyle='#fffffff0';g.strokeText(txt,x,y)}
    g.fillStyle=c;g.fillText(txt,x,y);
  }
  function callout(txt,x,y,c,x1,y1,x2,y2,size){
    const side=Math.sign(x2-x1);
    g.beginPath();g.moveTo(x1,y1);g.lineTo(x1+side*18,y1);g.lineTo(x2,y2);
    g.lineWidth=1.7;g.strokeStyle=c;g.stroke();dot(x2,y2,5,'#fff');dot(x2,y2,3.5,c);
    label(txt,x,y,c,size);
  }
  function halo(x,y){
    if(!lit)return;
    g.save();g.globalAlpha*=lit*(.83+.17*pulse);
    const r=92+15*pulse;
    dot(x,y,r,grade(g.createRadialGradient(x,y,0,x,y,r),'#ffca4c','#ffe58082','#fff6b600'));
    g.restore();
  }
  // Both leaflets are locked to the same curved cell surface.
  function membrane(y,top,key,title){
    const [pale,base,edge,ink]=colors[key];
    const arc=x=>(x-300)**2*.000174;
    g.save();g.translate(0,y);g.scale(1,top?-1:1);
    g.beginPath();g.moveTo(0,arc(0));g.quadraticCurveTo(300,-arc(0),600,arc(0));
    g.lineTo(600,200);g.lineTo(0,200);
    shape(grade(g.createLinearGradient(0,0,0,110),base,pale,'#ffffff'));
    g.save();g.clip();
    for(let j=0;j<86;j++){
      let X=(j*113)%601+1.3*sin(1.4*t+j), Y=12+(j*61)%116;
      if(X>148&&X<452)continue;
      let r=1.75+3*(1+sin(8.1*j));
      dot(X,Y,r,j%3?'#ffffff60':edge+'22');
      if(j%3===0)dot(X-r*.27,Y-r*.32,r*.4,'#ffffff9c');
    }
    g.restore();
    g.beginPath();g.moveTo(0,arc(0));g.quadraticCurveTo(300,-arc(0),600,arc(0));
    g.lineWidth=15;g.strokeStyle=base;g.stroke();
    for(let j=-1;j<49;j++){
      let x=12.9*j+.7*cos(.8*t+j*.75);
      g.save();g.translate(x,arc(x));g.rotate(Math.atan((x-300)*.000348));
      for(const d of [-1,1]){
        link(-1.6,d*6,-2.4,d*.7,1.5,edge+'c0');
        link(1.6,d*6,3.1,d*.5,1.5,edge+'c0');
        dot(0,8*d,5.3,edge);dot(0,8*d,4.1,pale);dot(.45,8*d+.95,2.9,base);
      }
      g.restore();
    }
    g.restore();label(title,300,top?y*.38:(y+433)*.5,ink,26);
  }
  function tube(x,y,x2,y2,w,line,body,glint){
    link(x,y,x2,y2,w,line);link(x,y,x2,y2,w-4,body);
    link(x-w*.17,y,x2-w*.17,y2,w*.13,glint);
  }
  function classTwo(x,y){
    const blue='#22548b',light='#c8edff',mid='#599bd7';
    g.save();g.translate(x,y);
    for(const s of [-1,1]){
      g.save();g.scale(s,1);
      tube(13,12,13,-33,12,blue,mid,light);
      tube(14,-27,19,-50,26,blue,mid,light);
      g.beginPath();g.moveTo(-1,-74);g.quadraticCurveTo(20,-72,39,-81);
      g.bezierCurveTo(55,-83,48,-62,33,-58);g.quadraticCurveTo(16,-52,-1,-53);
      shape(grade(g.createLinearGradient(0,-80,0,-50),light,mid,'#3372b7'),blue,2.7);
      g.restore();
    }
    for(let j=-4;j<=4;j++){
      const u=j*10.6,v=-81-abs(j)*1.8-12*max(0,1-abs(j)*.56);
      dot(u,v,7,'#8c1654');dot(u,v,5.5,shine(u,v,5.4,'#ffb9d6','#fa529d','#c9186b'));
    }
    g.restore();
  }
  function receptor(x,y,dy){
    g.save();g.translate(x,y);g.scale(1,dy/109);
    const line='#674297',mid='#ab8ce0',light='#eadfff';
    for(const s of [-1,1]){
      g.save();g.scale(s,1);
      tube(11,-10,11,34,12,line,mid,light);
      tube(12,32,14,53,25,line,mid,light);
      g.beginPath();g.moveTo(3,78);
      g.bezierCurveTo(3,59,29,55,34,78);
      g.quadraticCurveTo(35,88,33,103);
      g.quadraticCurveTo(30,110,18,109);
      g.quadraticCurveTo(10,108,6,102);
      g.quadraticCurveTo(1,98,3,78);
      shape(grade(g.createLinearGradient(2,0,34,0),'#9575c7','#d2b9f9',mid,'#8c66bd'),line,2.5);
      g.beginPath();g.moveTo(12,73);g.quadraticCurveTo(8,79,10,93);
      g.lineWidth=3;g.strokeStyle='#ffffff8c';g.stroke();
      g.restore();
    }
    g.restore();
  }
  if(kind==='complex'){
    const ft=49.7+1.04*t, model=immuneComplex(ft), mag=2.28+.62*sm(53.45,56.8,ft), x=300, y=198;
    paintComplex(g,{px:x,py:y,magnify:mag},model);
    const v=model.particles[2], m=model.bonds[0], bridge=model.bonds[1];
    callout('ウイルス',76,135,'#ac245f',136,135,x+mag*v.x,y+mag*v.y,27);
    fade(g,sm(50.56,51.08,ft),()=>{
      callout('抗体',500,52,'#007876',464,52,x+mag*m.X,y+mag*m.Y,27);
    });
    fade(g,sm(56.12,56.86,ft),()=>{
      callout('両腕でつなぐ',504,323,'#007876',419,323,x+mag*bridge.X,y+mag*bridge.Y,24);
    });
    fade(g,sm(56.4,56.96,ft),()=>label('抗原抗体複合体',300,382,'#006968',28));
  }else if(kind==='phago'){
    // Follow the particle so that the closing rim stays in frame.
    const p=t/8,ft=60.14+5.5*p*(1.45-.45*p),z=complexScene(ft);
    const mag=1.60,centre=z.px+30,ink='#8a5014';
    const x=252,y=209+(z.py-156)*mag;
    g.save();g.translate(300,209);g.scale(mag,mag);g.translate(-centre,-156);
    paint(g,'b',ft,false,false,images);g.restore();
    label('マクロファージ',474,378,ink,24);
    fade(g,1-sm(4.5,5.1,z.u),()=>{
      callout('抗原抗体複合体',133,379,'#007776',132,355,x-32,y+29,24);
    });
    fade(g,sm(2,2.48,z.u)*(1-sm(4.63,5,z.u)),()=>{
      const a=z.upper*PI*1.014-.09,tx=x+mag*75*cos(a),ty=y-mag*75*sin(a);
      link(tx,52,tx,ty,1.7,ink);dot(tx,ty,5,'#fff');dot(tx,ty,3.5,ink);
      label('仮足',tx,30,ink,25);
    });
    fade(g,sm(5.25,5.82,z.u),()=>{
      callout('食胞',86,50,ink,90,73,x-z.R*mag*.76,y-z.R*mag*.65,28)
    });
  }else if(kind==='debris'){
    // Track the same membrane-bound pieces as the main cellular response.
    const ft=61.35+12.55*t/8,{px,py,z,wide}=remainsGeometry(ft);
    const mag=1.60,x=178+50*z.inner,y=206,ink='#8a5014';
    g.save();g.translate(x,y);g.scale(mag,mag);g.translate(-px,-py);
    paint(g,'k',ft,false,false,images);g.restore();
    const size=mag*(100-39*wide);
    callout('感染細胞の断片',127,381,'#99345e',124,358,x-.165*size,y+.76*size,25);
    fade(g,sm(61.5,62.5,ft),()=>label('マクロファージ',477,381,ink,25));
    fade(g,sm(1.96,2.42,z.u)*(1-sm(4.84,5.18,z.u)),()=>{
      const a=z.upper*PI*1.014-.09,tx=x+mag*75*cos(a),ty=y-mag*75*sin(a);
      link(tx,51,tx,ty,1.8,ink);dot(tx,ty,5,'#fff');dot(tx,ty,3.5,ink);
      label('仮足',tx,29,ink,27);
    });
    fade(g,sm(5.44,5.84,z.u),()=>{
      callout('食胞',70,50,ink,108,50,x-.71*mag*z.R,y-.704*mag*z.R,28);
    });
  }else if(kind==='lyso'){
    // The opening frame picks up exactly at the end of the engulfment detail.
    const ft=65.64+t*1.02,z=complexScene(ft);
    const mag=2.14,x=234,y=233,r=z.R*mag,ink='#8a5014',blue='#135da4';
    const X=u=>x+(u-z.px)*mag,Y=v=>y+(v-z.py)*mag;
    g.save();g.translate(x,y);g.scale(mag,mag);g.translate(-z.px,-z.py);
    paint(g,'b',ft,false,false,images);g.restore();
    const lx=X(z.lx),ly=Y(z.ly);
    fade(g,1-sm(69.2,69.85,ft),()=>{
      callout('食胞',70,53,ink,107,53,x-.70*r,y-.714*r,28);
    });
    fade(g,1-sm(67.95,68.32,ft),()=>{
      const a=Math.atan2(36-ly,470-lx),tx=lx+19.5*mag*cos(a),ty=ly+19.5*mag*sin(a);
      link(470,48,tx,ty,1.7,blue);dot(tx,ty,5,'#fff');dot(tx,ty,3.5,blue);
      label('リソソーム',474,28,blue,26);
    });
    fade(g,sm(68.15,68.45,ft)*(1-sm(69.34,69.72,ft)),()=>{
      // Track where the widening neck joins the phagosome membrane.
      const k=.001+29*sm(68.10,69.85,ft);
      const u=(z.D*z.D+(z.R+k)**2-(19.5+k)**2)/(2*z.D);
      const a=Math.atan2(ly-y,lx-x)+Math.acos(min(1,u/(z.R+k)));
      callout('膜の融合',490,118,ink,426,118,x+r*cos(a),y+r*sin(a),27);
    });
    fade(g,sm(69.72,70.06,ft),()=>{
      callout('分解酵素',490,118,blue,426,118,X(z.ex),Y(z.ey),27);
    });
  }else if(kind==='endo'){
    // Follow the same membrane as the movie, with extra time to see the neck close.
    const f={},frameTime=21.58+t*.524, mag=2.04;
    const centre=358-55*ease(0,2.4)-25*ease(4.5,7.2);
    const px=x=>300+(x-centre)*mag;
    g.save();g.translate(300,209);g.scale(mag,mag);g.translate(-centre,-156);
    paint(g,'b',frameTime,false,false,null,f);g.restore();
    const y=209+(f.cy-156)*mag, ink='#146667',pink='#9e235e';
    label('B細胞',70,47,ink,28);
    label('細胞外',533,47,'#51707a',24);
    fade(g,1-sm(.02,.72,f.move),()=>{
      callout('B細胞の受容体',109,369,ink,196,369,px(f.hinge)-4,y+2);
    });
    fade(g,1-sm(0,.48,f.split),()=>{
      callout('ウイルス',513,359,pink,451,359,px(f.vx)+20,y+18);
    });
    fade(g,sm(.23,.8,f.move),()=>{
      const p=px(f.cx)-82;
      link(p,340,p,y+91,1.7,ink);dot(p,y+91,5,'#fff');dot(p,y+91,3.5,ink);
      label('小胞',p,364,ink);
    });
    fade(g,sm(.5,1,f.split),()=>{
      callout('抗原の断片',510,367,pink,441,367,px(f.cx+30*cos(.36)),y+30*sin(.36)*mag);
    });
  }else if(kind!=='ab'&&kind!=='bcr'){
    const ii=kind==='dc2'||kind==='b2', b=kind==='b2', host=kind==='kill';
    const z=1.26, x=312+drift, top=76-12*away+1.3*sin(t), bottom=top+212*z+24*away;
    const shift=27*away, point=bottom-95*z;
    const tLabel=ii?(b?'ヘルパーT細胞':'ヘルパーT細胞（活性化前）')
                   :(host?'キラーT細胞':'キラーT細胞（活性化前）');
    membrane(top,true,ii?'helper':'killer',tLabel);
    membrane(bottom,false,b?'b':host?'host':'dc',b?'B細胞':host?'感染細胞':'樹状細胞');
    halo(x,point);
    g.save();g.translate(x,bottom);g.scale(z,z);
    if(ii)classTwo(0,0);else surfaceMolecule(g,0,0,94,0,'viral',true);
    g.restore();
    g.save();g.translate(x+shift,top);g.scale(z,z);receptor(0,0,ii?118:117);g.restore();
    callout('T細胞の受容体',492,top+64,'#604195',401,top+64,x+shift+21*z,top+75*z);
    callout('ウイルス由来の断片',120,point-27,'#a61b5e',232,point-27,x-(ii?42:31)*z,point+5*z,23);
    callout('MHCクラス'+(ii?'Ⅱ':'Ⅰ'),487,bottom-58,'#1b5391',395,bottom-58,x+24*z,bottom-62*z);
  }else{
    const bound=kind==='bcr', z=1.23;
    const travel=(bound?3:22)*away;
    const cy=64-travel+drift, x=322+travel, y=cy+99*z;
    // The spike head and the two variable domains share a single binding axis.
    // At contact their centres coincide and their outlines meet tangentially.
    const head=17.3, spike=219, seat=120, rim=2.6, radius=head+rim/2;
    const offset=(seat*z+spike)*Math.SQRT1_2+(bound?40:31)*away;
    const vx=x-offset,vy=y+offset;
    if(bound)membrane(cy,true,'b','B細胞');
    halo(vx+spike*Math.SQRT1_2,vy-spike*Math.SQRT1_2);
    g.save();g.translate(vx,vy);
    for(let j=-5;j<1;j++){
      const a=-PI/4+j*tau/13, u=spike*cos(a),v=spike*sin(a);
      g.save();g.translate(u,v);g.rotate(a);g.scale(z,z);
      tube(-57,0,-9,0,14,'#93235e','#d24387','#ffb9d7');
      dot(0,0,head,'#95215c');
      dot(0,0,14.9,shine(0,0,15,'#ffd5e5','#fa72af','#bc1b6c'));g.restore();
    }
    dot(0,0,158,'#8f185a');
    dot(0,0,153,shine(0,0,154,'#ffc1d9','#f96ca7','#c92773'));
    dot(0,0,146,shine(0,0,146,'#ffc1d9','#f461a2','#dc458b'));
    for(let j=0;j<40;j++){
      const a=j*tau/40;dot(137*cos(a),137*sin(a),5.5,'#ffcee470');
    }
    g.beginPath();
    for(let j=0;j<6;j++){
      const a=j*tau/6;g.lineTo(118*cos(a),118*sin(a));
    }
    shape(shine(0,0,115,'#bf4d96','#9c256e','#791153'),'#ffc3df',5);
    g.beginPath();g.moveTo(-63,-4);g.bezierCurveTo(-32,-100,50,16,1,33);
    g.bezierCurveTo(-50,47,-40,-46,16,-30);g.bezierCurveTo(55,-21,58,28,47,40);
    g.strokeStyle='#ffc5e0';g.lineWidth=13;g.stroke();g.restore();
    const ink='#046e70',body='#0cb1aa',light='#a8fff6';
    g.save();g.translate(x,y);g.scale(z,z);
    for(const s of [-1,1]){
      g.save();g.scale(s,1);
      if(bound)tube(7,-110,7,-62,10,ink,body,light);
      tube(7,-74,7,0,11,ink,body,light);
      tube(11,-76,11,-49,21,ink,body,light);
      tube(11,-33,11,-14,21,ink,body,light);
      tube(7,0,29,23,11,ink,body,light);
      g.rotate(PI/4);
      for(const d of [-1,1]){
        const c=d<0?'#46cdc0':body;
        tube(22,d*10,55,d*10,20,ink,c,light);
      }
      // The facing edges of the two chains make one concave antigen-binding site.
      const angle=1.23, lip=seat-radius*cos(angle), h=radius*sin(angle);
      g.beginPath();g.moveTo(74,-22);g.lineTo(105,-22);
      g.quadraticCurveTo(119,-22,lip,-h);
      g.arc(seat,0,radius,PI+angle,PI-angle,true);
      g.quadraticCurveTo(119,22,105,22);g.lineTo(74,22);
      g.bezierCurveTo(63,22,60,7,69,0);
      g.bezierCurveTo(60,-7,63,-22,74,-22);
      shape(grade(g.createLinearGradient(66,-18,98,19),'#57eddd','#99fff1','#55e3db','#25c7ca'),ink,rim);
      link(69,0,seat-radius,0,2.2,ink);
      link(73,-14,101,-14,3.5,'#edfffd');
      link(73,8,91,8,3,'#c3fffa');
      g.beginPath();g.arc(seat,0,radius+3.4,PI+.94,PI-.94,true);
      g.lineWidth=2.8;g.strokeStyle='#eaffff';g.stroke();

      g.restore();
    }
    g.restore();
    callout(bound?'B細胞の受容体':'抗体',484,cy+62,ink,bound?395:437,cy+62,x+17*z,cy+41*z);
    callout('抗原（突起）',88,vy-271,'#a61b5e',161,vy-271,vx+141,vy-164);
    callout('可変部',450,323,ink,400,323,x-57*z,y+74*z);
    callout('ウイルス',445,371,'#a61b5e',383,371,vx+124-21*away,vy-79-19*away);
  }
  g.restore();
}

const $=id=>document.getElementById(id);
const details={
 ab:['抗体とウイルスの結合','抗体の腕の先端にある可変部が、ウイルス表面のタンパク質の一部に結合します。ここでは、形の合い方を丸い突起とくぼみで示しています。細胞への付着や侵入に必要な部分がふさがれると、感染を防ぐことができます。'],
 complex:['抗原抗体複合体の形成','抗原と抗体が結合したものを抗原抗体複合体といいます。Y字形の抗体は、2本の腕で別々のウイルスをつなぐこともできます。ここでは3個のウイルスと6本の抗体を例にしています。'],
 phago:['マクロファージの食作用','マクロファージの受容体が、ウイルスに結合した抗体の根元を認識します。仮足が抗原抗体複合体をまるごと包み、先端が閉じると食胞ができます。'],
 debris:['感染細胞の断片の取り込み','キラーT細胞の働きで、感染細胞にアポトーシスが起こります。マクロファージは、膜に包まれた細胞の断片を仮足で包み、食胞に取り込みます。'],
 lyso:['食胞とリソソームの融合','青い粒はリソソームの中の分解酵素です。食胞とリソソームの膜がつながると、酵素が食胞の中に広がります。内部は酸性で、酵素がウイルスや抗体を分解します。'],
 bcr:['B細胞による抗原の認識','B細胞は、膜にあるY字形の受容体でウイルス表面の抗原を直接認識します。受容体が抗原に結合すると、その部分の細胞膜がくぼみ始めます。'],
 endo:['B細胞のエンドサイトーシス','受容体が捉えたウイルスを細胞膜が包み込みます。くぼみの入口が閉じると、小胞が膜から離れ、細胞内でウイルスが分解されます。'],
 dc2:['ヘルパーT細胞（活性化前）','樹状細胞は、取り込んだウイルスに由来する断片をMHCクラスⅡに載せます。ヘルパーT細胞（活性化前）はこの組み合わせを認識します。本編の黄色い分子は、樹状細胞のB7とT細胞のCD28です。両者の結合が、活性化に必要な共刺激を伝えます。'],
 b2:['B細胞とヘルパーT細胞','B細胞が抗原の断片をMHCクラスⅡに載せて示します。これを認識したヘルパーT細胞は、細胞同士の接触やサイトカインを通じてB細胞の活性化を助けます。'],
 dc1:['キラーT細胞（活性化前）','樹状細胞は、外から取り込んだウイルスの断片をMHCクラスⅠに載せて示すこともできます。これを交差提示といいます。キラーT細胞（活性化前）はこの断片とMHCクラスⅠの組み合わせを認識します。本編の黄色い分子は樹状細胞のB7とT細胞のCD28です。両者の結合が、活性化に必要な共刺激を伝えます。'],
 kill:['キラーT細胞と感染細胞','感染細胞は、細胞内で作られたウイルスタンパク質の断片をMHCクラスⅠに載せます。キラーT細胞はこの組み合わせを認識し、顆粒の中身を放出します。パーフォリンの働きでグランザイムが感染細胞の中に入り、アポトーシスを誘導します。']
};
const lessonDuration=times[times.length-1];
const singleNotes={
 b:['Y字形の抗体のどの部分がウイルスに結合しているか、拡大して見てみましょう。','ヘルパーT細胞（活性化前）の受容体は、ウイルス由来の断片とMHCクラスⅡの組み合わせを認識します。','B細胞は抗原を直接認識した後、取り込んだ抗原の断片をヘルパーT細胞に示します。','形質細胞は抗体を大量に作ります。核の周りには、発達した粗面小胞体が見えます。','別々のウイルスをつなぐ抗体を探してみましょう。Y字形の両腕はどこに結合していますか。','形質細胞に分化するB細胞と、記憶B細胞として残るB細胞があります。'],
 k:['キラーT細胞が接触している場所を拡大すると、感染細胞を見分ける手がかりが見えます。','キラーT細胞（活性化前）の受容体は、ウイルス由来の断片とMHCクラスⅠの組み合わせを認識します。','サイトカインは、免疫細胞の間で情報を伝える物質です。','最初に樹状細胞が示したのと同じ目印を、今度は感染細胞の表面で探します。','パーフォリンはグランザイムが感染細胞に入るのを助けます。グランザイムはアポトーシスを誘導します。','ここではキラーT細胞に注目しています。ヘルパーT細胞の一部も記憶T細胞になります。']
};
const view={b:$('viewB'),k:$('viewK')},slides=[],imgs={dc:new Image(),mac:new Image()};
let mode='both',showLabels=true,now=0,running=false,zt=0,zrunning=false,prev=0,frameId=0,loaded=false;
let lastPhase=-1,lastCaptions={b:'',k:''},wasRunning=false;
let bothLayout='flow',fitFlow=false,flowHold=0;
const flowView=$('viewFlow'),flowScroll=$('flowScroll');
const showingFlow=()=>mode==='both'&&bothLayout==='flow';
const chapterName=i=>!i&&showingFlow()?'全体像':chapters[i];
function syncLayout(){
 const flow=showingFlow();
 const panels=$('panels'),first=flow?$('K'):$('B');
 if(panels.firstElementChild!==first)panels.prepend(first);
 $('main').dataset.layout=mode==='both'?bothLayout:'single';
 $('layouts').hidden=mode!=='both';flowScroll.hidden=!flow;
 for(const button of document.querySelectorAll('button[data-layout]')){
  button.setAttribute('aria-pressed',String(button.dataset.layout===bothLayout))
 }
 $('fitFlow').hidden=!flow;
 $('fitFlow').setAttribute('aria-pressed',String(fitFlow));
 flowScroll.classList.toggle('fit',fitFlow);
 slides[0].querySelector('.longName').textContent=chapterName(0);
 slides[0].querySelector('.shortName').textContent=flow?'全体像':'標的';
 slides[0].setAttribute('aria-label','1 '+chapterName(0));
 flowHold=0
}
// A swipe takes precedence over the moving view. Stay put while paused.
function manualPan(){flowHold=performance.now()+3000}
for(const type of ['pointerdown','touchmove','wheel']){
 flowScroll.addEventListener(type,manualPan,{passive:true})
}
flowScroll.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){manualPan();e.stopPropagation()}
});
function renderFlow(){
 const width=flowView.clientWidth,windowWidth=flowScroll.clientWidth;
 if(!width||!windowWidth)return;
 const size=Math.min(3000,Math.round(width*Math.max(1.5,window.devicePixelRatio||1)));
 const height=Math.round(size*.4),g=flowView.getContext('2d');
 if(flowView.width!==size||flowView.height!==height){flowView.width=size;flowView.height=height}
 g.setTransform(size/1200,0,0,height/480,0,0);g.clearRect(0,0,1200,480);
 paintFlow(g,now,showLabels,imgs);
 if(width<=windowWidth){flowScroll.removeAttribute('tabindex');return}
 if(flowScroll.tabIndex!==0)flowScroll.tabIndex=0;
 if(flowHold&&(!running||performance.now()<flowHold))return;
 flowHold=0;
 const position=flowCenter(now)*width/1200-windowWidth/2;
 flowScroll.scrollLeft=Math.max(0,Math.min(position,width-windowWidth))
}
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function icon(btn,name,label){
 const u=btn.querySelector('use');if(u.getAttribute('href')!=='#'+name)u.setAttribute('href','#'+name);
 const txt=btn.querySelector('span');if(txt&&txt.textContent!==label)txt.textContent=label;
 if(btn.getAttribute('aria-label')!==label)btn.setAttribute('aria-label',label)
}
function playIcon(btn,run,ended){
 icon(btn,ended?'again':run?'pause':'play',ended?'もう一度':run?'一時停止':'再生')
}
function markRange(el,t){
 el.value=String(t);el.style.setProperty('--p',(t/Number(el.max)*100)+'%')
}
function refresh(){
 const i=phaseAt(now);
 if(lastPhase!==i){
  slides.forEach((button,n)=>{
   if(n===i)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
   button.classList.toggle('done',n<i)
  });
  $('back').disabled=i===0;$('forward').disabled=i>=chapters.length-1;

  lastPhase=i
 }
 let note=(mode==='both'?notes:singleNotes[mode])[i];
 if(now>=59.7&&now<times[5]){
  if(mode==='b')note=now<65.64?'マクロファージの受容体が結合するのは、抗体のどの部分でしょうか。':'青い粒が分解酵素です。2つの膜がつながると、酵素はどこへ移動するでしょうか。';
  if(mode==='k')note='感染細胞にアポトーシスを起こさせる細胞と、残った断片を取り込む細胞を見分けましょう。';
  if(mode==='both'&&now>=62)note='マクロファージが取り込むものに注目しましょう。感染細胞の断片と、抗体でつながったウイルスが見えますか。';
 }
 if($('note').textContent!==note)$('note').textContent=note;
 for(const s of ['b','k']){
  if(mode!=='both'&&mode!==s)continue;
  const text=showingFlow()?flowCaption(s,now):caption(s,now);
  if(lastCaptions[s]!==text){
   $('caption'+s.toUpperCase()).innerHTML=text.replace('[','<strong>').replace(']','</strong>').replace(/可変部|パーフォリン|グランザイム|キラーT細胞|（活性化前）/g,'<span class="term">$&</span>');
   lastCaptions[s]=text
  }
 }
 const label=clock(now);
 if($('clock').textContent!==label)$('clock').textContent=label;
 markRange($('seek'),now);$('seek').setAttribute('aria-valuetext',label+' '+chapterName(i));
 playIcon($('run'),running,now>=lessonDuration)
}
function render(){
 if(!loaded)return;
 if(showingFlow()){renderFlow();return}
 const tall=mode==='both'&&matchMedia('(max-width:680px)').matches;
 const [w,h]=tall?portraitField:field;
 for(const s of ['b','k']){
  if(mode!==s&&mode!=='both')continue;
  const c=view[s],g=c.getContext('2d');
  const ratio=min(3,max(1.45,window.devicePixelRatio||1));
  const size=min(2100,max(1,Math.round(c.clientWidth*ratio))),height=Math.round(size*h/w);
  if(c.width!==size||c.height!==height){c.width=size;c.height=height}
  g.setTransform(size/w,0,0,height/h,0,0);
  g.clearRect(0,0,w,h);
  paint(g,s,now,tall,showLabels,imgs)
 }
}
function microFrame(){
 const cv=$('micro'),g=cv.getContext('2d');
 g.setTransform(2,0,0,2,0,0);g.fillStyle='#fff';g.fillRect(0,0,600,418);
 drawDetail(g,$('which').value,zt,imgs);
 markRange($('zseek'),zt);playIcon($('zplay'),zrunning,zt>=8)
}
function tick(ms){
 frameId=0;const dt=prev?min((ms-prev)/1000,.125):0;prev=ms;
 if(zrunning&&$('detail').open){
  zt=min(8,zt+Number($('zspeed').value)*dt);if(zt>=8)zrunning=false;
  microFrame()
 }else if(running){
  now=min(lessonDuration,now+Number($('speed').value)*dt);if(now>=lessonDuration)running=false;
  refresh();render()
 }
 if(running||zrunning)frameId=requestAnimationFrame(tick)
}
function schedule(){
 if(frameId)cancelAnimationFrame(frameId);
 prev=frameId=0;
 if(running||zrunning)frameId=requestAnimationFrame(tick)
}
function go(t,play=running){
 flowHold=0;
 now=max(0,min(t,lessonDuration));running=play&&now<lessonDuration;
 refresh();render();schedule()
}
function toggle(){go(now>=lessonDuration?0:now,!running)}
function pick(m){
 mode=m;$('main').dataset.mode=m;
 for(let btn of document.querySelectorAll('button[data-mode]'))btn.setAttribute('aria-pressed',String(btn.dataset.mode===m));
 $('B').hidden=m==='k';$('K').hidden=m==='b';syncLayout();lastPhase=-1;refresh();render()
}
chapters.forEach((txt,i)=>{
 if(i){
  $('steps').appendChild(document.createElement('i'));
  let tick=document.createElement('i');tick.style.left=(times[i]/lessonDuration*100)+'%';$('seek').previousElementSibling.appendChild(tick)
 }
 const el=document.createElement('button');
 const mini=['標的','抗原提示','活性化','増殖・分化','作用','免疫記憶'][i];
 el.setAttribute('aria-label',(i+1)+' '+txt);
 el.innerHTML='<b>'+(i+1)+'</b><span class="longName">'+txt+'</span><span class="shortName">'+mini+'</span>';
 el.addEventListener('click',()=>go(times[i]));slides.push(el);$('steps').appendChild(el)
});
for(const btn of document.querySelectorAll('button[data-mode]'))btn.addEventListener('click',()=>pick(btn.dataset.mode));
for(const btn of document.querySelectorAll('button[data-layout]'))btn.addEventListener('click',()=>{
 bothLayout=btn.dataset.layout;syncLayout();refresh();render()
});
$('fitFlow').onclick=()=>{fitFlow=!fitFlow;syncLayout();render()};
$('names').onclick=()=>{showLabels=!showLabels;$('names').setAttribute('aria-checked',String(showLabels));render()};
$('seek').oninput=e=>go(Number(e.target.value));
$('run').onclick=toggle;
$('reset').onclick=()=>go(0,false);
$('back').onclick=()=>go(times[max(0,phaseAt(now)-1)]);
$('forward').onclick=()=>go(times[min(5,phaseAt(now)+1)]);
function popup(dialog){
 wasRunning=running;running=false;refresh();schedule();dialog.showModal()
}
function pickDetail(){
 $('explain').textContent=details[$('which').value][1];zt=0;
 $('micro').setAttribute('aria-label',details[$('which').value][0]+'の拡大図');
 zrunning=!matchMedia('(prefers-reduced-motion:reduce)').matches;
 microFrame();schedule()
}
function inspect(s){
 let kind=s==='b'?'ab':'kill';
 if(showingFlow()&&now<6)kind=s==='b'?'bcr':'dc1';
 if(now>=6&&now<18)kind=s==='b'?'dc2':'dc1';
 if(s==='b'&&now>=18&&now<38.8)kind=now<21.2?'bcr':now<26.5?'endo':'b2';
 if(s==='b'&&now>=52.3&&now<59.7)kind='complex';
 if(s==='k'&&now>=59.7&&now<times[5])kind='debris';
 if(s==='b'&&now>=59.7&&now<times[5])kind=now<65.64?'phago':'lyso';
 if(s==='k'&&now>=18&&now<39.4)kind='dc1';
 $('which').value=kind;$('zspeed').value=$('speed').value;
 popup($('detail'));pickDetail()
}
for(const group of [['体液性免疫','dc2','bcr','endo','b2','ab','complex','phago','lyso'],['細胞性免疫','dc1','kill','debris']]){
 const opt=document.createElement('optgroup');opt.label=group[0];
 for(let key of group.slice(1))opt.appendChild(new Option(details[key][0],key));
 $('which').appendChild(opt)
}
$('which').onchange=pickDetail;
$('zplay').onclick=()=>{if(zt>=8)zt=0;zrunning=!zrunning;microFrame();schedule()};
$('zseek').oninput=e=>{zt=Number(e.target.value);zrunning=false;microFrame();schedule()};
$('help').onclick=()=>popup($('guide'));
for(const el of document.querySelectorAll('.look'))el.onclick=()=>inspect(el.dataset.side);
for(const d of document.querySelectorAll('#lesson dialog')){
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
 });
 d.addEventListener('close',()=>{zrunning=false;running=wasRunning;wasRunning=false;refresh();render();schedule()})
}
const fullButton=$('fullscreen');
if(!document.fullscreenEnabled||!document.documentElement.requestFullscreen)fullButton.hidden=true;
fullButton.onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{fullButton.hidden=true}
};
document.addEventListener('fullscreenchange',()=>{
 const out=!!document.fullscreenElement;fullButton.title=out?'全画面を終了':'全画面表示';icon(fullButton,out?'restore':'full',fullButton.title);render()
});
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||$('guide').open||document.querySelector('body > dialog[open]')||e.target.closest('select,input'))return;
 if(e.code==='Space'&&!e.target.closest('button')){
  e.preventDefault();if($('detail').open)$('zplay').click();else toggle()
 }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();const jump=e.key==='ArrowLeft'?-1:1;
  if($('detail').open){zt=min(8,max(0,zt+jump));zrunning=false;microFrame();schedule()}
  else go(now+jump)
 }
});
window.addEventListener('resize',render);
document.addEventListener('visibilitychange',()=>{prev=0});
if(window.ResizeObserver){const observer=new ResizeObserver(()=>render());observer.observe(view.b);observer.observe(view.k);observer.observe(flowView)}
pick('both');
imgs.dc.src='../immune-cells/assets/dendritic-clear.webp';imgs.mac.src='../immune-cells/assets/macrophage-clear.webp';
const picturesReady=Promise.all([imgs.dc.decode(),imgs.mac.decode()]).then(()=>{loaded=true;render()}).catch(()=>{
 $('note').textContent='画像を読み込めませんでした。ページを再読み込みしてください。'
});
// Entry points linked from the library. Preserve a shared moment in preference to its entrance.
const entrances = new Map([
 ['humoral',['b',0]],['cellular',['k',0]],['presentation',['both',6]],
 ['b-cell',['b',18]],['plasma',['b',38.8]],['neutralization',['b',50]],
 ['apoptosis',['k',50]],['phagocytosis',['b',59.7]],['lysosome',['b',65.65]],
 ['complex',['b',56.9]],['debris',['k',66.5]],['clearance',['both',64]],
 ['binding',['both',50]],['memory',['both',74]]
]);
function enterScene(){
 const entry=entrances.get(location.hash.slice(1));
 if(!entry)return;
 if($('detail').open){wasRunning=false;$('detail').close()}
 pick(entry[0]);go(entry[1],false);
}
window.addEventListener('hashchange',enterScene);
enterScene();
const supportedSpeed=s=>[...$('speed').options].some(o=>o.value===s);
window.MieruLesson={
 capture(){
  return [mode,Math.round(now*1000)/1000,showLabels,$('speed').value,
    $('detail').open?$('which').value:'',Math.round(zt*1000)/1000,$('zspeed').value,
    bothLayout,fitFlow]
 },
 async restore(state){
  if(!Array.isArray(state)||![7,9].includes(state.length))return false;
  // Earlier links predate the flow diagram and always showed the two panels.
  const [view,t,labels,speed,kind,zoomTime,zoomSpeed,layout='split',fit=false]=state;
  if(!['flow','split'].includes(layout)||typeof fit!=='boolean'||
     !['both','b','k'].includes(view)||!Number.isFinite(t)||t<0||t>lessonDuration||
     typeof labels!=='boolean'||!supportedSpeed(speed)||!supportedSpeed(zoomSpeed)||
     typeof kind!=='string'||(kind&&!Object.prototype.hasOwnProperty.call(details,kind))||
     !Number.isFinite(zoomTime)||zoomTime<0||zoomTime>8)return false;
  await picturesReady;
  if(!loaded)return false;
  bothLayout=layout;fitFlow=fit;
  $('speed').value=speed;
  showLabels=labels;$('names').setAttribute('aria-checked',String(labels));
  pick(view);go(t,false);
  if(kind){
   $('which').value=kind;$('zspeed').value=zoomSpeed;
   popup($('detail'));pickDetail();
   zrunning=false;zt=zoomTime;microFrame();schedule()
  }
  return true
 }
};

})();
