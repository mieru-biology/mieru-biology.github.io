'use strict';
window.makeVirusView=function(stage,type){
 const T=THREE,canvas=document.createElement('canvas'),overlay=document.createElement('canvas');
 stage.prepend(canvas,overlay);overlay.className='labelCanvas';canvas.tabIndex=0;canvas.setAttribute('aria-label','ウイルス立体図。ドラッグで回転、ピンチで拡大。');
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.1,80);camera.position.z=20;
 scene.add(new T.HemisphereLight(0xe9faff,0xcab7a4,1.9),new T.AmbientLight(0xffffff,.36));const sun=new T.DirectionalLight(0xfff3df,2.3),rim=new T.DirectionalLight(0xc5e8ff,1.5);sun.position.set(-4,6,5);rim.position.set(3,3,-4);scene.add(sun,rim);
 const build=k=>k==='t4'?buildT4(T):buildVirus(k,T);
 let model=build(type);scene.add(model.root);let zoom=1,dirty=true,W,H,opts={cut:true,transparent:false,labels:true,damage:0,t:0},active=true;
 const c=overlay.getContext('2d'),vec=new T.Vector3(),pointers=new Map();
 function size(){W=stage.clientWidth;H=stage.clientHeight;if(!W||!H)return;const ratio=Math.min(1.7,devicePixelRatio);renderer.setPixelRatio(ratio);renderer.setSize(W,H,false);overlay.width=W*ratio;overlay.height=H*ratio;c.setTransform(ratio,0,0,ratio,0,0);dirty=true}
 function draw(){if(!dirty||!W||!H)return;const k=Math.min(W,H-20)/(8.2/zoom);camera.left=-W/2/k;camera.right=-camera.left;camera.top=H/2/k;camera.bottom=-camera.top;camera.updateProjectionMatrix();model.update(opts);renderer.render(scene,camera);c.clearRect(0,0,W,H);
  if(opts.labels&&model.annotate)model.annotate(c,camera,W,H);
  else if(opts.labels){
   const labels=model.labels.filter(([s])=>opts.cut||opts.transparent||!(/DNA|RNA・|M1/.test(s)));
   const font=W<480?11:13;c.font='600 '+font+'px system-ui';c.textBaseline='middle';c.textAlign='center';
   let visible=labels.map(([name,p])=>{vec.copy(p).applyMatrix4(model.root.matrixWorld).project(camera);return {name,x:(vec.x+1)*W/2,y:(1-vec.y)*H/2}}).filter(({x,y})=>x>0&&x<W&&y>0&&y<H);
   const sides=[[],[]];visible.sort((a,b)=>a.y-b.y).forEach((r,i)=>sides[(r.x>W*.5?1:0)].push(r));
   for(let side=0;side<2;side++)for(let i=0;i<sides[side].length;i++){let {name,x,y}=sides[side][i],w=c.measureText(name).width+12,tx=side?W-w/2-8:w/2+8,ty=20+(H-66)*(i+.5)/sides[side].length;ty=Math.max(16,Math.min(H-34,ty));if(W<260){tx=W/2;ty=20+i*24}c.strokeStyle='#4b756e';c.lineWidth=1;c.beginPath();c.moveTo(tx,ty);c.lineTo(x,y);c.stroke();c.beginPath();c.arc(x,y,2.5,0,2*Math.PI);c.fillStyle='#24604d';c.fill();c.fillStyle='#fffffff2';c.fillRect(tx-w/2,ty-11,w,22);c.strokeStyle='#bdd1cb';c.strokeRect(tx-w/2,ty-11,w,22);c.fillStyle='#254438';c.fillText(name,tx,ty)}
  }dirty=false
 }
 new ResizeObserver(size).observe(stage);size();
 function scale(f){zoom=Math.min(3.4,Math.max(.65,zoom*f));dirty=true}
 function rotate(dx,dy){model.root.quaternion.premultiply(new T.Quaternion().setFromEuler(new T.Euler(dy*.009,dx*.009,0,'YXZ'))).normalize();dirty=true}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)};canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);canvas.onpointermove=e=>{let a=pointers.get(e.pointerId);if(!a)return;if(pointers.size===2){const other=Array.from(pointers.values()).find(p=>p!==a),dist=p=>Math.max(1,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY));scale(dist(e)/dist(a))}else rotate(e.clientX-a.clientX,e.clientY-a.clientY);pointers.set(e.pointerId,e)};canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0015))};canvas.onkeydown=e=>{const dirs={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]};if(dirs[e.key]){e.preventDefault();rotate(...dirs[e.key])}};
 const io=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;if(active)dirty=true});io.observe(stage);
 function loop(){if(active&&!document.hidden)draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
 return {set(o){Object.assign(opts,o);dirty=true},scale,reset(){zoom=1;model.root.quaternion.identity();dirty=true},switchType(type){const items=new Set();model.root.traverse(o=>{if(o.geometry)items.add(o.geometry);if(o.material)items.add(o.material);if(o.isInstancedMesh)items.add(o)});scene.remove(model.root);items.forEach(x=>x.dispose());model=build(type);scene.add(model.root);zoom=1;dirty=true}}
}
