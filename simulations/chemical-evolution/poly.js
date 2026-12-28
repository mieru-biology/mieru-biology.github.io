// Illustrative wet–dry cycles. Each bead is one unit in the same pool.
// Only connectivity is shown. Chain lengths and timings are not fitted data.
(() => {
  const {sin, cos, PI, max, min, floor} = Math, tau=2*PI;
  const mix=(a,b,f)=>a+(b-a)*f, ease=(a,b,t)=>{let v=max(0,min(1,(t-a)/(b-a)));return v*v*(3-2*v)};
  const ink='#164b50';
  function draw(c,t,o,seed=0){
    c.save();
    const cycle=!!o.cycle, round=cycle?min(3,max(1,floor(Number(o.round)||1))):1;
    const startLength=2*round-1;
    let clock=cycle?t:0, dry=ease(7.4,15,clock)-ease(22.6,27,clock),rain=cycle?ease(22.4,24,clock)-ease(26.8,29,clock):0;
    const line=(points,col,w=2,close=false)=>{
      c.beginPath();
      for(let i=0;i<points.length;i+=2)i?c.lineTo(points[i],points[i+1]):c.moveTo(points[i],points[i+1]);
      if(close){c.closePath();c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.lineWidth=w;c.stroke()}
    };
    function disc(x,y,a,col){c.beginPath();c.arc(x,y,a,0,tau);c.fillStyle=col;c.fill()}
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    function grad(y,h,...colors){
      const g=c.createLinearGradient(0,y,0,y+h);
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
      return g
    }
    function txt(s,x,y,sz=24,align='center',col=ink){
      c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';
      c.font='bold '+sz+'px "Hiragino Sans","Noto Sans CJK JP",sans-serif';
      c.fillText(s,x,y);
    }
    function capsule(x,y,w,h,col){
      const a=h*.5;
      box(x+a,y,w-h,h,col);disc(x+a,y+a,a,col);disc(x+w-a,y+a,a,col)
    }
    c.lineCap='round';c.lineJoin='round';
    // A shallow basin, with the waterline driven by the current phase.
    c.save();c.scale(1,.97);
    const level=88+77*dry, ground=178;
    box(0,0,900,ground,grad(0,160,'#91dcec','#d1f4f3','#ffeac2'));
    c.globalAlpha=dry;
    box(0,0,900,ground,grad(0,150,'#ffd591','#ffedc6','#fff5cf'));c.globalAlpha=1;
    let sun=c.createRadialGradient(323,43,14,323,43,100);
    sun.addColorStop(0,'#fffed8');sun.addColorStop(1,'#fff07500');
    disc(323,43,100,sun);disc(323,43,26,'#fff9c8');
    line([0,78,98,46,157,59,216,34,318,96,403,54,448,47,492,75,511,66,595,32,625,44,661,21,752,72,898,10,910,195,0,193],'#93bab9',0,true);
    line([0,51,99,72,162,44,220,66,262,61,346,91,465,76,528,85,594,66,649,84,699,61,806,27,907,64,902,200,0,190],'#6e9697',0,true);
    c.globalAlpha=.42*rain;box(0,0,900,178,'#566983');c.globalAlpha=1;
    box(0,level,900,ground-level,grad(level,95,'#93e8eb','#47bcd4','#2c829e'));
    for(let i=0;i<20;i++){
      const x=30+(i*85+13*t)%780,y=level+1.5+(i%4)*1.7;
      line([x,y,x+28+14*cos(i*3+t),y],'#f0ffffaa',2);
    }
    if(rain) {
      c.globalAlpha=rain;
      for(let i=0;i<80;i++){
        let y=((t*225+137*i)%215)-26,x=(53*i+310)%930-y*.23;
        if(y<level-13)line([x,y,x-3,y+12],'#edfcff',2)
      }c.globalAlpha=1
    }
    if(clock>7 && clock<22.5){
      c.globalAlpha=(ease(7,9,clock)-ease(15.4,20.6,clock))*.78;
      for(let j=0;j<10;j++){
        const x=198+56*j,y=level-6-22*((3*j+t*1.5)%4);
        c.beginPath();c.moveTo(x,y);
        c.bezierCurveTo(x+17,y-17,x-14,y-22,x,y-39);c.strokeStyle='#ffffff';c.lineWidth=4;c.stroke()
      }c.globalAlpha=1
    }
    function rock(x,y,w,h){
      let ridge=[x-w,y+h,x-.75*w,y+h*.37,x-.36*w,y,x+.25*w,y+h*.07,x+.74*w,y+h*.49,x+w,y+h];
      line(ridge,grad(y,h,'#a29485','#6f6963'),0,true);
      line([x-.75*w,y+h*.37,x-.36*w,y,x+.25*w,y+h*.07,x+.74*w,y+h*.49,x,y+h*.27],'#ccbaa0',0,true);
      line([x-w,y+h,x-.75*w,y+h*.37,x,y+h*.27,x-.27*w,y+h],'#8e8376',0,true);
      line([x-.27*w,y+h,x,y+h*.27,x+.26*w,y+h*.65,x+w,y+h],'#5c5957',0,true)
    }
    line([0,55,120,90,227,146,337,164,573,164,730,129,900,34,900,181,0,181],'#a99a81',0,true);
    for(let side=0;side<2;side++){
      c.save();if(side){c.translate(900,0);c.scale(-1,1)}
      rock(51,48+side*12,116,127);rock(126,88-side*13,84,81+side*13);rock(202,129,61,44);
      rock(63,105,101,70);rock(284,150,68,26);
      c.restore()
    }
    for(let j=0;j<52;j++)rock(j*18,166+4*sin(j*2),19+6*cos(j),17);
    function unit(x,y,rad){
      const gr=c.createRadialGradient(x-rad*.37,y-rad*.43,0,x-rad*.16,y-rad*.21,rad*1.21);
      const cols=['#ecffff','#70e9e5','#20bbb6','#068083','#035061'];
      [0,.27,.58,.84,1].forEach((s,i)=>gr.addColorStop(s,cols[i]));
      disc(x+.08*rad,y+.17*rad,rad*1.02,'#20534b21');disc(x,y,rad,gr);
      c.lineWidth=.055*rad;c.strokeStyle=cols[4];c.stroke();
    }
    const s=(seed%773)*.126;
    for(let i=0;i<36;i++){
      let height=(1-dry)*max(2,146-level),x=450+(165-77*dry)*sin(i*32.9+.1*s)+5*sin(t*3.1+i);
      let y=159-(height*.5)*(1+cos(i*3.8+s))+(2-dry)*sin(5*t+i);
      unit(x,y,3.5)
    }
    // Magnification cue
    c.strokeStyle='#f7ffff';c.lineWidth=2.7;c.beginPath();c.arc(450,151,24,0,tau);c.stroke();
    line([427,156,345,181,555,181,473,156],'#ffffff65',0,true);
    line([427,156,345,181],'#fff',2);line([473,156,555,181],'#fff',2);
    c.restore();
    capsule(15,12,212,47,'#f9ffff');
    txt(!cycle?'常に水中':t<7.5?'水中で分散':t<15?'加熱・蒸発':t<22.5?'加熱・乾燥':'再び水中へ',121,36,27);
    if(cycle){capsule(741,12,143,47,'#fff9ee');txt(round+' 周目',812,36,27)}

    // The same eight units are followed through all three cycles.
    const top=173, bottom=432;
    box(0,top,900,bottom-top,grad(top,255,'#effbfc','#c4e9f2'));
    c.globalAlpha=dry;box(0,top,900,bottom-top,grad(top,255,'#fff8ea','#f7e2bf'));c.globalAlpha=1;
    box(0,top,900,4,'#fff');
    for(let i=0;i<145;i++){
      let x=450+435*sin(i*987.1123)+7*cos(i+t),y=305+117*cos(i*11.29)+3*sin(i+t*2);
      disc(x,y,1.7+1.4*sin(i+5),'#4b958e25')
    }
    const endLength=startLength+3;
    const cut=ease(24.2,25.2,clock);
    const points=[],bonds=[];
    for(let i=0;i<8;i++){
      const order=i-startLength;
      const join=15.65+2.08*order;
      const prior=order<0, incoming=order>=0&&order<3, last=i===endLength-1;
      const split=last?ease(25,27.65,clock):0;
      const dock=prior?1:incoming?ease(join-.9,join+.45,clock)-split:0;
      const strength=prior?1:incoming?ease(join+.2,join+.82,clock)-(last?cut:0):0;
      const phase=s+3.17*i;
      const drift=sin(1.4*t+phase)+.47*cos(4.7*t+phase);
      // Unlinked particles move closer as the water evaporates.
      const x0=450+(i-3.5)*mix(108,93,dry)+(11-5*dry)*drift;
      const y0=305+(i%2===0?-1:1)*mix(64,38,dry)+15*sin(phase+.84*t)+5*cos(4.3*t+i);
      const dx=450+(i-3.5)*87+7*sin(t*.8+s);
      const dy=304+15*cos(i*2.9+t*.75+s)+4*sin(3*t+phase);
      // Move a pre-existing chain as a unit rather than stretching old bonds.
      const x=mix(x0,dx,dock);
      points.push([x,mix(y0,dy,dock)]);
      bonds.push(strength)
    }
    for(let i=1;i<8;i++){
      const a=points[i-1],b=points[i],q=bonds[i];
      if(q>0){
        c.save();c.globalAlpha=q;
        line([...a,...b],'#17636a',17);
        line([a[0],a[1]-3,b[0],b[1]-3],'#68b2b0',4);
        c.restore()
      }
      if((q>0 && q<1)||(i===endLength-1&&clock>=22.5&&clock<=25.25)){
        const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
        c.save();c.setLineDash([7,6]);c.lineWidth=3;c.strokeStyle='#b56a10';
        c.beginPath();c.arc(x,y,23,0,tau);c.stroke();c.restore()
      }
    }
    for(const [x,y] of points)unit(x,y,29);
    box(0,bottom,900,510-bottom,'#fbfefd');
    const caption=!cycle?'水中では、分子は分散したまま':clock<7.5?
      (round===1?'水の中を、小さな分子が動く':'前の周で残った鎖に注目しよう'):
      clock<15?'水が減ると、分子どうしが近づく':
      clock<22.5?'分子が次々につながり、鎖が伸びる':
      clock<25.2?'水が戻り、結合の一部が切れる':'短くなった鎖が水中に残る';
    txt(caption,450,469,32);
    c.restore()
  }
  window.lessons.poly={draw};
})();
