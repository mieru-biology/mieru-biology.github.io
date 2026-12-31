(()=>{
'use strict';
// Low-power orthographic fallback. Rasterize the same THREE geometry in a
// transparent 2D canvas, including instance colours and the section plane.
function makeSoftware(canvas) {
  const T=THREE, ctx=canvas.getContext('2d',{alpha:true});
  const world=new T.Matrix4(), mv=new T.Matrix4(), clip=new T.Matrix4(),
    im=new T.Matrix4(), normal=new T.Matrix3(), ic=new T.Color();
  const srgb=new Uint8Array(4097);
  let textured=false,body=null;
  const grain=new Float32Array(128*128*128);let random=7319;
  for(let i=0;i<grain.length;i++){random=Math.imul(random,1664525)+1013904223|0;grain[i]=random/2147483648}
  function noise(x,y,z){
    let u=Math.floor(x),v=Math.floor(y),w=Math.floor(z);
    let a=x-u,b=y-v,c=z-w;
    let x0=u&127,x1=(u+1)&127,y0=(v&127)<<7,y1=((v+1)&127)<<7,z0=(w&127)<<14,z1=((w+1)&127)<<14;
    let p=grain[x0+y0+z0]*(1-a)+grain[x1+y0+z0]*a,q=grain[x0+y1+z0]*(1-a)+grain[x1+y1+z0]*a,
     r=grain[x0+y0+z1]*(1-a)+grain[x1+y0+z1]*a,s=grain[x0+y1+z1]*(1-a)+grain[x1+y1+z1]*a;
    return (p+(q-p)*b)*(1-c)+(r+(s-r)*b)*c;
  }
  for(let i=0;i<=4096;i++){
    const c=i/4096;
    srgb[i]=Math.round(255*(c<=.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-.055));
  }
  let w=0,h=0,cssW=0,cssH=0,dpr=1,scale=1,image,pix,depth,heads;
  let vs=new Float32Array(2048*11),nFrag=0,fc,fn,fz;
  let keyX=-.5,keyY=.65,keyZ=.57;
  const opaque=[],translucent=[];
  function setSize(width,height,style=true){
    cssW=Math.max(1,width);cssH=Math.max(1,height);
    scale=Math.min(dpr,2,Math.sqrt(900000/(cssW*cssH)));
    const nw=Math.max(1,Math.round(cssW*scale)),nh=Math.max(1,Math.round(cssH*scale));
    if(style&&canvas.style){canvas.style.width=cssW+'px';canvas.style.height=cssH+'px';}
    if(nw===w&&nh===h)return;
    canvas.width=w=nw;canvas.height=h=nh;
    image=ctx.createImageData(w,h);pix=image.data;
    depth=new Float32Array(w*h);heads=new Int32Array(w*h);
    fc=new Uint32Array(w*h+1);fn=new Int32Array(fc.length);fz=new Float32Array(fc.length);
  }
  function setPixelRatio(r){dpr=r||1;if(cssW)setSize(cssW,cssH,false);}
  function grow(){
    const n=Math.min(fc.length*2,5*w*h+1);
    if(n===fc.length)return;
    const c=new Uint32Array(n),z=new Float32Array(n),j=new Int32Array(n);
    c.set(fc);z.set(fz);j.set(fn);fc=c;fz=z;fn=j;
  }
  // Fragments are sorted independently along each ray. This matters for the
  // near / far walls of transparent, interpenetrating biological structures.
  function layer(p,z,r,g,b,a){
    const alpha=Math.min(255,Math.round(a));
    if(alpha<1)return;
    let first=heads[p],j=nFrag+1;
    if(j>=fc.length)grow();
    if(j>=fc.length){
      if(!first||fz[first]<=z)return;
      j=first;heads[p]=first=fn[first];
    } else nFrag=j;
    fc[j]=(alpha<<24)|((b+.5)<<16)|((g+.5)<<8)|((r+.5)|0);
    fz[j]=z;
    if(!first||fz[first]<z){fn[j]=first;heads[p]=j;return;}
    let i=first;
    while(fn[i]&&fz[fn[i]]>z)i=fn[i];
    fn[j]=fn[i];fn[i]=j;
  }
  function compose(){
    for(let p=0;p<heads.length;p++){
      let j=heads[p];if(!j)continue;
      const k=4*p;
      let r=pix[k],g=pix[k+1],b=pix[k+2],a=pix[k+3]/255;
      do{
        const u=fc[j],o=(u>>>24)/255,m=1-o;
        r=r*m+(u&255)*o;g=g*m+((u>>>8)&255)*o;
        b=b*m+((u>>>16)&255)*o;a=a*m+o;
      }while(j=fn[j]);
      pix[k]=r/a;pix[k+1]=g/a;pix[k+2]=b/a;pix[k+3]=255*a;
    }
  }
  // Eleven components per projected vertex: xy, depth, section distance,
  // front RGB, opacity and back RGB. Angles are camera-relative.
  function light(k,x,y,z,r,g,b,er,eg,eb,spec){
    const dot=x*keyX+y*keyY+z*keyZ;
    const d=.42+.095*y+.76*Math.max(0,dot)+.25*Math.max(0,.73*x+.38*y-.54*z);
    let highlight=Math.max(0,(dot+z)/Math.sqrt(2+2*keyZ));
    highlight*=highlight;highlight*=highlight;highlight*=highlight;
    highlight*=highlight;highlight*=highlight;
    const rim=1-Math.min(1,Math.abs(z)),edge=rim*rim*rim;
    const gloss=highlight*spec+edge*.055+(textured?.18*edge+.12*highlight*highlight*highlight:0);
    vs[k]=srgb[Math.max(0,Math.min(4096,((d*r+gloss+er)*4096)|0))];
    vs[k+1]=srgb[Math.max(0,Math.min(4096,((d*g+gloss+eg)*4096)|0))];
    vs[k+2]=srgb[Math.max(0,Math.min(4096,((d*b+gloss+.025*edge+eb)*4096)|0))];
  }
  function project(geo,mat,mesh,cam){
    const {position:pos,normal:nor,color:col}=geo.attributes,N=pos.count;
    if(vs.length<N*11)vs=new Float32Array(N*11);
    mv.multiplyMatrices(cam.matrixWorldInverse,world);
    clip.multiplyMatrices(cam.projectionMatrix,mv);normal.getNormalMatrix(mv);
    const m=clip.elements,n=normal.elements,ow=world.elements;
    const plane=mat.clippingPlanes?.[0];
    let px=0,py=0,pz=0,pc=1;
    if(plane){
      const {x,y,z}=plane.normal;
      px=ow[0]*x+ow[1]*y+ow[2]*z;py=ow[4]*x+ow[5]*y+ow[6]*z;
      pz=ow[8]*x+ow[9]*y+ow[10]*z;pc=ow[12]*x+ow[13]*y+ow[14]*z+plane.constant;
    }
    const shell=mat.userData?.softShell||(mat.isShaderMaterial&&mat.uniforms.fade);
    const edge=mat.uniforms?.edge?.value;
    const shaded=nor&&!mat.isMeshBasicMaterial&&(!mat.isShaderMaterial||!!mat.userData?.softColor||!!edge);
    const back=mat.side!==T.FrontSide;
    const color=mat.userData?.softColor||mat.color||mat.uniforms?.color?.value||mat.uniforms?.hue?.value;
    const r0=(color?.r??.87)*ic.r,g0=(color?.g??.62)*ic.g,b0=(color?.b??.36)*ic.b;
    const e=mat.emissive,ei=mat.emissiveIntensity??1;
    const er=(e?.r||0)*ei,eg=(e?.g||0)*ei,eb=(e?.b||0)*ei;
    const spec=.07+.24*(1-(mat.roughness??.48)),opacity=255*mat.opacity;
    const vertexColor=mat.vertexColors&&col;
    textured=!!mat.userData?.grain;body=pos.array;
    for(let i=0,k=0;i<N;i++,k+=11){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
      vs[k]=(m[0]*x+m[4]*y+m[8]*z+m[12]+1)*w*.5-.5;
      vs[k+1]=(1-m[1]*x-m[5]*y-m[9]*z-m[13])*h*.5-.5;
      vs[k+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
      vs[k+3]=px*x+py*y+pz*z+pc;
      let r=r0,g=g0,b=b0,alpha=opacity;
      if(vertexColor){
        r*=col.getX(i);g*=col.getY(i);b*=col.getZ(i);
        if(col.itemSize===4)alpha*=col.getW(i);
      }
      if(nor&&(shaded||shell)){
        const nx=nor.getX(i),ny=nor.getY(i),nz=nor.getZ(i);
        let ax=nx*n[0]+ny*n[3]+nz*n[6],ay=nx*n[1]+ny*n[4]+nz*n[7],az=nx*n[2]+ny*n[5]+nz*n[8];
        const inv=1/Math.sqrt(ax*ax+ay*ay+az*az||1);
        ax*=inv;ay*=inv;az*=inv;
        if(shell){
          const t=1-Math.abs(az),f=t*t;
          const l=Math.max(0,Math.min(1,.46+ay*.46-ax*.38));
          vs[k+4]=vs[k+8]=69+176*l;vs[k+5]=vs[k+9]=154+100*l;
          vs[k+6]=vs[k+10]=162+93*l;
          let high=Math.max(0,-ax*.47+ay*.69+az*.55);high*=high;high*=high;high*=high;high*=high;high*=high;
          alpha*=(.018+.38*f+.56*f*f*f*f+.4*high)*(mat.uniforms?.fade?.value??mat.uniforms?.alpha?.value??1);
        } else {
          if(edge?.isColor){
            const t=1-Math.abs(az),f=.67*t*t;
            r=r+(edge.r-r)*f;g=g+(edge.g-g)*f;b=b+(edge.b-b)*f;
            alpha=Math.min(244,alpha*(.89+1.85*t*t));
          }
          light(k+4,ax,ay,az,r,g,b,er,eg,eb,spec);
          if(back)light(k+8,-ax,-ay,-az,r,g,b,er,eg,eb,spec);
        }
      } else {
        vs[k+4]=vs[k+8]=srgb[Math.max(0,Math.min(4096,(r*4096)|0))];
        vs[k+5]=vs[k+9]=srgb[Math.max(0,Math.min(4096,(g*4096)|0))];
        vs[k+6]=vs[k+10]=srgb[Math.max(0,Math.min(4096,(b*4096)|0))];
      }
      vs[k+7]=alpha;
    }
  }
  function face(a,b,c,side,trans,reverse,ignoreZ){
    const v=vs;
    if(v[a+3]<0&&v[b+3]<0&&v[c+3]<0)return;
    const area=(v[b]-v[a])*(v[c+1]-v[a+1])-(v[c]-v[a])*(v[b+1]-v[a+1]);
    const front=(area<0)!==reverse;
    if((!front&&side===0)||(front&&side===1)||Math.abs(area)<1e-7)return;
    const off=front?4:8;
    // Sort the vertices from top to bottom. Scan-convert using half-open
    // intervals, so neighboring translucent triangles never double-blend.
    if(v[a+1]>v[b+1]){const t=a;a=b;b=t;}
    if(v[b+1]>v[c+1]){const t=b;b=c;c=t;}
    if(v[a+1]>v[b+1]){const t=a;a=b;b=t;}
    const ax=v[a],ay=v[a+1],bx=v[b],by=v[b+1],cx=v[c],cy=v[c+1];
    const top=Math.max(0,Math.ceil(ay)),bottom=Math.min(h,Math.ceil(cy));
    if(top>=bottom)return;
    const iAB=(bx-ax)/(by-ay||1),iAC=(cx-ax)/(cy-ay),iBC=(cx-bx)/(cy-by||1);
    const inv=1/((bx-ax)*(cy-ay)-(cx-ax)*(by-ay));
    const db=(cy-ay)*inv,dc=(ay-by)*inv;
    const da=v[a+3],dd1=v[b+3]-da,dd2=v[c+3]-da;
    const z0=v[a+2],dz1=v[b+2]-z0,dz2=v[c+2]-z0;
    const ra=v[a+off],ga=v[a+off+1],ba=v[a+off+2],oa=v[a+7];
    const dr1=v[b+off]-ra,dg1=v[b+off+1]-ga,db1=v[b+off+2]-ba,do1=v[b+7]-oa;
    const dr2=v[c+off]-ra,dg2=v[c+off+1]-ga,db2=v[c+off+2]-ba,do2=v[c+7]-oa;
    for(let y=top;y<bottom;y++){
      const x0=ax+(y-ay)*iAC,x1=y<by?ax+(y-ay)*iAB:bx+(y-by)*iBC;
      const start=Math.max(0,Math.ceil(Math.min(x0,x1))),end=Math.min(w,Math.ceil(Math.max(x0,x1)));
      let s=(start-ax)*db-(y-ay)*(cx-ax)*inv,t=(start-ax)*dc+(y-ay)*(bx-ax)*inv;
      for(let x=start,p=y*w+x;x<end;x++,p++,s+=db,t+=dc){
        if(da+s*dd1+t*dd2<0)continue;
        const z=z0+s*dz1+t*dz2;
        if(z>1||z< -1||(!ignoreZ&&z>depth[p]))continue;
        let r=ra+s*dr1+t*dr2,g=ga+s*dg1+t*dg2,bl=ba+s*db1+t*db2;
        if(textured&&!trans){
          const i=a/11*3,j=b/11*3,k=c/11*3,q=1-s-t;
          const X=body[i]*q+body[j]*s+body[k]*t,Y=body[i+1]*q+body[j+1]*s+body[k+1]*t,Z=body[i+2]*q+body[j+2]*s+body[k+2]*t;
          let detail=noise(X*138,Y*138,Z*138);
          let g0=noise(X*13,Y*13,Z*13)*9+noise(X*52,Y*52,Z*52)*12+detail*17+Math.max(0,detail-.57)*66;
          r+=g0*.86;g+=g0;bl+=g0*1.12;
        }
        if(trans)layer(p,ignoreZ?-2:z,r,g,bl,oa+s*do1+t*do2);
        else{
          depth[p]=z;
          const k=p*4;
          pix[k]=r;pix[k+1]=g;pix[k+2]=bl;pix[k+3]=255;
        }
      }
    }
  }
  function segment(a,b,radius,ignoreZ){
    const v=vs,x0=v[a],x1=v[b],y0=v[a+1],y1=v[b+1];
    if(v[a+3]<0&&v[b+3]<0)return;
    const pad=radius+.5;
    const top=Math.max(0,Math.ceil(Math.min(y0,y1)-pad)),bottom=Math.min(h-1,Math.floor(Math.max(y0,y1)+pad));
    const left=Math.max(0,Math.ceil(Math.min(x0,x1)-pad)),right=Math.min(w-1,Math.floor(Math.max(x0,x1)+pad));
    const dx=x1-x0,dy=y1-y0,inv=1/(dx*dx+dy*dy||1);
    for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
      const t=Math.max(0,Math.min(1,((x-x0)*dx+(y-y0)*dy)*inv)),s=1-t;
      if(v[a+3]*s+v[b+3]*t<0)continue;
      const ex=x-x0-t*dx,ey=y-y0-t*dy,f=pad-Math.sqrt(ex*ex+ey*ey);
      if(f<=0)continue;
      const p=y*w+x,z=v[a+2]*s+v[b+2]*t;
      if(z>1||z< -1||(!ignoreZ&&z>depth[p]+.000005))continue;
      layer(p,ignoreZ?-2:z,v[a+4]*s+v[b+4]*t,v[a+5]*s+v[b+5]*t,v[a+6]*s+v[b+6]*t,(v[a+7]*s+v[b+7]*t)*Math.min(1,f));
    }
  }
  // A full instanced SphereGeometry becomes an ellipsoid under its affine
  // transform. Solve the two screen equations directly for tiny nuclei to
  // avoid rasterizing hundreds of subpixel triangles per visible cell.
  function ellipsoid(geo,mat,cam,trans){
    mv.multiplyMatrices(cam.matrixWorldInverse,world);
    clip.multiplyMatrices(cam.projectionMatrix,mv);normal.getNormalMatrix(mv);
    const m=clip.elements,n=normal.elements,ow=world.elements;
    const x0=(1+m[12])*.5*w-.5,y0=(1-m[13])*.5*h-.5;
    const ax=m[0]*.5*w,ay=m[4]*.5*w,az=m[8]*.5*w;
    const bx=-m[1]*.5*h,by=-m[5]*.5*h,bz=-m[9]*.5*h;
    const R=geo.parameters.radius,R2=R*R;
    const dx=R*Math.sqrt(ax*ax+ay*ay+az*az),dy=R*Math.sqrt(bx*bx+by*by+bz*bz);
    if(dx>28||dy>28)return false;
    const xMin=Math.max(0,Math.ceil(x0-dx)),yMin=Math.max(0,Math.ceil(y0-dy));
    const xMax=Math.min(w-1,Math.floor(x0+dx)),yMax=Math.min(h-1,Math.floor(y0+dy));
    if(xMin>xMax||yMin>yMax)return true;
    let qx=ay*bz-az*by,qy=az*bx-ax*bz,qz=ax*by-ay*bx;
    const norm2=qx*qx+qy*qy+qz*qz;
    if(norm2<1e-20)return true;
    const ux=(by*qz-bz*qy)/norm2,uy=(bz*qx-bx*qz)/norm2,uz=(bx*qy-by*qx)/norm2;
    const vx=(qy*az-qz*ay)/norm2,vy=(qz*ax-qx*az)/norm2,vz=(qx*ay-qy*ax)/norm2;
    const f=(qx*m[2]+qy*m[6]+qz*m[10]>0?-1:1)/Math.sqrt(norm2);
    qx*=f;qy*=f;qz*=f;
    const plane=mat.clippingPlanes?.[0];
    let px=0,py=0,pz=0,pc=1;
    if(plane){
      const {x,y,z}=plane.normal;
      px=ow[0]*x+ow[1]*y+ow[2]*z;py=ow[4]*x+ow[5]*y+ow[6]*z;
      pz=ow[8]*x+ow[9]*y+ow[10]*z;pc=ow[12]*x+ow[13]*y+ow[14]*z+plane.constant;
      if(pc+R*Math.sqrt(px*px+py*py+pz*pz)<0)return true;
    }
    const r=mat.color.r*ic.r,g=mat.color.g*ic.g,b=mat.color.b*ic.b;
    textured=false;const e=mat.emissive,ei=mat.emissiveIntensity??1;
    const er=(e?.r||0)*ei,eg=(e?.g||0)*ei,eb=(e?.b||0)*ei;
    const spec=.07+.24*(1-(mat.roughness??.48)),alpha=255*mat.opacity;
    for(let y=yMin;y<=yMax;y++)for(let x=xMin;x<=xMax;x++){
      const sx=x-x0,sy=y-y0;
      let a=ux*sx+vx*sy,c=uy*sx+vy*sy,d=uz*sx+vz*sy;
      const rad=R2-a*a-c*c-d*d;if(rad<0)continue;
      const q=Math.sqrt(rad);a+=qx*q;c+=qy*q;d+=qz*q;
      if(pc+px*a+py*c+pz*d<0)continue;
      const p=y*w+x,z=m[2]*a+m[6]*c+m[10]*d+m[14];
      if(z>depth[p]||z< -1||z>1)continue;
      const nx=n[0]*a+n[3]*c+n[6]*d,ny=n[1]*a+n[4]*c+n[7]*d,nz=n[2]*a+n[5]*c+n[8]*d;
      const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz||1);
      light(0,nx*inv,ny*inv,nz*inv,r,g,b,er,eg,eb,spec);
      if(trans)layer(p,z,vs[0],vs[1],vs[2],alpha);
      else{
        depth[p]=z;
        const k=p*4;
        pix[k]=vs[0];pix[k+1]=vs[1];pix[k+2]=vs[2];pix[k+3]=255;
      }
    }
    return true;
  }
  function draw(mesh,cam,pass){
    const geo=mesh.geometry,idx=geo.index?.array,N=idx?idx.length:geo.attributes.position.count;
    const range=geo.drawRange,groups=Array.isArray(mesh.material)?geo.groups:null;
    const num=mesh.isInstancedMesh?mesh.count:1;
    for(let g=0;g<(groups?groups.length:1);g++){
      const group=groups?.[g],mat=group?mesh.material[group.materialIndex]:mesh.material;
      if(!mat||!mat.visible||mat.opacity<=0)continue;
      if(!!(mat.transparent||mat.userData?.softShell||!mesh.isMesh)!==pass)continue;
      const start=Math.max(range.start,group?.start||0);
      const end=Math.min(N,range.start+range.count,group?group.start+group.count:N);
      if(end<=start)continue;
      const sphere=mesh.isInstancedMesh&&geo.type==='SphereGeometry'&&geo.parameters.thetaLength>=Math.PI&&
        geo.parameters.phiLength>=Math.PI*2&&mat.side===0&&mat.depthTest&&!mat.vertexColors&&
        (mat.isMeshStandardMaterial||mat.isMeshPhongMaterial)&&start===0&&end===N;
      for(let instance=0;instance<num;instance++){
        if(mesh.isInstancedMesh){
          mesh.getMatrixAt(instance,im);world.multiplyMatrices(mesh.matrixWorld,im);
          if(mesh.instanceColor)mesh.getColorAt(instance,ic);else ic.setRGB(1,1,1);
        }else{world.copy(mesh.matrixWorld);ic.setRGB(1,1,1);}
        if(sphere&&ellipsoid(geo,mat,cam,pass))continue;
        project(geo,mat,mesh,cam);
        const noZ=!mat.depthTest;
        if(mesh.isMesh){
          const reverse=world.determinant()<0;
          if(idx)for(let i=start;i+2<end;i+=3)face(idx[i]*11,idx[i+1]*11,idx[i+2]*11,mat.side,pass,reverse,noZ);
          else for(let i=start;i+2<end;i+=3)face(i*11,(i+1)*11,(i+2)*11,mat.side,pass,reverse,noZ);
        } else {
          const r=Math.max(.4,(mesh.isPoints?mat.size:(mat.linewidth||1))*scale*.5);
          const skip=mesh.isLineSegments?2:1;
          for(let i=start;i<end;i+=skip){
            const j=mesh.isPoints?i:(i+1<end?i+1:mesh.isLineLoop?start:-1);
            if(j<0)break;
            segment((idx?idx[i]:i)*11,(idx?idx[j]:j)*11,r,noZ);
          }
        }
      }
    }
  }
  function render(scene,camera){
    if(!image)setSize(canvas.width||1,canvas.height||1,false);
    scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
    pix.fill(0);depth.fill(Infinity);heads.fill(0);nFrag=0;
    opaque.length=translucent.length=0;
    scene.traverseVisible(o=>{
      if(!(o.isMesh||o.isLine||o.isPoints)||!o.geometry?.attributes.position||!o.layers.test(camera.layers))return;
      const m=o.material;if(!m)return;
      if(Array.isArray(m)){opaque.push(o);translucent.push(o);}
      else if(!o.isMesh||m.transparent||m.userData?.softShell)translucent.push(o);
      else opaque.push(o);
    });
    for(let i=0;i<opaque.length;i++)draw(opaque[i],camera,false);
    for(let i=0;i<translucent.length;i++)draw(translucent[i],camera,true);
    if(nFrag)compose();
    ctx.putImageData(image,0,0);
  }
  return {domElement:canvas,setSize,setPixelRatio,render,getPixelRatio:()=>scale,dispose(){depth=heads=fc=fn=fz=vs=image=pix=null;}};
}

// A radial surface for each blastomere. A pair of caps covers one parent
// while the groove is shallow, then each cap folds back over its own contact face.
function makeCleavage(){
 const T=THREE, V=(...a)=>new T.Vector3(...a), PI=Math.PI,TAU=2*PI;
 const root=new T.Group(), cl=x=>Math.max(0,Math.min(1,x)),ease=x=>cl(x)**2*(3-2*cl(x)), mix=(a,b,p)=>a+(b-a)*p;
 const mat=(col,extra={})=>new T.MeshPhongMaterial({color:col,shininess:26,specular:0x333128,...extra});
 const add=(geo,m,par=root)=>{let o=new T.Mesh(geo,m);par.add(o);return o};
 const unit=new T.SphereGeometry(1,32,22);
 const ball=(radius,m,par=root)=>{let o=add(unit,m,par);o.scale.setScalar(radius);return o};
 const skinMat=()=>{let m=mat(0xffffff,{side:T.DoubleSide,vertexColors:true,shininess:19,specular:0x423529});
 m.userData.grain=true; m.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 bodyP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bodyP=position;');
   sh.fragmentShader='varying vec3 bodyP;\n'+`
   float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
   float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
   mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z);}
   `+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float g=vn(bodyP*8.5)*.18+vn(bodyP*52.)*.30+vn(bodyP*148.)*.35;
   diffuseColor.rgb*=.585+g;
   diffuseColor.rgb+=vec3(.115,.103,.09)*smoothstep(.71,.9,g);
   `).replace('#include <opaque_fragment>',`
   float rim=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
   outgoingLight+=vec3(.22,.15,.075)*rim*diffuseColor.rgb;
   #include <opaque_fragment>`);
 };return m};
 const shellM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{alpha:{value:1}},vertexShader:`
 varying vec3 vn;varying vec3 vp;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vn=normalMatrix*normal;vp=p.xyz;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 vn;varying vec3 vp;uniform float alpha;void main(){
 vec3 n=normalize(vn);float f=1.-abs(n.z);
 float shine=pow(max(0.,dot(n,normalize(vec3(-.5,.63,.42)))),44.);
 float shine2=pow(max(0.,dot(n,normalize(vec3(.42,-.39,.2)))),36.);
 vec3 col=mix(vec3(.55,.84,.91),vec3(.12,.42,.49),smoothstep(.8,1.,f));
 gl_FragColor=vec4(mix(col,vec3(1.),clamp(shine*3.+shine2*2.+smoothstep(.14,.94,n.y)*.65,0.,1.)),alpha*(.025+.48*pow(f,2.5)+.6*shine+.38*shine2));
 #include <colorspace_fragment>
 }`});shellM.userData.softShell=true;
 const shell=add(new T.SphereGeometry(1,100,72),shellM);shell.renderOrder=13;
 const layers=Array.from({length:7},()=>[]);
 function cell(k,r,y,a,s,kind,parent,weight=s){
  let c={p:V(Math.sin(a)*r,y,Math.cos(a)*r),s,kind,parent,w:weight,planes:[],a,id:layers[k].length};
  layers[k].push(c);return c;
 }
 // NF 1–6.5. Y points to the animal pole. The third furrow lies
 // above the equator, with the yolk-rich blastomeres below it.
 const egg=cell(0,0,0,0,1,0);
 for(let i of [-1,1]){
  let c=cell(1,.39,0,i*PI/2,1.14,0,egg);
  for(let j of [-1,1]){
   let a=i*PI/2+j*PI/4,four=cell(2,.51,0,a,1,0,c);
   let animal=cell(3,.50,.555,a,.82,1,four,.65),veg=cell(3,.50,-.164,a,.965,2,four,.746);
   for(let k of [-1,1]){
    let b=a+k*PI/8,an=cell(4,.53,.574,b,.792,1,animal,.65),ve=cell(4,.53,-.188,b,.934,2,veg,.746);
    let A=cell(5,.502,.732,b,.58,1,an,.45),B=cell(5,.502,.428,b,.559,1,an,.45);
    let C=cell(5,.502,-.012,b,.60,2,ve,.512),D=cell(5,.502,-.626,b,.672,2,ve,.512);
    // A representative, slightly staggered sixth division.
    for(let l of [-1,1]){
     cell(6,.406+l*.192,.777-l*.047,b,.421,1,A,.359);
     cell(6,.703,.427,b+l*PI/16,.441,1,B,.373);
     cell(6,.637,-.014,b+l*PI/16,.572,2,C,.435);
     cell(6,.423+l*.218,-.668+l*.066,b,.499,2,D,.421);
    }
   }
  }
 }
 // Weighted nearest-neighbour contacts keep unequal sisters separated.
 for(let layer of layers)for(let c of layer){
 let ps=layer.filter(v=>v!==c).map(v=>{
  let n=v.p.clone().sub(c.p),d=n.length();n.divideScalar(d);
  return {n,h:(d*d+c.w*c.w-v.w*v.w)/(2*d)-.00085,id:v.id}
 }).filter(pl=>pl.h<c.s*1.08).sort((a,b)=>a.h-b.h);
 c.planes=ps.slice(0,16);
 }
 // A rounded intersection of the envelope, local cell volume and cell-cell contacts.
 function radius(c,x,y,z,k){
 if(!k)return c.s;
 let p=c.p,b=p.x*x+p.y*y+p.z*z,R=1.008;
 let outer=Math.sqrt(b*b+R*R-p.lengthSq())-b;
 let sum=(1/outer)**14+(.977/c.s)**14;
 for(let {n,h} of c.planes){
 let v=n.x*x+n.y*y+n.z*z;if(v>0)sum+=(v/h)**14;
 }
 return sum**(-1/14);
 }
 function project(c,dir,k){return dir.clone().multiplyScalar(radius(c,dir.x,dir.y,dir.z,k)).add(c.p)}
 function grid(N,M){
 let geo=new T.BufferGeometry(),index=[];
 for(let b=0;b<M;b++)for(let a=0;a<N;a++){
 let i=b*N+a,j=b*N+(a+1)%N;index.push(i,i+N,j,j,i+N,j+N)}
 geo.setIndex(index);
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(N*(M+1)*3),3));
 geo.setAttribute('color',new T.BufferAttribute(new Float32Array(N*(M+1)*3),3));
 return geo;
 }
 function brightness(c,v,k){
 let d=Infinity,off=v.clone().sub(c.p);
 for(let pl of c.planes)d=Math.min(d,pl.h-pl.n.dot(off));
 return (.54+.46*ease(d/(c.s*.24)))*(.72+.28*ease((v.length()-.17)/.83));
 }
 const groups=[],dynamic=[],planes=[],nucl=[],rings=[];
 const nucmat=mat(0x99688d,{shininess:32,specular:0x775c6d}),dotmat=mat(0x643f62);
 const spindleM=new T.LineBasicMaterial({color:0xa77149,transparent:true,opacity:.67});
 const chromMat=mat(0x76345f);
 const ringM=mat(0xeb7341,{emissive:0x712513});
 const sectionMat=new T.MeshBasicMaterial({color:0x178981,side:T.DoubleSide,transparent:true,opacity:.18,depthWrite:false});
 const lineM=new T.LineBasicMaterial({color:0x117372,transparent:true,opacity:.82});

 function createLevel(k){
 const group=groups[k]=new T.Group();root.add(group);group.visible=false;
 const arr=dynamic[k]=[],nu=nucl[k]=[],plns=planes[k]=[],rgs=rings[k]=[];
 const N=[0,100,84,62,48,36,28][k],M=Math.floor(N*.53),lim=Math.floor(M*.78);
 for(let p of layers[k-1]){
 let pair=layers[k].filter(c=>c.parent===p),u=pair[0],v=pair[1];
 let axis=v?v.p.clone().sub(u.p).normalize():V(0,1,0);
 let b1=axis.clone().cross(Math.abs(axis.y)<.82?V(0,1,0):V(0,0,1)).normalize(),b2=axis.clone().cross(b1);
 let q=p.p.clone(),dist=v?u.p.distanceTo(v.p):0;
 if(v)q.addScaledVector(axis,(dist*dist+u.w*u.w-v.w*v.w)/(2*dist)-axis.dot(p.p.clone().sub(u.p)));
 // The intersection circle is not generally centred on the mother cell.
 function parentPoint(d){
 if(!v||p.p.distanceToSquared(q)<.00000001)return project(p,d,k-1);
 let lo=0,hi=p.s*2.2;
 for(let j=0;j<12;j++){
 let md=(lo+hi)*.5,z=q.clone().addScaledVector(d,md).sub(p.p),l=z.length();
 if(l<.0000001){lo=md;continue}z.divideScalar(l);
 if(l>radius(p,z.x,z.y,z.z,k-1))hi=md;else lo=md;
 }
 return q.clone().addScaledVector(d,lo);
 }
 if(v){
 let cont=Array.from({length:N},(_,i)=>parentPoint(b1.clone().multiplyScalar(Math.cos(TAU*i/N)).addScaledVector(b2,Math.sin(TAU*i/N))));
 let disk=new T.BufferGeometry().setFromPoints([q,...cont]);disk.setIndex(cont.flatMap((_,i)=>[0,i+1,(i+1)%N+1]));
 let pane=add(disk,sectionMat,group);pane.renderOrder=8;
 let loop=new T.LineLoop(new T.BufferGeometry().setFromPoints(cont),lineM);loop.renderOrder=9;group.add(loop);plns.push(pane,loop);
 let ring=add(new T.TorusGeometry(1,.023,6,N),ringM,group);
 ring.frustumCulled=false;ring.renderOrder=8;rgs.push({ring,p,q,cont,N,axis});
 }
 let n1=ball(1,nucmat,group),n2=ball(1,nucmat,group);
 for(let nn of [n1,n2]){let m=ball(.31,dotmat,nn);m.position.set(.24,.16,.52);nn.renderOrder=2}
 let sp=new T.Group();group.add(sp);sp.position.copy(q);sp.quaternion.setFromUnitVectors(V(1,0,0),axis);
 for(let j=0;j<8;j++){
 let a=j*TAU/8,dy=.23*Math.sin(a),dz=.23*Math.cos(a);
 let ln=new T.Line(new T.BufferGeometry().setFromPoints([V(-.67,0,0),V(-.34,dy*.76,dz*.76),V(0,dy,dz),V(.34,dy*.76,dz*.76),V(.67,0,0)]),spindleM);sp.add(ln);
 }
 let poles=[-1,1].map(f=>{
 let g=new T.Group();sp.add(g);
 for(let j=0;j<5;j++){let a=j*TAU/5;let ch=add(new T.CylinderGeometry(.022,.026,.148,6),chromMat,g);ch.position.set(0,.139*Math.sin(a),.139*Math.cos(a));ch.rotation.set(a+.35,0,f*(.48+.15*(j%2)));}
 return g});
 nu.push({n1,n2,p,u,v,sp,poles,q});
 for(let c of pair){
 let j=pair.indexOf(c),face=v?(j?1:-1):1;
 let geo=grid(N,M),m=skinMat(),mesh=add(geo,m,group);mesh.frustumCulled=false;
 let source=[],target=[],sh0=[],sh1=[],factors=[];
 for(let iy=0;iy<=M;iy++){
 let lat0=v?Math.min(1,iy/lim)*PI/2:iy*PI/M,lat1=iy*PI/M;
 for(let ix=0;ix<N;ix++){
 let a=ix*TAU/N*face,rad=b1.clone().multiplyScalar(Math.cos(a)).addScaledVector(b2,Math.sin(a));
 let dir=rad.clone().multiplyScalar(Math.sin(lat0)).addScaledVector(axis,Math.cos(lat0)*face);
 let from=parentPoint(dir);
 if(v&&iy>lim)from.lerp(q,(iy-lim)/(M-lim));
 let to=project(c,rad.clone().multiplyScalar(Math.sin(lat1)).addScaledVector(axis,Math.cos(lat1)*face),k);
 source.push(from.x,from.y,from.z);target.push(to.x,to.y,to.z);
 sh0.push(brightness(p,from,k-1));sh1.push(brightness(c,to,k));
 factors.push(.42*Math.sin(Math.PI*iy/M));
 }}
 arr.push({geo,mesh,m,c,p,start:new Float32Array(source),end:new Float32Array(target),sh0,sh1,factors});
 }}
 }
 // Pigment is concentrated in the animal cortex. The interior and
 // newly exposed cleavage membranes are lighter than the old surface.
 const dark=new T.Color(0x4c3428),light=new T.Color(0xf9e4a0),
       insideA=new T.Color(0xb7976d),insideV=new T.Color(0xf4d587);
 const mapColors=[null,new T.Color(0x58addd),new T.Color(0xf4bb4a)];
 function paint(a,i,x,y,z,shade,kind=0){
  let map=mapColors[kind];
  if(map){a[i]=map.r*shade;a[i+1]=map.g*shade;a[i+2]=map.b*shade;return}
  let wav=.018*Math.sin(8*x+3*y)*Math.cos(7*z-2*x)+.008*Math.cos(19*z-13*x);
  let pigment=ease((y+.182+wav)/.295),cortex=ease((x*x+y*y+z*z-.69)/.239);
  let yolk=ease((y+.45)*.97);
  a[i]=mix(mix(insideV.r,insideA.r,yolk),mix(light.r,dark.r,pigment),cortex)*shade;
  a[i+1]=mix(mix(insideV.g,insideA.g,yolk),mix(light.g,dark.g,pigment),cortex)*shade;
  a[i+2]=mix(mix(insideV.b,insideA.b,yolk),mix(light.b,dark.b,pigment),cortex)*shade;
 }
 const eggGeo=new T.SphereGeometry(egg.s,78,56);
 eggGeo.setAttribute('color',new T.BufferAttribute(new Float32Array(eggGeo.attributes.position.count*3).fill(1),3));
 const whole=add(eggGeo,skinMat());
 const ep=eggGeo.attributes.position.array;
 for(let i=0;i<ep.length;i+=3)paint(eggGeo.attributes.color.array,i,ep[i],ep[i+1],ep[i+2],1);
 const sperms=[];
 let spermM=mat(0x7467a1),tailM=new T.LineBasicMaterial({color:0x625584});
 for(let i=0;i<4;i++){
 let g=new T.Group();root.add(g);let head=ball(.045,spermM,g);head.scale.set(.058,.026,.026);
 let tail=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:30},()=>V())),tailM);g.add(tail);
 let a=[2.62,.35,1.01,2.13][i];g.rotation.z=a;
 sperms.push({g,tail,a});
 }
 const pn=[ball(.115,nucmat),ball(.09,nucmat)];
 // Fill the visible cell sections from the live mesh intersections. A
 // translucent section lets a selected nucleus remain visible behind it.
 const sectionGeo=new T.BufferGeometry(),buf=new Float32Array(12288);
 for(let key of ['position','color'])sectionGeo.setAttribute(key,new T.BufferAttribute(new Float32Array(12288*3),3));
 const faceMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 faceMat.userData.grain=true;
 faceMat.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 cutP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cutP=position;');
   sh.fragmentShader='varying vec3 cutP;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 q=floor(cutP*121.);
    float u=fract(sin(dot(q,vec3(12.99,78.23,39.13)))*4312.79);
    float y=1.-smoothstep(-.6,.42,cutP.y);
    diffuseColor.rgb*=1.+(u-.5)*(.17+.13*y);
    diffuseColor.rgb+=vec3(.16,.137,.074)*smoothstep(.94,1.,u)*y;
    `);
 };
 const caps=add(sectionGeo,faceMat);caps.renderOrder=5;caps.frustumCulled=false;
 let used=0;
 function addSection(g,plane,kind){
  let idx=g.index.array,raw=g.attributes.position.array,n=plane.normal;
  const pos=sectionGeo.attributes.position,colors=sectionGeo.attributes.color;
  let begin=used,sx=0,sy=0,sz=0,lo=5,hi=-5;
  for(let i=0,j=0;j<raw.length;++i,j+=3){
   let d=raw[j]*n.x+raw[j+1]*n.y+raw[j+2]*n.z+plane.constant;
   buf[i]=d;lo=Math.min(lo,d);hi=Math.max(hi,d);
  }
  if(lo>0||hi<0)return;
  function hit(i,j){
   let w=buf[i]/(buf[i]-buf[j]);
   let x=mix(raw[3*i],raw[3*j],w),y=mix(raw[3*i+1],raw[3*j+1],w),z=mix(raw[3*i+2],raw[3*j+2],w);
   pos.setXYZ(used++,x,y,z);sx+=x;sy+=y;sz+=z;
  }
  for(let i=0;i<idx.length&&used<=pos.count-3;i+=3){
   let a=idx[i],b=idx[i+1],c=idx[i+2];
   let u=buf[a]>=0,v=buf[b]>=0,w=buf[c]>=0;
   if(u===v&&v===w)continue;
   if(u!==v)hit(a,b);
   if(v!==w)hit(b,c);
   if(w!==u)hit(c,a);
   used++;
  }
  if(used===begin)return;
  let count=(used-begin)*2/3;
  let cx=sx/count,cy=sy/count,cz=sz/count;
  for(let i=begin;i<used;i++){
   let rim=i%3!==2;
   if(!rim)pos.setXYZ(i,cx,cy,cz);
   let y=pos.getY(i),r=pos.getX(i)**2+y*y+pos.getZ(i)**2;
   let yolk=ease((.55-y)*.85),f=rim?.64:1.08;
   if(kind){let c=mapColors[kind];colors.setXYZ(i,c.r*f,c.g*f,c.b*f)}
   else {
    let pigment=ease((r-.80)/.20)*ease((y+.19)/.32);
    colors.setXYZ(i,f*mix(.54+.46*yolk,.069,pigment),f*mix(.37+.39*yolk,.043,pigment),f*mix(.205+.122*yolk,.028,pigment));
   }
  }
 }
 // Occlude light leaking through the gap where four or more gently
 // rounded blastomeres meet. Never occlude a section or a nuclear view.
 const contacts=add(eggGeo,new T.MeshBasicMaterial({vertexColors:true,color:0x938b84}));
 contacts.scale.setScalar(.835);
 const tintedContact=new T.SphereGeometry(.835,48,36);
 const tint=new T.BufferAttribute(new Float32Array(tintedContact.attributes.position.count*3),3);
 for(let i=0;i<tint.count;i++){
  let v=mapColors[tintedContact.attributes.position.getY(i)>.26?1:2];
  tint.setXYZ(i,v.r,v.g,v.b);
 }
 tintedContact.setAttribute('color',tint);
 const tintMesh=add(tintedContact,contacts.material);
 let last=-1;
 function update(t,o,clock){
 let k=Math.min(6,Math.max(1,Math.ceil(t-1.000001))),p=cl(t-k);
 if(!groups[k])createLevel(k);
 if(last!==k){if(last>0)groups[last].visible=false;groups[k].visible=true;last=k;}
 let eggtime=cl(t),fuse=ease((eggtime-.25)/.38);
 let xray=o.mode==='xray',cut=o.mode==='cut',nuc=o.nuclei||xray;
 let half=o.division&&t>=1,lighten=xray?.245:cut?1:nuc?.51:half?.73:1;
 let plane=cut?[o.plane]:null;
 for(let m of [dotmat,nucmat,spindleM,chromMat,ringM,sectionMat,lineM]){if(!!m.clippingPlanes!==cut)m.needsUpdate=true;m.clippingPlanes=plane}
 const stagger=(kind,y)=>{
  if(k<3)return (p-.19-.345*cl(.5-y*.5))/.414;
  if(k===6)return (p-(kind===1?.16:.325))/.57;
  return (p-.212-(kind===2?.04:0))/.652;
 };
 let stageProgress=kind=>ease(stagger(kind,0));
 shell.scale.setScalar(mix(1.063,1.105,fuse));shell.visible=true;shellM.uniforms.alpha.value=cut?.52:1;
 for(let {g,tail,a} of sperms){
 let main=g===sperms[0].g;g.visible=main?t<.345:t<.81;
 if(!g.visible)continue;
 let l=main?1.273-.382*ease(t/.36):1.327+.08*Math.sin(a*16+t*5)+ease((t-.24)/.53)*.38;
 g.position.set(l*Math.cos(a),l*Math.sin(a),main?.08:.18*Math.cos(a*8));
 g.scale.setScalar(main?1-ease((t-.266)/.08):1-ease((t-.52)/.29));
 let arr=tail.geometry.attributes.position;
 for(let i=0;i<30;i++)arr.setXYZ(i,i*.011,.035*Math.sin(17*i/30-clock*17)*i/30,.01*Math.sin(7*i/30-clock*12));
 arr.needsUpdate=true;
 }
 for(let [i,nn] of pn.entries()){
 nn.visible=t<1&&(i===0||t>.305);
 nn.position.set(i?-.79:.08,i?.466:.55,0).multiplyScalar(1-ease((t-.31)/.64));nn.scale.setScalar(i?.097*ease((t-.3)/.1):.139);
 }
 whole.visible=t<=1.19;
 if(whole.visible){
  let m=whole.material;
  let opacity=t<1&&!cut?Math.min(lighten,1-.55*ease((t-.28)/.15)*(1-ease((t-.79)/.21))):lighten;
  if(m.transparent!==(opacity<1)||!!m.clippingPlanes!==cut)m.needsUpdate=true;
  m.transparent=opacity<1;m.opacity=opacity;m.depthWrite=!m.transparent;m.clippingPlanes=plane;m.side=cut?T.DoubleSide:T.FrontSide;
 }
 for(let {m,geo,mesh,p:pa,c,start,end,sh0,sh1,factors} of dynamic[k]){
 mesh.visible=!whole.visible;
 let d=stageProgress(pa.kind),pos=geo.attributes.position,col=geo.attributes.color;
 let key=k<=2?p:d,kind=o.color&&k>=3?c.kind:0;
 const dyeCell=k===6?c.parent:c;
 const dye=o.dye, tint=dye&&dye.lab===2&&dyeCell.id%4===dye.index&&Math.abs(dyeCell.a+3*PI/8)<.001?dye.amount:0;
 if(mesh.userData.d!==key||mesh.userData.kind!==kind||mesh.userData.tint!==tint||mesh.userData.ink!==dye?.index){
 mesh.userData.tint=tint;mesh.userData.ink=dye?.index;
 for(let i=0,l=0;i<pos.count;i++,l+=3){
  let u=k<3?ease(stagger(pa.kind,start[l+1])):d;
  let a=u*(1+factors[i]*(1-u));
  let shade=mix(sh0[i],sh1[i],a);
  let x=mix(start[l],end[l],a),y=mix(start[l+1],end[l+1],a),z=mix(start[l+2],end[l+2],a);
  pos.array[l]=x;pos.array[l+1]=y;pos.array[l+2]=z;
  paint(col.array,l,x,y,z,shade,kind);
  if(tint){
    for(let h=0;h<3;h++)col.array[l+h]=mix(col.array[l+h],dye.rgb[h]*shade,tint*.94);
  }
 }
 pos.needsUpdate=col.needsUpdate=true;geo.computeVertexNormals();
 // Until the first furrow reaches the vegetal hemisphere its surface
 // remains continuous. Preserve smooth normals below the advancing edge.
 if(k===1&&p<.84){
  let norm=geo.attributes.normal;
  for(let i=0,l=0;i<pos.count;i++,l+=3){
   let a=ease(stagger(0,start[l+1])/.26);
   if(a>=1)continue;
   let x=mix(start[l],norm.array[l],a),y=mix(start[l+1],norm.array[l+1],a),z=mix(start[l+2],norm.array[l+2],a);
   let n=Math.sqrt(x*x+y*y+z*z)||1;norm.setXYZ(i,x/n,y/n,z/n);
  }
  norm.needsUpdate=true;
 }
 mesh.userData.d=key;mesh.userData.kind=kind;
 }
 let opacity= t<1&&!cut?Math.min(lighten,1-.55*ease((t-.28)/.15)*(1-ease((t-.79)/.21))):lighten;
 if(m.transparent!==(opacity<1)||!!m.clippingPlanes!==cut)m.needsUpdate=true;
 m.transparent=opacity<1;m.opacity=opacity;m.depthWrite=!m.transparent;m.clippingPlanes=plane;m.side=cut?T.DoubleSide:T.FrontSide;
 }
 caps.visible=cut;
 const seam=!cut&&!xray&&!nuc&&!half&&t>1.99;
 contacts.visible=seam&&!o.color;tintMesh.visible=seam&&!!o.color;
 if(cut){
  used=0;faceMat.opacity=nuc?.47:half?.67:1;
  if(faceMat.transparent!==(faceMat.opacity<1))faceMat.needsUpdate=true;
  faceMat.transparent=faceMat.opacity<1;faceMat.depthWrite=!faceMat.transparent;
  if(whole.visible)addSection(eggGeo,o.plane,0);
  else for(let {geo,c} of dynamic[k])addSection(geo,o.plane,o.color&&k>=3?c.kind:0);
  sectionGeo.setDrawRange(0,used);sectionGeo.attributes.position.needsUpdate=sectionGeo.attributes.color.needsUpdate=true;
 }
 for(let pane of planes[k])pane.visible=half;
 for(let {ring,p:par,q,cont,N,axis} of rings[k]){
 ring.visible=half&&p>(k<3?.19:k===6?(par.kind===1?.16:.325):.212)&&p<(k<3?.92:k===6?(par.kind===1?.71:.88):.855);
 if(!ring.visible)continue;
 let pos=ring.geometry.attributes.position;
 for(let i=0;i<=N;i++){
   let a=cont[i%N],v=a.clone().sub(q),rad=v.clone().normalize();
   v.multiplyScalar(1-ease(stagger(par.kind,a.y))*.96).add(q);
   for(let j=0;j<=6;j++){
    let r=par.s*.015,c=r*Math.cos(j*TAU/6),s=r*Math.sin(j*TAU/6);
    pos.setXYZ(j*(N+1)+i,v.x+c*rad.x+s*axis.x,v.y+c*rad.y+s*axis.y,v.z+c*rad.z+s*axis.z);
   }
 }
 pos.needsUpdate=true;ring.geometry.computeVertexNormals();
 }
 for(let {n1,n2,p:pa,u,v,sp,poles,q} of nucl[k]){
 let d=stageProgress(pa.kind),r=cl((p-(k===6&&pa.kind===2?.147:0))/(k===6?.82:.91));
 let mitosis=v&&r>.13&&r<.8;
 n1.visible=nuc&&t>=1&&!mitosis;n2.visible=n1.visible&&!!v&&r>.6;
 sp.visible=nuc&&!!mitosis;
 let delta=ease((r-.29)/.49);sp.scale.setScalar(pa.s*.86);
 poles[0].position.x=-.04-.43*delta;poles[1].position.x=.04+.43*delta;
 let a=v?ease((r-.39)/.46):d;
 n1.position.copy(pa.p).lerp(u.p,a);n2.position.copy(pa.p).lerp(v?.p||u.p,a);
 n1.scale.setScalar(mix(pa.s,u.s,a)*.172);n2.scale.setScalar((v?.s||u.s)*.172);
 }
 let lab=[],f=Math.max(0,k-(p>=.65?0:1));
 let e=o.eye,top=e.y>.81,bottom=e.y<-.81;
 if(t<.945){
  if(t<.30)lab=[['精子',...sperms[0].g.position.toArray()],['卵',.60,-.42,.48]];
  else if(t>.36&&t<.89&&!cut)lab=[['前核',...pn[1].position.toArray()]];
 }else if(nuc&&t>=1&&p>.16&&p<.7){
  let best=nucl[k].filter(z=>z.sp.visible).sort((a,b)=>b.q.dot(e)-a.q.dot(e))[0];
  if(best)lab.push(['染色体',...best.q.toArray()]);
 }else if(f<3){
   let h=Math.hypot(e.x,e.z),dx=h>1e-5?e.x/h:0,dz=h>1e-5?e.z/h:1;
   let point=(v,w)=>[dx*v+dz*w,dz*v-dx*w];
   let [x,z]=point(.70,.34),[u,v]=point(.64,-.32);
   if(!bottom&&!o.axes)lab.push(['色素の多い側',x,.56,z]);
   if(!top&&!o.axes)lab.push(['卵黄の多い側',u,-.61,v]);
   if(nuc&&t>=1)lab.push(['核',...layers[f].slice().sort((a,b)=>b.p.dot(e)-a.p.dot(e))[0].p.toArray()]);
 }else{
   for(let id of [1,2]){
    if(!cut&&!xray&&((top&&id===2)||(bottom&&id===1)))continue;
    let cells=layers[f].filter(c=>c.kind===id);
    if(cut)cells=cells.filter(c=>o.plane.distanceToPoint(c.p)>-c.s*.35);
    let c=cells.sort((a,b)=>cut?Math.abs(o.plane.distanceToPoint(a.p))-Math.abs(o.plane.distanceToPoint(b.p)):b.p.dot(e)-a.p.dot(e))[0];
    if(c)lab.push([id===1?'小さな割球':'大きな割球',...c.p.toArray()]);
   }
 }
 return lab;
 }
 return {root,update,prepare:k=>{if(!groups[k])createLevel(k)}};
}

// Xenopus, 64-cell cleavage through NF 12.5. The animal pole points up, dorsal is at −X.
// A shared meridional coordinate ties the moving lip, endodermal mass,
// mesodermal mantle, two cavity linings and arbitrary plane sections together.
function makeGastrula(){
 const T=THREE,V=T.Vector3,root=new T.Group(),pi=Math.PI,tau=2*pi,
   {sin,cos,abs,max,min,sqrt,hypot,acos,atan2,exp}=Math,
   mix=(a,b,p)=>a+(b-a)*p,sat=x=>max(0,min(x,1)),S=(lo,hi,v)=>{const p=sat((v-lo)/(hi-lo));return p*p*(3-2*p)},
   rand=i=>{const q=sin(i*123.17+51.421)*43678.98;return q-Math.floor(q)},
   col=n=>new T.Color(n),add=o=>{o.frustumCulled=false;root.add(o);return o},
   blue=col(0x58addd),red=col(0xe86f64),yellow=col(0xf4bb4a),cream=col(0xf5dfa0),pigment=col(0x4c352f),
   tan=col(0xbe7047),cortex=col(0xc59776),yolk=col(0xf5cd78),
   black=col(0x251b1a),c=new T.Color(),tmp=new T.Object3D();
 const skin=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.54}),
   cavity=new T.MeshStandardMaterial({color:0x407a83,side:T.DoubleSide,roughness:.79,emissive:0x102324}),
   invagination=new T.MeshStandardMaterial({color:0x633e68,side:T.DoubleSide,roughness:.74,emissive:0x180e19}),
   cellMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),
   nucleusMat=new T.MeshPhongMaterial({color:0x60394e,shininess:23});
 skin.userData.grain=true;skin.forceSinglePass=true;
 skin.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 fgPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n fgPoint=position;');
  s.fragmentShader='varying vec3 fgPoint;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n vec3 gq=floor(fgPoint*145.0); float gseed=fract(sin(dot(gq,vec3(41.16,87.1,251.9)))*2214.6); diffuseColor.rgb*=.86+.28*gseed;');
 };
 const nuclei=add(new T.InstancedMesh(new T.SphereGeometry(1,10,7),nucleusMat,2300));
 const put=(i,x,y,z,r)=>{tmp.position.set(x,y,z);tmp.scale.setScalar(r);tmp.updateMatrix();nuclei.setMatrixAt(i,tmp.matrix)};
 const envelope=add(new T.Mesh(new T.SphereGeometry(1.09,68,40),new T.MeshPhongMaterial({color:0xb5eeea,transparent:true,opacity:.105,depthWrite:false})));
 envelope.material.userData.softShell=true;envelope.renderOrder=6;
 const blast=add(new T.Mesh(new T.SphereGeometry(1,66,42),cavity));
 // At each point along the dorsal meridian the archenteron has an elliptical section.
 const nt=58,nr=40,channelGeo=new T.PlaneGeometry(1,1,nr,nt),tube=add(new T.Mesh(channelGeo,invagination));
 let time,p,early,mid,late,lip,lipReach,tip,bx,by,bw,bh,bd,fold,wave;
 const path=[];
 function state(t){
   time=t;p=S(7,7.88,t);early=S(8.13,9,t);mid=S(9,10,t);late=S(10,11,t);
   lip=1.14-.12*early-.56*mid-.327*late;
   lipReach=mix(-.06,1.35,S(8.38,9,t))+1.93*S(9,9.97,t);
   fold=S(8.45,9.08,t);tip=lip+fold*(.51+1.19*mid+1.22*late);
   bx=.028*early+.207*mid+.205*late;by=.31+.055*p-.013*mid-.118*late;
   bw=.22+.439*p-.056*early-.13*mid-.31*late;bh=.119+.275*p-.04*early-.07*mid-.183*late;bd=bw*.965;
   blast.position.set(bx,by,0);blast.scale.set(bw,bh,bd);
   wave=S(8.4,10.98,t);
   tube.visible=fold>.001;
   if(tube.visible){
    const a=channelGeo.attributes.position;
    for(let k=0;k<=nt;k++){
     let u=k/nt,theta=mix(lip,tip,u);tract(u);
     path[k]={x:-core*sin(theta),y:-core*cos(theta),a:amp,b:spread};
    }
    for(let k=0;k<=nt;k++){
     let f=path[k],l=path[max(0,k-1)],h=path[min(nt,k+1)],
       den=hypot(h.y-l.y,h.x-l.x),nx=(l.y-h.y)/den,ny=(h.x-l.x)/den;
     for(let j=0;j<=nr;j++){
      let v=j*tau/nr,r=f.a*cos(v);
      a.setXYZ(k*(nr+1)+j,f.x+r*nx,f.y+r*ny,f.b*sin(v));
     }
    }
    a.needsUpdate=true;channelGeo.computeVertexNormals();
   }
 }
 let core,amp,spread;
 function tract(u){
   const d=1-(1-u)**(5.3+2*mid),end=sqrt(max(0,1-S(.80,1,u)**1.86)),
    bulge=.42+.58*sin(u*2.27),gap=(.06+.089*mid+.095*late)*bulge*end*fold;
   core=mix(.936,.707-.106*mid-.155*late+.026*cos(u*5.9),d*fold);
   amp=mix(.050*fold,gap,S(0,.36,u));
   spread=mix(.092*fold,.156+.191*mid+.139*late,d)*end;
 }
 function age(angle){return fold*S(lipReach+.195,lipReach-.19,angle)}
 // A belt of deep marginal tissue turns inward progressively, first dorsally.
 function region(x,y,z,r){
   const theta=acos(max(-1,min(1,-y/r))),az=atan2(abs(z),-x),invol=age(az);
   const shift=S(8.35,10.92,time),k=mix(0,1,cos(az)*.5+.5);
   const lower=lip+.024,upper=mix(1.86,lower+.055,shift**.65);
   if(theta<lower)return 2;
   let crust=.264-.123*p-.037*shift;
   if(r>=1-crust&&theta>upper-.15*invol)return 0;
   const belt=upper+.09+.23*early+.57*mid+.40*late;
   const front=mix(belt,2.04+.91*mid+1.2*late,k*invol);
   if(r>1-crust-(.26-.104*p-.046*wave)&&theta<=front)return 1;
   if(r>=1-crust-.154*(1-shift)&&theta>front)return 0;
   if(r>.59+.22*S(8.9,9.55,time)&&theta>front)return 0;
   return 2;
 }
 function pigmentAt(theta,az){
   const a=age(az),w=theta-lip;
   const transition=1.47-.31*early-.66*mid-.344*late;
   const ink=S(transition-.15+.13*a,transition+.22-.16*a,theta);
   if(w<0&&a>.01)return min(ink,.28*(1-a));
   return ink;
 }
 // Dual of staggered spherical rows. The last vegetal rows broaden with yolk.
 function surface(bands){
   let rows=[],all=[],cells=[],idx=[];
   function node(u,phi){
    let n={u,phi,a:acos(max(-1,min(1,cos(phi)))),x:new V(),v:new V(),base:new V(-sin(u)*cos(phi),-cos(u),sin(u)*sin(phi))};
    all.push(n);return n;
   }
   for(let j=0;j<=bands;j++){
    let row=[],u=pi*(1-(1-j/bands)**1.12),N=max(1,Math.round(bands*(1.29+.88*S(.78,1.93,u))*sin(u)));
    for(let i=0;i<N;i++){
      let f=(i+.27*(1+j%2)+(rand(912*j+7*i)-.5)*.31)/N,
        q=node(u+(N>1?(rand(113*j+i)-.5)*.81/bands:0),tau*f);
      q.f=f;q.row=j;q.polygon=[];q.noise=rand(cells.length*.717);row.push(q);cells.push(q);
    }rows.push(row);
   }
   function tri(a,b,c){
    let v=a.base.clone().add(b.base).add(c.base).normalize(),n=node(acos(-v.y),atan2(v.z,-v.x));
    a.polygon.push(n);b.polygon.push(n);c.polygon.push(n);
   }
   for(let j=1;j<=bands;j++){
    let a=rows[j-1],b=rows[j],n=a.length,m=b.length,i=0,k=0;
    if(n===1){for(;k<m;k++)tri(a[0],b[k],b[(k+1)%m]);continue}
    if(m===1){for(;i<n;i++)tri(b[0],a[i],a[(i+1)%n]);continue}
    while(i<n||k<m){
     let x=i<n?a[i].f+a[(i+1)%n].f+(i===n-1?1:0):Infinity,
      y=k<m?b[k].f+b[(k+1)%m].f+(k===m-1?1:0):Infinity;
     if(x<y){tri(a[i%n],b[k%m],a[(i+1)%n]);i++}
     else{tri(b[k%m],b[(k+1)%m],a[i%n]);k++}
    }
   }
   let count=0;
   for(let a of cells){
    let c=new V(sin(a.phi),0,cos(a.phi)),d=new V().crossVectors(a.base,c),angle=b=>atan2(b.base.dot(d),b.base.dot(c));
    a.polygon.sort((x,y)=>angle(x)-angle(y));let n=a.polygon.length;
    for(let j=0;j<n;j++){
     let h=count+j+1,l=count+1+(j+1)%n;
     idx.push(count,h,l,h,h+n,l,l,h+n,l+n,h+n,h+2*n,l+n,l+n,h+2*n,l+2*n);
    }
    count+=1+3*n;
   }
   let geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(count*3),3),rgb=new T.BufferAttribute(new Float32Array(count*3),3);
   geo.setAttribute('position',pos);geo.setAttribute('color',rgb);geo.setIndex(idx);
   return {obj:add(new T.Mesh(geo,skin)),pos,rgb,all,cells,geo,bands};
 }
 const sheets={};let current=null;
 function outer(op){
  const n=time<7.12?8:time<7.31?12:time<7.52?17:time<7.74?23:31;
  if(current)current.obj.visible=false;
  current=sheets[n]||(sheets[n]=surface(n));current.obj.visible=true;
  let {all,cells,geo,pos,rgb}=current,j=0;
  const f=flowState();
  for(let a of all){
   // Surface epiboly, stretching the animal cap towards the vegetal pole.
   let u=a.u,phi=a.phi;
   const passed=mix(f.ventral,f.dorsal,.5+.5*cos(phi));
   const edge=marginEdge(passed);
   // The exposed portion of the marginal belt feeds into the groove.
   // Its leading edge sinks below the lip as the animal cap spreads.
   let theta;
   if(u<=1.14)theta=u*lip/1.14;
   else if(u<1.854){
     const s=(u-1.14)/.714;
     const remaining=max(.027,1-passed);
     theta=lip+(edge-lip)*(.04*s+.96*max(0,1-(1-s)/remaining));
   }else theta=pi-(pi-edge)*(pi-u)/(pi-1.854);
   let q=age(a.a)*exp(-(((theta-lip)/.066)**2)),r=1-.078*q;
   a.x.set(-sin(theta)*cos(phi),-cos(theta),sin(theta)*sin(phi));a.v.copy(a.x).multiplyScalar(r);
   a.theta=theta;a.groove=q;
  }
  for(let a of cells){
   const v=a.v,size=(1.04-.30*a.noise)/n;
   if(op.color){
    const m=time<7.74?region(v.x,v.y,v.z,v.length()):a.u<1.14?2:a.u<1.854?1:0;c.copy([blue,red,yellow][m]);
   }else{
    c.copy(cream).lerp(pigment,pigmentAt(a.theta,a.a));
    if(a.theta<lip+.15&&a.theta>lip-.15)c.lerp(black,.72*a.groove);
   }
   if(op.dye&&op.dye.skin(a,v))c.lerp(op.dye.color,op.dye.amount);
   c.multiplyScalar((.91+.22*a.noise)*(1-.51*a.groove));
   let r=size*(.19+.21*(1-p));
   pos.setXYZ(j,v.x+r*a.x.x,v.y+r*a.x.y,v.z+r*a.x.z);rgb.setXYZ(j++,c.r,c.g,c.b);
   for(let k=0;k<3;k++){
    let f=k===0?.67:k===1?.932:1,br=k===0?.97:k===1?.84:.49,d=k===0?r*.74:k===1?0:-r*.91;
    for(let b of a.polygon){
     pos.setXYZ(j,mix(v.x,b.v.x,f)+d*a.x.x,mix(v.y,b.v.y,f)+d*a.x.y,mix(v.z,b.v.z,f)+d*a.x.z);
     rgb.setXYZ(j++,c.r*br,c.g*br,c.b*br);
    }
   }
  }
  pos.needsUpdate=rgb.needsUpdate=true;geo.computeVertexNormals();
 }
 // The section is rebuilt from a clipped lattice in the observer's plane.
 // The same chamber coordinates produce both the
 // section boundaries and the three-dimensional walls visible behind them.
 const sectionGeo=new T.BufferGeometry(),cp=new T.BufferAttribute(new Float32Array(30000*3),3),
  cc=new T.BufferAttribute(new Float32Array(30000*3),3),ci=new T.BufferAttribute(new Uint16Array(30000*9),1);
 sectionGeo.setAttribute('position',cp);sectionGeo.setAttribute('color',cc);sectionGeo.setIndex(ci);
 const section=add(new T.Mesh(sectionGeo,cellMat)),e1=new V(),e2=new V(),center=new V();
 function value(x,y,z){
  let r=sqrt(x*x+y*y+z*z);
  let bl=(hypot((x-bx)/bw,(y-by)/bh,z/bd)-1)*bh;
  let lipDepth=0;
  if(fold>.001&&y<.04){
    let th=acos(max(-1,min(1,-y/(r||1)))),a=atan2(abs(z),-x);
    lipDepth=age(a)*.070*exp(-(((th-lip)/.067)**2));
  }
  let d=min(.996-r-lipDepth,bl);
  if(fold>.001&&x<.30&&abs(z)<.49){
   let q=1;
   for(let i=0;i<nt;i++){
    let f=path[i],dx=x-f.x,dy=y-f.y;
    if(abs(dx)>f.a+.05||abs(dy)>f.a+.05)continue;
    let v=(dx*dx+dy*dy)/(f.a*f.a)+(z*z)/(f.b*f.b);
    q=min(q,(sqrt(v)-.946+.27*S(.67,.93,i/nt))*f.a);
   }
   d=min(d,q);
  }
  return d;
 }
 // Material coordinates are assigned once. Each moving site carries its own
 // layer, shade and nucleus. A cut is the intersection of the 3D Voronoi
 // diagram with the actual clipping plane, including for oblique/deep cuts.
 const sites=[];
 function shell(layer,row,steps,longitude){
   for(let j=0;j<steps;j++){
     const count=2*Math.max(1,Math.round(longitude((j+.5)/steps)/2));
     for(let i=0;i<count;i++){
       const id=sites.length+1;
       const phi=tau*(i+.13*(j%2?1:-1)+.22*(rand(id+8)-.5))/count;
       const s=(j+.5+.42*(rand(id+.25)-.5))/steps;
       sites.push({id,layer,row,s,phi,cs:cos(phi),sn:sin(phi),noise:rand(id+36),
         jitter:.028*(rand(id+.81)-.5)});
     }
   }
 }
 for(let row=0;row<2;row++){
   shell(0,row,31,s=>76*sin(2.1*s));
   shell(1,row,22,s=>50-7*s);
 }
 // Deep cells of the blastocoel roof spread with the cap. Their radial
 // position follows the approaching front of the involuting mantle.
 shell(0,2,20,s=>53*sin(1.56*s));
 // Large vegetal cells and the deep endoderm. The surface of the yolk plug
 // contracts while the bulk of the tissue is displaced towards the animal pole.
 const spacing=.094;
 for(let k=-11;k<=11;k++)for(let j=-12;j<=9;j++)for(let i=-11;i<=11;i++){
   const id=10000+(k+11)*511+(j+12)*23+i+11;
   const x=spacing*(i+.46*(j&1)+.42*(rand(id+.3)-.5)),
         y=spacing*(.89*j+.38*(rand(id+.7)-.5)),
         z=spacing*(.91*k+.42*(rand(id+.1)-.5));
   const r=hypot(x,y,z),theta=acos(-y/(r||1));
   if(r>(theta<1.14?.997:.737))continue;
   sites.push({id,layer:2,r,theta,baseX:x,baseY:y,baseZ:z,noise:rand(id+3)});
 }
 // Follow a single dorsal marginal cell even during backwards scrubbing.
 const tracer=sites.filter(q=>q.layer===1&&!q.row&&q.cs>.99)
   .sort((a,b)=>abs(a.s-.51)-abs(b.s-.51))[0];
 // Centre this example on the initial median plane.
 tracer.cs=1;tracer.sn=0;
 let mark=null,activeSite=null,tracked=[];
 const trackedCells=()=>tracked;
 const phase=(a,b,t)=>{const u=sat((t-a)/(b-a));return .68*u+.32*u*u*(3-2*u)};
 function flowState(){
   const a=phase(8.08,9,time),b=phase(9,10,time),d=phase(10,11,time);
   return {a,b,d,dorsal:.345*a+.445*b+.276*d,ventral:.035*a+.39*b+.641*d,
     long:2.03+.93*b+.235*d,short:1.59+.62*d};
 }
 function marginEdge(passed){
   return lip+.074+.64*max(0,1-passed)-.06*S(.9,1.065,passed);
 }
 function streamline(layer,s,row,cs,f){
   const dorsal=.5+.5*cs,
     passed=mix(f.ventral,f.dorsal,dorsal),
     length=mix(f.short,f.long,dorsal);
   if(layer===0){
     // Expansion of the animal cap towards the moving marginal zone.
     const edge=marginEdge(passed);
     const theta=pi-(pi-edge)*s*(row===2?.89:1);
     if(row===2)return [theta,0]; // roof radius also depends on azimuth
     const roof=S(1.78,2.25,theta)*(1-S(8.6,9.77,time));
     return [theta,.969-.062*row-(.012+.094*row)*roof];
   }
   if(layer===1){
     // Signed distance from the turn. Successive marginal cells approach
     // the lip, bend inwards, then extend back under the spreading cap.
     const u=s-passed,v=u*mix(length,.64,S(-.16,-.005,u));
     const bend=.094-.046*row;
     const turn=v/hypot(v,bend);
     const theta=lip+.17+.113*S(.045,-.09,u)+hypot(v,bend)-bend;
     const r=.878+.095*turn+row*(-.066*turn)-.008*(1-turn*turn);
     return [theta,r];
   }
 }
 function moveCells(f){
   const up=.078*f.a+.134*f.b+.107*f.d;
   for(const q of sites){
     if(q.layer<2){
       const {layer,row,s,cs,sn,jitter}=q;
       const [back,r0]=streamline(layer,s,row,1,f),[belly,r1]=streamline(layer,s,row,-1,f);
       let r=mix(r1,r0,.5+.5*cs)+jitter;
       if(row===2&&layer===0){
         const side=(cs+1)*.5;
         const leading=lip+.175+mix(f.ventral*f.short,f.dorsal*f.long,side);
         const thin=max(S(leading+.55,leading+.04,mix(belly,back,side)),S(9.71,10.85,time));
         r=mix(.763-.043*f.a-.018*f.b,.889,thin)+jitter;
       }
       // Tilt the whole latitude as dorsal and ventral involution diverge.
       // The advancing sheet then crosses the pole without collapsing there.
       const theta=(back+belly)*.5,tilt=(back-belly)*.5;
       const x=-r*sin(theta)*cs,y=-r*cos(theta);
       q.x=x*cos(tilt)+y*sin(tilt);q.y=y*cos(tilt)-x*sin(tilt);q.z=r*sin(theta)*sn;
     }else{
       const {baseX:x,baseY:y,baseZ:z,r,theta}=q;
       const free=1-S(.32,.755,r);
       const indent=S(.21,.45,y)*(1-S(9.66,10.73,time))*S(.39,.739,r);
       const chamber=1-.26*indent;
       const h=up*free;
       const plug=S(.65,.97,r)*S(1.2,.92,theta);
       const margin=S(.61,.88,r)*S(1.2,1.13,theta);
       const roll=margin*(1.14-lip);
       const contraction=1-roll*(.46+.32*S(.87,.34,theta));
       q.x=x*contraction*chamber+h*(.46+.2*y);
       q.z=z*contraction*chamber;
       q.y=y*chamber+h*(1-.26*y)+roll*(.10+.07*S(.4,1,theta))-.073*plug*S(.7,.25,lip)*S(.34,.04,theta);
     }
   }
 }
 const binSize=.12,gridSize=24,grid=Array.from({length:gridSize*gridSize},()=>[]);
 const neighbours=[0];
 for(let r=1;r<=2;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)
   if(max(abs(i),abs(j))===r)neighbours.push(i+j*gridSize);
 function livingSection(op){
   const normal=op.plane.normal,offset=op.plane.constant,near=[];
   mark=null;tracked=[];
   for(const cell of grid)cell.length=0;
   for(const q of sites){
     const {x,y,z}=q;
     const dist=x*normal.x+y*normal.y+z*normal.z+offset;
     if(abs(dist)>.119)continue;
     q.u=x*e1.x+y*e1.y+z*e1.z;q.v=x*e2.x+y*e2.y+z*e2.z;
     q.d=dist*dist;
     q.bin=12+Math.floor(q.u/binSize)+gridSize*(12+Math.floor(q.v/binSize));
     grid[q.bin].push(q);near.push(q);
   }
   function vertex(u,v){
     const x=center.x+u*e1.x+v*e2.x,y=center.y+u*e1.y+v*e2.y,z=center.z+u*e1.z+v*e2.z;
     return {x,y,z,f:value(x,y,z)};
   }
   // Intersect half-planes of nearby sites. Squared distance to the cut is
   // the power correction: cells shrink continuously as they leave the slice.
   for(const q of near){
     const {u,v,bin}=q;
     let poly=[[-.14,-.14],[.14,-.14],[.14,.14],[-.14,.14]];
     for(const di of neighbours){
       for(const other of grid[bin+di]){
         if(other===q)continue;
         const x=other.u-u,y=other.v-v,l=x*x+y*y;
         const c=(l+other.d-q.d)*.5;
         if(c>.16*(abs(x)+abs(y)))continue;
         let a=poly[poly.length-1],fa=x*a[0]+y*a[1]-c;
         let keep=0;
         for(const b of poly)if(x*b[0]+y*b[1]<=c)keep++;
         if(keep===poly.length)continue;
         if(!keep){poly=[];break}
         const out=[];
         for(const b of poly){
           const fb=x*b[0]+y*b[1]-c;
           if((fa<=0)!==(fb<=0)){
             const k=fa/(fa-fb);
             out.push([mix(a[0],b[0],k),mix(a[1],b[1],k)]);
           }
           if(fb<=0)out.push(b);
           a=b;fa=fb;
         }
         poly=out;
       }
       if(!poly.length)break;
     }
     if(poly.length<3)continue;
     const corners=poly.map(([a,b])=>vertex(u+a,v+b));
     const first=num;activeSite=q;
     sectionCell(corners,q.layer===2?.093:.069,q.noise,op,q.layer);
     if(q===tracer&&num>first)mark=[q.x,q.y,q.z];activeSite=null;
   }
 }

 const ring=[];
 let num=0,ind=0,nu=0;
 function sectionCell(corners,size,seed,op,layer){
   let n=corners.length;ring.length=0;
   const start=corners.findIndex(q=>q.f<0);
   if(start<0){ring.push(...corners);emitCell(size,seed,op,layer);return}
   for(let i=0;i<n;i++){
    let q=corners[(i+start)%n],r=corners[(i+start+1)%n];
    if(q.f>=0)ring.push(q);
    if((r.f>=0)!==(q.f>=0)){
     let t=q.f/(q.f-r.f);
     ring.push({x:mix(q.x,r.x,t),y:mix(q.y,r.y,t),z:mix(q.z,r.z,t)});
     if(r.f<0){emitCell(size,seed,op,layer);ring.length=0}
    }
   }
 }
 function emitCell(size,seed,op,layer){
   let n=ring.length;if(n<3)return;
   let x=0,y=0,z=0;
   for(let q of ring){x+=q.x;y+=q.y;z+=q.z}
   x/=n;y/=n;z/=n;
   const radius=hypot(x,y,z)||.001;
   const type=layer??region(x,y,z,radius);
   c.copy((op.color?[blue,red,yellow]:[cortex,tan,yolk])[type]);
   if(!op.color&&radius>.911)c.lerp(pigment,.83*pigmentAt(acos(-y/radius),atan2(abs(z),-x)));
   if(activeSite && op.dye?.tag(activeSite)){
     c.lerp(op.dye.color,op.dye.amount);
     tracked.push({id:activeSite.id,layer:activeSite.layer,pos:[x,y,z],area:ring.map(v=>[v.x,v.y,v.z]),quality:op.dye.rank(activeSite)});
   }
   const lum=.89+.224*seed+y*.066-x*.047;
   c.multiplyScalar(lum);
   const j=num;
   cp.setXYZ(num,x,y,z);cc.setXYZ(num++,c.r*1.14,c.g*1.14,c.b*1.14);
   for(let k=0;k<2;k++){
     const g=k?1:.77,shade=k?.46:1;
     for(let v of ring){
       cp.setXYZ(num,mix(x,v.x,g),mix(y,v.y,g),mix(z,v.z,g));
       cc.setXYZ(num++,c.r*shade,c.g*shade,c.b*shade);
     }
   }
   for(let k=0;k<n;k++){
    let o=j+1+k,q=j+1+(k+1)%n;
    ci.array[ind++]=j;ci.array[ind++]=o;ci.array[ind++]=q;
    ci.array[ind++]=o;ci.array[ind++]=o+n;ci.array[ind++]=q;
    ci.array[ind++]=q;ci.array[ind++]=o+n;ci.array[ind++]=q+n;
   }
   if(op.nuclei&&value(x,y,z)>.009)put(nu++,x,y,z,min(.033,.19*size));
 }
 function cross(op){
   const plane=op.plane,normal=plane.normal,offset=plane.constant;
   e1.crossVectors(normal,abs(normal.y)>.994?new V(0,0,1):new V(0,1,0)).normalize();
   e2.crossVectors(e1,normal).normalize();center.copy(normal).multiplyScalar(-offset);
   const radius=sqrt(max(.001,1-offset*offset)),bands=Math.round((5+9*p)*radius+1.4),
    dr=radius/bands;
   function point(rad,a){
    let u=rad*cos(a),v=rad*sin(a);
    let x=center.x+u*e1.x+v*e2.x,y=center.y+u*e1.y+v*e2.y,z=center.z+u*e1.z+v*e2.z;
    return {x,y,z,f:value(x,y,z)};
   }
   num=ind=0;
   if(time>=7.74){
     moveCells(flowState());livingSection(op);
     cp.needsUpdate=cc.needsUpdate=ci.needsUpdate=true;sectionGeo.setDrawRange(0,ind);
     return;
   }
   let rows=[];
   for(let k=0;k<=bands;k++){
    let r=radius*(1-(1-k/bands)**1.27),count=k===0?1:max(6,Math.round(tau*r/dr*(.66+.48*S(.68,.94,r))));
    const row=[];
    for(let i=0;i<count;i++){
      let r0=r+(k&&k<bands?(rand(k*701+17*i)-.5)*.33*dr:0);
      let theta=tau*(i+.46*(k%2)+.21*rand(k*523+31*i))/count;
      let a=theta+.22*cos(theta)*r;
      row.push({u:r0*cos(a),v:r0*sin(a),a,poly:[],size:dr*(1-.21*sin(a)*r)});
    }
    rows.push(row);
   }
   const tri=(p,q,r)=>{
    let u=(p.u+q.u+r.u)/3,v=(p.v+q.v+r.v)/3,h=point(hypot(u,v),atan2(v,u));h.u=u;h.v=v;
    p.poly.push(h);q.poly.push(h);r.poly.push(h);
   };
   for(let k=1;k<=bands;k++){
    const a=rows[k-1],b=rows[k],n=a.length,m=b.length;
    if(n===1){for(let j=0;j<m;j++)tri(a[0],b[j],b[(j+1)%m]);continue}
    for(let i=0,j=0;i<n||j<m;){
     let x=i<n?a[i].a+a[(i+1)%n].a+(i===n-1?tau:0):Infinity,
      y=j<m?b[j].a+b[(j+1)%m].a+(j===m-1?tau:0):Infinity;
     if(x<y){tri(a[i%n],b[j%m],a[(i+1)%n]);i++}
     else{tri(b[j%m],b[(j+1)%m],a[i%n]);j++}
    }
   }
   let n=0;
   for(let k=0;k<rows.length;k++)for(let q of rows[k]){
    if(k===bands){
     const u=rows[k],i=u.indexOf(q),a=q.a;
     for(let h of [-1,1]){
      let b=u[(i+h+u.length)%u.length].a,ang=(a+b+(abs(b-a)>pi?tau:0))*.5;
      let v=point(radius*1.004,ang);v.u=radius*1.004*cos(ang);v.v=radius*1.004*sin(ang);q.poly.push(v);
     }
    }
    q.poly.sort((a,b)=>atan2(a.v-q.v,a.u-q.u)-atan2(b.v-q.v,b.u-q.u));
    sectionCell(q.poly,q.size,rand(++n),op);
   }
   cp.needsUpdate=cc.needsUpdate=ci.needsUpdate=true;sectionGeo.setDrawRange(0,ind);
 }
 let cached='',capkey='';
 function update(t,op,clock=0){
  t=min(11,max(7,t));
  const key=[t,!!op.color,op.dye?.id].join('/'),cut=op.mode==='cut',xray=op.mode==='xray',clip=cut?[op.plane]:null;
  if(key!==cached){state(t);outer(op);cached=key}
  for(let m of [skin,cavity,invagination,envelope.material])m.clippingPlanes=clip;
  const alpha=xray?.18:op.nuclei&&!cut?.49:1;
  if(skin.transparent!==(alpha<1)){skin.transparent=alpha<1;skin.needsUpdate=true}
  skin.opacity=alpha;skin.depthWrite=alpha===1;
  envelope.visible=!xray;envelope.material.opacity=.084;
  let id=key+'-'+op.mode+'-'+!!op.nuclei+(cut?'-'+op.plane.normal.toArray()+'-'+op.plane.constant:'');
  section.visible=cut;
  if(id!==capkey){
   nu=0;
   if(cut)cross(op);
   else if(op.nuclei)for(let a of current.cells){
     let scale=.966-.12*(1-p),q=a.v;
     put(nu++,q.x*scale,q.y*scale,q.z*scale,.019+.027*(1-p));
   }
   nuclei.visible=nu>0;nuclei.count=nu;nuclei.instanceMatrix.needsUpdate=true;capkey=id;
  }
  const labels=[];
  if(cut||xray){
   // Keep cavity leaders on visible intersections after moving the slice.
   const point=new V(),normal=op.plane?.normal;
   const visible=(x,y,z)=>{
    point.set(x,y,z);
    if(cut)op.plane.projectPoint(point,point);
    return value(point.x,point.y,point.z)<-.012;
   };
   point.set(bx,by,0);
   if(cut){
     // Project the ellipsoid centre in unit-sphere coordinates.
     const n=new V(normal.x*bw,normal.y*bh,normal.z*bd),d=op.plane.distanceToPoint(point)/n.lengthSq();
     point.x-=d*n.x*bw;point.y-=d*n.y*bh;point.z-=d*n.z*bd;
   }
   if(!cut||hypot((point.x-bx)/bw,(point.y-by)/bh,point.z/bd)<.96)labels.push(['胞胚腔',...point.toArray()]);
   if(t<9.47)labels.push(['卵黄に富む細胞',.35,-.58,-.02]);
   if(t<8.67)labels.push(['動物極側の細胞',-.33,.82,-.02]);
   if(t>=9.04)for(let j of [31,37,26,42,20,46,14]){
    let f=path[j];
    if(visible(f.x,f.y,0)&&hypot((point.x-bx)/bw,(point.y-by)/bh,point.z/bd)>1){
     labels.push(['原腸',...point.toArray()]);break;
    }
   }
   if(t>9.53&&op.color){
     const a=min(2.31,streamline(1,.025,0,1,flowState())[0]-.74);
     labels.push(['中胚葉',-.811*sin(a),-.811*cos(a),0]);
   }
  }else if(t<8.7){
   labels.push(['動物極側の細胞',-.29,.64,.7],['植物極側の細胞',.365,-.658,.625]);
  }
  if(t>=8.67){
    labels.push([t<9.65?'原口背唇':'原口',-.944*sin(lip+.028),-.944*cos(lip+.028),0]);
    if(t>=9.66)labels.push(['卵黄栓',.013,-.987,0]);
  }
  if(cut)return labels.filter(([name,x,y,z])=>{
   if(name==='原腸'||name==='胞胚腔')return true;
   const d=op.plane.distanceToPoint(new V(x,y,z));
   if(name==='原口'||name==='原口背唇'||name==='卵黄栓')return abs(d)<.13;
   return abs(d)<.17;
  }).slice(0,5);
  return labels.slice(0,5);
 }
 function guides(){
   const f=flowState(),paths=[];
   // Arrows use the same meridian and moving lip as the sites. Positions
   // are in embryo coordinates: zoom, projection and reversal stay in sync.
   function arc(side,r,from,to,count=18){
     return Array.from({length:count+1},(_,i)=>{
       const a=mix(from,to,i/count);
       return [side*r*sin(a),-r*cos(a),0];
     });
   }
   const edge=marginEdge(f.ventral);
   paths.push(arc(1,.94,edge+.98,edge+.51));
   const advance=.09*f.a+.14*f.b+.11*f.d;
   const x=.022+.4*advance,y=-.54+.51*advance;
   paths.push([[x,y,0],[x+.029,y+.128,0],[x+.072,y+.248,0],[x+.135,y+.356,0]]);
   if(time<8.55){
     paths.push(arc(-1,.925,lip+.69,lip+.24));
   }else{
     const a=lip+.294,ring=arc(-1,.944,a+.30,a);
     for(let i=1;i<=18;i++){
       const b=pi*i/18,theta=a-.102*sin(b),r=.872+.072*cos(b);
       ring.push([-r*sin(theta),-r*cos(theta),0]);
     }
     ring.push(...arc(-1,.8,a,a+.18+.16*fold));
     if(f.dorsal<.995)paths.push(ring);
     const front=streamline(1,.022,0,1,f)[0];
     if(front>lip+1.41)paths.push(arc(-1,.804,front-.59,front-.083));
     if(f.dorsal>=.995)paths.push(arc(-1,.812,lip+.28,lip+.81));
   }
   return {paths,mark,lip,lipReach,fold};
 }
 return {root,update,guides,trackedCells};
}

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
 function loft(n,m,cutEnd=false){
   const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array((n+1)*m*3),3),ids=[];
   g.setAttribute('position',p);
   g.setAttribute('color',new T.BufferAttribute(new Float32Array(p.array.length),3));
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     let a=i*m+j,b=i*m+(j+1)%m;ids.push(a,a+m,b,b,a+m,b+m);
   }
   // The clipped loft ends on the cellular mesh. A triangle fan here
   // would bridge the lumen and distort the normals at the exposed lip.
   if(!cutEnd)for(let j=2;j<m;j++)ids.push(0,j-1,j,n*m,n*m+j,n*m+j-1);
   g.setIndex(ids);
   return g;
 }
 function tissue(n,m,detail=false,fin=false){
   const g=loft(n,m);
   const mat=new T.MeshPhongMaterial({side:T.DoubleSide,shininess:27,specular:0x39312c,vertexColors:true});
   mat.userData.grain=detail&&!fin;
   let o={mesh:mesh(g,mat),cap:mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({side:T.DoubleSide})),n,m,fin,detail};
   o.whole=g;o.fullN=n;o.flat=o.cap.geometry;o.plain=o.cap.material;
   solids.push(o);return o;
 }
 function draw(o,base,face,alpha,at){
   const {mesh,cap,m,detail}=o,mat=mesh.material;
   mesh.visible=alpha>0;cap.visible=false;o.edge=-1;
   if(!mesh.visible)return;
   const transverse=isTransverse()&&!o.fin;
   let start=0,stop=1;
   o.n=o.fullN;mesh.geometry=o.whole;
   if(transverse){
     // x is affine in q for every axial loft. Generate only the retained
     // part, ending on the exact cutting ring. Keep every circumferential
     // sample, including the columns turning into the neural tube.
     const x=sliceX(),left=clip.normal.x<0;
     const x0=at(0,0)(0,0)[0],x1=at(1,o.n)(0,0)[0];
     if(left?x<=x0:x>=x1){mesh.visible=false;return}
     if(x>x0&&x<x1){
       const q=(x-x0)/(x1-x0);
       if(left)stop=q;else start=q;
       o.n=detail?24:somitic.includes(o)?28:16;
       o.edge=left?o.n:0;
       if(!o.section)o.section=loft(o.n,m,true);
       mesh.geometry=o.section;
     }
   }
   const n=o.n,g=mesh.geometry,P=g.attributes.position,col=g.attributes.color;
   mat.color.set(base);o.plain.color.set(face);mat.clippingPlanes=cut&&!transverse?[clip]:[];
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
   for(let i=0,k=0;i<=n;i++){
     const u=i/n;
     const q=o.edge<0?(1-cos(pi*u))*.5:
       o.edge?stop*(1-cos(pi*u*.5)):start+(1-start)*sin(pi*u*.5);
     const f=at(q,i);
     let attenuation=0;
     for(let j=0;j<m;j++,k++){
       const [x,y,z,c]=f(j,j/m);P.setXYZ(k,x,y,z);
       // All points in this ring are equally far behind the cut.
       if(!j&&transverse)attenuation=1-exp(-8*Math.max(0,clip.constant+clip.normal.x*x));
       const strength=j<m/2?(o===skin?0:o===nerve?.28+.60*sealed:.76):o===yolk?.92:.76;
       const light=1-strength*attenuation;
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
   // The groove is still deepening when its lips begin to roll inward.
   // Each axial level reaches contact at a slightly different time.
   const contact=13.92-.32*q;
   const f=smooth(t,12,13.13),close=smooth(t,12.87-.12*q,contact);
   const angle=1.46*f+(pi-1.46)*close;
   const settle=smooth(t,13.28-.13*q,14-.04*q);
   const separate=smooth(t,contact-.05,14.04-.11*q);
   const wide=.315+.35*anterior+.09*(1-q);
   return {q,x,w,h,y,z,dev,anterior,f,close,wide,angle,settle,separate,contact};
 }
 function point(r,y,z){return [r.x,r.y+y*r.h,r.z+z*r.w]}
 // A fixed material coordinate b moves continuously from plate to lumen.
 // Rotate the apical-to-basal columns as the sheet curls. At contact the
 // two edges meet on the midline and the enclosed lumen stays open.
 function neural(r,b,d=0){
   const {wide,f,close,anterior,dev,angle,settle}=r;
   const theta=b*angle,mature=bud*.56+larva*.19;
   const flat=1-.39*wide*wide-.017*(1-b*b);
   const py=mix(1-.46*(wide*b)**2,flat,plate);
   const tubeY=.852-.087*bud-.012*larva;
   const ry=(.111+.019*anterior)*(1-mature*.56);
   const rz=(.071+.067*anterior)*(1-mature*.46);
   const floor=mix(.757,tubeY-ry,close);
   const rise=mix(.335,2*ry,settle);
   // The half-angle identity avoids cancellation at the flat plate.
   const arc=angle<1e-5?b:sin(theta*.5)/sin(angle*.5);
   const span=mix(mix(wide,.323+.46*anterior,f),pi*rz,close);
   const y=mix(py,floor+rise*arc*arc,f)-d*mix(.128,.113-.038*mature,close)*cos(theta);
   const z=span*(angle<1e-5?b:sin(theta)/angle)+d*mix(.128,.114-.043*mature,close)*sin(theta);
   return [mix(1,y,dev),z*dev];
 }
 function surface(r,b,d){
   const {close,angle,separate}=r;
   const lift=close*r.dev*(.216-.14*bud-.038*larva);
   const mag=1-.081*d;
   let rim=d?r.inner:r.outer;
   if(!rim){
     // Follow the turning fold from its apical tip to its outer shoulder.
     // The paired epidermal edges seal over the tube, then gently separate
     // from it without a last-frame change in the dorsal contour.
     const [ay,az]=neural(r,1,0),[by,bz]=neural(r,1,1);
     const roll=smooth(angle,.26,1.72);
     const attach=d?.632+.368*roll:roll;
     let y=mix(ay,by,attach)+(1-d)*.081*roll*r.dev;
     let z=mix(az,bz,attach);
     y=mix(y,mag+lift,separate);z*=1-separate;
     const a=Math.atan2(z,y);
     rim={a,delta:Math.hypot(z,y)-mag-lift*gauss(a,0,.374)};
     if(d)r.inner=rim;else r.outer=rim;
   }
   const u=1-abs(b),round=fold*(1-close)*(1-bud);
   // Keep samples near the crest and round the epidermal lip as it turns.
   const phi=rim.a+(pi-rim.a)*u*(1-.61*round*exp(-7*u));
   const radius=mag+lift*gauss(phi,0,.374)+rim.delta*gauss(phi-rim.a,0,.235);
   const bevel=(1-d)*.038*r.dev*round*smooth(angle,.7,1.54)*gauss(u,0,.022);
   return [radius*cos(phi)-bevel,Math.sign(b)*(radius*sin(phi)-.43*bevel)];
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
 function cutFace(o){
   const cap=o.cap;
   if(!isTransverse()){
     cap.geometry=o.flat;cap.material=o.plain;capSection(o);return;
   }
   if(o.edge<0){cap.visible=false;return}
   const x=sliceX(),p=o.mesh.geometry.attributes.position,{m}=o,ring=[];
   for(let j=o.edge*m;j<(o.edge+1)*m;j++)ring.push([p.getY(j),p.getZ(j)]);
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
 const sampleContour=(knots,m)=>Array.from({length:m},(_,i)=>contour(knots,i/m));
 const bands=sampleContour(band,somitic[0].m),blocks=sampleContour(block,somitic[0].m),
   nephricRim=sampleContour(nephric,kidneys[0].m);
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
     const [d,b]=ribbon(j,skin.m),[y,z]=surface(r,b,d);
     const frac=(j*123.782+i*873.937+21*sin(i*7+j))%1;
     const pigment=smooth(y,-.80+.26*plate,.27+.20*larva);
     let c=cream.clone().lerp(brown,pigment);
     c.lerp(amber,.32*bud*smooth(y,-.45,.35));
     c.lerp(dark,larva*gauss(y,.23,.19)*.77);
     c.lerp(inner,.78*d);
     if(paint)c.copy(blue).multiplyScalar((.9+.13*y)+.22*d);
     let modulation=.855+.218*frac+.058*sin(i*2+j*11);
     if(bud){
       const segment=.5+.5*cos(2*pi*(q*22-1.55*abs(y-.37)));
       const muscle=smooth(q,.17,.34)*smooth(q,1,.94)*gauss(y,.30,.42)*bud;
       modulation+=muscle*(.35-1.01*segment**3);
     }
     c.multiplyScalar(modulation);
     return [...point(r,y,z),c];
    };
   });
   const nerveTone=paint?blue.clone().lerp(navy,plate):C(0x503527).lerp(C(0x8d7766),plate);
   const nerveLight=paint?C(0x8dc1ee):C(0xdab274);
   draw(nerve,0xffffff,paint?0x1e60ac:0x7f6457,1,q=>{
     const r=profile(q);
     return j=>{
       const [d,b]=ribbon(j,nerve.m),[y,z]=neural(r,b,d);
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
       return j=>{
         const [za,ya]=bands[j],[zb,yb]=blocks[j];
         const z=mix(za,zb,separate),y=mix(ya,yb,separate);
         const shift=.068*r.f*(1-r.close)*gauss(z,.17,.164)*smooth(y,.48,.69);
         return point(r,mix(.557,y,seg*taper),sign*mix(.363,z+shift,seg*taper));
       };
     });
     draw(kidneys[k],paint?0xc7356b:0xb35c48,paint?0xe04b79:0xc46e52,late>0&&larva<1?1:0,q=>{
       const r=profile(axialLevel(.465)-.186+.40*q),a=nephricScale(r.q);
       return j=>{
         const [z,y]=nephricRim[j];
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
   const plateTag=t<12.32?'神経板':r.close<1?'神経溝':'神経管';
   if(t<14.72){
     if(r.close<1||inside){
       tag(plateTag,point(r,...neural(r,0,r.close<1?0:.47)));
       if(t>12.26&&r.close<1){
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
 function crossSection(playing){
   if(!isTransverse())return null;
   const x=sliceX(),q=.5+.5*x/profile(1).x,r=profile(q);
   const sign=-Math.sign(clip.normal.x);
   const a=1.76,nephric=nephricScale(q)>.2;
   const hasSomites=t>13.72&&q<.22+.55*sealed&&q>.18;
   const split=gap(r,a);
   const labels=[];
   // Anchors expressed in section space. The last two fields are the
   // preferred label column and vertical slot, not projected positions.
   const add=(name,x,y,side,slot,alpha=1)=>labels.push([name,x,-y,side,slot,alpha]);
   // A leader should not jump across the section when the fold label
   // gives way to the epidermis. Pausing always restores all labels.
   const opacity=playing?smooth(Math.min(abs(t-12.27),abs(t-r.contact)),0,.035):1;
   const tube=r.close>=1;
   const [ny,nz]=neural(r,.52*smooth(r.close,.94,1),.45*(1-smooth(t,12.20,12.36)+smooth(r.close,.94,1)));
   add(tube?'神経管':t<12.27?'神経板':'神経溝',-nz,ny,-1,.095);
   if(!tube&&t>=12.27){
     const [y,z]=neural(r,1,.45);add('神経ひだ',z,y,1,.065,opacity);
   }else add(tube?'表皮':'外胚葉',.67,.686,1,.098,opacity);
   if(q>.155&&rod.edge>=0)add('脊索',0,rodHeight(r),-1,.278);
   if(somitic[0].edge>=0&&q>.152)add(hasSomites?'体節':'中胚葉',.353,.571,1,.253);
   if(nephric)add('腎節',.482,.295,1,.409);
   if(yolk.edge>=0){
     add('原腸腔',0,.143+.057*sealed,-1,.49);
     add('内胚葉',-.333,-.319,-1,.788);
   }
   if(hasSomites)add('側板',.88*sin(a),.88*cos(a),1,.68);
   if(split>.045)add('体腔',(.857-.5*split)*sin(2.22),(.857-.5*split)*cos(2.22),1,.861);
   return {sign,labels,center:[x,r.y,r.z],height:r.h,width:r.w,dorsalMap};
 }
 function tissuePosition(key,b){
   const r=profile(.5+.5*sliceX()/profile(1).x);
   if(key==='neural')return point(r,...neural(r,b,.45));
   if(key==='skin')return point(r,.929*Math.cos(b),.929*Math.sin(b));
   if(key==='rod')return point(r,rodHeight(r)+.066*Math.cos(b),.068*Math.sin(b));
   if(key==='gut')return point(r,.143+.057*sealed+(.178-.061*sealed)*Math.cos(b),.37*Math.sin(b));
 }
 return {root,update,crossSection,tissuePosition,hasFocus:()=>!!focus};
}

// Build a lit mesh for the exposed end of each tissue. All vertices are in
// embryo coordinates. The boundary stays on the cutting plane. Fine relief
// inside each patch gives the cut the same cellular texture as the gastrula.
function makeSectionSurface(){
 const T=THREE,geometry=new T.BufferGeometry();
 const material=new T.MeshPhongMaterial({
   side:T.DoubleSide,vertexColors:true,shininess:28,specular:0x362b24
 });
 material.userData.grain=true;
 material.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 tissuePosition;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n tissuePosition=position;');
   s.fragmentShader='varying vec3 tissuePosition;\n'+s.fragmentShader.replace('#include <color_fragment>',
    '#include <color_fragment>\n vec3 p=floor(tissuePosition*180.); diffuseColor.rgb*=.90+.20*fract(sin(dot(p,vec3(41.16,87.1,251.9)))*2214.6);');
 };
 const random=i=>{const a=Math.sin(137.61*i+2.37)*7381;return a-Math.floor(a)};
 const lerp=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
 let cells;
 function clip(poly,u,v,c){
   if(!poly.length)return poly;
   const out=[];
   let a=poly[poly.length-1],da=u*a[0]+v*a[1]-c;
   for(const b of poly){
     const db=u*b[0]+v*b[1]-c;
     if((da<0)!==(db<0))out.push(lerp(a,b,da/(da-db)));
     if(db<0)out.push(b);
     a=b;da=db;
   }
   return out;
 }
 // A cached Voronoi lattice deforms with the tissue, keeping texture
 // stable during animation and as the observer moves around the embryo.
 function lattice(h,w){
   const seeds=[],polys=[];
   for(let j=-2;j<w/.86+2;j++)for(let i=-2;i<h+2;i++){
     const k=i+100*j;
     seeds.push([i+.5*(j&1)+.52*random(k),.86*j+.52*random(-k-42)]);
   }
   for(const [y,z] of seeds){
     if(y< -1||y>h+1||z< -1||z>w+1)continue;
     let poly=[[y-1,z-1],[y+1,z-1],[y+1,z+1],[y-1,z+1]];
     for(const [a,b] of seeds){
       const u=a-y,v=b-z,l=u*u+v*v;
       if(l>5||!l)continue;
       poly=clip(poly,u,v,u*y+v*z+l/2);
     }
     polys.push(poly.map(([a,b])=>[a/h,b/w]));
   }
   return polys;
 }
 function update(kind,x,ring,sign){
   const pos=[],rgb=[],ids=[];
   function vertex(y,z,h,tint){
     pos.push(x+sign*(h+.00018),y,z);rgb.push(tint,tint,tint);
   }
   // Two sloping rings and an apex. Bound the axial relief by the size
   // of the cut cell, including where an organ tapers to a point.
   function patch(poly,k){
     const n=poly.length;
     if(n<3)return;
     let y=0,z=0,area=0;
     for(let i=0;i<n;i++){
       const a=poly[i],b=poly[(i+1)%n];
       y+=a[0];z+=a[1];area+=a[0]*b[1]-a[1]*b[0];
     }
     if(Math.abs(area)<1e-10)return;
     y/=n;z/=n;
     const h=Math.min(.014,Math.sqrt(Math.abs(area))*(.084+.04*random(k+42)));
     const tone=.92+.21*random(k+324);
     if(area*sign<0)poly.reverse();
     const c=pos.length/3;
     vertex(y,z,h,tone*1.06);
     for(let i=0;i<n;i++){
       const [a,b]=poly[i];
       vertex(y+.72*(a-y),z+.72*(b-z),h*.67,tone);
       vertex(a,b,0,tone*.57);
       const s=c+1+2*i,t=c+1+2*((i+1)%n);
       ids.push(c,s,t,s,s+1,t,t,s+1,t+1);
     }
   }
   const half=ring.length/2,end=ring.length-1;
   if(kind==='skin'||kind==='nerve'||kind==='plate'){
     // Follow the paired apical/basal vertices as the neural sheet folds.
     const stride=kind==='nerve'?2:1;
     for(let i=0;i<half-1;i+=stride){
       const j=Math.min(half-1,i+stride);
       patch(ring.slice(i,j+1).concat(ring.slice(end-j,end-i+1)),i);
     }
   }else{
     const yolk=kind==='yolk',outer=yolk?ring.slice(0,half):ring;
     let y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity;
     for(const [y,z] of outer){
       y0=Math.min(y0,y);y1=Math.max(y1,y);z0=Math.min(z0,z);z1=Math.max(z1,z);
     }
     if(!cells)cells=lattice(...({yolk:[16,21],somite:[7,7],kidney:[4,6],rod:[4,4]})[kind]);
     // Carve the convex lumen out of the cut cells. Subtract one half
     // space at a time so a polygon can never bridge the empty channel.
     const walls=[];
     let lo=Infinity,hi=-Infinity;
     if(yolk){
       for(let j=half;j<end;j++){
         const a=ring[j],b=ring[j+1],u=a[1]-b[1],v=b[0]-a[0];
         walls.push([u,v,u*a[0]+v*a[1]]);
         lo=Math.min(lo,a[0]);hi=Math.max(hi,a[0]);
       }
     }
     function carve(poly,k){
       const crossing=[];
       for(const [u,v,c] of walls){
         let outside=0;
         for(const [y,z] of poly)if(u*y+v*z>=c)outside++;
         if(outside===poly.length){patch(poly,k);return}
         if(outside)crossing.push([u,v,c]);
       }
       // Start with the nearest wall to avoid long, thin slivers.
       const distance=([u,v,c])=>Math.max(...poly.map(([y,z])=>u*y+v*z-c))/Math.hypot(u,v);
       crossing.sort((a,b)=>distance(b)-distance(a));
       for(const [u,v,c] of crossing){
         patch(clip(poly,-u,-v,-c),k);
         poly=clip(poly,u,v,c);
       }
     }
     for(let k=0;k<cells.length;k++){
       let bottom=Infinity,top=-Infinity;
       const poly=cells[k].map(([u,v])=>{
         const y=y0+(y1-y0)*u;
         bottom=Math.min(bottom,y);top=Math.max(top,y);
         return [y,z0+(z1-z0)*v];
       });
       let part=outer;
       for(let j=0;j<poly.length&&part.length;j++){
         const a=poly[j],b=poly[(j+1)%poly.length],u=b[1]-a[1],v=a[0]-b[0];
         part=clip(part,u,v,u*a[0]+v*a[1]);
       }
       if(yolk&&bottom<hi&&top>lo)carve(part,k);
       else patch(part,k);
     }
   }
   // Retain GPU buffers between frames. Give discarded indices zero area
   // so they contribute nothing when the surface normals are recomputed.
   if(!geometry.index||ids.length>geometry.index.count||pos.length>geometry.attributes.position.array.length){
     geometry.dispose();
     const count=Math.ceil(pos.length*.44)+16;
     for(const attr of ['position','normal','color'])geometry.setAttribute(attr,new T.BufferAttribute(new Float32Array(count*3),3));
     geometry.setIndex(new T.BufferAttribute(new Uint16Array(Math.ceil(ids.length*.44+16)*3),1));
   }
   const {position,color}=geometry.attributes,idx=geometry.index;
   position.array.set(pos);color.array.set(rgb);idx.array.set(ids);idx.array.fill(0,ids.length);
   position.needsUpdate=color.needsUpdate=idx.needsUpdate=true;
   geometry.setDrawRange(0,ids.length);geometry.computeVertexNormals();
 }
 return {geometry,material,update};
}

// Only annotations use the HUD. Anchor each leader in world space
// and project it with the same camera that renders the section.
function drawSectionLabels(ctx,section,project,scale,width,height,focus,legend){
 const {labels,center,sign}=section;
 const rx=scale*section.width;
 const [cx]=project(...center),narrow=width<580;
 const anchor=(u,v)=>project(center[0],center[1]-section.height*v,center[2]-sign*section.width*u);
 const compact=width<740,fs=narrow?12:compact?13:15;
 ctx.font='600 '+fs+'px -apple-system,BlinkMacSystemFont,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
 const smallHeight=height<360;
 const h=smallHeight?21:narrow?24:29,pad=narrow?5:9;
 const top=(narrow?54:width<700?61:73)+h/2;
 const bottom=height-(narrow?legend.hidden?54:83:68)-h/2;
 const edge=narrow?7:compact?12:20;
 const offset=rx+Math.min(width*.10,68);
 const mag=document.getElementById('magnify').getBoundingClientRect(),magL=mag.left-ctx.canvas.getBoundingClientRect().left;
 const legendBottom=!legend.hidden&&getComputedStyle(legend).flexDirection==='column'?legend.offsetTop+legend.offsetHeight+10:0;

 const bubbles=[];
 // Preserve anatomical order on each side; reserve a column for the zoom buttons.
 for(const side of [-1,1]){
   const items=labels.filter(l=>l[3]===side);
   const columnWidth=fs*Math.max(...items.map(l=>l[0].length))+2*pad;
   let x=side<0?Math.max(edge,cx-offset-columnWidth):Math.min(width-edge-columnWidth,cx+offset);
   let yMin=top;
   if(side<0&&legendBottom&&x<legend.offsetLeft+legend.offsetWidth+8){
     if(cx-rx>legend.offsetLeft+legend.offsetWidth+columnWidth+28)x=legend.offsetLeft+legend.offsetWidth+14;
     else yMin=Math.max(top,Math.min(legendBottom+h/2,bottom-(items.length-1)*(h+6)));
   }
   for(let i=0,prev=yMin-h-5;i<items.length;i++){
     const [s,u,v,,slot,alpha]=items[i],[tx,ty]=anchor(u,v);
     if(tx<0||tx>width||ty<0||ty>height)continue;
     let ly=Math.max(prev+h+5,Math.min(bottom-(items.length-i-1)*(h+5),yMin+(bottom-yMin)*slot));
     const w=ctx.measureText(s).width+pad*2;
     let lx=side<0?x+columnWidth-w:x;
     if(side>0&&lx+w>magL-4&&Math.abs(ly-height/2)<mag.height/2+h/2+4){
       lx=magL-w-5;
     }
     prev=ly;bubbles.push({s,tx,ty,ly,lx,w,side,alpha,selected:focus===s});
   }
 }
 ctx.save();
 for(const b of bubbles){
   ctx.globalAlpha=b.alpha;
   const {tx,ty,side,lx,ly,w,selected}=b,bx=side<0?lx+w:lx;
   const k=bx-side*Math.min(narrow?5:18,Math.abs(bx-tx)*.4);
   ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(k,ly);ctx.lineTo(bx,ly);
   ctx.lineJoin='round';ctx.lineWidth=selected?4:2.8;ctx.strokeStyle='#ffffffde';ctx.stroke();
   ctx.lineWidth=selected?2.2:1.15;ctx.strokeStyle=selected?'#00583e':'#285e53';ctx.stroke();
   ctx.beginPath();ctx.arc(tx,ty,selected?4.2:Math.min(3.35,rx*.022),0,Math.PI*2);
   ctx.fillStyle='#12624f';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.stroke();
 }
 for(const {s,lx,ly,w,selected,alpha} of bubbles){
   ctx.globalAlpha=alpha;
   ctx.fillStyle=selected?'#08664e':'rgba(255,255,255,.962)';
   ctx.strokeStyle=selected?'#075f4c':'#c4dcd4';ctx.lineWidth=1;
   ctx.beginPath();ctx.roundRect(lx,ly-h/2,w,h,6);ctx.fill();ctx.stroke();
   ctx.fillStyle=selected?'#fff':'#164f42';ctx.textBaseline='middle';ctx.textAlign='center';
   ctx.fillText(s,lx+w/2,ly+.5);
 }
 ctx.restore();
}

// Dorsal locator follows both the head–tail contour and the neural folds.
function drawSectionLocator(canvas,section){
 const ctx=canvas.getContext('2d'),{body,folds}=section.dorsalMap();
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,162,110);
 const length=body[body.length-1][0],u=Math.min(55,70/length);
 ctx.translate(81,55);ctx.scale(u,u);
 function area(data,fill,stroke){
   ctx.beginPath();
   for(const p of data)ctx.lineTo(...p);
   for(let i=data.length-1;i>=0;i--)ctx.lineTo(data[i][0],-data[i][1]);
   ctx.closePath();ctx.lineWidth=1.9/u;ctx.fillStyle=fill;ctx.fill();
   ctx.strokeStyle=stroke;ctx.stroke();
 }
 area(body,'#d0e8ee','#608d97');area(folds,'#417bb7','#427287');
 const x=section.center[0];
 ctx.beginPath();ctx.moveTo(x,-51/u);ctx.lineTo(x,51/u);
 ctx.lineWidth=6/u;ctx.strokeStyle='white';ctx.stroke();
 ctx.setLineDash([10/u,4/u]);ctx.lineWidth=3.8/u;ctx.strokeStyle='#aa3036';ctx.stroke();ctx.setLineDash([]);
}

function drawCellMotion(ctx,{paths},project,scale){
 const w=Math.min(5,Math.max(scale*.018,2.35));
 ctx.save();ctx.lineJoin=ctx.lineCap='round';
 for(const route of paths){
   const points=route.map(p=>project(...p)),[x,y]=points.pop();
   const length=w*3.3;
   while(points.length>1&&Math.hypot(x-points.at(-1)[0],y-points.at(-1)[1])<length*.84)points.pop();
   const [a,b]=points.at(-1),angle=Math.atan2(y-b,x-a);
   const line=new Path2D();
   for(const p of points)line.lineTo(...p);
   line.lineTo(x-length*.66*Math.cos(angle),y-length*.66*Math.sin(angle));
   const tip=new Path2D();tip.moveTo(x,y);
   for(const k of [1,-1])tip.lineTo(x-length*Math.cos(angle+k*.46),y-length*Math.sin(angle+k*.46));
   tip.closePath();
   ctx.strokeStyle='#fff9ee';ctx.lineWidth=w+2.6;ctx.stroke(line);
   ctx.lineWidth=2.5;ctx.stroke(tip);
   ctx.fillStyle=ctx.strokeStyle='#c31532';ctx.lineWidth=w;ctx.stroke(line);ctx.fill(tip);
 }
 ctx.restore();
}

function drawGastrulaLocator(canvas,plane,lip,lipReach,fold,paint){
 const ctx=canvas.getContext('2d'),V=THREE.Vector3;
 const {sin,cos,acos,atan2,hypot,sqrt,min,max,abs,PI}=Math;
 const az=.94,el=.37,eye=new V(-sin(az)*cos(el),-sin(el),cos(az)*cos(el));
 const right=new V(cos(az),0,sin(az)),down=right.clone().cross(eye);
 const project=p=>[right.dot(p),down.dot(p)];
 const n=plane.normal,center=n.clone().multiplyScalar(-plane.constant);
 const u=n.clone().cross(abs(n.y)>.994?new V(0,0,1):new V(0,1,0)).normalize();
 const v=u.clone().cross(n),sheet=new Path2D();
 let extent=1.47;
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
 const vegetal=new V(0,-1,0);
 fill(disk,paint?'#80c6ea':'#9d7156');
 if(paint)fill(cap(vegetal,cos(lip+.56*(1-fold)+.16*max(0,min(1,(lip-.46)/.56)))).area,'#f28772');
 fill(cap(vegetal,cos(lip+(paint?0:.34*(1-fold)))).area,paint?'#ffc048':'#ffe2a1');
 const light=ctx.createRadialGradient(-.34,-.41,.07,-.17,-.18,1.2);
 light.addColorStop(0,'#ffffff86');light.addColorStop(.56,'#ffffff09');light.addColorStop(1,'#4226145e');
 fill(disk,light);line(disk,'#624738',.045);
 if(fold>0&&lipReach>0){
   const groove=new Path2D(),arc=min(PI,lipReach);
   let drawing=false;
   for(let i=-56;i<=56;i++){
     const f=arc*i/56,p=new V(-sin(lip)*cos(f),-cos(lip),sin(lip)*sin(f));
     if(eye.dot(p)<0){drawing=false;continue}
     if(drawing)groove.lineTo(...project(p));else groove.moveTo(...project(p));
     drawing=true;
   }
   ctx.globalAlpha=fold;
   line(groove,'#ffedbe',.12);line(groove,'#802d23',.071);
   ctx.globalAlpha=1;
 }
 const sign=eye.dot(n)>0?-1:1;
 const {area,edge,hidden}=cap(n.clone().multiplyScalar(sign),-sign*plane.constant);
 ctx.save();ctx.clip(area,'evenodd');plate();ctx.restore();
 // A deep cut can lie entirely behind the visible hemisphere.
 if(hidden)ctx.globalAlpha=.43;
 ctx.setLineDash([.18,.16]);line(edge,'#ffffff',.137);line(edge,'#00529e',.081);
 ctx.restore();
}

const T=THREE;
const camera=new T.OrthographicCamera(-2,2,2,-2,.01,25),scene=new T.Scene();
scene.add(camera);scene.add(new T.HemisphereLight(0xfffefa,0xffe8d7,1.65));
const sun=new T.DirectionalLight(0xfffdf5,2.05),rim=new T.DirectionalLight(0xcdf9ff,1.3);
sun.position.set(-3,4,4);rim.position.set(3,3,-4);camera.add(sun,rim);
const aim=new T.Object3D();aim.position.set(0,0,-1);camera.add(aim);sun.target=rim.target=aim;
const builders=[makeCleavage,makeGastrula,makeLarva],models=[],cache=new Map();
let canvas,renderer,software=false;
function setup(forceSoftware=false){
 canvas=document.createElement('canvas');
 const params={alpha:true,antialias:true,powerPreference:'high-performance',premultipliedAlpha:true,preserveDrawingBuffer:false};
 if(!forceSoftware&&typeof WebGLRenderingContext!=='undefined'){
   try{
     const context=canvas.getContext('webgl2',params)||canvas.getContext('webgl',params);
     if(context){
       renderer=new T.WebGLRenderer({...params,canvas,context});
       renderer.localClippingEnabled=true;renderer.setClearColor(0xffffff,0);
       canvas.addEventListener('webglcontextlost',()=>{cache.clear();setup(true)});
       return;
     }
   }catch(e){canvas=document.createElement('canvas')}
 }
 software=true;renderer=makeSoftware(canvas);
}
let size=0;
function render(index,t,opt,pixels,extent){
 if(!renderer)setup();
 if(!models[index]){models[index]=builders[index]();scene.add(models[index].root)}
 models.forEach((m,i)=>{m.root.visible=i===index});
 const model=models[index],eye=opt.eye;
 camera.left=-extent;camera.right=extent;camera.top=extent;camera.bottom=-extent;
 camera.updateProjectionMatrix();camera.position.copy(eye).multiplyScalar(6);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 const labels=model.update(t,opt,0);
 const m=software?Math.min(pixels,window.slowPreview?448:768):window.slowPreview?Math.min(704,pixels):pixels;
 if(size!==m||canvas.width!==m){renderer.setSize(m,m,false);size=m}
 renderer.render(scene,camera);
 return {image:canvas,labels,guides:index===1?model.guides():null,tracked:index===1&&opt.mode==='cut'?model.trackedCells():[],
   section:index===2?model.crossSection(false):null,tissue:index===2?model.tissuePosition:null,
   transform:camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse)};
}
function stamp(g,cx,cy,r,t,o={}){
 const index=t<=7?0:t<=11?1:2,angle=o.heading||0,tilt=o.tilt||0;
 const eye=new T.Vector3(Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt));
 const plane=new T.Plane(eye.clone().negate(),o.depth||0);
 if(o.transverse)plane.normal.set(-1,0,0);
 const opt={mode:o.mode||'outer',plane,eye,focus:'',color:!!o.color,nuclei:!!o.nuclei,axes:false,division:false,labels:true,dye:o.dye};
 const extent=o.extent||(index===2?1.31:1.125),full=r*extent;
 const xform=g.getTransform(),device=Math.hypot(xform.a,xform.b);
 const pixels=Math.max(256,Math.min(1280,Math.ceil(2*full*device/64)*64));
 const key=[t,opt.mode,opt.nuclei,opt.color,angle,tilt,o.depth,!!o.transverse,pixels,extent,o.dye?.id].join('|');
 let entry=cache.get(key);
 if(!entry){
   entry=render(index,t,opt,pixels,extent);
   if(o.cache){
     const thumb=document.createElement('canvas');thumb.width=canvas.width;thumb.height=canvas.height;
     thumb.getContext('2d').drawImage(canvas,0,0);
     entry.image=thumb;
     if(cache.size>=10)cache.delete(cache.keys().next().value);
     cache.set(key,entry);
   }
 }
 const project=(x,y,z=0)=>{const v=new T.Vector3(x,y,z).applyMatrix4(entry.transform);return [cx+v.x*full,cy-v.y*full]};
 g.drawImage(entry.image,cx-full,cy-full,2*full,2*full);
 if(o.flow&&window.frogFlow!==false&&entry.guides&&opt.mode==='cut')drawCellMotion(g,entry.guides,project,r);
 return {...entry,project,plane,eye};
}
window.frogStamp=stamp;
window.frogMap=drawGastrulaLocator;
window.neuralMap=drawSectionLocator;
window.frogMotion=drawCellMotion;

})();
