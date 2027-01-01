// Shape keyframes follow the ventral, lateral and anterior views in Formery et al.
// Front. Cell Dev. Biol. 10:966408, figs. 6–9. Sizes and timing are schematic.
function makeLarva(){
  const T=THREE, root=new T.Group(), V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),
    pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos, mix=(a,b,h)=>a+(b-a)*h,
    unit=t=>Math.min(1,Math.max(0,t)), sm=t=>(t=unit(t),t*t*(3-2*t)),
    vMix=(a,b,h)=>a.clone().lerp(b,h);
  const mesh=(g,m,order=0)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=order;root.add(o);return o;};
  const geom=(n,index)=>{
    let g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(3*n),3));
    if(index)g.setIndex(index);return g;
  };
  const set=(g,i,p)=>g.attributes.position.setXYZ(i,p.x,p.y,p.z);
  function upd(g){g.attributes.position.needsUpdate=true;g.computeVertexNormals();}
  function tube(n,m=16,torus=false){
    const tri=[];
    for(let i=0;i<(torus?n:n-1);i++)for(let j=0;j<m;j++){
      const a=i*m,b=(i+1)%n*m,k=(j+1)%m;
      tri.push(a+j,a+k,b+j,a+k,b+k,b+j);
    }
    return geom(n*m,tri);
  }
  function spline(a,t){
    const x=unit(t)*(a.length-1), i=Math.min(a.length-2, Math.floor(x)),u=x-i;
    const w=a[i],b=a[i+1],l=i?a[i-1]:2*w-b,r=i+2<a.length?a[i+2]:2*b-w;
    return w+.5*u*(b-l+u*(2*l-5*w+4*b-r+u*(3*(w-b)+r-l)));
  }
  // Profiles from apex through the oral hood. Center-depression of the ventral ectoderm.
  const prism=[
    [-.855,-.73,-.565,-.35,-.05,.275,.57,.81,.92],
    [0,.435,.655,.773,.79,.705,.55,.32,0],
    [-.5,-.265,-.13,-.086,-.045,.015,.11,.19,.25],
    [0,.635,.834,.852,.795,.712,.541,.302,0]
  ], pluteus=[
    [-.995,-.86,-.69,-.513,-.341,-.177,.007,.15,.215],
    [0,.095,.167,.232,.307,.363,.254,.193,0],
    [-.211,-.15,-.102,-.054,-.012,.025,.013,-.047,-.068],
    [0,.106,.19,.247,.302,.31,.258,.154,0]
  ];
  function surface(k,j,i){
    const u=i/64,l=j*tau/112;
    if(k===0)return V(sin(pi*u)*sin(l),-cos(pi*u),sin(pi*u)*cos(l));
    const p=k===1?prism:pluteus, c=cos(l), x=spline(p[1],u)*sin(l),y=spline(p[0],u),d=spline(p[3],u);
    const z=spline(p[2],u)+d*(c+(k===1?.34:.16)*c*(1-c*c));
    const dimple=(k===1?.103:.07)*Math.exp(-Math.pow((y-(k===1?.415:-.017))/(k===1?.132:.07),2)-Math.pow(x/(k===1?.17:.12),2))*Math.max(c,0);
    return V(x,y-(k===1?.155:.013)*sin(pi*u)*c,z-dimple);
  }
  // Every arm continues the epidermis into a closed tip. Additional pairs
  // replace patches of the same sheet, keeping the early stages intact.
  const arms=[-1,1].flatMap(s=>[
    {s,po:true, j:s*20,i:37,w:9,h:6,tip:V(s*.645,.782,.351),r:.073},
    {s,po:false,j:s*32,i:54,w:13,h:7,tip:V(s*.243,.525,-.18),r:.061}
  ]);
  // +Z faces the mouth. The posterodorsal arms emerge dorsally behind
  // the anterolaterals, the preoral arms ventrally on the oral hood.
  const late=[13,14].flatMap(birth=>[-1,1].map(s=>birth===13?
    {s,birth,j:s*39,i:38,w:8,h:6,tip:V(s*.786,.414,-.565),r:.057}:
    {s,birth,j:s*9,i:55,w:7,h:4,tip:V(s*.094,.389,.374),r:.046}));
  const allArms=arms.concat(late), faces=[[],[],[]], keys=[[],[],[]], uvs=[], extra=[], ringN=21;
  const put=(q,u,v,arm=-1)=>{
    for(let a=0;a<3;a++)keys[a].push(q[a].x,q[a].y,q[a].z);
    extra.push(arm);uvs.push(u,v);return extra.length-1;
  };
  const at=(i,j)=>112*i+((j+56+112)%112);
  function uvPos(j,i){
    for(const a of arms){
      const dx=(j-a.j)/a.w,dy=(i-a.i)/a.h,m=Math.max(Math.abs(dx),Math.abs(dy));
      if(m>1.3||m===0)continue;
      const f=m/Math.hypot(dx,dy)-1,c=1+f*sm((1.3-m)/.3);
      return [a.j+dx*c*a.w,a.i+dy*c*a.h];
    }
    return [j,i];
  }
  const triple=(x,y)=>[0,1,2].map(k=>surface(k,x,y));
  for(let i=0;i<=64;i++)for(let j=-56;j<56;j++){
    const [x,y]=uvPos(j,i);
    put(triple(x,y),x/112,y/64);
    if(i===64)continue;
    const port=allArms.find(a=>Math.abs(j+.5-a.j)<a.w&&Math.abs(i+.5-a.i)<a.h);
    const a=at(i,j),b=at(i,j+1),c=at(i+1,j),d=at(i+1,j+1);
    for(let k=0;k<3;k++)if(!port||port.birth>=13+k)faces[k].push(a,b,c,b,d,c);
  }
  function key(id,s){return V().fromArray(keys[s],id*3);}
  for(const a of allArms){
    const {j,i,w,h,tip,r,po}=a,loop=[];
    a.first=extra.length;
    for(let x=-w;x<w;x++)loop.push([x,-h]);
    for(let y=-h;y<h;y++)loop.push([w,y]);
    for(let x=w;x>-w;x--)loop.push([x,h]);
    for(let y=h;y>-h;y--)loop.push([-w,y]);
    const count=loop.length,origin=surface(2,j,i), axis=tip.clone().sub(origin).normalize();
    const one=V(cos(j*tau/112),0,-sin(j*tau/112)).projectOnPlane(axis).normalize();
    const two=V().crossVectors(axis,one).normalize();
    const start=origin.clone().addScaledVector(axis,po?.175:a.birth===14?.088:.103);
    a.base=origin;a.start=start;a.dir=axis;
    a.rings=[loop.map(([x,y])=>at(i+y,j+x))];
    for(let n=1;n<=ringN;n++){
      const ring=[],pr=a.rings[n-1];
      for(let m=0;m<count;m++){
        const [x,y]=loop[m], th=Math.atan2(y/h,x/w),d=1-n/ringN, q=triple(j+w*d*cos(th),i+h*d*sin(th));
        // A new bud starts flush with its base, before the shaft grows.
        if(a.birth)q[0]=surface(2,j+x*d,i+y*d);
        const side=one.clone().multiplyScalar(cos(th)).addScaledVector(two,sin(th));
        const b0=key(a.rings[0][m],2);
        if(n<=5){
          let f=n/5,end=start.clone().addScaledVector(side,r*1.14);
          const ctrl=vMix(b0,origin,.58).addScaledVector(axis,.024).addScaledVector(side,.025);
          q[2]=vMix(vMix(b0,ctrl,f),vMix(ctrl,end,f),f);
        }else if(n<=16){
          const f=(n-5)/11;
          q[2]=vMix(start,tip.clone().addScaledVector(axis,-r),f).addScaledVector(side,r*(1+.14*(1-f)**3-.06*sin(pi*f)));
        }else{
          const theta=(n-16)*pi/10;
          q[2]=tip.clone().addScaledVector(axis,r*(sin(theta)-1)).addScaledVector(side,r*cos(theta));
        }
        ring.push(put(q,(j+w*cos(th))/112,(i+h*sin(th)+n*1.35)/64,po?1:0));
      }
      for(let m=0;m<count;m++){
        const z=(m+1)%count;
        for(let k=a.birth?a.birth-12:0;k<3;k++)faces[k].push(pr[m],pr[z],ring[m],pr[z],ring[z],ring[m]);
      }
      a.rings.push(ring);
    }
    a.rails=[w,3*w+2*h].map(m=>a.rings.map(row=>row[m]));
    a.end=extra.length;
  }
  const indices=faces.map(f=>new T.Uint16BufferAttribute(f,1));
  const shell=geom(extra.length,indices[0]);
  shell.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  // A thin bilayer-like highlight and distributed nuclei give the epithelium depth.
  const skin=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,clipping:true,
    uniforms:{alpha:{value:.45},hue:{value:new T.Color()},edge:{value:new T.Color()},age:{value:0}},
    vertexShader:`
      #include <clipping_planes_pars_vertex>
      varying vec3 norm;
      varying vec2 tex;
      void main(){
        norm=normalMatrix*normal;
        tex=uv;
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <clipping_planes_vertex>
      }`,
    fragmentShader:`
      #include <clipping_planes_pars_fragment>
      varying vec3 norm;
      varying vec2 tex;
      uniform float alpha,age;
      uniform vec3 hue,edge;
      vec2 rnd(vec2 p){
        vec3 m=fract(p.xyx*vec3(.1031,.1030,.0973));
        m+=dot(m,m.yzx+33.33);
        return fract((m.xx+m.yz)*m.zy);
      }
      void main(){
        #include <clipping_planes_fragment>
        vec3 N=normalize(norm);if(!gl_FrontFacing)N=-N;
        vec2 st=tex*vec2(42.,24.),id=floor(st),f=fract(st);
        float d=4.,d2=4.;
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
          vec2 v=vec2(float(i),float(j));vec2 P=v+.21+.58*rnd(mod(v+id,vec2(42.,24.)))-f;
          float ds=dot(P,P);d2=min(d2,max(ds,d));d=min(d,ds);
        }
        float borders=1.-smoothstep(.0,.072,sqrt(d2)-sqrt(d));
        float nucleus=1.-smoothstep(.009,.042,d);
        float scale=mix(1.,.44,age);
        float rim=pow(1.-abs(N.z),1.6);
        float shine=pow(max(0.,dot(N,normalize(vec3(-.45,.5,.75)))),40.);
        float light=clamp(.74+dot(N,vec3(-.26,.34,.25)),.36,1.3);
        vec3 rgb=mix(hue*light,edge,clamp(rim*.67+(.38*borders+.65*nucleus)*scale,0.,1.))+shine*.85;
        gl_FragColor=vec4(rgb,clamp(alpha*(.58+1.2*rim+.63*shine+(.36*borders+.54*nucleus)*scale),0.,.96));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  mesh(shell,skin,6);
  const shiny=(color,power=34)=>new T.MeshPhongMaterial({color,specular:0x908a77,shininess:power,side:T.DoubleSide});
  const stomachMat=shiny(0xe79949),innerMat=shiny(0x6a3721),rimMat=shiny(0xfebf79),rodMat=shiny(0xda9742,56),
    beltMat=shiny(0xebb05c),spotMat=shiny(0xa94c2f),muscle=shiny(0xf4b8a5);
  const stomach=tube(73,32), lumen=tube(73,32),lips=[tube(36,8,true),tube(36,8,true)],mouthCap=mesh(new T.SphereGeometry(1,32,18),rimMat);
  mesh(stomach,stomachMat);mesh(lumen,innerMat);
  lips.forEach(g=>mesh(g,rimMat));
  const rings=Array.from({length:6},()=>mesh(tube(26,6,true),muscle));
  const gutProfile=[
    [[-.96,0,.176],[-.85,0,.159],[-.685,.0,.169],[-.53,.013,.175],[-.38,.022,.175],[-.21,.035,.174],[-.05,.053,.172],[.143,.105,.165],[.31,.189,.165],[.47,.329,.163],[.56,.55,.162]],
    [[-.788,.37,.087],[-.657,.323,.117],[-.586,.139,.131],[-.517,.04,.094],[-.44,-.03,.186],[-.30,-.06,.24],[-.127,-.041,.194],[.008,.05,.101],[.17,.151,.111],[.266,.334,.118],[.282,.521,.109]],
    [[-.57,.168,.044],[-.555,.092,.059],[-.607,.018,.076],[-.577,-.034,.049],[-.529,-.077,.126],[-.43,-.086,.156],[-.313,-.068,.136],[-.225,-.032,.058],[-.14,.026,.077],[-.067,.113,.072],[-.026,.227,.086]]
  ].map(P=>[0,1,2].map(j=>P.map(v=>v[j])));
  function drawPipe(g,points,radius,closed=false){
    const n=points.length,m=g.attributes.position.count/n;
    const right=V(1,0,0);
    for(let i=0;i<n;i++){
      const d=points[closed?(i+1)%n:Math.min(i+1,n-1)].clone().sub(points[closed?(i+n-1)%n:Math.max(0,i-1)]).normalize();
      if(Math.abs(d.dot(right))>.993)right.set(0,0,1);
      right.projectOnPlane(d).normalize();
      const up=V().crossVectors(d,right),s=typeof radius==='number'?radius:radius[i];
      for(let j=0;j<m;j++){
        const a=j*tau/m;
        set(g,i*m+j,points[i].clone().addScaledVector(right,s*cos(a)).addScaledVector(up,s*sin(a)));
      }
    }
    upd(g);
  }
  const rods=Array.from({length:8},()=>mesh(tube(18,10),rodMat));
  const bands=Array.from({length:10},(_,i)=>mesh(tube(i<8?22:25,8),beltMat,4));
  for(const a of late){
    a.rod=mesh(tube(24,10),rodMat);
    a.bands=[0,1].map(()=>mesh(tube(ringN+1,8),beltMat,4));
    a.link=mesh(tube(19,8),beltMat,4);
    a.epaulette=mesh(tube(19,8),beltMat,4);
  }
  const pigment=new T.InstancedMesh(new T.SphereGeometry(1,8,5),spotMat,112);
  pigment.frustumCulled=false;root.add(pigment);
  const hairs=geom(11000), hairMat=new T.LineBasicMaterial({transparent:true,depthWrite:false,color:0x885f3d,opacity:.73}),
    fringe=new T.LineSegments(hairs,hairMat);
  fringe.frustumCulled=false;fringe.renderOrder=8;root.add(fringe);
  // Median plane and paired endpoints are in model coordinates, so the
  // symmetry guide stays registered to the animal as the camera rotates.
  const mirror=mesh(new T.PlaneGeometry(1.02,2.06),new T.MeshBasicMaterial({
    side:T.DoubleSide,color:0x1c9982,transparent:true,opacity:.13,depthWrite:false
  }),9);
  mirror.rotation.y=pi/2;mirror.position.y=-.075;
  const lines=geom(360),markMat=new T.LineBasicMaterial({
    color:0x0f7968,depthTest:false,depthWrite:false,transparent:true,opacity:.92
  });
  const marks=new T.LineSegments(lines,markMat);
  marks.frustumCulled=false;marks.renderOrder=10;root.add(marks);
  function mirrorGuide(pt){
    let count=0;
    const dash=(a,b,n)=>{
      for(let i=0;i<n;i++){
        set(lines,count++,vMix(a,b,i/n));
        set(lines,count++,vMix(a,b,(i+.58)/n));
      }
    };
    dash(V(0,-1.105),V(0,.955),36);
    for(const a of allArms){
      if(a.s<0||a.k<.14)continue;
      const tip=pt(a.rings[ringN][0]),other=V(-tip.x,tip.y,tip.z);
      dash(other,tip,Math.max(5,Math.round(32*tip.x)));
      for(const p of [tip,other])for(let i=0;i<8;i++){
        const dot=k=>p.clone().add(V(.023*cos(k*pi/4),.023*sin(k*pi/4),0));
        set(lines,count++,dot(i));set(lines,count++,dot(i+1));
      }
    }
    lines.setDrawRange(0,count);lines.attributes.position.needsUpdate=true;
  }
  const guide={joints:[]};
  let seeds=[],lastT=-1,lastReach=-1,labels=[];
  function update(t,opts,clock=0){
    // Resorb the paired arms and their ciliary bands before the trunk.
    // The gut retains the late larval shape throughout this phase.
    const reach=1-(opts.absorption||0)*.94;
    const h=sm(t-11),growth=sm(t-12),opened=sm((t-12)/.22),al=reach*sm((t-12.36)/.64),po=reach*sm((t-12.04)/.96);
    const tri=(a,b,c)=>mix(mix(a,b,h),c,growth);
    const blend=(a,b,c)=>vMix(vMix(a,b,h),c,growth);
    const color=opts.color,cut=opts.mode==='cut',xr=opts.mode==='xray',lineage=opts.focus==='lineage';
    const clips=cut&&opts.plane?[opts.plane]:[];
    mirror.visible=marks.visible=!!opts.symmetry&&t>=12.4;
    [skin,beltMat,hairMat,spotMat].forEach(m=>{
      if((m.clippingPlanes||[]).length!==clips.length)m.needsUpdate=true;
      m.clippingPlanes=clips;
    });
    skin.uniforms.hue.value.set(color?0x58addd:0xf7cb7e);
    skin.uniforms.edge.value.set(color?0x194d77:0x8f5624);
    skin.uniforms.alpha.value=xr?.114:lineage?.26:cut?.48:tri(.85,.63,.43);
    skin.uniforms.age.value=tri(0,.39,1);
    skin.userData.softColor=skin.uniforms.hue.value;skin.opacity=skin.uniforms.alpha.value*.72;
    stomachMat.color.set(color?0xf4bb4a:0xdf8947);rimMat.color.set(color?0xefa424:0xf2b45f);
    rodMat.color.set(lineage?0xdf3162:color?0xe86f64:0xb77435);
    rodMat.emissive.setHex(lineage?0x550c1c:0);
    muscle.color.set(color?0xe86f64:0xe8ab79);
    beltMat.color.set(color?0x3289bb:0xcb8e43);
    hairMat.color.set(color?0x236e9a:0x906b41);
    hairMat.opacity=xr?.25:.64;
    // A cool larval outline contrasts with the gold rudiment in the
    // magnified view. The germ-layer palette overrides these accents.
    if(opts.focusAmount&&!color&&!lineage){
      const f=opts.focusAmount,tint=(c,rgb)=>c.lerp(new T.Color(rgb),f);
      tint(skin.uniforms.hue.value,0x8bc9e3);tint(skin.uniforms.edge.value,0x336d93);
      tint(beltMat.color,0x669bb9);tint(rodMat.color,0x5d8fae);
      tint(hairMat.color,0x437593);tint(stomachMat.color,0xe6a37d);
    }
    if(lastT!==t||lastReach!==reach){
      lastT=t;lastReach=reach;
      const arr=shell.attributes.position.array;
      for(let j=0;j<late[0].first*3;j++)arr[j]=tri(keys[0][j],keys[1][j],keys[2][j]);
      // Start postoral buds first; the anterolateral pair elongates later.
      for(const arm of arms){
        const k=arm.po?po:al,delta=growth-k;
        arm.k=k;
        for(let n=1;n<=ringN;n++)for(let j=0;j<arm.rings[n].length;j++){
          const id=arm.rings[n][j], b=arm.rings[0][j],f=n/ringN;
          for(let q=0;q<3;q++)arr[id*3+q]+=delta*(mix(keys[2][b*3+q],arm.base.getComponent(q),f)-keys[2][id*3+q]);
        }
      }
      shell.setIndex(indices[t>14?2:t>13?1:0]);
      for(const a of late){
        a.k=reach*sm(t-a.birth);
        if(!a.k)continue;
        for(let j=a.first*3;j<a.end*3;j++)arr[j]=mix(keys[0][j],keys[2][j],a.k);
      }
      upd(shell);
      const pt=i=>V().fromArray(arr,3*i), read=(j,i)=>pt(at(i,j));
      guide.armTip=pt(arms[0].rings[18][0]);
      if(t>=12.4)mirrorGuide(pt);
      const gut=[],width=[],tangent=[];
      for(let i=0;i<=72;i++){
        const [y,z,r]=[0,1,2].map(j=>tri(...gutProfile.map(p=>spline(p[j],i/72))));
        const shift=sm((t-14)/2)*Math.exp(-(((y+.35)/.145)**2));
        gut.push(V(-.046*shift,y,z));width.push(r);
      }
      function radial(i,a){
        const d=tangent[i],stretch=1+sm((i-65)/7)*.33*opened;
        return V(cos(a)*stretch,sin(a)*d.z,-sin(a)*d.y);
      }
      for(let i=0;i<=72;i++){
        tangent.push(gut[Math.min(i+1,72)].clone().sub(gut[Math.max(i-1,0)]).normalize());
        for(let j=0;j<32;j++){
          const a=j*tau/32,q=radial(i,a),w=width[i]*(1+.019*cos(14*a+.06*i));
          set(stomach,i*32+j,gut[i].clone().addScaledVector(q,w));
          set(lumen,i*32+j,gut[i].clone().addScaledVector(q,w*.67));
        }
      }
      upd(stomach);upd(lumen);
      function ring(i,n,s=1){return Array.from({length:n},(_,j)=>gut[i].clone().addScaledVector(radial(i,j*tau/n),width[i]*s));}
      [0,72].forEach((i,j)=>drawPipe(lips[j],ring(i,36,.83),width[i]*.18,true));
      // Share the exact centre and the two radii of each lip with the projection.
      const opening=i=>({center:gut[i],u:radial(i,0).multiplyScalar(width[i]),v:radial(i,pi/2).multiplyScalar(width[i])});
      guide.anus=opening(0);
      guide.mouth=opening(72);
      guide.opened=opened;
      rings.forEach((o,j)=>{
        o.visible=h>.4;
        if(o.visible)drawPipe(o.geometry,ring(50+3*j,26,1.03),.0057*h,true);
      });
      mouthCap.visible=opened<.995;
      mouthCap.position.copy(gut[72]);
      mouthCap.scale.set(width[72],width[72],width[72]*(.42-.17*h)).multiplyScalar(1-opened);
      mouthCap.quaternion.setFromUnitVectors(V(0,0,1),tangent[72]);
      const snap=(p,q,r)=>new T.CatmullRomCurve3([p,q,r]).getPoints(17);
      const rodWidth=tri(.013,.020,.014);
      let rodTip,rodBase;
      for(let a=0;a<2;a++){
        const s=a*2-1, joint=blend(V(s*.60,-.5,.25),V(s*.556,-.364,.38),V(s*.276,-.222,.121)),
          hood=blend(V(s*.64,-.34,.198),V(s*.422,.309,.25),V(s*.173,.11,-.075));
        const bodyEnd=blend(V(s*.5,-.614,.137),V(s*.21,-.675,-.52),V(s*.017,-.91,-.172));
        const transverse=blend(V(s*.473,-.491,.358),V(s*.104,-.341,.58),V(s*.03,-.196,.294));
        guide.joints[a]=joint;
        const armPoint=(id,n)=>{
          const p=arms[2*a+id],l=p.rings[n];
          return vMix(pt(l[0]),pt(l[l.length/2]),.5);
        };
        const rodEnd=vMix(joint,armPoint(0,17),sm(.55*h+.9*po));
        const antEnd=vMix(hood,armPoint(1,17),sm(.11*h+.89*al));
        const body=snap(joint,vMix(joint,bodyEnd,.5).add(V(s*.018,-.02,0)),bodyEnd);
        const connect=snap(joint,vMix(joint,hood,.5).add(V(s*.047,0,-.041)),hood);
        const branch=snap(joint,vMix(joint,transverse,.5).add(V(0,.015,.046)),transverse);
        const post=snap(joint,vMix(joint,rodEnd,.5).add(V(s*.012,0,.009)),rodEnd);
        const ant=snap(hood,vMix(hood,antEnd,.5),antEnd);
        if(a===1){rodTip=post[10];rodBase=joint;}
        [body,connect,branch,post].forEach((q,i)=>{
          const o=rods[4*a+i];o.visible=i<3||h>.75;
          if(i===1)q=new T.CatmullRomCurve3([...connect,...ant.slice(1)]).getPoints(17);
          if(o.visible)drawPipe(o.geometry,q,q.map((_,m)=>rodWidth*(i===2?.71:1)*(1-.38*sm((m-11)/6))));
        });
      }
      // Independent posterodorsal spicules and the two arms of the dorsal
      // arch. The latter bend ventrally to enter the preoral arms.
      for(const a of late){
        const {s,k,rod,base,dir}=a, pd=a.birth===13;
        const present=pd?k:sm((t-13.55)/.45);
        rod.visible=present>.002;
        if(!rod.visible)continue;
        const origin=pd?V(s*.246,-.19,-.084):V(0,.055,-.155);
        const end=vMix(origin,base,present).addScaledVector(dir,(base.distanceTo(a.tip)-.76*a.r)*k);
        const bend=pd?vMix(origin,base,.72):V(s*.116,.071,-.08);
        const path=[origin,vMix(origin,bend,present),vMix(origin,base,present),end];
        if(k===0)path.pop();
        const q=new T.CatmullRomCurve3(path).getPoints(23);
        drawPipe(rod.geometry,q,q.map((_,j)=>.0115*present*(1-.42*sm((j-17)/6))));
      }
      seeds=[];
      let b=0,pig=0;
      function seed(p,n,l,f){seeds.push({p,n:n.clone().normalize().multiplyScalar(l),f});}
      function bead(p,r){
        const tr=new T.Matrix4().makeScale(r,r*.82,r*.69);tr.setPosition(p);pigment.setMatrixAt(pig++,tr);
      }
      for(const a of allArms){
        const k=a.k;
        for(let side=0;side<2;side++){
          const o=a.birth?a.bands[side]:bands[b++];
          o.visible=k>.015;if(!o.visible)continue;
          const rail=a.rails[side].map(pt);
          drawPipe(o.geometry,rail,(a.birth?.009:.0115)*k);
          for(let m=0;m<21;m++){
            const center=vMix(rail[m],pt(a.rails[1-side][m]),.5),out=rail[m].clone().sub(center).normalize().addScaledVector(a.dir,sm((m-15)/6));
            const count=m>4&&m<16?5:2;
            for(let j=0;j<count;j++)seed(vMix(rail[m],rail[m+1],j/count),out,(.037+.009*sin(m+j))*k,1.42*m+j*.28);
            if(m>3&&m%3===1)bead(vMix(center,rail[m],.81),.013*k);
          }
        }
      }
      for(const i of [38,54]){
        const path=Array.from({length:25},(_,j)=>{
          const k=(j-12)/12;
          const side=i===38?20:32;
          const top=i===38?31:61;
          const p=blend(...triple(k*side,mix(i,top,sm(Math.abs(k)*1.5))));
          if(i===54&&t>14)p.lerp(surface(2,k*9,51+sm(1-Math.abs(k)*4)),sm((t-14)*4));
          return p;
        });
        const o=bands[b++];o.visible=growth>.02;
        if(o.visible){
          drawPipe(o.geometry,path,.012*growth);
          for(let m=0;m<24;m++)for(let j=0;j<3;j++)
            seed(vMix(path[m],path[m+1],j/3),V((m-12)/40,i===38?-.5:.62,1),.034*growth,m*.88+j*.29);
        }
      }
      // Extend the ciliary band around the new arm bases. The anterior
      // and posterior epaulettes are separate densely ciliated patches.
      for(const a of late){
        const {s,birth,link,epaulette}=a,pd=birth===13;
        const reach=sm((t-birth)*4),patch=sm((t-13.48)/1.42);
        link.visible=reach>.01;
        epaulette.visible=patch>.01;
        if(link.visible){
          const path=Array.from({length:19},(_,j)=>{
            const k=j/18;
            if(pd)return surface(2,s*spline([20,29,30,31,39],k),spline([43,44,38,31,32],k));
            return surface(2,s*mix(9,32,k),mix(59,61,sm(3*k)));
          });
          drawPipe(link.geometry,path,.009*reach);
          for(let j=0;j<18;j++)seed(path[j],V(s,pd?-.24:.71,pd?0:.58),.033*reach,.73*j);
        }
        if(epaulette.visible){
          const path=Array.from({length:19},(_,j)=>{
            const k=j/18,angle=pd?mix(32,50,k*patch):mix(15,35,k*patch);
            const p=surface(2,s*angle,pd?45+sin(pi*k)*patch:30.5-3*sin(pi*k)*patch);
            const n=V(s*sin(angle*tau/112),pd?.18:-.48,cos(angle*tau/112)).normalize();
            for(let h=0;h<3;h++)seed(p,n.clone().add(V(.16*(h-1),.18*cos(j),0)),(.041+.009*sin(j+h))*patch,j*.63+h*.27);
            return p;
          });
          drawPipe(epaulette.geometry,path,path.map((_,j)=>.013*patch*sin(pi*j/18)));
        }
      }
      for(let j=0;j<225;j++){
        const i=2+Math.round(Math.acos(1-(2*j+1)/225)*60/pi),x=Math.round(((j*.61803399)%1-.5)*112);
        if(allArms.some(a=>(!a.birth||a.k>0)&&Math.abs(x-a.j)<=a.w&&Math.abs(i-a.i)<=a.h))continue;
        const p=read(x,i),n=V().fromBufferAttribute(shell.attributes.normal,at(i,x));
        seed(p,n,(.033+.011*cos(j*21))*(1-.68*growth),j*.861);
        if(j%11===0&&pig<(t>13?112:56))bead(p.clone().addScaledVector(n,-.012),tri(.022,.019,.011));
      }
      for(let j=0;j<20;j++){
        const p=read(j*5,62+(j%2));seed(p,V(p.x,1,p.z),.084*(1-growth),j*.6);
      }
      pigment.count=pig;pigment.instanceMatrix.needsUpdate=true;
      const tag=(name,v)=>[name,v.x,v.y,v.z];
      labels=[tag(t<12.1?(t<11.55?'原腸の先端':'口になるくぼみ'):'口',gut[72]),
        tag(t<11.75?'原腸':'胃',gut[36]),tag(t<11.5?'原口':'肛門',gut[0]),
        tag(t<12.3?'骨片':'骨格',t<12.3?rodBase:rodTip)];
      if(t>13.14)labels[3]=tag('後背腕',pt(late[1].rings[18][0]));
      if(t>14.14)labels.push(tag('口前腕',pt(late[2].rings[18][0])));
    }
    let cursor=0;
    for(const {p,n,f} of seeds){
      const w=.36*sin(clock*7+f),q=V(n.y-n.z,n.z-n.x,n.x-n.y);
      const bend=p.clone().addScaledVector(n,.54).addScaledVector(q,.26*w);
      set(hairs,cursor++,p);set(hairs,cursor++,bend);set(hairs,cursor++,bend);
      set(hairs,cursor++,p.clone().add(n).addScaledVector(q,w+.13));
    }
    hairs.setDrawRange(0,cursor);hairs.attributes.position.needsUpdate=true;
    // Make the switch reversible even while the animation is paused.
    const result=labels.slice();
    if(mirror.visible)result.push(['正中面',0,.9,0]);
    if(opts.rings){
      result[2]=[t<=12.1?'原口（将来の肛門）':'肛門',...guide.anus.center.toArray()];
      if(t>12&&opened<.95)result[0]=['開き始めた口',...guide.mouth.center.toArray()];
    }
    return result;
  }
  return {root,guide,update};
}
