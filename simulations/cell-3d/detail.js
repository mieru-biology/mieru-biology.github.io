// Models of selected scales, built independently so zooming never implies an
// atomically accurate reconstruction. Distances are schematic within each view.
export const details = {
  bilayer:{name:'リン脂質二重層',nmPerUnit:1.9,
    description:'水に触れる両面には親水性の頭部が並び、疎水性の尾部は内側で向かい合います。膜を横切るタンパク質と、細胞外側に突き出す糖鎖にも注目しましょう。'},
  lipid:{name:'リン脂質',nmPerUnit:.5,
    description:'グリセロリン脂質の一例です。リン酸を含む頭部は水になじみ、2本の脂肪酸由来の尾部は水を避けます。片方にはシス型二重結合による折れ曲がりを示しました。'},
  network:{name:'ミトコンドリアの分岐',
    description:'細長いミトコンドリアが枝分かれし、網目状につながった例です。ミトコンドリアは互いに融合したり、1つが分裂したりして、形やつながり方を変えます。'},
  crista:{name:'クリステ',nmPerUnit:10,
    description:'ミトコンドリアの内膜がひだをつくると、膜の表面積が増えます。ひだの縁にはATP合成酵素が対になって並び、頭部をマトリックスに向けています。'},
  atp:{name:'ATP合成酵素',nmPerUnit:4.5,
    description:'内膜の一部を切り開いた図です。H⁺が膜間腔側からマトリックス側へ流れると、膜内の回転子と中央の軸が回り、頭部でADPとリン酸からATPが合成されます。'},
  chromatin:{name:'クロマチン',nmPerUnit:5.8,
    description:'間期の核で見られるクロマチンの一部を、ほどいて示しました。1本の二本鎖DNAがヒストンに巻き付き、ヌクレオソームが連なっています。'},
  chromosome:{name:'分裂中期の染色体',
    description:'複製を終えた染色体が分裂期に凝縮した例です。2本の姉妹染色分体はセントロメア付近でつながっています。それぞれに長い二本鎖DNAが1分子ずつ含まれます。'},
  nucleosome:{name:'ヌクレオソーム',nmPerUnit:2.35,
    description:'4種類のヒストンが2分子ずつ集まった芯に、約147塩基対のDNAが約1.7回巻き付いています。回転させて、DNAが芯の裏側を通る様子を確かめましょう。'},
  dna:{name:'DNAの二重らせん',nmPerUnit:.87,
    description:'糖とリン酸が交互に並ぶ2本の鎖は、互いに逆向きに走ります。内側ではAとT、GとCが水素結合で対をつくります。右巻きのB型DNAを例に示しています。'}
};

