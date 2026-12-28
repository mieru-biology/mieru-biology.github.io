'use strict';
// Diagrammatic membrane geometry and stochastic motion, sampled at 30 Hz.
// All lengths are in drawing units. A run can be replayed and scrubbed exactly.
const {PI,sin,cos,hypot,abs,min,max,floor,sqrt}=Math, TAU=2*PI;
const mix=(x,y,f)=>x+(y-x)*f, limit=(x,l,h)=>max(l,min(h,x));
function smooth(l,h,t){let q=limit((t-l)/(h-l),0,1);return q*q*(3-2*q)}
function random(seed){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
const FPS=30, END=30, CLOSE=25, N=END*FPS, GROUPS=6;
const phases=[0,5,14.5,CLOSE];
const phase=t=>t<5?0:t<14.5?1:t<CLOSE?2:3;
function shape(t){
  // The sheet maintains approximately constant arc length as it bends.
  const p=limit((t-13.5)/(CLOSE-13.5),0,1);
  const a=PI*mix(p,smooth(0,1,p),.58);
  const r=361/max(a,.0001),cy=255+23*(1-smooth(.2,1,p));
  const turn=-.28*sin(p*PI*.87)+.04*sin(t*1.4);
  const wave=1.7+3*(1-p);
  const offset=450+6*sin(t*.93);
  return u=>{
    let v=u*a, d=wave*(sin(3*u*PI+2.4*t)+.58*cos(5*PI*u-2.7*t));
    let x=(a?r*sin(v):u*361)+d*sin(v), y=r*(cos(v)-(1+cos(a))*.5)+d*cos(v);
    return {x:offset+x*cos(turn)+y*sin(turn),y:cy-x*sin(turn)+y*cos(turn),angle:v+turn}
  }
}
function trialGeometry(seed){
  const rand=random(seed),groups=[],lipids=[],edges=[-1];
  const sizes=[3,6,4,2,5,4],offset=(seed>>>0)%6;
  for(let i=0;i<6;i++)edges.push(edges[i]+sizes[(i+offset)%6]/12);
  edges[6]=1;
  for(let j=0;j<GROUPS;j++){
    groups.push({dx:rand()*44-22,dy:(j%2?1:-1)*(57+rand()*42),turn:(rand()-.5)*1.5,
      delay:rand()*2.2,join:rand()*2.2});
  }
  // Staggered initial positions in each patch's neighbourhood, then independent walks.
  for(let g=0;g<GROUPS;g++){
    let starts=[];
    for(let side of [1,-1]){
      let n=side===1?60:48;
      let first=Math.round((edges[g]+1)*n/2),last=Math.round((edges[g+1]+1)*n/2);
      for(let i=first;i<last;i++){
        let u=2*(i+.5)/n-1;
        let x,y;
        for(let attempt=0;attempt<30;attempt++){
          x=28+422*mix(edges[g]+1,edges[g+1]+1,rand());y=35+rand()*440;
          if(starts.every(([a,b])=>hypot(x-a,y-b)>38))break
        }
        starts.push([x,y]);
        let turn=rand()*TAU;
        let start=2.3+rand()*2+groups[g].delay;
        let path=new Float32Array(3*320);
        let vx=0,vy=0,va=0;
        for(let k=0;k<320;k++){
          vx=.68*vx+3*(rand()-.5);vy=.68*vy+3*(rand()-.5);va=.65*va+.17*(rand()-.5);
          if(x<29||x>871)vx=(450-x)*.006;
          if(y<35||y>475)vy=(255-y)*.01;
          x+=vx;y+=vy;turn+=va;
          path.set([x,y,turn],k*3)
        }
        lipids.push({u,g,side,start,path,seed:rand()*TAU,dir:rand()*TAU});
      }
    }
  }
  function geometry(t){
    const sheet=shape(t),settle=smooth(9,14,t);
    const patches=groups.map((c,j)=>{
      let m=(edges[j]+edges[j+1])/2,b=sheet(m),f=1-smooth(7.3+c.join,11.8+c.join,t);
      return {x:b.x+f*(c.dx+8*sin(t*2+j)),y:b.y+f*(c.dy+8*cos(2.4*t+j)),angle:b.angle+f*(c.turn+.14*sin(t*2+j)),m}
    })
    function point(u,g){
      if(settle===1)return sheet(u);
      let b=patches[g],dx=(u-b.m)*361,a=sheet(u);
      let bend=.0023*cos(t*1.7+g*3)*dx;
      b={x:b.x-.5*bend*dx*sin(b.angle),y:b.y-.5*bend*dx*cos(b.angle),angle:b.angle};
    
      return {x:mix(b.x+dx*cos(b.angle),a.x,settle),y:mix(b.y-dx*sin(b.angle),a.y,settle),angle:mix(b.angle+bend,a.angle,settle)}
    }
    return {point,lipid(l){
      const b=point(l.u,l.g),s=l.seed,q=l.dir,side=l.side;
      const k=smooth(l.start,l.start+3.7,t),tilt=b.angle+(side<0?PI:0);
      let a=tilt+.084*sin(t*7+s)+.054*sin(t*13+q);
      let x=b.x+sin(tilt)*27+1.25*sin(s+5*t)+.6*sin(13*t+q);
      let y=b.y+cos(tilt)*27+1.25*cos(q+6*t)+.6*sin(15*t+s);
      if(k<1){
        let z=t*FPS,j=floor(z)*3,w=z%1,p=l.path;
        x=mix(mix(p[j],p[j+3],w),x,k);
        y=mix(mix(p[j+1],p[j+4],w),y,k);
        let free=mix(p[j+2],p[j+5],w);
        let goal=l.side>0?groups[l.g].turn:groups[l.g].turn+PI;
        let anchor=p[3*floor((l.start+1.8)*FPS)+2];
        a=mix(free,a+TAU*Math.round((anchor-goal)/TAU),k);
      }
      return {x,y,a,flex:.9*sin(12*t+s)+.75*cos(7*t+q),r:6.3+side*(1.35*smooth(14,25,t)-.6)};
    }}
  }
  return {geometry,lipids,edges}
}
// Barrier made of short capsules along the moving mid-plane. Solutes slide along
// it, including around a free edge. There is no attraction to the lumen.
function boundary(t,geo){
  const pieces=[],r=42*smooth(6.8,9.4,t);

  const f=geo.geometry(t),count=t>=14?1:6;
  if(geo.ph){
    for(let b of f.clusters){
      if(b.r>0)pieces.push({x:b.x,y:b.y,dx:0,dy:0,inv:0,r:b.r+17*b.progress})
    }
    if(t<18)for(let l of geo.lipids){
      const v=f.lipid(l),dx=-sin(v.a)*24,dy=-cos(v.a)*24;
      pieces.push({x:v.x,y:v.y,dx,dy,inv:1/576,r:15*(1-smooth(13,18,t))})
    }
    return pieces
  }
  if(t<8.9)for(let l of geo.lipids){
    const v=f.lipid(l),dx=-sin(v.a)*21,dy=-cos(v.a)*21;
    pieces.push({x:v.x,y:v.y,dx,dy,inv:1/441,r:15*(1-smooth(7.4,8.9,t))})
  }
  if(!r)return pieces;
  for(let g=0;g<count;g++){
    let n=count===1?44:6;
    let left=count===1?-1:geo.edges[g],right=count===1?1:geo.edges[g+1];
    let a=f.point(left,g);
    for(let k=1;k<=n;k++){
      let b=f.point(mix(left,right,k/n),g);
      let dx=b.x-a.x,dy=b.y-a.y;
      pieces.push({x:a.x,y:a.y,dx,dy,inv:1/(dx*dx+dy*dy),r});
      a=b
    }
  }
  return pieces
}
function repel(p,barrier,extra=0){
  let hit=false;
  for(let b of barrier){
    let x=p.x-b.x,y=p.y-b.y,r=b.r+extra;
    if(abs(x)>r+abs(b.dx)||abs(y)>r+abs(b.dy))continue;
    let k=limit((x*b.dx+y*b.dy)*b.inv,0,1);
    x-=b.dx*k;y-=b.dy*k;
    let d2=x*x+y*y;
    if(d2<r*r){
      if(!d2){p.x+=r;hit=true;continue}
      let d=sqrt(d2);
      p.x+=x*(r/d-1);p.y+=y*(r/d-1);hit=true
    }
  }
  return hit
}
function makeRun(seed,ph='mid'){
  const geo=ph==='mid'?trialGeometry(seed):dispersedGeometry(seed,ph),barriers=[],particles=[],rng=random(seed+333);
  for(let k=0;k<=N;k++)barriers.push(boundary(k/FPS,geo));
  function add(x,y,k0=0,manual=false){
    let p={x,y};
    if(manual&&(k0>=CLOSE*FPS||repel(p,barriers[k0],2)))return false;
    if(!manual)repel(p,barriers[k0]);
    const rand=random((rng()*4294967296)>>>0),path=new Float32Array(2*(N+1));
    let vx=0,vy=0,inside=false,angle=rand()*TAU;
    for(let k=k0;k<=N;k++){
      if(k!==k0){
        vx=.63*vx+(rand()-.5)*2.75;vy=.63*vy+(rand()-.5)*2.75;
        p.x+=vx;p.y+=vy;
        if(p.x<15||p.x>885)vx*=-1;
        if(p.y<15||p.y>495)vy*=-1;
        p.x=limit(p.x,15,885);p.y=limit(p.y,15,495);
        for(let other of particles)if(k>=other.k0){
          let dx=p.x-other.path[2*k],dy=p.y-other.path[2*k+1],d=dx*dx+dy*dy;
          if(d>0&&d<400){let w=(20/sqrt(d)-1);p.x+=dx*w;p.y+=dy*w}
        }
        if(repel(p,barriers[k])){vx*=.25;vy*=.25;repel(p,barriers[k])}
      }
      if(ph==='mid'&&k===CLOSE*FPS)inside=hypot(p.x-450,p.y-255)<115;
      path[2*k]=p.x;path[2*k+1]=p.y
    }
    particles.push({k0,path,inside,angle,manual});
    return true
  }
  for(let j=0;j<5;j++)for(let i=0;i<8;i++)add(32+i*109+rng()*67,29+j*97+rng()*66);
  return {...geo,particles,add}
}

// Alternate, illustrative assembly paths for the same 108 decanoic acid molecules.
// The animation compares three separate environments, not a pH titration.
function dispersedGeometry(seed,ph){
  const base=trialGeometry(seed),oil=ph==='low',per=oil?54:18;
  const centers=oil?[[270,260],[625,231]]:[[180,164],[457,120],[703,185],[218,354],[471,329],[688,361]];
  const rand=random(seed+121);
  // Assign initially nearby molecules to each aggregate to avoid long flights.
  const molecules=base.lipids.slice().sort((a,b)=>a.path[0]-b.path[0]);
  if(!oil)for(let start=0;start<108;start+=36){
    const column=molecules.slice(start,start+36).sort((a,b)=>a.path[1]-b.path[1]);
    molecules.splice(start,36,...column)
  }
  molecules.forEach((l,i)=>{
    const group=floor(i/per);
    l.cluster=oil?group:floor(group/2)+(group%2)*3;
    l.slot=i%per;l.delay=rand()*2.25;
  });
  function geometry(t){
    const clusters=centers.map(([x,y],g)=>{
      const start=4.5+g*.37,p=smooth(start,start+10,t);
      const a=sin(t*.49+g*.9)*.29+g*1.3;
      const radius=oil?83:33;
      return {x:x+18*sin(.62*t+4*g)+7*cos(1.5*t+g),y:y+19*cos(.42*t+g*2)+5*sin(1.4*t+g),
        a,r:radius*p,progress:p,start}
    });
    function lipid(l){
      const k=l.slot,b=clusters[l.cluster],j=l.seed;
      const s=smooth(b.start+l.delay,b.start+8.8+l.delay,t);
      const shell=oil?34:18;
      let a=b.a+(k+.5)*TAU/shell, r=oil?83:33;
      let tilt=a;
      if(k>=shell){
        // Neutral acid molecules in the oil phase. No internal water pool.
        const m=k-shell;
        a=b.a+floor(m/2)*TAU/10+.05*sin(.8*t+j);
        // Disordered neutral molecules, with neighbouring polar ends.
        r=m%2===0?30+7*sin(j):35+7*sin(j);
        if(m%2)a+=.24;
        tilt=a+(m%2===0?PI-.47:.44)+.46*sin(.81*t+j)
      }
      const x=b.x+sin(a)*r+1.3*sin(t*4.8+j),y=b.y+cos(a)*r+1.3*cos(5.3*t+j);
      tilt+=.11*sin(4*t+j)+.07*cos(9*t+j);
      let out={x,y,a:tilt,r:oil?6.5:5.8,flex:1.24*sin(8*t+j)+.6*cos(13*t+j)};
      if(s<1){
        // Read the same free random walk as the reference condition, then settle.
        const v=min(t*FPS,315),i=floor(v)*3,q=v%1,p=l.path,walk=m=>mix(p[i+m],p[i+m+3],q);
        const turn=walk(2),anchor=p[3*floor((b.start+3)*FPS)+2];
        const goal=tilt-b.a+l.cluster*1.3-.11*sin(4*t+j)-.07*cos(9*t+j);
        out.x=mix(walk(0),x,s);out.y=mix(walk(1),y,s);
        out.a=mix(turn,tilt+TAU*Math.round((anchor-goal)/TAU),s)
      }
      return out
    }
    return {clusters,lipid}
  }
  return {lipids:molecules,geometry,ph}
}
