'use strict';
(()=>{
// This is a cross-section model, not a growing, self-replicating system.
// Each sample stores the midline position and the angle of its outer normal.
const half=16, R=110, thetaMax=1.237, L=PI*R/2;
const shade=['#19557c','#7646a2','#096853'];
const match={A:'U',U:'A',G:'C',C:'G'};
function draw(c,t,o,seed){
  const f=(a,b)=>smooth(a,b,t);
  const growth=o.feed?f(15,22.5):0;
  const pinch=o.feed&&o.shear?f(22.5,26.65):0;
  const split=pinch===1,apart=split?f(26.65,29.65):0;
  const ang=mix(1.88,PI,f(.36,7.1)),r=mix(143,R,growth);
  // A pair of tangent circular arcs in each quadrant. During constriction,
  // arc length in a quadrant is theta*(neckRadius + R) + pi*R/2 = pi*R.
  // The straight portion is the theta -> 0 limit of the concave arc.
  const theta=pinch*thetaMax;
  const span=theta?L/theta:0;
  const d=theta?span*sin(theta):L*growth;
  const neck=theta?R-2*span*sin(theta/2)**2:r;
  const offset=d+apart*74;
  const rand=random(seed),jitter=seed%97;
  const sides=Array.from({length:3},()=>rand()<.5?-1:1);
  const rows=[0,2,1],counts=[-1,1].map(side=>o.rna?sides.filter(h=>h===side).length:0);
  const seq=[...o.seq],strands=[seq,seq.map(b=>match[b]),seq];
  let bg=c.createRadialGradient(450,240,15,450,240,495);
  bg.addColorStop(0,'#fbffff');bg.addColorStop(1,'#cceef6');c.fillStyle=bg;c.fillRect(0,0,900,510);
  water(c,t+jitter);
  c.textAlign='center';c.textBaseline='middle';c.lineCap='round';
  const font=n=>{c.font='bold '+n+'px "Hiragino Sans","Noto Sans CJK JP",sans-serif'};
  function caption(text,x,y,n=26,ink='#144959'){
    font(n);let w=c.measureText(text).width+36;
    c.fillStyle='#ffffffef';c.beginPath();c.roundRect(x-w/2,y-n*.85,w,n*1.7,n);c.fill();
    c.fillStyle=ink;c.fillText(text,x,y)
  }
  function unit(x,y,base,size,joined=false){
    if(!joined)circle(c,x,y+1,size+1.4,'#ffffffed');
    circle(c,x,y,size,baseColors[base]);
    if(size<8)circle(c,x-1.5,y-2,2,'#ffffff9f');
    else{font(13);c.fillStyle='white';c.fillText(base,x,y)}
  }
  // Background pool outside the entire envelope of the growing vesicle.
  for(let i=0;i<42;i++){
    let x=22+rand()*856+10*sin(i+t*1.4),y=32+rand()*446+7*cos(t*1.8+i);
    if(abs(x-450)<355&&abs(y-255)<188)continue;
    unit(x,y,'AUCG'[i%4],5)
  }
  if(pinch>0&&t<26.65){
    c.save();c.globalAlpha=.8*f(22.5,23.2)*(1-f(26.15,26.65));
    c.strokeStyle='#318aa8';c.lineWidth=3;
    for(let h of [-1,1])for(let i=0;i<4;i++){
      let x=450+h*((t*86+i*165)%670-340),y=255-h*(156+i*6);
      c.beginPath();c.moveTo(x-92*h,y+5*h);c.quadraticCurveTo(x-52*h,y-4*h,x,y);
      c.lineTo(x-12*h,y-8);c.moveTo(x,y);c.lineTo(x-12*h,y+8);c.stroke()
    }
    c.restore()
  }
  // u runs from -1 to 1. Sample each leaflet at its own constant arc spacing.
  function sample(u,z,side){
    if(split)return [450+side*offset+(R+z)*sin(PI*u),255+(R+z)*cos(PI*u),PI*u];
    if(!growth){
      let v=u*ang,rad=r*PI/ang;
      return [450+(rad+z)*sin(v),255+(rad+z)*cos(v)-rad*(1+cos(ang))*.5,v]
    }
    const h=u<0?-1:1,k=abs(u)>.5?-1:1;
    const arc=L*growth-(r+z)*theta;
    const s=2*min(abs(u),1-abs(u))*(L*growth+(r+z)*PI/2);
    let x,y,a;
    if(s<arc){
      a=-theta*s/arc;
      x=theta?-(span-r-z)*sin(a):s;
      y=neck+z+2*(span-r-z)*sin(a/2)**2
    }else{
      a=(s-arc)/(r+z)-theta;
      x=d+(r+z)*sin(a);y=(r+z)*cos(a)
    }
    return [450+h*x,255+k*y,h*(k<0?PI-a:a)]
  }
  function shell(side){
    c.beginPath();
    for(let j=0;j<=320;j++){
      let [x,y]=sample(j/160-1,0,side);
      if(j)c.lineTo(x,y);else c.moveTo(x,y)
    }
    if(ang===PI){c.closePath();c.fillStyle='#77d5e62e';c.fill()}
    c.lineCap='butt';c.lineWidth=half*2;c.strokeStyle='#ffcf6399';c.stroke();
    c.lineCap='round';
    for(let sign of [1,-1]){
      const z=half*sign;
      // Keep the number of molecules steady as the sheet bends and the
      // neck thins. Exchange between leaflets is implicit in the section.
      const n=split?80+sign*12:104+sign*12;
      // Space insertions around the perimeter in a fixed order. Opening
      // one gap at a time avoids re-indexing every lipid on every arrival.
      const sites=[];
      let count=0;
      for(let i=0;i<n;i++){
        sites.push({at:count+.5,size:1});count++;
        const slot=floor(i*56/n);
        if(split||!o.feed||t<12||floor((i+1)*56/n)===slot)continue;
        const arrival=(slot*17%56)/55*.88;
        const size=smooth(arrival,arrival+.12,growth);
        sites.push({at:count+size/2,size,arrival,slot});count+=size
      }
      for(const {at,size,arrival,slot} of sites){
        const u=2*at/count-1;
        const [x,y,a]=sample(u,z,side);
        const phase=87*u+sign*3;
        const wobble=.66*sin(5*t+phase)+.32*sin(12*t-phase);
        let distance=wobble,tilt=a+(sign<0?PI:0),alpha=size;
        if(size<1&&sign>0){
          // Supply molecules approach the actual moving outer leaflet.
          const join=smooth(arrival-.29,arrival+.12,growth-.15*(1-f(12,15)));
          const k=smooth(12,15,t)*join;
          distance+=(1-k)*(105+89*sin(slot*31)**2+14*sin(2*t+slot));
          tilt+=(1-k)*3*sin(slot+t*.8);alpha=smooth(0,.44,k)
        }
        if(alpha<=0)continue;
        c.save();c.globalAlpha=alpha;c.translate(x+sin(a)*distance,y+cos(a)*distance);c.scale(.61,.61);
        lipid(c,0,0,tilt+.082*sin(6*t+phase),1.4*cos(8*t-phase),7.1);c.restore()
      }
    }
  }
  if(split){shell(-1);shell(1)}else shell(0);
  // Original and re-copy run left to right; complement runs right to left.
  // Paired strands separate before the seeded, independent partition.
  const sep=f(10.67,11.58),release=f(14.45,15.2);
  const positions=strands.map((_,j)=>{
    const h=sides[j],ids=rows.filter(id=>sides[id]===h);
    const y=[-17-34*sep,17+17*sep+9*release,-8*release][j];
    const finalY=o.feed?(ids.indexOf(j)-(ids.length-1)*.5)*36:y;
    return [450+h*offset+1.6*sin(t*1.8+j+jitter),255+mix(y,finalY,f(18.9,22.5))+1.2*cos(2*t+j)]
  });
  function site(j,i){
    const [x,y]=positions[j];
    return [x+(i-2.5)*18,y+1.4*sin(t*2+i*.94+j)]
  }
  function marker(j,x,y,size){
    circle(c,x,y,size+1.7,'white');circle(c,x,y,size,shade[j]);
    c.fillStyle='white';font(size*1.4);c.fillText(j+1,x,y-.4)
  }
  function chain(j){
    const dir=j===1?-1:1;
    for(let p=0;p<6;p++){
      const i=dir===1?p:5-p,[x,y]=site(j,i);
      const start=(j===1?7.47:11.35)+p*.35,k=j===0?1:f(start,start+1.28);
      if(!k)continue;
      if(k<1){
        let ux=j===1?450+(i-2.5)*51:671+12*cos(jitter+p);
        let uy=j===1?435-16*abs(i-2.5):255+12*sin(p);
        c.save();c.globalAlpha=smooth(0,.12,k);
        unit(mix(ux,x,k)+6*sin(t*6+p)*(1-k),mix(uy,y,k)+6*cos(t*7+p)*(1-k),strands[j][i],6+3*k);c.restore();continue
      }
      if(j){
        const [tx,ty]=site(j-1,i),strength=1-(j===1?sep:release);
        c.save();c.globalAlpha=strength;c.strokeStyle='#347b92';c.lineWidth=2;
        c.setLineDash([2.5,3]);c.beginPath();c.moveTo(tx,ty+dir*-10);c.lineTo(x,y+dir*10);c.stroke();c.restore()
      }
      if(p){
        const [px,py]=site(j,i-dir);
        c.strokeStyle=shade[j];c.lineWidth=5;c.beginPath();
        c.moveTo(px+dir*7,py);c.lineTo(x-dir*7,y);c.stroke()
      }else marker(j,x-19.5*dir,y,11);
      unit(x,y,strands[j][i],8.45,true)
    }
  }
  if(o.rna)for(let j=0;j<3;j++)chain(j);
  let n=o.rna?1+Number(t>=10.5)+Number(t>=14.38):0;
  const title=t<7.5?(o.rna?'膜が閉じて RNA を包み込む':'RNA がなくても膜は閉じる'):
    t<15?(!o.rna?'鋳型がないため、複製は起こらない':t<8.8?'小さな材料が膜を通る':t<10.72?'元の鎖に沿って相補鎖が伸びる':t<11.6?'２本の鎖が離れる':'相補鎖から元と同じ配列ができる'):
    !o.feed?'脂肪酸の供給がなく、膜は成長しない':
    t<22.5?'脂肪酸が膜に加わり、小胞が伸びる':
    !o.shear?'水流の力がなく、小胞は伸びたまま':
    split?(o.rna?'３本の RNA はどう分かれた？':'RNA がなくても小胞は分かれる'):'水流の力で小胞がくびれる';
  caption(title,450,36,28);
  if(split)for(let h of [-1,1])caption('RNA  '+counts[(h+1)/2]+' 本',450+h*offset,91,25);
  else if(t>=7.5&&(!pinch||t<22.9))caption('完成した RNA  '+n+' 本',145,93,23);
  if(!o.rna)caption('RNA なし',450,470);
  else{
    const labels=['元の鎖','相補鎖','元と同じ配列'];
    let active=t<7.47?1:t<11.35?2:3;
    font(25);
    const widths=labels.slice(0,active).map(label=>c.measureText(label).width+84);
    let x=450-widths.reduce((a,b)=>a+b,0)/2;
    widths.forEach((w,j)=>{
      c.fillStyle='#ffffffee';c.beginPath();c.roundRect(x+5,448,w-10,44,22);c.fill();
      marker(j,x+30,470,16);font(25);c.fillStyle=shade[j];c.fillText(labels[j],x+42+w/2-24,470);x+=w
    })
  }
}
window.lessons.cell={draw}
})();
