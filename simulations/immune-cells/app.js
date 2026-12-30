'use strict';
const sourceFiles=[["assets/macrophage-clear.webp", "assets/macrophage-action.webp"], ["assets/neutrophil-clear.webp", "assets/neutrophil-action.webp"], ["assets/dendritic-clear.webp", "assets/dendritic-action.webp"]];
// Interlinked nuclear lobes. Coordinates and radii are in thousandths of
// a cell diameter, relative to the cell centre. The cup faces upward.
function paintLobedNucleus(ctx,unitPx,variant=0){
 const v=((variant|0)%10+10)%10;
 // Each subchain follows the long axis of one folded lobe. The final pair
 // gives a guide point for the narrow chromatin strand to the next lobe.
 const forms=[
  [
   [[-169,-191,92],[-201,-116,77],[-221,-60,90],[-246,17,81],[-230,159]],
   [[-144,152,105],[-103,197,100],[-33,207,96],[23,170,88],[157,99]],
   [[179,122,94],[225,63,93],[200,-20,86],[169,-57,81]]
  ],[
   [[-160,-197,80],[-194,-177,79],[-233,-131,76],[-185,-65]],
   [[-244,-5,85],[-221,55,98],[-155,73,75],[-154,172]],
   [[-73,222,96],[-32,234,96],[33,200,90],[99,143]],
   [[168,170,87],[218,89,96],[215,24,88],[167,-12,78]]
  ],[
   [[-170,-26,94],[-235,17,87],[-210,80,99],[-157,144,84],[-49,136]],
   [[-2,223,91],[59,222,103],[111,161,93],[115,125,65],[254,116]],
   [[215,18,86],[220,-51,100],[180,-116,85],[171,-189,79]]
  ],[
   [[-186,-95,87],[-220,-45,95],[-244,-10,85],[-202,75]],
   [[-213,143,87],[-152,155,94],[-107,125,58],[-67,210]],
   [[-3,230,79],[56,222,92],[89,162,79],[157,180]],
   [[210,118,79],[222,49,90],[193,-47,91],[184,-140,86]]
  ],[
   [[-169,-196,83],[-199,-132,92],[-216,-56,100],[-224,35,97],[-160,74,82],[-57,148]],
   [[10,175,91],[58,211,111],[145,169,111],[195,84,103],[225,26,89],[171,-1,75]]
  ],[
   [[-174,-178,68],[-202,-154,68],[-222,-129,61],[-202,-62]],
   [[-220,5,91],[-224,58,70],[-169,132]],
   [[-123,173,76],[-67,219,85],[-31,231,66],[43,180]],
   [[108,180,80],[160,148,85],[182,114,65],[218,51]],
   [[224,-20,86],[195,-86,81],[180,-135,68]]
  ],[
   [[-171,-162,71],[-224,-79,83],[-242,19,84],[-202,58,84],[-88,78]],
   [[-81,167,78],[-75,224,88],[-11,235,89],[78,218,76],[166,213]],
   [[201,138,82],[182,76,105],[192,18,96],[245,-40,73]]
  ],[
   [[-204,-159,75],[-223,-107,90],[-229,-79,52],[-187,-12]],
   [[-245,54,64],[-179,87,84],[-140,122,62],[-161,187]],
   [[-64,227,106],[-3,200,94],[68,167,76],[174,194]],
   [[208,124,88],[227,58,94],[190,-19,86],[181,-81,81]]
  ],[
   [[-186,-77,80],[-216,-24,87],[-229,44,78],[-193,112,77],[-138,215]],
   [[-39,205,72],[4,166,87],[64,192,105],[137,198,77],[197,129]],
   [[213,78,65],[186,-18,80],[222,-97,89],[188,-165,74]]
  ],[
   [[-190,-167,68],[-208,-131,67],[-215,-92,58],[-177,-33]],
   [[-224,26,77],[-220,86,78],[-174,118,61],[-129,184]],
   [[-66,226,84],[-4,207,75],[54,176]],
   [[124,176,74],[177,169,70],[193,108,69],[193,48]],
   [[225,-21,82],[200,-73,84],[188,-134,73]]
  ]
 ][v];
 const width=ctx.canvas.width,height=ctx.canvas.height;
 const side=Math.min(width,height,Math.ceil(unitPx*.70/2)*2),mid=side/2,k=unitPx/1000;
 const img=ctx.createImageData(side,side),buf=img.data;
 const sdf=new Float32Array(side*side);sdf.fill(-200);
 // Merge tapered capsules with a smooth junction. No gaps at the strand roots.
 function segment(a,b,blend){
  const dx=b[0]-a[0],dy=b[1]-a[1],dr=b[2]-a[2],inv=1/(dx*dx+dy*dy||1);
  const pad=Math.max(a[2],b[2])+blend+20;
  const x0=Math.max(0,Math.floor(mid+(Math.min(a[0],b[0])-pad)*k)),x1=Math.min(side,Math.ceil(mid+(Math.max(a[0],b[0])+pad)*k));
  const y0=Math.max(0,Math.floor(mid+(Math.min(a[1],b[1])-pad)*k)),y1=Math.min(side,Math.ceil(mid+(Math.max(a[1],b[1])+pad)*k));
  for(let y=y0;y<y1;y++)for(let x=x0,j=y*side+x0;x<x1;x++,j++){
   let u=(x-mid+.5)/k-a[0],w=(y-mid+.5)/k-a[1];
   const t=Math.min(1,Math.max(0,(u*dx+w*dy)*inv));u-=t*dx;w-=t*dy;
   const d=a[2]+dr*t-Math.sqrt(u*u+w*w),z=sdf[j],s=Math.max(0,blend-Math.abs(d-z));
   sdf[j]=Math.max(z,d)+.25*s*s/blend;
  }
 }
 for(let i=0;i<forms.length;i++){
  const line=forms[i],n=line.length-(i<forms.length-1?1:0);
  const sculpt=[];
  const shrink=n===2 ? .73 : n===3 ? .76 : .82;
  for(let j=0;j<n;j++){
   const a=line[j],b=line[j===0?1:n-2];
   const factor=(j===0&&i===0)||(j===n-1&&i===forms.length-1) ? .98 : (j===0||j===n-1?shrink:.96);
   const adjust=(j===0&&i>0)||(j===n-1&&i+1<forms.length)?.19:0;
   sculpt.push([a[0]+adjust*(b[0]-a[0]),a[1]+adjust*(b[1]-a[1]),a[2]*factor]);
  }
  for(let j=1;j<n;j++)segment(sculpt[j-1],sculpt[j],22);
  if(i+1===forms.length)continue;
  const p=line[n-1],q=line[n],r=forms[i+1][0];
  let a=[p[0],p[1],22];
  for(let j=1;j<=6;j++){
   const t=j/6,u=1-t;
   const b=[u*u*p[0]+2*u*t*q[0]+t*t*r[0],u*u*p[1]+2*u*t*q[1]+t*t*r[1],12.4+(v+i)%3+10*(t-u)**2];
   segment(a,b,12);a=b;
  }
 }
 const mix=(a,b,t)=>a+(b-a)*t;
 function hash(x,y){
  let m=(Math.imul(x,15731)^Math.imul(y,789221)^(v+1)*95381)|0;
  m=Math.imul(m^(m>>>16),0x7feb352d);m=Math.imul(m^(m>>>15),0x846ca68b);
  return ((m^(m>>>16))&65535)/32768-1;
 }
 function grain(x,y){
  const i=Math.floor(x),j=Math.floor(y),tx=x-i,ty=y-j;
  return mix(mix(hash(i,j),hash(i+1,j),tx*tx*(3-2*tx)),mix(hash(i,j+1),hash(i+1,j+1),tx*tx*(3-2*tx)),ty*ty*(3-2*ty));
 }
 // Round the contours with slight undulations. Constrain them to the
 // internal space left around the central phagosome.
 for(let y=0,j=0;y<side;y++)for(let x=0;x<side;x++,j++){
  if(sdf[j]<-22)continue;
  const u=(x-mid+.5)/k,w=(y-mid+.5)/k;
  const d=sdf[j]+grain(u*.021,w*.021)*3.8+grain(u*.059,w*.059)*1.4;
  const outer=331-Math.sqrt(u*u+w*w),b=Math.max(0,17-Math.abs(d-outer));
  const c=Math.min(outer,d)-.25*b*b/17;
  const corridor=Math.sqrt(u*u+Math.max(0,w+26)**2)-106;
  const smooth=Math.max(0,15-Math.abs(c-corridor));
  sdf[j]=Math.min(c,corridor)-.25*smooth*smooth/15;
 }
 // Depth-dependent rim, soft relief and fine chromatin clumps.
 const span=Math.max(1,Math.round(k*10));
 const tint=(v*7%13)-6;
 for(let j=0;j<sdf.length;j++){
  const depth=sdf[j],alpha=depth*k+.5;
  if(alpha<=0)continue;
  const u=(j%side-mid+.5)/k,w=(Math.floor(j/side)-mid+.5)/k;
  const gx=sdf[j+span]-sdf[j-span],gy=sdf[j+span*side]-sdf[j-span*side];
  const normal=(gx*.75+gy*.66)*k/(2*span);
  const ramp=Math.min(1,depth/85),rim=Math.exp(-depth/11);
  const fx=u+grain(u/42,w/42)*11,fy=w+grain(w/48,u/48)*9;
  const pattern=grain(fx/46,fy/46)*24+grain(fy/23,fx/23)*19+grain(fx/10,fy/10)*11+grain(fy/5,fx/5)*6+hash(j,73)*2;
  const light=27*ramp-13*rim+normal*(24-10*ramp)+pattern*(.48+.83*ramp)-w*.020;
  const pos=j*4;
  buf[pos]=153+light+tint;buf[pos+1]=76+light*1.08+tint*.8;buf[pos+2]=168+light*.94-tint*.4;
  buf[pos+3]=255*Math.min(1,alpha);
 }
 ctx.save();
 ctx.setTransform(1,0,0,1,0,0);
 ctx.putImageData(img,Math.round((width-side)/2),Math.round((height-side)/2));
 ctx.restore();
}

;
// The venule and the moving cells use one set of junctions. Their lateral
// positions are fixed while blood flow, dilation and the cell tips change.
function venuleLayout(W,H){
 const old=venuleLayout.current;
 if(old&&old.W===W&&old.H===H)return old;
 const u=Math.min(73,Math.max(30,H*.102)),edges=[];
 const tau=Math.PI*2;
 const wave=x=>.026*Math.sin(tau*x/(u*8.2))+.012*Math.sin(tau*x/(u*4.12)-.71);
 const space=Math.min(u*1.68,W*.235);
 let n=8349;
 const rnd=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
 for(let x=-.46*space;x<W+1.5*space;x+=space*(.87+.27*rnd())){
  edges.push({x,y:wave(x),tilt:(rnd()-.5)*space*.072,spread:.8+.38*rnd(),f:.437+.13*rnd()});
 }
 const inset=Math.min(W*.12,space*.59);
 const exits=edges.filter(p=>p.x>=inset&&p.x<=W-inset);
 return venuleLayout.current={W,H,u,edges,exits,wave};
}
function venuleJunction(W,H,x){
 if(!(W>0&&H>0))return 0;
 const points=venuleLayout(W,H).exits;
 let nearest=points[0].x;
 for(const p of points)if(Math.abs(p.x-x)<Math.abs(nearest-x))nearest=p.x;
 return nearest;
}
function drawVenule(g,W,H,vh,inflammation,time,makeCanvas,openings=[]){
 if(!(W>0&&H>0&&vh>0))return;
 const {wave,edges,u}=venuleLayout(W,H);
 const tau=Math.PI*2,clamp=x=>Math.min(1,Math.max(0,x));
 const amt=clamp(inflammation);
 const tint=(gradient,stops)=>{for(const [at,c] of stops)gradient.addColorStop(at,c);return gradient};
 const random=i=>{let s=(i+41301)>>>0;return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)};
 function plasma(b){
  const rnd=random(543);
  b.save();b.scale(1,64);
  const body=new Path2D();
  body.moveTo(0,wave(0)+.078);
  for(let x=5;x<W+6;x+=5)body.lineTo(x,wave(x)+.078);
  body.lineTo(W+7,1.08);body.lineTo(-1,1.08);body.closePath();
  b.fillStyle=tint(b.createLinearGradient(0,0,0,1.22),[[0,'#de7d80'],[.21,'#d56370'],[.30,'#ec8888'],[.55,'#f9aaa0'],[.73,'#f9aea3'],[1,'#ee8984']]);
  b.fill(body);b.clip(body);
  for(let j=0;j<Math.round(W*.28);j++){
   const x=W*rnd(),y=.24+.78*rnd();
   b.beginPath();b.ellipse(x,y,u*(.002+.015*rnd()),.005+.012*rnd(),0,0,tau);
   b.fillStyle=j%3?'#fff0dc32':'#d543591c';b.fill();
  }
  for(let j=0;j<Math.round(W*.033);j++){
   const x=W*rnd(),y=.31+.69*rnd(),L=(.32+1.55*rnd())*u;
   b.fillStyle='#ffece116';b.beginPath();b.ellipse(x,y,L,.004+rnd()*.008,0,0,tau);b.fill()
  }
  b.restore();
 }
 // Invariant detail on the luminal wall (cached separately from its contour).
 function innerDetail(b,seed){
  const rnd=random(934+seed*59);
  b.save();
  for(let a=0;a<25;a++){
   b.beginPath();b.ellipse((rnd()-.5)*96,(rnd()-.5)*16,.23+rnd()*.8,.23+rnd()*.54,0,0,tau);
   b.fillStyle=a%2?'#fff6e5a0':'#bf385830';b.fill();
  }
  b.rotate((rnd()-.5)*.10);
  b.scale(13.2+rnd()*3.9,3.8+rnd()*.83);
  const nuc=new Path2D();nuc.ellipse(0,0,1,1,0,0,tau);
  b.fillStyle=tint(b.createRadialGradient(-.29,-.42,0,0,0,1.2),[[0,'#f1c6da'],[.46,'#d895bb'],[.85,'#bb70a1'],[1,'#985586']]);b.fill(nuc);
  b.clip(nuc);b.strokeStyle='#914a7a77';b.lineWidth=.076;b.stroke(nuc);
  for(let a=0;a<24;a++){
   b.beginPath();b.ellipse(rnd()*2-1,rnd()*2-1,.02+rnd()*.05,.05+rnd()*.19,0,0,tau);
   b.fillStyle=a%2?'#ffe4ee70':'#924e8f3b';b.fill();
  }
  b.restore()
 }
 function endothelium(b,details){
  const gaps=new Map();
  for(const opening of openings){
   if(!(opening.half>0&&Number.isFinite(opening.x)))continue;
   const x=venuleJunction(W,H,opening.x);
   gaps.set(x,Math.max(gaps.get(x)||0,opening.half));
  }
  // A narrow opening along the whole activated venule becomes wider at
  // specific adhesion sites. The baseline border remains sealed at rest.
  const h=vh;
  // If neighbouring cells leave simultaneously, retain an endothelial
  // cell between the two openings even on a narrow portrait display.
  const wanted=edges.map(edge=>Math.max(amt*edge.spread*Math.max(1.55,Math.min(u*.048,h*.048)),gaps.get(edge.x)||0));
  const margins=edges.map((edge,i)=>{
   let compression=1;
   for(const j of [i-1,i+1]){
    if(!edges[j]||!(wanted[i]+wanted[j]>0))continue;
    compression=Math.min(compression,.57*Math.abs(edge.x-edges[j].x)/(wanted[i]+wanted[j]));
   }
   const gap=wanted[i]*compression;
   return {x:edge.x,y:edge.y*h,half:gap,rise:clamp(gap/(u*.29)),tilt:edge.tilt*(1-clamp(gap/(u*.18))),f:edge.f}
  });
  b.save();b.lineCap='round';b.lineJoin='round';
  // The soft meniscus across each gap blends the plasma and tissue.
  for(const v of margins){
   if(v.half<1)continue;
   b.save();b.translate(v.x,v.y);
   b.fillStyle=tint(b.createLinearGradient(0,-h*.02,0,h*.30),[[0,'#ffddcb00'],[.29,'#ffceb6'],[.48,'#ffab9d'],[1,'#ed675d00']]);
   b.beginPath();b.moveTo(-v.half-.8,-.02*h);b.lineTo(v.half+.8,-.02*h);
   b.lineTo(v.half*1.20+v.tilt+.8,.3*h);b.lineTo(-v.half*1.20+v.tilt-.8,.3*h);
   b.closePath();b.fill();b.restore()
  }
  for(let j=1;j<margins.length;j++){
   const v=margins[j-1],w=margins[j];
   const x=v.x+v.half,X=w.x-w.half,L=X-x;
   if(L<1||X<0||x>W)continue;
   const f=v.f,cx=x+L*f,cy=v.y+(w.y-v.y)*f;
   const m=h*(.177+.014*amt),n=h*(.229+.024*amt+.019*(v.rise+w.rise));
   // Lift and round the two free ends while the nucleus shifts with the
   // shortening body of its cell. Each exposed tip borders one opening.
   const y=v.y-h*.047*v.rise,Y=w.y-h*.047*w.rise;
   const a=x+v.tilt,d=X+w.tilt;
   const rc=Math.min(.15*L,1.05+v.rise*h*.088);
   const rd=Math.min(.15*L,1.05+w.rise*h*.088);
   const p=new Path2D();
   p.moveTo(x+rc,y);
   p.bezierCurveTo(x+.21*L,y+.012*h,cx-L*.145,cy-.042*h,cx,cy-.034*h);
   p.bezierCurveTo(cx+.135*L,cy-.028*h,X-.22*L,Y+.016*h,X-rd,Y);
   p.bezierCurveTo(X+.3,Y,d+.3,Y+m,d-rd,Y+m);
   p.bezierCurveTo(d-.25*L,Y+m,cx+.155*L,cy+n,cx,cy+n);
   p.bezierCurveTo(cx-.183*L,cy+n,a+.235*L,y+m,a+rc,y+m);
   p.bezierCurveTo(a-.3,y+m,x-.3,y,x+rc,y);p.closePath();
   b.fillStyle=tint(b.createLinearGradient(cx,cy-.04*h,cx,cy+n),[[0,'#dd908c'],[.21,'#ffe6d8'],[.50,'#ffcabe'],[.82,'#f2a2a1'],[1,'#d86e7f']]);
   b.fill(p);b.strokeStyle='#c26871';b.lineWidth=Math.min(1.17,.64+.006*h);b.stroke(p);
   b.save();b.clip(p);
   b.strokeStyle='#fff5e9bd';b.lineWidth=2.42;b.stroke(p);
   b.strokeStyle='#bc5966a9';b.lineWidth=.99;b.stroke(p);
   b.translate(cx,cy+n*.402);b.rotate(Math.atan2(w.y-v.y,L));
   b.scale(Math.min(u*1.68,L*1.18)/96,(n+.013*h)/16);
   if(details.length)b.drawImage(details[j%details.length],-48,-10,96,20);
   else innerDetail(b,j%7);
   b.restore()
  }
  b.restore()
 }
 // A red cell seen face on has a central depression; the same biconcavity
 // also appears as a pinched centre as the cell rolls towards its edge.
 function redCell(b,kind){
  const side=kind===2;
  b.save();b.scale(1,side?.47:kind===1?.62:.81);
  b.beginPath();b.ellipse(.035,.22,1.04,1.05,0,0,tau);
  b.fillStyle=tint(b.createRadialGradient(0,.22,.38,0,.22,1.07),[[0,'#81243842'],[1,'#82163a00']]);b.fill();
  const p=new Path2D();
  if(side){
   p.moveTo(-1,0);p.bezierCurveTo(-.97,-1.28,-.63,-1.2,-.14,-.66);
   p.bezierCurveTo(.22,-.31,.85,-1.47,1,-.04);
   p.bezierCurveTo(.97,.8,.71,1.25,.12,.76);
   p.bezierCurveTo(-.27,.45,-.89,1.38,-1,0);p.closePath()
  }else p.ellipse(0,0,1,1,0,0,tau);
  b.fillStyle=tint(b.createLinearGradient(-.19,-.98,.17,1),[[0,'#f88e82'],[.18,'#ff8272'],[.47,'#eb5a55'],[.74,'#df4d4f'],[1,'#bb3844']]);b.fill(p);
  b.strokeStyle='#b73346b2';b.lineWidth=.045;b.stroke(p);
  b.clip(p);
  if(!side){
   b.fillStyle=tint(b.createRadialGradient(-.05,-.06,.02,.01,-.04,.97),[[0,'#ffad968f'],[.27,'#ff917f88'],[.47,'#b5243dcc'],[.65,'#e4364133'],[.82,'#ff6b541e'],[1,'#ffe8c029']]);
   b.fill(p);
   b.beginPath();b.ellipse(-.02,-.07,.52,.50,0,3.33,5.58);
   b.strokeStyle='#a92c3f63';b.lineWidth=.068;b.stroke();
   b.beginPath();b.ellipse(-.04,-.16,.53,.58,0,.41,2.12);
   b.strokeStyle='#ffb096a8';b.lineWidth=.08;b.stroke();
  }
  b.beginPath();b.ellipse(-.14,-.08,.69,.71,-.16,3.58,4.97);
  b.strokeStyle='#ffe3cf96';b.lineCap='round';b.lineWidth=.08;b.stroke();
  b.restore()
 }
 let store=drawVenule.cache;
 if(!store||store.w!==W||store.h!==H){
  const pieces=[],details=[];
  store=drawVenule.cache={w:W,h:H,wall:null,pieces,details};
  if(makeCanvas){
   store.wall=makeCanvas(Math.ceil(W*2),150);
   const b=store.wall.getContext('2d');b.scale(2,2);b.translate(0,8);plasma(b);
   for(let k=0;k<7;k++){
    const img=makeCanvas(192,40),s=img.getContext('2d');
    s.translate(96,20);s.scale(2,2);innerDetail(s,k);details.push(img)
   }
   for(let kind=0;kind<3;kind++){
    const img=makeCanvas(132,132),s=img.getContext('2d');
    s.translate(66,66);s.scale(56,56);redCell(s,kind);pieces.push(img)
   }
  }
 }
 g.save();g.translate(0,H-vh);
 if(store.wall)g.drawImage(store.wall,0,-vh*.125,store.wall.width/2,vh*75/64);
 else {g.save();g.scale(1,vh/64);plasma(g);g.restore()}
 if(amt>0){
  g.fillStyle=tint(g.createLinearGradient(0,0,0,vh),[[0,'#eb516000'],[.16,'#e22f4519'],[.35,'#d722355c'],[1,'#fa314b44']]);
  g.save();g.globalAlpha*=amt;g.fillRect(0,0,W,vh);g.restore()
 }
 for(let j=0;j<2;j++){
  const spacing=u*(j?2.12:1.568),n=Math.ceil(W/spacing)+2;
  for(let k=0;k<n;k++){
   const rnd=random(j*541+71*k),phase=tau*rnd(),kind=Math.floor(rnd()*3);
   const x=((k+.39*j+rnd()*.45)*spacing+time*u*(j?1.69:1.24))%(n*spacing)-.65*spacing;
   if(x<77||x>W+u*.49)continue;
   const r=Math.min(vh*.267,u*.267)*(j?.98:1.04)*(.78+.36*rnd());
   const y=vh*((j?.889:.506)+.082*(rnd()-.5)+.027*Math.sin(1.78*time+phase)+.65*wave(x));
   const a=(rnd()-.5)*.58+.19*Math.sin(time*1.3+phase);
   g.save();g.globalAlpha*=clamp((x-84)/Math.min(51,u))*(j?.79:.89);
   g.translate(x,y);g.rotate(a);g.scale(r,r*(.98+.1*Math.sin(time*1.17+phase)));
   if(store.pieces.length)g.drawImage(store.pieces[kind],-66/56,-66/56,132/56,132/56);
   else redCell(g,kind);
   g.restore()
  }
 }
 endothelium(g,store.details);
 g.restore()
}

;
// Initial lymphatic in longitudinal section.  Drawn in units of one
// lumen diameter so that the closed end keeps its curvature on resize.
function drawLymphVessel(g,W,H,lx,ly,diam,t,gate=0){
 if(!(diam>0&&W>lx&&H>0))return;
 const {sin,cos,max,min,PI,atan2}=Math,tau=2*PI;
 const open=min(1,max(0,gate)),end=(W-lx)/diam,w=max(.008,.60/diam);
 const corner=.55*PI/2,last=end-.55+corner+.08;
 const color=(v,...stops)=>{for(const [p,c] of stops)v.addColorStop(p,c);return v};
 const line=(p,ink,r)=>{g.strokeStyle=ink;g.lineWidth=r;g.stroke(p)};
 const fill=(p,ink)=>{g.fillStyle=ink;g.fill(p)};
 const center=x=>.047*(1-cos(1.88*(x-.55)))-.018*(1-cos(3.18*(x-.55)));
 // s is the distance along the outside of the cap, starting at its pole.
 // Returning a tangent lets the nuclei follow both the rounded tip and shaft.
 function pt(s,side,d=0){
  const a=min(PI/2,s/.55);
  if(s<corner)return [.55-(.55+d)*cos(a),side*(.5+d)*sin(a),side*(PI/2-a)];
  const x=s-corner+.55,q=x-.55;
  const y=center(x)+side*(.50+.022*(cos(3.5*q)-1)+.006*(cos(8*q)-1));
  const slope=.047*1.88*sin(1.88*q)-.018*3.18*sin(3.18*q)-side*(.077*sin(3.5*q)+.048*sin(8*q));
  const tilt=atan2(slope,1);
  return [x-d*side*sin(tilt),y+d*side*cos(tilt),tilt]
 }
 function trace(p,s0,s1,side,offset,move=false){
  const steps=max(6,Math.ceil(Math.abs(s1-s0)*27));
  for(let i=0;i<=steps;i++){
   const a=i/steps,[x,y]=pt(s0+(s1-s0)*a,side,typeof offset==='function'?offset(a):offset);
   if(i===0&&move)p.moveTo(x,y);else p.lineTo(x,y)
  }
 }
 const start=side=>(side===1?-.110:-.029)*(1-open)+.444*open;
 g.save();g.translate(lx,ly);g.scale(diam,diam);g.lineJoin=g.lineCap='round';
 // Short branching anchoring filaments attach at the outer faces.
 for(const side of [-1,1]){
  for(let s=.515+(side+1)*.04,j=0;s<last;s+=.635+.102*cos(j*2.18),j++){
   const [x,y,a]=pt(s,side,.025);
   g.save();g.translate(x,y);g.rotate(a);g.scale(1,side);
   const reach=.20+.065*sin(7.15*s+side),lean=.13*cos(s*5.65+side);
   for(let k=-1;k<=1;k++){
    const p=new Path2D(),tx=lean+k*.092,ty=reach*(k?.87:1.19);
    p.moveTo(.008*k,0);
    p.bezierCurveTo(.04*k,ty*.4,tx*.47+.055,ty*.68,tx,ty);
    line(p,color(g.createLinearGradient(0,0,0,ty),[0,'#5287abb9'],[.55,'#92a7be7b'],[1,'#b896b000']),w*(k?.87:1.14))
   }
   g.restore()
  }
 }
 const body=new Path2D();
 trace(body,last,max(0,start(-1)),-1,0,true);
 trace(body,max(0,start(1)),last,1,0);body.closePath();
 g.save();g.clip(body);
 const liquid=color(g.createLinearGradient(0,-.51,0,.59),[0,'#78bee8'],[.18,'#abdef9'],[.52,'#e8f9ff'],[.84,'#bfe6fd'],[1,'#86ccf2']);
 fill(body,liquid);
 fill(body,color(g.createRadialGradient(.56,0,.15,.56,0,.6),[0,'#e9faff00'],[.70,'#68b6e900'],[1,'#68b6e929']));
 if(open>.001){
  fill(body,color(g.createLinearGradient(.15*open,0,.59,0),[0,'rgba(255,236,226,'+(.84*open)+')'],[1,'#ffece200']))
 }
 // Flow lines and sparse moving highlights, with no red cells in this lumen.
 for(let j=0;j<4;j++){
  const p=new Path2D(),y=(j-1.5)*.207;
  for(let x=.19;x<end+.16;x+=.07){
   const f=y+center(x)+.026*sin(x*3.1-.51*t+j);
   if(x===.19)p.moveTo(x,f);else p.lineTo(x,f)
  }
  line(p,color(g.createLinearGradient(.19,0,.87,0),[0,'#ffffff00'],[1,'#ffffff64']),.015)
 }
 for(let j=0;j<Math.ceil(end*4);j++){
  const x=((t*(.218+.055*cos(j*31))+j*1.273721)%end);
  const y=.32*sin(j*3.82)+center(x)+.038*sin(t*1.5+j);
  const p=new Path2D(),r=.015+.007*cos(j*6.67);
  p.ellipse(x,y,r*(j%3===1?2.6:1.2),r,0,0,tau);
  fill(p,j%3===0?'#438fbd67':'#ffffffdc')
 }
 g.restore();
 // Endothelial flaps narrow to translucent overlapping, mobile edges.
 function leaf(s0,s1,side,k){
  const main=new Path2D(),glint=new Path2D(),shade=new Path2D();
  const thick=u=>(.135+.016*cos(k*2.8))*(.057+.943*Math.pow(max(0,sin(PI*u)),.81));
  const curve=u=>-.023*cos(PI*u)+.009*sin(u*tau+k*4);
  const outer=u=>curve(u)+thick(u)*.47;
  const inner=u=>curve(u)-thick(u)*.53;
  trace(main,s0,s1,side,outer,true);
  trace(main,s1,s0,side,u=>inner(1-u));main.closePath();
  const [x,y,a]=pt(s0+(s1-s0)*(.47+.029*cos(k*3.54+side)),side);
  const dx=side*sin(a)*.077,dy=-side*cos(a)*.077;
  const paint=color(g.createLinearGradient(x-dx,y-dy,x+dx,y+dy),[0,'#7abfe8'],[.21,'#d2f0ff'],[.51,'#caeaff'],[.84,'#9dd1f3'],[1,'#70afd9']);
  fill(main,paint);line(main,'#4a94c4',w);
  trace(glint,s0,s1,side,u=>curve(u)+thick(u)*.24,true);line(glint,'#f5fdffb0',w*1.85);
  trace(shade,s0,s1,side,u=>curve(u)-thick(u)*.34,true);line(shade,'#468db764',w);
  g.save();g.clip(main);g.translate(x,y);g.rotate(a);
  const p=new Path2D(),r=min(.111,(s1-s0)*.167);
  p.ellipse(0,0,r,.043,0,0,tau);
  fill(p,color(g.createRadialGradient(-.03,-.02,0,0,.01,r),[0,'#d6b9f8'],[.41,'#ba9dda'],[1,'#956ec2']));
  line(p,'#7f6fae',w*.85);
  g.beginPath();g.ellipse(-.016,-.018,r*.48,.007,-.04,0,tau);g.fillStyle='#fff1ffb8';g.fill();
  g.restore()
 }
 for(const side of [1,-1]){
  let s=start(side),k=0;
  while(s<last){
   const b=k===0?1.02+.093*side:s+.982+.10*sin(k*12.67+side*1.7);
   leaf(s,b,side,k);
   s=b-.097;k++
  }
 }
 // Direction to the draining node.
 const arrow=new Path2D(),ax=end-.19+.041*sin(t*2.19),ay=center(ax-.25);
 arrow.moveTo(ax-.52,ay);arrow.lineTo(ax,ay);
 arrow.moveTo(ax-.147,ay-.109);arrow.lineTo(ax,ay);arrow.lineTo(ax-.147,ay+.109);
 line(arrow,'#ffffffda',max(.074,w*4));line(arrow,'#267cabdb',max(.037,w*2.45));
 g.restore()
}

