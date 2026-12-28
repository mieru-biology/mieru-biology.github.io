/* Interpolate a separate ribbon surface for each Cα trace. */
(function(factory){
  'use strict';
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./fold-traces.js'));
  else window.ProteinFoldGeometry=factory(window.ProteinFoldTraces);
})(function(traces){
  'use strict';
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=a=>mul(a,1/(Math.hypot(...a)||1));
  const mix=(a,b,t)=>add(mul(a,1-t),mul(b,t));
  const mean=points=>mul(points.reduce(add,[0,0,0]),1/points.length);
  const perp=(v,tangent)=>unit(sub(v,mul(tangent,dot(v,tangent))));
  const saturate=v=>Math.min(1,Math.max(v,0));
  const palette={helix:'#e85e49',sheet:'#267acb',loop:'#6d9288'};
  const hb={A:['α鎖 1','#139d90'],C:['α鎖 2','#5486cf'],B:['β鎖 1','#dc647e'],D:['β鎖 2','#df9231']};
  function build(kind){
    if(!traces[kind])throw new TypeError('Unknown structure: '+kind);
    const single=kind==='tertiary';
    const chains=Object.entries(traces[kind]).map(([id,data])=>{
      const points=data.xyz,regions=[];
      for(const type of ['helix','sheet']){
        for(const [start,end] of data[type]||[])regions.push({kind:type,from:start-1,to:end-1});
      }
      const [label,color]=single?['ユビキチン',palette.loop]:hb[id];
      return {id,label,color,points,center:mean(points),regions};
    });
    return {kind,chains,meta:{units:'Å',pdb:single?'1UBQ':'4HHB'}};
  }
  // Estimate a local helix axis from two turns. Sheet widths run
  // across adjacent strands in PDB sheet order.
  function frameHints(chain){
    const points=chain.points,hints=new Map(),sheets=chain.regions.filter(r=>r.kind==='sheet');
    for(const region of chain.regions){
      const {from,to,kind}=region;
      for(let i=from;i<=to;i++){
        let axis;
        if(kind==='helix'){
          const n=Math.min(4,Math.floor((to-from+1)/2));
          const start=Math.max(from,Math.min(to-2*n+1,i-n+1));
          axis=sub(mean(points.slice(start+n,start+2*n)),mean(points.slice(start,start+n)));
        }else{
          const j=sheets.indexOf(region);
          const nearest=r=>{
            if(!r)return points[i];
            const dist=p=>Math.hypot(...sub(p,points[i]));
            return points.slice(r.from,r.to+1).reduce((a,b)=>dist(a)<dist(b)?a:b);
          };
          axis=sub(nearest(sheets[j+1]),nearest(sheets[j-1]));
        }
        hints.set(i,unit(axis));
      }
    }
    for(const r of chain.regions){
      const row=Array.from({length:r.to-r.from+1},(_,i)=>hints.get(r.from+i));
      row.forEach((v,i)=>hints.set(r.from+i,unit(mean(row.slice(Math.max(i-2,0),i+3)))));
    }
    return hints;
  }
  function spline(points,t){
    const i=Math.floor(t),f=t-i,at=k=>{
      const j=i+k,n=points.length-1;
      if(j<0)return sub(mul(points[0],2),points[1]);
      if(j>n)return sub(mul(points[n],2),points[n-1]);
      return points[j];
    };
    const a=at(-1),b=at(0),c=at(1),d=at(2);
    // Cubic B-splines make tangent and curvature continuous.
    return b.map((x,k)=>((1-f)**3*a[k]+(4-6*f*f+3*f**3)*x+(1+3*f+3*f*f-3*f**3)*c[k]+f**3*d[k])/6);
  }
  function mesh(chain,steps,sides){
    const {points,regions}=chain,hints=frameHints(chain);
    const at=t=>regions.find(r=>t>=r.from-.4&&t<=r.to+.4);
    const smooth=points.map((p,i)=>{
      if(!i||i===points.length-1)return p;
      const type=at(i)?.kind;
      // Counter the attenuation of the helix radius by spline smoothing.
      return mix(p,mix(points[i-1],points[i+1],.5),type==='helix'?-.43:type==='sheet'?.30:.08);
    });
    const rings=(points.length-1)*steps+1;
    const vertices=[],normals=[],types=[],indices=[];
    let widthDir;
    for(let i=0;i<rings;i++){
      const t=i/steps,p=spline(smooth,t),region=at(t);
      const tangent=unit(sub(spline(smooth,Math.min(points.length-1,t+.04)),spline(smooth,Math.max(0,t-.04))));
      let w=.47,h=.47,power=1;
      let hint=widthDir||(Math.abs(tangent[0])<.8?[1,0,0]:[0,1,0]);
      if(region){
        const {kind,from,to}=region;
        const hintAt=k=>hints.get(Math.min(to,Math.max(from,k)));
        const a=Math.floor(t);
        hint=mix(hintAt(a),hintAt(a+1),t-a);
        const u=t-from+.4,v=to+.4-t;
        if(kind==='helix'){
          const ramp=saturate(Math.min(u,v)/.72);
          w+=.99*ramp; h-=.21*ramp; power=1-.48*ramp;
        }else{
          const ramp=saturate(u/.48),head=Math.min(1.55,(to-from+.8)*.48);
          w=v<head?.13+2.70*v/head:.47+1.08*ramp+1.28*saturate(1-(v-head)*8);
          h=(.47-.18*ramp)*(.4+.6*saturate(v/.4)); power=.41;
        }
      }
      let next=perp(hint,tangent);
      if(widthDir&&dot(next,widthDir)<0)next=mul(next,-1);
      widthDir=next;
      const normal=unit(cross(tangent,widthDir)),round=x=>Math.sign(x)*Math.pow(Math.abs(x),power);
      for(let j=0;j<sides;j++){
        const angle=j*2*Math.PI/sides;
        vertices.push(add(p,add(mul(widthDir,w*round(Math.cos(angle))),mul(normal,h*round(Math.sin(angle))))));
      }
      types.push(region?.kind||'loop');
    }
    for(let i=0;i<rings;i++){
      const start=i*sides;
      for(let j=0;j<sides;j++){
        const a=start+j,b=start+(j+1)%sides,prev=start+(j+sides-1)%sides;
        const along=sub(vertices[i===rings-1?a:a+sides],vertices[i===0?a:a-sides]);
        const around=sub(vertices[b],vertices[prev]);
        normals.push(unit(cross(around,along)));
        if(i<rings-1)indices.push(a,b,a+sides,b,b+sides,a+sides);
      }
    }
    for(let i=1;i<sides-1;i++){
      const k=(rings-1)*sides;
      indices.push(0,i+1,i,k,k+i,k+i+1);
    }
    return {vertices:new Float32Array(vertices.flat()),normals:new Float32Array(normals.flat()),
      indices:new Uint32Array(indices),types,sides};
  }
  return Object.freeze({build,mesh,palette});
});
