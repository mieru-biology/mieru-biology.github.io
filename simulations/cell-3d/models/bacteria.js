import {filamentPath} from '../flagellum.js';

/** Educational cutaway of a rod. The Gram switch compares envelope archetypes,
 * not a change occurring in a single organism. Dimensions are schematic. */
export function buildBacteria(T, gram='negative', options={}) {
  const limit=(v,lo,hi,fallback=1)=>Number.isFinite(+v)?Math.min(hi,Math.max(lo,+v)):fallback;
  const flagCount=Math.round(limit(options.flagCount,1,6,6));
  const flagLength=limit(options.flagLength,.6,2),piliLength=limit(options.piliLength,.6,2);
  const pattern=['polar','bipolar'].includes(options.flagPattern)?options.flagPattern:'distributed';
  const positive=gram==='positive', R=1.73, half=1.6, tau=2*Math.PI;
  const conjugative=!positive&&!!options.conjugative;
  const palette={
    ...(conjugative?{sexPilus:'#b45475'}:{}),
    pili:'#788542',pg:positive?'#a581c4':'#d8a44e',mem:'#d78c87',plasmid:'#f2753a',
    flag:'#178982',motor:'#7953a7',rib:'#9169b7',dna:'#3074b4',cyto:'#fce5d6',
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
  // Patches centred on three openings in an OmpF-like trimer. Both leaflets
  // share the same perforations; the neighbouring triangles meet the lip.
  const pores=[[0,8],[1,19],[1,31],[2,4],[2,26],[3,12],[3,38],[4,21],
    [5,7],[5,33],[6,15],[6,26],[7,4],[7,40],[8,11],[8,30],[9,19],[9,36]];
  const boreCount=12, lips=[[.069,0],[-.0345,.05975],[-.0345,-.05975]];
  const lipPoint=(cx,cy,j,rad)=>[cx+rad*Math.cos(tau*j/boreCount),cy+rad*Math.sin(tau*j/boreCount)];
  const poreMesh=(i,j,u,v,r)=>{
    const a=tau*(j+.5)/44,rad=r*Math.cos(Math.PI/44),q=v*r/R;
    return [half*(2*(i+.5)/10-1)+u,rad*Math.cos(a)-q*Math.sin(a),rad*Math.sin(a)+q*Math.cos(a)];
  };
  const poreOutline=lips.map(([x,y])=>Array.from({length:boreCount},(_,k)=>new T.Vector2(...lipPoint(x,y,k,.049))));
  const shortSide=R*Math.sin(Math.PI/44);
  const outline=[[-.16,-shortSide],[.16,-shortSide],[.16,shortSide],[-.16,shortSide]].map(p=>new T.Vector2(...p));
  const triangles=T.ShapeUtils.triangulateShape(outline,poreOutline);
  function hull(r,perforate=false){
    const extraPositions=[],extraNormals=[];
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
          if(perforate&&pores.some(([ix,jx])=>ix===row-1-steps&&jx===j)){
            const idx=[k,k+sides,l+sides,l];
            for(const ring of poreOutline)for(const {x,y} of ring){
              idx.push((last+1)*sides+extraPositions.length/3);
              const p=poreMesh(row-1-steps,j,x,y,r),d=Math.hypot(p[1],p[2]);
              extraPositions.push(...p);extraNormals.push(0,p[1]/d,p[2]/d);
            }
            // Positive (longitudinal, azimuthal) winding points into the cell.
            for(const [a,b,c] of triangles)tri.push(idx[a],idx[c],idx[b]);
            continue;
          }
          if(row>1)tri.push(k,l,k+sides);
          if(row<last)tri.push(k+sides,l,l+sides);
        }
      }
    }
    xyz.push(...extraPositions);normals.push(...extraNormals);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setIndex(tri);return g;
  }
  function layer(id,r,c,name,alpha=1){
    const o=mesh(components[id],hull(r,id==='outer'),mat(c,{opacity:alpha,transparent:alpha<1,depthWrite:alpha===1}),name);
    Object.assign(o.userData,{layer:id,envelope:true,shellCut:true,shellRadius:r});return o;
  }
  // The cell wall is an actual annulus. On the projection, its inside
  // boundary exposes the same intermembrane space as its outside boundary.
  const periplasm=['#bfa673','#fff2cc'],wallOuter=positive?R:1.566,wallInner=positive?1.477:1.526;
  const capsule=layer('capsule',1.89,'#7bcdbf','hydrated-capsule',.25);
  capsule.renderOrder=3;capsule.material.shininess=9;
  // The hydrated polysaccharide layer has a soft, uneven boundary. Perturb
  // only its exterior along the original normal, keeping the wall intact.
  const skin=capsule.geometry.attributes.position,normal=capsule.geometry.attributes.normal;
  for(let i=0;i<skin.count;i++){
    const x=skin.getX(i),y=skin.getY(i),z=skin.getZ(i);
    const f=.031*Math.sin(4*x+3*y)*Math.cos(4*z-y)+.016*Math.cos(8*x+7*z-3*y);
    skin.setXYZ(i,x+f*normal.getX(i),y+f*normal.getY(i),z+f*normal.getZ(i));
  }
  capsule.geometry.computeVertexNormals();
  if(!positive){
    layer('outer',R,palette.outer,'outer-membrane');
    layer('outer',1.674,'#80c7b4','outer-membrane-inner-face').userData.sectionPaint=['#308779',periplasm[1]];
    // Barrel wall and raised rims, with an open, constricted lumen.
    // Merge these microscopic features to avoid hundreds of draw calls.
    const xyz=[],faces=[];
    const profile=[[.049,R],[.057,1.747],[.050,1.768],[.035,1.764],[.031,1.738],[.021,1.705],[.032,1.669],[.045,1.657],[.049,1.674]];
    for(const [i,j] of pores)for(const [cx,cy] of lips){
      for(const [s,[radius,r]] of profile.entries()){
        const start=xyz.length/3;
        for(let k=0;k<boreCount;k++){
          const [u,v]=lipPoint(cx,cy,k,radius);
          xyz.push(...poreMesh(i,j,u,v,r));
          if(!s)continue;
          const a=start+k,b=start+(k+1)%boreCount;
          faces.push(a-boreCount,a,b-boreCount,b-boreCount,a,b);
        }
      }
    }
    const poreGeo=new T.BufferGeometry();
    poreGeo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));poreGeo.setIndex(faces);poreGeo.computeVertexNormals();
    const pore=mesh(components.outer,poreGeo,mat('#276674',{shininess:30}),'trimeric-porins');
    Object.assign(pore.userData,{layer:'outer',envelope:true,shellCut:true,
      callout:{name:'ポリン',anchor:poreMesh(3,12,0,0,1.755)}});
    // A transparent volume reaching both membranes, not a third membrane.
    const volume=layer('peri',1.67,palette.peri,'periplasm',.17);
    volume.userData.sectionPaint=[periplasm[1],periplasm[1]];
    layer('peri',1.409,palette.peri,'periplasm-interior',.13).userData.sectionPaint=[periplasm[1],'#fff5f1'];
  }
  layer('pg',wallOuter,palette.pg,'continuous-cell-wall');
  const wallInside=layer('pg',wallInner,positive?'#d6b8e5':'#f2da9d','peptidoglycan-inner-surface');
  wallInside.userData.sectionPaint=positive?['#945c94','#f9f2db']:['#bd812b',periplasm[1]];
  layer('mem',1.406,palette.mem,'continuous-cell-membrane');
  layer('mem',1.354,'#f8e1d5','inner-face-of-cell-membrane');
  // Magnified portions of the glycan network on the rod. Short transverse
  // peptide bridges join neighbouring chains. Orientation and density vary.
  for(const links of [false,true]){
    const verts=[],norms=[],tri=[];
    function join(points,radius,segments){
      const curve=new T.CatmullRomCurve3(points,false,'centripetal');
      const g=new T.TubeGeometry(curve,segments,radius,5);
      const start=verts.length/3;
      verts.push(...g.attributes.position.array);norms.push(...g.attributes.normal.array);
      for(const i of g.index.array)tri.push(start+i);
      g.dispose();
    }
    const N=58;
    const anchor=(i,j)=>{
      const a=tau*j/N;
      const rot=a+.017*Math.cos(2*i+8*a)+.009*Math.sin(i*2.42-a*3);
      const bend=positive?.048:.027;
      const x=.151*(i-11)+bend*(Math.sin(i*1.94+8*a)+.49*Math.sin(i+5*a));
      const pole=x-Math.max(-half,Math.min(half,x)),r=Math.sqrt(wallOuter**2-pole**2)+.004+.004*Math.sin(3*i+9*a);
      return V([x,r*Math.cos(rot),r*Math.sin(rot)]);
    };
    let callout;
    for(let i=0;i<=22;i++){
      if(!links){
        join(Array.from({length:N+1},(_,j)=>anchor(i,j)),.013,N);
        if(i===5)callout={name:'糖鎖',anchor:anchor(i,14).toArray()};
      }else if(i){
        for(let j=1+i%3;j<N;j+=3){
          const offset=Math.round(Math.cos(3.17*i+1.31*j));
          const p=anchor(i-1,j+offset),q=anchor(i,j+Math.round(Math.sin(4.34*i+2.26*j))),mid=p.clone().lerp(q,.5);
          mid.y*=1.005;mid.z*=1.005;
          join([p,mid,q],.0085,3);
          if(i===18&&j===13)callout={name:'ペプチド',anchor:mid.toArray()};
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(norms,3));geo.setIndex(tri);
    const strands=mesh(components.pg,geo,mat(positive?(links?'#734687':'#bd9bd6'):(links?'#976225':'#f3c97a'),{shininess:12}),
      links?'peptide-crosslinks':'glycan-strands');
    Object.assign(strands.userData,{layer:'pg',envelope:true,shellCut:true,callout});
  }
  // Sparse examples of surface polymers. Show how a wall teichoic acid
  // originates in the Gram-positive wall, whereas an LPS chain emerges
  // from the outer membrane of the Gram-negative example.
  const anchorId=positive?'pg':'outer';
  const chains=new T.InstancedMesh(new T.CylinderGeometry(.010,.020,1,5,2,true),
    mat(positive?'#785390':'#286e73',{shininess:14}),72);
  chains.name=positive?'wall-teichoic-acids':'outer-membrane-LPS';
  Object.assign(chains.userData,{layer:anchorId,envelope:true,shellCut:true,skipPick:true});
  components[anchorId].add(chains);
  for(let j=0;j<chains.count;j++){
    const t=(j+.5)/chains.count;
    const angle=j*2.39996323,axial=Math.max(-1,Math.min(1,(6.66*t-3.33)/half));
    const nx=(6.66*t-3.33-half*axial)/R,side=Math.sqrt(Math.max(0,1-nx*nx));
    const n=V([nx,side*Math.cos(angle),side*Math.sin(angle)]);
    const base=V([half*axial,0,0]).addScaledVector(n,R-(positive?.065:.025));
    const delta=n.clone().multiplyScalar((positive?.159:.122)+.037*Math.sin(j*1.7))
      .addScaledVector(V([.035*Math.sin(angle),.02*Math.cos(j),.024*Math.sin(j*.5)]),1);
    const height=delta.length(),center=base.addScaledVector(delta,.5);
    if(j===50)chains.userData.callout={name:positive?'タイコ酸':'リポ多糖',anchor:center.clone().addScaledVector(delta,.38).toArray()};
    const direction=new T.Quaternion().setFromUnitVectors(V([0,1,0]),delta.normalize());
    chains.setMatrixAt(j,new T.Matrix4().compose(center,direction,V([1,height,1])));
  }
  // Cut surfaces for the default open model only. Real slices are calculated
  // directly from the nested capsule surfaces, never from this illustration.
  function cutBand(id,outer,inner,colour){
    const xyz=[],indices=[],z=.249,steps=30;
    // Short triangles along the straight edges also sort correctly in Canvas.
    const straight=16;
    for(let sign of [1,-1])for(let j=0;j<steps+straight;j++){
      const a=Math.PI*(Math.min(1,j/steps)-.5);
      const x=half*(1-2*Math.max(0,j-steps)/straight);
      for(const r of [outer,inner]){
        const radius=Math.sqrt(r*r-z*z);
        xyz.push(sign*(x+radius*Math.cos(a)),sign*radius*Math.sin(a),z);
      }
    }
    const count=xyz.length/3;
    for(let k=0;k<count;k+=2){
      const next=(k+2)%count;indices.push(k,next,k+1,k+1,next,next+1);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setIndex(indices);geo.computeVertexNormals();
    const band=mesh(components[id],geo,mat(colour),id+'-cut-rim');
    Object.assign(band.userData,{layer:id,envelope:true,shellCut:true,cutRim:true});
  }
  cutBand('mem',1.406,1.354,'#d67480');
  cutBand('pg',wallOuter,wallInner,positive?'#ae80ca':'#d79b38');
  if(!positive){
    cutBand('outer',R,1.674,'#3e9f94');
    cutBand('peri',1.674,wallOuter,periplasm[1]);cutBand('peri',wallInner,1.406,periplasm[1]);
  }
  const cytoplasm=mesh(components.cyto,hull(1.32),
    mat(palette.cyto,{transparent:true,opacity:.105,depthWrite:false}),'cytoplasm-volume');
  cytoplasm.userData.shellCut=true;cytoplasm.renderOrder=1;

  // A single continuous chromosome, folding in a succession of irregular lobes.
  // This tube denotes the path of the entire double strand, not a single DNA strand.
  const chromosomePoints=Array.from({length:400},(_,i)=>{
    const a=tau*i/400,b=17*a+.52*Math.sin(5*a-.3)+.35*Math.cos(7*a+.7);
    const r=.247+.09*Math.sin(5*a+.6)+.052*Math.cos(4*a);
    // The local tangent reverses direction within each projecting loop.
    // A varying out-of-plane offset keeps the two arms distinguishable.
    return [(1.86+r*Math.sin(b))*Math.cos(a)+.15*Math.sin(4*a)+.155*Math.sin(2*b)*Math.sin(a),
      (.51+r*Math.sin(b))*Math.sin(a)+.112*Math.sin(3*a+.01)+.055*Math.cos(11*a)-.176*Math.sin(2*b)*Math.cos(a),
      .48*Math.sin(3*a+.98)+r*Math.cos(b)+.12*Math.sin(8*a+1.06)];
  });
  // Separate close approaches of this particular fold, retaining a
  // smooth path around each bend. Pairs are fractional sample indices
  // followed by opposing offsets; computed once for the 400-point loop.
  const bends=[
    [39.7,49.5,.0299,-.0287,-.0368],[40.8,50.5,.0357,.0338,.0058],
    [377.8,391,.0441,.0186,.0123],[91,107.3,.0334,-.0325,-.0009],
    [170.5,190.7,-.0141,-.0348,.0227],[18.2,396,.025,.0102,-.0244],
    [234.5,247.2,.0227,-.0055,.0235],[8.3,27.5,.0236,-.0084,-.0169],
    [126.2,131.8,-.0094,.0223,-.012],[171.7,192.3,.0098,-.0089,.0062],
    [348.7,372.2,-.01,.0013,.008],[41.2,46.8,.0051,.0058,-.0085],
    [377.7,390,.0031,.0036,.0095]
  ];
  for(const [a,b,...delta] of bends)for(const sign of [1,-1]){
    const mid=sign>0?a:b;
    for(let j=Math.round(mid)-10;j<=Math.round(mid)+10;j++){
      const p=chromosomePoints[(j+400)%400],w=sign*Math.exp(-.08*(j-mid)**2);
      for(let k=0;k<3;k++)p[k]+=w*delta[k];
    }
  }
  const chromosome=tube(components.dna,chromosomePoints,.038,mat(palette.dna,{shininess:22,specular:0x254063}),
    'closed-folded-chromosome',650,7,true);
  chromosome.userData.closedLoop=true;
  const bindingGeo=new T.SphereGeometry(1,8,5),bindingMat=mat('#55448c'),otherLobe=mat('#8064b2');
  for(const i of [14,65,86,140,188,221,265,318,369]){
    const tangent=V(chromosomePoints[i+1]).sub(V(chromosomePoints[i-1])).normalize();
    const side=tangent.clone().cross(V([0,0,1])).normalize();
    for(const sign of [-1,1]){
      const protein=mesh(components.dna,bindingGeo,sign<0?bindingMat:otherLobe,'nucleoid-associated-protein');
      protein.position.set(...chromosomePoints[i]).addScaledVector(side,.041*sign);
      protein.scale.set(.085,.043,.055);
      protein.quaternion.setFromUnitVectors(V([1,0,0]),tangent);
      protein.userData.sectionPaint=['#483378','#7768a5'];
    }
  }

  const plasmids=[
    {center:[-1.93,.87,.10],rx:.344,ry:.223,tilt:.36},
    {center:[2.00,-.84,.13],rx:.321,ry:.207,tilt:-.14}
  ];
  const plasmidAnchors=[];
  plasmids.forEach(({center:[x,y,z],rx,ry,tilt},i)=>{
    const path=Array.from({length:36},(_,j)=>{
      const a=tau*j/36,u=rx*Math.cos(a),v=ry*Math.sin(a)*(1+.22*Math.sin(2*a+i));
      return [x+u*Math.cos(tilt)-v*Math.sin(tilt),y+u*Math.sin(tilt)+v*Math.cos(tilt),z+.083*Math.sin(2*a+i)];
    });
    const ring=tube(components.plasmid,path,.045,mat(palette.plasmid),'closed-plasmid-'+(1+i),54,7,true);
    ring.userData.closedLoop=true;plasmidAnchors.push(path[6]);
  });
  // Keep the motor axes on the retained side of the z=.25 cut. The
  // first two lie near the cut edge so the shafts can be followed through it.
  // [axial position, surface normal, initial direction, length, phase, bend]
  const sites=[
    [-1.12,[0,-1,.128],[-1,-.66,.16],5.75,1.92,.15],
    [half,[.68,.72,.13],[1,.46,-.18],5.04,2.52,-.205],
    [-half,[-.8,.26,-.54],[-1,.06,-.36],4.8,-.46,.13],
    [half,[.75,-.49,-.44],[1,-.28,-.48],4.95,2.95,-.12],
    [.56,[0,.64,-.77],[-.40,.78,-.37],5.14,.57,-.09],
    [.73,[0,-.72,-.69],[.51,-.83,-.49],4.86,1.41,.10]
  ];
  const motors=Array.from({length:flagCount},(_,index)=>{
    let [x,normal,heading,length,phase,bend]=sites[index];
    if(pattern!=='distributed'){
      const both=pattern==='bipolar',sign=both&&index%2?-1:1;
      const count=both?Math.ceil((flagCount-(sign<0?1:0))/2):flagCount;
      const j=both?Math.floor(index/2):index;
      // Stagger adjacent motors in two rows around each pole.
      const y=(j-(count-1)/2)*(count<=3?.32:.192),z=j%2?-.37:0;
      x=sign*half;normal=[sign*Math.sqrt(1-y*y-z*z),y,z];
      heading=[sign,.69*y-.05,.68*z+.045];
      length=5.65-.28*(j%3);phase=sign*.87+j*.48;bend=.048*sign;
    }
    const base=V([x,0,0]),n=V(normal).normalize(),at=d=>base.clone().addScaledVector(n,d);
    return {base,n,at,axis:V(heading).normalize(),length,phase,bend,hub:at(1.272).toArray()};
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
    if(motors.some(m=>distance(p,m.hub)<.334))continue;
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
    const a=tau*j/4+i*.246+.12*Math.sin(i*5+j*3);
    piliBases.push({base:[-1.41+i*.69+.103*Math.sin(j*2+i*3),0,0],n:[0,Math.cos(a),Math.sin(a)]});
  }
  for(const sign of [-1,1])for(let j=0;j<6;j++){
    const x=sign*(.41+.225*(j%3)),l=Math.sqrt(1-x*x),a=tau*j/6+(sign>0?.34:-.08)+(j===5?.25*sign:0);
    piliBases.push({base:[half*sign,0,0],n:[x,l*Math.cos(a),l*Math.sin(a)]});
  }
  piliBases.forEach(({base,n},i)=>{
    const len=.2+piliLength*(.18+.261*(i===0?1:(i*7%11)/10));
    const normal=V(n),tilt=V([.136*Math.sin(i),.12*Math.cos(i*.58),.099*Math.sin(1.72*i)]);
    tilt.addScaledVector(normal,-normal.dot(tilt));
    const path=[0,.38,.72,1].map(u=>V(base).addScaledVector(normal,R-.018+u*len)
      .addScaledVector(tilt,u*u+.16*Math.sin(u*Math.PI*2)).toArray());
    const hair=tube(components.pili,path,.017+.002*Math.cos(i),piliMat,'pilus-'+(i+1),7,5);
    hair.userData.shellCut=true;piliTips.push(path.at(-1));
  });

  const sexPath=[[.56,1.693,-.17],[.63,2.06,-.21],[.36,2.57,-.31],[-.19,2.89,-.35],[-.96,3.17,-.31]];
  if(conjugative){
    const sex=tube(components.sexPilus,sexPath,.042,mat(palette.sexPilus),'conjugative-pilus',36,7);
    sex.userData.sectionPaint=['#963857','#d5849d'];
  }

  // Each motor starts on a surface normal. The hook turns towards the
  // filament axis. The helix is constructed in its own orthonormal frame.
  const flagella=[],rodMat=mat('#2a5c89'),hookMat=mat('#e89c31'),filamentMat=mat(palette.flag);
  const statorMat=mat('#d26749'),rotorMat=mat('#7953a7'),bearingMat=mat('#458879');
  // Hollow, coaxial rings: the C ring forms a cytoplasmic drum, the MS
  // ring crosses the membrane, and the LP bushing surrounds the distal rod.
  const lathe=(profile,steps=28)=>new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),steps);
  const rotorGeo=lathe([[.106,1.211],[.118,1.205],[.144,1.211],[.150,1.231],[.143,1.298],[.14,1.316],[.117,1.33],[.105,1.321],[.102,1.30],[.108,1.24],[.106,1.211]]);
  const crownGeo=lathe([[.104,1.29],[.126,1.303],[.143,1.316],[.136,1.337],[.108,1.349],[.086,1.355],[.074,1.344],[.104,1.29]]);
  const msGeo=lathe([[.032,1.339],[.093,1.334],[.115,1.341],[.115,1.362],[.10,1.365],[.10,1.403],[.113,1.409],[.115,1.421],[.089,1.441],[.043,1.448],[.032,1.432],[.032,1.339]]);
  const pGeo=positive?null:lathe([[.045,1.507],[.087,1.503],[.103,1.515],[.106,1.551],[.098,1.563],[.077,1.569],[.068,1.626],[.046,1.626],[.045,1.507]]);
  const lGeo=positive?null:lathe([[.046,1.621],[.068,1.621],[.076,1.664],[.091,1.674],[.095,1.716],[.082,1.738],[.052,1.739],[.046,1.723],[.046,1.621]]);
  const shaftGeo=lathe([[.016,1.343],[.036,1.343],[.036,1.769],[.049,1.784],[.049,1.80],[.017,1.80],[.016,1.343]],16);
  const statorGeo=lathe([[0,1.295],[.018,1.295],[.031,1.312],[.03,1.338],[.024,1.352],[.025,1.412],[.013,1.422],[.011,1.468],[.022,positive?1.475:1.523],[.020,positive?1.50:1.542],[0,positive?1.50:1.542]],9);
  const msMat=mat('#9973bd'),lipMat=mat('#319998');
  const tipGeo=new T.SphereGeometry(.033,10,8);
  for(const [index,{base,n,at,axis,length,phase,bend}] of motors.entries()){
    const g=new T.Group();g.name='flagellum-'+(index+1);components.flag.add(g);
    const motor=new T.Group();motor.name='motor-'+(index+1);components.motor.add(motor);
    const rotation=new T.Quaternion().setFromUnitVectors(V([0,1,0]),n);
    motor.position.copy(base);motor.quaternion.copy(rotation);
    const shaft=mesh(motor,shaftGeo,rodMat,'drive-shaft');
    const drum=mesh(motor,rotorGeo,rotorMat,'basal-ring-C');
    mesh(motor,crownGeo,msMat,'rotor');
    mesh(motor,msGeo,rotorMat,'basal-ring-MS');
    if(!positive){
      mesh(motor,pGeo,bearingMat,'basal-ring-P');
      mesh(motor,lGeo,lipMat,'basal-ring-L');
    }
    const stators=new T.InstancedMesh(statorGeo,statorMat,8);stators.name='stator';motor.add(stators);
    for(let k=0;k<stators.count;k++){
      const a=tau*k/stators.count;
      stators.setMatrixAt(k,new T.Matrix4().makeTranslation(.167*Math.cos(a),0,.167*Math.sin(a)));
    }
    stators.userData.sectionPaint=['#a95230','#ec9773'];
    if(!index){
      const local=(x,y,z)=>V([x,y,z]).applyQuaternion(rotation).add(base).toArray();
      drum.userData.callout={name:'回転子',anchor:local(-.069,1.229,-.128)};
      stators.userData.callout={name:'固定子',anchor:local(.167,1.381,0)};
      shaft.userData.callout={name:'軸',anchor:local(-.030,1.750,-.018)};
    }
    // A short, curved universal joint leaves the rod along its normal
    // and meets the filament tangentially (PMC5899737).
    const elbow=at(1.967),junction=elbow.clone().addScaledVector(axis,.185);
    const hook=new T.QuadraticBezierCurve3(at(1.786),elbow,junction);
    const joint=mesh(g,new T.TubeGeometry(hook,16,.046,10),hookMat,'curved-hook');
    const points=filamentPath(T,junction,axis,length*flagLength,2.75,phase,bend);
    const filament=tube(g,points,.033,filamentMat,'long-helical-flagellum-'+(index+1),points.length-1,9);
    mesh(g,tipGeo,filamentMat,'filament-tip').position.set(...points.at(-1));
    filament.userData.attachment=at(R).toArray();flagella.push(points);
    if(!index){
      joint.userData.callout={name:'フック',anchor:hook.getPoint(.62).toArray()};
      filament.userData.callout={name:'鞭毛繊維',anchor:points[Math.floor(points.length*.64)]};
    }
  }

  const parts=[];
  function add(id,name,anchor,description,noDetail=false){
    parts.push({id,name,anchor,description,color:palette[id],detailKey:id,noDetail});
  }
  add('pili','付着線毛',piliTips[0],'短い線毛が細胞表面から多数突き出し、周囲の物への付着に関わります。鞭毛や、接合に関わる線毛とは役割が違います。');
  if(conjugative)add('sexPilus','接合線毛',sexPath[3],'接合に必要な遺伝子をもつ大腸菌の一例です。赤紫色の長い線毛が別の細菌との接触を助け、接合によってDNAが受け渡されます。',true);
  const wallEdge=Math.sqrt(((wallOuter+wallInner)/2)**2-.25**2);
  add('pg','細胞壁',[-half-.6*wallEdge,-.8*wallEdge,.248],positive?
    '紫色の厚いペプチドグリカン層が細胞の形を保ちます。糖鎖どうしを短いペプチドがつなぐ網目の一部を拡大して示しています。この例では壁にタイコ酸が結合し、外膜はありません。':
    'この例では細胞膜と外膜の間に薄いペプチドグリカン層があります。糖鎖を短いペプチドでつないだ網目が、膨圧による破裂を防ぎます。網目は一部を拡大して示しています。');
  add('mem','細胞膜',[-.58,1.398,0],positive?
    '細胞質を囲むリン脂質二重層です。物質の出入りを調節します。':
    '内膜とも呼びます。物質の出入りを調節し、大腸菌では呼吸に関わる電子伝達系やATP合成酵素がここにあります。');
  add('plasmid','プラスミド',plasmidAnchors[0],'細胞の染色体とは別に複製されるDNAです。この例ではオレンジ色の小さな環で示しました。もたない細菌もあります。');
  const example=flagella[1]||flagella[0];
  add('flag','鞭毛',example[Math.floor(example.length*.60)],'根元のモーターの回転が、青い軸と曲がった黄色のフックを通って、緑色のらせん状の鞭毛繊維に伝わります。繊維が回転すると、菌体を進める力が生まれます。');
  add('motor','鞭毛の基部',motors[0].at(1.378).toArray(),positive?
    '細胞膜に埋まる赤い固定子が、紫の回転子に力を加えます。青い軸は厚い細胞壁を貫き、鞭毛に回転を伝えます。':
    '細胞膜に埋まる赤い固定子が、紫の回転子に力を加えます。緑色のリングが細胞壁と外膜で軸を支え、青い軸が回転を伝えます。',true);
  add('rib','リボソーム',ribosomes[0],'タンパク質の合成を行います。細菌の70Sリボソームは、50Sの大サブユニットと30Sの小サブユニットからなります。Sは沈降係数の単位です。');
  add('dna','核様体',chromosomePoints[93],'核膜のない領域に染色体DNAが折り畳まれています。青い線が1分子の環状二本鎖DNA、濃い紫の粒はDNAに結合するタンパク質です。複数の染色体や線状の染色体をもつ細菌もいます。');
  add('cyto','細胞質基質',[.87,.88,.12],'細胞膜の内側で、核様体やリボソームの周囲を満たしています。解糖系をはじめ、多くの代謝反応が進みます。');
  if(!positive){
    add('outer','外膜',[-half-1.37,-.98,.248],'大腸菌では外側に主にリポ多糖（LPS）、内側に主にリン脂質が並ぶ膜です。濃い青緑色の三つ組はポリンの一例です。それぞれの孔を通って、小さな親水性の分子が移動できます。',true);
    add('peri','ペリプラズム',[1.36,-1.60,.248],'内膜と外膜の間の空間です。薄いペプチドグリカン層と、その両側の淡黄色の領域を含みます。中には酵素などのタンパク質があります。',true);
  }
  add('capsule','莢膜（きょうまく）',[-3.48,.07,.01],'一部の細菌に見られる、水分を多く含む外被です。主に多糖からなる例を、細胞壁より外側に半透明で示しました。',true);
  group.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(group),center=box.getCenter(V([0,0,0]));
  const radius=box.getSize(V([0,0,0])).length()/2;
  let meshCount=0,triangleCount=0;
  group.traverse(o=>{if(o.isMesh){meshCount++;triangleCount+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});
  return {
    group,parts,gram:positive?'positive':'negative',center:center.toArray(),radius,
    note:(positive?'グラム陽性の桿菌の一例です。':pattern==='distributed'?'大腸菌を参考にしたグラム陰性の桿菌です。':'グラム陰性の桿菌の一例です。')+
      '長い鞭毛と短い付着線毛を見比べてみましょう。鞭毛は位置がわかるように実物の比率より短くし、基部を拡大しています。線毛・鞭毛・莢膜・プラスミドの有無や数は菌によって異なります。',
    metrics:{piliCount:piliBases.length,conjugative,flagPattern:pattern,piliLength,flagLength,flagellaCount:flagella.length,chromosomeLoopCount:1,
      porinTrimers:positive?0:pores.length,plasmidLoopCount:plasmids.length,ribosomeCount:ribosomes.length,ribosomeSubunits:2,meshCount,triangleCount,
      bounds:{min:box.min.toArray(),max:box.max.toArray()}}
  };
}
