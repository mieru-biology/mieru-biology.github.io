// Build a lit mesh for the exposed end of each tissue. All vertices are in
// embryo coordinates. The boundary stays on the cutting plane. Fine relief
// inside each patch gives the cut the same cellular texture as the gastrula.
function makeSectionSurface(){
 const T=THREE,geometry=new T.BufferGeometry();
 const material=new T.MeshPhongMaterial({
   side:T.DoubleSide,vertexColors:true,shininess:28,specular:0x362b24
 });
 material.userData.grain=true;
 material.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 tissuePosition;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n tissuePosition=position;');
   s.fragmentShader='varying vec3 tissuePosition;\n'+s.fragmentShader.replace('#include <color_fragment>',
    '#include <color_fragment>\n vec3 p=floor(tissuePosition*180.); diffuseColor.rgb*=.90+.20*fract(sin(dot(p,vec3(41.16,87.1,251.9)))*2214.6);');
 };
 const random=i=>{const a=Math.sin(137.61*i+2.37)*7381;return a-Math.floor(a)};
 const lerp=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
 let cells;
 function clip(poly,u,v,c){
   if(!poly.length)return poly;
   const out=[];
   let a=poly[poly.length-1],da=u*a[0]+v*a[1]-c;
   for(const b of poly){
     const db=u*b[0]+v*b[1]-c;
     if((da<0)!==(db<0))out.push(lerp(a,b,da/(da-db)));
     if(db<0)out.push(b);
     a=b;da=db;
   }
   return out;
 }
 // A cached Voronoi lattice deforms with the tissue, keeping texture
 // stable during animation and as the observer moves around the embryo.
 function lattice(h,w){
   const seeds=[],polys=[];
   for(let j=-2;j<w/.86+2;j++)for(let i=-2;i<h+2;i++){
     const k=i+100*j;
     seeds.push([i+.5*(j&1)+.52*random(k),.86*j+.52*random(-k-42)]);
   }
   for(const [y,z] of seeds){
     if(y< -1||y>h+1||z< -1||z>w+1)continue;
     let poly=[[y-1,z-1],[y+1,z-1],[y+1,z+1],[y-1,z+1]];
     for(const [a,b] of seeds){
       const u=a-y,v=b-z,l=u*u+v*v;
       if(l>5||!l)continue;
       poly=clip(poly,u,v,u*y+v*z+l/2);
     }
     polys.push(poly.map(([a,b])=>[a/h,b/w]));
   }
   return polys;
 }
 function update(kind,x,ring,sign){
   const pos=[],rgb=[],ids=[];
   function vertex(y,z,h,tint){
     pos.push(x+sign*(h+.00018),y,z);rgb.push(tint,tint,tint);
   }
   // Two sloping rings and an apex. Bound the axial relief by the size
   // of the cut cell, including where an organ tapers to a point.
   function patch(poly,k){
     const n=poly.length;
     if(n<3)return;
     let y=0,z=0,area=0;
     for(let i=0;i<n;i++){
       const a=poly[i],b=poly[(i+1)%n];
       y+=a[0];z+=a[1];area+=a[0]*b[1]-a[1]*b[0];
     }
     if(Math.abs(area)<1e-10)return;
     y/=n;z/=n;
     const h=Math.min(.014,Math.sqrt(Math.abs(area))*(.084+.04*random(k+42)));
     const tone=.92+.21*random(k+324);
     if(area*sign<0)poly.reverse();
     const c=pos.length/3;
     vertex(y,z,h,tone*1.06);
     for(let i=0;i<n;i++){
       const [a,b]=poly[i];
       vertex(y+.72*(a-y),z+.72*(b-z),h*.67,tone);
       vertex(a,b,0,tone*.57);
       const s=c+1+2*i,t=c+1+2*((i+1)%n);
       ids.push(c,s,t,s,s+1,t,t,s+1,t+1);
     }
   }
   const half=ring.length/2,end=ring.length-1;
   if(kind==='skin'||kind==='nerve'||kind==='plate'){
     // Follow the paired apical/basal vertices as the neural sheet folds.
     const stride=kind==='nerve'?2:1;
     for(let i=0;i<half-1;i+=stride){
       const j=Math.min(half-1,i+stride);
       patch(ring.slice(i,j+1).concat(ring.slice(end-j,end-i+1)),i);
     }
   }else{
     const yolk=kind==='yolk',outer=yolk?ring.slice(0,half):ring;
     let y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity;
     for(const [y,z] of outer){
       y0=Math.min(y0,y);y1=Math.max(y1,y);z0=Math.min(z0,z);z1=Math.max(z1,z);
     }
     if(!cells)cells=lattice(...({yolk:[16,21],somite:[7,7],kidney:[4,6],rod:[4,4]})[kind]);
     // Carve the convex lumen out of the cut cells. Subtract one half
     // space at a time so a polygon can never bridge the empty channel.
     const walls=[];
     let lo=Infinity,hi=-Infinity;
     if(yolk){
       for(let j=half;j<end;j++){
         const a=ring[j],b=ring[j+1],u=a[1]-b[1],v=b[0]-a[0];
         walls.push([u,v,u*a[0]+v*a[1]]);
         lo=Math.min(lo,a[0]);hi=Math.max(hi,a[0]);
       }
     }
     function carve(poly,k){
       const crossing=[];
       for(const [u,v,c] of walls){
         let outside=0;
         for(const [y,z] of poly)if(u*y+v*z>=c)outside++;
         if(outside===poly.length){patch(poly,k);return}
         if(outside)crossing.push([u,v,c]);
       }
       // Start with the nearest wall to avoid long, thin slivers.
       const distance=([u,v,c])=>Math.max(...poly.map(([y,z])=>u*y+v*z-c))/Math.hypot(u,v);
       crossing.sort((a,b)=>distance(b)-distance(a));
       for(const [u,v,c] of crossing){
         patch(clip(poly,-u,-v,-c),k);
         poly=clip(poly,u,v,c);
       }
     }
     for(let k=0;k<cells.length;k++){
       let bottom=Infinity,top=-Infinity;
       const poly=cells[k].map(([u,v])=>{
         const y=y0+(y1-y0)*u;
         bottom=Math.min(bottom,y);top=Math.max(top,y);
         return [y,z0+(z1-z0)*v];
       });
       let part=outer;
       for(let j=0;j<poly.length&&part.length;j++){
         const a=poly[j],b=poly[(j+1)%poly.length],u=b[1]-a[1],v=a[0]-b[0];
         part=clip(part,u,v,u*a[0]+v*a[1]);
       }
       if(yolk&&bottom<hi&&top>lo)carve(part,k);
       else patch(part,k);
     }
   }
   // Retain GPU buffers between frames. Give discarded indices zero area
   // so they contribute nothing when the surface normals are recomputed.
   if(!geometry.index||ids.length>geometry.index.count||pos.length>geometry.attributes.position.array.length){
     geometry.dispose();
     const count=Math.ceil(pos.length*.44)+16;
     for(const attr of ['position','normal','color'])geometry.setAttribute(attr,new T.BufferAttribute(new Float32Array(count*3),3));
     geometry.setIndex(new T.BufferAttribute(new Uint16Array(Math.ceil(ids.length*.44+16)*3),1));
   }
   const {position,color}=geometry.attributes,idx=geometry.index;
   position.array.set(pos);color.array.set(rgb);idx.array.set(ids);idx.array.fill(0,ids.length);
   position.needsUpdate=color.needsUpdate=idx.needsUpdate=true;
   geometry.setDrawRange(0,ids.length);geometry.computeVertexNormals();
 }
 return {geometry,material,update};
}
