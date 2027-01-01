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
 // Paired roof and floor landmarks in a dorsal-up section. Transform them
 // once to the embryo frame. They describe a schematic late gastrula, not
 // measured trajectories. The blind end is shared by both walls.
 const A=57*pi/180,ca=cos(A),sa=sin(A);
 const back=(X,Y)=>[-X*ca-Y*sa,-X*sa+Y*ca];
 const walls=[[.862,-.354,.836,-.428],[.748,-.175,.636,-.256],[.735,.056,.531,-.111],[.692,.312,.418,.010],[.565,.506,.306,.095],[.379,.655,.181,.158],[.155,.732,.045,.196],[-.079,.711,-.106,.206],[-.27,.628,-.245,.19],[-.464,.495,-.387,.159],[-.59,.351,-.523,.132],[-.649,.232,-.617,.118],[-.664,.154,-.664,.154]].map(([x,y,a,b])=>[...back(x,y),...back(a,b)]);
 walls[0]=[-.175,-.92,-.097,-.933];
 function wallAt(u){
   const end=walls.length-1,i=min(end-1,Math.floor(end*u)),v=end*u-i;
   function knot(k,n){
     let a=walls[max(0,min(end,k))][n];const c=1-S(0,3,k);
     if(n%2===0)a+=c*(.133-lip);
     if(n===1)a+=c*(lip-.133)*.31;return a;
   }
   return walls[i].map((_,j)=>{
     const a=knot(i-1,j),b=knot(i,j),c=knot(i+1,j),d=knot(i+2,j);
     return b+.5*v*((c-a)+v*((2*a-5*b+4*c-d)+v*(3*(b-c)+d-a)));
   });
 }

 const path=[],roof=[],floor=[],profiles=new Map();
 const zAxis=new V(0,0,1);
 let drift=0;
 function toWorld([x,y,z]){return [x*cos(drift)-y*sin(drift),x*sin(drift)+y*cos(drift),z]}

 function state(t){
   time=t;p=S(7,7.88,t);early=S(8.13,9,t);mid=S(9,10,t);late=S(10,11,t);
   lip=1.14-.12*early-.56*mid-.327*late;
   lipReach=mix(-.06,1.35,S(8.38,9,t))+1.93*S(9,9.97,t);
   fold=S(8.45,9.08,t);tip=lip+fold*(.51+1.19*mid+1.22*late);
   // Offset the contracting ring toward the ventral side from mid-gastrula.
   // Coordinates are local to the ring. Keep the original poles fixed in the viewer.
   drift=.97*(.327+.02)*late;
   root.rotation.z=drift;
   bx=.028*early+.207*mid+.272*late;by=.31+.055*p-.013*mid-.216*late;
   bw=(.22+.439*p-.056*early-.13*mid-.31*late)*(1-.24*sin(pi*late));bh=.119+.275*p-.04*early-.07*mid-.183*late;bd=bw*.965;
   blast.position.set(bx,by,0);blast.scale.set(bw,bh,bd);
   wave=S(8.4,10.98,t);
   tube.visible=fold>.001;
   if(tube.visible){
    const a=channelGeo.attributes.position;
    for(let k=0;k<=nt;k++){
     let u=k/nt,theta=mix(lip,tip,u);tract(u);
     path[k]={x:-core*sin(theta),y:-core*cos(theta),a:amp,b:spread};
    }
    profiles.clear();
    const inflation=S(9.9,11,t);
    for(let k=0;k<=nt;k++){
     const f=path[k],l=path[max(0,k-1)],h=path[min(nt,k+1)],
       den=hypot(h.y-l.y,h.x-l.x)||1,nx=(l.y-h.y)/den,ny=(h.x-l.x)/den;
     const [rx,ry,fx,fy]=wallAt(k/nt);
     roof[k]=[mix(f.x+nx*f.a,rx,inflation),mix(f.y+ny*f.a,ry,inflation)];
     floor[k]=[mix(f.x-nx*f.a,fx,inflation),mix(f.y-ny*f.a,fy,inflation)];
    }
    for(let k=0;k<=nt;k++){
     const f=path[k],r=roof[k],d=floor[k];
     f.x=(r[0]+d[0])/2;f.y=(r[1]+d[1])/2;
     f.dx=(r[0]-d[0])/2;f.dy=(r[1]-d[1])/2;
     for(let j=0;j<=nr;j++){
      const v=j*tau/nr;
      a.setXYZ(k*(nr+1)+j,f.x+f.dx*cos(v),f.y+f.dy*cos(v),f.b*sin(v));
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
  const f=flowState();
  for(let a of all){
   // Surface epiboly, stretching the animal cap towards the vegetal pole.
   let u=a.u,phi=a.phi;
   const passed=mix(f.ventral,f.dorsal,.5+.5*cos(phi));
   const edge=marginEdge(passed);
   // The exposed portion of the marginal belt feeds into the groove.
   // Its leading edge sinks below the lip as the animal cap spreads.
   let theta;
   if(u<=1.14)theta=u*lip/1.14;
   else if(u<1.854){
     const s=(u-1.14)/.714;
     const remaining=max(.027,1-passed);
     theta=lip+(edge-lip)*(.04*s+.96*max(0,1-(1-s)/remaining));
   }else theta=pi-(pi-edge)*(pi-u)/(pi-1.854);
   let q=age(a.a)*exp(-(((theta-lip)/.066)**2)),r=1-.078*q;
   a.x.set(-sin(theta)*cos(phi),-cos(theta),sin(theta)*sin(phi));a.v.copy(a.x).multiplyScalar(r);
   a.theta=theta;a.groove=q;
  }
  for(let a of cells){
   const v=a.v,size=(1.04-.30*a.noise)/n;
   if(op.color){
    const m=time<7.74?region(v.x,v.y,v.z,v.length()):a.u<1.14?2:a.u<1.854?1:0;c.copy([blue,red,yellow][m]);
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
 // Section the same elliptical rings as the 3D wall. A changing lumen
 // width cannot be represented by a fixed-radius tube. Cache profiles at
 // subcell spacing for oblique cuts; the median slice uses the exact walls.
 function lumenDistance(x,y,z){
  const key=Math.round(abs(z)*500);
  let poly=profiles.get(key);
  if(!poly){
    const front=[],back=[],depth=key/500;
    for(const f of path){
      if(depth>f.b)continue;
      const u=f.b?sqrt(max(0,1-(depth/f.b)**2)):0;
      front.push([f.x+u*f.dx,f.y+u*f.dy]);
      back.push([f.x-u*f.dx,f.y-u*f.dy]);
    }
    poly=front.concat(back.reverse());profiles.set(key,poly);
  }
  let inside=false,dist=.04;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const a=poly[j],b=poly[i],dx=b[0]-a[0],dy=b[1]-a[1],px=x-a[0],py=y-a[1];
    if((a[1]>y)!==(b[1]>y)&&px<dx*py/dy)inside=!inside;
    const u=sat((px*dx+py*dy)/(dx*dx+dy*dy||1));
    dist=min(dist,(px-u*dx)**2+(py-u*dy)**2);
  }
  return (inside?-1:1)*sqrt(dist);
 }
 function value(x,y,z){
  let r=sqrt(x*x+y*y+z*z);
  let bl=(hypot((x-bx)/bw,(y-by)/bh,z/bd)-1)*bh;
  let lipDepth=0;
  if(fold>.001&&y<.04){
    let th=acos(max(-1,min(1,-y/(r||1)))),a=atan2(abs(z),-x);
    lipDepth=age(a)*.070*exp(-(((th-lip)/.067)**2));
  }
  let d=min(.996-r-lipDepth,bl);
  if(fold>.001&&x<.49&&abs(z)<.49)d=min(d,lumenDistance(x,y,z));
  return d;
 }
 // Material coordinates are assigned once. Each moving site carries its own
 // layer, shade and nucleus. A cut is the intersection of the 3D Voronoi
 // diagram with the actual clipping plane, including for oblique/deep cuts.
 const sites=[];
 function shell(layer,row,steps,longitude){
   for(let j=0;j<steps;j++){
     const count=2*Math.max(1,Math.round(longitude((j+.5)/steps)/2));
     for(let i=0;i<count;i++){
       const id=sites.length+1;
       const phi=tau*(i+.13*(j%2?1:-1)+.22*(rand(id+8)-.5))/count;
       const s=(j+.5+.42*(rand(id+.25)-.5))/steps;
       sites.push({id,layer,row,s,phi,cs:cos(phi),sn:sin(phi),noise:rand(id+36),
         jitter:.028*(rand(id+.81)-.5)});
     }
   }
 }
 for(let row=0;row<2;row++){
   shell(0,row,31,s=>76*sin(2.1*s));
   shell(1,row,22,s=>50-7*s);
 }
 // Deep cells of the blastocoel roof spread with the cap. Their radial
 // position follows the approaching front of the involuting mantle.
 shell(0,2,20,s=>53*sin(1.56*s));
 // Large vegetal cells and the deep endoderm. The surface of the yolk plug
 // contracts while the bulk of the tissue is displaced towards the animal pole.
 const spacing=.094;
 for(let k=-11;k<=11;k++)for(let j=-12;j<=9;j++)for(let i=-11;i<=11;i++){
   const id=10000+(k+11)*511+(j+12)*23+i+11;
   const x=spacing*(i+.46*(j&1)+.42*(rand(id+.3)-.5)),
         y=spacing*(.89*j+.38*(rand(id+.7)-.5)),
         z=spacing*(.91*k+.42*(rand(id+.1)-.5));
   const r=hypot(x,y,z),theta=acos(-y/(r||1));
   if(r>(theta<1.14?.997:.737))continue;
   sites.push({id,layer:2,r,theta,baseX:x,baseY:y,baseZ:z,noise:rand(id+3)});
 }
 // Follow a single dorsal marginal cell even during backwards scrubbing.
 const tracer=sites.filter(q=>q.layer===1&&!q.row&&q.cs>.99)
   .sort((a,b)=>abs(a.s-.51)-abs(b.s-.51))[0];
 // Centre this example on the initial median plane.
 tracer.cs=1;tracer.sn=0;
 let mark=null;
 const phase=(a,b,t)=>{const u=sat((t-a)/(b-a));return .68*u+.32*u*u*(3-2*u)};
 function flowState(){
   const a=phase(8.08,9,time),b=phase(9,10,time),d=phase(10,11,time);
   return {a,b,d,dorsal:.345*a+.445*b+.276*d,ventral:.035*a+.39*b+.641*d,
     long:2.03+.93*b+.235*d,short:1.59+.62*d};
 }
 function marginEdge(passed){
   return lip+.074+.64*max(0,1-passed)-.06*S(.9,1.065,passed);
 }
 function streamline(layer,s,row,cs,f){
   const dorsal=.5+.5*cs,
     passed=mix(f.ventral,f.dorsal,dorsal),
     length=mix(f.short,f.long,dorsal);
   if(layer===0){
     // Expansion of the animal cap towards the moving marginal zone.
     const edge=marginEdge(passed);
     const theta=pi-(pi-edge)*s*(row===2?.89:1);
     if(row===2)return [theta,0]; // roof radius also depends on azimuth
     const roof=S(1.78,2.25,theta)*(1-S(8.6,9.77,time));
     return [theta,.969-.062*row-(.012+.094*row)*roof];
   }
   if(layer===1){
     // Signed distance from the turn. Successive marginal cells approach
     // the lip, bend inwards, then extend back under the spreading cap.
     const u=s-passed,v=u*mix(length,.64,S(-.16,-.005,u));
     const bend=.094-.046*row;
     const turn=v/hypot(v,bend);
     const theta=lip+.17+.113*S(.045,-.09,u)+hypot(v,bend)-bend;
     const r=.878+.095*turn+row*(-.066*turn)-.008*(1-turn*turn);
     return [theta,r];
   }
 }
 function moveCells(f){
   const up=.078*f.a+.134*f.b+.107*f.d;
   for(const q of sites){
     if(q.layer<2){
       const {layer,row,s,cs,sn,jitter}=q;
       const [back,r0]=streamline(layer,s,row,1,f),[belly,r1]=streamline(layer,s,row,-1,f);
       let r=mix(r1,r0,.5+.5*cs)+jitter;
       if(row===2&&layer===0){
         const side=(cs+1)*.5;
         const leading=lip+.175+mix(f.ventral*f.short,f.dorsal*f.long,side);
         const thin=max(S(leading+.55,leading+.04,mix(belly,back,side)),S(9.71,10.85,time));
         r=mix(.763-.043*f.a-.018*f.b,.889,thin)+jitter;
       }
       // Tilt the whole latitude as dorsal and ventral involution diverge.
       // The advancing sheet then crosses the pole without collapsing there.
       let theta=(back+belly)*.5,tilt=(back-belly)*.5;
       if(layer===1){
         const rad=max(0,pi-theta),strain=S(9.8,10.99,time);
         theta=mix(theta,pi-sqrt(rad*rad+.234*rad+.0013),strain*S(1.3,2.35,theta));
       }
       const x=-r*sin(theta)*cs,y=-r*cos(theta);
       q.x=x*cos(tilt)+y*sin(tilt);q.y=y*cos(tilt)-x*sin(tilt);q.z=r*sin(theta)*sn;
       if(layer===1){
         const spread=S(9.95,10.9,time)*S(.55,.05,pi-theta);
         const z=q.z*(1+spread*2.25),length=hypot(q.x,q.y,z);
         q.x*=r/length;q.y*=r/length;q.z=z*r/length;
       }
     }else{
       const {baseX:x,baseY:y,baseZ:z,r,theta}=q;
       const free=1-S(.32,.755,r);
       const indent=S(.21,.45,y)*(1-S(9.66,10.73,time))*S(.39,.739,r);
       const chamber=1-.26*indent;
       const h=up*free;
       const plug=S(.65,.97,r)*S(1.2,.92,theta);
       const margin=S(.61,.88,r)*S(1.2,1.13,theta);
       const roll=margin*(1.14-lip);
       const contraction=1-roll*(.444+.264*S(.87,.34,theta));
       q.x=x*contraction*chamber+h*(.46+.2*y);
       q.z=z*contraction*chamber;
       q.y=y*chamber+h*(1-.26*y)+roll*(.10+.07*S(.4,1,theta))-.073*plug*S(.7,.25,lip)*S(.34,.04,theta);
       const swept=S(9.14,9.98,time)*S(.01,-.39,x)*S(.4,.17,y+.27*(1-late))*S(.22,.11,abs(z));
       const floorShift=S(9.95,10.99,time)*S(.57,.17,abs(z))*S(.53,.17,r);
       q.x+=.105*swept-.059*floorShift;
       q.y+=.036*floorShift;
     }
   }
 }
 const binSize=.12,gridSize=24,grid=Array.from({length:gridSize*gridSize},()=>[]);
 const neighbours=[0];
 for(let r=1;r<=2;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)
   if(max(abs(i),abs(j))===r)neighbours.push(i+j*gridSize);
 function livingSection(op,cells=null){
   const normal=op.plane.normal,offset=op.plane.constant,near=[];
   mark=null;
   for(const cell of grid)cell.length=0;
   for(const q of sites){
     const {x,y,z}=q;
     const dist=x*normal.x+y*normal.y+z*normal.z+offset;
     if(abs(dist)>.119)continue;
     q.u=x*e1.x+y*e1.y+z*e1.z;q.v=x*e2.x+y*e2.y+z*e2.z;
     q.d=dist*dist;
     q.bin=12+Math.floor(q.u/binSize)+gridSize*(12+Math.floor(q.v/binSize));
     grid[q.bin].push(q);near.push(q);
   }
   function vertex(u,v){
     const x=center.x+u*e1.x+v*e2.x,y=center.y+u*e1.y+v*e2.y,z=center.z+u*e1.z+v*e2.z;
     return {x,y,z,f:value(x,y,z)};
   }
   // Intersect half-planes of nearby sites. Squared distance to the cut is
   // the power correction: cells shrink continuously as they leave the slice.
   for(const q of near){
     const {u,v,bin}=q;
     let poly=[[-.14,-.14],[.14,-.14],[.14,.14],[-.14,.14]];
     for(const di of neighbours){
       for(const other of grid[bin+di]){
         if(other===q)continue;
         const x=other.u-u,y=other.v-v,l=x*x+y*y;
         const c=(l+other.d-q.d)*.5;
         if(c>.16*(abs(x)+abs(y)))continue;
         let a=poly[poly.length-1],fa=x*a[0]+y*a[1]-c;
         let keep=0;
         for(const b of poly)if(x*b[0]+y*b[1]<=c)keep++;
         if(keep===poly.length)continue;
         if(!keep){poly=[];break}
         const out=[];
         for(const b of poly){
           const fb=x*b[0]+y*b[1]-c;
           if((fa<=0)!==(fb<=0)){
             const k=fa/(fa-fb);
             out.push([mix(a[0],b[0],k),mix(a[1],b[1],k)]);
           }
           if(fb<=0)out.push(b);
           a=b;fa=fb;
         }
         poly=out;
       }
       if(!poly.length)break;
     }
     if(poly.length<3)continue;
     if(cells){
       cells.push({poly:poly.map(([a,b])=>[u+a,v+b]),layer:q.layer,noise:q.noise,x:q.x,y:q.y});
       if(q===tracer)mark=[q.x,q.y,0];
       continue;
     }
     const corners=poly.map(([a,b])=>vertex(u+a,v+b));
     const first=num;
     sectionCell(corners,q.layer===2?.093:.069,q.noise,op,q.layer);
     if(q===tracer&&num>first)mark=[q.x,q.y,q.z];
   }
 }

 const ring=[];
 let num=0,ind=0,nu=0;
 function sectionCell(corners,size,seed,op,layer){
   let n=corners.length;ring.length=0;
   const start=corners.findIndex(q=>q.f<0);
   if(start<0){ring.push(...corners);emitCell(size,seed,op,layer);return}
   for(let i=0;i<n;i++){
    let q=corners[(i+start)%n],r=corners[(i+start+1)%n];
    if(q.f>=0)ring.push(q);
    if((r.f>=0)!==(q.f>=0)){
     let t=q.f/(q.f-r.f);
     ring.push({x:mix(q.x,r.x,t),y:mix(q.y,r.y,t),z:mix(q.z,r.z,t)});
     if(r.f<0){emitCell(size,seed,op,layer);ring.length=0}
    }
   }
 }
 function emitCell(size,seed,op,layer){
   let n=ring.length;if(n<3)return;
   let x=0,y=0,z=0;
   for(let q of ring){x+=q.x;y+=q.y;z+=q.z}
   x/=n;y/=n;z/=n;
   const radius=hypot(x,y,z)||.001;
   const type=layer??region(x,y,z,radius);
   c.copy((op.color?[blue,red,yellow]:[cortex,tan,yolk])[type]);
   if(!op.color&&radius>.911)c.lerp(pigment,.83*pigmentAt(acos(-y/radius),atan2(abs(z),-x)));
   const lum=.89+.224*seed+y*.066-x*.047;
   c.multiplyScalar(lum);
   const j=num;
   cp.setXYZ(num,x,y,z);cc.setXYZ(num++,c.r*1.14,c.g*1.14,c.b*1.14);
   for(let k=0;k<2;k++){
     const g=k?1:.77,shade=k?.46:1;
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
   if(time>=7.74){
     moveCells(flowState());livingSection(op);
     cp.needsUpdate=cc.needsUpdate=ci.needsUpdate=true;sectionGeo.setDrawRange(0,ind);
     return;
   }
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
  // Three clips in world coordinates. Site and cavity calculations use
  // the corresponding local plane, including its unchanged signed offset.
  if(cut&&drift){
    const local=op.plane.clone();
    local.normal.applyAxisAngle(zAxis,-drift);
    op={...op,plane:local};
  }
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
   point.set(bx,by,0);
   if(cut){
     // Project the ellipsoid centre in unit-sphere coordinates.
     const n=new V(normal.x*bw,normal.y*bh,normal.z*bd),d=op.plane.distanceToPoint(point)/n.lengthSq();
     point.x-=d*n.x*bw;point.y-=d*n.y*bh;point.z-=d*n.z*bd;
   }
   if(!cut||hypot((point.x-bx)/bw,(point.y-by)/bh,point.z/bd)<.96)labels.push(['胞胚腔',...point.toArray()]);
   if(t<9.47)labels.push(['卵黄に富む細胞',.35,-.58,-.02]);
   if(t<8.67)labels.push(['動物極側の細胞',-.33,.82,-.02]);
   if(t>=9.04)for(let j of [31,37,26,42,20,46,14]){
    let f=path[j];
    if(visible(f.x,f.y,0)&&hypot((point.x-bx)/bw,(point.y-by)/bh,point.z/bd)>1){
     labels.push(['原腸',...point.toArray()]);break;
    }
   }
   if(t>9.53&&op.color){
     const a=min(1.84,streamline(1,.025,0,1,flowState())[0]-.74);
     labels.push(['中胚葉',-.811*sin(a),-.811*cos(a),0]);
   }
  }else if(t<8.7){
   labels.push(['動物極側の細胞',-.29,.64,.7],['植物極側の細胞',.365,-.658,.625]);
  }
  if(t>=8.67){
    labels.push([t<9.65?'原口背唇':'原口',-.946*sin(lip+.028),-.946*cos(lip+.028),0]);
    if(t>=9.66)labels.push(['卵黄栓',.013,-.987,0]);
  }
  const placed=cut?labels.filter(([name,x,y,z])=>{
   if(name==='原腸'||name==='胞胚腔')return true;
   const d=op.plane.distanceToPoint(new V(x,y,z));
   if(name==='原口'||name==='原口背唇'||name==='卵黄栓')return abs(d)<.13;
   return abs(d)<.17;
  }):labels;
  return placed.slice(0,5).map(([name,...p])=>[name,...toWorld(p)]);
 }
function guides(local=false){
   const f=flowState(),paths=[];
   // Arrows use the same meridian and moving lip as the sites. Positions
   // are in embryo coordinates: zoom, projection and reversal stay in sync.
   function arc(side,r,from,to,count=18){
     return Array.from({length:count+1},(_,i)=>{
       const a=mix(from,to,i/count);
       return [side*r*sin(a),-r*cos(a),0];
     });
   }
   const edge=marginEdge(f.ventral);
   if(time<10.97)paths.push(arc(1,.948,edge+1.06,edge+.66));
   let ventral=null;
   if(time>=9.78&&time<10.98){
     const grow=S(9.78,10.10,time),wane=1-S(10.63,10.99,time);
     const a=lip+.19-.055*S(10.22,10.62,time),edgeTurn=.084-.038*S(10.24,10.65,time),base=.879,reach=(.17+.194*grow)*(.73+.27*wane),span=.184-.118*S(10.13,10.61,time);
     ventral=arc(1,.944,a+span,a);
     for(let j=1;j<=22;j++){
       const v=pi*j/22,angle=a-edgeTurn*sin(v)+(.079+.068*S(10.18,10.82,time))*S(1.24,3.15,v),r=base+.065*cos(v);
       ventral.push([r*sin(angle),-r*cos(angle),0]);
     }
     ventral.push(...arc(1,.814,a+.079+.068*S(10.18,10.82,time),a+.079+.068*S(10.18,10.82,time)+reach,14).slice(1));
     ventral=ventral.slice(Math.floor(41*S(10.44,10.76,time)+4*S(10.78,10.99,time)));
     paths.push(ventral);
   }
   const advance=.09*f.a+.14*f.b+.11*f.d;
   const x=.022+.4*advance,y=-.54+.51*advance;
   if(time<10.78)paths.push([[x,y,0],[x+.029,y+.128,0],[x+.072,y+.248,0],[x+.135,y+.356,0]]);
   if(time<8.55){
     paths.push(arc(-1,.925,lip+.69,lip+.24));
   }else{
     const a=lip+.177,ring=arc(-1,.939,a+.04,a);
     for(let i=1;i<=18;i++){
       const b=pi*i/18,theta=a-.052*sin(b)+.1*S(.9,2.91,b),r=.88+.059*cos(b);
       ring.push([-r*sin(theta),-r*cos(theta),0]);
     }
     ring.push(...arc(-1,.821,a+.1,a+.25+.18*fold));
     if(time<10.72)paths.push(ring.slice(Math.floor(39*S(10.02,10.45,time))));
     const front=streamline(1,.022,0,1,f)[0];
     if(front>lip+1.41)paths.push(arc(-1,.804,front-.59,front-.083));
     if(time>=10.72)paths.push(arc(-1,.808,lip+.42,lip+.81));
   }
   if(time>=10.98){
     paths.length=0;
     paths.push(arc(-1,.814,1.01,1.53));
   }
   if(!local&&drift){
     for(const curve of paths)for(let i=0;i<curve.length;i++)curve[i]=toWorld(curve[i]);
   }
   return {paths,mark:!local&&mark?toWorld(mark):mark,lip,lipReach,fold,ventral,drift};

 }
 // The comparison uses the same sites, cavities and flow at two angles.
 // Supply the local, unrotated median slice for both views.
 function medianFrame(at){
   const t=min(11,max(10,at)),cells=[];
   cached=capkey='';
   state(t);moveCells(flowState());
   e1.set(1,0,0);e2.set(0,1,0);
   livingSection({plane:new T.Plane(zAxis,0)},cells);
   const a=atan2(-path[0].x,-path[0].y);
   const rim=v=>[-sin(v)*1.012,-cos(v)*1.012];
   return {cells,roof:[rim(a+.027),...roof],floor:[rim(a-.027),...floor],
      t,lip,bx,by,bw,bh,mark,guides:guides(true)};
 }
 // In the dorsal-up comparison the lip sits 1.116 rad from the
 // lower vertical. Orient the camera, leaving all cell paths in embryo space.
 function dorsalRoll(){
   if(!tube.visible)return 0;
   const rim=atan2(-path[0].x,-path[0].y)+.027+.026;
   return fold*max(0,1.116-rim+drift);
 }
 return {root,update,guides,medianFrame,dorsalRoll};
}
