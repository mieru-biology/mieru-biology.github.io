// Cell-wide teaching models. All lengths are in display units. The same
// continuous meshes supply the cutaway and the arbitrary section viewer.
import {kit} from '../geometry.js';

const PI=Math.PI, TAU=2*PI, sin=Math.sin, cos=Math.cos, sqrt=Math.sqrt;
const colors={
  layer:'#ab77c9',wall:'#d3a260',mem:'#df7892',cyto:'#f4e5b9',
  dna:'#3d88c0',rib:'#905fad',nuc:'#ab80d4',er:'#549cc2',
  vac:'#66bcd6',gol:'#e8a838',mito:'#ec8045',bud:'#a26a39'
};
function scaffold(T,ids){
  const group=new T.Group(),K=kit(T),parts={};
  for(const id of ids)parts[id]=K.part(group,id);
  return {group,K,parts};
}
function finish(group,rows,radius,note,metrics){
  const parts=rows.map(([id,name,anchor,description,detailKey=id])=>({
    id,name,anchor,description,color:colors[id],detailKey,noDetail:!detailKey
  }));
  group.updateMatrixWorld(true);
  let meshes=0,triangles=0;
  group.traverse(m=>{if(m.isMesh){
    meshes++;triangles+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1);
  }});
  return {group,parts,radius,center:[0,0,0],note,metrics:{...metrics,meshes,triangles}};
}
function shell(m,layer,shellRadius,sectionPaint){
  Object.assign(m.userData,{shellCut:true,envelope:true,layer,shellRadius,sectionPaint});
  return m;
}
function rim(m,layer){
  Object.assign(m.userData,{cutawayOnly:true,layer,skipPick:true,envelope:true});
}
function addRibosomes(K,p,positions,scale){
  positions.forEach((pos,i)=>{
    const g=K.ribosome(p,pos,scale,colors.rib,[i*1.71,i*.8,i*2.399]);
    g.name='ribosome-'+i;
  });
}
// Deterministic staggered sampling gives an even scatter while keeping the
// diagram and its labels stable each time the model is opened.
function scatter(count,seed,point,first){
  let state=seed;
  const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  const result=[first];
  for(let i=0;i<1800&&result.length<count;i++){
    const p=point(random);
    if(p&&!result.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])<.24))result.push(p);
  }
  return result;
}

