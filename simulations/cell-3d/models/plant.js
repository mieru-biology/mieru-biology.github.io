import {kit} from '../geometry.js';
import {buildAnimal} from './animal.js?v=atlas34';

// A mature photosynthetic leaf cell. The cutaway accentuates the thin layer
// of cytoplasm between the tonoplast and the plasma membrane.
export function buildPlant(T) {
  const k=kit(T), group=new T.Group(), tau=Math.PI*2;
  group.name='植物細胞・立体模型';
  const palette={
    wall:'#8aad54', mem:'#d98392', nuc:'#9262c2', nucleolus:'#703395',
    rer:'#579ccc', ser:'#439eb2', gol:'#ebb137', chl:'#4a9c3f', vac:'#8bd3e9',
    rib:'#965ab3', mito:'#ef8433', pore:'#623585', chrom:'#ab70b9',
    cyto:'#dae9a7', micro:'#298594', actin:'#d25978', pd:'#528569', perox:'#bb7a41'
  };
  const partsById=Object.fromEntries(Object.keys(palette).map(id=>[id,k.part(group,id)]));
  const obj=partsById;
  function roundedBody(id,half,r,color,material,reshape){
    const [x,y,z]=half,segments=reshape?[14,34,14]:[12,28,8];
    const geo=new T.BoxGeometry(2*x,2*y,2*z,...segments);
    const pts=geo.attributes.position;
    const limit=new T.Vector3(x-r,y-r,z-r),neg=limit.clone().negate();
    for(let i=0;i<pts.count;i++){
      const pt=new T.Vector3().fromBufferAttribute(pts,i);
      // Put samples on the curved shoulders instead of spanning a corner
      // with a single bevel. Leave the pore centres at their original indices.
      for(const [axis,h,j] of [['x',x,0],['y',y,1],['z',z,2]]){
        const d=2*h/segments[j],a=h-Math.abs(pt[axis]);
        if(a>d*.9&&a<d*1.1)pt[axis]=Math.sign(pt[axis])*(h-.51*r);
        if(a>d*1.9&&a<d*2.1&&a<r)pt[axis]=Math.sign(pt[axis])*(h-r);
      }
      const q=pt.clone().clamp(neg,limit);
      pt.sub(q).normalize().multiplyScalar(r).add(q);
      if(reshape)reshape(pt);
      pts.setXYZ(i,pt.x,pt.y,pt.z);
    }
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,k.mat(color,material));
    mesh.name=id;obj[id].add(mesh);
    return mesh;
  }
  // Replace a 2×2 patch on an end face by a ring of triangles and a real
  // opening. Each ring is stitched to a second one so even an oblique slice
  // through a pore or a transvacuolar strand has closed contours.
  function perforate(mesh,ports,inner=null){
    const vertices=[],faces=[],rings=[];
    for(const surface of inner?[mesh,inner]:[mesh]){
      const g=surface.geometry, {depthSegments:n,heightSegments:h}=g.parameters;
      const flip=surface===inner,first=vertices.length/3;
      vertices.push(...g.attributes.position.array);
      const skip=new Set();
      for(const [side,row,y,r] of ports){
        const col=n/2,start=side===1?0:h*n;
        for(const a of [row-1,row])for(const b of [col-1,col])skip.add(start+a*n+b);
        const center=first+(side===1?0:(n+1)*(h+1))+row*(n+1)+col;
        const x=vertices[3*center],cy=y??vertices[3*center+1];
        const rim=[-n-1,-n,1,n+2,n+1,n,-1,-n-2].map(d=>center+d);
        const hole=ring(x,cy,0,r,side);
        bridge(rim,hole,flip);
        rings.push({x,y:cy,hole});
      }
      const a=g.index.array;
      for(let j=0;j<a.length;j+=3){
        if(skip.has(Math.floor(j/6)))continue;
        faces.push(first+a[j],first+a[j+(flip?2:1)],first+a[j+(flip?1:2)]);
      }
    }
    function ring(x,y,z,r,side){
      return Array.from({length:8},(_,j)=>{
        const angle=tau*j/8,i=vertices.length/3;
        vertices.push(x,y+r*Math.cos(angle),z-side*r*Math.sin(angle));return i;
      });
    }
    function bridge(a,b,flip=false){
      if(flip)[a,b]=[b,a];
      for(let i=0;i<8;i++){
        const j=(i+1)%8;faces.push(a[i],b[i],a[j],b[i],b[j],a[j]);
      }
    }
    const strand=[];
    if(inner){
      for(let i=0;i<ports.length;i++)bridge(rings[i].hole,rings[i+ports.length].hole);
      inner.removeFromParent();
    }else{
      const [right,left]=rings;
      let previous=right.hole;
      for(let i=0;i<=24;i++){
        const t=i/24;
        const xyz=[right.x*(1-t)+left.x*t,right.y*(1-t)+left.y*t+.19*Math.sin(t*tau),.062*Math.sin(t*tau)];
        strand.push(xyz);
        if(!i)continue;
        const next=i===24?left.hole.map((v,j)=>left.hole[(8-j)%8]):ring(...xyz,.071+.039*Math.exp(-Math.min(i,24-i)),1);
        bridge(previous,next);previous=next;
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setIndex(faces);geo.computeVertexNormals();mesh.geometry=geo;
    // The six BoxGeometry faces have separate vertices at the same seam.
    // Share normals at the seams, never across the two sides of a membrane.
    const normals=geo.attributes.normal, shared=new Map();
    for(let i=0;i<normals.count;i++){
      const key=vertices.slice(3*i,3*i+3).map(n=>n.toFixed(4)).join('/');
      const other=shared.get(key);
      if(other===undefined){shared.set(key,i);continue;}
      const a=new T.Vector3().fromBufferAttribute(normals,i);
      a.add(new T.Vector3().fromBufferAttribute(normals,other)).normalize();
      normals.setXYZ(i,a.x,a.y,a.z);normals.setXYZ(other,a.x,a.y,a.z);
    }
    return strand;
  }
  const channels=[[1,13,.25],[1,15,-.25],[1,17,-.75],[-1,8,1.50],[-1,6,2.00]];
  // A thin layer of pectin-rich material continues around the shared
  // interfaces of this cell in leaf tissue. The primary wall sits inside
  // it. All apertures continue through both layers to the neighbouring cell.
  const middle=roundedBody('wall',[5.05,3.675,2.325],.49,'#c2d68b',{shininess:11,specular:0x151e0c});
  const wall=roundedBody('wall',[5.004,3.629,2.279],.444,palette.wall,{shininess:13,specular:0x161d0d});
  const mem=roundedBody('mem',[4.87,3.495,2.145],.39,palette.mem,{shininess:46});
  perforate(middle,channels.map(c=>[...c,.13]),roundedBody('wall',[5.005,3.630,2.280],.445,palette.wall));
  middle.name='pectin-rich-middle-lamella';
  Object.assign(middle.userData,{envelope:true,shellCut:true,layer:'wall',sectionPaint:['#93a856','#d6e49f']});
  perforate(wall,channels.map(c=>[...c,.13]),roundedBody('wall',[4.883,3.508,2.158],.40,palette.wall));
  perforate(mem,channels.map(c=>[...c,.10]),roundedBody('mem',[4.838,3.463,2.113],.38,palette.mem));
  for(const m of [wall,mem])Object.assign(m.userData,{envelope:true,shellCut:true,layer:m.name});
  const cyto=roundedBody('cyto',[4.836,3.461,2.111],.38,'#f4f6d8',
    {transparent:true,opacity:.56,depthWrite:false,shininess:18});
  Object.assign(cyto.userData,{skipPick:true,shellCut:true});
  // The central vacuole follows the wall across the broad faces. The
  // tonoplast curves inwards around the nucleus, ER and peripheral plastids.
  function tonoplast(p){
    const {x,y,z}=p, depth=Math.exp(-((z/.94)**4));
    const bulge=Math.exp(-((p.y*(1-.138*depth)/2.90)**8))*Math.exp(-((z/1.23)**4));
    const side=(x/4.25+1)/2;
    p.x+=(1-2*side)*(.30*depth-.43*(1-depth))+2.987*(1-side)**2*bulge;
    p.y*=1-.138*depth+.164*(1-depth);
    // Gently indent the tonoplast alongside peripheral organelles.
    const relief=(t,c,r)=>Math.exp(-(((t-c)/r)**2));
    p.x+=depth*(side**4*(.105*relief(y,.28,.55)-.12*relief(y,2.0,.7))+
      (1-side)**4*(.14*relief(y,1.55,.72)-.19*relief(y,-.88,.9)));
    p.y+=depth*(y/2.78)**5*(.064*Math.cos(1.8*x+.3*y)-.126*relief(x,1.48,1.34)+.096*relief(x,-.03,.67));
    p.z+=.009*Math.sin(1.33*x)*Math.cos(y);
  }
  const vac=roundedBody('vac',[4.25,2.78,1.975],.43,'#499bb2',
    {transparent:true,opacity:.30,depthWrite:false,shininess:39,specular:0x29424a},tonoplast);
  vac.name='tonoplast';Object.assign(vac.userData,{shellCut:true,layer:'tonoplast'});
  const strand=perforate(vac,[[1,7,null,.112],[-1,13,null,.112]]);
  // The sap and membrane can be hidden independently. Keeping the strand
  // hollow makes the cytoplasm continuous through the vacuole in every view.
  const sap=new T.Mesh(vac.geometry,k.mat('#a0e5f2',{transparent:true,opacity:.79,depthWrite:false,shininess:12}));
  sap.scale.setScalar(.993);sap.name='sap';Object.assign(sap.userData,{shellCut:true,layer:'sap'});obj.vac.add(sap);
  const core=k.tube(obj.cyto,strand,.061,'#d6df82',{segments:32,radialSegments:8,transparent:true,opacity:.65,depthWrite:false});
  core.name='transvacuolar-strand';core.userData.skipPick=true;
  k.tube(obj.actin,strand,.012,palette.actin,{segments:32,radialSegments:5}).name='strand-actin';
  const innerCyto=new T.Mesh(vac.geometry,k.mat('#bbd185',{transparent:true,opacity:.045,depthWrite:false}));
  innerCyto.name='cytosol-inner-boundary';innerCyto.scale.setScalar(1.004);
  Object.assign(innerCyto.userData,{skipPick:true,shellCut:true});obj.cyto.add(innerCyto);
  // In the default fixed cutaway, colour the exposed liquids just behind
  // the organelles. Otherwise the far surface of the vacuole shines through
  // the perinuclear cytosol. Free sections always use the actual 3D meshes.
  function outline(x,y,r,deform=false){
    const points=[];
    for(let j=0;j<4;j++){
      const sx=j===0||j===3?1:-1,sy=j<2?1:-1;
      for(let i=0;i<6;i++){
        const a=(j+i/5)*Math.PI/2;
        points.push(new T.Vector3((x-r)*sx+r*Math.cos(a),(y-r)*sy+r*Math.sin(a),0));
      }
      const from=points.at(-1);
      for(let i=1;i<16;i++){
        const p=from.clone();
        if(j%2===0)p.x*=1-i/8;else p.y*=1-i/8;
        points.push(p);
      }
    }
    if(deform)points.forEach(tonoplast);
    return points;
  }
  const boundary=outline(4.25,2.78,.43,true);
  function cutBand(id,layer,color,outer,inner,z){
    const N=outer.length;
    const m=k.surface(obj[id],(u,v)=>{
      const i=Math.round(u*N)%N,a=outer[i],b=inner?.[i]||{x:1.15,y:0};
      const x=a.x*(1-v)+b.x*v,y=a.y*(1-v)+b.y*v;
      // Leave the perinuclear cytoplasm behind the full depth of the nucleus.
      const depth=id==='cyto'?.51*Math.exp(-(((x+3.48)/1.04)**4)-(y/1.18)**4):0;
      const center=id==='cyto'?.30*Math.min(1,Math.max(0,(1-v)*2)):0;
      return [x,y,z-depth-center];
    },N,id==='cyto'?5:1,color,{shininess:6,specular:0x060606});
    m.name=layer+'-cut';Object.assign(m.userData,{cutawayOnly:true,layer,skipPick:true});
    return m;
  }
  cutBand('wall','wall','#cddd90',outline(5.05,3.675,.49),outline(5.004,3.629,.444),.245).name='middle-lamella-cut';
  cutBand('wall','wall','#81a957',outline(5.004,3.629,.444),outline(4.883,3.508,.40),.245);
  cutBand('mem','mem',palette.mem,outline(4.87,3.495,.39),outline(4.838,3.463,.38),.245);
  cutBand('cyto','cyto','#eff4ce',outline(4.836,3.461,.38),boundary,-.18);
  cutBand('vac','sap','#b8e5ec',boundary,null,-.18);
  const edge=k.tube(obj.vac,boundary,.029,'#55a6b7',{closed:true,segments:112,radialSegments:5});
  edge.name='tonoplast-cut';edge.position.z=-.15;
  Object.assign(edge.userData,{cutawayOnly:true,layer:'tonoplast',skipPick:true});
  // Reuse the same eukaryotic organelles (and their attachment metadata) as
  // in the animal-cell atlas. Only these subtrees enter the plant scene.
  const common=buildAnimal(T), source=common.group;
  const mapNucleus=([x,y,z])=>[-3.48+.64*(x+1.58),.12+.66*(y-.30),.69*(z+.05)];
  for(const id of ['nuc','nucleolus','pore','chrom','rer','ser']){
    const part=source.getObjectByName(id);
    part.position.set(...mapNucleus([0,0,0]));part.scale.set(.64,.66,.69);
    obj[id].add(part);
  }
  const ribosomes=source.getObjectByName('rib').children.slice();
  const bound=new T.Group();bound.position.set(...mapNucleus([0,0,0]));bound.scale.set(.64,.66,.69);
  obj.rib.add(bound);
  const free=[
    [-4.68,1.15,.18],[-4.61,.49,.15],[-4.65,-.18,.03],[-4.41,-1.13,.26],
    [-4.43,-2.98,.35],[-3.26,1.96,.25],[-2.67,2.95,.10],[-2.23,2.69,.04],
    [-1.75,3.17,.36],[-.06,3.14,.17],[.23,2.82,.12],[.51,3.23,.32],
    [2.64,3.13,.13],[3.67,2.89,.25],[4.43,2.69,.25],[4.64,.80,.18],
    [4.43,.24,.18],[4.14,-.89,.189],[4.25,-2.46,.03],[2.20,-2.91,.31],
    [1.67,-3.19,.04],[.77,-2.88,.39],[-.76,-3.13,-.08],[-3.78,-2.98,.29]
  ];
  let freeIndex=0;
  for(const g of ribosomes){
    if(g.userData.attached){bound.add(g);continue;}
    g.position.set(...free[freeIndex++]);g.scale.setScalar(.76);obj.rib.add(g);
  }
  // The cis face is nearest the ER; the trans face buds toward the cortex.
  const golgi=source.getObjectByName('gol');golgi.rotation.z=-Math.PI/2;
  golgi.scale.set(.62,.76,.78);golgi.position.set(-2.49,-.91,-.04);
  obj.gol.add(golgi);
  const mitoPos=[
    [[-.91,2.94,.04],[.67,.288,.31],[.14,-.05,.22]],
    [[-.045,-2.98,.10],[.64,.31,.31],[.12,-.15,-.14]],
    [[4.40,-1.56,.03],[.66,.29,.30],[.15,.13,1.37]]
  ];
  mitoPos.forEach(([p,size,rot],i)=>{
    const m=source.getObjectByName('mitochondrion-'+(i+1));
    m.position.set(...p);m.scale.set(...size);m.rotation.set(...rot);obj.mito.add(m);
  });

  // Distinct envelope membranes and an aqueous gap. Restore the front halves
  // when slicing, so sections can trace the entire outline of each plastid.
  const halfSphere=new T.SphereGeometry(1,32,14,Math.PI,Math.PI);
  const fineSphere=new T.SphereGeometry(1,52,26,Math.PI,Math.PI);
  const discMats=['#1c814a','#268a48','#358d45'].map(c=>k.mat(c,{shininess:21,specular:0x2c4131}));
  // The edges of thylakoids are rounded membranes. The small dishing on
  // both faces and the rolled profile make the stacked discs legible edge-on.
  const diskProfile=[[0,-.45],[.82,-.50],[.956,-.43],[1,-.17],
    [1,.16],[.961,.44],[.83,.50],[0,.43]].map(([x,y])=>new T.Vector2(x,y));
  const diskGeo=new T.LatheGeometry(diskProfile,13),fineDisk=new T.LatheGeometry(diskProfile,24);
  function chloroplast(pos,size,rotation,variant){
    const g=k.part(obj.chl,'chl',pos);g.name='chloroplast-'+(variant+1);
    g.scale.set(...size);g.rotation.set(...rotation);
    const tag=(m,layer,name=layer)=>{m.name=name;m.userData.layer=layer;return m;};
    for(const outside of [true,false]){
      const [rx,ry,rz]=outside?[1,.405,.33]:[.92,.342,.276];
      const layer=outside?'chlOuter':'chlInner';
      const half=new T.Mesh(variant?halfSphere:fineSphere,k.mat(outside?'#87ae67':'#d5e9af',{shininess:25}));
      half.scale.set(rx,ry,rz);g.add(half);tag(half,layer);
      const front=half.clone();front.rotation.y=Math.PI;front.userData.sectionOnly=true;g.add(front);
      const n=variant?56:100;
      const points=Array.from({length:n},(_,j)=>[rx*Math.cos(j*tau/n),ry*Math.sin(j*tau/n),0]);
      const rim=k.tube(g,points,outside?.019:.012,outside?'#387440':'#629e40',
        {closed:true,segments:n,radialSegments:6});
      rim.userData.rimOnly=true;tag(rim,layer,layer+'-rim');
    }
    const gap=k.surface(g,(u,v)=>[(1-.08*v)*Math.cos(tau*u),(.405-.063*v)*Math.sin(tau*u),0],
      variant?56:100,1,'#b3d8a6',{shininess:12});
    tag(gap,'chlOuter','plastid-intermembrane-space');gap.userData.rimOnly=true;
    // Vary stack height, width and depth without moving the label anchors.
    // Join lamellae at the actual heights of the adjacent thylakoids.
    const stacks=[[-.55,-.022,5],[-.2,.047,6],[.17,-.043,6],[.53,.03,5]]
      .map(([x,y,n],j)=>({
        x,y,n:n+((variant+2*j+1)%3-1),z:.047*Math.sin(1.4*(j+variant)),
        r:.127+.009*Math.sin(variant+2*j),step:.042+.001*Math.sin(j+variant),
        tilt:.105*Math.sin(1.16+j*1.91+variant),lean:.10*Math.cos(1.27*j+variant)
      }));
    // Express disks, peripheral connections and lamella endpoints in the
    // same tilted reference frame, allowing entire stacks to lean together.
    const at=(s,d,x=0,z=0)=>{
      const y=(d-(s.n-1)/2)*s.step;
      return [s.x+x-s.tilt*y,s.y+y+s.tilt*x-s.lean*z,s.z+z+s.lean*y];
    };
    for(const [j,s] of stacks.entries()){
      for(let d=0;d<s.n;d++){
        const disk=tag(new T.Mesh(variant?diskGeo:fineDisk,discMats[(d+variant)%3]),'grana','granum-'+(j+1)+'-thylakoid-'+(d+1));
        const r=s.r*(1+.028*Math.sin(3*j+d));
        disk.position.set(...at(s,d));
        disk.rotation.set(s.lean,0,s.tilt);
        disk.scale.set(r,.033,r*.92);g.add(disk);
      }
      // Inclined, flattened ribbons wind around the edges. Only a few
      // sectors are shown so that the appressed faces remain visible.
      for(const offset of [0,Math.PI]){
        tag(k.surface(g,(u,v)=>{
          const d=(s.n-1)*u,theta=offset+.42-d*Math.PI*.56;
          const r=s.r+.006+.014*Math.cos(tau*v);
          return at(s,d+.204*Math.sin(tau*v),r*Math.cos(theta),.92*r*Math.sin(theta));
        },(s.n-1)*5,6,'#65a63f',{shininess:18}),'lamella','granum-margin');
      }
      if(!j)continue;
      const p=stacks[j-1];
      for(const f of [.22,.76]){
        const da=Math.round((p.n-1)*f),db=Math.round((s.n-1)*f);
        tag(k.surface(g,(u,v)=>{
          const arc=Math.sin(u*Math.PI),q=2*f-1;
          const width=(.066+.015*arc)*Math.cos(v*tau),h=.011*Math.sin(v*tau);
          const a=at(p,da,.76*p.r,width),b=at(s,db,-.76*s.r,width);
          const w=u*u*(3-2*u);
          return [a[0]+(b[0]-a[0])*u,
            a[1]+(b[1]-a[1])*w+h+arc*(.014+.25*q*width*Math.cos(j+variant)),
            a[2]+(b[2]-a[2])*u+.041*q*arc];
        },10,8,'#69aa49'),'lamella','stroma-lamella');
      }
    }
    // Starch granules are inclusions in the stroma. Different plastids
    // need not have identical volumes or numbers of such inclusions.
    const starchScale=[1,.68,.92,.76,.83][variant];
    const starch=tag(k.ellipsoid(g,[-.234,-.203,-.027],
      [.145*starchScale,.070*starchScale,.078*starchScale],'#ffedb7',{segments:16,shininess:18}),'starch');
    starch.rotation.z=.135*Math.sin(variant+.75);
    if(variant===1||variant===3){
      tag(k.ellipsoid(g,[.485,-.163,-.036],[.093,.052,.056],'#fff3c7',{segments:12,shininess:15}),'starch');
    }
    // A folded DNA strand depicts each nucleoid, not a count of genomes.
    for(const [x,y,z,w] of [[.202,.192,-.02,.112],[-.429,.179,-.057,.058]]){
      const points=Array.from({length:40},(_,j)=>{
        const a=j*tau/40;
        return [x+w*(Math.cos(a)+.17*Math.cos(3*a)),y+w*(.41*Math.sin(3*a+.59)+.18*Math.sin(2*a)),z+w*.4*Math.sin(a)];
      });
      tag(k.tube(g,points,.0085,'#884d91',{segments:40,closed:true,radialSegments:5}),'plastidDNA','plastid-nucleoid');
    }
    const loci=[[-.774,.063,-.031],[-.783,-.036,-.012],[-.729,-.120,.035],[.756,-.09,.045],[.787,.024,-.008],[.715,.131,-.034]];
    loci.forEach((p,i)=>{
      const small=k.ribosome(g,p,.028,'#67479a',[.32,.2,i*1.2+variant]);
      small.name='plastid-ribosome-'+i;small.children.forEach(m=>m.userData.layer='plastidRib');
    });
  }
  chloroplast([1.43,2.99,0],[1.00,.92,1],[.34,-.05,-.02],0);
  chloroplast([-3.65,2.72,.04],[.92,1.06,1.05],[.27,-.09,.19],1);
  chloroplast([4.40,1.79,.13],[.884,.89,.98],[.22,-.09,-1.41],2);
  chloroplast([3.25,-2.94,.04],[.99,.98,1.04],[.29,.10,.095],3);
  chloroplast([-4.01,-2.03,-.02],[.795,1.05,1.12],[.08,-.05,1.11],4);

  // One half of each channel, up to the interface with the adjoining
  // cell. Open a window in its membrane so the cytoplasmic sleeve and
  // central tube can be traced together in the isolated view.
  channels.forEach(([s,row,y],i)=>{
    const g=k.part(obj.pd,'pd',[0,y,0]);g.name='plasmodesma-'+(i+1);
    const label=(m,name,x,h,z)=>{
      if(i===1)m.userData.callout={name,anchor:[s*x,y+h,z]};
    };
    const nu=i===1?24:8,nv=i===1?36:14;
    const alpha=.34,theta=v=>Math.PI-alpha+v*(Math.PI+2*alpha);
    const radius=(u,q)=>.091+.012*u+.008*Math.cos(tau*u)+q*.018;
    const ring=(u,v,q)=>{
      const r=radius(u,q),t=theta(v);
      return [s*(4.839+.211*u),r*Math.cos(t),r*Math.sin(t)];
    };
    // Keep both surfaces of the membrane and seal its exposed edges.
    const membrane=k.surface(g,(u,v)=>ring(u,v,1),nu,nv,palette.mem);
    membrane.name='plasma-membrane-lining';
    label(membrane,'細胞膜',4.987,.101,.034);
    k.surface(g,(u,v)=>ring(u,v,0),nu,nv,'#f4b8bf');
    for(const edge of [0,1]){
      k.surface(g,(u,v)=>ring(u,edge,v),nu,1,'#cc597c');
      k.surface(g,(u,v)=>ring(edge,u,v),nv,1,'#e68291');
    }
    // The narrow desmotubule flares into the ER on the cytoplasmic side.
    // Sweep a single varying-radius surface so there is no seam at the neck.
    const profile=new T.CatmullRomCurve3([
      [4.616,-.094,0],[4.618,-.094,.014],[4.625,-.094,.025],[4.641,-.092,.035],[4.70,-.075,.044],[4.775,-.032,.025],
      [4.84,0,.023],[4.925,0,.023],[5.05,0,.023]
    ].map(q=>new T.Vector3(...q)));
    const stem=k.surface(g,(u,v)=>{
      const {x,y:h,z:r}=profile.getPoint(u);
      const axis=profile.getTangent(u),len=Math.hypot(axis.x,axis.y);
      const angle=tau*v,dr=r*Math.cos(angle);
      return [s*(x-dr*axis.y/len),h+dr*axis.x/len,.47*h+r*Math.sin(angle)];
    },i===1?56:24,i===1?24:10,'#398eb0');
    stem.name='desmotubule';
    // Show the appressed ER membranes at the exposed end. Their narrow
    // lumen remains distinct from the much wider cytoplasmic passage.
    const lip=k.surface(g,(u,v)=>{
      const r=.023-.017*v;
      return [s*5.05,r*Math.cos(tau*u),r*Math.sin(tau*u)];
    },i===1?24:10,1,'#76bfd6');
    lip.name='desmotubule-rim';
    label(stem,'小胞体由来の管',4.775,-.032,.005);
    // A few radial tethers leave the sleeve open. No diaphragm seals it.
    const tethers=[];
    for(const x of [4.88,5.018]){
      for(const t of [3.24,4.75,6.23]){
        const r=radius((x-4.839)/.211,0),a=Math.cos(t),b=Math.sin(t);
        tethers.push([[s*x,.02*a,.02*b],[s*(x+.004),a*r,b*r]]);
      }
    }
    const rods=new T.InstancedMesh(new T.CylinderGeometry(.003,.004,1,7),k.mat('#ab778c'),tethers.length);
    rods.name='membrane-tethers';
    tethers.forEach(([a,b],j)=>{
      const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v),len=d.length();
      const center=v.addScaledVector(d,.5),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
      rods.setMatrixAt(j,new T.Matrix4().compose(center,q,new T.Vector3(1,len,1)));
    });
    g.add(rods);
    label(rods,'細胞質の通路',4.951,-.055,0);
  });
  const peroxisomes=[[3.07,2.83,.07,.226],[1.143,-3.04,.05,.20],[-3.95,-1.04,.04,.17],[4.42,-.47,-.12,.195]];
  // Peroxisomal enzymes are inside the single membrane, not studs
  // on its exterior. Open one face and place enzyme models at varying depths.
  const peroxShell=new T.SphereGeometry(1,28,15,Math.PI,Math.PI);
  const contour=new T.TorusGeometry(.982,.031,7,56);
  const enzyme=new T.IcosahedronGeometry(1,1);
  peroxisomes.forEach(([x,y,z,r],j)=>{
    const g=k.part(obj.perox,'perox',[x,y,z]);g.name='peroxisome-'+(j+1);
    g.scale.set(r,r*.94,r);
    const shell=new T.Mesh(peroxShell,k.mat('#cb8041'));
    shell.name='peroxisome-membrane';g.add(shell);
    const rim=new T.Mesh(contour,k.mat('#904621'));g.add(rim);
    if(!j)rim.userData.callout={name:'膜',anchor:[x+r*.70,y+r*.65,z]};
    const matrix=k.ellipsoid(g,[0,0,-.19],[.92,.92,.39],'#ffdab0',{segments:j?16:36,transparent:true,opacity:.20,depthWrite:false});
    matrix.name='peroxisome-matrix';
    const clusters=[[.24,.42,-.13],[-.43,.27,-.18],[.5,-.21,-.12],[-.28,-.35,-.08],[.06,-.08,-.58],[-.525,-.14,-.45],[.025,.43,-.51],[.14,-.56,-.37]];
    const enzymes=new T.InstancedMesh(j?enzyme:new T.IcosahedronGeometry(1,2),k.mat('#f3c464',{shininess:21}),clusters.length*4);
    enzymes.name='matrix-enzymes';
    clusters.forEach(([dx,dy,dz],i)=>{
      const q=new T.Quaternion().setFromEuler(new T.Euler(.77*i,.14*i,1.08*i));
      for(let a=0;a<4;a++){
        const offset=new T.Vector3(a%2?.092:-.092,a>1?.092:-.092,a%3?.048:-.048).applyQuaternion(q);
        const center=offset.add(new T.Vector3(dx,dy,dz));
        enzymes.setMatrixAt(i*4+a,new T.Matrix4().compose(center,q,new T.Vector3(.121,.125,.132)));
      }
    });
    g.add(enzymes);
    if(!j)enzymes.userData.callout={name:'酵素',anchor:[x-.28*r,y-.35*r,z-.08*r]};
  });
  // Cortical microtubules run parallel under the membrane, without a
  // centrosome. Actin cables lie in the peripheral cytoplasm.
  const fiber=(id,pts,width,alpha)=>k.tube(obj[id],pts,width,palette[id],
    {transparent:true,opacity:alpha,depthWrite:false,segments:32,radialSegments:5,shininess:10});
  for(let j=0;j<6;j++){
    const x=-3.76+1.46*j;
    fiber('micro',[[x-.24,-3.3,.55],[x-.16,-3.34,-1.76],[x-.11,-3.03,-2.016],
      [x-.06,-1.35,-2.032],[x,0,-2.03],[x+.07,1.93,-2.015],[x+.18,3.03,-2.016],[x+.27,3.34,-1.76],[x+.30,3.31,.24]],.019,.58);
  }
  for(let j=0;j<3;j++){
    const z=-.81+.71*j;
    fiber('actin',[[-4.58,-1.65,z],[-4.60,.63,z-.04],[-4.55,2.48,z],[-4.1,3.18,z+.055],
      [-2.25,3.31,z],[.45,3.32,z-.17],[3.22,3.31,z],[4.47,2.93,z-.04],[4.65,1.01,z]],.012,.63);
    fiber('actin',[[4.62,1.38,z],[4.66,-.87,z+.16],[4.53,-2.84,z],[3.43,-3.241,z-.09],
      [1.03,-3.27,z],[-1.1,-3.29,z+.15],[-3.71,-3.29,z],[-4.42,-2.86,z+.05],[-4.59,-1.48,z]],.012,.63);
  }

  const desc={
    wall:['細胞壁',[-5.0,.18,.03],'細胞膜の外側にある緑色の一次細胞壁はセルロースなどを含み、膨圧に抵抗します。外側の薄い黄緑色の層は中葉です。ペクチンを多く含み、隣接する細胞の壁を接着します。'],
    mem:['細胞膜',[4.87,-1.41,.02],'細胞壁のすぐ内側で細胞を包み、物質の出入りを調節します。細胞壁を非表示にして位置を確かめましょう。'],
    nuc:['核',[-3.83,.71,.48],'核膜に囲まれ、細胞のDNAの大部分を収めます。大きな液胞が発達すると、核は細胞の周辺に位置することが多くなります。'],
    nucleolus:['核小体',[-3.51,.05,.30],'リボソームRNAの合成やリボソームの大小のサブユニットの組み立てに関わります。膜はありません。','nuc/core'],
    rer:['粗面小胞体',[-2.28,-.60,.21],'扁平な袋がつながった部分です。細胞質側に付いたリボソームで、膜タンパク質や分泌タンパク質などがつくられます。'],
    ser:['滑面小胞体',[-1.74,1.37,.16],'表面にリボソームが付いていない小胞体で、脂質の合成などに関わります。管が枝分かれし、粗面小胞体とつながっています。'],
    gol:['ゴルジ体',[-2.49,-2.50,.31],'小胞体から届く物質を加工・仕分けします。細胞壁を構成するペクチンなどの多糖類もつくります。'],
    chl:['葉緑体',[1.43,2.99,.11],'外膜と内膜の間が膜間腔です。濃い緑の円盤状のチラコイドが積み重なった部分をグラナといい、薄緑のストロマラメラがグラナ同士をつなぎます。周囲のストロマにはDNAや70Sリボソーム、デンプン粒があります。'],
    vac:['液胞',[1.13,.12,.12],'液胞膜に包まれ、細胞液で満たされた空間です。水や溶質を蓄え、膨圧の維持に関わります。液胞を横切る細胞質索の周りも、液胞膜で隔てられています。'],
    rib:['リボソーム',[-4.61,.49,.15],'大小のサブユニットからなり、タンパク質を合成します。ここでは細胞質基質中と粗面小胞体上のものに注目します。'],
    mito:['ミトコンドリア',[-.045,-2.98,.18],'植物細胞も昼夜を通じて細胞呼吸を行います。ミトコンドリアの内膜が折れ込んだひだをクリステといいます。'],
    pore:['核膜孔',mapNucleus(common.parts.find(p=>p.id==='pore').anchor),'核膜の内膜と外膜がつながった部分にある孔です。mRNAやタンパク質などが核膜孔複合体を通って核と細胞質の間を移動します。','nuc/pore'],
    chrom:['染色質',[-3.87,-.31,.12],'DNAとヒストンなどのタンパク質が結合したものです。分裂期には凝縮し、個々の染色体を見分けやすくなります。','nuc/chromatin'],
    cyto:['細胞質基質',[-3.69,-1.46,.07],'細胞小器官の間を満たします。核の周りから、液胞膜に囲まれた細い細胞質索を通って、細胞の周辺まで続きます。索の中にアクチンフィラメントが通っています。',null],
    micro:['微小管',[.62,3.30,-.02],'細胞膜のすぐ内側を走る微小管は、細胞壁のセルロース繊維が並ぶ向きに関わります。一般的な被子植物の葉の細胞には中心小体がありません。',null],
    actin:['アクチンフィラメント',[1.03,-3.27,.61],'細胞質内に広がる細い繊維です。ミオシンがこの繊維に沿って移動することが、原形質流動を生み出します。',null],
    pd:['原形質連絡',[5.02,-.25,.02],'細胞壁を貫き、隣の細胞と細胞質をつなぎます。ピンクの細胞膜と中央の青い管のすき間が、物質の通り道です。ここでは膜の手前を開き、隣の細胞との境界までを示しています。',null],
    perox:['ペルオキシソーム',[3.07,2.83,.19],'一重の膜に包まれ、内部にさまざまな酵素があります。酸化反応で生じた過酸化水素をカタラーゼなどで分解します。葉では葉緑体やミトコンドリアとともに光呼吸にも関わります。',null]
  };
  const order=['wall','nuc','nucleolus','rer','gol','ser','mem','chl','vac','rib','mito','pore','chrom','cyto','micro','actin','pd','perox'];
  const parts=order.map(id=>{
    const [name,anchor,description,detailKey=id]=desc[id];
    return {id,name,anchor,description,color:palette[id],detailKey,noDetail:!detailKey};
  });
  group.updateMatrixWorld(true);
  let meshes=0,triangles=0,instances=0;
  group.traverse(o=>{if(o.isMesh){meshes++;instances+=o.isInstancedMesh?o.count:1;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});
  return {group,parts,radius:6.6,center:[0,0,0],
    note:'成熟した葉の細胞の一例です。隣の細胞と接する部分の中葉を強調し、隣の細胞本体は省略しています。膜の厚さや小器官の大きさ・数・色を調整し、葉緑体とミトコンドリアの一部を開いています。',
    metrics:{roughERLayers:3,nuclearERContinuous:true,intercisternalConnections:4,nuclearPores:common.metrics.nuclearPores,chloroplastCount:5,granaPerChloroplast:4,mitochondrionCount:3,ribosomeCount:ribosomes.length,ribosomeSubunits:2,centrioles:0,meshes,triangles,instances}};
}

