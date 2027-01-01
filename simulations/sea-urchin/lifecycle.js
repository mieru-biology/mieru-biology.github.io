'use strict';
// All coordinates are in the same frame as the prism. +X is the larva's
// anatomical left. The oral pole of the juvenile points along its local -Y.
function makeLifeCycle(larva){
 const T=THREE,root=new T.Group(),carrier=new T.Group(),bud=new T.Group(),Z=new T.Vector3(0,0,1);
 const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
 let body;
 carrier.add(larva.root);root.add(carrier,bud);
 const floor=new T.Group();
 const bed=new T.Mesh(new T.CircleGeometry(1.24,80),new T.MeshBasicMaterial({
  color:0xc3ae86,transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide
 }));
 bed.rotation.x=-Math.PI/2;floor.add(bed);
 const sand=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({
  color:0xad9667,transparent:true,depthWrite:false,opacity:.35
 }),112);
 const grain=new T.Object3D();
 for(let k=0;k<112;k++){
  const a=2.39996*k,d=1.21*Math.sqrt((k+.5)/112),r=.005+.01*Math.sin(k*11.48)**2;
  grain.position.set(d*Math.cos(a),.001,d*Math.sin(a));grain.scale.set(r*1.5,r*.35,r);
  grain.rotation.y=a;grain.updateMatrix();sand.setMatrixAt(k,grain.matrix);
 }
 floor.add(sand);root.add(floor);
 function update(t,opt,clock){
  const land=ease((t-17)/.97),absorb=ease((t-18.03)/.96),grow=ease(t-19);
  const tilt=-Math.PI*.5*land,stage=t<=12?t:t<=13?12+.64*(t-12):t<14?12.64+.36*(t-13):Math.min(16,t-1);
  const highlighted=t>=15.1&&t<18.95&&opt.rudiment;
  const k=.22*ease((t-15.10)/1.02)+.135*ease((t-16.10)/.93)+.245*land+.4*absorb;
  const v=new T.Vector3(.225,-.245,-.014).applyAxisAngle(Z,tilt);
  // Place the primary podia on the substratum, then keep them there as
  // the rudiment everts and the larval tissues recede on its aboral side.
  bud.rotation.z=Math.PI/2+tilt;bud.scale.setScalar(k);
  bud.position.copy(v).lerp(new T.Vector3(0,-.58+.58*k,0),land);
  // Lift the oblique oral surface during the roll. Otherwise the longest
  // podium could cross the floor before the animal reaches the substrate.
  bud.position.y+=land*(.61*k*Math.cos(land*Math.PI/2)+.13*(1-land));
  const shrink=(1-.32*land)*(1-ease((t-18.21)/.78));
  carrier.scale.setScalar(shrink);carrier.rotation.z=tilt;
  carrier.position.copy(bud.position).addScaledVector(v,-shrink);
  carrier.position.y+=land*(.115+.26*absorb);carrier.position.x+=land*.08*(1-absorb);
  bud.visible=k>.003;carrier.visible=shrink>.006;
  const opacity=ease((t-17.28)/.66)*ease((opt.eye.y+.035)/.11);
  floor.visible=opacity>.003&&opt.mode!=='cut';floor.position.y=-.58-.2*grow;
  bed.material.opacity=.245*opacity;sand.material.opacity=.44*opacity;
  let labels=[];
  if(carrier.visible){
   const lopt={...opt,absorption:ease((t-18.04)/.78),focusAmount:highlighted?ease((t-15.1)/.7):0,symmetry:opt.symmetry&&t<17.8,mode:highlighted&&opt.mode==='outer'?'xray':opt.mode};
   const labs=larva.update(stage,lopt,clock);
   if(t<=17){
    labels=labs.filter(([name])=>!(t>15.8&&['胃','肛門'].includes(name))&&!(t>16.5&&['後背腕','口前腕'].includes(name)));
   }else if(t<18.67){
    carrier.updateMatrix();
    const p=larva.guide.armTip.clone().applyMatrix4(carrier.matrix);
    labels.push(['幼生の腕',...p.toArray()]);
   }
  }
  if(bud.visible){
   if(!body){body=makeUrchinBody();bud.add(body.root)}
   const bopt={...opt,rudiment:highlighted,symmetry:t>=17.8&&opt.symmetry,
      eye:opt.eye.clone().applyAxisAngle(Z,-bud.rotation.z)};
   const parts=body.update(t,bopt,clock);
   bud.updateMatrix();
   if(t<18.56&&t>15.35)labels.push(['成体原基',...bud.position.toArray()]);
   for(const [name,x,y,z] of parts){
    if(t<16.58||(t<18.56&&name!=='第一管足'))continue;
    const p=new T.Vector3(x,y,z).applyMatrix4(bud.matrix);
    labels.push([name,...p.toArray()]);
   }
  }
  return labels;
 }
 return {root,larva,guide:larva.guide,bud,update,tips:()=>body.primaryTips.map(v=>v.clone().applyMatrix4(bud.matrix))};
}

