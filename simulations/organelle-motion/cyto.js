/* Cytoskeleton. Coordinates are schematic, not molecular length or time scales. */
window.makeCyto=function(root,api){
  const T=THREE, V=(...p)=>new T.Vector3(...p), tau=2*Math.PI,
    {sin,cos,abs,floor}=Math, clamp=x=>Math.min(1,Math.max(0,x)),
    ease=x=>clamp(x)**2*(3-2*clamp(x)), frac=x=>x-floor(x);
  const yAxis=V(0,1,0), obj=new T.Object3D(), color=new T.Color();
  function group(parent){const g=new T.Group();parent.add(g);return g}
  function material(c,opacity=1){
    return new T.MeshPhongMaterial({color:c,shininess:35,specular:0x464646,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide})
  }
  function mesh(g,geo,m){const b=new T.Mesh(geo,m);g.add(b);return b}
  // Batch the repeating subunits, including those on the inside of a tube.
  function batch(g,geo,n,m=material(0xffffff)){
    const b=new T.InstancedMesh(geo,m,n);b.frustumCulled=false;g.add(b);
    let i=0;
    function put(c){
      obj.updateMatrix();b.setMatrixAt(i,obj.matrix);b.setColorAt(i++,color.set(c))
    }
    return {
      dot(c,x,y,z,r,ry=r,rz=r,a=0){
        obj.position.set(x,y,z);obj.scale.set(r,ry,rz);obj.rotation.set(0,0,a);put(c)
      },
      rod(c,p,q,r){
        const v=q.clone().sub(p);
        obj.position.copy(q).add(p).multiplyScalar(.5);obj.scale.set(r,v.length(),r);
        obj.quaternion.setFromUnitVectors(yAxis,v.normalize());put(c)
      },
      flush(){
        if(i>n) throw Error('Subunit count');
        b.count=i;b.instanceMatrix.needsUpdate=true;if(i)b.instanceColor.needsUpdate=true;i=0
      },mat:m
    }
  }
  const balls=(g,n,detail=12)=>batch(g,new T.SphereGeometry(1,detail,Math.max(6,detail*2/3)),n);
  const sticks=(g,n)=>batch(g,new T.CylinderGeometry(1,1,1,10),n);
  function cargo(g,r,skin,core){
    const vessel=group(g),body=group(vessel),outer=material(skin,.78),inner=material(skin,.39);
    // The two membrane surfaces meet at a cut rim facing the viewer (+Z).
    const shell=group(body),cap=group(body);body.rotation.x=Math.PI/2;
    for(const [p,start,size] of [[shell,1.08,Math.PI-1.08],[cap,0,1.08]]){
      for(const [radius,m] of [[r,outer],[r*.925,inner]]){
        const b=mesh(p,new T.SphereGeometry(radius,48,26,0,tau,start,size),m);
        b.renderOrder=(m===outer?3:1)+(p===cap?1:0)
      }
    }
    const rim=mesh(vessel,new T.TorusGeometry(r*.963*sin(1.08),r*.045,10,52),material(skin));
    rim.position.z=r*.963*cos(1.08);
    const contents=balls(vessel,110);
    return function(x,y,z,t,o){
      vessel.position.set(x,y,z);cap.visible=!o.cut;rim.visible=o.cut;
      outer.opacity=o.transparent?.18:.79;inner.opacity=o.transparent?.1:.41;
      for(let i=0;i<19;i++){
        const a=i*2.4+.12*sin(t*1.3+i),h=(i-9)/10,
          l=Math.sqrt(1-h*h)*r*(.57+.084*sin(t+i*2)),u=l*cos(a),v=h*r*.72,w=l*sin(a);
        for(let j=0;j<4;j++){
          const b=a+j*2.4+i;
          contents.dot(core[j%core.length],u+r*.079*sin(b),v+r*.08*cos(b),w+r*.065*sin(b*2),r*.121,r*.098,r*.108,b)
        }
      }
      contents.flush()
    }
  }
  function helix(dots,rods,p,q,c1,c2){
    for(let i=0;i<2;i++){
      const c=i?c2:c1;
      let prev=p;
      for(let j=1;j<=20;j++){
        const a=i*Math.PI+j*.64,pt=p.clone().lerp(q,j/20).add(V(.05*cos(a),0,.05*sin(a)));
        rods.rod(c,prev,pt,.052);dots.dot(c,pt.x,pt.y,pt.z,.052);prev=pt
      }
    }
  }
  function transport(g){
    const rail=balls(g,2500,12),dots=balls(g,220,16),rods=sticks(g,90);
    const kin=cargo(g,.98,0xf19a26,[0xffbc38,0xffdf6a,0xe56626]),
      dyn=cargo(g,.88,0x9474db,[0xa68bef,0x7540bb,0xe6c6fc]);
    // 13 protofilaments. The alpha / beta pair repeats every .44.
    const alpha=0x128794,beta=0x49c9bf;
    for(let i=0;i<13;i++){
      const a=tau*i/13;
      for(let j=-32;j<32;j++){
        const x=j*.22+.051*(i>6?i-13:i),y=.495*cos(a),z=.495*sin(a);
        rail.dot(j%2?alpha:beta,x,y,z,.134,.136,.136);
        rail.dot(j%2?alpha:beta,x+.049,y*1.15,z*1.15,.081,.075,.075)
      }
    }
    rail.flush();
    return (t,o,m)=>{
      // Alternate a stationary bound head with an advancing free one.
      const step=m/30*24,k=floor(step),f=ease((frac(step)-.14)/.78),
        x=.44*(k-12+f),dx=-.44*(k-12+ease(frac(step)+.11*sin(Math.PI*frac(step))*sin(4*step)));
      const n=V(x,1.13,.012),a=V(x-.085+.042*sin(t*1.3),1.98,.03*sin(t*.8));
      helix(dots,rods,n,a,0xfbb433,0xd96110);
      for(let i=0;i<2;i++){
        const z=i?.095:-.095,free=i===k%2;
        const p=V((k-12+(free?2*f-1:0))*.44,.74+(free?.345*sin(Math.PI*f):0),z*(free?1.4:.7));
        const c=i?0xf38712:0xfbbd29;
        rods.rod(c,p,n,.08);
        dots.dot(c,p.x,p.y,p.z,.21,.161,.168,.31);
        dots.dot(c,p.x+.064,p.y+.09,p.z+.011,.146,.151,.133);
        dots.dot(0xb44813,p.x-.065,p.y+.01,p.z+.121,.086,.063,.053);
        const tail=V(a.x+(i?1:-1)*.155,a.y+.137,a.z);
        rods.rod(c,a,tail,.071);dots.dot(c,tail.x,tail.y,tail.z,.167,.087,.128,z*4);
      }
      kin(a.x,a.y+1.057,a.z,t,o);
      // Cytoplasmic dynein. A stalk extends from each AAA+ ring to the lattice.
      const hub=V(dx+.044*sin(1.4*t),-2.14,.07*sin(t));
      for(let i=0;i<2;i++){
        const s=i?1:-1,c=i?0x8851c1:0xb885e9,z=s*.157,
          h=ease(frac(step)+.11*sin(Math.PI*frac(step))*sin(4*step)),free=i===k%2,
          toe=V(-.44*(k-12+(free?2*h-1:0)),-.70-(free?.16*sin(Math.PI*h):0),z*.75),
          ring=V(dx+s*.214+.125,-1.44-.066*sin(t*3+s),z);
        rods.rod(c,ring,toe,.056);dots.dot(c,toe.x,toe.y,toe.z,.147,.1,.116,-.22);
        rods.rod(c,ring,hub,.095);
        dots.dot(0x613997,ring.x,ring.y,z,.282,.282,.113);
        for(let j=0;j<6;j++){
          const a=j*tau/6+s*.22*sin(step*Math.PI);
          dots.dot(c,ring.x+.204*cos(a),ring.y+.204*sin(a),z+.041,.139,.138,.157,a)
        }
        rods.rod(0xd3adf3,ring.clone().add(V(-.19,-.14,.18)),ring.clone().add(V(.134,.156,.18)),.052)
      }
      dots.dot(0xa275d5,hub.x,hub.y,hub.z,.375,.136,.146);
      dyn(hub.x,hub.y-.953,hub.z,t+.42,o);
      dots.flush();rods.flush();
      api.label('−端側',-6.8,0,0);api.label('＋端側',6.8,0,0);
      api.label('微小管',.32,.24,.5);
      api.label('キネシン1',x,1.22,.08);api.label('ダイニン',dx,-1.4,.2);
      api.label('輸送小胞',a.x,a.y+1.06,a.z+.6);
      if(o.follow)api.focus(x,1.87,0,1.79);
      if(o.blocked)api.status('小胞輸送が停止','モーターへのATP供給を止めると、微小管に沿った移動が止まります。');
      else if(frac(t/15)<.5)api.status('キネシン1が＋端側へ進む','ATPを加水分解しながら、二つの頭部が交互に微小管に結合します。');
      else api.status('ダイニンは−端側へ進む','同じ微小管でも、結合したモータータンパク質によって小胞の進む向きが変わります。')
    }
  }
  function centrosome(g){
    const pcm=group(g),cloud=mesh(pcm,new T.SphereGeometry(1,48,28),material(0x8d99dd,.11));
    cloud.scale.set(3.92,2.15,1.8);
    const speck=balls(pcm,305,8),fiber=sticks(g,100),tip=balls(g,360,10);
    for(let i=0;i<300;i++){
      const a=i*2.4,y=1-(2*i+1)/300,s=Math.sqrt(1-y*y),d=.51+.48*frac(i*.61201);
      speck.dot(i%2?0xa198d8:0x80bddb,3.94*d*s*cos(a),2.13*d*y,1.74*d*s*sin(a),.024+.042*frac(i*.321))
    }
    speck.flush();
    // Perpendicular axes. A, B and C tubules form overlapping blades.
    const axis=V(.85,.46,.192).normalize(),axis2=V(0,0,1).addScaledVector(axis,-axis.z).normalize();
    const layers=[];
    for(let k=0;k<2;k++){
      const cent=group(pcm);cent.position.set(k?1.89:-1.87,k?-.25:.19,k?.18:0);
      cent.quaternion.setFromUnitVectors(yAxis,k?axis2:axis);
      const wall=batch(cent,new T.CylinderGeometry(1,1,1,18,1,true),27);
      const bore=batch(cent,new T.CylinderGeometry(1,1,1,18,1,true),27);
      const rings=batch(cent,new T.TorusGeometry(.135,.027,6,18).rotateX(Math.PI/2),54);
      const bands=batch(cent,new T.TorusGeometry(.15,.009,4,14).rotateX(Math.PI/2),405);
      const ties=sticks(cent,30);
      const col=[0x087789,0x20adad,0x59d8b8];
      for(let i=0;i<9;i++){
        const a=i*tau/9,rad=V(cos(a),0,sin(a)),tangent=V(-sin(a),0,cos(a));
        for(let j=0;j<3;j++){
          const pt=rad.clone().multiplyScalar(.935+.145*(j-1)).addScaledVector(tangent,.207*(j-1));
          const {x,z}=pt,c=col[j];
          wall.dot(c,x,0,z,.155,1,.155);
          bore.dot(0x165164,x,0,z,.112,1,.112);
          for(const s of [-1,1])rings.dot(c,x,s*.5,z,1);
          for(let r=0;r<14;r++)bands.dot(c,x,(r-6.5)/14,z,1);
          if(j===2)for(const y of [-.32,0,.32]){
            const other=V(.79*cos(a+tau/9)+.207*sin(a+tau/9),y,.79*sin(a+tau/9)-.207*cos(a+tau/9));
            ties.rod(0x9296c9,V(x,y,z),other,.033)
          }
        }
      }
      for(const b of [wall,bore,rings,bands,ties])b.flush();
      layers.push({k,cent,wall,bore,rings,bands,ties,parts:cent.children.slice()})
    }
    const rays=[];
    for(let i=0;i<18;i++){
      const a=i*tau/18+.061,z=i===0?.055:-.22+.47*sin(i*3.57);
      const dir=V(cos(a),sin(a),z).normalize(),start=V(3.61*cos(a),1.89*sin(a),i===0?.23:-.69+.36*sin(6*a));
      const size=Math.min(7.1/abs(cos(a)),3.95/abs(sin(a)));
      rays.push({dir,start,size:size-start.length(),normal:V(-sin(a),cos(a),0)})
    }
    function growing(t){
      for(const [l,r,u,v] of [[0,9,.45,1],[9,13,1,.18],[13,21,.18,.93],[21,24,.93,.12],[24,30,.12,.45]])
        if(t<r)return [u+(v-u)*(t-l)/(r-l),v<u,Math.min(t-l,r-t)];
    }
    return (t,o)=>{
      for(const l of layers){
        const h=o.cut&&l.k?1.04:2.91;
        l.cent.scale.y=h;
        for(const item of l.parts){
          item.material.transparent=o.transparent;item.material.opacity=o.transparent?.46:1;
          item.material.depthWrite=!o.transparent
        }
      }
      pcm.rotation.y=.035*sin(t*.838);pcm.rotation.z=.026*sin(t*1.257);
      let target;
      rays.forEach(({dir,start,size,normal},i)=>{
        const [s,shrink,d]=growing((t+i*8.61)%30),end=start.clone().addScaledVector(dir,s*size);
        const c=i?0x6bbbc4:0x018d9b;
        if(!i)target=end;
        fiber.rod(c,start,end,i?.058:.104);
        for(let j=0;j<7;j++){
          const p=start.clone().addScaledVector(normal,.108*cos(j*tau/7));p.z+=.108*sin(tau*j/7);
          tip.dot(0xf2ac46,p.x,p.y,p.z,.067)
        }
        if(!shrink){
          let p=end.clone().addScaledVector(dir,-.15);
          fiber.rod(0x5ae3c5,p,end,i?.066:.113);
          p=end.clone().addScaledVector(dir,.07+.54*(1-frac(t*3.7+i)));
          tip.dot(0x1faaa5,p.x,p.y,p.z,.066)
        }else for(const side of [-1,1]){
          const h=Math.min(.26,d*.7),p=end.clone().addScaledVector(normal,side*h*.53);
          const q=p.clone().addScaledVector(dir,-h*.4).addScaledVector(normal,side*h*.56);
          if(h>0){fiber.rod(c,end,p,.04);fiber.rod(c,p,q,.04)}
          q.addScaledVector(normal,side*frac(t*4)*.41);
          tip.dot(0x36a9ac,q.x,q.y,q.z,.062)
        }
      });
      fiber.flush();tip.flush();
      api.label('中心小体',-1.75,.12,.94);api.label('三連微小管 × 9',1.99,.67,o.cut?.85:1.65);
      api.label('中心小体周辺物質',-.22,-1.52,.23);api.label('微小管',-4.14,-.14,-.73);
      api.label('＋端',target.x,target.y,target.z);
      if(o.follow)api.focus(target.x-.81,target.y,0,2.22);
      if(growing(t%30)[1])api.status('微小管が急速に短くなる','＋端でチューブリンが次々に外れます。伸長と短縮が切り替わる性質を動的不安定性といいます。');
      else api.status('中心体から微小管が伸びる','中心小体の周りで形成された微小管の＋端に、チューブリンが加わります。')
    }
  }
  function actin(g){
    const bead=balls(g,400,16),lever=sticks(g,80),
      pack=cargo(g,1.02,0x139588,[0x7eeab9,0x2dc0b1,0xcdeb63]);
    const pitch=.15,period=13*pitch;
    return (t,o,m)=>{
      // Treadmilling in a fixed reference frame: monomers in the middle stay put.
      const advance=t/30*6,offset=floor(advance),part=frac(advance),
        axis=-1.28,L=-45+offset,R=39+offset;
      for(let j=L-1;j<=R+1;j++){
        const adding=j>R,leaving=j<L,h=adding?1-ease(part):leaving?ease(part):0;
        const a=tau*6*j/13,
          x=j*pitch+(adding?1:-1)*h*.73,y=axis+.163*cos(a)-h*1.48,z=.163*sin(a)+h*.34,
          c=adding?0xffbc4e:leaving?0xb9608e:j%2?0xf47265:0xc63958;
        bead.dot(c,x-.04,y,z,.193,.153,.174,a);
        bead.dot(c,x+.076,y+.043*cos(a),z+.043*sin(a),.145,.168,.157,a);
        bead.dot(c,x-.027,y+.128*cos(a),z+.128*sin(a),.131,.099,.113,a)
      }
      // Myosin V alternates between comparably oriented binding sites (13 subunits apart).
      const step=m/30*4,k=floor(step),p=ease((frac(step)-.16)/.71),
        x=(k-2+p)*period,h=V(x,axis+1.72,0),a=V(x-.12+.038*sin(t),1.31,.044*cos(t));
      for(let i=0;i<2;i++){
        const free=k%2===i,c=i?0x159f8d:0x0c7578,arc=free?sin(p*Math.PI):0,
          foot=V((k-2+(free?2*p-1:0))*period,axis+.45+.67*arc,(i?1:-1)*(.055+.51*arc)),
          neck=foot.clone().add(V(-.14,.19,0));
        bead.dot(c,foot.x,foot.y,foot.z,.329,.242,.23,-.54);
        bead.dot(c,neck.x,neck.y,neck.z,.214,.154,.18,-.54);
        lever.rod(c,neck,h,.078);
        const angle=Math.atan2(h.y-neck.y,h.x-neck.x);
        for(let l=0;l<6;l++){
          const v=neck.clone().lerp(h,(l+1)/7);
          bead.dot(i?0x61d4b7:0x31ada1,v.x,v.y,v.z,.119,.113,.115,angle)
        }
      }
      helix(bead,lever,h,a,0x107580,0x48c7a5);
      bead.dot(0x147d76,a.x,a.y,a.z,.272,.18,.215);
      pack(a.x,a.y+1.09,a.z,t,o);
      bead.flush();lever.flush();
      api.label('−端・脱重合',pitch*L,axis,0);
      api.label('＋端・重合',pitch*R,axis,0);
      api.label('ミオシンⅤ',h.x,h.y,0);
      api.label('アクチンフィラメント',.58,axis,.2);
      api.label('輸送小胞',a.x,a.y+1.09,a.z+.6);
      if(o.follow)api.focus(x,.65,0,1.36);
      if(o.blocked)api.status('ミオシンⅤの運動が停止','モーターへのATP供給だけを止めたモデルです。アクチンの重合と脱重合は続きます。');
      else if(t%15<7.5)api.status('ミオシンⅤが小胞を運ぶ','ミオシンⅤはATPを使ってアクチンフィラメントの＋端側へ進みます。');
      else api.status('アクチンの重合と脱重合','＋端での重合と−端での脱重合がつり合うと、長さを保ちながら構成分子が入れ替わります。')
    }
  }
  // Static models use the same orthographic camera and model-space labels.
  function wire(g,points,radius,mat,steps=24,sides=6){
    const path=new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:V(...p)));
    return mesh(g,new T.TubeGeometry(path,steps,radius,sides,false),mat);
  }
  function enterocyte(g){
    const cell=group(g),act=group(cell),mt=group(cell),ker=group(cell);
    const sideCells=group(g),junction=group(g),sideAct=[],sideKer=[];
    const {PI,sqrt,pow,sign}=Math;
    const top=2.57,bottom=-3.05,width=1.72,depth=1.45,pitch=3.64;
    const tag=api.label,red='#af243c',teal='#00656a',gold='#925400';
    const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
    const mix=(a,b,t)=>a+(b-a)*t;
    const curve=(x,e)=>sign(x)*pow(abs(x),e);
    const point=(a,y,r=1)=>{
      const end=1-.077*ease((y-2.38)/.19)-.095*ease((-y-2.78)/.27);
      const bulge=1+.021*sin(2.4*y+.8)*sin(2*a)**2;
      return V(width*end*curve(cos(a),.52)*r,y,depth*end*bulge*curve(sin(a),.52)*r);
    };
    const surface=(parent,mat,n,m,fn)=>{
      const geo=new T.PlaneGeometry(1,1,n,m),pos=geo.attributes.position;
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        const q=fn(i/n,j/m);
        pos.setXYZ(j*(n+1)+i,q.x,q.y,q.z);
      }
      geo.computeVertexNormals();
      return mesh(parent,geo,mat);
    };
    function belt(g,y,scale,mat,r=.022,wobble=0){
      return wire(g,sample(64,t=>point(t*tau,y+wobble*sin(4*tau*t),scale)),r,mat,96);
    }
    // Continuous membrane with a removable near face. The apical membrane
    // follows the brush border; the basal surface rests on a lamina.
    const outer=material(0x85c5d3,.185),back=material(0x87cada,.165);
    const membraneEdge=material(0x438a98,.72),brush=material(0x6cb6bc,.32);
    const front=surface(cell,outer,46,40,(u,t)=>point(u*PI,mix(bottom,top,t)));
    surface(cell,back,46,40,(u,t)=>point(u*PI+PI,mix(bottom,top,t)));
    for(const y of [bottom,top]){
      surface(cell,back,64,6,(u,f)=>point(u*tau,y,f));
      belt(cell,y,1,membraneEdge,.025);
    }
    for(const a of [0,PI])wire(cell,sample(36,u=>point(a,mix(bottom,top,u))),.021,membraneEdge,42);
    function brushBorder(parent,m,showAct){
      const shape=new T.CapsuleGeometry(.10,.84,4,10),geo=new T.InstancedMesh(shape,m,108);
      const bundle=showAct?sticks(act,350):null;
      let n=0;
      for(let j=-4;j<=4;j++)for(let i=-5;i<=5;i++){
        const h=.729+.113*(.5+.5*cos(13*i+j*2.7));
        const x=i*.286+.067*(j%2)+.016*sin(i*3+j*5);
        const z=j*.286+.019*sin(i*7-j*3);
        if((x/1.534)**4+(z/1.265)**4>.89)continue;
        const a=V(x,top-.095,z),b=V(x+.039*sin(i*4+j)*h,top+h,z+.032*cos(j*2-i));
        obj.position.lerpVectors(a,b,.5);obj.quaternion.setFromUnitVectors(yAxis,b.clone().sub(a).normalize());
        obj.scale.set(1,(b.y-a.y)/1.04,1);obj.updateMatrix();
        geo.setMatrixAt(n++,obj.matrix);
        if(bundle)for(let k=0;k<3;k++){
          const dx=.022*cos(tau*k/3),dz=.022*sin(tau*k/3);
          bundle.rod(k===1?0xf87568:0xe13653,V(x+dx,top-.29-.042*sin(i+j),z+dz),V(b.x+dx,b.y-.077,b.z+dz),.018);
        }
      }
      if(bundle)bundle.flush();
      geo.count=n;geo.instanceMatrix.needsUpdate=true;parent.add(geo);
    }
    brushBorder(cell,brush,true);
    const nucleus=group(cell),core=material(0x9e98d5,.86);
    const ny=-1.23;
    nucleus.position.set(-.034,ny,-.07);
    const body=mesh(nucleus,new T.SphereGeometry(1,54,34),core);
    body.scale.set(.975,1.154,.86);
    const envelope=mesh(nucleus,body.geometry,material(0x595e9f,.15));
    envelope.scale.copy(body.scale).multiplyScalar(1.047);
    const nuc=balls(nucleus,160,10);
    nuc.dot(0x6e569f,-.21,.14,.23,.304,.35,.284);
    for(let i=0;i<135;i++){
      const a=i*2.39996,h=-1+2*(i+.5)/135,r=sqrt(1-h*h);
      const s=.025+.025*(.5+.5*sin(i*12.6));
      nuc.dot(i%3?0x74649c:0xd0c2f8,.969*r*cos(a),h*1.14,.85*r*sin(a),s,s,s*.61);
    }
    nuc.flush();
    // The subapical actin web and the continuous circumferential belt.
    const ruby=material(0xe44258),coral=material(0xee6870);
    const fineAct=material(0xd93852,.54),lattice=material(0xe54559,.7);
    for(let i=0;i<4;i++)belt(act,1.94+i*.052,.95-i*.014,i%2?ruby:coral,.025,.018);
    function weave(g,y,n,radius,mats,wave){
      for(let j=0;j<2;j++)for(let i=0;i<n;i++){
        const a=1.82*(i+.5)/n-.91,d=pow(1-a**4,.25)*.919;
        const path=sample(15,t=>{
          const b=(t*2-1)*d;
          const h=a+sin(PI*t)*wave*(sin(i*17+t*7)+.43*sin(17*t+i));
          return V(width*(j?b:h),y+.058*sin(t*11+5*i)+.034*cos(t*23+i*2),depth*(j?h:b));
        });
        wire(g,path,radius,mats[(i+j)%mats.length],28,5);
      }
    }
    weave(act,2.307,10,.018,[lattice,coral,ruby],.058);
    // Thin cortex on the sides; keep the long bundles at the brush border
    // and the belt distinguishable from the fine surface network.
    const skim=group(act);
    for(let i=0;i<21;i++){
      const path=sample(16,t=>point(i*tau/21+.29*t+.043*sin(t*13+i*5),-2.99+5.3*t,.967));
      wire(skim,path,.0125,fineAct,32,5);
    }
    for(let j=0;j<6;j++){
      const path=sample(65,t=>point(t*tau,-2.63+j*.809+.15*sin(t*tau*5+j*32)+.037*cos(t*tau*13),.966));
      wire(skim,path,.012,fineAct,92,5);
    }
    // Non-centrosomal microtubules in a differentiated absorptive epithelium.
    // Longer tracks pass to the sides of the basal nucleus.
    const tubes=[material(0x007d85),material(0x00a2a3),material(0x118990)];
    const tips=balls(mt,80,10);
    let mtPoint,mtMinus,mtPlus;
    for(let i=0;i<21;i++){
      const a=tau*(i+.34)/21;
      const partial=i%4===1,y0=2.11-.31*frac(i*.63),y1=partial?.02+.66*sin(i*8):-2.86+.39*frac(i*.32);
      const rad=.69+.18*frac(i*.382);
      const p=sample(24,t=>{
        const h=mix(y0,y1,t);
        const b=a+.085*sin(i*13+.3)*t+.079*sin(3.9*t+i*6.32);
        const r=rad+.046*sin(4.4*t+i)-.285*(1-ease(t*2.4))*(.5+.5*cos(i*7))-(partial?.23:0);
        return point(b,h,Math.max(.13,r));
      });
      if(i===0){mtPoint=p[9];mtMinus=p[0];mtPlus=p[24]}
      wire(mt,p,i%3?.039:.034,tubes[i%3],32,8);
      for(const k of [0,24]){
        const a=p[k];tips.dot(k===0?0x005e6b:0x18b3b4,a.x,a.y,a.z,.046,.047,.046);
      }
    }
    tips.flush();
    const honey=material(0xf8af26),ochre=material(0xd8890c),flax=material(0xffc34b);
    // A dense keratin-rich subapical layer and much sparser lateral and
    // basal extensions. Each terminal point is on a cytoplasmic plaque.
    weave(ker,1.613,8,.026,[honey,ochre,flax],.113);
    const plaques=balls(cell,90),basal=sticks(cell,90);
    const bridge=balls(junction,900),posts=sticks(junction,490);
    const seal=material(0x7950aa,.81);
    for(const side of [-1,1]){
      for(const [i,z] of [-.91,0,.91].entries()){
        const y=1.335+(i===1?0:.085);
        plaques.dot(0x8652ad,1.646*side,y,z,.071,.147,.18);
        for(let k=0;k<4;k++){
          const path=sample(18,t=>V(side*(1.613-2.49*t+.089*sin(t*13+k)*sin(PI*t)),mix(y,1.637,t)+.116*sin(4.8*t+k)*sin(PI*t),
            mix(z,z*.61+.36*sin(k*4),t)+.11*sin(t*13+k*1.2)*sin(t*PI)));
          wire(ker,path,k%2?.026:.02,k%2?honey:ochre,26);
        }
      }
      // Sparse longitudinal strands, avoiding the nuclear volume.
      for(let i=0;i<5;i++){
        const x=side*1.59,z=(i-2)*.457;
        const path=sample(25,t=>{
          const offset=sin(PI*t);
          return V(mix(x,side*1.14,t)+.13*offset*sin(13*t+3*i),
            mix(1.4,-2.89,t),mix(z,i%2?.53:-.56,t)+offset*(.22*sin(10*t+2*i)+.08*cos(17*t)));
        });
        wire(ker,path,i%2?.025:.032,i%2?flax:ochre,39,7);
      }
      for(const z of [-.56,.53])for(const f of [.41,1.14]){
        const x=side*f;
        plaques.dot(0x8652ad,x,-2.91,z,.205,.064,.158);
        for(let n=-1;n<=1;n++){
          const u=x+.09*n;
          basal.rod(0x287c61,V(u,-2.94,z),V(u,-3.155,z+.025*n),.034);
        }
        // Arc to another plaque, keeping both ends in contact.
        const opposite=z>0?-.56:.53;
        wire(ker,sample(12,t=>V(mix(x,side*(1.55-f),t),-2.886+.28*sin(PI*t),mix(z,opposite,t)+.07*sin(PI*t*3))),.028,honey,15);
      }
    }
    plaques.flush();basal.flush();
    // Tight and adherens junctions form belts; desmosomes and channels
    // occupy restricted patches on the lateral faces.
    belt(cell,2.32,1.007,seal,.042);
    for(const side of [-1,1]){
      for(let k=-11;k<=11;k++){
        const z=.10*k;
        for(const y of [2.30,2.375])bridge.dot(0x7546ad,side*1.82,y,z,.116,.041,.062);
        if(k%2===0){
          posts.rod(0xc62e63,V(side*1.63,2.006,z),V(side*2,2.006,z),.051);
          bridge.dot(0xf7567e,side*1.82,2.006,z,.084,.079,.092);
        }
      }
      for(const [i,z] of [-.91,0,.91].entries()){
        const y=1.335+(i===1?0:.085);
        bridge.dot(0x8652ad,1.995*side,y,z,.071,.15,.17);
        for(let k=-1;k<=1;k++)posts.rod(0xd34f73,V(side*1.65,y+.08*k,z),V(side*1.987,y+.08*k,z),.041);
      }
      for(let n=-3;n<=3;n++)for(let k=-2;k<=2;k++){
        if(n*n+k*k>10)continue;
        const y=.091*n-.14,z=.101*k+.045*(n%2);
        posts.rod(0x497aca,V(side*1.68,y,z),V(side*1.96,y,z),.045);
      }
    }
    bridge.flush();posts.flush();
    const ghost=material(0xbdd9e3,.23),ghostRim=material(0x6e9fad,.46);
    function neighbor(s){
      const node=group(sideCells),na=group(node),nk=group(node);
      sideAct.push(na);sideKer.push(nk);node.position.x=s*pitch;
      surface(node,ghost,62,32,(a,t)=>point(a*tau,mix(bottom,top,t)));
      for(const y of [bottom,top])belt(node,y,1,ghostRim,.021);
      const n=mesh(node,body.geometry,material(0x827ebd,.16));
      n.position.set(0,ny,-.06);n.scale.copy(body.scale);
      brushBorder(node,ghost,false);
      belt(node,2.32,1.007,seal,.031);
      for(const a of [0,PI])wire(node,sample(31,u=>point(a,mix(bottom,top,u))),.018,ghostRim,32);
      for(let k=0;k<3;k++){
        const y=1.94+.055*k;
        wire(na,sample(15,t=>V(-s*(1.571-.18*(2*t-1)**4),y,1.18*(2*t-1))),.025,coral,18);
        wire(nk,[[-s*1.63,1.335,0],[-s*1.39,1.26+.17*k,k*.23],[-s*.96,1.43+.17*k,.55-k*.22],[-s*.45,1.55,k*.31]],.025,honey,16);
      }
    }
    neighbor(-1);neighbor(1);
    const lamina=group(cell);
    const base=mesh(lamina,new T.BoxGeometry(4.28,.122,3.43),material(0xafd0c8,.67));
    base.position.y=-3.19;
    const meshwork=material(0x7eaead,.69);
    for(let j=0;j<14;j++){
      const z=(j-6.5)*.235;
      wire(lamina,sample(12,t=>V(4.23*(t-.5),-3.133+.018*sin(t*18+j),z+.074*cos(t*16+j))),.017,meshwork,24,5);
    }
    for(let j=0;j<13;j++){
      const x=(j-6)*.331;
      wire(lamina,sample(11,t=>V(x+.07*sin(t*13+j),-3.135+.016*cos(t*21+j),3.38*(t-.5))),.016,meshwork,24,5);
    }
    return function(o){
      const isJoin=o.mode===2,withNext=isJoin||o.neighbors;
      const [a,b,c]=isJoin?[true,false,true]:o.layers;
      act.visible=a;mt.visible=b;ker.visible=c;
      for(const node of sideAct)node.visible=a;
      for(const node of sideKer)node.visible=c;
      skim.visible=!isJoin;
      fineAct.opacity=b||c?.24:.69;
      brush.opacity=a?.235:.125;
      core.opacity=o.transparent?.205:.85;
      front.visible=!o.cut;
      outer.opacity=o.transparent?.04:.18;back.opacity=o.transparent?.05:.17;
      sideCells.visible=junction.visible=withNext;
      lamina.scale.x=withNext?2.65:1;
      if(isJoin){
        api.fit(.83,.12,0,9.05,7.43);
        tag('① 密着結合',1.82,2.34,0,'r10','#613f9e');
        tag('② 接着結合',1.82,2.01,0,'r24',red);
        tag('③ デスモソーム',1.82,1.34,0,'r39','#933652');
        tag('④ ギャップ結合',1.82,-.14,0,'r59','#355eaa');
        tag('⑤ ヘミデスモソーム',1.14,-3,.53,'r91','#166343');
        tag('微絨毛',-.89,3.21,0,'l11');
        tag('基底膜',-1.85,-3.19,1,'l92');
        return;
      }
      const overhead=o.view===2;
      const fromTop=o.topView===undefined?+overhead:o.topView;
      api.fit(0,.09,0,withNext?10.3:6.96-.66*fromTop,7.42-2.66*fromTop);
      if(overhead){
        tag('微絨毛',-.86,3.22,-.85,'t21');
        if(a)tag('アクチン',.96,3.16,.86,'b79',red);
        if(b)tag('微小管',mtPoint.x,mtPoint.y,mtPoint.z,'t78',teal);
        if(c)tag('中間径',-.85,1.55,1.13,'b21',gold);
      }else{
        tag('微絨毛',-.85,3.24,.87,'t18');
        if(a)tag('アクチン',1.54,2.01,.74,'t81',red);
        if(b)tag('微小管',mtPoint.x,mtPoint.y,mtPoint.z,'r45',teal);
        if(c)tag('中間径',-1.25,1.56,.66,'l37',gold);
        if(!a&&b&&!c){
          tag('−端側',...mtMinus.toArray(),'t81',teal);
          tag('＋端側',...mtPlus.toArray(),'r73',teal);
        }
        tag('核',-.39,-1.22,.59,'l70','#5c508d');
        tag('基底膜',.97,-3.19,1.26,'b79','#28655e');
      }
    };
  }
  // A spread interphase fibroblast. Local z measures height above the substrate.
  function fibro(g){
    const cell=group(g),act=group(cell),mt=group(cell),vim=group(cell);
    cell.rotation.set(0,0,.365,'YXZ');
    const {min,max,sqrt,exp,PI}=Math, pow2=x=>x*x;
    const series=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
    const mix=(a,b,u)=>a+u*(b-a);
    const lo=-5.43,hi=5.24,base=-.82;
    // Side profiles of the tapering tail and ruffled lamellipodium.
    const profile=[
      [lo,-.36,-.36],[-5.24,-.26,-.43],[-4.88,-.12,-.42],[-4.30,.27,-.51],
      [-4.02,.30,-.76],[-3.72,.40,-.81],[-3.1,.84,-1.06],[-2.58,1.36,-1.57],
      [-2.27,1.44,-1.58],[-1.2,2.17,-2.08],[-.87,2.21,-2.29],[-.15,2.10,-2.16],
      [.7,1.98,-2.04],[1.67,1.79,-1.64],[2.54,1.82,-1.49],[3.06,1.69,-1.62],
      [3.51,1.74,-1.55],[3.84,1.42,-1.32],[4.25,1.23,-1.18],[4.64,.77,-.75],
      [4.99,.68,-.33],[5.09,.49,-.14],[hi,.21,.21]
    ];
    function section(x){
      let j=1;while(j<profile.length-1&&x>profile[j][0])j++;
      const a=profile[j-1],b=profile[j],c=profile[max(0,j-2)],d=profile[min(profile.length-1,j+1)];
      const h=b[0]-a[0],t=clamp((x-a[0])/h);
      function edge(k){
        return mix(a[k],b[k],ease(t))+t*(1-t)*h*((1-t)*(b[k]-c[k])/(b[0]-c[0])-t*(d[k]-a[k])/(d[0]-a[0]));
      }
      const up=edge(1),bottom=edge(2);
      return [(up+bottom)*.5,(up-bottom)*.5];
    }
    function height(x,y){
      const [cy,r]=section(x),v=(y-cy)/max(.00001,r),k=sqrt(max(0,1-v*v));
      const bump=exp(-pow2((x+.60)/2.1)-pow2((y+.06)/1.65));
      const thick=(.29+1.89*bump+.25*exp(-pow2((x-.72)/2.65))+.03*sin(4*x+6*y))*min(1,3.3*r);
      return [base+thick*.21*(1-k), base+thick*(.21+.79*k)];
    }
    function at(x,v,z){
      const [cy,r]=section(x),y=cy+v*r,[b,t]=height(x,y);
      return V(x,y,mix(b,t,z))
    }
    const faces=[];
    for(const top of [false,true]){
      const N=144,M=44,pts=[],tri=[],cols=[];
      for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
        const x=mix(lo,hi,(1-cos(PI*i/N))*.5),a=PI*j/M,v=-cos(a);
        const p=at(x,v,top?1:0),k=i*(M+1)+j;
        pts.push(p.x,p.y,p.z);
        const f=.91+.08*sin(a)+.03*sin(p.x*6+p.y*8);
        cols.push(f*.91,.98*f,f);
        if(i&&j){
          if(top)tri.push(k-M-2,k-1,k,k-M-2,k,k-M-1);
          else tri.push(k-M-2,k,k-1,k-M-2,k-M-1,k);
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
      geo.setIndex(tri);geo.computeVertexNormals();
      const film=material(top?0x8fd7cd:0x7fbfc0,.22);
      film.vertexColors=true;film.shininess=46;
      const part=mesh(cell,geo,film);part.renderOrder=top?5:-1;
      faces.push(part);
    }
    const edge=material(0x397e89,.82);
    for(const side of [1,-1])wire(cell,series(100,t=>at(mix(lo,hi,t),side,.5)),.024,edge,170);
    // Nuclear envelope with mottled chromatin, a nucleolus and sparse pores.
    const nx=-.63,ny=-.07,nz=.13,rx=1.22,ry=.965,rz=.78;
    const nucleus=group(cell);nucleus.position.set(nx,ny,nz);
    const ball=new T.SphereGeometry(1,72,56),vert=ball.getAttribute('position'),rgb=[];
    for(let i=0;i<vert.count;i++){
      const x=vert.getX(i),y=vert.getY(i),z=vert.getZ(i);
      const n=sin(9*x+5*cos(4*y)+5*z)*cos(12*y-3*x-3*z)+.58*sin(21*x-7*y)*cos(13*z+11*y);
      const u=1+n*.012,b=.93+.077*n+.04*sin(53*(x+y*z));
      vert.setXYZ(i,x*u,y*u,z*u);rgb.push(b,b,1);
    }
    ball.setAttribute('color',new T.Float32BufferAttribute(rgb,3));ball.computeVertexNormals();
    const coat=material(0xb3a6db,.73);coat.vertexColors=true;coat.shininess=21;
    const outer=mesh(nucleus,ball,coat);outer.scale.set(rx,ry,rz);outer.renderOrder=1;
    const inner=mesh(nucleus,ball,material(0x8972bf));inner.scale.set(rx*.90,ry*.9,rz*.9);
    const stain=balls(nucleus,142,10);
    stain.dot(0x543981,-.30,.16,.56,.325,.298,.155,-.38);
    stain.dot(0x64458c,.41,-.26,.59,.16,.15,.105);
    for(let i=0;i<136;i++){
      const z=1-2*(i+.5)/136,r=sqrt(1-z*z),a=i*2.4001;
      stain.dot(i%4?0x755ca4:0xc6b4ed,.927*rx*r*cos(a),.927*ry*r*sin(a),.927*rz*z,.025+.045*frac(.79*i));
    }
    stain.flush();
    const pores=new T.InstancedMesh(new T.TorusGeometry(.053,.015,6,14),material(0x655993),44);
    nucleus.add(pores);
    for(let i=0;i<44;i++){
      const z=1-2*(i+.5)/44,r=sqrt(1-z*z),a=i*2.399+.19,x=r*cos(a),y=r*sin(a);
      const q=new T.Quaternion().setFromUnitVectors(V(0,0,1),V(x/rx,y/ry,z/rz).normalize());
      pores.setMatrixAt(i,new T.Matrix4().compose(V(x*rx,y*ry,z*rz).multiplyScalar(1.008),q,V(1,1,1)));
    }
    // Actin arcs under the membrane, with shorter crossings near the leading edge.
    const cortex=material(0xe64958),meshwork=material(0xf15d68,.84),stress=material(0xd93451,.62);
    const web=group(act),fibers=group(act);
    for(const m of [meshwork,stress,edge])m.side=T.FrontSide;
    function cortical(x,v,z){
      const margin=.100/section(x)[1];
      return at(x,max(-1+margin,min(1-margin,v)),z);
    }
    let actPt;
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const pts=series(65,t=>{
          const x=mix(lo+.55+j*.18,hi-.30-j*.08,t),v=.935-j*.058+.012*sin(9*x+j*1.9);
          return cortical(x,s*v,j===0?.52:j===1?.72:.23);
        });
        if(s>0&&j===0)actPt=pts[18];
        wire(web,pts,j===0?.037:.025,j===0?cortex:meshwork,100);
      }
      for(let j=0;j<15;j++){
        const x=-4.70+.59*j,L=.73+.19*cos(j*4);
        wire(web,series(12,t=>cortical(x+L*t,s*(.86+.083*cos(5*t+2*j)),.72+.10*sin(4*t+j))),.016,meshwork,18);
      }
    }
    for(let j=0;j<16;j++){
      const v=(j-7.5)/8.8,L=.52+.14*sin(1.73*j);
      wire(web,series(8,t=>at(4.44+t*L-.73*abs(v),v+.085*sin(j*2+t*4),.73+.13*sin(t*6))),.018,meshwork,12);
    }
    const plaques=balls(fibers,32,10);
    [[-4.89,.36,3.49,.73],[-4.71,-.03,4.36,.58],[-4.13,-.42,4.24,.10],
     [-3.59,-.68,3.97,-.39],[-2.74,-.77,3.41,-.73],[-2.53,.8,3.51,-.76],
     [-3.34,.58,4.13,.08],[-2.5,.74,3.89,.49],[-1.78,-.84,4.13,-.31],
     [-2.91,-.76,4.54,.17],[-3.31,.72,3.58,-.44]].forEach(([x,v,X,w],j)=>{
      const p=at(x,v,.13),q=at(X,w,.13);
      const path=series(12,t=>{
        const a=mix(x,X,t),[cy,r]=section(a);
        const qy=min(.89,max(-.89,(mix(p.y,q.y,t)-cy+.055*sin(PI*t)*sin(j*4))/r));
        const b=at(a,qy,0);b.z+=.055+.008*sin(4*j);return b;
      });
      for(const e of [p,q])plaques.dot(0xc3425b,e.x,e.y,e.z,.111,.046,.04,Math.atan2(q.y-p.y,X-x));
      wire(fibers,path,j%3?.024:.031,stress,20);
    });
    plaques.flush();
    // Keep all cytoplasmic tracks inside the membrane and outside the nuclear envelope.
    function clear(x,y,z,pad=.105){
      const [cy,r]=section(x);y=cy+min(.89*r,max(-.89*r,y-cy));
      const a=(x-nx)/(rx+pad),b=(y-ny)/(ry+pad),d=Math.hypot(a,b);
      if(d<1){
        x=nx+(x-nx)/d;y=ny+(y-ny)/d;
      }
      const [bottom,top]=height(x,y);
      return V(x,y,min(top-.074,max(bottom+.074,z)));
    }
    const origin=V(.976,.25,.34),cent=group(mt);cent.position.copy(origin);
    const halo=mesh(cent,new T.SphereGeometry(1,28,20),material(0x6873cd,.31));
    halo.scale.set(.445,.37,.34);
    const walls=sticks(cent,54),axes=[V(.86,.45,.24).normalize()];
    axes.push(V(-.45,.86,0).normalize());
    for(let j=0;j<2;j++){
      const axis=axes[j],u=V(-axis.y,axis.x,0).normalize(),w=axis.clone().cross(u);
      for(let i=0;i<9;i++)for(let k=0;k<3;k++){
        const angle=tau*i/9+(k-1)*.18,d=.103+.011*(k-1);
        const c=V(j?-.147:.13,j?.043:-.079,.11).addScaledVector(u,d*cos(angle)).addScaledVector(w,d*sin(angle));
        walls.rod([0x363171,0x6650aa,0x9b7fcb][k],c.clone().addScaledVector(axis,-.178),c.clone().addScaledVector(axis,.178),.017);
      }
    }
    walls.flush();
    const rails=[material(0x00868c),material(0x008184),material(0x059b97)];
    let mtPt;
    // Long tracks skirt alternate sides of the nucleus. Shorter tracks fan towards the cortex.
    const tips=[[-4.83,.27],[-4.18,.55],[-3.47,.68],[-2.48,.79],[-1.54,.71],
      [-.85,.84],[.12,.79],[.78,.82],[1.55,.74],[2.47,.77],[3.22,.69],
      [4.11,.49],[4.68,.41],[4.55,-.10],[4.46,-.56],[3.46,-.67],[2.72,-.79],
      [2.02,-.75],[1.27,-.84],[.32,-.78],[-.40,-.72],[-1.76,-.79],[-3.06,-.8],[-3.91,-.51],[-4.52,-.37]];
    tips.forEach(([x,v],j)=>{
      const target=at(x,v,.41+.16*cos(5*j)),side=v>0?1:-1;
      const via=[];
      if(x<-1.45){
        const h=1.15+.114*(j<5?3-j:j-21);
        via.push(V(.27,ny+side*h*.82,.05+.19*cos(j)),V(nx,ny+side*h,.019+.24*sin(j*4)));
        if(x<-2.25)via.push(V(-1.52,ny+side*h*.84,-.13+.19*sin(j)));
      }
      if(j===20)via.push(V(.49,-.88,.21));
      const path=new T.CatmullRomCurve3([origin,...via,target]);
      const pts=series(27,t=>{
        const p=path.getPoint(t),w=sin(PI*t);
        const q=clear(p.x+.052*w*sin(6*t+j),p.y+.097*w*cos(j*2.1+t*5),p.z-.095*sin(PI*t)*cos(4*j));
        return q;
      });
      if(j===10)mtPt=pts[22];
      wire(mt,pts,.042,rails[j%3],40,8);
    });
    // A perinuclear vimentin cage gives way to a looser, wavy peripheral network.
    const amber=[material(0xdc8b0b),material(0xef9d1e),material(0xd87b09)];
    let ifPt;
    for(let j=0;j<6;j++){
      const pts=series(50,t=>{
        const a=t*tau+.84*j,k=.081*cos(a*4+j),z=.3*sin(2*a+j*1.73)+.132*cos(3*j);
        const radius=1.128+k+.05*sin(j*2.48);
        return clear(nx+rx*radius*cos(a),ny+ry*radius*sin(a),nz+z,.081);
      });
      if(j===1)ifPt=pts[29];
      wire(vim,pts,j%3?.029:.039,amber[j%3],84);
    }
    for(let j=0;j<19;j++){
      const s=j<10?1:-1,k=j%10,v=(k-4.35)*.17;
      const x=s*(2.43+1.82*frac(j*.634+.15)),end=at(x,v,.45+.265*cos(4*j));
      const a=(s===1?0:PI)+s*(v*1.67+.57*sin(4*j));
      const pts=series(30,t=>{
        const f=a+s*(.61*sin(4*j+1))*(1-t);
        const u=mix(nx+1.35*cos(f),end.x,t),b=mix(ny+1.16*sin(f),end.y,t);
        const w=sin(PI*t);
        const y=b+w*(.27*sin(5.9*t+3*j)+.073*cos(18*t+j));
        return clear(u,y,mix(.04+.26*sin(3*j),end.z,t)+.114*w*cos(13*t+j));
      });
      wire(vim,pts,j%3?.029:.036,amber[(j+2)%3],42);
    }
    const tag=(name,p,slot,c)=>{
      const q=p.clone().applyQuaternion(cell.quaternion);
      api.label(name,q.x,q.y,q.z,slot,c);
    };
    return function(o){
      api.fit(0,0,0,11.0,7.12);
      [act.visible,mt.visible,vim.visible]=o.layers.map(Boolean);
      faces[1].visible=!o.cut;
      faces[0].material.opacity=o.transparent?.10:.38;
      faces[1].material.opacity=o.transparent?.055:.20;
      edge.opacity=o.transparent?.42:.84;
      stress.opacity=(mt.visible||vim.visible)?.54:.91;
      if(act.visible)tag('アクチン',actPt,'t20','#b42b40');
      if(mt.visible){
        tag('微小管',mtPt,'t78','#006469');
        tag('中心体',origin,'b78','#51427b');
      }
      if(vim.visible)tag('中間径フィラメント',ifPt,'b20','#965600');
      if(!mt.visible)tag('核',V(nx,ny,nz+.66),'b78','#62538a');
    }
  }
  // Cutaway close-ups. X is normal to the lateral membrane. In the basal
  // view the membrane turns by 90 degrees and the extracellular side is down.
  function adhesion(g,index,paired=false){
    const basal=index===5,tight=index===1,gap=index===4;
    const labels=[],tag=(...a)=>labels.push(a);
    const face=group(g),shell=group(g);
    const nodes=balls(g,460,14),core=sticks(g,160),cutLobes=balls(face,36,14);
    const fil=balls(g,680,10);
    const head=balls(shell,2580,8),tails=sticks(shell,3000);
    const frontHead=balls(face,510,8),frontTails=sticks(face,600);
    const gold=material(0xdc8b0b),lightGold=material(0xffbd46);
    const ifTint='#965600',actTint='#b42b40',purple='#644499',rasp='#ad2c67';
    const sides=[-1,1],r=.076,step=.156;
    // Two layers of lipid heads with a small clearance around each
    // transmembrane protein. The exposed rim has paired hydrocarbon tails.
    const rows=tight?[-1.12,0,1.12]:[-.84,0,.84];
    const integrinSites=[-.936,0,.936];
    const lanes=gap?[[0,.035],[1.06,-.23],[-1.06,-.23],[.53,-1.15],[-.53,-1.15]]:[];
    function wall(y,z){
      if(tight){
        const d=Math.max(0,abs(y)-1.13);
        return .385+.137*sin(Math.PI*Math.min(abs(y),1.12)/1.12)**2+1.22*d*d-.045*z;
      }
      return (gap?.71:1.45)+.046*y*y-.047*z;
    }
    function free(y,z){
      if(basal)return !integrinSites.some(a=>abs(y-a)<.28&&(abs(z)<.18||abs(z+1.092)<.18));
      if(gap)return !lanes.some(([a,b])=>Math.hypot(y-a,z-b)<.464);
      return !rows.some(a=>abs(y-a)<(tight?.119:.131)&&(tight||abs(z)<.22||abs(z+1.04)<.22));
    }
    const length=basal?17:14;
    for(const side of basal?[1]:sides){
      for(let i=-length;i<=length;i++)for(let j=-11;j<=2;j++){
        const z=j*step,y0=i*step;
        // Keep the lipids tangent to the bilayer as it curves away from
        // the sealing strand at the apical end.
        const n=tight&&i<length&&abs(y0+step/2)>1.13?
          Math.ceil(Math.hypot(step,wall(y0+step,z)-wall(y0,z))/(step*1.09)):1;
        for(let k=0;k<n;k++){
          const y=y0+k*step/n;
          if(!free(y,z))continue;
          const heads=j>0?frontHead:head,chains=j>0?frontTails:tails;
          const q=side*wall(y,z);
          const slope=side*(wall(y+.025,z)-wall(y-.025,z))/.05;
          const w=1/Math.hypot(1,slope);
          const pos=(u,a)=>basal?V(y+w*(a-u*slope),q+w*(u+slope*a),z):V(q+w*(u+slope*a),y+w*(a-u*slope),z);
          for(const edge of sides){
            const p=pos(edge*.203,0);
            heads.dot((i+j)%2?0x4dabb3:0x70c6c7,p.x,p.y,p.z,r);
            if(j===0||j===2||j===-11||abs(i)===length||!free(y+step,z)||!free(y-step,z)){
              for(const a of sides)chains.rod(0xa7d3c9,pos(edge*.167,.024*a),pos(edge*.01,.036*a),.021);
            }else chains.rod(0xa7d3c9,pos(edge*.16,0),pos(.01*edge,0),.043);
          }
        }
      }
    }
    // Each actin bundle curves back into the cytoplasm at the edge of
    // the field. Alternating strands give a distinct beaded appearance.
    function actin(side,y,root,tilt){
      for(let j=0;j<2;j++)for(let i=-21;i<=21;i++){
        const t=i/21,a=i*.98+Math.PI*j;
        const x=root+1.19*t*t+.055*cos(a);
        fil.dot(j?0xe64958:0xfa7880,side*x,y+.51*t*tilt+.069*sin(a),1.49*t,.092,.088,.106);
      }
    }
    // Use the same keratin fan on the cytoplasmic face of the two junctions.
    // The colour indicates the role of the plaque, not its protein composition.
    function anchor(side){
      const along=(x,y,z)=>basal?[y,x,z]:[side*x,y,z];
      function plate(c,x,y,z,rx,ry,rz){
        nodes.dot(c,...along(x,y,z),basal?ry:rx,basal?rx:ry,rz);
      }
      plate(0x7a4d9e,1.94,0,-.48,.257,1.43,1.03);
      for(let j=-3;j<=3;j++)plate(j%2?0x8552a5:0x9363b7,2.032,j*.335,.117,.16,.282,.277);
      function keratin(pts){
        for(const k of sides){
          const path=pts.map(([x,y,z],i)=>along(x,y+k*.047*cos(i*2.1),z+k*.05*sin(i*2.1)));
          wire(g,path,.069,k<0?gold:lightGold,24,7);
        }
      }
      for(const up of sides){
        keratin([[3.72,up*2.1,-.4],[2.87,up*1.77,-.26],[2.33,up*.85,-.21],[2.1,up*.68,-.1]]);
        keratin([[3.87,up*1.12,.73],[3.14,up*.52,.36],[2.6,up*.54,.32],[2.07,up*.33,.23]]);
        keratin([[3.86,up*.24,-.77],[3.06,up*.18,-.93],[2.68,up*.05,-.74],[2.06,up*.19,-.6]]);
      }
    }
    if(tight){
      // Paired rows of claudins form sealing strands along both membranes.
      for(const a of rows)for(let j=0;j<7;j++){
        const z=.04-j*.272,y=a+.046*sin(3*z+2*a);
        for(const s of sides){
          const x=s*wall(y,z);
          nodes.dot(0x7652ac,x,y,z,.302,.178,.146);
          nodes.dot(0xa279d8,x*.31,y,z,.164,.102,.122);
        }
      }
      for(const s of sides){
        // A scaffold connects the tight junction to cortical actin.
        nodes.dot(0x4b86ba,s*.96,.02,0,.345,.152,.167);
        nodes.dot(0x6594c0,s*1.27,.049,0,.217,.172,.181);
        actin(s,.05,1.53,-.45);
      }
      tag('細胞膜',-wall(1.84,0)-.21,1.84,0,'t19');
      tag('細胞間のすき間',.02,1.81,0,'t78');
      tag('アクチン',-2.11,-.09,1.04,'b20',actTint);
      tag('クローディン',.29,-1.12,.128,'b77',purple);
    }else if(index===2||index===3){
      // Classical or desmosomal cadherins consist of a membrane anchor
      // and five extracellular domains meeting the neighbouring chain.
      for(const s of sides)for(const y of rows)for(const z of [0,-1.04]){
        const x=wall(y,z);
        nodes.dot(0xbe306b,s*x,y,z,.365,.127,.14);
        for(let i=0;i<5;i++){
          const u=i/4,ax=(x-.33)*(1-u)+.067*u;
          nodes.dot(i%2?0xe14580:0xf476a0,s*ax,y+.133*sin(Math.PI*u)+s*.053*u,z,.174,.103,.128,-s*.31*cos(Math.PI*u));
        }
        if(index===2){
          nodes.dot(0x7854b3,s*(x+.47),y,z,.207,.167,.16);
          nodes.dot(0xa175ca,s*(x+.756),y+.04,z,.225,.143,.154,s*.23);
          if(z===0)actin(s,y+.04,x+1.032,.65);
        }
      }
      if(index===2){
        tag('アクチン',-3,.98,.97,'t19',actTint);
        tag('カドヘリン',.62,.99,.083,'t76',rasp);
        tag('細胞膜',-1.76,-1.44,0,'b22');
        tag('カテニン',2.16,-.83,.119,'b81',purple);
      }else{
        for(const side of sides)anchor(side);
        tag('中間径フィラメント',-2.96,1.8,-.2,'t23',ifTint);
        tag('カドヘリン',.62,.99,.082,'t77',rasp);
        tag('接着板',2.01,-.69,.36,'b78',purple);
        tag('細胞膜',-1.78,-1.61,.03,'b22');
      }
    }else if(gap){
      // Each half-channel consists of six subunits. Remove only the front
      // half of the central pair in cutaway mode to expose its aqueous pore.
      for(const [y,z] of lanes)for(const s of sides)for(let k=0;k<6;k++){
        const a=tau*(k+.5)/6,c=cos(a),d=sin(a);
        const set=y===0&&d>0?cutLobes:nodes;
        const m=wall(y,z);
        set.dot(k%2?0x557fd7:0x3d60b4,s*(m+.056),y+.331*c,z+.331*d,.503,.158,.169);
        set.dot(k%2?0x829ff2:0x6f8edb,s*.207,y+.287*c,z+.287*d,.236,.151,.151);
      }
      // A pale lining marks the lumen of the central, sectioned pore.
      const lumen=mesh(g,new T.CylinderGeometry(.153,.153,2.083,16,1,true,Math.PI/2,Math.PI),material(0xc7eaff));
      lumen.rotation.z=Math.PI/2;lumen.position.z=.035;
      for(const [x,y,z] of [[-2.38,.39,-.21],[-1.56,.01,.03],[-.35,0,.04],[.77,0,.04],[1.63,-.11,.03],[2.15,-.63,.12]]){
        nodes.dot(0xf49b18,x,y,z,.107);
      }
      tag('細胞膜',-.99,1.86,0,'t19');
      tag('コネクソン',.86,1.12,.05,'t78','#2a529f');
      tag('イオン',-1.56,.01,.03,'b23','#965600');
      tag('細胞間の通路',.04,0,.035,'b76','#2a529f');
    }else{
      // Type II hemidesmosome in a simple intestinal epithelium. A single
      // cytoplasmic plaque faces a matrix network across the basal membrane.
      anchor(1);
      const fibrils=[material(0x7eb1c8,.79),material(0x5b9abd,.74),material(0x9fcbd8,.86)];
      const laminin=material(0x376ac0),branch=material(0x5885cf);
      // Basement membrane, shown as a fibrous layer rather than a second
      // lipid bilayer. Interweave the longitudinal and oblique fibres in 3D.
      for(let j=0;j<3;j++)for(let i=0;i<7;i++){
        const path=Array.from({length:20},(_,k)=>{
          const x=(k/19-.5)*5.45;
          return [x,-.45-.325*j+.105*sin(3.8*x+i*3+j)+.046*sin(8*x+i+j),
                  -1.69+.38*i+.14*cos(x*3+j*2+i)];
        });
        wire(g,path,.048+(i%3)*.011,fibrils[(i+j)%3],42,6);
      }
      for(let i=-6;i<=6;i++)for(let j=0;j<2;j++){
        const path=Array.from({length:15},(_,k)=>{
          const t=k/14,x=.406*i+.23*sin(t*5.6+j*3+i);
          return [x,-.754+.387*cos(t*6.1+2*i+j*3),-.52+(t-.5)*2.47];
        });
        wire(g,path,.045,fibrils[(i+j+6)%3],24);
      }
      for(const x of integrinSites)for(const z of [0,-1.092]){
        const y=wall(x,z);
        // Two transmembrane subunits. The longer cytoplasmic tail of
        // beta4 engages the plectin-containing plaque.
        for(const s of sides){
          const cx=x+s*.108,c=s<0?0x0c796e:0x22ad8e;
          const tip=V(cx,y+(s<0?.293:.43),z);
          core.rod(c,V(cx,y-.295,z),tip,.088);
          nodes.dot(c,tip.x,tip.y,tip.z,.091,.101,.104);
          nodes.dot(s<0?0x108579:0x39b89b,x+s*.146,y-.473,z,.115,.268,.117,s*.16);
          nodes.dot(c,x+s*.149,y-.756,z,.13,.181,.143,-s*.28);
          nodes.dot(s<0?0x087d71:0x2ab593,x+s*.082,y-.937,z,.163,.17,.175,-s*.28);
        }
        nodes.dot(0xa27bca,x+.105,1.848,z+.068,.161,.143,.118,-.12);
        // Extracellular ligand. The globular end of laminin contacts the
        // integrin head. The other arms enter the matrix.
        const y0=y-1.155;
        for(let i=-1;i<=1;i++)nodes.dot(i?0x497dcd:0x285bac,x+i*.139,y0-.04*abs(i),z+.01,.107,.106,.109);
        const ax=x+.063*sin(8*x+z),az=z+.022;
        wire(g,[[x,y0-.055,z],[x+.024,.001,z+.033],[ax,-.27,az]],.066,laminin,14);
        for(const s of sides){
          wire(g,[[ax,-.27,az],[x+s*.149,-.392,az+.055],[x+s*.306,-.572,z+.074],
                   [x+s*.425,-.702,z+.098]],.054,branch,14);
          nodes.dot(0x4e7bc2,x+s*.425,-.702,z+.098,.093);
        }
        wire(g,[[ax,-.27,az],[x+.015,-.462,z-.171],[x-.034,-.782,z-.36]],.049,laminin,12);
      }
      tag('中間径フィラメント',-1.77,2.87,-.26,'t23',ifTint);
      tag('接着板（プレクチンなど）',.67,2.04,.117,'t77',purple);
      tag('細胞膜',2.039,1.84,0,'r44');
      tag('インテグリン',-1.04,.85,0,'l59','#046854');
      tag('ラミニン',1.02,.304,.01,'r70','#2454a1');
      tag('基底膜',-.42,-.88,.27,'b36','#295876');
    }
    for(const bin of [nodes,core,fil,head,tails,frontHead,frontTails,cutLobes])bin.flush();
    const hw=[0,6.46,8.67,8.65,6.68,8.05][index];
    let last;
    return function(o){
      face.visible=gap&&!o.cut;
      if(last!==!!o.transparent){
        last=!!o.transparent;
        for(const b of [head,tails,frontHead,frontTails]){
          b.mat.transparent=last;b.mat.depthWrite=!last;b.mat.opacity=last?.225:1;b.mat.needsUpdate=true;
        }
      }
      if(paired)return;
      if(basal)api.fit(0,1.30,-.31,7.88,5.72);
      else api.fit(0,0,-.17,hw,5.32);
      for(const args of labels)api.label(...args);
    };
  }

  // A matched top half in two independent viewports. The same geometry
  // is used for individual views and for this comparison.
  function anchorPair(g){
    const left=group(g),right=group(g);
    left.rotation.z=-Math.PI/2;
    const showLeft=adhesion(left,3,true),showRight=adhesion(right,5,true);
    return o=>{
      showLeft(o);showRight(o);
      api.fit(0,0,-.31,11.75,8.79);
      api.pair(left,right);
    };
  }
  const modes=[],builders=[enterocyte,fibro,transport,centrosome,actin,
    ...[1,2,3,4,5].map(n=>g=>adhesion(g,n)),anchorPair,
    g=>window.makeFiberStructure(g,api,{T,V,group,material,mesh,balls,tau,sin,cos})];
  let hold=null,mode=-1,delay=0,previous=0;
  return function(t,o){
    const i=o.mode===4?builders.length-1:o.mode===3?2+o.motion:o.mode===2&&o.join?4+o.join:o.mode===1?1:0;
    if(mode!==i){
      if(mode!==-1)modes[mode].node.visible=false;
      mode=i;hold=null;delay=0;
      if(!modes[i]){
        const node=group(root);
        modes[i]={node,frame:builders[i](node)}
      }
      modes[i].node.visible=true
    }
    if(o.mode!==3){modes[i].frame(o);return}
    if(o.blocked){
      if(hold===null)hold=(30+t-delay)%30;
    }else{
      if(hold!==null)delay=(30+t-hold)%30;
      else if(t<previous||t-previous>.8)delay=0;
      hold=null;
    }
    previous=t;
    modes[i].frame(t,o,hold??((30+t-delay)%30))
  }
};
