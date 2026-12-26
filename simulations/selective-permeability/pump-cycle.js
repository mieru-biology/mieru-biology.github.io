'use strict';
// Forward Na+/K+-ATPase cycle. Times slow the individual steps for observation.
// The particles belong to their source compartment until they are released.
const pumpTimes=[2.06,1.13,1.7,1.58,1.09,1.55];
const pumpGate=(phase,u)=>[
  1, 1-ease((u-.36)/.59), -ease(u/.29), -1,
  -1+ease((u-.03)/.51), ease(u/.29)
][phase];

class PumpCycle {
  constructor(w,h){
    this.w=w;this.h=h;this.particles=[];
  }
  get counts(){
    const c=this.initial,{na,k}=this.channels;
    const naNet=this.naMoved+na.up-na.down,kNet=this.kMoved+k.down-k.up;
    return {naOut:c.naOut+naNet,naIn:c.naIn-naNet,
            kOut:c.kOut-kNet,kIn:c.kIn+kNet};
  }
  get gate(){return pumpGate(this.phase,this.u)}
  get phosphorylated(){return this.atp>this.cycles && (this.phase<4 || (this.phase===4 && this.u<.57))}
  get blocked(){
    if(!this.active.pump)return 'pump';
    if(this.phase===0 && !this.cargo.length && this.freeCount('na',1)<3)return 'na';
    if(this.phase===1 && !this.supply && this.atp===this.cycles)return 'atp';
    if(this.phase===3 && !this.cargo.length && this.freeCount('k',-1)<2)return 'k';
    return '';
  }
  freeCount(id,side){
    let total=0;
    for(const p of this.particles)if(p.id===id&&p.side===side&&!p.bound&&!p.trip)total++;
    return total;
  }
  reset(initial,supply=true,active={pump:true,na:false,k:false}){
    this.active={...active};
    this.channels={};
    for(const id of ['na','k']){
      this.channels[id]={id,up:0,down:0,trip:null,gate:+this.active[id],wait:id==='na'?.22:.64};
    }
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
    const ratio=w/this.w,oldH=this.h;
    this.w=w;this.h=h;
    for(const p of this.particles){
      if(p.trip){
        p.trip.startX*=ratio;
        p.trip.startY=clamp(p.trip.startY,-this.edge,this.edge);
        this.placeChannel(p.trip);
      }
      else if(p.bound){
        p.startX*=ratio;
        p.startY=clamp(p.startY,-this.edge,this.edge);
      }
      else{p.x*=ratio;this.boundary(p)}
    }
    this.place();
    // Re-space free ions compressed by rotation, even when paused.
    if(ratio<.99||h<oldH)for(let i=0;i<8;i++)this.separate();
  }
  get edge(){return this.h/2-Math.max(50,.123*this.h)}
  channelX(id){return (id==='na'?-1:1)*this.w/3}
  atpSpace(x){
    return 67+73*ease((x+180)/27)*ease((-x-4)/28);
  }
  wall(x,side){
    // Keep the cytoplasmic ATP/ADP annotation and the pore entrance clear.
    const d=Math.abs(x);
    const channel=67+25*ease((68-Math.abs(d-this.w/3))/23);
    const mouth=Math.max(channel,67+23*ease((122-d)/22)+33*ease((72-d)/35));
    if(side<0)return mouth;
    return Math.max(mouth,this.atpSpace(x));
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
    this.reserve();
  }
  reserve(){
    const phase=this.phase;
    if((phase!==0&&phase!==3)||this.cargo.length||this.blocked)return;
    const sodium=phase===0,side=sodium?1:-1;
    const dist=p=>(p.x-(sodium?-12:12))**2+(p.y-side*100)**2;
    this.cargo=this.particles.filter(p=>!p.trip&&!p.bound&&p.side===side&&p.id===(sodium?'na':'k'))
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
          p.y=Math.max(p.y,this.atpSpace(p.x));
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
  setActive(id,on){
    if(on===this.active[id])return;
    this.active[id]=on;
    if(id==='pump'){
      // Preserve any bound cargo when the teacher freezes the pump.
      // Release free ions if the switch was flipped before entry.
      if(!on&&(this.phase===0||this.phase===3)&&this.u<.25){
        for(const p of this.cargo){p.bound=false;this.boundary(p)}
        this.cargo=[];this.u=0;
      }
    }else{
      const ch=this.channels[id];
      if(ch.trip){
        // Closing stops transport immediately. An unfinished passage returns
        // to the source side and is not included in either counter.
        const p=ch.trip.p;
        p.y=p.side*Math.max(p.side*p.y,96);this.boundary(p);
        p.vy=p.side*34;p.trip=null;ch.trip=null;
      }
      ch.wait=.1;
    }
    this.reserve();
  }
  placeChannel(trip){
    const {p,age,startX,startY,pre}=trip;
    const x=this.channelX(p.id),s=p.side;
    if(age<pre){
      const f=ease(age/pre);
      p.x=startX+(x-startX)*f;
      const arch=Math.sin(Math.PI*f)*Math.min(52,Math.abs(x-startX)*.2);
      p.y=s*Math.min(this.edge,Math.max(this.wall(p.x,s),Math.abs(startY)*(1-f)+98*f+arch));
    }else{
      const f=clamp((age-pre)/.81,0,1);
      p.x=x+Math.sin(f*11)*1.1;
      p.y=s*(98-196*f);
    }
  }
  moveChannels(dt){
    for(const ch of Object.values(this.channels)){
      const {id}=ch,on=this.active[id];
      ch.gate=clamp(ch.gate+(on?1:-1)*dt*5,0,1);
      if(!on)continue;
      if(!ch.trip){
        // At a fixed membrane potential of 0 mV the relative number of free
        // ions on each side determines the probability of either direction.
        const inside=this.freeCount(id,1),outside=this.freeCount(id,-1);
        if(!(inside+outside)||ch.gate<1)continue;
        ch.wait-=dt*(inside+outside)/24;
        if(ch.wait>0)continue;
        const side=Math.random()*(inside+outside)<inside?1:-1;
        const x=this.channelX(id);
        let p,d=Infinity;
        for(const q of this.particles){
          if(q.side!==side||q.id!==id||q.bound||q.trip)continue;
          const d2=(q.x-x)**2+(q.y-side*98)**2;
          if(d2<d){d=d2;p=q}
        }
        const pre=.17+Math.min(.94,Math.sqrt(d)/445);
        ch.trip=p.trip={p,age:0,pre,startX:p.x,startY:p.y};
        p.flash=0;
      }
      const trip=ch.trip;
      trip.age+=dt;this.placeChannel(trip);
      if(trip.age>=trip.pre+.81){
        const p=trip.p;
        if(p.side===1)ch.up++;else ch.down++;
        p.side=-p.side;p.flash=.55;p.vy=p.side*42;p.vx=noise()*30;
        p.trip=null;ch.trip=null;this.boundary(p);
        ch.wait=.22+Math.random()*.63;
      }
    }
  }
  moveFree(dt){
    const drag=Math.exp(-5*dt),kick=33*Math.sqrt(3*(1-drag*drag));
    for(const p of this.particles){
      if(p.bound||p.trip)continue;
      p.vx=p.vx*drag+noise()*kick;p.vy=p.vy*drag+noise()*kick;
      p.x+=dt*p.vx;p.y+=dt*p.vy;
      p.flash=Math.max(0,p.flash-dt);
      this.boundary(p);
    }
    this.separate();
  }
  separate(){
    for(let i=0;i<this.particles.length;i++){
      const p=this.particles[i];if(p.bound||p.trip)continue;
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
      if(this.u===1&&this.active.pump)this.begin((this.phase+1)%6);
      this.reserve();
      const blocked=this.blocked;
      const duration=pumpTimes[this.phase];
      const delta=blocked?dt:Math.min(dt,(1-this.u)*duration);
      this.time+=delta;this.moveFree(delta);this.moveChannels(delta);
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
    if(this.blocked)return;
    if(this.u===1)this.begin((this.phase+1)%6);
    if(this.blocked)return;
    while(this.u<1&&!this.blocked)this.step(1/60,true);
  }
}