// Reuse the very same geometry and clock conventions in the two observation
// modes. The main loop is suspended while the dialog owns the scene.
const openLifeDialog=(()=>{
 let buffer;
 return function open(id,model,main,scene,camera,models,onDone){
  const T=THREE,$=k=>document.getElementById(k),dialog=$('lifeDialog'),pair=id==='compare';
  const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
  const steps=Array.from($('lifeSteps').children),seek=$('lifeSeek'),play=$('lifePlay'),marks=$('lifeMarks');
  const captions=[
   '幼生の左側を拡大しています。胃のそばにある金色の部分が、稚ウニの体のもとになる成体原基です。',
   '成体原基から伸びる青緑色の部分が第一管足です。中心のまわりに何本並んでいますか。',
   '幼生は左側を下にして着底します。第一管足が海底につき、幼生の腕は上に残っています。',
   '成体原基が外に現れ、幼生の腕が吸収されていきます。第一管足の位置にも注目しましょう。',
   '稚ウニになりました。管足や棘が見えます。回転させて、海底につく5本の第一管足をもう一度確かめましょう。'
  ];
  const soft=!main.isWebGLRenderer;
  if(!buffer){
   const node=document.createElement('canvas'),opts={alpha:true,antialias:true};
   const context=!soft&&(node.getContext('webgl2',opts)||node.getContext('webgl',opts));
   buffer=context?new T.WebGLRenderer({...opts,context,canvas:node}):makeSoftware(node);
  }
  $('pairScene').hidden=!pair;$('detailScene').hidden=pair;
  $('lifeTitle').textContent=pair?'幼生と成体を比較':'変態を拡大';
  dialog.showModal();dialog.scrollTop=0;
  const cards=(pair?['lifeYoung','lifeMature']:['lifeLens']).map(k=>({el:$(k),az:0,elv:0}));
  let t=16,playing=false,dirty=true,previous=0,frame=0,clock=0,active=-1;
  const plane=new T.Plane(),eye=new T.Vector3(),center=new T.Vector3();
  function setTime(time){
   t=time;seek.value=t;
   const ix=t<16.5?0:t<17.31?1:t<18.3?2:t<18.86?3:4;
   if(ix!==active){
    active=ix;steps.forEach((b,i)=>b.setAttribute('aria-pressed',ix===i));
    $('lifeStory').textContent=captions[ix];seek.setAttribute('aria-valuetext',steps[ix].textContent);
   }
   dirty=true;
  }
  function setPlay(v){playing=v;play.textContent=v?'一時停止':t>=19?'もう一度':'再生';dirty=true}
  function reset(){for(const card of cards)card.az=card.elv=0;dirty=true}
  seek.oninput=()=>{setTime(+seek.value);setPlay(false)};
  play.onclick=()=>{if(!playing&&t>=19){reset();setTime(16)}previous=0;setPlay(!playing)};
  steps.forEach(b=>b.onclick=()=>{reset();setTime(+b.dataset.at);setPlay(false)});
  marks.oninput=()=>{dirty=true};
  dialog.querySelectorAll('.lifeReset').forEach(b=>b.onclick=reset);
  const watch=new ResizeObserver(()=>{dirty=true});
  for(const card of cards){
   const el=card.el;watch.observe(el);
   let pt;
   el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pt=[e.clientX,e.clientY]};
   el.onpointermove=e=>{
    if(!pt||!el.hasPointerCapture(e.pointerId))return;
    const s=3.3/Math.min(el.clientWidth,el.clientHeight);
    card.az-=(e.clientX-pt[0])*s;card.elv+=(e.clientY-pt[1])*s;pt=[e.clientX,e.clientY];dirty=true;
   };
   el.onlostpointercapture=()=>{pt=null};
  }
  models.forEach(m=>m.root.visible=m===model);
  function paint(card,i){
   const node=card.el,w=node.clientWidth,h=node.clientHeight;if(!(w*h))return;
   const factor=Math.min(soft?1.05:2,devicePixelRatio||1,Math.sqrt((soft?350000:1450000)/(w*h)));
   const W=Math.floor(w*factor),H=Math.floor(h*factor);
   if(node.width!==W||node.height!==H){node.width=W;node.height=H}
   if(buffer.domElement.width!==W||buffer.domElement.height!==H)buffer.setSize(W,H,false);
   const at=pair?i?20:14:t,turn=ease((t-17.03)/.88),finish=ease((t-18.33)/.67);
   const az=card.az+(pair?0:1.32+.25*ease(t-16)-1.82*turn+.54*finish);
   const el=Math.min(1.5706,Math.max(-1.5706,card.elv+(pair?i?-1.5706:.12:.06+.07*turn+.27*finish)));
   eye.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
   const opt={plane,eye,software:soft,mode:'outer',color:pair&&!i,rudiment:!pair,symmetry:pair&&marks.checked,motionFoot:!pair,labels:false};
   model.update(at,opt,clock);
   center.copy(model.bud.position);
   if(pair)center.set(0,0,0);
   else center.y+=.075*turn*(1-finish);
   const radius=pair?1.165:.276+.095*ease(t-16)+.41*turn+.154*finish;
   const scale=Math.min(W,H)/(2*radius);
   camera.left=-W/2/scale;camera.right=-camera.left;camera.top=H/2/scale;camera.bottom=-camera.top;
   camera.updateProjectionMatrix();camera.position.copy(center).addScaledVector(eye,6);
   camera.lookAt(center);camera.updateMatrixWorld();buffer.render(scene,camera);
   const ctx=node.getContext('2d');ctx.clearRect(0,0,W,H);ctx.drawImage(buffer.domElement,0,0,W,H);
   // Mark the actual positions of the five moving tips only when seen
   // face-on. The rings disappear as the larva starts to turn.
   if(!pair&&at>16.54&&at<17.24&&eye.x>.87){
    const a=ease((at-16.54)/.23)*ease((17.24-at)/.16);
    ctx.save();ctx.globalAlpha=a;ctx.strokeStyle='#006958';ctx.lineWidth=1.7*factor;
    ctx.shadowColor='#fff';ctx.shadowBlur=2.5*factor;
    for(const tip of model.tips()){
     const p=tip.project(camera);ctx.beginPath();
     ctx.arc(W*(1+p.x)/2,H*(1-p.y)/2,Math.max(9*factor,scale*.033),0,Math.PI*2);
     ctx.stroke();
    }
    ctx.restore();
   }
  }
  function tick(now){
   if(!dialog.open)return;
   frame=requestAnimationFrame(tick);
   if(document.hidden){previous=0;return}
   if(!dirty&&(!playing&&(pair||matchMedia('(prefers-reduced-motion: reduce)').matches)||now-previous<(playing?24:75)))return;
   const dt=previous?Math.min(.16,(now-previous)/1000):0;clock+=dt;previous=now;
   if(playing){setTime(Math.min(19,t+dt*Number($('lifeRate').value)/5.3));if(t>=19)setPlay(false)}
   cards.forEach(paint);dirty=false;
  }
  $('lifeClose').onclick=()=>dialog.close();
  dialog.onclose=()=>{cancelAnimationFrame(frame);watch.disconnect();setPlay(false);onDone()};
  dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
  setTime(16);setPlay(false);frame=requestAnimationFrame(tick);
 };
})();
