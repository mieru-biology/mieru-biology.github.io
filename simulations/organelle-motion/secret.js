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
  function pool(p,max){
    const q=new T.InstancedMesh(bead,mat(0xffffff),max), dummy=new T.Object3D(), col=new T.Color();
    p.add(q);q.frustumCulled=false;q.count=0;q.instanceMatrix.setUsage(T.DynamicDrawUsage);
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
  // Double nuclear envelope and pores on the visible face of the nucleus.
  const nucleus=group(main,-7.78,.02,-.67);
  const nucMat=mat(0x8a8fc8), nucOut=mat(0x8cbded,.48);
  ell(nucleus,nucMat,0,0,0,1.6,2.83,1.68);ell(nucleus,nucOut,0,0,0,1.73,2.94,1.79);
  const poreGeo=new T.TorusGeometry(.13,.045,8,16), poreMat=mat(0x4b649e);
  for(let i=0;i<8;i++){
    let a=.23+.63*(i%2),b=(i-3.5)*.28;
    const q=mesh(nucleus,poreGeo,poreMat,1.73*sin(a)*cos(b),2.94*sin(b),1.79*cos(a)*cos(b));
    q.rotation.set(-b*.62,a,0);
  }
  // A membrane is built from rings (x, half-height, half-depth, centre y).
  // The same meridian supplies the cut rim, bud, lumen and membrane lipids.
  const R=.5, erTip=-4, channelX=-5.07, cis=-1.35, trans=2.25, half=.38, pmX=5.85;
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
      const alpha=o.transparent?.24:o.cut?1:.73;
      shells([coat],pm?.48*alpha:alpha);
      shells([edge],o.transparent?.55:1);
      coat.emissive.copy(coat.color).multiplyScalar(.12+glow);
      if(!update)return;
      sheet((u,w)=>{
        const [x,r,d,y]=path[Math.round(u*n)],a=w*(o.cut?PI:tau);
        // The curvature of the stack follows its height. Recess the
        // rear wall so it cannot obscure the neighbouring cisterna.
        return [stacked?x-.49*(r/2.42)**2*sin(a)**2:x,y+cos(a)*r,-sin(a)*d];
      });
      // Top and bottom cut edges have rounded faces, including at a fusion pore.
      rim.visible=o.cut;
      if(o.cut){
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
  const flatER=r=>erTip-.19*(r/R)**3;
  const erEnd=()=>sample(46,u=>ring(flatER(R*u),R*u));
  const erY=(x,k)=>.071*sin(3*(x-channelX)+k*.48)+.025*sin(5*(x-channelX));
  function erPath(k,p){
    const active=k===0;
    const face=p?port(flatER,1,p):erEnd();
    const body=sample(44,u=>{
      const x=lerp(flatER(R),-6.92,u);
      const r=.5+.11*ease(u,0,.16)+.026*sin(11*u);
      const q=ease(u,0,.19);
      return ring(x,r,r+q*.89,erY(x,k)*q);
    });
    const end=sample(12,u=>{
      const [x,r,z,y]=body[44];
      return ring(x-.39*sin(u*PI/2),r*cos(u*PI/2),z*cos(u*PI/2),y);
    });
    return join(face,body,end).map(([x,r,z,y])=>{
      const s=active?1:.72, offset=active?0:.26*k;
      return ring(x+offset,r*s,z,1.92*k+(y+.12*k*ease(x,-5.7,-4.1)));
    });
  }
  const restER=[-1,0,1].map(k=>erPath(k,0));
  const rough=[-1,0,1].map(k=>membrane(102,k?0x70b4dc:0x84caff,0x327fbe));
  const protColor=0x5b489e;
  function roughER(t,o){
    const p=t<9?ease(t,6.2,9):0;
    rough.forEach(({draw},j)=>{
      const k=j-1;
      draw(!k&&p?erPath(0,p):restER[j],o);
      // The exit site at the right end is free of ribosomes.
      for(const side of [-1,1])for(let row=-2;row<=(o.cut?0:2);row++){
        for(let i=0;i<9;i++){
          const x=-6.56+.244*i+.026*sin(i*16+row*8)+k*.26;
          const z=.49*row-.04;
          if(!k&&side>0&&Math.abs(x-channelX)<.56&&Math.abs(z)<.63)continue;
          const u=(flatER(R)-x+k*.26)/2.73;
          const r=(.5+.11*ease(u,0,.16)+.026*sin(11*u))*(k?.72:1);
          const dz=r+.89*ease(u,0,.19);
          if(Math.abs(z)>dz*.8)continue;
          const y=1.92*k+erY(x-k*.26,k)*ease(u,0,.19)+.12*k*ease(x-k*.26,-5.7,-4.1)+side*r*sqrt(1-(z/dz)**2);
          const s=.077+.008*sin(i*6.7+j*9+row);
          dots.add(protColor,x,y+side*.082,z,s*1.25,s*.98,s);
          dots.add(lilac,x+.014,y+side*.178,z,s,s*.66,s*.9);
        }
      }
    });
  }
  // The ribosome's large subunit faces the membrane. The strand of mRNA
  // advances between the subunits, on the cytosolic side only.
  function translationSite(t){
    const x=channelX,release=ease(t,4.3,5.5),dy=.18*release;
    const size=1-release;
    for(const s of [-1,1]){
      dots.add(0x126b98,x+.085*s,.592,0,.045,.122,.08,.08*s);
      if(!size)continue;
      dots.add(0x5c4da2,x+.085*s,.796+dy,-.05,.17*size,.133*size,.14*size);
      dots.add(0x7861b7,x+.173*s,.775+dy,.04,.073*size,.094*size,.082*size);
    }
    if(!size)return;
    dots.add(0x6a56b3,x,.77+dy,-.115,.20*size,.137*size,.11*size);
    dots.add(0xa48ce0,x-.032,1.012+dy,-.03,.18*size,.103*size,.17*size);
    dots.add(0x876dc5,x+.092,1.003+dy,.023,.089*size,.079*size,.087*size);
    const col=[0x1d9e96,0xeb8d9c,0xe6b54c,0x48a7d4];
    for(let i=-19;i<20;i++){
      const a=.042*(i-((Math.min(t,4.2)*4)%4)),w=(1-ease(Math.abs(a),.55,.69))*(1-release);
      const y=.909+.069*sin(8*a+1.2)*ease(Math.abs(a),.15,.42);
      if(w>.002){
        dots.add(0x144963,x+a,y+dy,.091,.036*w,.016*w,.018*w);
        dots.add(col[(i+20)%4],x+a,y+dy+.025,.09,.014*w,.021*w,.014*w);
      }
    }
  }
  // One identifiable cisterna matures from cis to trans. Neighbours are
  // formed on the left and disperse on the right, never traversing cargo.
  const stack=Array.from({length:9},(_,i)=>membrane(i===4?148:56,0x57cbbf,0x158477,false,true));
  const cisColor=new T.Color(0x6ed6bc),transColor=new T.Color(0x27a3ae);
  const pale=new T.Color(0xcaf9e7);
  function golgi(t,o,f){
    for(let i=-4;i<=4;i++){
      const g=stack[i+4],q=f+i*.25,active=i===0;
      const size=ease(q,-.22,.015)*(1-ease(q,.985,1.22));
      if(!active&&size<.008){g.draw(null,o);continue}
      const s=active?1:size, x=lerp(cis,trans,q);
      const h=(2.34+.18*sin(q*PI)+.1*sin(10*q+.3))*s;
      const width=active?half:.229;
      const portActive=active&&((t>=12&&t<13.75)||(t>25&&t<28));
      if(!portActive&&g.lastF===f&&g.cached){
        g.draw(g.cached,o,s,active?.19:0);continue;
      }
      const warp=r=>s*(.49*(r/h)**2+.029*sin(r*3+q*2)*ease(r,.45,1.55));
      const shell=(r,side)=>{
        const b=r/h;
        const d=width*(1-.37*ease(b,.23,.66))+.086*ease(b,.63,.86);
        return x+warp(r)+side*d*s;
      };
      function face(side){
        const wall=r=>shell(r,side),p=side<0?(t>=12?1-ease(t,12,13.75):0):(t<28?ease(t,25,28):0);
        const cap=active?(p?port(wall,side,p):sample(46,u=>ring(wall(R*u),R*u))):[];
        const outer=sample(28,u=>{
          const r=lerp(active?R:0,h,sin(PI*u/2)),b=r/h;
          const xx=lerp(wall(r),x+warp(r),1-sqrt(1-clamp((b-.868)/.132)**2));
          return ring(xx,r,r*(1-.34*ease(r,.5,1.5)));
        });
        return cap.length?join(cap,outer):outer;
      }
      g.coat.color.copy(cisColor).lerp(transColor,clamp(q));
      if(active)g.coat.color.lerp(pale,.44);
      g.edge.color.copy(g.coat.color).multiplyScalar(active?.33:.48);
      const path=join(face(-1),face(1).reverse());
      if(!portActive){g.lastF=f;g.cached=path}
      g.draw(path,o,s,active?.19:0);
    }
    // Small peripheral carriers move back towards earlier cisternae.
    for(let i=0;i<12;i++){
      const u=(i*.37+t*.09)%1,s=sin(PI*u),r=(.067+.032*(i%3))*s;
      const x=lerp(2.96,-1.31,u),y=(i%2?1:-1)*(2.19+.68*s+.16*sin(7*i+u*4));
      dots.add(0x389e9c,x,y,-.19,r);
      dots.add(0x8be6ce,x,y,-.19+.63*r,r*.72);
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
      const xp=x+lerp(.017*sin(d*25)+.159*curl*sin(14*d+t*.66),p.x,fold);
      const yp=lerp(.835-d+.067*curl*sin(20*d),y+p.y,fold);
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
      const color=j?0x596aa7:0x148870;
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
    let x=channelX,y=0;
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
    const name=api.label,orange='#a04705',pink='#a71752',blue='#2748aa';
    const bodyY=y-.137;
    const cargo=(slot,what='タンパク質')=>name(what,x-.087,bodyY,.085,slot,orange);
    if(!o.follow){
      name('粗面小胞体',-5.55,1.93,0,'t18');
      name('ゴルジ体',.47,1.75,0,'t53');
      name('細胞膜',pmX,1.49,0,'t85');
      if(t<3.7)name('伸びる鎖',...chainPoint,'b24',orange);
      else cargo(t<9?'b24':t<27?'b48':'b76','追うタンパク質');
      return;
    }
    // Smooth camera travel is driven by time as well as position. The wide
    // intervals establish the stacks before closing in on each reaction.
    const shots=[
      [0,-.25,.12,5.25,4.62],[.48,-.25,.12,5.25,4.62],
      [1.97,0,.33,2.84,1.87],[3.52,0,.33,2.84,1.87],
      [4.9,0,.064,2.38,1.49],[5.42,0,.064,2.38,1.49],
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
    if(t<3.8){
      name('リボソーム',channelX-.12,.81,.09,'t22');
      name('mRNA',channelX+.45,.885,.10,'t77');
      name('粗面小胞体の内腔',channelX-.73,-.085,0,'b24');
      name('伸びる鎖',...chainPoint,'b79',orange);
    }else if(t<6.56){
      name('小胞体膜',x-.59,.51,0,'t20');
      if(t>4.15)name('糖鎖',x+.075+.112*(1-ease(t,3.87,4.72)),y+.209,.07,'t74',pink);
      cargo('b40');
    }else if(t<11.15){
      if(t<9.44)name('粗面小胞体',-4.52,.67,0,'t19');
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
  function overview(t,o){
    const {x,y,f}=position(t);
    dots.start();
    shells([nucMat],o.transparent?.36:1);
    roughER(t,o);translationSite(t);golgi(t,o,f);
    ev.draw(t>=9&&t<12?sphere(x):null,o);ev.parent.position.y=y;
    cellSurface(t,o,x,y);
    molecule(t,x,y-.137);enzymes(t,x,y-.137);
    dots.finish();
    guide(t,o,x,y);
    const phase=phases.reduce((prev,next)=>t>=next[0]?next:prev);
    api.status(phase[1],phase[2]);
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
    main.visible=!o.mode;detail.visible=!!o.mode;
    if(o.mode)tr(t,o);else overview(t,o);
  };
};
