// Human peroxisome. The two reaction scenes have independent molecular scales.
(()=>{
'use strict';
const T=THREE,{PI,sin,cos,min,max}=Math;
function make(parent,api){
  const v=(...p)=>new T.Vector3(...p),axis=v(0,1,0),mats=new Map();
  const atom=new T.SphereGeometry(1,20,14),rod=new T.CylinderGeometry(1,1,1,10);
  const catColor=0x8554bc,oxyColor=0x008969,oxygen=0xe83548,hydrogen=0xe2f2ff,carbon=0xf9ab24;
  const green='#006448',purple='#653893',red='#aa2138',ochre='#925008',teal='#005e80';
  const smooth=(t,a,b)=>{const f=max(0,min(1,(t-a)/(b-a)));return f*f*(3-2*f)};
  function add(g,obj,x=0,y=0,z=0){g.add(obj);obj.position.set(x,y,z);return obj}
  const group=(g,...p)=>add(g,new T.Group(),...p);
  function mat(c){
    if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.49}));
    return mats.get(c)
  }
  function ball(g,c,x,y,z,a,b=a,d=a){
    const s=add(g,new T.Mesh(atom,mat(c)),x,y,z);
    s.scale.set(a,b,d);return s
  }
  function bond(g,col,r){
    const m=add(g,new T.Mesh(rod,mat(col))),d=v();
    return (p,q,on=true,dy=0)=>{
      m.visible=on;if(!on)return;
      d.subVectors(q,p);m.position.copy(p).lerp(q,.5);m.position.y+=dy;
      m.scale.set(r,d.length(),r);m.quaternion.setFromUnitVectors(axis,d.normalize())
    }
  }
  function label(text,p,slot,color){
    api.label(text,...(p.isVector3?p.toArray():p),slot,color)
  }
  // Four globular subunits, with the heme sites marked in terracotta.
  function catalase(g,x,y,z,r,active=false){
    const s=group(g,x,y,z);s.scale.setScalar(r);
    ball(s,0x614180,0,0,-.11,.332,.347,.256);
    for(let j=0;j<4;j++){
      const unit=group(s);unit.rotation.z=PI*.5*j+.35;
      ball(unit,j%2?0x7246ac:catColor,.37,.32,.024,.4,.38,.37);
      ball(unit,j%2?0x9952bc:0xad72d0,.61,.13,.06,.213,.252,.29);
      ball(unit,0x6c4198,.35,.35,-.22,.32,.35,.25);
      ball(unit,j%2?0xaa6cd1:0x9360ce,.31,.5,.22,.233,.185,.173);
      if(!active||j!==0)ball(unit,0xcc5634,.32,.21,.368,.105,.09,.059);
    }
    return s
  }
  function oxidase(g,x,y,z,r){
    const s=group(g,x,y,z);s.scale.setScalar(r);
    for(const i of [-1,1]){
      ball(s,oxyColor,.34*i,-.13,-.12,.43,.38,.39);
      ball(s,0x09aa79,.55*i,.15,-.13,.26,.37,.31).rotation.z=i*.33;
      ball(s,0x46c08d,.43*i,-.17,.16,.24,.24,.19);
      ball(s,0x087765,.2*i,-.36,.03,.32,.21,.26);
      ball(s,0x209880,.31*i,.22,-.32,.31,.24,.18);
    }
    return s
  }
  function structure(g){
    const inside=group(g),rim=group(g),front=group(g),surfaces=[];
    const ex=2.83,ey=2.25,ez=2.16;
    for(const side of [0,1])for(const offset of [0,.164]){
      const material=new T.MeshStandardMaterial({color:offset?0x286aac:0xbfeeee,roughness:.56,side:offset?T.FrontSide:T.BackSide});
      const half=add(side?front:g,new T.Mesh(new T.SphereGeometry(1,64,44,side?0:PI,PI),material));
      half.scale.set(ex+offset,ey+offset,ez+offset);surfaces.push(material);
    }
    // Two rows of lipid heads connected by tails at the cut edge of the one membrane.
    const count=144,matrix=new T.Matrix4(),pose=new T.Object3D();
    const heads=add(rim,new T.InstancedMesh(new T.SphereGeometry(.05,10,7),mat(0x2772b0),2*count));
    const tails=add(rim,new T.InstancedMesh(new T.CylinderGeometry(.018,.018,.16,7),mat(0x5cb6ce),2*count));
    for(let j=0;j<count;j++){
      const a=2*PI*j/count,c=cos(a),s=sin(a);
      for(const i of [0,1]){
        heads.setMatrixAt(2*j+i,matrix.makeTranslation((ex+.164*i)*c,(ey+.164*i)*s,0));
        pose.rotation.z=a-PI/2;
        pose.position.set((ex+.082)*c+.023*(2*i-1)*s,(ey+.082)*s-.023*(2*i-1)*c,0);
        pose.updateMatrix();tails.setMatrixAt(2*j+i,pose.matrix)
      }
    }
    const gate=group(g,-2.284,-1.436,.03);gate.rotation.z=2.27;
    for(let i=0;i<8;i++){
      const a=PI*i/4;
      ball(gate,i%2?0x145c87:0x1e94b1,.164*cos(a),.02,.16*sin(a),.073,.29,.072);
    }
    for(let i of [-1,1])ball(gate,0x3471a0,i*.143,.358,0,.165,.173,.166);
    oxidase(inside,-.91,.24,.018,1.09);
    catalase(inside,1.04,-.23,.08,.94);
    for(const [x,y,z,r,a] of [[-.13,-1.31,-.68,.56,-1],[1.56,1.1,-.64,.49,.55],[2.18,-.69,-.74,.38,0]]){
      oxidase(inside,x,y,z,r).rotation.z=a
    }
    catalase(inside,-1.91,-.38,-.63,.43);
    catalase(inside,.13,1.51,-.48,.44);
    catalase(inside,.95,-1.52,-.52,.36);
    // One long fatty acid chain in the cleft of acyl-CoA oxidase.
    let prev,chainAnchor;
    for(let i=0;i<24;i++){
      const f=i/23;
      const p=v(-.786-1.36*f+.12*sin(7*f),.36+1.23*sin(2.75*f)+.057*(i%2),.14+.33*sin(8*f)+.064*(i%2));
      ball(inside,carbon,...p.toArray(),.066);if(i===14)chainAnchor=p;
      if(prev)bond(inside,0xbd6717,.022)(prev,p);prev=p
    }
    function peroxide(x,y,z,a,r){
      const p=group(inside,x,y,z);p.rotation.z=a;p.scale.setScalar(r);
      let last;
      for(const [i,[u,w,b]] of [[-.15,.129,.056],[-.087,0,0],[.087,0,0],[.148,-.102,.113]].entries()){
        const h=i===0||i===3;
        const atom=ball(p,h?hydrogen:oxygen,u,w,b,h?.053:.081);
        if(last)bond(p,0x885555,.021)(atom.position,last);
        last=atom.position
      }
    }
    peroxide(.544,.768,.11,.48,1.14);peroxide(.038,.293,.15,-.54,.96);
    peroxide(-1.05,-.86,.26,.3,.85);peroxide(1.998,.27,.17,-1,.8);
    return (t,o)=>{
      front.visible=!o.cut;rim.visible=o.cut;
      inside.visible=o.cut||o.transparent;
      for(const m of surfaces){
        if(o.transparent!==m.transparent){m.transparent=o.transparent;m.depthWrite=!o.transparent;m.needsUpdate=true}
        m.opacity=o.transparent?.17:1
      }
      const facing=1-2*(o.rotation.x**2+o.rotation.y**2);
      const open=inside.visible&&(o.transparent||facing>.23);
      const section=inside.visible?o.section:min(o.section,1);
      const mark=(...a)=>{if(open)label(...a)};
      if(section===1){
        api.fit(-2.24,-1.39,.018,3.34,2.41);
        label('膜タンパク質',[-2.49,-1.71,.137],'b20',teal);
        if(o.cut&&facing>.23){
          label('リン脂質の頭部',[-2.7,-.676,.01],'t22',teal);
          label('脂質二重層',[-1.56,-1.964,.018],'b80',teal)
        }
        api.status('ペルオキシソームの膜','ペルオキシソームを包む膜は1枚です。リン脂質が2層に並んだ膜には、物質の出入りに関わるタンパク質があります。')
      }else if(section===2){
        api.fit(-.95,.72,.014,3.57,2.47);
        mark('脂肪酸の炭素鎖',chainAnchor,'t27',ochre);
        mark('酸化酵素',[-1.27,.042,.23],'b33',green);
        mark('過酸化水素',[.038,.293,.15],'b83',red);
        api.status('脂肪酸を酸化する酵素','ペルオキシソームでは、炭素鎖がとても長い脂肪酸を短くします。最初の酸化反応で、酸素から過酸化水素が生じます。')
      }else if(section===3){
        api.fit(1.04,.036,.138,3.26,2.42);
        mark('カタラーゼ',[1.492,-.48,.25],'b67',purple);
        mark('過酸化水素',[.544,.768,.11],'t29',red);
        api.status('カタラーゼ','紫色の酵素がカタラーゼです。細胞に害を与えうる過酸化水素を、水と酸素に分解します。')
      }else{
        api.fit(0,0,0,6.85,5.3);
        label('膜',[-2.46,1.365,0],'t13',teal);
        mark('脂肪酸',chainAnchor,'t38',ochre);
        mark('過酸化水素',[.544,.768,.11],'t75',red);
        mark('酸化酵素',[-1.27,.042,.23],'b27',green);
        mark('カタラーゼ',[1.492,-.48,.25],'b77',purple);
        api.status('ペルオキシソームの内部構造',inside.visible?'1枚の膜の内側に、脂肪酸の酸化で過酸化水素を生じる酵素と、過酸化水素を分解するカタラーゼがあります。':'膜で包まれた小さな細胞小器官です。「手前の膜を開く」をオンにすると、中の酵素を観察できます。')
      }
    }
  }
  // A pair of oxygen atoms. A second bond is drawn only for molecular O₂.
  function molecules(g,r){
    const points=[oxygen,oxygen,hydrogen,hydrogen].map((c,i)=>ball(g,c,0,0,0,r*(i<2?1:.7)).position);
    const links=[0,1,2,3].map(()=>bond(g,0x57596e,.143*r));
    const [a,b,h,k]=points;
    return {a,b,h,k,draw(state){
      const molecular=state==='oxygen';
      const coupled=state==='peroxide';
      links[0](a,b,coupled||molecular||state==='donor',molecular?.25*r:0);
      links[1](a,b,molecular,-.25*r);
      links[2](a,h,coupled||state==='water'||state==='acceptor');
      links[3](coupled?b:a,k,coupled||state==='water');
      points.forEach((p,i)=>api.symbol(i<2?'O':'H',p.toArray(),r*(i<2?1:.7),i<2?'#ffffff':'#18354f'))
    }}
  }
  function breakdown(g){
    const aco=oxidase(g,1.38,-.57,-.52,1.48);
    const second=group(g,1.38,-.56,-.44);
    for(let j=0;j<6;j++){
      const a=(j/5-.5)*PI;
      ball(second,j%2?0x3894c7:0x4aa7db,sin(a)*.74,-cos(a)*.43+.34,.15*sin(2*a),.37,.47,.34)
    }
    const chain=Array.from({length:24},(_,i)=>ball(g,i<2?0xe87511:carbon,0,0,0,.123).position);
    const links=chain.slice(1).map(()=>bond(g,0xb96d22,.043));
    const m=molecules(g,.207);
    const form=[bond(g,0x665877,.034),bond(g,0x665877,.034)];
    return t=>{
      api.fit(0,.21,0,8.36,4.7);
      const bind=smooth(t,1,6),oxidize=smooth(t,6,10),release=smooth(t,11,15);
      const more=smooth(t,14,18),split=smooth(t,19,25);
      aco.position.set(1.38-1.6*more,-.57-.68*more,-.52-.72*more);
      aco.scale.setScalar(1.48-.67*more);
      second.visible=more>0;
      second.position.x=3.36-1.98*more;
      second.scale.setScalar(.01+1.13*more);
      for(const [i,p] of chain.entries()){
        const f=i/23;
        p.set(1.75-.218*i-.64*(1-bind)+(i<2?1.4:-.54)*split,
          .142*(i%2)+.43*sin(f*2*PI-1.1)+.64+.7*(1-bind)+(i<2?.07:.21)*split,
          .123+.29*sin(f*4*PI));
        if(i)links[i-1](p,chain[i-1],i!==2||t<19.5)
      }
      const x=2.78-.95*bind+1.05*release,y=1.7-.5*bind+.34*release;
      m.a.set(x-.241,y,.27);m.b.set(x+.241,y,.27);
      m.h.copy(chain[2]).add(v(-.13,.31,.11)).lerp(v(x-.45,y+.34,.27),oxidize);
      m.k.copy(chain[1]).add(v(.18,.25,.12)).lerp(v(x+.45,y-.32,.47),oxidize);
      form[0](m.h,chain[2],t<6.4);form[1](m.k,chain[1],t<6.4);
      m.draw(t<8.35?'oxygen':'peroxide');
      label('脂肪酸の炭素鎖',chain[17],'t21',ochre);
      label(t<8.35?'酸素':'過酸化水素',m.a,'t79',red);
      label('酸化酵素',aco.position,'b29',green);
      if(t>21)label('アセチルCoA',chain[0],'b84',ochre);
      else if(more>.4)label('次の酵素',second.position,'b78',teal);
      if(t<6)api.status('炭素鎖の長い脂肪酸','オレンジ色の球は炭素です。ここでは炭素が24個並ぶ脂肪酸を例に、炭素鎖と反応に関わる水素だけを示しています。');
      else if(t<14)api.status('酸化で過酸化水素が生じる','最初に酸化酵素が働きます。脂肪酸から取り出された水素に由来する電子が酸素に渡り、過酸化水素が生じます。途中の段階は省いています。');
      else if(t<20)api.status('ほかの酵素に引き継ぐ','さらにいくつかの酵素が順に働き、炭素鎖の端から炭素2個分を切り離す準備が進みます。青色でこれらの酵素をまとめて示しています。');
      else api.status('炭素が2個分短くなる','端の炭素2個分がアセチルCoAとして切り離され、24個の炭素鎖は22個になります。この一連の反応をβ酸化といいます。補酵素などは省略しています。')
    }
  }
  // Overall stoichiometry is explicit: the first peroxide supplies both
  // water oxygens. The second supplies the oxygen molecule.
  function dismutation(g){
    const enzyme=catalase(g,-.19,-.68,-.65,1.84,true);
    const m=molecules(g,.281),n=molecules(g,.281);
    const bh=bond(g,0x57596e,.041),bk=bond(g,0x57596e,.041);
    const fe=ball(g,0xb74424,0,.005,.21,.205);
    const iron=bond(g,0x914820,.05);
    function peroxide(m,x,y){
      m.a.set(x-.39,y,.59);m.b.set(x+.39,y,.59);
      m.h.set(x-.57,y+.53,.69);m.k.set(x+.57,y-.45,.89)
    }
    return (t,o)=>{
      api.fit(0,.06,0,7.91,5.12);
      const u=o.blocked?0:t;
      const approach=smooth(u,1,6),first=smooth(u,6,9),escape=smooth(u,9,13);
      const attach=smooth(u,12,17),second=smooth(u,17,21),separate=smooth(u,21,26);
      const x=-2.68+2.29*approach,y=1.24-.34*approach;
      peroxide(m,x,y);
      m.a.lerp(v(-.97-1.69*escape,1.26+.02*escape,.59),first);
      m.b.lerp(v(0,.57,.51),first).lerp(v(-2.33,-1.32,.59),separate);
      m.b.y+=.9*sin(PI*separate);
      m.h.lerp(m.a.clone().add(v(-.43,.334,.02)),first);
      m.k.lerp(m.a.clone().add(v(.43,.334,.02)),first);
      peroxide(n,2.50-1.36*attach+1.36*separate+.36*(second-separate),1.18-.18*attach+.25*separate);
      n.h.lerp(m.b.clone().add(v(-.475,.284,0)),second);
      n.h.y+=.36*sin(PI*second);
      n.k.lerp(m.b.clone().add(v(.396,.388,0)),second);
      m.draw(u<6.75?'peroxide':u<8.5?'acceptor':'water');
      n.draw(u<17.5?'peroxide':u<20?'donor':'oxygen');
      bh(m.b,n.h,u>=20);bk(m.b,n.k,u>=20);
      iron(fe.position,m.b,u>=7.3&&u<21);
      enzyme.rotation.z=.36+.053*(approach-separate);
      label(u<8.5?'過酸化水素':'水',m.a,'t18',u<8.5?red:teal);
      label(u<20?'過酸化水素':'酸素',n.b,'t82',red);
      label('カタラーゼ',[.67,-1.12,-.18],'b74',purple);
      if(u>21.3)label('水',m.b,'b16',teal);
      else label('活性部位',fe.position,'b25',ochre);
      if(o.blocked)api.status('カタラーゼが働かない場合','この反応による過酸化水素の分解が止まります。過酸化水素がたまると、細胞の成分が傷つくことがあります。');
      else if(u<6)api.status('過酸化水素が2分子','赤は酸素原子、白は水素原子です。カタラーゼの活性部位に注目し、2分子の過酸化水素の原子を追ってみましょう。');
      else if(u<13)api.status('まず水が1分子できる','1分子目の過酸化水素から水ができます。もう一方の酸素原子は、カタラーゼの活性部位に一時的に結合します。');
      else if(u<21)api.status('次の過酸化水素と反応','2分子目が反応すると、活性部位に残った酸素原子から水ができます。2分子目の酸素原子どうしは、酸素分子になります。');
      else api.status('2 H₂O₂ → 2 H₂O ＋ O₂','水が2分子と、酸素が1分子できました。カタラーゼはもとの状態に戻り、再び反応を進めることができます。')
    }
  }
  const scenes=[],build=[breakdown,dismutation,structure];
  return (t,o)=>{
    if(!scenes[o.mode]){
      const g=group(parent);scenes[o.mode]={g,show:build[o.mode](g)}
    }
    scenes.forEach(({g},i)=>g.visible=i===o.mode);
    scenes[o.mode].show(t,o)
  }
}
window.organelleLessons=window.organelleLessons||{};
const elements=['e83548 酸素原子（O）','e2f2ff 水素原子（H）'];
window.organelleLessons.peroxisome={factory:make,structureMode:2,
 parts:['全体','膜','酸化酵素','カタラーゼ'],oblique:[.22,-.38,-.05],above:.55,
 modes:[
  ['脂肪酸の分解','','','24個の炭素のうち、何個が切り離されるだろう。過酸化水素が生じるのはどの段階だろう。',['f9ab24 炭素鎖','e87511 端の炭素2個','008969 酸化酵素','3894c7 次の反応を担う酵素',...elements]],
  ['カタラーゼ','','カタラーゼを阻害する','反応の前後で酸素原子と水素原子の数はどうなるだろう。',['8554bc カタラーゼ','b74424 活性部位の鉄',...elements]],
  ['内部構造','','','過酸化水素をつくる酵素と分解する酵素が、同じ場所にある利点は何だろう。',['2772b0 ペルオキシソーム膜','008969 酸化酵素','f9ab24 脂肪酸の炭素鎖','8554bc カタラーゼ',...elements]]
 ]
};
})();
