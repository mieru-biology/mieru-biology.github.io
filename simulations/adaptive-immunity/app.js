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
function antibody(g,x,y,s,angle=0,head=5.75*s,halfAngle=armAngle,notch=false){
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
   if(notch){
    // Two planar faces cradle the triangular example. The rounded site
    // is shared with the original viral BCR and antibody animations.
    g.lineTo(L-radius*1.48,0);g.lineTo(lip,w)
   }else g.arc(L,0,radius,PI+bend,PI-bend,true);
   g.quadraticCurveTo(lip+1.4,width,lip-2.5,width);
   g.bezierCurveTo(23,width,19,5.5,16.7,5.1);
   g.bezierCurveTo(13.8,4.1,13.7,1,15.8,0);
   g.bezierCurveTo(13.7,-1,13.8,-4.1,16.7,-5.1);
   g.closePath();
   g.fillStyle=grad(g.createLinearGradient(19,-width,26,width),[0,'#47d8c8'],[.33,'#a8fff0'],[.73,'#41dbce'],[1,'#13b3b9']);
   g.strokeStyle=line;g.lineWidth=edge;g.fill();g.stroke();
   segment(g,15.5,0,L-radius*(notch?1.48:1),0,1.32,'#08787d');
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
function lymph(g,x,y,r,type,t,activation=0,focus=0,plasma=0,skip=false,releaseTime=-1,notch=false){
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
    antibody(g,104.8*cos(a),104.8*sin(a),.82,a+PI/2,undefined,armAngle,notch)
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
function target(g,x,y,r,t,death=0,infected=true){
 drawHost(g,x,y,r/.446,t,infected?1:0,death,1.11,(g,rad)=>{
  fade(g,1-sm(.04,.43,death),()=>{
   for(let j=0;j<8;j++){
    const a=PI+TAU*j/8,rr=rad(a)-4;
    surfaceMolecule(g,rr*cos(a)*1.026,rr*sin(a)*.956,j===0?mainMHC:115,a+PI/2,infected&&j%3===0?'viral':'self',true)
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
  fade(g,sm(3.6,4.6,t),()=>{for(let j=0;j<3;j++){
   for(let k=-2;k<=2;k++)disk(g,dx-18+8*(j-1)+1.4*cos(k+j),dy+3*k+2*sin(j*2),1.95,'#dc427f')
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
// The five specificity scenes run on their own clock. They share the lesson's
// controls and renderer primitives with the original comparison.
function specText(g,text,x,y,col=colors.ink,size=26){
 save(g,()=>{
  g.font='700 '+size+'px '+family;
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  g.lineWidth=6;g.strokeStyle='#fffffff5';g.strokeText(text,x,y);
  g.fillStyle=col;g.fillText(text,x,y)
 })
}
function bacterium(g,x,top,triangle){
 const outline=triangle?'#087b78':'#65469e',light=triangle?'#aef6ed':'#e9dcff';
 const mid=triangle?'#48c6b9':'#ad90e3';
 save(g,()=>{
  g.translate(x,top+62);
  const r=62,half=85;
  // The highlighted epitope is one example among many surface molecules.
  function protrusion(px,py,a,k=1){
   save(g,()=>{
    g.translate(px,py);g.rotate(a);g.scale(k,k);g.beginPath();
    if(triangle){
     g.moveTo(-22,2);g.lineTo(0,-25);g.lineTo(22,2)
    }else{
     g.moveTo(-19,2);g.lineTo(-19,-4);g.arc(0,-4,19,PI,TAU);g.lineTo(19,2)
    }
    g.closePath();g.lineWidth=2.5;g.strokeStyle='#994607';
    g.fillStyle=grad(g.createLinearGradient(-14,-18,12,1),[0,'#fff0a1'],[.55,'#ffb033'],[1,'#f28b17']);
    g.fill();g.stroke();
    segment(g,-9, -5,triangle?-2:-6,triangle?-13:-15,3.5,'#ffeb9f')
   })
  }
  for(const side of [-1,1]){
   for(let i=-1;i<=1;i++)protrusion(57*i,side*r,side>0?PI:0);
   for(let i=-2;i<=2;i++){
    const a=i*.621;
    protrusion(side*(half+r*cos(a)),r*sin(a),side*(PI/2+a),.89)
   }
  }
  const body=new Path2D();body.moveTo(-half,-r);body.lineTo(half,-r);
  body.arc(half,0,r,-PI/2,PI/2);body.lineTo(-half,r);body.arc(-half,0,r,PI/2,3*PI/2);body.closePath();
  g.fillStyle=grad(g.createLinearGradient(0,-r,0,r),[0,light],[.37,mid],[.82,mid],[1,outline]);
  g.fill(body);g.lineWidth=3;g.strokeStyle=outline;g.stroke(body);
  g.clip(body);g.lineWidth=13;g.strokeStyle='#ffffff40';g.stroke(body);
  g.beginPath();g.moveTo(-123,-12);g.quadraticCurveTo(-116,-44,-81,-44);g.lineTo(68,-44);
  g.strokeStyle='#ffffffab';g.lineWidth=8;g.stroke();
  const rnd=noise(604);
  for(let i=0;i<63;i++){
   const X=rnd()*260-130,Y=rnd()*86-43;
   if(hypot(max(0,abs(X)-half),Y)<50)
    disk(g,X,Y,1.6+2.8*rnd(),i%2?'#ffffff50':outline+'4d')
  }
 })
}
function drawBacteria(g,t,images,labels){
 const tri=t<8,u=tri?t:t-8;
 const approach=sm(1,3.55,u),withdraw=sm(3.65,5.35,u),answer=sm(3.85,4.48,u);
 segment(g,450,28,450,499,2,'#dfebed');
 for(const side of [0,1]){
  const x=225+450*side,a=side===0,matched=tri===a,top=263;
  const dist=(1-approach)*55+(matched?0:approach*14+withdraw*50);
  const S=2.9,head=19,Y=top+(tri?2.1:-4)-dist;
  const contact=sm(2.6,3.6,u)*(matched?1:1-withdraw);
  bacterium(g,x,top,a);
  fade(g,contact,()=>glow(g,x,top-17,62,matched?'#ffe166':'#ffd78c'));
  antibody(g,x,Y-seat(S,head),S,PI-armAngle,head,armAngle,tri);
  if(matched)fade(g,answer,()=>{
   ell(g,x,top-15,42,42,0,null,'#047c6e',3.4)
  });
  if(!labels)continue;
  specText(g,'細菌'+(a?'A':'B'),x,448,a?'#006966':'#613c94',32);
  fade(g,1-answer,()=>specText(g,a?'三角の突起':'丸い突起',x,488,'#a44c04',27));
  fade(g,answer,()=>specText(g,matched?'結合する':'結合しない',x,488,matched?'#00695b':'#516476',28));
  // A second, unoccupied projection shows the antigen independently.
  fade(g,1-sm(1.6,3.1,u),()=>{
   segment(g,x-120,196,x-60,229,2,'#a14d13');
   disk(g,x-60,229,4,'#a14d13');specText(g,'抗原',x-123,174,'#96440a',28)
  });
  specText(g,tri?'抗体①':'抗体②',x+112,48,'#00706e',28)
 }
}


// Follow one viral protein into the endosomal compartment. MHC II faces
// the lumen until fusion exposes that same side of the membrane outside.
function drawProcessing(g,t,images,labels){
 const cy=260,zoom=sm(1,2.1,t),inside=sm(4.36,5.56,t),fuse=sm(12.2,14.32,t);
 const split=sm(6.72,8.36,t),bound=sm(9.42,11.36,t),release=sm(11.5,12,t);
 const blue='#215790',green='#16714e',pink='#af1b5e';
 const text=(s,x,y,c,size=30)=>{if(labels)specText(g,s,x,y,c,size)};
 function pin(s,x,y,px,py,c){
  if(!labels)return;
  segment(g,x,y,px,py,2.4,c);disk(g,px,py,6,'white');disk(g,px,py,4,c);
  text(s,x,y,c)
 }
 save(g,()=>{
  g.lineCap=g.lineJoin='round';
  const intro=1-sm(1.42,2,t);
  fade(g,intro,()=>{
   save(g,()=>{
    g.translate(mix(456,422,zoom),cy);g.scale(1+1.6*zoom,1+1.6*zoom);
    g.drawImage(images.dc,-426,-219,438,438);
   });
   fade(g,1-sm(1,1.4,t),()=>{
    text('樹状細胞',233,482,green,34);text('ウイルス',mix(660,523,sm(0,1.45,t)),176,pink,32);
    fade(g,sm(.45,.91,t),()=>ell(g,524,cy,111,111,0,null,'#539e93',3))
   })
  });
  const vStart=mix(660,523,sm(0,1.45,t))+112*zoom;
  if(intro===1){closeVirus(g,vStart,cy,36+28*zoom,.5*(1-sm(0,1.7,t)));return;}
  g.globalAlpha*=1-intro;
  const X=420+269*inside-252*sm(11.8,14,t),R=110+72*inside;
  const theta=PI*(1-sm(2.5,4.28,t)+fuse);
  const cx=X-R*cos(theta)-69*inside*(1-sm(11.72,12.2,t));
  const gap=R*sin(theta),vesicle=theta===0;
  // Continuous membrane contour. On closure the lumen becomes a separate path.
  const wall=new Path2D(),pocket=new Path2D();
  wall.moveTo(X,-20);
  if(vesicle)pocket.arc(cx,cy,R,0,TAU);
  else if(theta<PI){
   wall.lineTo(X,cy-gap);
   wall.arc(cx,cy,R,-theta,theta-TAU,true);
  }
  wall.lineTo(X,550);
  const body=new Path2D(wall);
  body.lineTo(-15,550);body.lineTo(-15,-20);body.closePath();body.addPath(pocket);
  save(g,()=>{
   g.clip(body,'evenodd');
   g.fillStyle=grad(g.createLinearGradient(0,0,X,0),[0,'#effdf5'],[.7,'#cef4dc'],[1,'#b7efd1']);
   g.fillRect(0,0,900,520);
   for(let j=0;j<70;j++){
    const x=X-20-(j*173%720)+2*sin(j+.72*t),y=j*93%521+2*cos(t+j);
    const r=3+2.9*(1+sin(j*8));
    disk(g,x,y,r,j%3?'#ffffff93':'#4baf8a26');disk(g,x-.27*r,y-.23*r,r*.36,'#ffffffba')
   }
  });
  for(const p of [wall,pocket]){
   for(const [width,col] of [[14,'#318e6d'],[9,'#93e2b2'],[3,'#d9ffe5']]){
    g.lineWidth=width;g.strokeStyle=col;g.stroke(p)
   }
  }
  text('樹状細胞の内部',135,44,green,29);
  text('細胞外',801,44,'#47647b',29);
  const vx=mix(vStart,cx,sm(2.09,2.77,t)),vr=36+28*zoom+20*inside;
  fade(g,1-sm(5.13,5.94,t),()=>{
   save(g,()=>{g.globalAlpha/=1-intro;closeVirus(g,vx,cy,vr,.5*(1-sm(0,1.7,t)))});
   fade(g,1-sm(3.95,4.36,t),()=>text('ウイルス',vx,cy-143,pink));
   fade(g,sm(4.35,4.87,t),()=>{
    const x=vx+.9*vr;
    glow(g,x,cy,46,'#ffc327');
    ell(g,x,cy,23,23,0,null,'#db8b05',3);
    pin('タンパク質',442,42,x,cy-24,pink)
   })
  });
  fade(g,sm(4.4,4.83,t)*(1-sm(11.3,11.74,t)),()=>{
   pin('小胞',130,392,cx-.866*R,cy+.5*R,green)
  });
  // The nine residues on the left form the peptide in the mhcII() drawing.
  const anchor=cx-R,L=144+31*fuse;
  const extend=sm(5.34,6.39,t);
  fade(g,sm(5.27,5.82,t),()=>{
   for(let k=0;k<3;k++){
    const alpha=k?1-.64*sm(8.48,9.42,t)-.36*release:1;
    const chain=[];
    for(let j=-4;j<=4;j++){
     const sx=38*(k-1)+4*sin(.9*j+k)+[44,65,72][k]*split;
     const sy=17*j*(k===1?-1:1)+[0,-31,28][k]*split;
     let x=cx+mix(.9*vr,sx,extend),y=cy+sy*extend;
     if(!k){
      x=mix(x,anchor+L*(86+abs(j)*1.5+11*max(0,1-abs(j)*.6))/100,bound);
      y=mix(y,cy+L*j*.1,bound)
     }
     chain.push([x,y])
    }
    fade(g,alpha,()=>{
     if(k<2)fade(g,1-sm(6.72,7.02,t),()=>{
      const [x,y]=chain[8];
      const x2=cx+mix(.9*vr,38*k+4*sin((k?-4:4)*.9+k+1),extend);
      segment(g,x,y,x2,y,9*extend,pink)
     });
     if(k===0)fade(g,sm(8.2,8.84,t),()=>{
      const [x,y]=chain[4];glow(g,x,y,107,'#ffce49')
     });
     for(const [x,y] of chain){
      const r=mix(10.7,7*L/100,k?0:bound);
      disk(g,x,y,r,'#94154a');disk(g,x,y,r*.8,'#ff5197');
      disk(g,x-r*.22,y-r*.24,r*.36,'#ffc2df')
     }
    })
   }
  });
  fade(g,sm(5.6,5.98,t)*(1-sm(6.75,7.26,t)),()=>pin('タンパク質',442,42,cx,cy-85,pink));
  fade(g,sm(7.32,7.74,t)*(1-sm(11.44,11.91,t)),()=>{
   pin('抗原の断片',438,42,cx+6-55*bound,cy-81,pink)
  });
  // Clip the preloaded peptide while the tracked one moves into place.
  fade(g,sm(8.61,9.56,t),()=>{
   save(g,()=>{
    if(bound<1){
     g.beginPath();g.rect(anchor-33,cy-94,L*.82+33,188);g.clip()
    }
    mhcII(g,anchor,cy,L)
   });
   fade(g,sm(9.04,9.55,t),()=>{
    pin('MHCクラスⅡ',mix(337,335,fuse),477,anchor+.56*L,cy+L*.37,blue)
   })
  });
  fade(g,sm(13.83,14.42,t),()=>{
   pin('抗原の断片',733,115,anchor+L*.97,cy-50,pink);
   pin('細胞膜',222,148,X,151,green)
  })
 })
}

// Look twice at an identical peptide–MHC II complex. The TCR differs.
// The two yellow proteins provide a separate signal after specific recognition.
function drawHelperChoice(g,t,images,labels){
 const approach=sm(.8,3.75,t),back=sm(4.6,6.75,t),bound=sm(3.75,4.34,t);
 const signal=sm(6.5,8.1,t),active=sm(8.1,9.35,t),divide=sm(10.5,11.15,t);
 const say=(...a)=>{if(labels)specText(g,...a)};
 fade(g,1-divide,()=>{
  segment(g,450,26,450,495,2,'#dce8ef');
  for(const match of [false,true])save(g,()=>{
   g.translate(match?450:0,0);
   const gap=(1-approach)*56+(match?0:approach*18+back*53);
   const border=match&&bound>.5?'#399689':'#c7dce6';
   say('ヘルパーT細胞'+(match?'②':'①'),225,26,colors.h,29);
   // Whole cells and a linked close-up of the contact.
   const cx=139,cy=124,tx=314+gap*.58,contactX=225;
   segment(g,contactX-18,cy+18,67,229,2,'#b3cbd6');
   segment(g,contactX+18,cy+18,383,229,2,'#b3cbd6');
   g.drawImage(images.dc,cx-97,cy-89,178,178);
   g.beginPath();g.moveTo(cx-6,cy-18);g.bezierCurveTo(cx+9,cy+2,cx+31,cy-26,197,cy-10);
   g.lineTo(197,cy+10);g.bezierCurveTo(cx+31,cy+26,cx+8,cy+1,cx-6,cy+16);g.closePath();
   g.fillStyle=grad(g.createLinearGradient(cx-6,cy,cx+58,cy),[0,'#bdeec600'],[.42,'#a1e2b7'],[.98,'#8bdfa4'],[1,'#46bb8a']);g.fill();
   mhcII(g,197,cy,28);
   lymph(g,tx,cy,60,'h',t,match?active:0);
   receptor(g,tx-59,cy,28,PI);
   if(match)fade(g,signal,()=>cap(g,188,cy+19,tx-56,cy+19,9,'#b2760d','#ffcb40'));
   ell(g,contactX,cy,27,27,0,null,'#ffffff',6);
   ell(g,contactX,cy,27,27,0,null,border,2.5);
   say('樹状細胞',108,204,colors.d,25);
   say(match&&active>.55?'活性化':'活性化前',335,204,colors.h,25);
   const windowShape=new Path2D();windowShape.roundRect(16,228,418,211,25);
   save(g,()=>{
    g.clip(windowShape);g.fillStyle='#f9fcff';g.fill(windowShape);
    const x=79,y=324,k=1.21,right=x+k*(210+gap);
    for(const [from,to,tint,stroke] of [[0,x,'#cbf5dc','#48a57d'],[right,450,'#dbeafa','#678ec6']]){
     g.fillStyle=tint;g.fillRect(from,221,to-from,230);
     const wall=from||to;
     segment(g,wall,220,wall,445,6,stroke);segment(g,wall,220,wall,445,2,tint)
    }
    if(match)fade(g,bound,()=>glow(g,x+100*k,y,88,'#ffe591'));
    mhcII(g,x,y,100*k);
    save(g,()=>{
     g.translate(right,y);g.scale(k,k);
     for(const s of [-1,1]){
      cap(g,5,12*s,-58,15*s,21,'#543184','#b695e9');
      cap(g,-29,13*s,-60,16*s,30,'#543184','#bb9bf5')
     }
     g.beginPath();g.moveTo(-56,-4);g.bezierCurveTo(-67,-44,-109,-40,-111,-25);
     if(match){
      g.bezierCurveTo(-115,-16,-104,-11,-104,0);
      g.bezierCurveTo(-104,11,-115,16,-111,25)
     }else{
      g.lineTo(-111,-14);g.lineTo(-119,-8);g.lineTo(-119,8);g.lineTo(-111,14);g.lineTo(-111,25)
     }
     g.bezierCurveTo(-109,40,-67,44,-56,4);g.closePath();
     g.fillStyle=grad(g.createLinearGradient(-102,-36,-88,34),[0,'#aa8aea'],[.34,'#eadbff'],[.67,'#c5a2fc'],[1,'#9372dc']);
     g.fill();g.strokeStyle='#56328b';g.lineWidth=3;g.stroke();
     segment(g,-58,0,match?-103:-118,0,2,'#73469f');
     segment(g,-84,-24,-99,-25,3,'#fff9')
    });
    if(match)fade(g,sm(5.8,6.67,t),()=>{
     const mid=x+105*k,d=21*(1-signal),yy=405;
     fade(g,signal,()=>glow(g,mid,yy,58,'#ffd634'));
     cap(g,x,yy,mid-12-d,yy,14,'#915909','#ffcf43');
     cap(g,mid-40-d,yy,mid-14-d,yy,27,'#915909','#ffda63');
     cap(g,right,yy,mid+12+d,yy,14,'#915909','#ffbc42');
     cap(g,mid+14+d,yy,mid+40+d,yy,27,'#915909','#ffbc42')
    });
    fade(g,1-sm(5.3,6,t),()=>say('抗原の断片',157,251,colors.v,24));
    fade(g,1-sm(5.3,6,t),()=>say('受容体',321,251,'#623991',24));
    fade(g,match?1-sm(5.3,6,t):1,()=>say('MHCクラスⅡ',125,407,'#22548b',25));
    if(match)fade(g,sm(6,6.5,t),()=>say('共刺激',285,378,'#905006',25))
   });
   g.strokeStyle=border;g.lineWidth=2.5;g.stroke(windowShape);
   fade(g,bound,()=>say(match?(active>.6?'活性化する':'認識する'):'認識しない',225,480,match?'#076e66':'#53697c',30))
  })
 });
 fade(g,divide,()=>{
  // Only helper ② and its daughters retain this receptor.
  say('ヘルパーT細胞②の増殖',450,50,colors.h,34);
  const first=sm(11.5,13.06,t),second=sm(13.28,14.95,t);
  const r=90-13*first-8*second;
  for(const side of [1,-1])for(const child of [1,-1]){
   const x=450+side*(first*208+child*second*104);
   fade(g,(side===1?1:sm(.08,.5,first))*(child===1?1:sm(.08,.53,second)),()=>{
    lymph(g,x,263,r,'h',t,.56);
    for(let j=0;j<6;j++){
     const a=j*PI/3+PI/6;
     receptor(g,x+.99*r*cos(a),263+.99*r*sin(a),.38*r,a)
    }
   })
  }
  fade(g,sm(14.2,14.7,t),()=>say('同じ組み合わせを認識する受容体',450,454,'#613c93',29))
 })
}


function drawBChoice(g,t,images,labels){
 const say=(...a)=>{if(labels)specText(g,...a)};
 const B=colors.b;
 const selected=sm(3,3.42,t), leave=sm(3.32,4.62,t);
 const take=sm(5.47,5.99,t), divide=sm(11.42,11.98,t);
 const split=sm(13.88,15.36,t), mature=sm(14.52,15.96,t);
 const s=900/560;
 save(g,()=>{
  g.lineJoin=g.lineCap='round';
  // Identical virions, presented at the same angle. Magnify the actual contact.
  fade(g,1-take,()=>{
   segment(g,450,26,450,490,1.8,'#dce8ef');
   for(const notch of [true,false])save(g,()=>{
    g.translate(notch?0:450,0);
    const x=154,y=139+1.2*sin(t),r=58,b=.86,vr=48;
    const hx=x+r+11,tip=hx+seat(b,headRadius(vr));
    const gap=mix(30,notch?9:0,sm(.85,3,t))+(notch?21*leave:0);
    function pair(){
     lymph(g,x,y,r,'b',t,0,0,0,true,-1,notch);
     antibody(g,hx,y,b,PI/2-armAngle,headRadius(vr),armAngle,notch);
     closeVirus(g,tip+.9*vr+gap,y,vr,PI);
     if(!notch)fade(g,.75*selected,()=>glow(g,tip,y,14,'#ffda5f'));
    }
    const edge=notch||!selected?'#91afbd':'#5baea4';
    const ring=tip+9;
    segment(g,ring-14,y+21,82,232,1.7,'#afc9d7');
    segment(g,ring+16,y+20,367,232,1.7,'#afc9d7');
    pair();
    ell(g,ring,y,27,27,0,null,'#fff',5);
    ell(g,ring,y,27,27,0,null,edge,2.3);
    say('B細胞'+(notch?'①':'②'),225,29,B,31);
    save(g,()=>{
     g.beginPath();g.roundRect(22,231,406,210,28);
     g.fillStyle='#f8fcfd';g.fill();g.clip();
     g.translate(133,365);g.scale(4.15,4.15);g.translate(-hx,-y);
     pair();
    });
    g.beginPath();g.roundRect(22,231,406,210,28);
    g.strokeStyle=!notch&&selected>.5?'#229389':'#c7dce6';g.lineWidth=2.4;g.stroke();
    fade(g,1-selected,()=>say('受容体の先端',225,482,B,28));
    fade(g,selected,()=>say(notch?'結合しない':'結合する',225,482,notch?'#53697c':B,31));
   })
  });
  // Follow B cell ② through endocytosis and T-cell help using the same
  // membrane, vesicle and MHC geometry as the humoral pathway.
  fade(g,take*(1-divide),()=>{
   const u=2.2+max(0,t-5.8)*1.7;
   g.translate(0,260-156*s);g.scale(s,s);
   paint(g,'b',18+u,false,labels,images,null,['capture',u]);
  });
  fade(g,divide,()=>{
   if(t<13.88){
    g.translate(0,260-156*s);g.scale(s,s);
    paint(g,'b',t,false,labels,images,null,['clone',.48*sm(12,13.88,t)]);
    return
   }
   // Starting positions and sizes coincide with the first pair of daughters.
   const x=mix(189*s,146,split),y=260-s,rad=mix(61*s,81,split);
   const right=mix(371*s,575,split),by=y+1.5*sin(t);
   lymph(g,x,by,rad,'b',t,.15*(1-split),0,mature);
   lymph(g,right,by,rad,'b',t,.15*(1-split),0,0,true);
   const anchor=right+rad+14,scale=.82*rad/90;
   antibody(g,anchor,by,scale,PI/2);
   fade(g,1-sm(13.88,14.4,t),()=>say('B細胞の増殖',450,44,B,30));
   fade(g,sm(14.7,15.46,t),()=>{
    segment(g,450,30,450,490,1.8,'#dce8ef');
    say('形質細胞',225,47,B,32);
    say('記憶B細胞',675,47,B,32);
   });
   for(let i=0;i<8;i++){
    const a=(t-15.32-i*.55)/3.3;
    if(a<=0||a>=1)continue;
    const k=i%2?1:-1;
    const ax=x+51+163*a,ay=by+k*(72+76*a)+5*sin(t+i*3);
    fade(g,sm(0,.15,a)*(1-sm(.83,1,a)),()=>antibody(g,ax,ay,.88,PI/2+.51*sin(i+t*.81)))
   }
   // One released antibody and the anchored B-cell receptor at the same scale.
   const arrive=sm(15.4,17.42,t),zoom=sm(16.76,17.73,t);
   const cx=mix(x+86,336,arrive);
   fade(g,sm(15.4,15.81,t),()=>{
    antibody(g,cx,by,.91,PI/2);
    fade(g,zoom,()=>{
     for(const isB of [false,true])save(g,()=>{
      const mid=isB?791:336;
      if(isB){
       const from=anchor+11;
       segment(g,from-1,by-26,mid-2,by-90,1.9,'#91b7c3');
       segment(g,from-1,by+26,mid-2,by+90,1.9,'#91b7c3');
       ell(g,from,by,26,26,0,null,'#328d92',2);
      }
      ell(g,mid,by,91,91,0,'#fcfeff','#8bbdc3',2.6);g.clip();
      if(isB)ell(g,mid-239,by,185,185,0,'#bdf4ea','#1d9f9a',6);
      antibody(g,mid-12,by,2.14,PI/2);
      const k=sm(17.91,18.59,t);
      for(const side of [-1,1]){
       const d=seat(2.14,5.75*2.14),a=side*armAngle;
       fade(g,k,()=>ell(g,mid-12+d*cos(a),by+d*sin(a),22,22,0,null,'#d88918',3.4))
      }
     })
     say('分泌された抗体',225,448,B,29);
     say('膜に残る受容体',675,448,B,29);
    });
   });
  })
 })
}

// One activated T cell inspects both hosts. The inset replays the same contact,
// including the granules at the actual docking sites, at a higher scale.
function drawKChoice(g,t,images,labels){
 save(g,()=>{
  g.lineCap=g.lineJoin='round';
  const left=180,right=720,hy=350,r=94,tr=61,reach=36;
  const cross=sm(4,7,t),bound=sm(7.32,8.72,t),leave=sm(13.85,15.65,t);
  const death=.93*sm(13.6,16,t),focus=sm(8.72,10.72,t)*(1-leave);
  const tx=mix(98,left,sm(0,1.42,t))+(right-left)*cross-95*leave;
  // j=0 of target() has been rotated to the top; follow the moving membrane.
  const a=PI+1.11*2.4;
  const rad=438+27*sin(3*a+.06*t)+15*cos(5*a+.15*sin(.6*t))+8*sin(7*a-.6*t)+9*cos(2*a+.21*t);
  const tip=hy-r/446*((rad-4)*1.026+mainMHC);
  const gap=14*(1-bound)+5*sin(PI*cross)+17*leave;
  const ty=tip-tr-reach-gap;
  const hostX=t<5?left:right;
  const glass=(1-sm(3.36,3.98,t))+sm(6.93,7.58,t)*(1-sm(13.27,13.87,t));
  const cx=450,cy=220,lens=141;
  function actors(){
   for(const x of [left,right])save(g,()=>{
    g.translate(x,hy);g.rotate(PI/2);
    target(g,0,0,r,t,x===right?death:0,x===right)
   });
   fade(g,bound*(1-sm(.04,.34,death)),()=>glow(g,right,tip,28+3*cos(4*t),'#ffcd32'));
   save(g,()=>{
    g.translate(tx,ty);g.rotate(PI/2);
    lymph(g,0,0,tr,'k',t,0,focus,0,false,t);
    receptor(g,tr-1,0,reach,0);
    for(const j of dockingOrder){
     const age=t-granuleTime(j),a=granuleAngle(j),x0=(tr-1)*cos(a),y0=(tr-1)*sin(a);
     if(age<=0||age>=1.48)continue;
     if(age<.43)fade(g,sin(PI*age/.43),()=>glow(g,x0,y0,13,'#ff76bc'));
     // Only the contents, not the granule membranes, leave the T cell.
     for(let h=0;h<3;h++){
      const p=unit((age-.08*h)/(1.07+.1*h));
      fade(g,sm(0,.08,p)*(1-sm(.87,1,p)),()=>{
       const x=mix(x0,hy-85-ty,p),y=y0+(h-1)*6*sin(PI*p)+2*sin(TAU*p);
       disk(g,x,y,2.95,'#8a175a');disk(g,x-.45,y-.4,1.95,'#fd79ad')
      })
     }
    }
   })
  }
  actors();
  fade(g,glass,()=>{
   const dir=hostX===left?1:-1,top=tip-4;
   const scale=2.18-.54*sm(9.32,10.6,t);
   const focusColor=hostX===left?'#007970':colors.v;
   // The thin leader ends at the same peptide seen in the centre of the lens.
   segment(g,hostX+dir*24,top,cx,cy,2.5,'#89a9c2');
   ell(g,hostX,top,24,24,0,null,'#89a9c2',2.5);
   save(g,()=>{
    disk(g,cx,cy,lens,'#fff');g.clip();
    g.translate(cx,cy);g.scale(scale,scale);g.translate(-hostX,-top);
    actors()
   });
   ell(g,cx,cy,lens,lens,0,null,'#89a9c2',3);
   if(labels){
    const firing=t>=10.8;
    fade(g,sm(1.10,1.40,t),()=>specText(g,firing?'顆粒の中身を放出':'キラーT細胞の受容体',cx,42,colors.k,26));
    if(!firing){
     const txt=hostX===left?'自己由来の断片':'ウイルス由来の断片';
     specText(g,txt,cx,406,focusColor,27);
     specText(g,'MHCクラスⅠ',cx,455,'#22548b',26);
     const x=cx-dir*111,y=cy+15;
     const showTCR=sm(1.10,1.40,t);
     fade(g,showTCR,()=>{
      const tipX=cx-dir*12,tipY=cy-(gap+8)*scale;
      segment(g,cx-dir*83,62,cx-dir*83,tipY,2,colors.k);
      segment(g,cx-dir*83,tipY,tipX,tipY,2,colors.k);
      disk(g,tipX,tipY,4.2,colors.k)
     });
     segment(g,cx-dir*26,y,x,y,2,focusColor);
     segment(g,x,y,x,382,2,focusColor);
     disk(g,cx-dir*26,y,4.2,focusColor);
     segment(g,cx+dir*23,cy+58,cx+dir*135,cy+58,2,'#22548b');
     segment(g,cx+dir*135,cy+58,cx+dir*135,455,2,'#22548b');
     segment(g,cx+dir*135,455,cx+dir*93,455,2,'#22548b');
     disk(g,cx+dir*23,cy+58,4.2,'#22548b')
    }
   }
  });
  if(labels){
   specText(g,'キラーT細胞',tx,21,colors.k,28);
   specText(g,'未感染細胞',left,496,'#995334',28);
   specText(g,'感染細胞',right,496,colors.v,28);
   fade(g,sm(14.08,14.86,t),()=>{
    specText(g,'アポトーシス',cx,hy,colors.v,27);
    const end=right-r*(.91-.61*sm(.02,.94,death));
    segment(g,cx+99,hy,end,hy,2,colors.v);
    disk(g,end,hy,4,colors.v)
   })
  }
 })
}

const specTimes=[0,16,32,48,68,lessonDuration];
const specChapters=['細菌AとB','抗原の分解と提示','ヘルパーT細胞','B細胞と抗体','キラーT細胞'];
const specShort=['細菌A・B','抗原提示','ヘルパーT','B細胞','キラーT'];
const specQuestions=['どちらに結合する？','抗原の断片はどこへ行く？','どちらが認識する？','どちらのB細胞が増える？','どちらの細胞が標的になる？'];
const specNotes=[
 'オレンジ色は表面のタンパク質の一例です。抗体①と②を切り替え、腕の先のくぼみを比べましょう。',
 'ピンク色の鎖に注目しましょう。分解されたタンパク質の一部を、青いMHCクラスⅡが細胞表面に示します。',
 '樹状細胞が示す断片とMHCクラスⅡは左右で同じです。紫色の受容体の先端はどう違いますか。',
 'B細胞はウイルス表面の抗原に直接結合します。ヘルパーT細胞が認識するのは、断片とMHCクラスⅡの組み合わせです。',
 '青いMHCクラスⅠは両方の細胞にあります。緑は自己由来の断片、ピンクはウイルス由来の断片です。'
];
const specCaptions=[
 [[0,'細菌AとBの表面には、形の異なる[抗原]があります。抗体①の先端に合うのはどちらでしょうか。'],
  [3.95,'[抗体①]は細菌Aの三角の突起に結合します。細菌Bの丸い突起からは離れます。'],
  [8,'今度は[抗体②]です。抗体の先端が変わると、結合する相手も変わるでしょうか。'],
  [11.95,'[抗体②]は細菌Bの丸い突起に結合します。このように特定の抗原を見分ける性質を[特異性]といいます。']],
 [[0,'ここからは[ウイルス]の例です。樹状細胞が細胞膜でウイルスを包み、取り込みます。'],
  [4.4,'小胞に入ったウイルスの[表面のタンパク質]に注目しましょう。'],
  [6.65,'タンパク質が分解され、短い[抗原の断片]ができます。'],
  [9,'断片の一つが、小胞の膜にある[MHCクラスⅡ]に結合します。'],
  [11.95,'小胞の膜が細胞膜と融合し、断片が細胞の表面に現れます。これが[抗原提示]です。']],
 [[0,'樹状細胞が示した断片と[MHCクラスⅡ]の組み合わせを、どちらのヘルパーT細胞が認識するでしょうか。'],
  [4,'[ヘルパーT細胞②]の受容体がこの組み合わせを認識します。①は離れていきます。'],
  [6.5,'②は抗原を認識し、さらに黄色い分子を介した[共刺激]を受けて活性化します。'],
  [10.85,'活性化した[ヘルパーT細胞②]が分裂し、同じ組み合わせを認識する細胞が増えます。']],
 [[0,'同じウイルスの表面にある[抗原]に、どちらのB細胞の受容体が結合するでしょうか。'],
  [3.2,'[B細胞②]の受容体の先端が、丸い突起に合って結合します。'],
  [5.8,'B細胞②がウイルスを取り込み、タンパク質を分解します。'],
  [9.4,'断片を提示したB細胞は、活性化した[ヘルパーT細胞]の助けを受けて活性化します。'],
  [11.9,'活性化した[B細胞]が分裂し、同じ抗原を認識する細胞が増えます。'],
  [14.6,'[形質細胞]は抗体を分泌し、[記憶B細胞]は体内に残ります。'],
  [17.45,'分泌された[抗体]の先端と、記憶B細胞の[受容体]の先端は、同じ抗原に結合できます。']],
 [[0,'活性化した[キラーT細胞]が細胞表面を調べます。左の細胞には自己由来の断片が見えます。'],
  [4,'このキラーT細胞は左の細胞を攻撃せず、次の細胞へ移動します。'],
  [7,'右には緑とピンクの断片があります。キラーT細胞が[ウイルス由来の断片]とMHCクラスⅠの組み合わせを認識します。'],
  [10.8,'キラーT細胞が、顆粒の中のタンパク質を[感染細胞]に向けて放出します。'],
  [13.85,'感染細胞に[アポトーシス]が起こります。隣の未感染細胞はそのままです。']]
];
const specDraw=[drawBacteria,drawProcessing,drawHelperChoice,drawBChoice,drawKChoice];
function specIndex(t){let i=0;while(i+1<specChapters.length&&t>=specTimes[i+1])i++;return i}
function renderSpec(){
 const cv=$('viewS'),g=cv.getContext('2d'),i=specIndex(now);
 const px=Math.min(3,Math.max(1.5,window.devicePixelRatio||1));
 const w=Math.min(2520,Math.max(900,Math.round(cv.clientWidth*px)));
 if(cv.width!==w){cv.width=w;cv.height=Math.round(w*520/900)}
 g.setTransform(cv.width/900,0,0,cv.height/520,0,0);
 g.fillStyle='#fff';g.fillRect(0,0,900,520);
 save(g,()=>{
  g.lineCap=g.lineJoin='round';
  g.beginPath();g.rect(0,0,900,520);g.clip();
  specDraw[i](g,now-specTimes[i],imgs,showLabels)
 })
}
function updateSpec(i){
 const cues=specCaptions[i],local=now-specTimes[i];
 let m=0;while(m+1<cues.length&&local>=cues[m+1][0])m++;
 const line=cues[m][1];
 if(lastCaptions.spec!==line){
  $('captionS').innerHTML=line.replace(/\[([^\]]+)\]/g,'<strong>$1</strong>');
  lastCaptions.spec=line;
  $('specTitle').textContent=specQuestions[i];
  $('viewS').setAttribute('aria-label',specChapters[i]+'の比較アニメーション');
  $('antibodies').hidden=i!==0;
  $('abOne').setAttribute('aria-pressed',String(now<8));
  $('abTwo').setAttribute('aria-pressed',String(now>=8));
 }
}
// An example of receptor-mediated entry. The viral attachment site and the
// complementary arc of either binding partner use the same centre and radius.
function drawNeutral(g,t,images,labels,hasAntibody){
 save(g,()=>{
  const yes=hasAntibody,pink=colors.v,blue='#3d4f9d',copper='#984d29';
  const attach=sm(.55,3.4,t),approach=sm(3.85,7.1,t),recede=sm(9.5,13.2,t);
  const inset=sm(5.46,6.16,t)*(1-sm(8.96,9.53,t)),dock=sm(6.7,7.3,t);
  const pan=yes?0:sm(9.58,12.87,t),wrap=yes?0:sm(9.44,13.54,t);
  const travel=yes?0:sm(13.54,15.56,t);
  const x=304-pan*95,y=181+39*pan,R=103,r=71;
  const angle=PI*wrap,gap=R*sin(angle),cx=x-R*cos(angle)+travel*46;
  const wall=cx+R,slot=wall-47,head=headRadius(r);
  const vx=yes?87+17*approach-16*recede:slot-.9*r-106.1*(1-approach);
  const vy=y+(1-approach+recede*yes)*2*sin(t*.94),spike=vx+.9*r;
  const scale=1.34,ax=spike+seat(scale,head)+32*(1-attach),ay=vy+107*(1-sm(.54,2.72,t));
  const say=(...args)=>{if(labels)specText(g,...args)};
  function pin(s,X,Y,u,v,c){
   if(!labels)return;
   segment(g,X,Y,u,v,2,c);disk(g,u,v,5,'white');disk(g,u,v,3.4,c);
   say(s,X,Y,c,27)
  }
  function scene(){
   // At fission the pouch and the plasma membrane become separate paths.
   const mem=new Path2D(),pocket=new Path2D();
   mem.moveTo(x,-100);
   if(wrap===1)pocket.arc(cx,y,R,0,TAU);
   else if(wrap>0){mem.lineTo(x,y-gap);mem.arc(cx,y,R,-angle,angle)}
   mem.lineTo(x,550);
   const body=new Path2D(mem);body.lineTo(550,550);body.lineTo(550,-100);body.closePath();body.addPath(pocket);
   save(g,()=>{
    g.clip(body,'evenodd');
    g.fillStyle=grad(g.createLinearGradient(x,0,535,80),[0,'#f8c69b'],[.24,'#ffe1be'],[1,'#fff5e0']);
    g.fillRect(x,-100,550,660);
    for(let j=0;j<78;j++){
     const px=x+13+(j*79)%315+sin(t+j),py=(j*101)%442+2*cos(.7*t+3*j);
     const size=2.8+1.62*(1+sin(17*j));
     disk(g,px,py,size,j%3?'#ffffff85':'#cf784029');
     disk(g,px-1,py-1,size*.44,'#ffffff8c')
    }
   });
   for(const path of [mem,pocket]){
    for(const [width,tone] of [[13,'#b16440'],[9,'#f9bb87'],[3,'#ffe4bf']]){
     g.lineWidth=width;g.strokeStyle=tone;g.stroke(path)
    }
   }
   // The cellular receptor spans the membrane. Its open face points left.
   cap(g,wall+11,y,slot+20,y,16,'#3c408a','#a3a9f5');
   save(g,()=>{
    g.translate(slot,y);
    g.beginPath();g.moveTo(30,-9);g.bezierCurveTo(24,-10,21,-22,8,-20);
    g.quadraticCurveTo(-3,-19,2.9,-7.95);
    g.arc(0,0,head+1.35,-1.22,1.22);
    g.quadraticCurveTo(-3,19,8,20);g.bezierCurveTo(21,22,24,10,30,9);
    g.quadraticCurveTo(34,0,30,-9);g.closePath();
    g.fillStyle=grad(g.createLinearGradient(0,-20,4,20),[0,'#b2adf7'],[.36,'#d7d7ff'],[.81,'#8d86e0'],[1,'#7366ca']);
    g.strokeStyle='#3c408a';g.lineWidth=2.7;g.fill();g.stroke();
    segment(g,9,-15,15,-14,3,'#fff9')
   });
   if(yes)fade(g,sm(2.74,3.45,t),()=>glow(g,spike,vy,34,'#ffdc5e'));
   else fade(g,dock*(1-pan),()=>glow(g,slot,y,33,'#ffd854'));
   closeVirus(g,vx,vy,r,0);
   if(yes)antibody(g,ax,ay,scale,-PI/2-armAngle,head)
  }
  scene();
  fade(g,yes?1:1-sm(9.85,10.58,t),()=>{
   const lx=88+36*approach;
   if(labels)segment(g,lx,60,vx-18,vy-r+4,2,pink);
   say('ウイルス',lx,60,pink,29);
   pin('受容体',247,72,slot+18,y-17,blue);
   say('細胞内',401,61,copper,28);
   fade(g,1-inset,()=>{
    if(yes)pin('抗体',ax+4,ay+82,ax+9,ay-6,colors.b);
    pin('細胞膜',405,295,x+1,272,copper)
   })
  });
  // Zoom the actual shared scene, preserving distances between all three parts.
  fade(g,inset,()=>{
   const fx=(spike+slot)/2,fy=y;
   const lens=new Path2D();lens.roundRect(69,269,362,112,26);
   for(const sign of [-1,1])segment(g,fx+sign*33,fy+24,250+sign*153,269,1.8,'#8caabb');
   ell(g,fx,fy,50,34,0,null,'#fff',5);ell(g,fx,fy,50,34,0,null,'#789eb3',2);
   save(g,()=>{
    g.fillStyle='#fbfdff';g.fill(lens);g.clip(lens);
    g.translate(250,325);g.scale(2.5,2.5);g.translate(-fx,-fy);
    scene()
   });
   g.strokeStyle='#8baabc';g.lineWidth=2.5;g.stroke(lens);
   fade(g,dock,()=>say(yes?'受容体に結合できない':'受容体に結合する',250,410,yes?colors.b:blue,28))
  });
  fade(g,sm(10.14,10.77,t)*(1-sm(12.98,13.5,t)),()=>{
   if(!yes){
    say('細胞外',93,58,'#47647b',28);
    say('細胞内',357,58,copper,28)
   }
   say(yes?'細胞に付着できない':'細胞膜がくぼむ',250,398,yes?colors.b:copper,28)
  });
  fade(g,sm(13.4,14.12,t),()=>{
   if(!yes){
    say('細胞外',93,58,'#47647b',28);
    say('細胞内',357,58,copper,28);
    fade(g,sm(13.53,14,t),()=>pin('小胞',150,128,cx-.82*R,y-.57*R,copper))
   }
   say(yes?'中和され、細胞の外に残る':'小胞に包まれて細胞内へ',250,398,yes?colors.b:copper,29)
  })
 })
}

// The macrophage uses the main lesson's continuous cup and phagosome.
// The two captured particles are an example, not a quantitative uptake law.
function drawUptake(g,t,images,labels,hasAntibody){
 const ab=hasAntibody,join=sm(.45,3.25,t),contact=ab?6:8.2;
 const u=1.73*sm(2.75,contact,t)+5.82*sm(contact,ab?14.4:15.95,t);
 const z=phagocyte.geometry(u,59.4+min(5,u)),{R,upper,inner,advance,seal}=z;
 const lift=sm(7.9,10.7,t),lens=1-sm(7.82,8.65,t);
 const X=132+27*sm(2.75,6,t)+57*advance+5*inner,Y=286-59*lift;
 const r=25,scale=.575,head=headRadius(r),reach=.9*r;
 const theta=spikeAngle(1),half=reach*sin(theta);
 const length=seat(scale,head),bend=Math.asin(half/length);
 const hinge=reach*cos(theta)+sqrt(length*length-half*half);
 const fc=hinge+scale*21;
 const ink='#8a5114',pink=colors.v,green=colors.b;
 const say=(...args)=>{if(labels)specText(g,...args)};
 const intact=1-sm(5.21,5.72,u);
 const attached=sm(contact-.45,contact+.1,t);
 const away=1-join;
 const delta=(1-sm(2.75,contact,t))*34;
 const mainX=-5+(ab?0:(fc-reach)*sm(2.8,6,t)),mainY=-28+28*sm(8.25,10.27,t)*(ab?0:1);
 const escapedX=mix(X-5-delta,50+6*sin(t),sm(2.8,7.3,t));
 const escapedY=mix(Y+28+21*away,321+8*sin(t),sm(2.8,7.3,t));
 // Local coordinates follow a single particle. On the right, both antibody
 // tips are centred on actual spike heads. On the left a different receptor
 // recognises the bare particle, with no Fc-dependent interaction.
 function cargo(first){
  const y=first?mainY:28;
  const dx=mainX-delta,dy=y+(first?-1:1)*21*away;
  const free=1-sm(2.75,contact,t);
  const tipX=fc-5+free*(24+25*(1-z.approach));
  const wall=max(sqrt(R*R-y*y),z.x-z.px-(109+12*advance+12*inner)*sqrt(1-y*y/(105*105)));
  const a=ab?0:.23*free*sin(2*t)*join;
  fade(g,attached*intact,()=>glow(g,tipX,y,19,'#ffb723'));
  closeVirus(g,dx,dy,r,a);
  if(ab){
   antibody(g,dx+hinge+22*away,dy,scale,-PI/2,head,bend)
  }
  fade(g,intact,()=>{
   const c=ab?ink:'#39548e',p=ab?'#ffca55':'#a4c8fe';
   const seatX=tipX+(ab?1.4:.35),radius=ab?4.05:3.65;
   cap(g,wall+5,y,seatX+6,y,6,c,p);
   g.beginPath();g.arc(seatX-.6,y,radius,-1.42,1.42);
   g.lineWidth=3.75;g.strokeStyle=c;g.stroke();g.lineWidth=1.52;g.strokeStyle=p;g.stroke();
  });
 }
 save(g,()=>{
  g.lineCap=g.lineJoin='round';
  save(g,()=>{
   g.translate(X-z.px,Y-z.py);
   phagocyte.body(g,images.mac,z)
  });
  save(g,()=>{
   g.translate(X,Y);
   cargo(true);
   if(ab)cargo(false)
  });
  if(!ab)closeVirus(g,escapedX,escapedY,r,-.2*t);
  // One inset follows the same molecule during both recognition events.
  fade(g,lens,()=>{
   const cx=244,cy=101,rr=94,mag=1.67+.52*sm(1.3,4.2,t);
   const fx=mainX+(ab?24+5*sm(2.8,5,t):17)-delta,fy=mainY-21*away;
   const x=X+fx,y=Y+fy;
   segment(g,x-31,y-27,cx-68,cy+62,2,'#8caebc');
   segment(g,x+31,y-27,cx+60,cy+68,2,'#8caebc');
   ell(g,x,y,56,33,0,null,'#8caebc',2.1);
   save(g,()=>{
    disk(g,cx,cy,rr,'#fff');g.clip();
    g.translate(cx,cy);g.scale(mag,mag);g.translate(-fx,-fy);
    const edge=z.x-z.px-109-12*advance;
    disk(g,edge+111,0,109,'#fbe5a5');
    cargo(true)
   });
   ell(g,cx,cy,rr,rr,0,null,'#8caebc',2.8);
   if(labels){
    const near=sm(3,4.3,t);
    const tx=cx+mag*((ab?mainX+fc+22*away:mainX+reach)-delta-fx);
    const label=ab&&near>.5?'抗体の根元':'ウイルス';
    if(ab&&near>.5){
     const aim=tx-9;
     segment(g,68,53,aim,36,2,green);segment(g,aim,36,aim,cy-3,2,green);
     disk(g,aim,cy-3,3,green);say(label,79,31,green,26)
    }else{
     const centre=cx-mag*(ab?24:17),aim=centre-9;
     segment(g,96,68,aim,cy-25,2,pink);disk(g,aim,cy-25,3,pink);
     say(label,79,48,pink,26)
    }
    if(ab&&near<=.5)say('抗体',406,74,green,28);
    if(!ab||near>.5)fade(g,sm(contact-1.8,contact-.3,t),()=>{
     const hitX=cx+mag*(fc-5+(1-sm(2.75,contact,t))*(24+25*(1-z.approach))+6-fx);
     const hue=ab?ink:'#39548e';
     segment(g,415,135,hitX,cy+7,2,hue);disk(g,hitX,cy+7,3,hue);
     say('受容体',414,155,hue,26)
    })
   }
  });
  fade(g,1-lens,()=>{
   const ang=upper*PI*1.014;
   if(labels&&seal<.5){
    const x=X+78*cos(ang),y=Y-78*sin(ang);
    fade(g,sm(.08,.27,upper)*(1-sm(.82,.97,upper)),()=>{
     segment(g,145,75,x,y,2.3,ink);disk(g,x,y,4,ink);
     say('仮足',145,58,ink,29)
    })
   }
   fade(g,seal,()=>{
    if(!labels)return;
    segment(g,152,80,X-35,Y-56,2.1,ink);disk(g,X-35,Y-56,4,ink);
    say('食胞',152,62,ink,30)
   })
  });
  say('マクロファージ',310,420,ink,28)
 })
}

// One exposure, aligned with the curve for the corresponding antigen.
// The specificity of each antibody matches the selected B cell's receptor.
function drawRecall(g,t,images,labels,condition){
 const repeat=condition==='same',a=condition!=='other';
 const color=a?'#006962':'#654399',key=a?'A':'B',start=repeat?2:6;
 const say=(txt,x,y,c=color,n=30)=>{if(labels)specText(g,txt,x,y,c,n)};
 const phase=t/start;
 const bind=sm(.02,.31,phase),release=sm(.54,.79,phase);
 const activate=sm(.31,.51,phase)*(1-sm(.88,1.06,phase));
 const mature=sm(.77,.98,phase),late=sm(start+5,16,t);
 const size=.57,r=62,cy=151;
 // The antigen is one of the two end-cap projections of bacterium().
 const u=size*.89,scale=2.9*u,head=19*u;
 const hinge=252+20*(1-bind)+20*release;
 const bx=hinge-seat(scale,head)-147*size+(a?2.1:-4)*u-17*(1-bind)-21*release;
 const x=hinge+r+20*scale*cos(armAngle);
 function encounter(){
  save(g,()=>{g.translate(bx,cy);g.scale(size,size);bacterium(g,0,-62,a)});
  save(g,()=>{
   g.translate(x,cy);g.rotate(PI);
   lymph(g,0,0,r,'b',t,activate,0,0,true,-1,a)
  });
  fade(g,sm(.24,.33,phase)*(1-release),()=>glow(g,bx+155*size,cy,33,'#ffc63e'));
  antibody(g,hinge,cy,scale,-PI/2+armAngle,head,armAngle,a)
 }
 save(g,()=>{
  g.lineCap=g.lineJoin='round';
  const zoom=1-sm(.50,.66,phase),spot=hinge-seat(scale,head);
  fade(g,zoom,()=>{
   for(const s of [-1,1])segment(g,spot,cy+s*25,660,175+s*116,1.8,'#bbd6dd')
  });
  encounter();
  say('細菌'+key,bx,31);
  say(repeat||mature>.7?'記憶B細胞（'+key+'）':activate>.5?'活性化したB細胞':'B細胞',x,31,colors.b);
  fade(g,zoom,()=>{
   ell(g,spot,cy,25,25,0,null,'#fff',5);
   ell(g,spot,cy,25,25,0,null,'#6f9baa',2.2);
   save(g,()=>{
    disk(g,665,177,117,'#fbfeff');g.clip();
    g.translate(646,177);g.scale(3.8,3.8);g.translate(-spot,-cy);
    encounter()
   });
   ell(g,665,177,117,117,0,null,'#92b6bf',2.6);
   say('抗原と受容体',665,31,colors.ink);
  });
  if(!a){
   segment(g,23,251,425,251,1.8,'#d6e6e8');
   lymph(g,68,295,30,'b',t,0,0,0,false,-1,true);
   say('記憶B細胞（A）',253,277,'#166963',29);
   say('反応しない',253,314,'#536b78',29)
  }
  // The initial clone gives rise to memory cells and antibody-secreting cells.
  const count=repeat?3:1;
  for(let j=0;j<count;j++){
   const branch=j===0?0:j===1?-1:1;
   const p=sm(.56+j*.035,.90+j*.04,phase);
   const px=mix(x+35,557,p),py=cy+p*(24+branch*87)+1.5*sin(t+j);
   const rad=repeat?mix(12,38,p*(.48+.52*mature)):mix(15,50,p);
   const opacity=sm(.15,.62,p)*(1-(branch?1:.16)*late);
   fade(g,opacity,()=>{
    lymph(g,px,py,rad,'b',t+j,.38*(1-mature),0,mature,false,-1,a)
   })
  }
  fade(g,sm(.66,.76,phase),()=>say(mature>.6?'形質細胞':'増殖',557,31,colors.b));
  fade(g,sm(.99,1.06,phase),()=>say(key+'に合う抗体',764,31));
  // Each free antibody first emerges at a plasma cell membrane. Keep
  // separate lanes visible as the new antibodies spread out and decline.
  const units=repeat?16:6;
  for(let i=0;i<units;i++){
   const col=repeat?3-Math.floor(i/4):2-Math.floor(i/2);
   const row=repeat?[0,2,3,1][i%4]:i%2;
   const born=start+4.3*i/(units-1),spread=sm(born,born+1.08,t);
   const drop=sm(start+5+.06*i,14+.11*i,t);
   const retain=repeat?(col+row)%2===0:i===0;
   const alpha=sm(born,born+.22,t)*(retain?1:1-drop);
   fade(g,alpha,()=>{
    const line=repeat?(row===0?-1:row===3?1:0):0;
    const xx=mix(repeat?596:610,653+col*(repeat?68:94),spread)+2.7*sin(t+i)*spread;
    const yy=mix(175+87*line,repeat?83+69*row:128+91*row,spread)+4*sin(i*2+.8*t)*spread;
    antibody(g,xx,yy,.84,PI/2+spread*(.52*sin(i*8.2)+.29*sin(t+i)),undefined,armAngle,a)
   })
  }
 })
}

// Relative concentrations for a schematic humoral response. The clock is
// animation time, not a calibration in days. Both exposures use the same axes.
const period=16, comparisonTimes=[0,period,2*period];
function antibodyAmount(t,antigen){
 const primary=u=>primaryPeak*sm(6,11,u)-.29*sm(11,16,u);
 if(antigen==='B')return primary(t-period);
 if(t<=period)return primary(t);
 const u=t-period;
 // Some circulating anti-A antibody remains after the first response.
 if(secondAntigen==='B')return .07-.045*sm(0,16,u);
 return .07+.87*sm(2,7,u)-.59*sm(7,16,u)
}
// Both curves use the peak of one primary response, never the maximum so far.
const primaryPeak=.36;
const graphInset=w=>w<510?35:43;
function drawResponseGraph(){
 const c=$('responseGraph'),g=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight;
 if(!w||!h)return;
 const dpr=min(3,max(1.5,devicePixelRatio||1));
 const W=Math.round(w*dpr),H=Math.round(h*dpr);
 if(c.width!==W||c.height!==H){c.width=W;c.height=H}
 g.setTransform(W/w,0,0,H/h,0,0);
 g.clearRect(0,0,w,h);g.lineJoin=g.lineCap='round';
 const small=w<510,left=graphInset(w),right=w-left,base=h-30,top=20;
 const log=graphScale==='log',ticks=log?[.01,.1,1,10]:[0,1,2,3];
 const X=t=>mix(left,right,t/(2*period));
 const Y=y=>mix(base,top,log?(Math.log10(y)+2)/3:y/3);
 const other=secondAntigen==='B',teal='#007973',purple='#7145ac',ink='#405f69';
 const label=(txt,x,y,col,align='center')=>{
  g.fillStyle=col;g.textBaseline='middle';g.textAlign=align;
  g.font='600 '+(small?12:14)+'px '+family;
  g.strokeStyle='#ffffffea';g.lineWidth=3;g.strokeText(txt,x,y);g.fillText(txt,x,y)
 };
 g.fillStyle=other?'#f8f5fd':'#f0faf8';
 g.fillRect(X(period),top,right-X(period),base-top);
 for(const y of ticks){
  segment(g,left-3,Y(y),right,Y(y),y===1?1.4:1,y===1?'#aad5d0':'#dfeaea');
  label(String(y),left-7,Y(y),y===1?teal:ink,'right')
 }
 segment(g,left,top-8,left,base,1.5,'#76939a');segment(g,left,base,right,base,1.5,'#76939a');
 for(const dir of [-1,1])segment(g,left,top-8,left+5*dir,top-1,1.5,'#76939a');
 save(g,()=>{
  g.setLineDash([4,4]);segment(g,X(period),top,X(period),base,1.5,'#8aa2a7')
 });
 // Arrows indicate the exposures independently of the antibody amounts.
 for(const start of [0,period]){
  const b=start&&other,col=b?purple:teal,x=X(start),y=base+17;
  const current=(start===period)===(now>=period),tint=current?col:ink;
  segment(g,x,y+5,x,base+6,2,tint);
  for(const dir of [-1,1])segment(g,x,base+6,x+4*dir,base+11,2,tint);
  g.beginPath();
  if(b)g.arc(x+17,y+4,7,PI,TAU);
  else{g.moveTo(x+10,y+6);g.lineTo(x+17,y-6);g.lineTo(x+24,y+6)}
  g.closePath();g.fillStyle='#ffb43a';g.fill();g.lineWidth=1.2;g.strokeStyle='#924900';g.stroke();
  label(start?'2回目 '+(b?'B':'A'):'初回 A',x+29,y,tint,'left')
 }
 const xt=X(now);
 if(now>.1&&now<2*period-.01)segment(g,xt,top,xt,base,1.3,'#769299');
 function trace(which,start,col){
  if(now<start)return;
  const rel=t=>antibodyAmount(t,which)/primaryPeak;
  // Only the initial rise can cross the lower bound. Zero and smaller
  // positive values are outside the log plot, never pinned to its baseline.
  if(log){
   if(rel(now)<ticks[0])return;
   let lo=start,hi=start+11;
   for(let i=0;i<20;i++){
    const mid=(lo+hi)/2;
    if(rel(mid)<ticks[0])lo=mid;else hi=mid
   }
   start=hi
  }
  const curve=new Path2D();curve.moveTo(X(start),Y(rel(start)));
  for(let i=Math.floor(start*10)+1;i/10<now;i++)curve.lineTo(X(i/10),Y(rel(i/10)));
  const cy=Y(rel(now));
  curve.lineTo(xt,cy);
  const area=new Path2D(curve);area.lineTo(xt,base);area.lineTo(X(start),base);area.closePath();
  g.fillStyle=grad(g.createLinearGradient(0,top,0,base),[0,col+'39'],[1,col+'09']);g.fill(area);
  save(g,()=>{
   g.lineWidth=small?2.7:3.3;g.strokeStyle=col;
   if(which==='B')g.setLineDash([7,4]);
   g.stroke(curve)
  });
  const r=small?4:5;
  if(which==='A'){disk(g,xt,cy,r+2,'#fff');disk(g,xt,cy,r,col)}
  else save(g,()=>{g.translate(xt,cy);g.rotate(PI/4);g.fillStyle='#fff';g.fillRect(-r-1.5,-r-1.5,2*r+3,2*r+3);g.fillStyle=col;g.fillRect(-r,-r,2*r,2*r)})
 }
 trace('A',0,teal);
 if(other)trace('B',period,purple);
 if(!showLabels)return;
 if(now>=11)label('一次応答',X(11),Y(1)-16,teal);
 if(!other&&now>=23)label('二次応答',X(23),Y(antibodyAmount(23,'A')/primaryPeak)-16,teal);
 if(other&&now>=27)label('一次応答',X(27),Y(1)-16,purple)
}
// The plotted time and the native playback range use the same seek function.
function seekFromGraph(e){
 const rect=$('responseGraph').getBoundingClientRect(),pad=graphInset(rect.width);
 const time=32*unit((e.clientX-rect.left-pad)/(rect.width-2*pad));
 go(Math.round(time*10)/10,false)
}
$('responseGraph').addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return;
 e.currentTarget.setPointerCapture(e.pointerId);seekFromGraph(e)
});
$('responseGraph').addEventListener('pointermove',e=>{
 if(e.currentTarget.hasPointerCapture(e.pointerId))seekFromGraph(e)
});

// Two linked experiments. A and B identify example surface antigens.
// Switching a condition changes only the model, leaving the clock untouched.
let abView='pair',secondAntigen='A',graphScale='linear';
const comparisons={
 effects:{titles:['中和','食作用'],short:['中和','食作用']},
 recall:{titles:['初回感染','2回目の感染'],short:['初回感染','2回目の感染']}
};
const isExperiment=(m=mode)=>m==='effects'||m==='recall';
const timeLimit=(m=mode)=>isExperiment(m)?comparisonTimes[2]:lessonDuration;
const groupFor=m=>m==='spec'||isExperiment(m)?m:'main';
const positions={main:0,spec:0,effects:0,recall:0};
let returnMode='both';
const inSpec=()=>mode==='spec';
const stepTimes=()=>isExperiment()?comparisonTimes:inSpec()?specTimes:times;
const currentStep=()=>isExperiment()?Number(now>=period):inSpec()?specIndex(now):phaseAt(now);
const asCondition=()=>now<period?'primary':secondAntigen==='A'?'same':'other';
const expNotes={
 effects:[
  'ウイルスの突起と細胞の受容体に注目しましょう。抗体が先に結合するとどうなりますか。',
  'マクロファージの受容体が、抗体のどこに結合するかを見てみましょう。'
 ],
 recall:[
  'グラフは細胞の動きと連動します。見たい時点をタップすると、その場面で止まります。',
  '「同じA」と「別のB」を切り替え、抗体量が増え始める時期とピークの高さを比べましょう。'
 ]
};
function effectsLine(i,u){
 const yes=abView==='with',no=abView==='without';
 if(!i){
  if(u<3.8)return no?'ウイルスの[突起]が細胞の表面に近づきます。':
    'ウイルスが細胞に近づく前に、Y字形の[抗体]の先端がウイルスの突起に結合します。';
  if(u<9.3)return no?'ウイルスの突起が、細胞の表面にある[受容体]に結合します。':
    yes?'抗体が突起を覆うため、ウイルスは細胞の[受容体]に結合できません。':
    '抗体がないと突起は[受容体]に結合します。抗体が突起を覆うと、この結合が妨げられます。';
  if(no)return u<13.6?'細胞膜がくぼみ、結合したウイルスを包み込みます。':'この例ではウイルスが[小胞]に包まれ、細胞の中に入ります。';
  return u<13.6&&!yes?'抗体がない側では、細胞膜がくぼんでウイルスを包みます。抗体が結合したウイルスは細胞の外に残ります。':
    'この例では抗体がウイルスの付着を妨げ、細胞への侵入を防ぎます。抗体が感染力を失わせる働きを[中和]といいます。'
 }
 if(u<3.3)return no?'抗体がないときも、[マクロファージ]はウイルスを取り込めるでしょうか。':
  'ウイルスに抗体の先端が結合すると、[抗体の根元]が外側を向きます。';
 if(u<6.1&&!no)return 'マクロファージの受容体が、ウイルスに結合した[抗体の根元]をとらえます。';
 if(u<8.6)return yes?'結合した抗体が目印になり、マクロファージがウイルスをとらえやすくなります。':
  '抗体がなくても、マクロファージは別の受容体でウイルスを直接とらえることがあります。';
 if(u<12)return '[仮足]が伸びてウイルスを包み込みます。こうして異物を取り込む働きを[食作用]といいます。';
 return no?'抗体がなくても[食作用]が起こり、取り込んだウイルスが食胞の中に見えます。':
  yes?'抗体を目印にするとウイルスをとらえやすくなり、[食作用]が促されます。':
  '抗体がなくても[食作用]は起こります。この例では抗体がある側で、同じ時間内により多くのウイルスを取り込みました。'
}
function memoryLine(condition,u){
 if(condition==='same'){
  if(u<2)return '同じ抗原Aに再び出会うと、Aに対応する[記憶B細胞]がすばやく反応します。';
  if(u<7)return '記憶B細胞が増殖し、形質細胞に分化します。初回より早く[抗A抗体]が増え始めます。';
  if(u<11)return '同じ抗原に対して、初回より速く、多くの抗体が作られました。これを[二次応答]といいます。';
  return '抗体量が減っても、[記憶B細胞]は残ります。2回目を「別のB」に切り替えて、同じ時点を比べましょう。'
 }
 if(condition==='other'){
  if(u<3.5)return '初めて出会う[抗原B]には、抗原Aに対応する記憶B細胞は反応しません。';
  if(u<6)return '抗原Bに結合できるB細胞がヘルパーT細胞の助けを受け、増殖・分化します。';
  if(u<11)return '形質細胞が[抗B抗体]を分泌し始めます。紫の破線が、抗原Bに対する抗体の量です。';
  return '感染は2回目でも、初めて出会う抗原Bへの反応は[一次応答]です。Aに対する記憶も残ります。'
 }
 if(u<2)return '細菌Aの三角の突起を[抗原A]とします。これを認識できるB細胞が結合します。';
 if(u<4.3)return '抗原Aを認識したB細胞は、[ヘルパーT細胞]の助けを受けて活性化します。';
 if(u<6)return '活性化したB細胞が増え、一部が抗体を作る[形質細胞]に分化します。';
 if(u<11)return '形質細胞が抗原Aに結合する[抗A抗体]を分泌します。初めて出会う抗原への反応を[一次応答]といいます。';
 return '抗A抗体の量は次第に減り、Aに対応する[記憶B細胞]が体内に残ります。'
}
function refreshExperiment(i){
 const effect=mode==='effects',u=now-i*period;
 const line=effect?effectsLine(i,u):memoryLine(asCondition(),u);
 const key=mode+'|'+line;
 if(lastCaptions.experiment!==key){
  $(effect?'captionEffects':'captionRecall').innerHTML=line.replace(/\[([^\]]+)\]/g,'<strong>$1</strong>');
  lastCaptions.experiment=key
 }
}
function conditionLayout(){
 const effect=mode==='effects',recall=mode==='recall';
 $('effectsPanel').hidden=$('abChoices').hidden=!effect;
 $('recallPanel').hidden=$('antigenChoices').hidden=!recall;
 $('experimentFoot').hidden=!isExperiment();
 if(effect){
  $('effectsPanel').dataset.view=abView;
  $('noAb').hidden=abView==='with';$('withAb').hidden=abView==='without';
  for(const b of document.querySelectorAll('[data-ab]'))b.setAttribute('aria-pressed',String(b.dataset.ab===abView));
  $('experimentFoot').textContent='侵入経路や食作用の一例です。図のウイルスの個数や時間は、実際の効果の割合や速さを表しません。'
 }
 if(recall){
  for(const b of document.querySelectorAll('[data-ag]'))b.setAttribute('aria-pressed',String(b.dataset.ag===secondAntigen));
  $('keyB').hidden=secondAntigen!=='B';
  const log=graphScale==='log';
  $('plotTitle').textContent=log?'血中の抗体量（相対値・対数目盛）':'血中の抗体量（相対値）';
  for(const b of document.querySelectorAll('[data-scale]'))b.setAttribute('aria-pressed',String(b.dataset.scale===graphScale));
  $('responseGraph').setAttribute('aria-label',secondAntigen==='A'?
   '初回と再感染時の抗A抗体の量。2回目の方が早く増え、ピークが高い。':
   '初回に抗A抗体、2回目に抗B抗体が増える。どちらもそれぞれの抗原に対する一次応答。');
  $('experimentFoot').textContent=(log?'対数目盛では1目盛り上がると10倍になります。0を含む0.01未満の値は表示しません。':'')+'反応の速さや抗体量は模式的に示しています。ここではAとBを互いに異なる抗原として扱い、共通の抗原は省いています。'
 }
}
function paintExperimentCanvas(id,w,h,draw){
 const cv=$(id),g=cv.getContext('2d'),scale=min(3,max(1.5,devicePixelRatio||1));
 const px=min(2340,max(w,Math.round(cv.clientWidth*scale)));
 if(cv.width!==px){cv.width=px;cv.height=Math.round(px*h/w)}
 g.setTransform(cv.width/w,0,0,cv.height/h,0,0);
 g.fillStyle='white';g.fillRect(0,0,w,h);
 save(g,()=>{g.lineCap=g.lineJoin='round';g.beginPath();g.rect(0,0,w,h);g.clip();draw(g)})
}
function renderExperiment(){
 const i=currentStep(),u=now-i*period;
 if(mode==='recall'){
  paintExperimentCanvas('viewRecall',900,345,g=>drawRecall(g,u,imgs,showLabels,asCondition()));
  drawResponseGraph()
 }else{
  const scene=i?drawUptake:drawNeutral;
  for(const withAb of [false,true]){
   if(withAb?abView==='without':abView==='with')continue;
   paintExperimentCanvas(withAb?'viewWith':'viewWithout',500,440,g=>scene(g,u,imgs,showLabels,withAb))
  }
 }
}
for(const b of document.querySelectorAll('[data-ab]'))b.addEventListener('click',()=>{
 abView=b.dataset.ab;conditionLayout();refresh();render()
});
for(const b of document.querySelectorAll('[data-ag]'))b.addEventListener('click',()=>{
 secondAntigen=b.dataset.ag;conditionLayout();
 // Choose the challenge before playback, or contrast either antigen at the
 // same moment of the second exposure. The first response never changes.
 refresh();render()
});

for(const b of document.querySelectorAll('[data-scale]'))b.addEventListener('click',()=>{
 graphScale=b.dataset.scale;conditionLayout();drawResponseGraph()
});

function relatedStep(){
 if(now<6)return showingFlow()?1:mode==='k'?4:0;
 if(now<18)return mode==='k'?4:2;
 if(mode==='k')return 4;
 if(now<39.4||now>=74)return 3;
 if(now<50||mode==='both'&&now>=59.7)return 4;
 return 0
}
function openSpecAt(i){
 pick('spec');go(specTimes[i],!matchMedia('(prefers-reduced-motion:reduce)').matches)
}


const chapterName=i=>isExperiment()?comparisons[mode].titles[i]:inSpec()?specChapters[i]:!i&&showingFlow()?'全体像':chapters[i];
function syncLayout(){
 const flow=showingFlow();
 const panels=$('panels'),first=flow?$('K'):$('B');
 panels.hidden=inSpec()||isExperiment();$('specPanel').hidden=!inSpec();
 $('mainFoot').hidden=panels.hidden;$('specFoot').hidden=!inSpec();
 conditionLayout();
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
 slides[0].querySelector('.shortName').textContent=isExperiment()?comparisons[mode].short[0]:inSpec()?specShort[0]:flow?'全体像':'標的';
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
 const i=currentStep();
 if(lastPhase!==i){
  slides.forEach((button,n)=>{
   if(n===i)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
   button.classList.toggle('done',n<i)
  });
  $('back').disabled=i===0;$('forward').disabled=i>=slides.length-1;

  lastPhase=i
 }
 if(isExperiment())refreshExperiment(i);
 else if(inSpec())updateSpec(i);
 const destination=(inSpec()||isExperiment())?'元の観察に戻る':specChapters[relatedStep()]+'を比較';
 if($('compare').textContent!==destination)$('compare').textContent=destination;
 let note=(isExperiment()?expNotes[mode]:inSpec()?specNotes:mode==='both'?notes:singleNotes[mode])[i];
 if(!inSpec()&&!isExperiment()&&now>=59.7&&now<times[5]){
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
 playIcon($('run'),running,now>=timeLimit())
}
function render(){
 if(!loaded)return;
 if(isExperiment()){renderExperiment();return}
 if(inSpec()){renderSpec();return}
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
  now=min(timeLimit(),now+Number($('speed').value)*dt);if(now>=timeLimit())running=false;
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
 now=max(0,min(t,timeLimit()));running=play&&now<timeLimit();
 refresh();render();schedule()
}
function toggle(){go(now>=timeLimit()?0:now,!running)}
function pick(m){
 const previous=groupFor(mode),next=groupFor(m),changed=previous!==next;
 if(changed){
  positions[previous]=now;
  if(previous==='main')returnMode=mode;
  now=positions[next];running=false;schedule()
 }
 mode=m;$('main').dataset.mode=m;
 if(changed||!slides.length)buildSteps();
 for(let btn of document.querySelectorAll('button[data-mode]'))btn.setAttribute('aria-pressed',String(btn.dataset.mode===m));
 $('B').hidden=m==='k';$('K').hidden=m==='b';syncLayout();lastPhase=-1;refresh();render()
}
function buildSteps(){
 slides.length=0;
 const ticks=$('seek').previousElementSibling;
 $('steps').replaceChildren();ticks.replaceChildren();
 const starts=stepTimes(),titles=isExperiment()?comparisons[mode].titles:inSpec()?specChapters:chapters;
 $('seek').max=String(timeLimit());$('endClock').textContent=clock(timeLimit());
 const short=isExperiment()?comparisons[mode].short:inSpec()?specShort:['標的','抗原提示','活性化','増殖・分化','作用','免疫記憶'];
 titles.forEach((txt,i)=>{
  if(i){
   $('steps').appendChild(document.createElement('i'));
   const tick=document.createElement('i');tick.style.left=(starts[i]/timeLimit()*100)+'%';ticks.appendChild(tick)
  }
  const el=document.createElement('button');
  el.setAttribute('aria-label',(i+1)+' '+txt);
  el.innerHTML='<b>'+(i+1)+'</b><span class="longName">'+txt+'</span><span class="shortName">'+short[i]+'</span>';
  el.addEventListener('click',()=>go(starts[i]));slides.push(el);$('steps').appendChild(el)
 })
}
$('compare').onclick=()=>{if(inSpec()||isExperiment())pick(returnMode);else openSpecAt(relatedStep())};
// Keep the stage of contact when switching the two antibodies for comparison.
$('abOne').onclick=()=>go(now%8);
$('abTwo').onclick=()=>go(8+now%8);
for(const btn of document.querySelectorAll('button[data-mode]'))btn.addEventListener('click',()=>pick(btn.dataset.mode));
for(const btn of document.querySelectorAll('button[data-layout]'))btn.addEventListener('click',()=>{
 bothLayout=btn.dataset.layout;syncLayout();refresh();render()
});
$('fitFlow').onclick=()=>{fitFlow=!fitFlow;syncLayout();render()};
$('names').onclick=()=>{showLabels=!showLabels;$('names').setAttribute('aria-checked',String(showLabels));render()};
$('seek').oninput=e=>go(Number(e.target.value));
$('run').onclick=toggle;
$('reset').onclick=()=>go(0,false);
$('back').onclick=()=>go(stepTimes()[max(0,currentStep()-1)]);
$('forward').onclick=()=>go(stepTimes()[min(slides.length-1,currentStep()+1)]);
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
if(window.ResizeObserver){const observer=new ResizeObserver(()=>render());observer.observe(view.b);observer.observe(view.k);observer.observe(flowView);for(const id of ['viewS','viewRecall','responseGraph','viewWithout','viewWith'])observer.observe($(id))}
pick('both');
imgs.dc.src='../immune-cells/assets/dendritic-clear.webp';imgs.mac.src='../immune-cells/assets/macrophage-clear.webp';
const picturesReady=Promise.all([imgs.dc.decode(),imgs.mac.decode()]).then(()=>{loaded=true;render()}).catch(()=>{
 $('note').textContent='画像を読み込めませんでした。ページを再読み込みしてください。'
});
// Entry points linked from the library. Preserve a shared moment in preference to its entrance.
const entrances = new Map([
 ['antibody-effects',['effects',0]],['opsonization',['effects',period]],
 ['immune-memory',['recall',0]],['same-antigen',['recall',period,'A']],
 ['different-antigen',['recall',period,'B']],
 ['specificity',['spec',0]],['processing',['spec',16]],['helper-selection',['spec',32]],
 ['b-selection',['spec',48]],['target-selection',['spec',68]],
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
 if(entry[0]==='effects')abView='pair';
 if(entry[0]==='recall')secondAntigen=entry[2]||'A';
 pick(entry[0]);go(entry[1],false);
}
window.addEventListener('hashchange',enterScene);
enterScene();
const supportedSpeed=s=>[...$('speed').options].some(o=>o.value===s);
window.MieruLesson={
 capture(){
  const state=[mode,Math.round(now*1000)/1000,showLabels,$('speed').value,
    $('detail').open?$('which').value:'',Math.round(zt*1000)/1000,$('zspeed').value,
    bothLayout,fitFlow];
  if(isExperiment())state.push(mode==='effects'?abView:secondAntigen);
  if(mode==='recall'&&graphScale==='log')state.push(graphScale);
  return state
 },
 async restore(state){
  if(!Array.isArray(state)||![7,9,10,11].includes(state.length))return false;
  // Earlier links predate the flow diagram and always showed the two panels.
  const [view,t,labels,speed,kind,zoomTime,zoomSpeed,layout='split',fit=false,condition]=state;
  if(isExperiment(view)){
   if(state.length<10||kind!==''||(state.length===11&&(view!=='recall'||state[10]!=='log')))return false;
   const choices=view==='effects'?['pair','without','with']:['A','B'];
   if(!choices.includes(condition))return false
  }else if(state.length>=10)return false;
  if(!['flow','split'].includes(layout)||typeof fit!=='boolean'||
     !['both','b','k','spec','effects','recall'].includes(view)||(view==='spec'&&kind!=='')||!Number.isFinite(t)||t<0||t>timeLimit(view)||
     typeof labels!=='boolean'||!supportedSpeed(speed)||!supportedSpeed(zoomSpeed)||
     typeof kind!=='string'||(kind&&!Object.prototype.hasOwnProperty.call(details,kind))||
     !Number.isFinite(zoomTime)||zoomTime<0||zoomTime>8)return false;
  await picturesReady;
  if(!loaded)return false;
  if(view==='effects')abView=condition;
  if(view==='recall'){secondAntigen=condition;graphScale=state[10]||'linear'}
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
