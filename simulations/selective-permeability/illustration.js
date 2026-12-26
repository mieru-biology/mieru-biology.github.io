'use strict';
function disk(c,x,y,r,fill,edge,width=1){
  c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fillStyle=fill;c.fill();
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function strand(c,points,color,w){
  c.beginPath();
  points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
function bead(c,x,y,r,tones){
  const grad=c.createRadialGradient(x-r*.36,y-r*.45,r*.04,x-r*.08,y-r*.1,r*1.08);
  grad.addColorStop(0,tones[0]);grad.addColorStop(.47,tones[1]);grad.addColorStop(1,tones[2]);
  disk(c,x,y,r,grad,tones[3],Math.max(.55,r*.098));
  disk(c,x-r*.35,y-r*.45,r*.18,'#ffffff80');
}
const colors={
  O:['#ffc9b6','#f26354','#c33437','#973039'],
  C:['#bbc9d5','#53697e','#273b51','#24344b'],
  H:['#ffffff','#ffffff','#c4e0ec','#7595a5'],
  na:['#d6ffb8','#67dc80','#21ac62','#12633e'],
  k:['#ffb9a5','#ff7863','#db3f32','#9b302a'],
  head:['#e7fffc','#71cec9','#369895','#227474'],
  linker:['#fff6cb','#ffda8d','#d8a04e','#ad7834']
};
function molecule(c,id,angle=0){
  c.save();c.lineJoin=c.lineCap='round';
  if(id==='na'||id==='k'){
    if(id==='na'){
      bead(c,0,0,9.1,colors.na);
      c.strokeStyle='#103e28';
    }else{
      const g=c.createLinearGradient(-4,-10,4,9);
      colors.k.slice(0,3).forEach((col,i)=>g.addColorStop(i/2,col));
      c.beginPath();c.moveTo(0,-11.1);c.lineTo(10.5,8.7);c.lineTo(-10.5,8.7);c.closePath();
      c.fillStyle=g;c.fill();c.strokeStyle=colors.k[3];c.lineWidth=1.3;c.stroke();
      c.translate(0,1.3);c.strokeStyle='white';
    }
    c.lineWidth=1.9;
    c.beginPath();c.moveTo(-3.3,0);c.lineTo(3.3,0);c.moveTo(0,-3.3);c.lineTo(0,3.3);c.stroke();
  }else{
    c.rotate(angle);
    if(id==='water'){
      // Two O-H bonds enclose an angle of roughly 104.5 degrees.
      bead(c,0,-1.5,6.1,colors.O);
      for(const s of [-1,1])bead(c,s*5.6,2.85,3.75,colors.H);
    }else if(id==='o2'){
      bead(c,-4.8,0,6.3,colors.O);bead(c,4.8,0,6.3,colors.O);
    }else if(id==='co2'){
      bead(c,0,0,5.2,colors.C);
      for(const s of [-1,1])bead(c,s*8.1,0,5.2,colors.O);
    }else if(id==='glucose'){
      // Simplified glucopyranose skeleton, hydrogens omitted.
      const ring=[[6.6,0],[3.3,5.8],[-3.3,5.8],[-6.6,0],[-3.3,-5.8],[3.3,-5.8]];
      const branches=[[11.3,-2.3],[6.1,10.4],[-6.3,10.3],[-11.7,1.5],[-7.7,-9]];
      strand(c,[...ring,ring[0]],'#405366',3.5);
      for(let i=0;i<5;i++)strand(c,[ring[i],branches[i]],'#606f7a',2.7);
      strand(c,[branches[4],[-3.3,-12]],'#606f7a',2.4);
      branches.forEach(([x,y],i)=>bead(c,x,y,i===4?3:2.6,i===4?colors.C:colors.O));
      bead(c,-3.3,-12,2.6,colors.O);
      ring.forEach(([x,y],i)=>bead(c,x,y,3.35,i===5?colors.O:colors.C));
    }
  }
  c.restore();
}
function sprite(w,h,scale,fn){
  const canvas=document.createElement('canvas');
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  const c=canvas.getContext('2d');c.scale(scale,scale);c.translate(w/2,h/2);
  fn(c);return canvas;
}
const particlesArt=Object.fromEntries(Object.keys(materials).map(id=>[id,sprite(34,34,4,c=>molecule(c,id))]));
function drawParticle(c,id,x,y,angle,scale=1){
  c.save();c.translate(x,y);
  if(id!=='na'&&id!=='k')c.rotate(angle);
  const r=17*scale;
  c.drawImage(particlesArt[id],-r,-r,2*r,2*r);
  c.restore();
}
// Head at y=0. The glycerol region connects two hydrocarbon chains.
// One chain is kinked to represent a cis-unsaturated fatty acid.
function lipid(c,bend=0){
  c.save();c.lineJoin=c.lineCap='round';
  for(const sign of [-1,1]){
    const pts=[[0,4],[sign*3.6,9]];
    for(let j=0;j<=10;j++){
      const t=j/10;
      const kink=sign>0?Math.max(0,t-.47)*7:0;
      pts.push([sign*3.8+(j%2?1.02:-1.02)+bend*t*t-kink,12+3.02*j+(sign<0?1.4:0)]);
    }
    strand(c,pts,'#b67e38',4.45);strand(c,pts,'#f1b95a',3.23);
    strand(c,pts.map(([x,y])=>[x-.38,y-.45]),'#ffdf93',1.35);
    if(sign>0)strand(c,[[5.6,26.7],[3.4,30.2]],'#b87521',.95);
    bead(c,sign*3.55,9.7,2.35,colors.linker);
  }
  bead(c,0,5.4,3.4,colors.linker);
  bead(c,0,0,8.55,colors.head);
  c.restore();
}
const lipidSprites=Array.from({length:5},(_,i)=>sprite(32,60,3,c=>{c.translate(0,-18);lipid(c,i-1)}));
function membrane(c,w,kind,t,gate){
  const clear=kind==='pump'?74:widthOf(kind);
  c.save();
  for(const s of [-1,1]){
    const fill=c.createLinearGradient(0,-49,0,49);
    ['#e2c277','#f9d991','#ffedbb','#f9d991','#e2c277'].forEach((color,i)=>fill.addColorStop(i/4,color));
    c.fillStyle=fill;c.fillRect(s*clear,-46,s*(w/2+12-clear),92);
  }
  for(const side of [-1,1]){
    for(const direction of [-1,1]){
      const step=18.4;
      const count=Math.ceil((w/2-clear)/step)+1;
      for(let i=0;i<count;i++){
        const idx=i*direction+(side<0?31:0);
        const x=direction*(clear+step*(i+.5))+.65*Math.sin(t*2+idx*1.9);
        const ripple=Math.min(1,Math.abs(x)/(clear+80))*Math.sin(.026*x+t*1.13)*2.8;
        const y=side*(46+Math.cos(idx*1.83+t*2.25)*1.05)+ripple;
        const tilt=.046*Math.sin(t*2.3+idx*.43)+.031*Math.sin(t*1.65+x*.18);
        c.save();c.translate(x,y);c.scale(-side,-side);c.transform(1,0,tilt,1,0,0);
        c.drawImage(lipidSprites[Math.abs(idx*7+3)%5],-16,-12,32,60);
        c.restore();
      }
    }
  }
  if(clear&&kind!=='pump')drawProtein(c,kind,gate,t);
  c.restore();
}
function renderWorld(c,sim){
  const {w,h,time:t}=sim;
  c.clearRect(-w/2,-h/2,w,h);
  membrane(c,w,sim.kind,t,sim.gate);
  for(const p of sim.particles){
    if(!p.trip&&!p.flash)drawParticle(c,sim.id,p.x,p.y,p.angle);
  }
  for(const p of sim.particles){
    if(!p.trip&&!p.flash)continue;
    const r=sim.m.r;
    if(p.trip){
      const u=clamp((p.trip.age-p.trip.pre)/p.trip.duration,0,1);
      const halo=c.createRadialGradient(p.x,p.y,2,p.x,p.y,r*1.9);
      halo.addColorStop(0,'#ffffffef');halo.addColorStop(1,'#ffffff00');
      disk(c,p.x,p.y,r*1.9,halo);
      // Mark only the actual passage as it takes place.
      if(u>.04&&u<.96&&(!p.trip.carrier||u<.29||u>.71)){
        const y=p.y+p.side*(r+5);
        c.save();c.lineCap=c.lineJoin='round';
        const points=[[p.x-4,y+p.side*4],[p.x,y],[p.x+4,y+p.side*4]];
        strand(c,points,'#ffffffd9',4.5);strand(c,points,'#195a50',2);c.restore();
      }
    }else{
      c.save();c.globalAlpha=p.flash*1.5;
      disk(c,p.x,p.y,r+2+20*(.46-p.flash),'transparent','#247b71',1.4);c.restore();
    }
    drawParticle(c,sim.id,p.x,p.y,p.angle,p.trip?.protein ? .89 : 1);
  }
}
function fitCanvas(el,w,h){
  const box=el.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
  el.width=Math.round(box.width*dpr);el.height=Math.round(box.height*dpr);
  const c=el.getContext('2d');
  c.setTransform(el.width/w,0,0,el.height/h,el.width/2,el.height/2);
  return c;
}
