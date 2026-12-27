// Freely diffusing H+ in the two aqueous compartments of the overview.
// Illustrative trajectories and counts, independent of net transport.
(() => {
  'use strict';
  const {abs, floor, max, min, imul} = Math;

  // Recreate the same irregular walk from model time, even after a pause,
  // a screen resize or a visit to another view. No frame-rate dependence.
  function noise(n) {
    let v=imul(n^(n>>>16),0x7feb352d);
    v=imul(v^(v>>>15),0x846ca68b);
    return ((v^(v>>>16))>>>0)/4294967296;
  }
  function walk(seed,t,length) {
    let pos=length*2*noise(seed)+(noise(seed+1)-.5)*44*t;
    // Slow wandering and rapid small changes of direction are superposed.
    for(let k=0,dt=.115,step=5.8;k<6;k++,dt*=2.25,step*=1.65) {
      const key=seed+193129*(k+1);
      const time=t/dt+noise(key+991);
      const n=floor(time),u=time-n,f=u*u*(3-2*u);
      pos+=step*(noise(key+n)*(1-f)+noise(key+n+1)*f-.5);
    }
    // Reflect at each edge. An ion can never diffuse across the lipid core.
    return length-abs(pos-2*length*floor(pos/(2*length))-length);
  }

  window.drawATPPools=(ctx,w,h,s,mid,bead)=>{
    if(w<30||min(mid,h-mid)<90)return;
    const small=w<520, t=s.time;
    const base=max(5,Math.round(w/(small?74:81)));
    ctx.save();
    for(const sign of [-1,1]) {
      const height=(sign<0?mid:h-mid)-25;
      // At zero gradient each side has the same population. Vary just the
      // occupancy, never the positions of the remaining ions, as ΔpH changes.
      const count=base*(sign<0?1:1+1.65*s.gradient);
      const pool=[];
      for(let i=0;i<count;i++){
        const seed=7919*i+(sign<0?16268:5810), z=noise(seed+2);
        const marked=i%5===0;
        const r=marked?(small?8.1:9.2):(small?3.3:3.7)+2.3*z;
        const lo=38+r,hi=height-r,edge=r+1;
        const x=edge+walk(seed,t,w-2*edge), y=lo+walk(seed+317,t,hi-lo);
        const occupancy=min(1,count-i);
        const opacity=occupancy*(marked?.76:.37+.35*z);
        pool.push({x,y,r,lo,hi,edge,opacity,marked,occupancy});
      }
      // Separate nearby symbols gently so they remain individually legible.
      for(let i=0;i<pool.length;i++){
        const p=pool[i];
        for(let j=0;j<i;j++){
          const q=pool[j],dx=p.x-q.x,dy=p.y-q.y;
          const gap=p.r+q.r+3,dd=dx*dx+dy*dy;
          if(dd>=gap*gap)continue;
          // A soft core prevents a pair at equal depth from snapping
          // to opposite sides of one another as their paths cross.
          const f=.48*(gap/Math.sqrt(dd+.2*(gap*gap-dd))-1)*p.occupancy;
          p.x+=dx*f;p.y+=dy*f;q.x-=dx*f;q.y-=dy*f;
        }
      }
      for(const p of pool){
        ctx.globalAlpha=p.opacity;
        bead(max(p.edge,min(w-p.edge,p.x)),sign*max(p.lo,min(p.hi,p.y)),true,p.r,p.marked);
      }
    }
    ctx.restore();
  };
})();
