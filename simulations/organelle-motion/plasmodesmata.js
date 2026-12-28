// Longitudinal and transverse sections of a simple plasmodesma.
// The axial ER is compact. Solutes occupy the surrounding cytoplasmic sleeve.
(()=>{
'use strict';
const T=THREE,{PI,sin,cos,abs,pow,min,max}=Math,tau=2*PI;
const V=(...p)=>new T.Vector3(...p);
const wall=0xabc765,pm=0x078876,er=0x3287cb,solute=0xf58921,callose=0xbd6aaf;
const ink={wall:'#61772c',pm:'#026c5c',er:'#1f5e9e',solute:'#a7500c',sleeve:'#795125',cyt:'#466976',callose:'#8e337e'};
function factory(root,api){
  const make=(g,m,x=0,y=0,z=0)=>{g.add(m);m.position.set(x,y,z);return m};
  const group=(g,...p)=>make(g,new T.Group(),...p);
  const mats=new Map(),sphere=new T.SphereGeometry(1,16,10);
  function mat(c){
    if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.58,side:T.DoubleSide}));
    return mats.get(c)
  }
  function mesh(g,geo,c){return make(g,new T.Mesh(geo,mat(c)))}
  function ball(g,c,x,y,z,r,ry=r,rz=r){
    const obj=make(g,new T.Mesh(sphere,mat(c)),x,y,z);
    obj.scale.set(r,ry,rz);return obj
  }
  function tube(g,pts,r,c,n=32,k=10){
    return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,k),c)
  }
  function beads(g,items){
    // Cut-face dots can be made translucent independently of the transverse view.
    const geo=new T.SphereGeometry(1,8,6),m=new T.MeshStandardMaterial({roughness:.58});
    const cloud=make(g,new T.InstancedMesh(geo,m,items.length)),obj=new T.Object3D(),tint=new T.Color();
    for(const [j,[x,y,z,r,c]] of items.entries()){
      obj.position.set(x,y,z);obj.scale.setScalar(r);obj.updateMatrix();
      cloud.setMatrixAt(j,obj.matrix);cloud.setColorAt(j,tint.set(c))
    }
    cloud.frustumCulled=false
  }
  // Sweep contours around X. Each triple is [axial position, radius, roundness].
  // The outer square slab transitions to a circular pore.
  function point(p,a){
    const [x,r,s=0]=p,cy=cos(a),cz=sin(a);
    const l=r*(1+s*(pow(pow(abs(cy),7)+pow(abs(cz),7),-1/7)-1));
    return [x,l*cy,l*cz]
  }
  function sweep(g,profile,a0,len,c,n=40){
    const pos=[],ind=[];
    for(let i=0;i<profile.length;i++)for(let j=0;j<=n;j++){
      pos.push(...point(profile[i],a0+len*j/n));
      if(i&&j){
        const k=i*(n+1)+j;
        ind.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
      }
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setIndex(ind);geo.computeVertexNormals();return mesh(g,geo,c)
  }
  const long=group(root),sheet=group(long),reticulum=group(long);
  const segments=[];
  // Separate front halves keep the cell wall and the continuous membrane
  // registered when the longitudinal cutaway is toggled.
  function buildPore(narrow){
    const base=group(sheet),front=group(base),back=group(base),edge=group(base);
    const R=narrow ? .41 : .95;
    const lip=[[0,1.09],[.42,1.08],[.83,1.04],[1.04,(1.04+R)/2],[1.23,R+.03],[1.42,R],
      [1.54,R+.025],[1.64,R+.09],[1.72,R+.21],[1.75,R+.41],[1.75,1.59,.3],[1.75,2.15,.82],[1.75,2.92,1]];
    const mirrored=(p,s)=>p.map(([x,...v])=>[s*x,...v]);
    const path=[...mirrored(lip.slice(1),-1).reverse(),...lip];
    const hull=path.map(([x,r,d])=>[x-Math.sign(x)*.095*min(1,max(0,(abs(x)-1.4)/.32)),r+.099*min(1,max(0,(1.65-abs(x))/.22)),d]);
    for(const [parent,a] of [[front,0],[back,PI]]){
      const outer=[[ -1.655,2.92,1],[1.655,2.92,1]];
      sweep(parent,outer,a,PI,wall);
      sweep(parent,hull,a,PI,wall);
      sweep(parent,path,a,PI,pm);
      sweep(parent,[[-.088,2.926,1],[.088,2.926,1]],a,PI,0x788f4c);
      for(const s of [-1,1]){
        sweep(parent,[[s*1.654,2.92,1],[s*1.75,2.92,1]],a,PI,0x43baa0);
        if(narrow)sweep(parent,mirrored([[.91,1.075],[1.15,.65],[1.37,.53],[1.56,.57],[1.665,.73],[1.667,1.27]],s),a,PI,callose)
      }
    }
    // Solid cut faces along both sides of the channel.
    const dots=[];
    for(const s of [-1,1]){
      const plate=new T.Shape();
      plate.moveTo(hull[0][0],s*hull[0][1]);
      for(const [x,r] of hull.slice(1))plate.lineTo(x,s*r);
      plate.closePath();
      mesh(edge,new T.ShapeGeometry(plate),0xd2e598);
      tube(edge,[[0,s*1.19,.016],[0,s*1.9,.016],[0,s*2.91,.016]],.061,0x93aa5c,12);
      for(let i=0;i<100;i++){
        const x=-1.575+3.15*((.71863*i)%1),y=1.265+1.565*((.32717*i)%1);
        if(abs(x)>.11)dots.push([x,s*y,.002,.018+.016*((.343*i)%1),i%2?0xb5cd68:0xc5d980])
      }
      if(narrow)for(const h of [-1,1]){
        const pad=new T.Shape();
        pad.moveTo(h*.81,s*1.15);
        pad.quadraticCurveTo(h*1.1,s*.41,h*1.47,s*.50);
        pad.quadraticCurveTo(h*1.7,s*.54,h*1.64,s*1.34);
        pad.quadraticCurveTo(h*1.20,s*1.53,h*.81,s*1.15);
        mesh(edge,new T.ShapeGeometry(pad),callose).position.z=.035
      }
      const pts=path.map(([x,r])=>[x,s*r,.049]);
      const rim=tube(edge,pts,.086,pm,125,10);
      const line=rim.geometry.parameters.path;
      for(let j=0;j<=72;j++){
        const v=line.getPointAt(j/72);
        dots.push([v.x,v.y,.108,.055,0x5ad8bf])
      }
    }
    beads(edge,dots);
    base.visible=false;segments.push({base,front,edge})
  }
  buildPore(false);
  // A very narrow ER tubule opens out into cisternae at each side.
  const erProfile=[[0,.265],[1.55,.265],[1.96,.285],[2.18,.362],[2.41,.481],[2.66,.51],[2.87,.46],[3.10,.305],[3.14,.08],[3.14,0]];
  sweep(reticulum,[...erProfile.slice(1).reverse().map(([x,y])=>[-x,y]),...erProfile],0,tau,er,42);
  for(const s of [-1,1]){
    const h=s<0?1:-1;
    const forks=[
      [[s*2.6,.07,0],[s*3.07,.42,.1],[s*3.53,.6,.04],[s*4.04,1.1,.02],[s*4.61,1.21,.1]],
      [[s*2.54,-.05,0],[s*3.04,-.51,-.07],[s*3.55,-.69,.04],[s*3.96,-1.25,.19],[s*4.51,-1.52,.19]],
      [[s*3.55,.6,.04],[s*3.8,.29,-.04],[s*4,-.1,-.02],[s*4.6,-.27,-.06]],
      [[s*3.93,-1.23,.18],[s*4.03,-.57,.02],[s*4.24,-.24,-.04]]
    ];
    for(const pts of forks){
      for(const p of pts){
        p[1]=p[1]*h+(s>0 ? .16*sin(2.7*p[0]) : 0);
        p[2]=p[2]*s+.17*sin(3.7*p[0])
      }
      tube(reticulum,pts,.215,er,32,14);
      const p=pts.at(-1);ball(reticulum,er,...p,.215)
    }
  }
  const cross=group(root);
  function transverse(){
    const ring=(r0,r1,c)=>{
      sweep(cross,[[.32,r0],[.32,r1]],0,tau,c,80);
      for(const r of [r0,r1])sweep(cross,[[-.35,r],[.32,r]],0,tau,c,80);
      sweep(cross,[[-.35,r0],[-.35,r1]],0,tau,c,80)
    };
    ring(1.18,1.75,0xc2d979);ring(1.018,1.18,pm);ring(.03,.27,er);
    const dots=[];
    for(let i=0;i<54;i++)dots.push([.322,1.091*cos(i*tau/54),1.091*sin(i*tau/54),.056,0x55cfb6]);
    for(let i=0;i<108;i++){
      const a=i*2.4,r=1.23+.46*(i*.3437%1);
      dots.push([.32,r*cos(a),r*sin(a),.014+.018*(i*.41%1),i%2?0xabc765:0xd6e993])
    }
    beads(cross,dots);
    for(const a of [.19,1.34,2.83,4.02,5.28])ball(cross,solute,.12,.655*cos(a),.655*sin(a),.084);
    cross.rotation.y=-PI/2
  }
  transverse();
  const particles=group(long),pool=Array.from({length:18},()=>ball(particles,solute,0,0,0,.108));
  function transport(t,blocked){
    // Reversible sample trajectories. No solute crosses the cell membrane,
    // moves through the wall or enters the lumen of the ER.
    for(let i=0;i<pool.length;i++){
      const p=pool[i],s=i%2?1:-1,h=(i%4<2)?1:-1;
      const rate=t/30,a=i*2.4+rate*tau,phase=tau*rate*(1+(i%3))+i*.427;
      const x=3.48*cos(phase)+.48*cos(phase*3+.57*i)+.156*sin(phase*7+a);
      // The labelled molecule stays in one cell to keep its leader clear of the pore.
      const u=i===0 ? -3.37+.38*cos(phase*2) : blocked?s*(2+2.08*(.5+.5*cos(phase))):x;
      const dy=.586+.089*cos(a*5)+.07*sin(a*7);
      const r=dy+min(1,max(0,(abs(u)-1.64)/.93))*(1.42+.17*sin(a*3))+.23*max(0,abs(u)-3.28);
      p.position.set(u,h*r,.215+.17*sin(a*3));
    }
  }
  let prior=null;
  const tag=(s,x,y,z,slot,c)=>api.label(s,x,y,z,slot,ink[c]);
  return (t,o)=>{
    const still=o.mode===1,section=still?o.section:0,blocked=!still&&o.blocked;
    const end=section===3;
    long.visible=!end;cross.visible=end;
    if(end){
      api.fit(0,0,0,4.65,4.08);
      tag('細胞壁',-.99,1.13,.32,'t22','wall');
      tag('細胞膜',.91,.57,.35,'t79','pm');
      tag('小胞体',-.04,-.08,.31,'b27','er');
      tag('細胞質の通り道',.34,-.62,.25,'b76','sleeve');
      api.status('原形質連絡の横断面','中央の青い部分は小胞体です。オレンジ色の小さな分子は、細胞膜と小胞体の間を通ります。通り道を広げて示しています。');
      return
    }
    if(blocked&&!segments[1]){buildPore(true);prior=null}
    const part=segments[blocked?1:0];
    segments.forEach(q=>q.base.visible=q===part);
    part.front.visible=!o.cut;part.edge.visible=o.cut;
    if(o.transparent!==prior){
      prior=o.transparent;
      sheet.traverse(obj=>{if(obj.material){
        const m=obj.material;m.transparent=prior;m.depthWrite=!prior;m.opacity=prior ? .23 : 1;m.needsUpdate=true
      }})
    }
    const facing=V(0,0,1).applyQuaternion(root.quaternion).z>.25;
    const inside=o.transparent||o.cut&&facing;
    particles.visible=!still;
    if(!still)transport(t,blocked);
    if(still&&section===1){
      api.fit(0,1.5,0,6.95,3.89);
      tag('細胞壁',-.43,2.1,0,'t29','wall');
      tag('細胞膜',1.75,2.41,.07,'t81','pm');
      if(inside){
        tag('小胞体',-1.39,.12,.2,'b24','er');
        tag('細胞質基質',.58,.64,.12,'b72','cyt')
      }
      api.status('細胞膜のつながり','緑色の細胞膜をたどってみましょう。左の細胞の膜は、壁を貫く通路の内側を通って右の細胞の膜に続いています。');
    }else if(still&&section===2){
      api.fit(-1.93,0,0,6.15,4.79);
      if(inside){
        tag('小胞体',-3.56,.6,0,'t23','er');
        tag('デスモ小管',-.65,.1,.24,'t76','er');
        tag('細胞膜',-1.34,-.96,.05,'b64','pm')
      }else tag('小胞体',-3.56,.6,0,'t23','er');
      api.status('小胞体もつながる','原形質連絡の中央では、小胞体が細い管状になっています。この部分をデスモ小管といい、両側の小胞体につながっています。');
    }else{
      api.fit(0,0,0,10.32,6.52);
      tag('細胞壁',-.44,2.47,.07,'t49','wall');
      if(still){
        tag('細胞Bの細胞質',3.34,1.88,0,'t84','cyt');
        tag('細胞Aの細胞質',-3.33,1.83,0,'t16','cyt');
        if(inside)tag('細胞膜',-1.75,-2.12,.07,'b16','pm');
        tag('小胞体',3.48,-.55,.05,'b83','er');
        if(inside)tag('原形質連絡',0,-.7,.1,'b48','sleeve');
        api.status('隣り合う植物細胞','中央の黄緑色の細胞壁を貫き、左右の細胞の細胞質をつなぐ通路が原形質連絡です。緑色は細胞膜、青色は小胞体です。')
      }else{
        if(inside)tag('小さな分子',...pool[0].position.toArray(),'t18','solute');
        if(inside)tag('細胞膜',1.75,-2.25,0,'b84','pm');
        if(inside)tag('小胞体',-.44,-.03,.27,'b30','er');
        if(blocked&&inside)tag('カロース',1.27,1.11,.04,'t79','callose');
        if(blocked)api.status('カロースによる通路の狭まり','細胞壁にカロースという多糖がたまると、通路の入り口が狭まります。この模型では、オレンジ色の分子が通れない場合を示しています。');
        else if(!inside)api.status('切り口を観察しよう','断面を表示するか透過させると、通路の中で分子が動く様子を観察できます。');
        else if(t<10)api.status('細胞質から通路へ','オレンジ色の分子に注目しましょう。小さな分子は、細胞膜と小胞体の間のすき間に入ることができます。');
        else if(t<20)api.status('隣の細胞の細胞質へ','小さな分子が細胞膜を横切らずに、隣の細胞の細胞質へ移動します。両方向への拡散の例を示しています。');
        else api.status('通り道の幅を変えると？','「カロースが蓄積」をオンにして、分子が通れるかどうかを比べてみましょう。')
      }
    }
  }
}
window.organelleLessons=window.organelleLessons||{};
const key=['abc765 細胞壁','078876 細胞膜','3287cb 小胞体'];
window.organelleLessons.plasmodesmata={
 factory,structureMode:1,parts:['全体','細胞膜','小胞体','横断面'],oblique:[.23,-.39,-.04],above:.53,
 modes:[
  ['物質の移動','','カロースが蓄積','カロースがたまると、隣の細胞への移動はどう変わるだろう。',[...key,'f58921 小さな分子','bd6aaf カロース']],
  ['内部構造','','','細胞膜と小胞体をそれぞれ指でたどってみよう。隣の細胞に続いているのはどちらだろう。',[...key,'f58921 小さな分子（横断面）']]
 ]
};
})();
