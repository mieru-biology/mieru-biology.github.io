// Schematic, unbundled filaments. In the normal E. coli helix the diameter
// is about 0.4 µm per 2.3 µm of pitch (PMC9279347). Compress both dimensions
// together so the cell body remains legible at classroom and phone sizes.
export function filamentPath(T, start, direction, length, pitch, phase, bend=0) {
  const axis=direction.clone().normalize();
  const binormal=axis.clone().cross(new T.Vector3(0,1,0)).normalize();
  const normal=binormal.clone().cross(axis);
  const steps=Math.max(32,Math.ceil(44*length/pitch));
  return Array.from({length:steps+1},(_,i)=>{
    const s=length*i/steps, angle=phase-2*Math.PI*s/pitch;
    // Match the hook tangent at the joint, then reach a constant radius.
    const t=Math.min(1,s/(.32*pitch)),r=pitch*(.2/2.3)*t*t*(3-2*t);
    // A gentle arc in the axis keeps the separate filaments clear of the rod.
    const shift=bend*s/pitch, tilt=Math.atan(shift);
    const u=r*Math.cos(angle);
    return start.clone().addScaledVector(axis,s-u*Math.sin(tilt))
      .addScaledVector(normal,.5*shift*s+u*Math.cos(tilt))
      .addScaledVector(binormal,r*Math.sin(angle)).toArray();
  });
}
