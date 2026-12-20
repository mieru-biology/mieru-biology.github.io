// Orthographic projection of a 3-D multipart ATP synthase. The fixed head is
// kept in world space; only the central stalk and the c subunits follow phi.
(() => {
'use strict';
const TAU=Math.PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=x=>(x=clamp(x,0,1),x*x*(3-2*x));
const colors={beta:'#9773c6',alpha:'#57afbd',rotor:'#efa442',H:'#ed5748',stator:'#78958e'};
const shades=new Map();
function shade(hex,t) {
  const key=hex+t;
  if(!shades.has(key)){
    const ch=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
    shades.set(key,'#'+ch.map(v=>Math.round(t>=0?v+(255-v)*t:v*(1+t)).toString(16).padStart(2,'0')).join(''));
  }
  return shades.get(key);
}
window.drawATPMotor=function(ctx,w,h,s,view){
 const {yaw,pitch,zoom,focus,cut,membrane,labels}=view,mesh=[];
 const C=Math.cos(yaw),S=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const top=pitch>1.17,small=w<515,scale= Math.min(w/(focus?3.65:top?5.9:small?5.85:7.5),h/(focus?3.3:6.65))*zoom;
 const cx=w*.5-(focus?.56*scale:0),cy=h*.49+scale*(focus?2.49:1.17)*cp;
 const {n,phi}=s;
const p=(x,y,z)=>[x,y,z];
function project(v){let x=v[0],y=v[1],z=v[2],a=x*C-z*S,b=x*S+z*C;return [cx+a*scale,cy-(y*cp-b*sp)*scale,b*cp+y*sp]}
function vec(angle,r,y){return [Math.cos(angle)*r,y,Math.sin(angle)*r]}
function add(a,b){return a.map((v,i)=>v+b[i])}
function mix(a,b,t){return a.map((v,i)=>v+(b[i]-v)*t)}
function ell(center,axes,color,opacity=1,az=0){
 let pos=project(center),u=[Math.cos(az)*axes[0],0,Math.sin(az)*axes[0]],v=[0,axes[1],0],q=[-Math.sin(az)*axes[2],0,Math.cos(az)*axes[2]];
 // Project the three principal axes of a true ellipsoid. Eigenvectors of
 // the 2×2 projected covariance give the screen silhouette for any camera.
 let xx=0,yy=0,xy=0;
 for(const a of [u,v,q]){const b=project(add(center,a)),dx=b[0]-pos[0],dy=b[1]-pos[1];xx+=dx*dx;yy+=dy*dy;xy+=dx*dy}
 let s=(xx+yy)/2,t=Math.hypot((xx-yy)/2,xy),rx=Math.sqrt(s+t),ry=Math.sqrt(Math.max(.001,s-t)),angle=.5*Math.atan2(2*xy,xx-yy);
 mesh.push({z:pos[2],paint(){ctx.save();ctx.translate(pos[0],pos[1]);ctx.rotate(angle);ctx.scale(rx,ry);ctx.globalAlpha=opacity;
  let g=ctx.createRadialGradient(-.32,-.40,.06,0,0,1.12);g.addColorStop(0,shade(color,.54));g.addColorStop(.48,color);g.addColorStop(1,shade(color,-.30));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,1,0,TAU);ctx.fill();ctx.strokeStyle=shade(color,-.16);ctx.lineWidth=Math.min(.05,1.15/rx);ctx.stroke();ctx.restore()}})
}
const ball=(v,r,col,a=1)=>ell(v,[r,r,r],col,a)
function rod(a,b,r,col,opacity=1){
 const A=project(a),B=project(b);mesh.push({z:(A[2]+B[2])/2,paint(){ctx.save();ctx.globalAlpha=opacity;ctx.lineCap='round';ctx.lineWidth=2*r*scale;ctx.strokeStyle=shade(col,-.12);ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke();ctx.lineWidth=r*scale*1.4;ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(A[0]-.12*r*scale,A[1]-.12*r*scale);ctx.lineTo(B[0]-.12*r*scale,B[1]-.12*r*scale);ctx.stroke();ctx.restore()}})
}
function path(points,r,col){for(let j=1;j<points.length;j++)rod(points[j-1],points[j],r,col)}
function pointOnPath(points,t){let j=clamp(t,0,.99999)*(points.length-1),ix=Math.floor(j);return mix(points[ix],points[ix+1],j-ix)}
 const alpha=cut?.27:1, ring=n===8?1.01:1.15, raw=ring+.22;
 const inPath=[[2.12,-1.72,-.46],[2.07,-.82,-.46],[1.65,-.48,-.38],vec(s.entry,raw,0)];
 const outPath=[vec(s.exit,raw,0),[1.60,.38,.45],[1.97,.86,.56],[2.03,1.31,.60]];
 const subAngle=i=>Math.PI/2+i*TAU/3;
 const sites=[];
 if(!focus){
  // Cut away the viewer-facing central lipids, leaving the rotor exposed.
  if(membrane){
   for(let ix=-8;ix<=8;ix++)for(let iz=-4;iz<=4;iz++){
    const x=ix*.46+(iz%2)*.113,z=iz*.50;
    if(Math.hypot(x,z)<1.61||x>.6&&x<2.56&&Math.abs(z)<.86) continue;
    const side=x*C-z*S, depth=x*S+z*C;
    if(!top&&depth>.2&&Math.abs(side)<(side>0?2.34:1.70))continue;
    for(const f of [-1,1]){
      const y=f*.66, op=top?.24:depth>.20?.53:.73;
      ball(p(x,y,z),.204,f>0?'#79bfae':'#6bb4a5',op);
      for(const k of [-1,1])rod(p(x+k*.08,y-f*.12,z),p(x+k*.147,f*.07,z+.045*k),.042,'#c6aa68',op);
    }
   }
  }
  for(let i=0;i<n;i++){
    const {angle:a,bound}=s.site(i);
    const col=i===0?'#df711e':i%2?'#fab448':'#f49a35';
    // c subunit hairpin. Only the outer helix carries the protonation site.
    for(const j of [-1,1]){
      const r=ring+j*.103;
      const b=a+j*.05;
      ell(vec(b,r,0),[.19,.80,n===8?.307:.215],j>0?col:shade(col,-.12),1,b);
    }
    ell(vec(a,ring,.615),[.245,.17,n===8?.27:.19],shade(col,.08),1,a);
    const v=vec(a,raw,0);
    if(bound)ball(v,.118,colors.H);
    else ball(v,.072,'#89451e');
    if(i===0)ball(vec(a,ring,.785),.093,'#783d20');
  }
  ell([0,.62,0],[.67,.26,.67],'#db8032');
  ell([1.80,0,0],[.62,.81,.71],colors.stator,.61);
  ell([2.07,.02,-.12],[.39,.74,.51],'#7d9d92',.49);
  for(const q of [inPath,outPath]) {
    path(q,.075,'#26796f');
    if(s.gradient>0&&s.substrate)ball(pointOnPath(q,s.passage),.139,colors.H);
  }
  if(!top){
    for(let i=0;i<5+Math.round(s.gradient*4);i++){
      const x=((i*1.618%1)-.5)*5.6+.06*Math.cos(s.time+i);
      const y=-1.23-.39*Math.cos(i*3.82+s.time*.41);
      ball([x,y,-.3+.3*Math.sin(i*3.5)],.089,colors.H,.83);
    }
    for(let j=0;j<3;j++)ball([-2.4+j*1.58,1.05+.18*Math.sin(j+s.time),-.69],.08,colors.H,.70);
  }
 }
 // Asymmetric orange shaft. The off-axis stripe makes its motion readable.
 const a0=phi+Math.PI/2;
 for(let j=0;j<10;j++){
   const from=j*.265+.57,to=from+.265;
   const center=y=>vec(a0,.05+Math.max(0,y-1.45)*.115,y);
   rod(center(from),center(to),.215,'#e8872a');
   for(const k of [0,Math.PI]){
     const helix=y=>add(center(y),vec(a0+k+.66*(y-1),.168,0));
     rod(helix(from),helix(to),k?.085:.103,k?'#c16a23':'#ffc863');
   }
 }
 ell(vec(a0,.33,2.49),[.26,.71,.31],'#f48e2c',1,a0);
 ell([0,3.34,0],[.35,.24,.35],colors.rotor);
 ball(vec(a0,.29,3.54),.135,'#ce6317');
 path([[1.91,.55,-.33],[2.11,1.11,-.41],[2.11,2.85,-.41],[1.42,3.55,-.56],[.25,3.64,-.64]],.123,colors.stator);
 ell([.26,3.62,-.64],[.45,.19,.32],colors.stator);
 // Opening a pocket is a continuous hinge motion. The change of shape is
 // especially apparent on beta1 when seen at the default camera angle.
 for(let i=0;i<6;i++){
    const a=subAngle(i/2), beta=i%2===0, k=i/2;
    const o=beta?s.opening(k):.03, col=beta?colors.beta:colors.alpha;
    const opacity=focus&&i!==0?.24:alpha;
    const loc=(r,y,offset=0)=>add(vec(a,r,y),vec(a+Math.PI/2,offset,0));
    ell(loc(.84,2.70),[.43,.80,.51],shade(col,-.10),opacity,a);
    ell(loc(1.04,3.07+.08*o),[.60,.54,.575],col,opacity,a);
    ell(loc(1.05,3.38+.1*o,-.09),[.44,.30,.42],shade(col,.1),opacity,a+.25);
    ell(loc(1.16,2.9+.10*o,.24),[.43,.36,.33],shade(col,.04),opacity,a);
    ell(loc(1.02+.24*o,2.19-.13*o),[.56,.50,.54],shade(col,-.05),opacity,a);
    ell(loc(1.31+.19*o,2.26-.22*o,-.055),[.38,.32,.44],shade(col,.10),opacity,a);
    if(!beta)continue;
    const state=s.beta(k), phase=s.phase;
    sites.push({k,a,loc,state,o});
    // Two lips move apart to expose the nucleotide-binding cleft.
    for(const f of [-1,1]){
      const jaw=loc(1.46+.075*o,2.606+f*(.13+.216*o),-.06*f);
      ell(jaw,[.205,.121,.35],shade(col,.30),opacity,a);
    }
    if(focus&&i!==0)continue;
    const release=state===0&&s.atp>0&&phase<.8;
    if(state!==0||release){
      const distance=release?ease(phase/.79):0;
      const approach=state===1?1-ease(phase/.55):0;
      const r=1.57+o*.05+distance*1.02+approach*.64;
      const yy=2.60+distance*.51+approach*.21;
      const op=(1-distance*.85)*(focus&&i!==0?.22:1);
      const offsets=[-.34,-.07,.135,.34+(state===1?.28:0)];
      for(let j=0;j<4;j++){
        const center=loc(r,yy,offsets[j]);
        if(j>0 && (j!==3||state!==1))rod(loc(r,yy,offsets[j-1]),center,.048,'#98783e',op);
        ball(center,j?.09:.154,j?'#f6bd45':'#267f98',op);
      }
    }
 }
 mesh.sort((a,b)=>a.z-b.z);for(const obj of mesh)obj.paint();
 const font='system-ui,"Noto Sans CJK JP",sans-serif';
 const dot=(x,y,r,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()};
 function tag(str,x,y,ink,fill,size=small?11:13){
   ctx.font='bold '+size+'px '+font;
   const width=ctx.measureText(str).width+14;
   x=clamp(x,width/2+4,w-width/2-4);
   ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x-width/2,y-11,width,22,7);ctx.fill();
   ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,x,y);
 }
 function call(at,str,x,y,color){
   const v=project(at);
   if(v[0]<0||v[0]>w||v[1]<0||v[1]>h)return;
   ctx.strokeStyle=color+'bc';ctx.lineWidth=1.15;ctx.beginPath();ctx.moveTo(v[0],v[1]);ctx.lineTo(x,y);ctx.stroke();
   dot(v[0],v[1],2.3,color);
   tag(str,x,y,color,'#ffffffef');
 }
 if(top){
   const z=scale*2.08;
   ctx.beginPath();ctx.arc(cx,cy,z,-.8,-2.37,true);ctx.lineWidth=2.4;ctx.strokeStyle='#af6519';ctx.stroke();
   const x=cx+z*Math.cos(-2.37),y=cy+z*Math.sin(-2.37);
   ctx.fillStyle='#af6519';ctx.beginPath();ctx.moveTo(x-3,y+3);ctx.lineTo(x,y-10);ctx.lineTo(x+10,y);ctx.fill();
 }
 if(!labels)return;
 if(focus){
   const name=['開く','ゆるく結合','強く結合'][s.beta(0)];
   tag('β1   '+name,w/2,24,'#563886','#eee7f9',14);
   tag([s.atp&&s.phase<.8?'ATPを放出':'空の部位','ADP ＋ Pi','ATP'][s.beta(0)],w/2,h-23,'#195c58','#ffffffef',14);
 }else if(top) {
   for(const {k,loc,state} of sites) {
     const pos=project(loc(1.04,3.15));
     tag('β'+(k+1)+'  '+'OLT'[state],pos[0],pos[1],'#fff','#5a408d');
   }
   tag('F₁側から見た回転方向',w/2,21,'#925415','#fff9ef');
 }else{
   const pad=small?37:57;
   call([-.89,3.31,0],'F₁ 頭部',pad,h*.19,'#564285');
   call(vec(a0,.21,1.225),'中心軸 γ',pad,h*.43,'#995117');
   call([-.8,-.2,.65],small?'cリング':'F₀  cリング',pad,h*.74,'#995117');
   call([2.11,2.53,-.41],'固定子',w-pad,h*.22,'#365f56');
   call([2.05,0,.44],small?'a（固定）':'aサブユニット',w-pad,h*.74,'#355b50');
   const front=sites.slice().sort((a,b)=>project(b.loc(1,2.6))[2]-project(a.loc(1,2.6))[2])[0];
   if(project(front.loc(1,2.6))[2]>.3){
     const t=project(front.loc(1.34,3.23));
     if(t[1]>30&&t[1]<h-33)tag('β'+(front.k+1)+'   '+'OLT'[front.state],t[0],t[1],'#fff','#61428ee8');
   }
 }
};
})();
