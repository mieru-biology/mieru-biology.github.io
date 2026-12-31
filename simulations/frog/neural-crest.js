// Trunk neural crest. Calculate representative cells in embryo coordinates,
// then project onto the same canvas as the cell tracers at gastrulation.
// Outer view deliberately shows the positions through the skin.
function drawNeuralCrest(ctx,model,section,project,scale,time,opt,hits){
 const {max,min,abs,sin,cos,PI,hypot}=Math,{eye,mode,plane}=opt;
 const mix=(a,b,v)=>a+(b-a)*v;
 const smooth=(t,a,b)=>{const v=max(0,min(1,(t-a)/(b-a)));return v*v*(3-2*v)};
 const onset=smooth(time,11.65,11.98)*smooth(time,15.2,15.01);
 if(!onset||section&&eye.x*section.sign<=.22)return;
 const cells=[],arrows=[];
 // Sample at the actual cut, even between axial rings. Elsewhere show
 // sparse cohorts along the axis, staggered on the left and right.
 const n=section?1:14;
 const cutQ=section?model.crestLevelX(section.center[0]):0;
 for(let j=0;j<n;j++){
   const q=section?cutQ:.26+.51*j/(n-1);
   const weight=onset*smooth(q,.204,.267)*smooth(q,.822,.74);
   if(weight<.01)continue;
   const {r,lip,roof,bud}=model.crestLevel(q);
   const {x,y,z,w,h,separate,close,anterior}=r;
   const xyz=(p,side)=>[x,y+p[1]*h,z+side*p[0]*w];
   // Emigration starts earlier at anterior trunk levels.
   // Each track uses pairs of lateral distance and dorsal height.
   const delay=(q-.40)*.23;
   const high=roof[0]+.034-.018*anterior*(1-bud);
   const shoulder=.186+.062*anterior-.038*bud;
   const trunk=[
     [.042,high],[.113,high-.049+.024*anterior*(1-bud)],[shoulder,high-.128],
     [.223+.048*anterior-.025*bud,.800-.033*bud],[.193+.032*anterior-.013*bud,.708],[.155,.596],
     [.15,.489-.027*bud],[.151,.392],[.21,.353],[.295,.349]
   ];
   const lateral=[
     [.125,high-.074],[.211,high-.147+.061*bud],[.309,.858],[.407,.789],
     [.521,.699],[.604,.611],[.67,.543],[.715,.495]
   ];
   // A continuous curved track keeps the leading pole aligned with motion.
   function along(path,u){
     const pos=max(0,min(path.length-1.00001,u)),i=Math.floor(pos),f=pos-i;
     const a=path[max(0,i-1)],b=path[i],c=path[i+1],d=path[min(i+2,path.length-1)];
     return b.map((v,k)=>v+.5*f*(c[k]-a[k]+f*(2*a[k]-5*v+4*c[k]-d[k]+f*(3*(v-c[k])+d[k]-a[k]))));
   }
   for(const side of [-1,1]){
     const near=side*eye.z;
     const strength=section?1:mix(.34,.95,smooth(near,-.5,.42));
     const phase=time-delay+.006*side;
     const advancing=smooth(phase,14.643,14.995);
     for(let i=0;i<5;i++){
       const outer=i===4;
       if(!section&&i!==j%5&&(i!==3||j%2||advancing<=0))continue;
       const path=outer?lateral:trunk;
       const fraction=smooth(phase,[14.88,14.80,14.73,14.65,14.69][i],15.011);
       const rest=[0,.94,1.72,2.53,1.68][i],end=[.12,2.14,4.91,8.52,6.38][i];
       const u=mix(rest,end,fraction);
       // Before dorsal closure, the cells follow the rolling neural folds.
       const offset=section?i-.65:.32*sin(j*5);
       const start=[abs(lip[1])+.056*offset,lip[0]-.044*(i%2)+.027];
       const settle=smooth(close,.91,1)*.64+separate*.36;
       const p=along(path,u).map((v,k)=>mix(start[k],v,settle));
       const world=xyz(p,side);
       const inside=plane.normal.x*world[0]+plane.normal.y*world[1]+plane.normal.z*world[2]+plane.constant;
       if(!section&&mode==='cut'&&inside<-.002)continue;
       const [cx,cy]=project(...world),[ax,ay]=project(...xyz(along(path,u+.12),side));
       const rad=section?max(3.15,min(17,scale*min(w,h)*.033)):max(2.7,min(8.5,scale*.019));
       const depth=eye.x*world[0]+eye.y*world[1]+eye.z*world[2];
       const pulse=sin(PI*fraction);
       const angle=Math.atan2(ay-cy,ax-cx);
       const visibility=section?(i<2?1:smooth(time,13.61+i*.033,13.96)):(i===j%5?1:smooth(advancing,0,.35));
       if(visibility>0)cells.push({cx,cy,rad,depth,world,p,side,i,j,angle,pulse,
         alpha:weight*strength*visibility,seed:3.4*i+side*.53+q*11+fraction*9});
     }
     if(section&&advancing>0){
       // Arrows occupy the spaces between the cells, along the same tracks.
       for(const path of [trunk,lateral]){
         const a=path===trunk?2.90:2.19,b=path===trunk?6.26:4.76;
         const pts=Array.from({length:15},(_,i)=>project(...xyz(along(path,mix(a,b,i/14)),side)));
         arrows.push({pts,alpha:weight*smooth(advancing,0,.13)});
       }
     }
   }
 }
 if(!cells.length)return;
 ctx.save();
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const {pts,alpha} of arrows){
   const [x,y]=pts.at(-1),[ax,ay]=pts.at(-4),a=Math.atan2(y-ay,x-ax);
   const size=max(4.2,min(9,hypot(x-pts[0][0],y-pts[0][1])*.18));
   ctx.globalAlpha=alpha;
   const path=new Path2D();
   for(const p of pts)path.lineTo(...p);
   for(const d of [-1,1]){
     path.moveTo(x,y);path.lineTo(x-size*cos(a+d*.54),y-size*sin(a+d*.54));
   }
   ctx.lineWidth=size*.27+1.64;ctx.strokeStyle='#fff9ff';ctx.stroke(path);
   ctx.lineWidth=size*.27;ctx.strokeStyle='#68249c';ctx.stroke(path);
 }
 cells.sort((a,b)=>a.depth-b.depth);
 let marker,best=Infinity;
 for(const c of cells){
   const {cx,cy,rad,alpha,side,angle,pulse,seed}=c;
   ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);ctx.scale(rad,rad);
   ctx.globalAlpha=alpha;
   const stretch=1+pulse*(.26+.10*sin(seed));
   ctx.scale(stretch,1/stretch);
   ctx.beginPath();
   for(let k=0;k<=22;k++){
     const a=k*PI/11,d=1+.065*sin(3*a+seed)+pulse*(.1*cos(3*a)+.05*cos(5*a+seed));
     ctx.lineTo(cos(a)*d,sin(a)*d);
   }
   ctx.closePath();
   const g=ctx.createRadialGradient(-.28,-.35,.04,0,0,1.12);
   g.addColorStop(0,'#e5c6ff');g.addColorStop(.58,'#b27af3');g.addColorStop(1,'#602ba0');
   ctx.strokeStyle='#fff9ff';ctx.lineWidth=2.65/rad;ctx.stroke();
   ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#4d217f';ctx.lineWidth=.83/rad;ctx.stroke();
   ctx.beginPath();ctx.ellipse(-.11,.03,.44,.405,0,0,2*PI);ctx.fillStyle='#56217e';ctx.fill();
   ctx.restore();
   if(alpha<.18)continue;
   const tap=max(9,rad+4);
   hits.push([cx,cy,tap,tap]);
   const rank=section?c.i+(side!==section.sign?12:0):abs(c.j-3)-c.depth*.5;
   if(rank<best){
     marker=section?[-section.sign*side*c.p[0],-c.p[1]]:c.world;
     best=rank;
   }
 }
 ctx.restore();
 return marker;
}
