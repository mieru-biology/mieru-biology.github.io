// Smooth ER. One continuous branched lumen and three enlarged views of its membrane.
(() => {
'use strict';
const T=THREE,{sin,cos,sqrt,abs,min,max,PI}=Math;
const V=(...a)=>new T.Vector3(...a),mix=(a,b,u)=>a+(b-a)*u;
function step(t,a,b){const q=min(1,max(0,(t-a)/(b-a)));return q*q*(3-2*q)}
function group(parent,...xyz){const g=new T.Group();parent.add(g);if(xyz.length)g.position.set(...xyz);return g}
const mat=(color,alpha=1)=>new T.MeshStandardMaterial({color,roughness:.43,side:T.DoubleSide,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1});
function put(g,geo,m,x=0,y=0,z=0){const q=new T.Mesh(geo,m.isMaterial?m:mat(m));g.add(q);q.position.set(x,y,z);return q}
function alpha(m,a){if(m.transparent!==(a<1)){m.transparent=a<1;m.depthWrite=a>=1;m.needsUpdate=true}m.opacity=a}
function follow(api,p,k){api.focus(p.x,p.y,p.z,k)}
function buildER(root,api){
 const ball=new T.SphereGeometry(1,22,14);
 function bead(g,m,x,y,z,a,b=a,c=a){const el=put(g,ball,m,x,y,z);el.scale.set(a,b,c);return el}
 function tube(g,m,r,pts){return put(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),20,r,9),m)}
 // A closed isosurface joins three rough cisternae to a reticulum. The cut
 // intersects the thickness of the same shell, leaving the lumen hollow.
 function overview(g){
  const track=[
    [-5.6,.06,0],[-3.9,.05,0],[-2.5,-.02,0],[-1.38,-.49,-.04],[.2,.12,0],
    [1.7,.48,-.04],[2.7,-.26,-.03],[4.2,.04,-.04],[5.4,1.18,0],[6.32,1.81,-.04]
  ];
  const paths=[track,
   [[-4.9,2.04,0],[-3.4,2.05,0],[-2.34,1.74,-.65],[-1.14,2.15,-.83],[.54,2.48,-.2],[1.5,1.86,.06],[1.7,.48,-.04]],
   [[-4.9,-2.04,0],[-3.45,-2.06,0],[-2.02,-1.72,.24],[-.71,-2.19,.51],[.61,-1.94,.26],[1.24,-1.22,-.15],[2.7,-.26,-.03]],
   [[-3.36,2.02,0],[-3.3,1.01,.54],[-2.5,-.02,0]],
   [[-3.56,-2.08,0],[-3.57,-1.19,-.81],[-2.5,-.02,0]],
   [[-2.34,1.74,-.65],[-1.5,1,-.55],[-1.38,-.49,-.04],[-2.02,-1.72,.24]],
   [[.54,2.48,-.2],[.26,1.4,.53],[.2,.12,0],[-.38,-.92,-.55],[-.71,-2.19,.51]],
   [[1.5,1.86,.06],[2.95,2.42,.48],[4.23,1.8,.24],[5.4,1.18,0]],
   [[2.95,2.42,.48],[3.4,1.2,.73],[4.2,.04,-.04],[4.38,-1.23,-.44],[3.18,-2.15,-.91],[1.84,-2.32,-.5],[1.24,-1.22,-.15]],
   [[6.32,1.81,-.04],[6.91,.57,-.42],[6.41,-.78,-.38],[5.11,-1.13,-.7],[4.38,-1.23,-.44]],
   [[3.18,-2.15,-.91],[4.41,-2.55,-.25],[5.8,-2.48,.41],[6.41,-.78,-.38]],
   [[2.7,-.26,-.03],[2.56,-1.25,.36],[3.18,-2.15,-.91]]
  ].map(a=>new T.CatmullRomCurve3(a.map(p=>V(...p))));
  const nx=154,ny=76,nz=43,sl=nx*ny,h=.102,ox=7.8,oy=3.8,oz=2.1;
  const dist=new Float32Array(sl*nz).fill(2);
  for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=1;x<52;x++){
   const a=(x*h-ox+5.1)/2.03,b=(z*h-oz)/1.35,Y=y*h-oy;
   const dy=Y-2.04*max(-1,min(1,Math.round(Y/2.04)))-.09*sin(a*3+b);
   dist[x+y*nx+z*sl]=.28*(sqrt(a**4+b**4+(dy/.28)**2)-1);
  }
  for(const [j,path] of paths.entries()){
   const pts=path.getPoints(Math.ceil(path.getLength()/.066));
   pts.forEach(({x,y,z},i)=>{
    const X=(x+ox)/h,Y=(y+oy)/h,Z=(min(z,.07)+oz)/h,r=.313+.037*sin(i*.13+j*.7);
    for(let a=Math.round(X)-5;a<=X+5;a++)for(let b=Math.round(Y)-5;b<=Y+5;b++)for(let d=Math.round(Z)-5;d<=Z+5;d++){
     const n=a+b*nx+d*sl,len=h*sqrt((a-X)**2+(b-Y)**2+(d-Z)**2)-r;
     const blend=max(0,.059-abs(len-dist[n]));
     dist[n]=min(len,dist[n])-blend*blend/.236;
    }
   });
  }
  function surface(cut){
   const field=new Float32Array(dist.length);
   for(let n=0;n<dist.length;n++){
    const d=dist[n];
    field[n]=cut?max(d,-.135-d,Math.floor(n/sl)*h-oz-.045):d;
   }
   const ids=new Int32Array(field.length).fill(-1),pos=[],idx=[],inc=[1,nx,sl],corners=[0,1,nx,nx+1,sl,sl+1,sl+nx,sl+nx+1],colors=[];
   const outer=new T.Color(0x429acc),inner=new T.Color(0x23659e),edge=new T.Color(0x9fe7f3);
   for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
    const n=x+y*nx+z*sl,inside=field[n]<0;
    let bits=0;
    for(let j=0;j<8;j++)if(field[n+corners[j]]<0)bits|=1<<j;
    if(bits===0||bits===255)continue;
    let count=0,avg=[0,0,0],d=0;
    for(let i=0;i<8;i++)for(let k=0;k<3;k++){
     if(i&(1<<k))continue;
     const a=n+corners[i],b=a+inc[k];
     if((field[a]<0)===(field[b]<0))continue;
     const u=field[a]/(field[a]-field[b]);
     for(let j=0;j<3;j++)avg[j]+=(i>>j)&1;
     avg[k]+=u;d+=mix(dist[a],dist[b],u);count++;
    }
    const id=ids[n]=pos.length/3,Z=(z+avg[2]/count)*h-oz;
    pos.push((x+avg[0]/count)*h-ox,(y+avg[1]/count)*h-oy,Z);
    const c=cut&&Z>.014?edge:d/count<-.073?inner:outer;
    colors.push(c.r,c.g,c.b);
    for(let k=0;k<3;k++)if(inside!==(field[n+inc[k]]<0)){
     const a=inc[(k+1)%3],b=inc[(k+2)%3],l=ids[n-a],r=ids[n-b],q=ids[n-a-b];
     if(min(l,r,q)>=0)idx.push(...(inside?[id,l,q,id,q,r]:[id,q,l,id,r,q]));
    }
   }
   // Smooth the discretized surface without closing the necks of the tubules.
   const acc=new Float32Array(pos.length),count=new Uint16Array(pos.length/3);
   for(let pass=0;pass<2;pass++){
    acc.fill(0);count.fill(0);
    for(let i=0;i<idx.length;i+=3){
     for(let j=0;j<3;j++){
      const a=idx[i+j],b=idx[i+(j+1)%3];
      count[a]++;
      for(let k=0;k<3;k++)acc[3*a+k]+=pos[3*b+k];
     }
    }
    for(let a=0;a<count.length;a++)if(count[a]){
     for(let k=0;k<3;k++)pos[3*a+k]=mix(pos[3*a+k],acc[3*a+k]/count[a],.44);
    }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   geo.setIndex(idx);geo.computeVertexNormals();
   const m=mat(0xffffff);m.vertexColors=true;
   return put(g,geo,m);
  }
  const section=surface(true),whole=surface(false);
  function cluster(){
   const q=new T.InstancedMesh(new T.SphereGeometry(1,12,9),mat(0xffffff),220);q.count=0;g.add(q);
   return q;
  }
  const far=cluster(),near=cluster();
  // Two small lobes mark the subunits on the cytosolic face of the sheets.
  const ribo=new T.Color(0x7350a3),small=new T.Color(0xa080ce),m=new T.Matrix4();
  for(let i=-1;i<=1;i++)for(const sign of [-1,1])for(let k=0;k<6;k++)for(let j=0;j<3;j++){
   const x=-6.55+k*.48+.08*cos(j*4+i+k),z=-.83+j*.72+.09*sin(i+k*j);
   const a=(x+5.1)/2.03,b=z/1.35;
   const y=2.04*i+.09*sin(a*3+b)+sign*(.28*sqrt(max(0,1-a**4-b**4))+.087);
   const p=z>0?near:far;
   p.setMatrixAt(p.count,m.makeScale(.126,.106,.117).setPosition(x,y,z));p.setColorAt(p.count++,ribo);
   p.setMatrixAt(p.count,m.makeScale(.091,.073,.092).setPosition(x+.03,y+sign*.108,z));p.setColorAt(p.count++,small);
  }
  // Four untimed inspections of the same continuous shell. The central
  // branch shows how a flat, ribosome-covered sheet narrows into a tube.
  function inspect(o){
   const front=1-2*(o.rotation.x**2+o.rotation.y**2);
   const open=o.transparent||o.cut&&front>.55;
   const membrane='#166091',lumen='#1b527e',violet='#623593';
   const tag=(text,p,slot,c=membrane)=>{
    if(o.names&&(o.transparent||front>.43))api.label(text,...p,slot,c)
   };
   if(o.section===1){
    api.fit(2.9,0,0,9.31,6.92);
    tag('管の分岐',[1.5,1.86,.06],'t25');
    tag('小胞体膜',[5.4,1.47,.03],'t81');
    tag('細胞質基質',[3.46,-1.04,-.15],'b49','#395a50');
    if(open)tag('管の内腔',[6.21,-1.91,.03],'b86',lumen);
    api.status('枝分かれする管','滑面小胞体では、細い管が枝分かれし、再び合流して網目をつくります。網目のすき間は細胞質基質です。');
   }else if(o.section===2){
    api.fit(1.24,.08,0,4.84,3.07);
    tag('小胞体膜',[1.01,.68,.035],'t51');
    if(open){
     tag('内腔',[.2,.12,0],'b17',lumen);
     tag('内腔',[2.7,-.26,-.03],'b84',lumen)
    }
    api.status('管の内側の空間',o.cut||o.transparent?'小胞体膜に囲まれた空間が内腔です。管が枝分かれするところでも、内腔は途切れずに続きます。':'「手前の膜を開く」をオンにして、膜の内側にある空間をたどってみましょう。');
   }else if(o.section===3){
    api.fit(-3.37,.05,0,6.13,4.05);
    tag('リボソーム',[-4.66,.43,-.16],'t21',violet);
    tag('滑面小胞体',[-1.3,-.24,.02],'t82');
    tag('粗面小胞体',[-5.32,-.26,.01],'b18');
    if(open)tag('ひと続きの内腔',[-3.1,.03,0],'b67',lumen);
    api.status('粗面小胞体から滑面小胞体へ','リボソームが付く平たい袋から、ほとんど付かない細い管へ。膜も内腔もつながっています。');
   }else{
    api.fit(0,0,0,15.6,7.11);
    tag('リボソーム',[-5.12,2.39,-.18],'t17',violet);
    tag('滑面小胞体',[4.23,1.8,.065],'t77');
    tag('粗面小胞体',[-5.37,-2.08,.02],'b16');
    if(open)tag('内腔',[2.7,-.26,-.03],'b69',lumen);
    tag('小胞体膜',[5.8,-2.72,.035],'b89');
    api.status('滑面小胞体の内部構造','網目状の管が滑面小胞体です。平たい袋の形をした粗面小胞体と、リボソームの有無を見比べましょう。');
   }
  }
  const tracer=bead(g,0xff9610,0,0,0,.148);
  tracer.material.emissive.set(0x7d3300);
  return (t,o)=>{
   section.visible=o.cut;whole.visible=near.visible=!o.cut;
   alpha(section.material,o.transparent?.38:1);alpha(whole.material,o.transparent?.22:1);
   if(o.mode===4){tracer.visible=false;inspect(o);return}
   const p=paths[0].getPointAt(step(t,1,28));tracer.position.copy(p);
   tracer.visible=o.cut||o.transparent;
   if(o.follow)follow(api,p,2);
   api.label('リボソーム',-5.08,2.47,-.1,'t16','#624899');
   api.label('滑面小胞体',3.44,1.22,.05,'t74','#146794');
   api.label('粗面小胞体',-5.4,-2.11,.02,'b16','#146794');
   if(tracer.visible)api.label('内腔の目印',p.x,p.y,p.z,'b67','#9b5409');
   if(!o.cut&&!o.transparent)api.status('表面を比べる','左の平たい袋にはリボソームが並び、右の管にはほとんど付いていません。断面を開くと内腔が見えます。');
   else if(t<8)api.status('粗面小胞体から滑面小胞体へ','オレンジ色の目印を追いましょう。リボソームの付いた平たい袋から、細い管へと内側が続きます。');
   else api.status('つながった管の内側','管が枝分かれして網目をつくります。目印は空間のつながりを示すもので、物質の輸送方向を示すものではありません。');
  };
 }
 // A cylindrical membrane segment. The two rows of heads face the cytosol
 // and the lumen respectively. Openings align with the embedded proteins.
 function membrane(g,holes){
  const rear=group(g),front=group(g),head=mat(0x429dc9),tail=mat(0x87c6d7),base=mat(0x91c9d9),surf=mat(0x3496c5);
  function half(parent,dir){
   const n=23,cols=46,geometry=new T.CylinderGeometry(1.66,1.66,13.8,64,1,true,dir<0?PI/2:-PI/2,PI);
   const skin=put(parent,geometry,base,0,-1.85,0);skin.rotation.z=PI/2;
   const pool=(geo,m,num)=>{const q=new T.InstancedMesh(geo,m,num);parent.add(q);q.count=0;return q};
   const heads=pool(new T.SphereGeometry(1,10,7),head,n*cols*2);
   const tails=pool(new T.CylinderGeometry(.029,.026,1,6,1,true),tail,4*cols*5);
   const obj=new T.Object3D();
   for(let i=0;i<cols;i++){
    const x=(i-(cols-1)/2)*.3;
    for(let j=0;j<23;j++){
     const a=(j+.5)*PI/23*dir,cy=cos(a),sz=sin(a);
     if(j<3&&holes.some(([p,r])=>abs(x-p)<r))continue;
     for(let k of [1,-1]){
      const r=1.66+k*.307;
      obj.position.set(x,-1.85+r*cy,r*sz);obj.rotation.set(a,0,0);obj.scale.set(.133,.112,k===1?.133:.106);
      obj.updateMatrix();heads.setMatrixAt(heads.count++,obj.matrix);
      if(j<2||j>21)for(let h of [-1,1]){
       obj.position.set(x+h*.054,-1.85+(1.66+k*.15)*cy,(1.66+k*.15)*sz);
       obj.rotation.set(a,0,k*h*.09);obj.scale.set(1,.301,1);
       obj.updateMatrix();tails.setMatrixAt(tails.count++,obj.matrix);
      }
     }
    }
   }
   // Inner face seen across the cut.
   const inn=put(parent,new T.CylinderGeometry(1.26,1.26,13.8,64,1,true,dir<0?PI/2:-PI/2,PI),surf,0,-1.85,0);
   inn.rotation.z=PI/2;
  }
  half(rear,-1);half(front,1);
  return o=>{
   api.fit(0,-.26,0,15.4,7.65);
   front.visible=!o.cut;
   for(const m of [head,tail,base,surf])alpha(m,o.transparent?.18:1);
  };
 }
 function protein(g,x,y,m,r,h){
  const p=group(g,x,y,0);
  bead(p,m,0,-.08,-.08,r*.8,h,.43);
  for(let i=0;i<6;i++){
   const a=i*PI/3+.2;
   const q=bead(p,m,r*.57*cos(a),sin(i*4)*h*.28,r*.55*sin(a),r*(.41+.07*sin(i*4)),h*(.69+.17*cos(i)),r*.45);
   q.rotation.z=-.17*cos(a);
  }
  return p;
 }
 const orange=mat(0xff930e),purple=mat(0x7651b4),berry=mat(0xc63566),mint=mat(0x0e9783),gold=mat(0xf9b540);
 function lipid(g){
  const shell=membrane(g,[[-3,.68],[2,.55]]);
  protein(g,-3,.32,purple,.79,.93);
  for(const s of [-1,1])protein(g,2+s*.42,-.17,mint,.34,.78);
  const phospho=group(g),h=bead(phospho,orange,0,0,0,.225);
  for(let i of [-1,1])tube(phospho,gold,.064,[[i*.09,-.1,0],[i*.115,-.3,0],[i*.09,-.4,.02],[i*.125,-.59,0]]);
  const donor=group(g);
  bead(donor,orange,0,0,0,.22);
  bead(donor,0xffcc54,-.17,.08,.02,.13);bead(donor,0xdee196,.16,.07,.05,.13);
  return (t,o)=>{
   shell(o);
   const arrive=step(t,1,8),insert=step(t,9,12),drift=step(t,12,18),flip=step(t,18,22),exit=step(t,22,28);
   const x=-2.53+.53*insert+4*drift+2.75*exit;
   const y=.63-.45*insert-.76*flip;
   phospho.position.set(x,y,.48-.42*insert+.21*sin(PI*flip));
   phospho.rotation.z=PI*flip;
   donor.position.set(-5.68+3.15*arrive,2.35-1.72*arrive+.37*sin(PI*arrive),.48+.15*sin(t*1.5)*(1-arrive));
   donor.rotation.z=t*.46;donor.visible=t<8;h.visible=t>=8;
   const p=t<8?donor.position:phospho.position;
   if(o.follow)follow(api,p,1.85);
   api.label('合成酵素',-3.2,.96,.15,t<8?'b23':'t18','#5d3491');
   api.label('スクランブラーゼ',2.38,.27,.1,'t80','#006858');
   api.label(t<8?'親水性部分の材料':'リン脂質',p.x,p.y,p.z,t<8?'t24':'b48','#a94d00');
   if(t<8)api.status('膜の細胞質側で合成','小胞体膜にある酵素が、膜に埋まった脂質に親水性の部分を付けます。オレンジ色の材料を追ってみましょう。');
   else if(t<18)api.status('リン脂質が膜に加わる','丸い親水性の頭部を細胞質側に向け、疎水性の尾部を膜の内側に入れたまま、膜に沿って移動します。');
   else api.status('膜の反対側にも分配','スクランブラーゼはリン脂質が膜の両側を行き来するのを助けます。ここでは内腔側に移る一分子を追います。');
  };
 }
 function metabolism(g){
  const shell=membrane(g,[[-.65,.46]]);
  const cyp=group(g,-.65,.03,0);
  bead(cyp,purple,0,-.08,0,.26,.56,.28);
  bead(cyp,purple,0,.88,-.22,1.1,1.04,.73);
  for(let i=0;i<8;i++){
   const a=PI*2*i/8;
   bead(cyp,purple,.83*cos(a),1+.69*sin(a),.13+.07*sin(4*a),.46,.44,.53);
  }
  const heme=put(cyp,new T.CylinderGeometry(.55,.55,.1,8),0x913052,0,.81,.64);
  heme.rotation.x=.14;
  const substrate=group(g);
  for(let i=0;i<6;i++){
   const a=PI*2*i/6;
   bead(substrate,orange,.31*cos(a),.31*sin(a),0,.19);
  }
  bead(substrate,gold,-.49,-.18,.08,.21);
  const oh=group(substrate,.58,0,0);
  bead(oh,0xda3347,0,0,0,.18);bead(oh,0xffffff,.17,.12,0,.114);
  const water=group(g);
  for(let i=0;i<6;i++){
   const a=i*PI/3;
   const q=group(water,.88*cos(a),.87*sin(a),.26*sin(a*2));q.rotation.z=a;
   bead(q,0x439ad9,0,0,0,.116);
   for(let s of [-1,1])bead(q,0x9fd7f3,.077,s*.11,0,.076);
  }
  return (t,o)=>{
   shell(o);
   const bind=step(t,2,10),leave=step(t,17,26),u=bind-leave;
   const move=o.blocked?step(t,0,29):0;
   const p=substrate.position;
   if(o.blocked)p.set(-5.28+10.56*move,2.65+.26*sin(.9*t),.67+.18*cos(.8*t));
   else p.set(-5.28+4.63*bind+5.28*leave,2.19-.99*u+.27*sin(t)* (1-u),.52+.46*u);
   substrate.rotation.set(.22*sin(.8*t),.45*cos(.47*t),.38*sin(.65*t)*(1-u));
   oh.visible=!o.blocked&&t>=13;
   oh.scale.setScalar(max(.001,step(t,13,14)));
   water.visible=!o.blocked&&t>=22;
   water.scale.setScalar(max(.001,step(t,22,25)));water.position.copy(p);water.rotation.z=.32*t;
   if(o.follow)follow(api,p,1.82);
   api.label('薬物代謝酵素',-1.07,.93,.33,'b31','#5d3491');
   api.label(oh.visible?'代謝産物':'脂溶性の薬物',p.x,p.y,p.z,p.x>1?'t56':'t25','#9d4a05');
   if(oh.visible)api.label('水酸基（−OH）',p.x+.58,p.y,p.z+.08,p.x>1?'t85':'t60','#ac193b');
   api.label('小胞体の内腔',3,-1.87,0,'b78','#155a82');
   if(o.blocked)api.status('この酵素が働かない場合','この経路では薬物が変化しません。実際の薬物代謝にはほかの酵素や反応も関わります。');
   else if(t<10)api.status('肝細胞の滑面小胞体','膜の細胞質側で、薬物が酵素の一種であるシトクロムP450に近づきます。');
   else if(t<17)api.status('酵素が薬物を酸化する','薬物に水酸基（−OH）が付く反応の一例です。酸素や電子を渡す過程は省略しています。');
   else api.status('水に溶けやすい物質へ','この例では水酸基が付き、水になじみやすくなります。代謝の結果が必ずしも無毒化になるとは限りません。');
  };
 }
 function calcium(g){
  const shell=membrane(g,[[-2.42,.78],[2.46,.67]]);
  const gates=[-1,1].map(s=>protein(g,-2.42+s*.43,-.16,mint,.34,.92));
  const pumps=[-1,1].map(s=>protein(g,2.46+s*.4,-.19,purple,.34,.79));
  const arm=group(g,2.85,.28,-.06);
  bead(arm,purple,.18,.46,0,.53,.54,.49);
  bead(arm,purple,.66,.63,-.08,.35,.36,.44);
  const energy=group(g);
  for(let i=0;i<3;i++)bead(energy,gold,i*.21,0,0,.126);
  const ca=mat(0xec3567);ca.emissive.set(0x4e001b);
  const ions=Array.from({length:38},(_,i)=>bead(g,ca,0,0,0,i===0?.186:.122));
  const marker=put(g,new T.TorusGeometry(.265,.033,10,32),0xffad1b);
  return (t,o)=>{
   shell(o);
   const open=step(t,3,4)-step(t,11,12),pump=o.blocked?0:step(t,14,15)-step(t,26,27);
   gates.forEach((q,j)=>{
    q.position.x=-2.42+(j?1:-1)*(.27+.29*open);q.rotation.z=(j?-1:1)*open*.17;
    pumps[j].rotation.z=(j?-1:1)*pump*.23*sin(4.1*t);
   });
   arm.rotation.z=pump*(.43+.42*sin(t*4.1));
   energy.visible=!!pump;
   const phase=t/1.48%1;
   energy.position.set(4.7-1.38*phase,1.91-.88*phase,.3);
   energy.scale.setScalar(max(.001,sin(PI*phase)));
   for(const [i,ion] of ions.entries()){
    const w=t*.99+i*7.82,X=-6.1+(i*4.52%12.2)+.14*sin(2*w);
    const Y=-1.98+.84*sin(7.7*i)+.12*cos(1.71*w),Z=.19*sin(w);
    const p=ion.position;
    p.set(X,Y,Z);
    if(i>=20)continue;
    const start=4+(i*7%20)*.30,end=15+(i*9%20)*.49;
    const a=step(t,start-2.5,start),b=step(t,start,start+.88),c=step(t,start+.88,start+3.18);
    const d=o.blocked?0:step(t,end-1.96,end),e=o.blocked?0:step(t,end,end+1.06),f=o.blocked?0:step(t,end+1.06,end+3.81);
    const freeX=-5.86+(i*5.98%11.8)+.28*Math.sin(w),freeY=1.58+.87*cos(7.8*i)+.35*sin(1.4*w);
    p.x=mix(mix(mix(mix(X,-2.42,a),freeX,c),2.46,d),X,f);
    p.y=mix(mix(mix(mix(mix(mix(Y,-1.02,a),.62,b),freeY,c),.75,d),-1.14,e),Y,f);
    p.z=Z+.26*(a-f);
   }
   const p=ions[0].position;
   marker.position.copy(p);marker.position.z+=.09;
   if(o.follow)follow(api,p,1.71);
   api.label('Ca²⁺チャネル',-2.92,.28,0,'t21','#046a5a');
   api.label('Ca²⁺ポンプ',2.75,.74,0,'t77','#593887');
   api.label('Ca²⁺',p.x,p.y,p.z,'b28','#a21547');
   api.label('筋小胞体の内腔',3.22,-2.17,-.5,'b74','#155a82');
   if(t<3)api.status('筋小胞体にCa²⁺を蓄える','筋細胞では滑面小胞体が発達しています。黄色い輪の付いたカルシウムイオンに注目しましょう。');
   else if(t<12)api.status('刺激に応じてCa²⁺を放出','チャネルが開き、Ca²⁺が内腔から細胞質側へ出ます。細胞質のCa²⁺濃度の上昇が筋収縮の引き金になります。');
   else if(o.blocked)api.status('ポンプを止めた場合','チャネルが閉じてもCa²⁺が筋小胞体へ十分に戻らず、細胞質のCa²⁺濃度が高いままになります。');
   else if(t<27)api.status('ATPを使ってCa²⁺を回収','チャネルが閉じたあと、ポンプによる取り込みに注目してみましょう。ATPのエネルギーを使い、Ca²⁺を濃度勾配に逆らって戻します。');
   else api.status('細胞質のCa²⁺濃度が下がる','筋小胞体に再びCa²⁺が蓄えられ、筋肉が弛緩します。ポンプを止めた場合と比べましょう。');
  };
 }
 const modes=[overview,lipid,metabolism,calcium].map(create=>({create}));
 let previous=-1;
 return (t,o)=>{
  const index=o.mode===4?0:o.mode,mode=modes[index];
  if(!mode.draw){mode.group=group(root);mode.draw=mode.create(mode.group)}
  if(previous!==index){
   if(previous>=0)modes[previous].group.visible=false;
   mode.group.visible=true;previous=index;
  }
  mode.draw(t,o);
 };
}
window.organelleLessons=window.organelleLessons||{};
window.organelleLessons['smooth-er']={factory:buildER,modes:[
 ['管のつながり','内腔の目印を追う','','リボソームが付いている部分と付いていない部分で、膜の形はどのように違う？',
 ['459acb 小胞体膜','7350a3 リボソーム','ff9610 内腔をたどる目印']],
 ['脂質の合成','リン脂質を追う','','新しいリン脂質は膜のどちら側にでき、どのように反対側へ移るだろう？',
 ['7651b4 リン脂質の合成酵素','ff930e 新しいリン脂質','0e9783 スクランブラーゼ','429dc9 膜をつくるリン脂質']],
 ['薬物の代謝','薬物を追う','酵素の働きを抑える','酵素から離れる前と後で、薬物のどの部分が変わっただろう？',
 ['ff930e 薬物','7651b4 シトクロムP450','da3347 水酸基の酸素','439ad9 水分子']],
 ['Ca²⁺の出入り','Ca²⁺を追う','ポンプを止める','チャネルとポンプで、Ca²⁺が通る向きにどんな違いがある？　ATPを使うのはどちら？',
 ['ec3567 カルシウムイオン','0e9783 放出チャネル','7651b4 Ca²⁺ポンプ','f9b540 ATP利用の目印']]
]};
})();
