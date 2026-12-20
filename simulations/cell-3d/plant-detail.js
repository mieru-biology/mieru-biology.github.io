// Cutaway models and idealised ball-and-stick structures. At each zoom level,
// selected structures are exaggerated; these are not atomic coordinate data.
export const details={
  chloroplast:{name:'葉緑体の内部',description:'2枚の包膜を手前で切り開きました。内膜の内側のストロマに、緑色のチラコイド、葉緑体のDNA（紫）、リボソーム、デンプン粒（乳白色）を示しています。'},
  grana:{name:'グラナとチラコイド',description:'チラコイドは扁平な袋です。これが重なった部分をグラナといい、グラナどうしはストロマラメラでつながります。袋の重なりや連結を見やすく単純化しています。'},
  thylakoid:{name:'チラコイド膜',description:'電子は光化学系Ⅱからシトクロムb₆f複合体を経て光化学系Ⅰへ運ばれます。H⁺が内腔からストロマへ戻るときにATPが合成されます。実際には光化学系Ⅱは膜の重なった部分に、光化学系ⅠとATP合成酵素は重なっていない部分に多く分布します。'},
  wall:{name:'一次細胞壁',description:'隣り合う2つの細胞の一次細胞壁を示しています。緑のセルロース微繊維の間に、ヘミセルロースとペクチンが分布します。中央の中葉はペクチンを多く含み、両側の細胞壁を接着します。'},
  plasmodesma:{name:'原形質連絡の断面',description:'細胞壁を貫く通路を縦に切った図です。両側の細胞膜が連続し、中心を小胞体由来の細い管が通ります。その周囲のすき間で細胞質がつながり、一部の物質が行き来します。'},
  cellulose:{name:'セルロース',description:'β-1,4-グリコシド結合でつながる4残基を、両端を閉じた短い糖鎖で示しました。隣り合うグルコースの向きは交互に反転します。実際には長い鎖が多数集まり、微繊維をつくります。灰は炭素、赤は酸素、白は水素です。'},
  glucose:{name:'β-グルコース',description:'β-D-グルコースのいす形の例です。1番炭素のヒドロキシ基（−OH）と、5番炭素につく−CH₂OHは環の同じ側にあります。灰は炭素、赤は酸素、白は水素です。'}
};
export function buildDetail(T,id){
  const group=new T.Group(),labels=[],batches=new Map(),tau=2*Math.PI;
  group.name='plant-detail-'+id;
  const V=p=>new T.Vector3(...p);
  const mark=(name,anchor)=>labels.push({name,anchor});
  const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  const sphereCache=new Map(),mat=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3();
  // Combine by material, retaining normals. This also works without WebGL.
  function put(g,color,p=[0,0,0],size=[1,1,1],rot=[0,0,0]){
    if(!batches.has(color))batches.set(color,{xyz:[],normal:[],index:[]});
    const {xyz,normal,index}=batches.get(color),base=xyz.length/3;
    mat.compose(V(p),rot.isQuaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(...rot)),V(size));
    nm.getNormalMatrix(mat);
    for(let i=0;i<g.attributes.position.count;i++){
      v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(mat);xyz.push(v.x,v.y,v.z);
      v.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(nm);normal.push(v.x,v.y,v.z);
    }
    const indices=g.index?.array;
    if(indices)for(const i of indices)index.push(i+base);
    else for(let i=0;i<g.attributes.position.count;i++)index.push(i+base);
  }
  function ball(p,size,color,N=14,rot){
    if(!sphereCache.has(N))sphereCache.set(N,new T.SphereGeometry(1,N,Math.max(5,Math.round(N*.62))));
    put(sphereCache.get(N),color,p,typeof size==='number'?[size,size,size]:size,rot);
  }
  const box=new T.BoxGeometry(1,1,1,12,12,3);
  function pipe(pts,r,col,n=20,rad=8,scale=[1,1,1],closed=false){
    const spline=new T.CatmullRomCurve3(pts.map(p=>V(p.map((a,i)=>a/scale[i]))),closed);
    put(new T.TubeGeometry(spline,n,r,rad,closed),col,[0,0,0],scale);
  }
  function rotate(x,y,z){
    const e=new T.Euler(x,y,z);
    for(const b of batches.values())for(const arr of [b.xyz,b.normal]){
      for(let i=0;i<arr.length;i+=3)v.fromArray(arr,i).applyEuler(e).toArray(arr,i);
    }
    for(const l of labels)l.anchor=V(l.anchor).applyEuler(e).toArray();
  }
  const mint='#4caa77',pine='#328e65',lime='#8bbf4f',butter='#f9cc65',violet='#995ab9',blue='#4799ca';
  if(id==='chloroplast'||id==='grana'){
    const whole=id==='chloroplast';
    // Each flattened sac has its own continuous rounded edge.
    const profile=[[0,-.93],[.88,-.93],[.957,-.79],[.993,-.42],[1,0],[.993,.42],[.957,.79],[.88,.93],[0,.93]];
    const disc=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),28);
    const layout=whole?
      [[-2.91,-.22,.02,5],[-1.47,.56,-.13,6],[.05,-.12,.35,7],[1.57,.67,-.32,5],[2.96,-.07,.07,6],[-1.6,-1,-.34,3],[1.55,-1,.02,4]]:
      [[-2.86,-.24,.02,7],[-.02,.51,-.33,6],[2.86,-.12,.24,8]];
    const dz=whole?.175:.448,r=whole?.613:1.135;
    const discY=(i,j)=>layout[i][1]+(j-(layout[i][3]-1)*.5)*dz;
    layout.forEach(([x,y,z,count],i)=>{
      for(let j=0;j<count;j++){
        const w=r*(.98+.04*Math.sin(i*4+j*2));
        put(disc,[pine,mint,'#6eb958'][j%3],[x+.042*Math.sin(j+i),discY(i,j),z],[w,dz*.48,w*.86]);
      }
    });
    function connect(a,b,j,k,offset=0){
      const [x,,z]=layout[a],[x2,,z2]=layout[b],y=discY(a,j),y2=discY(b,k);
      const length=Math.hypot(x2-x,y2-y),w=(x2-x)/length*.54*r;
      const pts=[[x+w,y,z+offset],[x+w*1.45,y,z+offset],
        [(x+x2)/2,(y+y2)/2,(z+z2)/2+offset+.07],[x2-w*1.45,y2,z2+offset],[x2-w,y2,z2+offset]];
      pipe(pts,dz*.432,'#69af67',24,12,[1,1,3.1]);
    }
    if(whole){
      for(const a of [0,1,2,3]){
        connect(a,a+1,1,1,-.16);connect(a,a+1,layout[a][3]-2,layout[a+1][3]-2,.15);
      }
      connect(0,5,0,1);connect(5,2,1,0);connect(2,6,0,2);connect(6,4,1,0);
      for(const [sx,sy,sz,color,rim] of [[4.51,2.42,1.98,'#79af45','#5d9a3e'],[4.25,2.16,1.73,'#dfedaa','#9cc455']]){
        put(new T.SphereGeometry(1,48,24,Math.PI,Math.PI),color,[0,0,0],[sx,sy,sz]);
        pipe(seq(63,t=>[sx*Math.cos(t*tau),sy*Math.sin(t*tau),0]).slice(0,-1),.068,rim,80,8,[1,1,1],true);
      }
      ball([-.26,1.26,-.39],[.73,.375,.48],'#fff0c0',24,[0,.1,-.23]);
      const ring=seq(59,t=>[.17+.76*Math.cos(t*tau),-1.35+.29*Math.sin(t*tau)+.09*Math.cos(t*tau*3),-.19+.27*Math.sin(t*tau*2)]).slice(0,-1);
      pipe(ring,.043,violet,80,8,[1,1,1],true);
      for(const [x,y,z] of [[-2.73,.76,-.24],[-2.42,1,-.16],[-2.66,1.18,-.27],[2.46,1.05,0],[2.68,.83,0],[2.82,1.1,0],[-.98,1.69,0],[.7,1.6,-.11],[2.49,-.94,0]]){
        ball([x,y,z],.094,'#aa7abb',10);ball([x,y-.087,z],[.076,.045,.07],violet,10);
      }
      mark('外膜',[-3.76,1.33,0]);mark('内膜',[3.44,-1.26,0]);mark('グラナ',[.04,.11,.84]);mark('ストロマ',[1.31,1.57,-.56]);
      rotate(.16,-.11,.03);
    }else{
      connect(0,1,1,0,-.28);connect(0,1,3,2,.24);connect(0,1,5,4,-.33);
      connect(1,2,0,1,-.22);connect(1,2,2,4,.21);connect(1,2,5,6,-.31);
      mark('グラナ',[-2.8,.68,.58]);mark('ストロマラメラ',[1.4,.14,.29]);
      mark('チラコイド',[2.87,discY(2,1),.9]);rotate(.33,-.14,.04);
    }
  }
  // The photosystems are separated laterally in vivo. Their order here
  // illustrates electron transfer, not local packing (PMC5264509).
  if(id==='thylakoid'){
    const h=-.32;
    for(let i=-11;i<=11;i++)for(let j=-1;j<=1;j++){
      const x=i*.401,z=j*.42;
      if([-3.27,-1.09,1.04,3.28].some((cx,k)=>Math.abs(x-cx)<[.72,.51,.73,.46][k]))continue;
      for(const sign of [-1,1]){
        ball([x,h+sign*.464,z],.195,'#82c875',10);
        for(const dx of [-.082,.082])ball([x+dx,h+sign*.224,z],[.067,.219,.079],'#edbd63',8,[0,0,.1]);
      }
    }
    for(const [x,c1,c2,num] of [[-3.27,'#367c99','#50aab2',8],[-1.09,'#ab6098','#c67db0',6],[1.04,pine,mint,8]]){
      for(let i=0;i<num;i++){
        const a=tau*i/num,dx=.52*Math.cos(a)*(num===6?.73:1);
        ball([x+dx,h+.12*Math.sin(2*a),.399*Math.sin(a)],[.29,.84+.088*Math.cos(3*a),.271],i%2?c1:c2,16,[0,.16,.074*Math.sin(a)]);
      }
      ball([x,h,0],[.44,.87,.41],c1);
    }
    ball([-3.32,-1.14,.21],[.57,.4,.51],'#3d7895',18);
    ball([1.05,.55,.07],[.53,.36,.44],'#309876',16);
    // Mobile carriers: PQ in the membrane, PC in the lumen and Fd in stroma.
    ball([-2.15,h,.53],.196,butter);ball([-.02,-1.34,.28],[.32,.185,.208],'#42abce');
    ball([1.58,1.16,.14],[.265,.214,.19],'#d18352');
    // Chloroplast ATP synthase, CF1 projecting to the stromal side.
    for(let i=0;i<14;i++){
      const a=tau*i/14;
      ball([3.28+.33*Math.cos(a),h,.33*Math.sin(a)],[.1,.642,.1],i%2?'#9754bc':'#b683d4',12);
    }
    ball([3.74,h,0],[.19,.62,.32],blue);
    pipe([[3.28,.11,.01],[3.2,.83,.06],[3.31,1.59,0]],.136,'#ef9a29');
    pipe([[3.77,.04,0],[4.03,1.58,0],[3.74,2.21,.13],[3.32,2.23,0]],.083,blue);
    for(let i=0;i<6;i++){
      const a=tau*i/6;
      ball([3.28+.424*Math.cos(a),1.61,.424*Math.sin(a)],[.28,.579,.294],i%2?'#1f9f9d':'#6dbfb5',14);
    }
    for(const p of [[-4.2,-1.74,.17],[-3.6,-2.27,.18],[-2.39,-1.92,-.3],[-.72,-2.27,.19],[.75,-1.83,.3],[1.92,-2.08,.33],[2.67,-1.63,-.13],[3.57,-1.38,.17],[4.02,-2.01,.23]])ball(p,.123,'#eb804e',12);
    mark('光化学系Ⅱ',[-3.27,.41,.47]);mark('シトクロムb₆f',[-1.09,-.29,.5]);mark('光化学系Ⅰ',[1.04,.7,.4]);
    mark('ATP合成酵素',[3.43,1.64,.38]);mark('内腔のH⁺',[.75,-1.83,.3]);mark('ストロマ',[-2.18,1.65,0]);rotate(.135,-.074,0);
  }
  if(id==='wall'){
    put(box,'#edb457',[0,0,-.15],[.596,4.22,2.48]);
    for(const side of [-1,1]){
      const map=(x,y,z)=>[x*side,y,z];
      put(box,'#f7e8bc',map(2.18,0,-.33),[3.76,4.22,2.12]);
      put(box,'#ce7296',map(4.14,0,-.18),[.16,4.22,2.42]);
      // Bundles at different angles and depths. The matrix is opened on one side.
      for(let j=-2;j<=2;j++){
        for(const strand of [-1,0,1]){
          const fiber=seq(20,t=>map(.39+3.55*t,.748*j+(.5-t)*side*.676+strand*.108+.039*Math.sin(8*t+j),1.06+.082*Math.cos(5*t+j)));
          pipe(fiber,.06,strand?pine:lime,21,6);
        }
      }
      for(let i=0;i<6;i++){
        const x=.72+.553*i;
        const backbone=seq(19,t=>map(x+.166*Math.cos(t*9+i),-1.94+3.88*t,.965+.157*Math.sin(t*14+i)));
        pipe(backbone,.045,'#e39b3a',28,6);
        for(const j of [4,12,16])pipe([backbone[j],map(x-.16,backbone[j][1]+.12,.94),map(x-.23,backbone[j][1]+.31,1.1)],.036,'#edac4d',7,6);
      }
      for(let i=0;i<4;i++){
        const path=seq(24,t=>map(.67+.94*i+.21*Math.sin(11*t+i),-1.77+3.54*t,1.077+.168*Math.cos(15*t+i*1.43)));
        pipe(path,.047,'#9367b8',32,6);
        for(let j=1;j<24;j+=4)ball(path[j],.077,violet,8);
      }
    }
    mark('中葉（細胞間層）',[0,1,1.09]);mark('セルロース微繊維',[-2.16,-.74,1.06]);
    mark('ヘミセルロース',[2.34,.6,1.14]);mark('ペクチン',[-.69,.92,1]);mark('細胞膜',[4.14,-.34,.92]);rotate(.22,-.19,0);
  }
  if(id==='plasmodesma'){
    // A true longitudinal opening in a pair of primary walls. The sleeve lies
    // between the two continuous membranes (PMC12147918).
    function cutBlock(x,width,r,col){
      const shape=new T.Shape();
      shape.moveTo(-2.35,0);shape.lineTo(-2.35,-1.74);shape.lineTo(2.35,-1.74);shape.lineTo(2.35,0);shape.lineTo(r,0);
      for(let j=1;j<=32;j++)shape.lineTo(r*Math.cos(j*Math.PI/32),-r*Math.sin(j*Math.PI/32));
      shape.closePath();
      const g=new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false});
      g.applyMatrix4(new T.Matrix4().makeBasis(V([0,1,0]),V([0,0,1]),V([1,0,0])));
      // The continuous plasma membrane below supplies the exposed lining;
      // don't double-draw the recess behind it on canvas renderers.
      const coords=g.attributes.position,indices=[];
      for(let j=0;j<coords.count;j+=3){
        const side=coords.getX(j)!==coords.getX(j+1)||coords.getX(j)!==coords.getX(j+2);
        if(side&&[j,j+1,j+2].every(k=>Math.hypot(coords.getY(k),coords.getZ(k))<=r+.001))continue;
        indices.push(j,j+1,j+2);
      }
      g.setIndex(indices);put(g,col,[x-width*.5,0,0]);
    }
    cutBlock(0,.44,.74,'#e8af53');
    for(const side of [-1,1]){
      cutBlock(1.08*side,1.72,.74,'#b3cd7a');
      cutBlock(2.01*side,.14,.68,'#d46a98');
      for(let i=-1;i<=1;i+=2){
        pipe([[2.02*side,.72*i,0],[2.07*side,.86*i,0],[2.07*side,1.1*i,0],[2.07*side,2.32*i,0]],.072,'#d46a98');
        pipe([[2.5*side,0,0],[2.96*side,.21*i,-.05],[3.24*side,1.01*i,-.46],[3.96*side,1.33*i,-.23],[4.39*side,1.72*i,.21]],.17,blue);
        pipe([[3.24*side,1.01*i,-.46],[3.91*side,.68*i,.12],[4.31*side,.76*i,.46]],.145,blue);
      }
    }
    const shell=new T.CylinderGeometry(.721,.721,4.08,32,28,true,Math.PI*.5,Math.PI);
    put(shell,'#d46a98',[0,0,0],[1,1,1],[0,0,Math.PI/2]);
    for(const s of [-1,1])pipe([[-2.03,s*.68,0],[0,s*.68,0],[2.03,s*.68,0]],.065,'#d46a98');
    pipe([[-2.91,.02,0],[-2.14,0,0],[0,0,0],[2.14,0,0],[2.91,.02,0]],.146,blue,28,14);
    for(let i=0;i<8;i++)ball([-2.46+.7*i,.39+.09*Math.sin(i*2),-.1],.072,'#9670c2',10);
    mark('細胞壁',[-1.12,1.79,.01]);mark('細胞膜',[2.03,-1.43,0]);mark('小胞体',[-3.23,-1.01,-.46]);
    mark('デスモチューブル',[.36,0,.145]);mark('細胞質の通路',[1.2,.4,-.08]);rotate(.16,-.31,.03);
  }
  if(id==='cellulose'||id==='glucose'){
    // β-D-glucopyranose in an idealised 4C1 chair. Substituents are equatorial;
    // neighbour residues are rotated by π about the fibre's long axis.
    const mono=id==='glucose',count=mono?1:4,scale=mono?.996:.598;
    const colors={C:'#485569',O:'#e34450',H:'#e5ecef'},sizes={C:.305,O:.28,H:.187};
    const cyl=new T.CylinderGeometry(1,1,1,8,1,false),atoms=[],bonds=[];
    function atom(element,p){
      const a={element,p};atoms.push(a);return a;
    }
    function join(a,b){bonds.push([a,b]);return b;}
    function attach(center,element,vector,length){
      return join(center,atom(element,center.p.clone().addScaledVector(vector,length)));
    }
    function hydroxyl(center,dir,ref){
      const o=attach(center,'O',dir,.966);
      const tangent=ref.clone().addScaledVector(dir,-dir.dot(ref)).normalize();
      attach(o,'H',dir.clone().multiplyScalar(.34).addScaledVector(tangent,.94),.679);
      return o;
    }
    let prev;
    for(let k=0;k<count;k++){
      const flip=k%2?-1:1,dx=(k-(count-1)/2)*3.68;
      const ring=Array.from({length:6},(_,i)=>{
        const a=i*tau/6,s=(i%2?-1:1)*flip;
        return atom(i===5?'O':'C',V([dx+Math.cos(a),-.177*s,flip*Math.sin(a)]));
      });
      for(let i=0;i<6;i++)join(ring[i],ring[(i+1)%6]);
      if(prev){
        const bridge=join(prev,atom('O',V([dx-1.84,-.335*flip,0])));
        join(bridge,ring[3]);if(k===2)mark('β-1,4結合',bridge.p.toArray());
      }
      prev=ring[0];
      for(let i=0;i<5;i++){
        const a=i*tau/6,s=(i%2?-1:1)*flip;
        const axial=V([0,-s,0]),equat=V([.943*Math.cos(a),s/3,.943*flip*Math.sin(a)]).normalize();
        const tangent=V([-Math.sin(a),0,flip*Math.cos(a)]);
        attach(ring[i],'H',axial,.762);
        if(i===4){
          const c6=attach(ring[i],'C',equat,1.065);
          const u=axial.clone().addScaledVector(equat,1/3).normalize().negate(),w=equat.clone().cross(u);
          for(let j=0;j<3;j++){
            const t=tau*j/3,dir=equat.clone().multiplyScalar(1/3).addScaledVector(u,.943*Math.cos(t)).addScaledVector(w,.943*Math.sin(t));
            if(j)attach(c6,'H',dir,.762);else hydroxyl(c6,dir,w);
          }
          if(mono)mark('6番炭素',c6.p.toArray());
        }else if(!((i===0&&k<count-1)||(i===3&&k>0))){
          const o=hydroxyl(ring[i],equat,tangent);
          if(!i&&mono)mark('1番炭素の−OH',o.p.toArray());
        }
      }
      if(mono)mark('環の酸素',ring[5].p.toArray());
      if(!mono&&(k===0||k===3))mark('グルコース残基',[dx,0,0]);
    }
    for(const l of labels)l.anchor=l.anchor.map(n=>n*scale);
    for(const {element,p} of atoms)ball(p.clone().multiplyScalar(scale).toArray(),sizes[element]*scale,colors[element],mono?22:13);
    for(const [a,b] of bonds){
      const d=b.p.clone().sub(a.p),length=d.length();
      const q=new T.Quaternion().setFromUnitVectors(V([0,1,0]),d.normalize());
      put(cyl,'#95a2ad',a.p.clone().lerp(b.p,.5).multiplyScalar(scale).toArray(),[.092*scale,length*scale,.092*scale],q);
    }
    group.userData.formula=['C','H','O'].map(e=>e+atoms.filter(a=>a.element===e).length).join('');
    group.userData.valenceOK=atoms.every(a=>bonds.filter(b=>b.includes(a)).length===({C:4,O:2,H:1})[a.element]);
    rotate(mono?1.02:.81,mono?-.44:-.053,mono?.12:.046);
  }
  for(const [color,data] of batches){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(data.xyz,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(data.normal,3));geo.setIndex(data.index);
    group.add(new T.Mesh(geo,new T.MeshPhongMaterial({color,shininess:39,specular:0x474f45,side:T.DoubleSide})));
  }
  return {group,labels};
}
