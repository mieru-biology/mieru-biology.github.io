/* DapA, PDB 1YXC. Geometry for the captured chain and the structural viewer.
   A ribbon follows a smoothed C-alpha trace. Its width is a visual convention. */
window.DapA=(()=>{
  'use strict';
  const {A,B,front,assembly,symmetry}=DapAData;
  const {Surface,fit,spline}=FoldingViews;
  const {max,min,cos,sin,abs,round,PI,hypot}=Math;
  const mix=(a,b,t)=>a+(b-a)*t;
  const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const unit=a=>{const d=hypot(...a)||1;return a.map(v=>v/d)};
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const along=(a,b)=>{const p=dot(a,b);return unit(a.map((v,i)=>v-p*b[i]))};
  const transform=(m,p)=>m.map(r=>dot(r,p)+(r[3]||0));
  const smooth=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
  const xyz=d=>d.xyz.map(p=>p.map(v=>v/1000));
  function center(points){
    return [0,1,2].map(i=>{
      const a=points.map(p=>p[i]);return (min(...a)+max(...a))/2;
    });
  }
  const a=xyz(A),b=xyz(B);
  const oriented=a.map(p=>transform(front,p)),origin=center(oriented);
  const single=oriented.map(p=>sub(p,origin));
  const copies=[a,b,a.map(p=>transform(symmetry,p)),b.map(p=>transform(symmetry,p))]
    .map(ch=>ch.map(p=>transform(assembly,p)));
  const middle=center(copies.flat());
  const four=copies.map(ch=>ch.map(p=>sub(p,middle)));
  const palette=[[235,66,82],[37,144,164],[238,163,44],[125,99,193]];
  const alpha=[231,61,78],beta=[64,106,215],loop=[249,157,128];
  function sites(data){
    const info=data.xyz.map(()=>({kind:0}));
    for(const [kind,ranges] of [[1,data.alpha],[2,data.beta]]){
      for(const [start,end] of ranges){
        for(let i=start;i<=end;i++)info[i]={kind,start,end};
      }
    }
    return info;
  }
  const sitesA=sites(A),sitesB=sites(B);
  // The strands of the eight-stranded parallel barrel point in the same
  // direction. The neighbouring strands give each arrow its local width axis.
  function neighbourVectors(path,ranges){
    const directions=[];
    ranges.forEach(([lo,hi],j)=>{
      const prev=ranges[(j+ranges.length-1)%ranges.length],next=ranges[(j+1)%ranges.length];
      for(let i=lo;i<=hi;i++){
        const t=(i-lo)/(hi-lo);
        directions[i]=sub(spline(path,mix(...next,t)),spline(path,mix(...prev,t)));
      }
    });
    return directions;
  }
  // Generate cross sections in molecular coordinates, independently of the
  // camera. The high-detail inspector caches these for drag and pinch.
  function trace(path,info,data,resolution,fold=1,color=null,mini=false){
    const adjacent=neighbourVectors(path,data.beta);
    const points=path.map((p,i)=>{
      const kind=info[i].kind;
      if(!kind)return p;
      const mid=blend(path[i-1],path[i+1],.5);
      return blend(p,mid,(kind===1?.075:.59)*fold);
    });
    const rows=[];
    let axis;
    const end=(path.length-1)*resolution;
    for(let k=0;k<=end;k++){
      const u=k/resolution,i=round(u),{kind,start,end:stop}=info[i];
      const p=spline(points,u);
      const tangent=unit(sub(spline(points,u+.055),spline(points,u-.055)));
      if(!axis)axis=along(abs(tangent[1])<.9?[0,1,0]:[1,0,0],tangent);
      const r=mix(2.08,mini?.74:.57,smooth(fold*1.52));
      let width=r,height=r,col=color||blend([245,79,84],loop,fold);
      if(kind){
        const tip=stop+.5-u;
        const amount=fold*smooth((u-start+.5)*1.45)*smooth(tip*(kind===1?1.5:5));
        const wide=kind===1?1.68:tip>1.5?1.72:max(.07,2.8*tip/1.5);
        width=mix(r,wide,amount);
        height=mix(r,kind===1?.37:.32,amount);
        const dir=kind===1?sub(spline(points,u+1.78),spline(points,u-1.78)):adjacent[i];
        let aim=along(dir,tangent);
        if(dot(axis,aim)<0)aim=aim.map(v=>-v);
        axis=along(blend(axis,aim,min(1,3/resolution)*fold),tangent);
        if(!color)col=blend(col,kind===1?alpha:beta,amount);
      }else axis=along(axis,tangent);
      rows.push({p,axis,normal:unit(cross(tangent,axis)),width,height,col});
    }
    return rows;
  }
  const rings={};
  function makeMesh(rows,sides){
    const ring=rings[sides] ||= Array.from({length:sides+1},(_,i)=>[cos(i*2*PI/sides),sin(i*2*PI/sides)]);
    return rows.map(({p,axis,normal,width,height,col})=>{
      const row=ring.map(([r,s])=>{
        const x=width*r,y=height*s;
        const n=unit(axis.map((v,j)=>v*r*height+normal[j]*s*width));
        return [p[0]+axis[0]*x+normal[0]*y,p[1]+axis[1]*x+normal[1]*y,
                p[2]+axis[2]*x+normal[2]*y,...n];
      });
      return {row,col};
    });
  }
  // The chamber is schematic. Interpolate from the loose coil to the
  // measured backbone in stages. This is a visual transition, not kinetics.
  const factor=.056;
  // Same oblique view as the single-chain inspector at the default angle.
  const chamber=single.map(([x,y,z])=>{
    const depth=z*cos(.42)-x*sin(.42);
    return [x*cos(.42)+z*sin(.42),y*cos(.27)-depth*sin(.27),y*sin(.27)+depth*cos(.27)];
  });
  let foldedMesh;
  function inChamber(surface,vertex,coil,fold,x,y){
    const guide=coil.map(p=>p.map(v=>v/factor));
    const progress=smooth(fold/.96);
    const packed=smooth((fold-.105)/.87);
    const path=fold>=.98?chamber:chamber.map((target,i)=>{
      const start=spline(guide,(guide.length-1)*i/(single.length-1));
      const u=smooth(progress+.35*sin(i*.048+.2)*progress*(1-progress));
      const local=blend(chamber[max(0,i-6)],chamber[min(chamber.length-1,i+6)],.5);
      return target.map((v,j)=>mix(start[j],v,u)+(v-local[j])*(progress-packed)*.58);
    });
    const convert=([a,b,c])=>[x+factor*a,y+factor*b,factor*c];
    const detail=smooth((fold-.06)/.80);
    let mesh=fold>=.98?foldedMesh:null;
    if(!mesh){
      mesh=makeMesh(trace(path,sitesA,A,fold>=.85?3:2,detail,null,true),fold>=.85?8:6);
      if(fold>=.98)foldedMesh=mesh;
    }
    let last;
    for(const {row,col} of mesh){
      const result=row.map(v=>vertex(convert(v),[v[3],v[4],v[5]],col));
      if(last)surface.join(last,result);
      last=result;
    }
    return path.map(convert);
  }

  // Orthographic inspection of a single subunit or biological assembly 1.
  // Preserve the PDB chain placements and use one constant scale per model.
  const cache={};
  function models(isFour){
    const key=isFour?'four':'one';
    if(!cache[key]){
      const chains=isFour?four:[single];
      cache[key]=chains.map((path,i)=>{
        const rows=trace(path,i%2?sitesB:sitesA,i%2?B:A,isFour?4:6,1,isFour?palette[i]:null);
        return makeMesh(rows,isFour?8:12);
      });
    }
    return cache[key];
  }
  function viewer(canvas){
    let surface;
    return (view,isFour)=>{
      const size=fit(canvas,2);
      if(!size)return;
      const {W,H,ctx}=size;
      if(!surface||surface.W!==W||surface.H!==H)surface=new Surface(canvas);
      else surface.clear();
      const s=min(W,H)*view.zoom/(isFour?98:55);
      const cx=cos(view.x),sx=sin(view.x),cy=cos(view.y),sy=sin(view.y);
      for(const model of models(isFour)){
        let last;
        for(const {row,col} of model){
          const result=row.map(v=>{
            const z=v[2]*cy-v[0]*sy,zn=v[5]*cy-v[3]*sy;
            const nx=v[3]*cy+v[5]*sy,ny=zn*sx-v[4]*cx,nz=zn*cx+v[4]*sx;
            const depth=z*cx+v[1]*sx;
            const light=(.58+.52*max(0,-.43*nx-.54*ny+.72*nz))*(1+depth/(isFour?270:138));
            const spec=5+77*max(0,-.22*nx-.30*ny+.928*nz)**24;
            return [W/2+s*(v[0]*cy+v[2]*sy),H/2+s*(z*sx-v[1]*cx),s*depth,
                    col[0]*light+spec,col[1]*light+spec,col[2]*light+spec];
          });
          if(last)surface.join(last,result);
          last=result;
        }
      }
      ctx.putImageData(surface.image,0,0);
    };
  }
  return {inChamber,viewer};
})();
