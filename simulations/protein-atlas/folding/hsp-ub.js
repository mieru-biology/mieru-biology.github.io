/* One K48-linked chain, using the same PDB 1UBQ C-alpha trace as the
   energy view. Inter-unit orientations and isopeptide links are schematic.
   Side chains are omitted, so the links bridge the corresponding C-alpha
   positions (Lys48 in one unit, terminal Gly76 in the next). */
window.HspUb=(()=>{
  'use strict';
  const {cos,sin,hypot,PI,min,max,round,abs}=Math;
  const {spline,Surface,fit}=FoldingViews;
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const mul=(p,k)=>[p[0]*k,p[1]*k,p[2]*k];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const unit=p=>mul(p,1/(hypot(...p)||1));
  const ortho=(p,t)=>unit(sub(p,mul(t,dot(p,t))));
  const clamp=x=>min(1,max(0,x));
  const violet=[[124,74,208],[156,100,232]],gold=[248,166,39];
  const raw=protein.xyz.map(p=>sub(p,protein.xyz[75]));
  const X=unit(raw[47]),Z=unit(cross(X,raw.reduce(add))),Y=cross(Z,X);
  const points=raw.map(p=>[dot(p,X),dot(p,Y),dot(p,Z)]);
  const lys=points[47][0],spacing=lys+7;
  // Start each molecule at its C-terminus. Alternating orientations let
  // students see the separate folds and three junctions even on a phone.
  const rolls=[2.72,-.38,2.58,-.53];
  const strand=i=>protein.sheet.find(([a,b])=>i+1>=a&&i+1<=b);
  const strands=points.map((_,i)=>strand(i));
  const smooth=points.map((p,i)=>strands[i]&&i!==47?
    add(mul(p,.5),mul(add(points[max(0,i-1)],points[i+1]),.25)):p);
  const mates=points.map((p,i)=>{
    if(!strands[i])return;
    let near=Infinity,side;
    for(let j=0;j<points.length;j++){
      if(!strands[j]||strands[j]===strands[i]||abs(i-j)<4)continue;
      const v=sub(points[j],p),dist=hypot(...v);
      if(dist<near){near=dist;side=v}
    }
    return side;
  });
  const ring=n=>Array.from({length:n+1},(_,i)=>[cos(2*i*PI/n),sin(2*i*PI/n)]);
  const detail=[];
  function ribbon(large){
    // Precompute both levels of detail; no coordinate downloads or mesh
    // construction during scrubbing after the first draw at each size.
    const id=large?1:0;
    if(detail[id])return detail[id];
    const rows=[],circle=ring(large?12:6),steps=large?5:2;
    let wide;
    for(let k=0;k<=75*steps;k++){
      const u=k/steps,i=round(u),p=spline(smooth,u);
      const t=unit(sub(spline(smooth,u+.07),spline(smooth,u-.07)));
      if(!wide)wide=ortho([0,1,0],t);
      const sheet=strands[i],helix=u>=21.5&&u<33.6;
      const base=large?.69:.99;
      let width=base,height=base,side=wide;
      if(sheet||helix){
        const a=sheet?clamp((u-sheet[0]+1.5)*1.8):clamp(min(u-21.5,33.6-u)*1.8);
        const tip=sheet?sheet[1]-.5-u:0;
        const span=helix?1.68:tip>1.35?1.65:max(.24,tip*2.05);
        width+=(span*(large?1:1.1)-base)*a;
        height+=((large?.36:.6)-base)*a;
        side=sheet?mates[i]:sub(spline(smooth,u+1.8),spline(smooth,u-1.8));
      }
      const target=ortho(side,t);
      wide=ortho(add(wide,mul(target,(dot(wide,target)<0?-1:1)*(large?.9:1.7))),t);
      const thin=unit(cross(t,wide));
      rows.push(circle.map(([x,y])=>[
        add(p,add(mul(wide,x*width),mul(thin,y*height))),
        unit(add(mul(wide,x*height),mul(thin,y*width)))
      ]));
    }
    detail[id]=rows;
    return rows;
  }
  function drawUnit(surface,vertex,pose,i,large){
    const {origin,scale,angle,roll}=pose;
    const a=cos(angle),b=sin(angle),c=cos(roll),s=sin(roll);
    const rotate=([x,y,z])=>{
      const v=y*c-z*s;
      return [a*x-b*v,b*x+a*v,y*s+z*c];
    };
    const convert=p=>add(origin,mul(rotate(p),scale));
    let prev;
    for(const row of ribbon(large)){
      const verts=row.map(([p,n])=>vertex(convert(p),rotate(n),violet[i%2]));
      if(prev)surface.join(prev,verts);
      prev=verts;
    }
    return convert([21,11,0]);
  }
  function show({f,path,mapped,toGate,freeUb,ease,mix,surface,vertex,tag,tube,d}){
    const site=path[148],start=mix(site,mapped(site),toGate);
    const split=ease(.813,.891,f),fade=1-ease(.882,.927,f);
    const shrink=1-.34*toGate,sz=.032*shrink;
    const theta=.90+.24*toGate+1.33*freeUb;
    const axis=[cos(theta),sin(theta),0];
    const lift=[-.7,1.16,.3];
    const gly=add(add(start,mul(axis,.41*shrink)),add([0,.13*(1-toGate),.55*shrink],mul(lift,freeUb)));
    let prev=start,leader,count=0;
    for(let i=0;i<4;i++){
      const born=ease(.505+i*.0305,.535+i*.0305,f),size=born*fade;
      if(size<.014)break;
      const pos=add(gly,mul(axis,sz*spacing*i));
      const move=[.16-.29*i,-.42+.33*i,.46*sin(2*i)];
      const origin=add(pos,mul(move,split));
      const roll=rolls[i]+split*(i%2?1:-1);
      const center=drawUnit(surface,vertex,{origin,scale:sz*size,angle:theta,roll},i,false);
      const connect=i?1-ease(.813,.846,f):1-ease(.779,.791,f);
      if(connect>.04)tube([prev,origin],.061*size*connect*shrink,[115,61,184]);
      prev=add(origin,mul(axis,sz*lys));
      leader=i?mix(leader,center,ease(.13,.97,born)):center;
      if(born>.44)count++;
    }
    if(leader&&fade>.38){
      const name=freeUb>.56?(surface.W/d<860?'再利用へ':'ユビキチンを再利用'):count>1?'ユビキチン鎖':'ユビキチン';
      tag(name,leader,f<.733?1:-1,0,'#7142af',freeUb>.56?'再利用へ':name);
    }
  }
  // Magnified view of the same four molecules: no motion on opening.
  const buffers=new WeakMap();
  show.inspect=(canvas,view)=>{
    const size=fit(canvas,2);
    if(!size)return;
    const {W,H,ctx}=size;
    let surface=buffers.get(canvas);
    if(!surface||surface.W!==W||surface.H!==H){
      surface=new Surface(canvas);
      buffers.set(canvas,surface);
    }else surface.clear();
    const cx=cos(view.x),sx=sin(view.x),cy=cos(view.y),sy=sin(view.y);
    const tilt=min(1.24,max(.09,Math.atan2(H-30,W-30)*1.43-.49));
    const a=cos(tilt),b=sin(tilt);
    const scale=view.zoom*(W<1.31*H?1.11:1)*min(W/(135*a+47*b+6),H/(135*b+47*a+6));
    function spin([x,y,z]){
      const u=z*cy-x*sy;
      return [x*cy+z*sy,y*cx-u*sx,u*cx+y*sx];
    }
    function vertex(p,n,col){
      const [x,y,z]=spin(p),[u,v,w]=spin(n);
      const light=max(0,-.44*u+.61*v+.659*w);
      const dif=.58+.54*light+.006*max(-30,min(21,z));
      const glint=6+56*max(0,-.24*u+.33*v+.91*w)**23;
      return [W/2+x*scale,H/2-y*scale,z,col[0]*dif+glint,col[1]*dif+glint,col[2]*dif+glint];
    }
    const axial=x=>[(x-65)*a,(x-65)*b,0];
    const circle=ring(12);
    for(let i=0;i<4;i++){
      const origin=axial(i*spacing);
      drawUnit(surface,vertex,{origin,scale:1,angle:tilt,roll:rolls[i]},i,true);
      if(!i)continue;
      let last;
      for(const [t,r] of [[-7.45,.5],[-7,1.28],[-6,1.28],[-5.42,1.03],[-1.58,1.03],[-1,1.28],[0,1.28],[.45,.5]]){
        const row=circle.map(([x,z])=>{
          const n=[-b*x,a*x,z];
          return vertex(add(axial(i*spacing+t),mul(n,r)),n,gold);
        });
        if(last)surface.join(last,row);
        last=row;
      }
    }
    ctx.putImageData(surface.image,0,0);
  };
  return show;
})();
