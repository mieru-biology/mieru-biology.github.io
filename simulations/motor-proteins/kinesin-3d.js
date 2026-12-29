// Kinesin-1 teaching model. Motor and tubulin surfaces are smoothed
// from PDB 3J8Y (Shang et al., 2014). Interpolated steps and flexible
// linkers are schematic. Distances in nm, +X towards the plus end.
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float ao;
uniform vec4 G[8];
uniform mat4 M;
out vec3 P,N;
out float AO;
void main(){
 P=(M*vec4(position,1.)).xyz;
 N=mat3(M)*normal; AO=ao;
 vec3 p=P-G[6].xyz;
 float z=dot(p,G[3].xyz);
 float w=1.-z/G[2].w;
 gl_Position=vec4(dot(p,G[1].xyz)*G[0].y/G[0].x/G[1].w,dot(p,G[2].xyz)/G[1].w,-z*.017,w);
}`;
const FS=`#version 300 es
precision highp float;
in vec3 P,N;
in float AO;
uniform vec4 G[8];
uniform vec4 C;
out vec4 color;
float shadow(vec4 h,vec3 p){
 vec3 q=h.xyz-p;
 float lift=max(0.,q.y);
 q.x+=.35*lift;
 q.z-=.22*lift;
 q.x*=.82;
 float falloff=1./(1.+.09*lift*lift);
 float sh=exp(-dot(q.xz,q.xz)*.165*sqrt(falloff))*falloff;
 return (1.-.68*sh)*(1.-.46*exp(-.155*dot(q,q)));
}
void main(){
 vec3 n=normalize(N),cam=G[3].xyz;
 vec3 v=normalize(cam*G[2].w-(P-G[6].xyz));
 float z=dot(P-G[6].xyz,cam);
 float nv=max(0.,dot(n,v));
 vec3 l=normalize(vec3(-.56,.86,.52));
 vec3 l2=normalize(vec3(.4,.54,-.75));
 float key=clamp((dot(l,n)+.31)*.764,0.,1.);
 float wrap=max(0.,dot(n,l2));
 float rim=pow(1.-nv,3.);
 float ao=pow(clamp(AO,.1,1.),.95);
 float occ=1.;
 vec3 albedo=C.rgb;
 bool mt=C.w<.5;
 if(mt){
  occ=shadow(G[4],P)*shadow(G[5],P);
  occ*=.74+.26*smoothstep(-4.,1.2,P.y);
 }else{
  occ=.54+.46*smoothstep(1.8,4.0,P.y);
  float d=length(P-(C.w<1.5?G[5].xyz:G[4].xyz));
  occ*=1.-.3*exp(-.23*max(0.,d*d-4.));
 }
 vec3 bounce=mix(vec3(.32,.355,.46),vec3(.50,.51,.53),n.y*.5+.5);
 vec3 base=albedo*(bounce+.58*key+.12*wrap);
 if(!mt)base+=vec3(.08,.033,.008)*(1.-key);
 vec3 H=normalize(v+l);
 float h=max(0.,dot(n,H));
 vec3 spec=vec3(.95,.98,1.)*(.125*pow(h,32.)+.063*pow(h,8.));
 spec+=vec3(.73,.93,1.)*(.13*rim+.22*wrap*wrap+.22*rim*wrap);
 if(!mt){
  vec3 S=vec3(.072,.105,.138);
  base+=S*pow(max(0.,dot(n,normalize(vec3(.13,-.35,1.)))),3.);
 }
 vec3 rgb=(base+spec)*mix(vec3(.081,.101,.17),vec3(1.),ao)*occ;
 if(mt) rgb=mix(rgb,vec3(.03,.14,.22),.12*smoothstep(1.,12.,abs(z)));
 color=vec4(rgb,clamp(.50+(mt?z:clamp(z,-2.65,2.65))/60.,.025,.98));
}`;
const VQ=`#version 300 es
out vec2 uv;
void main(){
 uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
const FQ=`#version 300 es
precision highp float;
in vec2 uv;
uniform vec4 G[8];
uniform sampler2D tex;
out vec4 color;
float glow(vec2 p,vec2 at,float r){
 vec2 q=(p-at)/r;
 return exp(-dot(q,q));
}
vec3 sky(vec2 p){
 float a=glow(p,vec2(.54,1.03),.65);
 float b=glow(p,vec2(.88,.53),.33);
 float c=glow(p,vec2(.04,.67),.22);
 vec3 bg=vec3(.014,.064,.132)+a*vec3(.031,.171,.205)+b*vec3(.00,.075,.077)+c*vec3(.02,.038,.047);
 vec2 q=p;
 float f=glow(q,vec2(.28,.84),.028)+glow(q,vec2(.15,.58),.051)+glow(q,vec2(.77,.86),.085)+glow(q,vec2(.95,.67),.044)+glow(q,vec2(.44,1.02),.066)+glow(q,vec2(.84,.6),.015);
 return bg+vec3(.045,.067,.068)*f;
}
void main(){
 vec4 s=texture(tex,uv);
 vec3 bg=sky(uv);
 vec3 rgb=bg;
 if(s.a>.002){
  float z=(s.a-.5)*60.;
  float blur=max(0.,abs(z)-2.25);
  float r=clamp(blur*.00105,.0,.009)*G[7].w;
  rgb=s.rgb;
  if(r*G[0].y>.55){
   vec2 d=vec2(1.,0.);
   vec2 scale=vec2(r*G[0].y/G[0].x,r);
   float count=1.;
   for(int i=0;i<9;i++){
    d=mat2(-.73737,.67549,-.67549,-.73737)*d;
    vec4 t=texture(tex,uv+d*scale*sqrt((float(i)+.5)/9.));
    float w=1.-smoothstep(.085,.18,abs(t.a-s.a));
    rgb+=t.rgb*w;count+=w;
   }
   rgb/=count;
  }
  rgb=mix(rgb,bg,.49*smoothstep(3.4,16.,abs(z)));
 }
 float edge=dot(uv-.5,uv-.5);
 rgb*=1.035-.25*edge;
 rgb+=.0038*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5);
 color=vec4(rgb,1.);
}`;
const {cos,sin,PI,sqrt,abs,floor,max,min,pow}=Math,TAU=PI*2;
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,l=0,h=1)=>max(l,min(h,v)),smooth=t=>(t=clamp(t),t*t*(3-2*t)),ease=(a,b,t)=>smooth((t-a)/(b-a));
const add=(p,q)=>p.map((t,i)=>t+q[i]),sub=(p,q)=>p.map((t,i)=>t-q[i]),mul=(p,t)=>p.map(v=>v*t),lerp=(p,q,t)=>p.map((v,i)=>mix(v,q[i],t)),unit=p=>mul(p,1/(Math.hypot(...p)||1));
const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],ZERO=[0,0,0],rotate=([x,y,z],a,b,c)=>{
 let k=y*cos(a)-z*sin(a);z=y*sin(a)+z*cos(a);y=k;k=x*cos(b)+z*sin(b);z=z*cos(b)-x*sin(b);x=k;
 return [x*cos(c)-y*sin(c),x*sin(c)+y*cos(c),z]
};
const mm=(x,y,z,t)=>[...x,0,...y,0,...z,0,...t,1], id=mm(X,Y,Z,ZERO);
function chain(path,n,radius,nside=12,helix=0){
 const vertices=[],indices=[];
 let side;
 const centre=Array.from({length:n+1},(_,i)=>path(i/n));
 for(let i=0;i<=n;i++){
  let p=centre[i],dir=unit(sub(centre[min(n,i+1)],centre[max(i-1,0)]));
  if(!side)side=abs(dir[2])<.9?Z:X;
  const b=unit(cross(dir,side));side=cross(b,dir);
  let t=i/n;
  for(let j=0;j<nside;j++){
   const a=TAU*j/nside,ax=cos(a),ay=sin(a);
   let norm=add(mul(side,ax),mul(b,ay));
   const phase=t*TAU*(helix?44:8)+a;
   const r=radius(t)*(1+.044*cos(phase)+.027*cos(phase*1.66+a*1.34));
   const vertex=add(p,mul(norm,r));
   norm=unit(add(norm,mul(dir,.12*sin(phase)+.06*sin(phase*1.66+a*1.34))));
   let ambient=.9+.067*cos(phase);
   if(helix){
    const sideway=sub(p,helix(t));
    ambient*=.916+.09*clamp((norm[0]*sideway[0]+norm[2]*sideway[2])/.44,-1,1);
   }
   vertices.push(...vertex,...norm,ambient);
   if(i<n){
    const j0=nside*i+j,j1=nside*i+((j+1)%nside);
    indices.push(j0,j1,j0+nside,j1,j1+nside,j0+nside)
   }
  }
 }
 return [new Float32Array(vertices),new Uint16Array(indices)]
}
function openModels(io,models){
 io.init([VS,FS,VQ,FQ]);
 // Five records: motor, alpha/beta tubulin, lower-detail alpha/beta.
 // Each has two uint32 counts in 16-bit words, then signed vertex data
 // (XYZ in 0.002 nm units, normal and AO in Q15) and unsigned triangle indices.
 const view=new DataView(models);
 let offset=0;
 for(let i=0;i<5;i++){
  const n=view.getUint32(offset,true),m=view.getUint32(offset+4,true);offset+=8;
  const v=Float32Array.from(new Int16Array(models,offset,n),(a,k)=>a/(k%7<3?500:32767));
  offset+=2*n;
  io.mesh(i,v,new Uint16Array(models,offset,m));
  offset+=2*m;
 }
}
const D=8.18,R=10.75, KCOL=[[1,.354,.139,1],[1,.735,.235,2]],TCOL=[[.138,.536,.623,0],[.24,.706,.713,0]];
const centre=[.945,4.055,.23];
function pose(phase,follow=1){
 const k=floor(phase),t=phase-k,who=(k%2+2)%2;
 const f=ease(.102,.898,t),lift=pow(max(0,sin(PI*f)),.79);
 const pivot=D*(typeof follow==="number"?(1-follow)*(k+f)+follow*phase-.5:follow.camera)+.78;
 const heads=[0,1].map(i=>{
  const sign=i===0?1:-1,free=who===i;
  const a=free?lift:0;
  const origin=[(k+(free?2*f-1:0))*D-pivot,0,0];
  const pos=add(add(origin,centre),[a*.21*sin(TAU*f),a*(5.16+sign*.51+.23*cos(TAU*f)),a*sign*(3.65+.25*sin(TAU*f))]);
  const angles=[a*.30*sign,sign*a*(.55-.32*f),a*(1.12-2.14*f)];
  const rot=p=>rotate(p,...angles),trans=p=>add(pos,rot(sub(p,centre)));
  return {pos,m: mm(rot(X),rot(Y),rot(Z),trans(ZERO)),root:trans([.55,4.32,1.37]),free,a}
 });
 const midpoint=lerp(heads[0].root,heads[1].root,.5);
 const hinge=add(midpoint,[.32-.36*sin(TAU*t),2.58+.66*lift,.05+.20*lift]);
 const sway=.32*sin(TAU*t)+.3*sin(PI*phase);
 return {heads,hinge,pivot,sway,k,t,f,lift,who};
}
function render(io,W,H,phase,az=-.28,el=.18,width=33,follow=.7,centerY=4.8,dof=1){
 const p=pose(phase,follow),{heads,hinge,pivot,sway,k,t,f,lift,who}=p;
 let right=[cos(az),0,-sin(az)],eye=[sin(az)*cos(el),sin(el),cos(az)*cos(el)],up=cross(eye,right);
 const G=[W,H,phase,1,...right,width*.5*H/W,...up,max(width*1.85,56),...eye,0,...heads[0].pos,0,...heads[1].pos,0,0,centerY,0,0,0,0,0,dof];
 io.begin(G);
 // Neighbouring protofilaments are staggered. The seam sits on the underside.
 const range=Math.ceil((width/2+13*abs(sin(az))+4)/(D*cos(az)))+1;
 for(let j=-6;j<=6;j++){
  const a=TAU*j/13,c=cos(a),s=sin(a);
  const Y0=R*(c-1),Z0=R*s;
  const yProj=(Y0-centerY)*cos(el)-Z0*cos(az)*sin(el);
  if(yProj+5.2+(width*.65+4)*abs(sin(az)*sin(el))< -width*.56*H/W)continue;
  if(j< -1&&el<.3&&H<W*.83)continue;
  const ofs=-D*1.5/13*j;
  let near=(abs(j)<=1);
  for(let h=k-range;h<=k+range;h++){
   let x=h*D-pivot+ofs;
   if(abs(x*right[0]+Z0*right[2])>width*.72+6)continue;
   const m=mm(X,[0,c,s],[0,-s,c],[x,Y0,Z0]);
   for(let v=0;v<2;v++){
    const col=TCOL[v];
    const shade=j===0?1:(abs(j)===1?.82:.71);
    io.draw((near?1:3)+v,m,[col[0]*shade,col[1]*shade,col[2]*shade,0]);
   }
  }
 }
 for(let i=0;i<2;i++)io.draw(0,heads[i].m,KCOL[i]);
 const tall=H>W*.88;
 const lean=u=>add(hinge,[(-1.1+sway)*u*1.9+.39*sin(4*u),u*22,-.55*u+.32*sin(PI*u)]);
 for(let i=0;i<2;i++){
  const sign=i===0?1:-1;
  function strand(u){
   const theta=TAU*22*u/10.4+1.18+0.24*sin(PI*phase);
   return add(lean(u),[sign*.46*cos(theta),0,sign*.46*sin(theta)])
  }
  const r=heads[i].root,tip=strand(0),path=u=>{
   let h=sin(PI*u);
   let bow=clamp((tip[0]-r[0])*.22,-1,1);
   return add(lerp(r,tip,u),[h*.25*bow,h*(.23+bow*.08),h*(.47+sign*.36)+.1*sin(u*TAU)]);
  };
  const cubic=(a,b,c,d,x)=>lerp(lerp(lerp(a,b,x),lerp(b,c,x),x),lerp(lerp(b,c,x),lerp(c,d,x),x),x);
  const joint=u=>{
    if(u<=.16)return path(u/.20);
    if(u>=.23){const a=(u-.20)/.80;return strand(a+(tall?1.6:.32)*a*a)}
    const a=path(.8),b=add(a,mul(sub(path(.801),a),126)),d=strand(.0375),c=add(d,mul(sub(strand(.0365),d),23));
    return cubic(a,b,c,d,(u-.16)/.07);
  };
  const axis=u=>{const a=(u-.20)/.80;return u<.16?add(joint(u),[0,0,-sign*.01]):lerp(joint(u),lean(a+(tall?1.6:.32)*a*a),ease(.16,.26,u))};
  io.mesh(6+i,...chain(joint,238,u=>.32+.162*ease(.13,.23,u)+.071*ease(.09,0,u),12,axis));
  const neck=KCOL[i].map((q,j)=>j===3?q:mix(q,[1,.7,.34][j],.17));
  io.draw(6+i,id,neck);
 }
 io.end();
}