// A short bacterial peptide. Its line follows a different contour for each
// example. Colour traces the source protein, not an intact surface projection.
function bacterialPeptide(g,strain,small=false){
 const b=strain==='B';
 const path=new Path2D();
 for(let i=-3;i<=3;i++){
  const x=.092*i, y=(b?[0,-1,-1,0,1,1,0]:[0,0,-1,-2,-1,0,0])[i+3]*.047;
  if(i===-3)path.moveTo(x,y);else path.lineTo(x,y)
 }
 g.lineCap=g.lineJoin='round';
 for(const [color,width] of [['#fff9ed',.36],['#933808',.268],['#ff9a16',.174]]){
  g.strokeStyle=color;g.lineWidth=width*(small?1.2:1);g.stroke(path)
 }
 if(!small){
  for(let i=-3;i<=3;i++){
   const x=.092*i,y=(b?[0,-1,-1,0,1,1,0]:[0,0,-1,-2,-1,0,0])[i+3]*.047;
   disk(g,x-.009,y-.027,.036,'#ffec9a')
  }
 }
}
// Each orange peptide sits in a blue MHC II holder fixed to a dendrite tip.
// Called in the cell's local (rotated) coordinate system, before unit scaling.
function drawAntigens(g,x,y,size,t,c,strain,age=25,follow){
 if(!(size>0))return;
 const {sin,cos,min,max,abs,PI}=Math;
 const S=min(47,max(8,size*.112));
 const stroke=(p,color,width)=>{g.strokeStyle=color;g.lineWidth=width;g.stroke(p)};
 function marker(px,py,a,leading=false){
  // Follow a loaded complex from the processing compartment to the membrane.
  const load=sm(18.72,20.6,age),move=sm(20.8,24.05,age);
  let X=x+px*size,Y=y+py*size;
  if(leading){
   const ix=c.inside[0]*size,iy=c.inside[1]*size;
   const bend=move*(1-move);
   X=mix(ix,X,move)+bend*size*.11;
   Y=mix(iy+S*.57,Y,move)-bend*size*.112;
   a*=move;
   if(follow)follow(X+S*.57*sin(a),Y-S*.57*cos(a))
  }
  g.save();g.translate(X,Y);g.rotate(a);g.scale(S,S);
  g.globalAlpha*=leading?sm(17.1,18.68,age):sm(23.1,24.4,age);
  g.save();g.globalAlpha*=load;
  g.translate(0,(1-load)*.32);
  g.lineJoin=g.lineCap='round';
  const chain=new Path2D();
  chain.moveTo(-.057,.079);chain.lineTo(-.057,-.221);chain.quadraticCurveTo(-.34,-.24,-.37,-.541);
  chain.moveTo(.057,.079);chain.lineTo(.057,-.221);chain.quadraticCurveTo(.34,-.24,.37,-.541);
  stroke(chain,'#ffffffdf',.254);stroke(chain,'#204884',.164);stroke(chain,'#78bdef',.062);
  g.restore();
  g.translate(0,-.57);bacterialPeptide(g,strain,S<19);
  g.restore()
 }
 if(!c||!c.branches||!c.f){
  for(const a of [.64,2.19,3.72,5.08])marker(.42*sin(a),-.42*cos(a),a);
  return
 }
 const {N,mid,f,gsize}=c;
 const at=(xx,yy)=>{
  const u=mid+gsize*xx,v=mid+gsize*yy;
  const i=Math.floor(u),j=Math.floor(v);
  if(i<0||i>=N-1||j<0||j>=N-1)return -1;
  const k=j*N+i,fx=u-i,fy=v-j;
  return (1-fy)*((1-fx)*f[k]+fx*f[k+1])+fy*((1-fx)*f[k+N]+fx*f[k+N+1])
 };
 // Follow the same moving curved branches and distal forks as the membrane.
 // A final subpixel root search anchors each stem on the drawn contour.
 const limb=c.force*(.37+.63*(.5+.5*sin(c.cycle+1.12)));
 const vec=(a,l,turn)=>[l*(.52*sin(a-turn*.45)+.48*sin(a+turn*.53)),-l*(.52*cos(a-turn*.45)+.48*cos(a+turn*.53))];
 for(const j of [0,2,4,6]){
  const b=c.branches[j],q=t*b.w+b.phase,side=j===2||j===6?-1:1;
  const root=b.angle+.086*sin(q*.89)+.046*sin(q*1.36+j);
  const bend=b.bend+.34*cos(q*.77)+.15*sin(q*1.43);
  const l=b.length+.049*sin(q)+.027*sin(q*1.44+j)+.077*limb*cos(root-c.axis);
  const [u,v]=vec(root,l-.133,bend),xx=.133*sin(root)+u,yy=-.133*cos(root)+v;
  const ph=q*(side===1?1.27:.88)+side*(1.6+j*.41);
  const angle=root+side*(.47+.21*sin(ph)+.095*cos(q*.78))+.46*bend;
  const ext=(b.fork+.045*sin(ph*.95)+.013*cos(q*1.33))*(side>0?b.skew:1);
  const [dx,dy]=vec(angle,min(.552-Math.hypot(xx,yy),max(.043,ext)),.48*sin(ph*.8+side));
  let px=xx+dx,py=yy+dy;
  const a=angle+.2544*sin(ph*.8+side),ax=sin(a),ay=-cos(a);
  let left=0,right=.013;
  // In a partially closed phagocytic cup the nearest matching tip can be
  // slightly nearer the centre than the unloaded branch tip.
  while(left>-.19&&at(px+ax*left,py+ay*left)<0)left-=.005;
  if(left<=-.19)continue;
  while(right<.13&&at(px+ax*right,py+ay*right)>0)right+=.009;
  for(let k=0;k<8;k++){
   const d=(left+right)/2;
   if(at(px+ax*d,py+ay*d)<0)right=d;else left=d
  }
  marker(px+ax*left,py+ay*left,a,j===0)
 }
}

;
// An enlarged, schematic peptide–MHC / T-cell receptor contact in a lymph node.
// x,y,w,h are CSS pixels. The caller supplies the same DC that travelled here.
function drawPresentation(g,x,y,w,h,t,drawDC,strain='A'){
 if(!(w>0&&h>0))return;
 const u=Math.min(h/100,w/192), tau=2*Math.PI;
 const smooth=(a,b,r)=>{const z=Math.max(0,Math.min(1,(r-a)/(b-a)));return z*z*(3-2*z)};
 const approach=smooth(0,1.6,t), touch=smooth(1.4,1.75,t);
 const stride=1-approach, drift=.55*Math.sin(t*1.82), pulse=.5+.5*Math.sin((t-1.45)*4.1);
 const sx=x+w*.5+(.65*Math.sin(1.2*t)-5*stride)*u,sy=y+h*.426+drift*u;
 const unitLine=Math.max(.52,.73/u);
 const font=Math.max(9,Math.min(24,12.3*u,w/24));
 const dx=sx-47*u,dy=sy+.49*u*Math.sin(t*2.13);
 const tx=sx+(44.5+21*stride)*u,ty=sy+stride*3.6*u;
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.lineCap='round';g.lineJoin='round';
 const shade=(gr,...colors)=>{for(const [at,col] of colors)gr.addColorStop(at,col);return gr};
 function halo(xc,yc,r,a,b){
  g.beginPath();g.arc(xc,yc,r,0,tau);
  g.fillStyle=shade(g.createRadialGradient(xc,yc,0,xc,yc,r),[0,a],[1,b]);g.fill();
 }
 function paint(fill,stroke,line=unitLine){
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=line;g.stroke()}
 }
 g.save();g.translate(sx,sy);g.scale(u,u);
 // The long green process ends under the peptide-bearing MHC molecule.
 g.beginPath();
 g.moveTo(-41,-6.2);g.bezierCurveTo(-29,-6.5,-24,-2.1,-17,-5.6);
 g.bezierCurveTo(-10.4,-8.6,-10.4,8.6,-17,5.6);
 g.bezierCurveTo(-24,2.1,-29,6.5,-41,6.2);g.closePath();
 paint(shade(g.createLinearGradient(0,-6,0,6),[0,'#62c288'],[.26,'#aaedbd'],[.65,'#93e4a9'],[1,'#60bc84']),'#388e61',unitLine*.88);
 g.restore();
 g.save();drawDC(dx,dy,73.5*u);g.restore();
 // The T lymphocyte has a nearly circular nucleus and a narrow cytoplasmic rim.
 g.save();g.translate(tx,ty);g.scale(u,u);
 const radius=31.15;
 function contour(r,nucleus){
  g.beginPath();
  for(let i=0;i<=96;i++){
   const a=tau*i/96;
   const swell=nucleus?.52*Math.cos(a*3+t*.58)+.31*Math.sin(5*a+1.8):
      .52*Math.cos(3*a+t*.83)+.31*Math.sin(6*a-t*1.37)+.16*Math.sin(12*a+t*1.68);
   const rad=r+swell;
   let px=rad*Math.cos(a),py=rad*Math.sin(a);
   if(!nucleus&&px< -26)px+=(Math.max(-30.7,px)-px)*touch;
   if(i)g.lineTo(px,py);else g.moveTo(px,py)
  }
  g.closePath();
 }
 contour(radius,false);
 paint(shade(g.createRadialGradient(-8,-10,2,0,0,32.5),[0,'#f2f8ff'],[.55,'#dceeff'],[.87,'#bed7fc'],[.97,'#8eb5ed'],[1,'#7795e2']),'#5a70af',unitLine*1.12);
 g.save();g.clip();
 g.lineWidth=1.8;g.strokeStyle='#fcffff94';g.stroke();
 g.restore();
 g.save();g.translate(1.4+.38*Math.sin(t*1.08),-.56+.31*Math.cos(t*.97));
 contour(23.45,true);
 paint(shade(g.createRadialGradient(-8,-10,1,0,0,25),[0,'#d4a5ed'],[.36,'#b282d3'],[.86,'#905db6'],[1,'#77509e']),'#8053a4',unitLine*.7);
 g.clip();
 // Fixed chromatin texture moves with this single nucleus.
 for(let j=0;j<94;j++){
  const a=j*2.39996,r=23.5*Math.sqrt((j+.5)/94);
  const px=r*Math.cos(a)+1.35*Math.cos(3*j),py=r*Math.sin(a)+1.51*Math.sin(5*j);
  g.beginPath();g.ellipse(px,py,1.45+.66*Math.cos(2*j),1.86+1.2*Math.sin(7*j),a,0,tau);
  paint(j%3?'#682c8e13':'#f7e1fc23');
 }
 halo(-8,-10,16,'#ecc4f847','#f8ecff00');
 g.restore();g.restore();
 g.save();g.translate(sx,sy);g.scale(u,u);
 if(touch>0){
  g.save();g.globalAlpha*=touch*(.63+.32*pulse);
  halo(0,0,22+3*pulse,'#ffe783ee','#fff1a900');g.restore()
 }
 // Paired TCR chains on the approaching cell.
 g.save();g.translate(21*stride,3.6*stride);
 for(const side of [-1,1]){
  g.save();g.scale(1,side);
  g.beginPath();g.moveTo(15.3,2.6);g.lineTo(11,2.7);paint(null,'#604791',1.93);
  g.beginPath();g.moveTo(11.2,1.13);
  g.bezierCurveTo(14,2.11,13.1,5.12,10.51,5.1);
  g.bezierCurveTo(8.28,5.3,5.95,6.14,3.1,5.1);
  g.quadraticCurveTo(.26,3.98,2.31,2.0);
  g.quadraticCurveTo(5.7,-.21,11.2,1.13);g.closePath();
  paint(shade(g.createLinearGradient(0,0,0,5.68),[0,'#decbff'],[.55,'#9d84e4'],[1,'#7d57b9']),'#543695',unitLine);
  g.restore()
 }
 g.restore();
 // Two membrane-anchored MHC subunits frame the exposed peptide.
 for(const side of [-1,1]){
  g.save();g.scale(1,side);
  g.beginPath();g.moveTo(-14.86,2.32);g.lineTo(-9.6,2.57);paint(null,'#204884',2.26);
  g.beginPath();g.moveTo(-10.58,.67);
  g.bezierCurveTo(-13.62,1.92,-11.92,5.79,-9.39,5.36);
  g.quadraticCurveTo(-6.89,4.91,-4.43,7.08);
  g.bezierCurveTo(-2.86,8.62,.55,6.86,-1.58,4.26);
  g.quadraticCurveTo(-4.1,-.48,-10.58,.67);g.closePath();
  paint(shade(g.createLinearGradient(0,0,0,7.24),[0,'#bfe9ff'],[.55,'#78bdef'],[1,'#4782ca']),'#204884',unitLine);
  g.restore()
 }
 g.save();g.rotate(Math.PI/2);g.scale(14,14);
 bacterialPeptide(g,strain,u<1);g.restore();
 g.restore();
 // Label the peptide without disturbing the small contact patch.
 const ay=sy-30.5*u;
 g.beginPath();g.moveTo(sx,ay+font*.71);g.lineTo(sx,sy-9.2*u);
 paint(null,'#994305',Math.max(1,u*.74));
 function label(str,cx,cy,col){
  g.font='700 '+font+'px "Hiragino Sans","Yu Gothic",Meiryo,"Noto Sans CJK JP",sans-serif';
  g.textAlign='center';g.textBaseline='middle';
  g.lineWidth=Math.max(2,2.32*u);g.strokeStyle='#fffdffdc';g.strokeText(str,cx,cy);
  g.fillStyle=col;g.fillText(str,cx,cy)
 }
 const wide=w>=302;
 label(wide?'細菌'+strain+'由来の抗原の断片':'細菌'+strain+'の断片',sx,ay,'#934204');
 if(wide){
  g.beginPath();g.moveTo(sx-6*u,sy+8*u);g.lineTo(sx-6*u,sy+23*u);
  paint(null,'#215597',Math.max(1,u*.74));
  label('MHCクラスⅡ',sx-6*u,sy+28*u,'#215597')
 }
 const baseline=y+h-font*.77;
 label('樹状細胞',dx,baseline,'#1f704b');
 label(wide?'ヘルパーT細胞（活性化前）':'ヘルパーT細胞',x+w*.727,baseline,'#3f5198');
 g.restore()
}

;
// Condensation of each segmented nucleus and shrinkage of the same cell.
// Distances below are expressed in thousandths of the original diameter.
const neutrophilRemains=(()=>{
 const {PI,sin,cos,abs,sqrt,min,max,round}=Math, tau=PI*2;
 const smooth=(a,b,t)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
 const blend=(a,b,t)=>a+(b-a)*t;
 const rgb=(a,b,t)=>'rgb('+a.map((c,k)=>round(blend(c,b[k],t))).join(',')+')';
 const gradient=(g,...colors)=>{for(const [u,col] of colors)g.addColorStop(u,col);return g};
 const random=(seed)=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function oval(g,x,y,w,h,col,a=0){
  g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fillStyle=col;g.fill()
 }
 function outline(g,p,color,width){
  g.strokeStyle=color;g.lineWidth=width;g.stroke(p)
 }
 // Smooth closed contour through the midpoints of adjoining segments.
 function contour(w,h,n,at){
  const p=new Path2D();
  let px,py;
  for(let j=-1;j<=n;j++){
   const theta=j*tau/n,r=at(theta),x=w*r*cos(theta),y=h*r*sin(theta);
   if(j===0)p.moveTo((px+x)*.5,(py+y)*.5);
   if(j>0)p.quadraticCurveTo(px,py,(px+x)*.5,(py+y)*.5);
   px=x;py=y;
  }
  p.closePath();return p
 }
 // Centres and major axis directions corresponding to the ten live variants.
 const lobes=[
  [[-199,-116,143,1.83],[-67,193,156,.21],[193,29,131,-1.45]],
  [[-188,-139,118,1.30],[-210,43,104,1.24],[0,207,147,-.27],[197,55,149,-1.54]],
  [[-206,27,138,1.19],[86,174,153,-.59],[195,-93,141,1.24]],
  [[-219,-42,112,1.77],[-152,139,111,-.17],[47,210,113,-.6],[201,-14,160,1.61]],
  [[-195,-64,180,1.6],[126,136,181,-.65]],
  [[-194,-148,86,-.67],[-220,30,95,1.48],[-72,204,102,.58],[154,147,101,-.64],[200,-76,118,1.18]],
  [[-208,-37,156,1.80],[-1,209,145,.20],[191,42,135,-1.38]],
  [[-220,-124,100,1.76],[-184,75,106,.45],[-5,202,125,-.44],[205,32,140,-1.38]],
  [[-201,18,141,1.62],[53,192,150,-.03],[201,-57,146,1.42]],
  [[-201,-135,91,1.41],[-209,74,109,1.11],[-41,216,95,-.31],[147,159,107,-.64],[208,-77,131,1.34]]
 ];
 function chromatin(g,x,y,w,h,dir,phase,shrink,small){
  g.save();g.translate(x,y);g.rotate(dir);
  const p=contour(w,h,small?12:24,a=>1+.068*sin(3*a+phase)+.058*sin(5*a-phase)+.036*cos(7*a+phase));
  g.fillStyle=gradient(g.createRadialGradient(-.29*w,-.37*h,1,0,0,max(w,h)),
   [0,rgb([191,111,193],[134,91,148],shrink)],
   [.63,rgb([154,79,168],[104,64,122],shrink)],
   [1,rgb([121,55,139],[87,51,99],shrink)]);
  g.fill(p);outline(g,p,'#6d366c85',small?6:3);
  if(!small){
   const rnd=random(684+round(phase*100));
   g.clip(p);
   for(let i=0;i<26;i++){
    const r=.08+.19*rnd();
    oval(g,(1.91*rnd()-.96)*w,(1.88*rnd()-.92)*h,w*r,h*r*(.6+.45*rnd()),i%3?'#45094e18':'#f6c5f320',rnd()*3)
   }
   outline(g,p,'#672e6e40',10);
  }
  g.restore()
 }
 function dying(g,q,x,y,size,p,mini=false){
  if(!(size>0&&p>0))return;
  const v=((q.variant|0)%10+10)%10, rot=q.rot||0,phi=1.725*v;
  const death=smooth(.06,.96,p),condense=smooth(.09,.65,p),breaks=smooth(.25,.66,p);
  const small=mini||size<64,alpha=smooth(0,.37,p);
  const r=blend(437,249,death),k=size*.001;
  g.save();g.translate(x,y);g.rotate(rot);g.scale(k,k);
  g.globalAlpha*=alpha;
  const a0=g.globalAlpha;
  const edge=rgb([179,87,148],[145,112,126],death);
  const base=rgb([247,203,232],[225,207,196],death);
  const high=rgb([255,235,251],[255,248,226],death);
  const light=rgb([255,217,231],[247,233,212],death);
  // Blebs form asynchronously, while the cell rounds up and loses volume.
  const peaks=6+v%3,bulge=smooth(.06,.51,p)*(1-.77*smooth(.66,1,p));
  const wave=death*6.4+phi;
  const membrane=contour(r,r,small?54:156,a=>{
   const pleat=(a+.059*sin(4*a+phi))*peaks+phi;
   const dist=1-.074*bulge;
   const theta=(pleat-round(pleat/tau)*tau)/peaks;
   const bumps=.185+.065*sin(3*a+wave)+.053*cos(2*a-wave);
   const tip=dist*cos(theta)+sqrt(max(0,(bumps*bulge)**2-(dist*sin(theta))**2));
   const surface=1+.025*sin(3*a+phi)+.026*cos(5*a+wave)+.014*cos(8*a+phi);
   const soft=max(0,.052-abs(tip-surface));
   const raised=max(tip,surface)+soft*soft/.208;
   return blend(surface,raised,smooth(0,.42,bulge))
  });
  const l=-.28*rot;
  g.fillStyle=gradient(g.createRadialGradient(-r*.28,-r*.32,1,0,0,r*1.08),
   [0,high],[.65,light],[.86,base],[1,rgb([234,163,206],[207,179,181],death)]);
  g.fill(membrane);outline(g,membrane,edge,max(4,760/size));
  g.save();g.clip(membrane);outline(g,membrane,'#fff7f1ab',r*.087);
  if(!mini)for(let i=0;i<peaks;i++){
   const angle=(tau*i-phi)/peaks;
   const a=angle-.055*sin(4*angle+phi);
   const dist=r*(.976+.038*bulge);
   const rr=r*(.105+.032*sin(3*a+wave))*bulge;
   if(rr<2)continue;
   const cx=cos(a)*dist,cy=sin(a)*dist;
   oval(g,cx,cy,rr*1.2,rr,'#fffcf340',a);
   oval(g,cx-rr*.23,cy-rr*.32,rr*.48,rr*.27,'#fff9f4a6',a+l);
  }
  if(!small){
   const rnd=random(7723+v);
   for(let i=0;i<32;i++){
    const a=rnd()*tau,rr=r*(.56+.418*rnd()),rad=r*(.009+.025*rnd());
    oval(g,rr*cos(a),rr*sin(a),rad,rad,i%3?'#b0637d23':'#fffbf787')
   }
  }
  g.restore();
  const pieces=lobes[v].map(([u,w,len,ang],i)=>{
   const theta=phi+i*2.14,hr=blend(81,46+10*cos(theta*1.2),condense);
   const cx=u*(1-.53*condense)+19*sin(theta)*breaks;
   const cy=w*(1-.53*condense)+13*cos(theta)*breaks;
   return [cx,cy,blend(len,66+14*sin(theta*1.23),condense),hr,ang+.36*breaks*sin(theta),theta]
  });
  if(breaks<1){
   g.lineCap='round';g.lineWidth=29*(1-breaks);g.strokeStyle='#9857ab';
   g.globalAlpha=a0*(1-breaks);
   for(let i=1;i<pieces.length;i++){
    const a=pieces[i-1],b=pieces[i];
    const factor=pieces.length===2?1.36:.72;
    g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo((a[0]+b[0])*factor+((pieces.length===2)?-44:0),(a[1]+b[1])*factor+((pieces.length===2)?118:0),b[0],b[1]);g.stroke()
   }
   g.globalAlpha=a0
  }
  for(const [u,w,rx,ry,ang,theta] of pieces)chromatin(g,u,w,rx,ry,ang,theta,condense,small);
  // A few buds of compacted chromatin separate as the filaments fragment.
  const n=pieces.length<4?2:1;
  for(let i=0;i<n;i++){
   const [u,w]=pieces[i?pieces.length-1:0],z=smooth(.37+.1*i,.83+.1*i,p);
   if(!z)continue;
   chromatin(g,blend(u,i?46:-26,z),blend(w,i?-78:-141,z),z*37,z*31,phi+i,phi+1,z,small)
  }
  g.restore()
 }
 function pus(g,x,y,size,amount,t){
  if(!(size>0&&amount>0))return;
  const growth=min(1,max(0,(amount-1)/9));
  const width=411+228*sqrt(growth),height=204+6*growth;
  const phase=.62*(t||0),k=size/1000;
  g.save();g.translate(x,y);g.scale(k,k);
  g.globalAlpha*=smooth(0,.82,amount);
  const a0=g.globalAlpha;
  const pool=contour(width,height,62,a=>1+.055*sin(5*a-.7)+.057*sin(8*a-.6)+.045*cos(11*a)+.023*sin(14*a+.75)+.012*sin(6*a+phase));
  g.fillStyle=gradient(g.createLinearGradient(0,-height,0,height),[0,'#fff5d4'],[.20,'#fff2bb'],[.58,'#f8dfa1'],[1,'#e9c580']);
  g.fill(pool);outline(g,pool,'#bb8c4d',max(5,930/size));g.save();g.clip(pool);
  outline(g,pool,'#fff9d4d0',23);
  const rnd=random(15611);
  for(let j=0;j<(size<98?25:45);j++){
   const u=rnd()*2-1,w=rnd()*2-1,rx=rnd()*13+5;
   oval(g,u*width,w*height,rx,rx*.85,j%3===0?'#be904c68':'#fff9d3ad',j)
  }
  // Broken nuclear material lies in an irregular cream-coloured exudate.
  const groups=[[-.44,-.14,80],[-.28,.55,47],[.51,.16,67],[.16,-.54,50],[-.75,.12,40],[.72,-.44,40],[.13,.46,61],[-.12,-.64,35]];
  for(let i=0;i<groups.length;i++){
   const [u,w,r]=groups[i];
   g.globalAlpha=a0*(.27+.47*smooth(-.2,1,amount-i*.71));
   for(let j=0;j<3;j++){
    const a=i+j*tau/3;
    const z=r*(.3+.18*rnd());
    chromatin(g,u*width+cos(a)*r*.63,w*height+sin(a)*r*.67,z,.81*z,j,i,.67,true)
   }
  }
  // Intact shrunken cells remain distinguishable as the volume increases.
  const remains=[[.02,.02,500,3],[-.53,.0,438,2],[.52,-.1,406,6],[.31,.52,318,1],[-.26,-.55,312,5],[-.74,.18,261,7],[.73,.21,257,4]];
  for(let i=0;i<remains.length;i++){
   const [u,w,s,v]=remains[i],opacity=smooth(.01,.94,amount-i);
   if(!opacity)break;
   g.globalAlpha=a0*opacity*(.95-i*.037);
   dying(g,{variant:v,rot:i*1.82+.61},u*width,w*height,s,1,true)
  }
  g.globalAlpha=a0;
  g.fillStyle=gradient(g.createLinearGradient(0,-height,0,height),[0,'#fffde446'],[.48,'#fffce000'],[1,'#f2c76765']);
  g.fill(pool);
  g.restore();g.restore()
 }
 return {dying,pus};
})();
function drawDying(g,q,x,y,size,progress){neutrophilRemains.dying(g,q,x,y,size,progress)}
function drawPus(g,x,y,size,amount,t){neutrophilRemains.pus(g,x,y,size,amount,t)}

;
// Keratinized epidermis. Dimensions are given in CSS pixels, with the two
// margins of the wound at W/2 ± gap/2. No animation state is retained here.
function drawSkin(g,W,top,bottom,gap){
 const h=bottom-top;
 if(!(h>0 && W>0 && gap<W))return;
 const half=W/(2*h),cut=Math.max(0,gap||0)/(2*h);
 const tear=1-Math.exp(-cut*5.8),edge=tear*Math.min(.040,2.4/h);
 const line=Math.max(.012,.64/h);
 const randFor=(j)=>{
  let n=Math.imul(j+27513,8101391)>>>0;
  return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
 };
 function stops(gradient,colors){
  for(const [at,c] of colors)gradient.addColorStop(at,c);
  return gradient;
 }
 const stroke=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(p)};
 const fill=(p,c)=>{g.fillStyle=c;g.fill(p)};
 const wave=x=>.013*Math.sin(x*3.5)+.010*Math.sin(1.4*x-.5)+.005*Math.sin(6*x+1.15);
 const corn=(x,row)=>.14*row+(wave(x)+.006*Math.sin(row*1.42+x*4.53))*
   Math.min(1,Math.max(0,(Math.abs(x)-1.36)*1.7));
 const base=x=>.986+.011*Math.sin(x*3.2+1)+.009*Math.cos(x*5.21);
 // Retraction fades smoothly with distance. The first two cells give way,
 // while the rest of the tissue holds its position.
 const displace=x=>x<0?x+cut:x+cut*Math.exp(-.52*x);
 function nucleus(x,y,w,a,r){
  g.save();g.translate(x,y);g.rotate(a);g.scale(w,.089+.018*r());
  const p=new Path2D();p.arc(0,0,1,0,Math.PI*2);
  fill(p,stops(g.createRadialGradient(-.38,-.44,.02,0,0,1.14),
   [[0,'#efc1d8'],[.4,'#dea5c5'],[.85,'#c888ad'],[1,'#b8739d']]));
  g.clip(p);stroke(p,'rgba(155,75,126,.38)',.12);
  for(let j=0;j<(h<60?7:19);j++){
   g.fillStyle=j%2?'rgba(255,211,227,.24)':'rgba(137,64,110,.075)';
   g.beginPath();g.ellipse(2*r()-1,2*r()-1,.07+r()*.08,.12+r()*.06,0,0,Math.PI*2);g.fill();
  }
  g.beginPath();g.arc(0,0,.84,3.36,4.87);
  g.strokeStyle='rgba(255,238,241,.56)';g.lineWidth=.078;g.stroke();
  g.restore();
 }
 function livingLayer(s){
  // Adjacent cells share the same tilted boundaries and rounded junctions.
  const r=randFor(71*s),edges=[];
  for(let d=0;;d+=.84+r()*.23){
   const x=displace(d),lean=d?(r()-.5)*.118:0;
   edges.push({x,a:x-lean,b:x+lean,t:corn(s*d,3)-.012,m:base(s*d),k:.088+r()*.023});
   if(d>=half+.25)break;
  }
  for(let i=1;i<edges.length;i++){
   const L=edges[i-1],R=edges[i],k=L.k,l=R.k;
   const x0=L.a+k,x1=R.a-l,y0=L.t,y1=R.t;
   const width=R.x-L.x,cx=L.x+width*.5,cy=(L.m+R.m+L.t+R.t)/4;
   const p=new Path2D();
   p.moveTo(x0,y0);p.bezierCurveTo(x0+.17*width,y0-.02,x1-.22*width,y1-.015,x1,y1);
   p.bezierCurveTo(R.a-.025,y1,R.a,y1+.025,R.a,y1+l);
   p.lineTo(R.b,R.m-l);
   p.quadraticCurveTo(R.b,R.m,R.b-l,R.m);
   p.bezierCurveTo(R.b-l-.17*width,R.m+.024,L.b+k+.25*width,L.m+.018,L.b+k,L.m);
   p.quadraticCurveTo(L.b,L.m,L.b,L.m-k);
   p.lineTo(L.a,L.t+k);p.quadraticCurveTo(L.a,L.t,x0,y0);p.closePath();
   const blush=stops(g.createLinearGradient(cx-.03,cy-.3,cx+.03,cy+.32),
     [[0,'#ecaba9'],[.12,'#ffddd3'],[.37,r()<.5?'#ffd8d0':'#ffd2c9'],[.74,'#f9c2bc'],[.96,'#f0adaa'],[1,'#e9a3a3']]);
   g.save();fill(p,blush);stroke(p,'#d6878b',line*1.1);g.clip(p);
   stroke(p,'rgba(182,77,94,.075)',.109);stroke(p,'#fff2e7b5',.057);stroke(p,'#de8b8da5',line*1.6);
   for(let j=0;j<(h<60?8:24);j++){
    g.fillStyle=j%2?'rgba(201,101,111,.08)':'rgba(255,255,255,.28)';
    g.beginPath();g.arc(L.x+width*r(),cy+(r()-.5)*.54,.004+r()*.009,0,2*Math.PI);g.fill();
   }
   nucleus(cx+width*(r()-.5)*.12,cy+.021+(r()-.5)*.06,Math.min(.186,width*.248)*(.88+r()*.2),(r()-.5)*.29,r);
   g.restore();
  }
 }
 // Flattened, staggered, anucleate corneocytes. Each course bridges the
 // junctions below. Its original material coordinates stay fixed on tearing.
 function surfaceLayer(s,row){
  const r=randFor(135*row+3),edges=[];
  for(let x=[-.48,-.95,-.19][row];;x+=1.09+r()*.40){
   const tilt=(r()-.5)*.22;
   edges.push({x,a:x+tilt,b:x-tilt});
   if(edges.length===2&&s<0)r();
   if(x>half+.3)break;
  }
  const surface=[['#ffedd6','#ffdbc0','#f6c2a1'],['#ffe2c6','#ffcfb2','#edac94'],['#ffdac5','#ffc6ab','#edaa94']][row];
  for(let i=1;i<edges.length;i++){
   const l=edges[i-1],u=edges[i];
   const x0=displace(l.a),x1=displace(u.a),z0=displace(l.b),z1=displace(u.b);
   const y0=corn(s*l.a,row),y1=corn(s*u.a,row),m0=corn(s*l.b,row+1),m1=corn(s*u.b,row+1);
   const k=.062, cy=(y0+y1+m0+m1)/4;
   const p=new Path2D();
   p.moveTo(x0+k,y0);
   p.bezierCurveTo(x0+.29,y0-.018,x1-.23,y1+.003,x1-k,y1);
   p.bezierCurveTo(x1+.031,y1,z1+.016,m1,z1-k,m1);
   p.bezierCurveTo(z1-.23,m1+.009,z0+.22,m0-.003,z0+k,m0);
   p.bezierCurveTo(z0-.027,m0,x0-.016,y0,x0+k,y0);
   p.closePath();
   const paint=stops(g.createLinearGradient(0,cy-.08,0,cy+.086),
    [[0,surface[2]],[.17,surface[0]],[.53,surface[1]],[1,surface[2]]]);
   fill(p,paint);stroke(p,'rgba(184,103,78,.61)',line*.93);
   const shine=new Path2D();shine.moveTo(x0+.10,y0+.019);
   shine.bezierCurveTo(x0+.23,y0+.008,x1-.34,y1+.024,x1-.12,y1+.02);
   stroke(shine,'#fff8eacd',.013);
   for(let j=0;j<(h<60?2:7);j++){
    const v=r()*.68+.16;
    g.fillStyle=j%2?'#ae593318':'#fffbef75';
    g.beginPath();g.ellipse(x0+(x1-x0)*v,cy+.045*(r()-.5),.006+r()*.015,.006,0,0,Math.PI*2);g.fill();
   }
  }
 }
 g.save();g.translate(W/2,top);g.scale(h,h);g.lineJoin='round';g.lineCap='round';
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  const rim=new Path2D();
  rim.moveTo(cut+edge,-.003);
  rim.bezierCurveTo(cut+edge*1.15,.049,cut-edge,.102,cut,.145);
  rim.lineTo(cut+edge*.81,.207);rim.lineTo(cut-edge*.53,.309);
  rim.lineTo(cut+edge*.38,.407);
  rim.bezierCurveTo(cut-edge*.96,.562,cut+edge*.79,.611,cut,.698);
  rim.bezierCurveTo(cut-edge*.65,.78,cut-edge*.62,.915,cut+edge*1.04,1);
  const clip=new Path2D(rim);
  clip.lineTo(half+.1,1.05);clip.lineTo(half+.1,-.053);clip.closePath();
  g.clip(clip);
  const inner=new Path2D();inner.rect(0,.029,half+.1,.941);
  fill(inner,stops(g.createLinearGradient(0,0,0,1),[[0,'#f5c192'],[.385,'#efab8e'],[.48,'#e5948e'],[1,'#f6b5ad']]));
  livingLayer(s);
  for(let j=2;j>=0;j--)surfaceLayer(s,j);
  if(tear>.0001){
   g.globalAlpha*=tear;
   const n=new Path2D();n.rect(cut-.1,0,.43,.986);
   fill(n,stops(g.createLinearGradient(cut,0,cut+.33,0),[[0,'#b3404b96'],[.32,'#ef635951'],[1,'#ff7f6d00']]));
   stroke(rim,'rgba(213,72,63,.40)',.107);stroke(rim,'#ffb29c',.062);
   stroke(rim,'#bc4e4f',line*2.4);
  }
  g.restore();
 }
 g.restore();
}

