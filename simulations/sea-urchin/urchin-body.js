// Regular sea urchin. A typical new metamorph has five primary podia and
// twenty interambulacral spines (Emlet 2010, doi:10.1093/icb/icq073).
// The number of spines, the colours and the growth interval are illustrative.
function makeUrchinBody(){
  const T=THREE,root=new T.Group(),pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos,
    V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Y=V(0,1,0),
    mix=(a,b,t)=>a+t*(b-a),smooth=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x)),
    polar=(a,r,y)=>V(r*sin(a),y,r*cos(a)),tangent=a=>V(cos(a),0,-sin(a)),
    col=c=>new T.Color(c),mixColor=(a,b,t)=>col(a).lerp(col(b),t);
  let seed=24571;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const meshes=[];
  function add(g,n,params={}){
    const m=new T.MeshStandardMaterial({roughness:.66,...params});
    const o=n?new T.InstancedMesh(g,m,n):new T.Mesh(g,m);
    o.frustumCulled=false;
    if(n){o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0;}
    meshes.push(o);root.add(o);return o;
  }
  const object=new T.Object3D();
  function put(mesh,p,dir,r,h,color,width=r){
    object.position.copy(p);object.quaternion.setFromUnitVectors(Y,dir);
    object.scale.set(r,h,width);object.updateMatrix();
    mesh.setMatrixAt(mesh.count,object.matrix);mesh.setColorAt(mesh.count++,color);
  }
  function finish(o){
    o.visible=!!o.count;
    if(o.count){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true;}
  }
  // Closed rings around local +Y, with a continuous normal across the seam.
  function rings(sides,rows,n=1){
    const g=new T.BufferGeometry(),ix=[];
    for(let k=0;k<n;k++)for(let i=0;i<rows-1;i++)for(let j=0;j<sides;j++){
      const start=(k*rows+i)*sides,a=start+j,b=start+(j+1)%sides;
      ix.push(a,b,a+sides,b,b+sides,a+sides);
    }
    g.setIndex(ix);
    for(const attr of ['position','color'])
      g.setAttribute(attr,new T.BufferAttribute(new Float32Array(3*sides*rows*n),3));
    return g;
  }
  // Each meridian carrying tube feet alternates with a broader field of spines.
  const shellGeo=new T.SphereGeometry(1,100,50),shell=add(shellGeo,0,{vertexColors:true});
  const shellPos=shellGeo.attributes.position,shade=new T.BufferAttribute(new Float32Array(shellPos.count*3),3);
  shellGeo.setAttribute('color',shade);
  for(let i=0;i<shellPos.count;i++){
    const p=V().fromBufferAttribute(shellPos,i),a=Math.atan2(p.x,p.z),lat=Math.asin(p.y),
      band=Math.pow(.5+.5*cos(5*a),4),stripe=Math.abs(sin(10*a)),
      row=Math.abs(sin(lat*13+.62*cos(10*a)+.45*sin(10*a))),relief=Math.min(row,stripe),
      d=1+(.011*relief-.016*band)*cos(lat)**2,
      c=(.76+.31*random())*(.68+.32*smooth(relief*3))+.14*band;
    shade.setXYZ(i,c,c*(.89+band*.17),c*(.83+band*.26));
    shellPos.setXYZ(i,p.x*d,p.y*d,p.z*d);
  }
  shellGeo.computeVertexNormals();
  const knobs=add(new T.SphereGeometry(1,8,5),1300),spots=add(new T.SphereGeometry(1,5,3),650);
  const pigmentation=[];
  for(let k=0;k<5;k++)for(let row=0;row<15;row++){
    const f=-1.17+row*.17;
    for(let j=0;j<8;j++)pigmentation.push({
      a:tau/5*(k+.5)+(.134+.008*random())*(j-3.5),f:f+.016*(random()-.5),
      size:(.004+.006*random())*(1-.46*Math.abs(sin(f))),red:j===2||j===5
    });
  }
  // Two profiles share a socket and a dark collar. The first twenty
  // spines retain a distinct blunt, pronged crown until growth begins.
  const firstProfile=[[0,.87,.34],[.075,1.17,.61],[.105,1.19,.98],[.165,1,.73],[.20,.92,.36],
    [.25,.88,.72],[.32,.82,.9],[.71,.70,1.05],[.94,.61,1.18],[1,.64,1.25],[1,.01,.94]];
  const laterProfile=[[0,.84,.56],[.1,1,.94],[.26,.88,.74],[.64,.61,1.07],[1,.018,.82]];
  function shape(g,profile,sides,t){
    const {position,color}=g.attributes;
    profile.forEach(([h,r,value],i)=>{
      for(let j=0;j<sides;j++){
        const a=tau*j/sides,idx=i*sides+j,
          d=r*(1-t*h**2)*((j%2)?.964:1),c=value*((j%2)?.82:1.04),
          crown=i===profile.length-2&&j%3===0?.054*(1-t):0;
        position.setXYZ(idx,d*sin(a),h+crown,d*cos(a));
        color.setXYZ(idx,c,c*mix(.77,1,h),c*mix(.62,1,h));
      }
    });
    g.computeVertexNormals();position.needsUpdate=color.needsUpdate=true;
  }
  const first=add(rings(15,firstProfile.length),20,{vertexColors:true}),
    later=add(rings(7,laterProfile.length),900,{vertexColors:true,roughness:.58});
  shape(later.geometry,laterProfile,7,0);
  const spines=[];
  for(let k=0;k<5;k++){
    const mid=tau*(k+.5)/5;
    for(let row=0;row<15;row++)for(let j=0;j<6;j++){
      const original=(row===6||row===8)&&(j===1||j===4),
        lat=(row-7)*.176+.07*(j%2-.5)+.058*(random()-.5);
      if(!original&&Math.abs(lat)>.98&&(j===2||j===3))continue;
      spines.push({original,a:mid+(j-2.5)*.176+.067*(random()-.5),lat,
        juvenileAngle:mid+Math.sign(j-2.5)*(row===6?.165:.413),
        length:.342+.166*random(),r:.013+.008*random(),color:random(),
        lean:.69*(random()-.5),pitch:.61*(random()-.5),phase:tau*random(),
        birth:.02+.59*random()});
    }
    // Small secondary spines occupy the gaps between the primaries.
    for(let row=0;row<14;row++)for(let j=0;j<5;j++)spines.push({
      a:mid+(j-2)*.23+.12*(random()-.5),lat:(row-6.5)*.176+.047*(random()-.5),
      secondary:true,length:.14+.23*random(),r:.007+.005*random(),color:random()*.8,
      lean:.92*(random()-.5),pitch:.89*(random()-.5),phase:tau*random(),
      birth:.16+.55*random()
    });
    for(let i=0;i<19;i++)spines.push({
      a:k*tau/5+.11*(random()-.5),lat:(i-9)*.122,
      secondary:true,length:.17+.19*random(),r:.006+.007*random(),color:random(),
      lean:.63*(random()-.5),pitch:.51*(random()-.5),phase:tau*random(),
      birth:.12+.44*random()
    });
  }
  const feet=[],primaryTips=[];
  for(let k=0;k<5;k++){
    const a=tau*k/5;
    feet.push({primary:true,a,phase:k*2.51});
    for(let j=0;j<11;j++)for(let sign of [-1,1])feet.push({
      a:a+sign*(.082+.033*random()),lat:-1.15+j*.223+.058*sign,phase:tau*random(),
      length:.22+.28*random(),birth:.018+.047*j+.12*random(),radius:.0056+.003*random()
    });
  }
  const sides=9,steps=10,
    tubes=add(rings(sides,steps,feet.length),0,{vertexColors:true,roughness:.51}),
    pads=add(new T.SphereGeometry(1,10,6),feet.length*3,{roughness:.52});
  tubes.geometry.setAttribute('normal',new T.BufferAttribute(new Float32Array(3*sides*steps*feet.length),3));
  // Parallel ring frames follow the centre line of each soft, bending foot.
  const around=Array.from({length:sides},(_,j)=>[cos(j*tau/sides),sin(j*tau/sides)]);
  function footTube(index,a,p,b,c,q,r,color){
    const g=tubes.geometry,axis=tangent(a),u=V(),v=V(),center=V(),dir=V(),pt=V();
    for(let i=0;i<steps;i++){
      const h=i/(steps-1),s=1-h;
      center.copy(p).multiplyScalar(s*s*s).addScaledVector(b,3*s*s*h).addScaledVector(c,3*h*h*s).addScaledVector(q,h*h*h);
      dir.copy(p).multiplyScalar(-s*s).addScaledVector(b,s*s-2*s*h).addScaledVector(c,2*s*h-h*h).addScaledVector(q,h*h).normalize();
      u.crossVectors(axis,dir).normalize();v.crossVectors(dir,u);
      const d=r*(.77+.55*s**4+.45*h**8),value=.79+.22*sin(h*pi);
      for(let j=0;j<sides;j++){
        const id=(steps*index+i)*sides+j;
        pt.copy(u).multiplyScalar(around[j][0]).addScaledVector(v,around[j][1]);
        g.attributes.normal.setXYZ(id,pt.x,pt.y,pt.z);
        pt.multiplyScalar(d).add(center);
        g.attributes.position.setXYZ(id,pt.x,pt.y,pt.z);
        g.attributes.color.setXYZ(id,color.r*value,color.g*value,color.b*value);
      }
    }
  }
  // Five meridians are an optional teaching overlay, separate from the
  // animal. They meet on the oral–aboral axis, even when the view rotates.
  const meridians=new T.Group();
  const guideMaterial=new T.MeshBasicMaterial({color:0x00bfba});
  for(let i=0;i<5;i++){
    const a=tau*i/5,line=new T.CatmullRomCurve3(Array.from({length:25},(_,k)=>{
      const f=pi*(k/24-.5);return polar(a,cos(f),sin(f));
    }));
    const m=new T.Mesh(new T.TubeGeometry(line,42,.014,7,false),guideMaterial);
    meridians.add(m);
  }
  root.add(meridians);
  let prevGrowth=-1,prevDots=-1;
  function update(t,opt={},clock=0){
    const growth=smooth(t-19),r=mix(.39,.56,growth),h=mix(.29,.42,growth),floor=-mix(.58,.78,growth),
      extend=.15+.85*smooth((t-16)/1.27),erect=.16+.84*smooth((t-16.6)/1.73),
      motion=opt.motionFoot?1:0,highlight=!!opt.symmetry,focus=!!opt.rudiment,
      eye=opt.eye||V(0,.32,1),cut=opt.mode==='cut',xray=opt.mode==='xray',
      clip=cut&&opt.plane?[opt.plane]:null;
    const right=V().crossVectors(Y,eye).normalize();
    if(right.lengthSq()<.001)right.set(1,0,0);
    const up=V().crossVectors(eye,right);
    const onShell=(a,f)=>polar(a,r*cos(f),h*sin(f)),
      normal=(a,f)=>polar(a,h*cos(f),r*sin(f)).normalize();
    for(const mesh of meshes){
      const m=mesh.material,isSpine=mesh===first||mesh===later,isFoot=mesh===pads||mesh===tubes,
        alpha=isFoot?1:(xray?(isSpine?.23:.48):highlight&&isSpine?.58:1);
      const side=cut&&!mesh.isInstancedMesh?T.DoubleSide:T.FrontSide;
      if(m.transparent!==(alpha<1)||m.side!==side)m.needsUpdate=true;
      m.opacity=alpha;m.transparent=alpha<1;m.depthWrite=!m.transparent;
      m.side=side;m.clippingPlanes=clip;
      if(mesh.isInstancedMesh&&mesh!==spots)mesh.count=0;
    }
    meridians.visible=highlight;guideMaterial.clippingPlanes=clip;
    meridians.scale.set(r+.023,h+.031,r+.023);
    shell.scale.set(r,h,r);shell.material.color.copy(mixColor(focus?0xffd16f:0xe3ae72,0x292034,growth));
    if(prevGrowth!==growth)shape(first.geometry,firstProfile,15,growth);
    const russet=mixColor(0xb54329,0x73465d,growth),cream=mixColor(0xffe2a0,0x7c677f,growth);
    const dots=smooth((extend-.15)/.85)*(1-smooth((growth-.48)/.45));
    if(prevDots!==dots||prevGrowth!==growth){
      spots.count=0;
      if(dots>.01)for(const d of pigmentation){
        const n=normal(d.a,d.f),s=d.size*(d.red?1.4:1)*dots;
        put(spots,onShell(d.a,d.f).addScaledVector(n,.002),n,s,.66*s,d.red?russet:cream);
      }
      finish(spots);prevDots=dots;prevGrowth=growth;
    }
    // Closed oral field at metamorphosis. Five pale tips surround the
    // opening only after further growth, once the feeding apparatus develops.
    const oral=mixColor(0xd6a067,0x735161,growth),teeth=mixColor(0xffdaa1,0xffefd0,growth);
    put(knobs,V(0,-h,0),Y,.103,.018,oral);
    for(let i=0;i<5;i++){
      const a=tau*(i+.5)/5;
      put(knobs,polar(a,.079,-h-.013),tangent(a),.028,.023,teeth,.045);
      put(knobs,polar(a,.164,h*.9),Y,.017,.013,russet);
    }
    if(growth>.12){
      const open=smooth((growth-.12)/.4);
      put(knobs,V(0,-h-.015,0),Y,.046*open,.007,col(0x2a1830));
      for(let i=0;i<5;i++){
        const a=tau*i/5;
        put(knobs,polar(a,.04,-h-.024),tangent(a),.013*open,.012*open,teeth,.024*open);
      }
    }
    let spinePoint,footPoint,bestSpine=-Infinity,bestFoot=-Infinity;
    const socket=mixColor(0xa5623a,0x301d39,growth);
    for(const spine of spines){
      const {phase,original}=spine,amount=original?erect:smooth((growth-spine.birth)/.29);
      if(amount<.008)continue;
      const a=original?mix(spine.juvenileAngle,spine.a,growth):spine.a,
        lat=original?mix(spine.lat<0?-.495:.278,spine.lat,growth):spine.lat,
        spread=original?mix(.122,1,growth):1;
      const pos=onShell(a,lat),n=normal(a,lat),d=tangent(a),
        pose=n.clone().addScaledVector(d,spine.lean*spread).addScaledVector(Y,spine.pitch*spread),
        dir=pose.clone().addScaledVector(d,motion*.064*sin(clock*1.56+phase))
        .addScaledVector(Y,motion*.042*cos(clock*1.13+phase)).normalize();
      const len=Math.min((original?mix(lat<0?.338:.287,spine.length,growth):spine.length)*amount,
        dir.y<0?(pos.y-floor-.008)/-dir.y:Infinity,1.05-pos.length()),
        size=(original?mix(.031,spine.r,growth):spine.r)*Math.sqrt(amount),
        color=mixColor(0x130f30,0x52345b,spine.color);
      color.lerp(col(0xffdb98),1-growth);
      put(original?first:later,pos,dir,size,len,color);
      if(!spine.secondary)put(knobs,pos,n,size*1.49,size*1.09,socket);
      if(!spine.secondary){
        // Pick a visible tip in the rest pose. The leader then follows
        // that same spine throughout its slow swaying motion.
        const tip=pose.normalize().multiplyScalar(len*.93).add(pos);
        const score=tip.dot(eye)*.44+tip.dot(right)*.9+tip.dot(up)*.53;
        if(score>bestSpine){bestSpine=score;spinePoint=pos.clone().addScaledVector(dir,len*.93);}
      }
    }
    primaryTips.length=0;
    let count=0;
    for(const foot of feet){
      const {a,primary,phase}=foot,amount=primary?extend*(1-smooth((growth-.23)/.55)):smooth((growth-foot.birth)/.27);
      if(amount<.01)continue;
      const f=primary?mix(-.81,1.29,smooth((growth-.18)/.69)):foot.lat,
        p=onShell(a,f),n=normal(a,f),d=tangent(a),u=clock*1.73+phase,
        stroke=motion*sin(u),wave=motion*sin(u*.72+.93),lift=motion*smooth((cos(u)-.34)/.66),
        size=(primary?.036:foot.radius)*Math.sqrt(amount),b=p.clone(),c=V(),q=V(),
        base=primary?smooth((-f-.09)/.52):+(f<-.54);
      const len=Math.min((primary?.43:foot.length)*amount,1.018-p.length(),
        n.y<0?(p.y-floor-.08)/-n.y:Infinity);
      q.copy(p).addScaledVector(n,len).addScaledVector(d,.077*wave*amount).addScaledVector(Y,.048*stroke*amount).clampLength(0,1.028);
      b.addScaledVector(n,.47*len).addScaledVector(d,(.025*sin(phase)+.056*stroke)*amount);
      c.copy(q).addScaledVector(n,-.24*len).addScaledVector(d,.018*stroke*amount);
      if(base>0){
        const reach=primary?.555+.024*wave:r*cos(f)+.117+.12*(1+sin(f))+.036*wave,
          contact=polar(a,reach,floor+size*.47+lift*(primary?.074:.041)).addScaledVector(d,.04*stroke).lerp(p,1-amount);
        q.lerp(contact,base);
        b.lerp(p.clone().addScaledVector(n,(primary?.24:.135)*amount).addScaledVector(d,(.048*sin(phase+1)+.085*wave)*amount),base);
        c.lerp(contact.addScaledVector(Y,(primary?.122:.11)*amount).addScaledVector(d,.056*stroke*lift*amount),base);
      }
      const marked=highlight||(focus&&primary),
        tint=marked?col(0x2edcca):primary?col(0xffe3ad):col(0xbe864e),
        axis=q.clone().sub(c).normalize();
      if(primary)primaryTips.push(q.clone());
      footTube(count++,a,p,b,c,q,size,tint);
      put(knobs,p,n,size*1.77,size*1.18,socket);
      put(knobs,p.clone().addScaledVector(n,size*.64),n,size*1.44,size*.72,tint);
      put(pads,q,axis,size*1.56,size*.46,marked?col(0xabffed):col(0xffdf9a));
      put(pads,q.clone().addScaledVector(axis,size*.33),axis,size*1.07,size*.13,col(marked?0x30c2bc:0xc47b44));
      if(primary)put(pads,q.clone().addScaledVector(axis,size*.44),axis,size*.49,size*.031,col(marked?0x0b7779:0x99512c));
      const rest=p.clone().addScaledVector(n,len);
      if(base>0)rest.lerp(polar(a,primary?.555:r*cos(f)+.117+.12*(1+sin(f)),floor+size*.47).lerp(p,1-amount),base);
      const score=rest.dot(eye)*.35-rest.dot(right)*.89-rest.dot(up)*.32+base*.1+(primary&&growth<.32?1:0);
      if(score>bestFoot){bestFoot=score;footPoint=q;}
    }
    const geo=tubes.geometry;
    geo.setDrawRange(0,count*sides*(steps-1)*6);
    geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=geo.attributes.normal.needsUpdate=true;
    for(const mesh of meshes)if(mesh.isInstancedMesh&&mesh!==spots)finish(mesh);
    const labels=[[growth<.32?'第一管足':'管足',...footPoint.toArray()],['棘（とげ）',...spinePoint.toArray()]];
    return labels;
  }
  return {root,update,primaryTips};
}