function glDevice(canvas){
 const gl=canvas.getContext("webgl2",{antialias:false,alpha:false,depth:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
 if(!gl)throw Error("WebGL 2 unavailable");
 let main,post,fb,depth,tex,fw=0,fh=0,globals;
 const meshs=[];
 function program(s,t){
  const p=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,s],[gl.FRAGMENT_SHADER,t]]){
   let obj=gl.createShader(type);
   gl.shaderSource(obj,src);gl.compileShader(obj);
   if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(obj));
   gl.attachShader(p,obj);gl.deleteShader(obj);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  return {p,G:gl.getUniformLocation(p,'G[0]'),M:gl.getUniformLocation(p,'M'),C:gl.getUniformLocation(p,'C')}
 }
 return {
  init(shaders){
   main=program(shaders[0],shaders[1]);post=program(shaders[2],shaders[3]);
   fb=gl.createFramebuffer();tex=gl.createTexture();depth=gl.createRenderbuffer();
   gl.bindTexture(gl.TEXTURE_2D,tex);
   for(let x of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,x,gl.LINEAR);
   for(let x of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,x,gl.CLAMP_TO_EDGE);
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
   gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  },
  mesh(id,v,f){
   let m=meshs[id],fresh=!m;
   if(fresh)m=meshs[id]={vao:gl.createVertexArray(),buf:gl.createBuffer(),ind:gl.createBuffer(),count:f.length};
   gl.bindVertexArray(m.vao);
   gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.bufferData(gl.ARRAY_BUFFER,v,id<5?gl.STATIC_DRAW:gl.DYNAMIC_DRAW);
   if(fresh){
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ind);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,f,gl.STATIC_DRAW);
    for(let a=0;a<3;a++){
     gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,a===2?1:3,gl.FLOAT,false,28,12*a);
    }
   }
   gl.bindVertexArray(null);
  },
  begin(G){
   globals=G;
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
   if(fw!==G[0]||fh!==G[1]){
    fw=G[0];fh=G[1];gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,fw,fh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,fw,fh);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error("Framebuffer error");
    gl.viewport(0,0,fw,fh);
   }
   gl.bindTexture(gl.TEXTURE_2D,null);gl.enable(gl.DEPTH_TEST);
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.useProgram(main.p);gl.uniform4fv(main.G,G);
  },
  draw(id,M,C){
   const m=meshs[id];gl.bindVertexArray(m.vao);
   gl.uniformMatrix4fv(main.M,false,M);gl.uniform4fv(main.C,C);
   gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0);
  },
  end(){
   gl.bindVertexArray(null);
   gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
   gl.useProgram(post.p);gl.uniform4fv(post.G,globals);
   gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.drawArrays(gl.TRIANGLES,0,3);
  }
 }
}

