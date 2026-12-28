/* Depth buffer for browsers with or without GPU acceleration.
 * Meshes are reused across rotations. SVG holds annotations only. */
(function(){
  'use strict';
  const geometry=window.ProteinFoldGeometry;
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const palette=Object.fromEntries(Object.entries(geometry.palette).map(([key,c])=>[key,rgb(c)]));
  const cache=new Map();
  function surfaces(model){
    if(!cache.has(model.kind)){
      const single=model.kind==='tertiary';
      cache.set(model.kind,model.chains.map(chain=>{
        const mesh=geometry.mesh(chain,single?16:7,single?20:12);
        mesh.projected=new Float32Array(mesh.vertices.length/3*5);
        mesh.color=rgb(chain.color);
        return mesh;
      }));
    }
    return cache.get(model.kind);
  }
  function renderer(canvas){
    const ctx=canvas.getContext('2d');
    let width,height,pixels,depth,ids,ratio;
    function resize(w,h){
      if(w===width&&h===height)return;
      canvas.width=width=w;canvas.height=height=h;
      pixels=ctx.createImageData(w,h);
      depth=new Float32Array(w*h);
      ids=new Uint8Array(w*h);
    }
    // Interpolate depth and lighting over each triangle.
    function triangle(p,a,b,c,color,id,muted){
      const x=p[a],y=p[a+1],u=p[b]-x,v=p[b+1]-y,s=p[c]-x,t=p[c+1]-y;
      const det=u*t-v*s;
      if(Math.abs(det)<.0001)return;
      const x0=Math.max(0,Math.ceil(Math.min(x,p[b],p[c]))),x1=Math.min(width-1,Math.floor(Math.max(x,p[b],p[c])));
      const y0=Math.max(0,Math.ceil(Math.min(y,p[b+1],p[c+1]))),y1=Math.min(height-1,Math.floor(Math.max(y,p[b+1],p[c+1])));
      const data=pixels.data,offset=muted?-500:0;
      for(let row=y0;row<=y1;row++){
        let f=((x0-x)*t-(row-y)*s)/det,g=((row-y)*u-(x0-x)*v)/det;
        for(let col=x0;col<=x1;col++,f+=t/det,g-=v/det){
          if(f<-.00001||g<-.00001||f+g>1.00001)continue;
          const z=(1-f-g)*p[a+2]+f*p[b+2]+g*p[c+2]+offset;
          const k=row*width+col;
          if(z<=depth[k])continue;
          depth[k]=z;ids[k]=id;
          const light=(1-f-g)*p[a+3]+f*p[b+3]+g*p[c+3];
          const gloss=(1-f-g)*p[a+4]+f*p[b+4]+g*p[c+4];
          const j=4*k;
          data[j]=color[0]*light+gloss;
          data[j+1]=color[1]*light+gloss;
          data[j+2]=color[2]*light+gloss;
          data[j+3]=muted?49:255;
        }
      }
    }
    function contactShade(scale){
      const data=pixels.data;
      const near=Math.max(2,Math.round(.45*scale)),far=Math.round(near*2.25);
      const offsets=[near,-near,width*near,-width*near,far*(width+1),far*(1-width),far*(width-1),-far*(width+1)];
      for(let k=0;k<ids.length;k++){
        if(!ids[k]||depth[k]<-200)continue;
        let shade=1;
        for(let i=0;i<8;i++){
          const d=depth[k+offsets[i]]-depth[k];
          if(d>.6&&d<16)shade-=.094*(1-d/16)*Math.min(1,d*.82);
        }
        const j=4*k;
        data[j]*=shade;data[j+1]*=shade;data[j+2]*=shade;
      }
    }
    function draw(model,view,focus,quick){
      const single=model.kind==='tertiary',meshes=surfaces(model);
      const {width:w,height:h,scale,matrix:m,camera,offsets,x,y}=view;
      ratio=quick?1:Math.min(2.5,Math.max(1.8,window.devicePixelRatio||1),Math.sqrt(3200000/(w*h)));
      resize(Math.round(w*ratio),Math.round(h*ratio));
      ids.fill(0);depth.fill(-Infinity);pixels.data.fill(0);
      const size=ratio*scale;
      for(let i=0;i<meshes.length;i++){
        const {vertices:verts,normals:n,indices,projected:p,types,sides,color}=meshes[i];
        const [dx,dy,dz]=offsets[i];
        for(let a=0,j=0;a<verts.length;a+=3,j+=5){
          const X=verts[a]+dx,Y=verts[a+1]+dy,Z=verts[a+2]+dz;
          const z=m[6]*X+m[7]*Y+m[8]*Z,mag=size*camera/(camera-z);
          p[j]=x*ratio+(m[0]*X+m[1]*Y+m[2]*Z)*mag;
          p[j+1]=y*ratio-(m[3]*X+m[4]*Y+m[5]*Z)*mag;
          p[j+2]=z;
          const nx=m[0]*n[a]+m[1]*n[a+1]+m[2]*n[a+2];
          const ny=m[3]*n[a]+m[4]*n[a+1]+m[5]*n[a+2];
          const nz=m[6]*n[a]+m[7]*n[a+1]+m[8]*n[a+2];
          const lambert=Math.max(0,-.42*nx+.64*ny+.64*nz);
          const edge=Math.pow(1-Math.abs(nz),3);
          const specular=Math.pow(Math.max(0,-.25*nx+.34*ny+.906*nz),22);
          const depthLight=Math.min(1,Math.max(0,.5+z*3.5/camera));
          p[j+3]=(.54+.61*lambert+.09*ny)*(.72+.32*depthLight);
          p[j+4]=3+48*specular+16*edge+12*lambert+6*depthLight;
        }
        for(let k=0;k<indices.length;k+=3){
          const type=types[Math.floor(indices[k]/sides)];
          const tag=single?type:model.chains[i].id;
          const id=single?(type==='helix'?1:type==='sheet'?2:3):i+1;
          triangle(p,5*indices[k],5*indices[k+1],5*indices[k+2],single?palette[type]:color,id,focus&&focus!==tag);
        }
      }
      if(!quick)contactShade(size);
      ctx.putImageData(pixels,0,0);
    }
    function hit(x,y){
      if(x<0||y<0||x*ratio>=width||y*ratio>=height)return 0;
      return ids[Math.floor(y*ratio)*width+Math.floor(x*ratio)]||0;
    }
    return {draw,hit};
  }
  window.ProteinFoldRenderer={renderer};
})();
