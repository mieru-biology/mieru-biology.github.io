// Independent educational models. The length scale is approximate at each
// level. Spacing, numbers and thicknesses are adjusted for visibility.
export const details={
  chloroplast:{name:'葉緑体の内部',nmPerUnit:550,description:'外膜と内膜の間が膜間腔です。内膜の内側にはストロマが広がり、チラコイドの重なりが点在します。紫の糸はタンパク質とともに核様体をつくるDNAです。包膜の間隔と粒子を拡大し、数を減らしています。'},
  grana:{name:'グラナとチラコイド',nmPerUnit:120,description:'扁平な袋状のチラコイドが重なった部分がグラナです。黄色の内腔をたどると、ストロマラメラを通って隣のグラナまで続きます。つながりの一部を切り開き、袋の厚さを強調しました。'},
  thylakoid:{name:'チラコイド膜',nmPerUnit:4,description:'電子は光化学系Ⅱからシトクロムb₆f複合体を経て光化学系Ⅰへ運ばれます。H⁺が内腔からストロマへ戻るときにATPが合成されます。膜の複数の領域を並べた模式図です。光化学系Ⅱは重なる部分に、光化学系ⅠとATP合成酵素は重ならない部分に多くあります。'},
  psii:{name:'光化学系Ⅱ',nmPerUnit:1.8,description:'アンテナの色素が吸収した光のエネルギーは反応中心へ伝わり、電子の移動を引き起こします。内腔側では水から電子が取り出され、酸素とH⁺が生じます。タンパク質を一部省き、緑のクロロフィルを強調しました。'},
  chla:{name:'クロロフィルa',nmPerUnit:.4,description:'光を吸収する環状の部分では、4個の窒素原子（青）がマグネシウムイオン（緑）を囲みます。長いフィチル鎖は疎水性です。灰色は炭素、赤は酸素です。原子のつながりを示す模型で、水素と結合次数の表示は省きました。'},
  wall:{name:'一次細胞壁',nmPerUnit:50,description:'隣り合う細胞の細胞膜（桃色）の間を見てみましょう。両側の一次細胞壁ではセルロース微繊維の間にヘミセルロースとペクチンが分布します。中央の中葉はペクチンを多く含み、両側の壁を接着します。繊維や分子は拡大しています。'},
  plasmodesma:{name:'原形質連絡の断面',nmPerUnit:35,description:'隣り合う細胞の細胞膜（桃色）は通路の内面で連続し、小胞体（青）は中央の細い管を介してつながります。両者の間は細胞質の通路です。紫の粒はここを通れる小さな分子の例です。'},
  cellulose:{name:'セルロース',nmPerUnit:.235,description:'β-1,4-グリコシド結合でつながる4残基を、両端を閉じた短い糖鎖で示しました。隣り合うグルコースの向きは交互に反転します。実際には長い鎖が多数集まり、微繊維をつくります。灰は炭素、赤は酸素、白は水素です。'},
  glucose:{name:'β-グルコース',nmPerUnit:.144,description:'β-D-グルコースのいす形の例です。1番炭素のヒドロキシ基（−OH）と、5番炭素につく−CH₂OHは環の同じ側にあります。灰は炭素、赤は酸素、白は水素です。'}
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
  // Connect two rails, e.g. the margins of a membrane seen in section.
  function ribbon(A,B,color){
    const g=new T.BufferGeometry(),points=[],idx=[];
    for(let i=0;i<A.length;i++){
      points.push(...A[i],...B[i]);
      if(i){const k=2*i;idx.push(k-2,k-1,k,k-1,k+1,k);}
    }
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setIndex(idx);g.computeVertexNormals();put(g,color);
  }
  if(id==='chloroplast'||id==='grana'){
    const whole=id==='chloroplast';
    const profile=[[0,-.93],[.34,-.93],[.65,-.93],[.88,-.93],[.957,-.79],[.993,-.42],[1,0],[.993,.42],[.957,.79],[.88,.93],[.65,.93],[.34,.93],[0,.93]];
    const disc=new T.LatheGeometry(profile.filter((_,i)=>!whole||![1,2,10,11].includes(i)).map(p=>new T.Vector2(...p)),whole?21:36);
    const layout=whole?
      [[-2.93,-.2,.03,6],[-1.51,.56,-.13,8],[.03,-.12,.22,9],[1.57,.61,-.32,7],[2.96,-.07,.07,8],[-1.62,-.97,-.34,5],[1.55,-1,.02,6]]:
      [[-2.23,-.18,0,8],[2.2,.22,0,11]];
    const dz=whole?.141:.237,r=whole?.615:1.67;
    const discY=(i,j)=>layout[i][1]+(j-(layout[i][3]-1)*.5)*dz;
    const cut=(i,j)=>!whole&&j-i>=1&&j-i<=6;
    layout.forEach(([x,y,z,count],i)=>{
      for(let j=0;j<count;j++){
        if(cut(i,j))continue;
        const w=r*(.97+.049*Math.sin(i*4+j*2));
        put(disc,[pine,mint,'#6eb958'][j%3],[x+.042*Math.sin(j+i),discY(i,j),z],[w,dz*.46,w*.91]);
      }
    });
    function connect(a,b,j,k,offset=0){
      const [x,,z]=layout[a],[x2,,z2]=layout[b],y=discY(a,j),y2=discY(b,k);
      const length=Math.hypot(x2-x,y2-y),w=(x2-x)/length*.59*r;
      const pts=[[x+w,y,z+offset],[x+w*1.45,y,z+offset],
        [(x+x2)/2,(y+y2)/2,(z+z2)/2+offset+.07],[x2-w*1.45,y2,z2+offset],[x2-w,y2,z2+offset]];
      pipe(pts,dz*.383,'#70b866',22,12,[1,1,3.35]);
    }
    if(whole){
      for(const a of [0,1,2,3]){
        connect(a,a+1,1,1,-.16);connect(a,a+1,layout[a][3]-2,layout[a+1][3]-2,.15);
      }
      connect(0,5,0,1);connect(5,2,1,0);connect(2,6,0,2);connect(6,4,1,0);
      const rims=[];
      for(const [sx,sy,sz,color,rim] of [[4.56,2.51,2.0,'#79af45','#347844'],[4.21,2.16,1.71,'#e9f0b4','#92b744']]){
        put(new T.SphereGeometry(1,56,28,Math.PI,Math.PI),color,[0,0,0],[sx,sy,sz]);
        const edge=seq(88,t=>[sx*Math.cos(t*tau),sy*Math.sin(t*tau),0]);
        rims.push(edge);pipe(edge.slice(0,-1),.067,rim,88,10,[1,1,1],true);
      }
      // In the cut plane, the annulus is the *space* between the two membranes.
      ribbon(...rims,'#b0ddd9');
      ball([-.26,1.26,-.39],[.73,.375,.48],'#fff1c9',24,[0,.1,-.23]);
      // DNA and associated proteins in compact nucleoids, not one huge ring.
      for(const [x,y,z,s] of [[-.17,-1.32,.15,1],[2.78,1.06,.05,.63]]){
        const pts=seq(104,t=>{
          const a=t*tau;
          return [x+s*(.49*Math.cos(a)+.21*Math.cos(4*a)),y+s*(.236*Math.sin(3*a)+.081*Math.sin(5*a)),z+s*.18*Math.sin(4*a)];
        });
        pipe(pts.slice(0,-1),.035,violet,112,7,[1,1,1],true);
        for(const j of [5,20,36,50,63,72,85,92])ball(pts[j],.071*s,'#ce8bc8',9);
      }
      for(const [x,y,z] of [[-2.73,.76,-.24],[-2.42,1,-.16],[-2.66,1.18,-.27],[-2.21,1.25,-.18],[2.16,1.32,-.29],[-.98,1.69,0],[.7,1.6,-.11],[2.49,-.94,0],[2.61,-1.11,.12]]){
        ball([x,y,z],[.103,.084,.091],'#4e76ae',11);ball([x+.014,y-.086,z+.024],[.078,.049,.07],'#7ebcd3',11);
      }
      mark('外膜',[-3.40,1.67,0]);mark('内膜',[3.45,-1.24,0]);mark('膜間腔',[2.48,1.92,0]);
      mark('グラナ',[.08,.11,.76]);mark('ストロマ',[1.16,1.47,-.6]);mark('デンプン粒',[-.26,1.26,.09]);
      mark('核様体（DNA）',[-.31,-1.25,.15]);mark('70Sリボソーム',[-2.42,1,-.16]);
      rotate(.18,-.13,.043);
    }else{
      // The rear halves of connected thylakoids are retained. Each opening
      // has a continuous lumen through the neck of the stroma lamella. This
      // is one schematic section, not a full helical reconstruction.
      for(let j=1;j<=6;j++){
        const y0=discY(0,j),y1=discY(1,j+1);
        const R=r*(.97+.024*Math.sin(3*j)),h=dz*.417,neck=.33+.068*Math.sin(j*6);
        const linked=j%2===1;
        const arcs=linked?[[-2.22-R,2.22+R]]:[[-2.22-R,-2.22+R],[2.22-R,2.22+R]];
        for(const [start,end] of arcs){
          const span=seq(linked?96:40,t=>{
            const x=start+(end-start)*t;
            const dist=Math.abs(Math.abs(x)-2.22),inner=linked&&Math.abs(x)<2.22;
            const k=Math.max(0,Math.min(1,(x+.63)/1.26));
            const y=y0+(y1-y0)*k*k*(3-2*k);
            const d=Math.max(inner?neck:0,Math.sqrt(Math.max(0,R*R-dist*dist))*.91);
            const b=inner?1:Math.min(1,d/.61);
            return {x,y,d,b};
          });
          const edge=(factor,back=0)=>span.map(({x,y,d,b})=>[x,y+h*b*factor,-back*d]);
          const color=linked?pine:'#57984b';
          ribbon(edge(-.49),edge(.49),'#ffda80');
          for(const s of [-1,1]){
            ribbon(edge(s*.49),edge(s),color);
            ribbon(edge(s),edge(s,.947),linked?mint:'#76bd62');
            ribbon(edge(s,.947),edge(0,1),color);
          }
        }
        if(j===3){
          mark('チラコイド内腔',[-2.38,y0,0]);
          mark('ストロマラメラ',[.15,(y0+y1)/2+h,-neck*.5]);
        }
      }
      connect(0,1,0,0,-.38);connect(0,1,7,8,-.44);
      mark('グラナ',[-2.53,discY(0,7)+.1,.16]);mark('チラコイド膜',[2.6,discY(1,4)-.08,0]);
      mark('ストロマ',[.3,1.56,.3]);rotate(.26,-.17,.045);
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
  if(id==='psii'){
    // One PSII reaction centre flanked by antenna proteins. Pigments are
    // shown as small rings with a central Mg and a tail, not as extra
    // integral membrane proteins. Layout follows the functional domains
    // (PMC12661325), with front helices removed for the cutaway.
    function helix(x,z,length,col,phase,slant){
      const centre=t=>[x+(t-.5)*slant,(t-.5)*length,z+.12*Math.sin(t*3+phase)];
      pipe(seq(44,t=>{
        const [a,b,c]=centre(t),p=t*tau*4.75+phase;
        return [a+.192*Math.cos(p),b,c+.192*Math.sin(p)];
      }),.106,col,54,6);
      return [centre(.02),centre(.98)];
    }
    for(const side of [-1,1]){
      for(const [base,count,col] of [[.31,4,side<0?'#548baa':'#527cb1'],[2.01,6,side<0?'#5babad':'#66bcb7']]){
        let prev;
        for(let i=0;i<count;i++){
          const phase=i*2+side;
          const ends=helix(side*(base+.404*i),i%2?-.97:-.38,2.58+.32*Math.cos(phase),col,phase,.39*Math.sin(phase));
          if(prev){
            const j=i%2;
            const a=prev[j],b=ends[j];
            pipe([a,[(a[0]+b[0])*.5,(2*j-1)*1.6,(a[2]+b[2])*.5],b],.108,col,14,7);
          }
          prev=ends;
        }
      }
    }
    const ring=new T.TorusGeometry(.239,.067,7,18),gold='#ffce53';
    function pigment(x,y,z,angle,core=false){
      const p=[x,y,z],color=core?'#217148':'#5ca437';
      put(ring,color,p,[1,.95,1],[.36*Math.cos(angle),angle,.25]);
      ball(p,.094,gold,10);
      const d=y>0?-1:1,e=x>0?-1:1;
      pipe([[x,y+.2*d,z],[x+.15*e,y+.4*d,z-.16],[x+.22*e,y+.59*d,z-.43],[x+.42*e,y+.7*d,z-.58]],.043,color,12,6);
    }
    for(const side of [-1,1]){
      for(let k=0;k<5;k++){
        const x=(1.46+k*.64)*side;
        pigment(x,.71+.14*Math.cos(k),.43+.22*Math.sin(k*3),.63*Math.cos(k+side));
        pigment(x-.24*side,-.58+.16*Math.cos(k*3),.48+.17*Math.cos(k),.74*Math.sin(k+side));
      }
      pigment(.3*side,-.68,.45,.65*side,true);
      pigment(.73*side,-.06,.52,-.38*side,true);
    }
    // Water oxidation site on the lumen side, below the donor. A single
    // acceptor branch is emphasised. Relative sizes are schematic.
    for(const [x,y,z,w,h] of [[-.89,-1.65,-.33,1.01,.59],[-1.74,-1.53,-.15,.57,.49],[-1.25,-1.98,-.08,.68,.44],[-.36,-1.71,.16,.54,.52]]){
      ball([x,y,z],[w,h,.72],'#6fa5c6',18,[0,.02,.23]);
    }
    for(const a of [[-.55,-1.38,.86],[-.8,-1.62,.83],[-.48,-1.76,.76],[-1.06,-1.45,.69]])ball(a,.191,'#dd773b',12);
    ball([-.73,-1.42,.59],.21,gold);
    put(ring,'#ab72b4',[-.53,.62,.66],[1,1,1],[.15,.31,.21]);
    ball([-.37,1.19,.41],[.285,.165,.149],'#d78fb0');
    mark('アンテナ',[-3.5,1.08,-.35]);mark('クロロフィルa',[2.74,.65,.53]);
    mark('反応中心',[.28,-.68,.45]);mark('水を分解する部位',[-.72,-1.54,.85]);
    mark('ストロマ側',[1.69,1.64,-.1]);mark('内腔側',[2.07,-2.07,.24]);
    rotate(.11,-.12,.025);
  }
  if(id==='chla'){
    // Element ordering and connectivity from the InChI of RCSB CCD CLA
    // (https://www.rcsb.org/ligand/CLA). Mg at 0, then C 1–55, N 56–59,
    // O 60–64. Original idealised coordinates in picometres, constrained
    // by bond lengths, angles and the five carbon stereocenters. This is a
    // diagram of connectivity, not an experimental conformer or bond order map.
    const pm=[
      [0,0,0],[-300,497,0],[-587,-203,141],[2802,-9,-102],[2696,-183,-247],[2172,-186,-70],
      [1675,-188,-137],[1210,-258,-299],[144,549,0],[-527,153,0],[516,149,111],[-134,-553,0],
      [361,-446,235],[-168,520,0],[-548,-161,0],[2430,-93,-155],[1934,-92,-222],[1442,-92,-309],
      [2555,-8,-138],[2307,-7,-178],[2058,-7,-200],[1810,-6,-240],[1561,-8,-265],[1311,-17,-299],
      [542,-118,-73],[659,-81,17],[1092,-69,-193],[983,-167,-154],[254,262,0],[-225,216,0],
      [-256,-265,0],[2679,-94,-125],[2183,-93,-188],[1686,-92,-253],[1199,-112,-260],[67,419,0],
      [-411,56,0],[435,88,-1],[-62,-420,0],[-70,405,0],[-420,-81,0],[427,-64,9],
      [122,293,0],[-277,91,0],[289,130,0],[-124,-296,0],[-100,271,0],[-293,-134,0],
      [787,-158,-8],[73,-401,1],[229,-225,6],[300,-356,-23],[279,-98,-5],[97,-264,1],
      [195,-464,5],[440,-398,13],[20,201,0],[-206,-28,0],[207,21,-1],[-25,-200,0],
      [811,-264,48],[215,-584,0],[532,-397,-68],[465,-442,138],[866,-104,-104]
    ];
    const edges=[
      [1,13],[13,39],[39,35],[35,42],[42,28],[28,44],[44,37],[37,41],[41,24],[24,25],
      [25,48],[48,64],[64,27],[27,26],[26,34],[34,23],[23,17],[17,22],[22,33],[33,21],
      [21,16],[16,20],[20,32],[32,19],[19,15],[15,18],[18,31],[31,3],[35,8],[37,10],
      [48,60],[34,7],[33,6],[32,5],[31,4],[41,52],[52,58],[58,44],[52,50],[50,51],
      [51,55],[55,63],[63,12],[55,62],[51,54],[54,49],[49,38],[38,45],[45,59],[59,53],
      [53,49],[54,61],[38,11],[53,50],[45,30],[30,47],[47,40],[40,14],[14,2],[40,36],
      [36,43],[43,57],[57,47],[36,9],[43,29],[29,46],[46,39],[46,56],[56,42],[56,0],
      [0,58],[57,0],[0,59]
    ];
    const p=pm.map(a=>V(a).multiplyScalar(.0025));
    const bond=new T.CylinderGeometry(1,1,1,10,1,false);
    p.forEach((a,i)=>ball(a.toArray(),!i?.218:i<56?.117:.13,
      !i?'#30994f':i<56?'#485569':i<60?'#3b79d7':'#df4554',i?15:23));
    for(const [a,b] of edges){
      const v=p[b].clone().sub(p[a]),length=v.length(),coordinated=!a||!b;
      const q=new T.Quaternion().setFromUnitVectors(V([0,1,0]),v.normalize());
      put(bond,coordinated?'#36ae94':'#94a0ad',p[a].clone().lerp(p[b],.5).toArray(),[.041,length,.041],q);
    }
    group.userData.formula='C55H72MgN4O5';
    group.userData.heavyAtoms=p.length;group.userData.connections=edges.length;
    mark('Mgイオン',p[0].toArray());mark('窒素',p[56].toArray());mark('フィチル鎖',p[20].toArray());
    mark('エステル結合',p[64].toArray());rotate(.32,-.22,-.24);
  }
  if(id==='wall'){
    put(box,'#edb457',[0,0,-.15],[.596,4.22,2.48]);
    for(const side of [-1,1]){
      const map=(x,y,z)=>[x*side,y,z];
      put(box,'#e4f2d0',map(4.48,0,-.37),[.52,4.22,2.04]);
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
    mark('ヘミセルロース',[2.30,.51,1.06]);mark('ペクチン',[-.55,1.18,.99]);mark('細胞膜',[4.14,-.34,.92]);rotate(.22,-.19,0);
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
    mark('中葉',[0,1.92,.02]);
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
