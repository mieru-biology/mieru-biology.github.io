// Teaching models. The timelines are pure functions of normalized time;
// resetting, stepping and scrubbing always give the same configuration.
export const processes = [
  {id:'fission',name:'二分裂',duration:16,steps:[
    {at:0,title:'染色体DNAの複製',text:'青いひもは環状の染色体DNA、黄色の印は複製起点です。起点から両方向に複製が進みます。ここでは複製を重なる２つの輪で簡略化しました。'},
    {at:.2,title:'細胞の伸長とDNAの分配',text:'２つになった複製起点の位置を追いましょう。細胞が伸び、染色体DNAが分かれていきます。実際には複製と分配が重なって進みます。'},
    {at:.42,title:'分裂する位置にリングができる',text:'中央の赤い輪は、主にFtsZというタンパク質からなる構造です。細胞膜の内側に分裂に必要なタンパク質が集まります。'},
    {at:.57,title:'隔壁の形成',text:'中央で新しい細胞壁がつくられ、細胞の表層が内側へとくびれていきます。横に回して、くびれの形を確かめましょう。'},
    {at:.87,title:'2つの娘細胞',text:'細胞が2つに分かれました。どちらにも染色体DNAとリボソームが受け継がれています。'}
  ]},
  {id:'flagellar',name:'鞭毛の回転',duration:12,steps:[
    {at:0,title:'鞭毛の根元を拡大',text:'正面から見て左側が細胞質、右側が細胞外です。赤みがかった細胞膜にあるモーターから、軸が細胞壁と外膜を貫いて伸びています。'},
    {at:.14,title:'固定子を通るH⁺',text:'赤い粒はH⁺です。大腸菌では、H⁺が電気化学的勾配に従って橙色の固定子を通り、ペリプラズムから細胞質へ流れます。'},
    {at:.32,title:'回転子が回る',text:'負荷が一定なら、H⁺の電気化学的勾配が大きいほど回転が速くなる例です。勾配を変え、回転子の白い印と固定子を見比べましょう。'},
    {at:.65,title:'フックから繊維へ',text:'回転は黄色のフックを介して、らせん状の繊維に伝わります。横から見た波のような動きが、軸の方向から見るとどう見えるでしょうか。'}
  ]},
  {id:'taxis',name:'走化性',duration:17,steps:[
    {at:0,title:'濃度の違い',text:'最初は一例を示します。緑の粒は誘引物質です。濃度勾配を変えて、青い輪から泳ぎ始める大腸菌の軌跡（青い点）を比べましょう。'},
    {at:.14,title:'方向転換',text:'直進の合間に鞭毛の束がほどけ、向きが変わります。毎回、濃い方を向くでしょうか。'},
    {at:.37,title:'進みながら変化を感じる',text:'大腸菌は少し前と今の濃度を比べます。濃度が上がると、方向転換の頻度が一時的に下がり、直進が長くなる傾向があります。'},
    {at:.76,title:'動いた跡をたどる',text:'同じ勾配で軌跡を何度か変え、どちら側に着く例が多いか比べましょう。１回だけでは濃い方へ進まないこともあります。軌跡は画面に合わせて縮めています。'}
  ]},
  {id:'coupled',name:'転写と翻訳',duration:17,steps:[
    {at:0,title:'DNAからmRNAへ',text:'青いDNAに沿って緑のRNAポリメラーゼが進み、赤いmRNAが5′端から3′端の向きに合成されます。新しいヌクレオチドが加わるのはどちらの端でしょうか。'},
    {at:.21,title:'リボソームが結合',text:'mRNAの合成がまだ終わっていないうちに、細胞質にある紫のリボソームがmRNAに結合します。'},
    {at:.36,title:'転写と翻訳が並行して進む',text:'リボソームがmRNAを5′側から3′側へ読み進み、黄色のポリペプチド鎖が伸びます。RNAポリメラーゼとの距離を見てみましょう。'},
    {at:.72,title:'1本のmRNAを複数で読む',text:'後から結合したリボソームでも合成が進みます。核膜のない細菌で、転写と翻訳が同時進行する例を示しました。'}
  ]},
  {id:'conjugation',name:'接合',duration:16,steps:[
    {at:0,title:'細菌が接触する',text:'橙色の小さな輪は接合によって移動できるプラスミド、青い輪は染色体DNAです。ここでは細胞間の接触を模式的に示します。'},
    {at:.21,title:'DNAの一本鎖が移動する',text:'2つの細菌の間にできた接合装置を通って、プラスミドDNAの一方の鎖が相手の細胞に移動します。'},
    {at:.56,title:'相補的な鎖の合成',text:'各細胞で足りない鎖が合成されます。色の異なる2本の線で、二本鎖になったプラスミドを示しています。'},
    {at:.84,title:'接合の前後を比べる',text:'両方にプラスミドが見られます。細菌の個体数は変わったでしょうか。二分裂と比べてみましょう。'}
  ]},
  {id:'respiration',name:'呼吸とATP合成',duration:15,steps:[
    {at:0,title:'細胞膜を拡大',text:'酸素呼吸をする細菌の一例です。正面から見て下側が細胞質です。左の電子伝達系も右のATP合成酵素も細胞膜にあります。'},
    {at:.13,title:'電子の受け渡し',text:'黄色の電子が膜タンパク質などを経て受け渡され、最終的に酸素に渡り、水ができます。電子伝達に伴って放出されるエネルギーがH⁺の輸送に使われます。粒の数は模式的です。'},
    {at:.36,title:'膜の両側に差ができる',text:'赤い粒はH⁺です。H⁺を細胞質の外側に運ぶと、膜の両側に濃度差と電位差が生まれます。'},
    {at:.55,title:'ATP合成酵素を通るH⁺',text:'電気化学的勾配に従ってH⁺が細胞質へ戻るときに、ATP合成酵素の回転部分が回ります。'},
    {at:.74,title:'ATPがつくられる',text:'細胞質側の頭部で、ADPとリン酸からATP（橙）が合成されます。ミトコンドリアのどの膜に対応するか考えましょう。'}
  ]},
  {id:'osmosis',name:'細胞壁と浸透',duration:14,steps:[
    {at:0,title:'細胞壁の有無を比べる',text:'正面から見て左は緑の細胞壁がある細菌、右は細胞壁を除いたと仮定した細胞です。水色の粒は水の移動を表します。'},
    {at:.16,title:'低張液に移す',text:'外液の方が細胞内よりも溶質の濃度が低いと、水は差し引きで細胞内へ移動します。ここでは浸透による正味の移動のみを示します。'},
    {at:.43,title:'膨らみ方の違い',text:'左では細胞壁が膨張を抑えます。右では細胞膜に負担がかかります。膨らみ方の差を強調して示しています。'},
    {at:.76,title:'細胞膜への負担',text:'細胞壁がない場合は、低張液中で細胞膜が破れて内容物が流出することがあります。細胞壁の役割を考えましょう。'}
  ]}
];

