// Human cytosolic 80S ribosome. The views use different spatial scales.
(()=>{
'use strict';
const T=THREE,V=(...a)=>new T.Vector3(...a);
const {sin,cos,PI}=Math,mix=(a,b,t)=>a+(b-a)*t;
function ramp(t,a,b){const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
function group(parent){const g=new T.Group();parent.add(g);return g}
function material(color){return new T.MeshStandardMaterial({color,roughness:.43})}
function place(root,shape,m){
 const mesh=new T.Mesh(shape,m);root.add(mesh);return mesh
}
function tube(root,m,r,points){
 const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));
 return place(root,new T.TubeGeometry(curve,Math.max(14,points.length*3),r,8),m)
}
const Y=V(0,1,0);
function connect(o,a,b,r){
 const d=V(...b).sub(V(...a));
 o.position.set(...a).addScaledVector(d,.5);
 o.scale.set(r,Math.max(.0001,d.length()),r);
 if(d.lengthSq()>1e-9)o.quaternion.setFromUnitVectors(Y,d.normalize());
}
function local(g,p){return V(...p).multiply(g.scale).applyQuaternion(g.quaternion).add(g.position).toArray()}
// Schematic 80S complex. Each polypeptide domain is a lobed volume.
// Hairpins are drawn as paired sections of a folded, continuous RNA strand.
// No atom coordinates, residue counts or precise sequence are implied.
function makeSubunits(root){
 const T=THREE,V=(...p)=>new T.Vector3(...p),{sin,cos,PI}=Math;
 function part(){const g=new T.Group();root.add(g);return g}
 const large=part(),small=part(),covers=[],proteins=[];
 // Combine the many short pieces into just a few draw calls per subunit.
 function batch(g,protein=false,cover=false){
  const pos=[],col=[],ix=[],rgb=new T.Color(),P=V();
  function add(geo,c,level=1,warp){
   rgb.set(c);const p=geo.attributes.position,offset=pos.length/3;
   for(let k=0;k<p.count;k++){
    P.fromBufferAttribute(p,k);
    const a=level*(warp?warp(P):1);
    pos.push(P.x,P.y,P.z);col.push(a*rgb.r,a*rgb.g,a*rgb.b)
   }
   for(const i of geo.index.array)ix.push(offset+i)
  }
  function finish(){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
   geo.setIndex(ix);geo.computeVertexNormals();
   const m=new T.MeshStandardMaterial({vertexColors:true,roughness:protein ? .5 : .35,side:T.DoubleSide});
   const obj=new T.Mesh(geo,m);g.add(obj);
   if(cover)covers.push(obj);
   if(protein)proteins.push(m)
  }
  return {add,finish}
 }
 const shell=new T.SphereGeometry(1,22,14),rod=new T.CylinderGeometry(1,1,1,6,1,true);
 function domains(g,base,list,cover=false){
  const b=batch(g,true,cover);
  list.forEach(([cx,cy,cz,rx,ry,rz,angle],i)=>{
   const a=cos(angle),s=sin(angle),seed=3.9*i+(cover?4:0);
   const depth=cz<-.5?.84:1;
   b.add(shell,base,depth*(1+.15*cos(2.4*i)),p=>{
    const {x,y,z}=p;
    const r=1+.14*sin(3.8*x+seed)*cos(4*y-z*2)+.09*sin(5*z+3*y+seed)*cos(4*x-2*y)
      +.065*sin(8*x+3*z)*sin(6*y+seed)+.05*cos(7*z-3*y+seed);
    const u=rx*r*(x+.14*y*z),v=ry*(r*y+.28*(x*x-.3)*sin(seed));
    p.set(cx+a*u-s*v,cy+s*u+a*v,cz+rz*(r*z+.15*x*y));
    // Local occlusion around the neighbouring packed domains.
    let shade=1;
    for(let j=0;j<list.length;j++)if(j!==i){
     const other=list[j],a=p.x-other[0],b=p.y-other[1],c=p.z-other[2];
     if(a*a+b*b+c*c>2.25)continue;
     const d=(a/other[3])**2+(b/other[4])**2+(c/other[5])**2;
     shade-=.36*Math.max(0,Math.min(1,1.64-.7*d))
    }
    return (1.11+1.09*(r-1))*Math.max(.38,shade)
   })
  });
  b.finish()
 }
 // The broad upper body has two lateral projections and a central cleft.
 domains(large,0x8061bd,[
  [-2.28,1.19,-.47,.74,.86,.86,.26],[-1.34,1.95,-.74,.93,.83,.95,.34],
  [-.21,2.41,-.61,.9,.69,1,-.1],[1.13,1.98,-.78,.91,.84,.93,-.48],
  [2.2,1.39,-.6,.78,.88,.91,-.45],[-1.52,.73,-.92,1.02,.84,.86,.56],
  [-.34,1.19,-1.09,1.15,1.08,.93,.2],[.79,.87,-1.04,.9,.86,.83,-.4],
  [1.8,.61,-.85,.75,.62,.8,-.42],[-2.86,.66,.1,.51,.44,.58,-.64],
  [-2.53,.24,.54,.65,.45,.63,-.4],[-1.9,.39,.34,.64,.51,.6,.45],
  [-1.3,.28,.4,.48,.36,.52,.08],[-2.68,1.21,.61,.54,.48,.74,.52],
  [-2.42,1.68,.55,.73,.57,.68,.14],[-1.58,2.33,.29,.7,.57,.8,.54],
  [-.81,2.77,.48,.57,.44,.63,.13],[.19,2.68,.15,.72,.62,.66,-.08],
  [1.27,2.42,.35,.87,.46,.7,-.53],[1.86,2.08,.55,.51,.42,.62,-.21],
  [2.54,1.76,.34,.7,.45,.71,.67],[2.87,1.04,.49,.51,.44,.53,-.9],
  [2.41,.57,.48,.67,.52,.63,.32],[1.91,.24,.31,.47,.43,.65,-.39],
  [1.19,.27,.27,.63,.37,.59,.28],[-.57,1.38,.23,.76,.69,.55,.48],
  [.76,1.54,.26,.76,.77,.69,.24],[-1.85,1.46,.37,.65,.83,.6,.65],
  [1.8,1.14,.39,.73,.63,.57,-.47]
 ]);
 domains(large,0x8566c7,[
  [-1.87,1.1,1.23,.7,.45,.48,.55],[-1.08,1.74,1.49,.62,.48,.53,-.73],
  [-.24,2.2,1.23,.61,.44,.6,.39],[.84,1.63,1.46,.73,.61,.59,.37],
  [1.73,.88,1.27,.58,.48,.53,.48],[-.62,.65,1.27,.54,.45,.53,.16],
  [.39,.88,1.47,.52,.36,.48,-.74]
 ],true);
 // The small body carries an offset head, a narrow neck and a raised shoulder.
 domains(small,0xad88db,[
  [-2.15,-1.47,-.18,.78,.61,.75,-.38],[-1.29,-1.3,-.54,.81,.64,.89,.42],
  [-.31,-1.61,-.65,.86,.73,.93,.1],[.86,-1.53,-.69,.82,.93,1.03,-.24],
  [1.94,-1.36,-.49,.91,.73,.86,.36],[-2.49,-1.32,.44,.57,.41,.57,.63],
  [-1.95,-.99,.4,.48,.41,.55,-.23],[-1.43,-1.81,.22,.82,.51,.83,-.76],
  [-.76,-2.17,.15,.65,.45,.64,-.08],[.19,-1.92,.23,.74,.51,.67,.06],
  [.94,-2.07,.39,.65,.52,.62,-.29],[1.74,-1.88,.38,.73,.49,.67,.35],
  [2.44,-1.42,.45,.55,.52,.55,.22],[2.15,-.92,.35,.68,.47,.69,.37],
  [1.31,-.95,.32,.56,.44,.53,.12],[.34,-1.16,.11,.71,.45,.46,.13],
  [-.91,-1.05,.2,.57,.38,.63,.31]
 ]);
 domains(small,0xb391e2,[
  [-2.16,-1.45,.96,.42,.4,.43,.74],[-.94,-1.55,1.04,.49,.43,.46,-.39],
  [-.06,-1.63,.98,.45,.39,.52,.52],[1.07,-1.41,1.06,.55,.43,.51,.69],
  [2.2,-1.27,.98,.52,.45,.41,.4]
 ],true);
 function rna(g,chains){
  const b=batch(g);
  function strand(pts,r,tone,lum=1){
   const curve=new T.CatmullRomCurve3(pts);
   b.add(new T.TubeGeometry(curve,Math.max(8,2*pts.length),r,7,false),tone,lum)
  }
  function pair(p,q,tone){
   const center=p.clone().lerp(q,.5),dir=q.clone().sub(p),length=dir.length();
   const rotation=new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize());
   b.add(rod,tone,1,r=>{r.multiply(V(.04,length,.04)).applyQuaternion(rotation).add(center);return 1})
  }
  for(const [lum,stems] of chains){
   const path=[];
   for(const [s,t,phase] of stems){
    const A=V(...s),B=V(...t),axis=B.clone().sub(A).normalize();
    const X=V(-axis.y,axis.x,0).normalize(),Y=axis.clone().cross(X);
    const count=Math.max(5,Math.ceil(A.distanceTo(B)/.139)),back=[];
    let cap;
    for(let j=0;j<=count;j++){
     const p=A.clone().lerp(B,j/count),angle=j*.57+phase;
     const radial=X.clone().multiplyScalar(.168*cos(angle)).addScaledVector(Y,.168*sin(angle));
     const l=p.clone().add(radial),r=p.clone().sub(radial);
     // A short unpaired linker connects adjacent helical stems.
     if(j===0&&path.length){
      const start=path[path.length-1];
      if(start.distanceTo(l)>.43){
       const mid=start.clone().lerp(l,.5);mid.y+=.12*sin(4*mid.x+mid.z);mid.z-=.16;
       path.push(mid)
      }
     }
     path.push(l);back.push(r);pair(l,r,j%2?0x8ddcc4:0x62c6b1);
     if(j===count)cap=radial
    }
    for(let j=1;j<5;j++)path.push(B.clone().addScaledVector(axis,.21*sin(j*PI/5)).addScaledVector(cap,cos(j*PI/5)));
    path.push(...back.reverse())
   }
   const smoothed=path.map((p,i)=>i===0||i===path.length-1?p:
    p.clone().multiplyScalar(.56).addScaledVector(path[i-1],.22).addScaledVector(path[i+1],.22));
   strand(smoothed,.086,0x0d9888,lum)
  }
  b.finish()
 }
 rna(large,[
  [1,[
   [[-2.59,.44,1.1],[-2.8,1.42,1.33],.7],
   [[-2.15,1.14,1.11],[-1.32,2.26,1.15],.1],
   [[-.59,1.16,1.22],[-.62,2.43,1.22],2.8],
   [[.16,.78,1.11],[.35,1.73,1.31],.56],
   [[.93,.43,1.08],[1.43,1.73,1.14],.12],
   [[1.78,1.24,1.1],[2.65,.96,1.18],1.01],
   [[2.29,.37,.11],[2.96,1.4,-.67],1.4],
   [[1.09,.95,-1.76],[1.89,2.01,-1.46],.2],
   [[.19,1.02,-1.99],[-.57,2.39,-1.65],1.5],
   [[-1.13,.66,-1.8],[-2.38,1.77,-1.37],2.3]
  ]],
  [1.18,[[[.14,2.14,1.08],[1.61,2.36,.91],.41]]],
  [.89,[[[-1.96,.49,1.11],[-.77,.61,1.12],2.19]]]
 ]);
 rna(small,[[1.1,[
  [[-2.16,-1.56,1.1],[-1.34,-1.04,1.18],.33],
  [[-1.05,-1.18,1.13],[-.67,-2.02,1.09],-.22],
  [[.01,-1.78,1.12],[.62,-1.07,1.08],2.65],
  [[1.17,-1.13,1.07],[1.87,-1.76,1.1],.2],
  [[1.93,-.92,-.48],[1.26,-2.05,-1.12],2.4],
  [[1.06,-1.14,-1.48],[-.42,-1.9,-1.41],.73],
  [[-.72,-1.11,-1.29],[-1.94,-1.71,-1.06],2.9]
 ]]]);
 function setStyle(cut,transparent){
  for(const m of proteins){
   if(m.transparent!==transparent){
    m.transparent=transparent;m.depthWrite=!transparent;m.needsUpdate=true;
   }
   m.opacity=transparent ? .18 : 1
  }
  for(const o of covers)o.visible=!cut
 }
 setStyle(true,false);
 return {large,small,setStyle,proteinSite:[-2.39,1.69,1.28],rnaSite:[-.62,2.32,1.45],
  smallRNA:[.52,-1.17,1.12],largeSite:[1.73,2.25,1.05],smallSite:[-1.38,-2.04,.93]}
}
function makeRibosome(root,api){
 const sphere=new T.SphereGeometry(1,20,14),cylinder=new T.CylinderGeometry(1,1,1,14);
 const ball=(g,m,p,r)=>{
  const o=place(g,sphere,m);o.position.set(...p);o.scale.setScalar(r);return o
 };
 const link=(g,m,a,b,r)=>{
  const o=place(g,cylinder,m);connect(o,a,b,r);return o
 };
 const name=(text,p,slot,color)=>api.label(text,...p,slot,color);
 const shell=group(root),sub=makeSubunits(shell),message=group(root);
 const transfer=group(root),chemistry=group(root);
 const met=material(0xf08a15),gly=material(0xe85079),blue=material(0x2e71c5),
       pale=material(0x669fe7),messageMat=material(0x107269),peptide=material(0xf6ac11);
 peptide.emissive.setHex(0x8f4700);
 const tealText='#006c62',blueText='#235ba4',metText='#9a4705',glyText='#a0274b',purple='#61358f';
 // Only a short section of mRNA is shown at the scale of the whole ribosome.
 const strand=Array.from({length:33},(_,i)=>{
  const x=(i-16)*.276;
  return [x,-.48+.18*sin(x*2)*ramp(Math.abs(x),2.3,4),.9+.09*cos(x*1.6)]
 });
 tube(message,messageMat,.091,strand);
 for(const [i,p] of strand.entries())ball(message,messageMat,p,.113+.018*sin(i*2));
 const sight=new T.Raycaster(V(),V(0,0,1),.21);
 // A time-independent view of the same subunits used in the animation.
 // Separate the subunits only for comparison of their four rRNAs.
 function stillStructure(o){
  const large=o.section===1,small=o.section===2,rna=o.section===3;
  const gap=rna?.53:large||small?0:-.155;
  sub.large.visible=!small;sub.small.visible=!large;
  sub.large.position.set(0,gap,0);sub.small.position.set(0,-gap,0);
  sub.large.rotation.set(0,0,0);sub.small.rotation.set(0,0,0);
  sub.setStyle(o.cut,o.transparent);
  message.visible=o.section===0;message.scale.setScalar(1);
  const A=p=>local(sub.large,p),B=p=>local(sub.small,p);
  const inside=o.cut||o.transparent;
  // Suppress a pointer if a different part covers its target after a turn.
  const surfaces=[];
  if(o.names&&o.rotation.x**2+o.rotation.y**2>.08){
   shell.updateWorldMatrix(true,true);
   shell.traverseVisible(m=>{if(m.isMesh&&!m.material.transparent)surfaces.push(m)})
  }
  function mark(text,p,slot,color){
   if(surfaces.length){
    sight.ray.origin.set(...p).applyMatrix4(shell.matrixWorld);
    if(surfaces.some(m=>sight.intersectObject(m,false).length))return
   }
   name(text,p,slot,color)
  }
  if(large){
   api.fit(0,1.56,0,7.65,4.27);
   mark('タンパク質',A(sub.proteinSite),'t15',purple);
   if(inside){
    mark('28S rRNA',A(sub.rnaSite),'t48',tealText);
    mark('5S rRNA',A([1.38,2.32,1.01]),'t81',tealText);
    mark('5.8S rRNA',A([-1.31,.58,1.18]),'b26',tealText)
   }
   api.status('大サブユニット（60S）','タンパク質と3種類のrRNAからなります。28S rRNAの一部が、アミノ酸どうしをペプチド結合でつなぐ反応を促します。')
  }else if(small){
   api.fit(0,-1.52,0,6.86,3.51);
   mark('タンパク質',B([-2.48,-1.25,.93]),'t18',purple);
   if(inside)mark('18S rRNA',B(sub.smallRNA),'t72',tealText);
   api.status('小サブユニット（40S）','18S rRNAとタンパク質からなります。ここでmRNAのコドンとtRNAのアンチコドンが対をつくります。')
  }else if(rna){
   api.fit(0,.32,0,7.6,7.63);
   if(inside){
    mark('28S rRNA',A(sub.rnaSite),'t24',tealText);
    mark('5S rRNA',A([1.38,2.32,1.01]),'t78',tealText);
    mark('5.8S rRNA',A([-1.31,.58,1.18]),'l57',tealText);
    mark('18S rRNA',B(sub.smallRNA),'b78',tealText)
   }else{
    mark('大サブユニット 60S',A(sub.largeSite),'t73',purple);
    mark('小サブユニット 40S',B(sub.smallSite),'b26',purple)
   }
   api.status('リボソームRNA（rRNA）',inside?'緑の鎖がrRNAです。大サブユニットには3種類、小サブユニットには1種類のrRNAが折りたたまれて収まっています。':'「タンパク質を透過」をオンにすると、大小のサブユニットの中で折りたたまれたrRNAが見えます。')
  }else{
   api.fit(0,.31,0,9.72,6.61);
   mark('大サブユニット 60S',A(sub.largeSite),'t78',purple);
   mark('小サブユニット 40S',B(sub.smallSite),'b23',purple);
   mark('タンパク質',A(sub.proteinSite),'t15',purple);
   if(inside){
    mark('rRNA',A(sub.rnaSite),'t42',tealText);
    mark('rRNA',B(sub.smallRNA),'b57',tealText)
   }
   mark('mRNA',strand[29],'b85',tealText);
   api.status('ヒトの細胞質のリボソーム（80S）','大小のサブユニットの間をmRNAが通ります。どちらのサブユニットにも、緑色のrRNAと紫色のタンパク質があります。')
  }
 }
 function structure(t,o){
  const spread=.44+.56*ramp(t,0,5)-ramp(t,18.5,24);
  const up=ramp(t,5,7.5)*(1-ramp(t,11.5,14)),down=ramp(t,12.4,15)*(1-ramp(t,18.8,22));
  const gap=.65*spread-.155*ramp(t,20,24);
  sub.large.position.set(0,gap+4.7*down,0);sub.small.position.set(0,-gap-4.7*up,0);
  sub.large.rotation.set(-.055*spread,.12*sin(PI*t/15)*spread,-.031*spread);
  sub.small.rotation.set(.055*spread,-.11*sin(PI*t/15)*spread,.03*spread);
  sub.setStyle(o.cut,o.transparent);
  const join=ramp(t,18,22);
  message.visible=join>0;message.scale.set(Math.max(.002,join),1,1);
  const A=p=>local(sub.large,p),B=p=>local(sub.small,p);
  const focus=up+down,detail=o.follow;
  const large=t>=5&&t<13,small=t>=13&&t<21;
  if(detail){
   const target=small?B(sub.smallRNA):A(sub.rnaSite);
   api.fit(...target,5.5,3.52);
   name(small?'18S rRNA':'28S rRNA',target,'t55',tealText);
   name('タンパク質',small?B(sub.smallSite):A(sub.proteinSite),'b21',purple)
  }else{
   api.fit(0,.31+1.96*up-2.55*down,0,9.65-1.76*focus,7.87-3.02*up-3.62*down);
   if(large){
    name('大サブユニット 60S',A([2.39,.59,1]),'b74',purple);
    name('タンパク質',A(sub.proteinSite),'t16',purple);
    name('28S rRNA',A(sub.rnaSite),'t49',tealText);
    if(o.cut||o.transparent){
     name('5S rRNA',A([1.38,2.32,1.01]),'t82',tealText);
     name('5.8S rRNA',A([-1.31,.58,1.18]),'b22',tealText)
    }
   }else if(small){
    name('小サブユニット 40S',B(sub.smallSite),'b26',purple);
    name('18S rRNA',B(sub.smallRNA),'t66',tealText);
    name('タンパク質',B([-2.48,-1.25,.93]),'t19',purple)
   }else{
    name('大サブユニット 60S',A(sub.largeSite),'t76',purple);
    name('小サブユニット 40S',B(sub.smallSite),'b25',purple);
    name('rRNA',A(sub.rnaSite),'t40',tealText);
    if(t<5){
     name('タンパク質',A(sub.proteinSite),'t14',purple);
     name('rRNA',B(sub.smallRNA),'b74',tealText)
    }
    if(join>.85)name('mRNA',strand[29],'b80',tealText)
   }
  }
  if(t<5)api.status('ヒトのリボソーム','大小のサブユニットには、どちらにも緑色のrRNA（リボソームRNA）と紫色のタンパク質があります。');
  else if(t<13)api.status('大サブユニット（60S）','28S・5.8S・5Sの3種類のrRNAを含みます。28S rRNAの一部が、ペプチド結合をつくる反応の中心です。');
  else if(t<21)api.status('小サブユニット（40S）','18S rRNAとタンパク質からなります。ここでmRNAの塩基配列と、それに対応するtRNAが出会います。');
  else api.status('2つが合わさって80Sに','mRNAをはさんで大小のサブユニットが組み合わさります。Sは沈みやすさを表す単位で、単純には足せません。')
 }
 // Two helical arms meet at an elbow. The bases of the anticodon at
 // the bottom and the amino acid on the 3′ end remain on the same tRNA.
 function makeTRNA(side){
  const body=group(transfer),x=side*1.125,tip=[side*.63,1.82,.06];
  const low=[side*1.17,-.92,0],elbow=[side*2.11,.82,-.12],high=[side*.97,1.62,.04];
  function stem(a,b,N,phase){
   const d=V(...b).sub(V(...a)).normalize(),u=V(0,0,1).cross(d).normalize(),w=d.clone().cross(u);
   const strands=[[],[]];
   for(let i=0;i<=N*4;i++){
    const f=i/(N*4),theta=phase+f*PI*1.32;
    const mid=V(...a).lerp(V(...b),f),v=u.clone().multiplyScalar(.23*cos(theta)).addScaledVector(w,.23*sin(theta));
    const p=mid.clone().add(v).toArray(),q=mid.clone().sub(v).toArray();
    strands[0].push(p);strands[1].push(q);
    if(i%4===2)link(body,pale,p,q,.056)
   }
   strands.forEach(ps=>tube(body,blue,.095,ps));
   return strands.map(s=>[s[0],s[s.length-1]])
  }
  const s=stem(low,elbow,7,.25),h=stem(elbow,high,7,1.19);
  tube(body,blue,.094,[s[0][1],[side*2.55,1.03,.1],[side*2.25,1.4,.2],[side*1.96,1.28,.02],h[0][0]]);
  tube(body,blue,.094,[s[1][1],[side*1.92,.45,-.17],[side*1.43,.38,.21],[side*1.36,.83,.19],[side*1.65,1.04,.04],h[1][0]]);
  tube(body,blue,.096,[h[0][1],[side*.81,1.73,.15],tip]);
  ball(body,blue,h[1][1],.1);
  // The loop is drawn in the plane of the adjacent messenger-RNA bases.
  const bases=[-1,0,1].map(k=>[x+.706*k,-1.50,.05]);
  const ends=[s[0][0],s[1][0]].sort((a,b)=>a[0]-b[0]);
  tube(body,blue,.09,[ends[0],[x-.65,-1.06,.1],[x-.86,-1.38,0],...bases,[x+.86,-1.38,0],[x+.65,-1.06,.08],ends[1]]);
  bases.forEach(p=>ball(body,blue,p,.261));
  return {body,bases,elbow,tip}
 }
 const left=makeTRNA(-1),right=makeTRNA(1);
 const letters='AUGGGC',anti='UACCCG';
 const mrna=group(transfer),triplets=[left,right].map(r=>r.bases.map(([x])=>[x,-2.30,.05]));
 const tail=(sign,k)=>[sign*(2.4+.38*k),-2.26+.21*sin(k*1.5)*sign,.055+.08*cos(k)];
 const suffix=Array.from({length:6},(_,i)=>tail(1,i)),prefix=Array.from({length:6},(_,i)=>tail(-1,5-i));
 tube(mrna,messageMat,.098,[...prefix,...triplets.flat(),...suffix]);
 for(const p of prefix.concat(suffix))ball(mrna,messageMat,p,.13);
 const paired=triplets.map((ps,i)=>{
  const g=group(mrna);
  ps.forEach(([x,y,z],k)=>{
   ball(mrna,messageMat,[x,y,z],.267);
   const gc=/[GC]/.test(letters[i*3+k]);
   for(const dx of (gc?[-.092,0,.092]:[-.059,.059]))link(g,pale,[x+dx,y+.21,z],[x+dx,y+.59,z],.023)
  });
  return g
 });
 const first=ball(transfer,met,[0,0,0],.38),second=ball(transfer,gly,[0,0,0],.38);
 const holders=[blue,blue,peptide].map(m=>place(transfer,cylinder,m));
 function carriers(t,o){
  // The optional cutaway provides context behind the two enlarged tRNAs.
  shell.visible=o.transparent;
  if(shell.visible){
   shell.scale.setScalar(1.52);shell.position.set(0,-1.53,-3.15);
   sub.setStyle(true,true);
   for(const obj of [sub.large,sub.small]){
    obj.rotation.set(0,0,0);obj.position.set(0,0,0);
    obj.children.forEach(m=>{m.material.transparent=true;m.material.depthWrite=false;m.material.opacity=.087});
   }
  }
  const land=ramp(t,4,10.5),arrival=ramp(t,12.7,20),reveal=ramp(t,4.35,7),bond=ramp(t,23.1,25.8);
  left.body.position.set(1.24*(1-land),.31*(1-land),0);
  left.body.rotation.y=.31*sin(.7*t)*(1-land);
  right.body.visible=t>=12.7;
  right.body.position.set(4.03*(1-arrival),.58*(1-arrival),.46*(1-arrival));
  right.body.rotation.z=-.22*(1-arrival);
  mrna.visible=reveal>0;mrna.position.y=-2.5*(1-reveal);
  paired[0].visible=land>.98;paired[1].visible=arrival>.98;
  const tab=(r,p)=>local(r.body,p),one=tab(left,left.tip),two=tab(right,right.tip);
  const p=[one[0]+.065+.12*bond,one[1]+.49+.41*bond,one[2]],q=[two[0]-.065,two[1]+.49,two[2]];
  first.position.set(...p);second.position.set(...q);second.visible=right.body.visible;
  holders[0].visible=bond<.5;holders[1].visible=second.visible;holders[2].visible=bond>=.5;
  connect(holders[0],one,p,.093);connect(holders[1],two,q,.093);connect(holders[2],p,q,.105);
  if(o.cut){
   for(const [i,r] of [left,right].entries()){
    if(r.body.visible)r.bases.forEach((a,k)=>api.symbol(anti[3*i+k],tab(r,a),.261));
    if(mrna.visible)triplets[i].forEach((a,k)=>api.symbol(letters[3*i+k],local(mrna,a),.267));
   }
  }
  if(o.follow)api.fit(p[0]+.45*arrival,p[1]-.57,p[2],5.2,3.55);
  else api.fit(-.26*(1-land),.59*(1-land),0,8.9+.46*(1-arrival),6.78);
  name(t<12.7?'アミノ酸':'メチオニン',p,t<12.7?'t70':'t17',metText);
  if(arrival>.27)name('グリシン',q,'t83',glyText);
  if(t<12.7)name('tRNA',tab(left,left.elbow),'t22',blueText);
  else if(t<20)name('tRNA',tab(left,left.elbow),'b11',blueText);
  else{
   name('tRNA ①',tab(left,left.elbow),'b13',blueText);
   name('tRNA ②',tab(right,right.elbow),'b87',blueText)
  }
  if(bond>.55)name('ペプチド結合',V(...p).lerp(V(...q),.5).toArray(),'t50','#9a5000');
  if(t<12.7&&o.cut)name('アンチコドン',tab(left,left.bases[0]),'b22',blueText);
  if(t>=20)name('mRNA',[0,-2.3,.05],'b50',tealText);
  else if(land>.62){
   name('mRNA',tail(1,2),'b86',tealText);
   if(t<12.7&&o.cut)name('コドン',triplets[0][1],'b52',tealText);
   else if(o.cut)name('コドン',triplets[1][1],'b54',tealText)
  }else if(!o.cut)name('3′末端',one,'b66',blueText);
  if(t<5)api.status('アミノ酸を運ぶtRNA','tRNA（転移RNA）はL字形に折りたたまれています。一方の端にアミノ酸が結合し、反対側にアンチコドンがあります。');
  else if(t<13)api.status('mRNAと向き合う','mRNAの連続する3つの塩基がコドンです。メチオニンを運ぶtRNAのアンチコドンが、AUGと対合します。');
  else if(t<20)api.status('次のアミノ酸が届く','次のコドンはGGCです。グリシンを運ぶtRNAがリボソームに入り、対応する塩基どうしが対合します。');
  else if(t<24.5)api.status('2つのアミノ酸が並ぶ','tRNA①が運んだメチオニンと、tRNA②が運んだグリシンが、大サブユニットの反応中心で近づきます。');
  else api.status('ペプチド結合ができる','メチオニンがtRNA①から離れ、グリシンとつながります。「ペプチド結合」の画面で、つながった部分を見てみましょう。')
 }
 // Every entry corresponds to a single atom. O1 and O2 belong to the
 // 3′ ends of the two tRNAs. Only the rest of each RNA is schematic.
 const atomStyle={
  C:[material(0x334956),.374],N:[material(0x2956b4),.389],
  H:[material(0xd6e4ef),.276,'#163653'],O:[material(0xd8483d),.356],
  S:[material(0xeabb32),.40,'#4a3300']
 };
 const bondMat=material(0x718492);
 // Coordinates are laid out to separate the projected bonds in the initial
 // view. Keep the L configuration of the first alpha carbon (H in front).
 const donor={
  C:[0,0,0],O:[0,1.14,0],Ca:[-1.16,-.67,0],Ha:[-1.11,.19,.88],
  Np:[-2.36,.02,-.17],Hn1:[-3.19,-.47,.04],Hn2:[-2.55,.94,.38],Hn3:[-1.76,.72,-.81],
  Cb:[-1.42,-1.99,-.46],Hb1:[-.57,-2.39,-.12],Hb2:[-1.99,-1.27,-1.12],
  Cg:[-2.81,-2.20,-.13],Hg1:[-3.29,-1.39,-.54],Hg2:[-2.43,-3.02,.60],
  S:[-3.42,-3.60,-.70],Ce:[-4.78,-3,-.30],
  He1:[-5.35,-3.80,-.57],He2:[-4.78,-2.05,-.79],He3:[-5.58,-2.79,.55]
 };
 const acceptor={
  Ng:[0,0,0],Hn:[.01,-.95,0],Cx:[1.19,.68,0],
  Hx1:[.77,1.56,.61],Hx2:[1.78,1.47,-.62],
  Cy:[2.38,0,.04],Oy:[3.39,.58,.04],O2:[2.38,-1.19,.02]
 };
 const atoms={};
 for(const id of [...Object.keys(donor),...Object.keys(acceptor),'O1','Ht']){
  const [m,r,ink]=atomStyle[id[0]];
  atoms[id]={tag:id==='Np'?'N⁺':id[0],r,ink,body:ball(chemistry,m,[0,0,0],r)}
 }
 const stick=()=>place(chemistry,cylinder,bondMat);
 const fixed=[
  ['Ca','Np'],['Np','Hn1'],['Np','Hn2'],['Np','Hn3'],['Ca','Ha'],['Ca','C'],
  ['Ca','Cb'],['Cb','Hb1'],['Cb','Hb2'],['Cb','Cg'],['Cg','Hg1'],['Cg','Hg2'],
  ['Cg','S'],['S','Ce'],['Ce','He1'],['Ce','He2'],['Ce','He3'],
  ['Ng','Hn'],['Ng','Cx'],['Cx','Hx1'],['Cx','Hx2'],['Cx','Cy'],['Cy','O2']
 ].map(([a,b])=>[a,b,stick()]);
 const doubles=[['C','O'],['Cy','Oy']].map(([a,b])=>[a,b,[stick(),stick()]]);
 const ester=stick(),xhLink=stick(),newBond=place(chemistry,cylinder,peptide);
 // Simplified 3′ ends. The terminal oxygen belongs to the tRNA; it
 // stays attached to that tRNA before, during and after acyl transfer.
 const ends=Array.from({length:2},()=>{
  const s=-1;
  const g=group(chemistry);
  const attach=[s*.28,-.71,-.08];
  link(g,blue,[0,0,0],attach,.093);
  const path=[attach,[s*.71,-1.14,.03],[s*.84,-1.6,.28],[s*.49,-1.99,.12],[s*.56,-2.45,-.14],[s*1.08,-2.85,-.12]];
  const flank=[[s*1.49,-1.93,-.07],[s*1.28,-2.29,.21],[s*1.61,-2.69,.25],[s*1.65,-3.01,-.13]];
  tube(g,blue,.14,path);tube(g,blue,.13,flank);
  for(let j=0;j<path.length;j++)ball(g,blue,path[j],j===0?.207:.161);
  for(let j=0;j<3;j++)link(g,pale,path[j+3],flank[j],.058);
  ball(g,blue,flank[0],.149);ball(g,blue,flank[flank.length-1],.139);
  g.scale.setScalar(.53);return {g,anchor:path[3]}
 });
 function reaction(t,o){
  const approach=ramp(t,4,11.8),swap=ramp(t,11.8,15.3),apart=ramp(t,17,22);
  const gap=3.01-.59*approach-1.21*swap;
  const p={...donor},joined=swap>=.5;
  for(const [key,[x,y,z]] of Object.entries(acceptor))p[key]=[gap+x,y-.69,z];
  const release=ramp(swap,0,.62);
  p.O1=[1.03-.70*release-.15*apart,-.67-1.70*release-.62*apart,-.10-.53*sin(PI*swap)];
  // Compare the hydrogen occupancies of N and O on either side of the
  // reaction. A direct N-to-O proton flight would misrepresent the relay.
  p.Ht=joined?[p.O1[0]+.86,p.O1[1]-.28,p.O1[2]+.2]:[gap-.76,-.12,.31];
  for(const [key,{tag,body,r,ink}] of Object.entries(atoms)){
   body.position.set(...p[key]);
   if(o.cut)api.symbol(tag,p[key],r,ink)
  }
  for(const [a,b,m] of fixed)connect(m,p[a],p[b],b[0]==='H'?.051:.076);
  for(const [i,j,links] of doubles){
   const a=V(...p[i]),b=V(...p[j]);
   const offset=b.clone().sub(a).cross(V(0,0,1)).normalize().multiplyScalar(.099);
   links.forEach((m,k)=>{
    const side=k?1:-1;
    connect(m,a.clone().addScaledVector(offset,side).toArray(),b.clone().addScaledVector(offset,side).toArray(),.05)
   })
  }
  ends[0].g.position.set(...p.O1);ends[1].g.position.set(...p.O2);
  // One ester bond gives way to one amide bond. Do not draw a carbon
  // with five simultaneous bonds, even when the user pauses or scrubs.
  ester.visible=!joined;newBond.visible=joined;
  connect(ester,p.C,p.O1,.078*(1-.85*ramp(swap,.04,.5)));
  connect(xhLink,joined?p.O1:p.Ng,p.Ht,.051);
  connect(newBond,p.C,p.Ng,.061+.059*ramp(swap,.5,.9));
  const middle=V(...p.C).lerp(V(...p.Ng),.5).toArray();
  if(o.follow)api.fit(middle[0],-.50,0,5.92,4.55);
  else api.fit((gap-2.19)/2,-1.57,0,10.23+gap,7.18);
  if(joined)api.label('ペプチド結合',...middle,o.follow?'t50':'t54','#9a5104',[middle[0],1.25,0]);
  if(!o.follow&&(t<5||t>=20)){
   api.label('メチオニン',...p.Np,'t19',metText,[-3.50,.92,-.14]);
   api.label('グリシン',...p.Cx,'t82',glyText,[p.Cx[0]+.06,1.21,0])
  }else{
   api.label('炭素 C',...p.C,o.follow?'t16':'t28','#334956',[-.68,1.20,0]);
   api.label('窒素 N',...p.Ng,'t81','#214891',[gap+.03,1.13,0])
  }
  if(!o.follow){
   name('tRNA ①',local(ends[0].g,ends[0].anchor),'b46',blueText);
   name('tRNA ②',local(ends[1].g,ends[1].anchor),'b85',blueText)
  }
  if(t<5)api.status('結合前の2つのアミノ酸','グリシンの青い窒素（N）を見てみましょう。水素（H）が2個、別々の結合でつながっています。');
  else if(t<11)api.status('どこがつながる？','メチオニンのカルボニル基の炭素（C）と、グリシンのアミノ基の窒素（N）に注目しましょう。');
  else if(t<15.3)api.status('結合のつなぎ替え','大サブユニットのrRNAが反応を促します。メチオニンとtRNA①の結合が切れ、CとNの間に結合ができます。');
  else if(t<21)api.status('ペプチド結合ができる','金色の線が新しいペプチド結合です。グリシンの窒素（N）に結合している水素（H）は1個になりました。');
  else api.status('2つ目のtRNAに残る','できたジペプチドはグリシン側でtRNA②につながっています。tRNA①の末端では酸素（O）に水素（H）が結合しています。')
 }
 let previous=-1;
 return (t,o)=>{
  if(o.mode!==previous){
   shell.position.set(0,0,0);shell.scale.setScalar(1);
   sub.large.visible=sub.small.visible=true;
   for(const g of [sub.large,sub.small])for(const m of g.children){
    m.material.transparent=false;m.material.opacity=1;m.material.depthWrite=true;m.material.needsUpdate=true
   }
   previous=o.mode
  }
  shell.visible=o.mode===0||o.mode===3;message.visible=false;transfer.visible=o.mode===1;chemistry.visible=o.mode===2;
  if(o.mode===3)stillStructure(o);
  else if(o.mode===0)structure(t,o);
  else if(o.mode===1)carriers(t,o);
  else reaction(t,o)
 }
}
window.organelleLessons=window.organelleLessons||{};
window.organelleLessons.ribosome={factory:makeRibosome,modes:[
 ['構造とrRNA','rRNAを拡大','','大サブユニットと小サブユニットに共通する物質は何だろう。タンパク質を透かして比べてみよう。',
  ['0d9888 rRNA（リボソームRNA）','8061bd 大サブユニットのタンパク質','ae8cdb 小サブユニットのタンパク質','107269 mRNA（伝令RNA）']],
 ['tRNAとアミノ酸','アミノ酸を拡大','','tRNAのどちら側がmRNAと向き合い、どちら側にアミノ酸が付いているだろう。',
  ['2e71c5 tRNA（転移RNA）','107269 mRNA（伝令RNA）','f08a15 メチオニン','e85079 グリシン','f6ac11 ペプチド結合']],
 ['ペプチド結合','結合部を拡大','','グリシンの窒素に結合する水素は、ペプチド結合ができる前と後で何個ずつだろう。',
  ['334956 C（炭素）','2956b4 N（窒素）','d8483d O（酸素）','d6e4ef H（水素）','eabb32 S（硫黄）','2e71c5 tRNAの末端','f6ac11 新しいペプチド結合']]
 ],steps:[
 [[0,'全体'],[5,'大 60S',7.6],[13,'小 40S',15],[21,'80S',24]],
 [[0,'tRNAの形'],[5,'塩基の対合',10.5],[13,'次のtRNA',17],[20,'アミノ酸',20.2]],
 [[0,'結合前'],[11,'つなぎ替え',13.6],[15.3,'結合後',21.6]]
 ]};
})();
