const TAU=Math.PI*2, PI=Math.PI, {sin,cos,sqrt,hypot,abs,min,max,floor}=Math;
const unit=x=>min(1,max(0,x)), mix=(a,b,p)=>a+(b-a)*p;
function sm(a,b,t){const u=unit((t-a)/(b-a));return u*u*(3-2*u)}
const grad=(g,...stops)=>{for(const [t,color] of stops)g.addColorStop(t,color);return g};
const disk=(ctx,x,y,r,color)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill()};
function noise(seed=3){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
// Adapted from 見える免疫細胞 (simulations/immune-cells/app.js).
// Keep the original surface, closing cup and digestion clock for macrophages.
function makeCellRenderer(sheet){
// Coordinates are in cell diameters. Positive field values denote cytoplasm.
// Moving local protrusions are joined to the cell by smooth unions. The
// nucleus is a rigid inclusion, sampled in its own material coordinates.
function prepare(c,picture){
 const id=c.kind,gsize=160,N=254,mid=N/2;
 const r=new Float32Array(N*N),idx=new Uint16Array(N*N),f=new Float32Array(N*N);
 const seed=noise(55+id*293+(c.variant||0)*7291);
 const lut=768;
 for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){
  const u=(x-mid)/gsize,v=(y-mid)/gsize;
  r[i]=sqrt(u*u+v*v);
  idx[i]=floor((Math.atan2(u,-v)/TAU+1)*lut+.5)%lut;
 }
 const pal=c.host?[[159,226,227],[67,175,188],[17,107,128]]:[[255,234,171],[247,201,98],[181,130,33]];
 const branches=[];
 const lobes=id===0?11:8+((c.variant||0)*3)%5;
 const waves=Array.from({length:lobes},(_,k)=>({
  angle:TAU*(k+.5+(seed()-.5)*.39)/lobes,
  w:1.71+seed()*1.86,ph:seed()*TAU,
  reach:c.host?.022+seed()*.056:.065+seed()*.075,width:.054+seed()*.042
 }));
 Object.assign(c,{id,N,gsize,mid,f,idx,r,picture,branches,waves,pal,
  radii:new Float32Array(lut),last:null,layers:[]});
 c.lighting=colorsFor(c);
}
function makeLayer(c,step){
 const size=c.N*step,buffer=sheet(size,size),out=buffer.getContext('2d');
 const image=out.createImageData(size,size),pixels=new Uint32Array(image.data.buffer);
 const tex=sheet(size,size),sample=tex.getContext('2d',{willReadFrequently:true});
 const unitPx=c.gsize*step;
 if(!c.host){
 sample.translate(size*.5+(c.id===0?.042:0)*unitPx,size*.5);
 sample.rotate(-c.ang);sample.imageSmoothingQuality='high';
 sample.drawImage(c.picture,-unitPx/2,-unitPx/2,unitPx,unitPx);
 }
 const p=sample.getImageData(0,0,size,size).data,base=c.pal[0];
 const nuc=new Uint32Array(size*size);
 const rand=noise(84+c.id*123);
 for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){
  const k=i*4,r=p[k],g=p[k+1],v=p[k+2];
  const purple=c.id===1?p[k+3]/255:sm(5,34,v-g)*sm(0,28,r-g)*sm(90,214,p[k+3]);
  const u=(x-size*.5)/unitPx,w=(y-size*.5)/unitPx;
  const sig=(c.host?.61:.38)*unit(1-3.65*((u+.135)**2+(w+.087)**2));
  const m=.029*sin(w*18+cos(u*22))+.021*cos(15*u+w*9)+.016*sin(35*w-u*27);
  const z=(rand()-.5)*(c.host?5:1.95);
  let color=0xff000000;
  for(let j=0;j<3;j++){
   let val=mix(base[j],255,sig+m*1.25)+z;
   color|=Math.round(min(255,max(0,mix(val,p[k+j],purple))))<<(j*8);
  }
  nuc[i]=color;
 }
 return {size,buffer,out,image,nuc,pixels,lastTime:NaN,lastA:NaN};
}
// A tapered, round-ended segment of membrane. All distances use physical
// coordinates, independent of zoom. Work is restricted to the segment bounds.
function sweep(c,x1,y1,x2,y2,r1,r2,blend){
 const {N,mid,gsize:S,f}=c;
 const pad=max(r1,r2)+blend+.006;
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
function surface(c,a,time){
 const {id,N,r,idx,f,radii,branches,waves}=c,mac=id===0,neu=id===1;
 const engage=sm(3.7,6.8,a)*(1-sm(14.4,17.6,a));
 const pursuit=sm(2.8,4.9,a)*(1-sm(7.8,10.5,a));
 const tm=time*(neu?1.22:1);
 const axis=c.axis, force=c.force*(1-.97*sm(4.75,7.18,a)*(1-sm(13.3,16.32,a)));
 const reachPhase=.5+.5*sin(c.cycle+1.12), tension=.5+.5*sin(c.cycle-.64);
 const shapePhase=(c.variant||0)*1.725;
 const limb=force*(.37+.63*reachPhase);
 const axisX=sin(axis),axisY=-cos(axis);
 const backPhase=force*(.4+.6*(1-tension));
 const core=mac?.401:neu?.432:.198;
 const progress=sm(7.2,12.4,a)*(1-sm(12.9,16.9,a));
 const l=radii.length;
 // Long, compensating waves keep the body full as the leading edge advances.
 let avg=0;
 for(let i=0;i<l;i++){
  let q=i/l*TAU;
  const d=mac?
    .020*sin(3*q+tm*1.48)+.015*cos(5*q-tm*1.66)+.010*sin(8*q+tm*2.52)+.007*sin(14*q-tm*3.11):
    neu?.012*cos(2*q+tm*2.06)+.010*sin(5*q-tm*1.84)+.007*sin(9*q+tm*2.65)+.004*sin(15*q-tm*2.77):
    .011*sin(3*q-tm*1.13)+.010*cos(7*q+tm*1.56)+.006*cos(11*q-tm*2.4);
  const lead=sm(.54,.97,cos(q));
  const bias=(mac?.028:neu?.022:.012)*pursuit*(lead-.25);
  const along=cos(q-axis);
  // A wave of extension precedes translation. The lateral borders and
  // the trailing edge draw in while the cell body catches up.
  const leadEdge=sm(.51,1,along), rearEdge=sm(.22,.99,-along);
  const strain=force*(leadEdge*(.044+.055*reachPhase)-rearEdge*.044*tension
      -.041*(1-along*along)+.012*sin(q*2-2*axis)*sin(tm*2.1));
  const individuality=neu?.010*cos(2*q+shapePhase)+.009*sin(4*q+shapePhase):0;
  const raw=core+(c.host?.74:1)*d+bias+individuality+strain*(mac?1:neu?.87:.38)-progress*(mac?.013:neu?.009:.003);
  const shape=max(mac?.337:neu?.373:.168,raw);
  avg+=(shape-core);
  radii[i]=shape;
 }
 const target=c.contact-.51*c.half,offset=avg/l;
 for(let i=0;i<l;i++){
  const theta=TAU*i/l,face=sm(.77,.977,cos(theta))*engage;
  radii[i]=mix(radii[i]-offset*.50,target+.003*cos(7*theta+tm*1.78),face);
 }
 for(let i=0;i<f.length;i++)f[i]=radii[idx[i]]-r[i];
 if(id<2){
  for(let j=0;j<waves.length;j++){
   const m=waves[j],q=tm*m.w+m.ph;
   // A local ruffle builds up, advances, rolls sideways and is resorbed.
   let angle=m.angle+.083*sin(q*.58)+.046*cos(1.36*tm+j);
   const front=cos(angle);
   const avoid=engage*sm(.65,.91,front);
   let rise=unit(.43+.45*sin(q)+.18*sin(q*.54-.58*j));
   const amp=rise*rise*(3-2*rise);
   const leading=cos(angle-axis);
   const reach=(mac?.021+1.1*m.reach*amp:.006+.85*m.reach*amp)*(1-avoid)
     *(1-.76*force*sm(.22,.92,-leading));
   const flex=.027*force*(1-leading*leading)+.039*tension*force*sm(.45,.9,-leading);
   const width=(mac?m.width:.038+m.width*.31+.011*sin(q*.71))*(.88+.14*rise);
   const length=core+reach-width-avoid*.079-flex;
   const start=core-(mac?.122:.086),turn=(mac?.115:.066)*cos(q*.74);
   const xa=start*sin(angle),ya=-start*cos(angle);
   const xb=length*sin(angle+turn),yb=-length*cos(angle+turn);
   sweep(c,xa,ya,xb,yb,width*1.22,width,mac?.046:.043);
  }
  if(force>.002){
   // An advancing fan and two slightly out-of-phase pseudopods. Their
   // bases stay embedded in the cytoplasm throughout a stride.
   const n=mac?.128:.103;
   const leadLen=(mac?.344:.354)+limb*(mac?.145:.134);
   const tilt=.139*sin(c.cycle*.55+shapePhase);
   const tx=sin(axis+tilt)*leadLen,ty=-cos(axis+tilt)*leadLen;
   sweep(c,.255*axisX,.255*axisY,tx,ty,n*1.17,n,.063);
   for(let side of [-1,1]){
    const yaw=axis+side*(.31+.075*sin(c.cycle+side))+tilt;
    const len=.349+.157*force*(.46+.54*sin(c.cycle+.82*side));
    const width=mac?.075:.068;
    sweep(c,axisX*.259,axisY*.259,sin(yaw)*len,-cos(yaw)*len,.134,width,.063)
   }
   const trail=.294+backPhase*.17;
   sweep(c,-axisX*.235,-axisY*.235,-axisX*trail,-axisY*trail,.151,.065,.082)
  }
 }
 if(a>5.05&&a<24.62)cupSurface(c,a,time);
}
// Two opposing sheets grow along the prey surface. Contact remains open
// until the tips meet, after which the internal vacuole retreats with the cup.
function cupSurface(c,a,time){
 const {half:b,contact:rad,id}=c;
 const advance=sm(5.05,8.3,a),wrap=sm(7.8,12.4,a),pull=sm(12.57,16.25,a);
 const persistence=id===2?1-sm(22.75,24.6,a):1-sm(14.02,16.96,a);
 if(persistence===0)return;
 const seal=sm(12.00,12.73,a),dist=rad+(.49-advance*.49)*-b;
 const yC=mix(-dist,c.inside[1],pull),xC=c.inside[0]*pull;
 for(let sign of [-1,1]){
  const swing=sign*.053*sin(2.15*time)*(1-wrap);
  const phi=.92*advance+(PI-.86)*wrap+swing*advance;
  const thickness=(id===0?.53:id===1?.40:.37)+.035*cos(3.24*time+sign);
  const width=b*(thickness+.05)*advance*persistence;
  const stemX=sign*b*1.05+xC,stemY=yC+b*.85;
  const startY=-rad+b*1.82;
  const wingX=xC+sign*b*(1.02+thickness),wingY=yC+.1*b;
  const l=sm(5.28,9.86,a);
  if(width>.0003){
   const endX=mix(stemX,wingX,l),endY=mix(stemY,wingY,l);
   sweep(c,sign*b*.92,startY,endX,endY,width*1.46,width*1.15,.41*b);
   const steps=12;
   let px=xC,py=yC+b*(.54+thickness);
   for(let k=1;k<=steps;k++){
    const theta=phi*k/steps;
    const x=xC+sign*b*(1.00+thickness)*sin(theta);
    const y=yC+b*(.55+thickness)*cos(theta);
    sweep(c,px,py,x,y,width*.95,width*.95,.115*b);
    px=x;py=y;
   }
  }
 }
 if(seal>0&&persistence>0){
  const bulb=b*seal*persistence*(id===2?1.64:1.45);
  sweep(c,xC,yC,xC*.7,yC+b*.84,bulb,bulb*1.32,.53*b);
 }
}
// Relight the rim from the local surface normal. A precomputed lighting
// table avoids the cost of per-pixel lighting on smaller devices.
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
// Reconstruct depth from the connected outside boundary. This makes a
// single continuous surface where two pseudopods meet.
function depthField(c){
 const {f,N,gsize}=c;
 const inc=1/gsize,diag=1.4142*inc,limit=inc*1.05;
 for(let j=1;j<N-1;j++)for(let i=j*N+1,end=i+N-2;i<end;i++)if(f[i]>limit){
   let low=min(f[i-1],f[i-N])+inc;
   let side=min(f[i-N-1],f[i-N+1])+diag;
   f[i]=min(low,side,.122);
 }
 for(let j=N-2;j>0;j--)for(let i=(j+1)*N-2,end=j*N;i>end;i--)if(f[i]>limit){
   const low=min(f[i+1],f[i+N])+inc,side=min(f[i+N+1],f[i+N-1])+diag;
   f[i]=min(f[i],low,side);
 }
}
function membrane(c,a,sz,rotation,clock,fold){
 const px=sz>515?4:sz>295?3:sz>150?2:1;
 let layer=c.layers[px]||(c.layers[px]=makeLayer(c,px));
 if(clock===layer.lastTime&&a===layer.lastA&&layer.lastFold===fold?.time)return layer.buffer;
 layer.lastTime=clock;layer.lastA=a;layer.lastFold=fold?.time;
 surface(c,a,clock);
 // The open invagination belongs to the surface, including its lit rim.
 if(fold)fold.carve(c,rotation);
 depthField(c);
 const {N,f,gsize}=c;
 const {image,nuc,out,size}=layer;
 const d=layer.pixels,lut=c.lighting;
 const dim=c.host?.063:.080;
 const scale=gsize*px;
 const lx=(.46*cos(rotation)+.89*sin(rotation))*gsize*32;
 const ly=(.89*cos(rotation)-.46*sin(rotation))*gsize*32;
 const ia=1/px,offset=(ia-1)*.5,peak=255/dim,thin=.53/scale;
 const shadeStart=.64*dim,fade=1/(dim-shadeStart);
 d.fill(0);
 for(let y=px;y<size-px;y++){
  const gy=y*ia+offset,iy=gy|0,wy=gy-iy,wy0=1-wy;
  for(let x=px,i=y*size+x;x<size-px;x++,i++){
   const gx=x*ia+offset,ix=gx|0,wx=gx-ix,k=iy*N+ix;
   const f0=f[k],f1=f[k+1],f2=f[k+N],f3=f[k+N+1];
   if(f0<-.025)continue;
   const top=f0+(f1-f0)*wx,bt=f2+(f3-f2)*wx;
   const z=top+(bt-top)*wy;
   if(z<=-thin)continue;
   if(z>=dim){d[i]=nuc[i];continue}
   const slope=32.5+((f1-f0)*wy0+(f3-f2)*wy)*lx+(bt-top)*ly;
   const l=lut[(slope<0?0:slope>64?64:slope|0)*256+(z>0?(z*peak)|0:0)];
   if(z<thin){
    const alpha=unit(z*scale+.5)*255;
    d[i]=(l&0xffffff)|(alpha<<24);
   }else if(z<=shadeStart)d[i]=l;
   else{
    const w=unit((z-shadeStart)*fade)*256|0,o=nuc[i];
    const rb=(((o&0xff00ff)*w+(l&0xff00ff)*(256-w))>>>8)&0xff00ff;
    const gr=(((o&0xff00)*w+(l&0xff00)*(256-w))>>>8)&0xff00;
    d[i]=0xff000000|rb|gr;
   }
  }
 }
 out.putImageData(image,0,0);return layer.buffer;
}
function makeRod(){
 const pic=sheet(260,170),g=pic.getContext('2d'),rnd=noise(101);
 g.translate(130,85);g.lineJoin='round';
 for(let i=0;i<28;i++){
  const a=TAU*i/28,x=cos(a)*101,y=sin(a)*48;
  g.strokeStyle='#07827fbe';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(x*.94,y*.92);g.lineTo(x*(1.075+rnd()*.058),y*(1.08+rnd()*.13));g.stroke();
 }
 const p=new Path2D();p.roundRect(-99,-47,198,94,47);
 g.fillStyle=grad(g.createLinearGradient(0,-48,0,48),[0,'#037b7d'],[.15,'#22c6c2'],[.37,'#25d3c8'],[.78,'#02a5a4'],[1,'#02777b']);
 g.fill(p);g.lineWidth=3.5;g.strokeStyle='#006d78';g.stroke(p);g.clip(p);
 g.fillStyle=grad(g.createRadialGradient(-36,-21,2,-36,-21,85),[0,'#c5fff88e'],[1,'#caffff00']);g.fill(p);
 for(let i=0;i<90;i++){disk(g,215*(rnd()-.5),105*(rnd()-.5),rnd()*4+1,i%3?'#00696c42':'#ffffff40')}
 g.fillStyle='#e1fffaac';g.beginPath();g.ellipse(-51,-27,22,5,-.12,0,TAU);g.fill();
 return pic;
}
const rod=makeRod();
function bacterium(g,x,y,r,angle){
 g.save();g.translate(x,y);g.rotate(angle);
 g.drawImage(rod,-r*1.3,-r*.85,2.6*r,1.7*r);g.restore()
}
function contents(g,c,a){
 if(a<7.25||a>24.34)return;
 const r=c.half, closed=sm(12.04,12.78,a),inside=sm(12.57,16.25,a),dig=sm(16.8,23.85,a);
 const x=mix(0,c.inside[0],inside), y=mix(-c.contact,c.inside[1],inside);
 const rr=r*(1.2-.13*sm(13.5,16.9,a)-.09*dig)*(1-sm(23.1,24.33,a)),f=1-sm(22.85,24.15,a);
 g.save();g.translate(x,y);g.rotate(.10*cos(a*2.45)*(1-sm(8.8,10.5,a))+.36*inside);
 if(closed>0&&rr>.0001){
  let warm=sm(16,17.9,a);
  g.save();g.globalAlpha=closed*f;
  const ry=rr*(.56+.38*sm(12.42,15.45,a));
  g.scale(rr,ry);
  g.fillStyle=grad(g.createRadialGradient(-.34,-.41,0,0,0,1),[0,'#ffffffdf'],[.56,'#fcffffc2'],[.89,warm>.5?'#ffd198bb':'#b6e4ebb8'],[1,'#ffffffdb']);
  g.beginPath();g.arc(0,0,1,0,TAU);g.fill();
  g.lineWidth=.068;g.strokeStyle='rgba('+(80+111*warm)+','+(152-45*warm)+','+(171-129*warm)+',.95)';g.stroke();
  g.strokeStyle='#ffffffed';g.lineWidth=.062;g.beginPath();g.arc(0,0,.87,3.59,4.83);g.stroke();
  g.restore();
 }
 const k=sm(16.75,20,a);
 if(k<1){
  g.globalAlpha=1-sm(16.75,19.3,a);
  bacterium(g,0,0,r*(1-k*.38)*(1-.10*inside),0)
 }
 if(a>=16.35&&a<23.9){
   const rand=noise(84);g.globalAlpha=sm(16.35,17.53,a)*f;
   for(let j=0;j<24;j++){
    const angle=rand()*TAU,rad=sqrt(rand())*.76;
    let u=mix((rand()-.5)*1.52,cos(angle)*rad,sm(17,20.66,a));
    let v=mix((rand()-.5)*.57,sin(angle)*rad,sm(17,20.66,a));
    const sz=(.067+rand()*.105)*(1-sm(19.3+rand()*2,22.4+rand()*1.5,a));
    if(sz>0)disk(g,(u+.04*sin(a*4+j))*r,(v+.04*cos(a*4+j))*r,r*sz,['#16948f','#00b6a5','#077c83','#23bbb5'][j%4])
   }
 }
 g.restore();
}

const models = new Map();
function body(g,type,x,y,size,a,t,rotation,photo,fold) {
 const host = type!=='mac';
 let c=models.get(type);
 if(!c) {
   c={kind:0,variant:host?3:0,host,ang:.555,contact:host?.454:.449,half:host?.127:.085,inside:host?[.035,-.171]:[.122,-.094]};
   prepare(c,photo);models.set(type,c);
 }
 c.cycle=t;c.axis=0;c.force=0;
 const tex=membrane(c,a,size,rotation,t,fold);
 const ext=size*c.mid/c.gsize;
 g.save();g.translate(x,y);g.rotate(rotation);
 g.drawImage(tex,-ext,-ext,ext*2,ext*2);
 if(!host) {g.scale(size,size);contents(g,c,a)}
 g.restore();
 return c;
}
return {body,bacterium}
}
