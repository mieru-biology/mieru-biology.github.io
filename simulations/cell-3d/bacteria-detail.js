// Close-ups use a different schematic scale for each structure.
export const details={
 envelope:{name:'細菌の表層',description:'正面の左がグラム陽性菌、右が陰性菌の一例で、下が細胞質側です。左には厚いペプチドグリカン層、右には薄い層と、その外側にリポ多糖（LPS）を含む外膜があります。右の細胞膜から外膜までの間がペリプラズムです。莢膜は省いています。'},
 surfaceChains:{name:'表層の分子',description:'左の陽性菌では壁タイコ酸は細胞壁に、リポタイコ酸は細胞膜につながっています。右の陰性菌の外膜では、外側は主にLPS、内側は主にリン脂質です。LPSの脂質部分（脂質A）が膜に埋まり、糖鎖は外へ伸びます。水色の筒は小分子が通るポリンです。'},
 glycan:{name:'ペプチドグリカン',description:'N-アセチルグルコサミン（NAG）とN-アセチルムラミン酸（NAM）が交互に並びます。NAMから伸びる短いペプチドが隣の糖鎖と橋をつくり、細胞を支える網目になります。'},
 basal:{name:'鞭毛のつくり',description:'外膜のあるグラム陰性菌の例です。外膜と細胞壁にある緑のリングが青い軸を支えます。基部の回転が黄色いフックを通って緑の繊維に伝わります。繊維は一部のみを示しています。'},
 motor:{name:'鞭毛モーター',description:'細胞膜にある赤橙色の固定子は、細胞壁につながっています。H⁺が固定子を通って細胞質へ流れ込むと、紫色の回転子に力が加わり、青い軸が回ります。H⁺の電気化学的勾配を利用するモーターの例です。'},
 dnaLoop:{name:'核様体のDNA',description:'大腸菌を例に、1分子の環状二本鎖DNAが多くのループをつくり、折り畳まれた様子を示しました。紫の粒はDNAに結合して、曲げたり束ねたりするタンパク質です。ループの数や並びは模式的です。'},
 supercoil:{name:'DNAの超らせん',description:'青い管1本が二本鎖DNAを表します。同じDNAの離れた部分どうしがより合わさり、ループをつくっています。折り返した部分をたどってから、次の段階で管そのものを拡大しましょう。'},
 nucleotide:{name:'ヌクレオチド',nmPerUnit:.1,description:'DNAの構成単位の例として、アデニン・デオキシリボース・リン酸からなるdAMPを示します。DNAの鎖では糖の3′と次の糖の5′がリン酸を介してつながります。灰は炭素、青は窒素、赤は酸素、橙はリンです。水素や結合の多重度は省いています。'},
 plasmidLoop:{name:'環状プラスミド',description:'染色体とは別に複製されるDNAの例です。2本の鎖をたどると、どちらも切れ目なく一周します。らせんを見やすくするため、塩基対の数を減らしています。'},
 r70:{name:'70Sリボソーム',nmPerUnit:5,description:'細菌では、30Sの小サブユニットと50Sの大サブユニットが組み合わさって翻訳を行います。Sは沈降係数の単位で、質量のように単純には足し合わせられません。'},
 respiratory:{name:'細胞膜での呼吸',description:'酸素を使って呼吸する細菌の一例です。電子伝達に伴ってH⁺が細胞質から膜の外側へ運ばれます。H⁺がATP合成酵素を通って細胞質へ戻るとき、そのエネルギーでATPが合成されます。'}
};
export function buildDetail(T,id){
  const group=new T.Group(), labels=[], tau=Math.PI*2;
  group.name='detail-'+id;
  const V=a=>new T.Vector3(...a);
  const label=(name,anchor)=>labels.push({name,anchor});
  const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  const batches=new Map();
  let component='';
  const transform=new T.Matrix4(),rotation=new T.Quaternion(),normalMatrix=new T.Matrix3();
  // Static batching preserves separate, smooth normals for the small features.
  // All views use ordinary indexed triangles for both WebGL and Canvas rendering.
  function add(geo,color,p=[0,0,0],size=[1,1,1],r=[0,0,0]){
    const key=color+'|'+component;
    if(!batches.has(key))batches.set(key,{xyz:[],normal:[],index:[],color,component});
    const {xyz,normal,index}=batches.get(key);
    transform.compose(V(p),r.isQuaternion?r:rotation.setFromEuler(new T.Euler(...r)),V(size));
    normalMatrix.getNormalMatrix(transform);
    const v=new T.Vector3(),offset=xyz.length/3;
    for(let i=0;i<geo.attributes.position.count;i++){
      v.fromBufferAttribute(geo.attributes.position,i).applyMatrix4(transform);
      xyz.push(v.x,v.y,v.z);
      v.fromBufferAttribute(geo.attributes.normal,i).applyNormalMatrix(normalMatrix);
      normal.push(v.x,v.y,v.z);
    }
    const idx=geo.index?.array;
    if(idx)for(const i of idx)index.push(i+offset);
    else for(let i=0;i<geo.attributes.position.count;i++)index.push(i+offset);
  }
  const spheres=new Map();
  function ball(p,size,color,n=14,r){
    if(!spheres.has(n))spheres.set(n,new T.SphereGeometry(1,n,Math.max(5,Math.round(n*.65))));
    add(spheres.get(n),color,p,typeof size==='number'?[size,size,size]:size,r);
  }
  function tube(points,radius,color,segments=20,radial=8){
    const path=new T.CatmullRomCurve3(points.map(V));
    add(new T.TubeGeometry(path,segments,radius,radial),color);
  }
  const cylinder=new T.CylinderGeometry(1,1,1,8,1,false);
  function link(a,b,radius,color){
    const d=V(b).sub(V(a)),mid=V(a).lerp(V(b),.5);
    const length=d.length();
    add(cylinder,color,mid.toArray(),[radius,length,radius],rotation.setFromUnitVectors(V([0,1,0]),d.normalize()));
  }
  const aqua='#27aaa8',sky='#4ec7bd',gold='#efae4a',sand='#f9c46b',plum='#9563bd',violet='#7851ad';
  const mint='#57ba9d',navy='#3b709a',blue='#459dd7',pink='#d16988',red='#dd5f48',green='#23928b';
  const circle=(x,y,z,r,angle)=>[x+r*Math.cos(angle),y,z+r*Math.sin(angle)];
  function ring(x,y,z,r,d,c){
    add(new T.TorusGeometry(r,d,9,38),c,[x,y,z],[1,1,1],[Math.PI/2,0,0]);
  }
  function arrow(a,b,c){
    const d=V(b).sub(V(a)).normalize(),e=V(b).addScaledVector(d,-.27);
    link(a,e.toArray(),.046,c);
    add(new T.ConeGeometry(.14,.32,12),c,e.addScaledVector(d,.14).toArray(),[1,1,1],rotation.setFromUnitVectors(V([0,1,0]),d));
  }
  // Lipid leaflets, with two tails per head. Gaps accommodate proteins.
  function film(x,y,count,color,blocked=()=>false,outer=false){
    for(let i=0;i<count;i++)for(let j=0;j<3;j++){
      const a=x+.315*(i-(count-1)/2),z=(j-1)*.31;
      if(blocked(a,z))continue;
      for(const sign of [-1,1]){
        const top=y+sign*.33;
        const lps=outer&&sign===1;
        ball([a,top,z],.152,lps?'#176e68':color,8);
        // Show the exposed core sugars on the outer leaflet. Several
        // O-antigen chains continue further out in the comparison below.
        if(lps){
          ball([a,top+.204,z],.109,mint,7);
          if(j===2)ball([a+.042,top+.373,z],.088,sky,7);
        }
        for(const dx of [-.063,.063])link([a+dx,top,z],[a+dx*1.27,y+sign*.018,z],.045,lps?'#539887':'#e9bb7d');
      }
    }
  }
  function web(x,y,c){
    for(const z of [-.4,0,.4]){
      link([x-1.84,y,z],[x+1.84,y,z],.064,c);
      for(let j=-4;j<=4;j++)ball([x+.42*j,y,z],.108,c,8);
    }
    for(let j=-4;j<=4;j+=2)link([x+.42*j,y,-.4],[x+.42*j,y,.4],.055,c);
  }
  function chain(x,y,z,length,steps,colours,phase=0){
    const points=samples(steps,t=>[x+.092*Math.sin(t*7+phase),y+t*length,z+.055*Math.sin(t*4)]);
    tube(points,.047,colours[0],steps*2,6);
    points.forEach((p,k)=>ball(p,.112,colours[k%colours.length],8));
    return points.at(-1);
  }
  function porin(x,y){
    // Open at both ends. The rings also delineate the pore from above.
    for(let i=0;i<12;i++)link(circle(x,y-.49,0,.311,tau*i/12),circle(x,y+.51,0,.311,tau*(i+.7)/12),.086,i%2?blue:navy);
    for(const dy of [-.49,.51])ring(x,y+dy,0,.31,.074,blue);
  }
  if(id==='envelope'){
    for(const x of [-2.4,2.4])film(x,-1.97,12,pink);
    for(let i=0;i<6;i++)web(-2.4,-1.04+.398*i,i%2?plum:violet);
    web(2.4,-.58,gold);
    film(2.4,.85,12,green,x=>Math.abs(x-3.1875)<.36,true);
    porin(3.1875,.85);
    for(let i=0;i<6;i++){
      const x=-3.91+i*.588,y=i%2?-.65:-1.63;
      chain(x,y,.43,2.19-y+.14*Math.sin(i*2),i%2?10:14,i%2?[pink,'#95355d']:[gold,red],i);
    }
    for(const i of [0,2,4,6,10])chain(2.4+.315*(i-5.5),1.55,.31,.88+.17*Math.cos(i*2),4,[green,sky],i);
    label('陽性菌・厚い細胞壁',[-3.61,.17,.43]);label('タイコ酸',[-2.19,2.05,.43]);
    label('陰性菌・薄い細胞壁',[2.4,-.58,.45]);label('外膜',[3.9,.99,.39]);
    label('リポ多糖',[1.9,2.23,.32]);label('細胞膜',[-1.65,-1.96,.36]);
    label('ペリプラズム',[1.61,-1.05,.32]);
  }else if(id==='surfaceChains'){
    // Left: a cutaway of a Gram-positive wall. Right: a Gram-negative
    // outer membrane seen at a different magnification.
    film(-2.65,-2.055,12,pink);
    for(let i=0;i<5;i++)web(-2.65,-1.075+.438*i,i%2?plum:violet);
    const wall=chain(-3.49,-.625,.46,3.14,12,[pink,'#94385f']);
    const lipo=chain(-1.874,-1.724,.35,3.19,12,[gold,red],.15);
    const center=2.65,cy=-1.18,pore=center+.315*2.5;
    film(center,cy,12,green,x=>Math.abs(x-pore)<.355,true);
    porin(pore,cy);
    let sugar;
    for(const i of [0,2,4,6,10]){
      const x=center+.315*(i-5.5);
      const end=chain(x,cy+.68,.31,2.67+.34*Math.sin(i*.68),12,[green,mint,sky],i);
      if(i===2)sugar=end;
    }
    label('壁タイコ酸',wall);label('リポタイコ酸',lipo);
    label('細胞膜',[-3.59,-2.33,.3]);label('糖鎖（LPS）',sugar);
    label('脂質A',[center-.4725,cy+.33,.31]);label('ポリン',[pore,cy+.51,.31]);
    label('リン脂質',[center+.4725,cy-.33,.31]);
  }else if(id==='glycan'){
    const sugar=new T.CylinderGeometry(.42,.42,.37,6);
    for(let j=0;j<3;j++){
      const y=2.08-2.08*j;
      for(let i=0;i<8;i++){
        const x=(i-3.5)*1.12,z=.17*Math.sin(i*1.31+j);
        add(sugar,i%2?gold:blue,[x,y,z],[1,1,1],[Math.PI/2,0,0]);
        if(i<7)link([x,y,z],[x+1.12,y,.17*Math.sin((i+1)*1.31+j)],.092,'#83adba');
        if(j<2&&i%4===1+2*j){
          const offset=j? -1:1;
          const points=samples(7,t=>[x+offset*.34*Math.sin(t*6.28),y-2.08*t,z+(Math.sin(i*1.31+j+1)*.17-z)*t+.16*Math.sin(t*3.14)]);
          for(let k=1;k<8;k++)link(points[k-1],points[k],.066,k===4?red:plum);
          for(let k=1;k<=6;k++)ball(points[k],.159,k===3||k===4?pink:plum,10);
        }
      }
    }
    label('NAG',[-3.92,2.08,.2]);label('NAM',[-2.8,2.08,.3]);label('ペプチドの架橋',[1.68,-1.04,.24]);
  }else if(id==='basal'){
    const x=-1.88;
    film(x,-1.57,15,pink,a=>Math.abs(a-x)<1.26);
    film(x,.06,15,green,a=>Math.abs(a-x)<.66,true);
    for(const side of [-1,1])for(let i=-1;i<=1;i++)link([x+side*.46,-.74,i*.33],[x+side*2.3,-.74,i*.33],.08,gold);
    component='回転軸';
    link([x,-2.29,0],[x,.77,0],.202,navy);
    for(const [y,r,d,c] of [[-2.25,.91,.218,violet],[-1.92,.71,.16,plum],[-1.53,.65,.23,plum],[-.74,.41,.17,green],[.06,.47,.19,green]]){
      component=y<-1?'回転子':'';
      ring(x,y,0,r,d,c);
    }
    component='固定子';
    for(let i=0;i<10;i++)ball(circle(x,-1.47,0,1.06,i*tau/10),[.20,.73,.21],red,10);
    component='フック';
    const hook=samples(19,t=>[x+1.16*(1-Math.cos(t*Math.PI/2)),.6+1.16*Math.sin(t*Math.PI/2),0]);
    tube(hook,.27,gold,32);
    hook.forEach((p,i)=>{if(!(i%2))ball(p,.296,sand,12);});
    component='繊維';
    const fil=samples(90,t=>[x+1.16+5.16*t,1.76+.56*(Math.cos(t*tau)-1),.64*Math.sin(t*tau)]);
    tube(fil,.178,green,110);
    fil.forEach((p,i)=>{if(!(i%2))ball(p,.191,i%4?green:aqua,10);});
    label('回転子',[x,-2.23,.91]);label('フック',hook[9]);label('繊維',fil[64]);label('細胞膜',[-3.86,-1.6,.3]);
    label('固定子',[x+1.06,-1.38,.13]);label('回転軸',[x,-.37,.2]);
  }else if(id==='motor'){
    // A partial membrane exposes the ring and the stationary peripheral units.
    film(0,.05,28,pink,a=>Math.abs(a)<2.36);
    for(const side of [-1,1])web(2.66*side,1.23,gold);
    component='回転軸';
    link([0,-1.37,0],[0,2.45,0],.32,navy);
    component='回転子';
    for(let i=0;i<16;i++){
      const a=tau*i/16;
      ball(circle(0,-1.27,0,1.39,a),[.32,.52,.32],i%2?plum:violet,12);
      link(circle(0,-1.24,0,1.39,a),[0,-.73,0],.114,plum);
    }
    ring(0,-.18,0,1,.28,plum);
    component='固定子';
    for(let i=0;i<9;i++){
      const a=tau*i/9;
      const [x,,z]=circle(0,0,0,2.02,a);
      ball([x,-.12,z],[.43,.87,.43],i%2?'#e6884e':red);
      link([x,.44,z],[x,1.22,z],.092,red);
      if(Math.abs(z)>.36){
        const anchor=Math.sign(x)*Math.max(.98,Math.abs(x));
        link([x,1.22,z],[anchor,1.22,.36*Math.sign(z)],.08,gold);
      }
      ball(circle(0,-.87,0,1.94,a),[.33,.46,.33],red);
    }
    component='';
    for(let i=0;i<5;i++)ball([-3.75+i*.52,1.82+.48*(i%2),.74+.29*Math.cos(i)],.118,'#b72c73');
    // Colour the direction of proton transit on the visible stator face.
    const sx=2.02*Math.cos(tau*4/9),sz=2.02*Math.sin(tau*4/9)+.43;
    arrow([sx,1.98,sz],[sx,-1.91,sz],'#b72c73');
    const direction=a=>circle(0,1.86-.34*Math.sin(a),0,1.02,a);
    const arc=samples(28,t=>direction(2.43-t*4.51));
    tube(arc,.058,green,34);arrow(arc[27],direction(-2.47),green);
    label('H⁺',[sx,1.92,sz]);label('細胞壁',[3.33,1.23,.48]);label('固定子',[2.08,0,.23]);label('回転子',[.44,-1.37,1.46]);label('回転軸',[0,2.37,.15]);
  }else if(id==='dnaLoop'){
    // A single closed curve with lobes that bend back and intertwine.
    // Each thick tube here represents both strands of one DNA duplex.
    const path=[],contacts=[];
    for(let i=0;i<8;i++){
      const a=tau*i/8+.18,cos=Math.cos(a),sin=Math.sin(a);
      const local=(u,v,w)=>[u*cos-v*sin,.78*(u*sin+v*cos),w+.58*Math.sin(3*a)];
      const length=2.14+.46*Math.cos(3.28*i);
      const arm=(t,side)=>{
        const angle=tau*t*(.79+.14*Math.sin(i)),r=.26+.068*Math.sin(t*4);
        return local(1.21+length*t,.12*Math.sin(t*6+i)+side*r*Math.cos(angle),
          .42*Math.sin(2*t+i)+side*r*Math.sin(angle));
      };
      const branch=samples(19,t=>arm(t,-1));
      const tip=local(1.21+length+.36,.12*Math.sin(6+i),.42*Math.sin(2+i));
      path.push(...branch,tip,...samples(19,t=>arm(1-t,1)));
      contacts.push(branch[2+i%5]);
    }
    const loop=new T.CatmullRomCurve3(path.map(V),true);
    add(new T.TubeGeometry(loop,670,.092,9,true),blue);
    for(const [i,p] of contacts.entries()){
      ball(p,[.223,.203,.168],violet,14,[.21,i,.7*i]);
      ball([p[0]+.111,p[1]+.07,p[2]+.092],[.169,.157,.158],plum,10);
    }
    label('環状の染色体DNA',path[3*41+20]);label('DNA結合タンパク質',contacts[7]);label('ループ',path[41+20]);
  }else if(id==='supercoil'){
    const strand=(t,sign)=>{
      const a=tau*2*t,r=.54+.38*Math.pow(t,5);
      return [-3.37+t*5.97,.41*Math.sin(4*t)+sign*r*Math.cos(a),sign*r*Math.sin(a)];
    };
    // Follow DNA into the loop and back along the other side.
    const path=[[-4.56,1.72,.11],[-4.04,.75,.19],...samples(110,t=>strand(t,1))];
    path.push(...samples(24,t=>[2.6+1.42*Math.sin(t*Math.PI),.41*Math.sin(4)+.92*Math.cos(t*Math.PI),.62*Math.sin(tau*t)]).slice(1,-1));
    path.push(...samples(110,t=>strand(1-t,-1)),[-4.13,-1.03,-.2],[-4.32,-1.84,-.43]);
    tube(path,.158,blue,305,12);
    ball([-3.416,0,0],[.4,.578,.35],violet,20);
    ball([-3.23,.04,.32],[.28,.37,.21],plum,16);
    label('二本鎖DNA',strand(.32,-1));label('折り返し',[4.02,.41*Math.sin(4),0]);
    label('DNA結合タンパク質',[-3.23,.04,.32]);
  }else if(id==='nucleotide'){
    // dAMP, heavy atoms only. Original idealised geometry in angstroms;
    // topology and 2R,3S,5R oxolane stereochemistry follow RCSB CCD DA.
    // C1′ C2′ C3′ C4′ O4′ C5′ O3′ O5′ P O O O | C4 C5 C6 N6 N1 C2 N3 N9 C8 N7
    const atoms=[
      [1.075,-1.246,.569],[-.074,-1.896,1.324],[-1.18,-1.975,.286],[-.892,-.782,-.599],
      [.538,-.652,-.604],[-1.568,.471,-.073],[-1.139,-3.197,-.45],[-2.972,.243,.076],
      [-4.016,1.429,-.232],[-4.482,2.033,1.06],[-5.194,.877,-.98],[-3.344,2.481,-1.063],
      [3.06,-.121,1.709],[3.228,1.036,2.455],[4.505,1.359,2.925],[4.702,2.469,3.649],
      [5.535,.535,2.638],[5.336,-.576,1.913],[4.13,-.905,1.455],[1.721,-.211,1.386],
      [1.115,.898,1.922],[1.991,1.634,2.56]
    ];
    const element='CCCCOCOOPOOOCCCNNCNNCN'.split('');
    const colours={C:'#4d6475',N:'#286ec2',O:'#d44c42',P:'#ef972f'};
    const bonds=[[0,1],[1,2],[2,3],[3,4],[4,0],[3,5],[2,6],[5,7],[7,8],[8,9],[8,10],[8,11],
      [0,19],[12,13],[13,14],[14,15],[14,16],[16,17],[17,18],[18,12],[12,19],[19,20],[20,21],[21,13]];
    for(const [i,j] of bonds){
      const mid=V(atoms[i]).lerp(V(atoms[j]),.5).toArray();
      for(const index of [i,j])link(atoms[index],mid,.119,colours[element[index]]);
    }
    atoms.forEach((a,i)=>ball(a,i===8?.47:.352,colours[element[i]],18));
    label('リン酸',atoms[8]);label('デオキシリボース',atoms[3]);label('アデニン',atoms[14]);
  }else if(id==='plasmidLoop'){
    const point=(t,k=0)=>{
      const a=tau*t,p=-a*14+k*Math.PI;
      return [(3.31+.33*Math.cos(p))*Math.cos(a),(2.13+.33*Math.cos(p))*Math.sin(a),.33*Math.sin(p)+.46*Math.cos(2*a)];
    };
    for(let k=0;k<2;k++){
      const loop=Array.from({length:360},(_,i)=>V(point(i/360,k)));
      add(new T.TubeGeometry(new T.CatmullRomCurve3(loop,true),560,.076,9,true),k?'#e67537':'#bf4828');
    }
    for(let i=0;i<140;i++)link(point(i/140),point(i/140,1),.034,i%2?gold:pink);
    label('DNAの鎖',point(.36));label('塩基対',point(.87,1));
  }else if(id==='r70'){
    for(const sign of [-1,1]){
      const big=sign===1,c=big?plum:green;
      ball([0,sign*.94,0],big?[2.26,1.23,1.63]:[2.08,.76,1.23],c,32);
      for(let i=0;i<34;i++){
        const a=tau*i/13,b=i%3;
        const x=(big?1.82:1.73)*(1-.24*b)*Math.cos(a);
        const z=(big?1.35:1.04)*(1-.23*b)*Math.sin(a);
        ball([x,sign*(.76+b*(big?.51:.29)),z],[.59+.18*Math.cos(i),big?.57:.44,.55],i%3?c:big?violet:aqua,16);
      }
    }
    const strand=samples(80,t=>[8.44*t-4.22,-.19+.2*Math.cos(3*tau*t),1.35+.51*Math.sin(tau*t)]);
    tube(strand,.094,gold,100);
    for(let j=0;j<31;j++)ball(strand[Math.round(j*80/30)],.127,j%3?gold:red,10);
    label('50S 大サブユニット',[.42,1.61,1.62]);label('30S 小サブユニット',[-.55,-1.34,1.19]);label('mRNA',strand[72]);
  }else if(id==='respiratory'){
    const pumps=[-3.16,-1.54,.08];
    film(0,.14,29,mint,x=>[...pumps,2.66].some(a=>Math.abs(a-x)<.64));
    pumps.forEach((x,i)=>{
      for(let k=0;k<5;k++)ball(circle(x,.12,.01,.354,k*tau/5),[.32,.82+.17*Math.sin(i+k),.32],i%2?blue:navy,12);
      arrow([x,-1.44,.86],[x,1.55,.86],red);
      if(i<2)arrow([x+.36,.12,.86],[x+1.32,.12,.86],gold);
    });
    const x=2.66;
    for(let i=0;i<10;i++)ball(circle(x,.14,0,.42,i*tau/10),[.18,.57,.18],gold,10);
    link([x,-.29,0],[x,-1.75,0],.145,pink);
    for(let i=0;i<6;i++)ball(circle(x,-1.86,0,.55,i*tau/6),[.42,.73,.42],i%2?plum:violet,16);
    tube([[x+.4,.04,0],[x+1.08,-.3,0],[x+1,-1.86,0],[x+.47,-2.33,0]],.113,green);
    arrow([x,1.88,.85],[x,-.91,.85],red);
    for(let i=0;i<17;i++)ball([-4+i*.48,1.98+.38*Math.cos(i*3),.34*Math.sin(i)],.122,pink,10);
    label('H⁺',[-1.55,2.18,.13]);label('電子伝達系',[-2.26,.07,.9]);
    label('ATP合成酵素',[2.69,-1.95,.78]);label('細胞質側',[-2.65,-1.8,.16]);
  }
  for(const batch of batches.values()){
    const {color,component}=batch;
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(batch.xyz,3));
    geometry.setAttribute('normal',new T.Float32BufferAttribute(batch.normal,3));
    geometry.setIndex(batch.index);
    const mesh=new T.Mesh(geometry,new T.MeshPhongMaterial({color,shininess:37,specular:0x44505a}));
    mesh.userData.component=component;group.add(mesh);
  }
  return {group,labels};
}
