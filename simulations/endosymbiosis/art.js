'use strict';
const sheet=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const painter=makeCellRenderer(sheet);
const mac=new Image();
mac.src='../immune-cells/assets/macrophage-clear.webp';
const spriteCache=new Map();
function cache(name,w,h,draw) {
 if(spriteCache.has(name))return spriteCache.get(name);
 const cn=sheet(w,h),g=cn.getContext('2d');draw(g);spriteCache.set(name,cn);return cn;
}
function shade(g,...colors) {
 colors.forEach((c,i)=>Array.isArray(c)?g.addColorStop(...c):g.addColorStop(i/(colors.length-1),c));
 return g;
}
function oval(g,x,y,w,h,color,angle=0) {
 g.beginPath();g.ellipse(x,y,w,h,angle,0,TAU);g.fillStyle=color;g.fill();
}
function line(g,p,c,w) {g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(p)}
function soft(g,x,y,w,h,c,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(w,h);
 disk(g,0,0,1,shade(g.createRadialGradient(0,0,0,0,0,1),c,c.slice(0,7)+'00'));g.restore()
}
function bead(g,x,y,r,light,mid,edge) {
 disk(g,x,y,r,shade(g.createRadialGradient(x-r*.33,y-r*.41,r*.03,x,y,r),light,mid,edge));
 oval(g,x-r*.3,y-r*.41,r*.29,r*.135,'#ffffffab',-.4)
}
function background(g,w,h,t){
 const img=cache('water',1850,970,ctx=>{
   const r=noise(622),W=1850,H=970;
   ctx.fillStyle=shade(ctx.createLinearGradient(0,0,W,H),'#c4e9e9','#e4f7f7','#e6f7fa','#c7e8ee');ctx.fillRect(0,0,W,H);
   for(let i=0;i<130;i++){
     const x=r()*W,y=r()*H,a=r()*PI,k=r()*270+80;
     soft(ctx,x,y,k,k*(.3+r()*.8),i%2?'#ffffff4d':'#529eb109',a)
   }
   const near=[[-52,412,140],[1700,1029,150],[1690,-88,211],[100,1040,210],[798,-158,194],[1994,485,217]];
   for(const [x,y,R] of near){
    ctx.save();ctx.translate(x,y);ctx.rotate(-.39);ctx.scale(1.14,.93);
    disk(ctx,0,0,R*1.3,shade(ctx.createRadialGradient(0,0,0,0,0,R*1.3),'#53b3bc22',[.58,'#73c4c82b'],[.74,'#3eabb432'],[.8,'#ffffffe0'],'#62a9af00'));ctx.restore()
   }
   for(let i=0;i<270;i++){
     let x=r()*W,y=r()*H,k=3+Math.pow(r(),4)*65;
     soft(ctx,x,y,k,k,i%5?'#ffffffad':'#5fafbc4d');
     if(i%6===0){
       disk(ctx,x,y,k*.82,shade(ctx.createRadialGradient(x,y,0,x,y,k*.83),'#ffffff00',[.67,'#ffffff10'],[.81,'#ffffff49'],'#ffffff00'));
     }
   }
   for(let i=0;i<1100;i++){
     let x=r()*W,y=r()*H,k=.7+Math.pow(r(),5)*5;
     soft(ctx,x,y,k*1.6,k*1.6,i%2?'#ffffffd9':'#3695aa65');
   }
 });
 g.drawImage(img,0,0,w,h);
 const r=noise(967);
 for(let i=0;i<52;i++){
   const a=r()*TAU,k=r()**3*2.3+.45;
   const x=r()*w+sin(a+t*.18)*9,y=r()*h+cos(a+t*.19)*6;
   disk(g,x,y,k,i%2?'#fff9':'#1e99a72f')
 }
}
function dna(g,x,y,sx,sy,seed,n=4,blue=false) {
 const r=noise(seed);
 g.save();g.translate(x,y);g.scale(sx/100,sy/100);
 for(let j=0;j<n;j++){
   const p=new Path2D(),a=r()*TAU,b=r()*TAU,c=r()*TAU;
   for(let i=0;i<560;i++){
     const q=i*TAU/560,ang=q+sin(q*5+b)*.31+sin(q*7+a)*.27+sin(q*2+c)*.42;
     const R=50+22*sin(q*4+a)+16*cos(q*9+b)+11*cos(q*15+c)+4*sin(q*22+a);
     const u=R*cos(ang)+12*cos(b+3*q),v=R*sin(ang)+10*sin(a+6*q);
     if(i)p.lineTo(u,v);else p.moveTo(u,v);
   }
   p.closePath();
   line(g,p,blue?'#163f7752':'#3b24734d',6.8);
   line(g,p,blue?['#226496','#227f96','#245e9b','#3058a0'][j%4]:['#5c5396','#6651a7','#464f95','#6757b0'][j%4],4.1);
   line(g,p,blue?'#aafcff9e':'#d0c8ff9e',1.4)
 }
 g.restore()
}
function hostTexture(g,x,y,size,t) {
 const img=cache('cytosol',1000,1000,ctx=>{
   const r=noise(163);ctx.translate(500,500);
   for(let i=0;i<90;i++){
     const a=r()*TAU,d=sqrt(r())*290;
     soft(ctx,d*cos(a),d*sin(a),r()*87+16,r()*120+16,i%2?'#078ea52a':'#ffffff65',r()*3);
   }
   for(let i=0;i<10500;i++){
     const a=r()*TAU,d=sqrt(r())*364;
     ctx.globalAlpha=unit((364-d)/35)*(.06+r()*.23);
     oval(ctx,d*cos(a),d*sin(a),r()*2+1,r()*3+.6,i%2?'#005667':'#ffffff',r()*3)
   }
   for(let i=0;i<520;i++){
     const a=r()*TAU,d=sqrt(r())*347,u=cos(a)*d,v=sin(a)*d;
     ctx.globalAlpha=.25+r()*.69;
     const k=r()*4.3+1.25;
     if(i%4===0){
       bead(ctx,u,v,k+2,'#faffff','#a0e7df','#3f9ea6');
     }else{
       oval(ctx,u,v,k*1.2,k*.92,'#1e7989',a);
       oval(ctx,u-k*.2,v-k*.42,k*.93,k*.73,'#5db6c1',a);
       oval(ctx,u-k*.4,v-k*.72,k*.42,k*.28,'#cdffff',a);
     }
   }
   for(let i=0;i<51;i++){
     const a=r()*TAU,d=155+r()*162,u=cos(a)*d,v=sin(a)*d;
     ctx.globalAlpha=.43+r()*.55;const k=r()**2*20+6;
     soft(ctx,u+2,v+5,k*1.35,k*1.35,'#036c7ba0');
     bead(ctx,u,v,k,i%3?'#fcffff':'#eaffdf',i%3?'#79d2d5':'#b7dda9',i%3?'#218c99':'#4eaaa3');
     disk(ctx,u+k*.18,v+k*.15,k*.58,'#fcffff38')
   }
   ctx.globalAlpha=1;
   soft(ctx,-146,-180,224,103,'#ffffff57',-.6)
 });
 g.save();g.translate(x,y);g.rotate(.026*sin(t*.34));g.drawImage(img,-size/2,-size/2,size,size);g.restore()
}
function cellRod(g,green,x,y,w,rot,t,flag=1){
 const pic=cache(green?'cyano':'aerobe',820,480,c=>{
  const r=noise(152);
  c.translate(410,240);
  const p=new Path2D();p.roundRect(-373,-164,746,328,164);
  const colors=green?['#087761','#99e2a0','#3aa76e','#76d7a2','#20886c','#096950']:['#bb4c21','#ffcc80','#ff8d44','#ffb068','#f47632','#ad411b'];
  c.fillStyle=shade(c.createLinearGradient(0,-164,0,164),...colors);c.fill(p);
  line(c,p,green?'#05655f':'#b54e20',7);
  const inner=new Path2D();inner.roundRect(-351,-143,702,286,143);
  line(c,inner,green?'#055c57':'#c9511a',9);line(c,inner,green?'#b4ffd2':'#ffeabc',4);
  const inner2=new Path2D();inner2.roundRect(-340,-132,680,264,132);
  c.fillStyle=shade(c.createLinearGradient(0,-142,0,142),...(green?['#156c54','#7bc875','#a2d76f','#429c60','#157c59']:['#c95321','#ff9d48','#ffbd68','#fc8d41','#cc4f1d']));c.fill(inner2);
  c.save();c.clip(inner2);
  for(let i=0;i<1100;i++){
    const u=r()*690-345,v=r()*266-133;
    disk(c,u,v,r()*4+1,i%2?(green?'#004a4937':'#8b2c063e'):'#fffed24a')
  }
  if(green)for(let j=0;j<3;j++){
    const m=new Path2D();m.roundRect(-322+j*20,-117+j*16,644-j*40,234-j*32,117-j*16);
    line(c,m,'#0e685c',10);line(c,m,'#69bf6d',4)
  }
  const dnaP=new Path2D();
  for(let j=0;j<680;j++){
    const a=TAU*j/680,u=196*cos(a)+25*sin(19*a+.5)+23*cos(8*a),v=43*sin(a)+25*sin(14*a+1.5)+16*sin(24*a);
    if(j)dnaP.lineTo(u,v);else dnaP.moveTo(u,v)
  }
  dnaP.closePath();line(c,dnaP,green?'#055759':'#b44224',12);line(c,dnaP,green?'#95eeb0':'#ffe3a0',5);
  for(let i=0;i<113;i++){
    const u=r()*666-333,v=r()*244-122;
    if(abs(u)<223&&abs(v)<70)continue;
    const k=3+r()*8;
    bead(c,u,v,k,'#fffea3',green?'#1f8f66':'#f0752a',green?'#075953':'#b1401d')
  }
  c.restore();
  c.fillStyle=shade(c.createLinearGradient(0,-150,0,159),'#fff9d4a6','#ffffff12','#fffcf400','#500e0d26');c.fill(p);
  const l=new Path2D('M-335 -78 Q-300 -149 -197 -148 L148 -148');line(c,l,'#ffffff9c',9);
  oval(c,-187,-113,78,11,'#fffbd191',-.04);
  if(!green)for(let i=0;i<94;i++){
    const a=(r()-.5)*PI*2,v=sin(a)*164,u=cos(a)*164+Math.sign(cos(a))*209;
    const X=i<60?u:r()*411-205,Y=i<60?v:(r()>.5?164:-164);
    const p=new Path2D();p.moveTo(X,Y);const k=r()*21+9;
    p.quadraticCurveTo(X+k*.52*cos(a),Y+Math.sign(Y)*k*.62,X+k*cos(a+.35),Y+k*(i<60?sin(a):Math.sign(Y)));
    line(c,p,'#ce692dbd',3.3)
  }
 });
 g.save();g.translate(x,y);g.rotate(rot);g.scale(w/750,w/750);
 if(!green&&flag>0){
   g.save();g.globalAlpha*=flag;
   for(let j=0;j<3;j++){
    let p=new Path2D();
    for(let i=0;i<=120;i++){
     const f=i/120,u=343+f*(490-j*50),v=(j-1)*(38+95*f)+(84*sin(6*f-t*2.85+j*.7)+95*f)*sm(0,.56,f);
     if(i)p.lineTo(u,v);else p.moveTo(u,v)
    }
    line(g,p,'#b6552cca',6.4);line(g,p,'#ffb55cd9',2.5)
   }g.restore()
 }
 g.drawImage(pic,-410,-240);g.restore()
}
// Reversible scene clock. Geometry and labels use the very same coordinates.
function drawScene(g,w,h,t,green,compare,labels) {
 background(g,w,h,t);
 const state=membraneStage(t,green,compare);
 t=state.t;
 const mobile=w<640, tight=h<310&&w>640;
 const upper=mobile?53:tight?41:64;
 const H=h-upper;
 let used=0;
 const layer=document.querySelector('.captions');
 function caption(txt,x,y,align,extra=''){
  if(!labels)return;
  let el=layer.children[used++];
  if(!el){el=document.createElement('span');layer.appendChild(el)}
  el.hidden=false;el.className='tag '+extra;
  if(el.dataset.caption!==txt){el.innerHTML=txt;el.dataset.caption=txt}
  el.style.left=x+'px';el.style.top=y+'px';el.style.transform='translate('+(-100*align)+'%,-50%)';
 }
 function label(txt,x,y,endX,endY,direction=1){
  if(!labels)return;
  const len=mobile?12:24;
  const p=new Path2D();p.moveTo(x,y);p.lineTo(endX-len*direction,endY);p.lineTo(endX,endY);
  line(g,p,'#f4ffffbd',3.2);line(g,p,'#395a60',1.32);
  disk(g,x,y,4,'#ffffff');disk(g,x,y,2.65,'#315960');
  caption(txt,endX+direction*6,endY,direction===1?0:1)
 }
 const a=t<14?t*1.17:16.38+(t-14)*1.46;
 const entry=sm(12.57,16.25,a),approach=sm(0,6.15,t),latch=sm(1,6.1,t);
 const rot=1.46,angle=rot-PI/2;
 const rad=green?'シアノバクテリア':'好気性細菌';
 const org=green?'葉緑体':'ミトコンドリア';
 function host(left,top,W,H,small=false){
   const centered=sm(3,14.5,t);
   const zoom=sm(14.2,20.9,t);
   const nuclear=state.compact;
   const division=sm(14.7,18.55,t);
   const modern=sm(26.8,30,t);
   const base=small?min(H*.887,W*.59):min(H*(tight?.90:.985),W*(mobile?.598:.466));
   const size=small?base:mix(base,min(H*.976,W*.787),.2*centered+.8*zoom);
   const x=left+W*mix(small?.404:mobile?.324:.343,.5,centered);
   const y=top+H*(small?.49:.495);
   const old=1-nuclear;
   g.save();
   soft(g,x+size*.008,y+size*.11,size*.51,size*.405,'#26748e44');
   const model=painter.body(g,small?'compareHost':'host',x,y,size,a,t*.39+.518,rot,null,state.fold);
   g.save();
   if(state.fold)state.fold.mask(g,x,y,size);
   hostTexture(g,x,y,size,t);
   g.restore();
   const nx=x+size*(nucleusX*nuclear-.052*old-.042*entry*old),ny=y+nucleusY*size;
   genetic(g,nx,ny,size,t,state);
   if(green){
     paintOrganelle(g,'mito',x+.042*size,y-.245*size,.155*size,-.44);
     paintOrganelle(g,'mito',x+.012*size,y+.251*size,.149*size,.62);
     paintOrganelle(g,'mito',x-.308*size,y-.037*size,.112*size,1.22);
   }
   // At contact the pole and long axis exactly match the original cup geometry.
   const xt=size*mix(model.contact,-model.inside[1],entry);
   const yt=size*model.inside[0]*entry;
   const bx=mix(left+W*(small?.817:mobile?.727:.663)+size*.022*sin(3*t),x+xt*cos(angle)-yt*sin(angle),approach);
   const by=mix(top+H*(small?.426:mobile?.456:.463)+size*.042*sin(t*1.7+.26),y+xt*sin(angle)+yt*cos(angle),approach);
   const width=size*mix(small?.284:mobile?.298:.351,2*model.half,sm(2.2,6.1,t))*(1-.14*entry);
   const alpha=mix(-.46+.105*sin(t*2.3),rot,latch)-.37*entry;
   const cup=sm(11.99,12.74,a)*(1-sm(15,17.3,a));
   if(cup>0){
     g.save();g.translate(bx,by);g.rotate(alpha);g.globalAlpha=cup;
     oval(g,0,0,width*.574,width*(.297+.19*entry),'#f6ffffb5');g.lineWidth=1.3;g.strokeStyle='#62949a';g.stroke();g.restore()
   }
   if(division===0){
    cellRod(g,green,bx,by,width,alpha,t,1-sm(.5,4.95,t))
   } else{
     const offset=division*.127*size;
     const sx=bx-(.023-.026*nuclear)*size*division,sy=by-.008*size*division;
     const dx=offset*.24,dy=offset*.98;
     const bw=width*(.5+.29*division);
     const tilt=mix(alpha,-.56,division);
     g.save();g.globalAlpha=1-modern;
     const septum=sm(0,.75,division);
     if(division<.81){
       g.save();g.translate(bx,by);g.rotate(alpha);
       g.scale(1+.23*division,1-.15*division);
       g.globalAlpha*=1-septum;
       cellRod(g,green,0,0,width,0,t,0);g.restore()
     }
     g.globalAlpha*=septum;
     cellRod(g,green,sx-dx,sy-dy,bw,tilt,t,0);
     cellRod(g,green,sx+dx,sy+dy,bw,tilt+.81*division,t,0);g.restore();
     if(modern>0){
      g.save();g.globalAlpha=modern;
      const name=green?'chloro':'mito';
      paintOrganelle(g,name,sx-dx,sy-dy,size*.231,tilt+.04*cos(t*1.5));
      paintOrganelle(g,name,sx+dx,sy+dy,size*.218,tilt+.81+.06*sin(t));
      if(!green)paintOrganelle(g,'mito',x+.036*size,y+.253*size,size*.182,.32);
      g.restore()
     }
     if(!small&&t>21&&t<25.1){
       const k=sm(21,25.1,t);
       g.save();g.translate(mix(sx-dx,nx,k),mix(sy-dy,ny,k)-.043*size*sin(PI*k));g.rotate(-.76+k*3);g.scale(size/388,size/388);
       const color=green?'#027d52':'#d55627';
       for(let j=0;j<10;j++){let yy=sin(j*.69)*6,p=new Path2D();p.moveTo(3*j-14,yy);p.lineTo(3*j-14,-yy);line(g,p,color,1.6);disk(g,3*j-14,yy,2,color);disk(g,3*j-14,-yy,2,color)}
       g.restore()
     }
     if(!small&&t>24.86){
       g.save();g.globalAlpha=sm(24.86,25.3,t);
       const p=new Path2D();p.arc(nx,ny,.069*size,.08,1.52);
       line(g,p,green?'#008259':'#ee6839',size*.008);g.restore()
     }
     if(!small&&t>=25.1&&t<29){
        const k=sm(25.1,28.6,t),u=mix(nx+.049*size,sx+dx,k),v=mix(ny+.157*size,sy+dy,k)+.044*size*sin(k*PI);
        for(let j=0;j<9;j++){
          let q=j*.83+t*.45;bead(g,u+size*.015*cos(q),v+size*.011*sin(q*2.4),size*.008,'#dce8ff','#4776ba','#1b4983')
        }
     }
     if(!small&&t>=29){
       for(let i=0;i<6;i++){
        const p=((t-29)*.4+i/6)%1;
        const q=.93+i*.21,dist=size*(.055+.143*p);
        g.save();g.globalAlpha=sin(PI*p)*sm(29,30,t);
        bead(g,sx-dx+cos(q)*dist,sy-dy+sin(q)*dist,size*.009,'#fffcdc',green?'#87c451':'#fab241',green?'#499541':'#e47d24');g.restore()
       }
     }
   }
   if(!small&&labels){
    const gap=mobile?size*.13:size*.165;
    if(t<14){
      const leftLabel=green?'真核細胞':'宿主細胞';
      if(mobile){
       label(leftLabel,x-size*.153,y-size*.265,x-size*.098,y-size*.452,1)
      }else{
       label(leftLabel,x-size*.282,y-size*.135,max(88,x-size*.51),y-size*.302,-1);
      }
      if(mobile){
        label(entry>.86?'共生細菌':rad,bx,by+width*.15,min(w-(green?144:102),bx-size*.021),min(h-21,by+.34*size),1)
      }else{
        const X=min(w-(green?183:150),bx+gap);
        label(entry>.86?'共生細菌':rad,bx+.018*size,by-.034*size,X,max(upper+22,by-size*.254),1)
      }
      if(green&&!mobile&&!tight)label('ミトコンドリア',x+.012*size,y+.251*size,max(142,x-.411*size),y+.354*size,-1)
    }else{
      const ix=bx-(.055-.026*nuclear)*size*division,iy=by-.133*size*division;
      const lx=t<29?'共生細菌':org;
      if(state.active){
       const {clock,fold,cover}=state;
       const L=mobile?max(99,x-.312*size):max(113,x-.52*size);
       const above=max(upper+17,y-size*(mobile?.417:.312));
       const below=y+size*(mobile?.408:.303);
       const side=mobile?1:-1;
       const end=mobile?max(8,x-.55*size):L;
       label(lx,ix,iy,mobile?min(w-86,x+.21*size):min(w-97,x+.51*size),above,1);
       if(clock<formation.wrap){
        const [u,v]=fold.edge(model,rot);
        label('細胞膜',x+u*size,y+v*size,end,below,side);
        label('宿主のDNA',nx,ny,L,above,-1);
       }else if(clock<formation.er){
        const sweep=min(PI*cover,2.08);
        label('折れ込んだ膜',nx-ringRadius*size*cos(sweep),ny+ringRadius*size*sin(sweep),mobile?max(8,x-.54*size):max(127,L),below,side);
        label('宿主のDNA',nx,ny,L,above,-1);
       }else{
        label('核膜',nx-.129*size,ny+.013*size,end,below,side);
        label('小胞体',nx-.088*size,ny-size*(.098+.062*sm(27,27.92,clock)),L,above,-1);
        if(clock>=formation.closed)label('核膜孔',nx+.130*size,ny,mobile?min(w-64,x+.28*size):min(w-90,x+.51*size),mobile?below:ny,1);
       }
      }else if(mobile) {
       label(lx,ix,iy,min(w-(lx.length*14+22),ix+.12*size),max(upper+10,y-.389*size),1);
       if(t>=21||green)label('核',nx,ny,nx-.212*size,y+.299*size,-1);
       if(t>=21.1&&t<25.1)label('DNAの断片',mix(ix,nx,sm(21,25.1,t)),mix(iy,ny,sm(21,25.1,t))-.043*size*sin(PI*sm(21,25.1,t)),max(83,x-.186*size),y-.34*size,-1);
       if(t>=25.1&&t<29)label('タンパク質',mix(nx+.049*size,bx+.007*size,sm(25.1,28.6,t)),mix(ny+.157*size,by+.119*size,sm(25.1,28.6,t))+.044*size*sin(sm(25.1,28.6,t)*PI),min(w-87,x+.162*size),y+.36*size,1);
       if(t>=29.5)label(green?'光合成産物':'ATP',bx+.008*size,by+.02*size,min(w-87,x+.19*size),y+.34*size,1);
      }else{
       label(lx,ix,iy,min(w-lx.length*18-16,x+size*.505),y-size*.27,1);
       if(t>=21||green)label('核',nx,ny,x-.51*size,y-.159*size,-1);
       if(green&&t>=21)label('ミトコンドリア',x+.012*size,y+.251*size,max(142,x-.39*size),y+.354*size,-1);
       if(t>=21.1&&t<25.1)label('DNAの断片',mix(ix,nx,sm(21,25.1,t)),mix(iy,ny,sm(21,25.1,t))-.043*size*sin(PI*sm(21,25.1,t)),x+.042*size,y-.453*size,1);
       if(t>=25.1&&t<29)label('タンパク質',mix(nx+.049*size,bx+.007*size,sm(25.1,28.6,t)),mix(ny+.157*size,by+.119*size,sm(25.1,28.6,t))+.044*size*sin(sm(25.1,28.6,t)*PI),min(w-121,x+.46*size),y+.29*size,1);
       if(t>=29.5)label(green?'光合成産物':'ATP',bx+.008*size,by+.02*size,min(w-100,x+.472*size),y+.153*size,1)
      }
    }
   }
   g.restore();
 }
 if(!compare){
   host(0,upper,w,H);
 }else{
   const W=mobile?w:w/2,hh=mobile?H/2:H;
   const section=mobile?36:58;
   const p=new Path2D();
   if(mobile){p.moveTo(18,upper+hh);p.lineTo(w-18,upper+hh)}
   else{p.moveTo(W,upper+16);p.lineTo(W,h-20)}
   line(g,p,'#8ebfc387',1.2);
   const X=mobile?0:W,Y=mobile?upper+hh:upper;
   const L=hh-section;
   const size=min(L*.887,W*.59);
   const x=W*mix(.404,.5,sm(3,14.5,t)),y=upper+L*.49;
   if(mac.naturalWidth){
    painter.body(g,'mac',x,y,size,a,t*.39+.518,rot,mac);
    if(a<7.25){
     const bx=mix(W*.817+size*.022*sin(3*t),x+size*.449*cos(angle),approach);
     const by=mix(upper+L*.426+size*.042*sin(t*1.7+.26),y+size*.449*sin(angle),approach);
     painter.bacterium(g,bx,by,size*.085,mix(-.5,rot,latch));
    }
   }
   host(X,Y,W,L,true);
   caption('食作用<small>マクロファージ</small>',W*.5,upper+hh-section*.6,.5,'both');
   caption('細胞内共生<small>'+org+'の起源</small>',X+W*.5,Y+hh-section*.6,.5,'both');
 }
 for(let j=used;j<layer.children.length;j++)layer.children[j].hidden=true;
}
