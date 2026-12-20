// A branched mitochondrial reticulum in the background, a transported fragment in front.
window.makeNetwork = function(root,api){
 const T=THREE,V=(...a)=>new T.Vector3(...a),{sin,cos,PI,sqrt,min,max}=Math;
 const tau=2*PI;
 const paths=[
  [[-6.6,2.32,-.94],[-5,1.96,-1],[-3.8,2.3,-.42],[-2,2.12,-.15],[-.48,1.35,-.88],[1.62,1.69,-1.4],[3.7,2.75,-.55],[5.4,2.25,-.1],[6.5,2.51,.31]],
  [[-5,1.96,-1],[-5.48,.9,-1.03],[-4.2,.12,-.64],[-2.72,.14,-.23],[-.48,1.35,-.88]],
  [[-3.8,2.3,-.42],[-3.57,3.12,-.37],[-2.72,3.41,-.63]],
  [[-2.72,.14,-.23],[-2.35,1.01,.43],[-2,2.12,-.15]],
  [[-5.48,.9,-1.03],[-6.33,.28,-1.3],[-6.78,-.61,-1]],
  [[1.62,1.69,-1.4],[1.02,.18,-1.35],[2.3,-.31,-1.47],[4.38,.48,-1],[5.4,2.25,-.1]],
  [[1.62,1.69,-1.4],[1.23,2.65,-1.44],[.17,3.05,-1.9]],
  [[4.38,.48,-1],[5.69,.02,-1.55],[6.24,.28,-1.72]],
  [[3.7,2.75,-.55],[3.57,1.72,.15],[4.38,.48,-1]],
  [[1.02,.18,-1.35],[.08,.12,-1.11],[-.65,-.4,-1.23]]
 ].map(a=>new T.CatmullRomCurve3(a.map(p=>V(...p))));
 function mesh(geo,color,parent=root){
   const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.41,side:T.DoubleSide}));
   parent.add(m);return m;
 }
 // Surface nets on a smoothed distance field keep each junction continuous.
 function reticulum(){
  const nx=122,ny=50,nz=36,sl=nx*ny,h=.13;
  const field=new Float32Array(sl*nz).fill(2),ids=new Int32Array(field.length).fill(-1);
  const pos=[],idx=[],inc=[1,nx,sl],corners=[0,1,nx,nx+1,sl,sl+1,sl+nx,sl+nx+1];
  for(const [j,c] of paths.entries()){
   const points=c.getPoints(Math.ceil(c.getLength()/.08));
   points.forEach(({x,y,z},i)=>{
    const X=(x+7.8)/h,Y=(y+1.65)/h,Z=(z+3.18)/h,r=.317+.042*cos(i*.138+j)+.02*sin(i*.24);
    for(let a=Math.round(X)-5;a<=X+5;a++)for(let b=Math.round(Y)-5;b<=Y+5;b++)for(let d=Math.round(Z)-5;d<=Z+5;d++){
     const n=a+b*nx+d*sl,dist=h*sqrt((a-X)**2+(b-Y)**2+(d-Z)**2)-r;
     const blend=max(0,.077-Math.abs(dist-field[n]));
     field[n]=min(dist,field[n])-blend*blend/.308;
    }
   });
  }
  for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
   const n=x+y*nx+z*sl,inside=field[n]<0;
   if(!corners.some(c=>(field[n+c]<0)!==inside))continue;
   let count=0,avg=[0,0,0];
   for(let i=0;i<8;i++)for(let k=0;k<3;k++){
    if(i&(1<<k))continue;
    const a=field[n+corners[i]],b=field[n+corners[i]+inc[k]];
    if((a<0)===(b<0))continue;
    for(let j=0;j<3;j++)avg[j]+=(i>>j)&1;
    avg[k]+=a/(a-b);count++;
   }
   const id=ids[n]=pos.length/3;
   pos.push((x+avg[0]/count)*h-7.8,(y+avg[1]/count)*h-1.65,(z+avg[2]/count)*h-3.18);
   for(let k=0;k<3;k++)if(inside!==(field[n+inc[k]]<0)){
    const a=inc[(k+1)%3],b=inc[(k+2)%3],l=ids[n-a],r=ids[n-b],q=ids[n-a-b];
    if(min(l,r,q)>=0)idx.push(...(inside?[id,l,q,id,q,r]:[id,q,l,id,r,q]));
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
  return mesh(geo,0xe87555);
 }
 const net=reticulum();
 const track=new T.InstancedMesh(new T.SphereGeometry(1,9,6),new T.MeshStandardMaterial(),13*78);
 const m=new T.Matrix4();
 for(let i=0;i<13;i++)for(let j=0;j<78;j++){
  const a=i*tau/13,k=i*78+j;
  track.setMatrixAt(k,m.makeScale(.117,.083,.083).setPosition((j-38.5)*.19,-3.08+.224*cos(a),.97+.224*sin(a)));
  track.setColorAt(k,new T.Color(j%2?0x17969b:0x62c6bd));
 }
 root.add(track);
 const cargo=new T.Group();root.add(cargo);
 const fragment=mesh(new T.CapsuleGeometry(.55,1.74,12,34),0xe26642,cargo);
 fragment.rotation.z=PI/2;
 const inside=mesh(new T.CapsuleGeometry(.43,1.68,10,30),0xffba47,cargo);inside.rotation.z=PI/2;
 const sphere=new T.SphereGeometry(1,16,12);
 function bead(x,y,z,w,h,c,parent=cargo){
  const b=mesh(sphere,c,parent);b.scale.set(w,h,w);b.position.set(x,y,z);return b;
 }
 for(let j=0;j<48;j++){
  const a=j*2.4,s=sin(a);
  bead(-.84+j*.036,.544*s,.544*cos(a),.035,.035,0x9c3c30);
 }
 const neck=bead(0,-.84,0,.069,.38,0xee930b);
 bead(0,-.55,0,.19,.087,0x805198);
 const legs=[0,1].map(i=>mesh(new T.CylinderGeometry(.051,.051,1,8),0xf7a21a,cargo));
 const feet=[0,1].map(i=>bead(0,-1.18,0,.132,.117,i?0xe5880f:0xffc02c));
 const tubes=paths.map(c=>mesh(new T.TubeGeometry(c,68,.182,9,false),0xffb63f));
 for(const item of [net,...tubes])item.userData.base=item.geometry.attributes.position.array.slice();
 return (t,o)=>{
  const p=t*tau/30;
  for(const item of o.transparent?[net,...tubes]:[net]){
   const a=item.geometry.attributes.position,original=item.userData.base;
  for(let k=0;k<a.count;k++){
   const x=original[k*3],y=original[k*3+1],z=original[k*3+2];
   a.setXYZ(k,x+.12*cos(1.6*y+3*p+x),y+.18*sin(x*1.3+2*p)+.09*cos(y*1.4+5*p),z+.22*cos(2*x+3*p+y));
  }
  a.needsUpdate=true;
  }
  for(const item of [net,fragment]){
   const mat=item.material;
   if(mat.transparent!==o.transparent){mat.transparent=o.transparent;mat.depthWrite=!o.transparent;mat.needsUpdate=true}
   mat.opacity=o.transparent?.28:1;
  }
  tubes.forEach(g=>g.visible=o.transparent);inside.visible=o.transparent;
  const s=28*t/30,k=Math.floor(s),v=s-k,step=.5-.5*cos(PI*v),x=(k-14+step)*.38;
  cargo.position.set(x,-1.52+.032*sin(p*9),.97);fragment.rotation.z=inside.rotation.z=PI/2+.012*sin(p*7);
  feet.forEach((f,i)=>{
   f.position.x=(i===k%2?step-1:-step)*.38;
   f.position.y=-1.17+.16*(i===k%2?sin(PI*v):0);
   const leg=legs[i],joint=V(-.09,-.98,0);
   leg.position.lerpVectors(joint,f.position,.5);leg.scale.y=joint.distanceTo(f.position);
   leg.quaternion.setFromUnitVectors(V(0,1,0),joint.sub(f.position).normalize());
  });
  neck.position.x=-.09;
  api.label('分岐したミトコンドリア',-2,2.12,-.15);
  api.label('微小管',2.7,-3.08,.97);api.label('キネシン',x,-2.45,.97);
  api.label('移動するミトコンドリア',x,-1.52,.97);
  if(o.follow)api.focus(x,-1.97,.97,1.95);
  if(t<10)api.status('枝分かれした形','ミトコンドリアには、細い管が互いにつながって網目をつくるものがあります。');
  else api.status('微小管に沿う移動','キネシンがATPを使って進むと、結合しているミトコンドリアも微小管の＋端側へ運ばれます。');
 };
};
