'use strict';
// Forward Na+/K+-ATPase cycle. Times slow the individual steps for observation.
// The particles belong to their source compartment until they are released.
const pumpTimes=[2.72,1.6,2.16,2.16,1.52,1.94];
const pumpGate=(phase,u)=>[
  1, 1-ease((u-.36)/.49), -ease(u/.29), -1,
  -1+ease(u/.49), ease(u/.32)
][phase];

class PumpCycle {
  constructor(w,h){
    this.w=w;this.h=h;this.particles=[];
  }
  get counts(){
    const c=this.initial;
    return {naOut:c.naOut+this.naMoved,naIn:c.naIn-this.naMoved,
            kOut:c.kOut-this.kMoved,kIn:c.kIn+this.kMoved};
  }
  get gate(){return pumpGate(this.phase,this.u)}
  get phosphorylated(){return this.atp>this.cycles && (this.phase<4 || (this.phase===4 && this.u<.57))}
  get blocked(){
    if(this.phase===0 && this.counts.naIn<3)return 'na';
    if(this.phase===1 && !this.supply && this.atp===this.cycles)return 'atp';
    if(this.phase===3 && this.counts.kOut<2)return 'k';
    return '';
  }
  reset(initial,supply=true){
    this.initial={...initial};
    this.supply=supply;
    this.time=this.cycles=this.atp=this.naMoved=this.kMoved=0;
    this.particles=[];this.cargo=[];
    for(const side of [-1,1]){
      for(const id of ['na','k']){
        const count=initial[id+(side<0?'Out':'In')];
        for(let i=0;i<count;i++){
          const p={id,side,x:0,y:0,vx:noise()*30,vy:noise()*30,bound:false,flash:0};
          let best=-1;
          for(let it=0;it<24;it++){
            const x=noise()*(this.w/2-14);
            const wall=this.wall(x,side);
            const y=side*(wall+Math.random()*(this.edge-wall));
            let d=Infinity;
            for(const q of this.particles)if(side===q.side)d=Math.min(d,(q.x-x)**2+(q.y-y)**2);
            if(d>best){best=d;p.x=x;p.y=y}
            if(d>32**2)break;
          }
          this.particles.push(p);
        }
      }
    }
    this.begin(0);
  }
  setSize(w,h){
    const ratio=w/this.w;
    this.w=w;this.h=h;
    for(const p of this.particles){
      if(p.bound)p.startX*=ratio;
      else{p.x*=ratio;this.boundary(p)}
    }
    this.place();
  }
  get edge(){return this.h/2-56}
  wall(x,side){
    // Keep the cytoplasmic ATP/ADP annotation and the pore entrance clear.
    const d=Math.abs(x);
    const mouth=67+21*ease((110-d)/26)+35*ease((72-d)/35);
    if(side<0)return mouth;
    const annotation=67+67*ease((x+173)/32)*ease((-x-12)/28);
    return Math.max(mouth,annotation);
  }
  boundary(p){
    const limit=this.w/2-13;
    if(Math.abs(p.x)>limit){p.x=clamp(p.x,-limit,limit);p.vx*=-.83}
    const wall=this.wall(p.x,p.side);
    const y=p.y*p.side;
    if(y<wall){p.y=p.side*wall;p.vy=p.side*Math.abs(p.vy)*.82}
    if(y>this.edge){p.y=p.side*this.edge;p.vy=-p.side*Math.abs(p.vy)*.82}
  }
  begin(phase){
    this.phase=phase;this.u=0;
    if((phase!==0&&phase!==3)||this.blocked)return;
    const sodium=phase===0,side=sodium?1:-1;
    const dist=p=>(p.x-(sodium?-12:12))**2+(p.y-side*100)**2;
    this.cargo=this.particles.filter(p=>p.side===side&&p.id===(sodium?'na':'k'))
      .sort((a,b)=>dist(a)-dist(b)).slice(0,sodium?3:2);
    this.cargo.forEach((p,i)=>{
      p.bound=true;p.startX=p.x;p.startY=p.y;
      p.slotX=sodium?-21:21;p.slotY=sodium?(i-1)*21:12-24*i;
    });
  }
  place(){
    const s=this.phase<3?1:-1;
    const binding=this.phase===0||this.phase===3;
    const release=this.phase===2||this.phase===5;
    const n=this.cargo.length;
    for(let i=0;i<n;i++){
      const p=this.cargo[i];
      if(!p.bound)continue;
      if(binding){
        // The deepest site binds first. Reach the mouth before entering.
        const a=clamp((this.u-.145*i)/(n===3?.63:.76),0,1);
        const approach=ease(a/.42),insert=ease((a-.42)/.41),dock=ease((a-.83)/.17);
        p.x=p.startX*(1-approach)-s*3*approach+(p.slotX+s*3)*dock;
        p.y=p.startY*(1-approach)+s*104*approach+(p.slotY-s*104)*insert;
        p.y+=s*12*Math.sin(Math.PI*approach);
        if(approach<1&&s>0&&p.x<0){
          // Avoid crossing the ATP label on the way to the mouth.
          p.y=Math.max(p.y,67+67*ease((p.x+173)/32)*ease((-p.x-12)/28));
        }
      }else if(release){
        const a=clamp((this.u-.32-.105*i)/(n===3?.415:.51),0,1);
        const leave=ease(a/.22),exit=ease((a-.2)/.56),drift=ease((a-.76)/.24);
        const xOut=s>0?[-50,-16,20][i]:[4,43][i];
        p.x=p.slotX*(1-leave)-s*3*leave+(xOut+s*3)*drift;
        p.y=p.slotY*(1-exit)-s*(91*exit+(i%2===0?24:40)*drift);
        if(a===1){
          p.side=-s;p.bound=false;p.flash=.6;
          p.vx=30*Math.sign(xOut);p.vy=-s*38;
          if(s>0)this.naMoved++;else this.kMoved++;
        }
      }else{p.x=p.slotX;p.y=p.slotY}
    }
  }
  moveFree(dt){
    const drag=Math.exp(-5*dt),kick=33*Math.sqrt(3*(1-drag*drag));
    for(const p of this.particles){
      if(p.bound)continue;
      p.vx=p.vx*drag+noise()*kick;p.vy=p.vy*drag+noise()*kick;
      p.x+=dt*p.vx;p.y+=dt*p.vy;
      p.flash=Math.max(0,p.flash-dt);
      this.boundary(p);
    }
    for(let i=0;i<this.particles.length;i++){
      const p=this.particles[i];if(p.bound)continue;
      for(let j=0;j<this.particles.length;j++){
        if(j===i)continue;
        const q=this.particles[j];if(q.side!==p.side)continue;
        const dx=p.x-q.x,dy=p.y-q.y,d2=dx*dx+dy*dy;
        if(!d2||d2>=22*22)continue;
        const f=.42*(22/Math.sqrt(d2)-1);
        p.x+=dx*f;p.y+=dy*f;
      }
      this.boundary(p);
    }
  }
  // If requested, stop exactly at a boundary for manual inspection.
  step(dt,stopAtPhase=false){
    while(dt>1e-9){
      if(this.u===1)this.begin((this.phase+1)%6);
      const blocked=this.blocked;
      const duration=pumpTimes[this.phase];
      const delta=blocked?dt:Math.min(dt,(1-this.u)*duration);
      this.time+=delta;this.moveFree(delta);
      if(blocked)return;
      this.u+=delta/duration;
      if(this.u>1-1e-9)this.u=1;
      if(this.phase===1&&this.u>=.36&&this.atp===this.cycles)this.atp++;
      this.place();
      dt-=delta;
      if(this.u===1){
        if(this.phase===2||this.phase===5)this.cargo=[];
        if(this.phase===5)this.cycles++;
        if(stopAtPhase)return;
      }
    }
  }
  next(){
    if(this.u===1)this.begin((this.phase+1)%6);
    if(this.blocked)return;
    while(this.u<1&&!this.blocked)this.step(1/60,true);
  }
}
