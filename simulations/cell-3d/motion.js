// Normalized timelines are stateless, so dragging the time control works in both
// directions. All dimensions are schematic; +y is extracellular in membrane views.
export const processes = [
  {id:'secretion',name:'タンパク質の分泌',duration:18,steps:[
    {at:0,title:'粗面小胞体で合成',text:'赤い粒は分泌タンパク質を表します。小胞体に結合したリボソームで合成され、小胞体の内腔へ入ります。'},
    {at:.16,title:'小胞体からゴルジ体へ',text:'小胞体から出芽した輸送小胞が、タンパク質をゴルジ体のシス面へ運びます。'},
    {at:.36,title:'ゴルジ体で加工・仕分け',text:'黄の袋をシス面からトランス面へ順に強調します。タンパク質は加工され、行き先に応じて仕分けられます。'},
    {at:.60,title:'分泌小胞が移動',text:'ゴルジ体のトランス側から分泌小胞が出芽し、細胞膜に向かいます。'},
    {at:.84,title:'細胞外に放出',text:'分泌小胞の膜が細胞膜と融合し、中身が細胞外に出ます。膜の変化は「エキソサイトーシス」で拡大できます。'}
  ]},
  {id:'endocytosis',name:'エンドサイトーシス',duration:12,steps:[
    {at:0,title:'細胞外の物質',text:'正面から見ると、膜の上側が細胞外、下側が細胞質です。取り込まれる赤い粒を追いましょう。'},
    {at:.18,title:'細胞膜がくぼむ',text:'細胞膜の一部が細胞の内側へくぼみ、細胞外の物質を周囲の液体と一緒に包みます。'},
    {at:.50,title:'くびれが細くなる',text:'袋の入り口が残っている間、袋の中はまだ細胞外とつながっています。'},
    {at:.72,title:'小胞が切り離される',text:'細胞膜から小胞が離れます。取り込まれた物質は小胞の膜によって細胞質基質と隔てられています。'}
  ]},
  {id:'exocytosis',name:'エキソサイトーシス',duration:12,steps:[
    {at:0,title:'細胞膜に近づく',text:'正面から見ると、上側が細胞外です。分泌する物質（赤）を入れた小胞が細胞質側から近づきます。'},
    {at:.28,title:'膜どうしが融合',text:'小胞の膜が細胞膜と融合し、小胞の内腔と細胞外をつなぐ孔が開きます。'},
    {at:.50,title:'内容物の放出',text:'孔が広がり、中身が細胞外へ移動します。赤い粒が膜そのものを通り抜けるか、観察しましょう。'},
    {at:.82,title:'小胞の膜の行方',text:'この例では、小胞の膜が細胞膜の一部になります。分泌の前後で膜のどちらの面が細胞外に向いていますか。'}
  ]},
  {id:'motor',name:'微小管に沿う輸送',duration:14,steps:[
    {at:0,title:'微小管とキネシン',text:'青い管は微小管、黄色い粒を包む球は輸送小胞です。両者をつなぐキネシンの２つの頭部を見分けましょう。'},
    {at:.17,title:'頭部が交互に前へ',text:'キネシン１はATPの加水分解を利用して、微小管への結合と解離を繰り返します。'},
    {at:.49,title:'小胞を運ぶ',text:'２つの頭部が交互に相手を追い越します。小胞を結合した側も一緒に進みます。'},
    {at:.81,title:'移動の向き',text:'キネシン１は微小管のプラス端（正面から見て右）へ進みます。小胞と微小管の大きさの比は模式的です。'}
  ]},
  {id:'autophagy',name:'オートファジー',duration:16,steps:[
    {at:0,title:'分解する対象',text:'ここでは、傷んだミトコンドリア（橙）を分解する例を示します。紫色の袋はリソソームです。'},
    {at:.10,title:'隔離膜が伸びる',text:'青緑の隔離膜が伸び、ミトコンドリアを取り囲んでいきます。'},
    {at:.38,title:'オートファゴソーム',text:'隔離膜が閉じ、二重の膜で包まれた袋ができます。外側と内側の膜を見分けましょう。'},
    {at:.54,title:'リソソームと融合',text:'外側の膜がリソソームの膜と融合します。内側の膜とその中身が分解の対象になります。'},
    {at:.70,title:'分解と再利用',text:'リソソームの酵素が内側の膜とミトコンドリアを分解します。生じたアミノ酸などは細胞質基質に運ばれ、再利用されます。'}
  ]}
];

