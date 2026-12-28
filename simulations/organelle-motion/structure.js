// Untimed, rotatable cutaways. Build each model only when opened.
(()=>{
'use strict';
// Two intertwined closed strands. The number of turns is illustrative.
function pairedLoop(loop,turns,anchor,make){
 const T=THREE,steps=16*turns,axis=new T.CatmullRomCurve3(loop,true);
 const basis=axis.computeFrenetFrames(steps,true);
 let site;
 const strands=[-1,1].map(sign=>{
  const path=Array.from({length:steps},(_,i)=>{
   const h=2*Math.PI*turns*i/steps;
   return axis.getPointAt(i/steps).addScaledVector(basis.normals[i],sign*.037*Math.cos(h)).addScaledVector(basis.binormals[i],sign*.037*Math.sin(h))
  });
  if(sign===1)site=path[anchor];
  return make(new T.TubeGeometry(new T.CatmullRomCurve3(path,true),steps,.026,6,true),sign<0?0x72269a:0x994abc)
 });
 return {strands,site}
}

// The inner membrane and its lamellar cristae are one continuous surface.
// Both cut rims are true sections of the closed, three-dimensional shells.
function buildMitoStill(root){
 const T=THREE,{sin,cos,sqrt,PI,max,min}=Math;
 const model=new T.Group();root.add(model);model.rotation.set(.115,-.135,.004);
 const V=(...v)=>new T.Vector3(...v),add=(geo,mat)=>{
  const m=new T.Mesh(geo,mat);model.add(m);return m
 };
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.48,side:T.DoubleSide});
 const colors={outer:'#cb563a',inner:'#ec9235',space:'#91362b',matrix:'#f9c789',fold:'#ef9635',dna:'#8340a3',ribo:'#864136'};
 const fronts=[],rims=[],walls=[];
 const axis=x=>.21*sin(.9*x+.5)+.014*x;
 const scale=x=>sqrt(max(0,1-x*x))*(1+.45*x*x);
 const smooth=v=>{v=max(0,min(1,v));return v*v*(3-2*v)};
 // Each row specifies the mouth, side, penetration, lean and bend of one fold.
 const folds=[[-3.85,1,1.19,.17,-.08],[-2.88,-1,1.40,-.11,-.13],[-1.92,1,1.29,.18,.14],[-.93,-1,1.15,-.18,.09],
  [.88,1,1.31,-.16,.12],[1.96,-1,1.53,-.18,-.11],[2.91,1,1.28,.18,.10],[3.91,-1,1.18,-.17,-.07]];
 function shell(inside){
  const a=inside?5.01:5.55,b=inside?1.66:2.12,d=inside?1.58:2.04,cut=inside?.11:.4;
  const shape=[];
  for(const sign of [1,-1]){
   let x=-a;
   const arc=end=>{
    const begin=Math.acos(-x/a),stop=Math.acos(-end/a),n=Math.ceil((stop-begin)*31);
    for(let j=0;j<n;j++)shape.push([sign*-a*cos(begin+(stop-begin)*j/n),sign,0,0]);
    x=end
   };
   if(inside)for(const [center,side,length,lean,wave] of (sign===1?folds:folds.slice().reverse())){
    if(side!==sign)continue;
    const c=sign*center,neck=.36;
    arc(c-neck);
    const pt=(dx,h)=>{
     const u=h/length;
     shape.push([center+sign*dx,sign,h,lean*u+wave*sin(PI*u)])
    };
    const start=shape.length;
    const stem=s=>{
     const curve=[];
     for(let j=0;j<5;j++){
      const a=PI*j/8;
      curve.push([neck-.195*sin(a),.12*(1-cos(a))])
     }
     for(let j=1;j<=10;j++)curve.push([.165+.048*sin(PI*j/10),.12+j/10*(length-.235)]);
     if(s>0)curve.reverse();
     for(const [x,y] of curve)pt(s*x,y)
    };
    stem(-1);
    for(let j=1;j<8;j++)pt(-.165*cos(PI*j/8),length-.115+.115*sin(PI*j/8));
    stem(1);x=c+neck;
    // At the back of the lamella the profile rejoins the smooth boundary.
    for(let j=start;j<shape.length;j++)shape[j].push(center+sign*neck*(2*(j-start)/(shape.length-start-1)-1));
    shape.pop(); // The first point of the next arc is the mouth's trailing edge.
   }
   arc(a)
  }
  function pos([x,s,h,dx,flat=x],t){
   const base=cos(t),f=smooth((1.03-Math.abs(t))/.40);
   x=flat+(x-flat)*f;
   const X=(x+f*dx)*Math.pow(max(0,base),.55);
   const y=s*b*scale(x/a)*base*(1-h*f);
   return V(X,axis(X)+y,d*sin(t))
  }
  const n=shape.length;
  const honey=new T.Color(0xe67a26),shade=new T.Color(0x9b361a),maroon=new T.Color(0x8b3025);
  let backNormals;
  function surface(front){
   const steps=front?15:20,arr=[],indices=[],cols=[],tone=new T.Color();
   for(let i=0;i<=steps;i++){
    const t=cut+((front?1:-1)*PI/2-cut)*i/steps;
    shape.forEach((p,j)=>{
     const v=pos(p,t);arr.push(v.x,v.y,v.z);
     const f=smooth((1.03-Math.abs(t))/.40),ridge=min(1,p[2]*4)*f;
     if(inside){
      tone.set(0xffc98b).lerp(honey,ridge*.98);
      if(p[2]>.04&&f>0){
       const prev=pos(shape[(j+n-1)%n],t),next=pos(shape[(j+1)%n],t);
       const slope=next.clone().sub(prev).normalize().x;
       tone.lerp(shade,ridge*(.39-.38*slope*p[1]))
      }
     }else tone.set(0xdc6447).lerp(maroon,smooth(-t*1.95));
     const k=(1-.13*sin(t*2.4+v.x)*cos(v.y*4+t)*.4+.018*sin(11*v.x+v.y*4)*cos(8*t));
     tone.multiplyScalar(k);cols.push(tone.r,tone.g,tone.b);
     const l=i*n+j,r=i*n+(j+1)%n;
     if(i<steps)indices.push(l,r,l+n,r,r+n,l+n)
    })
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));
   g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(indices);g.computeVertexNormals();
   // Match the two normals at the boundary, so reattaching the front
   // of the envelope leaves no lighting seam on the uncut organelle.
   const normals=g.attributes.normal;
   if(front){
    for(let i=0;i<n;i++){
     const v=V().fromBufferAttribute(normals,i).sub(V().fromBufferAttribute(backNormals,i)).normalize();
     normals.setXYZ(i,v.x,v.y,v.z);backNormals.setXYZ(i,-v.x,-v.y,-v.z)
    }
   }else backNormals=normals;
   const m=mat(0xffffff);m.vertexColors=true;
   const mesh=add(g,m);mesh.renderOrder=inside?1:2;walls.push(mesh);
   if(front)fronts.push(mesh)
  }
  surface(false);surface(true);
  const path=shape.map(p=>pos(p,cut));
  const rim=add(new T.TubeGeometry(new T.CatmullRomCurve3(path,true),n*2,inside?.064:.085,7,true),mat(inside?0xffcb64:0xff9870));
  rims.push(rim);
  return (x,s,h=0,dx=0)=>pos([x,s,h,dx],cut)
 }
 const outer=shell(false),inner=shell(true);
 // Closed paired strands are resolved when the matrix is enlarged.
 const loop=Array.from({length:96},(_,i)=>{
  const t=2*PI*i/96;
  return V(-.045+.535*cos(t)+.05*sin(3*t),.04+.385*sin(t)+.087*sin(2*t)+.042*cos(4*t),-.145+.105*sin(t*3))
 });
 const {strands:dna,site:dnaSite}=pairedLoop(loop,12,78,(g,c)=>add(g,mat(c)));
 const seed=[[3.77,.45],[-3.24,.85],[.06,.95],[-2.19,-.84],[1.22,-.66],[2.42,1.15],[-.20,-1.01],[-4.42,-.17],[4.28,-.04],[-1.30,.45],[3.05,-.87],[-.34,.75]];
 const sphere=new T.SphereGeometry(1,11,8);
 const brown=mat(0x864136),rose=mat(0xc96940),ribs=[];
 for(const [i,[x,y]] of seed.entries()){
  const p=V(x,y,-.15-.22*sin(i*3)**2);
  for(const k of [0,1]){
   const m=add(sphere,k?rose:brown);
   m.position.copy(p);m.position.y+=k*.085;m.position.x+=.03*k;m.scale.set(k?.072:.102,k?.047:.07,k?.05:.072);
   ribs.push(m)
  }
 }
 const local=p=>p.clone().applyQuaternion(model.quaternion).toArray();
 const points={outer:local(outer(-3.65,1)),inner:local(inner(2.20,1)),space:local(outer(-1.16,1).lerp(inner(-1.16,1),.49)),
  rimOuter:local(outer(-1.62,1)),rimInner:local(inner(-.72,1)),
  foldRoot:local(inner(2.125,-1,.12,-.18*.0784-.11*sin(.0784*PI))),
  foldSpace:local(inner(1.96,-1,.77,-.20)),
  nearRibo:local(ribs[4].position),
  matrix:local(V(.25,-.84,-.25)),fold:local(inner(1.76,-1,1.23,-.18*.8-.11*sin(.8*PI))),dna:local(dnaSite),ribo:local(ribs[0].position)};
 function set(cut,transparent){
  for(const o of fronts)o.visible=!cut;
  for(const o of rims)o.visible=cut;
  for(const o of [...dna,...ribs])o.visible=cut||transparent;
  for(const o of walls){
   const m=o.material;
   if(m.transparent!==transparent){m.transparent=transparent;m.depthWrite=!transparent;m.needsUpdate=true}
   m.opacity=transparent?(o.renderOrder===1?.36:.15):1
  }
 }
 set(true,false);
 return {points,colors,set}
}

