import {kit} from '../geometry.js';
import {buildAnimal} from './animal.js?v=atlas26c';

// A mature photosynthetic leaf cell. The cutaway accentuates the thin layer
// of cytoplasm between the tonoplast and the plasma membrane.
export function buildPlant(T) {
  const k=kit(T), group=new T.Group(), tau=Math.PI*2;
  group.name='植物細胞・立体模型';
  const palette={
    wall:'#8aad54', mem:'#becd75', nuc:'#9262c2', nucleolus:'#703395',
    rer:'#579ccc', ser:'#439eb2', gol:'#ebb137', chl:'#4a9c3f', vac:'#8bd3e9',
    rib:'#965ab3', mito:'#ef8433', pore:'#623585', chrom:'#ab70b9',
    cyto:'#dae9a7', micro:'#298594', actin:'#d25978', pd:'#528569', perox:'#bb7a41'
  };
  const partsById=Object.fromEntries(Object.keys(palette).map(id=>[id,k.part(group,id)]));
  const obj=partsById;
  function roundedBody(id,half,r,color,material,reshape){
    const [x,y,z]=half,geo=new T.BoxGeometry(2*x,2*y,2*z,reshape?28:16,reshape?34:14,reshape?18:10);
    const pts=geo.attributes.position;
    const limit=new T.Vector3(x-r,y-r,z-r),neg=limit.clone().negate();
    for(let i=0;i<pts.count;i++){
      const pt=new T.Vector3().fromBufferAttribute(pts,i),q=pt.clone().clamp(neg,limit);
      pt.sub(q).normalize().multiplyScalar(r).add(q);
      if(reshape)reshape(pt);
      pts.setXYZ(i,pt.x,pt.y,pt.z);
    }
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,k.mat(color,material));
    mesh.name=id;obj[id].add(mesh);
    return mesh;
  }
  const wall=roundedBody('wall',[5.05,3.675,2.325],.49,palette.wall,{shininess:13,specular:0x161d0d});
  const mem=roundedBody('mem',[4.87,3.495,2.145],.39,palette.mem,{shininess:46});
  for(const m of [wall,mem])Object.assign(m.userData,{envelope:true,shellCut:true,layer:m.name});
  const cyto=roundedBody('cyto',[4.836,3.461,2.111],.38,'#f4f6d8',
    {transparent:true,opacity:.56,depthWrite:false,shininess:18});
  Object.assign(cyto.userData,{skipPick:true,shellCut:true});

  // The central vacuole follows the wall across the broad faces. The
  // tonoplast curves inwards around the nucleus, ER and peripheral plastids.
  function tonoplast(p){
    const {x,y,z}=p, depth=Math.exp(-((z/.77)**4));
    const bulge=Math.exp(-((p.y*(1-.138*depth)/2.90)**8))*Math.exp(-((z/1.03)**4));
    const side=(x/4.25+1)/2;
    p.x+=.30*(1-2*side)*depth+2.79*(1-side)**2*bulge;
    p.y*=1-.138*depth;
    p.z+=.009*Math.sin(1.33*x)*Math.cos(y);
  }
  const vac=roundedBody('vac',[4.25,2.78,1.975],.43,palette.vac,
    {transparent:true,opacity:.83,depthWrite:false,shininess:39,specular:0x29424a},tonoplast);
  vac.name="tonoplast";vac.userData.shellCut=true;vac.userData.layer='tonoplast';
  // A second, very thin inner boundary shows the space *excluded* from the
  // cytosolic layer when this part is isolated.
  const innerCyto=new T.Mesh(vac.geometry,k.mat('#bbd185',{transparent:true,opacity:.045,depthWrite:false}));
  innerCyto.name='cytosol-inner-boundary';innerCyto.scale.setScalar(1.004);
  Object.assign(innerCyto.userData,{skipPick:true,shellCut:true});
  obj.cyto.add(innerCyto);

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
    [-4.43,-2.98,.35],[-3.39,1.91,.25],[-2.67,2.95,.10],[-2.23,2.69,.04],
    [-1.75,3.17,.36],[-.06,3.14,.17],[.23,2.82,.12],[.51,3.23,.32],
    [2.64,3.13,.13],[3.67,2.89,.25],[4.43,2.69,.25],[4.64,.80,.18],
    [4.43,.24,.18],[4.64,-.84,.08],[4.41,-2.48,.03],[2.20,-2.91,.31],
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

  // Each plastid has two membranes, an open stroma, edge-on stacks of
  // thylakoid discs, stromal lamellae, a starch grain and a small DNA loop.
  const diskGeo=new T.CylinderGeometry(1,1,1,18,1),discMats=['#237638','#378947','#5ea84d'].map(c=>k.mat(c,{shininess:25}));
  function chloroplast(pos,size,rotation,variant){
    const g=k.part(obj.chl,'chl',pos);g.name='chloroplast-'+(variant+1);
    g.scale.set(...size);g.rotation.set(...rotation);
    const tag=(m,layer,name=layer)=>{m.name=name;m.userData.layer=layer;return m;};
    for(const outside of [true,false]){
      const [rx,ry,rz]=outside?[1,.405,.33]:[.93,.35,.286];
      const layer=outside?'chlOuter':'chlInner';
      const half=new T.Mesh(new T.SphereGeometry(1,30,16,Math.PI,Math.PI),
        k.mat(outside?'#448633':'#cbe5a1',{shininess:31}));
      half.scale.set(rx,ry,rz);g.add(half);tag(half,layer);
      const points=Array.from({length:48},(_,j)=>[rx*Math.cos(j*tau/48),ry*Math.sin(j*tau/48),0]);
      tag(k.tube(g,points,outside?.03:.017,outside?'#458540':'#79ac56',
        {closed:true,segments:48,radialSegments:6}),layer,layer+'-rim');
    }
    const stacks=[[-.56,-.03,5],[-.2,.047,6],[.17,-.060,6],[.54,.034,5]];
    for(const [j,[x,y,n]] of stacks.entries()){
      const step=.046;
      for(let d=0;d<n;d++){
        const disk=tag(new T.Mesh(diskGeo,discMats[(d+variant)%3]),'grana','granum-'+(j+1)+'-thylakoid-'+(d+1));
        disk.position.set(x,y+(d-(n-1)/2)*step,-.014);
        disk.scale.set(.132+.009*Math.sin(variant+j),.033,.122);g.add(disk);
      }
      if(j===0)continue;
      const [px,py,pn]=stacks[j-1];
      for(const offset of [-1,1]){
        const a=py+(Math.floor((pn-1)/2)-(pn-1)/2+offset)*step;
        const b=y+(Math.floor((n-1)/2)-(n-1)/2+offset)*step;
        tag(k.surface(g,(u,v)=>[px+.097+u*(x-px-.194),a+(b-a)*u+.014*Math.sin(v*tau),-.02+.064*Math.cos(v*tau)],
          5,6,'#639f45'),'lamella');
      }
    }
    tag(k.ellipsoid(g,[-.234,-.185,-.034],[.144,.072,.074],'#fff4c9',{segments:14}),'starch');
    const dna=Array.from({length:28},(_,j)=>{
      const a=j*tau/28;return [.202+.132*Math.cos(a),.192+.056*Math.sin(a),-.017+.029*Math.sin(3*a)];
    });
    tag(k.tube(g,dna,.011,'#875388',{segments:28,closed:true,radialSegments:5}),'plastidDNA');
    for(let i=0;i<5;i++){
      const small=k.ribosome(g,[i<3?-.774:.763,(i%3-1)*.068,-.031],.027,'#65518a',[.32,.2,i*1.2]);
      small.name='plastid-ribosome-'+i;small.children.forEach(m=>m.userData.layer='plastidRib');
    }
  }
  chloroplast([1.43,2.99,0],[1.00,.92,1],[.18,-.05,-.02],0);
  chloroplast([-3.65,2.72,.04],[.92,1.06,1.05],[.11,-.09,.19],1);
  chloroplast([4.40,1.79,.13],[.884,.89,.98],[.22,-.09,-1.41],2);
  chloroplast([3.25,-2.94,.04],[.99,.98,1.04],[.16,.10,.095],3);
  chloroplast([-4.01,-2.03,-.02],[.795,1.05,1.12],[.08,-.05,1.11],4);

  // A cross-wall channel lined by plasma membrane and its central ER strand.
  const channels=[[1,.16,-.38],[1,-.29,.02],[1,-.69,-.38],[-1,1.52,-.07],[-1,1.84,-.38]];
  channels.forEach(([s,y,z],i)=>{
    const a=[s*4.735,y,z],b=[s*5.16,y,z];
    const neck=k.hollowTube(obj.pd,a,b,.126,.087,palette.pd,16);
    neck.name='plasmodesma-'+(i+1);
    k.tube(obj.pd,[a,b],.026,'#4e97a6',{segments:4,radialSegments:8}).name='desmotubule';
  });
  const peroxisomes=[[3.07,2.83,.07,.226],[1.143,-3.04,.05,.20],[-3.95,-1.04,.04,.19],[4.42,-.47,-.12,.217]];
  peroxisomes.forEach(([x,y,z,r],j)=>{
    const g=k.part(obj.perox,'perox',[x,y,z]);g.name='peroxisome-'+(j+1);
    k.ellipsoid(g,[0,0,0],[r,r*.94,r],palette.perox,{segments:16,shininess:32});
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      k.ellipsoid(g,[.44*r*Math.cos(a),.44*r*Math.sin(a),.89*r],[.13*r,.13*r,.115*r],'#f9d294',{segments:8});
    }
  });
  // Cortical microtubules run parallel under the membrane, without a
  // centrosome. Actin cables lie in the peripheral cytoplasm.
  const fiber=(id,pts,width,alpha)=>k.tube(obj[id],pts,width,palette[id],
    {transparent:true,opacity:alpha,depthWrite:false,segments:32,radialSegments:5,shininess:10});
  for(let j=0;j<6;j++){
    const x=-3.76+1.46*j;
    fiber('micro',[[x-.24,-3.3,.55],[x-.16,-3.29,-1.51],[x-.11,-2.79,-2.00],
      [x-.06,-1.35,-2.032],[x,0,-2.03],[x+.07,1.93,-2.015],[x+.18,2.91,-1.99],[x+.27,3.30,-1.42],[x+.30,3.31,.24]],.019,.58);
  }
  for(let j=0;j<3;j++){
    const z=-.81+.71*j;
    fiber('actin',[[-4.58,-1.65,z],[-4.60,.63,z-.04],[-4.55,2.48,z],[-4.1,3.18,z+.055],
      [-2.25,3.31,z],[.45,3.32,z-.17],[3.22,3.31,z],[4.47,2.93,z-.04],[4.65,1.01,z]],.012,.63);
    fiber('actin',[[4.62,1.38,z],[4.66,-.87,z+.16],[4.53,-2.84,z],[3.43,-3.241,z-.09],
      [1.03,-3.27,z],[-1.1,-3.29,z+.15],[-3.71,-3.29,z],[-4.42,-2.86,z+.05],[-4.59,-1.48,z]],.012,.63);
  }

  const desc={
    wall:['細胞壁',[-5.0,.18,.03],'細胞膜の外側にあり、セルロースなどを含む丈夫な構造です。細胞が水を吸ったとき、内側からかかる力に抵抗して形を保ちます。'],
    mem:['細胞膜',[4.87,-1.41,.02],'細胞壁のすぐ内側で細胞を包み、物質の出入りを調節します。細胞壁を非表示にして位置を確かめましょう。'],
    nuc:['核',[-3.83,.71,.48],'核膜に囲まれ、細胞のDNAの大部分を収めます。大きな液胞が発達すると、核は細胞の周辺に位置することが多くなります。'],
    nucleolus:['核小体',[-3.51,.05,.30],'リボソームRNAの合成やリボソームの大小のサブユニットの組み立てに関わります。膜はありません。','nuc/core'],
    rer:['粗面小胞体',[-2.28,-.60,.21],'扁平な袋がつながった部分です。細胞質側に付いたリボソームで、膜タンパク質や分泌タンパク質などがつくられます。'],
    ser:['滑面小胞体',[-1.74,1.37,.16],'表面にリボソームが付いていない小胞体で、脂質の合成などに関わります。管が枝分かれし、粗面小胞体とつながっています。'],
    gol:['ゴルジ体',[-2.49,-2.50,.31],'小胞体から届く物質を加工・仕分けします。細胞壁を構成するペクチンなどの多糖類もつくります。'],
    chl:['葉緑体',[1.43,2.99,.11],'光合成の場です。チラコイドが重なったグラナと、それらをつなぐ膜を観察できます。ストロマには独自のDNAやリボソームがあり、デンプン粒が見られることもあります。'],
    vac:['液胞',[1.13,.12,.12],'液胞膜に包まれ、細胞液で満たされた空間です。水や溶質を蓄え、膨圧の維持にも関わります。周囲の細胞質の厚さに注目しましょう。'],
    rib:['リボソーム',[-4.61,.49,.15],'大小のサブユニットからなり、タンパク質を合成します。ここでは細胞質基質中と粗面小胞体上のものに注目します。'],
    mito:['ミトコンドリア',[-.045,-2.98,.18],'植物細胞も昼夜を通じて細胞呼吸を行います。ミトコンドリアの内膜が折れ込んだひだをクリステといいます。'],
    pore:['核膜孔',mapNucleus(common.parts.find(p=>p.id==='pore').anchor),'核膜の内膜と外膜がつながった部分にある孔です。mRNAやタンパク質などが核膜孔複合体を通って核と細胞質の間を移動します。','nuc/pore'],
    chrom:['染色質',[-3.87,-.31,.12],'DNAとヒストンなどのタンパク質が結合したものです。分裂期には凝縮し、個々の染色体を見分けやすくなります。','nuc/chromatin'],
    cyto:['細胞質基質',[-3.69,-1.46,.07],'細胞小器官の間を満たす部分です。この細胞では、発達した液胞と細胞膜の間に薄く広がります。液胞の中の細胞液とは区別しましょう。',null],
    micro:['微小管',[.62,3.30,-.02],'細胞膜のすぐ内側を走る微小管は、細胞壁のセルロース繊維が並ぶ向きに関わります。一般的な被子植物の葉の細胞には中心小体がありません。',null],
    actin:['アクチンフィラメント',[1.03,-3.27,.61],'細胞質内に広がる細い繊維です。ミオシンがこの繊維に沿って移動することが、原形質流動を生み出します。',null],
    pd:['原形質連絡',[5.02,-.29,.02],'細胞壁を貫いて隣の細胞と細胞質をつなぐ通路です。内側を細胞膜が覆い、中心には小胞体から続く細い管があります。この模型では隣の細胞を省いています。',null],
    perox:['ペルオキシソーム',[3.07,2.83,.19],'さまざまな酸化反応を行い、生じた過酸化水素をカタラーゼなどで分解します。葉では葉緑体やミトコンドリアとともに光呼吸にも関わります。',null]
  };
  const order=['wall','nuc','nucleolus','rer','gol','ser','mem','chl','vac','rib','mito','pore','chrom','cyto','micro','actin','pd','perox'];
  const parts=order.map(id=>{
    const [name,anchor,description,detailKey=id]=desc[id];
    return {id,name,anchor,description,color:palette[id],detailKey,noDetail:!detailKey};
  });
  group.updateMatrixWorld(true);
  let meshes=0,triangles=0;
  group.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
  return {group,parts,radius:6.6,center:[0,0,0],
    note:'光合成を行う成熟した葉の細胞の一例です。内部を観察できるように、膜の厚さや小器官の大きさ・数・色を調整し、葉緑体とミトコンドリアの一部を開いています。',
    metrics:{roughERLayers:3,nuclearERContinuous:true,intercisternalConnections:4,nuclearPores:common.metrics.nuclearPores,chloroplastCount:5,granaPerChloroplast:4,mitochondrionCount:3,ribosomeCount:ribosomes.length,ribosomeSubunits:2,centrioles:0,meshes,triangles,instances:meshes}};
}

