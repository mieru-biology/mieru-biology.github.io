// All parts share the single rotor coordinate in engine.js. Angles are seen
// from F1; the ring and central stalk turn together, the head stays in place.
(() => {
'use strict';
const tau=Math.PI*2, sin=Math.sin,cos=Math.cos;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const ease=t=>(t=clamp(t,0,1),t*t*(3-2*t));
const radial=(angle,r,y)=>[r*cos(angle),y,r*sin(angle)];
const rotate=([x,y,z],a)=>[x*cos(a)-z*sin(a),y,x*sin(a)+z*cos(a)];
const surface=window.ATPSurface;
const lipidHead=document.createElement('canvas');
lipidHead.width=lipidHead.height=52;
{
 const c=lipidHead.getContext('2d'),g=c.createRadialGradient(18,16,1,26,26,24);
 g.addColorStop(0,'#f0ffff');g.addColorStop(.44,'#93daca');g.addColorStop(.82,'#5eb3a6');g.addColorStop(1,'#408d89');
 c.beginPath();c.arc(26,26,23,0,tau);c.fillStyle=g;c.fill();c.lineWidth=1.9;c.strokeStyle='#498f88';c.stroke();
}
window.drawATPMotor=(ctx,w,h,s,view)=>{
 const {yaw,pitch,zoom,focus,cut,membrane,labels}=view;
 const top=pitch>1.17,small=w<515,chl=s.kind==='chl',cp=cos(pitch),sp=sin(pitch);
 const scale=zoom*(focus?Math.min(w/106,h/(chl?136:126)):top?Math.min(w/204,h/215):Math.min(w/223,h/271));
 const cx=w*.5-(focus?(2*cos(yaw)-40*sin(yaw)):3)*scale;
 const cy=h*.5+scale*((focus?(chl?119:115):65)*cp-(focus?40*cos(yaw)+2*sin(yaw):0)*sp);
 const cam={cx,cy,yaw,cp,sp,scale};
 function project([x,y,z]){
   const a=x*cos(yaw)-z*sin(yaw),b=x*sin(yaw)+z*cos(yaw);
   return [cx+a*scale,cy-(y*cp-b*sp)*scale,b*cp+y*sp];
 }
 const shapes=surface.shapes(s.kind),dpr=ctx.canvas.width/w;
 const font='system-ui,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
 ctx.lineCap=ctx.lineJoin='round';
 const line=(points,color,width)=>{
   ctx.beginPath();points.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
 };
 const disk=(x,y,r,fill,edge,lw=1)=>{
   ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=fill;ctx.fill();
   if(edge){ctx.lineWidth=lw;ctx.strokeStyle=edge;ctx.stroke()}
 };
 function ball([x,y],r,colors,edge='#ffffffc9'){
   const g=ctx.createRadialGradient(x-r*.27,y-r*.38,r*.04,x,y,r);
   g.addColorStop(0,colors[0]);g.addColorStop(.59,colors[1]);g.addColorStop(1,colors[2]);
   disk(x,y,r,g,edge,.85);
 }
 function ion(p,r,mark=true){
   ball(p,r,['#ffafa2','#f05b48','#c03930']);
   if(mark&&r>4.2){
     const [x,y]=p, arm=r*.4;
     line([[x-arm,y],[x+arm,y]],'white',r*.21);
     line([[x,y-arm],[x,y+arm]],'white',r*.21);
   }
 }
 // Render a local section of the bilayer. Far leaflets stay visible through
 // the cutaway. Keep the headgroups out of the active interface as we orbit.
 function bilayer(){
   const rows=[],t=s.time,wide=Math.min(204,w*.51/scale+14);
   const step=9.4;
   for(let j=-7;j<=7;j++)for(let i=-22;i<=22;i++){
     const seed=i*13.41+j*65.1;
     const x=step*(i+(j%2)*.47)+.7*sin(1.6*t+seed);
     if(Math.abs(x)>wide)continue;
     const z=j*8.4+1.1*cos(seed+t),side=x*cos(yaw)-z*sin(yaw),depth=x*sin(yaw)+z*cos(yaw);
     if(Math.hypot(x,z)<(chl?36:31)||Math.hypot((x-(chl?50:43))*.92,z)<31)continue;
     if(Math.abs(side)>w*.55/scale+12||Math.abs(depth)>83)continue;
     if(!top&&depth>-3&&Math.abs(side)<(chl?42:35)+Math.max(0,Math.sign(side)*cos(yaw))*30)continue;
     rows.push({side,depth,seed});
   }
   rows.sort((a,b)=>a.depth-b.depth);
   ctx.save();
   const a=Math.abs(sp),r=scale*4.5;
   for(const {side,depth,seed} of rows){
     const x=cx+side*scale;
     const offset=cy+depth*scale*sp, near=clamp((depth+54)/90,.065,1);
     const base=.19+.76*near;
     if(x<-r*2||x>w+2*r)continue;
     for(const dir of (sp<0?[1,-1]:[-1,1])){
       const f=dir*cp,angle=seed*3.13+t*2.23+dir;
       const y=offset-(f*(21.2+.84*sin(angle))+.78*cos(seed+t))*scale;
       const bend=1.42*sin(angle*.87);
       ctx.globalAlpha=top?.23:base*(1-.72*a*a);
       if(a<.94 && depth> -17){
         for(let k of [-1,1]){
           const pts=[[x,y],[x+k*1.65*scale,y+5*f*scale]];
           for(let l=0;l<=8;l++){
             const b=l/8,tail=k*2.25+(.47*(l%2?1:-1))+bend*b*b-(k===1?Math.max(0,b-.48)*3.95:0);
             pts.push([x+tail*scale,y+(6+1.83*l)*scale*f]);
           }
           line(pts,'#bf9452',scale*2.05);
           line(pts,'#f6ce83',scale*1.38);
           disk(x+k*1.65*scale,y+5*f*scale,1.05*scale,'#efc376','#ba8a48',.45);
         }
       }
       if(!top||dir===1)ctx.drawImage(lipidHead,x-r*1.12,y-r*1.12,r*2.24,r*2.24);
     }
   }
   ctx.restore();
 }
 if(!focus){
   if(!top){
     // Disordered free motion, separate from transport through F₀. Use
     // model time so a pause or a reset reproduces the same positions.
     const t=s.time,reflect=u=>1-Math.abs(1-(u-2*Math.floor(u/2)));
     const drift=(u,f)=>29*sin(u*.58+f)+15*sin(u*1.73-f*4.19)
       +5*sin(u*4.02+f*2.71)+2.5*sin(u*7.2-f*.81);
     // The projected membrane gets deeper as the camera tilts. Keep both
     // pools outside its silhouette, including behind the cutaway.
     const slab=(28*cp+65*Math.abs(sp))*scale;
     const n0=Math.max(3,Math.round(w/192));
     ctx.save();
     for(const side of [1,-1]){
       const count=n0*(1+(side<0?1.73*s.gradient:0));
       const room=(side>0?cy:h-cy)-slab;
       const used=[];
       for(let i=0;i<Math.ceil(count);i++){
         const seed=i*47.68+side*9.1,u=t*(.86+.18*cos(seed*1.13));
         const named=labels&&i%7===1;
         const rad=named?(small?7.8:9):clamp(scale*2.72,3.7,6.8)*(1+.22*sin(seed));
         const depth=Math.min(room,side>0?100*scale:74*scale)-2*rad-5;
         if(depth<1)continue;
         const x0=.44+side*.12+i*1.236068;
         const px=rad+2+(w-2*rad-4)*reflect(x0+drift(u,seed)/w);
         const py=cy-side*(slab+rad+2+depth*reflect(.21+i*.75488+drift(u,seed+2.3)/Math.max(43,depth)));
         let fade=1;
         for(const [a,b,r,alpha] of used){
           const gap=ease((Math.hypot(a-px,b-py)-.62*(r+rad))/rad);
           fade=Math.min(fade,1-(1-gap)*alpha);
         }
         if(labels&&px<150)fade*=ease((Math.min(py,h-py)-14)/18);
         ctx.globalAlpha=(named?.84:.69)*ease(depth/13)*fade*cp*cp*clamp(count-i,0,1);
         if(ctx.globalAlpha<.01)continue;
         used.push([px,py,rad,ease(ctx.globalAlpha/.35)]);
         ion([px,py],rad,!named);
         if(named){
           ctx.font='750 '+rad*1.08+'px '+font;ctx.fillStyle='white';
           ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('H⁺',px,py);
         }
       }
     }
     ctx.restore();
   }
   if(membrane)bilayer();
 }
 function head(){
   for(let k=0;k<3;k++){
     if(focus&&k)continue;
     const a=k*tau/3;
     surface.draw(shapes.alpha,'#48adbe',cam,a);
     surface.draw(shapes.beta,'#976ac9',cam,a,s.opening(k));
   }
 }
 surface.begin(w,h,dpr);
 if(!focus){
   for(let i=0;i<s.n;i++){
     surface.draw(shapes.ring,i===0?'#d96a1e':i%2?'#ffb049':'#f6972f',cam,s.site(i).angle);
   }
   surface.draw(shapes.base,'#688d82',cam);
   surface.draw(shapes.stalk,'#6b9588',cam);
   surface.draw(shapes.shaft,'#ef8f28',cam,s.phi);
 }
 if(cut&&!focus){
   surface.flush(ctx);
   if(!top)passage();
   surface.begin(w,h,dpr);
 }
 if(!focus)surface.draw(shapes.cap,'#789e94',cam);
 head();
 surface.flush(ctx,cut?(focus?.47:.23):1);
 // The paths terminate at different sites on the outer helix. Unfold the
 // channel mouths slightly towards the observer when viewed from the side.
 function passage(){
   const radius=chl?33:28;
   const ports=[
      [[radius+19,-51,-10],[radius+18,-18,-9],[radius+10,-9,-6],radial(s.entry,radius,0)],
      [radial(s.exit,radius,0),[radius+7,10,12],[radius+14,21,14],[radius+15,45,14]]
   ];
   ctx.save();
   for(let i=0;i<s.n;i++){
     const site=s.site(i);
     const p=project(radial(site.angle,radius,0));
     if(!site.bound||!surface.visible(...p,4.2))continue;
     ion(p,Math.max(3,scale*3.45));
   }
   if(Math.abs(pitch)<1.22&&sin(yaw)>-.68){
     ctx.globalAlpha=clamp((1.22-Math.abs(pitch))/.42,0,1)*ease((sin(yaw)+.68)/.78);
     for(const path of ports){
       const pts=path.map(project),r=Math.max(3,scale*2.6);
       line(pts,'#276859',2*r+2);line(pts,'#c8ece0',2*r);
       if(s.rate){
         const u=s.passage*3,k=Math.min(2,Math.floor(u));
         ion(pts[k].map((x,j)=>x+(pts[k+1][j]-x)*(u-k)),1.58*r);
       }
     }
   }
   ctx.restore();
 }
 if(!focus&&!top&&!cut)passage();
 // Project a reduced nucleotide: adenine's fused rings, ribose pentagon,
 // and a connected phosphate chain. Full connectivity is in the reaction view.
 function ligand(k){
   const state=s.beta(k),p=s.phase,a=k*tau/3;
   const releasing=state===0&&s.atp>0&&p<.8;
   const product=state===2||releasing;
   const travel=releasing?ease(p/.80):state===1?1-ease(p/.55):state===2?0:1;
   const towards=cos(yaw+a)*cp;
   if(towards<.06||(!focus&&cut))return;
   const o=s.opening(k);
   const large=focus?1.24:.94;
   const lift=focus?52:19;
   const loc=(x,y,z=0)=>project(rotate([3+x*large+travel*(releasing?14:-6)+o*2,
       109+y*large+travel*(releasing?lift:-19),42+z+travel*27+o*2.2],a));
   ctx.save();
   ctx.globalAlpha=clamp((towards-.06)/.38,0,1)*(releasing?1-ease((p-.47)/.33):
     state===0?ease(s.atp?(p-.8)/.20:p):1)*(s.substrate?1:.55);
   const size=scale*large,base='#195776',sugar='#127561';
   function cycle(pts,color,stroke){
     const points=pts.map(([x,y])=>loc(x,y));
     ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
     ctx.fillStyle=color;ctx.fill();ctx.lineWidth=Math.max(.9,size*.66);ctx.strokeStyle=stroke;ctx.stroke();
   }
   const points=[[-19.4,3.4],[-17.3,4.6],[-15.2,3.4],[-15.2,1],[-17.3,-.2],[-19.4,1]];
   const sugarRing=[[-10,-.1],[-8,1.4],[-5.8,-.1],[-6.5,-2.6],[-9.2,-2.6]];
   const join=state===1?ease((p-.6)/.40):product?1:0;
   const gap=product?0:(1-join)*5+travel*3;
   const ps=[loc(0,0),loc(6.8,.5,.5),loc(13.6+gap,-.1+gap*.28,.1+travel)];
   const width=Math.max(1.2,.89*size);
   line([loc(-12.8,.2),loc(-10,-.1)],'#184e57',width);
   line([loc(-5.8,-.1),loc(-4,1.4),loc(-2.8,.25),ps[0],ps[1]],'#76532a',width);
   cycle(points,'#76d6f3',base);
   cycle([points[2],[-12.8,4.1],[-11.4,2.2],[-12.8,.2],points[3]],'#92e1f8',base);
   cycle(sugarRing,'#8deac7',sugar);
   if(product){
     line([ps[1],ps[2]],'#c6ffe5',width*1.72);
     line([ps[1],ps[2]],'#008556',width);
   }
   if(focus){
     for(const x of [-9.2,-6.5]){line([loc(x,-2.6),loc(x,-4.1)],sugar,width*.59)}
     line([loc(-17.3,4.6),loc(-17.3,6)],base,width*.66);
     for(let i=0;i<(product?2:1);i++){
       const mid=ps[i].map((v,j)=>(v+ps[i+1][j])/2);
       disk(mid[0],mid[1],.88*size,i?'#99f1c9':'#ffe5bd',i?'#076948':'#895326',1.1);
     }
   }
   for(let i=0;i<3;i++){
     ball(ps[i],Math.max(2.3,2.55*size),['#fffbcd','#ffcc46','#e49317'],i===2&&product?'#006e4b':'#88511d');
     if(focus&&size>2.2){
       ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#643c12';
       ctx.font='750 '+Math.min(17,3.05*size)+'px '+font;
       ctx.fillText('P',ps[i][0],ps[i][1]);
     }
   }
   ctx.restore();
 }
 for(let k=0;k<(focus?1:3);k++)ligand(k);

 const side=cos(yaw);
 function tag(str,x,y,ink,fill='#fffffff2',fs=small?11:13){
   ctx.font='700 '+fs+'px '+font;
   const len=ctx.measureText(str).width+14,height=fs+11;
   x=clamp(x,len/2+4,w-len/2-4);
   y=clamp(y,height/2+4,h-height/2-4);
   ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x-len/2,y-height/2,len,height,7);ctx.fill();
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;ctx.fillText(str,x,y);
 }
 function call(v,str,x,y,col){
   const p=project(v);
   if(p[0]<0||p[0]>w||p[1]<0||p[1]>h)return;
   const end=[x,y];
   line([p,end],'#ffffffe3',3.2);line([p,end],col,1);
   disk(p[0],p[1],2.8,col,'white',.95);tag(str,x,y,col);
 }
 if(top&&!focus){
   const r=Math.min(scale*79,h/2-38,w/2-12);
   ctx.save();ctx.translate(cx,cy);ctx.rotate(s.phi+yaw);
   ctx.beginPath();ctx.arc(0,0,r,1.84,.19,true);ctx.strokeStyle='#b26013';ctx.lineWidth=3;ctx.stroke();
   ctx.rotate(.19);ctx.fillStyle='#b26013';ctx.beginPath();ctx.moveTo(r,-9);
   ctx.lineTo(r-6,4);ctx.lineTo(r+6,4);ctx.closePath();ctx.fill();
   ctx.restore();
 }
 if(!labels)return;
 if(focus){
   const state=s.beta(0),opening=['開く','ゆるく結合','強く結合'][state];
   const mol=state===0?(s.atp&&s.phase<.8?'ATPを放出':'ADPと無機リン酸が近づく'):state===1?'ADP ＋ 無機リン酸':'ATPを形成';
   tag('β1   '+opening,w/2,22,'#533583','#eee7f9',14);
   tag(s.substrate?mol:'ADP・無機リン酸の供給停止中',w/2,h-23,'#195c58','#ffffffef',14);
 }else if(top){
   for(let k=0;k<3;k++){
     const p=project(rotate([16,132,31],k*tau/3));
     tag('β'+(k+1)+'  '+'OLT'[s.beta(k)],p[0],p[1],'white','#573381ee');
   }
   tag('F₁側から見た回転方向',w/2,19,'#924c11','#fff9ef');
 }else{
   const pad=small?36:57, xFixed=side>0?w-pad:pad, xLoose=w-xFixed;
   const p=s.n===8?23:30;
   call(rotate([side>0?-32:32,134,22],-yaw),'F₁ 頭部',xLoose,h*.18,'#5c3a86');
   call([0,62,0],'中心軸 γ',xLoose,h*.51,'#8d460f');
   call(rotate([side>0?-p*.64:p*.64,-6,.72*p],-yaw),small?'cリング':'F₀  cリング',xLoose,h*.78,'#94450d');
   call([65,94,chl?0:13],'固定子',xFixed,h*.31,'#28584b');
   call([chl?47:43,0,12],small?'a（固定）':'aサブユニット',xFixed,h*.76,'#255549');
   let i=0;
   for(let j=1;j<3;j++)if(cos(yaw+j*tau/3-.5)>cos(yaw+i*tau/3-.5))i=j;
   const b=project(rotate([18,136,39],i*tau/3));
   if(b[0]>27&&b[0]<w-27&&b[1]>35&&b[1]<h-35)tag('β'+(i+1)+'   '+'OLT'[s.beta(i)],b[0],b[1],'white','#56357eed');
 }
};
})();
