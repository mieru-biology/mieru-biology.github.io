// A radial surface for each blastomere. A pair of caps covers one parent
// while the groove is shallow, then each cap folds back over its own contact face.
function makeCleavage(){
 const T=THREE, V=(...a)=>new T.Vector3(...a), PI=Math.PI,TAU=2*PI;
 const root=new T.Group(), cl=x=>Math.max(0,Math.min(1,x)),ease=x=>cl(x)**2*(3-2*cl(x)), mix=(a,b,p)=>a+(b-a)*p;
 const mat=(col,extra={})=>new T.MeshPhongMaterial({color:col,shininess:26,specular:0x333128,...extra});
 const add=(geo,m,par=root)=>{let o=new T.Mesh(geo,m);par.add(o);return o};
 const unit=new T.SphereGeometry(1,32,22);
 const ball=(radius,m,par=root)=>{let o=add(unit,m,par);o.scale.setScalar(radius);return o};
 const skinMat=()=>{let m=mat(0xffc273,{side:T.DoubleSide,vertexColors:true,shininess:19,specular:0x423529});
 m.userData.grain=true; m.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 bodyP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bodyP=position;');
   sh.fragmentShader='varying vec3 bodyP;\n'+`
   float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
   float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
   mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z);}
   `+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float g=vn(bodyP*8.5)*.18+vn(bodyP*52.)*.34+vn(bodyP*148.)*.42;
   diffuseColor.rgb*=.54+g;
   diffuseColor.rgb+=vec3(.32,.27,.15)*smoothstep(.71,.9,g);
   `).replace('#include <opaque_fragment>',`
   float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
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
 const egg=cell(0,0,0,0,.942,0);
 for(let i of [-1,1]){
 let c=cell(1,.445,0,i*PI/2,.83,0,egg);
 for(let j of [-1,1]){
 let a=i*PI/2+j*PI/4,four=cell(2,.563,0,a,.704,0,c);
 let animal=cell(3,.594,.415,a,.588,0,four),veg=cell(3,.594,-.415,a,.588,0,four);
 for(let k of [-1,1]){
 let b=a+k*PI/8,m=cell(4,.604,.427,b,.516,1,animal,.435);
 let a1=cell(5,.424,.705,b,.393,1,m,.345),a2=cell(5,.795,.228,b,.38,1,m,.345);
 for(let l of [-1,1]){
 cell(6,.45,.738,b+l*PI/16,.3,1,a1,.26);
 cell(6,.834,.244,b+l*PI/16,.297,1,a2,.26);}
 }
 let mac=cell(4,.62,-.279,a,.555,2,veg,.503),mic=cell(4,.26,-.817,a,.269,3,veg,.21);
 for(let k of [-1,1]){
 let b=a+k*PI/8,c5=cell(5,.75,-.292,b,.415,2,mac,.375);
 cell(6,.855,-.149,b,.304,2,c5,.292);cell(6,.717,-.511,b,.291,2,c5,.28);
 }
 let lg=cell(5,.445,-.73,a,.256,3,mic,.237),sm=cell(5,.15,-.916,a,.152,3,mic,.134);
 // Only the large daughters of the four micromeres enter the skeletogenic lineage.
 lg.skeletogenic=true;
 for(let k of [-1,1])cell(6,.473,-.757,a+k*PI/8,.202,3,lg,.183).skeletogenic=true;
 cell(6,.15,-.916,a,.152,3,sm,.134);
 }}
 // Weighted nearest-neighbour contacts keep unequal sisters separated.
 for(let layer of layers)for(let c of layer){
 let ps=layer.filter(v=>v!==c).map(v=>{
  let n=v.p.clone().sub(c.p),d=n.length();n.divideScalar(d);
  return {n,h:(d*d+c.w*c.w-v.w*v.w)/(2*d)-.0015,id:v.id}
 }).filter(pl=>pl.h<c.s*1.08).sort((a,b)=>a.h-b.h);
 c.planes=ps.slice(0,12);
 }
 // A rounded intersection of the envelope, local cell volume and cell-cell contacts.
 function radius(c,x,y,z,k){
 if(!k)return c.s;
 let p=c.p,b=p.x*x+p.y*y+p.z*z,R=k===1?1.066:k===2?1.058:1.043;
 let outer=Math.sqrt(b*b+R*R-p.lengthSq())-b;
 let sum=(1/outer)**8+(.977/c.s)**8;
 for(let {n,h} of c.planes){
 let v=n.x*x+n.y*y+n.z*z;if(v>0)sum+=(v/h)**8;
 }
 return sum**(-1/8);
 }
 function project(c,dir,k){return dir.clone().multiplyScalar(radius(c,dir.x,dir.y,dir.z,k)).add(c.p)}
 function grid(N,M,wrap=true){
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
 return (.58+.42*ease(d/(c.s*.38)))*(.72+.28*ease((v.length()-.17)/.83));
 }
 const groups=[],dynamic=[],planes=[],nucl=[],rings=[];
 const nucmat=mat(0x99688d,{shininess:32,specular:0x775c6d}),dotmat=mat(0x643f62);
 const spindleM=new T.LineBasicMaterial({color:0xa77149,transparent:true,opacity:.67});
 const chromMat=mat(0x76345f);
 const ringM=mat(0xeb7341,{emissive:0x712513});
 const sectionMat=new T.MeshBasicMaterial({color:0x178981,side:T.DoubleSide,transparent:true,opacity:.18,depthWrite:false});
 const lineM=new T.LineBasicMaterial({color:0x117372,transparent:true,opacity:.82});
 const fourthMaterials=[0x008d8c,0x783dbd].map(tint=>{
   const pane=sectionMat.clone(),edge=lineM.clone();
   pane.color.setHex(tint);pane.opacity=.36;
   edge.color.setHex(tint);edge.opacity=.99;
   return {pane,edge};
 });
 const guide={eggRadius:egg.s,markers:[]};
 const lightDir=V(-.28,.9,.2).normalize();
 function createLevel(k){
 const group=groups[k]=new T.Group();root.add(group);group.visible=false;
 const arr=dynamic[k]=[],nu=nucl[k]=[],plns=planes[k]=[],rgs=rings[k]=[];
 const N=[0,92,76,56,44,32,24][k],M=Math.floor(N*.53),lim=Math.floor(M*.78);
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
 for(let j=0;j<10;j++){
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
 let loop=new T.LineLoop(new T.BufferGeometry().setFromPoints(cont),lineM);loop.renderOrder=9;group.add(loop);plns.push({pane,loop,side:p.p.y<0?1:0});
 let ring=add(new T.TorusGeometry(1,.029,6,64),ringM,group);ring.quaternion.setFromUnitVectors(V(0,0,1),axis);ring.position.copy(q);ring.renderOrder=8;rgs.push({ring,p});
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
 const normalColors=[0xf2b563,0xefb15d,0xf2b365,0xefad59],mapColors=[0xeeba6d,0x62b0d7,0xf5bd4c,0xe96f68];
 const eggGeo=new T.SphereGeometry(egg.s,78,56);
 eggGeo.setAttribute('color',new T.BufferAttribute(new Float32Array(eggGeo.attributes.position.count*3).fill(1),3));
 const whole=add(eggGeo,skinMat());whole.material.color.setHex(0xf2b563);
 const sperms=[];
 let spermM=mat(0x817ca5),tailM=new T.LineBasicMaterial({color:0x817696});
 for(let i=0;i<4;i++){
 let g=new T.Group();root.add(g);let head=ball(.045,spermM,g);head.scale.set(.063,.037,.037);
 let tail=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:30},()=>V())),tailM);g.add(tail);
 let a=[2.72,.25,-.79,-2.23][i];g.rotation.z=a;
 sperms.push({g,tail,a});
 }
 const pn=[ball(.125,nucmat),ball(.106,nucmat)];
 let last=-1;
 function update(t,o,clock){
 const fourth=o.fourth&&t>=4&&t<=5;
 let k=fourth?4:Math.min(6,Math.max(1,Math.ceil(t-1.000001))),p=cl(t-k);
 guide.markers.length=0;
 if(!groups[k])createLevel(k);
 if(last!==k){if(last>0)groups[last].visible=false;groups[k].visible=true;last=k;}
 let eggtime=cl(t),fuse=ease((eggtime-.25)/.38);
 let xray=o.mode==='xray',cut=o.mode==='cut',nuc=o.nuclei||xray;
 let half=fourth||o.division&&t>=1,lighten=xray?.245:fourth?.57:cut?1:nuc?.51:half?.73:1;
 let plane=cut?[o.plane]:null;
 for(let m of [dotmat,nucmat,spindleM,chromMat,ringM,sectionMat,lineM]){if(!!m.clippingPlanes!==cut)m.needsUpdate=true;m.clippingPlanes=plane}
 if(fourth)for(let {pane,edge} of fourthMaterials)for(let m of [pane,edge]){
   if(!!m.clippingPlanes!==cut)m.needsUpdate=true;
   m.clippingPlanes=plane;
 }
 let stageProgress=kind=>k>=5&&kind===3?ease((p-.70)/.244):ease((p-(k>=5?.195:.24))/(k>=5?.4:.635));
 shell.scale.setScalar(mix(.948,1.13,fuse));shell.visible=t>.25;shellM.uniforms.alpha.value=fuse*(cut?.53:1);
 for(let {g,tail,a} of sperms){
 let main=g===sperms[0].g;g.visible=main?t<.345:t<.81;
 if(!g.visible)continue;
 let l=main?1.26-.41*ease(t/.36):1.27+.14*Math.sin(a*16+t*5)+ease((t-.24)/.53)*.38;
 g.position.set(l*Math.cos(a),l*Math.sin(a),main?.08:.18*Math.cos(a*8));
 g.scale.setScalar(main?1-ease((t-.266)/.08):1-ease((t-.52)/.29));
 let arr=tail.geometry.attributes.position;
 for(let i=0;i<30;i++)arr.setXYZ(i,i*.013,.034*Math.sin(17*i/30-clock*17)*i/30,.01*Math.sin(7*i/30-clock*12));
 arr.needsUpdate=true;
 }
 for(let [i,nn] of pn.entries()){
 nn.visible=t<1&&(i===0||t>.305);
 nn.position.set(i?-.806:.25,i?.36:.056,0).multiplyScalar(1-ease((t-.31)/.64));nn.scale.setScalar(i?.105*ease((t-.3)/.1):.157);
 }
 whole.visible=t<=1.246;
 if(whole.visible){
  let m=whole.material;
  let opacity=t<1?Math.min(lighten,.55+.45*ease((t-.81)/.19)):lighten;
  if(m.transparent!==(opacity<1)||!!m.clippingPlanes!==cut)m.needsUpdate=true;
  m.transparent=opacity<1;m.opacity=opacity;m.depthWrite=!m.transparent;m.clippingPlanes=plane;m.side=cut?T.DoubleSide:T.FrontSide;
 }
 for(let {m,geo,mesh,p:pa,c,start,end,sh0,sh1,factors} of dynamic[k]){
 mesh.visible=!whole.visible;
 let d=stageProgress(pa.kind),pos=geo.attributes.position,col=geo.attributes.color;
 if(mesh.userData.d!==d){
 for(let i=0,l=0;i<pos.count;i++,l+=3){
 let a=d*(1+factors[i]*(1-d));
 let shade=mix(sh0[i],sh1[i],a);
 for(let j=l;j<l+3;j++){pos.array[j]=mix(start[j],end[j],a);col.array[j]=shade}
 }
 pos.needsUpdate=col.needsUpdate=true;geo.computeVertexNormals();mesh.userData.d=d;
 }
 let colors=o.color?mapColors:normalColors;
 m.color.setHex(colors[pa.kind]).lerp(new T.Color(colors[c.kind]),d);
 if(o.color&&k===3)m.color.setHex(c.p.y>0?0x6dadd7:0xf6ab54);
 if(o.color&&k===4)m.color.setHex(pa.p.y>0?0x6dadd7:0xf6ab54).lerp(new T.Color(mapColors[c.kind]),d);
 if(!o.color)m.color.multiplyScalar(1+.026*mix(Math.cos(14*pa.id),Math.cos(14*c.id),d));
 if(o.focus==='lineage'&&c.kind===3){
   // The late fifth division separates the central small micromeres.
   const amount=k===4?ease((d-.55)/.4):c.skeletogenic?1:1-d;
   if(amount>0)m.color.lerp(new T.Color(0xe52c5c),.68*amount);
   if((k===4||c.skeletogenic)&&amount>0){
     const center=pa.p.clone().lerp(c.p,d),direction=center.clone().normalize();
     if(cut?o.plane.distanceToPoint(center)>=-.01:xray||direction.dot(o.eye)>.025){
       if(!cut)center.addScaledVector(direction,.24*mix(pa.s,c.s,d));
       guide.markers.push({center,amount});
     }
   }
 }
 let opacity= t<1?Math.min(lighten,.55+.45*ease((t-.81)/.19)):lighten;
 if(m.transparent!==(opacity<1)||!!m.clippingPlanes!==cut)m.needsUpdate=true;
 m.transparent=opacity<1;m.opacity=opacity;m.depthWrite=!m.transparent;m.clippingPlanes=plane;m.side=cut?T.DoubleSide:T.FrontSide;
 }
 for(let {pane,loop,side} of planes[k]){
   pane.visible=loop.visible=half;
   pane.material=fourth?fourthMaterials[side].pane:sectionMat;
   loop.material=fourth?fourthMaterials[side].edge:lineM;
 }
 for(let {ring,p:par} of rings[k]){
 let d=stageProgress(par.kind);ring.visible=half&&d>.035&&d<.965;
 ring.scale.setScalar(par.s*(1-d)*.79);
 }
 for(let {n1,n2,p:pa,u,v,sp,poles,q} of nucl[k]){
 let d=stageProgress(pa.kind),r=(k>=5&&pa.kind===3)?cl((p-.49)/.50):cl(p/(k>=5?.68:.91));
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
 if(t<.95){
 lab=t<.3?[['精子',...sperms[0].g.position.toArray()],['卵',.71,-.42,0]]:[['受精膜',-.707*shell.scale.x,.707*shell.scale.x,0],[t<.84?'前核':'核',...pn[1].position.toArray()]];
 if(t>=.3&&t<.325)lab.pop();
 }else if(f===4){
 for(let [i,txt] of ['中割球','大割球','小割球'].entries()){
 let a=layers[4].filter(c=>c.kind===i+1).sort((a,b)=>cut?Math.abs(o.plane.distanceToPoint(a.p))-Math.abs(o.plane.distanceToPoint(b.p)):b.p.dot(o.eye)-a.p.dot(o.eye))[0];
 if((cut&&o.plane.distanceToPoint(a.p)<-a.s*.54)||(!cut&&!xray&&Math.abs(o.eye.y)>.84&&a.p.y*o.eye.y<-.1))continue;
 lab.push([txt,...a.p.toArray()]);
 }
 }else if(t>=.95&&t<=7){
 let e=o.eye,up=V(0,1,0).addScaledVector(e,-e.y).normalize(),across=V().crossVectors(up,e).normalize();
 lab=[['受精膜',...across.multiplyScalar(-.84).addScaledVector(up,.753).toArray()]];
 if(f>=1){let a=layers[f].slice().sort((a,b)=>cut?Math.abs(o.plane.distanceToPoint(a.p))-Math.abs(o.plane.distanceToPoint(b.p)):b.p.dot(o.eye)-a.p.dot(o.eye))[0];if(nuc&&p>.16&&p<.69){
  let best=nucl[k].filter(z=>z.sp.visible).sort((a,b)=>b.q.dot(o.eye)-a.q.dot(o.eye))[0];
  if(best)lab.push(['染色体',...best.q.toArray()]);else lab.push(['割球',...a.p.toArray()]);
 }else lab.push([nuc?'核':'割球',...a.p.toArray()])}
 else if(nuc)lab.push([p>.16&&p<.69?'染色体':'核',0,0,0]);
 }
 if(t>=5.93&&!nuc&&guide.markers.length){
   const best=guide.markers.reduce((a,b)=>a.center.dot(o.eye)>b.center.dot(o.eye)?a:b);
   lab=lab.filter(([name])=>name!=='割球');
   lab.push(['骨格形成の系譜',...best.center.toArray()]);
 }
 return lab;
 }
 return {root,guide,update,prepare:k=>{if(!groups[k])createLevel(k)}};
}
