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
  const dots=pool(main,1400), particles=pool(detail,900);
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
  const ER=mat(0x559ad7),erlip=mat(0x9cd8fb),erlumen=mat(0x2f77ae),gLip=mat(0x89e9dc);
  const amino=0xff8a21, sugar=0xec3c77, dark=0x473882, lilac=0x8974ce;
  const cargoColor=mat(amino),glycoColor=mat(sugar);
  cargoColor.emissive.set(0x602000);glycoColor.emissive.set(0x35000d);
  function shells(mats,alpha){for(const m of mats){m.opacity=alpha;m.transparent=alpha<1;m.depthWrite=alpha>=1}}
  // Double nuclear envelope and pores on the visible face of the nucleus.
  const nucleus=group(main,-7.22,.02,-.25);
  const nucMat=mat(0x8a8fc8), nucOut=mat(0x8cbded,.48);
  ell(nucleus,nucMat,0,0,0,1.6,2.83,1.68);ell(nucleus,nucOut,0,0,0,1.73,2.94,1.79);
  const poreGeo=new T.TorusGeometry(.13,.045,8,16), poreMat=mat(0x4b649e);
  for(let i=0;i<8;i++){
    let a=.23+.63*(i%2),b=(i-3.5)*.28;
    const q=mesh(nucleus,poreGeo,poreMat,1.73*sin(a)*cos(b),2.94*sin(b),1.79*cos(a)*cos(b));
    q.rotation.set(-b*.62,a,0);
  }
  // Rounded, folded cisternae with a rolled membrane rim and a visible lumen.
  function sack(p,outer,rim,inner){
    const a=grid(p,outer,22,36), b=grid(p,rim,4,36), c=grid(p,inner,18,34);
    const morph=(t,cut,fn)=>{
      const pass=(u,w,k)=>{
        const h=(u-.5)*PI, theta=w*tau, round=Math.pow(Math.max(0,cos(h)),.52);
        const y=round*cos(theta), z=round*sin(theta);
        return fn(sin(h)*k,y*k,(cut?-Math.abs(z):z)*k);
      };
      const surf=(u,w,k)=>pass(u,cut?w*.5:w,k);
      a((u,w)=>surf(u,w,1));
      if(cut){
        c((u,w)=>surf(u,w,.82));
        b((u,w)=>{const h=w*tau;return fn(cos(h)*(1-u*.18),Math.sign(sin(h))*Math.pow(Math.abs(sin(h)),.52)*(1-u*.18),0)});
      } else {b(null);c(null)}
    };
    return morph;
  }
  const er=Array.from({length:3},()=>sack(main,ER,erlip,erlumen));
  const golgi=Array.from({length:7},()=>{const wall=mat(0x2db5ad), inside=mat(0x0b908c);return {wall,inside,draw:sack(main,wall,gLip,inside)}});
  const pale=new T.Color(0x65cec3), deep=new T.Color(0x178c98);
  const gyr=(u,t)=>.13*sin(u*3+t*.65)+.08*cos(5*u-t*.38);
  const gx=(f,y,t)=>-1.13+3.17*f+.55*y*y+.055*sin(3.2*y+t*.6+f);
  function membranes(t,o){
    shells([ER,erlip,erlumen,gLip,nucMat],o.transparent?.36:1);
    for(let k=0;k<3;k++){
      const base=(k-1)*1.4;
      const fold=(s,d,z)=>[-4.88+d*1.85+.06*sin(4*z+t+k),base+.32*s+.16*d*d+gyr(d+k*.4,t)+.09*z,1.29*z-.02];
      er[k](t,o.cut,fold);
      for(let j=0;j<5;j++){
        const side=j<3?1:-1, z=((j%3)-1)*.53;
        if(o.cut&&z>0)continue;
        for(let i=0;i<8;i++){
          const d=-.59+i*.19+.035*sin(j*7+i*8+k*23),[x,y,w]=fold(side*(1-.43*(d*d+z*z)),d,z);
          if(Math.abs(d)>.73&&Math.abs(z)>.4)continue;
          if(k===1&&j===1&&Math.abs(x+4.52)<.29)continue;
          const a=.092+.012*sin(i*66+j*7);
          dots.add(dark,x,y+side*.046,w,a*1.12,a*.86,a);
          dots.add(lilac,x+.018,y+side*.16,w,a*.86,a*.62,a*.81);
        }
      }
    }
    const progress=(t-10)/9;
    for(let i=0;i<7;i++){
      const f=((progress+i/6+1/12+7/6*6)%(7/6))-1/12;
      const sz=.01+.99*ease(f,-1/12,.033)*(1-ease(f,.972,1.0834));
      const g=golgi[i];g.wall.color.copy(pale).lerp(deep,clamp(f));
      g.inside.color.copy(g.wall.color).multiplyScalar(.55);shells([g.wall,g.inside],o.transparent?.36:1);
      const center=.18*sin(2.1*f+t*.37);
      g.draw(t,o.cut,(s,y,z)=>[gx(f,y*sz,t)+s*(.19+.034*Math.pow(y,6))*Math.min(1,sz*3)+.17*z*z*sz,
        center+sz*(y*(2.42+.09*sin(f*3+t*.5))+.085*sin(3*z+f+t*.45)),sz*z*1.45]);
      if(sz>.45){
        for(let m=0;m<3;m++){
          const y=(m-1)*.77+.22*sin(m+i);
          dots.add(0x72dec9,gx(f,y*sz,t)-.065,center+sz*y*2.4,-.1,.06,.096,.07);
        }
      }
    }
  }
  // Vesicles are cut open in front view so the same molecule can be tracked.
  function sac(size,clr){
    const parent=group(main), wall=mat(clr,.5), edge=mat(clr);
    const half=mesh(parent,new T.SphereGeometry(size,30,18,PI,PI),wall);
    const full=mesh(parent,new T.SphereGeometry(size,30,18),wall);
    const lip=mesh(parent,new T.TorusGeometry(size,.031,8,36),edge);
    return (x,y,z,f,o,alpha=.82)=>{
      parent.visible=f>.001;if(!parent.visible)return;
      parent.position.set(x,y,z);parent.scale.setScalar(f);half.visible=lip.visible=o.cut;full.visible=!o.cut;
      wall.opacity=alpha*(o.transparent?.32:o.cut?1:.5);edge.transparent=true;edge.opacity=alpha;
    }
  }
  const erV=sac(.39,0x4896d7), gV=sac(.48,0x19a9a4);
  const shuttles=Array.from({length:15},(_,i)=>sac(.10+.035*(i%4),i<5?0x67b0ee:0x47bcb1));
  function traffic(t,o){
    for(let i=0;i<shuttles.length;i++){
      const u=(i*.289+t/(4+i%5))%1,b=sin(PI*u),side=i%2?1:-1;
      let x,y,z;
      if(i<5){x=-3.22+2.62*u;y=side*(1.48+.26*cos(i*11)+.55*b);z=-.6+.62*sin(i*23+u*3)}
      else if(i<10){x=2.38+3.34*u;y=side*(1.6+.55*sin(i*7)+.75*b);z=-.36+.8*cos(i*1.3+u*2)}
      else{x=2.55-3.16*u;y=side*(2.04+(.71+.28*cos(i*7))*b);z=-.2+.46*cos(t*.3+i)}
      const f=ease(u,0,.13)*(1-ease(u,.86,1));
      shuttles[i](x,y,z,f,o,.75);
      dots.add(i<10?0xf6b154:0x3b8d92,x,y,z+.025,.058*f);
    }
  }
  // A surface of revolution opens a fusion pore, then relaxes back into a plane.
  const plasma=mat(0x63cac3,.64),cyto=mat(0x249895,.72),pmx=5.67;
  const cmp=[grid(main,plasma,34,38),grid(main,cyto,34,38)];
  function pm(t,o){
    const open=ease(t,24,25.6),flat=ease(t,25.4,28);
    const cup= t>=24&&t<28,begin=PI*(.015+.46*open),far=o.cut?PI:tau;
    function curve(u,w,layer){
      const a=w*far, val=layer*.115;
      const end=.49+val, height=3.29/Math.max(Math.abs(cos(a)),Math.abs(sin(a))*1.9);
      let r,x;
      if(u<=.5){
        const b=lerp(PI,begin,u*2);
        r=cup?lerp(end*sin(b),u*1.46,flat):.73*u*2;
        x=cup?lerp(-.51+end*cos(b),val,flat):val;
      }else if(u<.68){
        const v=(u-.5)/.18;
        const rr=lerp(end*sin(begin),.73,flat),xx=lerp(-.51+end*cos(begin),val,flat);
        r=cup?lerp(rr,1.02,v*v):lerp(.73,1.02,v);
        x=cup?lerp(xx,val,v*(2-v)):val;
      }else{r=lerp(1.02,height,(u-.68)/.32);x=val}
      return [pmx+x+.045*sin(t*.55+2*r*cos(a))*ease(r,.92,2),r*cos(a),-r*sin(a)];
    }
    for(let k=0;k<2;k++){
      cmp[k]((u,w)=>curve(u,w,k));
      if(o.cut)for(let j=0;j<2;j++)for(let i=0;i<47;i++){
        const u=i<21?i/21*.68:.68+.32*(i-21)/25;
        if(i<21&&i%2&&!cup)continue;
        dots.add(k?0x1a9d99:0x46c0b6,...curve(u,j,k),.049);
        if(!k&&(!cup||i>=21)){
          const [x,y,z]=curve(u,j,0);
          dots.add(0xa0dada,x+.058,y,z,.049,.019,.026);
        }
      }
    }
  }
  function overview(t,o){
    dots.start();membranes(t,o);traffic(t,o);pm(t,o);
    const dx=-4.52,h=.32+.16*.2*.2+gyr(.2+.4,t);
    dots.add(dark,dx,h+.092,.01,.173,.126,.16);
    dots.add(lilac,dx,h+.254,.01,.14,.093,.133);
    for(let i=-8;i<=8;i++)dots.add(0x17807e,dx+.052*i,h+.182+.023*sin(i*.66+t),.08,.034,.022,.019);
    const fold=ease(t,1,3.35), release=ease(t,3,5.7), enter=ease(t,5.7,10), cis=clamp((t-10)/9);
    const exit=ease(t,18.8,20.9), outward=ease(t,20.9,24), ex=ease(t,25,29.7);
    const tunnel=gx(cis,0,t);
    let x=lerp(lerp(lerp(lerp(lerp(dx,-2.83,release),tunnel,enter),2.92,exit),pmx-.51,outward),7.44,ex);
    let y=lerp(h-.305,.15,release)+.21*sin(PI*enter)-.15*enter+.18*sin(2.1*cis+t*.37)*(enter-exit)+.23*sin(PI*outward)+.34*ex;
    let z=.04+.067*sin(t*1.85);
    const size=ease(t,0,.54)*(1-ease(t,29.55,30));
    for(let i=0;i<19;i++){
      const u=i/18, len=.093*Math.sin(2.5*t+11*u);
      const f=size*ease(t,.1*u+u*1.7,.4+u*1.7);
      dots.add(i%3?amino:0xffae3f,x+lerp(.023*cos(i),.099*sin(10*u+t*.9),fold),
        y+lerp(.35-.29*u,.11*cos(14*u-t),fold),z+lerp(.025*sin(i),len,fold),f*.071);
    }
    const trimmed=1-ease(t,11,13.7),added=ease(t,14.5,17.9);
    const chain=size*ease(t,2.6,3.5);
    for(let i=0;i<3;i++)dots.add(sugar,x+.018,y+.13+.057*i,z+.045,.045*chain);
    for(const sign of [-1,1]){
      dots.add(sugar,x+.061*sign,y+.284,z+.034,.048*chain);
      dots.add(0xff729e,x+.105*sign,y+.34+.083*(1-trimmed),z+.035,.051*chain*trimmed);
      dots.add(0xb72167,x+.115*sign,y+.331+.13*(1-added),z+.039,.054*chain*added);
      dots.add(sugar,x+.118*sign,y+.396+.12*(1-added),z+.045,.047*chain*added);
    }
    const erScale=ease(t,3.95,5.6)*(1-ease(t,9.19,10.8)), gScale=ease(t,19,20.9)*(1-ease(t,23.98,24.1));
    erV(x,y+.07,z,erScale,o);gV(x,y+.039*(1-outward),z,gScale,o);
    dots.finish();
    if(o.follow)api.focus(x,y,z,2.34);
    api.label('粗面小胞体',-4.35,-1.54,.01);
    api.label('ゴルジ体・シス面',-.75,1.9,0);
    api.label('トランス面',2.32,-1.89,0);
    api.label('細胞膜',pmx,2.2,0);
    if(t<29.8)api.label(t<3?'ポリペプチド鎖':t>10&&t<18?'糖鎖':t>=5&&t<9.6?'輸送小胞':t>=20&&t<24?'分泌小胞':'分泌タンパク質',x,y+(t>10&&t<18?.31:0),z);
    const phases=[
      [0,'タンパク質の合成','リボソームで合成される鎖が、粗面小胞体の内腔へ入ります。'],
      [2.5,'折りたたみと糖鎖の付加','小胞体内で鎖が折りたたまれ、糖鎖が付きます。'],
      [4,'輸送小胞の出芽','小胞体の膜がふくらみ、タンパク質を包んだ小胞が離れます。'],
      [6,'ゴルジ体への輸送','小胞がゴルジ体のシス面に向かい、膜が融合します。'],
      [10,'ゴルジ槽の成熟','タンパク質を含むゴルジ槽が、シス側からトランス側へと成熟します。'],
      [11.5,'糖鎖の切断','酵素の働きで、桃色の糖鎖から一部の糖が外れます。'],
      [14.5,'糖鎖の伸長','別の酵素が新たな糖を付け加え、糖鎖の枝が伸びます。'],
      [16.7,'酵素の逆行輸送','一部の酵素は、小さな小胞に乗って若いゴルジ槽へ戻ります。'],
      [18.5,'タンパク質の仕分け','トランス側で仕分けられ、このタンパク質は分泌小胞に入ります。'],
      [21,'細胞膜への輸送','分泌小胞が細胞膜に近づき、膜どうしが接触します。'],
      [24,'膜融合','小胞膜と細胞膜が融合し、細胞外へ通じる孔が開きます。'],
      [25.6,'エキソサイトーシス','タンパク質が細胞外に放出され、小胞膜は細胞膜の一部になります。']
    ];
    const phase=phases.filter(a=>a[0]<=t).pop();api.status(phase[1],phase[2]);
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
