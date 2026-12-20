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
  const modes=[],builders=[transport,centrosome,actin];
  let hold=null,mode=-1,delay=0,previous=0;
  return function(t,o){
    const i=o.mode||0;
    if(mode!==i){
      if(mode!==-1)modes[mode].node.visible=false;
      mode=i;hold=null;delay=0;
      if(!modes[i]){
        const node=group(root);
        modes[i]={node,frame:builders[i](node)}
      }
      modes[i].node.visible=true
    }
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