export async function mount(host,dialog){
 const response=await fetch(new URL('./kinesin-mesh.bin',import.meta.url));
 if(!response.ok)throw new Error('mesh '+response.status);
 const models=await response.arrayBuffer();
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>
:host{display:block;color-scheme:light;--ink:#142f39;--muted:#506a70;--edge:#d6e4e4;--green:#12615b;--pale:#e3f3ef}
*{box-sizing:border-box}
main{color:var(--ink);font:15px/1.65 system-ui,-apple-system,"Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;-webkit-text-size-adjust:100%}
main{width:min(100% - 48px,1010px);margin:auto;padding:clamp(16px,3.4vh,38px) 0 32px}
.legend{display:flex;gap:10px 19px;font-weight:560;color:#32515b;font-size:14px;align-self:flex-end;margin-bottom:4px}
.legend span{display:flex;align-items:center;gap:7px}
i{display:inline-block;width:12px;height:12px;border-radius:50%;background:#2da8b3;box-shadow:inset 0 -2px 3px #0001}
i.kin{background:#ed682d}i.second{background:#ffbf39;margin-left:-9px;border:1px solid #f2f7f6}
button,select,input{font:inherit;cursor:pointer;color:inherit;accent-color:var(--green);touch-action:manipulation}
button,select{border:0;border-radius:11px;display:inline-flex;align-items:center;justify-content:center;gap:7px;background:white;font-weight:600;min-height:44px;padding:0 14px;white-space:nowrap}
button:hover,select:hover{background:#eff6f5}
:focus-visible{outline:3px solid #208d9b;outline-offset:3px}
svg{width:20px;height:20px;display:block;fill:none;stroke:currentColor;stroke-width:1.85;stroke-linecap:round;stroke-linejoin:round}
#viewer{background:white;border-radius:20px;overflow:hidden;box-shadow:0 9px 32px rgba(20,53,56,.07),0 0 0 1px #d5e1df}
#stage{position:relative;isolation:isolate;height:clamp(375px,min(55vh,54vw),548px);background:#082033;overflow:hidden}
canvas,#still{width:100%;height:100%;display:block;position:absolute;inset:0;object-fit:cover}
#still{object-fit:contain;z-index:1}canvas{touch-action:none;cursor:grab}
canvas:active{cursor:grabbing}
#stage .bar{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;background:linear-gradient(transparent,#062536b3);padding:36px 18px 15px;pointer-events:none;color:white}
#stage button{background:#092a37a8;font-size:13px;color:white;pointer-events:auto;border:1px solid #eaffff52;min-height:42px;backdrop-filter:blur(9px)}
#stage button:hover{background:#13475c}
#stage .dir{font-weight:620;display:flex;align-items:center;gap:7px;padding-right:6px;color:#f4feff;font-size:14px;text-shadow:0 2px 3px #153143}
.dir svg{width:38px}
#expand{position:absolute;top:14px;right:16px;padding:0;width:42px}
.playback,.views,.speed,.modes,.zoom,.viewgroup{display:flex;align-items:center}
.playback,.views{gap:12px;padding:15px 20px}
.playback{border-bottom:1px solid #e7efed}
#play{background:var(--green);color:#fff;width:48px;min-height:48px;border-radius:50%;padding:0;flex-shrink:0}
#play:hover{background:#084540}
#play svg{fill:currentColor;stroke:none;width:22px;height:22px}
#next,.speed,.zoom{border:1px solid var(--edge);border-radius:11px}
#next{color:var(--green)}
#next svg{width:17px}
.scrub{position:relative;flex:1;align-self:stretch;display:flex;align-items:center;min-width:64px;padding:0 4px}
#time{appearance:none;width:100%;padding:0;min-width:0;display:block;height:36px;margin:0;--at:0%;background:transparent}
#time::-webkit-slider-runnable-track{background:linear-gradient(to right,var(--green) var(--at),#dce7e6 var(--at));height:6px;border-radius:9px}
#time::-moz-range-track{background:linear-gradient(to right,var(--green) var(--at),#dce7e6 var(--at));height:6px;border-radius:9px}
#time::-webkit-slider-thumb{appearance:none;height:18px;width:18px;border-radius:50%;background:#fff;border:4px solid var(--green);box-shadow:0 1px 4px #16444442;margin-top:-6px}
#time::-moz-range-thumb{height:12px;width:12px;border-radius:50%;background:white;border:4px solid var(--green)}
.speed{padding-left:12px;gap:3px;color:var(--muted);font-size:13px}
select{min-height:42px;color:var(--ink);font-size:14px;padding:0 6px;max-width:110px}
.views{justify-content:space-between;flex-wrap:wrap;font-size:14px}
.modes{gap:2px;border-radius:12px;background:#eef4f3;padding:3px}
.modes button{background:transparent;min-height:38px;font-size:14px;padding:0 16px;color:#4b686d}
.modes button[aria-pressed=true]{box-shadow:0 1px 4px #10393620;color:var(--green);background:#fff;border-radius:9px}
.viewgroup{gap:14px;flex-wrap:wrap}
.zoom button{width:43px;min-height:42px;padding:0}
.zoom span{width:1px;height:18px;background:var(--edge)}
.check{cursor:pointer;display:flex;align-items:center;min-height:42px;gap:8px;font-size:14px;color:#37535c;font-weight:550;white-space:nowrap}
.check input{width:18px;height:18px;margin:0}
.observation{margin:20px 4px 0}
.observation p{font-size:15px;font-weight:510;line-height:1.85;margin:0}
details{font-size:13px;color:var(--muted);margin-top:8px;line-height:1.85}
summary{cursor:pointer;min-height:42px;padding:8px 0;width:fit-content}
details p{margin:0 0 8px!important;font-size:13px!important;font-weight:400!important}
[hidden]{display:none!important}
#unavailable{font-size:13px;line-height:1.6;color:#315762;padding:10px 14px;background:#f3f9f8}
@media(max-width:770px){
 main{width:calc(100% - 28px);padding-top:16px}
 header{display:block;margin-bottom:12px}
 .brand{font-size:13px}.brand svg{width:23px}
 .legend{font-size:13px;margin:8px 0 0}
 .viewgroup{gap:8px}
 .modes button{padding:0 10px}
 .views,.playback{padding:12px;gap:8px}
}
@media(max-width:590px){
 #stage{height:clamp(275px,77vw,405px)}
 #viewer{border-radius:15px}
 #expand{top:10px;right:10px}
 #stage .bar{padding:29px 10px 10px}
 #stage .bar button{font-size:12px;min-height:38px;padding:0 11px}
 #stage .dir{font-size:12px}
 #stage .dir svg{width:29px}
 .speed{padding:0}.speed>span{display:none}
 select{font-size:14px;width:75px;padding:0 3px}
 #play{width:44px;min-height:44px}
 #next{font-size:14px;padding:0 10px}
 .playback{gap:7px}
 .views{flex-wrap:wrap;gap:5px;padding:10px 12px 6px}
 .viewgroup{width:100%;justify-content:space-between;gap:6px}
 .modes{flex:1}.modes button{flex:1;font-size:13px;padding:0 6px}
 .check{font-size:13px;padding-left:3px}
 .observation p{font-size:14px}
 .observation{margin:15px 2px 0}
}
@media(max-width:360px){
 main{width:calc(100% - 18px)}
 .modes button{font-size:12px;padding:0 4px}
 .zoom button{width:38px}
 #next svg{display:none}
 .playback{padding:10px 8px}
}

main{width:100%;margin:0;padding:0 18px 10px}
.legend{margin:0 0 10px;flex-wrap:wrap;align-items:center}
.hint{margin-left:auto;font-size:13px;color:var(--muted);font-weight:500}
#viewer{border-radius:14px}
#stage{height:clamp(290px,min(52dvh,53vw),528px)}
.observation{margin:12px 2px 0}
details{margin-top:3px}
.observation p{font-size:14px}
.playback,.views{padding-block:11px}
:host(.big) main,:host(.big) #viewer{height:100%;padding:0}
:host(.big) #viewer{display:flex;flex-direction:column;border-radius:0}
:host(.big) #stage{flex:1;min-height:0}
:host(.big) .legend,:host(.big) .observation{display:none}
@media(max-width:640px){
 main{padding:0 10px 6px}
 #stage{height:clamp(246px,74vw,390px)}
 .legend{gap:6px 14px}.hint{display:none!important}
 .views{padding-block:7px 2px}.playback{padding-block:9px}
 .observation p{font-size:13px}
 #stage .bar{padding:24px 9px 8px}
}
@media(max-height:540px) and (orientation:landscape){
 main{padding:0 8px 4px}
 #stage{height:max(182px,calc(100dvh - 160px))}
 .legend,.observation{display:none}
 .views,.playback{padding-block:4px;gap:6px}
 .views{flex-wrap:nowrap;font-size:12px}
 .check{font-size:12px}
 .viewgroup{width:auto;gap:6px}
 .modes button{font-size:12px;padding-inline:7px}
 :host(.big) .views{display:none}
}
</style>
<main>
<div class="legend"><span><i class="kin"></i><i class="second"></i>キネシンの頭部</span><span><i></i>微小管</span><span class="hint">ドラッグで視点を変更</span></div>

<div id="viewer">
 <div id="stage">
  <video id="still" controls loop playsinline muted preload="none" data-poster="kinesin-poster.jpg" data-src="kinesin-walk.mp4" aria-label="キネシンが歩く様子を動画で見る"></video>
  <canvas id="scene" role="img" aria-label="キネシンが二つの頭部を交互に動かす3Dモデル。ドラッグで視点を変更できます。"></canvas>
  <div id="hud" hidden>
   <button id="expand" title="画面を広げる" aria-label="画面を広げる"><svg viewBox="0 0 24 24"><path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/></svg></button>
   <div class="bar"><button id="reset"><svg viewBox="0 0 24 24"><path d="M4 5v6h6M4.5 10a8 8 0 1 1 1 7"/></svg>視点を戻す</button>
   <span class="dir">＋端へ <svg viewBox="0 0 38 20"><path d="M2 10h32m-6-6 6 6-6 6"/></svg></span></div>
  </div>
 </div>
 <div id="unavailable" hidden>この端末では動画を再生できます。3D操作にはWebGL 2が必要です。</div>
 <div id="ctrl" hidden>
  <div class="playback">
   <button id="play" aria-label="再生"><svg viewBox="0 0 24 24"><path id="playIcon" d="M6 3 L21 12 6 21Z"/></svg></button>
   <button id="next" aria-label="次の着地点まで1歩進める"><svg viewBox="0 0 24 24"><path d="M4 4l12 8-12 8z" fill="currentColor"/><path d="M20 4v16" stroke-width="3"/></svg>1歩</button>
   <div class="scrub"><input type="range" min="0" max="2000" step="1" value="0" id="time" aria-label="2歩のうちの再生位置"></div>
   <label class="speed"><span>速さ</span><select id="rate" aria-label="再生速度"><option value=".25">0.25倍</option><option value=".5">0.5倍</option><option value="1" selected>1倍</option><option value="1.5">1.5倍</option></select></label>
  </div>
  <div class="views">
   <div class="viewgroup">
    <div class="modes" role="group" aria-label="視点"><button data-view="0" aria-pressed="true">標準</button><button data-view="1" aria-pressed="false">真横から</button><button data-view="2" aria-pressed="false">斜め上</button></div>
    <div class="zoom"><button id="out" aria-label="縮小"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button><span></span><button id="in" aria-label="拡大"><svg viewBox="0 0 24 24"><path d="M5 12h14m-7-7v14"/></svg></button></div>
   </div>
   <label class="check"><input type="checkbox" id="lock">微小管を固定して2歩を見る</label>
  </div>
 </div>
</div>
<div class="observation">
 <p>後ろの頭部が、前の頭部を追い越します。<br>動いた頭部は<strong>約16 nm</strong>、分子全体は<strong>約8 nm</strong>進みます。</p>
 <details><summary>操作とモデルについて</summary>
 <p>画面をドラッグすると角度を変えられます。「1歩」で次の着地点まで進みます。スライダーを動かすと、途中の姿勢で止められます。「微小管を固定して2歩を見る」を選ぶと、微小管が静止し、2歩で自動停止します。</p>
 <p>キネシン1がATPのエネルギーを使って微小管の＋端へ進む様子を、時間を引き伸ばして表しています。二つの頭部の色は動きを追うための目印です。</p>
 <p>頭部とα・βチューブリンの形は、PDB 3J8Y の分子構造をもとに表面をなめらかにしたものです。微小管は13本の原線維からなるモデルです。頭部の軌道と首のつなぎ方は学習用の模式表現で、小胞やATPの反応過程は省略しています。</p>
 <p>参考　<a href="https://www.rcsb.org/structure/3J8Y" target="_blank" rel="noopener noreferrer">Shang ほか（2014）eLife, 3, e04686 · PDB 3J8Y</a><br><a href="https://pubmed.ncbi.nlm.nih.gov/14684828/" target="_blank" rel="noopener noreferrer">Yildiz ほか（2004）Science, 303, 676–678</a></p>
 </details>
</div>
</main>`;
 let active=false,started=false;
const byId=s=>root.getElementById(s);
const cnv=byId('scene'),box=byId('stage'),bar=byId('time'),lock=byId('lock'),rate=byId('rate'),play=byId('play');
const modes=Array.from(root.querySelectorAll('[data-view]'));
const preset=[[-.285,.19],[0,0],[.63,.52]];
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let io,phase=0,playing=!reduced,limit=null,cam=[...preset[0],1,0],from=cam,to=cam,ts=0,span=0,dirty=true,last=0,ready=false;
let raf=0;
function updateButton(){
 const action=playing?'一時停止':phase>=2?'最初から再生':'再生';
 play.title=action;play.setAttribute('aria-label',action);
 byId('playIcon').setAttribute('d',playing?'M5 4h5v16H5zM14 4h5v16h-5z':'M7 3L21 12 7 21Z');
}
function request(){
 dirty=true;
 if(active&&!raf&&ready)raf=requestAnimationFrame(frame);
}
function setPlaying(on,end=null){
 playing=on;limit=end;last=0;updateButton();request();
}
function move(dest,duration=360){
 from=[...cam];to=dest;ts=performance.now();span=reduced?0:duration;
 if(!span)cam=[...to];
 request();
}
function choose(i){
 modes.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
 if(i>=0)move([...preset[i],1,Number(lock.checked)]);
}
function zoom(f){
 move([to[0],to[1],clamp(to[2]*f,.7,1.45),to[3]],170);
}
function resize(){
 const w=box.clientWidth,h=box.clientHeight;
 if(!w||!h)return;
 const dpr=min(2.2,(devicePixelRatio||1)*1.25,1536/w,1200/h);
 const W=Math.round(w*dpr),H=Math.round(h*dpr);
 if(cnv.width!==W||cnv.height!==H){cnv.width=W;cnv.height=H;request()}
}
function draw(){
 const [az,el,zoom,fixed]=cam,W=cnv.width,H=cnv.height;
 let w0=max(min(34.5,23.5+8*(W/H-1)),16.8*W/H);
 let wide=max(37,W/H*19.5);
 let extent=mix(w0,wide,fixed)/zoom;
 extent=max(extent,14.8*W/H+abs(sin(az))*1.5, fixed>.9?35:19.5);
 const sy=mix(5.48,5.7,fixed);
 const camera=mix(phase-.5-.055*sin(phase*TAU),.5,fixed);
 render(io,W,H,phase,az,el,extent,{camera},sy,1.);
 bar.value=Math.round(phase*1000);
 bar.setAttribute('aria-valuetext',phase.toFixed(2)+'歩');
 bar.style.setProperty('--at',(phase*50)+'%');
 dirty=false;
}
function frame(now){
 raf=0;if(!active||!ready||document.hidden)return;
 const dt=last?clamp((now-last)*.001,0,.12):0;last=now;
 if(span){
  const t=clamp((now-ts)/span);cam=lerp(from,to,smooth(t));if(t>=1)span=0;
  dirty=true;
 }
 if(playing){
  phase+=dt*Number(rate.value)/2.5;
  if(limit!==null&&phase>=limit){phase=limit;playing=false;limit=null;updateButton()}
  else if(phase>=2){
    if(lock.checked){phase=2;playing=false;updateButton()}
    else phase%=2;
  }
  dirty=true;
 }
 if(dirty)draw();
 if(playing||span)raf=requestAnimationFrame(frame);
}
function toggle(){
 if(!playing&&phase>=2)phase=0;
 setPlaying(!playing);
}
play.onclick=toggle;
byId('next').onclick=()=>{
 if(phase>=2)phase=0;
 setPlaying(true,min(2,floor(phase+.00001)+1));
};
bar.oninput=()=>{phase=Number(bar.value)/1000;setPlaying(false)};
modes.forEach((b,i)=>b.onclick=()=>choose(i));
byId('in').onclick=()=>zoom(1.15);byId('out').onclick=()=>zoom(1/1.15);byId('reset').onclick=()=>choose(0);
lock.onchange=()=>{
 phase=0;
 move([cam[0],cam[1],1,Number(lock.checked)],0);
 setPlaying(!reduced);
};
function expand(on){
 host.classList.toggle('big',on);dialog.classList.toggle('expanded',on);dialog.scrollTop=0;
 const action=on?'元の大きさに戻す':'画面を広げる';
 byId('expand').setAttribute('aria-label',action);byId('expand').title=action;
 byId('expand').querySelector('path').setAttribute('d',on?'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5':'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5');
 resize();
}
byId('expand').onclick=()=>expand(!document.body.classList.contains('big'));
dialog.addEventListener('keydown',e=>{
 if(!active||!ready||e.ctrlKey||e.metaKey||e.altKey)return;
 const target=e.composedPath()[0];
 if(target.closest('select,input,summary,a'))return;
 if(e.key==='ArrowRight'){e.preventDefault();byId('next').click()}
 if(e.code==='Space'&&!target.closest('button')){e.preventDefault();toggle()}
});
const pointers=new Map();
function distance(){
 let a=Array.from(pointers.values());return Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);
}
cnv.onpointerdown=e=>{cnv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])};
cnv.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return;
 let [x,y]=pointers.get(e.pointerId),d=pointers.size===2?distance():0;
 pointers.set(e.pointerId,[e.clientX,e.clientY]);
 let [az,el,z]=cam;
 if(d>0)z=clamp(z*distance()/d,.7,1.45);
 else{
  az=clamp(az-(e.clientX-x)*2.75/box.clientWidth,-.97,.97);
  el=clamp(el+(e.clientY-y)*2/box.clientHeight,-.07,.78);
  choose(-1);
 }
 move([az,el,z,Number(lock.checked)],0);
};
cnv.onlostpointercapture=cnv.onpointercancel=cnv.onpointerup=e=>pointers.delete(e.pointerId);
document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)request()});
const ro=new ResizeObserver(resize);
function fallback(){
 const video=byId('still');
 if(!video.hasAttribute('src')){
  video.poster=video.dataset.poster;
  video.src=video.dataset.src;
 }
 video.hidden=false;cnv.hidden=true;ready=false;
 root.querySelector('.hint').hidden=true;
 byId('unavailable').hidden=false;
 byId('ctrl').hidden=byId('hud').hidden=true;
}
function init(){
 try{
  io=glDevice(cnv);openModels(io,models);
  byId('ctrl').hidden=byId('hud').hidden=false;byId('unavailable').hidden=true;
  cnv.hidden=false;root.querySelector('.hint').hidden=false;
  resize();if(active)draw();
  byId('still').pause();byId('still').hidden=true;ready=true;updateButton();request();
 }catch(err){
  console.warn(err.message);fallback();
 }
}
cnv.addEventListener('webglcontextlost',e=>{
 e.preventDefault();fallback();
});
cnv.addEventListener('webglcontextrestored',init);
return {
// Start shared lesson state

 capture(){
  return [Math.round(phase*1000),rate.value,...to.slice(0,3).map(v=>Math.round(v*10000)),
    lock.checked,modes.findIndex(b=>b.getAttribute('aria-pressed')==='true')]
 },
 restore([step,speed,az,el,z,fixed,view]){
  // The parent validates the tuple before the async model load.
  phase=step/1000;rate.value=speed;lock.checked=fixed;
  modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===view)));
  move([az/10000,el/10000,z/10000,Number(fixed)],0);
  setPlaying(false)
 },
// End shared lesson state
 expand,
 resume(){
  active=true;last=0;
  ro.observe(box);
  if(!started){started=true;init()}
  else if(ready){resize();request()}
 },
 suspend(){
  active=false;ro.disconnect();pointers.clear();
  if(raf)cancelAnimationFrame(raf);
  raf=0;last=0;
  byId('still').pause();
  if(host.classList.contains('big'))expand(false);
 }
};
}
