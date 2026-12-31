// The fixed oblique view lets the learner see the slice rotate relative to the animal axis.
// The live plane and the camera of the main 3D model use the same coordinates.
function drawUrchinLocator(canvas,plane,t,paint,larva){
 const key=[...plane.normal.toArray(),plane.constant,paint,t>11?t:Math.floor(t)].join('/');
 if(canvas.mapKey===key)return;
 canvas.mapKey=key;
 const ctx=canvas.getContext('2d'),V=THREE.Vector3;
 const {sin,cos,acos,atan2,hypot,sqrt,min,max,abs,PI}=Math;
 const az=.72,el=.35,eye=new V(-sin(az)*cos(el),-sin(el),cos(az)*cos(el));
 const right=new V(cos(az),0,sin(az)),down=right.clone().cross(eye);
 const project=p=>[right.dot(p),down.dot(p)];
 const n=plane.normal,center=n.clone().multiplyScalar(-plane.constant);
 const u=n.clone().cross(abs(n.y)>.994?new V(0,0,1):new V(0,1,0)).normalize();
 const v=u.clone().cross(n),sheet=new Path2D();
 let extent=1.86;
 for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const [x,y]=project(center.clone().addScaledVector(u,1.17*a).addScaledVector(v,1.15*b));
   extent=max(extent,abs(x)+.07,abs(y)+.07);
   sheet.lineTo(x,y);
 }
 sheet.closePath();
 const half=canvas.width/2,scale=half/extent;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.setTransform(scale,0,0,scale,half,half);ctx.lineJoin=ctx.lineCap='round';
 const disk=new Path2D();disk.arc(0,0,1,0,2*PI);
 function line(path,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path)}
 function fill(path,color){ctx.fillStyle=color;ctx.fill(path,'evenodd')}
 // For the cap axis·p >= d, the visible edge has eye·p >= 0.
 // Close that arc along the silhouette to paint only the exposed surface.
 function cap(axis,d){
   const [x,y]=project(axis),z=eye.dot(axis),h=hypot(x,y),a=atan2(y,x),r=sqrt(1-d*d);
   const edge=new Path2D(),area=new Path2D(),hidden=abs(d)>=h&&z*d<0;
   const angle=abs(d)>=h?PI:acos(max(-1,min(1,-z*d/(h*r))));
   for(let i=0;i<=88;i++){
     const f=angle*(i/44-1),p=h*d-z*r*cos(f),q=r*sin(f);
     edge.lineTo(cos(a)*p-sin(a)*q,sin(a)*p+cos(a)*q);
   }
   if(hidden){
     if(d<0)area.addPath(disk);
     return {edge,area,hidden};
   }
   area.addPath(edge);
   if(abs(d)<h){
     const b=acos(d/h);
     area.arc(0,0,1,a+b,a-b,true);
   }else if(z<0)area.addPath(disk);
   return {edge,area};
 }
 function plate(){
   fill(sheet,'#53b9ff66');line(sheet,'#117cbd',.05);
 }
 plate();
 // From the prism stage, project the actual outline of the larva.
 if(t>11){
   const shell=larva.root.children.find(o=>o.isMesh&&o.material.uniforms?.age);
   if(shell){
     const pos=shell.geometry.attributes.position,ix=shell.geometry.index.array;
     const path=new Path2D(),slice=new Path2D(),p=new V(),xy=[],d=[];
     for(let i=0;i<pos.count;i++){
       p.fromBufferAttribute(pos,i);xy.push(project(p));d.push(plane.distanceToPoint(p));
     }
     for(let i=0;i<ix.length;i+=3){
       const a=ix[i],b=ix[i+1],c=ix[i+2];
       // Only front-facing triangles are needed for a filled silhouette.
       const [x,y]=xy[a],[u,v]=xy[b],[k,l]=xy[c];
       if((u-x)*(l-y)<(v-y)*(k-x)){path.moveTo(x,y);path.lineTo(u,v);path.lineTo(k,l);path.closePath()}
       if((d[a]<0)===(d[b]<0)&&(d[a]<0)===(d[c]<0))continue;
       let first=true;
       for(const [j,m] of [[a,b],[b,c],[c,a]])if((d[j]<0)!=(d[m]<0)){
         const h=d[j]/(d[j]-d[m]),x=xy[j][0]+h*(xy[m][0]-xy[j][0]),y=xy[j][1]+h*(xy[m][1]-xy[j][1]);
         if(first)slice.moveTo(x,y);else slice.lineTo(x,y);
         first=false;
       }
     }
     ctx.fillStyle=paint?'#6dadd8c7':'#d79b50db';ctx.fill(path);plate();
     line(slice,'white',.10);line(slice,'#0d619c',.054);ctx.restore();return;
   }
 }
 const vegetal=new V(0,-1,0);
 fill(disk,paint?'#80c6ea':'#e8b467');
 if(paint){
   fill(cap(vegetal,t<5?0:t<8?.14:.48).area,'#ffc048');
   if(t>=5)fill(cap(vegetal,t<8?.84:.94).area,'#e3786c');
 }
 if(t>=2&&t<7){
   line(cap(new V(1,0,0),0).edge,'#7d562c99',.04);
   if(t>=3)line(cap(new V(0,0,1),0).edge,'#7d562c99',.04);
   if(t>=4)line(cap(vegetal,0).edge,'#7d562c99',.04);
 }else if(t>=9.56){
   fill(cap(vegetal,.972).area,'#8b4d37');
 }
 const light=ctx.createRadialGradient(-.34,-.41,.07,-.17,-.18,1.2);
 light.addColorStop(0,'#ffffff86');light.addColorStop(.56,'#ffffff09');light.addColorStop(1,'#4226145e');
 fill(disk,light);line(disk,'#624738',.045);
 const sign=eye.dot(n)>0?-1:1;
 const {area,edge,hidden}=cap(n.clone().multiplyScalar(sign),-sign*plane.constant);
 ctx.save();ctx.clip(area,'evenodd');plate();ctx.restore();
 // A deep cut can lie entirely behind the visible hemisphere.
 if(hidden)ctx.globalAlpha=.43;
 ctx.setLineDash([.18,.16]);line(edge,'#ffffff',.137);line(edge,'#00529e',.081);
 ctx.restore();
}
