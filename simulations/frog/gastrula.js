// Xenopus, 64-cell cleavage through NF 12.5. The animal pole points up, dorsal is at −X.
// A shared meridional coordinate ties the moving lip, endodermal mass,
// mesodermal mantle, two cavity linings and arbitrary plane sections together.
function makeGastrula(){
 const T=THREE,V=T.Vector3,root=new T.Group(),pi=Math.PI,tau=2*pi,
   {sin,cos,abs,max,min,sqrt,hypot,acos,atan2,exp}=Math,
   mix=(a,b,p)=>a+(b-a)*p,sat=x=>max(0,min(x,1)),S=(lo,hi,v)=>{const p=sat((v-lo)/(hi-lo));return p*p*(3-2*p)},
   rand=i=>{const q=sin(i*123.17+51.421)*43678.98;return q-Math.floor(q)},
   col=n=>new T.Color(n),add=o=>{o.frustumCulled=false;root.add(o);return o},
   blue=col(0x58addd),red=col(0xe86f64),yellow=col(0xf4bb4a),cream=col(0xf5dfa0),pigment=col(0x4c352f),
   tan=col(0xbe7047),cortex=col(0xc59776),yolk=col(0xf5cd78),
   black=col(0x251b1a),c=new T.Color(),tmp=new T.Object3D();
 const skin=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.54}),
   cavity=new T.MeshStandardMaterial({color:0x407a83,side:T.DoubleSide,roughness:.79,emissive:0x102324}),
   invagination=new T.MeshStandardMaterial({color:0x633e68,side:T.DoubleSide,roughness:.74,emissive:0x180e19}),
   cellMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),
   nucleusMat=new T.MeshPhongMaterial({color:0x60394e,shininess:23});
 skin.userData.grain=true;skin.forceSinglePass=true;
 skin.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 fgPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n fgPoint=position;');
  s.fragmentShader='varying vec3 fgPoint;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n vec3 gq=floor(fgPoint*145.0); float gseed=fract(sin(dot(gq,vec3(41.16,87.1,251.9)))*2214.6); diffuseColor.rgb*=.86+.28*gseed;');
 };
 const nuclei=add(new T.InstancedMesh(new T.SphereGeometry(1,10,7),nucleusMat,2300));
 const put=(i,x,y,z,r)=>{tmp.position.set(x,y,z);tmp.scale.setScalar(r);tmp.updateMatrix();nuclei.setMatrixAt(i,tmp.matrix)};
 const envelope=add(new T.Mesh(new T.SphereGeometry(1.09,68,40),new T.MeshPhongMaterial({color:0xb5eeea,transparent:true,opacity:.105,depthWrite:false})));
 envelope.material.userData.softShell=true;envelope.renderOrder=6;
 const blast=add(new T.Mesh(new T.SphereGeometry(1,66,42),cavity));
 // At each point along the dorsal meridian the archenteron has an elliptical section.
 const nt=58,nr=40,channelGeo=new T.PlaneGeometry(1,1,nr,nt),tube=add(new T.Mesh(channelGeo,invagination));
 let time,p,early,mid,late,lip,lipReach,tip,bx,by,bw,bh,bd,fold,wave;
 const path=[];
 function state(t){
   time=t;p=S(7,7.88,t);early=S(8.13,9,t);mid=S(9,10,t);late=S(10,11,t);
   lip=1.14-.12*early-.56*mid-.327*late;
   lipReach=mix(-.06,1.35,S(8.38,9,t))+1.93*S(9,9.97,t);
   fold=S(8.45,9.08,t);tip=lip+fold*(.51+1.19*mid+1.22*late);
   bx=.028*early+.207*mid+.205*late;by=.31+.055*p-.013*mid-.118*late;
   bw=.22+.439*p-.056*early-.13*mid-.31*late;bh=.119+.275*p-.04*early-.07*mid-.183*late;bd=bw*.965;
   blast.position.set(bx,by,0);blast.scale.set(bw,bh,bd);
   wave=S(8.4,10.98,t);
   tube.visible=fold>.001;
   if(tube.visible){
    const a=channelGeo.attributes.position;
    for(let k=0;k<=nt;k++){
     let u=k/nt,theta=mix(lip,tip,u);tract(u);
     path[k]={x:-core*sin(theta),y:-core*cos(theta),a:amp,b:spread};
    }
    for(let k=0;k<=nt;k++){
     let f=path[k],l=path[max(0,k-1)],h=path[min(nt,k+1)],
       den=hypot(h.y-l.y,h.x-l.x),nx=(l.y-h.y)/den,ny=(h.x-l.x)/den;
     for(let j=0;j<=nr;j++){
      let v=j*tau/nr,r=f.a*cos(v);
      a.setXYZ(k*(nr+1)+j,f.x+r*nx,f.y+r*ny,f.b*sin(v));
     }
    }
    a.needsUpdate=true;channelGeo.computeVertexNormals();
   }
 }
 let core,amp,spread;
 function tract(u){
   const d=1-(1-u)**(5.3+2*mid),end=sqrt(max(0,1-S(.80,1,u)**1.86)),
    bulge=.42+.58*sin(u*2.27),gap=(.06+.089*mid+.095*late)*bulge*end*fold;
   core=mix(.936,.707-.106*mid-.155*late+.026*cos(u*5.9),d*fold);
   amp=mix(.050*fold,gap,S(0,.36,u));
   spread=mix(.092*fold,.156+.191*mid+.139*late,d)*end;
 }
 function age(angle){return fold*S(lipReach+.195,lipReach-.19,angle)}
 // A belt of deep marginal tissue turns inward progressively, first dorsally.
 function region(x,y,z,r){
   const theta=acos(max(-1,min(1,-y/r))),az=atan2(abs(z),-x),invol=age(az);
   const shift=S(8.35,10.92,time),k=mix(0,1,cos(az)*.5+.5);
   const lower=lip+.024,upper=mix(1.86,lower+.055,shift**.65);
   if(theta<lower)return 2;
   let crust=.264-.123*p-.037*shift;
   if(r>=1-crust&&theta>upper-.15*invol)return 0;
   const belt=upper+.09+.23*early+.57*mid+.40*late;
   const front=mix(belt,2.04+.91*mid+1.2*late,k*invol);
   if(r>1-crust-(.26-.104*p-.046*wave)&&theta<=front)return 1;
   if(r>=1-crust-.154*(1-shift)&&theta>front)return 0;
   if(r>.59+.22*S(8.9,9.55,time)&&theta>front)return 0;
   return 2;
 }
 function pigmentAt(theta,az){
   const a=age(az),w=theta-lip;
   const transition=1.47-.31*early-.66*mid-.344*late;
   const ink=S(transition-.15+.13*a,transition+.22-.16*a,theta);
   if(w<0&&a>.01)return min(ink,.28*(1-a));
   return ink;
 }
 // Dual of staggered spherical rows. The last vegetal rows broaden with yolk.
 function surface(bands){
   let rows=[],all=[],cells=[],idx=[];
   function node(u,phi){
    let n={u,phi,a:acos(max(-1,min(1,cos(phi)))),x:new V(),v:new V(),base:new V(-sin(u)*cos(phi),-cos(u),sin(u)*sin(phi))};
    all.push(n);return n;
   }
   for(let j=0;j<=bands;j++){
    let row=[],u=pi*(1-(1-j/bands)**1.12),N=max(1,Math.round(bands*(1.29+.88*S(.78,1.93,u))*sin(u)));
    for(let i=0;i<N;i++){
      let f=(i+.27*(1+j%2)+(rand(912*j+7*i)-.5)*.31)/N,
        q=node(u+(N>1?(rand(113*j+i)-.5)*.81/bands:0),tau*f);
      q.f=f;q.row=j;q.polygon=[];q.noise=rand(cells.length*.717);row.push(q);cells.push(q);
    }rows.push(row);
   }
   function tri(a,b,c){
    let v=a.base.clone().add(b.base).add(c.base).normalize(),n=node(acos(-v.y),atan2(v.z,-v.x));
    a.polygon.push(n);b.polygon.push(n);c.polygon.push(n);
   }
   for(let j=1;j<=bands;j++){
    let a=rows[j-1],b=rows[j],n=a.length,m=b.length,i=0,k=0;
    if(n===1){for(;k<m;k++)tri(a[0],b[k],b[(k+1)%m]);continue}
    if(m===1){for(;i<n;i++)tri(b[0],a[i],a[(i+1)%n]);continue}
    while(i<n||k<m){
     let x=i<n?a[i].f+a[(i+1)%n].f+(i===n-1?1:0):Infinity,
      y=k<m?b[k].f+b[(k+1)%m].f+(k===m-1?1:0):Infinity;
     if(x<y){tri(a[i%n],b[k%m],a[(i+1)%n]);i++}
     else{tri(b[k%m],b[(k+1)%m],a[i%n]);k++}
    }
   }
   let count=0;
   for(let a of cells){
    let c=new V(sin(a.phi),0,cos(a.phi)),d=new V().crossVectors(a.base,c),angle=b=>atan2(b.base.dot(d),b.base.dot(c));
    a.polygon.sort((x,y)=>angle(x)-angle(y));let n=a.polygon.length;
    for(let j=0;j<n;j++){
     let h=count+j+1,l=count+1+(j+1)%n;
     idx.push(count,h,l,h,h+n,l,l,h+n,l+n,h+n,h+2*n,l+n,l+n,h+2*n,l+2*n);
    }
    count+=1+3*n;
   }
   let geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(count*3),3),rgb=new T.BufferAttribute(new Float32Array(count*3),3);
   geo.setAttribute('position',pos);geo.setAttribute('color',rgb);geo.setIndex(idx);
   return {obj:add(new T.Mesh(geo,skin)),pos,rgb,all,cells,geo,bands};
 }
 const sheets={};let current=null;
 function outer(op){
  const n=time<7.12?8:time<7.31?12:time<7.52?17:time<7.74?23:31;
  if(current)current.obj.visible=false;
  current=sheets[n]||(sheets[n]=surface(n));current.obj.visible=true;
  let {all,cells,geo,pos,rgb}=current,j=0;
  for(let a of all){
   // Surface epiboly, stretching the animal cap towards the vegetal pole.
   let u=a.u,phi=a.phi;
   let theta=u-(1.14-lip)*(u<1.14?u/1.14:(pi-u)/(pi-1.14));
   let q=age(a.a)*exp(-(((theta-lip)/.066)**2)),r=1-.078*q;
   a.x.set(-sin(theta)*cos(phi),-cos(theta),sin(theta)*sin(phi));a.v.copy(a.x).multiplyScalar(r);
   a.theta=theta;a.groove=q;
  }
  for(let a of cells){
   const v=a.v,size=(1.04-.30*a.noise)/n;
   if(op.color){
    let m=region(v.x,v.y,v.z,v.length());c.copy([blue,red,yellow][m]);
   }else{
    c.copy(cream).lerp(pigment,pigmentAt(a.theta,a.a));
    if(a.theta<lip+.15&&a.theta>lip-.15)c.lerp(black,.72*a.groove);
   }
   c.multiplyScalar((.91+.22*a.noise)*(1-.51*a.groove));
   let r=size*(.19+.21*(1-p));
   pos.setXYZ(j,v.x+r*a.x.x,v.y+r*a.x.y,v.z+r*a.x.z);rgb.setXYZ(j++,c.r,c.g,c.b);
   for(let k=0;k<3;k++){
    let f=k===0?.67:k===1?.932:1,br=k===0?.97:k===1?.84:.49,d=k===0?r*.74:k===1?0:-r*.91;
    for(let b of a.polygon){
     pos.setXYZ(j,mix(v.x,b.v.x,f)+d*a.x.x,mix(v.y,b.v.y,f)+d*a.x.y,mix(v.z,b.v.z,f)+d*a.x.z);
     rgb.setXYZ(j++,c.r*br,c.g*br,c.b*br);
    }
   }
  }
  pos.needsUpdate=rgb.needsUpdate=true;geo.computeVertexNormals();
 }
 // The section is rebuilt from a clipped lattice in the observer's plane.
 // The same chamber coordinates produce both the
 // section boundaries and the three-dimensional walls visible behind them.
 const sectionGeo=new T.BufferGeometry(),cp=new T.BufferAttribute(new Float32Array(30000*3),3),
  cc=new T.BufferAttribute(new Float32Array(30000*3),3),ci=new T.BufferAttribute(new Uint16Array(30000*9),1);
 sectionGeo.setAttribute('position',cp);sectionGeo.setAttribute('color',cc);sectionGeo.setIndex(ci);
 const section=add(new T.Mesh(sectionGeo,cellMat)),e1=new V(),e2=new V(),center=new V();
 function value(x,y,z){
  let r=sqrt(x*x+y*y+z*z);
  let bl=(hypot((x-bx)/bw,(y-by)/bh,z/bd)-1)*bh;
  let lipDepth=0;
  if(fold>.001&&y<.04){
    let th=acos(max(-1,min(1,-y/(r||1)))),a=atan2(abs(z),-x);
    lipDepth=age(a)*.070*exp(-(((th-lip)/.067)**2));
  }
  let d=min(.996-r-lipDepth,bl);
  if(fold>.001&&x<.30&&abs(z)<.49){
   let q=1;
   for(let i=0;i<nt;i++){
    let f=path[i],dx=x-f.x,dy=y-f.y;
    if(abs(dx)>f.a+.05||abs(dy)>f.a+.05)continue;
    let v=(dx*dx+dy*dy)/(f.a*f.a)+(z*z)/(f.b*f.b);
    q=min(q,(sqrt(v)-.946+.27*S(.67,.93,i/nt))*f.a);
   }
   d=min(d,q);
  }
  return d;
 }
 const ring=[];
 let num=0,ind=0,nu=0;
 function sectionCell(corners,size,seed,op){
   let n=corners.length;ring.length=0;
   const start=corners.findIndex(q=>q.f<0);
   if(start<0){ring.push(...corners);emitCell(size,seed,op);return}
   for(let i=0;i<n;i++){
    let q=corners[(i+start)%n],r=corners[(i+start+1)%n];
    if(q.f>=0)ring.push(q);
    if((r.f>=0)!==(q.f>=0)){
     let t=q.f/(q.f-r.f);
     ring.push({x:mix(q.x,r.x,t),y:mix(q.y,r.y,t),z:mix(q.z,r.z,t)});
     if(r.f<0){emitCell(size,seed,op);ring.length=0}
    }
   }
 }
 function emitCell(size,seed,op){
   let n=ring.length;if(n<3)return;
   let x=0,y=0,z=0;
   for(let q of ring){x+=q.x;y+=q.y;z+=q.z}
   x/=n;y/=n;z/=n;
   const radius=hypot(x,y,z)||.001;
   const type=region(x,y,z,radius);
   c.copy((op.color?[blue,red,yellow]:[cortex,tan,yolk])[type]);
   if(!op.color&&radius>.911)c.lerp(pigment,.83*pigmentAt(acos(-y/radius),atan2(abs(z),-x)));
   const lum=.93+.145*seed+y*.066-x*.047;
   c.multiplyScalar(lum);
   const j=num;
   cp.setXYZ(num,x,y,z);cc.setXYZ(num++,c.r*1.14,c.g*1.14,c.b*1.14);
   for(let k=0;k<2;k++){
     const g=k?1:.77,shade=k?.55:1;
     for(let v of ring){
       cp.setXYZ(num,mix(x,v.x,g),mix(y,v.y,g),mix(z,v.z,g));
       cc.setXYZ(num++,c.r*shade,c.g*shade,c.b*shade);
     }
   }
   for(let k=0;k<n;k++){
    let o=j+1+k,q=j+1+(k+1)%n;
    ci.array[ind++]=j;ci.array[ind++]=o;ci.array[ind++]=q;
    ci.array[ind++]=o;ci.array[ind++]=o+n;ci.array[ind++]=q;
    ci.array[ind++]=q;ci.array[ind++]=o+n;ci.array[ind++]=q+n;
   }
   if(op.nuclei&&value(x,y,z)>.009)put(nu++,x,y,z,min(.033,.19*size));
 }
 function cross(op){
   const plane=op.plane,normal=plane.normal,offset=plane.constant;
   e1.crossVectors(normal,abs(normal.y)>.994?new V(0,0,1):new V(0,1,0)).normalize();
   e2.crossVectors(e1,normal).normalize();center.copy(normal).multiplyScalar(-offset);
   const radius=sqrt(max(.001,1-offset*offset)),bands=Math.round((5+9*p)*radius+1.4),
    dr=radius/bands;
   function point(rad,a){
    let u=rad*cos(a),v=rad*sin(a);
    let x=center.x+u*e1.x+v*e2.x,y=center.y+u*e1.y+v*e2.y,z=center.z+u*e1.z+v*e2.z;
    return {x,y,z,f:value(x,y,z)};
   }
   num=ind=0;
   let rows=[];
   for(let k=0;k<=bands;k++){
    let r=radius*(1-(1-k/bands)**1.27),count=k===0?1:max(6,Math.round(tau*r/dr*(.66+.48*S(.68,.94,r))));
    const row=[];
    for(let i=0;i<count;i++){
      let r0=r+(k&&k<bands?(rand(k*701+17*i)-.5)*.33*dr:0);
      let theta=tau*(i+.46*(k%2)+.21*rand(k*523+31*i))/count;
      let a=theta+.22*cos(theta)*r;
      row.push({u:r0*cos(a),v:r0*sin(a),a,poly:[],size:dr*(1-.21*sin(a)*r)});
    }
    rows.push(row);
   }
   const tri=(p,q,r)=>{
    let u=(p.u+q.u+r.u)/3,v=(p.v+q.v+r.v)/3,h=point(hypot(u,v),atan2(v,u));h.u=u;h.v=v;
    p.poly.push(h);q.poly.push(h);r.poly.push(h);
   };
   for(let k=1;k<=bands;k++){
    const a=rows[k-1],b=rows[k],n=a.length,m=b.length;
    if(n===1){for(let j=0;j<m;j++)tri(a[0],b[j],b[(j+1)%m]);continue}
    for(let i=0,j=0;i<n||j<m;){
     let x=i<n?a[i].a+a[(i+1)%n].a+(i===n-1?tau:0):Infinity,
      y=j<m?b[j].a+b[(j+1)%m].a+(j===m-1?tau:0):Infinity;
     if(x<y){tri(a[i%n],b[j%m],a[(i+1)%n]);i++}
     else{tri(b[j%m],b[(j+1)%m],a[i%n]);j++}
    }
   }
   let n=0;
   for(let k=0;k<rows.length;k++)for(let q of rows[k]){
    if(k===bands){
     const u=rows[k],i=u.indexOf(q),a=q.a;
     for(let h of [-1,1]){
      let b=u[(i+h+u.length)%u.length].a,ang=(a+b+(abs(b-a)>pi?tau:0))*.5;
      let v=point(radius*1.004,ang);v.u=radius*1.004*cos(ang);v.v=radius*1.004*sin(ang);q.poly.push(v);
     }
    }
    q.poly.sort((a,b)=>atan2(a.v-q.v,a.u-q.u)-atan2(b.v-q.v,b.u-q.u));
    sectionCell(q.poly,q.size,rand(++n),op);
   }
   cp.needsUpdate=cc.needsUpdate=ci.needsUpdate=true;sectionGeo.setDrawRange(0,ind);
 }
 let cached='',capkey='';
 function update(t,op,clock=0){
  t=min(11,max(7,t));
  const key=t+'-'+!!op.color,cut=op.mode==='cut',xray=op.mode==='xray',clip=cut?[op.plane]:null;
  if(key!==cached){state(t);outer(op);cached=key}
  for(let m of [skin,cavity,invagination,envelope.material])m.clippingPlanes=clip;
  const alpha=xray?.18:op.nuclei&&!cut?.49:1;
  if(skin.transparent!==(alpha<1)){skin.transparent=alpha<1;skin.needsUpdate=true}
  skin.opacity=alpha;skin.depthWrite=alpha===1;
  envelope.visible=!xray;envelope.material.opacity=.084;
  let id=key+'-'+op.mode+'-'+!!op.nuclei+(cut?'-'+op.plane.normal.toArray()+'-'+op.plane.constant:'');
  section.visible=cut;
  if(id!==capkey){
   nu=0;
   if(cut)cross(op);
   else if(op.nuclei)for(let a of current.cells){
     let scale=.966-.12*(1-p),q=a.v;
     put(nu++,q.x*scale,q.y*scale,q.z*scale,.019+.027*(1-p));
   }
   nuclei.visible=nu>0;nuclei.count=nu;nuclei.instanceMatrix.needsUpdate=true;capkey=id;
  }
  const labels=[];
  if(cut||xray){
   // Keep cavity leaders on visible intersections after moving the slice.
   const point=new V(),normal=op.plane?.normal;
   const visible=(x,y,z)=>{
    point.set(x,y,z);
    if(cut)op.plane.projectPoint(point,point);
    return value(point.x,point.y,point.z)<-.012;
   };
   if(t<10.85||!op.color){
    point.set(bx,by,0);
    if(cut){
     // Project the ellipsoid centre in unit-sphere coordinates.
     const n=new V(normal.x*bw,normal.y*bh,normal.z*bd),d=op.plane.distanceToPoint(point)/n.lengthSq();
     point.x-=d*n.x*bw;point.y-=d*n.y*bh;point.z-=d*n.z*bd;
    }
    if(!cut||hypot((point.x-bx)/bw,(point.y-by)/bh,point.z/bd)<.96)labels.push(['胞胚腔',...point.toArray()]);
   }
   if(t<9.47)labels.push(['卵黄に富む細胞',.29,-.56,-.02]);
   if(t<8.67)labels.push(['動物極側の細胞',-.33,.82,-.02]);
   if(t>=9.04)for(let j of [31,37,26,42,20,46,14]){
    let f=path[j];
    if(visible(f.x,f.y,0)&&hypot((point.x-bx)/bw,(point.y-by)/bh,point.z/bd)>1){
     labels.push(['原腸',...point.toArray()]);break;
    }
   }
   if(t>9.7&&op.color)labels.push(['中胚葉',-.824,.13,-.02]);
  }else if(t<8.7){
   labels.push(['動物極側の細胞',-.29,.64,.7],['植物極側の細胞',.365,-.658,.625]);
  }
  if(t>=8.67){
    labels.push([t<9.65?'原口背唇':'原口',-.944*sin(lip+.028),-.944*cos(lip+.028),0]);
    if(t>=9.66)labels.push(['卵黄栓',.013,-.987,0]);
  }
  if(cut)return labels.filter(([name,x,y,z])=>{
   if(name==='原腸'||name==='胞胚腔')return true;
   const d=op.plane.distanceToPoint(new V(x,y,z));
   if(name==='原口'||name==='原口背唇'||name==='卵黄栓')return abs(d)<.13;
   return abs(d)<.17;
  }).slice(0,5);
  return labels.slice(0,5);
 }
 return {root,update};
}
