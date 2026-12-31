/* Blastula and gastrula. The cell sheet folds through the blastopore;
   each polyhedral cell is closed on its apical, basal and lateral faces. */
function makeGastrula(){
 const T=THREE,root=new T.Group(),V=T.Vector3,PI=Math.PI,TAU=2*PI,
  mix=(a,b,t)=>a+(b-a)*t, sat=u=>Math.max(0,Math.min(1,u)), smooth=(a,b,x)=>{let u=sat((x-a)/(b-a));return u*u*(3-2*u)},
  rand=i=>{let z=Math.sin(i*123.137+5.2)*11451.783;return z-Math.floor(z)},
  add=o=>{root.add(o);o.frustumCulled=false;return o},
  RGB=c=>new T.Color(c),meso=RGB(0xe86f64),endo=RGB(0xf4bb4a),ecto=RGB(0x58addd),
  honey=RGB(0xeab468),arch=RGB(0xe69b4b),copper=RGB(0xba6842),
  tmp=new T.Object3D(),col=new T.Color(),ball=new T.SphereGeometry(1,12,8);
 const surface=new T.MeshStandardMaterial({roughness:.5,metalness:.012,side:T.DoubleSide,vertexColors:true}),
  gut=surface.clone(),nucleus=new T.MeshStandardMaterial({color:0x805c55,roughness:.42}),
  migrating=new T.MeshStandardMaterial({color:0xc57647,roughness:.46}),
  ciliaMat=new T.LineBasicMaterial({color:0x977955,transparent:true,opacity:.53,depthWrite:false}),
  filoMat=new T.LineBasicMaterial({color:0xb5694f,transparent:true,opacity:.86,depthWrite:false});
 // Fine cytoplasmic variation, stable as the observer turns the model.
 for(const mat of [surface,gut]){
   mat.forceSinglePass=true;
   mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 gLocal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n gLocal=position;');
    s.fragmentShader='varying vec3 gLocal;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n vec3 fq=gLocal*91.0;vec3 q=floor(fq); float r=fract(sin(dot(q,vec3(4.856,49.9,22.2)))*392.27); float seeds=1.-smoothstep(.18,.43,length(fract(fq)-.5));diffuseColor.rgb*=1.+(r-.50)*.125*seeds;');
   };
 }
 function instance(material,n){const o=add(new T.InstancedMesh(ball,material,n));o.instanceMatrix.setUsage(T.DynamicDrawUsage);return o}
 const nuclei=instance(nucleus,1200),pmcs=instance(migrating,42);
 function put(mesh,i,x,y,z,a,b,c,normal,roll=0){
   tmp.position.set(x,y,z);tmp.quaternion.setFromUnitVectors(up,normal);
   if(roll)tmp.rotateY(roll);
   tmp.scale.set(a,b,c);tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);
 }
 const up=new V(0,1,0);
 function hairs(n,m){
  let g=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(6*n),3);
  g.setAttribute('position',attr);let lines=add(new T.LineSegments(g,m));lines.renderOrder=4;
  let pos=0;
  return {reset:()=>pos=0,seg:(a,b)=>{attr.setXYZ(pos++,a.x,a.y,a.z);attr.setXYZ(pos++,b.x,b.y,b.z)},finish:()=>{attr.needsUpdate=true;g.setDrawRange(0,pos);lines.visible=!!pos}};
 }
 const cilia=hairs(6000,ciliaMat),filaments=hairs(900,filoMat);
 const env=add(new T.Mesh(new T.SphereGeometry(1.13,72,48),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{fade:{value:1}},clipping:true,
    vertexShader:`#include <clipping_planes_pars_vertex>
    varying float edge;
    void main(){
      vec4 mvPosition=modelViewMatrix*vec4(position,1.);
      edge=1.-abs(dot(normalize(normalMatrix*normal),normalize(-mvPosition.xyz)));
      gl_Position=projectionMatrix*mvPosition;
      #include <clipping_planes_vertex>
    }`,
    fragmentShader:`#include <clipping_planes_pars_fragment>
    varying float edge;
    uniform float fade;
    void main(){
      #include <clipping_planes_fragment>
      gl_FragColor=vec4(mix(vec3(.46,.79,.78),vec3(.1,.38,.44),pow(edge,5.)),fade*(.033+.35*pow(edge,3.)+.46*pow(edge,11.)));
      #include <colorspace_fragment>
    }`
 })));env.material.userData.softShell=true;env.renderOrder=5;
 // Triangulate staggered latitude rings. The dual of this mesh supplies shared
 // corners for the apical polygons. Corners stay attached as the sheet folds.
 function tessellate(bands){
  let rows=[],cells=[],all=[];
  function node(u,angle){
    let p=new V(Math.sin(PI*u)*Math.cos(angle),Math.cos(PI*u),Math.sin(PI*u)*Math.sin(angle));
    let item={u,c:Math.cos(angle),s:Math.sin(angle),p,v:new V(),n:new V(),corners:[]};
    all.push(item);return item;
  }
  for(let j=0;j<=bands;j++){
   let row=[],base=j/bands,n=bands===8?[1,5,8,10,12,10,8,5,1][j]:bands===25?[1,6,11,16,20,24,27,30,33,34,36,36,36,34,33,31,28,25,22,19,16,13,10,8,5,1][j]:Math.max(1,Math.round(1.52*bands*Math.sin(PI*base)));
   for(let i=0;i<n;i++){
    let f=(i+(j%2)*.5+(.5-rand(77*j+i))*.20)/n;
    let v=node(base+(n>1?(rand(29*j+37*i)-.5)*.205/bands:0),TAU*f);
    v.f=f;v.id=cells.length;v.row=j;v.r=rand(v.id+987);row.push(v);cells.push(v);
   }rows.push(row);
  }
  function triangle(a,b,c){
   let p=new V().copy(a.p).add(b.p).add(c.p).normalize(),z=node(Math.acos(p.y)/PI,Math.atan2(p.z,p.x));
   a.corners.push(z);b.corners.push(z);c.corners.push(z);
  }
  for(let j=0;j<bands;j++){
   let a=rows[j],b=rows[j+1],n=a.length,m=b.length;
   if(n===1){for(let i=0;i<m;i++)triangle(a[0],b[i],b[(i+1)%m]);continue}
   if(m===1){for(let i=0;i<n;i++)triangle(b[0],a[i],a[(i+1)%n]);continue}
   let i=0,k=0;
   while(i<n||k<m){
    let f=i<n?(a[i].f+a[(i+1)%n].f+(i+1===n?1:0))*.5:Infinity;
    let g=k<m?(b[k].f+b[(k+1)%m].f+(k+1===m?1:0))*.5:Infinity;
    if(f<g){triangle(a[i%n],a[(i+1)%n],b[k%m]);i++}
    else {triangle(b[k%m],b[(k+1)%m],a[i%n]);k++}
   }
  }
  // Eight bevel rings close each cell, so an arbitrary section plane shows
  // the thickness of the cellular wall, even at the invagination lip.
  let layers=[[.52,.974,1.03],[.82,.883,.986],[.958,.685,.894],[.996,.38,.76],[.998,-.34,.72],[.956,-.68,.83],[.82,-.9,.91],[.50,-.97,.94]];
  let vertex=0,idx=[[],[]];
  for(let c of cells){
    let a=new V(-c.s,0,c.c),b=new V().crossVectors(c.p,a),angle=k=>Math.atan2(k.p.dot(b),k.p.dot(a));
    c.corners.sort((p,q)=>angle(p)-angle(q));
    c.start=vertex;let m=c.corners.length,k=vertex+1+layers.length*m;
    let indices=idx[(bands===25 && c.row>=17)?1:0];
    for(let i=0;i<m;i++){
     let h=vertex+1+i,l=vertex+1+(i+1)%m;
     indices.push(vertex,h,l);
     for(let j=1;j<layers.length;j++){indices.push(h,h+m,l,h+m,l+m,l);h+=m;l+=m}
     indices.push(h,k,l);
    }
    vertex=k+1;
  }
  const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(vertex*3),3),rgb=new T.BufferAttribute(new Float32Array(vertex*3),3);
  geo.setAttribute('position',pos);geo.setAttribute('color',rgb);geo.setIndex(idx[0].concat(idx[1]));
  geo.addGroup(0,idx[0].length,0);if(idx[1].length)geo.addGroup(idx[0].length,idx[1].length,1);
  let obj=add(new T.Mesh(geo,[surface,gut]));
  return {obj,all,cells,layers,geo,pos,rgb,bands};
 }
 let meshes={},prev=null,last='',axis=new V(),basis=new V(),from=new V(),to=new V();
 // Radius, height, bend offset and tilt for the lower nine rings.
 const early=[[.51,-.79,0,0],[.399,-.815,0,0],[.316,-.807,0,0],[.26,-.766,0,0],[.214,-.685,0,0],[.206,-.58,0,0],[.201,-.48,0,0],[.172,-.392,0,0],[.108,-.337,0,0],[0,-.312,0,0]],
       late=[[.409,-.862,0,0],[.279,-.88,0,0],[.195,-.815,0,0],[.157,-.626,0,0],[.156,-.377,0,0],[.157,-.13,0,0],[.171,.105,.021,.28],[.174,.312,.137,.7],[.153,.473,.345,1.03],[0,.56,.55,1.2]];
 const pf=new Float64Array(4*503);
 function profile(t,h,first=0,last=500){
  let R=1-h,bend=smooth(9.15,10,t),elong=smooth(10,11,t),flat=smooth(8.0,8.95,t);
  for(let i=first;i<=last;i++){
   let u=i/500,theta=PI*u,r=R*Math.sin(theta),y=R*Math.cos(theta);
   y=mix(y,-.785+.025*(r*r-.17),flat*smooth(.715,.89,u));
   let x=0,a=0,y1,r1;
   if(i<=320){
    let v=u/.64;
    let th=theta+Math.pow(v,2)*(mix(2.569,2.699,elong)-PI*.64);
    r1=R*Math.sin(th);y1=R*Math.cos(th);
   }else{
    let k=Math.min(8,Math.floor(i/20)-16),f=(i-320)/20-k;
    let sample=j=>mix(mix(early[k][j],early[k+1][j],f),mix(late[k][j],late[k+1][j],f),elong);
    r1=sample(0);y1=sample(1);x=sample(2);a=sample(3);
   }
   let m=4*i;
   pf[m]=mix(r,r1,bend);pf[m+1]=mix(y,y1,bend);pf[m+2]=x;pf[m+3]=a;
  }
 }
 function deform(v){
   let j=Math.floor(v.u*500),w=v.u*500-j,b=4*j,d=4*Math.max(j-4,0),e=4*Math.min(j+4,500);
   let r=mix(pf[b],pf[b+4],w),y=mix(pf[b+1],pf[b+5],w),z=mix(pf[b+2],pf[b+6],w),a=mix(pf[b+3],pf[b+7],w);
   let sa=Math.sin(a),ca=Math.cos(a),dr=pf[e]-pf[d],da=pf[e+3]-pf[d+3],
       dy=(pf[e+1]-pf[d+1])*ca+(pf[e+2]-pf[d+2])*sa-r*v.s*da;
   if(v.u===0||v.u===1)dy=0;
   v.v.set(r*v.c,y-r*v.s*sa,z+r*v.s*ca);
   v.n.set(-dy*v.c,dr*ca+dy*v.s*sa,dr*sa-dy*v.s*ca).normalize();
 }
 // The sheet bends every frame. Accumulate triangle normals directly into
 // the shared Float32Array, avoiding per-triangle object churn on phones.
 function normals(geo){
   const a=geo.attributes.position.array,ix=geo.index.array;
   if(!geo.attributes.normal)geo.setAttribute('normal',new T.BufferAttribute(new Float32Array(a.length),3));
   const b=geo.attributes.normal.array;b.fill(0);
   for(let k=0;k<ix.length;k+=3){
     let i=ix[k]*3,j=ix[k+1]*3,l=ix[k+2]*3;
     let x=a[j]-a[i],y=a[j+1]-a[i+1],z=a[j+2]-a[i+2],u=a[l]-a[i],v=a[l+1]-a[i+1],w=a[l+2]-a[i+2];
     let nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
     b[i]+=nx;b[i+1]+=ny;b[i+2]+=nz;
     b[j]+=nx;b[j+1]+=ny;b[j+2]+=nz;
     b[l]+=nx;b[l+1]+=ny;b[l+2]+=nz;
   }
   for(let i=0;i<b.length;i+=3){
     const x=b[i],y=b[i+1],z=b[i+2],f=1/Math.sqrt(x*x+y*y+z*z+1e-24);
     b[i]*=f;b[i+1]*=f;b[i+2]*=f;
   }
   geo.attributes.normal.needsUpdate=true;
 }
 const guide=makeGastrulaGuide(deform);
 const pink=RGB(0xdf3162),muted=RGB(0x986653);
 function buildSheet(t,op,sheet,h){
  let {geo,all,cells,layers,pos,rgb,bands}=sheet;
  profile(t,h);for(let v of all)deform(v);
  let n=0,inset=smooth(7.03,7.76,t),
    rounding=1-.86*Math.max(...[7.22,7.45,7.69].map(v=>smooth(.075,0,Math.abs(t-v)))),
    division=smooth(8.1,9.15,t),growth=smooth(9.2,10.98,t);
  const thickness=u=>h*(1+smooth(.66,.84,u)*division*(.48-.58*growth));
  guide.prepare(t,thickness);
  for(let c of cells){
   let u=c.u,vege=smooth(.66,.84,u),thick=thickness(u),size=thick*(1+.145*(c.r-.5)*rounding);
   c.h=size;
   let end=u>.671-.020*growth,mes=u>.883+.066*growth;
   col.copy(op.color?(mes?meso:end?endo:ecto):(end?arch:honey));
   if(!op.color&&mes)col.lerp(copper,.47);
   if((op.focus==='lineage'||op.focus==='primary')&&u>.894&&t<8.95)col.lerp(pink,.9*(1-smooth(8.23,8.95,t)));
   col.multiplyScalar((.985+.27*(c.r-.5)*rounding)*(1-.08*vege));
   // The apical face of the folded wall receives less scattered light
   // deep inside the lumen. Keep the basal face distinct on cutaways.
   let shadeInside=.56*smooth(9.5,10.1,t)*smooth(.67,.81,u);
   let brightness=1+.07*rounding-shadeInside;
   let v=c.v,nrm=c.n;
   pos.setXYZ(n,v.x+size*nrm.x,v.y+size*nrm.y,v.z+size*nrm.z);
   rgb.setXYZ(n++,col.r*brightness,col.g*brightness,col.b*brightness);
   for(let layer of layers){
     let L=layer[0],height=layer[1],shade=1-(1-layer[2])*rounding-shadeInside*smooth(.32,.9,height);
     let d=thick*mix(Math.sign(height),height,rounding);
     if(Math.abs(height)>.85)d=mix(d,size*height,.65*rounding);
     let expansion=(1-inset)*.095*L;
     let factor=1-L;
     for(let k of c.corners){
       let x=v.x*factor+k.v.x*L,y=v.y*factor+k.v.y*L,z=v.z*factor+k.v.z*L;
       let dx=nrm.x*factor+k.n.x*L,dy=nrm.y*factor+k.n.y*L,dz=nrm.z*factor+k.n.z*L;
       let elev=d+expansion*(1-L)*2;
       pos.setXYZ(n,x+dx*elev,y+dy*elev,z+dz*elev);rgb.setXYZ(n++,col.r*shade,col.g*shade,col.b*shade);
     }
   }
   pos.setXYZ(n,v.x-size*nrm.x,v.y-size*nrm.y,v.z-size*nrm.z);rgb.setXYZ(n++,col.r*.96,col.g*.96,col.b*.96);
   let a=Math.min(.085,1.01/bands)*(1-.35*growth*vege)*(.35+.65*rounding);
   put(nuclei,c.id,v.x,v.y,v.z,a,.57*size,a,nrm);
  }
  pos.needsUpdate=rgb.needsUpdate=true;normals(geo);
 }
 function hairMotion(cells,t,clock,mode){
  let g=smooth(7.55,7.95,t),tuft=smooth(8.07,8.95,t);
  cilia.reset();
  if(g>0)for(let c of cells){
    let a=c.u<.065,inner=c.u>.68?1:0;
    let length=(.091+.047*c.r)*g*(a?1+.93*tuft:1-inner*.72*smooth(8,9.55,t));
    let speed=clock*8.7*(a?1-tuft:1),wave=speed+.22*c.id+2.8*c.s;
    basis.set(c.s,0,-c.c);from.copy(c.v).addScaledVector(c.n,c.h*.985);
    for(let j=1;j<=5;j++){
      let q=j*.2;
      to.copy(c.v).addScaledVector(c.n,c.h+q*length*(.89+.09*Math.sin(wave+q)));
      to.addScaledVector(basis,length*q*(.28+.32*Math.sin(wave-2.7*q)+.16*c.s)*(a?1-tuft*.7:1));
      cilia.seg(from,to);from.copy(to);
    }
  }
  cilia.finish();ciliaMat.opacity=mode==='xray'?.21:.52;
 }
 const coord=new V(),dest=new V();
 function mesenchyme(t,op,sheet,clock){
  let later=smooth(10,11,t),count=0;
  guide.primary.length=guide.secondary.length=guide.tips.length=0;
  let group='primary';
  const focus=op.focus==='lineage'?'primary':op.focus;
  const base=op.color?meso:copper;
  let primary=null,secondary=null;
  filaments.reset();
  let cell=(c,normal,a,b,d,r)=>{
   put(pmcs,count,c.x,c.y,c.z,a,b,d,normal,r);
   pmcs.setColorAt(count,!focus?base:group===focus?pink:muted);
   if(a>.018){
     const center=c.clone();
     center.axes=[(a+d)*.46,b*.87];
     guide[group].push(center);
   }
   put(nuclei,sheet.cells.length+count,c.x,c.y,c.z,a*.53,b*.60,d*.53,normal,r);count++;
  };
  function filament(p,q,wiggle,highlight=false){
    const path=highlight?[p.clone()]:null;
    from.copy(p);
    for(let j=1;j<=4;j++){
     to.lerpVectors(p,q,j/4);to.x+=wiggle*Math.sin(j*PI/4);to.y+=wiggle*.69*Math.sin(j*PI*.5);
     filaments.seg(from,to);from.copy(to);
     if(path)path.push(to.clone());
    }
    if(path)guide.tips.push(path);
  }
  function primaryAt(i,t,coord){
    const congregate=smooth(10,11,t);
    let r=rand(42+i),a=TAU*(i+.1*rand(i+4))/32,delay=.44*r,start=8.23+delay,progress=smooth(start,start+.46,t);
    let emergence=smooth(start,start+.25,t),towall=smooth(start+.29,9.72,t);
    let ang=a+.22*Math.sin(2*a)*Math.sin(PI*towall);
    const site=.104+.23*rand(i+811);
    // Start at the vegetal plate as it flattens, including the first cells
    // to leave it, instead of appearing above its inner surface.
    const baseY=mix(-Math.sqrt(.945*.945-site*site),-.785+.025*(site*site-.17),smooth(8,8.95,t));
    let x=Math.cos(ang),z=Math.sin(ang),rr=mix(site,.413+.073*r,progress),
       y=mix(baseY,-.538+.038*(r-.5),emergence);
    // Follow the basal surface to a ring, followed by two bilateral groups.
    let clustered=Math.sin(a*3+1.2)>.00?congregate*.76:0;
    let xa=mix(x*.655,Math.sign(x)*(.568+.15*r),clustered),za=mix(z*.655,.275+.39*(rand(i+333)-.5),clustered);
    let yt=-.484+.094*(r-.5)+.037*Math.cos(a*2.0)-.025*clustered;
    coord.set(mix(rr*x,xa,towall),mix(y,yt,towall),mix(rr*z,za,towall));
    return {progress,emergence,r,a};
  }
  if(op.motion&&guide.median&&t>=8&&t<9.45){
    for(let i of [10,23]){
      const path=[],start=8.23+.44*rand(42+i);
      const lo=Math.max(start,t-.49),hi=Math.min(9.72,Math.max(t,start+.22)+.31);
      for(let k=0;k<10;k++){
        const p=new V();primaryAt(i,mix(lo,hi,k/9),p);path.push(p);
      }
      guide.paths.push(path);
    }
  }
  for(let i=0;i<32;i++){
    const {progress,emergence,r,a}=primaryAt(i,t,coord);
    if(progress<.01)continue;
    axis.copy(coord).normalize();
    let s=(.044+.012*r)*Math.sqrt(emergence);
    cell(coord,axis,s*1.22,s*(1.57-.84*progress),s*.84,a+.33*i);
    if(!primary||i===9)primary=coord.toArray();
    for(let j=0;j<3;j++){
      let dir=TAU*j/3+.83*i+.17*Math.sin(clock*.7+i);
      let radius=.095+.060*r;
      dest.set(coord.x+radius*Math.cos(dir),coord.y+.064*Math.cos(1.3*i+j),coord.z+radius*Math.sin(dir));
      if(dest.length()>.892)dest.setLength(.89);
      filament(coord,dest,.013*Math.sin(i+j*2.4));
    }
  }
  group='secondary';
  let head=sheet.cells[sheet.cells.length-1].v;
  for(let j=0;j<10;j++){
    let a=j*TAU/10,r=rand(333+j),s=smooth(9.80+.24*r,10.36+.10*r,t);
    if(s<.001)continue;
    let release=smooth(10.63+r*.12,11.1,t);
    let x=Math.cos(a),z=Math.sin(a),theta=1.15*later;
    let height=.084*s+.021*r,rd=.12+.041*r;
    coord.set(x*rd,head.y+height*Math.cos(theta)-rd*z*Math.sin(theta),head.z+height*Math.sin(theta)+rd*z*Math.cos(theta));
    dest.set(.71*x,.32+.22*r,.52*z+.08);
    coord.lerp(dest,release*(j%3===0?.94:.26));
    axis.set(x,.65,z).normalize();
    cell(coord,axis,s*.037,s*.058,s*.041,a);
    if(!secondary||j===5)secondary=coord.toArray();
    let reach=smooth(10.0+.17*r,10.48+.20*r,t);
    for(let k=0;k<2;k++){
      dest.set(x*.78+(k-.5)*.22,.6+.33*r,z*.67+.43);
      dest.setLength(.887);
      dest.lerp(coord,1-(.16+.81*reach)*s);
      filament(coord,dest,(.025+.012*Math.sin(clock*3+j))*x,
        reach>.07&&k===1&&j%2===1&&(op.motion||focus==='secondary'));
    }
  }
  if(pmcs.instanceColor)pmcs.instanceColor.needsUpdate=true;
  if(!guide.primary.length&&focus==='primary'&&t<8.95){
    for(const c of sheet.cells)if(c.u>.894)guide.primary.push(c.v);
  }
  pmcs.count=count;pmcs.visible=count>0;pmcs.instanceMatrix.needsUpdate=true;
  nuclei.visible=!!op.nuclei;nuclei.count=sheet.cells.length+count;nuclei.instanceMatrix.needsUpdate=true;
  filaments.finish();
  return {primary,secondary,head};
 }

 function update(t,op,clock=0){
  t=Math.max(7,Math.min(11,t));
  const bands=t<7.22?8:t<7.45?11:t<7.69?16:25;
  let sheet=meshes[bands]||(meshes[bands]=tessellate(bands));
  if(prev!==sheet){if(prev)prev.obj.visible=false;sheet.obj.visible=true;prev=sheet}
  let h=.055+.184*(1-smooth(7,7.95,t));
  let key=t+'-'+!!op.color+'-'+op.focus;
  if(key!==last){buildSheet(t,op,sheet,h);last=key}
  env.visible=t<7.98;env.material.uniforms.fade.value=1-smooth(7.75,7.98,t);
  let xray=op.mode==='xray',cut=op.mode==='cut',clip=cut?[op.plane]:null,alpha=op.nuclei?.56:1;
  for(let m of [surface,gut,nucleus,migrating,ciliaMat,filoMat,env.material]){
    m.clippingPlanes=clip;
    let a=m===surface?(xray?.095:alpha):m===gut?(xray?mix(.095,.82,smooth(9.2,9.94,t)):alpha):m===migrating?(op.nuclei?.63:1):m===nucleus?(xray?.30:1):null;
    if(a!==null){
      if(m.transparent!==(a<1)){m.transparent=a<1;m.needsUpdate=true}
      m.opacity=a;
      m.depthWrite=!xray||m===gut&&t>9.77||m===migrating;
    }
    if(m===surface||m===gut){
      let face=xray||!cut?T.FrontSide:T.DoubleSide;
      if(m.side!==face){m.side=face;m.needsUpdate=true}
    }
  }
  migrating.color.setHex(0xffffff);
  filoMat.color.copy(op.color?meso:copper);
  ciliaMat.color.set(op.color?0x397e9e:0x816140);
  hairMotion(sheet.cells,t,clock,op.mode);
  guide.median=cut&&op.eye.x>.9999&&Math.abs(op.plane.constant)<.001;
  guide.paths.length=0;guide.mark=null;
  if(op.motion&&guide.median&&t>=7.78){
    // This cell stays in the folding sheet. Pick its stable mesh id once.
    if(!sheet.traced)sheet.traced=sheet.cells.filter(c=>c.row===20&&c.c<=0).sort((a,b)=>a.s-b.s)[0];
    guide.mark=sheet.traced.v;
    if(t>=9.28){
      // Sample the actual movement of the same two rings around this time.
      const paths=[[],[]],lo=Math.min(10.58,Math.max(9.15,t-.26)),hi=Math.min(11,Math.max(9.75,t+.30));
      for(let i=0;i<=8;i++){
        profile(mix(lo,hi,i/8),h,356,424);
        for(let j=0;j<2;j++){
          const point={u:j?.72:.84,c:0,s:j?-1:1,v:new V(),n:new V()};
          deform(point);paths[j].push(point.v);
        }
      }
      profile(t,h,356,424);guide.paths.push(...paths);
    }
  }
  let {primary,secondary,head}=mesenchyme(t,op,sheet,clock);
  let labels=[],open=cut||xray;
  if(t<7.80)labels.push(['受精膜',.675,.906,0]);
  if(t<7.50)labels.push(['割球',-.61,.46,.60]);
  else if(t<8.64)labels.push(['胞胚の細胞',-.60,.556,.55]);
  if(t>7.73&&t<9.65)labels.push(['繊毛',.29,1.04,.16]);
  if(cut)guide.section(op);
  const blast=cut?guide.blast?.label:[0,.22,-.39];
  if(open&&t>7.15&&blast)labels.push(['胞胚腔',...blast]);
  if(t>8.3&&t<9.55)labels.push(['植物板',0,-.856,.14]);
  const visible=p=>!cut||op.plane.distanceToPoint(p)>0;
  const target=(name,p,list)=>{
    if(p&&(!cut||visible(new V(...p))))labels.push([name,...p]);
    else {const q=list.find(visible);if(q)labels.push([name,...q.toArray()])}
  };
  if(open&&t>8.57)target('一次間充織細胞',primary,guide.primary);
  if(t>=9.56){
    labels.push(['原口',0,guide.mouth.y,0]);
    if(open&&cut&&op.cavities){
      if(guide.gut?.label)labels.push(['原腸腔',...guide.gut.label]);
    }else if(open)labels.push(['原腸',0,mix(-.82,head.y,.60),head.z*.15]);
    if(open&&secondary&&(t>=10.68||op.focus==='secondary'))target('二次間充織細胞',secondary,guide.secondary);
    if(!open)labels.push(['胚の表面',-.6,.63,.44]);
  }
  return labels;
 }
 return {root,update,guide};
}
