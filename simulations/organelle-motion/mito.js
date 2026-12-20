/* Mitochondrial dynamics. Distances, timing and stoichiometry are schematic. */
window.makeMito = function(root, api) {
  const T = THREE, tau = Math.PI * 2, {cos, sin, sqrt, max, min} = Math;
  const smooth = (a,b,t) => { const u = min(1,max(0,(t-a)/(b-a))); return u*u*(3-2*u); };
  const lerp = (a,b,t) => a + (b-a)*t;
  function add(g,m,x=0,y=0,z=0) { g.add(m); m.position.set(x,y,z); return m; }
  const group = (g,...v)=>add(g,new T.Group(),...v), cell=group(root), interior=group(cell), resp=group(root);
  const sphere=new T.SphereGeometry(1,18,14), mats=new Map();
  function mat(c) {
    if (!mats.has(c)) mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.44,side:T.DoubleSide}));
    return mats.get(c);
  }
  function ball(g,c,x,y,z,w,h=w,d=w) {
    const m=add(g,new T.Mesh(sphere,mat(c)),x,y,z); m.scale.set(w,h,d); return m;
  }
  function rod(g,c,x,y,z,r,h) {
    return add(g,new T.Mesh(new T.CylinderGeometry(r,r,h,16),mat(c)),x,y,z);
  }
  // Reuse a single mesh per population of moving beads.
  function beads(g,c,n) {
    const mesh=add(g,new T.InstancedMesh(new T.SphereGeometry(1,8,6),mat(c),n));
    mesh.frustumCulled=false;
    const m=new T.Matrix4();
    return (i,x,y,z,w,h=w,d=w)=>{
      mesh.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z));
      if (i===n-1) mesh.instanceMatrix.needsUpdate = true;
    };
  }
  const outer=0xdd694e, inner=0xe99440, dna=0x8039a6, drp=0x008380;
  const pieces = [], ring=beads(cell,drp,54);
  // Surface swept around a shared bending axis. Each half closes its own pole during fission.
  function shell(s,isInner) {
    const N=60,K=44, L=K+5, geo=new T.BufferGeometry(), index=[],colors=[];
    const pos=new T.BufferAttribute(new Float32Array(3*(N+1)*L),3).setUsage(T.DynamicDrawUsage);
    for (let i=0;i<=N;i++) for(let j=0;j<L;j++) {
      const a=i*L+j;
      if(i<N&&j<L-1) index.push(a,a+1,a+L,a+L,a+1,a+L+1);
      const c=new T.Color(j<2||j>K+2?(isInner?0xffd572:0xffa477):isInner?inner:outer);
      c.multiplyScalar(.94 + .065*cos(i*.45+j*.39)+.048*sin(j*5.1+i));
      colors.push(c.r,c.g,c.b);
    }
    geo.setAttribute('position',pos); geo.setAttribute('color',new T.Float32BufferAttribute(colors,3)); geo.setIndex(index);
    const m=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.48});
    const mesh=add(isInner?interior:cell,new T.Mesh(geo,m)); mesh.frustumCulled=false;
    mesh.renderOrder=isInner?1:2;
    return (t,o,axis,neck)=>{
      const see=o.transparent;
      if(m.transparent!==see) {m.transparent=see; m.depthWrite=!see; m.needsUpdate=true;}
      m.opacity=see?(isInner ? .26 : .18):1;
      for(let i=0;i<=N;i++) {
        const u=(1-cos(Math.PI*i/N))/2;
        const [x,y,z,r]=axis(s,u,isInner,neck);
        for(let j=0;j<L;j++) {
          const q=min(1,max(0,(j-2)/K)), a=(o.cut?Math.PI*(q-1)+.14:tau*q);
          const edge=o.cut&&(j<2||j>K+2);
          const rr=r*(1+.013*cos(5*a+9*u+s+t*tau/10)*sin(u*9))*(edge?(j===0||j===L-1 ? .939 : .988):1);
          pos.setXYZ(i*L+j,x,y+rr*cos(a),z+rr*sin(a));
        }
      }
      pos.needsUpdate=true; geo.computeVertexNormals();
    }
  }
  function loop(g) {
    const p=Array.from({length:80},(_,i)=>{
      const a=tau*i/80; return new T.Vector3(.42*cos(a)+.09*sin(3*a),.24*sin(a)+.05*cos(5*a),.08*sin(4*a));
    });
    return add(g,new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p,true),88,.037,7,true),mat(dna)));
  }
  for(const s of [-1,1]) {
    const drawOuter=shell(s,false),drawInner=shell(s,true);
    const folds=[], aDNA=loop(interior), ribosomes=beads(interior,0x984628,65), granules=beads(interior,0xfdd37c,90);
    for(let i=0;i<8;i++){
      const sign=(i%2?1:-1)*s, u=.142+.103*i;
      const g=group(interior);
      // Lamellar cristae project from the inner boundary membrane, alternately above and below.
      const pts=[];
      for(let j=0;j<=16;j++){
        const v=j/16;
        pts.push(new T.Vector2(.13+.035*sin(v*Math.PI)+.065*(1-smooth(0,.18,v)),v*1.31));
      }
      for(let j=1;j<=8;j++) pts.push(new T.Vector2(.13*cos(j*Math.PI/16),1.31+.17*sin(j*Math.PI/16)));
      const fold=add(g,new T.Mesh(new T.LatheGeometry(pts,24),mat(0xffc45c)));
      fold.scale.z=3.18;
      const line=add(g,new T.Mesh(new T.LatheGeometry(pts,12,Math.PI*1.94,.38),mat(0xffe3a0)));
      line.scale.set(1.01,1.001,3.2);
      for (let j=-1;j<=1;j++){
        const z=j*.18,h=1.48-.02*j*j;
        rod(g,0xae5333,0,h,z,.019,.12);
        ball(g,0xffedba,0,h+.085,z,.059,.062,.06);
      }
      folds.push({g,u,sign,i});
    }
    pieces.push((t,o,axis,nOut,nIn,spread)=>{
      drawOuter(t,o,axis,nOut);
      if(!interior.visible){
        const [x,y,z,r]=axis(s,.51,false,nOut);
        if(s<0) api.label('外膜',x,y,z+r);
        return;
      }
      drawInner(t,o,axis,nIn);
      for(const {g,u,sign,i} of folds) {
        const foot=u-.068*nIn*(1-i/7);
        const [x,y,z,r]=axis(s,foot,true,nIn);
        const [x2,y2,z2,r2]=axis(s,foot+.017,true,nIn);
        const slope=max(-1,min(1,(y2-y-sign*(r2-r))/(x2-x)));
        const h=.84+.14*cos(4*i+s)+.05*sin(tau*7*t/30+i);
        g.position.set(x,y-sign*r*.942,z-.026);
        const a=.11*sin(t*4*tau/30+i)+.13*sin(i*2+s);
        g.scale.set(.98,h*r,.84*r); g.rotation.set(.07*cos(i+t*tau/6),.34*sin(i*4+t*tau/30),sign<0?Math.PI+a:a);
        g.matrixAutoUpdate=false;
        g.updateMatrix();
        g.matrix.elements[1]+=slope*g.matrix.elements[0];
      }
      const [dx,dy,dz,dr]=axis(s,s===1?.73:.36,true,nIn);
      aDNA.position.set(dx,dy+.16*sin(t*tau/6+s),dz+.56*dr);
      aDNA.rotation.set(.44*sin(t*4*tau/30+s),.36*cos(tau*t/10+s),s*.49+.3*sin(t*4*tau/30));
      for(let j=0;j<155;j++){
        const u=.127+.773*((j*.618)%1)+.026*sin(t*tau/3.75+j);
        const [x,y,z,r]=axis(s,u,true,nIn);
        const a=t*tau/30*(1+j%2)+j*2.52;
        const d=(.4+.45*(.5+.5*cos(j*7.6)))*r;
        (j<65?ribosomes:granules)(j<65?j:j-65,x,y+d*cos(a),z+d*sin(a),j<65?.046+.008*cos(j):.025);
      }
      if(s===-1){
          api.label('ミトコンドリアDNA',...aDNA.position.toArray());
          const [x,y,z,r]=axis(s,.66,false,nOut);
          api.label('外膜',x,y+r,z);
        } else {
          const [x,y,z,r]=axis(s,.73,true,nIn);
          api.label('内膜',x,y-r,z);
          const f=folds[2];api.label('クリステ',f.g.position.x,f.g.position.y+f.sign*f.g.scale.y,f.g.position.z+.27);
        }
    });
  }
  // Small transmembrane proteins reveal the curvature of the uncut outer surface.
  const pores = beads(cell,0xb34833,164);
  const mixed=[beads(interior,0x147f8e,15),beads(interior,0xb72d58,15)];
  function dynamics(t,o) {
    interior.visible=o.cut||o.transparent;
    const a=t*tau/30;
    const nOut=o.blocked?0:1-smooth(4.5,10,t)+smooth(21,25,t),nIn=o.blocked?0:1-smooth(4.5,9.65,t)+smooth(23,26.6,t);
    const travel=o.blocked ? .09+.83*(.5+.5*cos(a*2-1.6)):smooth(10,15,t)-smooth(17,21,t);
    const spread=travel, gap=travel*.88, center=.21*sin(3*a);
    function axis(s,u,inside,n) {
      const bevel=sqrt(max(0,1-(max(0,(u-.745)/.255))**2));
      const throat=sqrt(max(0,1-(max(0,1-u/.265))**2));
      const profile=lerp(throat,1,n);
      const edge=inside ? .17 : 0;
      const l=5.57+.19*sin(4*a+s)-.48*spread;
      // Close both inner tips before scission and round them as the outer membranes meet.
      const rounding=inside ? 1-smooth(8.95,9.65,t)+smooth(22.75,23.3,t) : 0;
      const tip=inside && !o.blocked ? edge*(1-n)*(1-rounding):edge*(1-n);
      const x=center+s*(gap+tip+u*(l-edge-tip));
      const y=-.27+.3*cos(2*a)+.64*sin(x*.73+.49*sin(3*a))+.19*x+.15*sin(x*1.2+4*a)+s*spread*(.65+.21*cos(a*9+s));
      const z=.22*cos(x*.85+a*3)+s*spread*.5;
      return [x,y,z,(1.45-edge+.08*sin(x*2+5*a)+.065*cos(x*4-3*a))*profile*bevel];
    }
    for(const update of pieces) update(t,o,axis,nOut,nIn,spread);
    for(let i=0;i<164;i++){
      const s=i%2 ? 1:-1, u=.045+.9*((i*.364735)%1);
      const [x,y,z,r]=axis(s,u,false,nOut);
      const a=tau*((i*.611)%1)+.037*sin(i+14*t*tau/30);
      const visible=(!o.cut||sin(a-.14)<0);
      pores(i,x,y+r*cos(a),z+r*sin(a),visible ? .044 : 0);
    }
    const [x,y,z,r]=axis(-1,0,false,nOut);
    const recruited=o.blocked?0:smooth(3,4.9,t)-smooth(9.1,10,t);
    for(let i=0;i<54;i++) {
      const a=i*tau/27+t*.56;
      ring(i,x+.17*(i/27-1),y+(r+.09)*cos(a),z+(r+.09)*sin(a),.11*recruited);
    }
    if (recruited>.42) api.label('Drp1',x,y+r+.11,z);
    // Tracer particles exchange across the central region only when matrices are connected.
    for(let k=0;k<2;k++) for(let j=0;j<15;j++){
      const s=k*2-1, blend=t<10?smooth(0,3,t):smooth(26,30,t);
      const f=(j+.5)/15, u=.12+.25*f;
      const p = o.blocked ? 1 : t<10?lerp((j%2?-1:1)*.9,1,blend):lerp(1,(j%2?-1:1)*.9,blend);
      const [mx,my,mz,mr]=axis(s*Math.sign(p),u*Math.abs(p),true,nIn);
      mixed[k](j,mx,my+mr*.38*cos(6*a+f*23),mz+mr*(.43+.15*sin(7*a+f*19)),.053);
    }
    if(o.follow) {
      const [tx,ty,tz]=axis(-1,.42*travel,false,nOut);
      api.focus(tx,ty,tz,1.8);
    }
    const state=o.blocked?['融合を阻害','近づいても外膜がつながらず、二つのミトコンドリアは分かれたままです。']:t<4?['形のゆらぎ','二重膜に囲まれたミトコンドリアが、形を変えながら移動します。']:
      t<10?['くびれと分裂','外膜に集まったタンパク質 Drp1 が輪を作り、くびれを絞ります。']:
      t<18?['分裂後の移動','二つに分かれたミトコンドリアが、それぞれ移動します。']:
      t<21?['接近','二つのミトコンドリアの外膜が近づきます。']:
      t<23?['外膜の融合','まず外膜がつながります。内膜の内側はまだ別々です。']:
      t<26?['内膜の融合','内膜が融合し、マトリックスがつながります。']:
      ['内容物の混合','マトリックスの物質を示す赤と青緑の粒が、境界を越えて混ざります。'];
    api.status(...state);
  }

  // Cross section through a crista. NADH-linked pathway (complex II is omitted).
  const bilayer=group(resp), count=50*2*4;
  const heads=beads(bilayer,0xefad52,count),tails=beads(bilayer,0xefcb87,count*2);
  function height(x) { return .2+.18*cos(.82*x); }
  for(let j=0;j<count;j++){
    const x=(j%50-24.5)*.257,z=(Math.floor(j/50)%4-1.5)*.27;
    const h=height(x),side=j<200?-1:1;
    heads(j,x,h+side*.56,z,.14,.145,.14);
    for(let n=0;n<2;n++) tails(j*2+n,x+.072*(n-.5),h+side*.26,z,.047,.265,.06);
  }
  const complexes=[-4.75,-2.04,.55], teal=0x047d92, mint=0x48b3b6;
  for(const [i,x] of complexes.entries()){
    const g=group(resp,x,height(x),0);
    for(let j=0;j<7;j++) {
      const a=tau*j/7;
      const m=ball(g,j%2?teal:mint,.5*cos(a)*(i?1:1.42),0,.48*sin(a),.28,.94+.12*cos(a),.3);
      m.rotation.z=.15*sin(5*a);
    }
    for(let j=0;j<4;j++) {
      const a=tau*j/4;
      ball(g,j%2?0x3b9cbd:0x28658a,.34*cos(a),.77+.1*sin(5*a),.38*sin(a),.34,.4,.4);
    }
    for(let j=0;j<10;j++){
      const a=tau*j/10;
      const x=i===0?-.52-.36*sin(a):.4*sin(a);
      ball(g,j%2?0x458db1:0x5dadbf,x,(i===0?-1.16:-.78)+.36*cos(3*a),.3*cos(a),.29,.39,.3);
    }
  }
  // F₀ rotor, central stalk and stationary F₁ head.
  const synth=group(resp,4,height(4),0), rotor=group(synth);
  for(let j=0;j<8;j++){
    const a=tau*j/8;
    ball(rotor,j===0?0xfac65d:j%2?0x7567b1:0xa291e5,.49*cos(a),0,.49*sin(a),.23,.92,.24);
  }
  rod(rotor,0x7451ad,0,-1.12,0,.17,1.52);
  rod(rotor,0xffcb67,.14,-1.06,0,.076,.9);
  rod(synth,0x876bae,-.84,-1,0,.085,2.15);
  ball(synth,0x6556a1,-.76,.05,0,.32,.88,.32);
  const lobes=[];
  for(let i=0;i<6;i++){
    const a=i*tau/6+.16;
    lobes.push(ball(synth,i%2?0x8972ca:0xb2a0e4,.52*cos(a),-1.98,.52*sin(a),.4,.7,.42));
  }
  ball(synth,0x846aca,0,-2.52,0,.39,.19,.39);
  const aqua=0x03a8c6, gold=0xffcb00, phosphate=0x65aa36;
  mat(aqua).emissive.set(0x003248); mat(gold).emissive.set(0xcc7b00);
  const ions=beads(resp,aqua,80),electrons=beads(resp,gold,4);
  const qcarrier=ball(resp,0xe57037,-3.45,height(-3.45),.64,.22);
  const cytochrome=ball(resp,0xbb5478,-.8,1.65,.5,.31);
  const oxygen=group(resp,.8,-1.9,0), waters=[];
  for(const s of [-1,1]){
    const g=group(oxygen);
    ball(g,0xdf4643,0,0,0,.16);
    const h=[-1,1].map(v=>ball(g,0xc7d8e6,v*.16,-.12,.02,.103));
    waters.push({s,g,h});
  }
  const adp=group(resp),pi=ball(resp,phosphate,0,0,0,.135);
  ball(adp,0x36895d,0,0,0,.22,.16,.18);
  ball(adp,0x82bd71,-.26,0,0,.14);
  ball(adp,phosphate,-.5,.05,0,.134);
  ball(adp,phosphate,-.72,0,0,.134);
  const path=[[-5.3,-1.49],[-5.22,-.1],[-3.49,height(-3.49)],[-2.05,.35],[-1.91,1.35],[-.85,1.69],[.55,1.39],[.61,.22],[.78,-1.22]];
  function respiration(t,o) {
    for(const c of [0xefad52,0xefcb87]){
      const m=mat(c);
      if(m.transparent!==o.transparent) {m.transparent=o.transparent;m.opacity=o.transparent ? .27 : 1;m.depthWrite=!o.transparent;m.needsUpdate=true;}
    }
    rotor.rotation.y=t*tau/2.5;
    lobes.forEach((m,i)=>m.scale.y=.7+.045*sin(t*tau/2.5+i*tau/6));
    // H⁺ concentration is higher in the intermembrane space.
    for(let i=0;i<56;i++){
      const x=5.87*sin(i*14.1)+.24*cos(t*tau/3+i*12), y=2.53+.77*sin(i*23)+.19*sin(t*12*tau/30+i);
      ions(i,x,y,.72*sin(i*8+t*tau/6),.091);
    }
    for(let i=56;i<64;i++){
      ions(i,-6.14+1.66*(i-56)+.16*sin(t*tau*14/30+i),-2.66+.43*cos(i*23+t*7*tau/30),.7*sin(i*18+t*tau/6),.09);
    }
    for(let i=0;i<16;i++) {
      const k=i%4, v=(t/5+Math.floor(i/4)*.25+k*.35)%1;
      const x=k===3?3.4:complexes[k];
      ions(i+64,x+.17*sin(6*v+i),k===3?lerp(2.85,-1.55,v):lerp(-1.92,2.61,v),.92,.108*min(1,v*12,(1-v)*12));
    }
    qcarrier.position.x=-3.43+.3*sin(t*tau/2.5);
    cytochrome.position.x=-.8+.36*cos(t*tau/2.5);
    for(let i=0;i<4;i++) {
      const n=((t/5+i/4)%1)*(path.length-1), j=Math.floor(n), v=n-j;
      const [x,y]=path[j],[nx,ny]=path[j+1];
      electrons(i,lerp(x,nx,v),lerp(y,ny,v),1.11,.103);
    }
    const u=(t%5)/5, split=smooth(.42,.6,u);
    oxygen.position.y=lerp(-2.87,-1.43,smooth(0,.44,u))-.96*smooth(.58,1,u);
    oxygen.scale.setScalar(min(1,u*14,(1-u)*14));
    for(const {s,g,h} of waters) {
      g.position.x=s*(.135+.39*split);
      g.rotation.z=s*.39*split;
      h.forEach(m=>m.scale.setScalar(.103*split));
    }
    const v=(t%3.75)/3.75, bind=smooth(0,.44,v), product=smooth(.55,.97,v);
    adp.position.set(lerp(6.1,4.94,bind)+1.18*product,-1.97-.89*product,.84);
    pi.position.set(lerp(2.44,4,bind)+1.18*product,lerp(-1.28,-1.92,bind)-.89*product,.84);
    const size=min(1,v*17,(1-v)*17);
    adp.scale.setScalar(size); pi.scale.setScalar(.135*size);
    api.label('膜間腔（H⁺が多い）',-3.3,2.5,.15);
    api.label('電子伝達系',-2,.23,.8);
    api.label('マトリックス',-2.89,-2.14,.15);
    api.label('ATP合成酵素',4,-1.82,.91);
    if(t>=12&&t<18) api.label(split>.5?'水':'酸素',.8,oxygen.position.y,.18);
    if(t>=24) api.label(v>.44?'ATP':'ADP',adp.position.x-.3,adp.position.y,.98);
    if(o.follow) api.focus(-4.7+5.38*smooth(0,15,t)+3.28*smooth(16,21,t)-8.66*smooth(28,30,t),0,0,1.68);
    const state=t<6?['電子の受け渡し','NADH から受け取った電子（黄）が、複合体Ⅰ、Ⅲ、Ⅳの順に受け渡されます。']:
      t<12?['H⁺の輸送','電子の移動で得たエネルギーを使い、H⁺（水色）が膜間腔側に運ばれます。']:
      t<18?['酸素から水へ','複合体Ⅳで酸素が電子とマトリックスの H⁺ を受け取り、水になります。']:
      t<24?['ATP合成酵素の回転','H⁺ が電気化学的勾配に従ってマトリックスへ戻ると、酵素の回転部分が回ります。']:
      ['ATPの合成','回転に伴って酵素の形が変わり、ADP とリン酸から ATP（緑）が合成されます。'];
    api.status(...state);
  }
  let network,drawNetwork;
  return function(t,o) {
    if(o.mode===2&&!network){network=group(root);drawNetwork=window.makeNetwork(network,api)}
    if(network)network.visible=o.mode===2;
    if(o.mode===2){resp.visible=cell.visible=false;drawNetwork(t,o);return}
    resp.visible=o.mode===1; cell.visible=!resp.visible;
    if (resp.visible) respiration(t,o); else dynamics(t,o);
  };
};
