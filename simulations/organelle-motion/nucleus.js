// Two linked scales. Molecule sizes and time are expanded independently.
(()=>{
'use strict';
const T=THREE,{PI,cos,sin,hypot,sqrt}=Math,TAU=2*PI;
const V=(...a)=>new T.Vector3(...a), mix=(a,b,p)=>a+(b-a)*p;
function ease(x,l,h){const t=Math.min(1,Math.max(0,(x-l)/(h-l)));return t*t*(3-2*t)}
function group(root,x=0,y=0,z=0){const g=new T.Group();root.add(g);g.position.set(x,y,z);return g}
function mat(color,alpha=1){return new T.MeshStandardMaterial({color,roughness:.58,side:T.DoubleSide,transparent:alpha<1,opacity:alpha,depthWrite:alpha>=1})}
function alpha(m,a){m.transparent=a<1;m.depthWrite=a>=1;m.opacity=a}
function mesh(g,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);g.add(o);o.position.set(x,y,z);return o}
function egg(g,m,x,y,z,a,b=a,c=a){const o=mesh(g,new T.SphereGeometry(1,24,16),m,x,y,z);o.scale.set(a,b,c);return o}
function tube(g,m,r,pts){
 return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),Math.max(10,pts.length*2),r,8),m)
}
// Thin shells use the same parameterization for front and back so the cut is reversible.
function surface(g,m,u,v,point,skip){
 const geo=new T.PlaneGeometry(1,1,u,v),p=geo.attributes.position,ix=[];
 for(let j=0;j<=v;j++)for(let i=0;i<=u;i++){
  const k=j*(u+1)+i;p.setXYZ(k,...point(i/u,j/v));
  if(i<u&&j<v&&!(skip&&skip(point((i+.5)/u,(j+.5)/v))))ix.push(k,k+u+1,k+1,k+1,k+u+1,k+u+2)
 }
 geo.setIndex(ix);geo.computeVertexNormals();return mesh(g,geo,m)
}
function beads(g,n){
 const o=new T.InstancedMesh(new T.SphereGeometry(1,10,8),mat(0xffffff),n),d=new T.Object3D(),c=new T.Color();
 g.add(o);o.frustumCulled=false;o.count=0;
 return {clear(){o.count=0},put(color,x,y,z,a,b=a,h=a,r=0){
  d.position.set(x,y,z);d.scale.set(a,b,h);d.rotation.z=r;d.updateMatrix();o.setMatrixAt(o.count,d.matrix);o.setColorAt(o.count++,c.set(color))
 },commit(){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}}
}
const deep=0x6742ad,lilac=0xae88df,cargo=0xfc7913,teal=0x008c80,green=0x53ce9f;
// One ribosome type, shown with two asymmetrical subunits.
function unit(g,large){
 const p=group(g),m=mat(large?deep:lilac);
 if(large){
  egg(p,m,0,0,0,.50,.51,.46);egg(p,m,.17,.35,-.13,.31,.27,.28);
  egg(p,m,-.12,-.34,.12,.32,.30,.27);egg(p,m,.32,-.1,.21,.26,.24,.19)
 }else{
  egg(p,m,.02,0,0,.25,.52,.32);egg(p,m,.04,.34,.05,.32,.28,.32);egg(p,m,-.08,-.24,.13,.21,.23,.21)
 }return p
}
// Build the connected tubular membrane once. A single distance field merges
// the branches at their junctions, so no internal partitions block the lumen.
function reticulum(front,back,section,membrane,fill,edge,ports){
 const [low,high]=ports,joinX=5.92,radius=.22;
 const a=[6.56,.91,0],b=[7.52,1.62,0],c=[8.84,1.15,0],d=[9.28,.12,0];
 const e=[8.35,-.64,0],f=[8.37,-1.99,-.06],g=[6.98,-2.13,-.05];
 const h=[6.55,low,0],j=[7.33,-.03,0],u=[7.03,2.64,-.52],v=[7.54,-3,-.77];
 // The first centreline lies in the section. The other loops extend in depth.
 const paths=[
  [[joinX,low,0],[6.2,low,0],h,[7.05,-.79,0],j,[7.91,-.12,0],e,
   [9.06,-.44,0],d,[9.06,.67,0],c,[8.24,1.08,0],b],
  [[joinX,high,0],[6.22,high,0],a,[7.07,1.18,0],b],
  [a,[6.7,.29,0],j],
  [h,[6.58,-1.78,0],g,[7.7,-1.79,0],f,[8.68,-1.37,0],e],
  [b,u,[7.93,3.08,-.9],[8.98,2.55,-.67],[9.1,1.93,-.24],c],
  [f,[8.18,-2.75,-.44],v,[6.96,-2.75,-.62],g],
  [u,[6.51,1.57,-1.06],[6.86,.57,-1.24],[7.62,.07,-1.12],[7.69,-1.13,-.94],v],
  [d,[9.59,-.77,-.67],[9.21,-1.82,-1],[8.18,-2.75,-.44]]
 ].map(points=>new T.CatmullRomCurve3(points.map(p=>V(...p))));
 const step=.06,nx=73,ny=122,nz=54,mid=nz/2-1,sl=nx*ny;
 const field=new Float32Array(sl*nz).fill(.075),indices=new Int32Array(field.length).fill(-1);
 // Accumulate only in a small neighbourhood of each centreline sample.
 for(const [k,path] of paths.entries()){
  const segs=Math.ceil(path.getLength()/.03);
  const start=k<2?[V(joinX-.18,ports[k],0),V(joinX-.09,ports[k],0)]:[];
  for(const p of start.concat(path.getPoints(segs))){
   const X=(p.x-joinX)/step+.5,Y=p.y/step+(ny-1)*.5,Z=p.z/step+mid+.5;
   const r=radius+.014*sin(p.y*3.2+p.x*1.4)*ease(p.x,6.24,6.86);
   for(let i=Math.max(0,Math.ceil(X-5));i<=Math.min(nx-1,X+5);i++)
    for(let l=Math.ceil(Y-5);l<=Y+5;l++)for(let z=Math.ceil(Z-5);z<=Z+5;z++){
     const n=i+l*nx+z*sl;
     const dz=z-Z;
     const dist=step*sqrt((X-i)**2+(Y-l)**2+dz*dz)-r;
     const q=Math.max(0,.028-Math.abs(field[n]-dist));
     field[n]=Math.min(field[n],dist)-q*q/.112;
    }
  }
 }
 // Round the junctions before meshing. Sample the cut plane once for
 // both halves, so every edge of its contour has matching endpoints.
 const tmp=new Float32Array(field.length);
 for(const stride of [1,nx,sl]){
  tmp.set(field);
  for(let i=stride;i<field.length-stride;i++){
   if(stride===1&&(i%nx===0||i%nx===nx-1))continue;
   field[i]=(tmp[i-stride]+2*tmp[i]+tmp[i+stride])*.25
  }
 }
 for(let n=mid*sl;n<(mid+1)*sl;n++)field[n]=field[n+sl]=(field[n]+field[n+sl])*.5;
 for(let n=0;n<field.length;n+=nx)field[n]=field[n+1];
 // Surface nets. Both halves share exactly the same boundary vertices at
 // z = 0. The section shows water inside each tube, with a thin cut rim.
 const vertices=[],halves=[[],[]],cut=[],edges=new Map(),mouths=ports.map(()=>[]);
 const stride=[1,nx,sl],corners=[0,1,nx,nx+1,sl,sl+1,sl+nx,sl+nx+1];
 function connect(a,b){
  if(!edges.has(a))edges.set(a,[]);
  edges.get(a).push(b)
 }
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
  const n=x+y*nx+z*sl;
  let mask=0;
  for(let k=0;k<8;k++)if(field[n+corners[k]]<0)mask|=1<<k;
  if(!mask||(mask===255&&z!==mid))continue;
  let dx=0,dy=0,dz=0,count=0;
  for(let k=0;k<8;k++)for(let axis=0;axis<3;axis++){
   if(k&(1<<axis))continue;
   const i=n+corners[k],w=i+stride[axis];
   if((field[i]<0)===(field[w]<0))continue;
   const t=field[i]/(field[i]-field[w]);
   dx+=axis===0?t:(k&1);dy+=axis===1?t:((k>>1)&1);dz+=axis===2?t:(k>>2);count++
  }
  const id=indices[n]=vertices.length;
  const pos=[joinX+(x+(count?dx/count-.5:0))*step,(y-ny/2+(count?dy/count:0.5)+.5)*step,
             z===mid?0:(z-mid-.5+dz/count)*step];
  if(x===0){
   pos[0]=joinX;
   if(count)mouths[pos[1]<0?0:1].push(pos)
  }
  vertices.push(pos);
  const inside=field[n]<0;
  if(z===mid&&inside&&x&&y){
   const l=indices[n-1],r=indices[n-nx],q=indices[n-nx-1];
   cut.push(id,l,q,id,q,r)
  }
  for(let k=0;k<3;k++)if(inside!==(field[n+stride[k]]<0)){
   if(!x&&k!==0)continue;
   const s=stride[(k+1)%3],t=stride[(k+2)%3];
   const l=indices[n-s],r=indices[n-t],q=indices[n-s-t];
   halves[+(z>mid)].push(...(inside?[id,l,q,id,q,r]:[id,q,l,id,r,q]));
   if(z===mid&&k!==2){
    const other=k===0?l:r;
    connect(id,other);connect(other,id)
   }
  }
 }
 // Circular inlet rims will be stitched directly to the two sheet openings.
 const rings=mouths.map((points,i)=>{
  const y=ports[i];
  return [-1,1].map(side=>{
   const angle=p=>Math.atan2(Math.abs(p[2]),p[1]-y);
   const half=points.filter(p=>p[2]*side>=0).sort((p,q)=>angle(p)-angle(q));
   half.forEach((p,k)=>{
    const a=k*PI/(half.length-1);
    p[1]=y+radius*cos(a);p[2]=k===0||k===half.length-1?0:side*radius*sin(a)
   });
   return half
  })
 });
 const positions=new T.Float32BufferAttribute(vertices.flat(),3);
 function panel(g,m,ix){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',positions);geo.setIndex(ix);geo.computeVertexNormals();mesh(g,geo,m)
 }
 panel(back,membrane,halves[0]);panel(front,membrane,halves[1]);panel(section,fill,cut);
 // Trace each connected outline once, starting with the open contours.
 const ends=[...edges.keys()].filter(i=>edges.get(i).length===1);
 for(const start of ends.concat([...edges.keys()])){
  if(!edges.has(start))continue;
  const chain=[vertices[start]];
  let curr=start,prev=-1;
  while(edges.has(curr)){
   const next=edges.get(curr).find(i=>i!==prev);
   edges.delete(curr);
   if(next===undefined)break;
   chain.push(vertices[next]);prev=curr;curr=next
  }
  if(chain.length>2){
   tube(section,edge,.04,chain);
   // Round off the two end caps where a contour meets the inlet.
   if(chain[0]!==chain[chain.length-1]){
    egg(section,edge,...chain[0],.04);
    egg(section,edge,...chain[chain.length-1],.04)
   }
  }
 }
 return {rings,guide:paths[0],fork:a,label:paths[4].getPointAt(.58).toArray()}
}
window.makeNucleus=function(root,api){
 const cx=-2.55,R=3.52,r=3.12,cap=.087,gate=.87;
 const front=group(root),back=group(root),section=group(root),staticB=beads(back,1000),staticF=beads(front,800),moving=beads(root,440);
 const outside=mat(0x549ddd),inside=mat(0x977ace),fill=mat(0xb0eaff),border=mat(0x266ea9),ib=mat(0x6e4fa7);
 const rim=mat(0x085f70),edge=mat(0x46b9b3);
 const pores=[[gate,0],[1.75,-.6],[2.36,-.75],[2.04,-2.5],[1.05,-2.68],[1.35,.8],[2.31,.85],[2,2.25],[.73,1.65],[2.84,1.54]];
 const dirs=pores.map(([a,b])=>V(cos(a),sin(a)*cos(b),sin(a)*sin(b)));
 const hole=([x,y,z])=>{const d=V(x-cx,y,z).normalize();return dirs.some(n=>d.dot(n)>.9944)};
 function sphere(a,b,k){return [cx+k*cos(a),k*sin(a)*cos(b),k*sin(a)*sin(b)]}
 function bulb(u,b){return sphere(mix(cap,PI,u),b,R)}
 // Only the outer nuclear membrane opens into the ER. The inner membrane
 // stays closed here. In section the two edges of each join are visible.
 for(const side of [-1,1]){
  const g=side>0?front:back,dots=side>0?staticF:staticB;
  surface(g,outside,96,92,(u,v)=>bulb(u,side*v*PI),hole);
  surface(g,inside,92,92,(u,v)=>sphere(u*PI,side*v*PI,r),hole);
  for(let i=0;i<62;i++){
   const a=.17+2.77*((i*.618)%1),b=side*PI*(i+.5)/62,p=sphere(a,b,R+.094);
   if(!hole(p))dots.put(deep,...p,.105)
  }
 }
 for(const b of [0,PI]){
  const ranges=b===0?[[cap,gate-.112],[gate+.112,PI]]:[[cap,PI]];
  for(const [a,c] of ranges){
   const arc=k=>Array.from({length:64},(_,i)=>sphere(mix(a,c,i/63),b,k));
   tube(section,border,.054,arc(R));tube(section,ib,.057,arc(r));
   surface(section,fill,64,1,(u,v)=>sphere(mix(a,c,u),b,mix(r,R,v)))
  }
  tube(section,ib,.057,Array.from({length:15},(_,i)=>sphere(cap*i/14,b,r)));
  surface(section,fill,20,1,(u,v)=>sphere(cap*u,b,mix(r,R,v)));
 }
 // A stack of curved, flattened sacs tangent to the envelope. Each row
 // specifies radius, lower and upper end, half depth and incoming neck y.
 const sacs=[[4.48,-3.20,2.33,1.54,0],[5.59,-3.48,2.13,1.78,.98],
             [6.70,-3.30,2.27,1.68,-.88],[7.81,-3.55,1.65,1.58,.16]];
 const neck=R*sin(cap),last=sacs.length-1;
 function span(i,y){
  const [,lo,hi]=sacs[i];
  return Math.max(0,1-((2*y-lo-hi)/(hi-lo))**10)
 }
 // The membrane closes smoothly at both the long edges and the tips.
 function wall(i,face,y,z=0){
  if(i<0)return [cx+sqrt(R*R-y*y-z*z),y,z];
  const [radius,,,width]=sacs[i];
  const d=.229*face*sqrt(Math.max(0,span(i,y)-(z/width)**6));
  const bend=sqrt((radius+d)**2-y*y-z*z)-radius-d;
  return [cx+radius+d+bend*(1+.105*i)+.047*sin(2.25*y+.62*i+1.8*z),y,z]
 }
 const tip=(lo,hi,u)=>mix(lo,hi,.5-.5*cos(PI*u));
 const sample=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n));
 // Two openings in the outermost cisterna continue into the smooth ER.
 // Keep the same angular samples at both sides of each junction.
 const ports=[-1.2,.90],smooth=mat(0x38a8ba),lip=mat(0x157888);
 const net=reticulum(front,back,section,smooth,fill,lip,ports);
 for(const [k,y] of ports.entries()){
  function collar(u,v,side){
   const ring=net.rings[k][+(side>0)],p=ring[Math.round(v*(ring.length-1))];
   const q=wall(last,1,y+neck*cos(PI*v),side*neck*sin(PI*v));
   const turn=1-(1-u)**4;
   return [mix(q[0],p[0],u*u*(2-u)),mix(q[1],p[1],turn),mix(q[2],p[2],turn)]
  }
  for(const side of [-1,1]){
   surface(side>0?front:back,smooth,12,net.rings[k][0].length-1,(u,v)=>collar(u,v,side));
   tube(section,lip,.041,sample(12,u=>collar(u,side>0?0:1,1)))
  }
  surface(section,fill,12,1,(u,v)=>collar(u,v,1))
 }
 let ribosome;
 for(let i=0;i<=last;i++){
  const [,lo,hi,width,entry]=sacs[i],exit=sacs[i+1]?.[4];
  const outlets=i===last?ports:[exit],joins=[entry,...outlets];
  const limits=[lo,...joins.flatMap(y=>[y-neck,y+neck]).sort((a,b)=>a-b),hi];
  for(let k=1;k<limits.length;k++){
   const a=limits[k-1],b=limits[k],at=u=>tip(a,b,u),port=i===last?ports.findIndex(y=>Math.abs((a+b)*.5-y)<1e-6):-1;
   const n=port<0?Math.max(10,Math.ceil((b-a)*10)):net.rings[port][0].length-1;
   surface(section,fill,n,1,(u,v)=>wall(i,2*v-1,at(u)));
   for(const face of [-1,1]){
    const open=(face<0?[entry]:outlets).some(y=>Math.abs((a+b)*.5-y)<1e-6);
    // The circular boundaries of the two holes coincide with the ends
    // of a short connecting tube. No membrane crosses the lumen.
    for(const side of [-1,1])surface(side>0?front:back,outside,n,12,(u,v)=>{
     const y=at(u),z0=open?neck*sin(PI*u):0,z1=width*span(i,y)**(1/6);
     return wall(i,face,y,side*mix(z0,z1,sin(PI*v/2)))
    });
    if(!open)tube(section,border,.043,sample(n,u=>wall(i,face,at(u))))
   }
  }
  // The ends flare to meet the walls and the centre narrows.
  function bridge(u,dy,dz){
   const radius=neck-.112*(1-(2*u-1)**4);
   const y=entry+radius*dy,z=radius*dz;
   const x0=wall(i-1,1,y,z)[0],x1=wall(i,-1,y,z)[0];
   return [tip(x0,x1,u),y,z]
  }
  for(const side of [-1,1]){
   surface(side>0?front:back,outside,12,20,(u,v)=>bridge(u,cos(PI*v),side*sin(PI*v)));
   tube(section,border,.043,sample(12,u=>bridge(u,side,0)))
  }
  surface(section,fill,12,16,(u,v)=>bridge(u,cos(PI*v),0));
  // Paired subunits sit on both cytosol-facing surfaces, leaving the
  // inter-sheet passages clear. The offset follows the local normal.
  for(const face of [-1,1])for(let row=-3;row<=3;row++){
   const dots=row>0?staticF:staticB,holes=face<0?[entry]:outlets;
   for(let j=0;j<13;j++){
    const p=j+row*3.7+i*1.8+face;
    const y=mix(lo+.34,hi-.34,(j+.16*sin(3.1*p)+.14*face)/12);
    const z=row===0?-.095:width*(row*.245+.04*cos(p*4));
    if((row!==0&&sin(p*7.21)>.53)||holes.some(h=>hypot(y-h,z)<neck+.17)||span(i,y)-(z/width)**6<.16)continue;
    const at=(dy,dz)=>wall(i,face,y+dy,z+dz)[0];
    const N=V(.02,at(-.01,0)-at(.01,0),at(0,-.01)-at(0,.01)).normalize().multiplyScalar(face);
    const base=V(...wall(i,face,y,z)),large=base.clone().addScaledVector(N,.084);
    dots.put(deep,...large.toArray(),.101,.107,.106);
    dots.put(lilac,...base.addScaledVector(N,.193).toArray(),.075,.077,.078);
    if(i===last&&face===1&&row===0&&j===2)ribosome=large.toArray()
   }
  }
 }
 // Trace the centre of the lumen through the exact same necks. The
 // orange sphere is a visual guide, not a protein transport pathway.
 const trace=sample(54,u=>sphere(1.82*(1-u),PI,(r+R)/2));
 for(let i=0;i<=last;i++){
  const y=sacs[i][4],next=sacs[i+1]?.[4]??ports[0];
  const a=trace[trace.length-1][0],b=wall(i,0,y)[0];
  for(let n=1;n<=8;n++)trace.push([mix(a,b,n/8),y,0]);
  for(let n=1;n<=20;n++)trace.push(wall(i,0,mix(y,next,n/20)))
 }
 const guide=net.guide.getSpacedPoints(100);
 const end=trace[trace.length-1];
 for(let j=1;j<=6;j++)trace.push([mix(end[0],guide[0].x,j/7),ports[0],0]);
 const lumen=new T.CatmullRomCurve3(trace.map(p=>V(...p)).concat(guide));
 staticB.commit();staticF.commit();
 for(const [i,n] of dirs.entries()){
  const p=group(n.z<=0?back:front,cx+n.x*3.32,n.y*3.32,n.z*3.32);
  p.quaternion.setFromUnitVectors(V(0,0,1),n);
  const scale=i===0?1:.84;p.scale.set(scale,scale,1);
  for(const end of [-1,1]){
   mesh(p,new T.TorusGeometry(.40,.082,8,32),edge,0,0,end*.235);
  }
  mesh(p,new T.CylinderGeometry(.407,.407,.49,20,1,true),rim).rotation.x=PI/2;
 }
 const nuclear=group(back,-3.25,-1.17,.03),nm=mat(0xc05794);
 egg(nuclear,nm,0,0,0,1.02,.96,.89);
 const texture=beads(nuclear,128);
 for(let i=0;i<108;i++){
  const k=2*(i+.5)/108-1,q=sqrt(1-k*k),a=i*2.4;
  texture.put(i%3===0?0xe481a7:0xc34884,q*cos(a)*.862,.81*k,.76*q*sin(a),.17+.06*sin(i))
 }
 texture.commit();
 const dna=group(back),dnaA=mat(0x326bb0),dnaB=mat(0x59b7cb);
 function axis(u){return [-5.15+4.71*u,.35+.75*sin(u*2.7),.35+.14*cos(6*u)]}
 function helix(u,s){const [x,y,z]=axis(u);return [x,y+s*.205*sin(11*PI*u),z+s*.205*cos(11*PI*u)]}
 for(const s of [-1,1])tube(dna,s<0?dnaA:dnaB,.066,Array.from({length:96},(_,i)=>helix(i/95,s)));
 for(let i=0;i<36;i++)tube(dna,dnaB,.031,[helix(i/36,-1),helix(i/36,1)]);
 const loops=mat(0xb39acb,.68);
 for(let j=0;j<3;j++)tube(back,loops,.067,Array.from({length:42},(_,i)=>{
  const a=2.4*j+2*i/41;return [cx+(2.21+.32*sin(i*.98))*cos(a),(2.13+.36*cos(i*.98))*sin(a),-1.08+.31*sin(i*.74)]
 }));
 const enzyme=group(back),pol=mat(0xf29c2b);
 egg(enzyme,pol,0,0,-.08,.42,.44,.36);egg(enzyme,pol,.12,-.10,.25,.31,.27,.26);
 const parts=[unit(root,false),unit(root,true)];
 const port=k=>sphere(gate,0,k),P=port(3.43),label=(s,p,slot,c)=>api.label(s,...p,slot,c);
 const poreColor='#006669',rnaColor='#006f62',erColor='#245f98';
 const route=new T.CatmullRomCurve3([[-3.25,-1.18,.48],[-1.59,-.67,.64],[-1.33,1.25,.15],port(2.51),port(3.33),port(4.22),[1.02,3.07,.12],[3.25,2.84,.32],[5.74,2.72,.22]].map(p=>V(...p)));
 const strip=new T.CatmullRomCurve3([[-4.28,1.32,.45],[-3.48,1.73,.42],[-2.28,1.65,.32],port(2.66),port(3.35),port(4.27),[1.32,3.08,.1],[3.17,2.78,.1],[6.13,2.86,.25]].map(p=>V(...p)));
 return (t,o)=>{
  const m=o.mode;front.visible=!o.cut;section.visible=o.cut;
  alpha(smooth,o.transparent?.26:1);
  alpha(outside,o.transparent?.23:1);alpha(inside,o.transparent?.2:1);alpha(fill,o.transparent?.32:1);
  moving.clear();enzyme.visible=m===1&&t<11.85;
  parts.forEach(p=>p.visible=m===2);
  let target=[0,0,0];
  if(m===0){
   const point=lumen.getPointAt(ease(t,1,29));
   target=point.toArray();target[2]=.064;
   moving.put(cargo,...target,.146);
   const narrow=api.width<354,joinView=o.follow&&t>=15.5;
   const inside=o.cut||o.transparent;
   if(inside)label(narrow?'内膜':'核膜の内膜',sphere(2.3,0,r),narrow?'t09':'t12','#694992');
   label('核膜の外膜',sphere(1.42,0,R),narrow?'t31':'t35',erColor);
   label('粗面小胞体',joinView?wall(2,1,1.06):wall(2,1,1.9),joinView?'t29':'t58',erColor);
   label('滑面小胞体',joinView?net.fork:net.label,joinView?'t77':'t86','#096776');
   if(inside)label('核小体',[-3.1,-1.15,.95],'b15','#922f66');
   if(inside)label('空間の目印',target,joinView?'b66':o.follow?'b48':t<18.4?'b37':'b88','#9c4808');
   label('リボソーム',ribosome,joinView?'b21':o.follow?'b84':t<18.4?'b63':'b59','#5b338f');
   if(!inside)api.status('平たい袋から管の網目へ','模型を回して、紫色のリボソームが並ぶ粗面小胞体と、そこから枝分かれする滑面小胞体を見比べましょう。');
   else if(t<8.7)api.status('核を包む二重の膜','内膜と外膜の間にあるオレンジ色の目印を追いましょう。水色の空間はどこまで続くでしょうか。');
   else if(t<12.5)api.status('外膜から粗面小胞体へ','核膜の外膜が小胞体の膜に続き、内膜と外膜の間の空間が小胞体の内腔につながります。');
   else if(t<16.5)api.status('核に沿って重なる粗面小胞体','平たい袋の外側に並ぶ紫色の粒がリボソームです。水色の内腔をさらにたどってみましょう。');
   else if(t<21.4)api.status('粗面小胞体から滑面小胞体へ','平たい袋から細い管が伸びています。管の表面にはリボソームがほとんどありません。');
   else api.status('ひと続きの膜と内腔','滑面小胞体の管は枝分かれし、再び合流します。水色の内腔は、粗面小胞体から網目の中まで続いています。');
  }else if(m===1){
   const u=ease(t,.5,11),base=axis(.08+.78*u),release=ease(t,11,15),go=ease(t,15,27);
   enzyme.position.set(...base);
   const n=Math.floor(7+u*36);
   for(let i=0;i<n;i++){
    const a=i/42,k=.18*a+(o.blocked?.092:.82)*go;
    const p=strip.getPointAt(k).toArray(),q=[base[0]-a*2.37,base[1]+.14+sqrt(a)*.74,.47+sin(7*a)*.23];
    const pos=p.map((e,j)=>mix(q[j],e,release));pos[1]+=.088*sin(a*21+t*1.35);
    moving.put(i===n-1?0x05695c:green,...pos,.11);
    if(i===Math.floor(n*.6))target=pos
   }
   label('DNA',helix(.16,1),'b15','#295d9b');label('核膜孔',P,'t38',poreColor);
   label(t<13?'転写されたRNA':'mRNA',target,t<20?'t14':'t69',rnaColor);
   if(t<11.85)label('RNAポリメラーゼ',base,'b46','#a55506');
   else label('粗面小胞体',wall(last,1,-2.46),'b66',erColor);
   if(t<11)api.status('転写','核内でRNAポリメラーゼがDNAの一方の鎖を鋳型にして、RNAを合成します。');
   else if(t<17)api.status('mRNAの準備','転写されたRNAは核内で加工され、成熟したmRNAになります。加工の細部は省略しています。');
   else if(o.blocked)api.status('核外への輸送を止めると','このmRNAは核内にとどまり、細胞質のリボソームに届きません。');
   else if(t<22)api.status('核膜孔を通る','mRNAはタンパク質とともに核膜孔を通り、核内から細胞質へ移ります。');
   else api.status('細胞質へ','DNAは核に残り、細胞質に出たmRNAの情報をもとにリボソームがタンパク質を合成します。');
  }else{
   for(let i=0;i<28;i++){
    const a=i*.97,k=1-ease(t,.1+i%4,6+i%4);
    if(k>.05)moving.put(i%3?lilac:deep,-3.25+1.82*k*cos(a),-1.17+1.42*k*sin(a),.93+.04*sin(a+t),.088*k)
   }
   for(let i=0;i<34;i++)moving.put(green,-3.3+.7*cos(i*.31+t*.17),-1.17+.65*sin(i*.5),.93,.066);
   // The exported small subunit meets an mRNA before the large subunit joins.
   const assembling=o.blocked?0:ease(t,22.8,24.2);
   if(assembling>0){
    for(let j=0;j<34;j++){
     const u=j/33;
     moving.put(teal,5.3+.092*sin(u*6.28),2.79+(u-.53)*1.82,.51,.052*assembling)
    }
    if(assembling>.6)label('mRNA',[5.22,3.48,.51],'t82',rnaColor);
   }
   parts.forEach((p,i)=>{
    const k=ease(t,4+i*2,10+i*2),a=ease(t,9+i*4,24+i*4);
    p.position.copy(route.getPointAt(Math.min(o.blocked?.32:1,a*(1-i*.18))));
    if(o.blocked&&i)p.position.y-=.89*a;
    if(!o.blocked)p.position.lerp(V(i?5.52:5.145,2.77,.41),ease(t,i?25:21.7,i?28.8:24.2));
    p.visible=k>.001;p.position.z+=.71*(1-ease(a,0,.2));p.scale.setScalar(k*.53);
    if(k>.2)label(i?'大サブユニット':'小サブユニット',p.position.toArray(),i?'b61':assembling>.6?'t55':'t82','#583383');
   });
   target=parts[0].position.clone().lerp(parts[1].position,ease(t,16,21)).toArray();
   label('核小体',[-3.87,-1.49,.6],'b18','#922f66');label('核膜孔',P,assembling>.6?'t24':'t46',poreColor);
   if(t<10)api.status('核小体で組み立てる','核小体では、リボソームRNA（rRNA）とタンパク質が集まり、リボソームの大小の部品がつくられます。');
   else if(o.blocked)api.status('核膜孔で止まると','リボソームをつくる新しい部品が、核から細胞質に出られなくなります。');
   else if(t<23.5)api.status('別々に核膜孔を通る','大サブユニットと小サブユニットは別々に核の外へ運ばれます。輸送の順番は一定ではありません。');
   else api.status('細胞質で翻訳に参加する','成熟した小サブユニットがmRNAと結合し、そこに大サブユニットが合わさって翻訳を始めます。');
  }
  moving.commit();
  // Keep the sheet-to-tubule junction in view as the guide explores the loops.
  if(o.follow&&m===0){
   const u=ease(t,14,20);
   api.fit(mix(target[0],6.82,u),target[1]*(1-.8*u),target[2],8.3,4.48+u*1.26)
  }else if(o.follow)api.fit(...target,8.3,4.48);
  else api.fit(1.79,0,0,17.22,8.1);
 };
};

