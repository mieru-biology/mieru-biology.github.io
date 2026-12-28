/* Orthographic, depth-tested surface rendering, including on tablets without
   WebGL. Colours and normals are interpolated across a swept backbone mesh. */
window.FoldingViews = (() => {
  'use strict';
  const {sin,cos,abs,PI,min,max,hypot,sqrt,round,floor,ceil}=Math;
  const clamp=(x,a=0,b=1)=>max(a,min(b,x));
  const blend=(a,b,t)=>a+(b-a)*t;
  const mix=(a,b,t)=>a.map((x,i)=>blend(x,b[i],t));
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const unit=p=>{const k=1/(hypot(...p)||1);return [p[0]*k,p[1]*k,p[2]*k]};
  const project=(p,axis)=>{const k=dot(p,axis);return unit(p.map((x,i)=>x-k*axis[i]))};
  const palette=(colors,t)=>{
    const u=clamp(t)*(colors.length-1), i=min(colors.length-2,floor(u));
    return mix(colors[i],colors[i+1],u-i);
  };
  const rainbow=[[49,81,193],[25,150,211],[22,177,158],[113,189,88],[245,183,46],[243,115,53],[209,56,86]];
  const thermal=[[53,61,149],[33,107,177],[20,162,184],[60,191,157],[162,211,108],[245,219,106],[250,167,79]];
  function fit(canvas, factor) {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w || !h) return null;
    const d=min(factor,sqrt(1150000/(w*h)));
    if(canvas.width!==round(w*d)||canvas.height!==round(h*d)){
      canvas.width=round(w*d);canvas.height=round(h*d);
    }
    return {w,h,W:canvas.width,H:canvas.height,ctx:canvas.getContext('2d'),d};
  }

  // A vertex is [x, y, depth, red, green, blue, optional u, optional v].
  class Surface {
    constructor(canvas){
      this.W=canvas.width;this.H=canvas.height;
      this.image=new ImageData(this.W,this.H);
      this.depth=new Float32Array(this.W*this.H);
      this.clear();
    }
    clear(){ this.image.data.fill(0);this.depth.fill(-Infinity); }
    tri(a,b,c,grid){
      const W=this.W, H=this.H, zbuf=this.depth, pix=this.image.data;
      const x0=a[0],y0=a[1],dx=b[0]-x0,dy=b[1]-y0,ex=c[0]-x0,ey=c[1]-y0;
      const det=dx*ey-dy*ex;
      if(abs(det)<1e-6)return;
      const left=max(0,ceil(min(x0,b[0],c[0]))),right=min(W-1,floor(max(x0,b[0],c[0])));
      const top=max(0,ceil(min(y0,b[1],c[1]))),bottom=min(H-1,floor(max(y0,b[1],c[1])));
      const ux=ey/det,uy=-ex/det,vx=-dy/det,vy=dx/det;
      for(let y=top;y<=bottom;y++){
        let u=(left-x0)*ux+(y-y0)*uy,v=(left-x0)*vx+(y-y0)*vy;
        for(let x=left;x<=right;x++,u+=ux,v+=vx){
          const f=1-u-v;
          if(u< -1e-5||v< -1e-5||f< -1e-5) continue;
          const z=f*a[2]+u*b[2]+v*c[2], id=y*W+x;
          if(z<=zbuf[id]) continue;
          zbuf[id]=z;
          let k=1;
          if(grid){
            const r=f*a[6]+u*b[6]+v*c[6],t=f*a[7]+u*b[7]+v*c[7];
            k-=.17*max(0,1-abs(r-round(r))*22)+.13*max(0,1-abs(t-round(t))*18)*min(1,r/5);
          }
          const j=id*4;
          pix[j]=(f*a[3]+u*b[3]+v*c[3])*k;
          pix[j+1]=(f*a[4]+u*b[4]+v*c[4])*k;
          pix[j+2]=(f*a[5]+u*b[5]+v*c[5])*k;
          pix[j+3]=255;
        }
      }
    }
    join(a,b,grid=false){
      for(let j=1;j<a.length;j++){
        this.tri(a[j-1],a[j],b[j],grid);
        this.tri(a[j-1],b[j-1],b[j],grid);
      }
    }
  }

  const at=(p,i)=>p[clamp(i,0,p.length-1)];
  function spline(points,u){
    const i=floor(u),t=u-i;
    const a=at(points,i-1),b=at(points,i),c=at(points,i+1),d=at(points,i+2);
    return b.map((v,j)=>v+.5*t*(c[j]-a[j]+t*(2*a[j]-5*v+4*c[j]-d[j]+t*(3*v-a[j]-3*c[j]+d[j]))));
  }

  // Pick a consistent ribbon direction across the five neighbouring strands.
  const sheets=protein.sheet.map(([start,end])=>[start-1,end-1]);
  const strand=i=>sheets.find(([a,b])=>i>=a&&i<=b);
  const neighbours=protein.xyz.map((p,i)=>{
    const sheet=strand(i);
    if(!sheet)return -1;
    let nearest=-1,best=Infinity;
    for(let j=0;j<protein.xyz.length;j++){
      if(!strand(j)||strand(j)===sheet||abs(j-i)<4)continue;
      const d=hypot(...sub(protein.xyz[j],p));
      if(d<best){best=d;nearest=j}
    }
    return nearest;
  });
  function molecule(canvas){
    let mesh;
    const ring=Array.from({length:17},(_,j)=>[cos(j*PI/8),sin(j*PI/8)]);
    return (coords,q,view)=>{
      const size=fit(canvas,2);
      if(!size)return;
      const {W,H,ctx,d}=size;
      if(!mesh||mesh.W!==W||mesh.H!==H)mesh=new Surface(canvas);
      else mesh.clear();
      const cy=cos(view.y),sy=sin(view.y),cx=cos(view.x),sx=sin(view.x);
      const points=coords.map(([x,y,z])=>{
        const u=x*cy+z*sy,v=z*cy-x*sy;
        return [u,v*sx-y*cx,v*cx+y*sx];
      });
      const n=points.length-1;
      const ext=[0,1,2].map(j=>{
        const vals=points.map(p=>p[j]),lo=min(...vals),hi=max(...vals);
        return [(lo+hi)/2,hi-lo];
      });
      const scale=min(W*.92/(ext[0][1]+5.5),H*.935/(ext[1][1]+5.5))*view.zoom;
      const fold=clamp((q-.28)/.55),structured=fold*fold*(3-2*fold);
      const path=points.map((p,i)=>strand(i)?mix(p,mix(at(points,i-1),at(points,i+1),.5),.51*structured):p);
      const light=[-.4,-.53,.75],shine=unit([-.4,-.53,1.75]);
      const eye=path.map(p=>p.map((x,j)=>(x-ext[j][0])*scale+[W/2,H/2,0][j]));
      const baseRadius=max(2.65*d*view.zoom,scale*blend(.98,.73,structured));
      let last,wide;
      const steps=6;
      for(let k=0;k<=n*steps;k++){
        const u=k/steps,i=round(u),p=spline(eye,u);
        const tangent=unit(sub(spline(eye,u+.08),spline(eye,u-.08)));
        if(!wide)wide=project(abs(tangent[1])<.9?[0,1,0]:[1,0,0],tangent);
        const sheet=strand(i), helix=u>=21.5&&u<33.6;
        let width=baseRadius, thick=baseRadius,dir=wide;
        if(helix||sheet){
          const s=sheet?clamp((u-sheet[0]+.5)*1.4):clamp(min(u-21.5,33.6-u)*1.8);
          const tip=sheet?sheet[1]+.5-u:0;
          const breadth=sheet?(tip>1.45?1.55:max(.13,2.65*tip/1.45)):1.68;
          width=blend(baseRadius,scale*breadth,structured*s);
          thick=blend(baseRadius,max(scale*.36,1.5*d),structured*s);
          if(helix)dir=sub(spline(eye,u+1.8),spline(eye,u-1.8));
          else if(neighbours[i]>=0)dir=sub(eye[neighbours[i]],eye[i]);
        }
        let wanted=project(dir,tangent);
        if(dot(wanted,wide)<0)wanted=wanted.map(v=>-v);
        wide=project(mix(wide,wanted,.38),tangent);
        const thin=unit(cross(tangent,wide)),col=palette(rainbow,u/n);
        const depth=clamp(p[2]/(scale*max(12,ext[2][1])), -.5,.5);
        const vertices=ring.map(([x,y])=>{
          const normal=unit(wide.map((v,j)=>v*x*thick+thin[j]*y*width));
          const diffuse=.59+.52*max(0,dot(light,normal))+.16*depth;
          const spec=78*max(0,dot(shine,normal))**24+4;
          return [...p.map((v,j)=>v+wide[j]*x*width+thin[j]*y*thick),
                  ...col.map(v=>v*diffuse+spec)];
        });
        if(last)mesh.join(last,vertices);
        if(k===0||k===n*steps){
          const cap=[...p,...col];
          for(let j=1;j<vertices.length;j++)mesh.tri(vertices[j-1],vertices[j],cap);
        }
        last=vertices;
      }
      ctx.putImageData(mesh.image,0,0);
    };
  }

  // Remove the front sector of the funnel so the lowest basin stays visible.
  const mapPoint=(r,a,g)=>[.54+.425*r*sin(a),.914-.695*g-.138*r*cos(a),-r*cos(a)];
  function surface(W,H){
    const canvas=document.createElement('canvas');
    canvas.width=W;canvas.height=H;
    const mesh=new Surface(canvas);
    const point=(r,a)=>mapPoint(r,a,Landscape.energy(r,a));
    let previous;
    const light=unit([-.52,-.72,.56]);
    for(let i=0;i<=114;i++){
      const r=i/114,line=[];
      for(let j=0;j<=320;j++){
        const a=(j/160-1)*2.42, g=Landscape.energy(r,a);
        const p=mapPoint(r,a,g);
        const dr=sub(point(r+.001,a),point(r-.001,a));
        const da=sub(point(r,a+.001),point(r,a-.001));
        const normal=unit(cross([dr[0]*2,dr[1],dr[2]*.48],[da[0]*2,da[1],da[2]*.48]));
        const facing=normal[2]<0?-1:1;
        const k=.77+.31*max(0,facing*dot(light,normal))+.035*p[2];
        const col=palette(thermal,g).map(v=>k*v+8);
        line.push([p[0]*W,p[1]*H,p[2],...col,r*16,j/10]);
      }
      if(previous)mesh.join(previous,line,true);
      previous=line;
    }
    canvas.getContext('2d').putImageData(mesh.image,0,0);
    return canvas;
  }
  const red='#c83250';
  function dotMarker(c,x,y,r){
    c.save();
    c.shadowColor='rgba(49,21,31,.28)'; c.shadowBlur=5;c.shadowOffsetY=2;
    c.beginPath();c.arc(x,y,r+2.35,0,2*PI);c.fillStyle='white';c.fill();
    c.shadowColor='transparent';
    const ball=c.createRadialGradient(x-r*.32,y-r*.41,0,x,y,r);
    ball.addColorStop(0,'#ffaaa6');ball.addColorStop(.4,'#ef3c50');ball.addColorStop(1,'#a20f38');
    c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=ball;c.fill();c.restore();
  }
  function landscape(canvas){
    let backdrop;
    return (current,series,progress,graph)=>{
      const size=fit(canvas,2);
      if(!size)return;
      const {w,h,W,H,d,ctx:c}=size,small=w<420;
      c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
      const x0=small?25:35,x1=w-23,y0=small?29:36,y1=h-(graph?34:26);
      const gx=f=>blend(x0+8,x1-5,f),gy=g=>blend(y1-4,y0+3,g/1.07);
      c.textAlign='center'; c.textBaseline='middle';
      c.font='600 '+(small?12:14)+'px "Noto Sans JP",system-ui,sans-serif';
      c.fillStyle='#47695b';
      c.fillText('高い',x0,y0-14);
      c.fillText('低い',x0,y1+15);
      c.lineWidth=1.4;c.strokeStyle='#859e94';c.lineJoin='round';
      c.beginPath();c.moveTo(x0,y1);c.lineTo(x0,y0);c.lineTo(x0-4,y0+6);
      c.moveTo(x0,y0);c.lineTo(x0+4,y0+6);c.stroke();
      if(graph){
        for(let i=1;i<=4;i++){
          const y=gy(i/4);
          c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.strokeStyle='#e1eae5';c.stroke();
        }
        c.strokeStyle='#859e94';c.beginPath();c.moveTo(x0,y1);c.lineTo(x1,y1);c.lineTo(x1-6,y1-4);
        c.moveTo(x1,y1);c.lineTo(x1-6,y1+4);c.stroke();
        c.fillText('時間の経過（模式図）',.53*w,y1+17);
      } else {
        if(!backdrop||backdrop.width!==W||backdrop.height!==H)backdrop=surface(W,H);
        c.drawImage(backdrop,0,0,w,h);
      }
      function screen(p,t){
        if(graph)return [gx(t),gy(p.g)];
        const [x,y]=mapPoint(p.r,p.a,p.g);
        return [x*w,y*h];
      }
      const [x,y]=screen(current,progress);
      if(!graph){
        const pointer=gy(current.g);
        c.fillStyle=red;
        c.beginPath();c.moveTo(x0+7,pointer);c.lineTo(x0-6,pointer-5);c.lineTo(x0-6,pointer+5);c.fill();
      }
      const line=new Path2D();
      for(let i=0;i<progress*(series.length-1);i++){
        const f=i/(series.length-1),xy=screen(series[i],f);
        if(!i)line.moveTo(...xy);else line.lineTo(...xy);
      }
      if(progress>0)line.lineTo(x,y);
      c.lineCap='round';c.lineJoin='round';
      if(graph){
        const fill=new Path2D(line);
        if(progress>0){
          fill.lineTo(x,y1);fill.lineTo(gx(0),y1);fill.closePath();
          const grad=c.createLinearGradient(0,y0,0,y1);
          grad.addColorStop(0,'#9edace98');grad.addColorStop(1,'#d3ecdf21');
          c.fillStyle=grad;c.fill(fill);
        }
        c.save();c.setLineDash([4,4]);c.strokeStyle='#bb6678';c.beginPath();
        c.moveTo(x0,y);c.lineTo(x,y);c.lineTo(x,y1);c.stroke();c.restore();
      }else{
        c.lineWidth=5.2;c.strokeStyle='#fffffff0';c.stroke(line);
      }
      c.lineWidth=graph?3:2.4;c.strokeStyle=graph?'#14785f':'#88344c';c.stroke(line);
      dotMarker(c,x,y,small?6.3:8.1);
    };
  }
  return {molecule,landscape,Surface,fit,spline};
})();
