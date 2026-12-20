/** Educational cutaway of a rod. The Gram switch compares envelope archetypes,
 * not a change occurring in a single organism. Dimensions are schematic. */
export function buildBacteria(T, gram='negative') {
  const positive=gram==='positive', R=1.73, half=1.6, tau=2*Math.PI;
  const palette={
    pili:'#788542',pg:positive?'#a581c4':'#d8a44e',mem:'#d78c87',plasmid:'#f2753a',
    flag:'#178982',rib:'#9169b7',dna:'#3074b4',cyto:'#fce5d6',
    ...(!positive?{outer:'#50a99d',peri:'#edcf8e'}:{}),capsule:'#98daca'
  };
  const V=p=>new T.Vector3(...p);
  const group=new T.Group(); group.name='bacterial-cell-3d';
  const components={};
  for(const id of Object.keys(palette)){
    const g=new T.Group();g.name=id;g.userData.partId=id;group.add(g);components[id]=g;
  }
  const mat=(color,extra={})=>new T.MeshPhongMaterial({
    color,side:T.DoubleSide,specular:0x35323f,shininess:36,...extra
  });
  const mesh=(parent,geometry,material,name)=>{
    const o=new T.Mesh(geometry,material);o.name=name;parent.add(o);return o;
  };
  const tube=(parent,points,radius,material,name,segments,sides=7,closed=false)=>{
    const curve=new T.CatmullRomCurve3(points.map(V),closed,'centripetal');
    return mesh(parent,new T.TubeGeometry(curve,segments,radius,sides,closed),material,name);
  };
  // Actual hemispherical endcaps. Analytical normals keep the seams smooth.
  function hull(r){
    const xyz=[],normals=[],tri=[],sides=44,steps=11,straight=10,last=steps*2+straight;
    // Subdivide the barrel so software painter sorting sees local, short triangles.
    for(let row=0;row<=last;row++){
      const t=Math.min(straight,Math.max(0,row-steps));
      const a=(row-t-steps)*Math.PI/(2*steps),x=half*(2*t/straight-1);
      for(let j=0;j<sides;j++){
        const b=tau*j/sides,n=[Math.sin(a),Math.cos(a)*Math.cos(b),Math.cos(a)*Math.sin(b)];
        xyz.push(x+r*n[0],r*n[1],r*n[2]);normals.push(...n);
        if(row){
          const k=(row-1)*sides+j,l=(row-1)*sides+(j+1)%sides;
          if(row>1)tri.push(k,l,k+sides);
          if(row<last)tri.push(k+sides,l,l+sides);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setIndex(tri);return g;
  }
  function layer(id,r,c,name,alpha=1){
    const o=mesh(components[id],hull(r),mat(c,{opacity:alpha,transparent:alpha<1,depthWrite:alpha===1}),name);
    Object.assign(o.userData,{layer:id,envelope:true,shellCut:true,shellRadius:r});return o;
  }
  layer('capsule',1.89,palette.capsule,'hydrated-capsule',.24).renderOrder=3;
  if(!positive){
    layer('outer',R,palette.outer,'outer-membrane');
    // Periplasm surrounds the thin sacculus. A pale translucent wash hints at its extent.
    layer('peri',1.658,palette.peri,'periplasm',.42);
    layer('pg',1.548,palette.pg,'continuous-cell-wall');
    layer('pg',1.508,'#f2da9d','peptidoglycan-inner-surface');
  }else{
    layer('pg',R,palette.pg,'continuous-cell-wall');
    layer('pg',1.477,'#d6b8e5','peptidoglycan-inner-surface');
  }
  layer('mem',1.406,palette.mem,'continuous-cell-membrane');
  layer('mem',1.354,'#f8e1d5','inner-face-of-cell-membrane');
  const cytoplasm=mesh(components.cyto,hull(1.32),
    mat(palette.cyto,{transparent:true,opacity:.105,depthWrite:false}),'cytoplasm-volume');
  cytoplasm.userData.shellCut=true;cytoplasm.renderOrder=1;

  // A single continuous chromosome, folding in a succession of irregular lobes.
  // This tube denotes the path of the entire double strand, not a single DNA strand.
  const chromosomePoints=Array.from({length:280},(_,i)=>{
    const a=tau*i/280,b=14*a+.65*Math.sin(4*a-.3)+.37*Math.cos(7*a+.7);
    const r=.26+.08*Math.sin(5*a+.6)+.057*Math.cos(4*a);
    return [(1.93+r*Math.sin(b))*Math.cos(a)+.19*Math.sin(4*a),
      (.49+r*Math.sin(b))*Math.sin(a)+.13*Math.sin(3*a+.01)+.06*Math.cos(11*a),
      .52*Math.sin(3*a+.98)+r*Math.cos(b)+.12*Math.sin(8*a+1.06)];
  });
  const chromosome=tube(components.dna,chromosomePoints,.047,mat(palette.dna),
    'closed-folded-chromosome',470,7,true);
  chromosome.userData.closedLoop=true;

  const plasmids=[
    {center:[-1.93,.87,.10],rx:.344,ry:.223,tilt:.36},
    {center:[2.00,-.84,.13],rx:.321,ry:.207,tilt:-.14}
  ];
  const plasmidAnchors=[];
  plasmids.forEach(({center:[x,y,z],rx,ry,tilt},i)=>{
    const path=Array.from({length:36},(_,j)=>{
      const a=tau*j/36,u=rx*Math.cos(a),v=ry*Math.sin(a);
      return [x+u*Math.cos(tilt)-v*Math.sin(tilt),y+u*Math.sin(tilt)+v*Math.cos(tilt),z+.072*Math.sin(2*a)];
    });
    const ring=tube(components.plasmid,path,.045,mat(palette.plasmid),'closed-plasmid-'+(1+i),54,7,true);
    ring.userData.closedLoop=true;plasmidAnchors.push(path[6]);
  });
  // A large lobe and a smaller lobe with a head/neck profile. Share their meshes
  // over the cell; only the two subunits of each ribosome receive local scales.
  const shapes=[0,1].map(k=>{
    const g=new T.SphereGeometry(1,12,8),p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const d=1+.08*Math.sin(5*x+2*y)*Math.cos(4*z)+.05*Math.sin(6*y-3*x);
      p.setXYZ(i,x*d,y*d+(k?.13*x:.09*Math.sin(4*x)),z*d*(k?1-.27*Math.exp(-22*(x-.27)**2):1));
    }
    g.computeVertexNormals();return g;
  });
  const largeMat=mat(palette.rib),smallMat=mat('#71458d'),ribosomes=[];
  let seed=80317;
  const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
  const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
  for(let attempt=0;attempt<3200&&ribosomes.length<42;attempt++){
    const p=[5.38*(random()-.5),2.37*(random()-.5),2.25*(random()-.5)];
    const dx=Math.max(0,Math.abs(p[0])-half);
    if(Math.hypot(dx,p[1],p[2])>1.196)continue;
    // Also keep the default, slightly rotated view legible.
    const projected=q=>Math.hypot(p[0]-q[0]+.16*(p[2]-q[2]),p[1]-q[1]+.11*(p[2]-q[2]));
    if(chromosomePoints.some(q=>distance(p,q)<.23||projected(q)<.19))continue;
    if(plasmids.some(q=>projected(q.center)<.52))continue;
    if(ribosomes.some(q=>distance(p,q)<.295||projected(q)<.248))continue;
    const index=ribosomes.length+1,scale=.88+random()*.18;
    const g=new T.Group();g.name='paired-ribosome-'+index;g.userData.subunitCount=2;
    g.position.set(...p);if(index>1)g.rotation.set(random()-.5,random()-.5,(random()-.5)*3.5);
    const large=mesh(g,shapes[0],largeMat,'50S'),small=mesh(g,shapes[1],smallMat,'30S');
    large.position.y=.039;large.scale.set(.123,.094,.109);
    small.position.set(.008,-.071,.008);small.scale.set(.108,.056,.091);
    g.scale.setScalar(scale);components.rib.add(g);ribosomes.push(p);
  }

  // Attachment fimbriae grow radially around the entire rod, including its endcaps.
  const piliBases=[],piliTips=[],piliMat=mat(palette.pili,{shininess:20});
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const a=tau*j/4+i*.246;
    piliBases.push({base:[-1.41+i*.69,0,0],n:[0,Math.cos(a),Math.sin(a)]});
  }
  for(const sign of [-1,1])for(let j=0;j<6;j++){
    const x=sign*(.41+.225*(j%3)),l=Math.sqrt(1-x*x),a=tau*j/6+(sign>0?.34:-.08);
    piliBases.push({base:[half*sign,0,0],n:[x,l*Math.cos(a),l*Math.sin(a)]});
  }
  piliBases.forEach(({base,n},i)=>{
    const len=.39+.195*((i*7%11)/10);
    const path=[0,.43,1].map(u=>V(base).addScaledVector(V(n),R-.018+u*len)
      .addScaledVector(V([.081*Math.sin(i),.069*Math.cos(i*.58),.065*Math.sin(1.72*i)]),u*u).toArray());
    const hair=tube(components.pili,path,.019,piliMat,'pilus-'+(i+1),5,5);
    hair.userData.shellCut=true;piliTips.push(path[2]);
  });

  // Two representative motors at different positions, not a polar pair.
  // Each hook curves away from its stator and joins a helical filament.
  const flagella=[],rodMat=mat('#275766'),hookMat=mat('#28776e'),filamentMat=mat(palette.flag);
  for(const [index,sign] of [-1,1].entries()){
    const base=V(index?[half,0,0]:[-1.18,0,0]),n=V(index?[.545,.825,-.19]:[0,-.989,-.148]).normalize();
    const at=d=>base.clone().addScaledVector(n,d);
    const g=new T.Group();g.name='flagellum-'+(index+1);components.flag.add(g);
    const axis=mesh(g,new T.CylinderGeometry(.042,.042,.69,10),rodMat,'drive-shaft');
    axis.position.copy(at(1.575));axis.quaternion.setFromUnitVectors(V([0,1,0]),n);
    for(const r of positive?[1.335,1.417]:[1.335,1.417,1.536,1.73]){
      const ring=mesh(g,new T.TorusGeometry(r<1.5?.111:.081,.031,6,14),hookMat,'basal-ring');
      ring.position.copy(at(r));ring.quaternion.setFromUnitVectors(V([0,0,1]),n);
    }
    const junction=at(1.915).add(V([sign*.274,sign*.087,-.052]));
    const hook=[at(1.82),at(1.946),junction.clone().add(V([-.134*sign,.014*sign,0])),junction];
    tube(g,hook.map(p=>p.toArray()),.055,hookMat,'curved-hook',14);
    const points=Array.from({length:121},(_,j)=>{
      const u=j/120,theta=tau*(index?3.12:3.72)*u,rad=.286*Math.min(1,u*6);
      return [junction.x*(1-u)+sign*6.21*u,
        junction.y*(1-u)+sign*.84*u+rad*Math.sin(theta)+sign*.15*Math.sin(tau*u),
        junction.z*(1-u)+rad*Math.cos(theta)-.09*u];
    });
    const filament=tube(g,points,.047,filamentMat,'long-helical-flagellum-'+(index+1),164);
    filament.userData.attachment=at(R).toArray();flagella.push(points);
  }

  const parts=[];
  function add(id,name,anchor,description,noDetail=false){
    parts.push({id,name,anchor,description,color:palette[id],detailKey:id,noDetail});
  }
  add('pili','線毛',piliTips[0],'細胞の表面に伸びる短い繊維です。ここでは周囲の物に付着する線毛を示しました。長い鞭毛と比べてみましょう。');
  add('pg','細胞壁',[-.34,positive?-1.614:-1.54,0],positive?
    'この例では細胞膜の外に厚いペプチドグリカン層があり、細胞の形を保ちます。典型的なグラム陽性菌の表層です。':
    'この例では細胞膜と外膜の間に薄いペプチドグリカン層があります。細胞の形を保ち、細胞が膨圧で破裂するのを防ぎます。');
  add('mem','細胞膜',[-.58,1.398,0],positive?
    '細胞質を囲むリン脂質二重層です。物質の出入りを調節します。':
    '内膜とも呼びます。物質の出入りを調節し、大腸菌では呼吸に関わる電子伝達系やATP合成酵素がここにあります。');
  add('plasmid','プラスミド',plasmidAnchors[0],'細胞の染色体とは別に複製されるDNAです。この例ではオレンジ色の小さな環で示しました。もたない細菌もあります。');
  add('flag','鞭毛',flagella[1][85],'根元のモーターが回転すると、曲がったフックを介してらせん状の繊維が回ります。推進力が生まれ、細菌が泳ぎます。');
  add('rib','リボソーム',ribosomes[0],'タンパク質の合成を行います。細菌の70Sリボソームは、50Sの大サブユニットと30Sの小サブユニットからなります。Sは沈降係数の単位です。');
  add('dna','核様体',chromosomePoints[66],'細菌の染色体DNAが折り畳まれている領域です。周囲に核膜がありません。この例では青い線全体が1本の環状二本鎖DNAです。');
  add('cyto','細胞質基質',[.87,.88,.12],'細胞膜の内側で、核様体やリボソームの周囲を満たしています。解糖系をはじめ、多くの代謝反応が進みます。');
  if(!positive){
    add('outer','外膜',[1.28,1.729,0],'ペプチドグリカン層の外側にある膜です。大腸菌では外膜の外側にリポ多糖が並びます。',true);
    add('peri','ペリプラズム',[1.36,-1.64,0],'内膜と外膜の間の領域です。ここには酵素などのタンパク質や薄いペプチドグリカン層があります。',true);
  }
  add('capsule','莢膜（きょうまく）',[-3.48,.07,.01],'一部の細菌に見られる、水分を多く含む外被です。主に多糖からなる例を、細胞壁より外側に半透明で示しました。',true);
  group.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(group),center=box.getCenter(V([0,0,0]));
  const radius=box.getSize(V([0,0,0])).length()/2;
  let meshCount=0,triangleCount=0;
  group.traverse(o=>{if(o.isMesh){meshCount++;triangleCount+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
  return {
    group,parts,gram:positive?'positive':'negative',center:center.toArray(),radius,
    note:(positive?'グラム陽性の桿菌の模式例です。':'大腸菌を参考にしたグラム陰性の桿菌です。')+
      '線毛・鞭毛・莢膜・プラスミドの有無や数は菌によって異なります。表層の厚さやリボソームの大きさは誇張しています。',
    metrics:{piliCount:piliBases.length,flagellaCount:flagella.length,chromosomeLoopCount:1,
      plasmidLoopCount:plasmids.length,ribosomeCount:ribosomes.length,ribosomeSubunits:2,meshCount,triangleCount,
      bounds:{min:box.min.toArray(),max:box.max.toArray()}}
  };
}