// Cutaway chloroplast. Horizontal in its own XZ plane, tilted towards the
// viewer so the grana can be seen both from above and edge-on.
function buildChloroStill(root) {
 const T=THREE,{PI,sin,cos,sqrt}=Math,tau=PI*2,tilt=.57;
 const body=new T.Group(),core=new T.Group(),section=new T.Group(),closed=new T.Group();
 body.rotation.x=tilt; root.add(body); body.add(core,section,closed);
 const vec=(...a)=>new T.Vector3(...a);
 const project=p=>vec(...p).applyQuaternion(body.quaternion).toArray();
 const skin=[];
 function surface(parent,geometry,c,roughness=.55){
  const material=new T.MeshStandardMaterial({side:T.DoubleSide,roughness,color:c||0xffffff,vertexColors:!c});
  const object=new T.Mesh(geometry,material);parent.add(object);return object;
 }
 // A sequence of coloured rings defines a closed surface, including the
 // return lip along each cut membrane and each flattened thylakoid sac.
 function lathe(parent,n,rows,sample){
  const pos=[],col=[],ix=[],c=new T.Color();
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
   const [point,hue,value=1]=sample(tau*i/n,j);
   pos.push(...point);c.setHex(hue).multiplyScalar(value);col.push(c.r,c.g,c.b);
   if(j){
    const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;
    ix.push(a,b,a+n,b,b+n,a+n);
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();
  return surface(parent,g);
 }
 const stacks=[
  [-3.48,.05,.12,.657,5],[-1.54,.14,-1.47,.735,6],
  [1,.09,-1.54,.755,6],[3.50,.075,-.35,.665,5],
  [-1.37,-.16,1.21,.765,7],[1.25,-.24,1.25,.715,5]
 ];
 const skins=[
  [5.49,1.84,3.48,0x4b8c59,0x295c42,0xb2d778],
  [5.18,1.59,3.19,0x7eb856,0xd7efbc,0x92ca53]
 ];
 // Longitude around the visible outline. The azimuth of the cut is
 // biased towards the front at the bottom, leaving a curved lower wall.
 const cutAt=a=>.29-.31*sin(a)-.08*cos(a)+.055*sin(2*a-.3);
 function envelope(k,a,lat,depth=0){
  const [x,y,z]=skins[k],v=Math.atan2(z*sin(tilt),y*cos(tilt));
  const u=cos(lat)*sin(a),w=sin(lat);
  return [(x-depth)*cos(lat)*cos(a),(y-depth)*(u*cos(v)+w*sin(v)),(z-depth)*(w*cos(v)-u*sin(v))];
 }
 for(let k=0;k<2;k++){
  const [x,y,z,outer,inner,lip]=skins[k],n=27,thickness=k?.12:.118;
  const m=lathe(section,112,n*2+5,(a,j)=>{
   const t=Math.min(1,j/n,(n*2+4-j)/n);
   const lat=-PI/2+(cutAt(a)+PI/2)*t;
   const edge=j>n&&j<n+4,depth=thickness*Math.min(1,Math.max(0,(j-n)/4));
   const p=envelope(k,a,lat,depth);
   let shine=.985+.039*cos(9*lat+2*a)+.03*sin(7*a+5*lat);
   if(k&&j>n+3){
    // Gentle contact shading beneath the stacks. Bake it into the membrane
    // colours to keep the cutaway legible on the software renderer too.
    for(const [sx,sy,sz] of stacks){
     const dx=p[0]-sx-.11,dy=.84*(p[1]-sy)-.54*(p[2]-sz)+.32;
     shine*=1-.39*Math.exp(-1.3*(dx*dx+dy*dy));
    }
   }
   return [p,edge?lip:j<=n?outer:inner,edge?1.12:shine*(j>n&&k?.87+.15*sin(a)*t:1)];
  });
  const full=surface(closed,new T.SphereGeometry(1,64,32),outer);
  full.scale.set(x,y,z);
  for(const part of [m,full]){skin.push(part);part.renderOrder=3-k}
 }
 // Each granum comprises distinct, parallel, softly rounded sacs.
 const pitch=.217;
 function plate(i,j){
  const [x,y,z,r,n]=stacks[i];
  return [x+.045*sin(.89*j+i),y+(j-(n-1)/2)*pitch,z+.027*cos(1.3*j+i),
   r*(.975+.044*cos(1.3*j+2*i)-.023*((2*j+1)/n-1)**2)];
 }
 const rim=[[.002,-.064],[.65,-.064],[.91,-.070],[.978,-.049],[1,0],[.978,.049],[.91,.073],[.65,.065],[.002,.062]];
 stacks.forEach((stack,i)=>{
  for(let j=0;j<stack[4];j++){
   const [x,y,z,r]=plate(i,j),seed=1.6*i+.58*j;
   lathe(core,36,rim.length,(a,k)=>{
    const [u,h]=rim[k],d=u*r*(1+.032*cos(3*a+seed)+.016*sin(5*a-seed));
    const wave=u*(.025*cos(2*a+i)+.018*sin(3*a+seed)+.045*cos(a+.9*i));
    const hue=[0x146849,0x136044,0x0b513c,0x0e704a,0x17874c,0x57b852,0x75c657,0x369e4a,0x228348][k];
    return [[x+d*cos(a),y+h+wave,z+d*sin(a)],hue,1+.08*sin(2.3*j+1.83*i)+.08*cos(seed+4*a)*u+.032*sin(11*a+k+2*j)*u];
   });
  }
 });
 // Unstacked stretches continue from the edges of adjacent sacs. A thin
 // elliptical cross section makes each connection a flattened membrane.
 function lamella(i,j,k,l,bend,arch){
  const a=plate(i,j),b=plate(k,l),dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
  const start=.64*a[3]/len,end=1-.64*b[3]/len;
  lathe(core,14,19,(q,t)=>{
   const f=t/18,u=start+f*(end-start),s=sin(PI*f);
   const across=cos(q)*(.246+.057*cos(tau*f)) + bend*s;
   const height=a[1]+(b[1]-a[1])*f*f*(3-2*f)+arch*s*s+.049*sin(q)+.047*s*cos(q)*cos(PI*f);
   return [[a[0]+dx*u-dz*across/len,height,a[2]+dz*u+dx*across/len],
    sin(q)>.1?0x4faf57:0x23834f,.95+.09*sin(q)+.05*cos(3*f)];
  });
 }
 lamella(0,4,1,3,.14,.055);lamella(0,2,4,3,.11,-.07);
 lamella(1,1,2,1,-.18,.07);lamella(1,4,2,5,.12,-.10);
 lamella(2,3,3,4,.18,.06);lamella(2,0,3,1,-.13,.07);
 lamella(3,2,5,2,-.07,-.075);lamella(4,5,5,4,.12,-.14);
 lamella(4,2,5,1,-.20,.065);lamella(1,2,5,3,-.04,.06);
 function bead(c,x,y,z,w,h=w,d=w){
  const m=surface(core,new T.SphereGeometry(1,w>.4?28:14,w>.4?18:9),c);m.position.set(x,y,z);m.scale.set(w,h,d);return m;
 }
 // A starch grain, DNA loop and ribosomes occupy gaps in the stroma.
 const grain=bead(0xffda86,2.71,-.46,1.02,.57,.35,.395);grain.rotation.z=.27;
 const loop=Array.from({length:52},(_,i)=>{
  const q=tau*i/52;
  return vec(-2.92+.48*cos(q)+.07*sin(3*q),.775+.20*sin(q)+.061*cos(5*q),-.86+.15*cos(3*q)-.115*sin(q));
 });
 const dna=pairedLoop(loop,10,48,(g,c)=>surface(core,g,c));
 const seeds=[[-.32,.74,.58],[.02,.83,.78],[-.46,.53,.73],[2.17,.83,-.34],
  [2.48,.75,-.31],[-2.68,-.34,1.16],[-2.97,-.44,1.00],[-.21,-.72,1.62],[.11,-.68,1.76],[3.99,-.14,.79],[-3.78,.73,-.61],[-3.99,.54,-.57]];
 for(const [x,y,z] of seeds){
  bead(0xae5f32,x,y,z,.102,.079,.088);bead(0xda8442,x+.01,y-.083,z+.031,.075,.045,.077);
 }
 function set(cut,transparent){
  section.visible=cut;closed.visible=!cut;core.visible=cut||transparent;
  for(const m of skin){
   const mat=m.material;
   if(mat.transparent!==transparent){
    mat.transparent=transparent;mat.depthWrite=!transparent;mat.needsUpdate=true;
   }
   mat.opacity=transparent?(cut?.16:.21):1;
  }
 }
 set(true,false);
 const edge=(k,a)=>project(envelope(k,a,cutAt(a),.045));
 const gap=vec(...edge(0,1.54)).lerp(vec(...edge(1,1.54)),.50).toArray();
 const [tx,ty,tz,tr]=plate(5,4);
 const [gx,gy,gz]=plate(4,6);
 const points={
  outer:edge(0,2.32),inner:edge(1,.92),space:gap,
  rimOuter:edge(0,1.719),rimInner:edge(1,1.39),
  nearRibo:project(seeds[10]),single:project([tx,ty+.076,tz+tr*.95]),
  stroma:project([.36,-.31,2.00]),stackTop:project([gx,gy+.06,gz]),
  stack:project([-1.35,-.17,1.91]),
  disc:project([1,.637,-1.53]),bridge:project([-.13,.143,1.34]),
  dna:project(dna.site.toArray()),ribo:project(seeds[0]),starch:project([2.71,-.46,1.02])
 };
 const colors={outer:'#447c48',inner:'#6caa42',space:'#316349',stroma:'#a2c782',
  nearRibo:'#ae5f32',single:'#409946',rimOuter:'#447c48',rimInner:'#6caa42',
  stack:'#198046',disc:'#409946',bridge:'#52ab53',dna:'#80429f',ribo:'#ae5f32',starch:'#e5a540'};
 return {set,points,colors};
}

// The animation and the cutaway have separate scene graphs. Selecting a
// still view never advances an animation or constructs its moving meshes.
window.addStructureViews=function(catalog){
 const T=THREE;
 for(const id of ['mitochondria','chloroplast']){
  const isMito=id==='mitochondria',entry=catalog[id],animate=entry.factory;
  const index=entry.structureMode=entry.modes.length;
  const name=isMito?'ミトコンドリア':'葉緑体',fluid=isMito?'マトリックス':'ストロマ';
  const question=isMito?'内膜を指でたどってみよう。クリステのひだの内側は、どの空間につながっているだろう。':'グラナを一つ選んでみよう。チラコイドがどのように重なり、隣のグラナとどこでつながっているだろう。';
  const key=isMito?
   ['dc6447 外膜','ed973e 内膜・クリステ','ffc786 マトリックス','8340a3 DNA','864136 リボソーム']:
   ['447c48 外膜','77b959 内膜','cbeaae ストロマ','198046 チラコイド','ffda86 デンプン粒','80429f DNA','ae5f32 リボソーム'];
  entry.modes.push(['内部構造','','',question,key]);
  entry.factory=(root,api)=>{
   const motion=new T.Group(),still=new T.Group();
   root.add(motion,still);
   let model,run;
   const text={
    outer:'外膜',inner:'内膜',space:'膜間腔',matrix:'マトリックス',fold:'クリステ',dna:'DNA',ribo:'リボソーム',
    stroma:'ストロマ',stack:'グラナ',disc:'チラコイド',bridge:'ストロマラメラ',starch:'デンプン粒'
   };
   const color=isMito?
    {outer:'#a13b25',inner:'#975016',space:'#773d33',fold:'#ac5213',matrix:'#795326'}:
    {outer:'#23604a',inner:'#4d7123',space:'#355a4b',stack:'#06653e',disc:'#247736',bridge:'#206b51',stroma:'#49672b',starch:'#865411'};
   // After rotation, suppress labels for parts obscured by a nearer membrane.
   const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,1),.115);
   const surfaces=[];
   function mark(k,slot,p=model.points[k],label=text[k]){
    if(surfaces.length){
     ray.near=k==='starch'?.58:.115;
     ray.ray.origin.set(...p).applyMatrix4(still.matrixWorld);
     if(surfaces.some(m=>ray.intersectObject(m,false).length))return
    }
    api.label(label,...p,slot,color[k]||model.colors[k])
   }
   function observe(o){
    const a=model.points;
    model.set(o.cut,o.transparent);
    const up=new T.Vector3(0,0,1).applyQuaternion(o.rotation);
    const exterior=!o.transparent&&(!o.cut||up.z<.36);
    surfaces.length=0;
    if(!o.transparent&&!exterior&&up.z<.9999&&o.names){
     still.updateWorldMatrix(true,true);
     still.traverseVisible(mesh=>{if(mesh.isMesh)surfaces.push(mesh)})
    }
    const ribo=a.nearRibo,mid=a.space,stack=up.y<-.17?a.stackTop:a.stack;
    if(o.section===1)api.fit(mid[0],mid[1]-.27,mid[2],4.1,2.3);
    else if(o.section===2){
     if(isMito)api.fit(a.fold[0],.15,a.fold[2],5,3.6);
     else api.fit(0,-.75,1.2,5.44,3.05);
    }else if(o.section===3){
     const center=new T.Vector3(...ribo).lerp(new T.Vector3(...a.dna),.56);
     api.fit(center.x,center.y,center.z,isMito?3.35:3.5,isMito?2.4:2.5);
    }else api.fit(0,0,0,11.9,isMito?5.5:5.85+1.8*Math.abs(up.y));
    if(exterior){
     if(!o.cut&&up.z>.85)mark('outer','t26',[-2.7,.95,1]);
     api.status(name+'の外観',o.cut?'外膜の側から見ています。「正面」を押すと、内部をもう一度観察できます。':'全体を包んでいるのが外膜です。「手前の膜を開く」をオンにすると、内側の構造が見えます。');
     return
    }
    if(o.section===1){
     mark('outer','t15',a.rimOuter);
     mark('space','t50');mark('inner','t85',a.rimInner);
     api.status(name+'を包む二重膜','外側から順に、外膜、膜間腔、内膜が見えます。内膜の内側に広がる部分を'+fluid+'といいます。');
     return
    }
    if(o.section===2){
     if(isMito){
      mark('fold','t21');mark('inner','b82',a.foldRoot);
      mark('matrix','b22');mark('space','t77',a.foldSpace,'ひだの内側');
      api.status('内膜が折れ込んだクリステ','内膜がマトリックス側に折れ込むと、膜の表面積が広がります。ひだの内側は膜間腔とつながっています。')
     }else{
      mark('stack','b18',stack);mark('disc','t77',a.single);mark('bridge','b68');
      api.status('チラコイドとグラナ','チラコイドは扁平な袋です。積み重なった部分をグラナといい、グラナどうしはストロマラメラでつながっています。')
     }
     return
    }
    if(o.section===3){
     mark('dna',isMito?'b24':'t77');mark('ribo',isMito?'t79':'b17',ribo);
     api.status(name+'のDNAとリボソーム',fluid+'には独自のDNAとリボソームがあります。'+name+'で働くタンパク質の一部は、ここで合成されます。');
     return
    }
    mark('outer','t14');mark('inner','t86');
    if(isMito){
     mark('space','t43');mark('dna','b16');mark('matrix','b47');mark('fold','b83');
     api.status('ミトコンドリアの内部構造','内膜をたどってみましょう。マトリックス側に折れ込んだひだをクリステといいます。')
    }else{
     mark('disc','t53');mark('stack','b18',stack);mark('stroma','b50');mark('starch','b84');
     api.status('葉緑体の内部構造','二重膜の内側のストロマに、緑色のチラコイドがあります。チラコイドが積み重なった部分がグラナです。')
    }
   }
   return (t,o)=>{
    still.visible=o.mode===index;motion.visible=!still.visible;
    if(still.visible){
     if(!model)model=(isMito?buildMitoStill:buildChloroStill)(still);
     observe(o)
    }else{
     if(!run)run=animate(motion,api);
     run(t,o)
    }
   }
  }
 }
};

})();
