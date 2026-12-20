// Close-ups use a different schematic scale for each structure.
export const details={
 envelope:{name:'細菌の表層',description:'正面から見て左がグラム陽性菌、右がグラム陰性菌の一例です。下が細胞質側です。陽性菌では厚いペプチドグリカン層にタイコ酸が結合し、陰性菌では薄いペプチドグリカン層の外に、リポ多糖（LPS）を含む外膜があります。'},
 glycan:{name:'ペプチドグリカン',description:'N-アセチルグルコサミン（NAG）とN-アセチルムラミン酸（NAM）が交互に並びます。NAMから伸びる短いペプチドが隣の糖鎖と橋をつくり、細胞を支える網目になります。'},
 basal:{name:'鞭毛のつくり',description:'外膜をもつ細菌の鞭毛を示しています。細胞表層に埋まる基部で生じた回転が、曲がったフックを介して細長い繊維に伝わります。繊維は途中までを示しています。'},
 motor:{name:'鞭毛モーター',description:'H⁺の電気化学的勾配を利用する例です。H⁺が細胞膜の外側から内側へ固定子を通ると、固定子が回転子に力を加えます。中央の軸が回り、鞭毛の繊維が回転します。'},
 dnaLoop:{name:'核様体のDNA',description:'環状の二本鎖DNAが折り畳まれた例です。青い管の太さを強調し、二本鎖をまとめて1本の管として描いています。核様体を取り囲む核膜はありません。'},
 plasmidLoop:{name:'環状プラスミド',description:'染色体とは別に複製されるDNAの例です。2本の鎖をたどると、どちらも切れ目なく一周します。らせんを見やすくするため、塩基対の数を減らしています。'},
 r70:{name:'70Sリボソーム',description:'細菌では、30Sの小サブユニットと50Sの大サブユニットが組み合わさって翻訳を行います。Sは沈降係数の単位で、質量のように単純には足し合わせられません。'},
 respiratory:{name:'細胞膜での呼吸',description:'酸素を使って呼吸する細菌の一例です。電子伝達に伴ってH⁺が細胞質から膜の外側へ運ばれます。H⁺がATP合成酵素を通って細胞質へ戻るとき、そのエネルギーでATPが合成されます。'}
};
export function buildDetail(T,id){
  const group=new T.Group(), labels=[], tau=Math.PI*2;
  group.name='detail-'+id;
  const V=a=>new T.Vector3(...a);
  const label=(name,anchor)=>labels.push({name,anchor});
  const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  const batches=new Map();
  const transform=new T.Matrix4(),rotation=new T.Quaternion(),normalMatrix=new T.Matrix3();
  // Static batching preserves separate, smooth normals for the small features.
  // All views use ordinary indexed triangles for both WebGL and Canvas rendering.
  function add(geo,color,p=[0,0,0],size=[1,1,1],r=[0,0,0]){
    if(!batches.has(color))batches.set(color,{xyz:[],normal:[],index:[]});
    const {xyz,normal,index}=batches.get(color);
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
  function film(x,y,count,color,blocked=()=>false){
    for(let i=0;i<count;i++)for(let j=0;j<3;j++){
      const a=x+.315*(i-(count-1)/2),z=(j-1)*.31;
      if(blocked(a,z))continue;
      for(const sign of [-1,1]){
        const top=y+sign*.33;
        ball([a,top,z],.152,color,8);
        for(const dx of [-.063,.063])link([a+dx,top,z],[a+dx*1.27,y+sign*.018,z],.045,'#e9bb7d');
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
  if(id==='envelope'){
    for(const x of [-2.4,2.4])film(x,-1.97,12,pink);
    for(let i=0;i<6;i++)web(-2.4,-1.06+.4*i,i%2?plum:violet);
    web(2.4,-.58,gold);
    film(2.4,.85,12,green);
    for(let i=-3;i<=3;i++){
      const x=i*.49, z=i%2?.17:-.15;
      for(const side of [-1,1]){
        const pts=samples(6,t=>[2.4*side+x+.09*Math.sin(t*8+i),side===1?1.18+t*1.31:.9+t*1.49,z+t*.12]);
        tube(pts,.041,side===1?green:pink);
        for(let j=1;j<pts.length;j++)ball(pts[j],side===1?.137:.099,side===1?(j%2?mint:sky):(j%2?pink:red),8);
      }
    }
    label('陽性菌・厚い細胞壁',[-3.6,0,.43]);label('タイコ酸',[-1.95,2,.25]);
    label('陰性菌・薄い細胞壁',[2.4,-.58,.45]);label('外膜',[3.7,.99,.39]);
    label('リポ多糖',[1.75,2.23,.32]);label('細胞膜',[-1.65,-1.96,.36]);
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
    film(x,-1.57,15,green,a=>Math.abs(a-x)<.86);
    film(x,.06,15,sky,a=>Math.abs(a-x)<.66);
    for(const side of [-1,1])for(let i=-1;i<=1;i++)link([x+side*.46,-.74,i*.33],[x+side*2.3,-.74,i*.33],.08,gold);
    link([x,-2.29,0],[x,.77,0],.202,plum);
    for(const [y,r,d,c] of [[-2.25,.91,.218,violet],[-1.92,.71,.16,plum],[-1.53,.65,.23,pink],[-.74,.41,.17,red],[.06,.47,.19,green]])ring(x,y,0,r,d,c);
    for(let i=0;i<10;i++)ball(circle(x,-1.57,0,1.06,i*tau/10),[.20,.51,.21],gold,10);
    const hook=samples(19,t=>[x+1.16*(1-Math.cos(t*Math.PI/2)),.6+1.16*Math.sin(t*Math.PI/2),0]);
    tube(hook,.27,gold,32);
    hook.forEach((p,i)=>{if(!(i%2))ball(p,.296,sand,12);});
    const fil=samples(90,t=>[x+1.16+5.16*t,1.76+.56*(Math.cos(t*tau)-1),.64*Math.sin(t*tau)]);
    tube(fil,.178,navy,110);
    fil.forEach((p,i)=>{if(!(i%2))ball(p,.191,i%4?blue:navy,10);});
    label('基部',[x,-2.23,.91]);label('フック',hook[9]);label('繊維',fil[64]);label('細胞膜',[-3.86,-1.6,.3]);
  }else if(id==='motor'){
    // A partial membrane exposes the ring and the stationary peripheral units.
    film(0,.05,28,sky,a=>Math.abs(a)<2.52);
    link([0,-1.37,0],[0,2.45,0],.32,navy);
    for(let i=0;i<16;i++){
      const a=tau*i/16;
      ball(circle(0,-1.27,0,1.39,a),[.32,.52,.32],i%2?plum:violet,12);
      link(circle(0,-1.24,0,1.39,a),[0,-.73,0],.114,plum);
    }
    ring(0,-.18,0,1,.28,blue);
    for(let i=0;i<9;i++){
      const a=tau*i/9;
      const [x,,z]=circle(0,0,0,2.02,a);
      ball([x,-.12,z],[.43,.87,.43],i%2?gold:sand);
      ball(circle(0,-.87,0,1.94,a),[.33,.46,.33],red);
    }
    for(let i=0;i<7;i++)ball([-3.1+i*.66,1.22+.52*(i%2),.74+.29*Math.cos(i)],.118,pink);
    arrow([-1.81,1.94,1.39],[-1.81,-1.65,1.39],pink);
    const arc=samples(24,t=>circle(0,1.8,0,1.02,1+t*4.1));
    tube(arc,.065,green,32);arrow(arc[23],circle(0,1.8,0,1.02,5.42),green);
    label('H⁺',[-2.48,1.7,.76]);label('固定子',[2.08,0,.23]);label('回転子',[.44,-1.37,1.46]);label('回転軸',[0,2.37,.15]);
  }else if(id==='dnaLoop'||id==='plasmidLoop'){
    const isDNA=id==='dnaLoop';
    const point=(t,k=0)=>{
      const a=tau*t, p=-a*14+k*Math.PI;
      if(isDNA){
        const r=1+.23*Math.cos(13*a)+.09*Math.cos(5*a);
        return [3.15*r*Math.cos(a),1.58*r*Math.sin(3*a)+.43*Math.sin(5*a),1.62*Math.sin(a)+.51*Math.sin(13*a)];
      }
      return [(3.31+.33*Math.cos(p))*Math.cos(a),(2.13+.33*Math.cos(p))*Math.sin(a),.33*Math.sin(p)+.46*Math.cos(2*a)];
    };
    for(let k=0;k<(isDNA?1:2);k++){
      const loop=Array.from({length:360},(_,i)=>V(point(i/360,k)));
      add(new T.TubeGeometry(new T.CatmullRomCurve3(loop,true),560,isDNA?.108:.076,9,true),k?green:blue);
    }
    if(isDNA){
      for(let i=0;i<13;i++)ball(point((i+.5)/13),[.23,.25,.21],violet,12);
      label('環状の染色体DNA',point(2/13));label('DNA結合タンパク質',point(8.5/13));
    }else{
      for(let i=0;i<140;i++)link(point(i/140),point(i/140,1),.034,i%2?gold:pink);
      label('DNAの鎖',point(.36));label('塩基対',point(.87,1));
    }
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
  for(const [color,batch] of batches){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(batch.xyz,3));
    geometry.setAttribute('normal',new T.Float32BufferAttribute(batch.normal,3));
    geometry.setIndex(batch.index);
    const mesh=new T.Mesh(geometry,new T.MeshPhongMaterial({color,shininess:37,specular:0x44505a}));
    group.add(mesh);
  }
  return {group,labels};
}
