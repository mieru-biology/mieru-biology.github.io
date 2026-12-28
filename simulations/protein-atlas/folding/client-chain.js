/* Coarse control points for the initial loose coil and the aggregation
   example. Only the loose range (q = 0 to .4) is drawn. Its mathematical
   seed is not the end structure. For the folded protein see dapa.js. */
window.ClientChain = (() => {
  'use strict';
  const {sin, cos, PI, sqrt, min, max} = Math;
  const smooth = (a,b,x) => {
    const t=max(0,min(1,(x-a)/(b-a)));
    return t*t*(3-2*t);
  };
  const helices=[[0,15],[19,34],[38,53]];
  const n=54, steps=120, frames=[];
  const bundle=new Float64Array(n*3);
  for (let h=0;h<3;h++) {
    const start=helices[h][0], dir=h===1 ? -1 : 1;
    // Right-handed helices about +Y, uncoiled in opposite directions.
    for(let i=0;i<=15;i++) {
      const a=2*PI*i/5;
      bundle.set([.865*(h-1)+.24*sin(a),dir*(i/15-.5)*1.44,
                  dir*(.24*cos(a)-.245)],3*(start+i));
    }
    if(h<2)for(let k=1;k<4;k++){
      const a=PI*k/4;
      bundle.set([.865*(h-.5-.5*cos(a)), dir*(.72+.325*sin(a)),
                  dir*.06*sin(2*a)],3*(start+15+k));
    }
  }
  for(let i=0;i<n;i++){
    bundle[3*i]+=.125*cos(.172*i+2.1);
    bundle[3*i+2]+=.062*sin(.21*i-.6);
  }
  function distance(v,a,b) {
    const x=v[a]-v[b], y=v[a+1]-v[b+1], z=v[a+2]-v[b+2];
    return sqrt(x*x+y*y+z*z);
  }
  function correct(v,a,b,size,goal,k){
    const f=.5*k*(goal/max(size,1e-8)-1);
    for(let j=0;j<3;j++){
      const dx=f*(v[a+j]-v[b+j]);
      v[a+j]+=dx; v[b+j]-=dx;
    }
  }
  const links=Array.from({length:n-1},(_,i)=>distance(bundle,3*i,3*i+3));
  function constrain(v,passes){
    for(let pass=0;pass<passes;pass++){
      for(let a=0;a<v.length-6;a+=3){
        if(pass<passes-2){
          for(let b=a+9;b<v.length;b+=3){
            const d=distance(v,a,b);
            if(d<.335)correct(v,a,b,d,.335,.88);
          }
        }
        const d=distance(v,a,a+6);
        if(d<.418)correct(v,a,a+6,d,.418,.6);
      }
      for(let j=0;j<n-1;j++){
        const i=(pass&1)?n-2-j:j, a=3*i;
        correct(v,a,a+3,distance(v,a,a+3),links[i],1);
      }
    }
  }
  function prepare(){
    const v=bundle.slice();
    frames[steps]=v.slice();
    // Draw the coil outward in small steps so intermediate shapes remain
    // continuous, retaining the end-to-end order of the same chain.
    const unwind=[.89,.66,.97];
    for(let k=steps-1;k>=0;k--){
      const q=k/steps, wide=1-smooth(.052,.422,q);
      const spread=1-smooth(.07,.74,q);
      for(let i=0;i<n;i++){
        const a=3*i, h=2*i/(n-1)-1;
        const start=unwind[Math.floor(i/18)];
        const pull=.14*(1-smooth(start-.32,start,q));
        const x=(.92+.22*spread+2.06*wide)*h+
                .48*sin(.54*i+.65)+.27*cos(.31*i+1)+.21*sin(.93*i+2);
        const y=.77*sin(.32*i+.4)+.29*cos(.68*i+.65)+.31*sin(.81*i+.5)+.17*cos(.14*i+3);
        const z=(.70+.38*wide)*cos(.37*i+1.15)+.265*sin(.61*i-.1)+.16*cos(.86*i);
        v[a]+=pull*(x-v[a]);
        v[a+1]+=pull*(y-v[a+1]);
        v[a+2]+=pull*(z-v[a+2]);
      }
      constrain(v,14);
      frames[k]=v.slice();
    }
  }
  function sample(q,t=0){
    if(!frames.length)prepare();
    q=min(1,max(0,q));
    const f=q*steps,k=min(steps-1,Math.floor(f)),a=frames[k],b=frames[k+1];
    const v=new Float64Array(n*3);
    for(let j=0;j<v.length;j++){
      const p=j%3*2.1;
      const wave=sin(j*.17+p+t*2.2)+.5*sin(j*.09-t*3+p);
      v[j]=a[j]+(f-k)*(b[j]-a[j])+(.012+.052*(1-q))*wave;
    }
    constrain(v,6);
    const lo=[Infinity,Infinity,Infinity], hi=lo.map(()=>-Infinity);
    v.forEach((x,i)=>{lo[i%3]=min(lo[i%3],x);hi[i%3]=max(hi[i%3],x)});
    const c=lo.map((x,i)=>(x+hi[i])/2);
    return Array.from({length:n},(_,i)=>c.map((x,j)=>v[3*i+j]-x));
  }
  return {sample,helices};
})();