// A pore surrounded by six glycoprotein lobes, tiled in staggered rows.
// Oversized repeating units are tangent to the flattened cell surface.
// Keep the meshes instanced so several hundred pores use two draw calls.
function sLayer(T,K,parent){
  const rings=[],stems=[],basis=new T.Matrix4();
  const scale=new T.Vector3(),position=new T.Vector3(),q=new T.Quaternion();
  const spacing=.45,steps=128,dist=[0];
  for(let j=1;j<=steps;j++){
    const a=PI*(j-.5)/steps;
    dist.push(dist[j-1]+PI/steps*Math.hypot(2.60*cos(a),.93*sin(a)));
  }
  const nRows=2*Math.round(dist[steps]/(2*spacing*.865));
  for(let row=0;row<=nRows;row++){
    const length=dist[steps]*row/nRows;
    let j=1;
    while(j<steps&&dist[j]<length)j++;
    const theta=(j-1+(length-dist[j-1])/(dist[j]-dist[j-1]))*PI/steps;
    const n=Math.max(1,Math.round(TAU*2.58*sin(theta)/spacing));
    for(let i=0;i<n;i++){
      const phi=TAU*(i+(row%2)*.5)/n;
      const center=new T.Vector3(2.915*sin(theta)*cos(phi),2.235*sin(theta)*sin(phi),.915*cos(theta));
      const normal=new T.Vector3(sin(theta)*cos(phi)/2.915,sin(theta)*sin(phi)/2.235,cos(theta)/.915).normalize();
      const tangent=new T.Vector3(-2.915*sin(phi),2.235*cos(phi),0).normalize();
      const cross=new T.Vector3().crossVectors(normal,tangent).normalize();
      q.setFromRotationMatrix(basis.makeBasis(tangent,cross,normal));
      position.copy(center).addScaledVector(tangent,.135).addScaledVector(normal,-.104);
      stems.push(new T.Matrix4().compose(position,q,scale.set(.032,.032,.113)));
      for(let k=0;k<6;k++){
        const a=k*PI/3,radial=tangent.clone().multiplyScalar(cos(a)).addScaledVector(cross,sin(a));
        const perp=new T.Vector3().crossVectors(normal,radial);
        position.copy(center).addScaledVector(radial,.147);
        q.setFromRotationMatrix(basis.makeBasis(radial,perp,normal));
        rings.push(new T.Matrix4().compose(position,q,scale.set(.091,.077,.059)));
      }
    }
  }
  for(const [name,data,color,geo] of [
    ['S-layer-glycoproteins',rings,colors.layer,new T.IcosahedronGeometry(1,0)],
    ['S-layer-anchors',stems,'#815792',new T.OctahedronGeometry(1,0)]
  ]){
    const m=new T.InstancedMesh(geo,K.mat(color,{shininess:27}),data.length);
    data.forEach((v,i)=>m.setMatrixAt(i,v));m.name=name;
    shell(m,'layer',3,['#754b94','#d4b2e7']);parent.add(m);
  }
  return stems.length;
}
export function buildArch(T){
  const {K,parts:p,group}=scaffold(T,['layer','mem','dna','rib','cyto']);
  group.name='Haloferax-volcanii';
  const hexamers=sLayer(T,K,p.layer);
  const axes=[2.775,2.095,.768];
  const membrane=(delta,tone,name,paint)=>{
    const m=K.ellipsoid(p.mem,[0,0,0],axes.map(r=>r-delta),tone,{segments:52,shininess:30});
    m.name=name;shell(m,'mem',2.77-delta,paint);
  };
  membrane(0,colors.mem,'archaeal-membrane',['#ba506b','#f5a0b4']);
  membrane(.078,'#f8edca','inner-membrane-face',['#c26e81','#fff8e5']);
  rim(K.surface(p.mem,(u,v)=>{
    const t=.078*v,s=sqrt(1-(.248/(axes[2]-t))**2);
    return [(axes[0]-t)*s*cos(u*TAU),(axes[1]-t)*s*sin(u*TAU),.248];
  },76,2,'#e87589'),'mem');
  const cyt=K.ellipsoid(p.cyto,[0,0,0],axes.map(x=>x-.085),colors.cyto,{segments:32,opacity:.18,transparent:true,depthWrite:false});
  Object.assign(cyt.userData,{shellCut:true,skipPick:true});
  // The dyed loops denote a DNA-rich region. Their number is illustrative.
  for(let i=0;i<3;i++){
    const path=Array.from({length:126},(_,j)=>{
      const a=j*TAU/126,phase=i*2.31;
      const r=.79+.18*sin(5*a+phase)+.13*cos(9*a-phase)+.11*sin(13*a);
      const x=.85*r*cos((3+i)*a+phase)+.31*sin(5*a+phase)+.16*cos(11*a+phase);
      const y=.68*r*sin((2+i)*a+phase)+.26*cos(7*a-phase)+.105*sin(15*a);
      return [1.17*x+.26*(i-1),.94*y+.125*cos(phase),.155*sin(5*a-.7*phase)+.08*cos(12*a)+.135*(i-1)];
    });
    K.tube(p.dna,path,.032,['#3579b3','#408fbf','#59a4cb'][i],{closed:true,segments:192,radialSegments:6});
  }
  const rib=scatter(83,193,r=>{
    const x=(r()-.5)*4.99,y=(r()-.5)*3.79,z=(r()-.5)*.99;
    if((x/2.53)**2+(y/1.87)**2+(z/.56)**2>1)return;
    if((x/1.63)**2+(y/1.18)**2+(z/.43)**2<1)return;
    return [x,y,z];
  },[1.81,-.87,.11]);
  addRibosomes(K,p.rib,rib,.099);
  return finish(group,[
    ['layer','S層',[-2.86,.31,.15],'細胞膜の外側をおおう糖タンパク質の格子です。六量体を拡大して示し、曲面に見られる五量体は省略しています。細菌のペプチドグリカンとは成分が異なります。','archLayer'],
    ['mem','細胞膜',[2.34,.91,.23],'この好塩性古細菌の代表的な膜は二分子膜です。分岐した鎖がグリセロール骨格とエーテル結合しています。','archMem'],
    ['dna','核様体',[.58,.28,.06],'核膜に囲まれずにDNAが集まる領域です。この種では複数のゲノムコピーをもちます。模型の糸の本数は実際のコピー数を示しません。','archDNA'],
    ['rib','70Sリボソーム',rib[0],'大小のサブユニットが組み合わさり、mRNAの情報をもとにタンパク質をつくります。'],
    ['cyto','細胞質基質',[-1.65,-.83,-.13],'細胞膜の内側を満たす水溶液です。タンパク質やイオンを含み、さまざまな代謝反応が進みます。',null]
  ],3.2,'好塩性古細菌 Haloferax volcanii の扁平な細胞の例です。長径を約3 µmとしています。',{hexamers,ribosomes:rib.length});
}

