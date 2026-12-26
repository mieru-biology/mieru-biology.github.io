// Illustrative cells on the transverse cut. The caller clips to the actual
// tissue ring, including its lumen. These are not cell counts or lineages.
var drawSectionCells=(()=>{
 const sheets={skin:88,nerve:19,lateral:64,visceral:64};
 const sizes={yolk:[1.55,1.16,21],rod:[.22,.2,4],somite:[.42,.39,7],kidney:[.24,.14,5]};
 const cache=new Map(),tau=2*Math.PI;
 const rand=i=>{let x=Math.sin(137.61*i+2.37)*7381;return x-Math.floor(x)};
 const lerp=([x,y],[u,v],s)=>[x+s*(u-x),y+s*(v-y)];
 function paths(){return {walls:new Path2D(),bright:new Path2D(),shade:new Path2D(),nuclei:new Path2D()}}

 // Perturb a triangular lattice, then clip each cell at the perpendicular
 // bisectors with its neighbours. Cache all four paths for each tissue.
 function mosaic(w,h,n){
   const d=w/n,seeds=[],p=paths();
   for(let j=-2;j<h/(.86*d)+2;j++)for(let i=-2;i<n+2;i++){
     const k=i+100*j;
     seeds.push([d*(i+.5*(j&1)+.48*rand(k)),d*(.86*j+.48*rand(-k-42))]);
   }
   for(let i=0;i<seeds.length;i++){
     const [x,y]=seeds[i];
     if(x< -d||x>w+d||y< -d||y>h+d)continue;
     let poly=[[x-d,y-d],[x+d,y-d],[x+d,y+d],[x-d,y+d]];
     for(let [sx,sy] of seeds){
       const u=sx-x,v=sy-y,l=u*u+v*v;
       if(!l||l>5*d*d)continue;
       const next=[];
       let a=poly[poly.length-1],da=u*(a[0]-x)+v*(a[1]-y)-l/2;
       for(const b of poly){
         const db=u*(b[0]-x)+v*(b[1]-y)-l/2;
         if((da<0)!==(db<0))next.push(lerp(a,b,da/(da-db)));
         if(db<0)next.push(b);
         a=b;da=db;
       }
       poly=next;
     }
     const tint=rand(i);
     for(const path of [p.walls,tint<.35?p.shade:tint>.65?p.bright:null]){
       if(!path)continue;
       path.moveTo(...poly[0]);
       for(let j=1;j<poly.length;j++)path.lineTo(...poly[j]);
       path.closePath();
     }
     const r=d*(.104+.047*rand(i+412));
     p.nuclei.moveTo(x+r,y);
     p.nuclei.ellipse(x,y,r,.78*r,tau*tint,0,tau);
   }
   return p;
 }

 // Follow the same fractional positions along both faces while the
 // neural plate curls. This keeps the nuclei moving with the folds.
 function sheet(ring,n,neural){
   const p=paths(),half=ring.length/2,end=ring.length-1;
   function pair(t){
     const u=t*(half-1),i=Math.min(half-2,Math.floor(u));
     return [lerp(ring[i],ring[i+1],u-i),lerp(ring[end-i],ring[end-i-1],u-i)];
   }
   let [a,b]=pair(0);
   for(let i=1;i<=n;i++){
     const [c,d]=pair(i===n?1:(i+.28*rand(3*i)-.14)/n);
     if(i<n){p.walls.moveTo(...c);p.walls.lineTo(...d)}
     const s=rand(i);
     if(s<.32||s>.66){
       const path=s<.32?p.shade:p.bright;
       path.moveTo(...a);path.lineTo(...b);path.lineTo(...d);path.lineTo(...c);path.closePath();
     }
     const m=lerp(a,c,.5),k=lerp(b,d,.5),dx=k[0]-m[0],dy=k[1]-m[1];
     const [x,y]=lerp(m,k,.37+.28*rand(91+i));
     const r=Math.min(Math.hypot(dx,dy)*.22,Math.hypot(a[0]+b[0]-c[0]-d[0],a[1]+b[1]-c[1]-d[1])*.084);
     p.nuclei.moveTo(x+r,y);p.nuclei.ellipse(x,y,r*(neural?1.7:1.2),r,Math.atan2(dy,dx),0,tau);
     a=c;b=d;
   }
   return p;
 }
 return function drawSectionCells(ctx,kind,points,pxPerUnit){
   if(points.length<4||!(pxPerUnit>0))return;
   const neural=kind==='nerve',solid=sizes[kind];
   let p,scale=1;
   ctx.save();
   if(solid){
     let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
     for(let [x,y] of points){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)}
     const sx=(r-l)/solid[0],sy=(b-t)/solid[1];
     scale=Math.sqrt(sx*sy);
     if(scale*pxPerUnit<30){ctx.restore();return}
     ctx.translate(l,t);ctx.scale(sx,sy);
     if(!cache.has(kind))cache.set(kind,mosaic(...solid));
     p=cache.get(kind);
   }else if(sheets[kind])p=sheet(points,sheets[kind],neural);
   else{ctx.restore();return}
   const px=scale*pxPerUnit;
   ctx.globalAlpha*=Math.max(0,Math.min(1,(px-30)/70));
   ctx.fillStyle='rgba(255,255,245,.12)';ctx.fill(p.bright);
   ctx.fillStyle='rgba(77,36,48,.063)';ctx.fill(p.shade);
   ctx.lineJoin='round';ctx.lineWidth=.0024+.51/px;
   ctx.strokeStyle=neural?'rgba(233,250,255,.58)':'rgba(60,39,55,.36)';ctx.stroke(p.walls);
   ctx.fillStyle=neural?'rgba(221,249,255,.57)':'rgba(69,35,59,.32)';ctx.fill(p.nuclei);
   ctx.restore();
 };
})();
