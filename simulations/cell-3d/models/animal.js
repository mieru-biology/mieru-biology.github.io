// An educational 3D model. Dimensions and colours distinguish structures;
// they are not a reconstruction of one measured cell.
export function buildAnimal(T) {
  const root = new T.Group();
  root.name = 'animal-cell';
  const V = (p) => new T.Vector3(...p);
  const colour = {
    mem: '#d67a9d', nuc: '#9262c2', nucleolus: '#703395', pore: '#623585', chrom: '#ab70b9',
    rer: '#73b2d6', rib: '#c6a0dc', mito: '#f59143',
    ser: '#439eb2', gol: '#ebb137', lys: '#9cb957', perox:'#bb7a41', cent: '#9661b3',
    micro:'#2e8494', actin:'#de6885', inter:'#8180ba', cyto:'#e2c4be'
  };
  const makePart = (id) => {
    const g = new T.Group(); g.name = id; g.userData.partId = id;
    root.add(g); return g;
  };
  const groups = Object.fromEntries(Object.keys(colour).map(id => [id, makePart(id)]));
  const mat = (color, extra = {}) => new T.MeshPhongMaterial({
    color, specular: 0x393442, shininess: 37, side: T.DoubleSide, ...extra
  });
  const mesh = (parent, geometry, color, extra = {}) => {
    const m = new T.Mesh(geometry, mat(color, extra)); parent.add(m); return m;
  };
  const sphere = new T.SphereGeometry(1, 32, 20);
  const smallSphere = new T.SphereGeometry(1, 16, 10);
  function ellipsoid(parent, pos, scale, color, extra = {}, small = false) {
    const m = mesh(parent, small ? smallSphere : sphere, color, extra);
    m.position.set(...pos); m.scale.set(...scale); return m;
  }
  function tube(parent, points, radius, color, options = {}) {
    const curve = new T.CatmullRomCurve3(points.map(V), !!options.closed, 'centripetal');
    const m = mesh(parent, new T.TubeGeometry(curve, options.segments || Math.max(16, Math.min(84, points.length * 7)), radius, options.radialSegments || 8, !!options.closed), color, options.material || {});
    return m;
  }
  // Closed parameterised surfaces give ER/Golgi sacs actual depth.
  function surface(parent, fn, nu, nv, color, extra = {}) {
    const positions = [], indices = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) positions.push(...fn(i / nu, j / nv));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j, b = a + nv + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    g.setIndex(indices); g.computeVertexNormals();
    return mesh(parent, g, color, extra);
  }
  function hollowTube(parent, a, b, outer, inner, color, segments = 12) {
    const va = V(a), vb = V(b), axis = vb.clone().sub(va), length = axis.length();
    const positions = [], indices = [];
    // Outer and inner walls plus annular end faces, all in one mesh.
    for (const [r, z] of [[outer, -length/2], [outer, length/2], [inner, -length/2], [inner, length/2]]) {
      for (let j = 0; j <= segments; j++) {
        const t = j * Math.PI * 2 / segments;
        positions.push(r * Math.cos(t), r * Math.sin(t), z);
      }
    }
    const n = segments + 1;
    const quad = (a,b,c,d) => indices.push(a,b,c,a,c,d);
    for (let j=0;j<segments;j++) {
      quad(j,j+1,n+j+1,n+j);
      quad(2*n+j,3*n+j,3*n+j+1,2*n+j+1);
      quad(j,2*n+j,2*n+j+1,j+1);
      quad(n+j,n+j+1,3*n+j+1,3*n+j);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setIndex(indices); geo.computeVertexNormals();
    const m = mesh(parent,geo,color);
    m.position.copy(va).lerp(vb,.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),axis.normalize());
    return m;
  }
  // A rounded, irregular profile, shared by all ribosomes at this scale.
  const subunitShapes=[1,-1].map(sign=>{
    const shape=new T.SphereGeometry(1,20,14),p=shape.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const r=1+.10*Math.sin(4*x+sign)*Math.cos(3*z)+.09*Math.sin(4*y-2*z);
      p.setXYZ(i,x*r+.12*y*sign,sign*y<0?y*.67:y*r,z*r);
    }
    shape.computeVertexNormals(); return shape;
  });
  let ribosomeCount = 0;
  function ribosome(pos, scale=.1, rotation=[0,0,0]) {
    const g = new T.Group();
    g.name = 'ribosome-'+(++ribosomeCount);
    g.userData.subunits = 2;
    g.position.set(...pos); g.rotation.set(...rotation);
    const large=mesh(g,subunitShapes[0],'#945eaf',{shininess:23});
    large.position.y=.31*scale;large.scale.set(scale,scale*.81,scale*.87);
    const small=mesh(g,subunitShapes[1],'#653e90',{shininess:26});
    small.position.set(-.08*scale,-.46*scale,.08*scale);
    small.scale.set(scale*.85,scale*.54,scale*.67);
    for(const part of [small,large])part.userData.attached=ribosomeCount<=30;
    g.userData.attached=ribosomeCount<=30;
    groups.rib.add(g); return g;
  }

  // Softly irregular cell surface, retaining the approved pink/lavender palette.
  const envelopeGeometry = new T.SphereGeometry(1,108,66);
  const ep = envelopeGeometry.attributes.position;
  for(let i=0;i<ep.count;i++){
    const x=ep.getX(i),y=ep.getY(i),z=ep.getZ(i);
    const wobble=1+.026*Math.sin(3*Math.atan2(y,x))*Math.hypot(x,y)+.018*z*y
      +.019*Math.sin(7*y+4*x)*Math.sin(6*z-3*y)+.009*Math.sin(16*x+2*z)*Math.sin(12*y+3*z);
    // Fine undulations stay attached to both sides of the membrane.
    const relief=.008*Math.sin(23*x+11*y-6*z)*Math.cos(15*y-7*x+9*z)
      +.004*Math.sin(20*z+16*y-3*x);
    ep.setXYZ(i,5.03*x*(wobble+relief),3.47*y*(wobble+relief),
      2.22*z*(1+.035*x+.021*Math.sin(11*x-6*y)+relief));
  }
  envelopeGeometry.computeVertexNormals();
  const membrane=mesh(groups.mem,envelopeGeometry,colour.mem,{shininess:42,specular:0x533140});
  membrane.userData.envelope=true; membrane.userData.shellCut=true;
  membrane.name='cell-membrane';
  const inside=mesh(groups.mem,envelopeGeometry.clone(),'#f8dfe4',{specular:0x30212b,shininess:21});
  inside.scale.set(.977,.97,.962);
  inside.userData.envelope=true; inside.userData.shellCut=true;
  inside.name='inner-face-of-cell-membrane';

  // A tinted volume indicating the cytosolic space. Optically very light
  // so that its front face does not hide the membranes and filaments.
  const fluid=mesh(groups.cyto,envelopeGeometry,'#f0ccad',{transparent:true,opacity:.065,depthWrite:false,shininess:9});
  fluid.scale.set(.973,.967,.96);fluid.name='cytosol-volume';
  fluid.userData.skipPick=true;fluid.userData.shellCut=true;

  // Nucleus: double envelope, a visible nucleolus and spatial chromatin loops.
  const nc=[-1.58,.30,-.05], nr=[1.48,1.53,1.24];
  // Each patch of a subdivided cubed sphere wraps around a physical opening.
  // The two membranes share a channel at every pore. No sphere blocks the lumen.
  const envelope = [[],[]], envelopeFaces=[], tau=2*Math.PI;
  // Two octameric rims surround each channel. Reuse one low-poly mesh
  // for each side, with the centre open for the entire passage.
  const poreRings=[1,-1].map(side=>{
    const rim=new T.TorusGeometry(.090,.029,5,24),v=rim.attributes.position;
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),y=v.getY(i),scale=1+.066*Math.cos(8*Math.atan2(y,x));
      v.setXYZ(i,x*scale,y*scale,v.getZ(i)*.72);
    }
    rim.computeVertexNormals();
    const band=new T.InstancedMesh(rim,mat(side>0?'#a679c9':'#8c60b0',{shininess:25}),24);
    band.name=side>0?'cytoplasmic-pore-rings':'nuclear-pore-rings';
    band.userData.shellCut=true;
    groups.pore.add(band);
    return band;
  });
  let pores=0, poreAnchor;
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
    for(const u of [-.5,.5])for(const v of [-.5,.5]){
      const direction=(a,b)=>{
        const q=[0,0,0];q[axis]=sign;q[(axis+1)%3]=a;q[(axis+2)%3]=b;
        return V(q).normalize();
      };
      const normal=direction(u,v),tangent=direction(u+.1,v).cross(normal).normalize();
      const bitangent=normal.clone().cross(tangent);
      const outer=normal.clone().multiply(V(nr)).add(V(nc));
      const inner=normal.clone().multiply(V(nr)).multiplyScalar(.942).add(V(nc));
      const passage=outer.clone().sub(inner).normalize();
      const ringStart=envelope[0].length/3;
      for(let j=0;j<=24;j++){
        // Keep the boundary samples identical on neighbouring patches.
        const corner=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]];
        const side=Math.floor(j/6)%4,t=(j%6)/6;
        const edge=k=>.5*((1-t)*corner[side][k]+t*corner[side+1][k]);
        const border=direction(u+edge(0),v+edge(1));
        const a=Math.atan2(border.dot(bitangent),border.dot(tangent));
        const hole=normal.clone().addScaledVector(tangent,.062*Math.cos(a))
          .addScaledVector(bitangent,.062*Math.sin(a)).normalize();
        for(let k=0;k<=4;k++){
          const d=hole.clone().lerp(border,k/4).normalize().multiply(V(nr));
          envelope[0].push(...d.clone().add(V(nc)).toArray());
          envelope[1].push(...d.multiplyScalar(.942).add(V(nc)).toArray());
          if(k===4||j===24)continue;
          const i=ringStart+j*5+k;
          if(sign===1)envelopeFaces.push(i,i+1,i+5,i+1,i+6,i+5);
          else envelopeFaces.push(i,i+5,i+1,i+1,i+5,i+6);
        }
      }
      const channel=hollowTube(groups.pore,inner.clone().addScaledVector(passage,-.034).toArray(),
        outer.clone().addScaledVector(passage,.037).toArray(),.121,.053,colour.pore,8);
      channel.name='nuclear-pore-'+(++pores); channel.userData.nuclearPore=true;channel.userData.shellCut=true;
      [outer,inner].forEach((point,i)=>{
        const transform=new T.Matrix4().makeRotationFromQuaternion(channel.quaternion);
        transform.setPosition(point.clone().addScaledVector(passage,i?-.036:.039));
        poreRings[i].setMatrixAt(pores-1,transform);
      });
      if(axis===1&&sign===1&&u===-.5&&v===-.5)poreAnchor=outer.toArray();
    }
  }
  // A single enlarged complex is centred at the selected pore in both
  // eukaryotic cells. Its axial direction points from nucleus to cytosol.
  const npc=new T.Group();npc.name='pore-unit';groups.pore.add(npc);
  const poreAxis=V(poreAnchor).sub(V(nc)).normalize();
  npc.position.copy(V(poreAnchor).addScaledVector(poreAxis,-.041));
  npc.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),poreAxis);
  const polar=(r,a,z)=>[r*Math.cos(a),r*Math.sin(a),z];
  const ring=(z,radius,w,c,name)=>{
    const m=mesh(npc,new T.TorusGeometry(radius,w,10,64),c,{shininess:23});
    m.position.z=z;m.name=name;
  };
  ring(.058,.089,.020,'#774797','cytoplasmic-ring');
  ring(-.058,.089,.020,'#613789','nuclear-ring');
  ring(0,.066,.014,'#ce8de0','inner-ring');
  ring(-.197,.060,.006,'#7e52a3','basket-ring');
  for(let k=0;k<8;k++){
    const t=tau*k/8;
    const bead=(r,z,size,c)=>{
      const part=ellipsoid(npc,polar(r,t,z),size,c,{shininess:28});
      part.rotation.z=t;
    };
    bead(.083,0,[.034,.032,.053],'#8852ad');
    bead(.096,.056,[.036,.038,.025],'#bc83d3');
    bead(.096,-.056,[.033,.039,.025],'#995abb');
    const strand=(pts,w,c,n)=>{
      const m=tube(npc,pts,w,c,{segments:16,radialSegments:8});m.name=n;
    };
    strand([polar(.091,t,-.065),polar(.084,t,-.105),polar(.064,t,-.161),polar(.06,t,-.197)],.0048,'#8451ac','basket-filament');
    const end=polar(.121+.018*Math.sin(k*3),t+.12*Math.cos(k*2),.161+.014*Math.sin(4*k));
    strand([polar(.093,t,.065),polar(.091,t+.04,.104),polar(.116,t-.04,.135),end],.006,'#ab69c1','cytoplasmic-filament');
    ellipsoid(npc,end,[.0065,.0065,.0065],'#b073c8',{},true);
  }
  npc.userData.labels=[['細胞質側の繊維',polar(.114,.1,.14)],['中央の通路',[0,0,.01]],['核内側のかご状構造',polar(.06,Math.PI,-.18)]];
  npc.traverse(m=>{if(m.isMesh)m.userData.isolatedOnly='pore';});
  for(let i=0;i<2;i++){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(envelope[i],3));
    geo.setIndex(envelopeFaces);
    const normals=envelope[i].map((n,k)=>(n-nc[k%3])/(nr[k%3]**2));
    geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.normalizeNormals();
    const n=mesh(groups.nuc,geo,i?'#d9b8e7':colour.nuc,{shininess:48});
    n.userData.shellCut=true;n.userData.layer=i?'nucInner':'nucOuter';n.name='nuclear-envelope';
  }
  const nucleolus=mesh(groups.nucleolus,new T.SphereGeometry(1,56,40),colour.nucleolus,{shininess:16,vertexColors:true});
  nucleolus.position.set(-1.62,.20,.35);nucleolus.scale.set(.49,.53,.46);
  const np=nucleolus.geometry.attributes.position, pigment=[];
  for(let j=0;j<np.count;j++){
    const x=np.getX(j),y=np.getY(j),z=np.getZ(j);
    const low=Math.sin(x*5+2*y)*Math.cos(y*4-z*3)+.43*Math.sin(7*z+x*4);
    const grain=Math.cos(x*22-y*3+z*6)*Math.sin(17*z+11*y);
    const r=1+.063*low+.018*grain;
    np.setXYZ(j,x*r,y*r,z*r);const shade=1+.19*grain+.11*low;pigment.push(shade,shade,shade);
  }
  nucleolus.geometry.computeVertexNormals();
  nucleolus.geometry.setAttribute('color',new T.Float32BufferAttribute(pigment,3));
  // Irregular open segments of chromatin, kept inside the inner nuclear membrane.
  for(let k=0;k<6;k++){
    const points=[];
    for(let j=0;j<=40;j++){
      const a=.91*k+j*.095,theta=3.4*a+.88*k;
      const radial=.90+.14*Math.sin(theta)+.128*Math.cos(theta*2.65)+.045*Math.sin(theta*5+1.6*k);
      points.push([nc[0]+radial*Math.cos(a)+.10*Math.sin(2*theta),
        nc[1]+radial*1.07*Math.sin(a)+.075*Math.cos(2.8*theta),
        nc[2]+.34*Math.sin(theta)+.21*Math.cos(theta*.74)+.28*Math.cos(2*k)]);
    }
    for(const p of points){
      const d=Math.hypot(...p.map((n,i)=>(n-nc[i])/nr[i]));
      if(d>.883)for(let i=0;i<3;i++)p[i]=nc[i]+(p[i]-nc[i])*.883/d;
    }
    tube(groups.chrom,points,.0265,k%2?'#a45fb4':'#b678bc',{segments:112,radialSegments:7});
  }

  // Three broad flattened cisternae, connected to one another and the nuclear envelope.
  // Their ends are rounded caps, not disconnected parallel lines.
  const erRadii=[1.80,2.18,2.56], erWidths=[.091,.091,.082];
  const start=-1.55,end=.79;
  const erPoint=(r,theta,z=.08)=>[nc[0]+r*Math.cos(theta),nc[1]+r*.93*Math.sin(theta),z+.047*Math.sin(2*theta)+.042*Math.sin(5*theta+r)];
  const signedPow=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e);
  const capWidth=.091;
  erRadii.forEach((r,layer)=>{
    const width=erWidths[layer],depth=.48-.037*layer,angle=end-start;
    const sheet=(theta,phi,shrink=1)=>{
      const w=signedPow(Math.sin(phi),.78),u=signedPow(Math.cos(phi),.82);
      const depthAtTheta=depth*(.95+.087*Math.cos(5*theta+layer*1.4)+.058*Math.sin(11*theta));
      const profile=width*(.85+.34*Math.pow(w,6)+.08*Math.cos(9*theta+layer*.82));
      const rc=r+profile*u*shrink+.034*Math.sin(6*theta+layer*.75)+
        .056*w*Math.cos(3*theta+layer)*shrink+.018*Math.cos(w*6+4*theta);
      return erPoint(rc,theta,.05+depthAtTheta*w*shrink+.094*Math.cos(3*theta+layer*.54));
    };
    const sac=surface(groups.rer,(u,v)=>{
      const a=u*1.16-.08,s=Math.max(0,Math.abs(a-.5)-.5)*Math.PI/.16;
      const theta=start+angle*Math.min(1,Math.max(0,a))+(u<.5?-1:1)*Math.sin(s)*capWidth/r;
      return sheet(theta,tau*v,Math.cos(s));
    },76,24,['#448bb9','#589fc8','#6cb0d0'][layer],{shininess:26});
    sac.name='rough-er-cisterna-'+(layer+1);
    sac.userData.cisterna=layer+1;
    // Follow the actual local tangent plane. The large subunit abuts the
    // cytosolic surface. Sample the shoulders as well as the front edge.
    for(let j=0;j<10;j++){
      const theta=start+.09+angle*.89*(j+.17*Math.sin(4*j+2*layer))/9;
      const phi=Math.PI/2+.53*Math.sin(j*4+layer*2)+.12;
      const p=V(sheet(theta,phi));
      const along=V(sheet(theta+.005,phi)).sub(V(sheet(theta-.005,phi)));
      const across=V(sheet(theta,phi+.005)).sub(V(sheet(theta,phi-.005)));
      const normal=along.cross(across).normalize();
      if(normal.z<0)normal.negate();
      const size=.081+((j+layer)%3)*.0045;
      const g=ribosome(p.clone().addScaledVector(normal,.89*size).toArray(),size);
      g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),normal.negate());g.rotateY(2.39*j);
      if(layer===2&&j===6)groups.rer.userData.labels=[['付着リボソーム',g.position.toArray()],['扁平な袋',sheet(-1.14,.12)]];
    }
  });
  const neck=surface(groups.rer,(u,v)=>{
    const t=tau*v,w=.162+.112*Math.pow(2*u-1,2);
    const p=erPoint(1.453+.38*u,.38+w*Math.cos(t)/1.58,.081+w*1.25*Math.sin(t));
    if(u===0){const d=Math.hypot(...p.map((n,i)=>(n-nc[i])/nr[i]));return p.map((n,i)=>nc[i]+(n-nc[i])*.988/d);}
    return p;
  },14,26,colour.rer,{shininess:18});
  neck.name='nuclear-envelope-to-er-neck';
  const erBridges=[];
  for(let i=0;i<2;i++)for(const theta of [-1.00,.43]){
    const points=[erPoint(erRadii[i]-.03,theta),erPoint((erRadii[i]+erRadii[i+1])/2,theta+.025),erPoint(erRadii[i+1]+.03,theta)];
    const bridge=tube(groups.rer,points,.15,colour.rer,{segments:14,radialSegments:12});
    bridge.name='er-intercisternal-bridge'; erBridges.push(points);
  }

  // A compact branched smooth ER network, continuous with the rough ER.
  const serPaths=[
    [erPoint(2.18,end),[.24,1.94,.02],[.56,2.03,.08],[.91,1.80,.16]],
    [[.56,2.03,.08],[.53,2.40,-.04],[.82,2.65,-.14]],
    [[.91,1.80,.16],[1.20,1.59,.14],[1.36,1.27,.11]],
    [[.56,2.03,.08],[.86,2.27,.22],[1.14,2.13,.14],[.91,1.80,.16]],
    [[.86,2.27,.22],[1.22,2.48,.18],[1.50,2.42,.06]],
    [[1.14,2.13,.14],[1.44,1.97,.02],[1.20,1.59,.14]],
    [[1.44,1.97,.02],[1.67,1.77,-.12]],
    [erPoint(1.80,end),[-.10,1.95,-.02],[.24,1.94,.02]],
    [[.82,2.65,-.14],[.88,2.81,.14],[1.33,2.75,.26],[1.50,2.42,.06]],
    [[.88,2.81,.14],[.44,2.82,.29],[.23,2.57,.27],[.53,2.40,-.04]],
    [[1.67,1.77,-.12],[1.73,2.01,-.34],[1.45,2.42,-.46],[1.14,2.13,.14]],
    [[.53,2.40,-.04],[.19,2.31,-.33],[.24,1.94,.02]],
    [erPoint(2.56,end),[.38,2.11,-.12],[.56,2.03,.08]]
  ];
  serPaths.forEach((p,i)=>{const m=tube(groups.ser,p,.074+(i%3)*.007,colour.ser,{segments:18,radialSegments:8});m.name='smooth-er-tubule';});
  for(const p of [serPaths[1].at(-1),serPaths[4].at(-1),serPaths[6].at(-1)]){
    ellipsoid(groups.ser,p,[.109,.109,.109],'#8cc8e3',{},true);
  }

  // The Golgi cis side faces the ER. Its trans side and budding vesicles face the cell edge.
  // Closed flattened sacs with swollen rims, a shallow bowl and local curvature.
  const golPalette=['#ba722a','#d88b28','#eca62d','#f5b939','#f7c959'];
  const golAt=(layer,t,phi)=>{
    const r=Math.sin(t),cs=Math.cos(t);
    const q=r*Math.cos(phi),w=r*Math.sin(phi);
    const undulation=(Math.sin(5*phi+.78*layer)+.52*Math.cos(8*phi-layer))*.046*r**4;
    const x=2.02+.246*layer,y=.02,half=[.95,1.075,1.19,1.09,.94][layer];
    const h=.059+.071*Math.exp(-Math.pow((r-.925)/.112,2))+.016*Math.sin(4*phi+.72*layer)*r**3;
    const bowl=.27*q*q+.118*w*w+.037*Math.sin(q*4)+.036*Math.sin(4*w+.4*layer)+.023*layer*w;
    return [x+bowl+signedPow(cs,.56)*h,y+half*q*(1+undulation),.205+.55*w*(1+undulation)+.07*Math.sin(6*q+layer*.4)+.056*layer*q];
  };
  for(let layer=0;layer<5;layer++){
    const g=surface(groups.gol,(u,v)=>golAt(layer,u*Math.PI,v*tau),30,54,golPalette[layer],{shininess:27});
    g.name='golgi-cisterna-'+(layer+1);g.userData.face=layer===0?'cis':layer===4?'trans':'medial';
  }
  for(const [layer,phi,r,dx] of [[4,.66,.127,.15],[4,3,.119,.114],[2,2.27,.103,.028],[0,5.72,.105,-.065]]){
    const p=V(golAt(layer,Math.PI/2,phi));
    const axis=new T.Vector3(dx,.147*Math.cos(phi),.173*Math.sin(phi));
    const center=p.clone().add(axis);
    const neck=tube(groups.gol,[p.clone().addScaledVector(axis,-.25).toArray(),p.clone().addScaledVector(axis,.53).toArray(),center.toArray()],r*.46,golPalette[layer],{segments:8,radialSegments:12});
    neck.name='golgi-bud-neck';
    const bud=ellipsoid(groups.gol,center.toArray(),[r*.95,r,r],golPalette[layer],{shininess:31});
    bud.name='golgi-bud';
    if(layer===4&&phi<1)groups.gol.userData.labels=[['シス面',golAt(0,Math.PI/2,1.82)],['トランス面',golAt(4,Math.PI/2,2.085)],['形成中の小胞',center.toArray()]];
  }
  const outgoing=[[3.87,.74,.28,.11],[3.68,.23,.49,.154],[3.57,-.39,.28,.102],[3.87,-.16,-.06,.128]];
  outgoing.forEach(([x,y,z,s],i)=>ellipsoid(groups.gol,[x,y,z],[s,s*(.95+i*.025),s],'#f5c95c',{},true));
  [[1.72,.66,.22],[1.50,-.13,.24],[1.68,-.72,.13]].forEach(p=>ellipsoid(groups.gol,p,[.095,.095,.095],'#eebd55',{},true));

  // Open mitochondria show the folded inner membrane; shape and folds vary per instance.
  const mitochondria=[
    {p:[-2.53,2.29,-.16],s:[.81,.33,.34],r:[.18,-.1,.39],bend:.42,folds:5},
    {p:[2.72,2.14,-.28],s:[.94,.37,.38],r:[-.17,.16,-.47],bend:-.34,folds:7},
    {p:[3.02,-1.72,.05],s:[.92,.43,.40],r:[.10,-.16,.39],bend:.34,folds:6},
    {p:[-3.57,-1.38,-.26],s:[.75,.36,.33],r:[-.10,.15,-.91],bend:-.31,folds:5},
    {p:[.25,-2.63,.10],s:[.58,.28,.27],r:[.15,-.17,-.16],bend:.22,folds:4},
    {p:[-.69,2.27,.64],s:[.77,.27,.25],r:[.32,-.05,-.19],bend:-.56,folds:6},
    {p:[1.56,-1.23,-.86],s:[.78,.32,.31],r:[-.31,.17,.92],bend:.49,folds:5},
    {p:[-.36,-2.02,1.09],s:[.72,.29,.26],r:[.11,-.08,.15],bend:.6,folds:6},
    {p:[-2.33,-2.23,-.27],s:[.48,.235,.24],r:[.19,-.02,-.39],bend:.33,folds:4}
  ];
  mitochondria.forEach((cfg,idx)=>{
    const organelle=new T.Group(); organelle.name='mitochondrion-'+(idx+1);
    organelle.position.set(...cfg.p);organelle.rotation.set(...cfg.r);organelle.scale.set(...cfg.s);
    groups.mito.add(organelle);
    // A bent long axis is shared by the envelope, inner membrane, cristae and matrix.
    const bend=x=>cfg.bend*(x*x-.37)+.09*Math.sin(5*x+idx);
    const breadth=x=>1+.092*Math.sin(4*x+1.33*idx)-.135*(idx%3===1?Math.exp(-8*x*x):0);
    // Revolve the open profile about the long axis. The inward pleats
    // are part of the inner membrane mesh, including the open necks.
    const a=.918,b=.812,high=idx<3,N=high?54:38;
    const shell=surface(organelle,(u,v)=>{
      const t=u*Math.PI,x=Math.cos(t),r=Math.sin(t)*breadth(x);
      return [x,bend(x)+r*Math.cos(Math.PI*v),-r*Math.sin(Math.PI*v)];
    },N,high?16:11,'#da6c32',{shininess:30});
    shell.name='outer-membrane';shell.userData.layer='mitoOuter';
    const outline=(t,r=1,depth=.008)=>{const x=r*Math.cos(t);return [x,bend(x)+Math.sin(t)*breadth(x)*(r===1?1:b),depth];};
    const edge=(pts,width,color,name,layer)=>{
      const lip=tube(organelle,pts,width,color,{closed:true,segments:Math.round(pts.length*(high?2:1.1)),radialSegments:high?8:5});
      lip.name=name;lip.userData.rimOnly=true;lip.userData.layer=layer;
    };
    edge(Array.from({length:2*N},(_,j)=>outline(tau*j/(2*N))),.043,'#f49048','outer-membrane-edge','mitoOuter');
    const gap=surface(organelle,(u,v)=>{
      const p=outline(tau*u,1,-.008),q=outline(tau*u,a,-.008);
      return p.map((value,j)=>value+(q[j]-value)*v);
    },2*N,1,'#b55023',{shininess:9});
    gap.name='intermembrane-space';gap.userData.layer='mitoOuter';gap.userData.rimOnly=true;
    const rows=[],anchors=[];
    const push=(x,sign,h=0,offset=0)=>rows.push({x,sign,h,offset});
    function half(sign){
      let start=-a;
      const run=end=>{
        const t0=Math.asin(start/a),t1=Math.asin(end/a),n=Math.max(2,Math.ceil(N*(t1-t0)/Math.PI));
        for(let i=0;i<n;i++)push(a*Math.sin(t0+(t1-t0)*i/n),sign);
        start=end;
      };
      for(let j=0;j<cfg.folds;j++){
        if((j%2?1:-1)!==sign)continue;
        const center=-.625+j*1.25/(cfg.folds-1)+.012*Math.cos(j*3+idx);
        const len=1.22+.15*Math.sin(4*j+idx)+.13*(1-Math.abs(center));
        const drift=(.046*Math.sin(1.8*j+idx)-.022*center);
        run(center-.069);
        const pleat=(dx,h)=>push(center+dx,sign,h,drift*h+.015*Math.sin(4.7*h));
        pleat(-.069,0);pleat(-.041,.02);pleat(-.031,.08);pleat(-.036,.22);
        pleat(-.045,len*.49);pleat(-.053,len*.74);
        for(let k=0;k<=6;k++){
          const t=k*Math.PI/6;
          pleat(-.052*Math.cos(t),len-.133+.133*Math.sin(t));
        }
        pleat(.053,len*.74);pleat(.045,len*.49);pleat(.036,.22);
        pleat(.031,.08);pleat(.041,.02);start=center+.069;
        const x=center+drift*(len-.133)+.015*Math.sin(4.7*(len-.133));
        anchors[j]=[x,bend(x)+sign*b*Math.sqrt(1-(x/a)**2)*breadth(x)*(1-len),.01];
      }
      run(a);push(a,sign);
    }
    half(1);const first=rows.splice(0);half(-1);rows.reverse();rows.pop();rows.shift();rows.unshift(...first);
    function innerPoint({x,sign,h,offset},v){
      const theta=v*Math.PI/2,co=Math.cos(theta),si=Math.sin(theta);
      const f=Math.max(0,1-Math.pow(v/.68,3.1)),q=x+offset*f-.065*sign*Math.sin(2*theta)*h*f;
      const r=Math.sqrt(Math.max(0,1-(q/a)**2)),span=b*r*breadth(q);
      const z=-si;
      return [q,bend(q)+span*sign*Math.sqrt(Math.max(0,1-z*z))*(1-h*f),span*z];
    }
    const inner=surface(organelle,(u,v)=>innerPoint(rows[Math.round(rows.length*u)%rows.length],v),
      rows.length,high?13:8,'#fff4d3',{shininess:17,vertexColors:true,specular:0x21130c});
    inner.name='inner-membrane';inner.userData.layer='mitoInner';
    const values=[],gold=new T.Color('#e37425'),matrixColor=new T.Color('#fff4c9');
    for(let i=0;i<=rows.length;i++){
      const row=rows[i%rows.length];
      for(let j=0;j<=(high?13:8);j++){
        const v=j/(high?13:8),f=Math.max(0,1-v*1.6);
        const c=matrixColor.clone().lerp(gold,(row.h>0?1:.45)*f).multiplyScalar(1-.12*f);
        values.push(c.r,c.g,c.b);
      }
    }
    inner.geometry.setAttribute('color',new T.Float32BufferAttribute(values,3));
    const lip=rows.map(row=>innerPoint(row,0));
    edge(lip,.023,'#ffb448','inner-membrane-edge','mitoInner');
    const mid=row=>innerPoint(row,0);
    const pin=(x,sign)=>mid(rows.filter(r=>!r.h&&r.sign===sign).reduce((prev,r)=>Math.abs(r.x-x)<Math.abs(prev.x-x)?r:prev));
    const ring=[];
    for(let i=0;i<46;i++){
      const t=tau*i/46,x=.102*Math.cos(t)+.024*Math.sin(3*t);
      ring.push([x,bend(x)+.26*Math.sin(t)+.055*Math.sin(2*t+.5),.166+.047*Math.sin(2*t-.6)]);
    }
    tube(organelle,ring,.022,'#865492',{closed:true,segments:56,radialSegments:7}).name='mtDNA';
    organelle.userData.labels=[
      ['外膜',outline(.80)],['内膜',pin(-.34,1)],['クリステ',anchors[cfg.folds-2]],
      ['マトリックス',[-.244,bend(-.244)+.10,-.11]],['環状DNA',ring[17]]
    ];
    organelle.userData.variant=idx;
  });

  // The two small single-membrane compartments have different contents.
  // Open their front halves for the atlas, close them for arbitrary slices.
  const halfSac=new T.SphereGeometry(1,32,18,Math.PI,Math.PI);
  const vesicleRim=new T.TorusGeometry(1,.061,8,44);
  function vesicle(id,index,pos,size,coat,lining,contents){
    const g=new T.Group();g.name=id+'-vesicle-'+index;g.position.set(...pos);
    g.scale.set(...size);groups[id].add(g);
    const back=mesh(g,halfSac,coat,{shininess:23});
    const front=back.clone();front.rotation.y=Math.PI;front.userData.sectionOnly=true;g.add(front);
    const rim=mesh(g,vesicleRim,lining);rim.userData.rimOnly=true;
    for(const [x,y,z,r] of contents)
      ellipsoid(g,[x,y,z],[r,r*.84,r],lining,{shininess:16},true);
  }
  const lysosomes=[[-3.96,.31,.10,.24],[3.94,1.06,-.04,.25],[1.41,-2.24,.22,.23],[-.67,-2.64,.29,.22]];
  lysosomes.forEach(([x,y,z,s],i)=>{
    vesicle('lys',i,[x,y,z],[s,s*(1+(i%2)*.10),s*.93],i%2?'#b5ce66':'#a6c75a','#587d30',
      [[-.21,.25,-.1,.36],[.40,.08,-.25,.22],[.11,-.41,-.10,.29],[-.48,-.29,-.29,.15]]);
  });
  const peroxisomes=[[-3.47,.95,.31,.18],[.78,-1.83,.39,.17],[3.96,-.83,.06,.19]];
  peroxisomes.forEach(([x,y,z,s],i)=>{
    vesicle('perox',i,[x,y,z],[s,s*.95,s*.91],'#ffdda0',colour.perox,
      Array.from({length:5},(_,j)=>[.48*Math.cos(j*tau/5),.48*Math.sin(j*tau/5),-.09,.14]));
  });

  // Exactly two hollow centrioles. The approved compact barrel proportions are retained:
  // nine sectors, three tubes per sector, outer/inner radii .16/.10, spacing .29,
  // ring radius 1.11 and tube length 4.25, all scaled uniformly by .16.
  const centro=new T.Group();centro.position.set(1.25,1.24,.66);
  centro.rotation.set(.32,.19,-.22);groups.cent.add(centro);
  let microtubules=0;
  const scale=.16,barrels=[
    {name:'front',center:[0,-1.55,0],axis:[1,0,0],roll:Math.PI/18},
    {name:'rear',center:[.25,1.30,1.73],axis:[0,0,1],roll:Math.PI*24/180}
  ];
  barrels.forEach((b,bi)=>{
    const axis=V(b.axis),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),axis);
    for(let triplet=0;triplet<9;triplet++){
      const a=b.roll+triplet*Math.PI*2/9;
      const radial=new T.Vector3(Math.cos(a),Math.sin(a),0),tangent=new T.Vector3(-Math.sin(a),Math.cos(a),0);
      const blade=tangent.multiplyScalar(Math.cos(Math.PI/9)).add(radial.clone().multiplyScalar(Math.sin(Math.PI/9)));
      for(let sub=0;sub<3;sub++){
        const c=radial.clone().multiplyScalar(1.11).addScaledVector(blade,(sub-1)*.29).applyQuaternion(q).add(V(b.center)).multiplyScalar(scale);
        const p=c.clone().addScaledVector(axis,-4.25*scale/2),e=c.clone().addScaledVector(axis,4.25*scale/2);
        const tubeMesh=hollowTube(centro,p.toArray(),e.toArray(),.16*scale,.10*scale,['#9670b6','#a581c2','#b793d0'][sub],12);
        tubeMesh.name='centriole-'+b.name+'-triplet-'+(triplet+1)+'-'+['A','B','C'][sub];
        Object.assign(tubeMesh.userData,{centriole:bi+1,triplet:triplet+1,microtubule:['A','B','C'][sub],hollow:true});
        microtubules++;
      }
    }
  });

  // Separate free ribosomes distributed through the cytosol, not strings of beads.
  const freeRibosomes=[
    [-3.8,1.2,.1],[-3.40,1.83,-.25],[-3.94,-.26,.34],[-2.77,-2.34,.05],
    [-2.30,-2.63,.15],[-1.54,2.63,.17],[-.83,2.81,-.08],[-.12,2.92,-.1],
    [.32,-1.80,.61],[.88,-2.56,.04],[2.05,-1.18,.28],[2.14,-2.47,-.14],
    [3.42,-.84,.32],[4.11,.16,.03],[3.85,1.60,-.12],[1.81,2.68,.12],
    [1.67,1.03,.30],[.57,.76,.65],[-2.9,.37,-1.06],[-.8,-1.82,-.86],
    [2.8,1.49,-.84],[3.13,-.46,-1.03],[-2.01,-2.19,-.83],[-1.22,2.20,-.86]
  ];
  freeRibosomes.forEach((p,i)=>ribosome(p,.081+(i%4)*.007,[.17*(i%3),.2*(i%2),.47*i]));

  // Microtubules emanate from the centrosomal neighbourhood. Intermediate
  // filaments form a cage around the nucleus. Actin follows the cortex.
  const filament=(id,points,r,opacity,segments=34)=>tube(groups[id],points,r,colour[id],{
    segments,radialSegments:5,material:{transparent:true,opacity,depthWrite:false,shininess:10}
  });
  const tracks=[
    [[.10,2.43,-.63],[-1.73,2.93,-.32],[-2.53,2.37,-.79],[-3.57,1.85,-.24]],
    [[2.35,1.65,.34],[3.58,1.45,.19],[4.59,.96,.03]],
    [[2.16,.12,-1.06],[2.23,-1.83,-.85],[1.05,-3.06,-.16]],
    [[1.03,.43,-1.20],[-.87,-1.89,-1.03],[-2.19,-2.80,-.30]],
    [[-.54,1.30,-1.48],[-3.40,.75,-1.02],[-4.54,-.12,-.14]],
    [[2.96,.40,-.82],[4.20,-.73,-.53],[3.49,-2.13,-.10]],
    [[1.76,.08,1.33],[1.72,-1.11,1.18],[2.15,-2.66,.21]],
    [[.50,1.50,1.32],[-2.34,1.19,1.19],[-4.18,.93,.68]]
  ];
  tracks.forEach(path=>filament('micro',[[1.25,1.24,.66],...path],.022,.59));
  for(let i=0;i<5;i++){
    const points=[];
    for(let j=0;j<20;j++){
      const a=i*1.256+j*.088,z=.12*Math.sin(3*a+i*2)+.04*i-.09;
      const r=.912+.016*Math.sin(7*a+i)-z*z/2;
      points.push([5.03*r*Math.cos(a),3.47*r*Math.sin(a),2.22*z]);
    }
    filament('actin',points,.013,.73);
    const branch=points.slice(5,13).map(([x,y,z],j)=>{
      const scale=1-.055*Math.sin(Math.PI*j/7);return [x*scale,y*scale,z+.29*Math.sin(Math.PI*j/7)];
    });
    filament('actin',branch,.011,.68,13);
    // A forward branch follows the cortex rather than ending freely
    // in the deep cytoplasm.
    const fork=points.slice(10,18).map(([x,y,z],j)=>{
      const d=j/7;
      return [x*(1-.012*d),y*(1-.012*d),z-.35*d];
    });
    filament('actin',fork,.011,.56,11);
  }
  for(let i=0;i<4;i++){
    const points=[];
    for(let j=0;j<=30;j++){
      const a=i*1.57+j*.115,f=.48*Math.sin(a*2+i)+.39*i-.61;
      const r=1.74+.15*Math.cos(a*5+i);
      points.push([nc[0]+r*Math.cos(a)*Math.cos(f),nc[1]+r*Math.sin(a)*Math.cos(f),nc[2]+1.45*Math.sin(f)]);
    }
    filament('inter',points,.016,.55,42);
  }
  filament('inter',[[-3.24,.08,-.62],[-3.62,-.44,-.5],[-4.14,-.58,-.19],[-4.42,-1.02,-.02]],.016,.55);
  filament('inter',[[-2.46,-1.02,.66],[-2.10,-1.90,.82],[-1.62,-2.28,.62],[-1.48,-2.92,.15]],.016,.55);

  const parts=[
    {id:'mem',name:'細胞膜',anchor:[-4.88,.78,.15],description:'細胞の内と外を隔てる薄い膜です。外側を開いた表示で、内部との位置関係を観察できます。'},
    {id:'nuc',name:'核',anchor:[-2.02,1.11,.60],description:'DNAの大部分を収める核です。核膜は二重で、外側の膜が小胞体の膜へ続きます。'},
    {id:'nucleolus',name:'核小体',anchor:[-1.62,.20,.83],detailKey:'nuc/core',description:'核の内部にある、膜に包まれていない領域です。リボソームのサブユニットの形成に関わります。'},
    {id:'rer',name:'粗面小胞体',anchor:erPoint(2.18,-.48,.26),description:'核膜から続く膜の網目のうち、リボソームが付いた部分です。扁平な袋が互いにつながる形で示しています。'},
    {id:'rib',name:'リボソーム',anchor:[-2.30,-2.63,.28],description:'大サブユニットと小サブユニットからなる、タンパク質をつくる構造です。細胞質中と粗面小胞体の表面に分けて配置しています。'},
    {id:'mito',name:'ミトコンドリア',anchor:[3.02,-1.72,.44],description:'細胞呼吸に関わる小器官です。外膜の内側で、内膜が折れ込んでひだ（クリステ）をつくります。内膜に囲まれたマトリックスに、環状のDNAを紫色で示しました。'},
    {id:'ser',name:'滑面小胞体',anchor:[1.14,2.13,.27],description:'表面にリボソームのない小胞体です。粗面小胞体とつながった、枝分かれする管として示しています。'},
    {id:'gol',name:'ゴルジ体',anchor:[2.77,.05,.71],description:'小胞体から届いた物質を加工・仕分けする小器官です。小胞体側のシス面で受け取り、反対側のトランス面から小胞を送り出します。'},
    {id:'lys',name:'リソソーム',anchor:[3.94,1.06,.20],description:'膜に包まれた小器官で、取り込んだ物質や不要になった成分を分解する酵素を含みます。'},
    {id:'cent',name:'中心体',anchor:[1.27,1.28,1.17],description:'ほぼ直交した2本の中心小体を示しています。各中心小体は9組の三連微小管からなり、筒の中央と各微小管の内側が開いています。'},
    {id:'cyto',name:'細胞質基質',anchor:[-3.8,-.46,.1],noDetail:true,description:'小器官の間を満たす、水とタンパク質などを含む部分です。解糖系などの反応が進みます。取り出した表示では、広がりを半透明の色で示しています。'},
    {id:'pore',name:'核膜孔',anchor:poreAnchor,detailKey:'nuc/pore',description:'核膜の内膜と外膜がつながった部分にある孔です。ここを通る物質を核膜孔複合体が選別します。取り出して回すと、細胞質側に伸びる繊維と核内側のかご状の構造が見えます。'},
    {id:'chrom',name:'染色質',anchor:[-2.12,-.45,.24],detailKey:'nuc/chromatin',description:'DNAとヒストンなどのタンパク質が結合したものです。分裂期には凝縮し、染色体の一つ一つを見分けやすくなります。'},
    {id:'micro',name:'微小管',anchor:[2.35,1.65,.34],detailKey:'cent/mt',description:'チューブリンが組み立てられた管です。中心体付近から細胞の周辺へ伸び、小胞などを運ぶモータータンパク質の通り道になります。'},
    {id:'actin',name:'アクチンフィラメント',anchor:[-3.62,1.96,.03],noDetail:true,description:'細胞膜のすぐ内側などに広がる細い繊維です。細胞の形を支え、形の変化や細胞の移動に関わります。'},
    {id:'inter',name:'中間径フィラメント',anchor:[-3.62,-.44,-.50],noDetail:true,description:'引っ張る力に強い繊維です。ここでは核を囲み、細胞の周辺へ伸びる網目の一部を示しています。'},
    {id:'perox',name:'ペルオキシソーム',anchor:[3.96,-.83,.06],noDetail:true,description:'一重膜に囲まれた小器官です。脂肪酸の酸化などに関わり、生じた過酸化水素をカタラーゼで分解します。リソソームと役割を比べてみましょう。'}
  ].map(p=>({...p,color:colour[p.id],detailKey:p.noDetail?'':p.detailKey||p.id}));
  root.updateMatrixWorld(true);
  let triangles=0,meshes=0;
  root.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;}});
  return {
    group:root,parts,radius:5.55,center:[0,0,0],
    note:'核をもつ動物細胞の模式模型です。色・大きさ・個数は学習用に調整しています。膜や小器官の一部を開いて内部を示します。',
    metrics:{centrioles:2,tripletsPerCentriole:9,microtubulesPerTriplet:3,microtubules,cartwheels:0,centrioleAxisAngle:90,roughERCisternae:3,erIntercisternalBridges:erBridges.length,nuclearERConnections:1,smoothERConnections:3,nuclearPores:pores,ribosomes:ribosomeCount,ribosomeSubunits:ribosomeCount*2,mitochondria:mitochondria.length,peroxisomes:peroxisomes.length,meshes,triangles}
  };
}