// Generate the mother and bud as a single continuous surface. On each
// transverse plane the ellipse is solved in a rotated coordinate system;
// cubic transitions give the neck a horizontal tangent at its narrowest.
function yeastSurface(T,K,p){
  const cx=-.65,cy=-.15,dx=2.19-cx,dy=1.06-cy,d=Math.hypot(dx,dy),a=dx/d,b=dy/d;
  const xyz=(s,v,z)=>[cx+s*a-v*b,cy+s*b+v*a,z];
  function ell(rx,ry,rz,offset){
    const A=(a/rx)**2+(b/ry)**2,B=a*b*(1/ry**2-1/rx**2),C=(b/rx)**2+(a/ry)**2;
    const span=1/sqrt(A-B*B/C);
    return {span,at(s){
      const delta=s-offset,k=sqrt(Math.max(0,1-(delta/span)**2));
      return [-B*delta/C,k/sqrt(C),k*rz];
    }};
  }
  function blend(t,from,to,slopesA,slopesB){
    return from.map((v,i)=>v+(to[i]-v)*t*t*(3-2*t)+t*(1-t)*((1-t)*slopesA[i]-t*slopesB[i]));
  }
  const zero=[0,0,0];
  function profile(inset){
    const m=ell(2.4-inset,2.5-inset,2.04-inset,0),q=ell(.92-inset,.86-inset,.79-inset,d);
    const lo=-m.span,hi=d+q.span,start=2.07,mid=2.345,end=2.62;
    const left=m.at(start),right=q.at(end),throat=[.025,.515-inset,.446-inset];
    const dL=m.at(start-.0001).map((v,i)=>(left[i]-v)*(mid-start)*10000);
    const dR=q.at(end+.0001).map((v,i)=>(v-right[i])*(end-mid)*10000);
    function at(s){
      if(s<=start)return m.at(s);
      if(s<mid)return blend((s-start)/(mid-start),left,throat,dL,zero);
      if(s<end)return blend((s-mid)/(end-mid),throat,right,zero,dR);
      return q.at(s);
    }
    const surface=(u,v)=>{
      const s=lo+(hi-lo)*(.5-.5*cos(PI*u)),[y,ry,rz]=at(s);
      return xyz(s,y+ry*cos(TAU*v),rz*sin(TAU*v));
    };
    const z=.247,from=lo*sqrt(1-(z/(2.04-inset))**2),to=d+q.span*sqrt(1-(z/(.79-inset))**2);
    const contour=u=>{
      const s=from+(to-from)*(.5-.5*cos(TAU*u)),[y,ry,rz]=at(s);
      return xyz(s,y+(u>.5?-1:1)*ry*sqrt(Math.max(0,1-(z/rz)**2)),z);
    };
    return {surface,contour};
  }
  const wall=profile(0),mem=profile(.12),inside=profile(.181);
  const membrane=(parent,surface,col,layer,r,paint)=>{
    const m=K.surface(parent,surface,72,40,col,{shininess:22});
    shell(m,layer,r,paint);return m;
  };
  membrane(p.wall,wall.surface,colors.wall,'wall',2.5,['#a27738','#e6c581']);
  membrane(p.mem,mem.surface,colors.mem,'mem',2.38,['#bb506d','#f6abb9']).material.side=T.FrontSide;
  membrane(p.mem,inside.surface,'#f6e7c8','mem',2.32,['#d18a98','#fff8ea']).name='inner-membrane-face';
  const c=K.surface(p.cyto,profile(.219).surface,72,40,colors.cyto,{transparent:true,opacity:.17,depthWrite:false});
  Object.assign(c.userData,{shellCut:true,skipPick:true});
  const band=(id,outer,inner,color)=>{
    rim(K.surface(p[id],(u,v)=>{
      const x=outer.contour(u),y=inner.contour(u);
      return x.map((a,i)=>a+(y[i]-a)*v);
    },156,2,color),id);
  };
  band('wall',wall,mem,'#d7a154');band('mem',mem,inside,'#de6b89');
  // Chitin-rich collar around the opening. No cross-wall at this stage.
  const ring=K.tube(p.bud,Array.from({length:36},(_,i)=>xyz(2.345,.025+.497*cos(i*TAU/36),.435*sin(i*TAU/36))),.042,'#a26932',{closed:true,segments:40});
  Object.assign(ring.userData,{shellCut:true,sectionPaint:['#7b4a23','#cf9556']});
  const tip=K.ellipsoid(p.bud,[2.19,1.06,0],[.691,.627,.55],'#f6d9a3',{opacity:.32,transparent:true,depthWrite:false});
  Object.assign(tip.userData,{shellCut:true,skipPick:true,sectionPaint:['#faeac500','#faeac500']});
  // Previous bud scars follow the local curvature of the mother surface.
  for(const [theta,z,r] of [[2.63,.041,.24],[3.2,.46,.205],[4.05,.245,.18]]){
    const collar=K.tube(p.bud,Array.from({length:32},(_,i)=>{
      const phi=i*TAU/32,lat=z+r*sin(phi)/2.04,lon=theta+r*cos(phi)/(2.4*cos(z));
      return [cx+2.414*cos(lat)*cos(lon),cy+2.514*cos(lat)*sin(lon),2.052*sin(lat)];
    }),.044,'#b67e40',{closed:true,segments:32,radialSegments:7});
    collar.userData.shellCut=true;
  }
}
function yeastNucleus(K,p){
  const center=[-.75,.63,-.05];
  for(const [size,c,layer] of [[[.83,.72,.68],colors.nuc,'nucOuter'],[[.765,.655,.615],'#d3b2e9','nucInner']]){
    const s=K.ellipsoid(p.nuc,center,size,c,{segments:34});
    Object.assign(s.userData,{shellCut:true,layer});
  }
  K.ellipsoid(p.nuc,[-1.03,.8,.05],[.19,.218,.158],'#75459e');
  for(let k=0;k<2;k++){
    const pts=Array.from({length:56},(_,i)=>{
      const t=i*TAU/56,rad=.44+.115*sin(5*t+k)+.06*cos(7*t-2*k);
      return [-.71+rad*cos(t+k),.60+rad*.92*sin(t+k),.104*sin(4*t+k*2)-.054+k*.115];
    });
    K.tube(p.nuc,pts,.027,['#9661be','#814eab'][k],{closed:true,segments:75,radialSegments:6}).userData.sectionPaint=['#8c5dba','#af79c2'];
  }
  // Perinuclear cisternae merge with the outer nuclear envelope.
  for(let j=0;j<3;j++){
    const sac=K.surface(p.er,(u,v)=>{
      const angle=.23+j*.23+u*(3.85-j*.18),rr=.852+.134*j+.035*cos(5*angle)+.056*cos(TAU*v);
      return [-.75+rr*cos(angle),.63+rr*.86*sin(angle),-.09+.207*sin(TAU*v)+.055*cos(angle*4+j)];
    },34,10,['#4d99bd','#6fb7cf','#58a2be'][j]);
    sac.userData.sectionPaint=['#357c9e','#aadee8'];
  }
  const strands=[
    [[-1.53,.62,-.09],[-1.89,.55,-.12],[-2.27,.77,-.14],[-2.60,.64,-.28],[-2.63,.31,-.32],[-2.35,.12,-.32],[-2.17,-.23,-.38]],
    [[-1.34,1.27,-.1],[-1.52,1.59,-.08],[-1.34,1.82,-.22],[-.82,1.93,-.33],[-.47,1.8,-.34],[-.19,1.57,-.3]],
    [[-.12,1.03,-.20],[.32,1.11,-.24],[.63,.84,-.21],[.97,.79,-.11],[1.44,.74,-.03],[1.85,1.14,-.09],[2.24,1.46,-.13],[2.52,1.37,-.1]],
    [[1.53,.8,-.06],[1.91,.61,-.08],[2.12,.59,-.14],[2.38,.72,-.22]],
    [[-2.64,.6,-.32],[-2.46,.47,-.3],[-2.34,.13,-.29]]
  ];
  for(const pts of strands)K.tube(p.er,pts,.047,colors.er,{segments:27,radialSegments:7}).userData.sectionPaint=['#357c9e','#aadee8'];
}
function yeastMito(K,p){
  const paths=[
    [[-2.59,.14,.06],[-2.57,-.35,.06],[-2.37,-.82,.12],[-2.43,-1.19,.12],[-2.14,-1.49,.03],[-1.72,-1.87,-.12],[-1.45,-1.95,-.18]],
    [[-2.41,-.80,.12],[-2.18,-.98,.16],[-1.86,-1.06,.14]],
    [[-.54,-2.20,.04],[.01,-2.16,.08],[.35,-1.86,.04],[.40,-1.53,.02],[.74,-1.22,.02],[1.07,-.94,-.05],[1.30,-.50,-.08]],
    [[.74,-1.22,.02],[.55,-.85,-.15],[.27,-.60,-.10]],
    [[.49,.42,.03],[.79,.45,.13],[1.05,.68,.14],[1.43,.75,.13],[1.71,.80,.14],[1.92,1.02,.14],[2.21,1.13,.13],[2.53,1.04,.11]]
  ];
  for(const [j,pts] of paths.entries()){
    const radius=j===4?.095:j%2?.107:.154;
    // A few segments meet the standard cut plane, exposing inner folds.
    if(j<4)for(const pt of pts)pt[2]=.09+.155*Math.cos(2*(pt[0]+pt[1])+.10);
    const outer=K.tube(p.mito,pts,radius,colors.mito,{segments:36,radialSegments:11});
    const inner=K.tube(p.mito,pts,radius*.74,'#ffbd6c',{segments:36,radialSegments:10});
    outer.userData.shellCut=true;
    Object.assign(inner.userData,{layer:'mitoInner',shellCut:true});
    for(const pos of [pts[0],pts[pts.length-1]]){
      K.ellipsoid(p.mito,pos,[radius,radius,radius],colors.mito,{segments:10}).userData.shellCut=true;
    }
    // Short inner-membrane folds across the tubule, visible in open sections.
    const curve=outer.geometry.parameters.path;
    for(let i=1;i<(j%2?5:12);i++){
      const t=i/(j%2?5:12),c=curve.getPointAt(t),n=curve.getTangentAt(t);
      const fold=K.ellipsoid(p.mito,[c.x,c.y,c.z],[.016,radius*.66,radius*.67],'#dd7540',{segments:9});
      fold.rotation.z=Math.atan2(n.y,n.x);fold.userData.shellCut=true;
    }
  }
}
export function buildYeast(T){
  const {K,parts:p,group}=scaffold(T,['wall','mem','nuc','vac','mito','er','gol','rib','cyto','bud']);
  group.name='Saccharomyces-cerevisiae';
  yeastSurface(T,K,p);yeastNucleus(K,p);yeastMito(K,p);
  for(const [x,y,z,r] of [[-.81,-.96,-.08,.85],[2.39,.73,-.09,.211]]){
    const outer=K.ellipsoid(p.vac,[x,y,z],[r*1.02,r,r*.82],colors.vac,{segments:28});
    outer.userData.shellCut=true;
    const sap=K.ellipsoid(p.vac,[x,y,z],[r*.944,r*.922,r*.761],'#a7ddea',{segments:28,opacity:.72,transparent:true,depthWrite:false});
    sap.userData.shellCut=true;sap.userData.sectionPaint=['#7fc6db','#d7f4f9'];
  }
  for(const [x,y,z,a] of [[.49,-.1,.07,.54],[-1.94,-.4,.08,-.55],[.56,1.44,.05,-.6],[-2.18,1.02,.10,.92],[-.05,-1.71,.11,-.55]]){
    // Typical budding-yeast Golgi cisternae are dispersed, not stacked.
    const cis=K.surface(p.gol,(u,v)=>{
      const lon=TAU*v,lat=PI*u,xx=.295*cos(lat);
      return [xx,.087*sin(lat)*cos(lon)+xx*xx,-.01+.179*sin(lat)*sin(lon)];
    },12,10,colors.gol);
    cis.rotation.z=a;cis.position.set(x,y,z);
    for(let i=0;i<2;i++)K.ellipsoid(p.gol,[x+(.27-.14*i)*cos(a)-.18*sin(a),y+(.27-.14*i)*sin(a)+.18*cos(a),z+.12*i],[.064,.064,.064],'#fac65d',{segments:9});
  }
  const rib=scatter(62,9814,r=>{
    const x=(r()-.5)*4.22-.65,y=(r()-.5)*4.39-.15,z=(r()-.5)*.76;
    if(((x+.65)/2.12)**2+((y+.15)/2.21)**2+(z/1.64)**2>1)return;
    if(Math.hypot(x+.75,(y-.63)*1.11)<1.18||Math.hypot(x+.81,y+.96)<.99)return;
    return [x,y,z];
  },[.92,-.33,.19]);
  rib.push([2.15,1.54,.085],[2.63,1.19,-.04],[2.57,.56,.105],[1.89,.71,.065],[1.98,1.31,.09]);
  addRibosomes(K,p.rib,rib,.075);
  return finish(group,[
    ['wall','細胞壁',[-2.94,.29,.21],'外側にはマンノタンパク質、内側にはβ-グルカンが多く分布します。キチンは母細胞と芽のくびれや出芽痕に多く見られます。','yeastWall'],
    ['mem','細胞膜',[-.68,-2.42,.24],'細胞壁の内側にあり、母細胞から芽へ続きます。膜脂質にはエルゴステロールも含まれます。'],
    ['nuc','核',[-.75,.63,.12],'核膜で包まれたDNAを含みます。濃い紫の部分は核小体です。出芽酵母の核分裂では核膜を保ったまま核が伸びます。'],
    ['vac','液胞',[-.81,-.96,.18],'物質の分解や貯蔵、イオン環境の調節に関わります。小さな芽にも液胞の一部が受け渡されます。'],
    ['mito','ミトコンドリア',[.67,-1.27,.06],'呼吸に関わる二重膜の細胞小器官です。酵母では枝分かれした管状の構造もみられ、一部が芽へと移動します。'],
    ['er','小胞体',[-1.59,1.32,.06],'核膜の外膜と連続し、細胞の周縁や芽の内部にも広がります。脂質の合成や膜タンパク質の合成などに関わります。','yeastER'],
    ['gol','ゴルジ体',[.47,-.09,.08],'タンパク質などの加工・仕分けを担う袋状の膜です。出芽酵母では個々のシス槽が細胞質に分散しています。','yeastGol'],
    ['rib','80Sリボソーム',rib[0],'細胞質のリボソームは大小2つのサブユニットからなり、タンパク質の合成を担います。'],
    ['cyto','細胞質基質',[.06,-.41,-.22],'細胞小器官の間を満たします。隔壁が形成される前は、母細胞と芽の細胞質がつながっています。',null],
    ['bud','芽・出芽痕',[2.23,1.05,.12],'右上の芽は成長途中で、核は母細胞側にあります。以前の芽が離れた母細胞の表面には環状の出芽痕が残ります。']
  ],3.45,'出芽酵母 Saccharomyces cerevisiae の核分裂前です。母細胞の長径を約5 µmとしています。',{ribosomes:rib.length,scars:3,openNeck:true});
}
