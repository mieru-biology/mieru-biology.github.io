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
