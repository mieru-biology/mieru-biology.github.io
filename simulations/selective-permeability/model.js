'use strict';
// Equal-volume, well mixed compartments. A transit belongs to its origin
// until it ends. Rates set the pace of the illustration, not physical units.
const materials = {
  o2:    {name:'酸素', formula:'O₂', r:10, direct:.084},
  co2:   {name:'二酸化炭素', formula:'CO₂', r:12, direct:.084},
  water: {name:'水', formula:'H₂O', r:9, direct:.006, via:'aqp'},
  glucose:{name:'グルコース', formula:'C₆H₁₂O₆', r:13, direct:0, via:'glut'},
  na:    {name:'ナトリウムイオン', formula:'Na⁺', r:10, direct:0, via:'na'},
  k:     {name:'カリウムイオン', formula:'K⁺', r:11, direct:0, via:'k'}
};
const proteins = {none:'なし',aqp:'アクアポリン',glut:'グルコース輸送体',na:'Na⁺チャネル',k:'K⁺チャネル'};
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
const ease=x=>{const a=clamp(x,0,1);return a*a*(3-2*a)};
const noise=()=>Math.random()*2-1;
const isIonChannel=kind=>kind==='na'||kind==='k';
const widthOf=kind=>kind==='none'?0:kind==='glut'?51:40;

