/* Illustrative Cα paths. The native endpoint is the trace from PDB 1UBQ.
 * Generate the drawings outwards from that endpoint, so either pathway can be
 * scrubbed in either direction. This is a geometric model, not MD. */
window.FoldingChain = (() => {
  'use strict';
  const native = new Float64Array(protein.xyz.flat());
  const n = native.length / 3, frames = 120;
  const paths = [];
  const smooth = (a, b, u) => {
    const x = Math.max(0, Math.min(1, (u-a)/(b-a)));
    return x*x*(3-2*x);
  };
  function dist(p, a, b) {
    const x = p[a]-p[b], y = p[a+1]-p[b+1], z = p[a+2]-p[b+2];
    return Math.sqrt(x*x + y*y + z*z);
  }
  const lengths = Array.from({length:n-1}, (_,i) => dist(native, 3*i, 3*i+3));

  // Project a pair of points symmetrically towards a target distance.
  function adjust(p, a, b, d, strength) {
    const x = p[a]-p[b], y = p[a+1]-p[b+1], z = p[a+2]-p[b+2];
    const f = .5*strength*(d/Math.sqrt(x*x+y*y+z*z) - 1);
    p[a] += f*x; p[a+1] += f*y; p[a+2] += f*z;
    p[b] -= f*x; p[b+1] -= f*y; p[b+2] -= f*z;
  }
  function bonds(p) {
    for (let i = 0; i < n-1; i++) adjust(p, 3*i, 3*i+3, lengths[i], 1);
  }

  // Low-frequency guides for two loose, irregular coils. Each guide is
  // deliberately much smoother than the actual trace through the residues.
  function guide(i, route) {
    const {sin, cos} = Math;
    const h = i - 37.5, s = route ? -1 : 1;
    const a = (route ? 1.06 : 1.18)*h + s*9*sin(.214*i+.8) + 4*cos(.37*i+route);
    const b = 11*sin(.174*i+(route ? 2.4 : 2.08)) + 6*sin(.309*i+.5) + 2*cos(.55*i);
    const c = 10*cos(.189*i+(route ? 3 : 4.16)) - 5.5*sin(.328*i+1) + 2.6*sin(.52*i);
    return [30 + .31*a + .95*c, 29 + b, 15 + .95*a - .31*c];
  }

  function prepare(route) {
    if (paths[route]) return;
    const p = native.slice(), track = [p.slice()];
    const targets = new Float64Array(Array.from({length:n}, (_,i) => guide(i,route)).flat());
    const constraints = [], nearby = [];
    for (let i=0; i<n-2; i++) {
      for (let j=i+2; j<n; j++) {
        const a = 3*i, b = 3*j, d = dist(native,a,b);
        const helix = i>=22 && j<=33, hairpin = j<=16;
        const local = j-i<=3;
        if (local || d<7.2) {
          // In the forward animation local structure can precede compact
          // packing. Vary which part retains its contacts at intermediate q.
          const delay = (route ? helix : hairpin) ? .39 : (helix || hairpin ? .22 : 0);
          const start = .02 + delay + (local ? .15 : 0);
          const end = Math.min(.94, start + .35);
          constraints.push({a,b,d,start,end,span:j-i});
        }
      }
    }

    for (let k=1; k<=frames; k++) {
      const u = k/frames;
      for (const link of constraints) {
        link.weight = 1-smooth(link.start,link.end,u);
      }
      // A neighbour list keeps non-adjacent beads apart at close range.
      nearby.length = 0;
      for (let a=0; a<p.length-9; a+=3) {
        for (let b=a+9; b<p.length; b+=3) {
          if (dist(p,a,b)<6) nearby.push(a,b);
        }
      }
      const pull = (.017 + .025*smooth(.45,.91,u))*smooth(0,.29,u);
      for (let a=0; a<p.length; a++) p[a] += (targets[a]-p[a])*pull;
      const open = smooth(.77,1,u);
      for (let pass=0; pass<12; pass++) {
        if (open>0) {
          for (let a=0; a<p.length-12; a+=3) {
            if (dist(p,a,a+12)<8.7) adjust(p,a,a+12,8.7,open*.05);
          }
        }
        for (const {a,b,d,span,weight} of constraints) {
          if (span===2) {
            const size = dist(p,a,b);
            const limit = Math.max(5.3,Math.min(6.97,size));
            adjust(p,a,b,limit+(d-limit)*weight,.55);
          } else if (weight>0) {
            adjust(p,a,b,d,(span===3 ? .17 : .075)*weight);
          }
        }
        for (let i=0; i<nearby.length; i+=2) {
          const a = nearby[i], b = nearby[i+1];
          if (dist(p,a,b)<4.26) adjust(p,a,b,4.26,.93);
        }
        bonds(p);
      }
      track.push(p.slice());
    }
    paths[route] = track;
  }

  function sample(route,q,t=0) {
    prepare(route);
    q = Math.max(0,Math.min(1,q));
    const u = frames*(1-q);
    const i = Math.min(frames-1, Math.floor(u)), f = u-i;
    const a = paths[route][i], b = paths[route][i+1];
    const p = new Float64Array(native.length);
    // Correlated motions let each loop fluctuate gently even in the native basin.
    const amp = .17 + .55*(1-q);
    for (let j=0; j<p.length; j++) {
      const phase = j%3*2.09 + route*(1-q);
      const wave = Math.sin(.12*j+phase+t*2.17)+.42*Math.sin(.21*j-phase-t*3.9);
      p[j] = a[j]+(b[j]-a[j])*f + amp*wave;
    }
    for (let pass=0; pass<8; pass++) {
      if (pass < 5) {
        for (let j=0; j<p.length-6; j+=3) {
          if (dist(p,j,j+6)<5.02) adjust(p,j,j+6,5.02,.85);
          for (let k=j+9; k<p.length; k+=3) {
            if (dist(p,j,k)<3.86) adjust(p,j,k,3.86,1);
          }
        }
      }
      bonds(p);
    }
    return Array.from({length:n}, (_,j) => [p[3*j], p[3*j+1], p[3*j+2]]);
  }
  return { prepare, sample };
})();
