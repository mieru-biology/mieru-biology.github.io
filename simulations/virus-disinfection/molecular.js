// Qualitative, reversible illustrations. Progress is an animation coordinate, not exposure time.
window.createMolecularView = function(stage) {
 const T=THREE, {sin,cos,PI,sqrt,abs,min,max}=Math, TAU=2*PI;
 const vec=(...a)=>new T.Vector3(...a), clamp=x=>min(1,max(0,x)), mix=(a,b,k)=>a+(b-a)*k;
 const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 const random=i=>{const f=sin(i*25.138+12.7)*43758.5453;return f-Math.floor(f)};
 const canvas=stage.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 const view=new T.OrthographicCamera(-8,8,4,-4,.1,100),scene=new T.Scene(),root=new T.Group();
 view.position.z=35;
 const key=new T.DirectionalLight(0xfff8ea,1.92),rim=new T.DirectionalLight(0xc4efff,1.55);
 key.position.set(-4,7,5);rim.position.set(5,1,-4);
 scene.add(root,new T.HemisphereLight(0xf3ffff,0xe4e2da,1.7),key,rim);
 const up=vec(0,1,0),aux=new T.Object3D(),col=new T.Color(),dir=vec();
 const palette=new Map();
 function batch(geo,n,shine){
  const inst=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:shine,metalness:.04}),n);
  inst.instanceMatrix.setUsage(T.DynamicDrawUsage);inst.frustumCulled=false;root.add(inst);
  let i=0;
  function add(c){
   aux.updateMatrix();inst.setMatrixAt(i,aux.matrix);
   if(!palette.has(c))palette.set(c,new T.Color(c));
   inst.setColorAt(i++,palette.get(c));
  }
  return {add,end(){inst.count=i;i=0;inst.instanceMatrix.needsUpdate=true;if(inst.instanceColor)inst.instanceColor.needsUpdate=true}};
 }
 const spheres=batch(new T.SphereGeometry(1,16,11),1550,.34),links=batch(new T.CylinderGeometry(1,1,1,8),3200,.46);
 function bead(p,r,c,y=r,z=r){aux.position.copy(p);aux.scale.set(r,y,z);aux.quaternion.identity();spheres.add(c)}
 function bond(a,b,r,c){
  dir.subVectors(b,a);const length=dir.length();if(length<.0001)return;
  aux.position.lerpVectors(a,b,.5);aux.scale.set(r,length+.012,r);aux.quaternion.setFromUnitVectors(up,dir.normalize());links.add(c);
 }
 const aqua=0x20ac9e,gold=0xefad4f,blue=0x326bcf,navy=0x34485e,red=0xf05449,white=0xf5f9ff,green=0x65af38,amber=0xffae23;
 const anchors=[],aim=vec(),aimLocal=vec(),pointers=new Map();
 let W=0,H=0,zoom=1,offsetX=0,offsetY=0,quality=1;
 function reset(){zoom=1;offsetX=offsetY=0;root.rotation.set(.105,-.085,0,'YXZ')}
 function resize(){
  W=stage.clientWidth;H=stage.clientHeight;
  if(!W||!H)return;
  renderer.setPixelRatio(min(devicePixelRatio,1.8,sqrt(1450000/(W*H)))*quality);
  renderer.setSize(W,H,false);
 }
 new ResizeObserver(resize).observe(stage);resize();reset();
 const mark=(name,at,slot,fill)=>anchors.push({name,at:at.clone(),slot,fill});
 const sites=[...Array(4*22)].map((_,i)=>({row:i%4,j:Math.floor(i/4),x:(Math.floor(i/4)-10.5)*.571+(i%2)*.105,z:1.02-(i%4)*.66}));
 function lipid(p,normal,scale,bend,t,seed,attenuate,agent=false){
  const ax=normal.clone().normalize(),right=vec(ax.y,-ax.x,0);
  if(right.lengthSq()<.002)right.set(1,0,0);right.normalize();
  const shade=attenuate>1?0x279990:aqua;
  bead(p,scale*(agent?.21:.247),agent?blue:shade);
  for(const arm of agent?[0]:[-1,1]){
   const len=(agent?1.20:1.56)*scale,stretch=1-.19*bend;
   let a=p;
   for(let q=0;q<6;q++){
    const u=(q+1)/6,zig=q%2?1:-1;
    const drift=.028*sin(t*2.1+seed+.87*q)+bend*.16*sin(t*1.3+seed+q*.71);
    const b=p.clone().addScaledVector(ax,-len*stretch*u).addScaledVector(right,(arm*.11+zig*.033+drift*u)*scale);
    b.z+=scale*(.04*sin(seed+t+q*.83)+.24*bend*sin(seed*2+u*3+t*.75))*u;
    bond(a,b,scale*(agent?.067:.061),agent?0x639dee:attenuate>1?0xd89642:gold);
    a=b;
   }
  }
 }
 // Spread both species over each aggregate with their hydrophilic heads facing out.
 function micelle(side,idx,total,p,t){
  const k=idx<24?idx+Math.floor(idx/2):2+3*(idx-24), h=1-2*(k+.5)/total,r=sqrt(1-h*h),phi=k*2.39996323+side*.32+t*.085;
  const n=vec(r*cos(phi),r*sin(phi),h);
  const center=vec(side*(.58+.13*sin(t*.4)),-.2+side*(1.35+.51*p),.23+.08*cos(t*.84));
  return [center.addScaledVector(n,1.12),n];
 }
 function membrane(mode,p,t){
  const soap=mode==='soap',alc=mode==='alcohol',ox=mode==='chlorine';
  const rearrange=ease(.22,.66,p),split=ease(.47,.94,p),sideDelay=ease(.48,.89,p);
  for(const s of [-1,1]) for(const {x,j,row,z} of sites){
   if(ox&&abs(x)<.77&&row===1)continue;
   const seed=j*114+row*7+s,coreWeight=1-ease(0,4.4,abs(x));
   const wave=.068*sin(x*1.21+t*.83+z*.33)+.032*cos(t*2.3+seed);
   const tilt=.047*sin(t*1.35+seed)+.04*cos(x+t);
   const local=alc?rearrange*(.26+.74*coreWeight)*(s===1?1:ease(.33,.72,p)):0;
   const tear=alc?split*coreWeight:0;
   const soapEdge=soap?ease(.36,.87,p)*(1-ease(1.9,3.8,abs(x))):0;
   let xx=x+sin(seed+t*1.43)*.033,yy=-.34+wave+s*(1.525+.03*cos(t*2.3+seed)),zz=z+.028*cos(seed+t);
   let angle=tilt,scale=1,bend=.075;
   if(alc){
    xx+=Math.sign(x)*(.88*tear+.34*local)+local*(.12*sin(seed+t)+.12*cos(2.1*x+t));
    yy+=local*(.16*cos(seed+t*1.56)-s*.28)-s*tear*.23;
    angle+=local*(.48*sin(seed+.75*t)+.13*cos(x*2+t))-.64*tear*s*Math.sign(x);
    bend+=local*.78;
   }
   if(soap){
    xx+=Math.sign(x)*(-.04*soapEdge+.12*rearrange);
    yy-=s*soapEdge*.32;angle-=s*Math.sign(x)*soapEdge*.78;
   }
   let head=vec(xx,yy,zz),normal=vec(s*sin(angle),s*cos(angle),.02*cos(t+seed));
   if(soap&&j>=8&&j<=13){
    const k=ease(.39+.12*random(seed),.87+.1*random(seed+1),p);
    const [to,out]=micelle(s,(j-8)*4+row,36,p,t);
    head.lerp(to,k);normal.lerp(out,k);scale=mix(1,.68,k);bend+=.3*sin(k*PI);
    if(s===1&&row===0&&j===10&&p>.68)mark('混合ミセル',head,0,'#126c65');
   }
   lipid(head,normal,scale,bend,t,seed,row);
   if(s===1&&row===0&&j===4&&(!soap||p<=.68))mark('親水性の頭部',head,0,'#13796d');
   if(s===-1&&row===0&&j===17)mark('疎水性の尾部',head.clone().addScaledVector(normal,-.94),3,'#9c6015');
  }
  if(soap){
   for(let i=0;i<24;i++){
    const s=i<12?1:-1,k=i%12,seed=i+510;
    const dock=ease(.035+.12*random(seed),.37+.13*random(seed),p);
    const join=ease((s>0?.45:.69)+.09*random(seed+3),.94,p);
    const endX=((k*5)%12-5.5)*.33,fromX=endX*2.6;
    const pass=s<0?ease(.48+.06*random(i),.83,p):0;
    let at=vec(mix(fromX,endX*(1-.5*sin(PI*pass)),dock)+.11*sin(t+i),mix(3.28+.38*random(i),1.41-3.54*pass,dock)+.09*cos(t*2+i),1.56-(i%3)*.78-(s<0?1.26:0));
    let normal=vec(.13*sin(t+i)+(1-dock)*.49*cos(i)+Math.sign(endX)*sin(PI*pass),cos(PI*pass),.06);
    const [to,out]=micelle(s,24+k,36,p,t);
    at.lerp(to,join);normal.lerp(out,join);
    lipid(at,normal,mix(.91,.72,join),.12,t,i,0,true);
    if(i===3){aimLocal.copy(at);mark('界面活性剤',at,1,'#245db8')}
   }
   if(p>.64)mark('膜の切れ目',vec(.08,-.26,.15),2,'#8d5518');
  }
  if(alc){
   for(let i=0;i<12;i++){
    const s=i<8?1:-1,j=i%8;
    const enter=ease((s===1?0:.26)+.14*random(i),.38+(s===1?0:.26)+.14*random(i),p);
    const endX=(s===1?[-4.7,-3.35,-2.28,-1.39,1.32,2.43,3.6,4.95]:[-3.6,-1.6,1.82,3.85])[j];
    const weight=1-ease(0,4.4,abs(endX));
    const pass=s<0?ease(.46+.07*random(i),.91,p):0;
    const y=-.34+mix(3.4+.4*random(i+30),(1-2*pass)*(1.67-weight*(.23*rearrange+.38*split)),enter);
    const at=vec(endX*(1-.83*sin(PI*pass))+.12*sin(t*1.41+i)+.35*(1-enter)*cos(i+t),y+.086*cos(t*1.8+i),1.35-.54*(i%2)-(s<0?.94:0));
    const slope=(1-enter)*sin(i*5+t)*1.4+.48*cos(i*2.3+t);
    ethanol(at,1,slope+PI*pass,t,i);
    if(i===4){aimLocal.copy(at);mark('エタノール',at,1,'#b33a32')}
   }
   if(p>.62)mark('膜のすき間',vec(0,-.32,.22),2,'#925c17');
  }
  if(!soap&&!alc&&!ox)mark('リン脂質二重層',vec(.82,-.34,1.04),1,'#215758');
  if(ox)protein(p,t,false);
 }
 // Ball-and-stick C2H5OH. The hydroxyl is on the water-facing end.
 function ethanol(at,side,slope,t,index){
  const rot=new T.Euler(.23*sin(t+index),.5*cos(.73*t+index),slope+(side<0?PI:0),'YXZ');
  const pt=(x,y,z)=>vec(x,y,z).applyEuler(rot).add(at);
  const o=pt(0,0,0),a=pt(-.158,-.26,0),b=pt(.039,-.524,.006);
  bond(o,a,.05,navy);bond(a,b,.058,navy);
  for(const [base,points] of [[o,[pt(.205,-.036,0)]],[a,[pt(-.287,-.265,.19),pt(-.286,-.268,-.19)]],[b,[pt(.157,-.518,.2),pt(.157,-.52,-.2),pt(-.102,-.727,0)]]]){
   for(const q of points){bond(base,q,.033,0x91a6b4);bead(q,.085,white)}
  }
  bead(o,.141,red);bead(a,.148,navy);bead(b,.148,navy);
 }
 // The colored patch denotes chemical modification, not protein cutting or disappearance.
 function protein(p,t,capsid){
  const changed=ease(.39,.68,p);
  if(capsid){
   for(let i=-3;i<=3;i++)for(let row=0;row<3;row++){
    const x=i*1.83+(row%2)*.7,z=-1.5+row*1.32,y=-.88-.049*x*x;
    for(let j=0;j<3;j++){
     const a=TAU*j/3;
     for(let q=0;q<9;q++){
      const b=a+q*.97,c=(i===0&&row===2&&j===0&&q>=6&&p>.55)?amber:j===0?0x5f9fc2:j===1?0x93bfde:0x477baa;
      bead(vec(x+.36*cos(a)+.13*cos(b),y+(q-4)*.265+.08*sin(2*a)+.03*sin(t+q),z+.34*sin(a)+.18*sin(b)),.434,c,.42,.435);
     }
    }
   }
  }else{
   for(let j=0;j<3;j++){
    const a=TAU*j/3;
    for(let q=0;q<=32;q++){
     const b=q*1.31+a+t*.095,f=ease(20,26,q);
     const at=vec((.28+.16*f)*cos(a)+.127*sin(b),-2.16+q*.139+.036*cos(t*.85+q),.26+.37*sin(a)+.13*cos(b));
     const c=(j===0&&q>=28&&p>.53)?amber:[0x9674c1,0x7651ab,0xb299d4][j];
     bead(at,.204+.175*f,c,.21+.09*f,.198+.16*f)
    }
   }
  }
  const site=vec(.46,capsid?.51:2.34,capsid?1.5:.79);
  const sulfur=site.clone().add(vec(.49,.26,.17)),methyl=sulfur.clone().add(vec(.41,-.24,.06));
  bond(site,sulfur,.083,0x806b4a);bead(site,.194,navy);bond(sulfur,methyl,.081,0x806b4a);bead(methyl,.212,navy);
  bead(sulfur,.204,changed>.5?amber:0xf4c631);
  const oxygen=sulfur.clone().add(vec(-.06,.35,.13));
  if(changed>.001){
   const q=sulfur.clone().lerp(oxygen,changed);
   bond(sulfur,q,.064,0x975634);bead(q,.166*changed,red);
  }
  for(let i=0;i<6;i++){
   const reach=ease(.04,.425,p),loss=ease(.415,.58,p);
   const at=vec(3.58+.16*cos(t),3.4+.12*sin(t),1.23);
   if(i===0)at.lerp(oxygen,reach);else at.set([-4.12,-2.35,4.5,2.78,-.75][i-1]+.27*cos(t*.91+i),3.63-.4*(i%3)-reach*(capsid?1.77:1.19)+.16*sin(t+i),.75*cos(i));
   const s=i===0?1-loss:1;
   if(s>.03){
    const angle=.44*sin(i+t*.79);
    const h=vec(-.26,.02,0).applyAxisAngle(vec(0,0,1),angle).multiplyScalar(s).add(at);
    const cl=vec(.103,.387,0).applyAxisAngle(vec(0,0,1),angle).multiplyScalar(s).add(at);
    bond(h,at,.045*s,0x778692);bond(at,cl,.054*s,0x708566);bead(h,.122*s,white);bead(at,.165*s,red);bead(cl,.235*s,green);
   }
   if(!i){aimLocal.copy(at);mark(p>.52?'酸化した部位':'次亜塩素酸',p>.52?oxygen:at,1,'#976109')}
  }
  if(capsid)mark('カプシド',vec(-2,.1,1.28),0,'#356a9b');
  mark(capsid?'表面のタンパク質':'膜タンパク質',vec(-.22,capsid?-.72:1.56,.76),2,'#7456a3');
 }
 function annotate(visible){
  const nodes=stage.querySelectorAll('.tagline');
  for(const [slot,node] of Array.from(nodes).entries()){
   const info=anchors.find(a=>a.slot===slot);
   if(!info||!visible){node.hidden=true;continue}
   const v=info.at.applyMatrix4(root.matrixWorld).project(view);
   const x=(1+v.x)*W*.5,y=(1-v.y)*H*.5;
   node.hidden=x<5||x>W-5||y<4||y>H-4;
   if(node.hidden)continue;
   if(node.lastElementChild.textContent!==info.name)node.lastElementChild.textContent=info.name;
   const left=slot%2===0,top=slot<2;
   const tx=left?max(W*.195,62):W-max(W*.195,62);
   const ty=top?23:H-24;
   node.style.left=tx+'px';node.style.top=ty+'px';node.style.color=info.fill;
   const l=node.firstElementChild;l.style.width=Math.hypot(x-tx,y-ty)+'px';l.style.transform='rotate('+Math.atan2(y-ty,x-tx)+'rad)';
  }
 }
 function scale(f){zoom=max(.63,min(4.8,zoom*f))}
 function rotate(dx,dy){root.quaternion.premultiply(new T.Quaternion().setFromEuler(new T.Euler(dy*.009,dx*.009,0,'YXZ'))).normalize()}
 canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0016));request()};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)};
 canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>pointers.delete(e.pointerId);
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointermove=e=>{
  const a=pointers.get(e.pointerId);if(!a)return;
  const dx=e.clientX-a.clientX,dy=e.clientY-a.clientY;
  if(pointers.size===2){
   const other=Array.from(pointers.values()).find(v=>v!==a),dist=v=>max(1,Math.hypot(v.clientX-other.clientX,v.clientY-other.clientY));
   scale(dist(e)/dist(a));offsetX+=dx*.5;offsetY-=dy*.5;
  }else if(e.shiftKey||e.buttons===2){offsetX+=dx;offsetY-=dy}
  else rotate(dx,dy);
  pointers.set(e.pointerId,e);request();
 };
 canvas.onkeydown=e=>{const pair={ArrowUp:[0,-12],ArrowDown:[0,12],ArrowLeft:[-12,0],ArrowRight:[12,0]}[e.key];if(pair){e.preventDefault();rotate(...pair);request()}};
 let latest,scheduled=false;
 function request(){if(scheduled||!latest)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;draw(latest)})}
 function draw(opts){
  if(!W||!H)return;
  const {method,p,time,labels,follow,adeno}=opts;
  anchors.length=0;aimLocal.set(0,0,0);
  if(adeno)protein(p,time,true);else membrane(method,p,time);
  links.end();spheres.end();
  const magnify=follow&&method!=='none';
  aim.copy(aimLocal).applyQuaternion(root.quaternion);
  const unit=min(W/(W<510?12.5:14.3),(H-44)/8.5)*zoom*(magnify?1.94:1);
  root.position.set(offsetX/unit-(magnify?aim.x:0),offsetY/unit-(magnify?aim.y:0),0);
  view.right=W/(2*unit);view.left=-view.right;view.top=H/(2*unit);view.bottom=-view.top;view.updateProjectionMatrix();
  renderer.render(scene,view);annotate(labels);
 }
 new ResizeObserver(request).observe(stage);
 return {show(o){latest=o;request()},reset(){reset();request()},scale(f){scale(f);request()},economy(){quality=.72;resize();request()}};
};