class Experiment {
  constructor(w,h){
    this.w=w;this.h=h;this.particles=[];
  }
  get leftRight(){return this.w/2-this.m.r-4}
  get topBottom(){return this.h/2-47-this.m.r*.35}
  get match(){return this.m.via===this.kind}
  get accessible(){return this.match&&this.open}
  setSize(w,h){
    const ratio=w/this.w;
    this.w=w;this.h=h;
    for(const p of this.particles){
      p.x*=ratio;
      if(p.trip){
        const a=p.trip;
        a.x*=ratio;
        if(!a.protein) a.x=this.directX(a.x);
        this.transit(p,0);
      }else this.contain(p);
    }
  }
  reset(id,kind,outside,inside,open=true){
    this.id=id;this.m=materials[id];this.kind=kind;
    this.time=0;this.down=0;this.up=0;this.simple=0;this.assisted=0;
    this.outside=outside;this.inside=inside;this.open=open;
    this.gate=kind==='glut'?(outside>=inside?-1:1):Number(open);
    this.busy=null;
    this.particles=[];
    // Stagger events, with fresh jitter on every arrival.
    this.directClock=this.m.direct > .01 ? .72 : .45;
    this.channelClock=.76;
    for(const side of [-1,1]){
      const n=side<0?outside:inside;
      for(let i=0;i<n;i++){
        const p={side,x:0,y:0,vx:noise()*45,vy:noise()*45,angle:noise()*Math.PI,spin:noise(),trip:null,flash:0};
        let best=-1,bx=0,by=0;
        for(let tryN=0;tryN<16;tryN++){
          const x=noise()*this.leftRight;
          const y=side*(this.wall(x)+Math.random()*(this.topBottom-this.wall(x)));
          let d=Infinity;
          for(const q of this.particles) if(q.side===side) d=Math.min(d,(q.x-x)**2+(q.y-y)**2);
          if(d>best){best=d;bx=x;by=y}
          if(d>(this.m.r*2.8)**2) break;
        }
        if(!i&&this.match){bx=noise()*28;by=side*94}
        p.x=bx;p.y=by;this.particles.push(p);
      }
    }
  }
  wall(x){return (this.kind!=='none'&&Math.abs(x)<widthOf(this.kind)+14?69:55)+this.m.r}
  contain(p){
    const edge=this.leftRight;
    if(Math.abs(p.x)>edge){p.x=clamp(p.x,-edge,edge);p.vx=-p.vx*.78}
    const y=p.y*p.side,low=this.wall(p.x);
    if(y<low){p.y=p.side*low;p.vy=p.side*Math.abs(p.vy)*.9}
    if(y>this.topBottom){p.y=p.side*this.topBottom;p.vy=-p.side*Math.abs(p.vy)*.9}
  }
  directX(x){
    const clearance=widthOf(this.kind);
    return clearance?Math.sign(x||1)*Math.max(clearance+22,Math.abs(x)):x;
  }
  // A passage is sampled in either direction in proportion to the
  // available particles on that side. Animate a nearby particle reaching
  // the membrane instead of drawing an additional particle in the pore.
  choose(protein){
    const {kind}=this;
    const available=this.particles.filter(p=>!p.trip&&p.flash<=0);
    if(!available.length)return false;
    const side=available[Math.floor(Math.random()*available.length)].side;
    let selected,best=Infinity;
    for(const p of available){
      if(p.side!==side)continue;
      const d=(protein?p.x**2:(p.x-this.directX(p.x))**2)+(Math.abs(p.y)-69)**2+Math.random()*350;
      if(d<best){selected=p;best=d}
    }
    const p=selected;
    const carrier=protein&&kind==='glut';
    const pre=protein?clamp(Math.sqrt(best)/195,.21,1.5):.15;
    p.trip={x:p.x,y:p.y,protein,carrier,pre,age:0,initial:this.gate,
      duration:carrier ? 2.38 : protein ? .87 : 1.15+Math.random()*.38};
    if(protein)this.busy=p;
    return true;
  }
  transit(p,dt){
    const a=p.trip,s=p.side;
    a.age+=dt;
    const approach=ease(a.age/a.pre);
    const u=clamp((a.age-a.pre)/a.duration,0,1);
    const entry=a.protein?82:65;
    const x=a.protein?0:this.directX(a.x);
    const drift=Math.sin(Math.PI*approach);
    p.x=a.x+(x-a.x)*approach+drift*3*Math.sin(a.age*24);
    p.y=a.y+(s*entry-a.y)*approach+drift*s*(a.protein?12:4);
    if(a.carrier){
      // Only change access while the ligand sits at the binding site.
      this.gate=a.initial+(s-a.initial)*approach-s*(ease((u-.31)/.15)+ease((u-.54)/.15));
      if(u>0)p.y=s*entry*(1-ease(u/.29)-ease((u-.71)/.29));
    }else if(u>0){
      p.y=s*entry*(1-2*u)+Math.sin(u*Math.PI)*Math.sin(22*u)*2;
      p.x+=Math.sin(u*Math.PI)*Math.sin(u*13)*(a.protein?.8:5);
    }
    if(u>=1){
      if(s<0)this.down++;else this.up++;
      this.outside+=s;this.inside-=s;
      if(a.protein){this.assisted++;this.busy=null}else this.simple++;
      p.trip=null;p.side=-s;p.vy=-s*57;p.vx=noise()*65;p.flash=.46;
    }
  }
  step(dt){
    this.time+=dt;
    if(isIonChannel(this.kind)){
      // A close request prevents new entries; let an occupant clear the pore.
      const target=Number(this.open||!!this.busy);
      this.gate+=clamp(target-this.gate,-dt*3.7,dt*3.7);
    }
    const n=this.particles.length;
    if(this.m.direct&&n){
      this.directClock+=dt*this.m.direct*n;
      if(this.directClock>=1&&this.choose(false))this.directClock=noise()*.35;
    }
    if(this.accessible&&n&&!this.busy&&(!isIonChannel(this.kind)||this.gate===1)){
      this.channelClock+=dt*Math.min(6,n*.33);
      if(this.channelClock>=1&&this.choose(true))this.channelClock=noise()*.42;
    }
    const drag=Math.exp(-dt*6.4),kick=Math.sqrt(3*(1-drag*drag))*(this.id==='glucose'?38:52);
    for(const p of this.particles){
      p.spin=p.spin*drag+noise()*kick*.034;
      p.angle+=p.spin*dt;
      p.flash=Math.max(0,p.flash-dt);
      if(p.trip){this.transit(p,dt);continue}
      p.vx=p.vx*drag+noise()*kick;p.vy=p.vy*drag+noise()*kick;
      p.x+=p.vx*dt;p.y+=p.vy*dt;
      this.contain(p);
    }
    // Soft exclusion keeps neighboring particles legible on small screens.
    const sep=this.m.r*1.95;
    for(let i=0;i<n;i++){
      const a=this.particles[i];
      for(let j=i+1;j<n;j++){
        const b=this.particles[j];
        if(a.side!==b.side||a.trip&&b.trip)continue;
        const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;
        if(d2>=sep*sep||!d2)continue;
        const f=.35*(sep/Math.sqrt(d2)-1);
        if(!a.trip){a.x-=dx*f;a.y-=dy*f}
        if(!b.trip){b.x+=dx*f;b.y+=dy*f}
      }
      if(!a.trip)this.contain(a);
    }
  }
}
