(() => {
'use strict';
const {min,max,sin,cos,PI}=Math, TAU=2*PI;
const specs={};
function register(fn,data,ground=''){
 for(const [k,[height,speed=0]] of Object.entries(data))specs[k]={height,speed,fn,ground:ground.split(' ').includes(k)};
}
register(paintEarly,{microbe:[86,4],vesicle:[200,3],cyano:[46,3],stromatolite:[122],eukaryote:[116,3],symbiosis:[146],alga:[230],colony:[196,4],dickinsonia:[85,3],charnia:[458],kimberella:[72,4],bangio:[238],spriggina:[78,3],tribrachidium:[160]});
register(paintMarine,{anomalocaris:[80,24],opabinia:[70,17],trilobite:[70,8],pikaia:[40,55],orthocone:[60,13],brachiopod:[110],eurypterid:[110,16],jawless:[45,40],dunkleosteus:[115,17],lobe:[65,25],tetrapod:[65,17],ammonite:[140,9],ichthyosaur:[90,34]});
register(paintReptile,{dimetrodon:[68,15],edaphosaurus:[63,14],coelophysis:[78,49],pterosaur:[130,58],sauropod:[128,12],stegosaurus:[87,14],allosaurus:[75,30],trex:[74,24],triceratops:[84,16],hadrosaur:[70,18]},'dimetrodon edaphosaurus coelophysis sauropod stegosaurus allosaurus trex triceratops hadrosaur');
register(paintMammal,{mammoth:[111,24],rhino:[90,28],horse:[135,60],gomphothere:[97,24],earlyhorse:[119,54],gastornis:[177,41],human:[184,86],meganeura:[160,65],arthropleura:[28,12],amphibian:[34,20],morganucodon:[43,67],basilosaurus:[53,37]},'mammoth rhino horse gomphothere earlyhorse gastornis human arthropleura amphibian morganucodon');
register(paintExtra,{deer:[210,42],swallow:[175,360],cooksonia:[215],flower:[150]},'deer cooksonia');
// Keep the lightweight originals available if a separate illustration file fails to load.
if(window.paintCambrian)register(paintCambrian,{anomalocaris:[88,24],opabinia:[82,17],pikaia:[50,55]});
if(window.paintShell)register(paintShell,{trilobite:[108,8],eurypterid:[132,16],brachiopod:[112],orthocone:[62,13]});
if(window.paintPaleoFish)register(paintPaleoFish,{jawless:[64,40],dunkleosteus:[96,17],lobe:[72,25],tetrapod:[68,17]});
if(window.paintCarbon)register(paintCarbon,{meganeura:[226,65],arthropleura:[44,12],amphibian:[44,20]},'arthropleura amphibian');
if(window.paintPermian)register(paintPermian,{dimetrodon:[68,15],edaphosaurus:[63,14]},'dimetrodon edaphosaurus');
register(paintMeso,{plateosaurus:[90,19],archaeopteryx:[184,55],ankylosaurus:[56,13]},'plateosaurus ankylosaurus');
register(paintCeno,{notharctus:[71,39],machairodus:[95,29],reindeer:[208,38],heron:[177,21]},'notharctus machairodus reindeer heron');
register(paintLaterSea,{ammonite:[146,9],ichthyosaur:[96,34],basilosaurus:[62,37],dorudon:[78,44],ganoid:[104,48]});
register(paintSeafloor,{hallucigenia:[118,6],wiwaxia:[124,4],crinoid:[336]});
register(paintColonies,{graptolite:[112,4],coral:[144]});
register(paintDevonian,{tiktaalik:[62,11],earlyAmmonoid:[164,9]});
register(paintCoalForest,{lepidodendron:[350],sigillaria:[340]},'lepidodendron sigillaria');
register(paintTherapsid,{gorgonopsian:[87,36],dicynodont:[80,22]},'gorgonopsian dicynodont');
register(paintFootprints,{laetoli:[119]});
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
function motes(c,w,h,t,mode,front,snow){
 if(snow){
  // Separate near and distant flurries with parallax, in the two scenery layers.
  c.save();c.fillStyle='#fff';const z=min(w/950,h/500);
  for(let j=0;j<(front?21:51);j++){
   const depth=(front?1.12:.54)+.32*sin(j*3.6);
   const x=w*((3+j*.381966+t*.021*depth+.009*sin(j*11+t))%1);
   const y=h*((2+j*.723414+t*.072*depth+.004*sin(j*9+.8*t))%1);
   c.globalAlpha=(.56+.13*sin(1.7*t+j))*min(1,y/h*6,(1-y/h)*5);
   c.beginPath();c.arc(x,y,max(.44,z*1.32*depth),0,TAU);c.fill();
  }
  c.restore();return;
 }
 const land=mode==='land', n=land?18:front?38:80;
 const y0=mode==='shore'?.46:0;
 for(let i=0;i<n;i++){
  const z=.15+(i*.71349%1), x=((i*.31848+(front?.44:.15)+t*(land?.009:.005)*z+(front?.025:.007)*sin(t*.27+i))%1)*w;
  const y=(y0+(1-y0)*(((i*.739+(front?.5:0)-t*(land?.004:.009)*z+.012*cos(i+.7*t))%1+1)%1))*h;
  c.fillStyle=land?'#fffbd266':front?'#daf7ff60':'#b6f5ff59';
  c.beginPath();c.arc(x,y,(front?2.6:1.48)*z*min(1.2,w/760+.29),0,TAU);c.fill();
 }
}
// A different focal depth for microscopic models, mineral plumes and the
// Ediacaran mat. The particles here belong to the water, not to the cells.
function earlyWater(c,w,h,view,t){
 const vent=view.bg==='extra0',shallow=view.mode==='oxygen',bed=view.mode==='sea';
 const cells=view.mode==='cell',scale=min(w,h*1.85);
 c.save();
 if(vent){
  const dw=max(w*1.035,h*1.64),dx=(w-dw)*(.5+.23*sin(.089*t));
  for(let i=0;i<21;i++){
   const v=(i*.617+t*.082)%1,y=h*(.26-.38*v),r=scale*(.012+.056*v);
   const x=dx+dw*(.074+.054*v+.014*sin(4*v+t*.71+i));
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,'#ecc897');g.addColorStop(1,'#daa26d00');
   c.globalAlpha=.15*sin(v*PI);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
 }else if(!shallow){
  const fog=c.createLinearGradient(0,0,0,h);
  if(bed){
   fog.addColorStop(0,'#04697124');fog.addColorStop(.43,'#2a868b39');
   fog.addColorStop(.66,'#64713d63');fog.addColorStop(1,'#38321c82');
  }else{
   fog.addColorStop(0,cells?'#154a7696':'#08766f6b');
   fog.addColorStop(.56,cells?'#036173ba':'#19897859');
   fog.addColorStop(1,cells?'#042e50eb':'#21432564');
  }
  c.fillStyle=fog;c.fillRect(0,0,w,h);
  if(bed){
   // Low relief of the mat. Grain size increases toward the foreground.
   for(let i=0;i<136;i++){
    const a=(i*.783143)%1,x=w*((i*.37421)%1),y=h*(.51+.48*a),p=sin(3.86*i);
    c.beginPath();c.ellipse(x,y,scale*(.0008+.0023*a)*(1+.68*p),.45+.9*a,.08*p,0,TAU);
    c.fillStyle=i%2?'#e2d69940':'#2029243d';c.fill();
   }
  }
 }
 if(!bed&&!shallow){
  c.globalCompositeOperation='screen';
  const tone=vent?'#ffb250':cells?'#73edf2':'#9dffca';
  for(let j=0;j<24;j++){
   const a=(j*.739+2+t*.016)%1, r=scale*(.006+.028*(j*.1637%1));
   const x=w*(.06+.88*(j*.41197%1)+.04*sin(j+t*.15)),y=h*(1-a);
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,tone+'46');g.addColorStop(.61,tone+'22');g.addColorStop(1,tone+'00');
   c.globalAlpha=(.37+.49*cos(j)**2)*sin(a*PI);
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
 }
 c.restore();
}
// Gas bubbles originate over the illuminated, living surfaces. Positions are
// in the same coordinates as the stromatolite cross sections, even on mobile.
function oxygenBubbles(c,o,t){
 const {size,seed}=o;
 c.save();c.translate(o.x,o.y);c.scale(size/200,size/200);
 for(let j=0;j<9;j++){
  const u=(j*.6123+t*(.125+.008*(j%4))+seed)%1;
  const start=41*cos(seed+3.74*j);
  const x=start+u*12+3*sin(11*u+seed+j),y=-53+start*start*.006-142*u;
  const r=(.8+.45*(j%5))*(1+.24*u);
  c.globalAlpha=.78*sin(PI*u)**.57;
  c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle='#e1ffff';c.lineWidth=.65;c.stroke();
  c.beginPath();c.arc(x-.32*r,y-.36*r,r*.28,0,TAU);c.fillStyle='#ecffff';c.fill();
 }
 c.restore();
}
function shadow(c,x,y,w,h,dark) {
 c.save();c.translate(x,y);c.scale(w,h);
 const g=c.createRadialGradient(0,0,.05,0,0,1);g.addColorStop(0,dark?'#101608a8':'#001c29a0');g.addColorStop(1,'#03171900');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function specimen(c,id,x,y,width,t,dir,rot=0,view,pose){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(dir*width/200,width/200);
 const variant=id==='trilobite'?view?.bg==='water1':id==='jawless'&&view?.bg==='extra2';
 specs[id].fn(c,id,t,variant,pose);c.restore();
}
function portraitWidth(id,w,h){
 return min(w*.89,h*.83*200/specs[id].height);
}
function portrait(c,id,w,h,t,view,frame){
 const s=specs[id],sz=portraitWidth(id,w,h);
 const pose=motionFor(view).closeup(id,t);
 pose.detail=frame?.part??0;
 c.clearRect(0,0,w,h);
 if(frame){
  if(frame.track){
   const [x,y]=frame.track(t,pose,sz/(200*w),sz/(200*h),s.ground?.5+s.height*sz/(400*h):.5),margin=.5/frame.zoom;
   frame.x=max(margin,min(1-margin,x));
   frame.y=max(margin,min(1-margin,y));
  }
  c.save();c.translate(w/2,h/2);c.scale(frame.zoom,frame.zoom);c.translate(-w*frame.x,-h*frame.y);
 }
 const base=h/2+(s.ground?s.height*sz/400:0);
 const fishing=id==='heron'&&w>180&&pose.detail!==2;
 const pool=fishing?{...pose,x:w/2,y:base,size:sz,local:t}:null;
 if(fishing)EraMotion.water(c,pool);
 else if(s.ground)shadow(c,w/2,base,sz*.5,sz*.037,true);
 specimen(c,id,w/2,base,sz,t,1,0,view,pose);
 if(fishing)EraMotion.ripples(c,pool,null,t);
 if(frame)c.restore();
}
const motionFor=view=>paleoViews.has(view)?window.PaleoMotion:window.EraMotion;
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
const earlyViews=new Set(LIFE_SCENES.slice(0,5).flatMap(scene=>scene.views));
const paleoViews=new Set(LIFE_SCENES.slice(5,11).flatMap(scene=>scene.views));
const mesoViews=new Set(LIFE_SCENES.slice(11,14).flatMap(scene=>scene.views));
// The stage and the animals sample the same moving field of refracted light.
// Store a small seamless light mask, never a pre-rendered animation.
let glints;
function lightMask(){
 if(glints)return glints;
 const n=224,k=6;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=n;
 const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(n,n),p=pixels.data;
 const points=[];
 for(let i=0;i<k*k;i++)points.push([.5+.35*sin(1+71.2*i),.5+.33*cos(16.27*i)]);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const a=x/n*TAU,b=y/n*TAU;
  const u=k*x/n+.24*sin(2*b+a)+.116*cos(5*b+a*2)+.042*sin(8*b-3*a);
  const v=k*y/n+.274*sin(a*2-b)+.069*cos(6*a-3*b)+.046*sin(b*7-a*5);
  const I=Math.floor(u),J=Math.floor(v);
  let m=20,r=20;
  for(let j=J-1;j<=J+1;j++)for(let i=I-1;i<=I+1;i++){
   const pt=points[(j+k)%k*k+(i+k)%k],dx=i+pt[0]-u,dy=j+pt[1]-v,d=dx*dx+dy*dy;
   if(d<m){r=m;m=d}else if(d<r)r=d;
  }
  const d=Math.sqrt(r)-Math.sqrt(m),i=(y*n+x)*4;
  const f=.65+.26*cos(a+2*b)+.09*sin(a*5-b);
  p[i]=221;p[i+1]=255;p[i+2]=237;
  p[i+3]=Math.round(255*f*(.57*Math.exp(-d*d*360)+.43*Math.exp(-d*d*19)));
 }
 ctx.putImageData(pixels,0,0);glints=canvas;return canvas;
}
function refract(c,left,top,width,height,unit,t,opacity){
 const tex=lightMask();
 c.save();c.beginPath();c.rect(left,top,width,height);c.clip();
 for(let i=0;i<2;i++){
  const w=unit*(i?.47:.63),h=w*(i?.274:.35);
  const x0=w*((i?-.053:.031)*t+.17*sin(t*.23+i)),y0=h*((i?.083:-.068)*t+.057*cos(t*.82+i));
  const x1=x0+w*Math.floor((left-x0)/w),y1=y0+h*Math.floor((top-y0)/h);
  c.globalAlpha=opacity*(i?.63:1);
  for(let y=y1;y<top+height;y+=h)for(let x=x1;x<left+width;x+=w)c.drawImage(tex,x,y,w+.4,h+.4);
 }
 c.restore();
}
function lightFloor(c,w,h,t,mode){
 if(mode==='land')return;
 const start=mode==='sea'?.575:.46;
 c.save();
 const fog=c.createLinearGradient(0,h*start,0,h);
 fog.addColorStop(0,'#0e5e7414');fog.addColorStop(1,mode==='shore'?'#063e4460':'#01354345');
 c.fillStyle=fog;c.fillRect(0,start*h,w,h*(1-start));
 c.globalCompositeOperation='screen';
 refract(c,0,h*(start+.028),w,h*(1-start),min(w,h*1.92),t,mode==='sea'?.119:.081);
 c.restore();
}
// Allocate at a constant resolution for each cast member. Perspective only
// changes the projected footprint, not the texture resolution from frame to frame.
const layers=[];
function canvas2d(w,h){
 const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d');
}
function shade(c,o,t,unit,view,stageWidth,stageHeight){
 const {id,ground,bed,depth,dir}=o;
 const {width:w,height:h}=c.canvas;
 c.save();c.globalCompositeOperation='source-atop';
 const water=view.mode!=='land'&&!ground;
 const green=view.bg==='extra3',gold=view.bg==='land1'||view.bg==='land2'||view.bg==='late2',snow=view.bg==='late3';
 const tint=c.createLinearGradient(0,.06*h,0,.94*h);
 if(water){
  tint.addColorStop(0,'#bcfafa56');tint.addColorStop(.36,'#ccffff00');
  tint.addColorStop(.72,'#01384316');tint.addColorStop(1,green?'#102c20a1':'#012b459e');
 }else{
  tint.addColorStop(0,gold?'#ffe2a962':snow?'#deedff67':'#f8ffcb46');tint.addColorStop(.5,'#fffcc600');tint.addColorStop(1,'#1f160a45');
 }
 c.fillStyle=tint;c.fillRect(0,0,w,h);
 // Match the direction of the shafts cast through the sea surface or canopy.
 // Stage coordinates have already been converted to pixels. Sample the
 // light field at the same scale as the bottom, so glints travel over the
 // body instead of flashing across it as it advances a few pixels.
 const x=o.x/stageWidth,y=o.y/stageHeight;
 const shaft=.5+.32*cos(31*(x-.18*y)+sin(t*.74))+.18*cos(51*x+1.3*t);
 if(water&&w>98&&(!earlyViews.has(view)||bed)){
  c.save();c.translate(w/2,h/2);c.scale(dir,1);
  const X=x*unit,Y=y*unit*stageHeight/stageWidth;
  c.translate(-X,-Y);
  refract(c,X-w/2,Y-h/2,w,h,unit*min(1,1.92*stageHeight/stageWidth),t,(bed?.11:.125)+.155*shaft);
  c.restore();
 }
 c.fillStyle=water?(green?'#446b53':view.bg==='water3'?'#12659a':'#1e889c'):gold?'#dec099':snow?'#c7d4df':'#a3b8a1';
 c.globalAlpha=water?.012+(o.width>.18?.128:.27)*(1-depth)**2:.19*(1-depth)**2;
 c.fillRect(0,0,w,h);
 if(id!=='cooksonia'){
  c.globalAlpha=shaft*(water?.085:.137);
  const sun=c.createLinearGradient(0,0,w*.2,h);
  sun.addColorStop(0,water?'#cdfaff':'#fff5c2');sun.addColorStop(1,'#fff8d400');
  c.fillStyle=sun;c.fillRect(0,0,w,h);
 }
 c.restore();
}
function projectShadow(c,o,layer,w,h,view){
 const {ground,bed,id,size,x,y,ht}=o;
 const land=ground||view.mode==='land';
 if(o.noShadow)return;
 const base=ground?y:bed?y+ht*(o.base??.372):y+(id==='opabinia'?.075:.155)*h;
 // Project a reduced silhouette along the direction of sunlight. Overhead
 // swimmers are too far from the substrate to cast distinct contact shadows.
 if(!ground&&!bed&&y<h*.57)return;
 if(ground||bed){
  const long=id==='dimetrodon'||id==='edaphosaurus';
  shadow(c,x+(long?o.dir*.11*size:0),base,size*(long?.37:.45),size*.039,land);
  if(id!=='cooksonia')shadow(c,x+o.dir*size*(long?.14:0),base,long?size*.31:size*.38,size*.016,land);
 }
 const q=layer.mask,m=q.canvas;
 q.clearRect(0,0,m.width,m.height);
 q.drawImage(layer.ctx.canvas,0,0,m.width,m.height);
 q.globalCompositeOperation='source-in';q.fillStyle=land?'#211b13':'#001d29';q.fillRect(0,0,m.width,m.height);q.globalCompositeOperation='source-over';
 const k=size/layer.px;
 c.save();c.translate(x+(ground?0:size*.035),base);
 c.transform(o.dir*(o.turn??1),0,ground?-.37:-.15,ground?.32:bed?.42:.28,0,0);
 c.globalAlpha=ground?.23:bed?.205:.09;
 c.drawImage(m,-layer.ctx.canvas.width*k/2,-layer.origin*k,layer.ctx.canvas.width*k,layer.ctx.canvas.height*k);c.restore();
}
function drawAnimal(c,o,t,w,h,view,px){
 const {id,ground,i,size,ht,x,y,dir,angle}=o;
 let l=layers[i];
 if(!l||l.px!==px||l.id!==id){
  const a=Math.ceil(px*(id==='anomalocaris'?1.32:1.16)),b=Math.ceil(px*(specs[id].height/200+.18));
  l=layers[i]={px,id,ctx:canvas2d(a,b),origin:ground?b-.085*px:b/2,mask:canvas2d(68,Math.ceil(68*b/a))};
 }
 const {canvas}=l.ctx;
 l.ctx.clearRect(0,0,canvas.width,canvas.height);
 specimen(l.ctx,id,canvas.width/2,l.origin,px,o.local,1,0,view,o);
 shade(l.ctx,o,t,w*px/size,view,w,h);
 if(id==='heron')EraMotion.water(c,o);
 projectShadow(c,o,l,w,h,view);
 c.save();c.translate(x,y);c.rotate(angle);c.scale(dir*size/px*(o.turn??1),size/px);
 c.drawImage(canvas,-canvas.width/2,-l.origin);c.restore();
 if(id==='heron')EraMotion.ripples(c,o,l,t);
}
// Drifting food particles become entrained in the feeding current. A small
// puff of sediment follows the probing tip, rather than the animal's centre.
function feeding(c,o,t){
 const b=o.id==='brachiopod';
 if(!b&&o.id!=='opabinia')return;
 const {dir,x,y,angle,action,seed,size}=o;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(dir*size/200,size/200);
 if(b){
  for(let k=0;k<16;k++){
   const u=(.51*t+.337*k+seed)%1;
   const dx=sin(k*7.73)*(54+80*(1-u));
   const dy=-4-(93+24*sin(seed+k*31))*(1-u)**1.6;
   c.fillStyle='rgba(255,249,201,'+(.85*sin(u*PI)*(.24+.76*action))+')';
   c.beginPath();c.arc(dx,dy,1.45+sin(k*22)*.73,0,TAU);c.fill();
  }
 }else if(action>.01){
  const [tipX,tipY]=specs.opabinia.fn.proboscisTip?.(o.local,o)||[89,23];
  for(let k=0;k<21;k++){
   const u=(t*.71+.217*k)%1;
   c.fillStyle='rgba(240,219,162,'+(.53*sin(u*PI)*action)+')';
   c.beginPath();c.arc(tipX-22*u+u*26*cos(k*17),tipY+7*sin(k)-23*u,1+.86*(k%3),0,TAU);c.fill();
  }
 }
 c.restore();
}
// Sand stirred by the walking legs, silt lifted beside a supporting fin,
// and short-lived dust close to the soil in the Permian scenes.
function disturbedGround(c,o,t,view){
 const {id,dir,action,seed,size,x,y,ht}=o;
 const fin=id==='tiktaalik',dry=view.bg==='land1';
 if(!dry&&!fin&&id!=='trilobite'&&id!=='arthropleura')return;
 const base=o.ground?y:y+ht*(o.base??.372);
 const strength=(1-action*(dry?.98:.64))*min(1,size/155);
 if(strength<.04)return;
 c.save();c.translate(x,base);c.scale(dir*size/200,size/200);
 c.fillStyle=dry?'#ffce8a':o.ground?'#c3975a':'#f3dfae';
 for(let k=0;k<26;k++){
  const f=(seed+k*.618+t*(dry?1.18:.76))%1;
  const s=sin(k*7.61+seed);
  const start=fin?23+s*10:dry?-10+34*s:-29+42*s;
  const X=start-f*((fin?9:18)+s*6);
  const Y=2*cos(5.1*k)-sin(f*PI*.87)*(3+2*sin(k*1.71))*(dry?1:1.67);
  const r=(.49+.31*cos(k*1.17))*(1-.38*f);
  c.globalAlpha=.49*strength*sin(PI*f);
  c.beginPath();c.arc(X,Y,r,0,TAU);c.fill();
 }
 c.restore();
}
// A short trail behind a terrestrial dinosaur's supporting foot. Each
// grain decelerates and falls back to the surface in one fraction of a step.
const steps={coelophysis:[53,5],sauropod:[30,-14],stegosaurus:[28,-15],
 allosaurus:[44,4],trex:[45,4],triceratops:[34,-26],hadrosaur:[34,0]};
function footprints(c,o){
 const row=steps[o.id];
 if(!row||o.size<110)return;
 const [step,hip]=row,phase=o.local*specs[o.id].speed/step+o.seed*.37;
 const k=o.size/200,contact=.62-.14*o.effort;
 c.save();c.translate(o.x,o.y);c.scale(k*o.dir,k);
 for(const side of [0,.5]){
  const u=(phase+side)%1;
  if(u>.52)continue;
  const x=(hip+step*(contact*.5-u))*cos(o.yaw*.69),y=-side*3;
  c.fillStyle='#d3b17a';
  for(let j=0;j<13;j++){
   const a=u*(1.94+.44*sin(j*1.17));
   if(a>1)continue;
   c.globalAlpha=.37*(1-a)*sin(PI*a);
   c.beginPath();c.arc(x+6*sin(7*j)-10*a,y-4*a*(1-a)*(1.5+3*(1+sin(j*4.13))),.44+.21*cos(j),0,TAU);c.fill();
  }
 }
 c.restore();
}
function paleoAir(c,w,h,view,t){
 if(view.mode==='shore'){
  // Broken reflections at the surface of the Silurian and Devonian banks.
  c.save();c.lineCap='round';
  for(let i=0;i<42;i++){
   const z=(i*.318)%1,phase=.89*t+i*4;
   const x=w*((i*.641)%1+.007*sin(phase)),y=h*(.451+.054*z*z+.002*sin(phase));
   const l=(.005+.021*z)*w;
   c.lineWidth=.6+z;c.strokeStyle='#fff6bd';c.globalAlpha=.16+.14*cos(phase+z);
   c.beginPath();c.moveTo(x-l,y);c.quadraticCurveTo(x,y-2*z,x+l,y);c.stroke();
  }
  c.restore();
 }else if(view.mode==='land'){
  const humid=view.bg==='land0',late=view===LIFE_SCENES[10].views[1];
  if(!humid&&!late)return;
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,humid?'#a4cad31a':'#c6803d42');
  g.addColorStop(.47,humid?'#c6eeeb47':'#ffd79352');
  g.addColorStop(.81,'#ffe6af00');
  c.fillStyle=g;c.fillRect(0,0,w,h);
 }
}
// Position the existing low ground cover at the three browsers' stopping points.
// Work in ground coordinates so shoots stay put as a muzzle approaches.
function forage(c,w,h,view,t,scale){
 const cycle=Math.floor(t/11);
 for(const [i,[id]] of view.cast.entries()){
  const beak=id==='dicynodont';
  if(!beak&&id!=='edaphosaurus')continue;
  for(let n=cycle-1;n<=cycle+1;n++){
   const at=n*11+4,age=t-at;
   if(Math.abs(age)>10)continue;
   const o=PaleoMotion.move(view,i,at,scale/w,specs[id],0);
   const span=scale*o.width*(1+.109*(o.depth-.5));
   const x=o.x*w+(beak?.41*o.dir:-.462)*span*cos(o.yaw*.698),y=o.y*h;
   c.save();c.globalAlpha=min(1,(10-Math.abs(age))/3.5);
   shadow(c,x,y,span*.1,span*.012,true);
   c.translate(x,y);c.scale(span/200,span/200);
   const bite=max(0,min(1,(age+.52)*1.6));
   for(let k=0;k<17;k++){
    const q=k*47.715+i*8.1;
    const root=13*sin(q),a=cos(q)*.81+.082*sin(t*1.66+q);
    const extent=(7+4*sin(q*7))*(1-bite*.62*(1-Math.abs(root)/14));
    c.save();c.translate(root,.94*sin(13*q));c.rotate(a);
    c.fillStyle=['#586031','#a2a059','#767c41','#9e8848'][k%4];c.beginPath();
    c.moveTo(-.6,0);c.quadraticCurveTo(-2,-.62*extent,.6,-extent);
    c.quadraticCurveTo(2.4,-.41*extent,.4,0);c.fill();c.restore();
   }
   c.restore();
  }
 }
}
function animatedStage(c,w,h,view,t,motion){
 const scale=min(w,h*1.85),dpr=Math.abs(c.getTransform().a)||1;
 const actors=[],hits=[],counts={};
 if(view.bg==='land1')forage(c,w,h,view,t,scale);
 motion.habitat?.(c,w,h,view,t,scale,specs);
 for(const [i,[id]] of view.cast.entries()){
  const spec=specs[id],rank=counts[id]||0,o=motion.move(view,i,t,scale/w,spec,rank);
  counts[id]=rank+1;
  o.x*=w;o.y*=h;
  o.size=scale*o.width*(1+(o.ground||o.bed?.109:.24)*(o.depth-.5));
  o.ht=o.size*spec.height/200;
  if(o.x+o.size*.69<0||o.x-o.size*.69>w)continue;
  o.order??=o.ground||o.bed?o.y/h:(o.width+.12*o.depth);
  actors.push(o);
 }
 actors.sort((a,b)=>a.order-b.order);
 for(const o of actors){
  const {id,x,y,size,ht,ground,angle,i}=o;
  // Back-to-front compositing also defines the hit order for the labels.
  drawAnimal(c,o,t,w,h,view,max(16,Math.ceil(min(1100,scale*o.width*dpr*1.12))));
  if(id==='stromatolite')oxygenBubbles(c,o,t);
  feeding(c,o,t);
  if(paleoViews.has(view))disturbedGround(c,o,t,view);
  if(mesoViews.has(view)&&ground)footprints(c,o);
  hits.push({id,x,y:ground?y-ht*.5:y,w:size*(o.turn??1)*(1-.16*o.yaw**2)*(id==='human'?.48:1),h:ht,angle,ground,i});
 }
 return hits;
}
function render(c,w,h,view,t){
 if(w<=0||h<=0)return [];
 const {mode}=view,motion=motionFor(view);
 if(mode==='track')return paintFootprints.stage(c,w,h,t);
 bg(c,w,h,view.bg,t,mode);
 if(earlyViews.has(view))earlyWater(c,w,h,view,t);
 if(paleoViews.has(view))paleoAir(c,w,h,view,t);
 if(mode==='sea'||mode==='shore'||mode==='oxygen')lightFloor(c,w,h,t,mode);
 motes(c,w,h,t,mode,false,view.bg==='late3');
 const visible=animatedStage(c,w,h,view,t,motion);
 foreground(c,w,h,t,view);motes(c,w,h,t,mode,true,view.bg==='late3');
 return visible;
}
// Match the phase for equids. For cetaceans keep each species' own stroke.
// Field widths are independent because the limbs have very different sizes.
function compareAnimals(c,t,part,whales){
 const {width:w,height:h}=c.canvas,ids=whales?['basilosaurus','dorudon']:['earlyhorse','horse'];
 c.clearRect(0,0,w,h);
 for(const [j,id] of ids.entries()){
  const clock=whales||j?t:t/1.08;
  const detail=whales&&part===1?3:part;
  const pose={...EraMotion.closeup(id,t),detail};
  const paint=specs[id].fn;
  const [u,v]=part?paint.inspectPoint(id,clock,pose,detail):[0,whales?0:-64];
  const span=!part?228:!whales?35:part===1?(j?57:43):(j?25:19);
  const unit=w/(2*span);
  c.save();c.beginPath();c.rect(j*w/2,0,w/2,h);c.clip();
  c.translate((j+.5)*w/2,.445*h);c.scale(unit,unit);c.translate(-u,-v);
  if(!whales)shadow(c,0,0,100,part?1.8:7,true);
  paint(c,id,clock,false,pose);
  c.restore();
 }
 c.fillStyle='#315e492b';c.fillRect(w/2-1,0,2,h);
}
window.LifeWorld={render,portrait,portraitWidth,compareAnimals,images,specs};
})();
