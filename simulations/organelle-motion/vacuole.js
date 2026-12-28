// Pigmented epidermal cell of red onion. One cell, three nested boundaries.
// The vacuole and protoplast change volume; the wall keeps its dimensions.
window.makeVacuole=function(parent,api){
 'use strict';
 const T=THREE,{sin,cos,PI,pow,abs,min,max}=Math,tau=2*PI;
 function add(g,obj,x=0,y=0,z=0){g.add(obj);obj.position.set(x,y,z);return obj}
 const group=(g,...p)=>add(g,new T.Group(),...p);
 const cell=group(parent),protoplast=group(cell),sap=group(protoplast,.33,0,0);
 const solid=new T.SphereGeometry(1,18,12), mats=new Map();
 const mat=(c,opt={})=>new T.MeshStandardMaterial({color:c,roughness:.45,side:T.DoubleSide,...opt});
 function ball(g,c,x,y,z,r,h=r,d=r){
   if(!mats.has(c))mats.set(c,mat(c));
   const b=add(g,new T.Mesh(solid,mats.get(c)),x,y,z);
   b.scale.set(r,h,d);return b
 }
 const sp=(x,p)=>Math.sign(x)*pow(abs(x),p);
 const wall=0x88ad47,green=0x0e927d,purple=0x803fb7,berry=0xc82b7a,water=0x158ddd;
 // Cast rays from the centre to a softly rounded rectangular cell. The
 // indentation on the left leaves a pocket of cytoplasm around the nucleus.
 function boundary(g,a,b,d,w,shell,inner,edge,kind){
   const vac=g===sap||kind==='large',outer=g===cell||kind==='wall',small=kind==='small';
   const N=small?32:kind?88:120,M=small?9:kind?15:19;
   const contour=(u,l=1,ext=0)=>{
     const x=cos(u),y=sin(u),p=small?2.18:vac?4.0:6;
     const k=1/pow(pow(abs(x),p)+pow(abs(y),p),1/p);
     const r=(vac?1+.016*sin(4*u)+.011*cos(7*u):1)*l*k;
     const yy=(b+ext)*r*y;
     return [(a+ext)*r*x+(vac&&x<0 ? .52*l*x*x*Math.exp(-((yy-.42)**2)/.54) : 0),yy]
   };
   function surface(front){
     const pos=[],rgb=[],ix=[];
     for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
       const u=tau*i/N,f=j/M,t=f*PI/2,l=sp(cos(t),.53);
       const [x,y]=contour(u,l);
       const z=(front?1:-1)*d*sp(sin(t),.53);
       const q=new T.Color(front?shell:inner);
       if(!front)q.lerp(new T.Color(shell),.47*(1-f)**4);
       q.multiplyScalar(.97+l*(.038*sin(u*5+f)+.023*cos(u*9-2*f)));
       pos.push(x,y,z);rgb.push(q.r,q.g,q.b);
       if(j<M&&i<N){
         const h=j*(N+1)+i;
         ix.push(h,h+1,h+N+1,h+1,h+N+2,h+N+1)
       }
     }
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
     geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
     geo.setIndex(ix);geo.computeVertexNormals();
     const o=add(g,new T.Mesh(geo,mat(0xffffff,{vertexColors:true})));
     o.renderOrder=(outer?3:vac?1:2)*(front?1:-1);
     return o
   }
   const back=surface(false),front=surface(true),rim=group(g);
   function ring(ext,r,col){
     const pts=Array.from({length:N},(_,i)=>new T.Vector3(...contour(tau*i/N,1,ext),0));
     const path=new T.CatmullRomCurve3(pts,true);
     add(rim,new T.Mesh(new T.TubeGeometry(path,small?48:180,r,8,true),mat(col)));
     return path
   }
   const line=ring(0,w,shell);
   if(outer){
     ring(-w*.64,w*.29,0xb7ce75);
     ring(w*.67,w*.31,0xa0bd50)
   }else{
     // A row of lipid heads on each face of the single membrane.
     const n=small?24:vac?196:232;
     const heads=add(rim,new T.InstancedMesh(new T.SphereGeometry(1,7,5),mat(edge),2*n));
     const transform=new T.Matrix4();
     for(let i=0;i<n;i++){
       const p=line.getPointAt(i/n),t=line.getTangentAt(i/n);
       for(let j=0;j<2;j++){
         const r=(j?1:-1)*w*.86;
         transform.makeScale(.042,.042,.042).setPosition(p.x+t.y*r,p.y-t.x*r,.023);
         heads.setMatrixAt(2*i+j,transform)
       }
     }
   }
   return o=>{
     front.visible=!o.cut;rim.visible=o.cut||o.transparent;
     for(const obj of [front,back]){
       const m=obj.material;
       if(m.transparent!==o.transparent){
         m.transparent=o.transparent;m.depthWrite=!o.transparent;m.needsUpdate=true;
       }
       m.opacity=o.transparent?(obj===front?.12:.46):1
     }
   }
 }
 const borders=[
   boundary(cell,4.54,2.90,2.24,.161,wall,0xd9e99e),
   boundary(protoplast,4.24,2.60,1.95,.058,green,0xffebb2,0x098977),
   boundary(sap,3.56,2.14,1.57,.071,purple,0xf7afd4,0x7d42b2)
 ];
 const nucleus=group(protoplast,-3.52,.42,-.28);
 ball(nucleus,0x9897dd,0,0,0,.48,.68,.45).rotation.z=-.15;
 ball(nucleus,0x605ba8,.12,.14,.38,.16);
 for(const [x,y,angle] of [[-3.68,-.87,-1.39],[-2.36,2.25,.12],[1.87,-2.32,.12],[3.97,1.39,1.32],[-3.55,1.65,.88]]){
   const m=group(protoplast,x,y,-.21);m.rotation.z=angle;
   ball(m,0xe69139,0,0,0,.228,.117,.104);
   for(let j=-1;j<=1;j++)ball(m,0xffce66,j*.09,0,.086,.025,.074,.028).rotation.z=j*.28
 }
 // The particles are selected solutes, not the membrane or a solid store.
 const solutes=group(sap);
 const pigment=[[-1.26,.44,-.45],[.54,1.29,-.42],[1.67,-.71,-.47],[-.08,-.97,-.53],[-2.1,-.95,-.18],[2.8,.51,-.57]];
 for(const [x,y,z] of pigment){
   const dot=group(solutes,x,y,z);
   ball(dot,berry,0,0,0,.111);
   ball(dot,0xe34a82,.082,.064,.032,.076);
   ball(dot,0x9d1963,-.079,-.065,.014,.068)
 }
 for(const [x,y,z] of [[-.01,.32,-.52],[1.03,-.49,-.25],[-2.17,1.07,-.34],[2.41,-.13,-.47],[-.88,-1.37,-.26],[.07,1.42,-.66]]){
   ball(solutes,0xf49d14,x,y,z,.094)
 }
 for(const [x,y,z] of [[.51,-.87,-.64],[-.33,.91,-.27],[1.65,.55,-.64],[-1.86,-.34,-.25],[-.65,-.23,-.92],[2.73,-.54,-.22]]){
   ball(solutes,water,x,y,z,.085)
 }
 const moving=group(cell);
 const drops=Array.from({length:36},()=>ball(moving,water,0,0,0,.088));
 const C={wall:'#577b18',mem:'#046b61',vac:'#6d328c',sap:'#ab1757',water:'#065da5',sugar:'#935308',nucleus:'#52559e',cyt:'#87630f'};
 const label=(name,x,y,z,slot,key)=>api.label(name,x,y,z,slot,C[key]);
 function anatomy(o,inside){
   const s=o.section;
   if(!inside){
     api.fit(0,0,0,10.55,6.77);
     label('細胞壁',1.16,2.89,.12,'t65','wall');
     api.status('細胞の外側','細胞壁が細胞を包んでいます。手前を開くか透過させると、細胞膜と液胞膜の位置を比べられます。');
   }else if(s===1){
     api.fit(2.47,-1.83,0,4.7,3.25);
     label('細胞液',1.14,-1.37,-.56,'t20','sap');
     label('液胞膜',2.59,-2.03,0,'t64','vac');
     label('細胞膜',2.95,-2.55,0,'b56','mem');
     label('細胞壁',3.76,-2.73,0,'b84','wall');
     api.status('液胞膜と細胞膜','紫色の液胞膜が細胞液を包み、その外に細胞質があります。緑色の細胞膜は細胞質の外側にあり、さらに外側に細胞壁があります。')
   }else if(s===2){
     api.fit(.32,0,-.32,5.32,3.96);
     label('アントシアニン',-.93,.44,-.45,'t26','sap');
     label('糖などの溶質',.32,.32,-.52,'t87','sugar');
     label('水',.84,-.87,-.64,'b64','water');
     api.status('細胞液に溶けているもの','液胞の中の液体を細胞液といいます。糖やイオンなどが溶けています。紫タマネギの赤紫色は、細胞液に溶けたアントシアニンの色です。')
   }else if(s===3){
     api.fit(-3.15,.32,0,4.26,3.71);
     label('細胞膜',-4.24,1.21,0,'t20','mem');
     label('核',-3.58,.17,.07,'t49','nucleus');
     label('液胞膜',-2.75,.73,0,'t81','vac');
     label('細胞壁',-4.54,-.61,0,'b16','wall');
     label('細胞質基質',-3.66,-.43,-.2,'b62','cyt');
     api.status('細胞の周辺にある核','成熟した植物細胞では、大きな液胞が中央を占めることがよくあります。この細胞では、核が細胞の端に寄っています。')
   }else{
     api.fit(0,0,0,10.43,6.78);
     label('核',-3.58,.17,.07,'t14','nucleus');
     label('液胞膜',-.35,2.12,0,'t47','vac');
     label('細胞壁',3.15,2.84,0,'t84','wall');
     label('細胞質基質',-3.48,-1.42,-.44,'b18','cyt');
     label('細胞液',.61,-.31,-.91,'b52','sap');
     label('細胞膜',3.1,-2.52,0,'b86','mem');
     api.status('紫タマネギの表皮細胞','中央の赤紫色の部分が液胞です。液胞膜に囲まれた内部は細胞液で満たされ、核や細胞質基質は細胞の周辺に見えます。')
   }
 }
 // Two representative cells from the same root tissue, at a shared scale.
 // Keep the pair separated on screen while rotating both local frames.
 function development(){
   const young=group(parent),mature=group(parent);
   const edges=[];
   for(const [g,a,b,d] of [[young,2.37,1.98,1.65],[mature,3,3.65,2.19]]){
     edges.push(boundary(g,a,b,d,.14,wall,0xd9e99e,null,'wall'));
     edges.push(boundary(g,a-.265,b-.265,d-.26,.055,green,0xffebb2,0x098977,'plasma'));
   }
   const y=group(young),m=group(mature);
   for(const [g,x,yy] of [[y,-.08,.11],[m,-2.14,.42]]){
     ball(g,0x9897dd,x,yy,-.24,g===y?.59:.48,.59,.42);
     ball(g,0x605ba8,x+.12,yy+.12,.11,.16)
   }
   for(const [g,x,yy,r] of [[y,-1.16,.15,.69],[y,1.18,.06,-1.2],[y,.35,-1.34,-.47],
       [m,-2.48,-1.35,1.19],[m,2.48,1.8,-1.38],[m,-.72,3.09,.13],[m,.88,-3.09,.14]]){
     const o=group(g,x,yy,-.17);o.rotation.z=r;
     ball(o,0xe69139,0,0,0,.215,.106,.1);
     for(let i=-1;i<2;i++)ball(o,0xffce66,.08*i,0,.085,.02,.066,.025)
   }
   // Small profiles visible in a cut section can connect behind it.
   const profiles=[[-1.15,.96,.57,.32,.21],[.31,1.06,.43,.32,-.36],[1.36,.87,.34,.42,-.42],
      [1.19,-.81,.58,.42,.27],[-.61,-1.02,.54,.35,-.25],[-1.49,-.59,.31,.4,.21]];
   const path=profiles.map(([x,yy,a,b,tilt])=>{
     const ves=group(y,x,yy,0);ves.rotation.z=tilt;
     edges.push(boundary(ves,a,b,.42,.047,purple,0xf7afd4,0x7d42b2,'small'));
     return new T.Vector3(x,yy,-.489)
   });
   add(y,new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path,true),90,.069,8,true),mat(0x9956b6)));
   edges.push(boundary(group(m,.18,0,0),2.23,2.92,1.63,.072,purple,0xf7afd4,0x7d42b2,'large'));
   function rowSpan(a,b,d,u,v,w){
     return pow(pow(abs(u*a),1.2)+pow(abs(v*b),1.2)+pow(abs(w*d),1.2),1/1.2)
   }
   const show=o=>{
     young.visible=mature.visible=true;
     const inv=o.rotation.clone().invert(),e=new T.Matrix4().makeRotationFromQuaternion(o.rotation).elements;
     const left=rowSpan(2.37,1.98,1.65,e[0],e[4],e[8]),right=rowSpan(3,3.65,2.19,e[0],e[4],e[8]);
     const high=rowSpan(3,3.65,2.19,e[1],e[5],e[9]);
     young.position.set(-right-.54,0,0).applyQuaternion(inv);
     mature.position.set(left+.54,0,0).applyQuaternion(inv);
     api.fit(0,0,0,2*(left+right)+2.55,high*2+1.08);
     for(const render of edges)render(o);
     const inside=o.transparent||o.cut&&e[10]>.23;
     const tag=(g,text,x,yy,z,slot,col)=>label(text,g.position.x+x,g.position.y+yy,g.position.z+z,slot,col);
     tag(young,'若い細胞',-.24,1.98,0,'t23','wall');
     tag(mature,'成熟した細胞',.12,3.65,0,'t73','wall');
     if(inside){
       tag(young,'小さな液胞',-.61,-1.02,-.24,'b22','sap');
       tag(mature,'大きな液胞',.4,-1.35,-.54,'b73','sap')
     }
     api.status('細胞の成長と液胞の大きさ',inside?
      '根の細胞を同じ倍率で比べた例です。若い細胞でいくつかに分かれて見える小さな液胞は、細い管でつながっていることがあります。成熟した細胞では、大きな液胞が内部の大部分を占めています。':
      '正面から断面を見るか、細胞壁と膜を透過させ、液胞が細胞の中で占める割合を比べましょう。')
   };
   show.hide=()=>{young.visible=mature.visible=false};
   return show
 }
 let growth;
 const ease=(a,b,t)=>{const x=min(1,max(0,(t-a)/(b-a)));return x*x*(3-2*x)};
 return (t,o)=>{
   cell.visible=o.mode!==2;
   if(!cell.visible){
     if(!growth)growth=development();
     growth(o);return
   }
   if(growth)growth.hide();
   const still=o.mode===1;
   const loss=still?0:ease(1,11,t)-ease(15,25,t);
   const c=1-.227*loss,v=1-.105*loss;
   protoplast.scale.set(c,c,c);sap.scale.set(v,v,v);
   borders.forEach(show=>show(o));
   moving.visible=!still;
   const inside=o.transparent||o.cut&&(!still||new T.Vector3(0,0,1).applyQuaternion(o.rotation).z>.24);
   if(still){anatomy(o,inside);return}
   // Keep opposite streams continuous when the solution changes. Animate
   // their net movement with the same time course as the volume change.
   for(let i=0;i<drops.length;i++){
     const p=drops[i],side=i%4,j=Math.floor(i/4);
     const sign=side%2?1:-1,horizontal=side<2;
     const a=(j-4)/4+.045*sin(t*3+i);
     const out=(j+side)%2===0;
     const extra=out?ease(1,11,t):ease(15,25,t);
     const f=(t*(4/30)+extra*2+i*.377+Math.floor(i/5)*.71)%1;
     const u=out?f:1-f;
     const d=horizontal?1.49+u*4.58:.91+u*3.28;
     p.position.set(horizontal?d*sign:a*2.54,horizontal?a*1.43:d*sign,.15+.06*sin(t+i));
     p.scale.setScalar(.099*min(1,f*8,(1-f)*8));
   }
   api.fit(0,0,0,13.05,8.62);
   label('細胞壁',2.16,2.89,0,'t78','wall');
   if(inside){
     label('細胞膜',-2.11*c,2.6*c,0,'t30','mem');
     label('液胞膜',c*(.33-1.72*v),-2.1*c*v,0,'b26','vac');
     label('細胞液',1.2*c,-.51*c,-.54*c,'b71','sap')
   }
   if(t<11)api.status('高張液に浸す','外液の濃度を高くすると、細胞から出る水（青）が入る水より多くなります。液胞の水が減り、膨圧が低下します。');
   else if(t<15)api.status('原形質分離','細胞壁の形はほとんど変わりません。水が抜けて原形質が縮み、細胞膜が細胞壁から離れています。');
   else if(t<25)api.status('低張液に戻す','水（青）が細胞膜と液胞膜を通って液胞に入ります。細胞液の量が増え、細胞膜が再び細胞壁に接します。');
   else api.status('水を吸って膨圧が高まる','細胞の内側から細胞壁を押す圧力を膨圧といいます。水は両方向に移動し続けますが、出入りの量はつり合います。')
 }
};
window.organelleLessons=window.organelleLessons||{};
window.organelleLessons.vacuole={
 factory:window.makeVacuole,structureMode:1,
 parts:['全体','液胞膜','細胞液','細胞の周辺'],oblique:[.21,-.4,-.04],above:.53,
 modes:[
  ['水の出入りと膨圧','','','水が出ていくとき、細胞壁と細胞膜はどちらも縮むだろうか。',
   ['158ddd 水','88ad47 細胞壁','0e927d 細胞膜','803fb7 液胞膜','f7afd4 細胞液']],
  ['内部構造','','','紫タマネギの色素を包む膜は、細胞壁のすぐ内側にある膜と同じだろうか。',
   ['88ad47 細胞壁','0e927d 細胞膜','803fb7 液胞膜','f7afd4 細胞液','c82b7a アントシアニン','f49d14 糖などの溶質','158ddd 水','9897dd 核']],
  ['若い細胞と成熟細胞','','','左と右の細胞で、液胞の大きさと核の位置はどう違うだろう。どちらも同じ倍率で見比べてみよう。',
   ['88ad47 細胞壁','0e927d 細胞膜','803fb7 液胞膜','f7afd4 細胞液（模式色）','9897dd 核']]
 ]
};
