// Orthographic software renderer. All tube paths use the live 3D scene.
// Coordinates are in physical pixels; larger z is nearer to the viewer.
export function makeFallback(canvas,T){
  const ctx=canvas.getContext('2d'), skin=document.createElement('canvas');
  const ink=skin.getContext('2d'), pi2=Math.PI*2;
  const hairs=new WeakMap(),spots=[];
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  // Small, fixed surface markings help show the cell's counter-rotation.
  for(let i=0;i<160;i++){
    const a=2.399963*i,x=6.42*((i*.434781)%1-.5);
    const r=Math.sqrt(1.735**2-Math.max(0,Math.abs(x)-1.6)**2);
    spots.push(V(x,Math.cos(a)*r,Math.sin(a)*r));
  }
  let bitmap;
  function setSize(w,h){canvas.width=w;canvas.height=h;}
  function render(scene,camera){
    const W=canvas.width,H=canvas.height;
    ctx.clearRect(0,0,W,H);
    scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
    const cell=scene.getObjectByName('bacterial-cell-3d');
    if(!cell||!cell.visible)return;
    const k=W*.5*camera.projectionMatrix.elements[0];
    const view=new T.Matrix4().set(k,0,0,W*.5*(1+camera.projectionMatrix.elements[12]),
      0,-k,0,H*.5*(1-camera.projectionMatrix.elements[13]),0,0,k,0,0,0,0,1).multiply(camera.matrixWorldInverse);
    const transform=obj=>new T.Matrix4().multiplyMatrices(view,obj.matrixWorld);
    const cm=transform(cell),o=V(0,0,0).applyMatrix4(cm),axis=V(1,0,0).applyMatrix4(cm).sub(o);
    const scale=axis.length(); if(scale<1e-6)return;
    axis.divideScalar(scale);
    const A=Math.hypot(axis.x,axis.y),C=axis.z,ux=A?axis.x/A:1,uy=A?axis.y/A:0;
    const r=1.73*scale,h=1.6*scale,end=h*A;
    // Exact front surface of a capsule, for occlusion of the six threads.
    function visible(p,extra=0){
      const dx=p.x-o.x,dy=p.y-o.y,x=ux*dx+uy*dy,y=ux*dy-uy*dx;
      const d=r*r-y*y;
      if(d<=0)return true;
      const dxCap=Math.max(0,Math.abs(x)-end);
      if(dxCap*dxCap>d)return true;
      const q=Math.sqrt(d),t=x+C*q;
      const side=t>=end?1:t<=-end?-1:0;
      const z=side?side*C*h+Math.sqrt(Math.max(0,d-(x-side*end)**2)):(C*x+q)/A;
      return p.z-o.z+extra>=z;
    }
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    // Directional lighting on the full cylinder and the two hemispheres.
    ctx.save();ctx.translate(o.x,o.y);ctx.rotate(Math.atan2(uy,ux));
    ctx.beginPath();ctx.moveTo(-end,0);ctx.lineTo(end+.0001,0);
    ctx.strokeStyle='rgba(113,226,206,.29)';ctx.lineWidth=3.78*scale;ctx.stroke();
    const density=Math.min(1.25,188/r),R=r*density,E=end*density;
    const w=2*Math.ceil(R+E+2),b=2*Math.ceil(R+2);
    if(!bitmap||skin.width!==w||skin.height!==b){
      skin.width=w;skin.height=b;bitmap=ink.createImageData(w,b);
    }
    const buf=bitmap.data;buf.fill(0);
    const lx=-.36*ux-.66*uy,ly=.36*uy-.66*ux;
    for(let v=0;v<b;v++){
      const y=v+.5-b/2,dist=R*R-y*y;
      if(dist< -R)continue;
      const q=Math.sqrt(Math.max(0,dist)),ny=y/R;
      for(let j=0;j<w;j++){
        const x=j+.5-w/2,edge=Math.max(0,Math.abs(x)-E),d=dist-edge*edge;
        if(d< -R)continue;
        const t=x+C*q;
        let nx,nz;
        if(t>=E||t<=-E){
          nx=(x+(t>=E?-E:E))/R;
          nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny));
        }else{nx=-C*q/R;nz=A*q/R;}
        const light=lx*nx+ly*ny+.66*nz;
        const diffuse=.19+.81*Math.max(0,(light+.5)/1.5);
        let spec=Math.max(0,.548*(light+nz));
        spec*=spec;spec*=spec;spec*=spec;spec*=spec;
        const glow=spec*spec*35+14*(1-nz)**2;
        const idx=(v*w+j)*4;
        buf[idx]=13+74*diffuse+glow;
        buf[idx+1]=45+134*diffuse+glow;
        buf[idx+2]=54+113*diffuse+glow;
        buf[idx+3]=255*Math.min(1,.5+d/(2*R));
      }
    }
    ink.putImageData(bitmap,0,0);
    ctx.drawImage(skin,-w/(2*density),-b/(2*density),w/density,b/density);
    ctx.restore();
    function dot(p,size,color){
      ctx.beginPath();ctx.arc(p.x,p.y,size,0,pi2);ctx.fillStyle=color;ctx.fill();
    }
    for(const [idx,s] of spots.entries()){
      const p=s.clone().applyMatrix4(cm);
      if(visible(p))dot(p,(.011+.004*(idx%5))*scale,idx%3?'rgba(244,255,250,.17)':'rgba(1,63,71,.21)');
    }
    const pore=cell.getObjectByName('trimeric-porins');
    if(pore&&pore.visible){
      const pos=pore.geometry.attributes.position,m=transform(pore);
      for(let i=0;i+107<pos.count;i+=108){
        const p=V(0,0,0).fromBufferAttribute(pos,i+24).lerp(V(0,0,0).fromBufferAttribute(pos,i+30),.5).applyMatrix4(m);
        if(!visible(p))continue;
        dot(p,.055*scale,'rgba(12,68,82,.46)');
        dot(p,.025*scale,'rgba(186,238,218,.49)');
      }
    }
    const strokes=[];
    function tube(ob,path,rad,base,lit=true){
      if(!ob||!ob.visible||!path?.length)return;
      const m=transform(ob),width=Math.max(1.05,2*rad*scale);
      let last,active=null;
      for(const local of path){
        const p=local.clone().applyMatrix4(m);
        if(last){
          const mid=p.clone().lerp(last,.5);
          if(!visible(mid,width*.18)){active=null;}
          else{
            if(!active||active.path.length>=5){
              active={path:[last],z:mid.z,width,base,lit};strokes.push(active);
            }
            active.path.push(p);
          }
        }
        last=p;
      }
    }
    const pili=cell.getObjectByName('pili');
    if(pili?.visible)for(const hair of pili.children){
      const g=hair.geometry?.parameters;
      if(!g?.path)continue;
      if(!hairs.has(hair))hairs.set(hair,g.path.getPoints(7));
      tube(hair,hairs.get(hair),g.radius,'#6b7848',false);
    }
    for(let i=1;i<=6;i++){
      const motor=cell.getObjectByName('motor-'+i);
      if(motor){
        const m=transform(motor),p=V(0,1.779,0).applyMatrix4(m);
        if(visible(p)){
          const dir=p.clone().sub(V(0,1,0).applyMatrix4(m)).normalize();
          ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(dir.y,dir.x));
          ctx.scale(Math.max(.27,Math.abs(dir.z)),1);
          dot({x:0,y:0},.137*scale,'#39666d');dot({x:0,y:0},.092*scale,'#dfab58');ctx.restore();
        }
      }
      for(const type of ['thread','hook']){
        const obj=scene.getObjectByName(type+'-'+i);
        if(!obj)continue;
        tube(obj,obj.userData.points,type==='hook'?.074:.049,obj.material.color.getStyle());
      }
    }
    strokes.sort((a,b)=>a.z-b.z);
    for(const s of strokes){
      ctx.beginPath();ctx.moveTo(s.path[0].x,s.path[0].y);
      for(let j=1;j<s.path.length;j++)ctx.lineTo(s.path[j].x,s.path[j].y);
      ctx.lineWidth=s.width;ctx.strokeStyle=s.base;ctx.stroke();
      if(s.lit&&s.width>1.1){
        ctx.lineWidth=s.width*.49;ctx.strokeStyle='rgba(237,255,251,.24)';ctx.stroke();
      }
    }
    const mark=cell.getObjectByName('mark-1');
    if(mark?.visible){
     const p=V(0,0,0).applyMatrix4(transform(mark));
     if(visible(p)){dot(p,.128*scale,'#c5730a');dot(p,.105*scale,'#ffcb48');dot({x:p.x-.04*scale,y:p.y-.04*scale},.046*scale,'#fffcce')}
    }
    ctx.restore();
  }
  return {setSize,render};
}
