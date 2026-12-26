// Orthographic molecular surfaces for Canvas 2D, including tablets without WebGL.
(() => {
'use strict';
const cache=new Map();
const clamp=x=>Math.min(1,Math.max(0,x));
function unpack([origin,step,pos,indices],key){
  const bytes=atob(pos),ix=atob(indices),faces=[];
  const p=new Float32Array(bytes.length),n=new Float32Array(p.length);
  const ao=new Float32Array(p.length/3),hinge=new Float32Array(ao.length);
  for(let i=0;i<p.length;i++)p[i]=origin[i%3]+bytes.charCodeAt(i)*step;
  // Trace a shallow cleft across the exposed α/β interface. Enlarge it to
  // accommodate the readable nucleotide symbols used in the close-up.
  const pair=key==='alpha'||key==='beta';
  for(let i=0,j=0;i<p.length;i+=3,j++){
    const dx=(p[i]-3)/22,dy=(p[i+1]-109)/7.7;
    const pocket=pair?Math.exp(-dx*dx*dx*dx-dy*dy)*clamp((p[i+2]-20)/16):0;
    p[i+2]-=9*pocket;
    ao[j]=1-.31*pocket;
  }
  let id=0,value=0,bits=0;
  for(let i=0;i<ix.length;i++){
    const a=ix.charCodeAt(i);
    value|=(a&127)<<bits;
    if(a&128){bits+=7;continue}
    id+=(value>>>1)^-(value&1);faces.push(id);bits=value=0;
  }
  for(let i=0;i<faces.length;i+=3){
    const a=faces[i]*3,b=faces[i+1]*3,d=faces[i+2]*3;
    const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2];
    const u=p[d]-p[a],v=p[d+1]-p[a+1],w=p[d+2]-p[a+2];
    for(const j of [a,b,d]){n[j]+=y*w-z*v;n[j+1]+=z*u-x*w;n[j+2]+=x*v-y*u}
  }
  for(let i=0,h=0;i<n.length;i+=3,h++){
    const len=Math.hypot(n[i],n[i+1],n[i+2])||1;
    n[i]/=len;n[i+1]/=len;n[i+2]/=len;
    if(pair)ao[h]*=.70+.30*clamp((Math.hypot(p[i],p[i+2])-14)/29);
    if(key==='ring')ao[h]=.82+.18*clamp((p[i]-10)/13);
    const f=clamp((119-p[i+1])/27);
    hinge[h]=f*f*(3-2*f);
  }
  return {p,n,f:new Uint16Array(faces),ao,hinge};
}
function shapes(kind){
  const id=kind==='chl'?'6FKF':'5ARA';
  if(!cache.has(id)){
    const model={};
    for(const [key,data] of Object.entries(window.ATPBackbones[id]))model[key]=unpack(data,key);
    cache.set(id,model);
  }
  return cache.get(id);
}
const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
let img,depth,rgba,W,H,buffer=new Float32Array(4096),ratio;
function begin(w,h,dpr){
  ratio=Math.min(2,Math.max(1.5,dpr),Math.sqrt(1150000/(w*h)));
  const width=Math.ceil(w*ratio),height=Math.ceil(h*ratio);
  if(W!==width||H!==height){
    W=canvas.width=width;H=canvas.height=height;
    img=ctx.createImageData(W,H);rgba=new Uint32Array(img.data.buffer);depth=new Float32Array(W*H);
  }
  depth.fill(-10000);rgba.fill(0);
}
function flush(context,opacity=1){
  ctx.putImageData(img,0,0);
  context.save();context.globalAlpha=opacity;context.drawImage(canvas,0,0,W/ratio,H/ratio);context.restore();
}
const palette=new Map();
function ramp(hex){
  if(!palette.has(hex)){
    const rgb=parseInt(hex.slice(1),16),table=new Uint32Array(256);
    for(let i=0;i<256;i++){
      const k=Math.min(1,i/158),white=Math.max(0,(i-158)/136);
      const ch=n=>Math.round(n*k+(255-n)*white);
      table[i]=0xff000000|(ch(rgb&255)<<16)|(ch((rgb>>8)&255)<<8)|ch(rgb>>16);
    }
    palette.set(hex,table);
  }
  return palette.get(hex);
}
// Per-vertex diffuse and specular light; interpolate luminance and depth in
// screen space. Culling and a shared depth buffer prevent see-through seams.
function draw(mesh,col,cam,angle=0,open=0){
  const {p,n,f,ao,hinge}=mesh, a=angle+cam.yaw, C=Math.cos(a),S=Math.sin(a),cp=cam.cp,sp=cam.sp;
  const cx=cam.cx*ratio,cy=cam.cy*ratio,scale=cam.scale*ratio;
  if(buffer.length<4*ao.length)buffer=new Float32Array(4*ao.length);
  const v=buffer;
  for(let q=0,h=0,j=0;q<p.length;q+=3,h+=4,j++){
    const d=hinge[j]*open;
    const x=p[q]+d*7,y=p[q+1]-d*5,z=p[q+2]+d*10;
    const u=x*C-z*S,b=x*S+z*C;
    v[h]=cx+u*scale;v[h+1]=cy-(y*cp-b*sp)*scale;
    v[h+2]=b*cp+y*sp;
    const nx=n[q]*C-n[q+2]*S,t=n[q]*S+n[q+2]*C;
    const ny=n[q+1]*cp-t*sp,nz=t*cp+n[q+1]*sp;
    const light=Math.max(0,-.455*nx+.65*ny+.60*nz);
    const highlight=Math.max(0,-.255*nx+.35*ny+.90*nz);
    const rim=Math.max(0,.5-nz);
    v[h+3]=Math.min(250,ao[j]*(103+light*85+ny*8+42*highlight**13+18*rim));
  }
  const colors=ramp(col);
  for(let k=0;k<f.length;k+=3){
    const A=f[k]*4,B=f[k+1]*4,D=f[k+2]*4;
    const x=v[A],y=v[A+1],z=v[A+2],l=v[A+3];
    const bx=v[B]-x,by=v[B+1]-y,dx=v[D]-x,dy=v[D+1]-y;
    const area=bx*dy-by*dx;
    if(area>=-1e-6)continue;
    const left=Math.max(0,Math.ceil(Math.min(x,v[B],v[D]))),right=Math.min(W-1,Math.floor(Math.max(x,v[B],v[D])));
    const top=Math.max(0,Math.ceil(Math.min(y,v[B+1],v[D+1]))),bottom=Math.min(H-1,Math.floor(Math.max(y,v[B+1],v[D+1])));
    const uz=(v[B+2]-z)/area,vz=(v[D+2]-z)/area,ul=(v[B+3]-l)/area,vl=(v[D+3]-l)/area;
    for(let row=top;row<=bottom;row++){
      let u=(left-x)*dy-(row-y)*dx,t=(row-y)*bx-(left-x)*by;
      for(let col=left,h=row*W+col;col<=right;col++,h++,u+=dy,t-=by){
        if(u>1e-5||t>1e-5||u+t<area-1e-5)continue;
        const d=z+u*uz+t*vz;
        if(d>depth[h]){depth[h]=d;rgba[h]=colors[(l+u*ul+t*vl)|0]}
      }
    }
  }
}
function visible(x,y,z,slack=0){
  const i=Math.round(x*ratio),j=Math.round(y*ratio);
  return i>=0&&j>=0&&i<W&&j<H&&z+slack>=depth[i+j*W];
}
window.ATPSurface={shapes,begin,draw,flush,visible};
})();
