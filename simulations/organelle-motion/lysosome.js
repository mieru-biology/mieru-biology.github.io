// Endocytosis, endolysosome formation and amino acid recovery in an animal cell.
window.makeLysosome = function (parent, api) {
  'use strict';
  const T=THREE, {PI,sin,cos,min,max,hypot}=Math, mix=(x,y,a)=>x+(y-x)*a;
  const smooth=(a,b,t)=>{const s=max(0,min(1,(t-a)/(b-a)));return s*s*(3-2*s)};
  const root=part(parent);
  const sphere=new T.SphereGeometry(1,16,12), mats=new Map();
  function add(parent,obj,x=0,y=0,z=0){parent.add(obj);obj.position.set(x,y,z);return obj}
  function part(parent,...p){return add(parent,new T.Group(),...p)}
  function material(color){
    if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.45}));
    return mats.get(color);
  }
  function ball(parent,c,x,y,z,w,h=w,d=w){
    const obj=add(parent,new T.Mesh(sphere,material(c)),x,y,z);
    obj.scale.set(w,h,d);return obj;
  }
  const lipid=new T.SphereGeometry(1,8,6), matrix=new T.Matrix4();
  // A single continuous surface of revolution, open along its near half in section.
  // Each profile is also sampled by distance for a double row of lipid heads.
  function shell(n,edge,inside,plasma=false,owner=root){
    const k=36, cols=k+5, geo=new T.BufferGeometry(), idx=[];
    const attr=()=>new T.BufferAttribute(new Float32Array(3*(n+1)*cols),3).setUsage(T.DynamicDrawUsage);
    const pos=attr(), colors=attr();
    for(let i=0;i<n;i++)for(let j=0;j<cols-1;j++){
      const v=i*cols+j;idx.push(v,v+1,v+cols,v+1,v+cols+1,v+cols);
    }
    geo.setIndex(idx);geo.setAttribute('position',pos);geo.setAttribute('color',colors);
    const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.56});
    const container=part(owner);
    const mesh=add(container,new T.Mesh(geo,mat));mesh.frustumCulled=false;
    const heads=add(container,new T.InstancedMesh(lipid,material(edge),640));heads.frustumCulled=false;
    const pale=new T.Color(inside), outer=new T.Color(edge), line=outer.clone().multiplyScalar(.63);
    const x=new Float32Array(n+1),r=new Float32Array(n+1),c=new T.Color();
    const sines=new Float32Array(cols),cosines=new Float32Array(cols);
    let cached='';
    return (show,o,profile,key,blend=0)=>{
      container.visible=show;
      if(!show)return;
      heads.visible=o.cut;
      if(mat.transparent!==o.transparent){mat.transparent=o.transparent;mat.depthWrite=!o.transparent;mat.needsUpdate=true}
      mat.opacity=o.transparent?.26:1;
      const state=key+'|'+o.cut;
      if(state===cached)return;
      cached=state;
      for(let j=0;j<cols;j++){
        const u=min(1,max(0,(j-2)/k)),theta=o.cut?.05-(PI+.1)*u:-2*PI*u;
        sines[j]=sin(theta);cosines[j]=cos(theta);
      }
      for(let i=0;i<=n;i++)[x[i],r[i]]=profile(i/n);
      // Round the neck as the two lumina become continuous.
      if(blend>0 && blend<1)for(let pass=0;pass<6;pass++){
        const h=n/2;
        for(let i=h-4;i<=h+4;i++)r[i]=mix(r[i],.5*(r[i-1]+r[i+1]),sin(PI*blend)*.56);
      }
      let count=0,dist=.04;
      for(let i=0;i<=n;i++){
        const prev=max(0,i-1),next=min(n,i+1),dx=x[next]-x[prev],dr=r[next]-r[prev];
        const size=hypot(dx,dr)||1, nx=-dr/size, nr=dx/size;
        for(let j=0;j<cols;j++){
          const off=o.cut?(2-min(j,cols-1-j,2))*.069:0;
          const rad=max(0,r[i]+nr*off),z=rad*sines[j];
          // The outer part of the plasma membrane turns slightly away from the viewer.
          const warp=plasma?.23*z*smooth(1,2.6,rad):0;
          const v=i*cols+j;
          pos.setXYZ(v,x[i]+nx*off+warp,rad*cosines[j],z);
          if(off)c.copy(line);
          else c.copy(pale).lerp(outer,o.cut?.055+.45*(1+sin(PI/2+2*PI*(j-2)/k))**2*.43:.8);
          c.multiplyScalar(.98+.028*sin(i*1.55+j*.47)+.024*cos(i*.35-j*.49));
          colors.setXYZ(v,c.r,c.g,c.b);
        }
        if(o.cut&&i>0){
          const d=hypot(x[i]-x[prev],r[i]-r[prev]);
          while(dist<d && count<640){
            const f=dist/d;
            for(const sign of [-1,1])for(const offset of [0,.138]){
              const xx=mix(x[prev],x[i],f)+nx*offset,rr=max(0,mix(r[prev],r[i],f)+nr*offset);
              const z=.05*rr;
              heads.setMatrixAt(count++,matrix.makeScale(.045,.045,.045).setPosition(xx+(plasma?.23*z*smooth(1,2.6,rr):0),sign*rr*.99875,z));
            }
            dist+=.106;
          }
          dist-=d;
        }
      }
      heads.count=count;heads.instanceMatrix.needsUpdate=true;
      pos.needsUpdate=colors.needsUpdate=true;geo.computeVertexNormals();
    };
  }
  const sea=0x179f9e, azure=0x298ac8, violet=0x9256c9;
  const surface=shell(64,sea,0xa0e7db,true),bud=shell(44,sea,0xa0e7db);
  const endo=shell(80,azure,0xcbeeff),lyso=shell(88,violet,0xe7d3ff);
  const round=(x,r)=>u=>[x-r*cos(PI*u),r*sin(PI*u)];
  // Tangent spheres first share a pore, then round up into one compartment.
  function fuse(l,a,r,b,x,radius,f){
    const left=round(l,a),right=round(r,b),final=round(x,radius);
    return u=>{
      const [x0,r0]=u<.5?left(2*u):right(2*u-1);
      const [x1,r1]=final(u);
      return [mix(x0,x1,f),mix(r0,r1,f)];
    };
  }
  const count=12, acid=0xe72d83, gold=0xfa8215, enzyme=0x009c68, carrier=0x265ba9;
  const protein=Array.from({length:count},(_,i)=>ball(root,i%3===0?0xffac0e:gold,0,0,0,.138));
  const bondGeo=new T.CylinderGeometry(.054,.054,1,10),up=new T.Vector3(0,1,0),dir=new T.Vector3();
  const bonds=protein.slice(1).map(()=>add(root,new T.Mesh(bondGeo,material(0xdb680d))));
  const enzymes=Array.from({length:4},()=>{
    const g=part(root);
    ball(g,enzyme,0,0,0,.206,.148,.18);
    ball(g,enzyme,-.127,.111,.055,.113,.138,.14);
    ball(g,0x36bd78,.12,.091,.028,.11,.123,.15);
    ball(g,0x057e70,.071,-.081,-.068,.14,.11,.157);
    return g;
  });
  const vesicles=[[-.26,.61,.22,.18],[.37,-.62,-.14,.22],[.65,.18,.12,.16]].map(([x,y,z,r])=>{
    const g=part(root);ball(g,0x519fd2,0,0,0,r);ball(g,0xa0e5ef,0,0,.46*r,.74*r);
    return {g,x,y,z};
  });
  const pump=part(root), gate=part(root);
  for(const sign of [-1,1]){
    ball(pump,0x226498,sign*.095,0,0,.09,.23,.158);
    ball(pump,0x0f7692,sign*.107,.355,0,.143,.185,.226);
    ball(gate,carrier,sign*.19,0,.016,.109,.28,.178).rotation.z=sign*.19;
    ball(gate,0x408ed9,sign*.155,.019,-.098,.082,.28,.139);
  }
  ball(pump,0x1db4ba,0,.427,.123,.133,.122,.12);
  const proton=Array.from({length:17},()=>ball(root,acid,0,0,0,.063));
  const finalX=1.12,finalR=1.86,angle=1.05;
  pump.rotation.z=angle-PI/2;gate.rotation.z=-PI/2;
  // Only the reuse of the labelled amino acids is shown. tRNA and charging are omitted.
  const translation=part(root),rx=5.55;
  const rna=new T.CatmullRomCurve3(Array.from({length:17},(_,i)=>new T.Vector3((i-8)*.196,-.36+.09*sin(i*.71),.02)));
  add(translation,new T.Mesh(new T.TubeGeometry(rna,50,.047,8,false),material(0x206570)));
  ball(translation,0x7960b2,0,-.625,-.11,.648,.285,.415);
  ball(translation,0x7863b6,-.13,-.075,-.29,.66,.51,.478);
  ball(translation,0x9280d1,.315,-.125,-.117,.428,.359,.46);
  ball(translation,0xa595d7,.14,.19,-.31,.441,.31,.408);
  translation.position.set(rx,-.15,0);
  const dot=(txt,m,slot,tint)=>api.label(txt,m.position.x,m.position.y,m.position.z,slot,tint);
  // A section of a single-membrane compartment. All four selections use
  // the same coordinates, including the substrate in the enzyme cleft.
  function makeStill(still){
    const lumen=part(still), skin=shell(100,violet,0xeee1ff,false,still);
    const profile=u=>[-2.88*cos(PI*u),2.13*sin(PI*u)];
    function membraneProtein(a){
      const x=2.88*cos(a),y=2.13*sin(a),r=Math.atan2(sin(a)/2.13,cos(a)/2.88);
      const g=part(still,x+.068*cos(r),y+.068*sin(r),.11);
      g.rotation.z=r-PI/2;
      return g
    }
    const pumpBody=membraneProtein(.935),channel=membraneProtein(-.36);
    // The ATP-hydrolysing head of the proton pump faces the cytosol.
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      ball(pumpBody,i%2?0x106889:0x1886a1,.16*cos(a),0,.16*sin(a),.085,.28,.086);
      ball(channel,i%2?carrier:0x4282cd,.235*cos(a),0,.21*sin(a),.115,.38,.112).rotation.z=.13*cos(a)
    }
    ball(pumpBody,0x225681,0,.29,0,.086,.18,.086);
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      ball(pumpBody,i%2?0x27abb6:0x117f95,.189*cos(a),.563,.189*sin(a),.16,.23,.162)
    }
    ball(pumpBody,0x106485,0,.72,0,.14,.09,.14);
    const hydrolase=(x,y,z,size,turn)=>{
      const g=part(lumen,x,y,z);g.scale.setScalar(size);g.rotation.z=turn;
      ball(g,0x067d66,-.04,-.09,-.106,.49,.32,.32);
      ball(g,enzyme,-.28,.067,.048,.264,.316,.238);
      ball(g,0x0eaf76,.306,.024,.078,.26,.281,.235);
      ball(g,0x34bd80,.055,-.16,.204,.325,.188,.151);
      ball(g,0x098265,.12,-.215,-.14,.237,.212,.21);
      ball(g,0x159664,-.39,-.153,.077,.179,.183,.154);
      return g
    };
    const focus=hydrolase(-.84,.01,.074,1.16,0);
    hydrolase(.87,.64,-.63,.84,1.03);
    hydrolase(-1.76,-.94,-.39,.62,-1.37);
    hydrolase(.47,-1.14,-.05,.72,2.38);
    hydrolase(-.58,1.45,-.26,.55,-.66);
    hydrolase(1.85,.28,-.19,.63,-.32);
    // A short peptide in contact with a protease and two free amino acids.
    const chain=[[-.99,.73,-.04],[-.798,.78,.08],[-.585,.66,.11],[-.40,.53,.15],[-.168,.437,.13],[.031,.243,.11],[.21,.42,.135],[.433,.535,.05],[.67,.555,-.018],[.861,.441,-.08]];
    for(const [i,p] of chain.entries()){
      ball(focus,i%3?gold:0xffab21,...p,.106);
      if(i){
        const a=new T.Vector3(...p),b=new T.Vector3(...chain[i-1]),d=b.clone().sub(a);
        const link=add(focus,new T.Mesh(bondGeo,material(0xcb600d)),...a.lerp(b,.5).toArray());
        link.scale.y=d.length();link.quaternion.setFromUnitVectors(up,d.normalize())
      }
    }
    const aa=ball(lumen,gold,2.26,-.61,.11,.121);
    ball(lumen,0xffa11e,1.84,-.91,.034,.114);
    const ions=[[1.31,1.23,.086],[1.26,-.49,.24],[-.24,-.63,.31],[-1.96,.14,-.1],[.36,1.31,-.32],[-1.48,1.13,.16],[.31,.16,.28],[-.74,-1.35,-.15],[1.42,-1.25,-.09],[-.14,-1.73,-.24],[-2.34,-.36,.11],[-1.29,-.57,-.52],[.68,-.46,-.64],[.11,.89,.09],[-2.18,.94,-.16]];
    for(const p of ions)ball(lumen,acid,...p,.074);
    const head=[1.94,2.259,.377],membrane=[-1.98,1.629,.082],pore=[2.76,-.838,.22];
    return o=>{
      skin(true,o,profile,'static');
      lumen.visible=o.cut||o.transparent;
      const facing=1-2*(o.rotation.x**2+o.rotation.y**2);
      const inside=o.transparent||o.cut&&facing>.25;
      const mark=(s,p,slot,c)=>{if(o.names&&(o.transparent||facing>.25))api.label(s,...p,slot,c)};
      const labelMembrane=(p,slot)=>mark('リソソーム膜',p,slot,'#7345a0');
      const labelPump=slot=>mark('H⁺ポンプ',head,slot,'#125b79');
      const labelGate=slot=>mark('アミノ酸の輸送体',pore,slot,'#285b96');
      const labelEnzyme=slot=>mark('分解酵素',[-1.09,-.104,.39],slot,'#00654c');
      const labelChain=slot=>mark('タンパク質',[-1.301,.625,.255],slot,'#a44809');
      const ion=(i,slot)=>mark('H⁺',ions[i],slot,'#ad155e');
      if(o.section===1){
        api.fit(2.44,-.74,.094,3.63,2.62);
        labelMembrane([2.07,-1.581,.072],'b27');labelGate('t75');
        if(inside)mark('アミノ酸',aa.position.toArray(),'t24','#a44809');
        api.status('膜を通るアミノ酸','リソソームを包む膜は一枚です。タンパク質が分解されてできたアミノ酸は、膜の輸送体を通って細胞質基質に出ます。')
      }else if(o.section===2){
        if(!lumen.visible){
          api.fit(0,.115,0,7.01,5.41);
          labelMembrane(membrane,'t16');labelPump('t82');labelGate('b81')
        }else api.fit(-.84,.25,.14,3.21,2.13);
        if(inside){labelEnzyme('b28');labelChain('t26');ion(2,'b79')}
        api.status('タンパク質を分解する酵素',inside?'緑色の酵素のくぼみに、オレンジ色のタンパク質が結合しています。この酵素はアミノ酸どうしをつなぐペプチド結合を切ります。':'「手前の膜を開く」をオンにして正面から、分解酵素とタンパク質の位置を確かめましょう。')
      }else if(o.section===3){
        api.fit(1.74,1.92,.07,3.42,2.5);
        labelPump('t73');labelMembrane([.94,2.082,.104],'t19');
        if(inside)ion(0,'b44');
        api.status('H⁺ポンプと酸性の内腔','膜のポンプはATPのエネルギーを使って、細胞質基質から内腔へH⁺を運びます。内腔が酸性に保たれ、分解酵素がよく働きます。')
      }else{
        api.fit(0,.115,0,7.01,5.41);
        labelMembrane(membrane,'t16');labelPump('t82');labelGate('b81');
        if(inside){labelChain('t46');labelEnzyme('b19');ion(2,'b48')}
        api.status('リソソームの内部構造','一枚の膜で囲まれた袋です。内側の空間（内腔）は酸性で、タンパク質などを分解する酵素が入っています。')
      }
    }
  }
  const still=part(parent);
  let inspect;
  return (t,o)=>{
    still.visible=o.mode===1;root.visible=!still.visible;
    if(still.visible){
      if(!inspect)inspect=makeStill(still);
      inspect(o);return
    }
    const step=(a,b)=>smooth(a,b,t);
    const inv=step(.4,5.5),pinch=step(3.2,5.5),move=step(5.5,8),f1=step(8,10.6),approach=step(10.6,13.3),f2=step(13.3,16.2);
    const bx=mix(-4.09,-3.11,move),ex=mix(-1.45,-.35,approach),lx=mix(3.33,2.54,approach);
    surface(true,o,u=>{
      const r=3.32*u;
      if(t>=5.5)return [-5.15,r];
      if(u<.66){
        const v=u/.66,theta=(PI-.06*pinch)*v;
        const x=mix(-5.15,-4.09+.87*cos(theta),inv);
        const radius=mix(1.5*v,.87*sin(theta),inv)+.41*(inv-pinch)*v;
        return [x,radius];
      }
      const v=(u-.66)/.34,neck=mix(1.5,.87*sin(.06*pinch),inv)+.41*(inv-pinch);
      return [-5.15+inv*(1.06-.87*cos(.06*pinch))*(1-v)**5,mix(neck,3.32,v)];
    },inv);
    bud(t>=5.5&&t<=8,o,round(bx,.87),bx);
    endo(t<=13.3,o,t<=8?round(-1.04,1.2):f1<1?fuse(-3.11,.87,-1.04,1.2,-1.45,1.32,f1):round(ex,1.32),f1+approach,f1);
    lyso(true,o,t<=13.3?round(lx,1.57):fuse(-.35,1.32,2.54,1.57,finalX,finalR,f2),approach+f2,f2);
    for(const {g,x,y,z} of vesicles){
      g.position.set(mix(mix(-1.04,ex,f1)+x,finalX-1.17+x*.56,f2)+.065*sin(t+y),y+.05*cos(t+x),z-.32*f2);
      g.scale.setScalar(1-.4*f2-(o.blocked?0:.6*step(18,22)));g.visible=g.scale.x>.01;
    }
    const pu=step(15.9,16.6);
    gate.position.set(finalX+finalR+.06,0,.115);
    pump.position.set(finalX+(finalR+.06)*cos(angle),(finalR+.06)*sin(angle),.13);
    gate.scale.setScalar(pu);pump.scale.setScalar(pu);gate.visible=pump.visible=pu>.01;
    proton.forEach((p,i)=>{
      const a=i===0?-.68+.25*cos(t*1.7):i*2.4+t*.45,d=i===0?1.25+.15*sin(t):.92+.56*sin(i*4.1+t*.59),u=step(16.2+.33*i,17.25+.33*i);
      const travel=step(16.2+.33*i,16.92+.33*i),diffuse=step(16.92+.33*i,18.25+.33*i);
      const ray=finalR+.94-1.24*travel;
      p.visible=!o.blocked&&u>.002;
      p.position.set(finalX+mix(ray*cos(angle),d*cos(a),diffuse),mix(ray*sin(angle),d*sin(a),diffuse),.25-.54*diffuse*sin(i+.65*t));
      p.scale.setScalar(.071*min(1,u*8));
    });
    const open=o.blocked?0:step(16.9,18.4),release=o.blocked?0:step(18.4,20.5);
    const cx=t<5.5?mix(-6.42,-5.98,step(0,1.4))+1.89*inv:mix(mix(bx,ex-.23,f1),finalX-.14,f2);
    const canSee=o.cut||o.transparent;
    const reuse=o.blocked?0:step(21.6,23);
    translation.visible=reuse>.01;translation.scale.setScalar(reuse);
    const made=o.blocked?0:min(count-1,(t-24.3)/.43);
    for(let i=0;i<count;i++){
      const a=2*PI*i/(count+1)+.53*t,b=.355+.081*cos(3*a-1.59*t)+.033*sin(5*i),f=i/(count-1);
      const cut=o.blocked?0:step(19.1+.13*i,20.45+.13*i);
      const start=21.4+.43*i;
      const toGate=o.blocked?0:step(start,start+1.15),out=o.blocked?0:step(start+1.15,start+1.76);
      const toRibo=o.blocked?0:step(start+1.76,start+2.9);
      const newChain=max(0,made-i);
      let x=mix(cx+b*cos(a),finalX-.98+1.96*f,open);
      let y=mix(b*sin(a)+.08*sin(2*t),.22*sin(i*1.41),open);
      let z=mix(.16*sin(3*a-1.59*t),.17*cos(i*1.41),open);
      const phase=2.4*i+.49*t,r=.42+.68*(.5+.5*sin(i*2.97+t*.9));
      x=mix(x,finalX+r*cos(phase),cut);
      y=mix(y,r*sin(phase),cut);z=mix(z,.43*sin(t+i),cut);
      x=mix(x,finalX+finalR-.34,toGate)+out*.81;
      y=mix(y,0,toGate);z=mix(z,.21,toGate);
      x=mix(x,rx+.24*sin(.87*newChain),toRibo);
      y=mix(y,.035+newChain*.218,toRibo)-.27*sin(toRibo*PI);
      z=mix(z,.405+.14*cos(newChain),toRibo);
      protein[i].position.set(x,y,z);
      protein[i].scale.setScalar(.127+.013*open-.036*release+.019*toRibo);
    }
    bonds.forEach((bond,i)=>{
      const split=!o.blocked&&t>(i%3===2?18.45:19.1+.13*i);
      const join=made>=i+1;
      bond.visible=!split||join;
      if(!bond.visible)return;
      const p=protein[i].position,q=protein[i+1].position;
      bond.position.lerpVectors(p,q,.5);dir.subVectors(q,p);
      bond.scale.y=dir.length();bond.quaternion.setFromUnitVectors(up,dir.normalize());
    });
    enzymes.forEach((e,i)=>{
      const a=i*PI*.5+.48+.35*sin(t*.65+i),r=.82+.19*sin(i*4+t*.8);
      const meet=open*(1-step(19.5,21.8));
      const x=mix(lx,finalX,f2)+r*cos(a),y=r*sin(a);
      e.position.set(mix(x,finalX-.78+i*.51,meet),mix(y,i%2?.42:-.43,meet),mix(.26*cos(t+i),-.08,meet));
      e.rotation.set(.33*cos(a),.5*sin(i+t*.6),mix(a,i%2?PI:0,meet));
    });
    const tracked=protein[0].position;
    const mid=step(8,16),late=o.blocked?0:step(20,23.7);
    if(o.follow){
      const showExport=o.blocked?0:step(20.2,24.6);
      api.fit(mix(cx,tracked.x-.65,showExport),showExport*tracked.y*.57,0,6.4+1.2*mid,4.4+1.6*mid);
    }else api.fit(mix(-.61,finalX,mid)+2.15*late,0,0,14.1-6.3*mid+1.9*late,7.2-1.15*mid);
    const proteinName='タンパク質';
    if(t<5.5){
      api.status('エンドサイトーシス','細胞膜がくぼみ、細胞外のタンパク質を包み込みます。');
      api.label('細胞膜',-5.15,2.05,0,'t23','#087875');
      if(canSee||t<2)dot('細胞外のタンパク質',protein[0],'b19','#a34600');
    }else if(t<10.6){
      api.status('エンドソームへ','細胞膜から離れた小胞が、細胞内で物質を仕分けるエンドソームと融合します。');
      if(t<8)api.label('小胞',bx,-.87,0,'b30','#087875');
      if(canSee)dot(proteinName,protein[0],'t26','#a34600');
    }else if(t<16.2){
      api.status('リソソームと融合','成熟したエンドソームがリソソームと融合し、取り込まれたタンパク質が分解酵素と出会います。');
      if(canSee)dot(proteinName,protein[0],'b28','#a34600');
    }else if(o.blocked){
      api.status('酸性化を阻害した場合','H⁺の取り込みを止めると内部が十分に酸性にならず、分解酵素の働きが弱まります。この模型ではタンパク質が残ります。');
    }else if(t<18.5){
      api.status('内部を酸性に保つ','膜のポンプがATPを使ってH⁺を内側へ運びます。酸性の環境でよく働く分解酵素が入っています。');
    }else if(t<22.65){
      api.status('細胞内消化','分解酵素がタンパク質を短い鎖に切り、さらにアミノ酸にまで分解します。');
    }else{
      api.status('アミノ酸の再利用','膜の輸送体を通って細胞質基質に出たアミノ酸は、新しいタンパク質の材料にもなります。運搬や合成の過程は簡略化しています。');
    }
    if(t<16.2){
      if(t<14.1)api.label(t<10.6?'エンドソーム':'後期エンドソーム',mix(-1.04,ex,f1),1.21,0,'t50','#176194');
      if(t<14.1)api.label('リソソーム',lx,1.57,0,'t81','#7042ae');
      if(canSee&&t>8)dot('分解酵素',enzymes[3],'b80','#006f50');
    }else if(t<22.65||o.blocked){
      if(canSee){
        dot(t<19||o.blocked?proteinName:t<20.65?'短い鎖':'アミノ酸',protein[0],'b30','#a34600');
        dot('分解酵素',enzymes[1],'t26','#006f50');
      }
      dot(o.blocked?'H⁺ポンプ（停止）':'H⁺ポンプ',pump,'t76','#146086');
      if(!o.blocked&&t>17.8&&canSee)dot('H⁺',proton[0],'b71','#ad155e');
    }else{
      dot('アミノ酸の輸送体',gate,'b31','#174d87');
      api.label('リボソーム',rx,-.61,0,'b79','#6945a3');
      if(t>25.5)dot('新しいタンパク質',protein[0],'t78','#a34600');
      if(t<28)dot('アミノ酸',protein[min(11,max(0,Math.round((t-23.3)/.43)))],'t44','#a34600');
    }
  };
};
window.organelleLessons=window.organelleLessons||{};
window.organelleLessons.lysosome={factory:window.makeLysosome,modes:[
  ['取り込みと細胞内消化','タンパク質を追う','酸性化を阻害する','20秒以降で酸性化を阻害してみよう。分解酵素があっても、取り込んだタンパク質はどうなる？',
  ['fa8215 タンパク質・アミノ酸','298ac8 エンドソームの膜','9256c9 リソソーム・融合後の膜','009c68 分解酵素','e72d83 H⁺（水素イオン）','265ba9 アミノ酸の輸送体']]
]};
