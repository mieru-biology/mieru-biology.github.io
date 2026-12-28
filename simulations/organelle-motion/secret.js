// A soluble glycoprotein, with cisternal maturation shown on a compressed timescale.
// The transit through the ER-Golgi intermediate compartment is simplified.
window.makeSecret=function(root,api){
  const T=THREE,{sin,cos,PI,sqrt}=Math, tau=2*PI;
  const v=(x,y,z)=>new T.Vector3(x,y,z), clamp=n=>Math.min(1,Math.max(0,n));
  function ease(t,a,b){const k=clamp((t-a)/(b-a));return k*k*(3-2*k)}
  const lerp=(a,b,u)=>a+u*(b-a);
  const group=(p,x=0,y=0,z=0)=>{const q=new T.Group();p.add(q);q.position.set(x,y,z);return q};
  const main=group(root), detail=group(root);
  const mat=(color,alpha=1)=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.49,transparent:alpha<1,opacity:alpha,depthWrite:alpha>=1});
  function mesh(p,geo,m,x=0,y=0,z=0){const q=new T.Mesh(geo,m);q.position.set(x,y,z);p.add(q);return q}
  const ball=new T.SphereGeometry(1,20,14), bead=new T.SphereGeometry(1,10,7);
  function ell(p,m,x,y,z,a,b=a,c=a){const q=mesh(p,ball,m,x,y,z);q.scale.set(a,b,c);return q}
  function tube(p,m,r,pts){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>v(...a))),Math.max(10,pts.length*4),r,8,false),m)}
  // A shared, instanced particle pool keeps the ER polysomes and membrane light.
  function pool(p,max,bounds){
    const q=new T.InstancedMesh(bead,mat(0xffffff),max), dummy=new T.Object3D(), col=new T.Color();
    p.add(q);q.frustumCulled=false;q.count=0;
    if(bounds){
      q.boundingSphere=bounds;q.frustumCulled=true;
    }
    q.instanceMatrix.setUsage(T.DynamicDrawUsage);
    return {start(){q.count=0},add(c,x,y,z,r,sy=r,sz=r,ang=0){dummy.position.set(x,y,z);dummy.scale.set(r,sy,sz);dummy.rotation.z=ang;dummy.updateMatrix();q.setMatrixAt(q.count,dummy.matrix);q.setColorAt(q.count++,col.set(c))},finish(){q.instanceMatrix.needsUpdate=true;if(q.instanceColor)q.instanceColor.needsUpdate=true}}
  }
  const dots=pool(main,1800), particles=pool(detail,900);
  function grid(p,m,N,M){
    const geo=new T.PlaneGeometry(1,1,N,M), q=mesh(p,geo,m);q.frustumCulled=false;
    const pos=geo.attributes.position;pos.setUsage(T.DynamicDrawUsage);
    return function(fn){
      q.visible=!!fn;if(!fn)return;
      let k=0;
      for(let j=0;j<=M;j++)for(let i=0;i<=N;i++)pos.setXYZ(k++,...fn(i/N,j/M));
      pos.needsUpdate=true;geo.computeVertexNormals();
    }
  }
  const ER=mat(0x559ad7),erlumen=mat(0x2f77ae);
  const amino=0xff8211, sugar=0xed356d, lilac=0x8974ce;
  const cargoColor=mat(amino),glycoColor=mat(sugar);
  cargoColor.emissive.set(0x602000);glycoColor.emissive.set(0x35000d);
  function shells(mats,alpha){for(const m of mats){m.opacity=alpha;m.transparent=alpha<1;m.depthWrite=alpha>=1}}
  // The outer membrane has a small opening into the first cisterna.
  // Its rim is elliptical because the nuclear envelope is an ellipsoid.
  const nx=-10.68,rx=2.31,ry=3.54,gap=.151,neckAngle=Math.asin(gap/ry);
  const outerX=y=>nx+rx*sqrt(Math.max(0,1-(y/ry)**2));
  const nuclear=group(main,nx);
  const nucMat=mat(0x9299cd), nucOut=mat(0x9cd4f5,.41);
  const nEdge=mat(0x526694),outerEdge=mat(0x2870aa);
  const core=[],outer=[];
  for(let face=0;face<2;face++){
    const surface=(m,a,b,c,start=0)=>{
      const geo=new T.SphereGeometry(1,60,40,face?0:PI,PI,start,PI-start);
      const q=mesh(nuclear,geo.rotateZ(-PI/2),m);
      q.scale.set(a,b,c);return q;
    };
    core.push(surface(nucMat,rx-.26,ry-.24,rx-.26));
    outer.push(surface(nucOut,rx,ry,rx,neckAngle));
  }
  const rings=group(nuclear),pores=group(nuclear);
  function arc(a,b,w,h,r,m){
    const pts=Array.from({length:Math.ceil((b-a)*32)+2},(_,i)=>i);
    tube(rings,m,r,pts.map(i=>{
      const d=lerp(a,b,i/(pts.length-1));
      return [w*cos(d),h*sin(d),0];
    }));
  }
  arc(-PI,PI,rx-.26,ry-.24,.037,nEdge);
  arc(neckAngle,tau-neckAngle,rx,ry,.032,outerEdge);
  const poreGeo=new T.TorusGeometry(.132,.047,9,18);
  for(let j=-3;j<=3;j++)for(let i=0;i<5;i++){
    const a=.55+i*1.24+j*.45,b=.33*j;
    const q=mesh(pores,poreGeo,nEdge,rx*cos(a)*cos(b),ry*sin(b),rx*sin(a)*cos(b));
    q.quaternion.setFromUnitVectors(v(0,0,1),v(cos(a)*cos(b),rx*sin(b)/ry,sin(a)*cos(b)).normalize());
  }
  function envelope(o){
    core[1].visible=outer[1].visible=pores.visible=!o.cut;
    rings.visible=o.cut;
    shells([nucMat],o.transparent?.36:1);
  }
  // A membrane is built from rings (x, half-height, half-depth, centre y).
  // The same meridian supplies the cut rim, bud, lumen and membrane lipids.
  const R=.5, erTip=-4, cis=-1.35, trans=2.25, half=.38, pmX=5.85;
  const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  const join=(...pieces)=>pieces.flatMap((a,i)=>i?a.slice(1):a);
  const ring=(x,r,z=r,y=0)=>[x,r,z,y];
  const sphere=x=>sample(36,u=>ring(x+R*cos(PI*u),R*sin(PI*u)));
  function membrane(n,base,outline,pm=false,stacked=false){
    const parent=group(main), coat=mat(base), edge=mat(outline);
    const sheet=grid(parent,coat,n,28), border=grid(parent,edge,n,15);
    const [surface,rim]=parent.children;
    rim.geometry.index.array.fill(0,7*n*6,8*n*6); // no faces across the open lumen
    // Soft depth cues separate the light lumen from the rolled cut faces.
    const colors=new T.BufferAttribute(new Float32Array((n+1)*29*3),3);
    surface.geometry.setAttribute('color',colors);coat.vertexColors=true;
    coat.emissive.set(base).multiplyScalar(.13);
    let lastCut,lastPath;
    function draw(path,o,scale=1,glow=0){
      parent.visible=!!path&&scale>.003;if(!parent.visible)return;
      const update=path!==lastPath||lastCut!==o.cut;lastPath=path;
      if(lastCut!==o.cut){
        for(let j=0;j<=28;j++){
          const f=o.cut?.55+.52*Math.pow(sin(j/28*PI),.54):1;
          for(let i=0;i<=n;i++)colors.setXYZ(j*(n+1)+i,f,f,f);
        }
        colors.needsUpdate=true;lastCut=o.cut;
      }
      const marked=stacked&&glow>0;
      const alpha=o.transparent?.24:o.cut?1:marked?.35:.73;
      shells([coat],pm?.48*alpha:alpha);
      shells([edge],o.transparent?.55:marked&&!o.cut?.97:1);
      rim.renderOrder=marked&&!o.cut?2:0;
      coat.emissive.copy(coat.color).multiplyScalar(.12+glow);
      if(!update)return;
      sheet((u,w)=>{
        const [x,r,d,y]=path[Math.round(u*n)],a=w*(o.cut?PI:tau);
        // The curvature of the stack follows its height. Recess the
        // rear wall so it cannot obscure the neighbouring cisterna.
        return [stacked?x-.49*(r/2.42)**2*sin(a)**2:x,y+cos(a)*r,-sin(a)*d];
      });
      // Top and bottom cut edges have rounded faces, including at a fusion pore.
      rim.visible=o.cut||marked;
      if(rim.visible){
        const radius=(pm?.046:.032)*scale;
        const normals=path.map(([x,r],i)=>{
          let j=i,k=i;
          while(j>0&&Math.hypot(x-path[j][0],r-path[j][1])<.0001)j--;
          while(k<n&&Math.hypot(x-path[k][0],r-path[k][1])<.0001)k++;
          const dx=path[k][0]-path[j][0],dy=path[k][1]+path[k][3]-path[j][1]-path[j][3];
          return Math.atan2(dy,dx);
        });
        border((u,w)=>{
          const i=Math.round(u*n),[x,r,,y]=path[i],j=Math.round(w*15);
          const s=j<8?1:-1,a=PI*(j%8)/7,b=normals[i];
          const dz=radius*sin(a),side=radius*cos(a)*(j<8?1:-1);
          return [x-side*sin(b),y+s*(r+side*cos(b)),dz];
        });
      }
    }
    return {draw,parent,coat,edge};
  }
  // A cap first bulges outward, then narrows at its base. At scission it
  // matches a free vesicle exactly. Reversing it opens a fusion pore.
  function port(wall,dir,p){
    const dome=ease(p,0,.53),pinch=ease(p,.48,1),a=PI/2+Math.asin(pinch);
    const tip=wall(0), neck=R*sin(a);
    const cap=sample(36,u=>{
      const x=tip+dir*R*(pinch+cos(a*u));
      return ring(lerp(wall(R*u),x,dome),lerp(R*u,R*sin(a*u),dome));
    });
    const throat=sample(10,u=>{
      const r=lerp(neck,R,u);
      return ring(lerp(cap[36][0],wall(r),u*(2-u)),r);
    });
    return join(cap,throat);
  }
  // Each flattened sac wraps around the nucleus. Its two broad faces
  // meet at a rolled rim. A narrow neck joins adjacent lumens at the cut.
  const heights=[2.29,2.56,2.43,2.75,2.55],last=heights.length-1;
  // The inlet and outlet of each sheet are offset. Return to a
  // concentric profile at the rim, keeping the outer budding site clear.
  const mouths=[0,.37,-.42,.25,-.27,0];
  const offset=(k,side,r)=>mouths[side>0?k+1:k]*(1-ease(r,.24,1.61));
  const depth=r=>r*(1-.31*ease(r,.45,2.8));
  function wall(k,side,r){
    const bend=.111*r*r;
    if(k===last){
      // Locally expanded lumen for translation and vesicle budding.
      const narrow=ease(r,.97,2.45);
      return erTip-bend-(side>0?.42*narrow:1.085-.295*narrow);
    }
    return -7.81+.676*k-bend+side*.151+.027*sin(4*r+k*1.43);
  }
  const flatER=r=>wall(last,1,r);
  function erPath(k,p){
    const h=heights[k],base=gap+.078;
    const left=wall(k,-1,base),right=k===last?erTip:wall(k,1,base);
    const start=k?wall(k-1,1,base)+.078:outerX(gap);
    const neck=sample(6,u=>ring(lerp(start,left-.078,u),gap,k?gap:gap*lerp(rx/ry,1,u),mouths[k]));
    const joinFace=(x,s)=>sample(6,u=>{
      const a=u*PI/2;
      const r=base-.078*cos(a);
      return ring(x+s*.078*(1-sin(a)),r,r,offset(k,s,r));
    });
    const face=(s,lo)=>sample(32,u=>{
      const r=lerp(lo,h,u);
      return ring(wall(k,s,r),r,depth(r),offset(k,s,r));
    });
    const a=wall(k,-1,h),b=wall(k,1,h);
    const rim=sample(16,u=>{
      const r=h+.21*sin(PI*u);
      return ring(lerp(a,b,(1-cos(PI*u))/2)-.18*h*(r-h),r,depth(r));
    });
    const exit=k===last?port(flatER,1,p):joinFace(right,1);
    return join(neck,joinFace(left,-1),face(-1,base),rim,
      face(1,k===last?R:base).reverse(),exit.reverse());
  }
  const restER=heights.map((h,k)=>erPath(k,0));
  const rough=restER.map((path,k)=>membrane(path.length-1,k===last?0x87ccf5:0x68ace0,0x256894));
  const ribo=pool(main,2400,new T.Sphere(v(-6.8,0,0),4.6)),protColor=0x5b489e;
  const siteR=.93,tilt=Math.atan(.222*siteR),angle=tilt-PI/2;
  const channelX=flatER(siteR)-.592*cos(tilt),channelY=siteR-.592*sin(tilt);
  const site=(u,w)=>[channelX+u*sin(tilt)+w*cos(tilt),channelY-u*cos(tilt)+w*sin(tilt)];
  let riboCut,upperRibo,lowerRibo;
  function ribosomes(o){
    if(o.cut===riboCut)return;
    riboCut=o.cut;ribo.start();
    for(let k=0;k<=last;k++){
      for(const side of [-1,1])for(let i=0;i<9;i++){
        const r=.36+.259*i+.029*sin(k+i*4+side);
        if(r>heights[k]-.03)continue;
        const d=depth(r), count=Math.ceil(PI*d/.625);
        for(let j=0;j<=(o.cut?count:2*count-1);j++){
          const n=i*13+k*53+j*39+side*7;
          const a=(j+.14*sin(n)*sin(PI*j/count))*PI/count;
          const y=r*cos(a)+offset(k,side,r),z=-d*sin(a);
          if(k===last&&side>0&&(r<.72||Math.hypot(y-siteR,z)<.76))continue;
          const s=.052+.006*cos(n*4.83),x=wall(k,side,r);
          const slope=(wall(k,side,r-.01)-wall(k,side,r+.01))/.02;
          const normal=v(1,slope*cos(a),-slope*r/d*sin(a)).normalize().multiplyScalar(side*s);
          const point=u=>[x+u*normal.x,y+u*normal.y,z+u*normal.z];
          if(k===last&&side===1&&i===8){
            if(j===0)upperRibo=point(1.5);
            if(j===count)lowerRibo=point(1.5)
          }
          ribo.add(protColor,...point(1.17),s,s*1.22,s);
          ribo.add(lilac,...point(2.29),s*.67,s,s*.81);
        }
      }
    }
    ribo.finish();
  }
  function roughER(t,o){
    envelope(o);
    const p=t<9?ease(t,6.2,9):0;
    rough.forEach(({draw},k)=>draw(k===last&&p?erPath(last,p):restER[k],o));
    ribosomes(o);
  }
  // The ribosome's large subunit faces the membrane. The strand of mRNA
  // advances between the subunits, on the cytosolic side only.
  function translationSite(t){
    const release=ease(t,4.3,5.5),dy=.18*release;
    const size=1-release;
    function place(color,u,w,z,s,sy,sz,a=0){
      dots.add(color,...site(u,w),z,s,sy,sz,a+angle);
    }
    for(const s of [-1,1]){
      place(0x126b98,.085*s,.592,0,.045,.122,.08,.08*s);
      if(!size)continue;
      place(0x5c4da2,.085*s,.796+dy,-.05,.17*size,.133*size,.14*size);
      place(0x7861b7,.173*s,.775+dy,.04,.073*size,.094*size,.082*size);
    }
    if(!size)return;
    place(0x6a56b3,0,.77+dy,-.115,.20*size,.137*size,.11*size);
    place(0xa48ce0,-.032,1.012+dy,-.03,.18*size,.103*size,.17*size);
    place(0x876dc5,.092,1.003+dy,.023,.089*size,.079*size,.087*size);
    const col=[0x1d9e96,0xeb8d9c,0xe6b54c,0x48a7d4];
    for(let i=-19;i<20;i++){
      const a=.042*(i-((Math.min(t,4.2)*4)%4)),w=(1-ease(Math.abs(a),.55,.69))*(1-release);
      const y=.909+.069*sin(8*a+1.2)*ease(Math.abs(a),.15,.42);
      if(w>.002){
        place(0x144963,a,y+dy,.091,.036*w,.016*w,.018*w);
        place(col[(i+20)%4],a,y+dy+.025,.09,.014*w,.021*w,.014*w);
      }
    }
  }
  // One identifiable cisterna matures from cis to trans. Neighbours are
  // formed on the left and disperse on the right, never traversing cargo.
  const stack=Array.from({length:9},(_,i)=>membrane(i===4?148:56,0x57cbbf,0x158477,false,true));
  const cisColor=new T.Color(0x90e3bf),middleColor=new T.Color(0x3ab5af),transColor=new T.Color(0x9084cf);
  const maturitySize=t=>(.49+.51*ease(t,8.9,12))*(1-ease(t,28,31));
  const pale=new T.Color(0xcaf9e7);
  function golgi(t,o,f){
    const still=o.mode===3;
    for(let i=-4;i<=4;i++){
      const g=stack[i+4],q=f+i*.25,active=i===0;
      const size=ease(q,-.22,.015)*(1-ease(q,.985,1.22));
      if(!active&&size<.008){g.draw(null,o);continue}
      const s=active?maturitySize(t):size, x=lerp(cis,trans,q);
      if(s<.008){g.draw(null,o);continue}
      const h=(2.34+.18*sin(q*PI)+.1*sin(10*q+.3))*s;
      const tracked=active&&!still,width=tracked?half:.229;
      const portActive=active&&((t>=12&&t<13.75)||(t>25&&t<28));
      // A membrane bound enzyme is drawn with its active end facing in.
      // Earlier residents are replaced gradually rather than all at once.
      if(!still&&s>.51){
        for(let j=0;j<(active?4:2);j++){
          const y=(j%2?-1:1)*(j<2?.42:.704)*h;
          const side=(j===1||j===2)?1:-1;
          const edge=x+s*(.49*(y/h)**2+.029*sin(Math.abs(y)*3+q*2));
          const sign=j%2?-1:1,xx=edge+side*width*s*(active?.61:.41);
          const change=ease(q,.24+.05*j,.48+.064*j);
          for(const purple of [false,true]){
            const k=(purple?change:1-change)*(active?1:.68)*s;
            if(k<.03)continue;
            const yy=y+(purple?.105:-.105)*sign;
            dots.add(purple?late:early,xx,yy,.009,.097*k,.034*k,.034*k);
            const xx1=xx-side*.094*k;
            if(purple){
              for(const d of [-1,1])dots.add(late,xx1,yy+.052*k*d,.027,.088*k,.067*k,.062*k,-d*side*.46);
            }else dots.add(early,xx1,yy,.027,.105*k,.106*k,.096*k);
          }
        }
      }
      if(!portActive&&g.still===still&&g.lastF===f&&g.lastS===s&&g.cached){
        g.draw(g.cached,o,tracked?s*1.38:s,tracked?.19:0);continue;
      }
      const warp=r=>s*(.49*(r/h)**2+.029*sin(r*3+q*2)*ease(r,.45,1.55));
      const shell=(r,side)=>{
        const b=r/h;
        const d=width*(1-.37*ease(b,.23,.66))+.086*ease(b,.63,.86);
        return x+warp(r)+side*d*s;
      };
      function face(side){
        const wall=r=>shell(r,side),p=side<0?(t>=12?1-ease(t,12,13.75):0):(t<28?ease(t,25,28):0);
        // Retain the same vertex indices as a cisterna grows or disperses.
        const end=active?Math.min(R,h*.32):0;
        const cap=active?(p?port(wall,side,p):sample(46,u=>ring(wall(end*u),end*u))):[];
        const outer=sample(28,u=>{
          const r=lerp(end,h,sin(PI*u/2)),b=r/h;
          const xx=lerp(wall(r),x+warp(r),1-sqrt(1-clamp((b-.868)/.132)**2));
          return ring(xx,r,r*(1-.34*ease(r,.5,1.5)));
        });
        return cap.length?join(cap,outer):outer;
      }
      g.coat.color.copy(cisColor).lerp(middleColor,ease(q,0,.5)).lerp(transColor,ease(q,.5,1));
      if(tracked)g.coat.color.lerp(pale,.44);
      if(tracked)g.edge.color.set(0x9b510f);
      else g.edge.color.copy(g.coat.color).multiplyScalar(.41);
      const path=join(face(-1),face(1).reverse());
      if(portActive)g.cached=null;
      else{g.still=still;g.lastF=f;g.lastS=s;g.cached=path}
      g.draw(path,o,tracked?s*1.38:s,tracked?.19:0);
    }
    if(still)return;
    // Carriers contribute membrane at the cis face. As the late cisterna
    // disperses, membrane leaves in smaller carriers at the opposite face.
    const build=t<12,disperse=t>=28;
    if(build||disperse)for(let i=0;i<6;i++){
      const u=build?clamp((t-7.8-.39*i)/2.13):clamp((t-28-.34*i)/2.4);
      if(u<=0||u>=1)continue;
      const mix=build?1-u:u,sign=i%2?1:-1;
      const r=.132*ease(mix,0,.15)*(1-ease(mix,.7,1));
      const x=(build?cis:trans)+(build?-1:1)*(.08+mix*(1.24+.15*(i%3)));
      const y=sign*((.54+.49*(i%3))*(build?maturitySize(t):.75)+.43*sin(PI*u));
      dots.add(build?0x268c9a:0x5467a9,x,y,-.12,r);
      dots.add(build?0x9de4df:0xbccef1,x,y,-.12+.47*r,r*.77);
    }
    returnFlow(t,o,f);
  }
  // The enzyme stays anchored to the carrier membrane, with its catalytic
  // end facing the lumen. The orange cargo never enters these carriers.
  const emptyPath=sphere(0);
  const retro=membrane(36,0xc2f4ec,0x257b77);
  const returnEvents=[
    [15.7,18.4,2,0,-1,true],
    [18.4,21.1,0,-2,1,false],
    [24.23,26.68,0,-2,1,true]
  ];
  const early=0x0d765b,late=0x6a49bc;
  let returning;
  function enzymeIcon(x,y,z,sign,isLate,s){
    const shade=isLate?late:early;
    dots.add(shade,x,y,z,.032*s,.089*s,.033*s);
    const y1=y-.098*sign*s;
    if(isLate){
      for(const a of [-1,1])dots.add(shade,x+.044*a*s,y1,z,.055*s,.085*s,.06*s,a*sign*.46);
    }else dots.add(shade,x,y1,z,.096*s,.095*s,.087*s);
  }
  function returnFlow(t,o,f){
    returning=null;retro.draw(null,o);
    for(const [start,end,from,to,direction,isLate] of returnEvents){
      // Follow one resident along the luminal face before budding
      // and into the recipient after contact, still on the membrane.
      if((t>=start-.78&&t<start)||(t>=end&&t<end+.81)){
        const leaving=t<start,q=f+(leaving?from:to)*.25;
        const u=leaving?ease(t,start-.78,start):1-ease(t,end,end+.81);
        const height=2.34+.18*sin(q*PI)+.1*sin(10*q+.3);
        const r=height*(.7+.283*u);
        const center=lerp(cis,trans,q)+.49*(r/height)**2+.029*sin(r*3+q*2);
        const px=center+(1-u)*(leaving?.195:-.18);
        enzymeIcon(px,direction*r,.025,direction,isLate,1.07*ease(u,0,.29));
      }
      if(t<start||t>=end)continue;
      const u=(t-start)/(end-start),move=ease(u,.17,.83);
      const q0=f+from*.25,q1=f+to*.25;
      function tip(q){
        const h=2.34+.18*sin(q*PI)+.1*sin(10*q+.3);
        return [lerp(cis,trans,q)+.49+.029*sin(h*3+q*2),h];
      }
      const a=tip(q0),b=tip(q1);
      const bump=sin(PI*clamp((u-.08)/.84)),lift=ease(u,.02,.25)*(1-ease(u,.75,.98));
      const x=lerp(a[0],b[0],move),y=direction*(lerp(a[1],b[1],move)+.22*lift+.58*bump);
      const r=.242*ease(u,.01,.19)*(1-ease(u,.81,.99));
      if(r>.01){
        retro.edge.color.set(isLate?0x7051ac:0x15745b);
        retro.coat.color.set(isLate?0xdbccff:0xbaf5d3);
        retro.draw(emptyPath,o,2.5);
        retro.parent.scale.setScalar(2*r);
        retro.parent.position.set(x,y,0);
      }
      const size=ease(u,0,.11)*(1-ease(u,.89,1));
      enzymeIcon(x,y+direction*(r*.59-.036*(1-size)),.025,direction,isLate,1.07+.18*size);
      if(size>.27){
        const trail=sample(30,p=>{
          const progress=lerp(.09,.91,p),mix=ease(progress,.17,.83);
          const height=lerp(a[1],b[1],mix)+.26+.54*sin(p*PI);
          return [lerp(a[0],b[0],mix),direction*height,.03];
        });
        returning={x,y,direction,isLate,trail,pan:ease(u,.04,.28)*(1-ease(u,.72,.96))};
      }
    }
  }
  const ev=membrane(36,0x94ccff,0x327fbe),sv=membrane(36,0x96e3cd,0x218c83);
  const plasma=membrane(74,0x8ddad0,0x58b6ae,true);
  // The two facing membranes become one continuous surface at contact.
  // Sample the two leaflets by arc length, so opening the pore does not
  // pull a strand of lipids across the escaping molecule.
  function lipidHeads(path,origin,offsetY=0){
    for(const sign of [-1,1]){
      let skip=.025;
      for(let i=1;i<path.length;i++){
        const [x0,r0]=path[i-1],[x1,r1]=path[i];
        const dx=x1-x0,dy=sign*(r1-r0),len=Math.hypot(dx,dy);
        if(!len)continue;
        for(;skip<len;skip+=.055){
          const x=x0+dx*skip/len,y=offsetY+sign*r0+dy*skip/len;
          for(const side of [-1,1]){
            const c=origin||i<37?0x155c62:0x215877;
            dots.add(side<0?c:0x2aaba5,x+side*.035*dy/len,y-side*.035*dx/len,.041,.025);
          }
        }
        skip-=len;
      }
    }
  }
  // Show the extracellular compartment in the plane of the section.
  // Its boundary follows the same profile as the lipid bilayer.
  const outsideMat=new T.MeshBasicMaterial({side:T.DoubleSide,color:0xfff1d6});
  const fluid=[-1,1].map(()=>grid(main,outsideMat,74,1));
  const flatPath=sample(28,u=>ring(pmX+.048*sin(6*u)*ease(u,0,.32),R+u*3.27));
  const restPM=join(port(()=>pmX,-1,0),flatPath);
  const fusion=t=>1-ease(t,32.5,36.5);
  function cellSurface(t,o,x,y){
    const cup=t>=32.5?fusion(t):0;
    const path=cup?join(port(()=>pmX,-1,cup),flatPath):restPM;
    // Before the pore opens, the vesicle lumen is separate from the exterior.
    const fill=ease(t,32.85,33.55);
    for(let j=0;j<2;j++)fluid[j](o.cut?(u,w)=>{
      const [a,r]=path[Math.round(u*74)],sign=j?1:-1;
      const x=lerp(Math.max(pmX,a),a,fill);
      return [lerp(x,pmX+4.25,w),sign*r,-.183];
    }:null);
    plasma.draw(path,o);
    if(o.cut)lipidHeads(path,false);
    if(t>=28&&t<32.5){
      const bubble=sphere(x);
      sv.draw(bubble,o);sv.parent.position.y=y;
      if(o.cut)lipidHeads(bubble,true,y);
    }else sv.draw(null,o);
  }
  // Stable colours and shape identify one chain from the ribosome to the
  // extracellular fluid. All transitions are functions of playback time.
  const square=mat(0x3050df);
  const newSugar=[-1,1].map(()=>mesh(main,new T.BoxGeometry(.081,.081,.081),square));
  const protein=pool(main,280);
  const folded=new T.CatmullRomCurve3([
    [-.15,-.047,.018],[-.139,.071,-.012],[-.044,.059,-.085],[.083,-.078,-.038],
    [.143,-.062,.018],[.135,.047,.068],[.073,.09,.031],[0,.102,.005],
    [-.078,.03,.084],[-.077,-.07,.065],[-.018,-.113,.023],[.042,-.028,.081],
    [.075,.023,-.024],[.034,-.056,-.101],[-.045,-.097,-.054],[-.148,-.042,-.034]
  ].map(a=>v(...a))).getSpacedPoints(43);
  function link(a,b,r,col){
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
    protein.add(col,(a[0]+b[0])/2,(a[1]+b[1])/2,.069,len*.59,r,r,Math.atan2(dy,dx));
  }
  function glycan(t,x,y){
    const attach=ease(t,3.87,4.72);
    movingSugar=null;
    for(const cube of newSugar)cube.visible=false;
    if(!attach)return;
    const pink=0xe52c70,stem=0x99265e;
    // A preassembled branched chain attaches as a unit. Later remove
    // terminal sugars one by one, then put a distinct sugar at each tip.
    const base=[x,y+.098],shift=.112*(1-attach);
    x+=shift;
    const root=[x,y+.191],fork=[x,y+.279];
    function beadAt([a,b],s=1){
      protein.add(pink,a,b,.078,.043*s*attach);
    }
    link(base,root,.014*attach,stem);link(root,fork,.014*attach,stem);
    beadAt(root);beadAt(fork);
    for(let i=0;i<2;i++){
      const sign=2*i-1, branch=[x+sign*.096,y+.345];
      const tip=[x+sign*.124,y+.45];
      link(fork,branch,.014*attach,stem);beadAt(branch);
      const loss=ease(t,16.5+i*1.45,18.05+i*1.45);
      const gain=ease(t,20+i*1.53,21.54+i*1.53);
      if(loss<1){
        const point=[tip[0]+sign*.065*loss,tip[1]+.257*loss];
        if(loss<.18)link(branch,point,.014*attach*(1-loss/.18),stem);
        beadAt(point,1-ease(loss,.56,1));
        if(loss<.85&&t>15.44&&t<19.65&&!movingSugar)movingSugar={point,sign,added:false};
      }
      if(gain>0){
        const cube=newSugar[i];cube.visible=true;
        cube.rotation.set(.15,.28,.06+sign*(1-gain)*.7);
        cube.scale.setScalar(ease(gain,0,.27));
        cube.position.set(tip[0]+sign*.064*(1-gain),tip[1]+.249*(1-gain),.073);
        if(gain>.8)link(branch,tip,.014*ease(gain,.8,1),stem);
        if(gain>.13)movingSugar={point:[cube.position.x,cube.position.y],sign,added:true};
      }
    }
  }
  let movingSugar,activeEnzyme,chainPoint;
  function molecule(t,x,y){
    protein.start();
    const fold=ease(t,2.65,4.28),length=.235+.82*ease(t,-.55,3.08);
    let prevX,prevY,prevZ;
    for(let i=0;i<folded.length;i++){
      const u=i/(folded.length-1),p=folded[i],d=u*length;
      const curl=ease(d,.24,.57);
      const [ax,ay]=site(.017*sin(d*25)+.159*curl*sin(14*d+t*.66),.835-d+.067*curl*sin(20*d));
      const xp=lerp(ax,x+p.x,fold),yp=lerp(ay,y+p.y,fold);
      const zp=lerp(.117+.046*curl*cos(d*12),p.z+.044,fold);
      if(i===33)chainPoint=[xp,yp,zp];
      const r=lerp(.036,.046,fold);
      protein.add(i%7<2?0xffb02d:0xff7908,xp,yp,zp,r);
      if(i>0&&fold<1){
        protein.add(0xff8a0e,(xp+prevX)/2,(yp+prevY)/2,(zp+prevZ)/2,.031);
      }
      prevX=xp;prevY=yp;prevZ=zp;
    }
    glycan(t,x,y);protein.finish();
  }
  // The catalytic domains face into the lumen. They approach the sugar
  // being processed, with a short tether to the cisternal membrane.
  function enzymes(t,x,y){
    activeEnzyme=null;
    for(let j=0;j<2;j++)for(let i=0;i<2;i++){
      const a=(j?20:16.5)+i*(j?1.53:1.45),sign=i*2-1;
      const t0=j?a+1.5:a;
      const k=ease(t,t0-1.45,t0-.15)*(1-ease(t,t0+.16,t0+1.52));
      if(k<.001)continue;
      const color=j?late:early;
      const px=x+sign*(.382-.147*k),py=y+.467+.24*(1-k);
      if(k>.5&&(!activeEnzyme||activeEnzyme.k<k))activeEnzyme={px,py,sign,k};
      dots.add(color,x+sign*.377,py,-.014,.044*k,.048*k,.046*k);
      dots.add(color,(px+x+sign*.381)/2,py,-.017,.084*k,.015,.018);
      for(const s of [-1,1])dots.add(color,px,py+s*.041,.01,.065*k,.055*k,.055*k,-sign*s*.57);
      dots.add(j?0xaab9f1:0x4cb69e,px+sign*.042,py,.026,.056*k,.063*k,.06*k);
    }
  }
  // Coordinates of the lumen enclosing the protein, never a path
  // interpolated straight through the intervening membranes.
  const budOffset=p=>R*ease(p,.48,1);
  function position(t){
    const f=ease(t,13.75,25);
    let x=channelX,y=channelY*(1-ease(t,4.8,6.34));
    if(t<9)x=lerp(channelX,erTip,ease(t,5.18,7.64))+budOffset(ease(t,6.2,9));
    else if(t<12){
      const u=ease(t,9,12);x=lerp(erTip+R,cis-half-R,u);y=.21*sin(PI*u);
    }else if(t<13.75)x=lerp(cis-half,cis,ease(t,12.78,13.75))-budOffset(1-ease(t,12,13.75));
    else if(t<25)x=lerp(cis,trans,f);
    else if(t<28)x=lerp(trans,trans+half,ease(t,25,26.51))+budOffset(ease(t,25,28));
    else if(t<32.5){
      const u=ease(t,28,32.5);x=lerp(trans+half+R,pmX-R,u);y=.261*sin(PI*u);
    }else{
      const out=ease(t,34.04,39.5);
      x=pmX-budOffset(fusion(t))+1.44*out;y=.28*out;
    }
    return {x,y,f};
  }
  const phases=[
    [0,'粗面小胞体での翻訳','小胞体膜の細胞質側に付いたリボソームが、mRNAを読み、アミノ酸をつなぎます。'],
    [1.9,'伸びるポリペプチド鎖','オレンジ色の鎖が、合成されながら粗面小胞体の内側（内腔）へ伸びます。'],
    [3.8,'折りたたみと糖鎖の付加','内腔で鎖が折りたたまれます。このタンパク質には、枝分かれした糖鎖が付きます。'],
    [7,'輸送小胞ができる','小胞体の膜がふくらみ、タンパク質を包んだ小さな袋がくびれて離れます。'],
    [9,'ゴルジ体へ運ぶ','輸送小胞は、タンパク質を包んだままゴルジ体の入口（シス面）に向かいます。'],
    [11.95,'ゴルジ体のシス面に到着','輸送小胞の膜がゴルジ体の膜と融合し、タンパク質が袋の内側へ移ります。'],
    [13.65,'ゴルジ体の構造','平たい袋が重なっています。タンパク質を包む袋が、シス側からトランス側へと変化します。'],
    [15.7,'ゴルジ体での化学修飾 ①','酵素が糖鎖の先の糖（ピンクの丸）を切り取ります。枝の長さに注目しましょう。'],
    [19.65,'ゴルジ体での化学修飾 ②','別の酵素が、糖鎖の先に新たな糖（青い四角）を付けます。'],
    [23.55,'糖鎖が変化したタンパク質','糖鎖の先に青い四角が残っています。このタンパク質はゴルジ体の出口へ進みます。'],
    [25,'トランス側での仕分け','行き先ごとにタンパク質が仕分けられます。追っている分子は分泌小胞に入ります。'],
    [28,'分泌小胞が細胞膜へ','分泌小胞はゴルジ体から離れ、修飾されたタンパク質を細胞膜まで運びます。'],
    [31,'分泌小胞と細胞膜の接触','分泌小胞が細胞膜に近づきます。小胞の内側は、次にどことつながるでしょうか。'],
    [32.5,'膜融合と開口','小胞の膜と細胞膜が融合して孔が開き、小胞の内側が細胞外とつながります。'],
    [34.55,'エキソサイトーシス（開口分泌）','開いた孔から糖タンパク質が細胞外へ出ます。小胞の膜は細胞膜の一部になります。'],
    [37.3,'分泌された糖タンパク質','ゴルジ体で糖鎖が変化したタンパク質が、細胞の外に放出されました。']
  ];
  function guide(t,o,x,y){
    const name=tag,orange='#a04705',pink='#a71752',blue='#2748aa';
    const bodyY=y-.137;
    const cargo=(slot,what='タンパク質')=>name(what,x-.087,bodyY,.085,slot,orange);
    if(!o.follow){
      api.fit(-.88,0,0,18.1,7.35);
      name('粗面小胞体',wall(3,1,2.36),2.36,0,'t18');
      name('ゴルジ体',.47,1.75,0,'t53');
      name('細胞膜',pmX,1.49,0,'t85');
      if(t<3.7)name('伸びる鎖',...chainPoint,'b24',orange);
      else cargo(t<9?'b24':t<27?'b48':'b76','追うタンパク質');
      return;
    }
    // Smooth camera travel is driven by time as well as position. The wide
    // intervals establish the stacks before closing in on each reaction.
    const shots=[
      [0,-2.08,-channelY,7.18,5.9],[.84,-2.08,-channelY,7.18,5.9],
      [1.97,.32,.055,2.6,1.94],[3.52,.32,.055,2.6,1.94],
      [4.9,0,.064,2.38,1.65],[5.42,0,.064,2.38,1.65],
      [7.15,-.12,0,3.56,2.21],[8.8,0,0,3.56,2.21],
      [10.03,.4,0,4.3,2.88],[11.86,.32,0,3.15,2.08],[12.5,.32,0,3.15,2.08],
      [13.83,1.66,0,6.48,5.63],[14.3,1.66,0,6.48,5.63],
      [16,0,.067,1.99,1.21],[23.36,0,.067,1.99,1.21],
      [25,-1.5,0,6.15,5.5],[25.28,-1.5,0,6.15,5.5],
      [26.72,.06,0,3.1,2.05],[27.91,.06,0,3.1,2.05],
      [29,.2,0,4.5,2.8],[29.55,.2,0,4.5,2.8],
      [31.6,.25,0,2.9,1.92],[34.6,.25,0,2.9,1.92],
      [36.06,0,0,3.2,2.1],[38.05,-.58,0,3.5,2.38],[40,-.58,0,3.5,2.38]
    ];
    const k=shots.findIndex(s=>s[0]>=t),b=shots[k],a=shots[Math.max(0,k-1)];
    const mix=i=>lerp(a[i],b[i],k?ease(t,a[0],b[0]):0);
    api.fit(x+mix(1),y+mix(2),0,mix(3),mix(4));
    if(t<1.18){
      name('核膜',outerX(1.83),1.83,0,'t18');
      name('リボソーム',...site(0,.83),.07,'t73');
      name('粗面小胞体の内腔',wall(2,1,1.28)-.15,-1.28,0,'b24');
      name('伸びる鎖',...chainPoint,'b79',orange);
    }else if(t<3.8){
      name('リボソーム',...site(-.12,.81),.09,'t22');
      name('mRNA',...site(.46,.834),.10,'t77');
      name('粗面小胞体の内腔',channelX-.24,channelY-.37,0,'b24');
      name('伸びる鎖',...chainPoint,'b79',orange);
    }else if(t<6.56){
      name('小胞体膜',wall(last,-1,y+.4),y+.4,0,'t20');
      if(t>4.15)name('糖鎖',x+.075+.112*(1-ease(t,3.87,4.72)),y+.209,.07,'t74',pink);
      cargo('b40');
    }else if(t<11.15){
      if(t<9.44)name('粗面小胞体',wall(last,1,.74),.74,0,'t19');
      if(t>9.44)name('ゴルジ体',cis+.06,.85,0,'t81');
      if(t<7.95){
        const [u,v]=port(flatER,1,ease(t,6.2,9))[22];
        name('ふくらむ膜',u,v,0,'t75');
      }else name('輸送小胞',x+.18,y+.46,0,t<9.44?'t75':'t20');
      cargo('b50');
    }else if(t<13.35){
      if(t<12.75)name('輸送小胞',x-.25,y+.427,0,'t20');
      else name('融合した膜',cis-half,.48,0,'t20');
      name('ゴルジ体・シス面',cis,.78,0,'t75');
      cargo('b42');
    }else if(t<15.17 || (t>=24.15&&t<25.91)){
      name('シス面（入口）',cis+.22,1.41,0,'t21');
      name('トランス面（出口）',trans+.14,1.22,0,'t77');
      cargo(t<20?'b24':'b75');
      name('同じ槽の縁',lerp(cis,trans,ease(t,13.75,25))+(t<20?.39:-.11),-1.43,0,t<20?'b74':'b24','#90430a');
    }else if(t<24.15){
      if(movingSugar){
        const {point,sign,added}=movingSugar;
        name(added?(t>23.1?'加わった糖':'新たに付く糖'):'外れる糖',...point,.073,sign<0?'t26':'t74',added?blue:pink);
        name('糖鎖',x-sign*.096,.208,.074,sign<0?'t74':'t26',pink);
      }else name('短くなった糖鎖',x,.139,.074,'t50',pink);
      if(activeEnzyme){
        const {px,py,sign}=activeEnzyme;
        name('酵素',px+sign*.025,py-.035,.016,sign<0?'b17':'b83');
      }
      cargo('b50');
    }else if(t<30.28){
      if(t<29.27)name('トランス面',trans,.76,0,'t20');
      if(t<26.65){
        const [u,v]=port(()=>trans+half,1,ease(t,25,28))[21];
        name('ふくらむ膜',u,v,0,'t75');
      }else name('分泌小胞',x+.14,y+.47,0,'t75');
      cargo('b47');
    }else{
      name('細胞膜',pmX,.69,0,t<32.5?'t72':'t27');
      if(t<32.5)name('分泌小胞',x-.23,y+.447,0,'t21');
      else if(t<35.2){
        const [u,v]=port(()=>pmX,-1,fusion(t))[36];
        name(t<32.93?'膜の融合':'開口部',u,v,0,'t77');
      }
      if(t<35.2)name('細胞外',pmX+.46,y-.34,0,'b82','#835614');
      else{
        name('細胞外',Math.max(pmX+.51,x+.16),y+.42,0,'t79','#835614');
        const [u,v]=port(()=>pmX,-1,fusion(t))[8];
        name('小胞由来の膜',u,-v,0,'b23');
      }
      cargo(t<35.2?'b30':'b74',t<37.3?'糖タンパク質':'分泌された分子');
    }
  }
  // A second, wider camera pass uses the very same molecules and surfaces.
  // This time the whole stack remains visible while its enzymes turn over.
  function modelTime(t){
    const stops=[[0,1.35],[2.4,4.4],[4.6,9],[6,12],[8,13.75],[12,18.45],
      [14.35,21.1],[18,24.4],[19.6,25.7],[21.75,28],[24,30.9]];
    const j=stops.findIndex(a=>a[0]>=t);
    if(j<=0)return j<0?30.9:1.35;
    const [a,p]=stops[j-1],[b,q]=stops[j];
    return lerp(p,q,(t-a)/(b-a));
  }
  const modelText=[
    [0,'粗面小胞体の層状構造','核膜の丸みに沿って平たい袋が重なり、細胞質側に紫色のリボソームが並びます。'],
    [2.4,'核膜から続く内腔','核膜の外膜は小胞体の膜に続きます。内膜と外膜の間の空間は、小胞体の内腔につながります。'],
    [4.55,'粗面小胞体からゴルジ体へ','オレンジ色のタンパク質を包んだ輸送小胞が、ゴルジ体に近づきます。'],
    [6,'シス槽が積荷を受け取る','入口側の若い槽に輸送小胞が融合します。茶色の縁が追跡する槽の目印です。'],
    [8.2,'同じ槽を追ってみよう','タンパク質は同じ袋の中にあります。シス側に新しい槽ができます。'],
    [9.75,'別の酵素を受け取る','先に成熟した槽から、紫色の酵素を載せた小胞が追跡中の槽へ戻ります。'],
    [12,'中間槽へと成熟する','緑の酵素の一部が小胞で若い槽へ戻り、追跡中の槽で働く酵素が入れ替わります。'],
    [14.4,'糖鎖を加工する酵素の変化','糖を切り取る酵素に続き、別の酵素が新たな糖を付けます。積荷は同じ槽の中です。'],
    [18,'トランス槽へと成熟する','出口側で糖鎖の加工が進み、役目を終えた酵素の一部は若い槽へ戻ります。'],
    [19.65,'仕分けと分泌小胞の形成','出口側の膜がふくらみ、糖タンパク質を包む分泌小胞ができます。'],
    [21.75,'槽の膜が小胞に分かれる','分泌小胞が離れ、成熟した槽は小さくなります。シス側には次の槽が育っています。']
  ];
  function orient(t,model){
    const earlyView=model?(1-ease(t,3.4,5.53)):(1-ease(t,.25,1.69));
    const pivot=v(-6.14,0,0);
    main.rotation.set((model?.33:.12)*earlyView,earlyView*(model?-.41+.52*ease(t,0,3.6):-.12),0);
    main.position.copy(pivot).sub(pivot.clone().applyQuaternion(main.quaternion));
  }
  function world(x,y,z){return v(x,y,z).applyQuaternion(main.quaternion).add(main.position)}
  function tag(name,x,y,z,slot,tint){
    const a=world(x,y,z);api.label(name,a.x,a.y,a.z,slot,tint);
  }
  function modelGuide(u,t,o,x,y,f){
    const passage=ease(u,4.05,6.0),out=ease(u,19.2,23.35);
    const travel=(u,a,b)=>ease(u,a,a+.63)*(1-ease(u,b-.63,b));
    const dy=-.39*travel(u,9.5,11.96)+.51*travel(u,11.96,14.44)+.51*travel(u,17.75,20.71);
    const a=world(lerp(-6.64,.69,passage)+out*.78,dy,0);
    const zoom=+o.follow, crop=zoom*.35;
    const focus=world(x,y,0);
    if(returning){
      const {x:px,y:py,isLate,trail}=returning;
      focus.x=lerp(focus.x,px,returning.pan);focus.y=lerp(focus.y,py*.56,returning.pan);
      if(api.trace)api.trace(trail,isLate?'#6039aa':'#126849',[px,py,.03]);
    }
    a.lerp(focus,zoom*.83);
    api.fit(a.x,a.y,a.z,(7.42-.82*passage+.71*out)*(1-crop),(5.83-.21*passage)*(1-crop));
    const amber='#90430a',orange='#a84905';
    if(u<4.5){
      if(u<2.4){
        tag('リボソーム',wall(last,1,2.46)+.09,2.46,0,'t70');
        tag('核膜の外膜',outerX(1.82),1.82,0,'t21');
        tag('平たい袋',wall(last,1,2.37)-.16,-2.37,0,'b73');
        tag('層のつながり',wall(1,1,gap)+.17,mouths[2]-gap,0,'b23');
      }else{
        tag('核膜の内膜',nx+(rx-.26)*sqrt(1-(1.13/(ry-.24))**2),1.13,0,'t19');
        tag('核膜の外膜',outerX(1.82),1.82,0,'t72');
        tag('内膜と外膜の間',outerX(-.67)-.13,-.67,0,'b21');
        tag('小胞体の内腔',-4.74,-.41,0,'b74');
      }
    }else if(u<6.85){
      tag('輸送小胞',x-.24,y+.42,0,'t22');
      tag('シス槽',cis+.19,1.57,0,'t72',amber);
      tag('タンパク質',x,y-.13,.1,'b37',orange);
    }else{
      const top=returning?.direction===1;
      const h=top?'b':'t', back=top?'t':'b';
      const q=u<14.4?20:80;
      const current=u<12?'シス槽':u<18?'中間槽':'トランス槽';
      if(u<21.75){
        const pos=lerp(cis,trans,f);
        const side=top?-1:1;
        const small=o.follow&&returning;
        const idY=side*(small?.56:1.33);
        const height=2.34+.18*sin(f*PI)+.1*sin(10*f+.3);
        const a=Math.abs(idY)/height;
        const edgeX=pos+.49*a*a+.029*sin(Math.abs(idY)*3+f*2)+(q===20?-1:1)*half*(1-.37*ease(a,.23,.66));
        tag(current+'（追跡中）',edgeX,idY,0,h+q,amber);
      }else tag('分泌小胞',x-.2,y+.45,0,'t78');
      if(returning){
        const {x:px,y:py,isLate}=returning;
        tag('酵素を運ぶ小胞',px,py,.04,back+(u<14.4?82:18),isLate?'#6740a4':'#125e48');
      }else if(u<10)tag('トランス側',trans+.25,1.69,0,'t78');
      else if(u>=14.4)tag('若い槽',cis+.12,.87,0,top?'b20':'t20');
      tag('タンパク質',x,y-.13,.092,returning?(h+(q===20?78:22)):('b'+q),orange);
    }
    const [,title,caption]=modelText.reduce((a,b)=>u>=b[0]?b:a);
    api.status(title,caption);
  }

  function overview(u,o){
    const model=o.mode===1,t=model?modelTime(u):u;
    orient(u,model);
    const {x,y,f}=position(t);
    dots.start();
    roughER(t,o);translationSite(t);golgi(t,o,f);
    ev.draw(t>=9&&t<12?sphere(x):null,o);ev.parent.position.y=y;
    cellSurface(t,o,x,y);
    molecule(t,x,y-.137);enzymes(t,x,y-.137);
    dots.finish();
    if(model){modelGuide(u,t,o,x,y,f);return}
    guide(t,o,x,y);
    const phase=phases.reduce((prev,next)=>t>=next[0]?next:prev);
    api.status(phase[1],phase[2]);
  }
  // Untimed cutaway. Share the curved cisternae, ribosomes and vesicle
  // profiles, without the plasma membrane or a highlighted maturing sac.
  const carryX=-2.77,carry=sphere(carryX),outgoing=sphere(3.62);
  function inspect(o){
    main.rotation.set(.08,-.09,0);main.position.set(0,0,0);
    dots.start();
    roughER(0,o);golgi(14,o,.5);
    plasma.draw(null,o);retro.draw(null,o);fluid.forEach(draw=>draw(null));
    ev.draw(carry,o);ev.parent.position.y=0;
    sv.draw(outgoing,o);sv.parent.position.y=-.96;
    // Small carriers near the edges of the Golgi stack.
    if(o.section===0||o.section===2)for(const [x,y,z,r] of [[-1.6,2.09,-.16,.18],[-.66,-2.79,-.13,.145],[1.85,2.98,-.18,.176],[3.11,1.84,-.07,.213],[3.43,1.44,.04,.115]]){
      dots.add(0x288f88,x,y,z,r);
      dots.add(0x92dfd2,x,y,z+r*.38,r*.79)
    }
    const inside=o.cut||o.transparent;
    // Both carriers contain an example glycoprotein. The outgoing one
    // has the modified sugar chain also seen at the trans face in motion.
    if(inside){
      molecule(10,carryX,-.137);
      for(const p of folded)protein.add(amino,3.62-p.x,-1.097+p.y,.044-p.z,.046);
      glycan(26,3.62,-1.097);protein.finish()
    }else{
      protein.start();protein.finish();
      for(const cube of newSugar)cube.visible=false
    }
    dots.finish();
    const fit=(x,y,z,w,h)=>{const a=world(x,y,z);api.fit(a.x,a.y,a.z,w,h)};
    const nuc='#515688',blue='#266594',purple='#583995',green='#106f68',violet='#625392';
    const face=v(0,0,1).applyQuaternion(main.quaternion).applyQuaternion(o.rotation);
    const open=inside&&(o.transparent||face.z>.55);
    // Looking in from a short end puts one stack in front of the
    // other. Hide leaders when the cutaway no longer faces the viewer.
    const mark=(...a)=>{if(o.names&&face.z>.49)tag(...a)};
    const cisTag=()=>mark('シス面',cis-.034,1.28,0,'t15',green);
    const transTag=()=>mark('トランス面',trans+.34,1.27,0,'t79',violet);
    const riboTag=slot=>mark('リボソーム',...(slot[0]==='t'?upperRibo:lowerRibo),slot,purple);
    if(o.section===1){
      fit(-6.66,0,0,7.12,6.39);
      mark('核膜の外膜',outerX(1.86),1.86,0,'t20',nuc);
      riboTag('t77');
      if(open){
        mark('核膜と続く部分',-8.21,-gap,0,'b21',blue);
        mark('小胞体の内腔',-4.77,-.64,0,'b77',blue)
      }
      api.status('核膜から続く粗面小胞体','核膜の外膜は小胞体の膜に続きます。平たい袋が層状に重なり、細胞質側にリボソームが付いています。')
    }else if(o.section===2){
      fit(.76,0,0,7.57,5.98);
      cisTag();transTag();
      mark('ゴルジ槽',.66,-1.52,0,'b32',green);
      mark('分泌小胞',3.62,-1.43,0,'b82',violet);
      api.status('ゴルジ槽の重なり','平たい袋の一つ一つがゴルジ槽です。シス面で小胞体からのタンパク質を受け取り、トランス面側で仕分けて送り出します。')
    }else if(o.section===3){
      fit(carryX,0,0,5.53,3.87);
      mark('小胞体の膜',flatER(1.06),1.06,0,'t18',blue);
      mark('シス面',cis-.034,1.28,0,'t82',green);
      mark('輸送小胞',carryX-.391,-.311,0,'b22',blue);
      if(open)mark('糖タンパク質',carryX,-.137,.116,'b77','#9a4207');
      api.status('小胞体とゴルジ体の間','小胞体の膜から出芽した輸送小胞です。膜で囲まれた内側に、分泌されるタンパク質が入っています。')
    }else{
      fit(-4.44,0,0,18.34,7.89);
      mark('核',nx,1.45,0,'t12',nuc);
      mark('粗面小胞体',wall(2,-1,2.17),2.17,0,'t42',blue);
      mark('ゴルジ体',.79,2.28,0,'t77',green);
      riboTag('b32');
      mark('輸送小胞',carryX,-.47,0,'b60',blue);
      mark('分泌小胞',3.62,-1.43,0,'b88',violet);
      api.status('粗面小胞体とゴルジ体','核膜から続く青い袋が粗面小胞体です。輸送小胞が、小胞体からゴルジ体へタンパク質を運びます。')
    }
  }
  // Section through a membrane-bound ribosome in the elongation phase.
  const riboL=mat(0x6656b7,.76),riboS=mat(0x9780dc,.8),channel=mat(0x1e909c);
  const lobes=group(detail);
  const lobeFront=group(detail);
  for(let j=0;j<2;j++){
    const m=j?riboS:riboL;
    const a=j?1.86:2.27,h=j?.69:.89,y=j?2.48:.77;
    for(let k=0;k<2;k++){
      const q=mesh(k?lobeFront:lobes,new T.SphereGeometry(1,46,24,k?0:PI,PI),m,0,y,0);
      q.scale.set(a,h,1.39);
      const xyz=q.geometry.attributes.position;
      for(let i=0;i<xyz.count;i++){
        const x=xyz.getX(i),y=xyz.getY(i),z=xyz.getZ(i),d=1+.072*sin(7*x+4*y)*cos(6*z)+.047*sin(11*y-3*z)*sin(6*x+4*z);
        xyz.setXYZ(i,x*d,y*d,z*d);
      }
      q.geometry.computeVertexNormals();
    }
    for(let i=0;i<9;i++){
      const u=(i-4)*.19;
      ell(lobes,m,u*a,y+(j?.4:-.48)*sqrt(1-u*u),-.32,.48+.12*cos(i*2),.38,.61);
    }
  }
  const erSheets=[ER,erlumen].map(m=>[grid(detail,m,20,16),grid(detail,m,20,16)]);
  const trna=[mat(0x45c29e),mat(0x128f9c),mat(0x39ab8b)],codeColors=[0xffdf7b,0x169aa4,0xf692aa,0x59a6dd];
  const carriers=trna.map((m)=>{
    const g=group(detail);
    tube(g,m,.098,[[0,1.47,0],[0,1.25,0],[.07,.74,0],[.18,.48,0],[-.15,.36,0],[-.66,.33,0]]);
    tube(g,m,.058,[[.21,1.45,0],[.19,1.06,-.04],[.31,.53,.03],[.22,.28,.03],[-.26,.25,0],[-.66,.3,0]]);
    for(let i=0;i<3;i++)ell(g,m,(i-1)*.166,1.51,.06,.068,.086,.062);
    const aa=ell(g,cargoColor,-.76,.32,0,.148);
    return {g,aa};
  });
  const detailGlycan=group(detail);
  tube(detailGlycan,glycoColor,.052,[[0,0,0],[-.28,-.09,0],[-.47,-.24,0],[-.63,-.1,0]]);
  for(const [x,y] of [[0,0],[-.28,-.09],[-.47,-.24],[-.63,-.1],[-.65,-.39]])ell(detailGlycan,glycoColor,x,y,0,.108);
  for(let j=0;j<2;j++){
    const c=ell(detail,channel,j?.43:-.43,-.88,-.01,.22,.71,.33);c.rotation.z=j?.09:-.09;
    const d=ell(detail,channel,j?.65:-.65,-.89,-.34,.15,.54,.28);d.rotation.z=j?.17:-.17;
  }
  function tr(t,o){
    particles.start();
    lobeFront.visible=!o.cut; riboL.opacity=o.transparent?.26:.72;riboS.opacity=o.transparent?.3:.79;
    shells([ER,erlumen],o.transparent?.33:1);
    function plane(u,w,k){let x=(u-.5)*14.3,z=(w-1)*(o.cut?1:2)*3+(o.cut?0:3);return [x,-.58-k*.61+.111*cos(x*1.23+t*.58)+.048*sin(z*2.6+x),z]}
    const channelPlane=(u,w,k,side)=>{
      const [x,y,z]=plane(u,w,k);
      const gap=.47*ease(z,-.56,0)*(1-ease(z,0,.56));
      return [x+side*gap*(1-ease(Math.abs(x),0,2)),y,z];
    };
    erSheets.forEach((pair,k)=>pair.forEach((gridPart,j)=>gridPart((u,w)=>channelPlane((u+j)/2,w,k,j?1:-1))));
    for(let i=-42;i<=42;i++)if(Math.abs(i)>4){
      let x=i*.167;
      for(let k=0;k<2;k++){
        const y=plane(x/14.3+.5,1,k)[1];
        particles.add(k?0x428cc9:0x7ec9ed,x,y,0,.084);
        particles.add(0xc3e5f5,x+.018,y+(k?.162:-.162),-.05,.045,.169,.041);
        particles.add(0xa6d3ee,x-.044,y+(k?.162:-.162),-.05,.027,.169,.041);
      }
    }
    // A repeating three-second elongation cycle. The mRNA advances by one codon.
    const step=Math.floor(t/3),p=t/3-step, advance=ease(p,.58,.89), transfer=ease(p,.4,.57);
    const mrY=x=>1.79+.33*sin(x*1.43+t*.74)*ease(Math.abs(x),1.74,4.89);
    for(let i=-8;i<=8;i++)for(let j=0;j<3;j++){
      const x=(i-advance)*.81+(j-1)*.208,y=mrY(x);
      const val=codeColors[((i+step+23)*7+j*3)%4];
      particles.add(0x225e73,x,y,.21,.159,.074,.09);
      if(j===2)particles.add(0x225e73,x+.196,mrY(x+.196),.21,.135,.063,.081);
      particles.add(val,x,y-.112,.22,.074,.119,.072);
    }
    for(let i=0;i<3;i++){
      const {g,aa}=carriers[i],id=((i-step)%3+3)%3;
      const incoming=id===1?1-ease(p,.04,.35):0,outgoing=id===2?ease(p,.21,.68):0;
      const ex=incoming-outgoing;
      g.position.set(.81*(id===2?-1:id)-.81*advance+4.66*ex,.18+ex*.36+incoming*.24,1.5*Math.abs(ex)+.35);
      g.rotation.z=-.3*ex;
      g.scale.setScalar(1-Math.abs(ex)*.999);
      aa.visible=id===1&&p<.57;
    }
    const pickup=transfer-advance, count=7+step+transfer;
    let X,Y,Z;
    for(let i=0;i<=70;i++){
      const u=i/70,s=Math.max(0,u*count-10), unfolded=Math.min(u*count,10);
      X=-.71+.81*pickup;Y=.49;Z=.45;
      const entry=clamp(unfolded/4);
      X=lerp(X,0,entry)+.065*sin(unfolded*2+t)*entry+.62*sin(s*1.17+t*.31)*ease(s,0,1.7);
      Y-=unfolded*.225+.205*s+.21*sin(2.1*s+t*.7)*ease(s,0,1.7);
      Z=lerp(.43,.03,entry)+.068*sin(unfolded*1.7+t*.9)+.33*sin(1.5*s+t*.6)*ease(s,0,1.7);
      particles.add(i%6<4?amino:0xffb24f,X,Y,Z,.114);
    }
    detailGlycan.position.set(X,Y,Z);detailGlycan.scale.setScalar(ease(t,14,16));
    particles.finish();
    if(o.follow)api.focus(X,Y,Z,1.73);
    api.label('mRNA（5′ → 3′）',4.38,mrY(4.38),.12);
    api.label('リボソーム',-1.42,2.45,-.16);
    api.label('tRNA',.19,1.07,.33);
    api.label('小胞体膜',-4,-.96,0);
    api.label('ポリペプチド鎖',X,Y,Z);
    if(p<.38)api.status('アミノ酸の運搬','コドンに対応するtRNAが、次のアミノ酸を運びます。');
    else if(p<.59)api.status('ペプチド結合の形成','伸びてきた鎖が、次のアミノ酸と結合します。');
    else api.status('リボソームの転位','リボソームがmRNA上を1コドン進み、鎖が小胞体内腔へ伸びます。');
  }
  return (t,o)=>{
    main.visible=o.mode!==2;detail.visible=o.mode===2;
    if(o.mode===3)inspect(o);else if(o.mode===2)tr(t,o);else overview(t,o);
  };
};
