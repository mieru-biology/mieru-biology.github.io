// Axis +X is the swimming direction. Six fixed sites are distributed around the rod.
// axial position, azimuth, splay angle, free helix phase, centreline arc length
const swimSites=[
 [ 1.28, .21, .345, .62,15.45],
 [-.28,1.58, .45, -1.1,14.68],
 [ .65,2.84, .325, .52,15.48],
 [-1.36,3.86,.142, 1.24,14.18],
 [ .49,4.66, .62, -.66,15.05],
 [-.96,5.61, .145,-1.70,14.78]
];
const T=THREE, V=T.Vector3,Q=T.Quaternion, X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1);
const {sin,cos,PI,sqrt,hypot,min,max,abs}=Math,TAU=PI*2,lim=(x,a=0,b=1)=>min(b,max(a,x));
function ease(x){x=lim(x);return x*x*(3-2*x)}
const range=(a,b,v)=>ease((v-a)/(b-a)),lerp=(a,b,w)=>a+(b-a)*w;
const vecs=n=>Array.from({length:n},()=>new V());
function rotation(a,r){return new Q().setFromAxisAngle(a,r)}
function makeTube(parent,name,n,r,color){
 const sides=9,geo=new T.BufferGeometry(),pts=vecs(n),tris=[];
 const pos=new T.BufferAttribute(new Float32Array(n*sides*3),3).setUsage(T.DynamicDrawUsage);
 const norm=new T.BufferAttribute(new Float32Array(n*sides*3),3).setUsage(T.DynamicDrawUsage);
 const cs=[],sn=[];
 for(let j=0;j<sides;j++){cs.push(cos(TAU*j/sides));sn.push(sin(TAU*j/sides))}
 for(let i=1;i<n;i++)for(let j=0;j<sides;j++){
   let a=(i-1)*sides+j,b=(i-1)*sides+(j+1)%sides;
   tris.push(a,b,a+sides,b,b+sides,a+sides);
 }
 geo.setAttribute('position',pos);geo.setAttribute('normal',norm);geo.setIndex(tris);
 const material=new T.MeshPhongMaterial({color,shininess:36,specular:0x456670});
 const m=new T.Mesh(geo,material);m.name=name;m.frustumCulled=false;parent.add(m);m.userData.points=pts;
 const tang=new V(),B=new V(),N=new V();
 function update(){
  for(let i=0;i<n;i++){
   const p=pts[i];
   tang.subVectors(pts[min(i+1,n-1)],pts[max(i-1,0)]).normalize();
   if(!i)N.copy(abs(tang.y)<.92?Y:Z);
   B.crossVectors(tang,N).normalize();N.crossVectors(B,tang).normalize();
   for(let j=0;j<sides;j++){
    const a=cs[j],b=sn[j],x=a*N.x+b*B.x,y=a*N.y+b*B.y,z=a*N.z+b*B.z;
    const k=i*sides+j;pos.setXYZ(k,p.x+r*x,p.y+r*y,p.z+r*z);norm.setXYZ(k,x,y,z);
   }
  }
  pos.needsUpdate=norm.needsUpdate=true;
 }
 return {pts,material,update,m};
}
const threads=['#14877f','#24839a','#08786f','#2b9d92','#246c82','#38a294'];
// Reuse the atlas envelope, pili and rotary motors. Replace only the
// spread filaments and their axes for an unobstructed full-body view.
function swimmingBody(buildBacteria){
 const cell=buildBacteria(T,'negative',{flagCount:6}).group;
 const surfaces=['outer','capsule','pili','motor'];
 for(const group of [...cell.children])if(!surfaces.includes(group.name))cell.remove(group);
 const outer=cell.getObjectByName('outer');
 for(const child of [...outer.children])if(child.userData.cutRim||child.name==='outer-membrane-LPS')outer.remove(child);
 swimSites.forEach(([x,a],i)=>{
  const motor=cell.getObjectByName('motor-'+(i+1));
  motor.position.set(x,0,0);motor.quaternion.setFromUnitVectors(Y,new V(0,cos(a),sin(a)));
 });
 return cell;
}
function buildScene(buildBacteria){
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-10,10,6,-6,.1,160);
 camera.position.z=60;
 const stage=new T.Group(),heading=new T.Group(),cell=swimmingBody(buildBacteria);
 stage.add(heading);heading.add(cell);scene.add(stage);
 const shell=cell.getObjectByName('hydrated-capsule');shell.material.opacity=.21;
 cell.getObjectByName('outer-membrane').material.color.set('#53b5a5');
 cell.getObjectByName('outer-membrane').material.specular.set(0x48605b);
 cell.getObjectByName('outer-membrane').material.shininess=19;
 scene.add(new T.HemisphereLight(0xf7ffff,0xb9b4d2,1.35));
 const key=new T.DirectionalLight(0xfff6e1,1.65);key.position.set(-4,8,7);scene.add(key);
 const rim=new T.DirectionalLight(0xdffff8,1.7);rim.position.set(4,2,-6);scene.add(rim);
 const fill=new T.DirectionalLight(0xfff3db,.32);fill.position.set(5,-2,3);scene.add(fill);
 const filaments=swimSites.map(([x,a,angle,phase,length],index)=>{
   const rotor=cell.getObjectByName('motor-'+(index+1)),turning=rotor.children.filter(m=>['basal-ring-C','basal-ring-MS','drive-shaft','rotor'].includes(m.name));
   const n=new V(0,cos(a),sin(a)),base=new V(x,0,0);
   const thread=makeTube(cell,'thread-'+(index+1),147,.048,threads[index]);
   const hook=makeTube(cell,'hook-'+(index+1),14,.073,'#efab37');
   const root=base.clone().addScaledVector(n,1.784),elbow=base.clone().addScaledVector(n,2.125);
   const chain=vecs(202),dist=new Float32Array(chain.length);
   const marker=new T.Mesh(new T.SphereGeometry(.121,18,12),new T.MeshPhongMaterial({color:0xffbf32,specular:0xfff8c4,shininess:20}));
   marker.renderOrder=6;marker.material.depthWrite=false;marker.material.transparent=true;
   marker.name='mark-'+(index+1);cell.add(marker);
   const tip=new T.Mesh(new T.SphereGeometry(.048,9,6),thread.material);cell.add(tip);
   const normalColor=new T.Color(threads[index]),accent=new T.Color('#e78220'),red=new T.Color('#ea5741');
   return {thread,hook,root,elbow,n,base,marker,tip,turning,chain,dist,normalColor,accent,red};
 });
 return {stage,scene,heading,cell,camera,filaments};
}
function initial(){
 return {mode:'still', play:false, age:0,spin:0,roll:0,travel:0,loc:new V(),drift:new V(),yaw:0,tilt:0,split:0,reverse:0,
   reversePhase:0,turnStart:0,turnTime:0,baseHeading:0,targetHeading:0,pair:[0,3],rate:1,highlight:false,
   cam:new Q().setFromEuler(new T.Euler(.11,.205,0)),follow:false,zoom:1,view:'oblique',v:0,returnTilt:0,queued:false};
}
const turnDuration=4.8;
function chooseMode(s,mode){
 if(mode==='still'){
   const keep={rate:s.rate,highlight:s.highlight,cam:s.cam,zoom:s.zoom,view:s.view,follow:s.follow};
   Object.assign(s,initial(),keep);return;
 }
 if(s.mode==='return'&&s.split>.001){
   s.queued=mode==='turn';s.play=true;return;
 }
 if(mode==='turn'){
   if(s.mode==='turn'&&s.turnTime<turnDuration){s.play=true;return}
   s.turnStart=max(s.age,3.45);s.turnTime=s.age-s.turnStart;
   s.baseHeading=s.yaw;s.targetHeading=s.yaw>.10?-.41:.59;
   const rr=s.roll+(.167*TAU*.86)*(max(0,-s.turnTime)+.95);
   const dot=swimSites.map(a=>cos(a[1]+rr));s.pair=[dot.indexOf(max(...dot)),dot.indexOf(min(...dot))];
   s.reversePhase=s.spin;
 }
 if(mode==='run'&&s.mode==='turn'&&s.split>.001){
   s.baseHeading=s.targetHeading=s.yaw;
   s.turnTime=3.55-1.05*invertEase(s.split);
   s.turnStart=s.age-s.turnTime;
   s.returnTilt=s.tilt;s.mode='return';s.queued=false;s.play=true;return;
 }
 s.mode=mode;s.play=true;
}
function invertEase(v){return .5-Math.sin(Math.asin(1-2*lim(v))/3)}
function advance(s,delta){
 if(!s.play||s.mode==='still')return;
 const n=max(1,Math.ceil(delta*90)),dt=delta/n;
 for(let k=0;k<n;k++){
  s.age+=dt;
  const turning=s.mode==='turn'||s.mode==='return',t=s.age-s.turnStart;
  s.turnTime=t;
  if(turning){
   s.split=range(.26,1.31,t)*(1-range(2.50,3.55,t));
   s.reverse=range(.06,.36,t)*(1-range(2.12,2.54,t));
   s.yaw=lerp(s.baseHeading,s.targetHeading,range(.77,2.66,t));
   s.tilt=s.mode==='turn' ? .21*sin(PI*range(.7,2.9,t)):s.returnTilt*(1-range(2.5,3.55,t));
   if(s.mode==='return'&&t>=3.55){
     s.mode='run';s.tilt=0;s.split=0;s.reverse=0;
     if(s.queued){s.queued=false;chooseMode(s,'turn')}
   }
   if(t>=turnDuration){s.mode='run';s.reverse=0;s.split=0;s.tilt=0}
  }else{s.reverse=0;s.split=0;s.tilt=0}
  const dSpin=TAU*.86*dt*range(0,.52,s.age);
  s.spin+=dSpin;s.roll+=dSpin*.167*(1-.54*s.split);
  s.reversePhase+=dSpin*(1-2*s.reverse);
  if(!turning||t<0)s.reversePhase=s.spin;
  s.v=range(.52,2.96,s.age)*(1-.96*s.split);
  const d=s.v*dt*3.13;s.travel+=d;
  s.loc.x+=cos(s.yaw)*cos(s.tilt)*d;s.loc.y+=sin(s.yaw)*cos(s.tilt)*d;s.loc.z-=sin(s.tilt)*d;
  if(!s.follow&&d>0){
    const forward=new V(cos(s.yaw)*cos(s.tilt),sin(s.yaw)*cos(s.tilt),-sin(s.tilt)).applyQuaternion(s.cam);
    s.drift.addScaledVector(forward,d);
  }
 }
}
function animateFilaments(obj,s){
 const K=TAU/5.23, roll=s.roll;
 for(let i=0;i<6;i++){
  const [x0,a,fan,freePhase,L]=swimSites[i];
  const {thread,hook,elbow,root,marker,tip,turning,chain,dist,normalColor,accent,red}=obj.filaments[i];
  const selected=s.pair.includes(i),breakaway=selected?s.split:0;
  const inverse=selected?s.reverse:0,col=thread.material.color;
  col.copy(normalColor);if(i===0&&s.highlight)col.copy(accent);
  col.lerp(red,max(breakaway,inverse));
  for(const m of turning)m.rotation.y=(selected?s.reversePhase:s.spin)+roll;
  const da=cos(a),db=sin(a);
  const hOpen=1-range(.1+i*.046,2.02+i*.046,s.age);
  const angle=hOpen*fan+breakaway*.93*(.29+(i%2)*.052),ux=-cos(angle),ur=sin(angle);
  const hx=elbow.x+.24*ux,hr=2.125+.24*ur;
  for(let j=0;j<hook.pts.length;j++){
   const u=j/(hook.pts.length-1);
   hook.pts[j].copy(root).lerp(elbow,2*u-u*u).addScaledVector(X,.24*ux*u*u).addScaledVector(obj.filaments[i].n,.24*ur*u*u);
  }
  hook.update();
  // Remesh by fixed arc length. Shared helix phase is measured from the rear pole.
  const fanSpin=s.spin+roll+a, invSpin=s.reversePhase+roll+a;
  for(let j=0;j<chain.length;j++){
   const u=j*.084;
   const spread=1-range(.08+i*.046+.05*u,2.02+i*.046+.05*u,s.age);
   const detach=breakaway*(.93+.07*range(0,3,u));
   const open=lim(spread+detach);
   const th=fan*spread+detach*(.29+(i%2)*.052),ct=cos(th),st=sin(th);
   const ax=hx-u*ct,reach=hr+u*st;
   const gather=range(1.48,6.20,-ax)*(1-open);
   const radial=reach*(1-gather);
   const phi=K*(u-hx)-fanSpin+freePhase*spread;
   const phiRev=-1.40*K*u-invSpin+freePhase;
   const half=range(.09,1.87,u);
   const amp=(.191+.304*(open+gather))*half;
   const pre=amp*(1-detach),post=.353*half*detach;
   const yy=pre*cos(phi)+post*cos(phiRev),zz=pre*sin(phi)+post*sin(phiRev);
   const lane=.197*gather,twist=.14*sin(.6*ax-s.spin);
   const rx=radial+lane*cos(twist)+ct*yy,rz=lane*sin(twist)+zz;
   let x=ax+st*yy, y=da*rx-db*rz, z=db*rx+da*rz;
   if(x> -3.53){
    const dx=max(0,abs(x)-1.6),minR=sqrt(max(0,1.936**2-dx*dx)),r=hypot(y,z);
    const correction=(sqrt((r-minR)**2+.011)+minR-r)*.5*range(-3.53,-3.01,x)*range(0,1,u);
    if(r>0){y*=1+correction/r;z*=1+correction/r}
   }
   const p=chain[j].set(x,y,z);
   if(j)dist[j]=dist[j-1]+p.distanceTo(chain[j-1]);
   if(dist[j]>L+.01)break;
  }
  for(let j=0,b=1;j<thread.pts.length;j++){
   const l=L*j/(thread.pts.length-1);
   while(b<dist.length-1&&dist[b]<l)b++;
   thread.pts[j].lerpVectors(chain[b-1],chain[b],lim((l-dist[b-1])/(dist[b]-dist[b-1])));
  }
  thread.update();tip.position.copy(thread.pts.at(-1));
  marker.visible=s.highlight&&i===0;
  if(i===0&&s.highlight)marker.material.depthTest=s.age<2.7||s.split>.12;
  marker.position.copy(thread.pts[117]);
 }
}
function projectScene(obj,s,ratio,dt=0){
 const {heading,stage,cell,camera,filaments}=obj;
 heading.quaternion.copy(rotation(Z,s.yaw)).multiply(rotation(Y,s.tilt));
 cell.quaternion.copy(rotation(X,s.roll));
 stage.quaternion.copy(s.cam);
 if(s.follow)stage.quaternion.multiply(heading.quaternion.clone().invert());
 const forward=heading.quaternion.clone().premultiply(stage.quaternion);
 const f=X.clone().applyQuaternion(forward),q=cell.quaternion.clone().premultiply(forward);
 const screen=new V();
 let x1=-1.6*abs(f.x)-2.42,x2=-x1,y1=-1.6*abs(f.y)-2.42,y2=-y1;
 function enclose(p,r=.28){
   x1=min(x1,p.x-r);x2=max(x2,p.x+r);y1=min(y1,p.y-r);y2=max(y2,p.y+r);
 }
 // Reserve negative space in front of the cell for the direction arrow.
 enclose(f.clone().multiplyScalar(5.45),.35);
 for(const fil of filaments)for(let j=0;j<fil.thread.pts.length;j+=2)
    enclose(screen.copy(fil.thread.pts[j]).applyQuaternion(q));
 enclose(f.clone().multiplyScalar(-14.8),.86);
 // Ease into tracking after the initial forward swim.
 const offset=lerp(-1.53,.3,range(0,11.5,s.travel));
 let mx=(x1+x2)*.5-offset*f.x,my=(y1+y2)*.5-offset*f.y;
 const h=obj.uiHeight||720;
 const vertical=max(ratio<1.5?1.48:1.195,1/(1-(h<375?109:96)/max(h,214))+.045);
 let width=max((x2-x1)*1.105,(y2-y1)*ratio*vertical,6.45);
 width=max(width,2.10*max(x2-mx,mx-x1),2*ratio*max(y2-my,my-y1)*(vertical-.03));
 if(dt>0&&obj.frame){
   const prev=obj.frame,w=1-Math.exp(-dt*4.2);
   mx=lerp(prev.x,mx,w);my=lerp(prev.y,my,w);
   width=lerp(prev.width,width,w);
   width=max(width,2.06*max(x2-mx,mx-x1,ratio*(y2-my)*(vertical-.096),ratio*(my-y1)*(vertical-.096)));
 }
 obj.frame={x:mx,y:my,width};
 width/=s.zoom;
 const focus=lim(1-1/s.zoom);
 mx*=1-focus;my*=1-focus;
 camera.left=-width/2;camera.right=width/2;camera.top=width/ratio/2;camera.bottom=-camera.top;
 camera.updateProjectionMatrix();
 stage.position.set(-mx,-my,0);
 stage.updateMatrixWorld(true);
 return {f,width,mx,my};
}
function backdrop(ctx,W,H,s,obj,proj){
 const {f,width,mx,my}=proj,k=W/width;
 const x=W*.5-k*mx,y=H*.5+k*my;
 ctx.clearRect(0,0,W,H);ctx.save();
 const g=ctx.createRadialGradient(.54*W,.48*H,H*.07,W*.5,H*.53,hypot(W,H)*.60);
 g.addColorStop(0,'#fcfefc');g.addColorStop(.66,'#eff8f5');g.addColorStop(1,'#e3f2f1');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // Suspended particles give a stationary spatial reference while the camera tracks the cell.
 const travel=s.drift;
 const scale=min(W,H);
 let r=4172;
 function random(){r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296}
 const wrap=(p,a)=>(p%a+a)%a;
 for(let i=0;i<98;i++){
   const z=random(),parallax=(.38+z*.58);
   const px=wrap(random()*W*1.06-travel.x*W*.043*parallax-mx*k*.48,W*1.06)-W*.03;
   const py=wrap(random()*H*1.06+travel.y*W*.043*parallax+my*k*.48,H*1.06)-H*.03;
   const rr=(.0014+.0033*z*z)*scale;
   ctx.globalAlpha=.148+random()*.23;ctx.fillStyle=z>.88?'#77b7ad':'#8bbeb8';
   ctx.beginPath();ctx.arc(px,py,rr,0,TAU);ctx.fill();
   if(i%9===0){ctx.beginPath();ctx.arc(px,py,rr*2,0,TAU);ctx.lineWidth=max(1,rr*.30);ctx.strokeStyle='#86bfb6';ctx.stroke()}
 }
 ctx.globalAlpha=1;
 const e=hypot(f.x,f.y);
 if(s.v>.05&&e>.78){
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(-f.y,f.x));
   const a=(2.56+1.66*e)*k,b=a+k*(.73+.47*s.v);
   ctx.lineWidth=max(1.9,scale*.005);ctx.globalAlpha=s.v*range(.78,.94,e);ctx.strokeStyle='#298978';
   ctx.lineCap='round';ctx.lineJoin='round';
   ctx.beginPath();ctx.moveTo(a,0);ctx.lineTo(b,0);ctx.moveTo(b-.29*k,-.25*k);ctx.lineTo(b,0);ctx.lineTo(b-.29*k,.25*k);ctx.stroke();ctx.restore();
 }
 ctx.restore();
}
function phaseOf(s){
 if(s.mode==='still')return 'still';
 if(s.age<2.76)return 'joining';
 if(s.mode==='turn'||s.mode==='return'){
  if(s.turnTime>=.06&&s.turnTime<2.38)return 'peeling';
  if(s.turnTime>=2.38&&s.turnTime<3.62)return 'rejoin';
  if(s.turnTime>=3.62)return 'newrun';
 }
 return 'run';
}

export {T,Q,X,Y,Z,PI,lim,range,hypot,min,max,rotation,buildScene,initial,chooseMode,advance,animateFilaments,projectScene,backdrop,phaseOf};