;
const TAU=Math.PI*2, PI=Math.PI, {sin,cos,sqrt,hypot,abs,min,max,floor}=Math;
const unit=x=>min(1,max(0,x)), mix=(a,b,p)=>a+(b-a)*p;
function sm(a,b,t){const u=unit((t-a)/(b-a));return u*u*(3-2*u)}
const grad=(g,...stops)=>{for(const [t,color] of stops)g.addColorStop(t,color);return g};
const disk=(ctx,x,y,r,color)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill()};
function noise(seed=3){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const profiles=[
 {name:'マクロファージ',ang:.555,aim:.61,contact:.449,half:.085,inside:[.122,-.094],pal:[255,240,191],shade:[48,73,86],time:.32,desc:'幅広い仮足を伸ばし、細菌を包み込みます。'},
 {name:'好中球',ang:PI/2,aim:-.045,contact:.487,half:.093,inside:[.002,-.026],pal:[253,223,239],shade:[45,66,49],time:0,desc:'紫色の部分は、細くつながった１個の分葉核です。'},
 {name:'樹状細胞',ang:.6,aim:-.68,contact:.236,half:.068,inside:[.024,-.16],pal:[201,247,226],shade:[95,53,78],time:.86,desc:'枝のような突起の間で、細菌を取り込みます。'}
];

// Shared geometry for the live macrophage, magnifier and slow-motion lesson.
// Keep the existing uptake clock so counters and cell motion stay in sync.
function macMeal(a){
 const c=profiles[0],enter=sm(12.57,16.25,a),dock=sm(15.26,17.5,a),fusion=sm(17.5,19.55,a);
 const x=c.inside[0]*enter,y=mix(-c.contact,c.inside[1],enter);
 const r=c.half*(1.2-.10*sm(13.5,16.9,a)),lr=.405*r;
 const d=r+lr-(2*lr+.001)*fusion,angle=.52;
 const lx=mix(.304,x+d*cos(angle),dock),ly=mix(.003,y+d*sin(angle),dock);
 return {x,y,r,lx,ly,lr,angle,d,enter,fusion}
}
function macNote(a){
 if(a<12.6)return 'マクロファージが仮足を伸ばし、細菌を包み込みます。';
 if(a<15.3)return '細胞膜が閉じると、細菌を包んだ袋「食胞」ができます。';
 if(a<17.5)return '分解酵素を含む青い袋「リソソーム」が、食胞に近づきます。';
 if(a<19.7)return '食胞とリソソームの膜が融合し、青色で示した分解酵素が食胞の中に広がります。';
 if(a<22.45)return 'リソソームから届いた分解酵素が、細菌を細かく分解します。';
 return '細菌が分解されました。食胞の中の小さな粒は分解された細菌の成分を表しています。'
}

function makeCellRenderer(sheet,images){
// Coordinates are in cell diameters. Positive field values denote cytoplasm.
// Moving local protrusions are joined to the cell by smooth unions. The
// nucleus is a rigid inclusion, sampled in its own material coordinates.
function prepare(c,picture){
 const id=c.kind,gsize=160,N=216,mid=N/2;
 const r=new Float32Array(N*N),idx=new Uint16Array(N*N),f=new Float32Array(N*N);
 const seed=noise(55+id*293+(c.variant||0)*7291);
 const lut=768;
 for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){
  const u=(x-mid)/gsize,v=(y-mid)/gsize;
  r[i]=sqrt(u*u+v*v);
  idx[i]=floor((Math.atan2(u,-v)/TAU+1)*lut+.5)%lut;
 }
 const pal=[
  [[255,234,171],[247,201,98],[181,130,33]],
  [[252,219,237],[239,172,213],[169,88,160]],
  [[142,226,165],[64,191,117],[14,103,62]]
 ][id];
 if(id===1){
  const tint=[[252,215,235],[244,204,236],[255,216,224],[249,220,240],[252,205,229],[247,211,233],[251,214,236],[249,208,229],[255,216,227],[247,210,235]];
  pal[0]=tint[c.variant||0];
  pal[1]=pal[0].map((v,k)=>v-[12,51,31][k]);
  pal[2]=[168,76,145];
 }
 const branches=[];
 const directions=[.61,1.42,2.19,2.92,3.72,4.44,5.08,5.69];
 for(let j=0;j<directions.length;j++){
  branches.push({angle:directions[j],phase:seed()*TAU,w:1.37+seed()*.98,
   length:.318+.049*seed(),fork:.075+.056*seed(),bend:(seed()-.5)*.38,
   thick:.024+seed()*.007,skew:.78+seed()*.42});
 }
 const lobes=id===0?11:8+((c.variant||0)*3)%5;
 const waves=Array.from({length:lobes},(_,k)=>({
  angle:TAU*(k+.5+(seed()-.5)*.39)/lobes,
  w:1.71+seed()*1.86,ph:seed()*TAU,
  reach:.065+seed()*.075,width:.054+seed()*.042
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
 if(c.kind===1){paintLobedNucleus(sample,unitPx,c.variant||0)}else{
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
  const sig=(c.id===2?.27:.38)*unit(1-3.65*((u+.135)**2+(w+.087)**2));
  const m=.029*sin(w*18+cos(u*22))+.021*cos(15*u+w*9)+.016*sin(35*w-u*27);
  const z=rand()*1.95-.975;
  let color=0xff000000;
  for(let j=0;j<3;j++){
   let val=mix(base[j],255,sig+m)+z;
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
function arm(c,x,y,a,l,w,end,turn,blend){
 const u=x+l*.52*sin(a-turn*.45),v=y-l*.52*cos(a-turn*.45);
 const tx=u+l*.48*sin(a+turn*.53),ty=v-l*.48*cos(a+turn*.53);
 sweep(c,x,y,u,v,w,(w+end)*.49,blend);
 sweep(c,u,v,tx,ty,(w+end)*.49,end,blend*.56);
 return [tx,ty]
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
  const raw=core+d+bias+individuality+strain*(mac?1:neu?.87:.38)-progress*(mac?.013:neu?.009:.003);
  const shape=max(mac?.337:neu?.373:.168,raw);
  avg+=(shape-core);
  radii[i]=shape;
 }
 const target=c.contact-.46*c.half,offset=avg/l;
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
 }else{
  for(let j=0;j<branches.length;j++){
   const b=branches[j],q=time*b.w+b.phase;
   const orient=b.angle+.086*sin(q*.89)+.046*sin(q*1.36+j);
   const a0=mix(orient,b.angle,engage*(j===0||j===7?.82:0));
   const bend=b.bend+.34*cos(q*.77)+.15*sin(q*1.43);
   const base=.133;
   const leading=cos(a0-axis);
   const reach=b.length+.049*sin(q)+.027*sin(q*1.44+j)+.077*limb*leading;
   const [x,y]=arm(c,base*sin(a0),-base*cos(a0),a0,reach-base,.049,b.thick,bend,.043);
   // Each distal fork can advance and withdraw while its neighbour bends.
   for(let side of [-1,1]){
    const phi=q*(side===1?1.27:.88)+side*(1.6+j*.41);
    let turn=side*(.47+.21*sin(phi)+.095*cos(q*.78));
    let angle=a0+turn+.46*bend;
    if(engage&&((j===0&&side<0)||(j===7&&side>0)))angle=mix(angle,a0,engage*.89);
    const ext=(b.fork+.045*sin(phi*.95)+.013*cos(q*1.33))* (side>0?b.skew:1);
    const length=min(.552-hypot(x,y),max(.043,ext));
    arm(c,x,y,angle,length,b.thick*.86,.014+.004*sin(phi),.48*sin(phi*.8+side),.019);
   }
   if(j%3===1){
    const angle=a0+.86+.21*cos(q);
    const len=.086+.043*sin(q+2);
    arm(c,x*.77,y*.77,angle,len,.022,.012,.4*sin(q),.026)
   }
  }
 }
 // On crossing the venule, the rim folds inward at the wall while
 // the leading pseudopod spreads into the tissue above it.
 if(neu&&c.waist!=null&&abs(c.waist)<.63){
  const {N,gsize,mid}=c;
  const fade=1-sm(.38,.63,abs(c.waist));
  for(let y=0;y<N;y++){
   const dist=abs((y-mid)/gsize-c.waist);
   if(dist>.31)continue;
   const indent=.078*fade*(1-sm(.015,.30,dist));
   for(let x=0;x<N;x++){
    const z=sm(.26,.43,abs(x-mid)/gsize);
    f[y*N+x]-=indent*z;
   }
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
function membrane(c,a,sz,rotation,clock){
 const px=sz>366?3:sz>157?2:1;
 let layer=c.layers[px]||(c.layers[px]=makeLayer(c,px));
 if(clock===layer.lastTime&&a===layer.lastA)return layer.buffer;
 layer.lastTime=clock;layer.lastA=a;
 surface(c,a,clock);
 depthField(c);
 const {N,f,gsize}=c;
 const {image,nuc,out,size}=layer;
 const d=layer.pixels,lut=c.lighting;
 const dim=c.id===2?.047:c.id===0?.080:.066;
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
// Both species carry the same navy pattern. The orange epitopes are different.
// Render once at high resolution for use in the wound, close-ups and lessons.
function makeRod(type){
 const pic=sheet(520,340),g=pic.getContext('2d'),rnd=noise(101);
 const isB=type==='B',edge=isB?'#60418f':'#006d78';
 g.scale(2,2);g.translate(130,85);g.lineJoin='round';g.lineCap='round';
 for(let i=0;i<28;i++){
  const a=TAU*i/28,x=cos(a)*101,y=sin(a)*48;
  g.strokeStyle=edge+'ac';g.lineWidth=2.2;g.beginPath();g.moveTo(x*.94,y*.92);g.lineTo(x*(1.075+rnd()*.058),y*(1.08+rnd()*.13));g.stroke();
 }
 function mark(x,y,angle,shared){
  g.save();g.translate(x,y);g.rotate(angle);
  g.beginPath();g.lineWidth=2.3;
  if(shared){
   g.fillStyle='#24589d';g.strokeStyle='#103768';
   g.roundRect(-5,-9,10,14,2);g.fill();g.stroke();
   g.beginPath();g.roundRect(-9.5,-21,19,16,3);
   g.fillStyle='#437dcb';g.fill();g.stroke();
   g.fillStyle='#b3e8ff';g.fillRect(-6,-18,11,3)
  }else{
   g.strokeStyle='#993e06';
   if(isB){g.arc(0,-5,13,PI,TAU);g.lineTo(13,4);g.lineTo(-13,4)}
   else{g.moveTo(-15,4);g.lineTo(0,-20);g.lineTo(15,4)}
   g.closePath();g.fillStyle=grad(g.createLinearGradient(-3,-18,4,0),[0,'#ffda62'],[1,'#ff8c0d']);g.fill();g.stroke()
  }
  g.restore()
 }
 for(const s of [-1,1]){
  for(const u of [-36,0,36])mark(u,s*47,s<0?0:PI,u===0);
  for(const a of [-.92,0,.92])mark(s*(52+47*cos(a)),47*sin(a),s*(PI/2+a),a!==0)
 }
 const p=new Path2D();p.roundRect(-99,-47,198,94,47);
 g.fillStyle=grad(g.createLinearGradient(0,-48,0,48),[0,edge],[.15,isB?'#c7aff6':'#56dbcd'],[.37,isB?'#b597ea':'#25cbbf'],[.78,isB?'#9771d8':'#02a5a4'],[1,edge]);
 g.fill(p);g.lineWidth=3.5;g.strokeStyle=edge;g.stroke(p);g.clip(p);
 g.fillStyle=grad(g.createRadialGradient(-36,-21,2,-36,-21,85),[0,'#efffffa1'],[1,'#ffffff00']);g.fill(p);
 for(let i=0;i<90;i++)disk(g,215*(rnd()-.5),105*(rnd()-.5),rnd()*4+1,i%3?edge+'42':'#ffffff40');
 g.fillStyle='#ffffffad';g.beginPath();g.ellipse(-51,-27,22,5,-.12,0,TAU);g.fill();
 return pic
}
const rods={A:makeRod('A'),B:makeRod('B')};
function bacterium(g,x,y,r,angle,strain='A'){
 g.save();g.translate(x,y);g.rotate(angle);
 g.drawImage(rods[strain]||rods.A,-r*1.3,-r*.85,2.6*r,1.7*r);g.restore()
}
function macrophageMeal(g,a,strain){
 const {x,y,r,lx,ly,lr,angle,d,enter,fusion}=macMeal(a);
 const closed=sm(12.04,12.78,a),visible=sm(12.75,14.56,a),fade=1-sm(23.18,24.34,a);
 const spin=.10*cos(a*2.45)*(1-sm(8.8,10.5,a))+.36*enter;
 g.save();g.globalAlpha*=fade;
 if(closed>0){
  g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha*=closed;
  if(a<15.45){g.rotate(-angle);g.scale(1,.56+.44*sm(12.42,15.45,a));g.rotate(angle)}
  g.beginPath();
  // Concave arcs join the two vesicles as the fusion pore expands.
  if(fusion>0&&d>r-lr){
   const k=.00001+r*.44*fusion,u=(d*d+(r+k)**2-(lr+k)**2)/(2*d);
   const v=sqrt(max(0,(r+k)**2-u*u)),alpha=Math.atan2(v,u),beta=Math.atan2(v,d-u);
   g.arc(0,0,r,alpha,TAU-alpha);
   g.arc(u,-v,k,PI-alpha,beta,true);
   g.arc(d,0,lr,beta-PI,PI-beta);
   g.arc(u,v,k,-beta,alpha-PI,true)
  }else g.arc(0,0,r,0,TAU);
  g.closePath();
  g.fillStyle=grad(g.createRadialGradient(-r*.15,0,0,0,0,r),[0,'#fff'],[.82,'#fffdf6'],[1,'#ffe2aa']);g.fill();
  if(fusion>0){
   g.save();g.clip();
   const w=lr+1.9*r*sm(17.95,20.35,a);
   g.fillStyle=grad(g.createRadialGradient(d,0,0,d,0,w),[0,'#cae3ff'],[.64,'#d6eeffbc'],[1,'#eaf8ff00']);
   g.fillRect(-r,-r,2*r+2*lr,2*r);g.restore()
  }
  g.lineWidth=.0046;g.strokeStyle=fusion?grad(g.createLinearGradient(0,0,r*1.65,0),[0,'#b5741b'],[.50,'#b5741b'],[.85,'#3263a3']):'#b5741b';g.stroke();
  g.beginPath();g.arc(0,0,r-.005,3.4-angle,4.7-angle);g.strokeStyle='#fff';g.lineWidth=.004;g.stroke();g.restore()
 }
 if(visible&&fusion===0){
  g.save();g.globalAlpha*=visible;
  disk(g,lx,ly,lr,grad(g.createRadialGradient(lx-lr*.25,ly-lr*.3,0,lx,ly,lr),[0,'#f9ffff'],[.83,'#c6e5ff'],[1,'#91b9f2']));
  g.lineWidth=.0045;g.strokeStyle='#2858a9';g.stroke();g.restore()
 }
 // Enzymes move through the open neck before any part of the rod disappears.
 const enzymes=[];
 if(visible)for(let i=0;i<5;i++){
  const initial=angle+i*TAU/5+.08*sin(3*a+i),f=sm(18.1,19.5,a),spread=sm(18.45,19.98,a);
  const bite=sm(19.86+i*.09,21.7+i*.10,a),out=sm(21.96,22.96,a);
  const theta=angle+[0,1.05,2.44,-2.49,-1.23][i]*spread+.08*sin(a*3+i)*bite;
  const dist=r*(.80-.56*bite+.40*out);
  const X=mix(lx+lr*.55*cos(initial),x+dist*cos(theta),f);
  const Y=mix(ly+lr*.55*sin(initial),y+dist*sin(theta),f);
  enzymes.push({X,Y,bite,theta})
 }
 if(a<22.26){
  g.save();
  if(a>19.86){
   g.globalAlpha*=1-sm(21.2,22.26,a);
   // Clip each bite separately, so overlapping cuts cannot reappear.
   for(const {X,Y,bite} of enzymes)if(bite){
    g.beginPath();g.rect(-1,-1,2,2);g.moveTo(X+r*.31*bite,Y);
    g.arc(X,Y,r*.31*bite,0,TAU);g.clip('evenodd')
   }
  }
  bacterium(g,x,y,profiles[0].half*(1-.10*enter),spin,strain);g.restore()
 }
 if(a>20.12){
  const rand=noise(128);
  for(let i=0;i<25;i++){
   const theta=i*2.4,rad=sqrt(rand())*.81,grain=.05+.036*rand();
   const s=sm(20.12+rand()*1.46,22.45,a);
   if(!s)continue;
   const u=mix(.61*cos(theta),rad*cos(theta+1.2),s),v=mix(.31*sin(theta),rad*sin(theta+1.2),s);
   disk(g,x+(u+.035*sin(3*a+i))*r,y+(v+.035*cos(2*a+i))*r,r*grain*s,(strain==='B'?['#643d92','#ae8bde','#8052bd']:['#058480','#1fb9a5','#007478'])[i%3])
  }
 }
 g.globalAlpha*=visible;
 for(const {X,Y,theta} of enzymes){
  g.save();g.translate(X,Y);g.rotate(theta+PI+.42*sin(3*a+theta));g.scale(.0093,.0093);
  g.beginPath();g.arc(0,0,1,.49,TAU-.49);g.quadraticCurveTo(-.16,0,cos(.49),sin(.49));g.closePath();
  g.fillStyle=grad(g.createLinearGradient(-1,-1,1,1),[0,'#80baff'],[.55,'#3579dc'],[1,'#183eaa']);g.fill();
  g.strokeStyle='#143d8a';g.lineWidth=.18;g.stroke();disk(g,-.31,-.37,.19,'white');g.restore()
 }
 g.restore()
}

function contents(g,c,a,strain){
 if(a<7.25||a>24.34)return;
 if(c.kind===0)return macrophageMeal(g,a,strain);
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
  bacterium(g,0,0,r*(1-k*.38)*(1-.10*inside),0,strain)
 }
 if(a>=16.35&&a<23.9){
   const rand=noise(84);g.globalAlpha=sm(16.35,17.53,a)*f;
   for(let j=0;j<24;j++){
    const angle=rand()*TAU,rad=sqrt(rand())*.76;
    let u=mix((rand()-.5)*1.52,cos(angle)*rad,sm(17,20.66,a));
    let v=mix((rand()-.5)*.57,sin(angle)*rad,sm(17,20.66,a));
    const sz=(.067+rand()*.105)*(1-sm(19.3+rand()*2,22.4+rand()*1.5,a));
    if(sz>0)disk(g,(u+.04*sin(a*4+j))*r,(v+.04*cos(a*4+j))*r,r*sz,(strain==='B'?['#643d92','#ae8bde','#8052bd','#9061c4']:['#16948f','#00b6a5','#077c83','#23bbb5'])[j%4])
   }
 }
 g.restore();
}
function label(g,text,x,y,size,align='left',color='#466973'){
 g.save();g.font='600 '+size+'px "Hiragino Sans","Yu Gothic",Meiryo,"Noto Sans CJK JP",sans-serif';g.textAlign=align;g.textBaseline='middle';g.lineWidth=3;g.lineJoin='round';g.strokeStyle='#f9ffffca';g.strokeText(text,x,y);g.fillStyle=color;g.fillText(text,x,y);g.restore()
}

 // Each neutrophil keeps the same individual geometry through motion and zoom.
 const models=new Map();
 function cell(g,q,x,y,size){
  const key=q.k+'-'+q.variant;
  let c=models.get(key);
  if(!c){
   c={...profiles[q.k],kind:q.k,variant:q.variant};
   prepare(c,images[q.k]);models.set(key,c)
  }
  const a=q.engulf?4.82+q.engulf*4.42:q.meal?q.a:q.target?4.15:0, t=q.motion;
  c.half=q.engulf?.120:profiles[q.k].half;
  c.contact=q.engulf?.413:profiles[q.k].contact;
  c.cycle=q.cycle;c.axis=q.flow-q.rot;c.force=q.drive;c.waist=q.entry&&!q.rolling?q.waist:null;
  const tex=membrane(c,a,size,q.rot,t);
  const ext=size*c.mid/c.gsize;
  g.save();g.translate(x,y);g.rotate(q.rot);
  g.drawImage(tex,-ext,-ext,ext*2,ext*2);
  g.save();g.scale(size,size);
  if(!q.engulf)contents(g,c,a,q.meal?.strain||q.strain);
  g.restore();
  if(q.k===2&&(q.antigen||q.meal&&a>=17.1)){
   drawAntigens(g,0,0,size,t,c,q.meal?.strain||q.strain,q.meal?a:25,q.follow)
  }
  g.scale(size,size);
  if(q.k===1&&q.meal&&a>15.8&&a<23.6){
   // Localized oxidant burst within the phagosome, not extracellular cytokines.
   const glow=sm(15.8,16.83,a)*(1-sm(21.75,23.6,a));
   g.save();g.translate(c.inside[0],c.inside[1]);
   g.globalAlpha*=glow;
   for(let j=0;j<9;j++){
    const v=(j*1.618+a*.44)%1,an=j*2.4;
    const d=.088*(1-v),x=cos(an)*d,y=sin(an)*d;
    disk(g,x,y,.009+.006*sin(v*PI),'#b84122');disk(g,x,y,.008,'#ffe88e');
   }
   g.restore()
  }
  g.restore();
 }
 return {cell,bacterium,label};
}

;
// Stochastic classroom model. All motion is integrated in scene coordinates.
// No bacterium receives a preassigned phagocyte or a scheduled capture.
// Qualitative examples only. Antigen identity is NOT the input to the NK
// decision. "preserved" illustrates infection with a different surface response.
function nkProfile(progress,preserved=false){
 const change=sm(.39,.97,progress);
 const inhibition=.9-(preserved?.025:.59)*change;
 const activation=.08+(preserved?.18:.87)*change;
 return {inhibition,activation,attack:activation>.53&&activation>inhibition};
}
// Reuse the same outward-facing symbols from tissue scale to the molecular view.
// One transmembrane stem, a side domain and the peptide-binding platform.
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
function tissueMarkers(g,radius,seed,t,progress,death,diameter,style){
 if(death>.45||diameter<38)return;
 const profile=nkProfile(progress,style==='preserved');
 const reduction=unit((.9-profile.inhibition)/.59);
 const height=min(93,max(55,6350/diameter));
 g.save();g.globalAlpha*=1-sm(.015,.45,death);
 // Seven representative complexes, only a few symbols per cell. Replace
 // *whole complexes*, never exchange a peptide on a cell-surface MHC.
 for(let j=0;j<7;j++){
  const a=-PI*.5+j*TAU/7+.094*sin(seed*3+j*7)+.04*sin(.8*t+seed+j);
  const r=radius(a)-3;
  const x=r*cos(a)*1.026,y=r*sin(a)*.956;
  const show=(type,alpha,scale=1)=>{
   if(alpha<.01)return;
   g.save();g.globalAlpha*=alpha;surfaceMolecule(g,x,y,height*scale,a+PI/2,type,diameter>=167);g.restore()
  };
  if(j===0||j===4){
   const replace=sm(j?.42:.24,j?.69:.55,progress);
   show('self',1-replace);show('viral',replace,1.04)
  }else if(j===1||j===3||j===6)show('self',1-sm(.04,.96,reduction));
  else show('self',1)
 }
 if(profile.activation>.26){
  for(const j of [1,3,6]){
   const appear=sm(.29+.05*(j%3),.92,profile.activation);
   const a=-PI*.5+(j+.13)*TAU/7+.042*cos(.76*t+j+seed);
   const r=radius(a)-3;
   g.save();g.globalAlpha*=appear;
   surfaceMolecule(g,r*cos(a)*1.026,r*sin(a)*.956,height*1.06*appear,a+PI/2,'stress');g.restore()
  }
 }
 g.restore()
}

// Circulating leukocytes and infected tissue. All four painters use the caller's
// coordinate system and opacity, including in the enlarged observation panels.
const {drawMonocyte,drawNK,drawVirion,drawHost}=(()=>{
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
 function monocyte(g,x,y,size,t=0,progress=0,rotation=0,waist=null){
  if(!(size>0))return;
  g.save();g.translate(x,y);g.rotate(rotation);g.scale(size/1000,size/1000);
  const m=smooth(0,1,progress);
  const narrow=(y)=>waist==null?1:1-.47*exp(-(((waist*1000-y)/152)**2));
  const p=contour(88,a=>{
   const u=sin(3*a+t*1.7)*14+sin(5*a-2*t)*10+cos(8*a+t*2.5)*8+cos(16*a-t*2)*5;
   const arms=(1+cos(9*a+.66*cos(a*4+t)))*.5;
   const r=433+u+m*(24*cos(3*a+t*1.8)-34+arms**1.4*(70+52*sin(5*a+t*2.2)));
   const hy=r*sin(a)*(waist==null?1:1+.21*exp(-((waist*2)**2)));
   return [r*cos(a)*narrow(hy),hy]
  });
  shell(g,p,color('e2f1ff','fff3c7',m),color('b9d3ed','ffeaab',m),color('84add8','ffcf6a',m),color('476d9d','b7893e',m));
  g.translate(-20-45*m+8*sin(t*1.4),7*cos(t*1.8));g.rotate(-.24+.22*m+.058*sin(t*.78));
  const h=mix(1,.76,m);
  g.scale(h*narrow(0),h);
  const n=new Path2D();
  n.moveTo(142,-258);n.bezierCurveTo(267,-184,132,-93,66,-57);
  n.bezierCurveTo(-17,-13,16,72,96,115);n.bezierCurveTo(225,187,154,293,25,290);
  n.bezierCurveTo(-146,284,-252,182,-252,15);n.bezierCurveTo(-257,-217,-52,-346,142,-258);
  n.closePath();nuclear(g,n,283);
  g.restore()
 }
 // An NK cell polarises its cytotoxic granules toward the contact face.
 function nk(g,x,y,size,t=0,angle=0,attack=0,killer=false){
  if(!(size>0))return;
  g.save();g.translate(x,y);g.rotate(angle);g.scale(size/1000,size/1000);
  const m=smooth(0,.93,attack);
  const p=contour(84,a=>{
   const r=445+12*sin(3*a+t*1.9)+11*cos(6*a-t*1.1)+6*sin(12*a+t*2.7)
     +11*cos(2*a+.7*sin(t*1.18))+13*cos(a-t*1.4)+6*sin(18*a-.97*t);
   const u=r*cos(a),v=r*sin(a),front=smooth(.60,.92,cos(a))*m;
   return [mix(u,439+.00058*v*v,front),v*(1-.045*m)]
  });
  if(killer)shell(g,p,'#f5eeff','#cfb9fa','#9972cb','#664692');
  else shell(g,p,'#cbfbfd','#7ddce9','#40a4cc','#235f91');
  g.save();g.translate(-65-33*m+5*cos(t),-9+5*sin(t*.85));
  const n=contour(64,a=>{
   const r=292+9*cos(4*a-.61)+8*sin(3*a)+6*sin(6*a)-64*smooth(.78,.99,cos(a+.24));
   return [r*cos(a)*.925,r*sin(a)*1.024]
  });
  if(killer)g.scale(1.07,1.07);
  nuclear(g,n,305,killer?.05:.26);g.restore();
  const n1=rng(9248);
  for(let i=0;i<12;i++){
   const a=(i-5.5)*.278+.045*sin(t*1.31+i*2.3),r=278+80*n1()+6*cos(t*1.6+.45*i);
   const x1=mix(r*cos(a),((i%2)?363:287)-9*cos(i*1.81+t*2),m),
         y1=mix(r*sin(a),(i-5.5)*35+5*sin(i+t*2),m),s=18+n1()*14;
   circle(g,x1,y1,s*1.18,'#52689559');
   circle(g,x1,y1,s,gradient(g.createRadialGradient(x1-s*.29,y1-s*.3,.1,x1,y1,s),
    [0,'#ffd6e7'],[.42,'#ed66a3'],[1,'#99245f']))
  }
  g.restore()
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
  tissueMarkers(g,radius,seed,t,infection,death,size,style);
  g.restore()
 }
 return {drawMonocyte:monocyte,drawNK:nk,drawVirion:virion,drawHost:host};
})();

function createDefense({canvas,images,makeCanvas,seed,scale=1}){
 const g=canvas.getContext('2d'), painter=makeCellRenderer(makeCanvas,images);
 const random=noise(seed==null?Math.random()*4294967295:seed);
 const between=(a,b)=>mix(a,b,random()),bound=(x,lo,hi)=>min(hi,max(lo,x));
 const rad=(x)=>Math.atan2(sin(x),cos(x));
 let W,H,top,bot,slit,base,R,dpr,sky,ground,painted=-1;
 let now=0,cut=false,elapsed=0,gap=0,arrive=0,added=0,digested=0,nextId=0;
 let orderAt=0;let bacteria=[],team=[],batch=0,enteredAt=-1;
 // Signals are emitted by the tissue macrophage when it senses a local
 // microbe. The venular response follows, then recruitment progressively
 // eases off as the local stimulus disappears. Time is illustrative.
 let signals=[],trigger=-1,lastStim=-99,release=0,inflamed=0,secreted=0,flowTime=0,hotX=.5,hotY=.5;
 const molecules=noise(0x87acde),roll=noise(0x76d521);
 function vesselHeight(){return min(86,max(26,H*.113))*(1+inflamed*.55)}
 function limitY(){return H-vesselHeight()-2}
 function startSignal(mac){
  trigger=now;lastStim=now;release=0;secreted=0;
  hotX=mac.x/W;hotY=mac.y/H;
  arrive=now+2.26;
  for(let i=0;i<9;i++)emit(mac,TAU*(i+.42*molecules())/9);
 }
 function emit(mac,a){
  const t=mac.s*.399;
  const x=mac.x+cos(a)*t,y=mac.y+sin(a)*t;
  const toward=molecules()<.34;
  const da=toward?Math.atan2(limitY()-y,W*.53-x)+(molecules()-.5)*.85:a+(molecules()-.5)*.52;
  const speed=mac.s*(.37+.37*molecules());
  signals.push({x,y,vx:speed*cos(da),vy:speed*sin(da),age:0,
    life:2.25+molecules()*1.64,wave:molecules()*TAU,s:.69+.55*molecules(),owner:mac});
 }
 function signalStep(dt){
  const macs=team.filter(c=>c.k===0&&!c.monocyte&&tissue(c));
  let m=macs[0],live=0,detected=false;
  for(const c of macs)c.sensing=!!c.meal;
  for(const b of bacteria){
   if(b.zone===2){
    live++;
    for(const c of macs)if(hypot(c.x-b.x,c.y-b.y)<c.s*1.12)c.sensing=true;
   }
  }
  const active=macs.filter(c=>c.sensing);
  detected=!!active.length;
  m=active[0]||macs[0];
  if(detected&&trigger<0)startSignal(m);
  if(trigger>=0){
   if(detected||live>0)lastStim=now;
   const age=now-trigger;
   const signal=sm(0,.47,age)*(1-sm(.8,3.15,now-lastStim));
   release=signal;
   const excitation=sm(.95,3.7,age)*(1-sm(1.15,6.1,now-lastStim));
   inflamed=excitation;
   if(release>.04){
    secreted+=dt*release*(age<3.5?14.5:8.2);
    while(secreted>=1){emit(active.length>1&&molecules()>.5?active[1]:m,TAU*molecules());secreted--}
    hotX=mix(hotX,.53*m.x/W+.47*.5,dt*.64);
    hotY=mix(hotY,.62*m.y/H+.38*bot/H,dt*.64)
   }
   if(now-lastStim>6.2){trigger=-1;release=inflamed=0}
  }
  flowTime+=dt*(.85+inflamed*.62);
  for(const p of signals){
   p.age+=dt;
   const jiggle=p.wave+5.35*p.age;
   p.x+=dt*(p.vx+cos(jiggle)*base*.21);
   p.y+=dt*(p.vy+sin(1.37*jiggle)*base*.26);
   p.vx*=1-.34*dt;p.vy*=1-.32*dt;
   if(p.y<bot+1){p.vy=abs(p.vy)*.65;p.y=bot+1}
   if(p.y>limitY()+1){p.vx*=.89;p.vy=0;p.y=limitY()+1;p.age+=dt*3.5}
  }
  signals=signals.filter(p=>p.age<p.life&&p.x>-2&&p.x<W+2)
 }
 function drawRedness(){
  if(inflamed<.001)return;
  g.save();g.beginPath();g.rect(0,bot,W,H-bot);g.clip();
  function patch(x,y,w,h,c1,c2){
   g.save();g.translate(x,y);g.scale(w,h);
   g.fillStyle=grad(g.createRadialGradient(0,0,0,0,0,1),[0,c1],[.51,c2],[1,'#ff696900']);
   g.fillRect(-1,-1,2,2);g.restore()
  }
  const strength=inflamed*(.965+.035*sin(now*4));
  g.globalAlpha=strength;
  patch(hotX*W,hotY*H,min(W*.76,base*3.4),base*2.3,'#ff745e8e','#ff7f784c');
  patch(W*.5,bot,min(W*.49,base*2.4),base*1.3,'#ef444375','#f954553c');
  patch(hotX*W,limitY()+12,W*.64,(limitY()-bot)*.7,'#f1394d70','#ff798332');
  g.restore()
 }
 function signalDots(m,zoom=1,cx=0,cy=0,close=false){
  const r=bound(R*.39,2.55,5.25)*(close?min(2.2,sqrt(zoom)):1);
  if(!signals.length)return;
  g.save();
  if(!close){g.beginPath();g.rect(0,bot,W,H-bot-vesselHeight()+1);g.clip()}
  for(const p of signals){
   if(close&&p.owner!==m)continue;
   const x=close?cx+(p.x-m.x)*zoom:p.x,y=close?cy+(p.y-m.y)*zoom:p.y;
   const size=r*p.s,fade=sm(0,.12,p.age)*(1-sm(.57,1,p.age/p.life));
   if(fade<.005||x<-size||x>W+size||y<0||y>H)continue;
   g.globalAlpha=fade;
   disk(g,x,y,size*1.72,'#ff8d211e');disk(g,x,y,size*1.11,'#fff6dc');
   disk(g,x,y,size*.96,'#c84c04');disk(g,x,y,size*.75,'#ff8a0a');disk(g,x-size*.28,y-size*.24,size*.32,'#ffe88b')
  }
  g.restore()
 }
 function signalKey(y,focus=false){
  const sz=bound(min(W*.035,H*.031),11.5,17);
  const w=sz*7.95,h=sz*1.91;
  const left=focus?W/2-w/2:max(6,W*.021-3);
  g.save();g.fillStyle='#fffaf2f2';g.strokeStyle='#edb588';g.lineWidth=1;
  g.beginPath();g.roundRect(left,y-h/2,w,h,h*.5);g.fill();g.stroke();
  disk(g,left+sz*.95,y,sz*.39,'#c84800');disk(g,left+sz*.95,y,sz*.30,'#ff8b0f');
  painter.label(g,'サイトカイン',left+sz*1.53,y,sz,'left','#9d4208');g.restore()
 }
 function drawCirculation(close=false){
  const vh=vesselHeight(),u=bound(min(W*.032,H*.031),11,17);
  drawVenule(g,W,H,vh,inflamed,flowTime,makeCanvas,openGates());
  if(close)return;
  for(const c of team)if(c.rolling&&c.x>-c.s*.6&&c.x<W+c.s*.6)drawCell(c,c.x,c.y,1);
  const left=bound(W*.021,9,30);
  g.save();g.fillStyle='#fff6f0e3';g.beginPath();
  g.roundRect(left-4,H-vh*.385-u*.72,u*3+8,u*1.44,4);g.fill();g.restore();
  painter.label(g,'血管内',left,H-vh*.385,u,'left','#8f3440');
 }
 // Time is compressed. The skin barrier is independent of the progress of
 // the cells underneath. A second injury can start with the same population.
 const closeTime=30;
 let sealedAt=-100,episode=0,carrier=null,traveler=null,nodeAt=-1,leavingAt=-1;
 let lastExit=-1,deathCount=0,cleared=0,pus=null,clearedAt=-100,lastDeath=-100;
 let openedAt=-100,deadNext=-100,serial=0,entered=0,delivered=0,orderN=0;
 let mono=null,monoStart=-100,monoEnd=-100,monoEpisode=-1;
 function newTissue(){
  mono=null;monoStart=monoEnd=-100;monoEpisode=-1;
  sealedAt=-100;episode=serial=deathCount=cleared=entered=delivered=orderN=0;
  carrier=traveler=pus=null;nodeAt=leavingAt=lastExit=-1;
  openedAt=deadNext=clearedAt=lastDeath=-100
 }
 function junction(c){return venuleJunction(W,H,W*c.port)}
 function openGates(){
  const list=[];
  for(const q of team)if(q.entry&&!q.rolling){
   const z=sm(.08,.89,q.entryTime)*(1-sm(2.14,3.18,q.entryTime));
   if(z>.001)list.push({x:junction(q),half:min(vesselHeight()*.447,diameter(q)*.244)*z})
  }
  return list
 }
 // Five circulating leukocytes share one flow field. A recruited cell
 // leaves the stream at its actual position; the next one enters upstream.
 function span(){return W+min(W*.29,max(43,H*.144))}
 function bloodRate(){return max(W*.135,venuleLayout(W,H).u*1.32)*(.85+inflamed*.62)}
 function bloodSize(c){return min(vesselHeight()*(c.monocyte?.68:.629),span()*.168)*(.976+.032*cos(c.phase))}
 function flowCell(k,orbit){
  const c=addCell(k,0,H,true);
  c.orbit=orbit;c.rolling=true;c.monocyte=k===0;c.maturation=0;
  c.factor=c.monocyte?.94:c.factor;
  migrate(c,0);
  return c
 }
 function recruit(isMono){
  const rate=bloodRate(),vh=vesselHeight(),wall=venuleLayout(W,H);
  const ideal=isMono?.42:[.48,.26,.62,.37,.58,.33,.45][orderN%7];
  let pick=null,exit=0,score=Infinity;
  for(const c of team){
   if(!c.rolling||c.monocyte!==isMono||c.x<min(.19*W,58)||c.x>W*.79)continue;
   for(const j of wall.exits){
    const ahead=j.x-c.x;
    if(ahead<.11*rate||ahead>1.0*rate||j.x>W*.825||j.x<min(W*.23,90))continue;
    if(team.some(q=>q.entry&&!q.rolling&&(abs(j.x-junction(q))<vh*.65||abs(q.x-c.x)<vh*.56&&q.entryTime<1.5)))continue;
    const rank=abs(ahead-.49*rate)+.34*abs(j.x-ideal*W);
    if(rank<score){score=rank;pick=c;exit=j.x}
   }
  }
  if(!pick)return false;
  const c=pick;
  c.from=c.x/W;c.port=exit/W;c.rolling=false;
  c.entryTime=-.57;c.rollRot=c.rot;c.startY=(c.y-H+vh)/vh;
  c.rollSize=c.s/vh;c.rollDuration=1.22;
  if(isMono){mono=c;monoStart=now;monoEnd=-100;monoEpisode=episode}
  else {if(orderN===0)openedAt=now;orderN++}
  flowCell(c.k,c.orbit-1);
  return true
 }
 function migrate(c,dt){
  const wall=H-vesselHeight(),vh=vesselHeight();
  if(c.rolling){
   const path=span();
   c.orbit+=dt*bloodRate()/path;
   if(c.orbit>=1)c.orbit-=1;
   c.x=c.orbit*path-(path-W)*.5;
   c.rot=.39*sin(c.motion*.79+c.phase);
   c.y=wall+vh*(.607+.022*sin(c.motion*1.41+c.phase)+.75*venuleLayout(W,H).wave(c.x));
   c.s=bloodSize(c);c.flow=PI*.5;c.drive=.088;
   // Passing cells stay in the lumen as they pass behind an adherent cell.
   for(const q of team)if(q.entry&&!q.rolling){
    const shift=(1-sm(.15,.82,abs(q.x-c.x)/vh))*(1-sm(.63,1.67,q.entryTime));
    c.y=mix(c.y,wall+vh*.795,shift);c.s*=1-.405*shift
   }
   return
  }
  const a=c.entryTime+=dt;
  const rise=sm(.84,2.81,a),roll=unit((a+.57)/c.rollDuration),arrest=1-(1-roll)**2;
  const full=diameter(c)*(c.monocyte?.766:1);
  c.x=mix(W*c.from,junction(c),arrest);
  c.s=mix(vh*c.rollSize,full,sm(.98,2.56,a));
  c.y=wall+vh*mix(c.startY,.487,arrest)*(1-rise)-rise*(full*.565+3);
  c.waist=(wall+vh*.095-c.y)/c.s;c.flow=0;
  c.drive=.16+.75*sin(PI*rise);c.rot=c.rollRot*(1-arrest);
  if(a>=3.19){
   c.entry=false;c.emergedAt=now;
   if(!c.monocyte)lastExit=now;
   c.homeY=wall-c.s*between(.6,1.15);c.homeX=(.14+.54*((c.variant+2)*.618%1))*W
  }
 }
 function differentiate(c,dt){
  const age=now-c.emergedAt;
  c.maturation=sm(.26,3.88,age);
  c.s=diameter(c)*mix(.766,1,c.maturation);
  c.y-=dt*base*.071;c.x+=dt*base*.033*sin(c.cycle);
  c.rot=.098*sin(age*1.27);c.flow=c.rot;
  c.drive=.24+.21*c.maturation;
  if(c.maturation===1){
   c.monocyte=false;c.derived=true;monoEnd=now;
   c.homeX=c.x;c.homeY=c.y;
  }
 }
 function tissue(c){return !c.entry&&!c.gone&&!c.trip&&!c.death}
 function lymph(){
  const small=W/H<1.13;
  const lx=W*(small?.748:.782),ly=bot+(limitY()-bot)*(small?.704:.671);
  const diam=min(base*.579,(limitY()-bot)*.274,(W-lx)*.72);
  return {lx,ly,diam}
 }
 function launch(c){
  if(c.target)c.target.claim=null;
  c.target=null;c.antigen=true;c.trip=1;c.travelAt=now;c.modeAt=now;
  c.startX=c.x/W;c.startY=(c.y-bot)/(limitY()-bot);c.mult=c.s/base;
  traveler=carrier=c;leavingAt=now;
 }
 function travel(c,dt){
  const {lx,ly,diam}=lymph(),end=lx-diam*.43;
  const a=now-c.travelAt;
  const sX=W*c.startX,sY=bot+(limitY()-bot)*c.startY;
  const f=sm(1.2,5.95,a),progress=sm(5.5,8.45,a);
  const g=sm(7.9,11.85,a);
  const k=sm(.2,1.3,a)*(1-sm(5,6.7,a));
  c.cycle+=dt*4.26;c.drive=.26+.49*k;c.motion+=dt*.85;
  c.flow=mix(c.rot,PI/2,sm(.2,3.8,a));c.rot+=bound(rad(PI/2-c.rot),-dt*.72,dt*.72);
  c.x=mix(sX,end,f)+.014*W*k*sin(1.6*a)+progress*diam*.91+g*(W+.50*diam-lx);
  c.y=mix(sY,ly,f)+base*.19*k*sin(a*1.53+.3)+.048*diam*sin(3.05*a)*progress;
  c.s=mix(base*c.mult,diam*.80,sm(4.2,7.28,a));
  c.trip=a<6?1:a<8?2:3;
  if(a>=11.85){c.trip=4;c.gone=true;traveler=null;nodeAt=now;delivered++}
 }
 function initiateDeath(c){
  if(c.target)c.target.claim=null;
  c.target=null;c.death=1;c.diedAt=now;lastDeath=now;
  c.fate=deathCount===1?'pus':'clear';
  c.fixed=c.s/base;c.stillX=c.x/W;c.stillY=(c.y-bot)/(limitY()-bot);
  deathCount++;deadNext=now+3.7;
 }
 function processRemains(c,dt){
  const a=now-c.diedAt;
  c.s=c.fixed*base;
  c.x=c.stillX*W;c.y=bot+(limitY()-bot)*c.stillY;
  c.pressure=unit(a/2.8);
  if(a<2.8)return;
  if(c.death===1)c.death=2;
  if(c.fate==='pus'){
   if(!pus)pus={start:now,x:bound(c.x/W,.16,.72),y:bound(c.stillY,.20,.78),amount:0};
   pus.amount=sm(2.8,5.12,a);
   if(a>5.12){c.gone=true;c.death=3}
   return
  }
  if(c.collected)return;
  let best=null,distance=Infinity;
  for(const m of team){
   if(m.k!==0||m.monocyte||m.corpse||m.meal||!tissue(m))continue;
   const d=hypot(m.x-c.x,m.y-c.y)+(m.target?base*.41:0);
   if(d<distance){distance=d;best=m}
  }
  if(best){
   if(best.target)best.target.claim=null;
   best.target=null;best.corpse=c;best.engulf=0;
   c.collected=best;best.huntAt=now
  }
 }
 function clearBody(m,dt){
  const c=m.corpse,dx=c.x-m.x,dy=c.y-m.y,d=hypot(dx,dy)||.01;
  const dir=Math.atan2(dx,-dy),time=now-m.huntAt;
  m.rot+=bound(rad(dir-m.rot),-dt*2.65,dt*2.65);
  m.flow=m.rot;m.drive=m.engulf?.14:.85;
  if(!m.engulf){
   const speed=base*dt*(.57+.19*sin(m.cycle)),f=bound(d-m.s*.584,-speed*.74,speed);
   m.x+=dx/d*f;m.y+=dy/d*f;
   if((d<m.s*.635&&abs(rad(dir-m.rot))<.20)||time>6.7){
    m.engulf=.001;m.ingestAt=now;
    m.offX=(c.x-m.x)/m.s;m.offY=(c.y-m.y)/m.s
   }
  }else{
   m.engulf+=dt;
   if(m.engulf>4.45){c.gone=true;c.death=3;m.corpse=null;m.engulf=0;
    m.rest=.22;cleared++;clearedAt=now}
  }
 }
 function immunology(dt){
  let pending=0,free=0,neus=0,waiting=0;const candidates=[];
  for(const b of bacteria){
   if(b.zone===2)free++;
   if(b.zone===2||b.zone===1||(b.zone===0&&cut&&elapsed<26))pending++
  }
  for(const c of team)if(c.k===1&&!c.rolling&&!c.gone&&!c.death){
   neus++;if(c.entry)waiting++;
   if(c.n>0&&!c.meal&&!c.entry&&now-c.firstMeal>.87)candidates.push(c)
  }
  if(trigger>=0&&inflamed>.35&&release>.16){
   const quota=min(10,4+floor(max(0,pending-8)/9));
   const needMono=monoEpisode!==episode&&now-trigger>6.85&&(!mono||mono.derived);
   if(needMono)recruit(true);
   if(!needMono&&now>arrive&&pending>1&&neus<quota&&waiting<3&&recruit(false)){
    arrive=now+between(1.79,2.21)
   }
  }
  if(!traveler&&episode>0&&(!carrier||carrier.episode!==episode)){
   const c=team.find(q=>q.k===2&&tissue(q)&&q.n>0&&!q.meal&&now-q.lastMeal<3.5);
   if(c){c.episode=episode;launch(c)}
  }
  const age=now-openedAt;
  if(candidates.length&&now>deadNext&&age>10.8){
   candidates.sort((a,b)=>deathCount===1?(hypot(a.x-W*.46,a.y-bot)-hypot(b.x-W*.46,b.y-bot)):b.n-a.n);
   const c=candidates[0];
   if((neus>=2||(!pending&&deathCount<2))&&(deathCount<2||!free||c.n>=3))initiateDeath(c)
  }
  for(const q of team){
   if(q.gone)continue;
   if(q.death)processRemains(q,dt);
   else if(q.trip)travel(q,dt);
   else advanceCell(q,dt)
  }
 }
 function resize(w,h,d=1){
  const prev={w:W,h:H,t:top,b:bot,s:slit,r:R};
  W=max(w,180);H=max(h,140);dpr=d;
  canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);
  g.setTransform(d,0,0,d,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  const phone=W/H<1.13;
  top=H*(phone?.194:.177);
  bot=top+min(98,max(26,H*(phone?.108:.129)));
  slit=min(W*.207,max(W*.084,(bot-top)*1.7));
  R=min(W*.0178,max(5,min(14,H*.0205)));
  base=min(W*(phone?.283:.189),(H-bot-min(86,max(26,H*.117)))*(phone?.406:.485));
  gap=cut?slit*sm(.04,.89,elapsed)*(1-sm(27,30,elapsed)):0;
  if(prev.w){
   for(const s of signals){s.x*=W/prev.w;s.y*=H/prev.h;s.vx*=W/prev.w;s.vy*=H/prev.h}
   for(const p of [...bacteria,...team]){
    p.x=p.x/prev.w*W;
    if(p.y<prev.t)p.y=p.y/prev.t*top;
    else if(p.y<prev.b)p.y=top+(bot-top)*(p.y-prev.t)/(prev.b-prev.t);
    else p.y=bot+(H-bot)*(p.y-prev.b)/(prev.h-prev.b);
    if(p.zone===1){
     const edge=max(0,gap*.5-R*1.3*p.r);
     p.x=bound(W/2+(p.x/W-.5)*prev.w*slit/prev.s,W/2-edge,W/2+edge);
    }
    if(p.meal){p.meal.ox*=diameter(p)/p.s;p.meal.oy*=diameter(p)/p.s}
    if(p.zone===0)p.y=min(top-R*1.22,p.y);
    if(p.zone===2)p.y=bound(p.y,bot+R*1.29,limitY()-R*1.29);
    if(p.zone===undefined){p.homeX*=W/prev.w;p.homeY=bot+(H-bot)*(p.homeY-prev.b)/(prev.h-prev.b);p.s=diameter(p);if(p.entry)migrate(p,0);else keepCell(p)}
   }
  }
  sky=makeCanvas(canvas.width,canvas.height);ground=makeCanvas(canvas.width,canvas.height);
  painted=-1;paintBase()
 }
 function diameter(c){
  const crowd=max(0,team.filter(q=>!q.gone&&!q.death&&!q.trip&&!q.rolling).length-5);
  const small=W/H<1.15;
  return base*[1,.806,1.065][c.k]*c.factor*(1/sqrt(1+(small?.171:.087)*crowd));
 }
 function addCell(k,x,y,extra=false){
  let variant=k===1?serial++%10:team.filter(q=>q.k===k).length%2;
  if(k===1)for(let j=0;j<10&&team.some(q=>q.k===1&&!q.gone&&!q.death&&q.variant===variant);j++)variant=(variant+1)%10;
  const c={k,x,y,variant,death:0,gone:false,trip:0,firstMeal:-1,lastMeal:-1,antigen:false,corpse:null,engulf:0,port:.47,from:.43,drive:.13,cycle:between(0,TAU),flow:profiles[k].aim,entryTime:0,rolling:false,homeX:x,homeY:y,rot:profiles[k].aim+between(-.32,.32),
   phase:between(0,TAU),motion:now+between(0,18),factor:extra?between(.81,1.065):1,
   a:0,target:null,meal:null,n:0,active:false,entry:extra,rest:0,turn:between(.91,1.18)};
  c.s=diameter(c);team.push(c);return c
 }
 function reset(){
  newTissue();
  signals=[];trigger=-1;lastStim=-99;release=inflamed=secreted=flowTime=0;hotX=hotY=.5;
  now=0;orderAt=0;elapsed=0;cut=false;enteredAt=-1;added=digested=nextId=arrive=batch=gap=0;
  bacteria=[];team=[];painted=-1;
  const depth=limitY()-bot,phone=W/H<1.1;
  addCell(0,W*(phone?.315:.349),bot+depth*(phone?.264:.394));
  flowCell(1,.48);
  addCell(2,W*(phone?.684:.604),bot+depth*(phone?.287:.416));
  const m=addCell(0,W*(phone?.196:.133),bot+depth*(phone?.716:.664));m.factor=.91;
  const d=addCell(2,W*(phone?.512:.873),bot+depth*(phone?.706:.253));d.factor=.84;
  for(let j=1;j<=4;j++)flowCell(j===2?0:1,(.48+.2*j)%1);
  add();
 }
 function add(){
  // Jitter a stratified sample across the surface; the random walk starts immediately.
  batch++;
  const cols=top>W*.19?5:10,rows=20/cols, x0=max(50,W*.065), free=W-x0-R*1.5;
  for(let j=0;j<20;j++){
   const x=x0+free*((j%cols)+between(.12,.88))/cols;
   const y=R*1.45+(top-R*2.9)*(floor(j/cols)+between(.14,.86))/rows;
   const dir=between(-PI,PI);
   const strain=currentBacteria()==='mixed'?((j+batch)%2?'A':'B'):currentBacteria();
   bacteria.push({id:nextId++,strain,x,y,dir,angle:dir,zone:0,run:between(.14,.78),speed:between(.67,1.25),
    drift:between(.1,.92),lane:between(-.43,.43),wander:between(0,TAU),claim:null,
    r:between(.89,1.09),depart:elapsed+between(.12,6.5),life:0,burst:0});
  }
  added+=20;
 }
 function injure(){
  if(cut)return;
  cut=true;elapsed=0;episode++;enteredAt=-1;arrive=now+4.8;
  orderN=0;
  const dc=team.filter(c=>c.k===2&&!c.gone&&!c.trip);
  if(dc.length<2){
   const n=addCell(2,W*.612,bot+(limitY()-bot)*.29);n.factor=.93
  }

  // A few bacteria near the opening can diffuse in first, others arrive from farther away.
  for(const b of bacteria)if(!b.zone)b.depart=between(.2,6.5);
 }
 function counts(){
  let outside=0,inside=0,eating=0;
  for(const b of bacteria){
   if(b.zone<2)outside++;
   else if(b.zone===2)inside++;
   else eating++;
  }
  return {total:added,outside,inside,eating,done:digested};
 }
 function swim(b,dt){
  const br=R*b.r, pad=br*1.18, cp=W*.5, ease=1-Math.exp(-dt*4.5);
  b.run-=dt;b.wander+=dt*3.51;
  if(b.run<=0){
   b.dir+=between(-2.42,2.42);b.speed=between(.63,1.32);
   b.run=between(.18,.84);
  }
  const yaw=b.dir+.27*sin(b.wander*1.7), move=R*6.45*b.speed;
  let vx=move*cos(yaw),vy=move*sin(yaw);
  if(!b.zone){
   // A small net influx models fluid carrying microbes towards the broken skin.
   // A bacterium can also enter directly by reaching the open slot during a run.
   if(cut&&elapsed<26){
    const funnel=sm(b.depart-.21,b.depart+1.3,elapsed);
    const dx=cp+b.lane*max(0,gap-2.8*pad)-b.x, dy=top+1.15*pad-b.y;
    const distance=max(1,hypot(dx,dy));
    const speed=min(distance*3.5,max(R*5.6,min(W*.126,R*15))*(.91+b.drift*.29));
    vx=vx*(1-.57*funnel)+funnel*speed*dx/distance;
    vy=vy*(1-.64*funnel)+funnel*speed*dy/distance;
   }
   b.x+=vx*dt;b.y+=vy*dt;
   const left=pad+(W>530?max(56,W*.063):43);
   if(b.x<left||b.x>W-pad){b.dir=PI-b.dir;b.x=bound(b.x,left,W-pad)}
   if(b.y<pad){b.y=pad;b.dir=abs(rad(b.dir))}
   if(b.y>=top-pad){
    if(cut&&elapsed<26&&gap/2-abs(cp-b.x)>pad*1.15&&vy>0){
     b.zone=1;b.drift=between(.71,1.29);b.enterX=b.x
    }else{b.y=top-pad;b.dir=-abs(rad(b.dir))}
   }
  }else if(b.zone===1){
   vx=vx*.29+1.25*(cp+b.lane*(gap-2.65*pad)-b.x);
   vy=max(R*6.2*b.drift+.22*vy,(bot+pad-b.y)/max(.02,27.64-elapsed));
   b.x=bound(b.x+vx*dt,cp-gap/2+pad*1.10,cp+gap/2-pad*1.10);
   b.y+=vy*dt;
   if(b.y>=bot+pad){
    b.zone=2;entered++;b.life=0;b.y=bot+pad;b.burst=between(.88,1.99);
    b.dir=between(.24,PI-.24);b.run=b.burst;b.free=between(.30,1.94);
    if(enteredAt<0)enteredAt=elapsed;
   }
  }else if(b.zone===2){
   b.life+=dt;
   const burst=1-sm(.06,b.burst,b.life);
   const noiseSpeed=mix(.68,2.0,burst)*(b.claim?.68:1);
   vx*=noiseSpeed;vy=vy*noiseSpeed+burst*R*3.75;
   b.x+=vx*dt;b.y+=vy*dt;
   if(b.y<bot+base*.56)b.y+=dt*base*.15;
   if(b.x<pad||b.x>W-pad){b.dir=PI-b.dir;b.x=bound(b.x,pad,W-pad)}
   if(b.y<bot+pad||b.y>limitY()-pad){b.dir=-b.dir;b.y=bound(b.y,bot+pad,limitY()-pad)}
  }
  b.angle+=rad(Math.atan2(vy,vx)-b.angle)*ease+.04*sin(b.wander)*dt;
 }
 // Finite-size rods displace each other slightly when they pass. Use
 // neighbour bins so that adding a wave need not compare every pair.
 const bins=new Map();
 function disperse(dt){
  bins.clear();
  const side=R*1.91,cols=Math.ceil(W/side)+3;
  const factor=min(.24,dt*9);
  for(const b of bacteria){
   if(b.zone>2||b.zone===1)continue;
   const key=floor(b.x/side)+cols*floor(b.y/side);
   for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
    const group=bins.get(key+i*cols+j);
    if(!group)continue;
    for(const other of group){
     const dx=b.x-other.x,dy=b.y-other.y,dd=dx*dx+dy*dy;
     if(dd>=side*side||dd<.0001)continue;
     const d=sqrt(dd),z=factor*(side-d)/d;
     b.x+=dx*z;b.y+=dy*z;other.x-=dx*z;other.y-=dy*z;
    }
   }
   if(!bins.has(key))bins.set(key,[]);
   bins.get(key).push(b)
  }
  for(const b of bacteria)if(!b.zone){
   const pad=R*b.r*1.18;
   b.y=bound(b.y,pad,top-pad);b.x=bound(b.x,(W>530?max(56,W*.063):43)+pad,W-pad)
  }
 }
 function chooseTargets(){
  // Reassign to nearby cells when the relative distances change. Hysteresis
  // keeps a pair engaged until a substantially closer cell can take over.
  const options=[];
  for(const b of bacteria)b.claim=null;
  for(const c of team){
   if(!tissue(c)||c.monocyte||c.corpse||c.meal||c.rest>0)continue;
   for(const b of bacteria){
    if(b.zone!==2||b.life<b.free)continue;
    const d=hypot(b.x-c.x,b.y-c.y)-c.s*profiles[c.k].contact;
    const bonus=c.n===0?(c.k===1?.54:c.k===2&&!traveler?.31:c.k===0&&trigger<0?.31:0):c.k===1?.18:0;
    const score=d-bonus*c.s-(c.target===b?c.s*.27:0)+.04*c.s*abs(rad(Math.atan2(b.x-c.x,c.y-b.y)-c.rot));
    options.push({c,b,score});
   }
   c.target=null;
  }
  options.sort((a,b)=>a.score-b.score);
  for(const {b,c} of options)if(!b.claim&&!c.target){c.target=b;b.claim=c}
 }
 function capture(c,b){
  c.meal=b;c.target=null;
  const out=between(.38,1.00)*(c.x<W/2?-1:1);
  c.leaveX=sin(out);c.leaveY=cos(out);c.a=4.82;b.zone=3;
  b.ox=b.x-c.x;b.oy=b.y-c.y;
  b.tilt=rad(b.angle-c.rot);
  if(b.tilt>PI/2)b.tilt-=PI;
  if(b.tilt<-PI/2)b.tilt+=PI;
 }
 function advanceCell(c,dt){
  const p=profiles[c.k], size=c.s;
  // A pseudopod extends, the cytoplasm advances, and the tail catches up.
  c.cycle+=dt*[4.72,6.24,4.25][c.k]*c.turn;
  const pulse=sin(c.cycle);
  const step=dt*base*[.68,.88,.54][c.k]*(.89+.54*pulse);
  c.motion+=dt*(c.active?1.19:.96)*c.turn;
  c.s=mix(size,diameter(c),1-Math.exp(-dt*1.8));
  if(c.entry){migrate(c,dt);return}
  if(c.monocyte){differentiate(c,dt);return}
  if(c.corpse){clearBody(c,dt);return}
  const desired=c.target?1:c.meal?(c.a<12?.16:.57):.37;
  c.drive=mix(c.drive,desired,1-Math.exp(-dt*5.8));
  const dir=c.target?Math.atan2(c.target.x-c.x,c.y-c.target.y):
      c.meal?(c.a<11.6?c.rot:Math.atan2(c.leaveX,-c.leaveY)):
       Math.atan2(c.homeX-c.x+size*.145*cos(c.motion*.91+c.phase),c.y-c.homeY+size*.145*sin(c.motion));
  c.flow+=bound(rad(dir-c.flow),-dt*4.0,dt*4.0);
  if(c.meal){
   c.a+=dt*[4.55,5.15,4.14][c.k];
   // A small forward movement continues while the cup closes.
   const shift=step*.042*(1-sm(7,13,c.a));
   c.x+=sin(c.rot)*shift;c.y-=cos(c.rot)*shift;
   if(c.a>11.6){
    const drift=step*sm(11.6,15.9,c.a)*(.40-.23*sm(16,23,c.a));
    c.x+=c.leaveX*drift;c.y+=c.leaveY*drift;
   }
   if(c.a>24.45){
    if(c.k===2){c.strain=c.meal.strain;c.antigen=true}
    c.meal.zone=4;c.meal.claim=null;c.meal=null;c.a=0;c.rest=.15;
    c.n++;digested++;c.lastMeal=now;if(c.n===1)c.firstMeal=now;
   }
   return
  }
  c.rest-=dt;
  const b=c.target;
  if(b){
   c.active=true;
   const dx=b.x-c.x,dy=b.y-c.y,d=hypot(dx,dy)||.001, aim=Math.atan2(dx,-dy);
   const angle=rad(aim-c.rot);
   const along=cos(angle);
   c.rot+=bound(angle,-dt*2.51,dt*2.51);
   const reach=size*p.contact;
   const waited=b.life-b.free;
   // Sideways crawling breaks up traffic when another cell blocks the approach.
   const lateral=step*.52*sin(c.phase+now*2.9)*sm(size*.6,size*1.28,d)*sm(.5,1.6,waited);
   c.x-=dy/d*lateral;c.y+=dx/d*lateral;
   const dist=bound(d-reach,-step*.64,step*(.79+.29*along+.11*cos(c.motion*4)));
   c.x+=dx/d*dist;c.y+=dy/d*dist;
   const span=reach+max(R*.54,step*1.1)+size*(c.k===2?.21:.055)*sm(.46,1.36,waited);
   if(d<=span&&abs(angle)<.21)capture(c,b);
  }else{
   c.active=false;
   const patrol=base*(cut?.157:.077);
   const goalX=c.homeX+patrol*sin(c.motion*.78+c.phase),goalY=c.homeY+patrol*cos(c.motion+.84);
   const dx=goalX-c.x,dy=goalY-c.y,dist=hypot(dx,dy)||1;
   const shift=min(dist*dt*1.6,step*(cut?.28:.138));
   c.x+=dx/dist*shift;c.y+=dy/dist*shift;
   c.rot+=bound(rad(p.aim+.19*sin(c.motion*.86)-c.rot),-dt*.52,dt*.52);
  }
 }
 function keepCell(c){
  if(!tissue(c))return;
  const margin=c.s*(c.k===2?.52:.514);
  const front=c.meal&&c.a<14?c.s*(profiles[c.k].contact+profiles[c.k].half*1.12):margin;
  const up=max(margin,cos(c.rot)*front);
  c.x=bound(c.x,max(margin,-sin(c.rot)*front),W-max(margin,sin(c.rot)*front));
  c.y=bound(c.y,bot+up+2,limitY()-max(margin,-cos(c.rot)*front)-2);
 }
 function resolve(){
  // The projected cells can slide past one another. When a target is
  // wedged against a neighbour, slide it sideways into the free rim.
  for(let pass=0;pass<2;pass++){
   for(let i=0;i<team.length;i++){
    const a=team[i];
    for(let j=0;j<i;j++){
     const b=team[j];if(!tissue(a)||!tissue(b))continue;const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)||.01;
     const req=a.s*(a.k===2?.39:.448)+b.s*(b.k===2?.39:.448);
     if(d>=req)continue;
     const slide=(req-d)*.40/d, w=a.corpse?.04:b.corpse?.96:a.meal?.27:b.meal?.73:a.target&&!b.target?.25:b.target&&!a.target?.75:.5;
     a.x-=dx*slide*w;a.y-=dy*slide*w;b.x+=dx*slide*(1-w);b.y+=dy*slide*(1-w);
    }
   }
   for(const c of team){
    keepCell(c);
    if(!tissue(c)||c.corpse||c.meal)continue;
    const {lx,ly,diam}=lymph();
    const dx=c.x-max(c.x,lx+diam*.46),dy=c.y-ly;
    const dist=hypot(dx,dy)||.01,edge=.45*diam+c.s*.46;
    if(dist<edge){const k=(edge-dist)*.49/dist;c.x+=dx*k;c.y+=dy*k;keepCell(c)}
    if(pus&&pus.amount>.05){
     const x=pus.x*W,y=bot+(limitY()-bot)*pus.y;
     const dist=hypot(c.x-x,c.y-y)||1;
     const u=c.s*.42+base*.325*pus.amount;
     if(dist<u){c.x+=(c.x-x)/dist*(u-dist)*.26;c.y+=(c.y-y)/dist*(u-dist)*.26;keepCell(c)}
    }
   }
  }
  for(const b of bacteria){
   if(b.zone!==2)continue;
   for(const c of team){
    if(!tissue(c))continue;
    const dx=b.x-c.x,dy=b.y-c.y,d=hypot(dx,dy)||.01;
    if(b.claim!==c){
     // Glide around the visible margin instead of crossing an unrelated nucleus.
     const edge=c.s*(c.k===2?.205:c.k===0?.403:.429)+R*.68;
     if(d<edge){
      const slide=min(R*.29,edge-d),side=sin(b.dir)*dx-cos(b.dir)*dy>0?1:-1;
      b.x+=(dx-dy*.62*side)*slide/d;
      b.y+=(dy+dx*.62*side)*slide/d;
      if(b.y<bot+R*1.4||b.y>limitY()-R*1.4)b.x+=slide*(dx>0?1:-1)
     }
     continue
    }
    const margin=c.s*profiles[c.k].contact;
    if(b.life-b.free>1.28&&d>margin+R*.3&&d<c.s*.93){
     const drag=min(R*.116,d-margin)/d;
     b.x-=dx*drag;b.y-=dy*drag;
    }
    if(d>=margin)continue;
    let push=(margin-d)/d;
    b.x+=dx*push;b.y+=dy*push;
    
   }
   b.x=bound(b.x,R*1.3,W-R*1.3);b.y=bound(b.y,bot+R*1.3,limitY()-R*1.3);
  }
 }
 function tick(dt){
  now+=dt;
  if(cut){
   elapsed+=dt;
   gap=slit*sm(.04,.89,elapsed)*(1-sm(27,closeTime,elapsed));
   if(elapsed>=closeTime){cut=false;gap=0;sealedAt=now;elapsed=closeTime}
  }
  for(const b of bacteria)if(b.zone<3)swim(b,dt);
  disperse(dt);
  signalStep(dt);
  if(episode&&now>=orderAt){chooseTargets();orderAt=now+.207}
  immunology(dt);
  if(episode)resolve();
  if(bacteria.length>added-digested)bacteria=bacteria.filter(b=>b.zone!==4);
 }
 function step(dt){
  const ticks=Math.ceil(dt*48);
  for(let i=0;i<ticks;i++)tick(dt/ticks);
 }
 function paintBase(){
  const b=sky.getContext('2d'),rng=noise(188);
  b.setTransform(dpr,0,0,dpr,0,0);
  b.fillStyle=grad(b.createLinearGradient(0,0,0,H),[0,'#e7eafb'],[top/H,'#f4f4ff'],[bot/H,'#ffdfdd'],[.54,'#fff4ed'],[.77,'#fff7f1'],[1,'#ffe0db']);
  b.fillRect(0,0,W,H);
  for(let i=0;i<36;i++){
   const r=H*(.06+rng()*.23),x=rng()*W,y=bot+rng()*H;
   b.fillStyle=grad(b.createRadialGradient(x,y,0,x,y,r),[0,i%2?'#ffffffba':'#ffdbc845'],[1,'#fff7f200']);b.fillRect(x-r,y-r,2*r,2*r);
  }
  for(let side of [-1,1]){
   b.save();b.translate(side>0?0:W,0);b.scale(side,1);
   for(let j=0;j<10;j++){
    const a=rng()*W*.24,y=bot+H*(.12+rng()*.66);
    b.lineWidth=.8+rng()*3.2;b.strokeStyle=j%3?'#eeac8e25':'#ffffffcd';
    b.beginPath();b.moveTo(-20,y);b.bezierCurveTo(55+a,y-H*.19,0,y+H*.13,a+W*.18,H+10);b.stroke()
   }
   b.restore()
  }
  for(let i=0;i<W*H/925;i++){
   const x=rng()*W,y=rng()*H;
   disk(b,x,y,.45+rng()*1.42,y>top?'#cf794a1d':'#4d93a124')
  }
  for(let j=0;j<65;j++){
   const x=rng()*W,y=rng()*H,r=rng()*15+3;
   b.fillStyle=grad(b.createRadialGradient(x,y,0,x,y,r),[0,'#ffffffa6'],[.86,'#ffffff55'],[1,'#ffffff00']);b.fillRect(x-r,y-r,2*r,2*r)
  }
 }
 function backdrop(){
  if(painted===gap)return;
  painted=gap;
  const b=ground.getContext('2d');
  b.setTransform(1,0,0,1,0,0);b.drawImage(sky,0,0);
  b.setTransform(dpr,0,0,dpr,0,0);
  if(gap>0){
   const rr=min(W*.31,slit*1.32);
   b.fillStyle=grad(b.createRadialGradient(W/2,bot,0,W/2,bot,rr),[0,'#ef947428'],[1,'#ffc2ae00']);
   b.save();b.globalAlpha=unit(gap/slit);b.fillRect(W*.5-rr,top,2*rr,2*rr);b.restore()
  }
  drawSkin(b,W,top,bot,gap);
  const size=bound(min(W*.026,H*.034),12,19),x=bound(W*.021,9,38);
  painter.label(b,'体外',x,top*.5,size,'left','#37617a');
  painter.label(b,'体内',x,bot+size*1.3,size,'left','#935b48');
  const fs=bound(size*.91,11.5,17),cy=top+(bot-top)*.213;
  b.fillStyle='#fffaf0de';b.beginPath();b.roundRect(x-5,cy-fs*.76,fs*3+11,fs*1.54,5);b.fill();
  painter.label(b,'角質層',x,cy,fs,'left','#8a492d');
  if(gap>.61*slit){
   let x=W/2+gap*.5+fs*.58;
   b.fillStyle='#fff7edd9';b.beginPath();b.roundRect(x-3,cy-fs*.76,fs*2+7,fs*1.54,5);b.fill();
   painter.label(b,'傷口',x,cy,fs,'left','#ac3529')
  }
 }
 function drawCell(q,x,y,scale){
  const size=q.s*scale;
  if(q.monocyte){
   const fade=sm(.74,1,q.maturation);
   g.save();g.globalAlpha*=1-fade;
   drawMonocyte(g,x,y,size,q.motion,q.maturation,q.rot,q.entry&&!q.rolling?q.waist:null);
   g.restore();
   if(fade>0){g.save();g.globalAlpha*=fade;painter.cell(g,q,x,y,size);g.restore()}
   return
  }
  if(q.death){
   const p=q.pressure||0;
   if(p<.45){
    g.save();g.globalAlpha*=1-sm(0,.45,p);
    painter.cell(g,q,x,y,size);g.restore()
   }
   drawDying(g,q,x,y,size,p);
   return
  }
  painter.cell(g,q,x,y,size);
  if(q.meal&&q.a<7.25){
   const b=q.meal,p=profiles[q.k],k=sm(4.82,7.25,q.a);
   const x1=mix(b.ox*scale,size*p.contact*sin(q.rot),k),y1=mix(b.oy*scale,-size*p.contact*cos(q.rot),k);
   const rot=q.rot+mix(b.tilt,.10*cos(q.a*2.45),k);
   painter.bacterium(g,x+x1,y+y1,mix(b.r*R*scale,size*p.half,k),rot,b.strain)
  }
  if(q.engulf){
   const c=q.corpse,a=q.engulf,align=sm(0,1.16,a),pull=sm(1.45,2.92,a);
   const t=sm(2.85,4.38,a),radius=mix(.256*c.s*scale,.109*size,align)*(1-.65*t);
   const dx=mix(0,.129,pull),dy=mix(-.414,-.094,pull);
   const px=x+size*mix(q.offX,dx*cos(q.rot)-dy*sin(q.rot),align);
   const py=y+size*mix(q.offY,dx*sin(q.rot)+dy*cos(q.rot),align);
   g.save();g.globalAlpha*=1-t;
   if(a>1.37){
    g.save();g.globalAlpha*=sm(1.37,1.86,a);
    disk(g,px,py,radius*1.23,'#fff7e591');
    g.lineWidth=max(1,size*.005);g.strokeStyle='#ab722e';g.stroke();g.restore()
   }
   drawDying(g,c,px,py,radius*3.9,1);g.restore()
  }
 }
 function shadow(x,y,w,h){
  g.save();g.translate(x,y+h*.076);g.scale(w*.58,h*.56);
  g.fillStyle=grad(g.createRadialGradient(0,0,0,0,0,1),[0,'#c4846d21'],[.72,'#d9997e18'],[1,'#dca18400']);
  g.fillRect(-1,-1,2,2);g.restore()
 }
 function captionSize(){return bound(min(H*.031,W*.034),11,17)}
 const paintedLabels=[];
 function badge(msg,x,y,fg,fs=captionSize(),dot=null){
  const w=(msg.length+.96+(dot?.86:0))*fs,h=fs*1.68;
  x=bound(x,w*.5+3,W-w*.5-3);y=bound(y,h*.5+2,H-h*.5-2);
  paintedLabels.push({x,y,w,h});
  g.save();
  g.fillStyle='#fffefaf2';g.strokeStyle=fg+'70';g.lineWidth=1;
  g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,.45*h);g.fill();g.stroke();
  if(dot)disk(g,x-w*.5+fs*.83,y,fs*.291,dot);
  painter.label(g,msg,x+(dot?.44:0)*fs,y,fs,'center',fg);
  g.restore()
 }
 function nodeRect(){
  const w=min(343,max(min(153,W*.389),min(W*.248,H*.568)));
  const h=min(H*.42,w*.526+22,W<620?max(78,bot-16):H*.337);
  return {x:W-w-max(4,W*.011),y:max(4,H*.017),w,h}
 }
 function presentation(x,y,w,h,big){
  if(!carrier)return;
  const a=now-nodeAt,f=big?1:sm(0,.5,a);
  const fs=big?bound(min(h*.071,W*.043),14,26):bound(w*.063,11,18);
  g.save();g.globalAlpha*=f;
  if(!big){
   g.shadowColor='#3b4c6c25';g.shadowBlur=12;g.shadowOffsetY=4;
   g.fillStyle='#fcfefffb';g.beginPath();g.roundRect(x,y,w,h,fs*.87);g.fill();
   g.shadowColor='transparent';g.strokeStyle='#6496b7';g.lineWidth=1.2;g.stroke();
   g.beginPath();g.roundRect(x+.8,y+.8,w-1.6,fs*1.85,[fs*.80,fs*.80,0,0]);g.fillStyle='#e3f2ff';g.fill();
   painter.label(g,'リンパ節での抗原提示',x+w/2,y+fs*.99,fs,'center','#205477');
  }
  const bar=big?0:fs*1.94;
  drawPresentation(g,x+2,y+bar,w-4,h-bar-3,a,(cx,cy,diam)=>{
   const q={...carrier,rot:.15,flow:.15,drive:.12,meal:null,target:null,entry:false,antigen:true,motion:a,cycle:a*2.7};
   painter.cell(g,q,cx,cy,diam)
  },carrier.strain);
  g.restore()
 }
 function zoom(c,labels){
  const depth=H-102,cx=W*.5,cy=H*.5;
  const z=min(W*.79,max(35,depth*.79))/max(c.s,1);
  g.fillStyle='#fff5ee';g.fillRect(0,0,W,H);
  g.fillStyle=grad(g.createRadialGradient(cx,cy,0,cx,cy,H*.6),[0,'#fffaf7'],[1,c.trip?'#e1f3ff':'#ffe2df']);
  g.fillRect(0,0,W,H);
  if(c.trip===4){
   const w=min(W*.97,(H-92)*1.95,960);
   presentation((W-w)/2,(H-w*.51)/2,w,w*.51,true);return
  }
  if(c.entry||c.trip>=2){
   const a=c.entry?min(z*.66,4.6):min(z*.70,4.1);
   const vX=c.entry?c.x:bound(c.x,0,W*.965);
   g.save();
   g.translate(cx,cy);g.scale(a,a);g.translate(-vX,-c.y);
   // Continue the visible lumen across the edges when following a cell.
   const left=c.rolling?Math.min(0,Math.floor((vX-cx/a)/W)):0;
   const right=c.rolling?Math.max(0,Math.floor((vX+cx/a)/W)):0;
   g.beginPath();g.rect(left*W,0,(1+right-left)*W,H);g.clip();
   if(c.entry){
    for(let j=left;j<=right;j++){g.save();g.translate(j*W,0);drawCirculation(true);g.restore()}
   }
   else drawLymph();
   drawCell(c,c.x,c.y,1);
   g.restore();
   return
  }
  shadow(cx,cy,c.s*z,c.s*z);
  if(c.k===0&&signals.some(p=>p.owner===c)){
   signalDots(c,z,cx,cy,true);if(labels&&(H>=340||W>650))signalKey(max(63,H*.145),true)
  }
  drawCell(c,cx,cy,z);
  if(c.target){
   const b=c.target,dx=b.x-c.x,dy=b.y-c.y;
   const x=cx+z*dx,y=cy+z*dy;
   if(x>-z*R&&x<W+z*R&&y>40&&y<H-45)painter.bacterium(g,x,y,b.r*R*z,b.angle,b.strain)
  }
  if(c.corpse&&!c.engulf){
   const b=c.corpse,px=cx+z*(b.x-c.x),py=cy+z*(b.y-c.y);
   if(py>30&&py<H-36)drawDying(g,b,px,py,b.s*z,1)
  }
 }
 function drawLymph(){
  const {lx,ly,diam}=lymph(),age=traveler?now-traveler.travelAt:0;
  drawLymphVessel(g,W,H,lx,ly,diam,now,sm(5,6.58,age)*(1-sm(7.48,8.84,age)))
 }
 function observePus(){
  g.fillStyle='#fff6eb';g.fillRect(0,0,W,H);
  drawPus(g,W*.50,H*.50,min(W*.62,(H-100)*1.23),pus.amount,now)
 }
 function draw(focus=-1,labels=true){
  paintedLabels.length=0;
  if(focus===-2&&pus){observePus();return}
  const chosen=team[focus];
  if(chosen&&(!chosen.gone||chosen.trip===4)){
   zoom(chosen,labels);return
  }
  backdrop();g.drawImage(ground,0,0,W,H);
  drawRedness();drawCirculation();drawLymph();
  signalDots(team[0]);
  const fs=captionSize(),{lx,ly,diam}=lymph();
  const px=pus?pus.x*W:0,py=pus?bot+(limitY()-bot)*pus.y:0;
  if(pus)drawPus(g,px,py,base*.89,pus.amount,now);
  for(const c of team)if(tissue(c))shadow(c.x,c.y,c.s,c.s);
  for(const b of bacteria)if(b.zone<2)painter.bacterium(g,b.x,b.y,R*b.r,b.angle,b.strain);
  for(const c of team)if(tissue(c)&&!c.corpse)drawCell(c,c.x,c.y,1);
  for(const c of team)if(c.entry&&!c.rolling&&!c.gone)drawCell(c,c.x,c.y,1);
  for(const b of bacteria)if(b.zone===2)painter.bacterium(g,b.x,b.y,R*b.r,b.angle,b.strain);
  for(const c of team)if(c.death&&!c.gone&&!c.collected?.engulf){
   g.save();if(c.fate==='pus')g.globalAlpha*=1-sm(2.81,5.12,now-c.diedAt);
   drawCell(c,c.x,c.y,1);g.restore()
  }
  for(const c of team)if(tissue(c)&&c.corpse)drawCell(c,c.x,c.y,1);
  if(traveler)drawCell(traveler,traveler.x,traveler.y,1);
  if(!labels)return;
  if(signals.length)signalKey(top+(bot-top)*.71);
  if(!cut&&episode)badge('傷口が閉じた',W*.5,top+(bot-top)*.50,'#985646',fs);
  if(cut&&elapsed>26.3)badge('傷口が閉じる',W*.5,bot+fs*1.18,'#985646',fs);
  const low=ly+diam*.56+fs;
  badge('リンパ管',lx+(W-lx)*.56,min(low,limitY()-fs),'#1f6189',fs);
  if(traveler){
   const a=now-leavingAt;
   const label=a<5.45?'細菌'+traveler.strain+'の断片':'リンパ節へ';
   const labelH=traveler.y-.63*traveler.s-fs;
   badge(label,traveler.x,bound(labelH,bot+fs*1.1,limitY()-fs),'#92410a',fs,a<5.45?'#ff9716':null)
  }
  if(pus&&pus.amount>.25){
   const offset=(py-base*.25>bot+fs*2)?-1:1;
   badge('膿（うみ）',px,py+offset*(base*.215+fs*.7),'#885715',fs);
  }
  const active=team.find(c=>c.entry&&!c.rolling&&!c.monocyte&&c.entryTime<2.81);
  if(active&&now-openedAt<7.8&&(!mono||!mono.entry)){
   const x=junction(active),v=H-vesselHeight(),y=H-vesselHeight()*.36;
   const sign=x>W*.63?-1:1;
   const tx=x+sign*(fs*5.37+vesselHeight()*.41);
   g.save();g.lineWidth=1.8;g.strokeStyle='#984247';g.beginPath();
   g.moveTo(x+sign*min(vesselHeight()*.45,diameter(active)*.25),v+vesselHeight()*.135);
   g.lineTo(x+sign*(fs*1.63+vesselHeight()*.41),y);g.stroke();g.restore();
   badge('内皮細胞のすき間',tx,y,'#963b41',fs);
  }
  const clearOfPus=(x,y)=> !pus||pus.amount<.25||
    abs(px-x)>6.3*fs||abs(py+(py-base*.25>bot+fs*2?-1:1)*(base*.215+fs*.7)-y)>fs*2.21;
  const dead=team.find(c=>c.death===1&&!c.gone&&now-c.diedAt>.33);
  const clearing=team.find(c=>c.engulf>0&&c.engulf<4.15);
  if(dead&&(!traveler||W>680)&&(!pus||now-pus.start>2)){
   const dy=dead.y>bot+.35*(limitY()-bot)?-1:1;
   const y=dead.y+dy*(dead.s*.40+fs*.87);
   if(clearOfPus(dead.x,y)&&(!traveler||hypot(traveler.x-dead.x,traveler.y-y)>fs*7))badge('好中球の死',dead.x,y,'#6c466d',fs)
  }else if(clearing&&(!pus||W>610||now-pus.start>4)){
   const dy=clearing.y>bot+.47*(limitY()-bot)?-1:1;
   const y=clearing.y+dy*(clearing.s*.48+fs*.78);
   if(clearOfPus(clearing.x,y))badge('死細胞の処理',clearing.x,y,'#815313',fs)
  }
  if(mono&&(mono.monocyte||now-monoEnd<2)){
   const m=mono;
   const msg=m.entry?'単球':m.monocyte?'単球が分化中':'単球由来のマクロファージ';
   const tint=m.monocyte?'#3c5486':'#845106';
   const size=fs*(W<480&&m.derived?.93:1),hw=(msg.length*.5+.65)*size;
   const yy=bound(m.y-(m.s*.54+fs*1.22),bot+fs,limitY()-fs);
   const axis=m.x<W*.5?1:-1;
   let xx=m.x,cost=Infinity;
   // Keep the leader clear of the other annotations and nearby nuclei.
   for(const offset of [0,-.55,.55,-1,1,-1.6,1.6]){
    const x=bound(m.x+axis*offset*hw,hw+3,W-hw-3);
    let weight=abs(offset)*1.4;
    for(const label of paintedLabels){
     if(abs(label.y-yy)<(label.h+size*1.68)/2+2 && abs(label.x-x)<label.w/2+hw+1)weight+=100;
    }
    for(const q of team)if(!q.gone&&!q.entry&&q!==m){
     const d=hypot(max(0,abs(x-q.x)-hw),max(0,abs(yy-q.y)-size*.84));
     weight+=max(0,.36-d/q.s)*9
    }
    if(weight<cost){xx=x;cost=weight}
   }
   const dir=Math.atan2(yy-m.y,xx-m.x);
   g.save();g.beginPath();g.moveTo(xx,yy);g.lineTo(m.x+cos(dir)*m.s*.39,m.y+sin(dir)*m.s*.39);g.lineWidth=1.4;g.strokeStyle=tint;g.stroke();g.restore();
   badge(msg,xx,yy,tint,size);
  }
  if(carrier&&carrier.trip===4&&nodeAt>=0){
   const {x,y,w,h}=nodeRect();
   if(now-nodeAt<7.5||!bacteria.some(b=>b.zone<2))presentation(x,y,w,h,false);
   else badge('リンパ節',W-fs*3,top*.48,'#205477',fs)
  }
 }
 function hit(x,y){
  if(carrier&&carrier.trip===4){
   const r=nodeRect();
   if(x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h)return team.indexOf(carrier)
  }
  if(traveler&&hypot(x-traveler.x,y-traveler.y)<traveler.s*.65)return team.indexOf(traveler);
  if(pus&&hypot((x-pus.x*W)*.7,y-(bot+pus.y*(limitY()-bot)))<base*.36)return -2;
  if(x>lymph().lx&&abs(y-lymph().ly)<lymph().diam*.7&&carrier)return team.indexOf(carrier);
  let best=.58,result=-1;
  team.forEach((c,i)=>{if(c.gone||c.collected?.engulf)return;
   const d=hypot(x-c.x,y-c.y)/c.s;if(d<best){best=d;result=i}});
  return result
 }
 function info(){return {team,mono,monoStart,monoEnd,bacteria,cut,elapsed,now,gap,top,bot,R,W,H,enteredAt,trigger,release,inflamed,signals,vh:vesselHeight(),age:trigger<0?-1:now-trigger,episode,sealedAt,carrier,traveler,nodeAt,leavingAt,lastExit,deathCount,cleared,pus,clearedAt,lastDeath,openedAt,entered,delivered,closeTime,openings:openGates(),lymph:lymph()}}
 resize(canvas.width/scale,canvas.height/scale,scale);reset();
 return {step,draw,injure,add,counts,reset,resize,info,hit};
}

// Free particles diffuse with a small fluid drift. There are no self-propelled
// virions and no conversion of free particles into NK targets. NK contact
// permits receptor sampling, which does not by itself trigger degranulation.
function lyticContact(g,x,y,s,X,Y,d,time){
 const a=Math.atan2(Y-y,X-x),distance=hypot(Y-y,X-x);
 const tx=max(.42*s,distance-.4*d);
 g.save();g.translate(x,y);g.rotate(a);
 const alpha=sm(.28,.95,time)*(1-sm(2.44,3.12,time));
 if(alpha>0){
  g.globalAlpha*=alpha;
  g.strokeStyle='#ffe4a4';g.lineWidth=s*.056;g.lineCap='round';
  g.beginPath();g.moveTo(.415*s,-.132*s);g.quadraticCurveTo(.49*s,0,.415*s,.132*s);g.stroke();
  for(let j=0;j<12;j++){
   const p=unit((time-.55-j*.12)/.83);
   if(p<=0||p>=1)continue;
   const xx=mix(.27*s,tx+.125*d,p),yy=(j%4-1.5)*.067*s*(.9+.25*cos(5*p+j));
   disk(g,xx,yy,max(2,s*.032),j%2?'#ef4d78':'#ffb326');g.strokeStyle='#fff5da';g.lineWidth=max(.7,s*.008);g.stroke()
  }
 }
 g.restore()
}
function createViralDefense({canvas,images,makeCanvas,seed,scale=1}){
 const g=canvas.getContext('2d'), painter=makeCellRenderer(makeCanvas,images);
 const random=noise(seed==null?Math.random()*4294967295:seed);
 const between=(a,b)=>mix(a,b,random()),bound=(x,a,b)=>min(b,max(a,x));
 let W,H,dpr,sky,ground,painted=-1,top,bot,slit,gap=0,R,vh,depth,D,now=0;
 let episode=0,cut=false,elapsed=0,sealedAt=-100,enteredAt=-1,flow=0;
 let added=0,intercepted=0,dead=0,taken=0,cleansed=0,firstInfection=-1,lastUptake=-100,lastClear=-100;
 let team=[],hosts=[],particles=[],macs=[],nk;
 const closeTime=30;
 function layout(){
  for(const h of hosts){
   h.x=W*(.5+.186*(h.i-2));h.y=bot+depth*(.26+.058*abs(h.i-2))+.014*D*sin(now*.87+h.i);
   h.s=D*(.96+.04*cos(4*h.i));
  }
  for(const q of macs)q.s=1.04*D;
  if(nk)nk.s=.81*D
 }
 function resize(w,h,d=1){
  const pw=W,ph=H,pt=top,pb=bot,pd=depth;
  W=max(180,w);H=max(140,h);dpr=d;
  canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);
  g.setTransform(d,0,0,d,0,0);g.imageSmoothingQuality='high';
  top=H*(W/H<1.13?.194:.177);
  bot=top+min(98,max(26,H*(W/H<1.13?.108:.129)));
  vh=min(86,max(26,H*.113));depth=H-bot-vh;
  D=min(.168*W,.389*depth);R=bound(min(W*.019,H*.0155),4.1,11.7);
  slit=min(W*.207,max(W*.084,(bot-top)*1.7));
  gap=cut?slit*sm(.04,.89,elapsed)*(1-sm(27,30,elapsed)):0;
  if(pw){
   for(const p of [...particles,...macs,nk]){
    if(!p)continue;
    p.x*=W/pw;
    p.y=p.y<pt?p.y*top/pt:p.y<pb?top+(p.y-pt)*(bot-top)/(pb-pt):bot+(p.y-pb)*depth/pd
   }
  }
  layout();
  if(nk?.target&&nk.contact>=0)Object.assign(nk,contactSpot(nk.target));
  sky=makeCanvas(canvas.width,canvas.height);ground=makeCanvas(canvas.width,canvas.height);
  painted=-1;paintBase()
 }
 function reset(){
  episode=elapsed=now=gap=flow=added=intercepted=dead=taken=cleansed=0;cut=false;
  sealedAt=lastClear=lastUptake=-100;enteredAt=firstInfection=-1;painted=-1;particles=[];
  hosts=Array.from({length:5},(_,i)=>({i,k:1,infectedAt:-1,hitAt:-1,diedAt:-1,absorbed:0,removed:false,regrow:-100,checkedAt:-100}));
  nk={k:2,x:.545*W,y:bot+.765*depth,angle:-PI/2,contact:-1,target:null,rest:0,
    phase:'patrol',profile:null,releaseAt:-1,activationAt:-1,nextCheck:0,lastSpared:-100,sparedCount:0};
  macs=[.245,.795].map((x,i)=>({k:0,x:x*W,y:bot+depth*.75,i,variant:i,rot:0,cycle:i*2,flow:0,motion:0,drive:.14,
    cargo:[],target:null,corpse:null,engulf:0}));
  team=[...macs,nk,...hosts];layout();
  // Start near a normal cell so even an immediate injury shows a first
  // inhibitory encounter before particles traverse the damaged barrier.
  const start=contactSpot(hosts[2]);
  nk.x=start.x+.085*D;nk.y=start.y+.184*D;
  add()
 }
 function add(){
  for(let i=0;i<20;i++){
   const n=W<510?5:10;
   particles.push({x:48+(W-50-R*1.5)*((i%n)+between(.12,.88))/n,
    y:R*1.2+(top-R*2.4)*(floor(i/n)+between(.12,.88))/(20/n),r:between(.85,1.1),
    zone:0,lane:between(-.4,.4),vx:0,vy:0,depart:elapsed+between(.1,8.5),phase:between(0,7),age:0})
  }
  added+=20
 }
 function injure(){
  if(cut)return;
  cut=true;elapsed=0;episode++;enteredAt=-1;
  for(const p of particles)if(!p.zone)p.depart=between(.08,8.4);
  if(episode>1)for(const h of hosts)if(h.removed){
   h.infectedAt=h.hitAt=h.diedAt=-1;h.removed=false;h.absorbed=0;h.regrow=now;h.checkedAt=-100
  }
 }
 function counts(){
  return {total:added,outside:particles.filter(p=>p.zone<2).length,inside:intercepted,
   eating:hosts.filter(h=>h.infectedAt>=0&&h.diedAt<0).length,done:dead}
 }
 function infectOrPass(p){
  for(const h of hosts){
   if(h.removed||h.absorbed>=4||h.diedAt>=0||h.hitAt>=0||abs(h.i-2)===2)continue;
   if(hypot(p.x-h.x,p.y-h.y)>h.s*.458+p.r*R*.48)continue;
   if(h.infectedAt<0){
    h.infectedAt=now;h.entryAngle=Math.atan2(p.y-h.y,p.x-h.x);
    if(firstInfection<0)firstInfection=now
   }
   h.absorbed++;taken++;return true
  }
  return false
 }
 function diffuse(p,dt){
  const pad=p.r*R,center=.5*W;
  const jitter=R*26*sqrt(dt);
  p.vx=p.vx*(1-8*dt)+between(-1,1)*jitter;p.vy=p.vy*(1-8*dt)+between(-1,1)*jitter;
  const dx=p.vx*dt,dy=p.vy*dt;
  if(!p.zone){
   const f=cut&&elapsed<26?sm(p.depart-.4,p.depart+.85,elapsed):0;
   const ax=center+gap*p.lane-p.x,ay=top+1.4*pad-p.y;
   const v=f*min(3.3,W*.15/max(1,hypot(ax,ay)));
   p.x=bound(p.x+dx+dt*v*ax,45+pad,W-pad);p.y=max(pad,p.y+dy+dt*v*ay);
   if(p.y>=top-pad){
    if(cut&&elapsed<26&&abs(p.x-center)<gap*.5-pad)p.zone=1;
    else p.y=top-pad
   }
  }else if(p.zone===1){
   p.x=bound(p.x+.47*dx,center-gap*.5+pad,center+gap*.5-pad);
   p.y+=max((bot-top)*.74,(bot+pad-p.y)/max(.03,27-elapsed))*dt+.32*dy;
   if(p.y>=bot+pad){
    p.zone=2;p.y=bot+pad;
    if(enteredAt<0)enteredAt=now;
    p.spread=p.lane*W*.56+between(-1,1)*.057*W;
   }
  }else{
   p.age+=dt;
   const drift=1-sm(.25,1.55,p.age);
   p.x=bound(p.x+dx+dt*drift*p.spread,pad,W-pad);
   p.y=bound(p.y+dy+dt*depth*(.27*drift+.044),bot+pad,bot+depth-pad);
   // At contact the two possible sinks are uptake by a scavenger or entry
   // into a susceptible host. Free particles are not all equally infectious.
   for(const m of macs)if(!m.corpse&&hypot(m.x-p.x,m.y-p.y)<.416*m.s+pad*.4){
     m.cargo.push({t:now,a:Math.atan2(p.y-m.y,p.x-m.x)});lastUptake=now;
     intercepted++;return false
   }
   if(infectOrPass(p))return false
  }
  return true
 }
 function move(q,x,y,v,dt){
  const dist=hypot(x-q.x,y-q.y),k=min(1,v*dt/max(.001,dist));
  q.x+=k*(x-q.x);q.y+=k*(y-q.y);
  return dist-v*dt<=1
 }
 function infectionProgress(h){
  return h.infectedAt<0?0:.09+.91*sm(.11,3.9,now-h.infectedAt)
 }
 function contactSpot(h){
  const a=h.i===2?.10:abs(h.i-2)===1?(h.i-2)*.38:0;
  const d=.458*h.s+.444*nk.s;
  return {x:h.x+sin(a)*d,y:h.y+cos(a)*d}
 }
 function sampleCandidate(){
  // Tissue stress biases the patrol. Receptor signals are evaluated only
  // after a physical contact, including when a healthy neighbour is sampled.
  let choice=null,best=-Infinity;
  for(const h of hosts){
   if(h.removed||h.hitAt>=0||h.diedAt>=0||now-h.regrow<1.4)continue;
   const stress=infectionProgress(h);
   if(stress<.61&&(now<nk.nextCheck||now-h.checkedAt<7))continue;
   const d=hypot(nk.x-h.x,nk.y-h.y)/W;
   const score=3.4*stress-d-.06*abs(2-h.i)+.01*min(8,now-h.checkedAt);
   if(score>best){choice=h;best=score}
  }
  return choice
 }
 function separate(){
  const n=nk;
  n.target.checkedAt=now;
  n.target=null;n.profile=null;n.phase='patrol';
  n.contact=n.releaseAt=n.activationAt=-1;n.rest=now+.56;n.nextCheck=now+4.3
 }
 function patrol(dt){
  const n=nk;
  if(!n.target&&now>n.rest){
   n.target=sampleCandidate();
   if(n.target)n.phase='approach'
  }
  const h=n.target;
  if(!h){
   const x=W*(.51+.162*sin(now*.49)),y=bot+depth*(.683+.06*cos(.93*now));
   move(n,x,y,max(D*.66,W*.087),dt);n.angle=-PI*.5+.33*sin(now*.94);return
  }
  const {x,y}=contactSpot(h);
  const contact=move(n,x,y,max(D*.85,W*.116),dt);
  n.angle=Math.atan2(h.y-n.y,h.x-n.x);
  if(!contact)return;
  if(n.contact<0){n.phase='checking';n.contact=now}
  const infection=infectionProgress(h),t=now-n.contact;
  n.profile=nkProfile(infection);
  if(n.phase==='checking'){
   if(n.profile.attack&&infection>0){
    if(n.activationAt<0)n.activationAt=now;
    if(now-n.activationAt>=.72){n.phase='attacking';n.releaseAt=now}
   }else{
    n.activationAt=-1;
    if(t>=(infection>0?1.08:.38)){
     n.phase='inhibited';
     if(!infection){n.lastSpared=now;n.sparedCount++}
    }
   }
  }
  if(n.phase==='inhibited'){
   if(t>=1.62)separate();
   return
  }
  if(n.phase==='attacking'){
   const release=now-n.releaseAt;
   if(release>=1.69&&h.hitAt<0)h.hitAt=now;
   if(release>3.15)separate()
  }
 }
 function scavenge(m,dt){
  m.cycle+=3.5*dt;m.motion=now+3*m.i;m.cargo=m.cargo.filter(c=>now-c.t<2.35);
  const other=macs[1-m.i];
  if(!m.corpse){
   m.corpse=hosts.find(h=>!h.removed&&h.diedAt>=0&&now-h.diedAt>.65&&other.corpse!==h&&
    (m.i? h.i>=2:h.i<=2))||null
  }
  if(m.corpse){
   const h=m.corpse,dx=h.x-m.x,dy=h.y-m.y,a=Math.atan2(dy,dx);
   if(!m.engulf){
    const d=hypot(dx,dy),f=max(0,d-m.s*.41);
    m.rot=a+PI/2;m.flow=a;m.drive=.52;
    if(move(m,m.x+cos(a)*f,m.y+sin(a)*f,max(W*.089,D*.69),dt))m.engulf=.001
   }else if((m.engulf+=dt*1.27)>4.42){
    h.removed=true;m.engulf=0;m.corpse=null;lastClear=now;cleansed++
   }
   return
  }
  let best=Infinity,b=null;
  for(const p of particles)if(p.zone===2){
   const d=hypot(m.x-p.x,m.y-p.y)+(m.i?p.x<W*.5:p.x>W*.5)*.14*W;
   if(d<best&&other.target!==p){best=d;b=p}
  }
  const x=b?b.x:W*((m.i?.795:.215)+.075*sin(now*.65+3*m.i));
  const y=b?b.y:bot+depth*(.68+.071*sin(now*.84+2*m.i));
  const a=Math.atan2(y-m.y,x-m.x);
  m.rot+=Math.atan2(sin(a+PI/2-m.rot),cos(a+PI/2-m.rot))*dt*3.2;
  m.flow=a;m.drive=b?.64:.28;m.target=b;
  move(m,x,y,b?max(D*.55,W*.061):max(D*.32,W*.044),dt);
  for(const q of [nk,other,...hosts]){
   if(q.removed||q.diedAt>=0)continue;
   const d=hypot(q.x-m.x,q.y-m.y)||.01,sep=(q.s+m.s)*.428;
   if(d<sep){
    const shift=min((sep-d)*dt*14,D*.9*dt);
    m.x+=(m.x-q.x)/d*shift;m.y+=(m.y-q.y)/d*shift
   }
  }
  m.x=bound(m.x,m.s*.47,W-m.s*.47);m.y=bound(m.y,bot+m.s*.424,bot+depth-.442*m.s)
 }
 function tick(dt){
  now+=dt;flow+=dt*.85;layout();
  if(cut){
   elapsed+=dt;gap=slit*sm(.04,.89,elapsed)*(1-sm(27,closeTime,elapsed));
   if(elapsed>=closeTime){cut=false;sealedAt=now;gap=0;elapsed=closeTime}
  }
  particles=particles.filter(p=>diffuse(p,dt));
  patrol(dt);
  for(const h of hosts)if(h.hitAt>=0&&h.diedAt<0&&now-h.hitAt>2.24){h.diedAt=now;dead++}
  for(const m of macs)scavenge(m,dt)
 }
 function step(dt){const n=Math.ceil(dt*36);for(let i=0;i<n;i++)tick(dt/n)}
 // Shared skin drawing inserted at build time.
 function paintBase(){
  const b=sky.getContext('2d'),rng=noise(188);
  b.setTransform(dpr,0,0,dpr,0,0);
  b.fillStyle=grad(b.createLinearGradient(0,0,0,H),[0,'#e7eafb'],[top/H,'#f4f4ff'],[bot/H,'#ffdfdd'],[.54,'#fff4ed'],[.77,'#fff7f1'],[1,'#ffe0db']);
  b.fillRect(0,0,W,H);
  for(let i=0;i<36;i++){
   const r=H*(.06+rng()*.23),x=rng()*W,y=bot+rng()*H;
   b.fillStyle=grad(b.createRadialGradient(x,y,0,x,y,r),[0,i%2?'#ffffffba':'#ffdbc845'],[1,'#fff7f200']);b.fillRect(x-r,y-r,2*r,2*r);
  }
  for(let side of [-1,1]){
   b.save();b.translate(side>0?0:W,0);b.scale(side,1);
   for(let j=0;j<10;j++){
    const a=rng()*W*.24,y=bot+H*(.12+rng()*.66);
    b.lineWidth=.8+rng()*3.2;b.strokeStyle=j%3?'#eeac8e25':'#ffffffcd';
    b.beginPath();b.moveTo(-20,y);b.bezierCurveTo(55+a,y-H*.19,0,y+H*.13,a+W*.18,H+10);b.stroke()
   }
   b.restore()
  }
  for(let i=0;i<W*H/925;i++){
   const x=rng()*W,y=rng()*H;
   disk(b,x,y,.45+rng()*1.42,y>top?'#cf794a1d':'#4d93a124')
  }
  for(let j=0;j<65;j++){
   const x=rng()*W,y=rng()*H,r=rng()*15+3;
   b.fillStyle=grad(b.createRadialGradient(x,y,0,x,y,r),[0,'#ffffffa6'],[.86,'#ffffff55'],[1,'#ffffff00']);b.fillRect(x-r,y-r,2*r,2*r)
  }
 }
 function backdrop(){
  if(painted===gap)return;
  painted=gap;
  const b=ground.getContext('2d');
  b.setTransform(1,0,0,1,0,0);b.drawImage(sky,0,0);
  b.setTransform(dpr,0,0,dpr,0,0);
  if(gap>0){
   const rr=min(W*.31,slit*1.32);
   b.fillStyle=grad(b.createRadialGradient(W/2,bot,0,W/2,bot,rr),[0,'#ef947428'],[1,'#ffc2ae00']);
   b.save();b.globalAlpha=unit(gap/slit);b.fillRect(W*.5-rr,top,2*rr,2*rr);b.restore()
  }
  drawSkin(b,W,top,bot,gap);
  const size=bound(min(W*.026,H*.034),12,19),x=bound(W*.021,9,38);
  painter.label(b,'体外',x,top*.5,size,'left','#37617a');
  painter.label(b,'体内',x,bot+size*1.3,size,'left','#935b48');
  const fs=bound(size*.91,11.5,17),cy=top+(bot-top)*.213;
  b.fillStyle='#fffaf0de';b.beginPath();b.roundRect(x-5,cy-fs*.76,fs*3+11,fs*1.54,5);b.fill();
  painter.label(b,'角質層',x,cy,fs,'left','#8a492d');
  if(gap>.61*slit){
   let x=W/2+gap*.5+fs*.58;
   b.fillStyle='#fff7edd9';b.beginPath();b.roundRect(x-3,cy-fs*.76,fs*2+7,fs*1.54,5);b.fill();
   painter.label(b,'傷口',x,cy,fs,'left','#ac3529')
  }
 }
 function drawMacro(m,x,y,d){
  painter.cell(g,m,x,y,d);
  for(const c of m.cargo){
   const t=now-c.t,k=sm(0,1.16,t),r=d*(.421-.252*k);
   const px=x+r*cos(c.a),py=y+r*sin(c.a);
   g.save();g.globalAlpha*=1-sm(1.37,2.35,t);
   disk(g,px,py,d*.091,'#fff8e3');g.lineWidth=max(1,d*.005);g.strokeStyle='#aa7c41';g.stroke();
   drawVirion(g,px,py,.076*d*(1-sm(1.12,2.33,t)),t);g.restore()
  }
  if(m.engulf){
   const a=m.engulf,k=sm(1.48,3.16,a);
   g.save();g.globalAlpha*=1-sm(2.76,4.18,a);
   const theta=m.rot-PI*.5,dx=.41-.28*k;
   drawHost(g,x+cos(theta)*d*dx,y+sin(theta)*d*dx,d*(.87-.5*k),now,1,1,m.corpse.i);
   g.restore()
  }
 }
 function host(h,x,y,d){
  if(h.removed)return;
  const t=now-h.infectedAt;
  const inf=infectionProgress(h);
  const death=h.hitAt<0?0:sm(.08,2.76,now-h.hitAt);
  drawHost(g,x,y,d*sm(0,1.4,now-h.regrow),now,inf,death,h.i);
  if(h.infectedAt>=0&&t<1.5){
   const a=h.entryAngle,r=d*mix(.45,.24,sm(0,1.41,t));
   g.save();g.globalAlpha*=1-sm(.8,1.47,t);
   drawVirion(g,x+cos(a)*r,y+sin(a)*r,.081*d,now);g.restore()
  }
 }
 function killer(x,y,d,X,Y,diam){
  const t=nk.phase==='attacking'?now-nk.releaseAt:0;
  drawNK(g,x,y,d,now,nk.angle,sm(0,.8,t)*(1-sm(2.6,3.22,t)));
  if(nk.target&&t>0)lyticContact(g,x,y,d,X,Y,diam,t)
 }
 function zoom(q){
  const room=H-(H<320?88:150);
  const cx=W/2,cy=H/2+(H>=320?13:0),d=min(W*.69,max(45,room*.83));
  g.fillStyle=grad(g.createLinearGradient(0,0,0,H),[0,'#eef7fd'],[1,'#fff1ea']);g.fillRect(0,0,W,H);
  if(q.k===0){drawMacro(q,cx,cy,d);return}
  const h=q===nk?nk.target:q;
  if(!h)return killer(cx,cy,d);
  if(nk.target===h){
   const z=min(room/max(1,abs(h.y-nk.y)+D),W*.92/(abs(h.x-nk.x)+D),d/D*.77);
   const x=(nk.x-h.x)*z*.5,y=(nk.y-h.y)*z*.5;
   host(h,cx-x,cy-y,h.s*z);killer(cx+x,cy+y,nk.s*z,cx-x,cy-y,h.s*z)
  }else host(h,cx,cy,d)
 }
 function tag(txt,x,y,color){
  const fs=bound(min(H*.030,W*.032),11,16);
  g.save();g.font='600 '+fs+'px "Noto Sans CJK JP",sans-serif';
  const w=g.measureText(txt).width+fs*1.1;
  x=bound(x,w/2+4,W-w/2-4);y=bound(y,bot+fs,H-vh-fs);
  g.beginPath();g.roundRect(x-w/2,y-fs*.83,w,fs*1.66,fs*.68);
  g.fillStyle='#ffffffef';g.fill();g.strokeStyle=color+'55';g.lineWidth=1;g.stroke();
  painter.label(g,txt,x,y,fs,'center',color);g.restore()
 }
 function draw(focus=-1,labels=true){
  if(team[focus]&&!team[focus].removed)return zoom(team[focus]);
  backdrop();g.drawImage(ground,0,0,W,H);
  drawVenule(g,W,H,vh,0,flow,makeCanvas);
  const u=venuleLayout(W,H).u;
  for(let j=0;j<3;j++){
   const x=((W+vh)*(j+.32)/3+flow*u*1.34)%(W+vh)-vh*.5;
   const y=H-vh*(.41+.028*sin(now*1.7+j));
   if(j===2)drawMonocyte(g,x,y,vh*.61,now,0,now*.39);
   else painter.cell(g,{k:1,variant:j+1,drive:.09,rot:now*.41+j,motion:now+j,flow:0,cycle:now},x,y,vh*.642)
  }
  const fs=bound(min(H*.031,W*.033),11,17);
  painter.label(g,'血管内',bound(W*.021,9,30),H-vh*.385,fs,'left','#8f3440');
  for(const h of hosts)if(!macs.some(m=>m.corpse===h&&m.engulf))host(h,h.x,h.y,h.s);
  for(const m of macs)drawMacro(m,m.x,m.y,m.s);
  killer(nk.x,nk.y,nk.s,nk.target?.x,nk.target?.y,nk.target?.s);
  for(const p of particles)drawVirion(g,p.x,p.y,p.r*R,p.phase+now*.54);
  if(!labels)return;
  const h=nk.target||hosts.find(q=>q.infectedAt>=0&&!q.removed&&q.diedAt<0)||hosts[2];
  const healthy=h.infectedAt<0;
  if(!h.removed&&h.diedAt<0)tag(healthy?'健康な細胞':h.hitAt>=0?'細胞死へ':'感染細胞',h.x,h.y-.55*h.s-fs*.85,healthy?'#85442d':'#97235d');
  const action=nk.phase==='inhibited'?'NK細胞・攻撃せず':nk.phase==='attacking'?'NK細胞・攻撃中':'NK細胞';
  tag(action,nk.x,nk.y+nk.s*.52+fs*.79,nk.phase==='attacking'?'#a84909':'#086186');
  const collecting=macs.find(m=>m.engulf);
  if(collecting&&W>450)tag('死細胞の処理',collecting.x,collecting.y+collecting.s*.48+fs,'#8a5916');
  if(!cut&&episode)painter.label(g,'傷口が閉じた',W*.5,(top+bot)/2,fs,'center','#985646')
 }
 function hit(x,y){
  let found=-1,d=.59;
  team.forEach((q,i)=>{const r=hypot(q.x-x,q.y-y)/q.s;if(!q.removed&&r<d){d=r;found=i}});
  return found
 }
 function info(){return {viral:true,team,hosts,nk,macs,particles,W,H,R,now,cut,elapsed,gap,episode,top,bot,closeTime,enteredAt,
  sealedAt,added,taken,dead,intercepted,firstInfection,lastUptake,lastClear,cleansed}}
 resize(canvas.width/scale,canvas.height/scale,scale);reset();
 return {step,draw,injure,add,counts,reset,resize,info,hit}
}

// Membrane close-ups. The NK viewer shows one target across the full field.
function nkStage(t){return t<2.5?0:t<5.7?1:2}
function drawRecognition(g,painter,scene,t,caseName){
 const label=(txt,x,y,size,col)=>painter.label(g,txt,x,y,size,'center',col);
 const ink='#243f5b',blue='#1b518e',amber='#933e0a',violet='#644496';
 function edge(y,up,kind,w=432){
  const colors={
   host:['#fff0dd','#fdc99e','#ba6c54'],infected:['#fff0f1','#f0b9d8','#ad5183'],
   nk:['#defaff','#83d8ee','#207fa2'],ctl:['#f2ecff','#ceb9f7','#7253ac']
  }[kind];
  g.save();g.translate(0,y);g.scale(1,up?-1:1);
  g.fillStyle=grad(g.createLinearGradient(0,0,0,118),[0,colors[1]],[1,colors[0]]);
  g.fillRect(-1,0,w+3,245);
  g.fillStyle=colors[2]+'45';g.fillRect(0,-6,w,13);
  g.strokeStyle=colors[2];g.lineWidth=1.7;
  for(let i=0;i<w/13+1;i++){
   const x=i*13+2.4*sin(t*1.4+i*.58);
   for(const sign of [-1,1]){
    g.beginPath();g.moveTo(x,6*sign);g.lineTo(x-2,1*sign);g.moveTo(x+2,6*sign);g.lineTo(x+3,1*sign);g.stroke();
    disk(g,x,sign*7,5.25,colors[2]);disk(g,x,sign*7,4.1,colors[0]);disk(g,x-1,sign*7-1,2.25,colors[1])
   }
  }
  g.restore()
 }
 function receptor(x,y,len,type){
  const act=type==='activate',ctl=type==='tcr',dark=act?'#9a480b':ctl?'#694497':'#1b569e';
  const light=act?'#ffb144':ctl?'#b89ade':'#65bde6';
  g.save();g.translate(x,y);g.scale(len/100,len/100);g.lineCap='round';g.lineJoin='round';
  const arm=(x1,y1,x2,y2,w)=>{
   g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);
   for(const [c,s] of [[dark,w],[light,w-5]]){g.lineWidth=s;g.strokeStyle=c;g.stroke()}
   g.beginPath();g.moveTo(x1-w*.15,y1);g.lineTo(x2-w*.15,y2);g.lineWidth=w*.13;g.strokeStyle='#ffffff9e';g.stroke()
  };
  if(ctl){
   for(const side of [-1,1]){
    arm(side*10,-13,side*10,29,12);arm(side*11,32,side*13,49,25);
    arm(side*14,70,side*17,86,31)
   }
  }else if(act){
   arm(0,-16,0,50,14);arm(0,45,0,71,23);
   arm(-2,79,-24,110,18);arm(2,79,24,110,18)
  }else{
   // An inhibitory receptor contacting the side of the class I complex.
   arm(18,-16,18,41,14);arm(19,38,26,67,23);arm(30,78,39,107,22)
  }
  g.restore()
 }
 function guide(x1,y1,x2,y2,color){
  g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.lineWidth=2.7;g.strokeStyle=color;g.stroke();
  disk(g,x2,y2,4.6,color)
 }
 function mhcPanel(right){
  const title=right?'感染細胞':'健康な細胞',body=right?'infected':'host';
  const color=right?'#992657':'#82421e',pep=right?'ウイルス由来の断片':'自己由来の断片',pc=right?'#ab1359':'#006963';
  const z=sm(3.12,4.48,t);
  if(z<1){
   g.save();g.globalAlpha=1-sm(3.3,4.22,t);
   const sz=238+500*z,cy=216+.485*500*z;
   drawHost(g,216,cy,sz,t,right?1:0,0,0,'preserved');
   const reach=cy-sz*.48;
   g.strokeStyle=pc;g.lineWidth=3;g.setLineDash([7,5]);
   g.beginPath();g.arc(216,reach,30+5*sin(2*t)+109*z,0,TAU);g.stroke();g.setLineDash([]);
   label(pep,216,34,30,pc);
   label(title,216,380,31,color);g.restore()
  }
  if(!z)return;
  g.save();g.globalAlpha=sm(3.42,4.35,t);
  const join=right?sm(7.65,9.85,t):0;
  const base=293+1.7*sin(.9*t),x=216+4*sin(.9*t),end=base-117;
  edge(base,false,body);
  if(join>0){
   const y=end-114-208*(1-join);
   edge(y,true,'ctl');receptor(x,y,111,'tcr');
   label('キラーT細胞',216,y-38,28,violet)
  }
  for(const p of [46,398])surfaceMolecule(g,p+4*sin(.68*t+p),base,63,0,'self',true);
  surfaceMolecule(g,x,base,117,0,right?'viral':'self',true);
  if(join<.28){
   g.save();g.globalAlpha*=1-sm(.005,.25,join);
   label(pep,216,79,31,pc);guide(216,108,x,right?end-8:end+8,pc);g.restore()
  }
  if(join>.93){
   g.save();g.globalAlpha*=sm(.93,1,join);
   label('受容体',340,122,25,violet);guide(301,135,x+28,149,violet);g.restore()
  }
  label('MHCⅠ',323,213,25,blue);guide(281,214,x+42,214,blue);
  label(title,216,342,31,color);
  label(right?(join>.94?'この組み合わせを認識':'ウイルス由来も提示'):'自分の断片を提示',216,386,26,pc);
  g.restore()
 }
 // One target per run. The positions of the receptors never swap between
 // examples; the less prominent group stays visible as a spatial reference.
 function signalPanel(kind){
  const infected=kind==='reduced'||kind==='preserved';
  const high=nkProfile(infected?1:0,kind==='preserved').attack;
  const stage=nkStage(t);
  const contact=sm(.32,2.52,t),top=69+53*contact,by=327;
  const accent=high?amber:blue,action=high?'攻撃する':'攻撃しない';
  const signal=high?'活性化の信号':'抑制の信号';
  edge(by,false,infected?'infected':'host',864);edge(top,true,'nk',864);
  const pulse=(a,x,y)=>{
   const u=(t-2.5-a*.35)/1.47;
   if(u<=0||u>=2)return;
   const v=u%1;
   g.save();g.globalAlpha=sm(0,.15,v)*(1-sm(.8,1,v));
   const yy=mix(y,top-36,v);
   const hue=high?'#bb4f04':'#0a5297';
   disk(g,x,yy,21.5,'#ffffffef');disk(g,x,yy,17.5,hue);
   g.beginPath();g.moveTo(x-9,yy);g.lineTo(x+9,yy);
   if(high){g.moveTo(x,yy-9);g.lineTo(x,yy+9)}
   g.lineWidth=5;g.strokeStyle='#fff';g.lineCap='round';g.stroke();g.restore()
  };
  for(const [i,x] of [84,227,632,774].entries()){
   const act=i>=2,main=act===high;
   const bound=act?high:(!high||i===0);
   const align=(act?-1:1)*20*(1-contact);
   g.save();
   if(!main)g.globalAlpha=bound?.55:.18;
   if(bound)surfaceMolecule(g,x,by,101,0,act?'stress':infected&&i===0?'viral':'self',true);
   receptor(x+align,top,act?105:111,act?'activate':'inhibit');
   if(bound&&main&&stage===1)pulse(i%2,x+(act?0:20),top+94);
   g.restore()
  }
  label('NK細胞',432,top*.47,41,ink);
  label(infected?'感染細胞':'健康な細胞',432,376,41,infected?'#91285c':'#82421e');
  if(stage===0){
   label(high?'攻撃を促す目印':'攻撃を抑える目印',high?427:441,193,32,accent);
   label(high?'ストレス分子':'MHCクラスⅠ',high?427:441,253,33,accent);
   if(high)guide(545,261,597,265,amber);
   else guide(326,257,268,259,blue)
  }else if(stage===1){
   label(signal,441,220,37,accent);
   const x=high?602:283;
   guide(high?555:332,191,x,175,accent)
  }else{
   label(high?'活性化が優位':'抑制が優位',438,187,34,accent);
   label(action,438,250,46,ink)
  }
 }
 g.save();
 g.fillStyle=grad(g.createLinearGradient(0,0,0,418),[0,'#f4fcff'],[.5,'#fffefd'],[1,'#fff6f4']);g.fillRect(0,0,864,418);
 // Matched targets with preserved class I and weak activating signals.
 // Only the effector cell changes between the two views.
 function comparePanel(killer){
  const color=killer?violet:blue, title=killer?'キラーT細胞':'NK細胞';
  const zoom=sm(2.9,3.48,t)*(1-sm(8.5,9.1,t));
  if(zoom<1){
   const contact=sm(.35,2.84,t)*(1-sm(killer?11.97:9.33,killer?14.2:11.2,t));
   const y=120+16*contact,dy=278;
   drawHost(g,216,dy,178,t,1,killer?sm(11.48,15.62,t):0,0,'preserved');
   const release=killer?sm(8.83,9.95,t)*(1-sm(11.4,12.16,t)):0;
   drawNK(g,216,y,135,t,PI/2,release,killer);
   if(killer)lyticContact(g,216,y,135,216,dy,178,t-9.04);
   if(t<3.48){
    g.save();g.strokeStyle='#a52761';g.lineWidth=3;g.setLineDash([6,5]);
    g.beginPath();g.arc(216,194,24+42*zoom,0,TAU);g.stroke();g.restore()
   }
   label(title,216,27,32,color);
   const result=killer?(t<12?'顆粒の中身を放出':'アポトーシス'):'攻撃せず離れる';
   label(t<4?'感染細胞':result,216,390,31,t<4?'#992657':color)
  }
  if(zoom<=0)return;
  g.save();g.globalAlpha=zoom;g.fillStyle='#fff';g.fillRect(0,0,432,418);
  const dock=sm(3.75,5.32,t),top=(killer?85:104)-27*(1-dock);
  edge(top,true,killer?'ctl':'nk');edge(302,false,'infected');
  for(const x of [53,379])surfaceMolecule(g,x,302,63,0,'self',true);
  surfaceMolecule(g,216,302,104,0,'viral',true);
  receptor(216,top,111,killer?'tcr':'inhibit');
  const col=killer?'#a11658':blue;
  if(dock>.87){
   const a=sm(.87,1,dock);
   g.save();g.globalAlpha*=a;g.lineWidth=4;g.strokeStyle=col;
   g.beginPath();g.ellipse(killer?216:256,killer?199:227,killer?56:27,killer?32:28,0,0,TAU);g.stroke();
   const u=(t-5.3)/1.15;
   if(!killer&&u>=0&&u<2){
    const yy=mix(193,62,u%1);
    g.globalAlpha*=sin(PI*(u%1));disk(g,235,yy,19,blue);
    g.fillStyle='#fff';g.fillRect(225,yy-2,20,4)
   }
   g.restore()
  }
  label(title,216,27,32,color);
  if(dock<.93){
   label('ウイルス由来の断片',216,342,29,'#a11658');
   label('＋ MHCクラスⅠ',216,385,29,blue)
  }else{
   label(killer?'断片とMHCクラスⅠ':'MHCクラスⅠから',216,342,29,col);
   label(killer?'の組み合わせを認識':'抑制の信号',216,385,29,color)
  }
  g.restore()
 }
 if(scene===10){signalPanel(caseName);g.restore();return}
 for(const i of [0,1]){
  g.save();g.translate(432*i,0);g.beginPath();g.rect(0,0,432,418);g.clip();
  if(scene===12)comparePanel(i);else mhcPanel(i);g.restore()
 }
 g.fillStyle='#a6bbc9';g.fillRect(430,0,4,418);g.restore()
}

function drawLesson6(g,painter,k,t,caseName='healthy'){
 if(k===9||k===10)return drawRecognition(g,painter,k,t,caseName);
 const W=864,H=418;
 const note=(str,x,y,col='#354f65',sz=26)=>painter.label(g,str,x,y,sz,'center',col);
 const mac={k:0,rot:0,variant:0,drive:.25,motion:t,cycle:t*3.17,flow:-PI/2,entry:false};
 g.save();g.fillStyle=grad(g.createLinearGradient(0,0,0,H),[0,'#fff9f3'],[1,k===6?'#ffe4de':'#f7e6ef']);g.fillRect(0,0,W,H);
 if(k===6){
  const v=135,y=H-v,x=venuleJunction(W,H,W*.47);
  const stop=1-Math.pow(1-unit(t/2.8),1.54),exit=sm(3,6,t),progress=sm(6.05,9.94,t);
  const cy=y+v*.59-16*stop-208*exit;
  const cx=mix(85,x,stop)+99*sm(5.75,10.84,t);
  const s=87+38*exit+81*progress;
  const gate=sm(2.26,3.64,t)*(1-sm(4.9,6.15,t));
  drawVenule(g,W,H,v,1,t,mk,[{x,half:36*gate}]);
  const fade=sm(.67,1,progress);
  if(fade<1){
   g.save();g.globalAlpha=1-fade;drawMonocyte(g,cx,cy,s,t,progress,0,gate>.01?(y+v*.095-cy)/s:null);g.restore()
  }
  if(fade>0){
   g.save();g.globalAlpha=fade;mac.rot=.69;mac.flow=.69;painter.cell(g,mac,cx,cy,s);g.restore()
  }
  note('血管内',90,389,'#792b3c',23);
  note('組織',67,46,'#844639',24);
  const title=t<2.36?'血流に乗る単球':t<3.2?'血管壁に接着':t<5.5?'内皮細胞の間を通過':t<6.85?'組織に入った単球':t<9.4?'分化する単球':'マクロファージ';
  note(title,t<5.5?W*.49:W*.25,t<5.5?101:151,t<8.65?'#2d548e':'#865109',29);
  if(t<5.5){g.save();g.setLineDash([4,6]);g.lineWidth=2.6;g.strokeStyle='#507398';g.beginPath();g.moveTo(W*.49,125);g.lineTo(max(25,cx),cy-s*.54);g.stroke();g.restore()}
 }else if(k===7){
  g.strokeStyle='#d0b7ba';g.setLineDash([5,7]);g.lineWidth=2;g.beginPath();g.moveTo(432,32);g.lineTo(432,386);g.stroke();g.setLineDash([]);
  note('マクロファージ',215,40,'#825116');note('体の細胞',648,40,'#883a50');
  const a=sm(0,3.45,t),b=sm(3.15,5.74,t),z=sm(5.6,8.2,t);
  mac.rot=PI*.5;mac.flow=PI*.5;
  painter.cell(g,mac,177,209,240);
  const xx=378-102*a-62*b, yy=185+21*a-49*b;
  if(b>0){
   g.save();g.globalAlpha=b*(1-sm(7.55,9.14,t));
   disk(g,xx,yy,25,'#fff9df');g.lineWidth=2.5;g.strokeStyle='#b6824a';g.stroke();g.restore()
  }
  if(z<1)drawVirion(g,xx,yy,21*(1-z),t);
  if(z>.02&&t<9){
   g.save();g.globalAlpha=1-sm(7.61,9,t);
   for(let i=0;i<8;i++)disk(g,xx+15*z*cos(2.4*i),yy+14*z*sin(2.4*i),3.4,'#d34e85');g.restore()
  }
  drawHost(g,681,209,255,t,sm(3.7,9.1,t),0,2);
  if(t<5.82){
   g.save();g.globalAlpha=1-sm(4.45,5.82,t);drawVirion(g,477+98*a+44*b,223-12*a+24*b,21-8*b,t);g.restore()
  }
  note(t<3.1?'細胞外の粒子':t<5.96?'取り込み':'粒子を分解',216,373,'#87551c');
  note(t<3.1?'細胞外の粒子':t<5.96?'感染が成立':'細胞内で増殖',648,373,'#98205b')
 }else{
  const x=133+238*sm(.12,3.02,t)-148*sm(6.31,9.07,t),y=206+8*sin(1.75*t)*(1-sm(1,3,t));
  const target=588,diam=265,sz=218;
  drawHost(g,target,206,diam,t,1,sm(5.65,9.97,t),2);
  drawNK(g,x,y,sz,t,0,sm(2.95,4.05,t)*(1-sm(5.8,6.39,t)));
  lyticContact(g,x,y,sz,target,206,diam,t-3);
  note('NK細胞',min(316,x),48,'#09577e',27);
  note(t<6?'感染細胞':t<9?'アポトーシス':'死んだ細胞の断片',618,48,'#922657',27);
  const detail=t<2.85?'感染細胞に近づく':t<3.95?'活性化の信号が抑制を上回る':t<6.26?'接触した面に顆粒の中身を放出':t<9.26?'NK細胞が離れ、感染細胞が縮む':'感染細胞が死に、ウイルスの増殖が止まる';
  note(detail,432,378,'#493267',26)
 }
 g.restore()
}

// Compare two independent encounters under the same conditions. Use the
// live cell renderer for the uptake phase, including closure of the cup.
function patternNote(t){
 if(t<3.4)return 'オレンジ色の突起はAとBで形が違います。青い四角で示した構造はどちらの細菌にもあります。';
 if(t<6.5)return '食細胞の受容体が、AとBに共通する構造を認識します。ここでは、取り込みにつながる受容体の一例を示しています。';
 return (t<12?'マクロファージ':'好中球')+'が細菌Aと細菌Bをそれぞれ取り込みます。抗体が結合していなくても、食作用が起こることがあります。'
}
function drawPattern(g,painter,t){
 const ink='#173f59',navy='#173f86',zoom=sm(5.8,6.7,t);
 const title=(s,x,y,c=ink,fs=30)=>painter.label(g,s,x,y,fs,'center',c);
 g.save();
 g.fillStyle=grad(g.createLinearGradient(0,0,0,418),[0,'#f8fdfc'],[1,'#e1f2f2']);
 g.fillRect(0,0,864,418);g.fillStyle='#c3dedf';g.fillRect(431,0,2,418);
 for(const [x,type] of [[216,'A'],[648,'B']]){
  const col=type==='A'?'#006d66':'#633e9b';
  title('細菌'+type,x,30,col,32);
  if(zoom<1){
   g.save();g.globalAlpha=1-zoom;
   const f=sm(2.65,4.65,t),r=125,cy=142+34*f,mark=cy+.68*r;
   const lip=290-26*f,base=lip+56,show=sm(2.6,3.4,t);
   painter.bacterium(g,x,cy,r,0,type);
   g.save();g.beginPath();g.rect(x-215,0,430,418);g.clip();
   // Membrane and an open binding site beneath the shared surface motif.
   g.fillStyle=grad(g.createLinearGradient(0,base-20,0,418),[0,'#ffe394'],[1,'#fff1d4']);
   g.strokeStyle='#c28832';g.lineWidth=5;
   g.beginPath();g.moveTo(x-225,base+30);g.bezierCurveTo(x-100,base-11,x+100,base-11,x+225,base+30);
   g.lineTo(x+225,440);g.lineTo(x-225,440);g.fill();g.stroke();
   g.lineJoin='round';g.lineCap='round';g.beginPath();
   g.moveTo(x-21,lip-21);g.lineTo(x-21,lip+6);g.lineTo(x+21,lip+6);g.lineTo(x+21,lip-21);
   g.moveTo(x,lip+6);g.lineTo(x,base+10);
   g.lineWidth=15;g.strokeStyle='#174676';g.stroke();g.lineWidth=8;g.strokeStyle='#61b8d7';g.stroke();
   if(show){
    g.strokeStyle='#116599';g.lineWidth=3;g.beginPath();g.arc(x,mark-5,36+3*sin(t*6),0,TAU);g.stroke();
    title('受容体',x+99,lip+12,navy,27);
    g.beginPath();g.moveTo(x+26,lip+5);g.lineTo(x+53,lip+11);g.stroke()
   }else{
    title('共通の目印',x-113,mark+31,navy,27);
    g.strokeStyle=navy;g.lineWidth=3;g.beginPath();g.moveTo(x-44,mark+25);g.lineTo(x-7,mark-3);g.stroke()
   }
   title(f===1?'どちらも認識':'食細胞の表面',x,379,ink,29);
   g.restore();g.restore()
  }
  if(zoom>0){
   const k=t<12?0:1,u=k?t-12:t-6.5,a=mix(7.25,16.55,sm(.4,4.95,u));
   const size=282,cx=x,cy=224;
   g.save();g.globalAlpha=zoom;
   painter.cell(g,{k,variant:0,motion:u*.6,cycle:u,drive:.19,flow:0,rot:0,meal:{strain:type},a},cx,cy,size);
   title(k?'好中球':'マクロファージ',cx,389,k?'#8a3774':'#79430c',28);
   g.restore()
  }
 }
 g.restore()
}
function mealClock(t){
 // Slow the membrane fusion and digestion in the close-up only.
 return t<4?7.25+1.35*t:t<7?12.65+1.2*(t-4):t<11?16.25+.825*(t-7):min(22.98,19.55+.75*(t-11))
}
function drawMealLesson(g,painter,t){
 const a=mealClock(t),z=macMeal(a),zoom=sm(4.44,7.23,t),size=mix(346,1310,zoom);
 const px=mix(432+346*z.x,382,zoom),py=mix(227+346*z.y,195,zoom);
 const x=px-size*z.x,y=py-size*z.y,r=size*z.r;
 const bx=x+size*z.lx,by=y+size*z.ly;
 g.save();g.fillStyle=grad(g.createLinearGradient(0,0,0,418),[0,'#fffaf3'],[1,'#ffe8dc']);g.fillRect(0,0,864,418);
 painter.cell(g,{k:0,variant:0,motion:.42*t,cycle:t,drive:.19,flow:0,rot:0,meal:{strain:currentBacteria()==='B'?'B':'A'},a},x,y,size);
 function callout(name,tx,ty,X,Y,color,opacity=1){
  if(opacity<=0)return;
  g.save();g.globalAlpha*=opacity;
  const dx=tx<X?1:-1,elbow=tx+dx*(name.length*15+9);
  g.lineWidth=3;g.lineJoin='round';g.strokeStyle=color;
  g.beginPath();g.moveTo(elbow,ty);g.lineTo(elbow+dx*15,ty);g.lineTo(X,Y);g.stroke();
  disk(g,X,Y,5.2,'#fff');disk(g,X,Y,3.6,color);
  painter.label(g,name,tx,ty,29,'center',color);g.restore()
 }
 const green=currentBacteria()==='B'?'#643d92':'#00685f',gold='#844906',blue='#174a96';
 callout('マクロファージ',145,297,x-117,y+46,gold,1-sm(4.1,4.65,t));
 callout('仮足',687,110,px+44,py+5-24*sm(8.1,11.2,a),gold,1-sm(11.48,12.33,a));
 if(a<20.8)callout(currentBacteria()==='B'?'細菌B':'細菌A',mix(190,122,zoom),mix(59,105,zoom),px-.54*r,py-.16*r,green,1-sm(19.8,20.8,a));
 callout('食胞',mix(684,651,zoom),mix(98,51,zoom),px+.49*r,py-r*(.54+.33*zoom),gold,sm(12.52,13.04,a)*(1-sm(17.05,17.51,a)));
 if(a<18)callout('リソソーム',715,mix(289,168,zoom),bx+.20*size*z.lr,by-.89*size*z.lr,blue,sm(14.0,15.15,a)*(1-sm(17.25,17.65,a)));
 if(a>=17.5&&a<19.65)callout('膜の融合',709,127,px+.977*r,py+.21*r,blue,sm(17.65,18,a)*(1-sm(19.05,19.65,a)));
 if(a>19.05){
  const u=sm(19.86,21.7,a),v=sm(21.96,22.96,a),theta=z.angle+.08*sin(3*a)*u;
  const rad=r*(.80-.56*u+.40*v);
  callout('分解酵素',702,132,px+rad*cos(theta)+9,py+rad*sin(theta)-6,blue,sm(19.25,19.8,a));
  callout('細菌の断片',126,89,px-.50*r,py-.34*r,green,sm(21.4,22.2,a))
 }
 g.restore()
}

const scenes5=[
 ['血管から出る','好中球が血管の外へ','血流に乗る好中球の一部が、炎症の起きた場所で血管壁に沿って転がり、接着します。形を変えて内皮細胞の間を通り抜け、組織に出ます。',8],
 ['リンパ管へ','樹状細胞と抗原のゆくえ','細菌に由来する抗原の断片（橙色）を追いましょう。',28.5],
 ['樹状細胞の提示','リンパ節での抗原提示','樹状細胞が、細菌のタンパク質の断片（橙色）をMHCクラスⅡ（青）に載せて提示します。対応するヘルパーT細胞の受容体は、この組み合わせを認識します。',6.5],
 ['好中球の死','食作用を終えた好中球','好中球は活性酸素や酵素などを使って細菌を殺し、分解します。殺菌の過程で自身が傷つく場合もあります。ここでは核が凝縮し、細胞が縮むアポトーシスの一例を示します。',10],
 ['死細胞の処理','マクロファージによる除去','黄色のマクロファージが仮足を伸ばして、死んだ好中球を包み込み、分解します。この働きは炎症が治まるのを助けます。',8],
 ['膿の形成','膿（うみ）に含まれるもの','死んだ好中球や壊れた組織のかけらなどが、体液とともに集まったものが膿です。死んだ好中球のすべてが膿になるわけではありません。',7.6],
 ['単球の分化','単球からマクロファージへ','血液中の単球の一部が組織に入り、マクロファージに分化します。組織には傷ができる前から暮らしているマクロファージもいます。',11],
 ['ウイルス感染','細胞外の粒子と細胞内での増殖','左ではマクロファージが細胞外のウイルス粒子を取り込みます。右ではウイルスが感染し、細胞の仕組みを利用して増えます。細胞内にいる間は、外から粒子だけを食作用で取り除くことはできません。',10],
 ['NK細胞の攻撃','NK細胞が感染細胞を攻撃','NK細胞は細胞表面から受け取る信号の組み合わせで攻撃するかを決めます。接触面にパーフォリンやグランザイムを放出し、感染細胞にアポトーシス（細胞死）を起こさせます。',12],
 ['MHCクラスⅠ','体の細胞も抗原を提示する','ほとんどの有核細胞は、MHCクラスⅠ（青）に自己由来の断片（青緑）を載せて提示します。感染するとウイルス由来の断片（ピンク）も提示され、その断片とMHCの組み合わせを、対応するキラーT細胞が認識します。',12],
 ['NK細胞の認識','NK細胞は何を認識する？','健康な細胞の表面にあるMHCクラスⅠに注目しましょう。',9],
 ['食作用と分解','マクロファージの食作用',macNote(7.25),17],
 ['NKとキラーT','NK細胞とキラーT細胞','同じ感染細胞を左右で比較します。',17],
 ['共通の目印','食細胞は何を認識する？',patternNote(0),17.5]
];
// In mixed mode, follow the cell that actually left the tissue. Before its
// first capture the guided scene uses A as one example.
let transportedStrain='A';
function journeyStrain(){return transportedStrain}
function journeyNote(t){
 const source='細菌'+journeyStrain();
 if(t<5.1)return '樹状細胞が'+source+'を包み込む様子を、右の拡大図で見てみましょう。';
 if(t<8.8)return '細胞内で'+source+'のタンパク質が分解されます。橙色の短い断片に注目しましょう。';
 if(t<13.7)return '断片を青いMHCクラスⅡに載せ、細胞の表面へ運びます。';
 if(t<22)return '樹状細胞は、'+source+'の断片を表面に示したまま、リンパ管を通ってリンパ節へ向かいます。';
 return 'リンパ節で、対応するヘルパーT細胞の受容体が、'+source+'の断片とMHCクラスⅡの組み合わせを認識します。'
}
function dendriticJourney(g,painter,dc,t,text){
 const strain=dc.strain=journeyStrain(),blue='#21587f',orange='#984307';
 if(t>=22){
  dc.drive=.13;
  drawPresentation(g,26,10,812,398,(t-22)*.56,(x,y,d)=>painter.cell(g,dc,x,y,d),strain);
  return
 }
 const u=t-13.4,travel=sm(0,8.62,u),zoomOut=sm(12.25,14,t);
 const x=mix(222,125+659*travel,zoomOut),y=mix(212,219+14*sin(t*2.6)*(1-travel),zoomOut);
 const size=mix(325,mix(207,158,sm(2.35,4.34,u)),zoomOut);
 const a=dc.a=Math.min(24.45,4.82+1.66*t),inside=sm(12.57,16.25,a);
 dc.rot=mix(.4,.65,zoomOut);dc.flow=mix(dc.rot,PI/2,zoomOut);
 dc.drive=mix(.14,.49,zoomOut);
 dc.meal=a<24.45?{strain}:null;dc.antigen=!dc.meal;
 let px=.024*inside*size,py=mix(-.236,-.16,inside)*size;
 dc.follow=(dx,dy)=>{px=dx;py=dy};
 if(zoomOut){
  g.save();g.globalAlpha*=zoomOut;
  drawLymphVessel(g,864,418,469,216,208,t,sm(2.45,3.77,u)*(1-sm(5.33,6.79,u)));
  text('リンパ管',551,366,blue);text('リンパ節へ →',746,366,blue);g.restore()
 }
 if(a<7.25)py-=size*.19*(1-sm(4.82,7.25,a));
 function drawCell(){
  painter.cell(g,dc,x,y,size);
  if(a<7.25)painter.bacterium(g,x-sin(dc.rot)*py,y+cos(dc.rot)*py,size*.068,dc.rot+.10*cos(a*2.45),strain)
 }
 drawCell();
 if(zoomOut<1){
  const cx=x+cos(dc.rot)*px-sin(dc.rot)*py,cy=y+sin(dc.rot)*px+cos(dc.rot)*py;
  const r=39-6*sm(7.7,10,t),X=642,Y=209,R=136;
  g.save();g.globalAlpha*=1-zoomOut;
  // Redraw the moving region at lens resolution, using the same time and geometry.
  g.strokeStyle='#478f9b';g.lineWidth=2;g.beginPath();
  g.moveTo(cx,cy-r);g.lineTo(X,Y-R);g.moveTo(cx,cy+r);g.lineTo(X,Y+R);g.stroke();
  g.save();g.beginPath();g.arc(X,Y,R,0,TAU);g.clip();
  g.fillStyle='#effaff';g.fillRect(X-R,Y-R,2*R,2*R);
  g.translate(X,Y);g.scale(R/r,R/r);g.translate(-cx,-cy);drawCell();g.restore();
  g.beginPath();g.arc(cx,cy,r,0,TAU);g.stroke();g.lineWidth=3;g.beginPath();g.arc(X,Y,R,0,TAU);g.stroke();
  text('樹状細胞',207,383,'#176a4d',28);
  text(a<13?'細菌'+strain+'の取り込み':a<18.6?'細菌'+strain+'の分解':'細菌'+strain+'由来の抗原の断片',X,37,a<18.6?blue:orange,29);
  if(a>=13)text(a<18.6?'食胞':a<20.8?'MHCクラスⅡに載せる':'細胞の表面へ',X,382,blue,28);
  g.restore()
 }
 if(zoomOut){
  g.save();g.globalAlpha*=zoomOut;
  text('細菌'+strain+'由来の断片',max(165,min(698,x)),54,orange,28);
  g.restore()
 }
}

function drawLesson5(g,painter,k,t,caseName='healthy'){
 if(k===12)return drawRecognition(g,painter,k,t,caseName);
 if(k===13)return drawPattern(g,painter,t);
 if(k===11)return drawMealLesson(g,painter,t);
 if(k>=6)return drawLesson6(g,painter,k,t,caseName);
 const W=864,H=418;
 const cell=(kind,variant=0)=>({k:kind,rot:0,variant,drive:.26,motion:t,cycle:t*3.17,flow:0,entry:false});
 const q=cell(1,2),dc=cell(2),mac=cell(0);
 dc.antigen=true;dc.rot=.15;dc.flow=.15;dc.drive=.14;
 const text=(txt,x,y,color='#473863',fs=26)=>painter.label(g,txt,x,y,fs,'center',color);
 const change=sm(.23,2.58,t);
 g.save();g.fillStyle=grad(g.createLinearGradient(0,0,0,H),[0,k===1||k===2?'#effaff':'#fff6ee'],[1,k===1||k===2?'#daf0ff':'#ffe4dc']);g.fillRect(0,0,W,H);
 if(k===0){
  const v=123+64*change,wall=H-v,shift=sm(2.75,6.76,t),x=venuleJunction(W,H,430);
  const open=sm(1.42,2.82,t)*(1-sm(5.55,7.14,t));
  const s=mix(98,181,sm(3,6.28,t)),cx=mix(86,x,1-Math.pow(1-unit(t/2.38),1.75)),y=wall+v*(.57-.12*sm(1.87,3.55,t))-shift*(v*.45+110);
  g.fillStyle='rgba(243,106,92,'+(.154*change)+')';g.fillRect(0,0,W,wall);
  drawVenule(g,W,H,v,change,t,mk,[{x,half:52*open}]);
  q.entry=true;q.waist=(wall+v*.105-y)/s;q.drive=.17+.66*open;
  painter.cell(g,q,cx,y,s);
  text('組織',74,46,'#8b4b45');text('血管内',87,375,'#852b3b');
  text('内皮細胞',712,wall-29,'#994a49',24);
  if(open>.54){
   g.beginPath();g.moveTo(x+54,wall+v*.12);g.lineTo(x+155,wall+v*.52);g.strokeStyle='#843e35';g.lineWidth=2.8;g.stroke();
   text('すき間',x+203,wall+v*.53,'#813431',25)
  }
 }else if(k===1){
  dendriticJourney(g,painter,dc,t,text)
 }else if(k===2){
  dc.strain=journeyStrain();
  drawPresentation(g,26,10,812,398,Math.min(9,t*.56),(x,y,d)=>painter.cell(g,dc,x,y,d),dc.strain)
 }else if(k===3){
  q.rot=.66;q.flow=.66;q.a=7.3+min(1,t/5.2)*17.15;q.meal=t<5.2;
  const f=sm(5.65,8.96,t);
  g.save();g.globalAlpha=1-sm(0,.45,f);
  if(f<.45)painter.cell(g,q,432,202,287);g.restore();
  drawDying(g,q,432,202,287,f);
  text(t<1.75?'細菌を包み込む':t<5.3?'活性酸素や酵素が働く':t<7.52?'核が凝縮する':'死んだ好中球',432,382,'#864071',26)
 }else if(k===4){
  const f=sm(0,2,t),a=max(0,(t-2)*.85),x=230+117*f,y=205;
  mac.rot=PI*.5;mac.flow=mac.rot;mac.engulf=a<4.45?a:0;mac.drive=.22;
  painter.cell(g,mac,x,y,282);
  const pull=sm(1.45,2.82,a),fade=sm(2.7,4.38,a);
  const px=mix(522,x+117,sm(0,1.1,a))-89*pull,py=y+36*pull,r=mix(49,30,sm(0,1.13,a))*(1-.51*fade);
  g.save();g.globalAlpha=1-fade;
  if(a>1.55){disk(g,px,py,r*1.19,'#fff5db');g.strokeStyle='#bd874c';g.lineWidth=2.7;g.stroke()}
  drawDying(g,q,px,py,r*3.9,1);g.restore();
  text('マクロファージ',x,384,'#875519',24);
  if(t<3.3)text('死んだ好中球',635,106,'#764276',24);
  else text(t<5.6?'取り込み':'分解',651,192,'#875519',27)
 }else{
  const a=sm(0,3.2,t);
  for(const [x,y,ph] of [[323,205,0],[424,185,.54],[532,218,.74]]){
   const f=sm(.3+ph,3.29+ph,t);
   if(f<.5){g.save();g.globalAlpha=1-sm(0,.43,f);painter.cell(g,{...q,variant:floor(ph*6)},x,y,119);g.restore()}
   g.save();g.globalAlpha=1-sm(3.89,5.34,t);
   drawDying(g,q,x,y,119,f);g.restore()
  }
  const fill=sm(3.05,6.72,t);
  if(fill>.0001){g.save();g.globalAlpha=sm(3.05,4.52,t);drawPus(g,432,215,394,fill*6,t);g.restore()}
  text(t<3.78?'好中球の死':'膿（うみ）',432,58,'#8e591b',28);
  text(t<3.78?'細胞が縮み、核が細かく分かれる':'死んだ好中球・組織のかけら・体液など',432,363,'#7c4b29',23)
 }
 g.restore();
 function boundX(n,lo,hi){return min(hi,max(n,lo))}
}

;
const $=id=>document.getElementById(id);
const surfaceCanvas=$('front'),scene=$('scene'),legend=$('legend'),manual=$('guide');
const mk=(width,height)=>{const c=document.createElement('canvas');c.width=width;c.height=height;return c};
let sim,running=true,speed=1,focusIndex=-1,frameTime=0,feedbackUntil=0,prevState='';
const order=['total','outside','inside','eating','done'];
function rateText(){return String(speed)+'×'}
function write(el,s){if(el.textContent!==s)el.textContent=s}
function message(title,text){
 const heading=$('caption').firstElementChild;
 heading.style.color=title==='サイトカインの分泌'?'#ac4702':title==='炎症'?'#b33e35':'';
 write(heading,title);write($('caption').lastElementChild,text);
}
let viral=false,images6,legendKind='';
let bacterialChoice='mixed';
function currentBacteria(){return bacterialChoice}
function selectBacteria(choice){
 bacterialChoice=choice;
 for(const button of $('strains').children)button.setAttribute('aria-pressed',String(button.dataset.strain===choice))
}
function miniIcon(name){
 const c=mk(96,96),g=c.getContext('2d');
 if(name==='単球')drawMonocyte(g,48,48,93,1,0);
 if(name==='NK細胞')drawNK(g,48,48,93,1);
 if(name==='体の細胞')drawHost(g,48,48,88,1);
 return c.toDataURL()
}
function mode(next,initial=false,keepHash=false){
 if(!initial&&next===viral)return;
 viral=next;
 const saved=initial?!matchMedia('(prefers-reduced-motion: reduce)').matches:running;
 $('app').classList.toggle('viral',viral);
 $('modeBacteria').setAttribute('aria-pressed',String(!viral));$('modeVirus').setAttribute('aria-pressed',String(viral));
 const labels=viral?['投入粒子','体外粒子','取り込み','感染細胞','細胞死']:['細菌の総数','体外','体内','食作用中','分解済み'];
 $('numbers').setAttribute('aria-label',viral?'ウイルス粒子と感染した細胞の数':'細菌の数');
 order.forEach((id,i)=>{$(id).parentElement.firstChild.nodeValue=labels[i]});
 $('scene').setAttribute('aria-label',viral?'ウイルス感染と自然免疫':'傷口の細菌と自然免疫');
 surfaceCanvas.setAttribute('aria-label',viral?'ウイルスの侵入、食細胞の取り込み、細胞内での増殖、健康な細胞と感染細胞の抗原提示、NK細胞の認識と攻撃':'細菌の侵入、炎症、好中球の遊走、単球の分化、抗原提示、死細胞の処理と膿の形成');
 const label=viral?'ウイルスを追加':'さらに細菌を追加';
 $('addName').textContent=label;$('add').setAttribute('aria-label',label+'（20個）');
 legend.replaceChildren();legendKind='';
 const names=viral?['マクロファージ','体の細胞','NK細胞']:['マクロファージ','好中球','樹状細胞','単球'];
 names.forEach((name,i)=>{
  const btn=document.createElement('button'),img=document.createElement('img');
  img.alt='';img.src=(!viral&&i<3||!i)?sourceFiles[i][0]:miniIcon(name);
  btn.innerHTML='<span>'+name+'</span><svg class="ico"><use href="#i-zoom"/></svg>';
  btn.prepend(img);btn.setAttribute('aria-label',name+'を拡大');btn.setAttribute('aria-pressed','false');
  btn.onclick=()=>choose(i);legend.append(btn)
 });
 const rect=scene.getBoundingClientRect();
 surfaceCanvas.width=rect.width;surfaceCanvas.height=rect.height;
 sim=(viral?createViralDefense:createDefense)({canvas:surfaceCanvas,images:images6,makeCanvas:mk});
 feedbackUntil=0;focusIndex=-1;$('focus').hidden=$('zoomNote').hidden=true;
 if(!initial&&!keepHash&&location.protocol!=='file:')history.replaceState(null,'',location.pathname+location.search+(viral?'#virus':'#bacteria'));
 resize();play(saved)
}
function iconIndex(q){return !q?-1:!viral&&q.monocyte?3:q.k}
function legendFocus(q){
 const selected=iconIndex(q);
 if(selected===legendKind)return;
 legendKind=selected;
 [...legend.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===selected)))
}
function describeVirus(s,u){
 const h=u.nk.target;
 if(u.now<feedbackUntil)return message('ウイルスを20個追加',u.cut?'体外に加え、計'+s.total+'個になりました。':'傷口が閉じている間、粒子は体外にとどまります。');
 if(h&&u.nk.phase==='inhibited')return message('抑制が優位','NK細胞は攻撃せずに離れます。青いMHCクラスⅠに注目しましょう。');
 if(!u.episode)return message('健康な細胞の表面','青緑の印は自分のタンパク質の断片です。ケガの前後で比べましょう。');
 if(u.cut&&u.enteredAt<0)return message('傷口からの侵入',s.outside?'ウイルス粒子が周囲の液体とともに移動します。':'「ウイルスを追加」で粒子を増やせます。');
 if(h&&u.nk.phase==='checking')return message('NK細胞の認識','青いMHCクラスⅠは攻撃を抑え、橙色のストレス分子は攻撃を促します。');
 if(h&&u.nk.phase==='attacking'){
  const t=u.now-u.nk.releaseAt;
  if(t<.9)return message('活性化が優位','この例ではMHCクラスⅠが減り、橙色のストレス分子が増えます。');
  if(t<2.32)return message('NK細胞の攻撃','接触面にパーフォリンやグランザイムを放出します。');
  return message('アポトーシス','攻撃された感染細胞が縮み始めます。')
 }
 if(u.hosts.some(q=>q.hitAt>=0&&u.now-q.hitAt<3.2))return message('感染細胞の死','感染細胞が死ぬと、その中での増殖が止まります。');
 if(u.firstInfection>=0&&u.now-u.firstInfection<2.45)return message('ウイルス感染','感染した細胞がピンク色に変わります。');
 if(u.now-u.lastUptake<1.26||u.firstInfection<0&&u.particles.some(p=>p.zone===2))
  return message('細胞外の粒子','マクロファージは細胞外のウイルス粒子を取り込めます。');
 if(h&&h.infectedAt>=0)return message('NK細胞が接近','「NKの認識」で、細胞を一つずつ観察できます。');
 if(s.eating)return message('ウイルス由来の断片','細胞の表面にピンクの断片も現れます。「抗原提示」で拡大できます。');
 if(u.macs.some(m=>m.corpse)||u.now-u.lastClear<1.36)return message('死細胞の処理','マクロファージが死んだ細胞の断片を片付けます。');
 if(u.cut&&u.elapsed>27)return message('傷口が閉じる','角質層のすき間が狭くなっています。');
 if(!u.cut&&u.now-u.sealedAt<2.72)return message('傷口が閉じました','体外の粒子は皮膚に遮られます。');
 if(s.done)return message('NK細胞が攻撃した相手','感染した細胞が標的です。「場面別」で見直せます。');
 return message('自然免疫','細胞の外にあるウイルス粒子に注目しましょう。')
}
function viralZoom(q){
 if(q.k===0)return ['マクロファージ',q.corpse?'死んだ細胞の断片を包み込んで分解します。':'細胞外にあるウイルス粒子を取り込むことができます。'];
 if(q.k===2){
  const contact=q.target?.infectedAt<0?'健康な細胞':'感染細胞';
  const explanation={
   patrol:'周囲の細胞に触れて、表面の分子を調べます。',
   approach:contact+'に近づいています。',
   checking:'青は攻撃を抑える目印、橙は攻撃を促す目印です。',
   inhibited:'抑制の信号が強く、攻撃せずに離れます。',
   attacking:'活性化の信号が強く、顆粒の中身を放出して細胞死を誘導します。'
  };
  return ['NK細胞',explanation[q.phase]]
 }
 if(q.infectedAt<0)return ['健康な細胞','青いMHCクラスⅠに、自分のタンパク質の断片が載っています。'];
 if(q.hitAt>=0)return ['アポトーシス','核が凝縮し、細胞が小さな断片に分かれていきます。'];
 if(sim.info().now-q.infectedAt<1.4)return ['感染細胞','ウイルスが入り、細胞内で増え始めます。'];
 return ['感染細胞','自己由来の断片に加え、ウイルス由来の断片も提示します。']
}