const {sin,cos,PI}=Math, tau=2*PI;
const mix=(a,b,k)=>a+(b-a)*k;
const unit=x=>Math.min(1,Math.max(0,x));
const smooth=(t,a,b)=>{const v=unit((t-a)/(b-a));return v*v*(3-2*v)};
const loop=(t,n)=>Array.from({length:n},(_,i)=>t(i));
const blue='#3269ae', red='#e74953', gold='#f3a72c', ink='#734b98', teal='#058888', mint='#99c67d', pearl='#fff7e1';

export function createMotion(T,id){
  const group=new T.Group();
  group.name='bacteria-'+id;
  const V=p=>new T.Vector3(...p);
  function node(parent,x=0,y=0,z=0){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  const sphere=new T.SphereGeometry(1,12,8);
  function mesh(parent,geometry,color,opacity=1){
    const m=new T.Mesh(geometry,new T.MeshPhongMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1,specular:0x343139,shininess:36,side:T.DoubleSide}));
    parent.add(m);return m;
  }
  function ball(p,x,y,z,r,c,opacity=1){
    const m=mesh(p,sphere,c,opacity);m.position.set(x,y,z);
    if(Array.isArray(r))m.scale.set(...r);else m.scale.setScalar(r);return m;
  }
  function tube(p,points,r,c,closed=false,segments=36){
    const curve=new T.CatmullRomCurve3(points.map(V),closed);
    return mesh(p,new T.TubeGeometry(curve,segments,r,6,closed),c);
  }
  function ring(p,x,y,z,r,w,c,axis='z'){
    const o=mesh(p,new T.TorusGeometry(r,w,8,38),c);o.position.set(x,y,z);
    if(axis==='x')o.rotation.y=PI/2;
    if(axis==='y')o.rotation.x=PI/2;
    return o;
  }
  function rod(p,a,b,r,c){
    const start=V(a),end=V(b),delta=end.clone().sub(start);
    const m=mesh(p,new T.CylinderGeometry(r,r,delta.length(),14),c);
    m.position.copy(start).lerp(end,.5);
    m.quaternion.setFromUnitVectors(V([0,1,0]),delta.normalize());
    return m;
  }
  function dotBatch(p,xyzr,c){
    const o=new T.Object3D(),inst=new T.InstancedMesh(new T.SphereGeometry(1,8,5),new T.MeshPhongMaterial({color:c}),xyzr.length);
    p.add(inst);xyzr.forEach(([x,y,z,r],i)=>{
      o.position.set(x,y,z);o.scale.setScalar(r);o.updateMatrix();inst.setMatrixAt(i,o.matrix);
    });
    inst.instanceMatrix.needsUpdate=true;return inst;
  }
  function dna(parent,d=0){
    const points=loop(i=>{
      const a=tau*i/68;
      return [1.29*cos(a)+.095*sin(9*a+d),.48*sin(a)+.21*sin(7*a+d),.24*cos(a*6+d)];
    },68);
    return tube(parent,points,.053,blue,true,116);
  }
  function ribosomes(p){
    const seeds=loop(i=>{const a=i*2.39996;return [1.49*cos(a),.83*sin(a),.11*sin(a*3),.061]},21);
    dotBatch(p,seeds,'#9963ae');
    dotBatch(p,seeds.map(([x,y,z])=>[x+.034,y+.058,z,.044]),'#ba8cce');
  }
  // Pair of deformable half cells. Each profile is a surface of revolution
  // around x, with its own inward cap after septation.
  function shell(parent,sign,color,thickness){
    const n=42,k=18,vertices=new T.BufferAttribute(new Float32Array((n+1)*(k+1)*3),3);
    const geo=new T.BufferGeometry(),index=[];
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){
      const v=i*(k+1)+j;
      index.push(v,v+1,v+k+1,v+1,v+k+2,v+k+1);
    }
    geo.setIndex(index);geo.setAttribute('position',vertices);
    const object=mesh(parent,geo,color);object.frustumCulled=false;
    const edge=node(parent);
    function outline(){
      const a=new T.BufferAttribute(new Float32Array((n+1)*2*3),3);
      const g=new T.BufferGeometry(),idx=[];
      for(let i=0;i<n;i++){const v=i*2;idx.push(v,v+1,v+2,v+1,v+3,v+2);}
      g.setIndex(idx);g.setAttribute('position',a);
      const m=mesh(edge,g,'#488987');m.frustumCulled=false;
      return [g,a];
    }
    const outlines=[outline(),outline()];
    return (half,r,neck)=>{
      for(let i=0;i<=n;i++){
        let x,rad;
        if(i<14){
          const u=i*PI/28;
          x=r*(1-cos(u));rad=r*mix(1,sin(u),neck);
        }else if(i<28){
          x=mix(r,half-r,(i-14)/14);rad=r;
        }else{
          const u=(i-28)*PI/28;x=half-r+r*sin(u);rad=r*cos(u);
        }
        for(let j=0;j<=k;j++){
          const a=PI*j/k;
          vertices.setXYZ(i*(k+1)+j,sign*x,rad*cos(a),-rad*sin(a));
        }
        for(let b=0;b<2;b++){
          const y=rad*(b?1:-1),a=outlines[b][1];
          a.setXYZ(i*2,sign*x,y,.001);
          a.setXYZ(i*2+1,sign*(i<14?x+.078*neck*cos(i*PI/28):i<28?x:x-.079*sin((i-28)*PI/28)),y*(1-thickness),.003);
        }
      }
      vertices.needsUpdate=true;geo.computeVertexNormals();
      for(const [g,a] of outlines){a.needsUpdate=true;g.computeVertexNormals();}
    };
  }
  function fixedCell(p){
    for(const side of [-1,1])shell(p,side,'#cae7cd',.066)(2,1,0);
    ribosomes(p);
  }
  function fission(){
    const parts=[-1,1].map(sign=>{
      const branch=node(group);const shape=shell(branch,sign,'#cbe8d4',.062);
      const chromosome=dna(branch),rib=node(branch);ribosomes(rib);
      const origin=ball(branch,0,0,0,.134,gold);
      return {branch,shape,chromosome,sign,rib,origin};
    });
    const belt=ring(group,0,0,0,1,.065,red,'x');
    const ringStart=new T.Color('#fcbbb3'),ringEnd=new T.Color(red);
    const marker=loop(i=>ball(belt,cos(i*PI/5),sin(i*PI/5),0,.098,'#fb7775'),10);
    return t=>{
      const grow=smooth(t,0,.48),divide=smooth(t,.56,.87),gap=smooth(t,.87,1);
      const half=2.44+1.78*grow;
      for(const {branch,shape,sign,chromosome,rib,origin} of parts){
        shape(half,1.16,divide);
        branch.position.x=sign*.44*gap;
        chromosome.position.set(sign*2.09*smooth(t,.13,.49),sign*.24*sin(PI*smooth(t,.055,.49)),.09);
        chromosome.scale.set(1+.18*grow,1.05,1);
        chromosome.visible=sign===-1||t>.052;
        chromosome.rotation.x=sign*.77*smooth(t,.05,.32);
        // One marker per copy, at control point 17 (a = π/2) on the loop.
        origin.visible=chromosome.visible;
        origin.position.set(.095,.27,-.24).multiply(chromosome.scale)
         .applyQuaternion(chromosome.quaternion).add(chromosome.position);
        rib.position.x=sign*(half/2);
        rib.scale.set(half/3.98,1,1);
      }
      const formation=smooth(t,.415,.52);
      belt.visible=t>.415&&t<.855;
      belt.scale.setScalar(1.075*(1-divide));
      belt.rotation.x=t*3.5;
      belt.material.color.copy(ringStart).lerp(ringEnd,formation);
      marker.forEach((b,i)=>b.visible=i<formation*10);
    };
  }
  // A narrow bilayer strip with polar headgroups on both surfaces.
  function bilayer(p,x0,x1,y,c){
    const length=x1-x0,n=Math.max(2,Math.round(length/.19));
    const slab=mesh(p,new T.BoxGeometry(length,.32,.51),'#e8bc81');
    slab.position.set((x0+x1)/2,y,0);
    const heads=[];
    for(let i=0;i<n;i++)for(const s of [-1,1])for(let j=-1;j<=1;j++){
      heads.push([x0+(i+.5)*length/n,y+s*.20,j*.19,.099]);
    }
    dotBatch(p,heads,c);
  }
  function flagellar(){
    group.userData.labels=[{name:'細胞膜',anchor:[-2.24,1.98,.28]},
      {name:'固定子',anchor:[-2.24,-.91,.73]},{name:'回転子',anchor:[-3.13,.49,.51]},
      {name:'フック',anchor:[.46,.43,.13]},{name:'鞭毛繊維',anchor:[3.3,0,0]}];
    const env=node(group);env.rotation.z=-PI/2;
    for(const s of [-1,1]){
      const [a,b]=s===1?[.47,2.57]:[-2.57,-.47];
      bilayer(env,a,b,-2.24,'#d78c87');
      bilayer(env,a,b,-.62,'#50a99d');
      const pg=mesh(env,new T.BoxGeometry(b-a,.13,.48),'#d8a44e');pg.position.set((a+b)/2,-1.27,0);
      const fixed=ball(group,-2.24,s*.91,.40,[.54,.29,.33],gold);fixed.name='stator';
      rod(group,[-1.89,s*.91,.23],[-1.27,s*.91,.12],.078,'#df9131');
    }
    const motor=node(group);
    rod(motor,[-3.24,0,0],[-.28,0,0],.174,teal);
    for(const x of [-3.13,-2.78,-2.25]){
      const r=x===-2.25?.58:.78;
      ring(motor,x,0,0,r,.157,'#376396','x');
      rod(motor,[x-.08,0,0],[x+.08,0,0],r,'#698ab4');
    }
    for(const x of [-1.27,-.62])ring(group,x,0,0,.308,.128,ink,'x');
    for(let i=0;i<12;i++){
      const a=i*tau/12;ball(motor,-3.18,.80*cos(a),.80*sin(a),.17,i===1?pearl:'#22649b');
    }
    tube(motor,[[-.36,0,0],[.05,.02,0],[.32,.33,.03],[.48,.47,0]],.164,gold);
    const helix=loop(i=>[.48+i*4.29/96,.47*cos(i*.17),-.47*sin(i*.17)],97);
    tube(motor,helix,.111,teal,false,118);
    const ions=loop(i=>ball(group,0,0,0,.106,red),10);
    return (t,c=1)=>{
      const u=Math.max(0,t-.137)*unit(c);
      motor.rotation.x=4.5*tau*u;
      const hook=group.userData.labels[3].anchor;
      hook[1]=.47*cos(motor.rotation.x);hook[2]=.47*sin(motor.rotation.x);
      const helixTag=group.userData.labels[4].anchor,angle=motor.rotation.x-63*.17;
      helixTag[1]=.47*cos(angle);helixTag[2]=.47*sin(angle);
      ions.forEach((o,i)=>{
        const v=(u*2.6+i*.2)%1;
        o.position.set(-1.02-3.36*v,(i%2?1:-1)*(.92+.72*Math.abs(v-.36)),.74);
        o.visible=u>0||v<.2;
      });
    };
  }
  function taxis(){
    // Use a common random sequence while the gradient slider is moved.
    // Only a change in concentration along the path alters the next run
    // duration. Directions after a tumble are drawn without a goal bearing.
    let trial=138379,gradient,segments,distance,scale;
    const random=i=>{const v=sin((i+trial)*71.317+1.5)*2433.2;return v-Math.floor(v)};
    const samples=loop(i=>[(i+.5)/196,5.4*random(i+256)-2.7,-.83+random(i+733)*.4,.036+.034*random(i+13)],196);
    const field=dotBatch(group,samples,'#84b466');
    const cell=node(group),body=mesh(cell,new T.CapsuleGeometry(.183,.47,5,14),teal);
    body.rotation.z=PI/2;
    ball(cell,.235,.032,.16,.07,pearl);
    const tails=loop(i=>{
      const p=node(cell,-.29,(i-1)*.079,0);
      tube(p,loop(j=>[-j*.031,.062*sin(j*.49),.062*cos(j*.49)],29),.023,'#306b99');
      return p;
    },3);
    const origin=ring(group,0,0,-.28,.122,.034,blue);
    const trail=dotBatch(group,loop(()=>[0,0,-.28,.044],160),blue);
    const transform=new T.Object3D();
    function setDot(mesh,i,x,y,z,r){
      transform.position.set(x,y,z);transform.scale.setScalar(r);transform.updateMatrix();
      mesh.setMatrixAt(i,transform.matrix);
    }
    function generate(g){
      // Invert the CDF for a linear concentration profile, including g=0.
      samples.forEach(([u,y,z,r],i)=>{
        const x=2*u/(1-g+Math.sqrt((1-g)**2+4*g*u));
        setDot(field,i,9.6*x-4.8,y,z,r);
      });
      field.instanceMatrix.needsUpdate=true;field.frustumCulled=false;
      gradient=g;
      let x=0,y=0,time=0,left=0,right=0,bottom=0,top=0;
      segments=[];distance=0;
      for(let i=0;time<1;i++){
        const angle=tau*random(2*i+1),dx=cos(angle),dy=sin(angle);
        const duration=(.042+.067*random(2*i+2))*(1+.81*Math.max(0,g*dx));
        const end=Math.min(1,time+duration),len=(end-time)*14,stop=Math.min(1,end+.029);
        segments.push({start:time,end,stop,x,y,dx,dy,len,angle,distance});
        x+=dx*len;y+=dy*len;
        left=Math.min(left,x);right=Math.max(right,x);bottom=Math.min(bottom,y);top=Math.max(top,y);
        distance+=len;time=stop;
      }
      // Fit a whole random trajectory without reflecting at artificial walls.
      scale=Math.min(1,7.14/(right-left),3.7/(top-bottom));
      const cx=(left+right)/2,cy=(bottom+top)/2;
      let n=0;
      for(const run of segments){
        run.x=(run.x-cx)*scale;run.y=(run.y-cy)*scale;
        while(n<160&&(n*.09)<run.distance+run.len){
          const s=(n*.09-run.distance)*scale;
          setDot(trail,n,run.x+run.dx*s,run.y+run.dy*s,-.28,.041);
          n++;
        }
      }
      trail.instanceMatrix.needsUpdate=true;trail.frustumCulled=false;
      origin.position.set(-cx*scale,-cy*scale,-.28);
    }
    function update(t,c=1){
      const g=unit(c)*2-1;
      if(gradient!==g)generate(g);
      const i=segments.findLastIndex(r=>r.start<=t),r=segments[i],next=segments[i+1];
      const a=unit((t-r.start)/(r.end-r.start)),b=next?smooth(t,r.end,r.stop):0;
      const angle=next?next.angle-r.angle:0;
      cell.position.set(r.x+r.dx*r.len*a*scale,r.y+r.dy*r.len*a*scale,0);
      cell.rotation.z=r.angle+b*Math.atan2(sin(angle),cos(angle));
      tails.forEach((tail,k)=>{tail.rotation.z=(k-1)*(-.055+1.11*sin(PI*b));tail.rotation.x=t*117+1.1*k;});
      trail.count=Math.min(160,Math.ceil((r.distance+a*r.len)/.09));
    }
    update.reroll=()=>{trial=Math.floor(Math.random()*1e6);gradient=undefined;};
    return update;
  }
  function coupled(){
    const threePrime=[-3.11,1.58,.32];
    group.userData.labels=[
      {name:'DNA',anchor:[-3.94,1.72,.2]},
      {name:'mRNAの5′端',anchor:[-4.34,.19,0]},
      {name:'伸長中の3′端',anchor:threePrime}
    ];
    const polymerase=node(group,-3.2,1.58,0);
    for(const side of [-1,1]){
      tube(group,loop(i=>[-4.46+i*.0892,1.55+.21*side*sin(i*.32),.21*side*cos(i*.32)],101),.07,side===1?blue:'#749dd5',false,118);
    }
    for(let i=0;i<50;i++){
      const a=.64*i,x=-4.46+i*.1784;
      rod(group,[x,1.55-.21*sin(a),-.21*cos(a)],[x,1.55+.21*sin(a),.21*cos(a)],.021,'#86accb');
    }
    ball(polymerase,0,.18,0,[.64,.51,.5],teal);
    ball(polymerase,.196,-.14,.12,[.51,.5,.47],'#329f86');
    ball(polymerase,-.32,-.1,.05,[.33,.46,.35],'#6cb782');
    tube(polymerase,[[0,0,.37],[-.16,-.61,.23],[-.41,-1.1,.04],[-1.05,-1.39,0]],.065,red);
    const rna=rod(group,[0,-.5,0],[0,.5,0],.065,red);rna.rotation.z=-PI/2;
    const start=ball(group,-4.34,.19,0,.106,red);
    const direction=node(group,0,.90,.51);
    const pointer=mesh(direction,new T.ConeGeometry(.113,.25,9),'#cf4f4a');
    pointer.rotation.z=-PI/2;pointer.position.x=.32;
    rod(direction,[-.36,0,0],[.22,0,0],.033,'#cf4f4a');
    const ribos=loop(i=>{
      const g=node(group);
      ball(g,0,.23,.01,[.46,.24,.41],'#af8bd0');
      ball(g,0,-.30,.08,[.58,.40,.45],ink);
      ball(g,.28,-.09,.08,[.327,.34,.4],'#8d5ba9');
      ball(g,-.22,-.33,.32,[.24,.15,.18],'#a970bd');
      const beads=loop(j=>{
        const k=j*.57;
        return ball(g,.19*sin(k),-.72-j*.105,.09+.119*cos(k),.097,j%2?'#f08329':gold);
      },17);
      return {g,beads,at:.21+i*.24};
    },3);
    return t=>{
      const x=mix(-3.11,3.85,t);
      polymerase.position.x=x;threePrime[0]=x;
      const len=x-1.05-start.position.x;
      direction.visible=t>=.21;
      direction.position.x=start.position.x+len*.5;
      rna.position.set(-4.34+len*.5,.19,0);rna.scale.y=len;
      for(const {g,beads,at} of ribos){
        const u=t-at;
        g.visible=u>=0;g.position.set(-3.95+u*6.36,.19,0);
        g.scale.setScalar(.13+.87*smooth(t,at,at+.064));
        beads.forEach((b,i)=>b.visible=i<Math.floor((u-.066)*24));
      }
    };
  }
  function conjugation(){
    const left=node(group),right=node(group);
    const interfaceGroup=node(group);
    rod(interfaceGroup,[-.45,0,0],[.45,0,0],.20,teal);
    for(const side of [-1,1])ring(interfaceGroup,side*.17,0,0,.236,.065,teal,'x');
    // Schematic single-strand transfer. The chromosome remains in each cell.
    const sets=[left,right].map((p,i)=>{
      fixedCell(p);const sign=i?1:-1;
      const chrom=dna(p,.24*i);chrom.position.x=sign*.49;chrom.scale.set(.72,.91,.8);
      const small=node(p,-sign*.911,.03,.414);
      const a=ring(small,0,0,.03,.336,.047,gold);
      const b=ring(small,0,0,-.03,.433,.043,'#e36f43');
      return {a,b,small};
    });
    const passage=rod(group,[0,-.5,0],[0,.5,0],.047,gold);passage.rotation.z=-PI/2;
    const beads=loop(()=>ball(group,0,0,.54,.073,'#fdc051'),5);
    return t=>{
      const d=2.75-.629*smooth(t,.01,.225)+.629*smooth(t,.80,.96);
      left.position.x=-d;right.position.x=d;
      const transmit=smooth(t,.234,.508)-smooth(t,.555,.643);
      interfaceGroup.visible=d<2.19;
      const w=d-.911-.34;
      passage.position.set((transmit-1)*w,.026,.475);
      passage.scale.y=Math.max(.0001,2*w*transmit);
      passage.visible=transmit>0;
      beads.forEach((o,i)=>{
        const u=t*5.3+i/5;
        const x=u-Math.floor(u);o.visible=transmit>0&&x<transmit;
        o.position.set(mix(-w,w,x),.026,.55);
      });
      const other=sets[1];
      other.a.visible=t>.49;other.a.scale.setScalar(.01+.99*smooth(t,.49,.598));
      other.b.visible=t>.60;other.b.scale.setScalar(.01+.99*smooth(t,.6,.75));
      sets[0].b.scale.setScalar(1-.19*sin(PI*smooth(t,.245,.68)));
    };
  }
  function respiration(){
    for(const [x0,x1] of [[-4.57,-3.52],[-2.45,-.91],[.12,2.21],[3.22,4.54]])bilayer(group,x0,x1,.11,teal);
    group.userData.labels=[{name:'細胞質',anchor:[-3.84,-2.18,.25]},
      {name:'電子伝達系',anchor:[-3.01,.21,.55]},{name:'ATP合成酵素',anchor:[2.72,-1.53,.61]}];
    const pumps=[-3.01,-.40];
    for(const x of pumps){
      ball(group,x,.09,0,[.68,.82,.55],ink);
      ball(group,x-.312,-.32,.14,[.436,.61,.44],'#8d75bc');
      ball(group,x+.34,.44,.12,[.36,.55,.41],'#9d83cc');
    }
    const rotor=node(group,2.72,.115,0);
    rod(rotor,[0,.3,0],[0,-1.54,0],.125,gold);
    for(let j=0;j<10;j++){
      const a=tau*j/10;
      ball(rotor,.37*cos(a),0,.37*sin(a),[.177,.487,.177],j===0?pearl:'#357da0');
    }
    for(let j=0;j<6;j++){
      const a=tau*j/6;
      ball(group,2.72+.44*cos(a),-1.53,.44*sin(a),[.449,.596,.449],j%2===0?'#6aa3c8':'#4681ae');
    }
    rod(group,[3.39,.24,0],[3.39,-1.48,0],.074,'#496a8e');
    const oxygen=node(group),productWater=node(group);
    for(const sign of [-1,1]){
      ball(oxygen,sign*.124,0,0,.145,'#cf6d53');
      const mol=node(productWater,sign*.25,0,0);
      ball(mol,0,0,0,.128,'#cf6d53');
      for(const d of [-1,1])ball(mol,d*.105,-.116,0,.09,'#a0cde3');
    }
    const e=loop(()=>ball(group,0,0,.732,.116,'#ffdd46'),3);
    const ions=loop(()=>ball(group,0,0,.775,.11,red),12);
    const products=loop(()=>ball(group,0,0,.56,.153,'#ed8a24'),4);
    return t=>{
      const elapsed=Math.max(0,t-.104);
      rotor.rotation.y=-Math.max(0,t-.639)*tau*5;
      const arrival=smooth(t,.118,.48),conversion=smooth(t,.469,.543);
      oxygen.visible=conversion<1;
      oxygen.position.set(1.05-.82*arrival,-1.66+1.12*arrival,.88);
      oxygen.scale.setScalar(1-.98*conversion);
      productWater.visible=conversion>0;
      productWater.scale.setScalar(.01+.99*conversion);
      productWater.position.set(.23+.73*smooth(t,.543,.697),-.54-.90*smooth(t,.543,.697),.84);
      e.forEach((o,i)=>{
        const v=elapsed*2.46+i/3,u=v-Math.floor(v);
        o.visible=elapsed>0&&t<.54;o.position.set(mix(-3.78,.20,u),.09+.191*sin(u*PI*3)-.61*smooth(u,.83,1),.78);
      });
      ions.forEach((o,i)=>{
        const x=pumps[i%2],v=t-i*.027;
        let h=x+.39*cos(i*2.3),y=-1.54+.42*sin(i*1.71+.45);
        if(v<.36)y=mix(y,1.72,smooth(v,.09,.357));
        else{
          h=mix(h,2.72+.12*sin(i*1.86),smooth(v,.36,.585));
          y=1.72+.34*sin(i*1.7)*sin(PI*unit((v-.36)/.23));
          y-=2.69*smooth(v,.601,.76);
          h-=(1.47+.61*cos(i*1.22))*smooth(v,.725,.884);
          y-=(1+.53*sin(i*3.33))*smooth(v,.748,.9);
        }
        o.position.set(h,y,.772);
      });
      products.forEach((o,i)=>{
        const u=smooth(t,.74+i*.052,.884+i*.038);
        o.visible=u>0;o.position.set(2.52-(3.17-i*.38)*u,-1.84-.71*u+.22*sin(i*4),.81);
      });
    };
  }
  function osmosis(){
    const cells=loop(i=>{
      const cell=node(group,i?2.42:-2.42);
      const body=ball(cell,0,0,0,1.31,'#96ceb6',.28);
      const edge=ring(cell,0,0,0,1.31,.062,teal);
      if(!i){
        ring(cell,0,0,0,1.585,.12,'#659947');
        ball(cell,0,0,0,1.585,mint,.07);
      }
      const chromosome=dna(cell);chromosome.scale.set(.71,.79,.79);chromosome.position.z=.32;
      const bits=loop(j=>{
        const a=2.40*j,r=.52+.54*(j%4)/3;
        return ball(cell,cos(a)*r,sin(a)*r,.09,.082,ink);
      },16);
      const water=loop(()=>ball(cell,0,0,0,.083,'#4baade'),20);
      const fragments=loop(j=>{
        const a=tau*j/10;
        return tube(cell,loop(k=>[1.89*cos(a+k*.082),1.89*sin(a+k*.082),0],7),.053,teal,false,11);
      },10);
      return {body,edge,bits,water,chromosome,fragments};
    },2);
    return t=>cells.forEach(({body,edge,bits,water,chromosome,fragments},i)=>{
      const grow=smooth(t,.146,i?.762:.518),size=1+grow*(i?.446:.087);
      const burst=i?smooth(t,.758,.927):0;
      body.visible=edge.visible=!burst;body.scale.setScalar(1.31*size);edge.scale.setScalar(size);
      chromosome.position.x=.66*burst;chromosome.rotation.z=burst*.75;
      fragments.forEach((f,j)=>{
        const a=tau*j/10+.271;f.visible=burst>0;
        f.position.set(.264*burst*cos(a),.355*burst*sin(a),.36*sin(j)*burst);
      });
      bits.forEach((o,j)=>{
        const a=2.40*j,r=(.52+.54*(j%4)/3)*size+burst*(.72+.39*cos(j));
        o.position.set(cos(a)*r,sin(a)*r,.09+burst*.5*sin(j));
      });
      water.forEach((o,j)=>{
        const a=j*2.391,v=t*2.14+j/20,u=v-Math.floor(v);
        const f=smooth(t,.146,.31);
        const r=mix(2.08+.12*cos(j),.49,u*f);
        o.position.set(cos(a)*r,sin(a)*r,.29*cos(j*3.51)+.37);
        o.visible=!burst&&t>.146&&t<(i?.76:.518);
      });
    });
  }
  const update=({fission,flagellar,taxis,coupled,conjugation,respiration,osmosis})[id]();
  update(0);return {group,update,reroll:update.reroll};
}
