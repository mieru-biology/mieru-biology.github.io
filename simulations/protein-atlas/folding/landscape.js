/* Schematic free-energy surface. r and a describe groups of conformations,
   not distances or angles measured in the protein. */
(() => {
  'use strict';
  const {sin, cos, exp, abs, min, max} = Math;
  const clamp = (x, lo, hi) => min(hi, max(lo, x));
  const bell = x => exp(-x*x);
  function energy(r, a) {
    const base = .67*r + .27*(1-bell(r/.19));
    const well = -.16*bell((r-.54-.034*sin(4*a))/.085);
    const barrier = .055*bell((r-.386)/.073);
    const texture = .046*sin(5*a+14*r)+.034*cos(10*a-17*r)+
      .021*sin(17*a+7*r)+.016*sin(15*a-31*r)+.012*cos(25*a+24*r);
    return base + well + barrier + texture * min(1, r*r*3.5);
  }

  // A symmetric proposal in the two abstract coordinates. Downhill moves
  // are accepted, uphill moves can occur via thermal fluctuations.
  function walk(seed, side) {
    function uniform() {
      seed = (Math.imul(1664525, seed)+1013904223) >>> 0;
      return seed/4294967296;
    }
    let r = .955, a = side * 1.32, e = energy(r,a);
    const path = [{r,a}];
    for (let i=0; i<156; i++) {
      const nextR = r+.065*(2*uniform()-1), nextA = a+.245*(2*uniform()-1);
      const de = energy(nextR,nextA)-e;
      if (nextR>=0 && nextR<=1 && abs(nextA)<=1.54 && uniform()<exp(-de/.041)) {
        r=nextR; a=nextA; e=energy(r,a);
      }
      path.push({r,a});
    }
    return path;
  }

  // Smooth only the displayed trajectory; height is always evaluated
  // on the very same surface used for the walk.
  function smooth(samples, index) {
    let r=0, a=0, sum=0;
    for (let j=Math.floor(index)-4; j<=Math.ceil(index)+4; j++) {
      const wt=bell((j-index)/1.65), p=samples[clamp(j,0,samples.length-1)];
      r+=p.r*wt; a+=p.a*wt; sum+=wt;
    }
    r/=sum; a/=sum;
    return {r,a,g:energy(r,a)};
  }
  window.Landscape = {energy, walk, smooth};
})();

// Two fixed random seeds keep demonstrations repeatable in the classroom.
// The selected paths visit a shallow well and then the native basin.
window.FoldingWalks = [
  {seed:3860058,side:-1,length:146,stops:[0,57,87,136],cuts:[0,25,48,78,98,124]},
  {seed:10355747,side:1,length:132,stops:[0,56,86,124],cuts:[0,23,45,74,98,116]}
].map(setup=>{
  const samples=Landscape.walk(setup.seed,setup.side);
  const at=f=>Landscape.smooth(samples,f*setup.length);
  const series=Array.from({length:601},(_,i)=>at(i/600));
  return {...setup,at,series};
});
