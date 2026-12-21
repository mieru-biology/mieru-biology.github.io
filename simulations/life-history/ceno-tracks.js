// Schematic Laetoli G-site trail in wet volcanic ash. Each depression is a
// reconstruction for reading the anatomy, not a measured fossil depth map.
(() => {
 'use strict';
 const {sin,cos,min,max,abs,PI,hypot,floor}=Math;
 const limit=x=>max(0,min(1,x));
 function canvas(w,h){
   if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h);
   const el=document.createElement('canvas');el.width=w;el.height=h;return el;
 }
 function random(seed){
   return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 }
 const rng=random(6391),field=Float32Array.from({length:65536},()=>rng()-.5);
 function noise(x,y){
   const i=floor(x),j=floor(y),p=(i&255)+256*(j&255);
   let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
   return (field[p]*(1-a)+field[(p+1)&65535]*a)*(1-b)+
     (field[(p+256)&65535]*(1-a)+field[(p+257)&65535]*a)*b;
 }
 // A continuous ash bed under the translucent relief, also visible in close-up.
 function makeAsh(){
   const w=896,h=664,sheet=canvas(w,h),c=sheet.getContext('2d');
   const rand=random(758),im=c.createImageData(w,h),data=im.data;
   for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++){
     const a=noise(x*.006,y*.009),b=noise(x*.021,y*.037);
     const u=x+12*b+48*a,v=y+8*b+34*a;
     const grain=22*noise(u*.17,v*.23)+16*noise(u*.53,v*.62)+32*(rand()-.5);
     const light=48*a+26*b+19*noise(u*.048,v*.078)+grain;
     data[i++]=197+light;data[i++]=159+light;data[i++]=119+.91*light;data[i++]=255;
   }
   c.putImageData(im,0,0);
   // Small angular grains of tuff, pockmarks and their sunlit lips.
   for(let j=0;j<4400;j++){
     const x=rand()*w,y=rand()*h;
     const r=.29+rand()**8*1.49+(j<68?rand()**2*3.8:0);
     const pit=j%3===0;
     c.save();c.translate(x,y);c.rotate(1.4*(rand()-.5));c.scale(r,r*(.5+.41*rand()));
     c.globalAlpha=.2+.53*rand();
     c.beginPath();c.ellipse(0,.24,1.16,1.06,0,0,2*PI);c.fillStyle=pit?'#ffe4af':'#492611';c.fill();
     c.beginPath();c.ellipse(-.08,-.09,1,1,0,0,2*PI);c.fillStyle=pit?'#684131':j%2?'#bb9470':'#e6c491';c.fill();
     if(r>1.1){
       c.beginPath();c.arc(0,0,.78,pit?.29:3.31,pit?1.83:4.88);
       c.strokeStyle='#ffecbd';c.lineWidth=.24;c.stroke();
     }
     c.restore();
   }
   return sheet;
 }
 let ash;
 function earth(c,w,h){
   ash??=makeAsh();
   const z=max(w/ash.width,h/ash.height),dx=(w-ash.width*z)/2,dy=(h-ash.height*z)/2;
   c.drawImage(ash,dx,dy,ash.width*z,ash.height*z);
   const shade=c.createRadialGradient(.47*w,.45*h,0,.5*w,.5*h,.59*hypot(w,h));
   shade.addColorStop(0,'#ffe7a82b');shade.addColorStop(.59,'#77411b10');shade.addColorStop(1,'#371e16b9');
   c.fillStyle=shade;c.fillRect(0,0,w,h);
 }
 // Centres, radii, tilt and relative depths for the LEFT foot. The big
 // toe stays in line with the first metatarsal. Positive x is medial.
 const pads=[
   [-2,35,15.9,20,-.09,1.08],[-9,11,10.8,26,.11,.51],
   [-12,-7,11.6,21,-.29,.63],[.2,-18,23.5,15.6,-.24,.85],
   [12,-22,11.2,14,.17,.91],[16.5,-45.5,7.27,9.5,.16,.89],
   [3.5,-46.1,4.76,6.48,.15,.69],[-6.65,-43.25,4.23,5.68,.1,.62],
   [-15.32,-38.98,3.85,5.12,-.13,.54],[-22.08,-33.1,3.43,4.39,-.31,.46]
 ].map(([x,y,a,b,r,d])=>({x,y,a,b,ca:cos(r)/a,sa:sin(r)/a,cb:cos(r)/b,sb:sin(r)/b,d}));
 function relief(x,y){
   // Warp edges in the ash, keeping the grain fixed as the light moves.
   const u=x+1.14*noise(x*.19,y*.21)+.49*noise(x*.71,y*.71);
   const v=y+1.2*noise(x*.15+45,y*.17)+.48*noise(x*.93,y*.94);
   let depth=0,rim=0;
   for(const p of pads){
     const dx=u-p.x,dy=v-p.y;
     if(abs(dx)>p.a+6||abs(dy)>p.b+6)continue;
     const r=(dx*p.ca+dy*p.sa)**2+(dy*p.cb-dx*p.sb)**2;
     if(r>1.65)continue;
     rim=max(rim,max(0,1-((r-1.1)/.44)**2)*p.d);
     if(r>=1)continue;
     const z=(1-r*r)*p.d;
     // Smooth union so that the sole is a single impression.
     const a=min(.26,z,depth);
     depth=max(z,depth)+max(0,a-abs(depth-z))**2/(4*a||1);
   }
   return depth-.093*rim*max(0,1-depth*6);
 }
 // Three directional responses suffice for the half-turn of grazing light.
 // Only the active scale is needed at high resolution, never the whole stage.
 function makeRelief(scale){
   const w=72*scale,h=128*scale,depth=new Float32Array(w*h);
   for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++)
     depth[i++]=relief(x/scale-36,y/scale-64);
   const step=max(1,scale>>1);
   return [[-1,0],[0,-1],[1,0]].map(([lx,ly])=>{
     const el=canvas(w,h),c=el.getContext('2d'),im=c.createImageData(w,h),pixels=im.data;
     const randomGrain=random(2462),s=step*(lx+w*ly);
     for(let i=0;i<depth.length;i++){
       const d=depth[i];
       if(!d&&!depth[i+s]&&!depth[i-s])continue;
       const normal=(depth[i+s]-depth[i-s])*scale/(2*step);
       const diffuse=normal*5.4/(.85+abs(normal)*3.4);
       const shadow=max(0,d-(depth[i+6*s]||0)-.28);
       const L=diffuse-.52*max(d,0)-shadow*.39+.13*(randomGrain()-.5)*min(1,abs(d)*5);
       const k=i*4;
       pixels[k]=L<0?53:255;pixels[k+1]=L<0?30:234;pixels[k+2]=L<0?22:191;
       pixels[k+3]=min(.92,abs(L))*255;
     }
     c.putImageData(im,0,0);return el;
   });
 }
 // A fixed layer of fine grains keeps the ash sharp as illumination changes.
 let detail,trail,grain;
 function fineAsh(c){
   if(!grain){
     const n=384,rng=random(63952);
     grain=canvas(n,n);
     const g=grain.getContext('2d'),p=g.createImageData(n,n);
     for(let i=0;i<p.data.length;i+=4){
       const v=rng()-.5;
       p.data[i]=v<0?46:255;p.data[i+1]=v<0?25:237;p.data[i+2]=v<0?18:216;
       p.data[i+3]=abs(v)*39;
     }
     g.putImageData(p,0,0);
   }
   c.save();c.scale(1/11,1/11);
   c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(-1800,-1100,3600,2200);
   c.restore();
 }
 function impression(c,images,side,light){
   const angle=1+side*max(-1,min(1,light));
   const index=min(1,floor(angle)),f=angle-index;
   c.save();c.scale(side,1);
   const opacity=c.globalAlpha;
   c.globalAlpha=opacity*(1-f*f);c.drawImage(images[index],-36,-64,72,128);
   if(f){c.globalAlpha=opacity*f*(2-f);c.drawImage(images[index+1],-36,-64,72,128)}
   c.restore();
 }
 function paintFootprints(c,id,t=0,variant,pose){
   const icon=c.canvas.width<180;
   const stamps=icon?(trail??=makeRelief(2)):(detail??=makeRelief(5));
   const light=t/6-1;
   c.save();
   const scale=abs(c.getTransform().a)||1;
   const w=max(350,c.canvas.width/scale),h=max(210,c.canvas.height/scale);
   c.translate(-w/2,-h/2);earth(c,w,h);c.translate(w/2,h/2);
   for(const side of [1,-1]){
     c.save();c.translate(-40*side,0);
     impression(c,stamps,side,light);
     c.restore();
   }
   if(pose?.detail)fineAsh(c);
   c.restore();
 }
 paintFootprints.inspectPoint=(id,t,pose,i)=>i===1?[-36,-42]:[-42,35];
 paintFootprints.stage=(c,w,h,t=0)=>{
   trail??=makeRelief(2);
   c.save();earth(c,w,h);
   const hits=[],count=w>1.55*h?7:w>h?6:5;
   const dx=.76*w/(count-1),dy=-.52*h/(count-1);
   const heading=Math.atan2(dx,-dy),stride=hypot(dx,dy);
   const size=min(stride/159,w/420,h/297);
   const cycle=t%12;
   for(let i=0;i<count;i++){
     const side=i%2?-1:1,step=cycle-(i-2.25)*1.22;
     const alpha=i<3?1:limit(step/.45)*limit((12-cycle)/.71);
     if(!alpha)continue;
     const offset=-side*size*(24+3*cos(i*4.27));
     const x=.12*w+i*dx+offset*cos(heading),y=.76*h+i*dy+offset*sin(heading);
     const angle=heading-.066*side+.038*sin(i*4.4);
     const z=size*(1+.034*cos(i*2.93));
     c.save();c.translate(x,y);c.rotate(angle);c.scale(z,z);c.globalAlpha=alpha;
     // Show a travelling contact front from heel to toes, in local foot
     // coordinates. The sequence and depth are illustrative, not measured.
     const light=2*angle/PI-.51;
     if(i<3||step>=.57)impression(c,trail,side,light);
     else{
       const advance=limit(step/.57),edge=62-128*advance;
       c.beginPath();c.rect(-36,edge,72,66-edge);c.clip();
       impression(c,trail,side,light);
     }
     c.restore();
     const a=abs(cos(angle)),b=abs(sin(angle));
     hits.push({id:'laetoli',x,y,w:(54*a+111*b)*z,h:(54*b+111*a)*z,angle,i,ground:false});
   }
   c.restore();return hits;
 };
 window.paintFootprints=paintFootprints;
})();
