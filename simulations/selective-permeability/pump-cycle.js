'use strict';
// Association is encounter-limited. Only an ion that has reached an open
// mouth gets a short docking trajectory. Nothing is selected at a distance.
const pumpTimes=[0,1.35,1.72,0,1.09,1.62];
const pumpGate=(phase,u)=>[
  1, 1-ease((u-.36)/.59), -ease(u/.29), -1,
  -1+ease((u-.03)/.51), ease(u/.29)
][phase];

class PumpCycle {
  constructor(w,h){this.w=w;this.h=h;this.particles=[]}
  get counts(){
    const c=this.initial,{na,k}=this.channels;
    const naNet=this.naMoved+na.up-na.down,kNet=this.kMoved+k.down-k.up;
    return {naOut:c.naOut+naNet,naIn:c.naIn-naNet,
            kOut:c.kOut-kNet,kIn:c.kIn+kNet};
  }
  get gate(){return pumpGate(this.phase,this.u)}
  get phosphorylated(){return this.atp>this.cycles && (this.phase<4 || (this.phase===4 && this.u<.57))}
  get binding(){return this.phase===0||this.phase===3}
  get boundCount(){return this.cargo.filter(p=>p.bound&&p.entry===1).length}
  get blocked(){
    if(!this.active.pump)return 'pump';
    if(this.phase===1&&!this.supply&&this.atp===this.cycles)return 'atp';
    if(this.binding){
      const sodium=this.phase===0,id=sodium?'na':'k';
      if(this.cargo.length<(sodium?3:2)&&this.boundCount===this.cargo.length&&
        !this.particles.some(p=>!p.bound&&!p.trip&&p.id===id&&p.side===(sodium?1:-1)))return id;
    }
    return '';
  }
  get supply(){return this.fed}
  set supply(on){
    this.fed=on;
    if(!on){
      this.atps=[];this.dock=null;
      if(this.phase===1&&this.atp===this.cycles)this.u=0;
    }else this.refill(true);
  }
  reset(initial,supply=true,active={pump:true,na:false,k:false}){
    this.active={...active};
    this.channels={};
    for(const id of ['na','k'])this.channels[id]={id,up:0,down:0,trip:null,wait:0};
    this.initial={...initial};this.time=this.cycles=this.atp=this.naMoved=this.kMoved=0;
    this.particles=[];this.cargo=[];this.atps=[];this.products=[];this.dock=null;
    this.begin(0);
    for(const side of [-1,1]){
      for(const id of ['na','k']){
        const count=initial[id+(side<0?'Out':'In')];
        for(let i=0;i<count;i++){
          const p={id,side,x:0,y:0,vx:noise()*120,vy:noise()*95,bound:false,flash:0};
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
    this.supply=supply;
    for(let i=0;i<6;i++)this.separate();
  }
  setSize(w,h){
    const ratio=w/this.w,oldH=this.h;
    this.w=w;this.h=h;
    for(const p of this.particles){
      if(p.trip)this.placeChannel(p.trip);
      else if(!p.bound){p.x*=ratio;this.boundary(p)}
    }
    for(const a of [...this.atps,...this.products]){a.x*=ratio;this.atpBoundary(a)}
    if(ratio<.99||h<oldH)for(let i=0;i<8;i++)this.separate();
  }
  get edge(){return this.h/2-Math.max(50,.123*this.h)}
  channelX(id){return (id==='na'?-1:1)*this.w/3}
  wall(x,side){
    const d=Math.abs(x);
    if(d<127){
      // The closed face excludes ions. Only the open side has a recess.
      const mouth=d<51?ease((51-d)/15)*ease((side*this.gate-.55)/.45):0;
      return 69+18*ease((127-d)/26)*(1-mouth);
    }
    return this.active[x<0?'na':'k']?68+16*ease((66-Math.abs(d-this.w/3))/18):68;
  }
  boundary(p){
    const limit=this.w/2-12;
    if(Math.abs(p.x)>limit){p.x=clamp(p.x,-limit,limit);p.vx*=-.91}
    const wall=this.wall(p.x,p.side);
    const y=p.y*p.side;
    if(y<wall){p.y=p.side*wall;p.vy=p.side*Math.abs(p.vy)*.88}
    if(y>this.edge){p.y=p.side*this.edge;p.vy=-p.side*Math.abs(p.vy)*.88}
  }
  begin(phase){
    this.phase=phase;this.u=0;this.dwell=0;
  }
  // A completed collision is followed by local relaxation into a site.
  capture(dt){
    const sodium=this.phase===0,id=sodium?'na':'k',side=sodium?1:-1,n=sodium?3:2;
    const last=this.cargo[this.cargo.length-1];
    if(this.time>.48&&this.cargo.length<n&&(!last||last.entry>.68)){
      const candidates=this.particles.filter(p=>!p.bound&&!p.trip&&p.side===side&&p.id===id&&
        Math.abs(p.x)<45&&p.y*side<106);
      if(candidates.length&&Math.random()<1-Math.exp(-18*candidates.length*dt)){
        const p=candidates[Math.floor(Math.random()*candidates.length)],i=this.cargo.length;
        p.bound=true;p.entry=0;p.flash=0;p.startX=p.x;p.startY=p.y;
        p.slotX=sodium?-21:21;p.slotY=sodium?(i-1)*21:12-24*i;
        p.sway=noise()*4;
        this.cargo.push(p);
      }
    }
    let progress=0;
    for(const p of this.cargo){
      const t=p.entry=Math.min(1,p.entry+dt/.49);
      const enter=ease(t/.49),dock=ease((t-.61)/.39);
      p.x=p.startX*(1-enter)+(-side*3+p.sway*Math.sin(Math.PI*t*3))*enter*(1-dock)+p.slotX*dock;
      p.y=p.startY+(p.slotY-p.startY)*ease(t/.89);
      progress+=t;
    }
    if(progress===n)this.dwell+=dt;
    this.u=Math.min(1,(progress+Math.min(1,this.dwell/.24)*.3)/(n+.3));
  }
  release(){
    const s=this.phase===2?1:-1;
    for(let i=0;i<this.cargo.length;i++){
      const p=this.cargo[i];if(!p.bound)continue;
      const a=clamp((this.u-.32-.105*i)/(s>0?.415:.51),0,1);
      const leave=ease(a/.22),exit=ease((a-.2)/.56),drift=ease((a-.76)/.24);
      const xOut=s>0?[-50,-16,20][i]:[4,43][i];
      p.x=p.slotX*(1-leave)-s*3*leave+(xOut+s*3)*drift;
      p.y=p.slotY*(1-exit)-s*(91*exit+(i%2===0?24:40)*drift);
      if(a===1){
        p.side=-s;p.bound=false;p.flash=.55;
        p.vx=60*Math.sign(xOut);p.vy=-s*80;
        if(s>0)this.naMoved++;else this.kMoved++;
      }
    }
  }
  setActive(id,on){
    if(on===this.active[id])return;
    this.active[id]=on;
    if(id==='pump')return;
    const ch=this.channels[id];
    if(ch.trip){
      const p=ch.trip.p;
      p.y=p.side*Math.max(p.side*p.y,94);
      p.vy=p.side*75;p.trip=null;ch.trip=null;
    }
    ch.wait=0;
    for(const p of this.particles)if(!p.bound&&!p.trip)this.boundary(p);
  }
  placeChannel(trip){
    const {p,age,startX,startY,pre}=trip;
    const x=this.channelX(p.id),s=p.side;
    if(age<pre){
      const f=ease(age/pre);
      p.x=startX+(x-startX)*f;p.y=startY+(s*72-startY)*f;
    }else{
      const f=clamp((age-pre)/.68,0,1);
      p.x=x+Math.sin(f*11)*1.1;p.y=s*(72-169*f);
    }
  }
  moveChannels(dt){
    for(const ch of Object.values(this.channels)){
      const {id}=ch;
      if(!this.active[id])continue;
      if(!ch.trip){
        ch.wait-=dt;if(ch.wait>0)continue;
        const x=this.channelX(id);
        // A pore accepts only its own ion. Either side can supply it.
        const near=this.particles.filter(p=>p.id===id&&!p.trip&&!p.bound&&p.flash<=0&&
          Math.abs(p.x-x)<24&&p.y*p.side<109);
        if(!near.length||Math.random()>=1-Math.exp(-7*near.length*dt))continue;
        const p=near[Math.floor(Math.random()*near.length)];
        ch.trip=p.trip={p,age:0,pre:.18,startX:p.x,startY:p.y};
      }
      const trip=ch.trip;
      trip.age+=dt;this.placeChannel(trip);
      if(trip.age>=trip.pre+.68){
        const p=trip.p;
        if(p.side===1)ch.up++;else ch.down++;
        p.side=-p.side;p.flash=.55;p.vy=p.side*110;p.vx=noise()*100;
        p.trip=null;ch.trip=null;this.boundary(p);
        ch.wait=.2+Math.random()*.36;
      }
    }
  }
  // A replenished cytoplasmic pool. The in-view number is for visibility,
  // not a concentration or a mark of the total ATP supply.
  refill(initial=false){
    if(!this.fed)return;
    const count=clamp(Math.round(this.w/219),3,5);
    while(this.atps.length<count){
      const i=this.atps.length;
      const x=initial?((i+.5+noise()*.29)/count-.5)*(this.w-36):noise()*(this.w/2-52);
      const a={x,y:98+Math.random()*Math.max(10,this.edge-113),vx:noise()*103,vy:noise()*54,
               angle:noise()*.15,spin:0,alpha:initial?1:0};
      this.atpBoundary(a);this.atps.push(a);
    }
  }
  atpBoundary(a){
    const limit=this.w/2-49;
    const low=a.life===undefined?99:87+12*ease((1.8-a.life)/.24);
    const high=Math.max(low+8,this.edge-12);
    if(Math.abs(a.x)>limit){a.x=clamp(a.x,-limit,limit);a.vx*=-.9}
    if(a.y<low){a.y=low;a.vy=Math.abs(a.vy)*.9}
    if(a.y>high){a.y=high;a.vy=-Math.abs(a.vy)*.9}
  }
  moveATP(dt){
    const drag=Math.exp(-3.6*dt),kick=Math.sqrt(3*(1-drag*drag));
    for(const a of [...this.atps,...this.products]){
      a.vx=drag*a.vx+noise()*kick*clamp(this.w*.148,78,156);
      a.vy=drag*a.vy+noise()*kick*56;
      a.x+=a.vx*dt;a.y+=a.vy*dt;
      a.spin=drag*a.spin+noise()*kick*.56;
      a.angle=clamp(a.angle+a.spin*dt,-.26,.26);
      if(Math.abs(a.angle)>=.26)a.spin*=-.9;
      if(a.life!==undefined){a.life-=dt;a.alpha=clamp(a.life/.6,0,1)}
      else a.alpha=Math.min(1,a.alpha+dt*2.2);
      this.atpBoundary(a);
    }
    this.products=this.products.filter(a=>a.life>0);
    const group=this.atps.concat(this.products);
    if(this.dock)group.push(this.dock);
    for(let i=0;i<this.atps.length;i++){
      const a=group[i];
      for(let j=i+1;j<group.length;j++){
        const b=group[j],dx=a.x-b.x,dy=a.y-b.y;
        const d=Math.hypot(dx/88,dy/38);
        if(d>=1||!d)continue;
        const k=(1/d-1)*.48;
        a.x+=dx*k;a.y+=dy*k;
        if(j<this.atps.length){b.x-=dx*k;b.y-=dy*k;this.atpBoundary(b)}
      }
      this.atpBoundary(a);
    }
    if(this.time<.65||!this.active.pump||!this.supply||this.phase>1||this.atp>this.cycles)return;
    if(!this.dock){
      // The terminal phosphate has to reach the cytoplasmic domain first.
      const i=this.atps.findIndex(a=>a.alpha===1&&Math.hypot(a.x+36*Math.cos(a.angle)+57,a.y+36*Math.sin(a.angle)-72)<59);
      if(i<0||Math.random()>1-Math.exp(-12*dt))return;
      const a=this.dock=this.atps.splice(i,1)[0];
      a.startX=a.x;a.startY=a.y;a.startAngle=a.angle;a.entry=0;this.refill();
    }
    const a=this.dock;
    a.entry=Math.min(1,a.entry+dt/.35);
    const f=ease(a.entry);
    a.x=a.startX+(-94-a.startX)*f;a.y=a.startY+(87-a.startY)*f;a.angle=a.startAngle*(1-f);
  }
  moveFree(dt){
    const drag=Math.exp(-4.35*dt),kick=Math.sqrt(3*(1-drag*drag));
    const sx=clamp(this.w*.27,146,262);
    for(const p of this.particles){
      if(p.bound||p.trip)continue;
      p.vx=clamp(p.vx*drag+noise()*kick*sx,-425,425);
      p.vy=clamp(p.vy*drag+noise()*kick*105,-255,255);
      p.x+=dt*p.vx;p.y+=dt*p.vy;
      p.flash=Math.max(0,p.flash-dt);this.boundary(p);
    }
    this.separate();
  }
  separate(){
    // Short-range excluded volume for the symbols, with no attraction to
    // transport proteins. Free and transiting particles share one pool.
    const nucleotides=this.atps.concat(this.products);
    if(this.dock)nucleotides.push(this.dock);
    for(let i=0;i<this.particles.length;i++){
      const p=this.particles[i];if(p.bound||p.trip)continue;
      if(p.side>0)for(const a of nucleotides){
        const dx=p.x-a.x,dy=p.y-a.y-2;
        if(Math.abs(dx)>53||Math.abs(dy)>27)continue;
        const d=Math.hypot(dx/53,dy/27);
        if(d&&d<1){const f=Math.min(2,(1/d-1)*.42);p.x+=dx*f;p.y+=dy*f}
      }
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
  advance(dt){
    if(this.u===1&&this.active.pump)this.begin((this.phase+1)%6);
    this.time+=dt;
    this.moveATP(dt);
    if(this.active.pump){
      if(this.binding)this.capture(dt);
      else if(this.phase!==1||this.atp>this.cycles||this.dock?.entry===1){
        this.u=Math.min(1,this.u+dt/pumpTimes[this.phase]);
        if(this.phase===1&&this.u>=.36&&this.atp===this.cycles){
          this.atp++;
          this.products.push({...this.dock,vx:-65,vy:65,life:1.8});
          this.dock=null;
        }
        if(this.phase===2||this.phase===5)this.release();
        if(this.u===1){
          if(this.phase===2||this.phase===5)this.cargo=[];
          if(this.phase===5)this.cycles++;
        }
      }
    }
    this.moveChannels(dt);this.moveFree(dt);
  }
  step(dt,stopAtPhase=false){
    while(dt>1e-9){
      const delta=Math.min(dt,1/60);
      this.advance(delta);dt-=delta;
      if(stopAtPhase&&this.u===1)return;
    }
  }
  next(){
    if(this.blocked)return;
    if(this.u===1)this.begin((this.phase+1)%6);
    // Bound the amount of work for a manual step in very dilute solutions.
    for(let i=0;i<60*90&&this.u<1&&!this.blocked;i++)this.advance(1/60);
  }
}
