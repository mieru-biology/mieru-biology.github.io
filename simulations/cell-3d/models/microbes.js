// Cell-wide teaching models. All lengths are in display units. The same
// continuous meshes supply the cutaway and the arbitrary section viewer.
import {kit} from '../geometry.js';

const PI=Math.PI, TAU=2*PI, sin=Math.sin, cos=Math.cos, sqrt=Math.sqrt;
const colors={
  layer:'#ab77c9',wall:'#d3a260',mem:'#df7892',cyto:'#f4e5b9',
  dna:'#3d88c0',rib:'#905fad',nuc:'#ab80d4',er:'#549cc2',
  vac:'#66bcd6',gol:'#e8a838',mito:'#ec8045',bud:'#a26a39',scar:'#d99541'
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

// Dual of a subdivided icosahedron. Neighbours share their border, so even
// over the strongly curved rim there are no separate, floating rings.
// The positions and count of pentamers illustrate curvature, not the
// arrangement observed in any one organism (Cell Rep 37, 110052, 2021).
function sLayer(T,K,parent){
  const sphere=new T.IcosahedronGeometry(1,4),pos=sphere.attributes.position;
  const axes=new T.Vector3(2.915,2.235,.915),memAxes=new T.Vector3(2.775,2.095,.768);
  const vertices=[],index=new Map(),V=(...p)=>new T.Vector3(...p);
  const project=(p,ax=axes)=>p.clone().divide(ax).normalize().multiply(ax);
  const normal=p=>p.clone().divide(axes).divide(axes).normalize();
  const faces=[];
  for(let i=0;i<pos.count;i+=3){
    const face=[];
    for(let j=i;j<i+3;j++){
      const p=V().fromBufferAttribute(pos,j),key=p.toArray().map(x=>Math.round(x*1e5)).join(',');
      if(!index.has(key)){
        const v={p:p.multiply(axes),neighbours:new Set(),corners:[]};
        index.set(key,v);vertices.push(v);
      }
      face.push(index.get(key));
    }
    faces.push(face);
    for(const v of face)for(const n of face)if(v!==n)v.neighbours.add(n);
  }
  sphere.dispose();
  // Redistribute the centres without changing the topology of the lattice.
  for(let pass=0;pass<28;pass++){
    for(const v of vertices){
      const force=V();
      for(const n of v.neighbours){
        const d=n.p.clone().sub(v.p),r=d.length();
        force.addScaledVector(d,.093*(1-.48/r));
      }
      const norm=normal(v.p);
      v.next=project(v.p.clone().add(force.addScaledVector(norm,-force.dot(norm))));
    }
    for(const v of vertices)v.p=v.next;
  }
  for(const [a,b,c] of faces){
    const q=project(a.p.clone().add(b.p).add(c.p));
    for(const v of [a,b,c])v.corners.push(q);
  }
  const stems=[],pentagons=[],hexagons=[];
  for(const {p,corners} of vertices){
    const n=normal(p),e1=corners[0].clone().sub(p).normalize(),e2=V().crossVectors(n,e1).normalize();
    const angle=x=>Math.atan2(x.clone().sub(p).dot(e2),x.clone().sub(p).dot(e1));
    corners.sort((a,b)=>angle(a)-angle(b));
    const pent=corners.length===5,rows=pent?pentagons:hexagons;
    const hole=pent?.14:.218;
    for(let i=0;i<corners.length;i++){
      const a=corners[i],b=corners[(i+1)%corners.length];
      // Each domain curves from a narrow central pore into a broad rim.
      const profile=[[hole,-.012],[hole+.035,.046],[.49,.073],[.82,.044],[.99,-.006],[.945,-.044],[.45,-.014],[hole,-.012]];
      const row=[];
      for(let j=0;j<=2;j++){
        const corner=project(a.clone().lerp(b,j/2));
        for(const [u,h] of profile){
          const s=project(p.clone().lerp(corner,u));
          row.push(s.addScaledVector(normal(s),h+(j===1?.015:-.009)));
        }
      }
      rows.push(row);
      const top=project(p.clone().lerp(a,.755));
      const foot=project(top,memAxes).multiplyScalar(.996);
      const orient=new T.Quaternion().setFromUnitVectors(V(0,1,0),top.clone().sub(foot).normalize());
      stems.push(new T.Matrix4().compose(foot.clone().lerp(top,.5),orient,V(.017,top.distanceTo(foot),.017)));
    }
  }
  for(const [name,rows,color] of [['hexamers',hexagons,'#a673c4'],['pentamers',pentagons,'#ca82c1']]){
    const points=[],indices=[];
    for(const row of rows){
      const start=points.length/3;
      for(const p of row)points.push(...p.toArray());
      for(let i=0;i<2;i++)for(let j=0;j<7;j++){
        const k=start+i*8+j;
        indices.push(k,k+1,k+8,k+8,k+1,k+9);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(indices);geo.computeVertexNormals();
    const m=new T.Mesh(geo,K.mat(color,{shininess:21}));m.name='S-layer-'+name;
    const want=name==='pentamers'?5:6;
    const target=want===5?V(1.55,.8,.74):V(-1.32,-.56,.82);
    const choice=vertices.filter(v=>v.corners.length===want&&v.p.z>0).sort((a,b)=>a.p.distanceToSquared(target)-b.p.distanceToSquared(target))[0];
    if(choice)m.userData.callout={name:want===5?'五量体':'六量体',anchor:choice.p.toArray()};
    shell(m,'layer',3,['#754b94','#d4b2e7']);parent.add(m);
  }
  const anchors=new T.InstancedMesh(new T.CylinderGeometry(1.35,.88,1,4,1,true),K.mat('#855484'),stems.length);
  stems.forEach((matrix,i)=>anchors.setMatrixAt(i,matrix));
  anchors.name='S-layer-anchors';shell(anchors,'layer',3,['#754b94','#d4b2e7']);parent.add(anchors);
  return {hexamers:hexagons.length/6,pentamers:pentagons.length/5};
}
export function buildArch(T){
  const {K,parts:p,group}=scaffold(T,['layer','mem','dna','rib','cyto']);
  group.name='Haloferax-volcanii';
  const {hexamers,pentamers}=sLayer(T,K,p.layer);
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
  const dnaSamples=[];
  for(let i=0;i<3;i++){
    const path=Array.from({length:126},(_,j)=>{
      const a=j*TAU/126,phase=i*2.31;
      const r=.79+.18*sin(5*a+phase)+.13*cos(9*a-phase)+.11*sin(13*a);
      const x=.85*r*cos((3+i)*a+phase)+.31*sin(5*a+phase)+.16*cos(11*a+phase);
      const y=.68*r*sin((2+i)*a+phase)+.26*cos(7*a-phase)+.105*sin(15*a);
      return [1.17*x+.26*(i-1),.94*y+.125*cos(phase),.155*sin(5*a-.7*phase)+.08*cos(12*a)+.135*(i-1)];
    });
    // Retain the folded path, rounding the very tight turning points.
    const rounded=path.map((pt,j)=>pt.map((x,k)=>.54*x+.23*(path[(j+1)%126][k]+path[(j+125)%126][k])));
    dnaSamples.push(...rounded);
    K.tube(p.dna,rounded,.032,['#3579b3','#408fbf','#59a4cb'][i],{closed:true,segments:493,radialSegments:7});
  }
  const rib=scatter(83,193,r=>{
    const x=(r()-.5)*4.99,y=(r()-.5)*3.79,z=(r()-.5)*.99;
    if((x/2.53)**2+(y/1.87)**2+(z/.56)**2>1)return;
    if((x/1.63)**2+(y/1.18)**2+(z/.43)**2<1)return;
    if(dnaSamples.some(([a,b])=>Math.hypot(x-a,y-b)<.238))return;
    return [x,y,z];
  },[1.81,-.87,.11]);
  addRibosomes(K,p.rib,rib,.099);
  return finish(group,[
    ['layer','S層',[-2.86,.31,.15],'細胞膜の外側をおおう糖タンパク質の格子です。「外形」で見ると、主に6個のタンパク質が集まった六量体が並び、曲面には五量体（赤紫）もあります。孔と格子を拡大して示しています。細菌のペプチドグリカンとは成分が異なります。','archLayer'],
    ['mem','細胞膜',[2.34,.91,.23],'この好塩性古細菌の代表的な膜は二分子膜です。分岐した鎖がグリセロール骨格とエーテル結合しています。','archMem'],
    ['dna','核様体',[.58,.28,.06],'核膜に囲まれずにDNAが集まる領域です。この種では複数のゲノムコピーをもちます。模型の糸の本数は実際のコピー数を示しません。','archDNA'],
    ['rib','70Sリボソーム',rib[0],'大小のサブユニットが組み合わさり、mRNAの情報をもとにタンパク質をつくります。'],
    ['cyto','細胞質基質',[-1.65,-.83,-.13],'細胞膜の内側を満たす水溶液です。タンパク質やイオンを含み、さまざまな代謝反応が進みます。',null]
  ],3.2,'好塩性古細菌 Haloferax volcanii の扁平な細胞の例です。長径を約3 µmとしています。',{hexamers,pentamers,ribosomes:rib.length});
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
    const collar=K.tube(p.scar,Array.from({length:32},(_,i)=>{
      const phi=i*TAU/32,lat=z+r*sin(phi)/2.04,lon=theta+r*cos(phi)/(2.4*cos(z));
      return [cx+2.414*cos(lat)*cos(lon),cy+2.514*cos(lat)*sin(lon),2.052*sin(lat)];
    }),.044,'#b67e40',{closed:true,segments:32,radialSegments:7});
    collar.userData.shellCut=true;
  }
}
// The two envelope surfaces wrap around the same openings. A short
// octagonal collar spans the perinuclear space at each opening.
function yeastEnvelope(T,K,p){
  const center=new T.Vector3(-.75,.63,-.05),axes=new T.Vector3(.83,.72,.68);
  const points=[[],[]],tri=[],steps=6,N=24;
  const poreGeo=new T.TorusGeometry(.064,.016,6,24);
  const attr=poreGeo.attributes.position;
  for(let j=0;j<attr.count;j++){
    const x=attr.getX(j),y=attr.getY(j),s=1+.055*cos(8*Math.atan2(y,x));
    attr.setXYZ(j,x*s,y*s,attr.getZ(j));
  }
  poreGeo.computeVertexNormals();
  const rings=new T.InstancedMesh(poreGeo,K.mat('#8557ac'),48);
  rings.name='yeast-pore-rings';rings.userData.shellCut=true;p.nuc.add(rings);
  let num=0;
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
    for(const u of [-.5,.5])for(const v of [-.5,.5]){
      const dir=(dx,dy)=>{
        const xyz=[];
        xyz[axis]=sign;xyz[(axis+1)%3]=u+dx;xyz[(axis+2)%3]=v+dy;
        return new T.Vector3(...xyz).normalize();
      };
      const norm=dir(axis===1?-.32*u:0,axis===0?-.32*v:0);
      const t=dir(.01+(axis===1?-.32*u:0),axis===0?-.32*v:0).cross(norm).normalize(),b=norm.clone().cross(t);
      const offset=points[0].length/3;
      for(let j=0;j<=N;j++){
        const edge=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5],[-.5,-.5]];
        const k=Math.floor(j/6)%4,f=(j%6)/6;
        const border=dir(...edge[k].map((a,i)=>a+(edge[k+1][i]-a)*f));
        const phi=Math.atan2(border.dot(b),border.dot(t));
        const hole=norm.clone().addScaledVector(t,.074*cos(phi)).addScaledVector(b,.074*sin(phi)).normalize();
        for(let r=0;r<=steps;r++){
          const vec=hole.clone().lerp(border,r/steps).normalize().multiply(axes);
          points[0].push(...center.clone().add(vec).toArray());
          points[1].push(...center.clone().addScaledVector(vec,.925).toArray());
          if(j===N||r===steps)continue;
          const a=offset+j*(steps+1)+r;
          if(sign>0)tri.push(a,a+1,a+7,a+7,a+1,a+8);
          else tri.push(a,a+7,a+1,a+7,a+8,a+1);
        }
      }
      const tip=norm.clone().multiply(axes),d=tip.clone().normalize();
      const outer=center.clone().addScaledVector(tip,1.013),inner=center.clone().addScaledVector(tip,.911);
      const port=K.hollowTube(p.nuc,inner,outer,.070,.035,'#673e93',8);
      port.name='yeast-nuclear-pore-'+num;port.userData.shellCut=true;
      const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),d);
      for(const at of [outer,inner]){
        rings.setMatrixAt(num++,new T.Matrix4().makeRotationFromQuaternion(rot).setPosition(at));
      }
    }
  }
  for(const i of [0,1]){
    const geo=new T.BufferGeometry();
    const n=points[i].map((x,j)=>(x-center.getComponent(j%3))/(axes.getComponent(j%3)**2));
    geo.setAttribute('position',new T.Float32BufferAttribute(points[i],3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));geo.normalizeNormals();geo.setIndex(tri);
    const m=new T.Mesh(geo,K.mat(i?'#dfc1ea':'#ac79ce',{shininess:31}));
    m.name=i?'nucInner':'nucOuter';Object.assign(m.userData,{shellCut:true,layer:m.name});p.nuc.add(m);
  }
}
function yeastNucleus(T,K,p){
  yeastEnvelope(T,K,p);
  // Crescent nucleolus, broad against the inner envelope and tapered at
  // both ends. Chromatin consists of open paths, not circular chromosomes.
  const crescent=K.surface(p.nuc,(u,v)=>{
    const a=.99+u*3.02,f=sin(PI*u)**.74;
    const r=.905-.237*f+.237*f*cos(TAU*v)+.017*sin(9*a)*f;
    return [-.75+.765*r*cos(a),.63+.657*r*sin(a),-.035+.303*f*sin(TAU*v)+.027*cos(a*5)];
  },48,24,'#76419b',{shininess:16});
  crescent.name='yeast-nucleolus';
  for(let k=0;k<4;k++){
    const pts=Array.from({length:61},(_,i)=>{
      const a=i/60*4.09-1.88+k*1.41;
      const r=.317+.091*sin(4*a+.43*k)+.074*cos(3*a-2*k);
      return [-.604+r*cos(a)+.023*sin(8*a),.561+r*.928*sin(a),-.311+.122*k+.087*sin(5*a-.2*k)+.043*cos(8*a)];
    });
    const strand=K.tube(p.nuc,pts,.019,['#b65eaa','#9755b8','#985194','#9e58b4'][k],{segments:87,radialSegments:7});
    strand.name='yeast-chromatin-'+k;
  }
  // Rounded cisternae, connected at several points to the nuclear
  // envelope and to the ER network extending into the emerging bud.
  const cisPoint=(j,u,v)=>{
    const a=.20+.314*j+u*(3.93-j*.30),th=TAU*v;
    const f=Math.min(1,Math.sqrt(Math.max(0,Math.min(u,1-u)*25)));
    const rr=.923+.185*j+.026*cos(5*a+j)+.071*f*cos(th);
    return [-.75+rr*cos(a),.63+rr*.86*sin(a),-.082+.245*f*sin(th)+.032*cos(a*4+j)];
  };
  for(let j=0;j<2;j++){
    const sac=K.surface(p.er,(u,v)=>cisPoint(j,u,v),58,18,['#459ac4','#68b1cd'][j],{shininess:26});
    sac.userData.sectionPaint=['#357c9e','#aadee8'];
    if(j===1)continue;
    for(const u of [.083,.31,.51,.78]){
      const end=cisPoint(j,u,0),a=Math.atan2((end[1]-.63)/.86,end[0]+.75);
      const start=[-.75+.816*cos(a),.63+.703*sin(a),-.10];
      K.tube(p.er,[start,end],.046,colors.er,{segments:4,radialSegments:9});
    }
  }
  const strands=[
    [[-1.53,.62,-.09],[-1.89,.55,-.12],[-2.27,.77,-.14],[-2.60,.64,-.28],[-2.63,.31,-.32],[-2.35,.12,-.32],[-2.17,-.23,-.38]],
    [[-1.34,1.27,-.1],[-1.52,1.59,-.08],[-1.34,1.82,-.22],[-.82,1.93,-.33],[-.47,1.8,-.34],[-.19,1.57,-.3],[-.10,1.4,-.11]],
    [[-.12,1.03,-.20],[.32,1.11,-.24],[.63,.84,-.21],[.97,.79,-.11],[1.44,.74,-.03],[1.85,1.14,-.09],[2.24,1.46,-.13],[2.52,1.37,-.1]],
    [[1.47,.755,-.04],[1.91,.61,-.08],[2.12,.59,-.14],[2.13,.79,-.26],[2.32,1.02,-.32],[2.52,1.37,-.1]],
    [[-2.63,.60,-.32],[-2.46,.47,-.3],[-2.34,.13,-.29]],
    [[-2.28,.77,-.14],[-2.12,1.10,-.2],[-1.87,1.29,-.26],[-1.52,1.59,-.08]],
    [[-2.12,1.10,-.2],[-1.90,.93,-.03],[-1.61,.87,-.067]],
    [[-1.34,1.82,-.22],[-1.21,1.62,-.20],[-.96,1.49,-.1]],
    [[.32,1.11,-.24],[.57,1.05,-.31],[.91,1.14,-.23],[1.17,1.01,-.16],[1.44,.74,-.03]],
    [[1.85,1.14,-.09],[2.12,1.14,-.28],[2.32,1.02,-.32]],
    [[2.52,1.37,-.1],[2.76,1.24,-.12],[2.78,.99,-.1],[2.71,.81,-.04]]
  ];
  for(const pts of strands){
    K.tube(p.er,pts,.042,colors.er,{segments:pts.length*6,radialSegments:9}).userData.sectionPaint=['#357c9e','#aadee8'];
  }
  for(const pt of [strands[0].at(-1),strands.at(-1).at(-1)])K.ellipsoid(p.er,pt,[.042,.042,.042],colors.er,{segments:10});
  // Bound ribosomes share the same two-subunit geometry as free ones.
  const ribSites=[];
  for(const j of [0,1])for(let i=0;i<9;i++){
    const u=.07+i*.106+.014*sin(i+j),pos=cisPoint(j,u,.25);
    pos[2]+=.046;
    const rib=K.ribosome(p.rib,pos,.062,colors.rib,[-1.5708,0,0]);rib.name='er-bound-yeast-'+j+'-'+i;
    rib.children.forEach(m=>{m.userData.attached=true;});
    ribSites.push(pos);
  }
  return ribSites;
}
// Give the branched tubules local, longitudinal windows rather than
// slicing them across with a single world plane. The same open folds
// remain visible when the mitochondrial network is selected in isolation.
function yeastMito(T,K,p){
  const paths=[
    [[-2.61,.29,.13],[-2.57,-.35,.07],[-2.37,-.82,.12],[-2.36,-1.19,.12],[-2.14,-1.49,.03],[-1.72,-1.87,-.12],[-1.32,-2.01,-.18]],
    [[-2.39,-.79,.12],[-2.15,-.94,.17],[-1.86,-1.06,.14],[-1.70,-1.34,.15]],
    [[-.65,-2.22,.04],[.01,-2.13,.08],[.35,-1.86,.04],[.46,-1.57,.02],[.78,-1.22,.02],[1.07,-.94,-.05],[1.30,-.50,-.08],[1.34,-.12,-.05],[1.20,.24,.02],[1.03,.61,.14]],
    [[.78,-1.22,.02],[.55,-.85,-.15],[.27,-.60,-.10]],
    [[.37,.43,.03],[.79,.45,.13],[1.03,.61,.14],[1.43,.75,.10],[1.71,.80,.12],[1.92,1.02,.14],[2.21,1.13,.13],[2.53,1.04,.11],[2.65,1.19,.13]]
  ];
  const occupied=[];
  for(const [j,pts] of paths.entries()){
    const radius=j===4?.091:j%2?.099:.148;
    const curve=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q)));
    const length=curve.getLength(),segments=Math.ceil(length*27)+10;
    const windows=[[[.08,.323],[.46,.90]],[],[[.06,.317],[.485,.73]],[],[[.083,.221],[.634,.885]]][j];
    const frame=u=>{
      const o=curve.getPointAt(u),d=curve.getTangentAt(u);
      const side=new T.Vector3(-d.y,d.x,0).normalize();
      const front=d.clone().cross(side).normalize();
      const tip=Math.max(0,1-Math.min(1-u,j%2?1:u)*length/radius);
      const r=radius*sqrt(1-tip*tip)*(1+.038*sin(5*PI*u+j));
      let angle=0;
      for(const [a,b] of windows){
        const f=Math.min(1,Math.max(0,Math.min(u-a,b-u)*length/.144));
        angle=Math.max(angle,1.39*sqrt(f*(2-f)));
      }
      return {o,d,side,front,r,angle};
    };
    const frames=Array.from({length:segments+1},(_,i)=>{
      const a=i/segments;
      return frame(a-.83*sin(a*TAU)/TAU);
    });
    frames.forEach(({o,r})=>occupied.push([o.x,o.y,o.z,r]));
    const tubePoint=(u,v,k)=>{
      const {o,side,front,r,angle}=frames[Math.round(u*segments)],a=angle+(TAU-2*angle)*v;
      return o.clone().addScaledVector(side,k*r*sin(a)).addScaledVector(front,k*r*cos(a));
    };
    const outer=K.surface(p.mito,(u,v)=>tubePoint(u,v,1),segments,16,'#eb7539',{shininess:34});
    outer.name='yeast-mito-outer-'+j;
    const normals=outer.geometry.attributes.normal;
    for(const [i,f] of frames.entries()){
      if(f.angle>0)continue;
      const n=new T.Vector3().fromBufferAttribute(normals,i*17)
        .add(new T.Vector3().fromBufferAttribute(normals,i*17+16)).normalize();
      for(const a of [0,16])normals.setXYZ(i*17+a,n.x,n.y,n.z);
    }
    if(!windows.length)continue;
    const inner=K.surface(p.mito,(u,v)=>tubePoint(u,v,.787),segments,16,'#ffbf78',{shininess:18});
    inner.name='yeast-mito-inner-'+j;inner.userData.layer='mitoInner';
    for(const v of [0,1])K.surface(p.mito,(u,s)=>tubePoint(u,v,.787+.213*s),segments,1,'#ed9a4c');
    // Each lamella starts at one side of the inner membrane and ends
    // with a curved crest inside the matrix. Opposite sides alternate.
    for(const [a,b] of windows){
      const count=Math.max(2,Math.round((b-a)*length/(radius*1.18)));
      for(let k=0;k<count;k++){
        const u=a+(.5+k)*(b-a)/count;
        const {o,d,front,side,r}=frame(u),sign=k%2?-1:1;
        const fold=K.surface(p.mito,(s,t)=>{
          const pos=.777-(1.18+.117*sin(3*k+j))*s;
          const half=Math.min(.48,sqrt(Math.max(0,.788**2-pos**2)))*sqrt(Math.max(0,1-s**8));
          const x=.094*sin(TAU*t)*sqrt(Math.max(0,1-s**10))+.108*sin(PI*s+.7*k)*s;
          const z=half*cos(TAU*t)-.152*s;
          return o.clone().addScaledVector(side,r*sign*pos).addScaledVector(front,z*r).addScaledVector(d,r*x);
        },8,8,'#d85b24',{shininess:25});
        fold.name='yeast-crista';
      }
    }
  }
  return occupied;
}
export function buildYeast(T){
  const {K,parts:p,group}=scaffold(T,['wall','mem','nuc','vac','mito','er','gol','rib','cyto','bud','scar']);
  group.name='Saccharomyces-cerevisiae';
  yeastSurface(T,K,p);const bound=yeastNucleus(T,K,p);const occupied=yeastMito(T,K,p);
  for(const [x,y,z,r] of [[-.81,-.96,-.08,.85],[2.39,.73,-.09,.211]]){
    const outer=K.ellipsoid(p.vac,[x,y,z],[r*1.02,r,r*.82],colors.vac,{segments:28});
    outer.userData.shellCut=true;
    const sap=K.ellipsoid(p.vac,[x,y,z],[r*.944,r*.922,r*.761],'#a7ddea',{segments:28,opacity:.72,transparent:true,depthWrite:false});
    sap.userData.shellCut=true;sap.userData.sectionPaint=['#7fc6db','#d7f4f9'];
  }
  const golgi=[[.49,-.1,.07,.54],[-1.94,-.4,.08,-.55],[.56,1.44,.05,-.6],[-2.18,1.02,.10,.92],[-.07,-1.65,.11,-.55]];
  for(const [x,y,z,a] of golgi){
    // Typical budding-yeast Golgi cisternae are dispersed, not stacked.
    const cis=K.surface(p.gol,(u,v)=>{
      const lon=TAU*v,lat=PI*u,xx=.295*cos(lat);
      return [xx,.087*sin(lat)*cos(lon)+xx*xx,-.01+.179*sin(lat)*sin(lon)];
    },12,10,colors.gol);
    cis.rotation.z=a;cis.position.set(x,y,z);
    for(let i=0;i<2;i++)K.ellipsoid(p.gol,[x+(.27-.14*i)*cos(a)-.18*sin(a),y+(.27-.14*i)*sin(a)+.18*cos(a),z+.12*i],[.064,.064,.064],'#fac65d',{segments:9});
  }
  const rib=scatter(46,9814,r=>{
    const x=(r()-.5)*4.22-.65,y=(r()-.5)*4.39-.15,z=(r()-.5)*.76;
    if(((x+.65)/2.12)**2+((y+.15)/2.21)**2+(z/1.64)**2>1)return;
    if(Math.hypot(x+.75,(y-.63)*1.11)<1.18||Math.hypot(x+.81,y+.96)<.99)return;
    if(occupied.some(([a,b,c,d])=>Math.hypot(x-a,y-b)<d+.099))return;
    if(golgi.some(([a,b])=>Math.hypot(x-a,y-b)<.305))return;
    if(bound.some(([a,b,c])=>Math.hypot(x-a,y-b,z-c)<.16))return;
    return [x,y,z];
  },[.92,-.33,.19]);
  rib.push([2.15,1.54,.085],[2.68,.80,.14],[2.04,.75,.11],[1.98,1.31,.09]);
  addRibosomes(K,p.rib,rib,.075);
  return finish(group,[
    ['wall','細胞壁',[-2.94,.29,.21],'外側にはマンノタンパク質、内側にはβ-グルカンが多く分布します。キチンは母細胞と芽のくびれや出芽痕に多く見られます。','yeastWall'],
    ['mem','細胞膜',[-.68,-2.42,.24],'細胞壁の内側にあり、母細胞から芽へ続きます。膜脂質にはエルゴステロールも含まれます。'],
    ['nuc','核',[-.75,.63,.12],'核の中に広がる細い糸は、DNAとタンパク質からなる染色質です。濃い紫の三日月形の部分は核小体です。核を包む二重の核膜には核膜孔があり、核分裂のときも核膜が保たれます。'],
    ['vac','液胞',[-.81,-.96,.18],'物質の分解や貯蔵、イオン環境の調節に関わります。小さな芽にも液胞の一部が受け渡されます。'],
    ['mito','ミトコンドリア',[.67,-1.27,.06],'呼吸に関わる二重膜の細胞小器官です。枝分かれした管が母細胞から芽に伸びています。内部が見える部分では、内膜が折れ込んだひだ（クリステ）を観察できます。'],
    ['er','小胞体',[-1.59,1.32,.06],'核膜の外膜とつながり、母細胞の周辺から芽の内部にも広がります。表面の紫色の粒はリボソームです。脂質の合成や膜タンパク質の合成などに関わります。','yeastER'],
    ['gol','ゴルジ体',[.47,-.09,.08],'タンパク質などの加工・仕分けを担う袋状の膜です。出芽酵母では個々のシス槽が細胞質に分散しています。','yeastGol'],
    ['rib','80Sリボソーム',rib[0],'細胞質のリボソームは大小2つのサブユニットからなり、タンパク質の合成を担います。'],
    ['cyto','細胞質基質',[.06,-.41,-.22],'細胞小器官の間を満たします。隔壁が形成される前は、母細胞と芽の細胞質がつながっています。',null],
    ['bud','芽',[2.23,1.05,.12],'母細胞からふくらみ、新しい娘細胞へと成長する部分です。この模型は核分裂の前で、核はまだ母細胞にあります。'],
    ['scar','出芽痕',[-2.75,1.08,.084],'以前の出芽で娘細胞が離れたときに、母細胞の細胞壁に残った環状の跡です。この模型では3つの輪で示しています。','bud']
  ],3.45,'出芽酵母 Saccharomyces cerevisiae の核分裂前です。母細胞の長径を約5 µmとしています。',{ribosomes:rib.length+bound.length,nuclearPores:24,scars:3,openNeck:true});
}