export function buildDetail(T,id){
  const group=new T.Group(), labels=[], tau=Math.PI*2;
  group.name='detail-'+id;
  const V=a=>new T.Vector3(...a);
  const label=(name,anchor)=>labels.push({name,anchor});
  const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  const batches=new Map();
  const transform=new T.Matrix4(),rotation=new T.Quaternion(),normalMatrix=new T.Matrix3();
  // Static batching preserves separate, smooth normals for the small features.
  // All views use ordinary indexed triangles for both WebGL and Canvas rendering.
  function add(geo,color,p=[0,0,0],size=[1,1,1],r=[0,0,0]){
    if(!batches.has(color))batches.set(color,{xyz:[],normal:[],index:[]});
    const {xyz,normal,index}=batches.get(color);
    transform.compose(V(p),r.isQuaternion?r:rotation.setFromEuler(new T.Euler(...r)),V(size));
    normalMatrix.getNormalMatrix(transform);
    const v=new T.Vector3(),offset=xyz.length/3;
    for(let i=0;i<geo.attributes.position.count;i++){
      v.fromBufferAttribute(geo.attributes.position,i).applyMatrix4(transform);
      xyz.push(v.x,v.y,v.z);
      v.fromBufferAttribute(geo.attributes.normal,i).applyNormalMatrix(normalMatrix);
      normal.push(v.x,v.y,v.z);
    }
    const idx=geo.index?.array;
    if(idx)for(const i of idx)index.push(i+offset);
    else for(let i=0;i<geo.attributes.position.count;i++)index.push(i+offset);
  }
  const spheres=new Map();
  function ball(p,size,color,n=14,r){
    if(!spheres.has(n))spheres.set(n,new T.SphereGeometry(1,n,Math.max(5,Math.round(n*.65))));
    add(spheres.get(n),color,p,typeof size==='number'?[size,size,size]:size,r);
  }
  function tube(points,radius,color,segments=20,radial=8){
    const path=new T.CatmullRomCurve3(points.map(V));
    add(new T.TubeGeometry(path,segments,radius,radial),color);
  }
  const cylinder=new T.CylinderGeometry(1,1,1,8,1,false);
  function link(a,b,radius,color){
    const d=V(b).sub(V(a)),mid=V(a).lerp(V(b),.5);
    const length=d.length();
    add(cylinder,color,mid.toArray(),[radius,length,radius],rotation.setFromUnitVectors(V([0,1,0]),d.normalize()));
  }
  function strand(points,radius,color){
    tube(points,radius,color,Math.max(16,points.length*2),10);
    for(const p of [points[0],points.at(-1)])ball(p,radius,color,12);
  }
  const aqua='#27aaa8',sky='#4ec7bd',gold='#efae4a',sand='#f9c46b',plum='#9563bd',violet='#7851ad';
  if(id==='network'){
    // Sample a smoothly varying field along each branch, then extract a single
    // continuous outer surface with surface nets. There are no seams at forks.
    const a=[-3.21,.36,-.74],b=[-1.8,.68,.18],c=[-.46,-.47,.67];
    const d=[1.02,.69,-.32],e=[2.83,.36,-.14],f=[1.56,-1.03,.19];
    const paths=[
      [[-4.36,1.04,.08],a,[-2.51,.3,-.27],b,[-1.01,.49,.69],c,[.37,-.92,.79],f,[2.32,-.77,-.12],e,[3.32,.86,.6],[4.36,1.13,.42]],
      [a,[-3.6,-.55,-.11],[-3.4,-1.28,.44],[-3.97,-2.05,.54]],
      [b,[-1.79,1.57,-.1],[-2.24,2.03,-.47],[-3.06,2.19,-.33]],
      [c,[.43,.25,.23],d,[1.96,1.07,-.41],e],
      [d,[.85,1.44,-.75],[1.49,2.07,-.35],[2.48,2.24,.35]],
      [f,[1.6,-1.83,-.24],[2.62,-2.13,-.54],[3.33,-1.72,-.19],[4.21,-1.64,.58]],
      [[-3.4,-1.28,.44],[-2.67,-1.58,.92],[-1.56,-1.34,.48],[-1.01,-1.89,-.42],[-.22,-2.18,-.57]]
    ];
    const step=.1,nx=100,ny=60,nz=40,n=nx*ny*nz;
    const field=new Float32Array(n),ids=new Int32Array(n),axes=[1,nx,nx*ny];
    const xyz=[],faces=[];
    for(const [k,path] of paths.entries()){
      const curve=new T.CatmullRomCurve3(path.map(V));
      const pts=curve.getSpacedPoints(Math.ceil(curve.getLength()/.085));
      for(const [j,p] of pts.entries()){
        const r=2.62+.36*Math.sin(j*.295+k)+.17*Math.cos(j*.39+k*7);
        const x=p.x/step+50,y=p.y/step+30,z=p.z/step+20;
        for(let iz=Math.max(0,Math.ceil(z-6));iz<=Math.min(nz-1,z+6);iz++)
        for(let iy=Math.ceil(y-6);iy<=y+6;iy++)
        for(let ix=Math.max(0,Math.ceil(x-6));ix<=Math.min(nx-1,x+6);ix++){
          const q=(ix-x)**2+(iy-y)**2+(iz-z)**2;
          field[ix+nx*(iy+ny*iz)]+=Math.exp(-2*q/(r*r));
        }
      }
    }
    const cutoff=.5;
    for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
      const i=x+nx*(y+ny*z),inside=field[i]>cutoff;
      if(field[i]===0&&field[i+1]===0&&field[i+nx]===0&&field[i+nx*ny]===0)continue;
      let count=0;
      const sum=[0,0,0];
      for(let dim=0;dim<3;dim++){
        const u=(dim+1)%3,v=(dim+2)%3;
        for(let j=0;j<4;j++){
          const du=j%2,dv=j>>1;
          const k=i+du*axes[u]+dv*axes[v],s=field[k],t=field[k+axes[dim]];
          if((s>cutoff)===(t>cutoff))continue;
          sum[dim]+=(cutoff-s)/(t-s);sum[u]+=du;sum[v]+=dv;count++;
          if(j===0){
            const ai=xyz.length/3,bi=ids[i-axes[u]],ci=ids[i-axes[u]-axes[v]],di=ids[i-axes[v]];
            if(inside)faces.push(ai,bi,ci,ai,ci,di);else faces.push(ai,di,ci,ai,ci,bi);
          }
        }
      }
      if(!count)continue;
      ids[i]=xyz.length/3;
      xyz.push((x+sum[0]/count-50)*step,(y+sum[1]/count-30)*step,(z+sum[2]/count-20)*step);
    }
    const surface=new T.BufferGeometry();
    surface.setAttribute('position',new T.Float32BufferAttribute(xyz,3));surface.setIndex(faces);surface.computeVertexNormals();
    const colors=[];
    for(let i=0;i<xyz.length;i+=3){
      const f=.5+.27*Math.sin(2.3*xyz[i]+xyz[i+1])+.19*Math.sin(3*xyz[i+2]);
      colors.push(1,.62+.38*f,.65+.35*f);
    }
    surface.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    group.add(new T.Mesh(surface,new T.MeshPhongMaterial({color:'#f59a4b',vertexColors:true,shininess:32,specular:0x594038})));
    label('分岐部',b);label('網目状のつながり',e);
  }
  if(id==='bilayer'){
    // Local +Y faces the extracellular medium. A tilted patch exposes both
    // the head groups on the surface and the hydrocarbon interior at the edge.
    const pos=(x,y,z)=>[x+.13*z,y-.23*z+.09*Math.sin(x*1.14+z),z+.22*y];
    for(let j=0;j<4;j++)for(let i=-7;i<=7;i++){
      const x=i*.565+((j%2)-.5)*.17,z=(j-1.5)*.57;
      if(Math.hypot(x+1.45,z+.14)<1.27||Math.hypot(x-2.36,z+.22)<.89)continue;
      for(const sign of [-1,1]){
        const y=sign*(1.02+.025*Math.sin(3*i+j*2))-.28;
        ball(pos(x,y,z),.268,(i+j)%3?aqua:sky,12);
        for(const side of [-1,1]){
          const dx=.124*side;
          const tail=[[dx,.15],[dx,.39],[dx-.058,.59],[dx+.044,.93]]
            .map(([a,b])=>pos(x+a,y-b*sign,z+.05*Math.sin(2*i+j)));
          tube(tail,.082,side===1?sand:gold,6,6);
        }
      }
    }
    for(let i=0;i<6;i++){
      const a=tau*i/6;
      const path=samples(8,t=>pos(-1.45+(.725+.095*Math.cos(t*tau))*Math.cos(a+.58*t),
                                  -1.65+2.79*t,-.14+(.725+.095*Math.cos(t*tau))*Math.sin(a+.58*t)));
      strand(path,.367,i%2?plum:violet);
    }
    ball(pos(2.36,-.23,-.22),[.57,1.58,.61],'#d66583',24,[.21,0,-.13]);
    ball(pos(2.15,-1.56,-.21),[.63,.48,.55],'#b5507c',16);
    function sugar(coords){
      const chain=coords.map(([x,y,z])=>pos(x,y,z));
      chain.forEach((p,i)=>{
        if(i)link(chain[i-1],p,.065,'#497f53');
        ball(p,.159,i%2?'#88b842':'#5ca452',12);
      });
    }
    sugar([[2.52,1.23,-.19],[2.38,1.62,-.2],[2.61,1.94,-.12],[2.5,2.39,-.13]]);
    sugar([[2.38,1.62,-.2],[2.02,1.87,-.24],[1.89,2.24,-.08]]);
    sugar([[-3.32,.91,.17],[-3.45,1.28,.01],[-3.19,1.58,.01],[-3.39,1.91,.15]]);
    label('糖鎖',pos(2.61,1.94,-.12));label('膜タンパク質',pos(-1.43,.68,.42));
    label('親水性の頭部',pos(3.86,-1.3,.85));label('疎水性の尾部',pos(.51,-.24,.85));
  }
  if(id==='lipid'){
    ball([0,1.65,0],.89,aqua,40);
    const points=[[-.39,.9,0],[-.46,.18,.02],[-.53,-.62,.06],[-.63,-1.43,.09],[-.72,-2.34,.1]];
    strand(points,.215,gold);
    strand([[.4,.9,.01],[.51,.16,0],[.59,-.56,.02],[.84,-.88,.13],[1.55,-1.44,.16],[2.08,-1.86,.3]],.215,sand);
    label('親水性の頭部',[0,1.78,.89]);label('疎水性の尾部',[-.63,-1.43,.29]);label('折れ曲がり',[.67,-.68,.2]);
  }
  // Mammalian F-type ATP synthase. F₁ projects into the matrix. The c ring
  // and central stalk rotate relative to the six alpha / beta head domains.
  // Structural references: PMC4625866, PMC6601249.
  function synthase(origin,scale,tilt,small=false){
    const c=Math.cos(tilt),s=Math.sin(tilt);
    const pt=(x,y,z)=>[origin[0]+scale*(x*c-y*s),origin[1]+scale*(x*s+y*c),origin[2]+scale*z];
    const pod=(x,y,z,sz,col,dy=0)=>{
      const q=new T.Quaternion().setFromAxisAngle(V([0,0,1]),tilt)
        .multiply(new T.Quaternion().setFromAxisAngle(V([0,1,0]),dy));
      ball(pt(x,y,z),sz.map(v=>v*scale),col,small?9:22,q);
    };
    const line=(ps,r,col)=>tube(ps.map(p=>pt(...p)),r*scale,col,small?10:32,small?6:12);
    const amber='#ea8733';
    if(small)pod(0,0,0,[.63,.65,.63],violet);
    else for(let i=0;i<8;i++){
      const t=tau*i/8;
      pod(.43*Math.cos(t),0,.43*Math.sin(t),[.207,.765,.206],i%2?'#7a6dc6':'#9a85d5');
    }
    pod(.877,0,-.07,[.38,.71,.53],'#518fb2');
    line([[0,.37,0],[.02,1.09,0],[-.1,1.9,.04],[.02,2.97,0]],.16,amber);
    pod(-.1,.82,0,[.41,.27,.36],'#ed9631');
    line([[.97,.18,-.08],[1.2,1.16,-.15],[1.31,2.22,-.29],[1.12,3.19,-.26],[.27,3.49,-.15]],.125,'#4d7498');
    for(let i=0;i<6;i++){
      const a=tau*(i+.42)/6,x=.668*Math.cos(a),z=.668*Math.sin(a);
      pod(x,2.46,z,[.51,.944,.43],i%2?'#2b9eaa':'#56c3b7',-a);
      if(!small)pod(.94*x,1.85,.94*z,[.41,.39,.34],i%2?'#238b9e':'#4eb1a8',-a);
    }
    pod(.11,3.435,-.1,[.54,.24,.38],'#5d87a9');
  }
  if(id==='atp'){
    synthase([-.22,-1.62,0],1,0);
    for(let j=-2;j<=2;j++)for(let i=-9;i<=9;i++){
      const x=i*.434+.076*(j%2),z=j*.445;
      if((j>=0&&Math.abs(x)<1.58)||Math.hypot(x,z)<1.02||Math.hypot(x-.67,z)<.87)continue;
      for(const sign of [-1,1]){
        const y=-1.62+sign*.486-.09*z+.03*Math.cos(x*2);
        ball([x,y,z],.196,(i+j)%2?'#e89566':'#f0b07d',10);
        for(const a of [-.085,.085])link([x+a,y,z],[x+a+.02,y-sign*.455,z+.031],.065,sand);
      }
    }
    label('F₁（頭部）',[-.64,1.17,.78]);label('回転軸',[-.23,-.42,.12]);
    label('Fₒ（膜内）',[.13,-1.74,.61]);label('内膜',[2.64,-1.2,.87]);
  }
  if(id==='crista'){
    // A lamellar fold with the membrane curving around its rim. Extrude a
    // constant-width U profile so its ends remain visible from either side.
    const bend=(radius,t,z)=>[radius*Math.sin(t),.35+radius*Math.cos(t),z];
    const arc=r=>samples(40,t=>bend(r,Math.PI*(t-.5),0));
    const outline=[[-1.37,-2.39],...arc(1.37),[1.37,-2.39],[1,-2.39],...arc(1).reverse(),[-1,-2.39]];
    const shape=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y)));
    const geo=new T.ExtrudeGeometry(shape,{depth:5.5,bevelEnabled:false,steps:28});
    const xyz=geo.attributes.position;
    for(let i=0;i<xyz.count;i++){
      const z=xyz.getZ(i)-2.75;
      xyz.setXYZ(i,xyz.getX(i),xyz.getY(i),z);
    }
    geo.computeVertexNormals();add(geo,'#f2b876');
    for(const z of [-2.75,2.75])for(const r of [1.37,1]){
      strand([[-r,-2.39,z],...samples(42,t=>bend(r,Math.PI*(t-.5),z)),[r,-2.39,z]],.057,'#e98b55');
    }
    for(const z of [-2.31,-1.17,0,1.17,2.31])for(const side of [-1,1]){
      const t=.69*side;
      synthase(bend(1.185,t,z),.394,-t,true);
    }
    // Rotate the whole patch and its bound proteins as a rigid assembly.
    const turn=new T.Euler(.14,.66,0);
    for(const {xyz,normal} of batches.values()){
      for(const array of [xyz,normal]){
        const v=new T.Vector3();
        for(let i=0;i<array.length;i+=3)v.fromArray(array,i).applyEuler(turn).toArray(array,i);
      }
    }
    const rotated=p=>V(p).applyEuler(turn).toArray();
    label('ATP合成酵素',rotated(bend(2.136,.69,1.17)));label('内膜のひだ',rotated([-1.37,-.97,-1.2]));
    label('クリステの内腔',rotated([0,-.92,2.75]));label('マトリックス',[-3.18,.47,1.33]);
  }
  const teal='#18869e',blue='#5366b7';
  // 1.65 left-handed turns of DNA around eight histones (PMC3078709).
  // Inside the wrap, DNA itself still forms a right-handed double helix.
  function core(origin,scale,tilt,detailed){
    const c=Math.cos(tilt),s=Math.sin(tilt);
    const pt=([x,y,z])=>[origin[0]+scale*x,origin[1]+scale*(y*c-z*s),origin[2]+scale*(z*c+y*s)];
    const theta=t=>tau*1.65*(t-.5);
    const path=t=>[-1.88*Math.sin(theta(t)),2.06*(t-.5),1.88*Math.cos(theta(t))];
    for(const side of [-1,1])for(let i=0;i<4;i++){
      const a=tau*i/4+.38*side;
      const q=new T.Quaternion().setFromAxisAngle(V([1,0,0]),tilt)
        .multiply(new T.Quaternion().setFromAxisAngle(V([0,1,0]),-a));
      const center=[.8*Math.cos(a),.475*side,.8*Math.sin(a)];
      const col=['#e4924c','#cc6784','#9361b5','#f2b956'][(i+(side===1?0:2))%4];
      ball(pt(center),[.733*scale,.681*scale,.766*scale],col,detailed?24:12,q);
      if(detailed)ball(pt([center[0]*.69,.86*side,center[2]*.77]),[.53,.396,.576],col,16,q);
    }
    if(detailed){
      // A continuously rotating local frame follows the DNA axis.
      function rail(t,j){
        const a=theta(t),b=t*tau*14+j*2.57;
        const n=V([-Math.sin(a),0,Math.cos(a)]);
        const tangent=V(path(t+.0001)).sub(V(path(t-.0001))).normalize();
        const binorm=tangent.cross(n);
        return pt(V(path(t)).addScaledVector(n,.316*Math.cos(b)).addScaledVector(binorm,.316*Math.sin(b)).toArray());
      }
      for(let i=0;i<147;i++)link(rail(i/146,0),rail(i/146,1),.053,'#89c9d3');
      for(let j=0;j<2;j++)strand(samples(278,t=>rail(t,j)),.093,j?blue:teal);
    }else strand(samples(70,t=>pt(path(t))),.332*scale,teal);
    return [pt(path(0)),pt(path(1))];
  }
  if(id==='nucleosome'){
    core([0,0,0],1,.59,true);
    label('ヒストン',[.2,.36,1.04]);label('二本鎖DNA',[-1.88,-.8,.26]);
  }
  if(id==='chromatin'){
    const wrapped=[
      core([-3.34,-.42,.06],.443,.29,false),
      core([-1.18,.48,-.36],.443,.87,false),
      core([1.07,-.32,.25],.443,-.24,false),
      core([3.32,.68,.04],.443,.72,false)
    ];
    const gap=a=>V(a[0]).lerp(V(a[1]),.5).add(V([0,.09,.89])).toArray();
    for(let i=0;i<3;i++){
      const a=wrapped[i][1],b=wrapped[i+1][0];
      tube([a,gap([a,b]),b],.146,teal);
    }
    strand([wrapped[0][0],[-3.97,-1.18,.91],[-4.46,-1.68,1.17]],.146,teal);
    strand([wrapped[3][1],[4.1,1.03,1.13],[4.64,1.81,1.55]],.146,teal);
    label('ヌクレオソーム',[-1.18,.48,.48]);label('リンカーDNA',gap([wrapped[2][1],wrapped[3][0]]));
  }
  if(id==='chromosome'){
    // Both chromatids are continuous, with a narrowing near the centromere.
    for(const side of [-1,1]){
      const point=t=>[(.288+Math.pow(Math.abs(t),1.31)*1.08+.16*Math.sin(t*5)**2)*side,
        .36+t*(t<0?2.62:1.91),.126*side*Math.cos(t*3)];
      const radius=t=>.29+.17*Math.min(1,Math.abs(t)*4.33);
      const col=side===1?'#8c65bb':'#b37aba';
      strand(samples(40,i=>point(i*2-1)),.287,col);
      for(let i=0;i<25;i++){
        const t=i/12-1,r=radius(t);
        ball(point(t),[r,r*.89,r*.91],col,14);
      }
      // Interleaved lobes give a schematic texture, not a regular fibre pitch.
      for(let i=0;i<146;i++){
        const t=i/72.5-1,a=i*2.4+Math.sin(i*.71)*.14,r=radius(t);
        const [x,y,z]=point(t);
        ball([x+r*.724*Math.cos(a),y,z+r*.71*Math.sin(a)],r*(.34+.051*Math.cos(i*1.5)),i%3?col:side===1?'#9e70c4':'#bf86c7',8);
      }
    }
    label('姉妹染色分体（左）',[-1.14,-1.73,.36]);
    label('姉妹染色分体（右）',[1.02,1.68,.33]);label('セントロメア付近',[0,.36,.2]);
  }
  if(id==='dna'){
    // B-DNA. A non-diametric separation distinguishes major and minor grooves.
    const bases='ATGCTTACAGTGCAGATCCTAG';
    const complement={A:'T',T:'A',C:'G',G:'C'};
    const colors={A:'#e78e30',T:'#f3c64f',G:'#d26585',C:'#aa67be'};
    const rail=(i,j)=>{
      const a=tau*i/10.5+2.57*j+.18,x=(i-(bases.length-1)/2)*.393;
      return [x,1.14*Math.cos(a)+.134*x,1.14*Math.sin(a)];
    };
    for(let j=0;j<2;j++){
      const color=j?blue:teal;
      strand(samples(130,t=>rail(t*(bases.length-1),j)),.138,color);
      for(let i=0;i<bases.length;i++){
        const a=rail(i,j),b=rail(i,1-j);
        const base=j?complement[bases[i]]:bases[i];
        const mid=V(a).lerp(V(b),.49).toArray();
        ball(a,.195,color,14);link(a,mid,.119,colors[base]);
        if(i)ball(rail(i-.5,j),.161,j?'#868fca':'#43a9b7',12);
      }
    }
    label('糖とリン酸の鎖',rail(5,1));
    label('A–T 塩基対',V(rail(15,0)).lerp(V(rail(15,1)),.5).toArray());
    label('G–C 塩基対',V(rail(11,0)).lerp(V(rail(11,1)),.5).toArray());
  }
  for(const [color,batch] of batches){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(batch.xyz,3));
    geometry.setAttribute('normal',new T.Float32BufferAttribute(batch.normal,3));
    geometry.setIndex(batch.index);
    const mesh=new T.Mesh(geometry,new T.MeshPhongMaterial({color,shininess:37,specular:0x44505a}));
    group.add(mesh);
  }
  return {group,labels};
}
