// Fallback for browsers without a WebGL context. Rasterize the viewer's actual
// Three.js meshes, instance transforms and vertex colours into a depth buffer.
// The camera is orthographic, with a fixed direction along negative Z.
window.makeOrganelleProjection=function(canvas,T){
 'use strict';
 const ctx=canvas.getContext('2d');
 if(!ctx)throw Error('Canvas context unavailable');
 const {min,max,ceil,floor,sqrt}=Math;
 const matrix=new T.Matrix4(),normal=new T.Matrix3(),color=new T.Color();
 let width,height,frame,depth,pixels,ratio=1;
 let screen=new Float32Array(0);
 const gamma=new Uint8Array(4097);
 for(let j=0;j<gamma.length;j++){
  const c=j/4096;
  gamma[j]=Math.round(255*(c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055));
 }
 function putSize(w,h){
  const scale=min(1.35,ratio,sqrt(560000/(w*h)));
  width=canvas.width=max(1,Math.round(w*scale));
  height=canvas.height=max(1,Math.round(h*scale));
  frame=ctx.createImageData(width,height);
  pixels=frame.data;depth=new Float32Array(width*height);
 }
 function draw(geo,m,world,ic,unit){
  const p=geo.attributes.position.array,n=geo.attributes.normal?.array;
  const c=m.vertexColors?geo.attributes.color?.array:null;
  const idx=geo.index?.array,el=world.elements;
  const a=m.opacity,em=m.emissive;
  const red=m.color.r*ic.r,green=m.color.g*ic.g,blue=m.color.b*ic.b;
  if(screen.length<p.length*2)screen=new Float32Array(p.length*2);
  const s=screen,nt=normal.getNormalMatrix(world).elements;
  let left=width,right=0,top=height,bottom=0;
  for(let i=0;i<p.length;i+=3){
   const j=2*i,x=p[i],y=p[i+1],z=p[i+2];
   const X=s[j]=width*.5+unit*(x*el[0]+y*el[4]+z*el[8]+el[12])-.5;
   const Y=s[j+1]=height*.5-unit*(x*el[1]+y*el[5]+z*el[9]+el[13])-.5;
   s[j+2]=x*el[2]+y*el[6]+z*el[10]+el[14];
   left=min(left,X);right=max(right,X);top=min(top,Y);bottom=max(bottom,Y);
   let light=1,glint=0;
   if(n&&!m.isMeshBasicMaterial){
    const u=n[i],v=n[i+1],w=n[i+2];
    const nx=u*nt[0]+v*nt[3]+w*nt[6],ny=u*nt[1]+v*nt[4]+w*nt[7],nz=u*nt[2]+v*nt[5]+w*nt[8];
    const mag=(nz<0?-1:1)/sqrt(nx*nx+ny*ny+nz*nz+1e-16);
    const sun=max(0,(-.43*nx+.69*ny+.58*nz)*mag);
    const rim=max(0,(.78*nx+.32*ny-.49*nz)*mag);
    light=.38+.83*sun+.39*rim+.13*ny*mag;
    let h=max(0,(-.24*nx+.38*ny+.893*nz)*mag);
    h*=h;h*=h;h*=h;h*=h;glint=.13*h*h;
   }
   s[j+3]=gamma[min(4096,max(0,((red*(c?c[i]:1)*light+(em?.r||0)+glint)*4096)|0))];
   s[j+4]=gamma[min(4096,max(0,((green*(c?c[i+1]:1)*light+(em?.g||0)+glint)*4096)|0))];
   s[j+5]=gamma[min(4096,max(0,((blue*(c?c[i+2]:1)*light+(em?.b||0)+glint)*4096)|0))];
  }
  if(right<0||left>=width||bottom<0||top>=height)return;
  const start=geo.drawRange.start,end=min(start+geo.drawRange.count,idx?idx.length:p.length/3);
  for(let t=start;t<end;t+=3){
   const A=(idx?idx[t]:t)*6,B=(idx?idx[t+1]:t+1)*6,C=(idx?idx[t+2]:t+2)*6;
   const ax=s[A],ay=s[A+1],bx=s[B],by=s[B+1],cx=s[C],cy=s[C+1];
   const x0=max(0,ceil(min(ax,bx,cx))),x1=min(width-1,floor(max(ax,bx,cx)));
   if(x0>x1)continue;
   const y0=max(0,ceil(min(ay,by,cy))),y1=min(height-1,floor(max(ay,by,cy)));
   if(y0>y1)continue;
   const area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
   if(area===0||(m.side===T.FrontSide&&area>0)||(m.side===T.BackSide&&area<0))continue;
   const dx1=(cy-ay)/area,dy1=(ax-cx)/area,dx2=(ay-by)/area,dy2=(bx-ax)/area;
   for(let y=y0;y<=y1;y++){
    let l1=(x0-ax)*dx1+(y-ay)*dy1,l2=(x0-ax)*dx2+(y-ay)*dy2;
    for(let x=x0,i=y*width+x;x<=x1;x++,i++,l1+=dx1,l2+=dx2){
     const l0=1-l1-l2;
     if(l0<-.00001||l1<-.00001||l2<-.00001)continue;
     const z=l0*s[A+2]+l1*s[B+2]+l2*s[C+2];
     if(z<=depth[i])continue;
     const j=i*4;
     if(a>=.999){
      depth[i]=z;
      pixels[j]=l0*s[A+3]+l1*s[B+3]+l2*s[C+3];
      pixels[j+1]=l0*s[A+4]+l1*s[B+4]+l2*s[C+4];
      pixels[j+2]=l0*s[A+5]+l1*s[B+5]+l2*s[C+5];
      pixels[j+3]=255;
     }else{
      const keep=pixels[j+3]/255*(1-a),opacity=a+keep;
      for(let k=0;k<3;k++)pixels[j+k]=(pixels[j+k]*keep+(l0*s[A+k+3]+l1*s[B+k+3]+l2*s[C+k+3])*a)/opacity;
      pixels[j+3]=opacity*255;
     }
    }
   }
  }
 }
 function render(scene,camera){
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  const unit=width/(camera.right-camera.left),glass=[];
  pixels.fill(0);depth.fill(-Infinity);
  function object(q){
   const g=q.geometry,m=q.material;
   if(q.isInstancedMesh){
    for(let i=0;i<q.count;i++){
     q.getMatrixAt(i,matrix);matrix.premultiply(q.matrixWorld);
     color.setRGB(1,1,1);if(q.instanceColor)q.getColorAt(i,color);
     draw(g,m,matrix,color,unit);
    }
   }else draw(g,m,q.matrixWorld,color.setRGB(1,1,1),unit);
  }
  scene.traverseVisible(q=>{
   if(!q.isMesh||!q.material.visible||q.material.opacity<=0)return;
   if(q.material.opacity<.999)glass.push(q);else object(q);
  });
  glass.sort((a,b)=>a.renderOrder-b.renderOrder||a.matrixWorld.elements[14]-b.matrixWorld.elements[14]);
  glass.forEach(object);ctx.putImageData(frame,0,0);
 }
 return {render,setSize:putSize,setPixelRatio:r=>{ratio=r}};
};