const {sin,cos,PI}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
function ease(t,a,b){
  const x=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return x*x*(3-2*x);
}

export function createMotion(T,id){
  const group=new T.Group();
  group.name='process-'+id;
  const white='#fff4de', pink='#ea3353', teal='#078781', gold='#ffa333';
  const unit=new T.SphereGeometry(1,14,10);
  function node(parent,x=0,y=0,z=0){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  function make(parent,geo,color,opacity=1,side=T.FrontSide){
    const mat=new T.MeshPhongMaterial({color,shininess:32,specular:0x38333b,side,
      transparent:opacity<1,opacity,depthWrite:opacity===1});
    const m=new T.Mesh(geo,mat);parent.add(m);return m;
  }
  function ball(parent,x,y,z,r,c,opacity=1){
    const m=make(parent,unit,c,opacity);m.position.set(x,y,z);
    if(Array.isArray(r))m.scale.set(...r);else m.scale.setScalar(r);
    return m;
  }
  function ring(parent,r,thickness,c){
    return make(parent,new T.TorusGeometry(r,thickness,7,52),c);
  }
  function curve(parent,pts,r,c){
    return make(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),24,r,7),c);
  }
  // A mesh grid, deformed in place for membrane curvature and fission.
  function sheet(parent,nu,nv,c,alpha=1){
    const geom=new T.BufferGeometry(),index=[];
    const attr=new T.BufferAttribute(new Float32Array((nu+1)*(nv+1)*3),3);
    geom.setAttribute('position',attr);
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
      const a=i*(nv+1)+j,b=a+nv+1;index.push(a,b,a+1,b,b+1,a+1);
    }
    geom.setIndex(index);
    const m=make(parent,geom,c,alpha,T.DoubleSide);
    m.frustumCulled=false;
    return (fn)=>{
      for(let i=0,k=0;i<=nu;i++)for(let j=0;j<=nv;j++)attr.setXYZ(k++,...fn(i/nu,j/nv));
      attr.needsUpdate=true;geom.computeVertexNormals();
    };
  }
  function vesicle(parent,r,c){
    const g=node(parent);
    ball(g,0,0,0,r,c,.25);
    ring(g,r,r*.066,c);
    return g;
  }
  function batch(parent,count,c){
    const mesh=new T.InstancedMesh(new T.SphereGeometry(1,9,6),new T.MeshPhongMaterial({color:c,shininess:36}),count);
    mesh.frustumCulled=false;
    parent.add(mesh);
    const obj=new T.Object3D();
    return (i,x,y,z,rx,ry=rx,rz=rx,angle=0)=>{
      obj.position.set(x,y,z);obj.scale.set(rx,ry,rz);obj.rotation.z=angle;obj.updateMatrix();
      mesh.setMatrixAt(i,obj.matrix);if(i===count-1)mesh.instanceMatrix.needsUpdate=true;
    };
  }

  function secretion(){
    const cargo=node(group),packet=vesicle(cargo,.239,'#007f76');
    const molecules=[[0,.075],[-.071,-.049],[.078,-.033]].map(([x,y])=>{
      const m=ball(cargo,x,y,.08,.073,pink);m.material.emissive.setHex(0x5c0006);return m;
    });
    // The path is a projection on the front of the organelles, not a pore through their membranes.
    const trace=node(group,0,0,1.05);
    for(let i=0;i<18;i++){
      const u=i/17;
      ball(trace,mix(.85,4.96,u),.025+.33*sin(PI*u*2.1),0,.031,teal);
    }
    const focus=ring(group,1,.044,'#bd7100');
    const halo=ring(cargo,.282,.024,white);
    const startX=.88,endX=5.02;
    return t=>{
      const budding=ease(t,.13,.20)-ease(t,.31,.38)+ease(t,.54,.62)-ease(t,.84,.90);
      const x=t<.36?mix(startX,2.02,ease(t,.135,.36)):
        t<.60?mix(2.02,2.98,ease(t,.36,.60)):
        t<.88?mix(2.98,endX,ease(t,.60,.88)):mix(endX,5.38,ease(t,.88,.99));
      const y=.025+.33*sin(PI*2.1*(x-.85)/4.11);
      cargo.position.set(x,y,1.4);
      halo.scale.setScalar(1+.07*sin(t*40));packet.scale.setScalar(Math.max(.001,budding));
      focus.visible=t>=.36&&t<.60;
      focus.position.set(2.02+.24*Math.round((x-2.02)/.24),.04,1.13);
      focus.scale.set(.20,1.24,1);
      molecules.forEach((m,i)=>{
        const a=2*PI*i/3+t*6;
        m.position.set(.086*sin(a),.086*cos(a)+.45*(i-1)*ease(t,.88,1),.09);
        m.scale.setScalar(.073*mix(.06,1,ease(t,.025*i,.07+i*.026)));
      });
    };
  }

  function membrane(exchangeOut){
    const rim=.072, upper='#ea819e',lower='#bb527f';
    const top=sheet(group,50,22,upper),bottom=sheet(group,50,22,lower);
    const surfaceY=.75,r=.92,split=.72;
    const scission=node(group);
    // The rear halves show both leaflets on a section through the axis of the pit.
    make(scission,new T.SphereGeometry(r+rim,26,18,PI,PI),lower,1,T.DoubleSide);
    make(scission,new T.SphereGeometry(r-rim,26,18,PI,PI),upper,1,T.DoubleSide);
    ring(scission,r+rim,rim*.67,lower);ring(scission,r-rim,rim*.67,upper);
    const cargo=Array.from({length:7},(_,i)=>{
      const g=node(group);ball(g,0,0,0,.147,i%2?'#f2505f':'#cd2152');
      ball(g,.10,.071,.023,.101,'#ff8569');return g;
    });
    const n=84;
    const bands=[1,-1].map(()=>sheet(group,50,1,'#fcb49f'));
    const heads=[batch(group,n,upper),batch(group,n,lower)];
  
    // Integral membrane proteins mark the orientation of the stable outer edges.
    for(const x of [-3.37,3.37]){
      const z=-.46;
      for(let i=-1;i<=1;i++){
        const s=ball(group,x+i*.155,surfaceY,z+.05*i,[.143,.404,.190],i?'#7254ac':'#9379c8');
        s.rotation.z=.16*i;
      }
      curve(group,[[x,.95,z],[x+.02,1.26,z],[x-.13,1.41,z],[x-.095,1.58,z]],.04,teal);
      for(const [dx,dy] of [[-.095,1.58],[-.14,1.38],[.06,1.44]])ball(group,x+dx,dy,z,.092,'#46ba97');
    }
    return t=>{
      const p=exchangeOut?1-t:t;
      const bend=ease(p,.16,.61),pinch=ease(p,.37,split),closed=p>=split;
      const depth=2*r*bend,cy=surfaceY-r-.8*ease(p,split,.97);
      scission.visible=closed;scission.position.y=cy;
      // The meridian goes from the pit bottom to its neck, then out into
      // the surrounding membrane. On separation it becomes a disk + sphere.
      const profile=u=>{
        if(closed)return [4.44*u,surfaceY];
        if(u<=.60){
          const q=u/.6,angle=q*PI;
          return [mix((1.64-.46*bend)*q,r*sin(angle),pinch),
            surfaceY-depth*mix((1-q*q)**2,(1+cos(angle))*.5,pinch)];
        }
        const q=(u-.6)/.4;
        return [mix((1.64-.46*bend)*(1-pinch),4.44,q),surfaceY];
      };
      const layers=[-1,1].map(sign=>u=>{
        const [x,y]=profile(u),a=profile(Math.max(0,u-.0001)),b=profile(Math.min(1,u+.0001));
        const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
        return [Math.max(0,x+rim*sign*sin(angle)),y-rim*sign*cos(angle)];
      });
      [top,bottom].forEach((deform,i)=>deform((u,v)=>{
        const [x,y]=layers[i](u);return [x*cos(v*PI),y,-x*sin(v*PI)];
      }));
      // Keep the cut edges continuous; distribute lipid heads by arc length
      // to avoid stretching the bilayer into separate islands as the pit grows.
      bands.forEach((band,side)=>band((u,v)=>{
        const [x,y]=layers[v](u);return [side?-x:x,y,.005];
      }));
      const lengths=[0],samples=160;
      let prev=profile(0);
      for(let k=1;k<=samples;k++){
        const next=profile(k/samples);
        lengths.push(lengths[k-1]+Math.hypot(next[0]-prev[0],next[1]-prev[1]));
        prev=next;
      }
      for(let i=0;i<n;i++){
        const dist=Math.abs(i*2/(n-1)-1)*lengths[samples],sg=i<n/2?-1:1;
        const k=lengths.findIndex(length=>length>=dist);
        const u=(k-1+(dist-lengths[k-1])/(lengths[k]-lengths[k-1]))/samples;
        for(let j=0;j<2;j++){const [a,b]=layers[j](u);heads[j](i,sg*a,b,.035,.076);}
      }
      const drop=ease(p,.03,.61);
      cargo.forEach((g,i)=>{
        const angle=i*PI/3+(i?drop*.32:0),rr=i===6?0:.418;
        g.position.set(mix((i-3)*.52,cos(angle)*rr,drop),mix(1.91+.34*sin(i*5),cy+sin(angle)*rr,ease(p,.128,.655)),.04+.13*sin(i));
        g.rotation.z=i*2+drop*.87;
      });
    };
  }

  function motor(){
    const rail=node(group,0,-1.67,0);
    const steps=24,rows=13,dx=.357;
    const alpha=batch(rail,steps/2*rows,'#3289a8'),beta=batch(rail,steps/2*rows,'#6dc0ca');
    // A microtubule of alternating alpha and beta tubulin subunits.
    for(let i=0;i<steps;i++){
      for(let j=0;j<rows;j++){
        const a=j*2*PI/rows;
        (i%2?beta:alpha)(Math.floor(i/2)*rows+j,(i-11.5)*dx,.706*cos(a),.706*sin(a),.193,.201,.201);
      }
    }
    const motor=node(group),cargo=vesicle(motor,.81,'#9880ca');
    cargo.position.y=1.24;
    for(let i=0;i<8;i++){
      const a=i*PI*2/8,r=i%3?.51:.27;
      ball(cargo,r*cos(a),r*sin(a),.075*sin(a*2),.158,i%2?gold:'#f96553');
    }
    for(let i=0;i<2;i++){
      const strand=[];
      for(let j=0;j<18;j++){
        const a=j*.87+i*PI;
        strand.push([.054*cos(a),-.16+j*.040,.054*sin(a)]);
      }
      curve(motor,strand,.05,i?'#8153ac':'#563689');
      ball(motor,(i?1:-1)*.145,.47,0,[.19,.104,.15],i?'#7e56a9':'#593596');
    }
    const heads=[pink,'#ea9824'].map((color,i)=>{
      const head=node(group),neck=make(group,new T.CylinderGeometry(.054,.075,1,10),color);
      ball(head,0,0,0,[.247,.158,.164],color);
      ball(head,-.085,.086,0,[.151,.129,.134],color);
      return {head,neck,i};
    });
    const axis=new T.Vector3(0,1,0);
    // The static orientation marker is a chevron, pointing at the + end.
    for(const sign of [1,-1]){
      curve(group,[[4.30,-.54,0],[4.10,-.54+sign*.13,0],[3.91,-.54+sign*.25,0]],.037,teal);
    }
    return t=>{
      const phase=8*Math.min(1,Math.max(0,(t-.08)/.86));
      const tick=Math.floor(phase),frac=ease(phase-tick,.04,.96);
      const stride=2*dx,base=(-8.5+2*tick)*dx,x=base+(.5+frac)*stride;
      const bob=.074*sin(PI*frac);
      motor.position.set(x,.095+bob,0);
      motor.rotation.z=.045*sin(phase*PI);
      for(const {head,neck,i} of heads){
        const active=i===tick%2;
        const lift=active?sin(PI*frac):0;
        head.position.set(base+(active?2*frac:1)*stride,-.6+.373*lift,(i?-.105:.105)*(1+lift));
        head.rotation.z=active?-.34*sin(2*PI*frac):0;
        const shoulder=new T.Vector3(x,-.06+bob,0);
        neck.position.copy(head.position).lerp(shoulder,.5);
        const d=shoulder.sub(head.position);
        neck.scale.y=d.length();neck.quaternion.setFromUnitVectors(axis,d.normalize());
      }
    };
  }

  function autophagy(){
    const bag=node(group),mito=node(bag);
    mito.rotation.z=.35;
    const lys=node(group),inner=node(bag),outer=node(bag);
    const lysColor='#9156be';
    // Section through the mitophagy cargo, showing folds of its inner membrane.
    ball(mito,0,0,-.19,[1.09,.524,.42],'#ee712c');
    ball(mito,0,0,-.132,[.972,.43,.42],'#ffca65');
    for(let j=0;j<6;j++){
      const x=(j-2.5)*.268,k=Math.sqrt(1-x*x),s=j%2?1:-1;
      curve(mito,[[x-.056,s*.421*k,.014],[x-.043,.061*s*k,.278*k],[x,-.243*s*k,.213*k],
          [x+.064,.062*s*k,.292*k],[x+.075,s*.425*k,.024]],.044,'#c65c18');
    }
    const innerWall=sheet(inner,36,18,'#75d6c4'),outerWall=sheet(outer,36,18,'#1da694');
    const innerEdge=sheet(inner,72,6,'#168477'),outerEdge=sheet(outer,72,6,'#056a65');
    const ends=[-1,1].map(()=>ball(bag,0,0,0,.089,'#128f82'));
    const membrane=vesicle(lys,.806,lysColor);
    const enzymes=Array.from({length:9},(_,i)=>ball(group,0,0,0,.103,i%2?'#7f3ca7':'#c96cc0'));
    const solutes=Array.from({length:24},(_,i)=>ball(group,0,0,0,.066,i%2?'#ffc445':'#e57735'));
    return t=>{
      const open=ease(t,.075,.38),join=ease(t,.39,.54),fuse=ease(t,.54,.69);
      const width=PI*(.13+.87*open),digest=ease(t,.686,.88);
      const expansion=1+.117*fuse;
      const center=mix(-1.37,0,ease(t,.34,.79));
      bag.position.set(center,0,0);
      lys.position.set(mix(2.4,center+2.33,join)-.64*fuse,0,0);
      membrane.scale.setScalar(Math.max(.001,1-fuse));
      const scaleInner=1-ease(t,.64,.74);
      inner.visible=scaleInner>.01;
      for(const mesh of inner.children){
        mesh.material.transparent=true;mesh.material.depthWrite=false;
        mesh.material.opacity=scaleInner;
      }
      mito.visible=digest<.998;mito.scale.setScalar(1-.96*digest);
      function hull(radius,wall,edge){
        wall((u,v)=>{
          const a=width*u,b=PI*v;
          return [radius*sin(a)*cos(b),-radius*cos(a),-radius*sin(a)*sin(b)];
        });
        edge((u,v)=>{
          const a=width*(2*u-1),b=2*PI*v,dist=radius+.043*cos(b);
          return [dist*sin(a),-dist*cos(a),.043*sin(b)];
        });
      }
      hull(1.347,innerWall,innerEdge);hull(1.518*expansion,outerWall,outerEdge);
      ends.forEach((cap,i)=>{
        cap.visible=open<.999;
        cap.position.set((i?1:-1)*1.43*sin(width),-1.43*cos(width),0);
      });
      enzymes.forEach((m,i)=>{
        const angle=i*2.4+2*t,travel=ease(t,.562+i*.008,.832);
        const rad=(i%2?.48:.315);
        m.position.set(mix(lys.position.x+rad*cos(angle),center+1.17*cos(angle),travel),
          mix(rad,1.18,travel)*sin(angle),sin(angle*3)*.146);
      });
      solutes.forEach((m,i)=>{
        const a=i*2.3998,drift=ease(t,.685+i*.004,.88+i*.002);
        const release=ease(t,.855+.003*(i%12),.97+.002*(i%12));
        m.visible=drift>.001;
        m.scale.setScalar(Math.max(.001,.071*drift));
        const d=drift*(.47+.217*(i%5));
        m.position.set(center+mix(d,2.9+.23*(i%5),release)*cos(a),
          mix(d,2.15+.11*(i%4),release)*sin(a),.081*sin(a*2));
      });
    };
  }

  const factories={secretion,endocytosis:()=>membrane(false),exocytosis:()=>membrane(true),motor,autophagy};
  const update=factories[id]();
  update(0);
  return {group,update};
}
