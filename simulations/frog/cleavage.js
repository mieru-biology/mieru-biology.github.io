// A radial surface for each blastomere. A pair of caps covers one parent
// while the groove is shallow, then each cap folds back over its own contact face.
function makeCleavage(){
 const T=THREE, V=(...a)=>new T.Vector3(...a), PI=Math.PI,TAU=2*PI;
 const root=new T.Group(), cl=x=>Math.max(0,Math.min(1,x)),ease=x=>cl(x)**2*(3-2*cl(x)), mix=(a,b,p)=>a+(b-a)*p;
 const mat=(col,extra={})=>new T.MeshPhongMaterial({color:col,shininess:26,specular:0x333128,...extra});
 const add=(geo,m,par=root)=>{let o=new T.Mesh(geo,m);par.add(o);return o};
 const unit=new T.SphereGeometry(1,32,22);
 const ball=(radius,m,par=root)=>{let o=add(unit,m,par);o.scale.setScalar(radius);return o};
 const skinMat=()=>{let m=mat(0xffffff,{side:T.DoubleSide,vertexColors:true,shininess:19,specular:0x423529});
 m.userData.grain=true; m.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 bodyP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bodyP=position;');
   sh.fragmentShader='varying vec3 bodyP;\n'+`
   float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
   float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
   mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z);}
   `+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float g=vn(bodyP*8.5)*.18+vn(bodyP*52.)*.30+vn(bodyP*148.)*.35;
   diffuseColor.rgb*=.585+g;
   diffuseColor.rgb+=vec3(.115,.103,.09)*smoothstep(.71,.9,g);
   `).replace('#include <opaque_fragment>',`
   float rim=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
   outgoingLight+=vec3(.22,.15,.075)*rim*diffuseColor.rgb;
   #include <opaque_fragment>`);
 };return m};
 const shellM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{alpha:{value:1}},vertexShader:`
 varying vec3 vn;varying vec3 vp;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vn=normalMatrix*normal;vp=p.xyz;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 vn;varying vec3 vp;uniform float alpha;void main(){
 vec3 n=normalize(vn);float f=1.-abs(n.z);
 float shine=pow(max(0.,dot(n,normalize(vec3(-.5,.63,.42)))),44.);
 float shine2=pow(max(0.,dot(n,normalize(vec3(.42,-.39,.2)))),36.);
 vec3 col=mix(vec3(.55,.84,.91),vec3(.12,.42,.49),smoothstep(.8,1.,f));
 gl_FragColor=vec4(mix(col,vec3(1.),clamp(shine*3.+shine2*2.+smoothstep(.14,.94,n.y)*.65,0.,1.)),alpha*(.025+.48*pow(f,2.5)+.6*shine+.38*shine2));
 #include <colorspace_fragment>
 }`});shellM.userData.softShell=true;
 const shell=add(new T.SphereGeometry(1,100,72),shellM);shell.renderOrder=13;
 const layers=Array.from({length:7},()=>[]);
 function cell(k,r,y,a,s,kind,parent,weight=s){
  let c={p:V(Math.sin(a)*r,y,Math.cos(a)*r),s,kind,parent,w:weight,planes:[],a,id:layers[k].length};
  layers[k].push(c);return c;
 }
 // NF 1–6.5. Y points to the animal pole. The third furrow lies
 // above the equator, with the yolk-rich blastomeres below it.
 const egg=cell(0,0,0,0,1,0);
 for(let i of [-1,1]){
  let c=cell(1,.39,0,i*PI/2,1.14,0,egg);
  for(let j of [-1,1]){
   let a=i*PI/2+j*PI/4,four=cell(2,.51,0,a,1,0,c);
   let animal=cell(3,.50,.555,a,.82,1,four,.65),veg=cell(3,.50,-.164,a,.965,2,four,.746);
   for(let k of [-1,1]){
    let b=a+k*PI/8,an=cell(4,.53,.574,b,.792,1,animal,.65),ve=cell(4,.53,-.188,b,.934,2,veg,.746);
    let A=cell(5,.502,.732,b,.58,1,an,.45),B=cell(5,.502,.428,b,.559,1,an,.45);
    let C=cell(5,.502,-.012,b,.60,2,ve,.512),D=cell(5,.502,-.626,b,.672,2,ve,.512);
    // A representative, slightly staggered sixth division.
    for(let l of [-1,1]){
     cell(6,.406+l*.192,.777-l*.047,b,.421,1,A,.359);
     cell(6,.703,.427,b+l*PI/16,.441,1,B,.373);
     cell(6,.637,-.014,b+l*PI/16,.572,2,C,.435);
     cell(6,.423+l*.218,-.668+l*.066,b,.499,2,D,.421);
    }
   }
  }
 }
 // Weighted nearest-neighbour contacts keep unequal sisters separated.
 for(let layer of layers)for(let c of layer){
 let ps=layer.filter(v=>v!==c).map(v=>{
  let n=v.p.clone().sub(c.p),d=n.length();n.divideScalar(d);
  return {n,h:(d*d+c.w*c.w-v.w*v.w)/(2*d)-.00085,id:v.id}
 }).filter(pl=>pl.h<c.s*1.08).sort((a,b)=>a.h-b.h);
 c.planes=ps.slice(0,16);
 }
 // A rounded intersection of the envelope, local cell volume and cell-cell contacts.
 function radius(c,x,y,z,k){
 if(!k)return c.s;
 let p=c.p,b=p.x*x+p.y*y+p.z*z,R=1.008;
 let outer=Math.sqrt(b*b+R*R-p.lengthSq())-b;
 let sum=(1/outer)**14+(.977/c.s)**14;
 for(let {n,h} of c.planes){
 let v=n.x*x+n.y*y+n.z*z;if(v>0)sum+=(v/h)**14;
 }
 return sum**(-1/14);
 }
 function project(c,dir,k){return dir.clone().multiplyScalar(radius(c,dir.x,dir.y,dir.z,k)).add(c.p)}
 function grid(N,M){
 let geo=new T.BufferGeometry(),index=[];
 for(let b=0;b<M;b++)for(let a=0;a<N;a++){
 let i=b*N+a,j=b*N+(a+1)%N;index.push(i,i+N,j,j,i+N,j+N)}
 geo.setIndex(index);
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(N*(M+1)*3),3));
 geo.setAttribute('color',new T.BufferAttribute(new Float32Array(N*(M+1)*3),3));
 return geo;
 }
 function brightness(c,v,k){
 let d=Infinity,off=v.clone().sub(c.p);
 for(let pl of c.planes)d=Math.min(d,pl.h-pl.n.dot(off));
 return (.54+.46*ease(d/(c.s*.24)))*(.72+.28*ease((v.length()-.17)/.83));
 }
 const groups=[],dynamic=[],planes=[],nucl=[],rings=[];
 const nucmat=mat(0x99688d,{shininess:32,specular:0x775c6d}),dotmat=mat(0x643f62);
 const spindleM=new T.LineBasicMaterial({color:0xa77149,transparent:true,opacity:.67});
 const chromMat=mat(0x76345f);
 const ringM=mat(0xeb7341,{emissive:0x712513});
 const sectionMat=new T.MeshBasicMaterial({color:0x178981,side:T.DoubleSide,transparent:true,opacity:.18,depthWrite:false});
 const lineM=new T.LineBasicMaterial({color:0x117372,transparent:true,opacity:.82});

 function createLevel(k){
 const group=groups[k]=new T.Group();root.add(group);group.visible=false;
 const arr=dynamic[k]=[],nu=nucl[k]=[],plns=planes[k]=[],rgs=rings[k]=[];
 const N=[0,100,84,62,48,36,28][k],M=Math.floor(N*.53),lim=Math.floor(M*.78);
 for(let p of layers[k-1]){
 let pair=layers[k].filter(c=>c.parent===p),u=pair[0],v=pair[1];
 let axis=v?v.p.clone().sub(u.p).normalize():V(0,1,0);
 let b1=axis.clone().cross(Math.abs(axis.y)<.82?V(0,1,0):V(0,0,1)).normalize(),b2=axis.clone().cross(b1);
 let q=p.p.clone(),dist=v?u.p.distanceTo(v.p):0;
 if(v)q.addScaledVector(axis,(dist*dist+u.w*u.w-v.w*v.w)/(2*dist)-axis.dot(p.p.clone().sub(u.p)));
 // The intersection circle is not generally centred on the mother cell.
 function parentPoint(d){
 if(!v||p.p.distanceToSquared(q)<.00000001)return project(p,d,k-1);
 let lo=0,hi=p.s*2.2;
 for(let j=0;j<12;j++){
 let md=(lo+hi)*.5,z=q.clone().addScaledVector(d,md).sub(p.p),l=z.length();
 if(l<.0000001){lo=md;continue}z.divideScalar(l);
 if(l>radius(p,z.x,z.y,z.z,k-1))hi=md;else lo=md;
 }
 return q.clone().addScaledVector(d,lo);
 }
 if(v){
 let cont=Array.from({length:N},(_,i)=>parentPoint(b1.clone().multiplyScalar(Math.cos(TAU*i/N)).addScaledVector(b2,Math.sin(TAU*i/N))));
 let disk=new T.BufferGeometry().setFromPoints([q,...cont]);disk.setIndex(cont.flatMap((_,i)=>[0,i+1,(i+1)%N+1]));
 let pane=add(disk,sectionMat,group);pane.renderOrder=8;
 let loop=new T.LineLoop(new T.BufferGeometry().setFromPoints(cont),lineM);loop.renderOrder=9;group.add(loop);plns.push(pane,loop);
 let ring=add(new T.TorusGeometry(1,.023,6,N),ringM,group);
 ring.frustumCulled=false;ring.renderOrder=8;rgs.push({ring,p,q,cont,N,axis});
 }
 let n1=ball(1,nucmat,group),n2=ball(1,nucmat,group);
 for(let nn of [n1,n2]){let m=ball(.31,dotmat,nn);m.position.set(.24,.16,.52);nn.renderOrder=2}
 let sp=new T.Group();group.add(sp);sp.position.copy(q);sp.quaternion.setFromUnitVectors(V(1,0,0),axis);
 for(let j=0;j<8;j++){
 let a=j*TAU/8,dy=.23*Math.sin(a),dz=.23*Math.cos(a);
 let ln=new T.Line(new T.BufferGeometry().setFromPoints([V(-.67,0,0),V(-.34,dy*.76,dz*.76),V(0,dy,dz),V(.34,dy*.76,dz*.76),V(.67,0,0)]),spindleM);sp.add(ln);
 }
 let poles=[-1,1].map(f=>{
 let g=new T.Group();sp.add(g);
 for(let j=0;j<5;j++){let a=j*TAU/5;let ch=add(new T.CylinderGeometry(.022,.026,.148,6),chromMat,g);ch.position.set(0,.139*Math.sin(a),.139*Math.cos(a));ch.rotation.set(a+.35,0,f*(.48+.15*(j%2)));}
 return g});
 nu.push({n1,n2,p,u,v,sp,poles,q});
 for(let c of pair){
 let j=pair.indexOf(c),face=v?(j?1:-1):1;
 let geo=grid(N,M),m=skinMat(),mesh=add(geo,m,group);mesh.frustumCulled=false;
 let source=[],target=[],sh0=[],sh1=[],factors=[];
 for(let iy=0;iy<=M;iy++){
 let lat0=v?Math.min(1,iy/lim)*PI/2:iy*PI/M,lat1=iy*PI/M;
 for(let ix=0;ix<N;ix++){
 let a=ix*TAU/N*face,rad=b1.clone().multiplyScalar(Math.cos(a)).addScaledVector(b2,Math.sin(a));
 let dir=rad.clone().multiplyScalar(Math.sin(lat0)).addScaledVector(axis,Math.cos(lat0)*face);
 let from=parentPoint(dir);
 if(v&&iy>lim)from.lerp(q,(iy-lim)/(M-lim));
 let to=project(c,rad.clone().multiplyScalar(Math.sin(lat1)).addScaledVector(axis,Math.cos(lat1)*face),k);
 source.push(from.x,from.y,from.z);target.push(to.x,to.y,to.z);
 sh0.push(brightness(p,from,k-1));sh1.push(brightness(c,to,k));
 factors.push(.42*Math.sin(Math.PI*iy/M));
 }}
 arr.push({geo,mesh,m,c,p,start:new Float32Array(source),end:new Float32Array(target),sh0,sh1,factors});
 }}
 }
 // Pigment is concentrated in the animal cortex. The interior and
 // newly exposed cleavage membranes are lighter than the old surface.
 const dark=new T.Color(0x4c3428),light=new T.Color(0xf9e4a0),
       insideA=new T.Color(0xb7976d),insideV=new T.Color(0xf4d587);
 const mapColors=[null,new T.Color(0x58addd),new T.Color(0xf4bb4a)];
 function paint(a,i,x,y,z,shade,kind=0){
  let map=mapColors[kind];
  if(map){a[i]=map.r*shade;a[i+1]=map.g*shade;a[i+2]=map.b*shade;return}
  let wav=.018*Math.sin(8*x+3*y)*Math.cos(7*z-2*x)+.008*Math.cos(19*z-13*x);
  let pigment=ease((y+.182+wav)/.295),cortex=ease((x*x+y*y+z*z-.69)/.239);
  let yolk=ease((y+.45)*.97);
  a[i]=mix(mix(insideV.r,insideA.r,yolk),mix(light.r,dark.r,pigment),cortex)*shade;
  a[i+1]=mix(mix(insideV.g,insideA.g,yolk),mix(light.g,dark.g,pigment),cortex)*shade;
  a[i+2]=mix(mix(insideV.b,insideA.b,yolk),mix(light.b,dark.b,pigment),cortex)*shade;
 }
 const eggGeo=new T.SphereGeometry(egg.s,78,56);
 eggGeo.setAttribute('color',new T.BufferAttribute(new Float32Array(eggGeo.attributes.position.count*3).fill(1),3));
 const whole=add(eggGeo,skinMat());
 const ep=eggGeo.attributes.position.array;
 for(let i=0;i<ep.length;i+=3)paint(eggGeo.attributes.color.array,i,ep[i],ep[i+1],ep[i+2],1);
 const sperms=[];
 let spermM=mat(0x7467a1),tailM=new T.LineBasicMaterial({color:0x625584});
 for(let i=0;i<4;i++){
 let g=new T.Group();root.add(g);let head=ball(.045,spermM,g);head.scale.set(.058,.026,.026);
 let tail=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:30},()=>V())),tailM);g.add(tail);
 let a=[2.62,.35,1.01,2.13][i];g.rotation.z=a;
 sperms.push({g,tail,a});
 }
 const pn=[ball(.115,nucmat),ball(.09,nucmat)];
 // Fill the visible cell sections from the live mesh intersections. A
 // translucent section lets a selected nucleus remain visible behind it.
 const sectionGeo=new T.BufferGeometry(),buf=new Float32Array(12288);
 for(let key of ['position','color'])sectionGeo.setAttribute(key,new T.BufferAttribute(new Float32Array(12288*3),3));
 const faceMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 faceMat.userData.grain=true;
 faceMat.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 cutP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cutP=position;');
   sh.fragmentShader='varying vec3 cutP;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 q=floor(cutP*121.);
    float u=fract(sin(dot(q,vec3(12.99,78.23,39.13)))*4312.79);
    float y=1.-smoothstep(-.6,.42,cutP.y);
    diffuseColor.rgb*=1.+(u-.5)*(.17+.13*y);
    diffuseColor.rgb+=vec3(.16,.137,.074)*smoothstep(.94,1.,u)*y;
    `);
 };
 const caps=add(sectionGeo,faceMat);caps.renderOrder=5;caps.frustumCulled=false;
 let used=0;
 function addSection(g,plane,kind){
  let idx=g.index.array,raw=g.attributes.position.array,n=plane.normal;
  const pos=sectionGeo.attributes.position,colors=sectionGeo.attributes.color;
  let begin=used,sx=0,sy=0,sz=0,lo=5,hi=-5;
  for(let i=0,j=0;j<raw.length;++i,j+=3){
   let d=raw[j]*n.x+raw[j+1]*n.y+raw[j+2]*n.z+plane.constant;
   buf[i]=d;lo=Math.min(lo,d);hi=Math.max(hi,d);
  }
  if(lo>0||hi<0)return;
  function hit(i,j){
   let w=buf[i]/(buf[i]-buf[j]);
   let x=mix(raw[3*i],raw[3*j],w),y=mix(raw[3*i+1],raw[3*j+1],w),z=mix(raw[3*i+2],raw[3*j+2],w);
   pos.setXYZ(used++,x,y,z);sx+=x;sy+=y;sz+=z;
  }
  for(let i=0;i<idx.length&&used<=pos.count-3;i+=3){
   let a=idx[i],b=idx[i+1],c=idx[i+2];
   let u=buf[a]>=0,v=buf[b]>=0,w=buf[c]>=0;
   if(u===v&&v===w)continue;
   if(u!==v)hit(a,b);
   if(v!==w)hit(b,c);
   if(w!==u)hit(c,a);
   used++;
  }
  if(used===begin)return;
  let count=(used-begin)*2/3;
  let cx=sx/count,cy=sy/count,cz=sz/count;
  for(let i=begin;i<used;i++){
   let rim=i%3!==2;
   if(!rim)pos.setXYZ(i,cx,cy,cz);
   let y=pos.getY(i),r=pos.getX(i)**2+y*y+pos.getZ(i)**2;
   let yolk=ease((.55-y)*.85),f=rim?.64:1.08;
   if(kind){let c=mapColors[kind];colors.setXYZ(i,c.r*f,c.g*f,c.b*f)}
   else {
    let pigment=ease((r-.80)/.20)*ease((y+.19)/.32);
    colors.setXYZ(i,f*mix(.54+.46*yolk,.069,pigment),f*mix(.37+.39*yolk,.043,pigment),f*mix(.205+.122*yolk,.028,pigment));
   }
  }
 }
 // Occlude light leaking through the gap where four or more gently
 // rounded blastomeres meet. Never occlude a section or a nuclear view.
 const contacts=add(eggGeo,new T.MeshBasicMaterial({vertexColors:true,color:0x938b84}));
 contacts.scale.setScalar(.835);
 const tintedContact=new T.SphereGeometry(.835,48,36);
 const tint=new T.BufferAttribute(new Float32Array(tintedContact.attributes.position.count*3),3);
 for(let i=0;i<tint.count;i++){
  let v=mapColors[tintedContact.attributes.position.getY(i)>.26?1:2];
  tint.setXYZ(i,v.r,v.g,v.b);
 }
 tintedContact.setAttribute('color',tint);
 const tintMesh=add(tintedContact,contacts.material);
 let last=-1;
 function update(t,o,clock){
 let k=Math.min(6,Math.max(1,Math.ceil(t-1.000001))),p=cl(t-k);
 if(!groups[k])createLevel(k);
 if(last!==k){if(last>0)groups[last].visible=false;groups[k].visible=true;last=k;}
 let eggtime=cl(t),fuse=ease((eggtime-.25)/.38);
 let xray=o.mode==='xray',cut=o.mode==='cut',nuc=o.nuclei||xray;
 let half=o.division&&t>=1,lighten=xray?.245:cut?1:nuc?.51:half?.73:1;
 let plane=cut?[o.plane]:null;
 for(let m of [dotmat,nucmat,spindleM,chromMat,ringM,sectionMat,lineM]){if(!!m.clippingPlanes!==cut)m.needsUpdate=true;m.clippingPlanes=plane}
 const stagger=(kind,y)=>{
  if(k<3)return (p-.19-.345*cl(.5-y*.5))/.414;
  if(k===6)return (p-(kind===1?.16:.325))/.57;
  return (p-.212-(kind===2?.04:0))/.652;
 };
 let stageProgress=kind=>ease(stagger(kind,0));
 shell.scale.setScalar(mix(1.063,1.105,fuse));shell.visible=true;shellM.uniforms.alpha.value=cut?.52:1;
 for(let {g,tail,a} of sperms){
 let main=g===sperms[0].g;g.visible=main?t<.345:t<.81;
 if(!g.visible)continue;
 let l=main?1.273-.382*ease(t/.36):1.327+.08*Math.sin(a*16+t*5)+ease((t-.24)/.53)*.38;
 g.position.set(l*Math.cos(a),l*Math.sin(a),main?.08:.18*Math.cos(a*8));
 g.scale.setScalar(main?1-ease((t-.266)/.08):1-ease((t-.52)/.29));
 let arr=tail.geometry.attributes.position;
 for(let i=0;i<30;i++)arr.setXYZ(i,i*.011,.035*Math.sin(17*i/30-clock*17)*i/30,.01*Math.sin(7*i/30-clock*12));
 arr.needsUpdate=true;
 }
 for(let [i,nn] of pn.entries()){
 nn.visible=t<1&&(i===0||t>.305);
 nn.position.set(i?-.79:.08,i?.466:.55,0).multiplyScalar(1-ease((t-.31)/.64));nn.scale.setScalar(i?.097*ease((t-.3)/.1):.139);
 }
 whole.visible=t<=1.19;
 if(whole.visible){
  let m=whole.material;
  let opacity=t<1&&!cut?Math.min(lighten,1-.55*ease((t-.28)/.15)*(1-ease((t-.79)/.21))):lighten;
  if(m.transparent!==(opacity<1)||!!m.clippingPlanes!==cut)m.needsUpdate=true;
  m.transparent=opacity<1;m.opacity=opacity;m.depthWrite=!m.transparent;m.clippingPlanes=plane;m.side=cut?T.DoubleSide:T.FrontSide;
 }
 for(let {m,geo,mesh,p:pa,c,start,end,sh0,sh1,factors} of dynamic[k]){
 mesh.visible=!whole.visible;
 let d=stageProgress(pa.kind),pos=geo.attributes.position,col=geo.attributes.color;
 let key=k<=2?p:d,kind=o.color&&k>=3?c.kind:0;
 if(mesh.userData.d!==key||mesh.userData.kind!==kind){
 for(let i=0,l=0;i<pos.count;i++,l+=3){
  let u=k<3?ease(stagger(pa.kind,start[l+1])):d;
  let a=u*(1+factors[i]*(1-u));
  let shade=mix(sh0[i],sh1[i],a);
  let x=mix(start[l],end[l],a),y=mix(start[l+1],end[l+1],a),z=mix(start[l+2],end[l+2],a);
  pos.array[l]=x;pos.array[l+1]=y;pos.array[l+2]=z;
  paint(col.array,l,x,y,z,shade,kind);
 }
 pos.needsUpdate=col.needsUpdate=true;geo.computeVertexNormals();
 // Until the first furrow reaches the vegetal hemisphere its surface
 // remains continuous. Preserve smooth normals below the advancing edge.
 if(k===1&&p<.84){
  let norm=geo.attributes.normal;
  for(let i=0,l=0;i<pos.count;i++,l+=3){
   let a=ease(stagger(0,start[l+1])/.26);
   if(a>=1)continue;
   let x=mix(start[l],norm.array[l],a),y=mix(start[l+1],norm.array[l+1],a),z=mix(start[l+2],norm.array[l+2],a);
   let n=Math.sqrt(x*x+y*y+z*z)||1;norm.setXYZ(i,x/n,y/n,z/n);
  }
  norm.needsUpdate=true;
 }
 mesh.userData.d=key;mesh.userData.kind=kind;
 }
 let opacity= t<1&&!cut?Math.min(lighten,1-.55*ease((t-.28)/.15)*(1-ease((t-.79)/.21))):lighten;
 if(m.transparent!==(opacity<1)||!!m.clippingPlanes!==cut)m.needsUpdate=true;
 m.transparent=opacity<1;m.opacity=opacity;m.depthWrite=!m.transparent;m.clippingPlanes=plane;m.side=cut?T.DoubleSide:T.FrontSide;
 }
 caps.visible=cut;
 const seam=!cut&&!xray&&!nuc&&!half&&t>1.99;
 contacts.visible=seam&&!o.color;tintMesh.visible=seam&&!!o.color;
 if(cut){
  used=0;faceMat.opacity=nuc?.47:half?.67:1;
  if(faceMat.transparent!==(faceMat.opacity<1))faceMat.needsUpdate=true;
  faceMat.transparent=faceMat.opacity<1;faceMat.depthWrite=!faceMat.transparent;
  if(whole.visible)addSection(eggGeo,o.plane,0);
  else for(let {geo,c} of dynamic[k])addSection(geo,o.plane,o.color&&k>=3?c.kind:0);
  sectionGeo.setDrawRange(0,used);sectionGeo.attributes.position.needsUpdate=sectionGeo.attributes.color.needsUpdate=true;
 }
 for(let pane of planes[k])pane.visible=half;
 for(let {ring,p:par,q,cont,N,axis} of rings[k]){
 ring.visible=half&&p>(k<3?.19:k===6?(par.kind===1?.16:.325):.212)&&p<(k<3?.92:k===6?(par.kind===1?.71:.88):.855);
 if(!ring.visible)continue;
 let pos=ring.geometry.attributes.position;
 for(let i=0;i<=N;i++){
   let a=cont[i%N],v=a.clone().sub(q),rad=v.clone().normalize();
   v.multiplyScalar(1-ease(stagger(par.kind,a.y))*.96).add(q);
   for(let j=0;j<=6;j++){
    let r=par.s*.015,c=r*Math.cos(j*TAU/6),s=r*Math.sin(j*TAU/6);
    pos.setXYZ(j*(N+1)+i,v.x+c*rad.x+s*axis.x,v.y+c*rad.y+s*axis.y,v.z+c*rad.z+s*axis.z);
   }
 }
 pos.needsUpdate=true;ring.geometry.computeVertexNormals();
 }
 for(let {n1,n2,p:pa,u,v,sp,poles,q} of nucl[k]){
 let d=stageProgress(pa.kind),r=cl((p-(k===6&&pa.kind===2?.147:0))/(k===6?.82:.91));
 let mitosis=v&&r>.13&&r<.8;
 n1.visible=nuc&&t>=1&&!mitosis;n2.visible=n1.visible&&!!v&&r>.6;
 sp.visible=nuc&&!!mitosis;
 let delta=ease((r-.29)/.49);sp.scale.setScalar(pa.s*.86);
 poles[0].position.x=-.04-.43*delta;poles[1].position.x=.04+.43*delta;
 let a=v?ease((r-.39)/.46):d;
 n1.position.copy(pa.p).lerp(u.p,a);n2.position.copy(pa.p).lerp(v?.p||u.p,a);
 n1.scale.setScalar(mix(pa.s,u.s,a)*.172);n2.scale.setScalar((v?.s||u.s)*.172);
 }
 let lab=[],f=Math.max(0,k-(p>=.65?0:1));
 let e=o.eye,top=e.y>.81,bottom=e.y<-.81;
 if(t<.945){
  if(t<.30)lab=[['精子',...sperms[0].g.position.toArray()],['卵',.60,-.42,.48]];
  else if(t>.36&&t<.89&&!cut)lab=[['前核',...pn[1].position.toArray()]];
 }else if(nuc&&t>=1&&p>.16&&p<.7){
  let best=nucl[k].filter(z=>z.sp.visible).sort((a,b)=>b.q.dot(e)-a.q.dot(e))[0];
  if(best)lab.push(['染色体',...best.q.toArray()]);
 }else if(f<3){
   let h=Math.hypot(e.x,e.z),dx=h>1e-5?e.x/h:0,dz=h>1e-5?e.z/h:1;
   let point=(v,w)=>[dx*v+dz*w,dz*v-dx*w];
   let [x,z]=point(.70,.34),[u,v]=point(.64,-.32);
   if(!bottom&&!o.axes)lab.push(['色素の多い側',x,.56,z]);
   if(!top&&!o.axes)lab.push(['卵黄の多い側',u,-.61,v]);
   if(nuc&&t>=1)lab.push(['核',...layers[f].slice().sort((a,b)=>b.p.dot(e)-a.p.dot(e))[0].p.toArray()]);
 }else{
   for(let id of [1,2]){
    if(!cut&&!xray&&((top&&id===2)||(bottom&&id===1)))continue;
    let cells=layers[f].filter(c=>c.kind===id);
    if(cut)cells=cells.filter(c=>o.plane.distanceToPoint(c.p)>-c.s*.35);
    let c=cells.sort((a,b)=>cut?Math.abs(o.plane.distanceToPoint(a.p))-Math.abs(o.plane.distanceToPoint(b.p)):b.p.dot(e)-a.p.dot(e))[0];
    if(c)lab.push([id===1?'小さな割球':'大きな割球',...c.p.toArray()]);
   }
 }
 return lab;
 }
 return {root,update,prepare:k=>{if(!groups[k])createLevel(k)}};
}
