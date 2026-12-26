// Xenopus, late gastrula to swimming larva. The same ordered transverse
// tissue profiles are carried along the anterior–posterior axis in 3D.
// Section caps are computed from the current mesh and arbitrary view plane.
function makeLarva(){
 const T=THREE,root=new T.Group(),pi=Math.PI,{sin,cos,sqrt,abs,exp,pow}=Math;
 const mix=(a,b,f)=>a+(b-a)*f,cl=x=>Math.max(0,Math.min(1,x)),
  smooth=(x,a=0,b=1)=>{let s=cl((x-a)/(b-a));return s*s*(3-2*s)},
  gauss=(x,c,w)=>exp(-(((x-c)/w)**2)),C=h=>new T.Color(h);
 const solids=[],decor=[];
 let t,plate,fold,sealed,late,bud,larva,clock,paint,ray,cut,clip,eye,focus;
 const brown=C(0x49362b),cream=C(0xf4dea2),amber=C(0xb88852),blue=C(0x58addd),navy=C(0x21549b);
 // Intersect triangles, then tile the interior of their projected section
 // by even–odd fill. The neural lumen and digestive cavity stay open.
 function capSection(o){
   const cap=o.cap,p=o.mesh.geometry.attributes.position.array,tri=o.mesh.geometry.index.array;
   const n=clip.normal,c=clip.constant,axis=new T.Vector3(.229,1,.177);
   if(Math.abs(n.dot(axis))>.92)axis.set(.73,.27,-.34);
   const u=axis.cross(n).normalize(),v=n.clone().cross(u),start=[],xs=[],ys=[],dist=[];
   for(let i=0;i<p.length;i+=3){
     const x=p[i],y=p[i+1],z=p[i+2];
     dist.push(x*n.x+y*n.y+z*n.z+c);
     xs.push(x*u.x+y*u.y+z*u.z);ys.push(x*v.x+y*v.y+z*v.z);
   }
   const lerp=(a,b)=>{let k=dist[a]/(dist[a]-dist[b]);return [mix(xs[a],xs[b],k),mix(ys[a],ys[b],k)]};
   for(let j=0;j<tri.length;j+=3){
     const a=tri[j],b=tri[j+1],d=tri[j+2],i=dist[a]>=0,h=dist[b]>=0,l=dist[d]>=0;
     if(i===h&&h===l)continue;
     let A=i!==h?lerp(a,b):lerp(a,d),B=h!==l?lerp(b,d):lerp(a,d);
     if(A[1]>B[1])[A,B]=[B,A];
     if(B[1]-A[1]<1e-8)continue;
     start.push({x:A[0],a:A[1],b:B[1],s:(B[0]-A[0])/(B[1]-A[1])});
   }
   start.sort((a,b)=>a.a-b.a);
   const result=[],at=(e,y)=>e.x+(y-e.a)*e.s;
   function put(x,y){let h=-c-.00018;result.push(x*u.x+y*v.x+h*n.x,x*u.y+y*v.y+h*n.y,x*u.z+y*v.z+h*n.z)}
   let row=0,y=start[0]?.a,active=[];
   while(row<start.length||active.length){
     active=active.filter(e=>e.b>y+1e-8);
     while(row<start.length&&start[row].a<=y+1e-8)active.push(start[row++]);
     let Y=start[row]?.a??Infinity;
     for(const e of active)Y=Math.min(Y,e.b);
     let m=(y+Y)*.5;active.sort((a,b)=>at(a,m)-at(b,m));
     for(let k=0;k+1<active.length;k+=2){
       const a=active[k],b=active[k+1],x0=at(a,y),x1=at(b,y),x2=at(a,Y),x3=at(b,Y);
       put(x0,y);put(x2,Y);put(x1,y);put(x1,y);put(x2,Y);put(x3,Y);
     }
     y=Y;
   }
   let g=cap.geometry,p0=g.attributes.position;
   if(!p0||p0.array.length<result.length){
     g.dispose();p0=new T.BufferAttribute(new Float32Array(Math.max(3072,result.length*2)),3);g.setAttribute('position',p0);
   }
   p0.array.set(result);p0.needsUpdate=true;g.setDrawRange(0,result.length/3);cap.visible=!!result.length;
 }
 function mesh(g,m){
   const o=new T.Mesh(g,m);o.frustumCulled=false;root.add(o);return o;
 }
 // Ring loft. Each sample gives a point and optional local colour.
 function tissue(n,m,detail=false,fin=false){
   const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array((n+1)*m*3),3),ids=[];
   g.setAttribute('position',p);
   g.setAttribute('color',new T.BufferAttribute(new Float32Array(p.array.length),3));
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     let a=i*m+j,b=i*m+(j+1)%m;ids.push(a,a+m,b,b,a+m,b+m);
   }
   for(let j=2;j<m;j++)ids.push(0,j-1,j,n*m,n*m+j,n*m+j-1);
   g.setIndex(ids);
   const mat=new T.MeshPhongMaterial({side:T.DoubleSide,shininess:27,specular:0x39312c,vertexColors:true});
   mat.userData.grain=detail&&!fin;
   let o={mesh:mesh(g,mat),cap:mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({side:T.DoubleSide})),n,m,fin,detail};
   o.flat=o.cap.geometry;o.plain=o.cap.material;
   solids.push(o);return o;
 }
 function draw(o,base,face,alpha,at){
   const {mesh,cap,m,n,detail}=o,mat=mesh.material,g=mesh.geometry,P=g.attributes.position,col=g.attributes.color;
   mesh.visible=alpha>0;cap.visible=false;
   if(!mesh.visible)return;
   mat.color.set(base);o.plain.color.set(face);mat.clippingPlanes=cut?[clip]:[];
   mat.emissive.set(0);
   if(focus){
     if(o.organ===focus){
       mat.color.set(0xe72a38);mat.emissive.set(0x5a0015);
       o.plain.color.set(0xff364d);
     }else{
       mat.color.multiplyScalar(.58);
       o.plain.color.multiplyScalar(.58);
     }
   }
   mat.transparent=alpha<1;mat.opacity=alpha;mat.depthWrite=!mat.transparent;
   mesh.renderOrder=o.fin?4:alpha<1?3:1;
   const transverse=isTransverse()&&!o.fin;
   for(let i=0,k=0;i<=n;i++){
     const f=at((1-cos(pi*i/n))*.5,i);
     for(let j=0;j<m;j++,k++){
       const [x,y,z,c]=f(j,j/m);P.setXYZ(k,x,y,z);
       // Approximate ambient occlusion on the walls behind the cut.
       // The outer epidermis and exposed neural plate still receive light.
       let light=1;
       if(transverse&&!(o===skin&&j<m/2)){
         const depth=Math.max(0,clip.constant+clip.normal.x*x);
         const strength=o===nerve&&j<m/2?.28+.60*sealed:o===yolk&&j>=m/2?.92:.76;
         light=1-strength*(1-exp(-depth*8));
       }
       if(detail)col.setXYZ(k,c.r*light,c.g*light,c.b*light);
       else col.setXYZ(k,light,light,light);
     }
   }
   P.needsUpdate=col.needsUpdate=true;g.computeVertexNormals();
   if(cut&&!o.fin)cutFace(o);
 }
 // At a given axial position, specify height, width, dorsal curvature and
 // lateral undulation. Normalized head, yolk mass and tail change separately.
 function wave(q,sec){return larva*(.014*cos(4*sec)-.253*q*q*q*sin(5.8*sec-8*q))}
 function profile(q){
   const s=2*q-1,b=sqrt(Math.max(0,1-s*s)),round=pow(b,.82);
   const e=mix(.948,.895,plate)-.094*fold-.12*sealed-.029*late;
   let x=s*(.988+.061*plate+.094*fold+.074*sealed+.054*late+.056*bud+.057*larva);
   const early=e*b*(1-(.1*sealed+.105*late)*s);
   const neck=gauss(q,.20,.12),gut=gauss(q,.31,.17);
   const lateH=pow(round,.73)*(.414+.061*neck+.062*gut-.291*smooth(q,.38,.85));
   const tadH=pow(round,.83)*(.063+.277*gauss(q,.19,.19)+.082*gauss(q,.015,.11)+.034*gauss(q,.39,.34));
   const lateW=pow(round,.75)*(.384+.145*neck-.275*smooth(q,.38,.89));
   const tadW=pow(round,.78)*(.036+.31*gauss(q,.117,.167)+.029*gauss(q,.38,.23));
   const h=mix(mix(early,lateH,bud),tadH,larva),w=mix(mix(early,lateW,bud),tadW,larva);
   let y=(.087*sealed+.053*fold)*(.36-1.1*s*s);
   y=mix(y,.073-.103*gut-.189*gauss(q,0,.13)-.18*q*q,bud);
   y=mix(y,.049-.08*gut+.046*gauss(q,0,.15)+.019*sin(8*q),larva);
   const z=wave(q,clock);
   let dev=smooth(q,.005,.104)*smooth(q,.998,.92),anterior=gauss(q,.229,.172);
   const f=smooth(t,12,13),close=smooth(t,13.26-.26*q,14-.36*q);
   const wide=.315+.35*anterior+.09*(1-q);
   return {q,x,w,h,y,z,dev,anterior,f,close,wide};
 }
 function point(r,y,z){return [r.x,r.y+y*r.h,r.z+z*r.w]}
 // The apical and basal faces of the neural sheet bend together. Earlier
 // posterior closure gives a zipper front progressing toward the head.
 function neural(r,b,d=0){
   const {wide,f,close,anterior,dev}=r;
   const theta=b*pi,mature=bud*.56+larva*.19;
   // The apical face remains continuous from the exposed plate into the lumen.
   const flat=1-.39*wide*wide-.017*(1-b*b);
   const py=mix(1-.46*(wide*b)**2,flat,plate);
   const k=1.86*b,thickness=.128;
   let y=mix(py,.757+.274*(1-cos(k)),f)-d*thickness*mix(1,cos(k),f);
   let z=mix(wide*b,(.178*b+.073*sin(k))*(.79+.62*anterior),f)+d*thickness*f*sin(k);
   const tubeY=.852-.087*bud-.012*larva;
   const ry=(.111+.019*anterior)*(1-mature*.56)+d*(.113-.038*mature);
   const rz=(.071+.067*anterior)*(1-mature*.46)+d*(.114-.043*mature);
   y=mix(y,tubeY-ry*cos(theta),close);
   z=mix(z,rz*sin(theta),close);
   return [mix(1,y,dev),z*dev];
 }
 function surface(r,b,d){
   const {close}=r,heal=smooth(close,.945,.999);
   const lift=close*r.dev*(.216-.14*bud-.038*larva);
   const mag=1-.081*d;
   let rim=d?r.inner:r.outer;
   if(!rim){
     let [y,z]=neural(r,1,d);
     // The skin joins the basal edge of the neural folds while the plate bends.
     y-=d*(1-heal)*.089*r.f;z+=d*(1-heal)*.012*r.f;
     z=Math.max(0,z-.0021*r.dev);
     y=mix(y,mag+lift,heal);z*=1-heal;
     const a=Math.atan2(z,y);
     rim={a,delta:Math.hypot(z,y)-mag-lift*gauss(a,0,.374)};
     if(d)r.inner=rim;else r.outer=rim;
   }
   const phi=pi-(pi-rim.a)*abs(b);
   const radius=mag+lift*gauss(phi,0,.374)+rim.delta*gauss(phi-rim.a,0,.235);
   return [radius*cos(phi),Math.sign(b)*radius*sin(phi)];
 }
 const skin=tissue(86,140,true),nerve=tissue(86,86,true),rod=tissue(58,32),yolk=tissue(64,112,true),
  somitic=[tissue(94,32),tissue(94,32)],kidneys=[tissue(50,32),tissue(50,32)],
  flank=tissue(56,100),visceral=tissue(56,100),fins=[tissue(48,16,true,true),tissue(48,16,true,true)];
 const internal=[rod,yolk,flank,visceral,...somitic,...kidneys];
 rod.organ='脊索';
 for(const o of somitic)o.organ='体節';
 for(const o of kidneys)o.organ='腎節';
 flank.organ=visceral.organ='側板';
 function isTransverse(){return cut&&abs(clip.normal.x)>.999995&&t>=11.65&&t<=14.76}
 function sliceX(){return -clip.constant/clip.normal.x}
 function intersects(o,x){
   const p=o.mesh.geometry.attributes.position;
   return x>=p.getX(0)&&x<=p.getX(o.n*o.m);
 }
 // In a transverse section each longitudinal edge crosses the plane once.
 // Interpolate the two neighbouring rings in world space, even after a drag.
 function cutFace(o){
   const cap=o.cap;
   if(!isTransverse()){
     cap.geometry=o.flat;cap.material=o.plain;capSection(o);return;
   }
   const x=sliceX(),p=o.mesh.geometry.attributes.position,{m,n}=o;
   if(!intersects(o,x)){cap.visible=false;return}
   let i=0;
   while(i<n-1&&p.getX((i+1)*m)<x)i++;
   const a=i*m,b=a+m,s=cl((x-p.getX(a))/(p.getX(b)-p.getX(a))),ring=[];
   for(let j=0;j<m;j++)ring.push([mix(p.getY(a+j),p.getY(b+j),s),mix(p.getZ(a+j),p.getZ(b+j),s)]);
   if(!o.relief)o.relief=makeSectionSurface();
   const kind=o===skin?'skin':o===nerve?'nerve':o===yolk?'yolk':o===flank||o===visceral?'plate':
     o===rod?'rod':kidneys.includes(o)?'kidney':'somite';
   o.relief.update(kind,x,ring,-Math.sign(clip.normal.x));
   cap.geometry=o.relief.geometry;cap.material=o.relief.material;
   cap.material.color.copy(o.plain.color);
   cap.material.emissive.copy(o.mesh.material.emissive);
   cap.visible=cap.geometry.drawRange.count>0;
 }
 // Rounded contours for the presumptive somitic bands and the paired
 // intermediate mesoderm. Coordinates are [lateral distance, dorsal height].
 const band=[[.128,.61],[.175,.736],[.314,.786],[.484,.693],[.633,.529],[.749,.323],[.799,.138],[.741,.177],[.628,.282],[.47,.388],[.286,.429],[.161,.484]];
 const block=[[.151,.549],[.217,.717],[.292,.807],[.398,.753],[.492,.624],[.56,.504],[.557,.435],[.486,.405],[.382,.394],[.286,.405],[.184,.444],[.146,.486]];
 const nephric=[[.317,.319],[.367,.375],[.452,.376],[.557,.342],[.644,.267],[.685,.183],[.664,.139],[.615,.18],[.546,.225],[.457,.258],[.38,.264],[.334,.272]];
 function contour(knots,b){
   const u=b*knots.length,k=Math.floor(u),v=u-k;
   const get=i=>knots[(k+i+knots.length)%knots.length];
   const a=get(-1),p=get(0),q=get(1),z=get(2);
   return p.map((m,i)=>m+.5*v*(q[i]-a[i]+v*(2*a[i]-5*m+4*q[i]-z[i]+v*(3*(m-q[i])+z[i]-a[i]))));
 }
 function axialLevel(q){return q-.094*bud-.085*larva}
 function nephricScale(q){
   // The anterior trunk thickens first. Avoid extending a pair of
   // pronephric primordia into the head and tail.
   const a=q-axialLevel(.465);
   return late*smooth(a,-.186,-.095)*smooth(a,.214,.099)*(.38+.62*gauss(a,0,.157));
 }
 function gap(r,a){
   return late*(.026+.079*sin(a)**2)*smooth(a,1.12,1.40)*smooth(pi-a,0,.62)
     *smooth(r.q,.095,.25)*smooth(r.q,.87-.22*bud,.66-.21*bud);
 }
 function plateLayer(r,a,d,inside){
   const width=.046;
   return .903-width*(d+(inside?1:0))-(inside?gap(r,a):0);
 }
 function ribbon(j,m){
   const d=j>=m/2?1:0;
   return [d,2*(d?m-j-1:j)/(m/2-1)-1];
 }
 function body(){
   const dark=C(0x423329),inner=C(0xe0ba81);
   draw(skin,0xffffff,paint?0x7ecdf1:0xf2ceb1,ray?.105:1,(q,i)=>{
    const r=profile(q);
    return (j)=>{
     let [d,b]=ribbon(j,skin.m),[y,z]=surface(r,b,d);
     const frac=(j*123.782+i*873.937+21*sin(i*7+j))%1;
     const pigment=smooth(y,-.80+.26*plate,.27+.20*larva);
     let c=cream.clone().lerp(brown,pigment);
     c.lerp(amber,.32*bud*smooth(y,-.45,.35));
     c.lerp(dark,larva*gauss(y,.23,.19)*.77);
     c.lerp(inner,.78*d);
     if(paint)c.copy(blue).multiplyScalar((.9+.13*y)+.22*d);
     const segment=.5+.5*cos(2*pi*(q*22-1.55*abs(y-.37)));
     const muscle=smooth(q,.17,.34)*smooth(q,1,.94)*gauss(y,.30,.42)*bud;
     c.multiplyScalar(.855+.218*frac+.058*sin(i*2+j*11)+muscle*(.35-1.01*segment**3));
     return [...point(r,y,z),c];
    };
   });
   const nerveTone=paint?blue.clone().lerp(navy,plate):C(0x503527).lerp(C(0x8d7766),plate);
   const nerveLight=paint?C(0x8dc1ee):C(0xdab274);
   draw(nerve,0xffffff,paint?0x1e60ac:0x7f6457,1,q=>{
     const r=profile(q);
     return j=>{
       let [d,b]=ribbon(j,nerve.m),[y,z]=neural(r,b,d);
       let c=nerveTone.clone();
       c.lerp(nerveLight,.41*d+.37*fold*abs(b)**4);
       c.multiplyScalar(.95+.045*cos(64*b)-.51*fold*(1-r.close)*gauss(b,0,.114));
       return [...point(r,y,z),c];
     };
   });
   if(!ray&&!cut){
     for(const o of internal)o.mesh.visible=o.cap.visible=false;
     return;
   }
   draw(rod,paint?0xb2354a:0x9c6058,paint?0xbc3b52:0xb5715f,1,q=>{
     const r=profile(.135+.815*q),rho=sqrt(Math.max(0,q*(1-q)))*2;
     const scale=(.103-.024*larva)*Math.min(1,1.65*rho);
     return (j,b)=>point(r,rodHeight(r)+scale*cos(2*pi*b),scale*1.09*sin(2*pi*b));
   });
   for(let k=0;k<2;k++){
     const sign=k===0?-1:1;
     draw(somitic[k],paint?0xe56957:0xc88c76,paint?0xff8973:0xe3a684,ray?.59:1,q=>{
       const r=profile(.133+.842*q),taper=cl(4.1*sqrt(q*(1-q)));
       const separate=smooth(t,12.97+.45*q,14+.17*q);
       const front=smooth(.17+.56*sealed+.26*bud,q,q+.19);
       const seg=1-.123*separate*front*pow(.5+.5*cos((q-.04)*(10+11*bud)*pi*2),3);
       return (j,b)=>{
         const [za,ya]=contour(band,b),[zb,yb]=contour(block,b);
         const z=mix(za,zb,separate),y=mix(ya,yb,separate);
         return point(r,mix(.557,y,seg*taper),sign*mix(.363,z,seg*taper));
       };
     });
     draw(kidneys[k],paint?0xc7356b:0xb35c48,paint?0xe04b79:0xc46e52,late>0&&larva<1?1:0,q=>{
       const r=profile(axialLevel(.465)-.186+.40*q),a=nephricScale(r.q);
       return (j,b)=>{
         const [z,y]=contour(nephric,b);
         return point(r,mix(.295,y,a),sign*mix(.482,z,a));
       };
     });
   }
   // Coelom is the interval between two sheets of the lateral plate.
   for(const o of [flank,visceral]){
     const inside=o===visceral;
     draw(o,paint?0xf0806d:0xd69878,paint?0xf68672:0xd99578,ray?.095:1,q=>{
       const r=profile(q);
       return j=>{
         const [d,v]=ribbon(j,o.m),a=pi+v*(pi-mix(1.39,1.12,sealed));
         const rad=plateLayer(r,Math.min(a,2*pi-a),d,inside);
         return point(r,rad*cos(a),rad*sin(a));
       };
     });
   }
   draw(yolk,0xffffff,paint?0xffce65:0xf5d484,ray?.50:1,q=>{
     const r=profile(.012+(.955-.255*bud-.193*larva)*q),W=Math.min(1,3.4*sqrt(q*(1-q)));
     return j=>{
       const [d,b]=ribbon(j,yolk.m),a=pi*b;
       const scale=1-.68*larva*smooth(q,.64,1);
       const h=mix(.577,.136-.061*sealed-.03*late+.023*larva,d);
       const w=mix(.775-.098*late,.35-.122*sealed-.128*late,d);
       let y=mix(-.217,.143+.057*sealed,d*W)+h*cos(a)*W*scale;
       let z=w*sin(a)*W*scale*(1-(d?0:.159)*cos(a));
       if(!d){
         const angle=Math.atan2(abs(z),y),len=Math.hypot(y,z);
         const ratio=Math.min(1,(plateLayer(r,angle,1,true)-.014)/Math.max(.001,len));
         y*=ratio;z*=ratio;
       }
       let c=paint?C(0xf4bb4a):C(0xf4d184);c.multiplyScalar(1-.48*d+.052*cos(a*14));
       return [...point(r,y,z),c];
     };
   });
 }
 function rodHeight(r){return mix(.63,.505,r.f)-.007*r.close-.038*bud}
 // Thin dorsal and ventral membranes continue past the caudal muscle.
 // They share the lateral travelling wave of the underlying trunk.
 function finLoc(k,v,u){
   let q=(1-v)*(k?.53:.28)+v;
   const r=profile(q),sg=k?-1:1;
   const amplitude=(k?.133:.192)*pow(Math.max(0,sin(pi*v)),.81)*(.14*bud+.86*larva);
   let start=.55*r.h,end=r.h+amplitude,dy=mix(start,end,u);
   return [r.x,r.y+sg*dy,r.z+.005*sin(8*clock-14*q)*u*larva];
 }
 function membranes(){
   for(let k=0;k<2;k++){
     draw(fins[k],0xffffff,0xffffff,bud*(ray?.17:.59),v=>{
       return (j,b)=>{
         const u=(1-cos(2*pi*b))*.5,p=finLoc(k,v,u);
         p[2]+=.007*sin(2*pi*b)*sin(pi*v);
         const tint=C(0xf2db9a).lerp(C(0xbae1df),u*.91);
         tint.multiplyScalar(.880+.079*cos(124*v)+.021*cos(33*v));
         if(paint)tint.lerp(blue,.49);
         return [...p,tint];
       };
     });
   }
 }
 const ballGeometry=new T.SphereGeometry(1,24,16);
 function sph(h,s=28){
   const o=mesh(ballGeometry,new T.MeshPhongMaterial({color:h,shininess:s,specular:0x444039}));
   decor.push(o);return o;
 }
 const faces=[0,1].map(()=>({orb:sph(0x36281e),iris:sph(0xc49855,57),pupil:sph(0x150f0c,70),spot:sph(0xfffdee),nostril:sph(0x39251f)}));
 const mouth=sph(0x442f2a),gland=sph(0x2c211b);
 let seed=28;
 const rand=()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296;};
 const flecks=Array.from({length:297},()=>[.03+.921*rand(),.61+.38*rand(),.0035+.008*rand()]);
 const marks=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshPhongMaterial({color:0x432918,shininess:11}),2*flecks.length);
 marks.frustumCulled=false;root.add(marks);
 function animal(){
   const appear=smooth(t,13.65,14.48);
   for(const el of decor){el.visible=appear>0;el.material.clippingPlanes=cut?[clip]:[]}
   marks.visible=bud>0&&!ray&&!paint;
   if(appear<=0)return;
   const center=profile(.117+.008*larva),rr=(.069+.021*bud-.019*larva)*appear;
   function place(o,x,y,z,sx,sy,sz){
     o.visible=sx>1e-5;o.position.set(x,y,z);o.scale.set(sx,sy,sz);
   }
   const angular=smooth(t,14.4,15.68);
   const X=center.x,Y=center.y+center.h*(.17+.09*larva),Z=center.w*.922;
   for(let i=0;i<2;i++){
     const f=faces[i],s=i?1:-1,O=center.z+s*Z;
     const ey=rr*angular;
     place(f.orb,X,Y,O,rr*1.03,rr,rr*.73);
     f.orb.material.color.copy(brown).lerp(C(0x211c19),angular);
     place(f.iris,X-rr*.06,Y+rr*.04,O+s*.47*rr,.94*ey,.91*ey,.38*ey);
     place(f.pupil,X-rr*.097,Y+rr*.063,O+s*.72*rr,.674*ey,.614*ey,.23*ey);
     place(f.spot,X-rr*.39,Y+.38*rr,O+s*.919*rr,.147*ey,.14*ey,.095*ey);
     const nose=profile(.021);
     place(f.nostril,nose.x,nose.y+.15*nose.h,nose.z+s*.987*nose.w,.012*bud,.008*bud,.008*bud);
   }
   let tip=profile(.005);
   place(mouth,tip.x-.002,tip.y-.42*tip.h,tip.z,.017*larva,.011*larva,.96*tip.w);
   let cg=profile(.058),cgScale=bud*(1-larva);
   place(gland,cg.x,cg.y-.968*cg.h,cg.z,.055*cgScale,.036*cgScale,.077*cgScale);
   if(marks.visible){
     const tr=new T.Matrix4();let i=0;
     for(const [q,b,a] of flecks){
       const r=profile(q),[y,z]=surface(r,b,0),r0=a*bud;
       tr.makeScale(r0*1.22,r0*.58,r0*.82);
       for(let sign of [-1,1]){
         tr.setPosition(r.x,r.y+.998*y*r.h,r.z+sign*.998*z*r.w);marks.setMatrixAt(i++,tr);
       }
     }
     marks.instanceMatrix.needsUpdate=true;marks.material.clippingPlanes=cut?[clip]:[];
   }
 }
 function tags(){
   const inside=cut||ray,L=[],sg=eye.z<0?-1:1;
   const tag=(s,p)=>{if(!cut||clip.normal.x*p[0]+clip.normal.y*p[1]+clip.normal.z*p[2]+clip.constant>-.055)L.push([s,...p])};
   // For a transverse section, move label anchors to the sampled axial level.
   let q=cut&&abs(eye.x)>.82?Math.max(.15,Math.min(.84,.5+clip.constant*eye.x/(2*profile(1).x))):.5;
   const r=profile(q);
   const plateTag=t<12.32?'神経板':r.close<.96?'神経溝':'神経管';
   if(t<14.72){
     if(r.close<.96||inside){
       tag(plateTag,point(r,...neural(r,0,r.close<.96?0:.47)));
       if(t>12.26&&r.close<.96){
         const ridge=cut?r:profile(.625);
         tag('神経ひだ',point(ridge,...neural(ridge,-sg,.3)));
       }
     }else{
       tag('表皮',point(profile(.43),.994,0));
       tag('眼胞',faces[sg===1?1:0].orb.position.toArray());
     }
     if(inside){
       tag('脊索',point(r,rodHeight(r),0));
       if(abs(eye.x)>.5)tag(t<13.73?'中胚葉':'体節',point(r,.554,-.36));
       if(nephricScale(q)>.28)tag('腎節',point(r,.295,.482*sg));
       if(cut||!late)tag('原腸腔',point(r,.143+.057*sealed,0));
     }
   }else{
     const f=faces[sg===1?1:0];
     if(cut&&abs(eye.x)>.84){
       tag('神経管',point(r,.852-.087*bud,0));
       tag('脊索',point(r,rodHeight(r),0));
       tag(t<15.48?'体節':'筋肉',point(r,.55,-.355));
       return L;
     }
     tag('眼',f.orb.position.toArray());
     if(t<15.45)tag('尾芽',point(profile(.966),0,0));
     else tag('尾びれ',finLoc(0,.71,.83));
     if(inside){
       const rr=profile(.33);
       tag('神経管',point(rr,.852-.087*bud,0));tag('脊索',point(profile(.662),.466,0));
     }else if(t>15.47)tag('尾の筋肉',point(profile(.617),0,.85*sg));
   }
   return L;
 }
 // During free swimming, the section shape and pigment pattern do not
 // change. Only update lateral offsets along the axial rings.
 function swim(o){
   if(!o.mesh.visible)return;
   const g=o.mesh.geometry,p=g.attributes.position,L=profile(1).x;
   for(let i=0;i<=o.n;i++){
     const k=i*o.m,q=.5+.5*p.getX(k)/L;
     let delta=wave(q,clock)-wave(q,o.restTime);
     let ripple=o.fin?.005*larva*(sin(8*clock-14*q)-sin(8*o.restTime-14*q)):0;
     for(let j=0;j<o.m;j++){
       p.setZ(k+j,o.restZ[k+j]+delta+(o.fin?.5*ripple*(1-cos(2*pi*j/o.m)):0));
     }
   }
   p.needsUpdate=true;g.computeVertexNormals();
 }
 let cached='',lastClock=0,frameKey='';

 function update(time,opt,sec){
   t=time;plate=smooth(t,11,12);fold=smooth(t,12,13);sealed=smooth(t,13,14);late=smooth(t,14.01,14.5);bud=smooth(t,14.42,15);larva=smooth(t,15,16);clock=sec;
   paint=opt.color;ray=opt.mode==='xray';cut=opt.mode==='cut';clip=opt.plane;eye=opt.eye;
   focus=opt.focus&&isTransverse()?opt.focus:'';
   if(focus){
     const q=.5+.5*sliceX()/profile(1).x;
     if((focus==='腎節'&&nephricScale(q)<=.2)||(focus==='体節'&&(q<=.18||q>=.22+.55*sealed)))focus='';
   }
   const viewKey=cut?[clip.constant,...clip.normal.toArray()].join('/'):'';
   const key=[t,paint,opt.mode,focus,isTransverse()?viewKey:''].join('/');
   const motion=larva>0&&lastClock!==clock;
   if(cached!==key){
     body();membranes();animal();cached=key;
     if(t===16)for(const o of solids)if(o.mesh.visible){
       const p=o.mesh.geometry.attributes.position;
       o.restTime=clock;
       if(!o.restZ)o.restZ=new Float32Array(p.count);
       for(let i=0;i<p.count;i++)o.restZ[i]=p.getZ(i);
     }
   }else{
     if(motion){
       if(t===16)solids.forEach(swim);else{body();membranes()}
       animal();
     }
     if(cut&&(viewKey!==frameKey||motion))for(const o of solids)if(o.mesh.visible&&!o.fin){
       o.mesh.material.clippingPlanes=[clip];cutFace(o);
     }
   }
   lastClock=clock;frameKey=viewKey;
   return tags();
 }
 function dorsalMap(){
   const body=[],folds=[];
   for(let i=0;i<=64;i++){
     const r=profile((1-cos(pi*i/64))*.5);
     body.push([r.x,r.w]);
     folds.push([r.x,neural(r,1,0)[1]*r.w]);
   }
   return {body,folds};
 }
 function crossSection(){
   if(!isTransverse())return null;
   const x=sliceX(),q=.5+.5*x/profile(1).x,r=profile(q);
   const sign=-Math.sign(clip.normal.x);
   const a=1.76,nephric=nephricScale(q)>.2;
   const hasSomites=t>13.72&&q<.22+.55*sealed&&q>.18;
   const split=gap(r,a);
   const labels=[];
   // Anchors expressed in section space. The last two fields are the
   // preferred label column and vertical slot, not projected positions.
   const add=(name,x,y,side,slot)=>labels.push([name,x,-y,side,slot]);
   const tube=r.close>.989;
   const [ny,nz]=neural(r,tube?.52:0,tube||t<12.27?.45:0);
   add(tube?'神経管':t<12.27?'神経板':'神経溝',-nz,ny,-1,.095);
   if(!tube&&t>=12.27){
     const [y,z]=neural(r,1,.36);add('神経ひだ',z,y,1,.065);
   }else add(tube?'表皮':'外胚葉',.67,.686,1,.098);
   if(q>.155&&intersects(rod,x))add('脊索',0,rodHeight(r),-1,.278);
   if(intersects(somitic[0],x)&&q>.152)add(hasSomites?'体節':'中胚葉',.353,.571,1,.253);
   if(nephric)add('腎節',.482,.295,1,.409);
   if(intersects(yolk,x)){
     add('原腸腔',0,.143+.057*sealed,-1,.49);
     add('内胚葉',-.333,-.319,-1,.788);
   }
   if(hasSomites)add('側板',.88*sin(a),.88*cos(a),1,.68);
   if(split>.045)add('体腔',(.857-.5*split)*sin(2.22),(.857-.5*split)*cos(2.22),1,.861);
   return {sign,labels,center:[x,r.y,r.z],height:r.h,width:r.w,dorsalMap};
 }
 return {root,update,crossSection,hasFocus:()=>!!focus};
}
