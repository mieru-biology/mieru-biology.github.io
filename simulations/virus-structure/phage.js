// T4 teaching model. Internal coordinates are in nominal nm. The coat, DNA path and
// joints are illustrative. The detailed, data-based viewer lives separately at t4-3d/.
window.buildT4 = function(T){
 const {sin,cos,PI,sqrt,abs,max,min}=Math, tau=2*PI;
 const v=(...args)=>new T.Vector3(...args), polar=(r,a,y)=>v(r*cos(a),y,r*sin(a));
 const root=new T.Group(), body=new T.Group();
 root.add(body);
 function layer(name){
  const g=new T.Group();g.name=name;body.add(g);return g;
 }
 const coat=layer('capsid'),capWindow=layer('capsid-window'),dna=layer('dsDNA');
 const sheath=layer('sheath'),tailWindow=layer('sheath-window'),channel=layer('tube');
 const collar=layer('neck'),plate=layer('baseplate'),fibres=layer('long-fibres');
 // Batch repeated subunits by layer and geometry so that performance is independent
 // of the number of protein beads. The two cutaway sections can be hidden separately.
 const ballGeo=new T.SphereGeometry(1,14,10),rodGeo=new T.CylinderGeometry(1,1,1,14);
 const up=v(0,1,0),tmp=new T.Object3D(),sets=new Map(),geoms=new Map();
 function material(vertexColors=false){return new T.MeshStandardMaterial({vertexColors,side:T.DoubleSide,roughness:.48,metalness:.045})}
 function put(g,geo,col,p,x,y,z,q){
  tmp.position.copy(p);tmp.scale.set(x,y,z);tmp.quaternion.identity();if(q)tmp.quaternion.copy(q);
  tmp.updateMatrix();
  if(!sets.has(g))sets.set(g,new Map());
  const group=sets.get(g);
  if(!group.has(geo))group.set(geo,[]);
  group.get(geo).push([tmp.matrix.clone(),new T.Color(col)]);
 }
 function bead(g,c,p,x,y=x,z=x,q){put(g,ballGeo,c,p,x,y,z,q)}
 function rod(g,c,a,b,w){
  const delta=b.clone().sub(a);
  put(g,rodGeo,c,a.clone().lerp(b,.5),w,delta.length(),w,new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
 }
 function drum(g,c,y,h,r,rt=r,n=32,arc=tau,theta=0){
  const key=[r,rt,h,n,arc,theta].join('/');
  if(!geoms.has(key))geoms.set(key,new T.CylinderGeometry(rt,r,h,n,1,arc<tau,theta,arc));
  put(g,geoms.get(key),c,v(0,y,0),1,1,1);
 }
 function band(g,c,y,r,w){
  const ring=new T.TorusGeometry(r,w,9,44);ring.rotateX(PI/2);
  put(g,ring,c,v(0,y,0),1,1,1);
 }
 function line(g,c,pts,w){
  const geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts),pts.length,w,7,false);
  put(g,geo,c,v(),1,1,1);
 }
 const headY=78;
 // Prolate icosahedron along a fivefold axis. The dual of the subdivided
 // triangular mesh gives pentagons at vertices and hexagons elsewhere.
 const top=v(0,headY+60,0),bottom=v(0,headY-60,0);
 const ring=(i,s)=>polar(43,i*tau/5+PI/2+(s<0?PI/5:0),headY+s*33.5);
 const sites=new Map();
 function face(A,B,C){
  const rows=[],N=4;
  for(let i=0;i<=N;i++){
   rows[i]=[];
   for(let j=0;j<=N-i;j++){
    const p=A.clone().multiplyScalar((N-i-j)/N).addScaledVector(B,i/N).addScaledVector(C,j/N);
    const key=p.toArray().map(x=>Math.round(x*100)).join(',');
    if(!sites.has(key))sites.set(key,{p,edges:[]});
    rows[i][j]=sites.get(key);
   }
  }
  function tri(a,b,c){
   const middle=a.p.clone().add(b.p).add(c.p).multiplyScalar(1/3);
   for(const site of [a,b,c])site.edges.push(middle);
  }
  for(let i=0;i<N;i++)for(let j=0;j<N-i;j++){
   tri(rows[i][j],rows[i+1][j],rows[i][j+1]);
   if(j<N-i-1)tri(rows[i+1][j],rows[i+1][j+1],rows[i][j+1]);
  }
 }
 for(let i=0;i<5;i++){
  const a=ring(i,1),b=ring(i+1,1),c=ring(i,-1),d=ring(i+1,-1);
  face(top,a,b);face(a,b,c);face(b,c,d);face(bottom,c,d);
 }
 const shell=new Map([[coat,[[],[]]],[capWindow,[[],[]]]]);
 function facet(g,a,b,c,tint){
  const [points,colors]=shell.get(g),color=new T.Color(tint);
  for(const pt of [a,b,c]){points.push(pt.x,pt.y,pt.z);colors.push(color.r,color.g,color.b)}
 }
 const center=v(0,headY,0),axisP=v(0,0,1);
 let tile=0;
 for(const {p,edges} of sites.values()){
  const n=p.clone().sub(center).multiply(v(1,.65,1)).normalize();
  const u=v().crossVectors(n,abs(n.z)>.9?up:axisP).normalize(),w=v().crossVectors(n,u);
  const angle=x=>Math.atan2(x.clone().sub(p).dot(w),x.clone().sub(p).dot(u));
  edges.sort((a,b)=>angle(a)-angle(b));
  const pent=edges.length===5;
  if(p.y===bottom.y)continue; // the lower vertex is the portal
  const g=p.z>.64*Math.hypot(p.x,p.z)&&abs(p.y-headY)<51?capWindow:coat;
  const tint=[0x9980cf,0x8e76c6,0xa58ada,0x977dca,0x9074c3][tile++%5];
  const peak=p.clone().addScaledVector(n,1.85);
  const outer=edges.map(e=>e.clone().lerp(p,.095).addScaledVector(n,.9));
  const inset=edges.map(e=>e.clone().lerp(center,.072));
  edges.forEach((a,i)=>{
   const j=(i+1)%edges.length,b=edges[j],c=outer[i],d=outer[j];
   facet(g,peak,c,d,tint);
   facet(g,c,a,b,0x7457ad);facet(g,b,d,c,0x795fb4);
   facet(g,inset[i],inset[j],p.clone().lerp(center,.072),0x58457e);
   facet(g,a,inset[i],inset[j],0xbca3e6);facet(g,a,inset[j],b,0xbca3e6);
   if(pent)bead(g,0xf1a643,peak.clone().lerp(c,.57).addScaledVector(n,1.15),2.15);
  });
  if(pent)bead(g,0xffd482,peak,1.8);
  else bead(g,0xb9a2e9,peak,1.35);
 }
 for(const [g,[p,c]] of shell){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
  geo.computeVertexNormals();g.add(new T.Mesh(geo,material(true)));
 }
 // A single, linear duplex in a loose coil. A continuous moving frame follows
 // the centreline to keep the two backbones distinct as the coil bends.
 const strand=[[],[]],steps=1200;
 function path(t){
  const a=t*tau*7.2+.2,y=40-80*t;
  const r=(24.5-12*Math.pow(abs(2*t-1),4))*(1+.08*sin(3*a));
  return v(r*cos(a),headY+y+2.7*sin(2*a+.5)+1.7*cos(a),r*sin(a));
 }
 for(let i=0;i<=steps;i++){
  const t=i/steps,p=path(t),tangent=path(t+.0001).sub(path(t-.0001)).normalize();
  const x=v().crossVectors(tangent,up).normalize(),y=v().crossVectors(tangent,x);
  const twist=35*tau*t,r=1.52;
  const off=x.multiplyScalar(r*cos(twist)).addScaledVector(y,r*sin(twist));
  const a=p.clone().add(off),b=p.clone().sub(off);
  strand[0].push(a);strand[1].push(b);
  if(i%6===0)rod(dna,0xffdb8d,a,b,.48);
 }
 line(dna,0xff9834,strand[0],1.02);line(dna,0xffcb54,strand[1],1.02);
 // Neck and portal.
 drum(collar,0x277f80,18.5,9,8.5,10.4,12);band(collar,0x6ad0b8,18,9.5,2.0);
 drum(collar,0x329c93,12.5,6,12,9,12);band(collar,0x76d9bf,11.4,12.3,1.7);
 drum(collar,0x286985,8.2,4.6,11.3,11.3,12);
 for(let i=0;i<6;i++){
  const a=tau*i/6+.25;
  const tip=polar(25,a,-16.7);
  rod(collar,0x409e95,polar(11,a,11),tip,.83);bead(collar,0x52b9a6,tip,1.25);
 }
 // Tail tube and the two parts of a cutaway sheath, 23 helical rows of six.
 const start=6,length=92.5,end=start-length,opening=1.12;
 drum(channel,0xe39442,(start+end)/2,length+2,4.55);
 for(let i=0;i<23;i++){
  const y=end+length*(i+.5)/23;
  for(let j=0;j<6;j++){
   const a=PI/2+j*tau/6-i*17.2*PI/180;
   const g=sin(a)>cos(opening)?tailWindow:sheath;
   const q=new T.Quaternion().setFromEuler(new T.Euler(.26,-a,0,'YXZ'));
   bead(g,(i+j)%2?0x4c9fcd:0x62b5dc,polar(9.2,a,y),3.3,2.22,4.75,q);
  }
 }
 drum(sheath,0x286e9c,(start+end)/2,length,8.65,8.65,25,tau-2*opening,opening);
 drum(tailWindow,0x286e9c,(start+end)/2,length,8.65,8.65,14,2*opening,-opening);
 for(const a of [PI/2-opening,PI/2+opening])rod(sheath,0x3a84ad,polar(7.8,a,end),polar(7.8,a,start),1.2);
 // Six wedges and folded short fibres underneath the baseplate. Six long
 // fibres extend from its periphery, each with two arms and a flexible knee.
 drum(plate,0x7556aa,-94,16,25.6,11.4,6);drum(plate,0x594389,-104,6,24.8,25.6,6);
 drum(plate,0x257b88,-109,5,9.2,11.5,12);
 drum(plate,0xf0a34e,-117.4,14,.55,4.2,8);
 const points=[];
 for(let i=0;i<6;i++){
  const a=i*tau/6+.30;
  const q=new T.Quaternion().setFromAxisAngle(up,-a);
  bead(plate,0x9974c6,polar(17,a,-98),10,7.3,10.8,q);
  bead(plate,0x5a4188,polar(23,a,-101),4.9);
  bead(plate,0x80d4c5,polar(20.7,a,-106.5),4.5);
  const sf=polar(22,a,-109.6),st=polar(14,a+.98,-110.8);
  rod(plate,0x229784,sf,st,2.1);bead(plate,0x56cbb2,st,2.7);
  const from=polar(24,a,-98),knee=polar(76,a,-48),tip=polar(117,a,-110);
  for(const [j,b,e] of [[0,from,knee],[1,knee,tip]]){
   rod(fibres,0x257999,b,e,j?1.75:2);
   for(const t of [.26,.50,.78]){
    const p=b.clone().lerp(e,t);bead(fibres,0x49a9c6,p,2.22);
   }
  }
  bead(fibres,0x3688ad,knee,3.43);bead(fibres,0x83cce0,knee.clone().add(v(0,1.5,0)),2.08);
  bead(fibres,0x21577a,tip,2.54);
  points.push({from,knee,tip,short:sf.clone().lerp(st,.5)});
 }
 for(const [g,group] of sets)for(const [geo,entries] of group){
  const m=new T.InstancedMesh(geo,material(),entries.length);
  entries.forEach(([matrix,col],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,col)});
  g.add(m);
 }
 const presets={
  all:[2,.17,7.53/275],head:[78,.105,7.1/124],
  tail:[-56,.13,7.27/150],under:[-99,-PI/2,7.03/236]
 };
 let focus='',windowOpen=false,seeThrough=false;
 function update(opts){
  const mode=opts.focus||'all';
  if(mode!==focus){
   focus=mode;
   const [mid,tilt,s]=presets[mode];
   body.rotation.set(tilt,0,0);
   body.scale.setScalar(s);
   body.position.copy(v(0,-mid,0).applyQuaternion(body.quaternion)).multiplyScalar(s);
  }
  const {cut,transparent}=opts;
  windowOpen=cut;seeThrough=transparent;
  capWindow.visible=tailWindow.visible=!cut;
  for(const g of [coat,capWindow,sheath,tailWindow]){
   const fade=transparent ? ((g===coat||g===sheath) ? .52 : .25) : 1;
   for(const m of g.children){
    const mat=m.material;
    if(mat.opacity===fade)continue;
    mat.opacity=fade;mat.transparent=fade<1;mat.depthWrite=fade===1;mat.needsUpdate=true;
   }
  }
 }
 // Labels are anchored to the specimen, including while it rotates. Sort each
 // margin by projected height, then separate nearby labels without spreading
 // the neck labels across the entire tail.
 function annotate(ctx,cam,W,H){
  const visibleFront=v(0,0,1).transformDirection(body.matrixWorld).z>.58;
  const inside=seeThrough||(windowOpen&&visibleFront);
  const narrow=W<530,sz=W<345?10.5:narrow?11.5:13;
  ctx.font='600 '+sz+'px system-ui,"Hiragino Kaku Gothic ProN",sans-serif';
  ctx.textBaseline='middle';ctx.textAlign='center';ctx.lineWidth=1.15;
  const lines=[[],[]];
  function pin(name,pt,left,dy,tint){
   const v2=pt.clone().applyMatrix4(body.matrixWorld).project(cam);
   const x=(1+v2.x)*W/2,y=(1-v2.y)*H/2;
   if(x<2||x>W-2||y<2||y>H-2)return;
   const w=ctx.measureText(name).width+(narrow?12:20);
   lines[left?0:1].push({x,y,ty:y+dy,w,name,tint});
  }
  const purple='#7655ac',gold='#bc6118',blue='#196993',mint='#247b71';
  if(focus==='head'||focus==='all'){
   pin('カプシド',v(-32,94,14),true,-18,purple);
   if(inside)pin('二本鎖DNA',path(.43),false,-4,gold);
   if(focus==='head')pin('頂点',ring(4,1),false,-38,gold);
  }
  if(focus==='all'||focus==='tail'){
   pin('頸部',v(9,12,3),false,-17,mint);
   pin('尾鞘',v(-10,-20,4),true,-16,blue);
   if(inside)pin('尾管',v(0,-39,4.55),false,-22,gold);
   pin('基盤',v(-16,-99,9),true,focus==='tail'?1:17,purple);
  }
  if(focus==='tail')pin('中央スパイク',v(0,-119,0),false,6,gold);
  if(focus==='under'){
   pin('短尾繊維',points[1].short,false,-32,mint);
   pin('中央スパイク',v(0,-124,0),true,-42,gold);
   pin('基盤',v(-17,-103,-14),true,48,purple);
  }
  if(focus!=='head')pin('長尾繊維',points[0].from.clone().lerp(points[0].knee,.79),false,focus==='under'?42:7,blue);
  const margin=narrow?6:17,h=narrow?23:28;
  for(const [i,col] of lines.entries()){
   col.sort((a,b)=>a.y-b.y);
   const bottom=H-(i||narrow?8:29)-h/2;
   let prev=margin-h/2-5;
   col.forEach((a,j)=>{
    const {x,y,name,tint,w}=a;
    const bx=i?W-margin-w:margin;
    const by=min(bottom-(col.length-j-1)*(h+5),max(prev+h+5,a.ty));
    prev=by;
    if(x>bx-3&&x<bx+w+3&&abs(y-by)<h*.6) return;
    const end=bx+(i?0:w);
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(end+(x-end)*.29,by);ctx.lineTo(end,by);
    ctx.strokeStyle=tint+'a8';ctx.stroke();
    ctx.beginPath();ctx.arc(x,y,narrow?2.45:3.3,0,tau);ctx.fillStyle=tint;ctx.fill();
    ctx.strokeStyle='white';ctx.stroke();
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(bx,by-h/2,w,h,6);else ctx.rect(bx,by-h/2,w,h);
    ctx.fillStyle='rgba(255,255,255,.97)';ctx.fill();ctx.strokeStyle=tint+'50';ctx.stroke();
    ctx.fillStyle=tint;ctx.fillText(name,bx+w/2,by+.5);
   });
  }
 }
 return {root,update,annotate};
};