window.makeRibosome=function(root,api){
 const face=group(root),cut=group(root),er=mat(0x549ddd),line=mat(0x296899),gol=mat(0x3eb5a6),gl=mat(0x14776a);
 const ves=mat(0x52bcb7),vrim=mat(0x138881),wall=mat(0x479eb7),lys=mat(0xcb70ab),pocket=mat(0x9f377a);
 const gate=mat(0x265691),mr=mat(teal),fixed=beads(root,480),dots=beads(root,440);
 // A series of rounded cross sections swept along the depth of a cisterna.
 function cisterna(m,outline,fn){
  const panel=[];
  for(const s of [1,-1])panel.push(surface(s>0?face:root,m,92,18,(u,v)=>fn(TAU*u,s*v*PI/2)));
  panel.push(tube(cut,outline,.039,Array.from({length:97},(_,i)=>fn(i*TAU/96,0))));
  return panel
 }
 const ex=-3.05,r=.53,ey=1.15,tip=2.05;
 function edge(a,b){
  const f=cos(b),s=sin(a),c=cos(a);
  // The two long flat portions bend into round ends.
  return [ex+r*c*f,tip*Math.tanh(7*s)*f+r*s*f,1.64*sin(b)]
 }
 cisterna(er,line,edge);
 const X=(i,y)=>-.27+i*.61+.13*y*y;
 // During transit the traced cisterna itself advances. New cisternae appear
 // at the cis face as older ones depart from the trans face.
 const stack=[],highlight=mat(0x398b72),satellites=group(root),buds=beads(satellites,32);
 for(let i=-3;i<4;i++){
  const panel=cisterna(gol,i===0?highlight:gl,(a,b)=>{
   const q=sin(a),y=(1.89+.2*cos(i*2))*Math.tanh(5*q)*cos(b)+.16*q*cos(b);
   return [X(i,y)+.215*cos(a)*cos(b),y,1.23*sin(b)]
  });stack.push({i,panel})
 }
 for(let i=0;i<32;i++){
  const x=-1.16+(i*1.47)%4.1,y=(i%2?-1:1)*(2.46+.43*sin(i*5)),z=.83*sin(i*.7),s=.074+.082*(1+cos(i*3))*.5;
  buds.put(i%3?0x46baa8:0x56a4d1,x,y,z,s)
 }
 for(let j=0;j<5;j++)for(let i=0;i<10;i++){
  const y=-1.83+i*.39+.057*sin(i+j),z=(j-2)*.53;if(y>.18)continue;
  const x=ex-r*sqrt(1-(z/1.64)**2);
  fixed.put(deep,x-.113,y,z,.115,.14,.129);fixed.put(lilac,x-.245,y,z,.074,.103,.108)
 }
 fixed.commit();buds.commit();
 const channel=group(root,ex-r,ey,0);
 for(const s of [-1,1])egg(channel,gate,0,s*.136,0,.153,.089,.21);
 const small=unit(root,false),large=unit(root,true);
 const mRNA=group(root);
 tube(mRNA,mr,.046,Array.from({length:50},(_,i)=>{const u=i/49,y=-1.96+u*3.44;return [.11*sin(y*3.4)*y,y,.28*sin(y*2.7)*y]}));
 const srp=group(root),signal=mat(0xd73376);egg(srp,signal,0,0,0,.165,.199,.18);egg(srp,signal,.11,.1,.06,.135,.137,.125);
 const carrier=group(root),cargoFront=group(carrier),cargoRim=group(carrier);
 function organelle(g,h,c,m,edge){
  for(const s of [1,-1])surface(s>0?h:g,m,36,14,(u,v)=>[cos(u*TAU)*cos(v*PI/2),sin(u*TAU)*cos(v*PI/2),s*sin(v*PI/2)]);
  mesh(c,new T.TorusGeometry(1,.068,8,40),edge)
 }
 organelle(carrier,cargoFront,cargoRim,ves,vrim);
 const endo=group(root,4.73,-.01,0),endF=group(endo),endR=group(endo);
 organelle(endo,endF,endR,lys,pocket);endo.scale.setScalar(1.36);
 const cell=group(root,5.33,0,0),panels=[];
 for(const s of [-1,1]){
  const p=group(cell);panels.push(p);
  for(const d of [-1,1])mesh(p,new T.BoxGeometry(.063,1,2.87),wall,d*.086,s*.5,0);
  const spots=beads(p,200);
  for(let j=0;j<6;j++)for(let i=0;i<15;i++)for(const d of [-1,1])spots.put(0x23748e,d*.11,s*(i+.5)/15,1.39-j*.57,.064,.0207,.066);
  spots.commit()
 }
 const label=(s,x,y,slot,c)=>api.label(s,x,y,0,slot,c),violet='#5b338f',orange='#aa4808',blue='#205e96',mint='#126d62';
 return (t,o)=>{
  const m=o.mode,mem=m===2,enzyme=m===3,cyto=m===0;
  face.visible=cargoFront.visible=endF.visible=!o.cut;
  cut.visible=cargoRim.visible=endR.visible=o.cut;
  for(const material of [er,gol,lys,ves,wall])alpha(material,o.transparent?.23:1);
  satellites.visible=!cyto;
  const maturity=cyto?0:ease(t,18,23)*3;
  for(const {i,panel} of stack){
   const k=maturity+i,l=ease(k,-.73,0)*(1-ease(k,3,3.73));
   for(const piece of panel){
    piece.visible=!cyto&&l>.003;
    piece.position.x=maturity*.61;
    piece.scale.set(1,l,l)
   }
  }
  highlight.color.set(0x14776a).lerp(new T.Color(0xb66609),ease(t,17,18)*(1-ease(t,23,24)));
  const progress=cyto?0:ease(t,4,8),done=ease(t,cyto?13:12,cyto?14:13.3);
  const x=mix(-6.17,-4.14,progress),y=mix(.55,ey,progress),drift=cyto?ease(t,13,27):0;
  large.position.set(x-done*.24,y-done*.79,-.1*done);
  small.position.set(x-.67-done*.31,y+done*.82,done*.05);
  mRNA.position.set(x-.425-done*.95,y-.4*done,.14);
  small.rotation.z=-done*.38;large.rotation.z=done*.46;
  channel.visible=!cyto;
  srp.visible=!cyto&&t>=2&&t<7.78;srp.position.set(x+.89-.39*progress,y-.16,.22);
  cell.visible=!enzyme&&!cyto;endo.visible=enzyme;
  dots.clear();
  for(let i=-11;i<=11;i++){
   const h=i*.12+(t%1)*.12;if(Math.abs(h)>.64)continue;
   dots.put(0x22ad96,x-.43+h*.16-done*.95,y+h-.4*done,.21+.21*sin(h*2.7)*h,.055)
  }
  // Coordinate of the traced protein. A membrane-spanning domain remains embedded,
  // while the catalytic end faces the lumen and finally the extracellular space.
  let ax=x+.51,ay=y,angle=0,scale=1;
  const detached=ease(t,cyto?11:10,cyto?13:12.6);
  const n=cyto?Math.round(5+34*ease(t,0,12)):Math.round(5+7*ease(t,0,2.7)+27*ease(t,8,12));
  const tipX=ex-r,body=ex,exitY=1.03;
  const run1=ease(t,15,18),run2=ease(t,23,26.3),exit=ease(t,26.3,28.8);
  const first=t>=14.53&&t<=18.22,second=t>=22.73&&t<=27.55;
  carrier.visible=!cyto&&(first||second);
  const vi=first?mix(ex+r,X(0,exitY),run1):mix(X(3,-.67),enzyme?3.48:4.99,run2);
  const vj=first?mix(mem?exitY:ey,exitY,run1):mix(-.67,enzyme?0:-.67,run2);
  const size=.48*(first?ease(t,14.53,15.53)*(1-ease(t,17.52,18.22)):ease(t,22.73,23.4)*(1-ease(t,26.25,27.55)));
  carrier.position.set(vi,vj,0);carrier.scale.setScalar(Math.max(.001,size));
  const opening=(!cyto&&!enzyme)?.56*ease(t,25.52,26.47)*(1-ease(t,27.2,28.11)):0;
  panels.forEach((p,i)=>{const s=i===0?-1:1;p.position.y=-.67+s*opening;p.scale.y=3.22+s*.67-opening});
  if(cyto){
   ax=x+.63+drift*1.17;ay=y-.05-1.92*drift;angle=drift*2.14;
  }else if(t<13){
   ax=mem?tipX:body;ay=ey;scale=mem?.76:1
  }else if(t<15){
   const k=ease(t,13,15);
   if(mem){
    angle=-PI*ease(k,.15,.75);
    ax=ex-r*cos(angle);ay=mix(ey,tip,ease(k,0,.15))-r*sin(angle)-(tip-exitY)*ease(k,.75,1);
    scale=.76
   }else{ax=mix(body,ex+r,k);ay=ey}
  }else if(t<18){
   angle=PI*(1-ease(t,15.35,17.32));ax=vi;ay=vj;
   if(mem){ax-=(size+.212*ease(t,17.3,18))*cos(angle);ay-=size*sin(angle);scale=.76}
  }else if(t<23){
   const a=ease(t,18,23);ay=mix(exitY,-.67,a);ax=X(3*a,ay);
   scale=1-.48*ease(t,17.8,18.5)+.48*ease(t,22.55,23.2);
   if(mem){ax-=.212*(1-ease(t,22.65,23));scale*=.76}
  }else{
   ax=vi-(mem?size:0);ay=vj;
   if(enzyme){ax=mix(ax,4.82,exit);ay=-.29*exit}
   else ax=mix(ax,mem?5.33:6.76,exit)
   if(mem)scale=.76
  }
  if(enzyme){
   for(let i=0;i<20;i++){
    const a=i*2.4,l=(.46+.55*(i%6)/6);
    dots.put(i%3===0?0xffadb3:0x974986,4.73+l*cos(a+t*.15),l*sin(a+t*.15),-.26,.078)
   }
   lys.color.set(0x6db1d1).lerp(new T.Color(0xc55592),ease(t,25,29))
  }
  for(let i=0;i<n;i++){
   const a=i/38,q=(i+.5)/n,s=cos(angle),h=sin(angle);
   const preX=x+.3+Math.min(.61,.071*i)+.114*sin(i*.67),preY=y+.074*sin(i*.75)+(cyto?-.038*i:.056*cos(i*.56));
   let dx=.253*sin(i*1.34)*sin(PI*a),dy=.262*cos(i*1.34),dz=.221*sin(i*.74);
   if(mem){dx=-.42+.88*a;dy*=Math.abs(a-.5)>.21?.68:.15;dz*=.69}
   const fx=ax+scale*(s*dx-h*dy),fy=ay+scale*(h*dx+s*dy);
   const w=cyto?detached:Math.max(detached,ease(t,8,11)*ease(q,0,.65));
   const color=i>=n-5&&!cyto&&t<8.1?0xe12c76:cargo;
   dots.put(color,mix(preX-(cyto?0:.38*progress*(1-ease(t,8,9))*ease(i,1,8)),fx,w),mix(preY,fy,w),mix(.09+.07*cos(i),dz,w),.083*scale)
  }
  dots.commit();
  let tx=mix(x+.72,ax,detached),ty=mix(y,ay,detached);
  const far=cyto?0:ease(t,11.8,16.7);
  if(o.follow)api.fit(tx,ty,0,6.1,4.84);else api.fit(mix(-4.55,-.08,far),0,0,mix(6.62,15.34,far),mix(5.48,6.98,far));
  if(t<14||cyto){
   label('mRNA',mRNA.position.x,mRNA.position.y-1.48,'b15',mint);
   label('大サブユニット',large.position.x,large.position.y,'t49',violet);
   label('小サブユニット',small.position.x,small.position.y,'t15',violet);
   label(cyto?'小胞体':'粗面小胞体',ex,-1.34,'b84',blue);
   if(srp.visible)label('シグナル配列',srp.position.x,y,'t84','#a71754');
   else label(cyto?(t<13?'合成中の鎖':'酵素'):(t<12.4?'合成中の鎖':'タンパク質'),tx,ty,'b49',orange)
  }else{
   label(mem?'膜タンパク質':enzyme?'分解酵素':'分泌タンパク質',ax,ay,'b51',orange);
   label('粗面小胞体',ex,-1.61,'b17',blue);label('ゴルジ体',.9,1.86,'t56',mint);
   label(enzyme?(t<27?'エンドソーム':'リソソーム'):'細胞膜',enzyme?4.73:5.33,1.23,'t86',blue);
   if(carrier.visible&&size>.25)label('輸送小胞',vi,vj+size,first?'t29':'b77',mint)
  }
  if(t<2.1)api.status('翻訳の始まり','細胞質でリボソームがmRNAを読み、アミノ酸をつないでいきます。行き先を切り替えて比べてみましょう。');
  else if(cyto){
   if(t<12.8)api.status('細胞質基質で翻訳を続ける','この酵素には小胞体へ向かうシグナル配列がありません。リボソームは小胞体に結合せず、合成を続けます。');
   else api.status('細胞質基質で働く酵素','できた酵素は細胞質基質に残ります。翻訳を終えたリボソームは大小に分かれ、再び翻訳に使われます。')
  }else if(t<4.4)api.status('目印になるアミノ酸配列','合成中の鎖に小胞体へ向かう目印が現れました。このシグナル配列を認識する粒子が結合します。');
  else if(t<8.2)api.status('粗面小胞体へ移動','リボソームごと小胞体の膜に導かれます。遊離リボソームと膜結合リボソームは同じ種類です。');
  else if(t<13)api.status('小胞体の膜上で翻訳を続ける',mem?'鎖の一部が小胞体の膜に埋め込まれ、膜を貫くタンパク質ができます。':'新しくつくられる鎖が小胞体の膜にある通路を通って、内側に入ります。');
  else if(t<18)api.status('小胞で運ばれる',mem?'膜に埋め込まれたまま輸送小胞の膜へ移ります。小胞体の内側を向いた部分は小胞の内側を向きます。':'小胞体の内側に入ったタンパク質は、輸送小胞に包まれてゴルジ体へ向かいます。');
  else if(t<23)api.status('ゴルジ体で加工・仕分け',enzyme?'分解酵素に付けられた目印により、エンドソームに向かう小胞に仕分けられます。':'タンパク質を運ぶ槽が成熟し、働く酵素が変わります。加工されたタンパク質は細胞膜に向かう小胞に仕分けられます。');
  else if(enzyme)api.status('リソソームで働く分解酵素','酵素はエンドソームに届きます。成熟やリソソームとの融合を経て、酸性の環境で物質の分解に働きます。');
  else if(mem)api.status('細胞膜に組み込まれる','小胞の膜が細胞膜と融合し、膜タンパク質が細胞膜の一部になります。小胞の内側を向いた部分は細胞外を向きます。');
  else api.status('細胞外への分泌','小胞の膜が細胞膜と融合すると、小胞の内側は細胞外とつながり、タンパク質が放出されます。')
 };
};
const common=['6742ad 大サブユニット','ae88df 小サブユニット','008c80 mRNA','fc7913 タンパク質'];
const destinations=[...common,'e12c76 シグナル配列と認識粒子','549ddd 粗面小胞体','3eb5a6 ゴルジ体'];
window.organelleLessons=window.organelleLessons||{};
Object.assign(window.organelleLessons,{
 nucleus:{factory:window.makeNucleus,modes:[
  ['核膜と小胞体','内腔の目印を追う','','粗面小胞体から滑面小胞体へと膜をたどると、形やリボソームの付き方はどう変わるだろう。',['977ace 核膜の内膜','549ddd 核膜の外膜・粗面小胞体の膜','38a8ba 滑面小胞体の膜','b0eaff 内膜と外膜の間・小胞体の内腔','fc7913 空間をたどる目印','6742ad リボソーム','c05794 核小体']],
  ['転写と核外輸送','RNAを追う','核外への輸送を止める','DNAとmRNAのうち、核膜孔を通って細胞質に出るのはどちらだろう。',['326bb0 DNA','f29c2b RNAポリメラーゼ','53ce9f RNA','085f70 核膜孔','549ddd 粗面小胞体']],
  ['核小体とリボソーム','部品を追う','核外への輸送を止める','リボソームの大小の部品がつくられる場所はどこだろう。どのような状態で核を出るだろう。',['c05794 核小体','53ce9f rRNA','6742ad 大サブユニット','ae88df 小サブユニット','085f70 核膜孔','008c80 mRNA']]
 ]},
 ribosome:{factory:window.makeRibosome,modes:[
  ['細胞質基質','タンパク質を追う','','小胞体に結合しないリボソームで合成されたこの酵素は、どこに残るだろう。',common],
  ['分泌','タンパク質を追う','','翻訳を始めたリボソームが、どんな目印によって小胞体に導かれるか見てみよう。',destinations],
  ['細胞膜','膜タンパク質を追う','','分泌タンパク質と比べて、小胞で運ばれているときの位置にどんな違いがあるだろう。',destinations],
  ['リソソーム','分解酵素を追う','','細胞の中で働く分解酵素と分泌タンパク質は、どこまで同じ経路を通るだろう。',[...destinations,'cb70ab リソソーム']]
 ]}
});
})();
