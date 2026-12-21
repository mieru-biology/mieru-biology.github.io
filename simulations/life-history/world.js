(() => {
'use strict';
const {min,max,sin,cos,PI}=Math, TAU=2*PI;
const specs={};
function register(fn,data,ground=''){
 for(const [k,[height,speed=0]] of Object.entries(data))specs[k]={height,speed,fn,ground:ground.split(' ').includes(k)};
}
register(paintEarly,{microbe:[86,4],vesicle:[200,3],cyano:[46,3],stromatolite:[122],eukaryote:[116,3],symbiosis:[146],alga:[230],colony:[196,4],dickinsonia:[85,3],charnia:[458],kimberella:[72,4]});
register(paintMarine,{anomalocaris:[80,24],opabinia:[70,17],trilobite:[70,8],pikaia:[40,55],orthocone:[60,13],brachiopod:[110],eurypterid:[110,16],jawless:[45,40],dunkleosteus:[115,17],lobe:[65,25],tetrapod:[65,17],ammonite:[140,9],ichthyosaur:[90,34]});
register(paintReptile,{dimetrodon:[68,15],edaphosaurus:[63,14],coelophysis:[78,49],pterosaur:[130,58],sauropod:[128,12],stegosaurus:[87,14],allosaurus:[75,30],trex:[74,24],triceratops:[84,16],hadrosaur:[70,18]},'dimetrodon edaphosaurus coelophysis sauropod stegosaurus allosaurus trex triceratops hadrosaur');
register(paintMammal,{mammoth:[111,24],rhino:[90,28],horse:[135,60],gomphothere:[97,24],earlyhorse:[119,54],gastornis:[177,41],human:[184,86],meganeura:[160,65],arthropleura:[28,12],amphibian:[34,20],morganucodon:[43,67],basilosaurus:[53,37]},'mammoth rhino horse gomphothere earlyhorse gastornis human arthropleura amphibian morganucodon');
register(paintExtra,{deer:[210,42],swallow:[175,360],cooksonia:[215],flower:[150]},'deer cooksonia');
// Keep the lightweight originals available if a separate illustration file fails to load.
if(window.paintCambrian)register(paintCambrian,{anomalocaris:[80,24],opabinia:[70,17],pikaia:[40,55]});
if(window.paintShell)register(paintShell,{trilobite:[108,8],eurypterid:[132,16],brachiopod:[112],orthocone:[62,13]});
if(window.paintPaleoFish)register(paintPaleoFish,{jawless:[61,40],dunkleosteus:[96,17],lobe:[63,25],tetrapod:[64,17]});
if(window.paintCarbon)register(paintCarbon,{meganeura:[226,65],arthropleura:[37,12],amphibian:[40,20]},'arthropleura amphibian');
if(window.paintPermian)register(paintPermian,{dimetrodon:[68,15],edaphosaurus:[63,14]},'dimetrodon edaphosaurus');
const images={};
for(const key of ['water','extra','land','late']){
 const im=new Image(); im.src='art/'+key+'.webp'; images[key]=im;
}
function bg(c,w,h,b,t,mode){
 const im=images[b.slice(0,-1)], n=+b.slice(-1);
 const sea=mode!=='land';
 c.fillStyle=sea?'#1d6a77':'#b2bd93'; c.fillRect(0,0,w,h);
 if(im.naturalWidth){
  const sw=im.width/2-10, sh=im.height/2-10, left=(n%2)*im.width/2+5,top=(n>>1)*im.height/2+5;
  // Keep the bank, ground and floor aligned with the fauna on narrow screens.
  const dw=max(w*1.035,h*1.64),dh=max(h*1.03,w/2.15),dy=(h-dh)*.57;
  c.drawImage(im,left,top,sw,sh,(w-dw)*(.5+.23*sin(t*.089)),dy,dw,dh);
 }
 if(mode==='micro'||mode==='cell'||mode==='oxygen'){
  const shade=c.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,b==='extra0'?'#29170866':'#032b3a55');
  shade.addColorStop(1,mode==='oxygen'?'#043e4430':b==='extra0'?'#21141160':'#06293091');
  c.fillStyle=shade;c.fillRect(0,0,w,h);
 }
 if(mode==='track')return;
 const a=mode==='shore'?h*.45:0;
 if(sea&&mode!=='shore'&&b!=='extra0'){
  c.save(); c.globalCompositeOperation='screen';
  for(let i=0;i<8;i++){
   const x=w*(.045+i*.128+.019*sin(t*.22+i));
   c.save();c.translate(x,0);c.rotate(-.39-.035*sin(i*.7+t*.14));c.scale(w*(.027+.02*sin(i*73)),h*1.05);
   const beam=c.createRadialGradient(0,-.05,0,0,-.05,1);beam.addColorStop(0,'#b6f4ff30');beam.addColorStop(.42,'#a1f3fc10');beam.addColorStop(1,'#98efff00');
   c.fillStyle=beam;c.fillRect(-1,-.5,2,1.7);c.restore();
  }c.restore();
 }
 if(mode==='shore'){
  c.fillStyle='#083f5452';c.fillRect(0,a,w,h-a);
  for(let i=0;i<65;i++){const y=a+(h-a)*((i*.677)%1);c.fillStyle='rgba(255,253,207,'+(.12+.09*sin(t*2+i))+')';
    c.fillRect(w*((i*.313)%1+.027*sin(t*.43+i)),y,w*(.01+.036*(i%7)/7),1.3);}
 }
}
function motes(c,w,h,t,mode,front){
 if(mode==='track')return;
 const land=mode==='land', n=land?18:front?38:80;
 const y0=mode==='shore'?.46:0;
 for(let i=0;i<n;i++){
  const z=.15+(i*.71349%1), x=((i*.31848+(front?.44:.15)+t*(land?.009:.005)*z+(front?.025:.007)*sin(t*.27+i))%1)*w;
  const y=(y0+(1-y0)*(((i*.739+(front?.5:0)-t*(land?.004:.009)*z+.012*cos(i+.7*t))%1+1)%1))*h;
  c.fillStyle=land?'#fffbd266':front?'#daf7ff60':'#b6f5ff59';
  c.beginPath();c.arc(x,y,(front?2.6:1.48)*z*min(1.2,w/760+.29),0,TAU);c.fill();
 }
 if(mode==='oxygen'&&front){
  for(let i=0;i<36;i++){
   const f=(i*.3317+t*.13)%1, y=(.6-f*.65)*h, x=w*([.36,.74,.21][i%3]+.016*sin(t+i)+.10*((i*.32)%1));
   c.beginPath();c.arc(x,y,1+(i%6)*.68,0,TAU);c.strokeStyle='rgba(215,255,255,'+(1-f)*.9+')';c.stroke();
  }
 }
}
function shadow(c,x,y,w,h,dark) {
 c.save();c.translate(x,y);c.scale(w,h);
 const g=c.createRadialGradient(0,0,.05,0,0,1);g.addColorStop(0,dark?'#101608a8':'#001c29a0');g.addColorStop(1,'#03171900');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function specimen(c,id,x,y,width,t,dir,rot=0,view){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(dir*width/200,width/200);
 const variant=id==='trilobite'?view?.bg==='water1':id==='jawless'&&view?.bg==='extra2';
 specs[id].fn(c,id,t,variant);c.restore();
}
function portrait(c,id,w,h,t,view){
 const s=specs[id],sz=min(w*.89,h*.83*200/s.height);
 c.clearRect(0,0,w,h);
 if(s.ground)shadow(c,w/2,h/2+s.height*sz/400,sz*.5,sz*.037,true);
 specimen(c,id,w/2,h/2+(s.ground?s.height*sz/400:0),sz,t,1,0,view);
}
const bottom=new Set(['trilobite','brachiopod','kimberella','dickinsonia','stromatolite','alga','charnia']);
// Close foreground, moving with the camera. These silhouettes are part of the scenery.
function foreground(c,w,h,t,view){
 const seafloor=view.mode==='sea',land=view.mode==='land';
 if(!seafloor&&!land)return;
 const rocky=view.bg==='late3'||seafloor;
 const s=min(h/520,w/1020);
 for(let j=0;j<2;j++){
  c.save();c.translate(j?w:0,h);c.scale((j?-1:1)*s,s);
  c.translate(12*sin(.089*t)*(j?1:-1)-6,0);
  if(rocky){
   const a=view.bg==='late3'?['#e3e6e3','#786c5a','#544d43']:['#71969a','#234d58','#0d303b'];
   for(let i=0;i<12;i++){
    const x=(i*47+j*16)%170-30, y=3+.12*x-23*max(0,1-x/80)+7*cos(i*37);
    const r=12+16*(1+sin(i*137)),g=c.createLinearGradient(x,y-r*.8,x,y+r*.27);
    g.addColorStop(0,a[0]);g.addColorStop(.38,a[1]);g.addColorStop(1,a[2]);c.fillStyle=g;
    c.beginPath();c.ellipse(x,y,r,r*.54,sin(i*22)*.22,0,TAU);c.fill();
   }
  }else{
   const dry=['land1','land2','late2'].includes(view.bg);
   for(let i=0;i<13;i++){
    c.save();c.translate((i*29)%73-34,11);
    c.rotate(-.4+((i*37+43*j)%93)*.022+.042*sin(t*1.25+i*.61));
    const r=41+45*(1+cos(i*121+j)),a=dry?2:5;
    const color=c.createLinearGradient(0,0,0,-r);
    color.addColorStop(0,dry?'#64512c':'#233c26');color.addColorStop(1,dry?'#c4a667':'#8b9b50');
    c.fillStyle=color;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-a,-r*.66,15,-r);c.quadraticCurveTo(a*1.3,-r*.6,0,0);c.fill();
    if(!dry)for(let k=1;k<14;k++){
     const u=k/15,leaf=15*sin(u*2.9)*(r/98);
     for(let d of [-1,1]){
      c.save();c.translate(13*u*u,-r*u);c.scale(d,1);c.beginPath();c.moveTo(-1,1);
      c.quadraticCurveTo(leaf*.6,-1,leaf,-leaf*.65);c.quadraticCurveTo(leaf*.43,-leaf*.5,0,-2);c.fill();c.restore();
     }
    }
    c.restore();
   }
  }
  c.restore();
 }
}
// Composite the receding animals as complete silhouettes. Fading individual
// body parts separately exposed joints and duplicate edges through the shell.
const paleoViews=new Set(LIFE_SCENES.slice(5,11).flatMap(scene=>scene.views));
const layers=[];
function distant(c,id,x,y,size,t,dir,angle,view,i,ground){
 const px=Math.ceil(Math.min(428,size*c.getTransform().a));
 const h=specs[id].height/200;
 let l=layers[i];
 if(!l||l.px!==px||l.id!==id){
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(px*1.12);canvas.height=Math.ceil(px*(h+.13));
  l=layers[i]={px,id,canvas,ctx:canvas.getContext('2d')};
 }
 const {canvas,ctx}=l,w=canvas.width,b=canvas.height,baseline=ground?b-.065*px:b/2;
 ctx.clearRect(0,0,w,b);
 specimen(ctx,id,w/2,baseline,px,t,1,0,view);
 ctx.globalCompositeOperation='source-atop';
 ctx.fillStyle=ground?'#ffe6bd29':view.bg==='extra3'?'#49867338':'#4cb6cb40';
 ctx.fillRect(0,0,w,b);ctx.globalCompositeOperation='source-over';
 c.save();c.translate(x,y);c.rotate(angle);c.scale(dir*size/px,size/px);
 c.drawImage(canvas,-w/2,-baseline);c.restore();
}
function render(c,w,h,view,t){
 const {mode,cast}=view,paleo=paleoViews.has(view);
 bg(c,w,h,view.bg,t,mode);
 if(mode==='track'){tracks(c,w,h,t);return []}
 motes(c,w,h,t,mode,false);
 const hits=[],scale=min(w,h*1.85);
 for(let i=0;i<cast.length;i++){
  const [id,px,py,pc,f]=cast[i],s=specs[id],dir=f<0?-1:1;
  const ground=s.ground, bed=bottom.has(id);
  const size=scale*pc/100, ht=size*s.height/200;
  const phase=i*2.183, flying=mode==='land'&&!ground;
  const progress=ground ? t*.65+.62*Math.sin(.58*t+phase)-.62*Math.sin(phase) : t*(flying?.78:1);
  const local=progress*(Math.abs(f)||1);
  const travel=dir*s.speed*size*local/200,drift=(w*.005)*sin(.16*t+phase)*(pc<20?1:.55);
  let x=px*w/100+drift, y=py*h/100, angle=0;
  if(f&&(ground||(!['micro','cell','oxygen'].includes(mode)&&!bed))){
   const span=w+size*1.06;
   x=((x+travel+size*.53)%span+span)%span-size*.53;
  }else if(f)x+=sin(.24*t+phase)*w*(bed?.032:.021);
  if(id==='anomalocaris'&&pc>30)y-=h*.052*(1-cos(t*.52))*.5;
  if(!ground&&!bed&&f){
   const freq=flying?1.3:.73;
   y+=h*(flying?.045:.029)*sin(t*freq+phase);
   angle=.056*cos(t*freq+phase)*dir;
  }
  if(x+size*.51<0||x-size*.51>w)continue;
  const cy=ground?y-ht*.5:y;
  const far=ground&&py<73||mode==='sea'&&pc<=11&&py<61;
  if(ground||bed){
   const sole=y+(bed?ht*.435:0);
   shadow(c,x,sole,size*.47,size*.042,ground);
   if(paleo&&id!=='cooksonia'){
    const pelvis=id==='dimetrodon'||id==='edaphosaurus';
    shadow(c,x+dir*size*(pelvis?.136:0),sole,pelvis?size*.34:size*.43,size*.018,ground);
   }
  }
  if(paleo&&(ground?py<73&&id!=='cooksonia':!bed&&mode!=='land'&&pc<=17)){
   distant(c,id,x,y,size,local+phase,dir,angle,view,i,ground);
  }else{
   if(far&&!paleo)c.globalAlpha=.84;
   specimen(c,id,x,y,size,local+phase,dir,angle,view);c.globalAlpha=1;
  }
  hits.push({id,x,y:cy,w:size*(id==='human'?.48:1),h:ht,angle,ground,i});
 }
 foreground(c,w,h,t,view);
 motes(c,w,h,t,mode,true);
 return hits;
}
function tracks(c,w,h,t){
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#805642ee');g.addColorStop(.5,'#dac4a8fb');g.addColorStop(1,'#ad8466fa');
 c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let j=0;j<1800;j++){c.fillStyle=j%2?'#45210e28':'#fdf7ce61';c.fillRect(j*131.67%w,j*83.299%h,1+(j%3),1.5)}
 for(let i=0;i<8;i++){
  c.save(); c.globalAlpha=min(1,max(.15,1+(t%10-i*.85)*2));
  c.translate((.096+.115*i)*w,(.68-.043*i+(i%2?.094:-.094))*h);c.rotate(1.33);const s=min(h/540,w/1150); c.scale((i%2?1:-1)*s,s);
  c.shadowBlur=5;c.shadowOffsetY=3;c.shadowColor='#ffedccaa';
  c.fillStyle='#805739';c.beginPath();c.moveTo(-23,-28);c.bezierCurveTo(-19,-48,31,-40,31,-19);c.bezierCurveTo(28,3,22,3,20,39);c.bezierCurveTo(15,63,-20,60,-18,37);c.bezierCurveTo(-19,21,0,8,-16,-7);c.closePath();c.fill();
  for(let k=0;k<5;k++){c.beginPath();c.ellipse(-20+k*12,-49+k*k*.97,k?6-k*.53:9,k?7-k*.41:12,0,0,TAU);c.fill()}
  c.restore();
 }
}
window.LifeWorld={render,portrait,images,specs};
})();