function tell(s,u){
 if(u.viral)return describeVirus(s,u);
 const dt=u.now-u.sealedAt,age=u.age;
 if(u.now<feedbackUntil)return message(currentBacteria()==='mixed'?'細菌A・Bを10個ずつ追加':'細菌'+currentBacteria()+'を20個追加',u.cut?'体外に加え、合計'+s.total+'個になりました。':'傷口が閉じている間は、細菌は体外にとどまります。');
 if(!u.episode)return message('皮膚のバリア', (currentBacteria()==='mixed'?'細菌A（青緑）とB（紫）が各'+s.total/2+'個':'細菌'+currentBacteria()+'が'+s.total+'個')+'。角質層が侵入を防いでいます。');
 if(!u.cut&&dt<2.74)return message('傷口が閉じました','体内では食細胞の働きが続きます。');
 if(u.cut&&u.elapsed>27)return message('傷口が閉じる','角質層のすき間が狭くなっています。');
 if(u.cut&&u.enteredAt<0&&!s.inside&&!s.eating)return message('傷口が開きました',s.outside?'細菌はどこから体内に入るでしょうか。':'「さらに細菌を追加」で体外に細菌を増やせます。');
 if(age>=0&&age<2.38)return message('サイトカインの分泌','マクロファージからオレンジ色の粒が広がります。');
 if(age>=0&&age<3.97)return message('炎症','血管が広がり、内皮細胞の間が開きます。');
 if(age>=0&&age<6.45)return message('好中球の移動','血管の壁に沿って転がり、接着して組織へ出ます。');
 if(u.mono&&u.now-u.monoStart<2.4)return message('単球の移動','青紫色の単球も血管壁に接着し、組織に出ます。');
 if(u.mono?.monocyte&&!u.mono.entry&&u.now-u.mono.emergedAt<3.3)return message('単球の分化','組織に入った単球が黄色いマクロファージに変化します。');
 if(u.now-u.monoEnd<1.93)return message('新しいマクロファージ','単球から分化した細胞も食作用に加わります。');
 if(u.traveler&&u.now-u.leavingAt<5.42)return message('抗原を運ぶ樹状細胞','青いMHCクラスⅡに、細菌'+u.traveler.strain+'由来の断片（橙色）が載っています。');
 if(u.traveler&&u.now-u.leavingAt<8.3)return message('リンパ管へ','樹状細胞が抗原の断片を表面に載せて進みます。');
 if(u.nodeAt>=0&&u.now-u.nodeAt<3.43)return message('リンパ節での抗原提示','右上を押すと、ヘルパーT細胞との接触を拡大できます。');
 if(u.pus&&u.now-u.pus.start<4.1)return message('膿（うみ）の形成','死んだ好中球や組織のかけらなどが体液と混ざります。');
 if(u.now-u.lastDeath<2.92)return message('好中球の死','細菌を分解した好中球の一部が縮んでいきます。');
 if(u.team.some(q=>q.engulf))return message('死細胞の処理','マクロファージが死んだ好中球を取り込みます。');
 if(u.traveler)return message('リンパ節へ移動','樹状細胞が青いリンパ管の中を進んでいます。');
 if(u.team.some(q=>q.corpse||q.death&&!q.gone))return message('食作用のあと','黄色のマクロファージの動きに注目しましょう。');
 if(!s.eating&&!s.inside&&!u.cut){
  if(u.inflamed>.03)return message('炎症が治まる過程','細菌が減り、傷口の周りの赤みが引いていきます。');
  return message('体内の細菌を分解',s.outside?'体外の'+s.outside+'個は角質層に遮られています。':'「場面別」で、見たい反応を繰り返し観察できます。')
 }
 if(s.eating>0)return message('食作用','食細胞を押して、取り込みと分解を拡大しましょう。');
 if(s.inside>0)return message('細菌の侵入','食細胞が仮足を伸ばして細菌を追います。');
 message('角質層の変化','傷口は教材内の時間で30秒後に閉じます。')
}
function render(){
 if(!sim)return;
 const s=sim.counts(),u=sim.info();
 let q=u.team[focusIndex];
 if(q?.removed)return showZoom(-1);
 if(!viral&&q?.rolling){
  const picked=q.monocyte?u.mono:u.team.find(c=>c.k===1&&c.entry&&!c.rolling);
  if(picked&&picked.entry&&!picked.rolling){q=picked;focusIndex=u.team.indexOf(q)}
 }
 legendFocus(q);
 if(q&&q.death&&(q.gone||q.collected?.engulf)){
  const follow=q.fate==='pus'?-2:u.team.indexOf(q.collected);
  return showZoom(follow)
 }
 if(q?.trip===4&&q!==u.carrier)return showZoom(-1);
 $('markerKey').hidden=!(viral&&q&&(q.k===1||q.k===2&&q.target));
 sim.draw(focusIndex);
 for(const key of order)write($(key),String(s[key]));
 setWound(u.cut,u);tell(s,u);
 if(q&&viral){
  const [name,desc]=viralZoom(q);
  write($('zoomName'),name);write($('zoomNote'),desc)
 }else if(q?.monocyte){
  write($('zoomName'),q.entry?'単球':'単球の分化');
  write($('zoomNote'),q.rolling?'単球は血流に乗って血管内を循環します。':q.entry?'血管の壁に接着し、内皮細胞の間から組織に出ます。':'組織でマクロファージに分化し、形や働きが変化します。')
 }else if(focusIndex===-2){
  write($('zoomName'),'膿（うみ）');
  write($('zoomNote'),'死んだ好中球や組織のかけらなどが、体液とともに集まっています。');
 }else if(q){
  write($('zoomName'),q.trip===4?'リンパ節での抗原提示':q.death?'好中球の死':q.derived?'単球由来のマクロファージ':profiles[q.k].name);
  const note=q.death?'役目を終えた好中球の核が凝縮し、細胞が縮みます。':
   q.corpse?(q.engulf?'死んだ好中球を包み込んで分解します。':'死んだ好中球に近づきます。'):
   q.trip===4?'対応するヘルパーT細胞が、細菌'+q.strain+'由来の断片とMHCクラスⅡの組み合わせを認識します。':
   q.trip?'細菌'+q.strain+'由来の断片（橙色）をMHCクラスⅡ（青）に載せてリンパ節へ向かいます。':
   q.k===2&&q.meal&&q.a>18.5?'細菌'+q.meal.strain+'のタンパク質の断片（橙色）をMHCクラスⅡ（青）に載せ、表面に運びます。':
   q.entry?(q.rolling?'血管の中を移動する好中球です。':'好中球が内皮細胞のすき間を通り抜けます。'):
   q.k===0&&q.sensing&&u.age>=0&&u.age<3.1?'オレンジ色の粒は、マクロファージが分泌したサイトカインです。':
   q.meal&&q.k===0?macNote(q.a):
   q.meal?(q.a<12.58?'細胞膜が両側から伸び、細菌を包み込んでいます。':q.a<16.63?'膜が閉じて、細菌を包んだ食胞ができます。':q.k===1?'活性酸素や酵素などが細菌を殺し、分解します。':'食胞の中で、酵素などが細菌を分解しています。'):
   q.target?'仮足を伸ばし、細菌に向かって進みます。':profiles[q.k].desc;
  const caught=q.meal||q.target;
  if(caught?.strain&&!q.trip&&!q.death&&!q.corpse)
   write($('zoomName'),profiles[q.k].name+'と細菌'+caught.strain);
  write($('zoomNote'),note);
 }
}
function showZoom(index){
 const q=sim.info().team[index];focusIndex=q?index:index===-2&&sim.info().pus?-2:-1;
 $('focus').hidden=$('zoomNote').hidden=focusIndex===-1;
 legendFocus(q);
 render()
}
function choose(k){
 const u=sim.info(),team=u.team;
 if(iconIndex(team[focusIndex])===k){showZoom(-1);return}
 if(viral){
  const q=k===0?u.macs.find(m=>m.corpse||m.cargo.length)||u.macs[0]:k===2?u.nk:
   u.nk.target||u.hosts.find(h=>h.infectedAt>=0&&!h.removed&&h.diedAt<0)||u.hosts.find(h=>!h.removed);
  return showZoom(team.indexOf(q))
 }
 if(k===3&&u.mono&&u.mono.monocyte)return showZoom(team.indexOf(u.mono));
 let best=-100,idx=-1;
 team.forEach((q,i)=>{
  if(iconIndex(q)!==k||q.gone||q.collected?.engulf)return;
  if(q.rolling&&(q.x<-q.s*.35||q.x>u.W+q.s*.35))return;
  const score=q.trip?22:q.corpse?19:q.entry&&!q.rolling?18:q.death===1?15:q.meal?10-q.a*.17:q.target?2:q.rolling?-.1-abs(q.x/u.W-.5):0;
  if(score>best){idx=i;best=score}
 });
 if(idx===-1&&(k===1||k===3))return openLesson(k===1?0:6);
 showZoom(idx)
}
function play(flag){
 running=flag;frameTime=performance.now();
 const text=running?'一時停止':'再生';
 $('play').setAttribute('aria-label',text);$('play').title=text;
 $('play').querySelector('use').setAttribute('href',running?'#i-pause':'#i-play');render()
}
function changeSpeed(){
 const speeds=[1,.5,.25,1.5,2,4];
 speed=speeds[(speeds.indexOf(speed)+1)%speeds.length];
 write($('speed'),rateText());$('speed').setAttribute('aria-label','再生速度を変更、現在'+speed+'倍')
}
function setWound(cut,u){
 const b=$('injure');
 if(b.disabled!==cut)b.disabled=cut;
 const icon=cut?'#i-open':'#i-bandage',use=b.querySelector('use');
 if(use.getAttribute('href')!==icon)use.setAttribute('href',icon);
 const sec=cut&&u?Math.max(1,Math.ceil(u.closeTime-u.elapsed)):30;
 write(b.lastElementChild,cut?'閉じるまで '+sec+'秒':u?.episode?'再びケガ！':'ケガをした！')
}
const lessonBox=$('lesson');
let lessonPainter,lessonPlaying=true,lessonIndex=0,lessonTime=0,lessonStart=0;
const nkCases=[
 {id:'healthy',title:'健康な細胞',next:'感染細胞を見る',notes:[
  '青いMHCクラスⅠは、NK細胞の攻撃を抑える目印です。',
  '青い受容体が結合し、攻撃を抑える信号（−）を伝えます。',
  '抑制の信号が強いため、NK細胞はこの細胞を攻撃しません。']},
 {id:'reduced',title:'感染細胞（MHCⅠが減る例）',next:'別の感染例を見る',notes:[
  'この例では、攻撃を促す目印となる橙色のストレス分子が増えています。',
  '橙色の受容体が結合し、活性化の信号（＋）を伝えます。',
  '活性化の信号が抑制の信号を上回り、NK細胞はこの感染細胞を攻撃します。']},
 {id:'preserved',title:'感染細胞（MHCⅠを保つ例）',next:'健康な細胞に戻る',notes:[
  '感染後もMHCクラスⅠが保たれ、ストレス分子は少ない例です。',
  'ウイルス由来の断片（ピンク）があっても、抑制の信号（−）が伝わります。',
  '感染していても、この例では抑制の信号が強く、NK細胞は攻撃しません。']}
];
function compareNote(t){
 if(t<3.5)return '左右は同じ感染細胞の例です。MHCクラスⅠは保たれ、ストレス分子は少ない状態です。';
 if(t<5.1)return 'ピンクの断片と青いMHCクラスⅠに注目しましょう。左右の受容体はどこに結合するでしょうか。';
 if(t<9)return '左のNK細胞では抑制の信号が優位です。右では活性化したキラーT細胞が、ウイルス由来の断片（ピンク）とMHCクラスⅠ（青）の組み合わせを認識します。';
 if(t<12)return 'NK細胞は攻撃せずに離れます。右ではキラーT細胞が感染細胞との接触面にパーフォリンやグランザイムを放出します。';
 return '右の感染細胞にはアポトーシスが起こります。左の感染細胞ではウイルスの増殖が続きます。'
}
let nkIndex=0;
function playLesson(play){
 if(play&&(lessonIndex===10||lessonIndex===12)&&lessonTime>=scenes5[lessonIndex][3])lessonTime=0;
 lessonPlaying=play;
 write($('lessonPlay'),play?'一時停止':'再生');
 lessonStart=performance.now()
}
function lessonFrame(){
 const art=$('episodeArt').getContext('2d'),example=nkCases[nkIndex];
 drawLesson5(art,lessonPainter,lessonIndex,lessonTime,example.id);
 if(lessonIndex===13)write($('episodeNote'),patternNote(lessonTime));
 if(lessonIndex===1)write($('episodeNote'),journeyNote(lessonTime));
 if(lessonIndex===11)write($('episodeNote'),macNote(mealClock(lessonTime)));
 if(lessonIndex===12)write($('episodeNote'),compareNote(lessonTime));
 if(lessonIndex===10)write($('episodeNote'),example.notes[nkStage(lessonTime)]);
 $('lessonRange').value=String(lessonTime)
}
function showLessonMenu(expanded){
 $('sceneTabs').hidden=!expanded;
 $('nkMenu').setAttribute('aria-expanded',String(expanded));
 write($('nkMenu'),expanded?'一覧を閉じる':'場面一覧')
}
function openLesson(i,caseIndex=0,sharedStrain){
 // Keep the same processed antigen in the journey and its presentation close-up.
 if(i===1||i===2){
  if(sharedStrain)transportedStrain=sharedStrain;
  else if(!lessonBox.open||![1,2].includes(lessonIndex)){
   transportedStrain=currentBacteria()==='mixed'?(sim.info().carrier?.strain||'A'):currentBacteria()
  }
 }
 lessonIndex=i;lessonTime=0;
 const nk=i===10,compare=i===12;
 nkIndex=nk?caseIndex:0;
 const [label,title,note,length]=scenes5[i];
 write($('episodeTitle'),title);
 $('nkMenu').hidden=$('nkNav').hidden=!(nk||compare);
 $('nkHead').hidden=!nk;
 $('nkCompare').hidden=!nk||nkIndex!==2;
 $('nkNext').hidden=compare;
 $('nkPrev').disabled=nk&&nkIndex===0;
 write($('nkPrev'),compare?'NKの認識に戻る':'前へ');
 showLessonMenu(!(nk||compare));
 if(nk){
  const example=nkCases[nkIndex];
  lessonBox.dataset.nk=example.id;
  write($('nkCount'),(nkIndex+1)+' / '+nkCases.length);
  write($('nkTarget'),example.title);
  write($('nkNext'),example.next);
  $('episodeArt').setAttribute('aria-label','NK細胞と'+example.title+'の接触面')
 }else{
  if(compare)lessonBox.dataset.nk='compare';else delete lessonBox.dataset.nk;
  write($('episodeNote'),note);
  $('episodeArt').setAttribute('aria-label',title+'の拡大アニメーション')
 }
 $('lessonRange').max=String(length);
 [...$('sceneTabs').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 playLesson(!matchMedia('(prefers-reduced-motion: reduce)').matches);
 lessonFrame();if(!lessonBox.open)lessonBox.showModal();
 lessonBox.scrollTop=0
}
function lessonTick(ms){
 if(!lessonPlaying||document.hidden||(lessonBox.hasAttribute('data-nk')&&!$('sceneTabs').hidden)){lessonStart=ms;return}
 const delta=ms-lessonStart;if(delta<31)return;
 lessonStart=ms;
 const length=scenes5[lessonIndex][3];
 lessonTime+=min(.12,delta*.001);
 if(lessonTime>=length){
  if(lessonIndex===10||lessonIndex===12){lessonTime=length;playLesson(false)}
  else lessonTime%=length
 }
 lessonFrame()
}
function wireLessons(images){
 lessonPainter=makeCellRenderer(mk,images);
 scenes5.forEach(([name],i)=>{
  const b=document.createElement('button');b.textContent=name;
  b.onclick=()=>openLesson(i);$('sceneTabs').append(b)
 });
 selectBacteria(currentBacteria());
 for(const b of $('strains').children){
  const code=b.dataset.strain,el=b.querySelector('canvas');
  if(el)lessonPainter.bacterium(el.getContext('2d'),52,36,41,-.24,code);
  b.disabled=false;
  b.onclick=()=>{
   if(viral||currentBacteria()===code)return;
   selectBacteria(code);sim.reset();feedbackUntil=0;showZoom(-1);frameTime=performance.now()
  }
 }
 $('seePattern').onclick=()=>openLesson(13);
 $('seeDC').onclick=()=>openLesson(1);
 $('seePattern').disabled=$('seeDC').disabled=false;
 $('openLessons').onclick=()=>openLesson(viral?7:0);
 $('seeMhc').onclick=()=>openLesson(9);
 $('seeRecognition').onclick=()=>openLesson(10);
 $('nkNext').onclick=()=>openLesson(10,(nkIndex+1)%nkCases.length);
 $('seeCompare').onclick=$('nkCompare').onclick=()=>openLesson(12);
 $('nkPrev').onclick=()=>openLesson(10,lessonIndex===12?2:max(0,nkIndex-1));
 $('nkMenu').onclick=()=>{
  showLessonMenu($('sceneTabs').hidden);
  write($('episodeTitle'),$('sceneTabs').hidden?scenes5[lessonIndex][1]:'場面を選択');
  lessonBox.scrollTop=0
 };
 $('lessonClose').onclick=()=>lessonBox.close();
 $('lessonPlay').onclick=()=>playLesson(!lessonPlaying);
 $('lessonRange').oninput=(e)=>{playLesson(false);lessonTime=+e.target.value;lessonFrame()};
 $('lessonAgain').onclick=()=>{lessonTime=0;playLesson(true);lessonFrame()};
 lessonBox.addEventListener('close',()=>frameTime=performance.now())
}
function tick(ms){
 requestAnimationFrame(tick);
 if(lessonBox.open){lessonTick(ms);frameTime=ms;return}
 if(!running||document.hidden||manual.open){frameTime=ms;return}
 const dt=min(.15,(ms-frameTime)/1000);
 if(dt<.026)return;
 frameTime=ms;sim.step(dt*speed);render()
}
function resize(){
 if(!sim)return;
 const {width,height}=scene.getBoundingClientRect();
 sim.resize(width,height,min(2,window.devicePixelRatio||1));render()
}
function hit(ev){
 const r=surfaceCanvas.getBoundingClientRect();
 return sim.hit(ev.clientX-r.left,ev.clientY-r.top)
}
function initUI(){
 for(const [id,kind] of [['selfIcon','self'],['foreignIcon','viral'],['stressIcon','stress']]){
  surfaceMolecule($(id).getContext('2d'),32,56,48,0,kind)
 }
 const icon=$('seeCompare').querySelector('canvas').getContext('2d');
 drawNK(icon,23,32,49);drawNK(icon,65,32,49,0,PI,0,true);
 $('seeCompare').disabled=false;
 for(const id of ['seeMhc','seeRecognition']){
  const g=$(id).querySelector('canvas').getContext('2d');
  surfaceMolecule(g,22,54,42,-.035,'self');
  surfaceMolecule(g,66,54,42,.035,id==='seeMhc'?'viral':'stress');
  $(id).disabled=false
 }
 document.querySelectorAll('.mieru-study a[href="#mhc"],.mieru-study a[href="#recognition"]').forEach(link=>{
  link.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();mode(true);
   $('app').scrollIntoView();
   openLesson(link.hash==='#mhc'?9:10)
  }
 });
 document.querySelectorAll('.mieru-study a[href="#dendritic"],.mieru-study a[href="#shared-pattern"],.mieru-study a[href="#nk-vs-killer"]').forEach(link=>{
  link.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();
   const idx={'#dendritic':1,'#shared-pattern':13,'#nk-vs-killer':12}[link.hash];
   mode(idx===12);$('app').scrollIntoView();openLesson(idx)
  }
 });
 $('tryVirus').onclick=e=>{e.preventDefault();mode(true);$('app').scrollIntoView();$('modeVirus').focus({preventScroll:true})};
 $('modeBacteria').onclick=()=>mode(false);
 $('modeVirus').onclick=()=>mode(true);
 $('modeBacteria').disabled=$('modeVirus').disabled=false;
 $('play').onclick=()=>play(!running);
 $('speed').onclick=changeSpeed;
 $('reset').onclick=()=>{
  sim.reset();feedbackUntil=0;showZoom(-1);setWound(false);speed=1;
  write($('speed'),rateText());$('speed').setAttribute('aria-label','再生速度を変更、現在1倍');
  play(true)
 };
 $('injure').onclick=()=>{
  feedbackUntil=0;sim.injure();setWound(true);showZoom(-1);play(true)
 };
 $('add').onclick=()=>{
  sim.add();showZoom(-1);feedbackUntil=sim.info().now+1.6;render()
 };
 $('help').onclick=()=>manual.showModal();
 manual.querySelector('button').onclick=()=>manual.close();
 manual.addEventListener('close',()=>frameTime=performance.now());
 $('closeZoom').onclick=()=>showZoom(-1);
 surfaceCanvas.onpointermove=e=>surfaceCanvas.style.cursor=focusIndex!==-1?'zoom-out':hit(e)!==-1?'zoom-in':'default';
 surfaceCanvas.onclick=e=>showZoom(focusIndex!==-1?-1:hit(e));
 const sync=()=>{
  const flag=document.fullscreenElement||document.body.classList.contains('immersive');
  $('expand').title=flag?'全画面を終了':'全画面で表示';
  $('expand').setAttribute('aria-label',$('expand').title);
  $('expand').querySelector('use').setAttribute('href',flag?'#i-small':'#i-full');
 };
 function alternate(){
  const on=document.body.classList.toggle('immersive');
  document.querySelector('.brand').hidden=on;
  $('help').hidden=on;
  $('openLessons').hidden=on;
  $('legend').hidden=on;
  sync();resize()
 }
 document.addEventListener('fullscreenchange',sync);
 $('expand').onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else if(document.fullscreenEnabled&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
   else alternate()
  }catch{alternate()}
 };
 document.addEventListener('keydown',ev=>{
  if(manual.open||lessonBox.open)return;
  if(ev.key==='Escape'){
   if(focusIndex!==-1)showZoom(-1);
   else if(document.body.classList.contains('immersive'))alternate()
  }
  if(ev.target.closest('button,input,a'))return;
  if(ev.code==='Space'){ev.preventDefault();play(!running)}
 });
 $('play').disabled=$('add').disabled=false;setWound(false);
}
// Image decoding may finish after the shared link has been read. Queue only
// validated data until the simulation, scene tabs and NK controls are ready.
let pendingScene=null;
window.MieruLesson={
 capture(){
  if(!sim)return pendingScene;
  const u=sim.info();
  const condition=viral&&(!lessonBox.open||[7,8,9,10,12].includes(lessonIndex))?[]:[currentBacteria()];
  if(lessonBox.open){
   if([1,2].includes(lessonIndex)&&condition[0]==='mixed')condition.push(journeyStrain());
   return ['lesson',viral,speed,lessonIndex,nkIndex,Math.round(lessonTime*1000),...condition]
  }
  // User-selected conditions, not coordinates of randomly moving cells.
  return ['field',viral,speed,sim.counts().total,u.episode?Math.round(u.elapsed*1000):-1,iconIndex(u.team[focusIndex]),...condition];
 },
 restore(state){
  if(!Array.isArray(state)||![6,7,8].includes(state.length))return false;
  if(state.length>=7&&!['A','B','mixed'].includes(state[6]))return false;
  if(state.length===8&&(state[0]!=='lesson'||![1,2].includes(state[3])||state[6]!=='mixed'||!['A','B'].includes(state[7])))return false;
  const [view,isVirus,rate,index,sub,at]=state;
  if(typeof isVirus!=='boolean'||![1,.5,.25,1.5,2,4].includes(rate)||
     ![index,sub,at].every(Number.isInteger))return false;
  if(view==='lesson'){
   if(index<0||index>=scenes5.length||sub<0||sub>=(index===10?nkCases.length:1)||
      at<0||at>Math.round(scenes5[index][3]*1000))return false;
  }else if(view==='field'){
   if(index<20||index>400||index%20||sub< -1||sub>30000||at< -1||at>(isVirus?2:3))return false;
  }else return false;
  if(!sim){pendingScene=state.slice();return true}
  if(lessonBox.open&&view!=='lesson')lessonBox.close();
  // Links created before the selector showed one teal type.
  const choice=state[6]||(isVirus?currentBacteria():'A');
  const rebuild=view==='lesson'&&!isVirus&&!viral&&currentBacteria()!==choice;
  selectBacteria(choice);
  mode(isVirus,false,true);
  if(rebuild){sim.reset();feedbackUntil=0;showZoom(-1)}
  speed=rate;write($('speed'),rateText());$('speed').setAttribute('aria-label','再生速度を変更、現在'+speed+'倍');
  play(false);
  if(view==='lesson'){
   openLesson(index,sub,state[7]);playLesson(false);
   // Legacy links to scene 1 were timed from entry into the lymphatic vessel.
   lessonTime=state.length===6&&index===1?13.4+min(8.6,at/1000):at/1000;
   lessonFrame();
  }else{
   sim.reset();feedbackUntil=0;
   for(let n=20;n<index;n+=20)sim.add();
   if(sub!==-1){sim.injure();sim.step(sub===30000?30.01:sub/1000)}
   const u=sim.info();
   showZoom(at===-1?-1:u.team.findIndex(q=>iconIndex(q)===at&&!q.gone&&!q.removed));
  }
  return true
 }
};
async function init(){
 const images=await Promise.all(sourceFiles.map(async ([src,pic],k)=>{
  const image=new Image();image.src=src;
  const fig=document.createElement('figure');
  fig.innerHTML='<img alt="'+profiles[k].name+'が細菌を取り込む様子" src="'+pic+'"><figcaption>'+profiles[k].name+'</figcaption>';
  $('samples').append(fig);
  await image.decode();return image
 }));
 images6=images;
 wireLessons(images);initUI();
 const lessons=new Map([['#scenes',0],['#monocyte',6],['#nk',8],['#mhc',9],['#recognition',10],['#phagocytosis',11],['#nk-vs-killer',12],['#shared-pattern',13],['#dendritic',1],['#presentation',2]]);
 function selectHash(initial){
  const k=lessons.get(location.hash);
  if(!initial&&!lessons.has(location.hash)&&!['#virus','#bacteria'].includes(location.hash))return;
  if(lessonBox.open)lessonBox.close();
  mode(location.hash==='#virus'||(k>=7&&k<=10)||k===12,initial,true);
  if(k!==undefined)openLesson(k)
 }
 selectHash(true);
 if(pendingScene){window.MieruLesson.restore(pendingScene);pendingScene=null}
 window.addEventListener('hashchange',()=>selectHash(false));
 new ResizeObserver(resize).observe(scene);
 $('loading').hidden=true;
 requestAnimationFrame(tick);
}
init().catch(e=>{console.error(e);$('loading').hidden=false;write($('loading'),'読み込みが完了しませんでした。Safari や Chrome で開き直してください。')})
