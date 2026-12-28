// Illustrative wet–dry cycles. Each bead is one unit in the same pool.
// Only connectivity is shown. Chain lengths and timings are not fitted data.
(() => {
  const {sin, cos, PI, max, min, floor} = Math, tau=2*PI;
  const mix=(a,b,f)=>a+(b-a)*f, ease=(a,b,t)=>{let v=max(0,min(1,(t-a)/(b-a)));return v*v*(3-2*v)};
  const ink='#164b50';
  function drawWetDry(c,t,o,seed=0){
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
// Compare where units connect, then widen the field of view to show the chain.
function drawChains(c,t,o,seed){
  const peptide=o.example==='peptide',rna=o.example==='nucleotide', seq=o.seq;
  const ink='#164551',muted='#355d6a',link='#007467',night='#165d83',red='#b53736',amber='#934a07';
  const s=(seed%31)*.63, phase=min(3,floor(t/7.5));
  const at=(a,b)=>ease(a,b,t);
  const dock=at(8.6,10.7),join=at(10.3,11.15),detach=at(7.5,9.6);
  const scaleOut=at(14.5,16.3),long=at(22.5,24.8);
  c.save();c.lineCap='round';c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';
  const fade=(alpha,fn)=>{if(alpha<=0)return;c.save();c.globalAlpha*=alpha;fn();c.restore()};
  function tag(txt,x,y,sz=32,color=ink){
    c.font='bold '+sz+'px -apple-system,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
    c.fillStyle=color;c.fillText(txt,x,y)
  }
  function rule(a,b,x,y,col=muted,w=6){
    c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  function disc(x,y,r,col){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()
  }
  function box(x,y,w,h,r,fill,stroke,width=2){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function pearl(x,y,r,colors){
    const g=c.createRadialGradient(x-.36*r,y-.48*r,0,x-.14*r,y-.19*r,1.24*r);
    g.addColorStop(0,colors[0]);g.addColorStop(.54,colors[1]);g.addColorStop(1,colors[2]);
    disc(x,y+.1*r,r,'#0f586428');disc(x,y,r,g);c.strokeStyle=colors[2];c.lineWidth=r*.045;c.stroke()
  }
  const bg=c.createLinearGradient(0,0,0,435);
  bg.addColorStop(0,'#f1fcfe');bg.addColorStop(.55,'#dff6fa');bg.addColorStop(1,'#c9ebf3');
  c.fillStyle=bg;c.fillRect(0,0,900,510);
  for(let i=0;i<190;i++){
    const px=450+448*sin(i*412.3+s)+4*sin(t+i*4),py=214+216*cos(i*74.2+s)+3*cos(1.8*t+i);
    disc(px,py,1+(i%6)*.4,i%4?'#ffffff92':'#4899a12d')
  }
  function departing(x1,y1,x2,y2){
    const z=detach,water=at(9.25,9.95);
    fade(1-water,()=>{
      tag('OH',mix(x1,433,z),mix(y1,350,z),37,red);
      tag('H',mix(x2,479,z),mix(y2,350,z),37,red)
    });
    fade(water,()=>{
      const y=(peptide?323:364)+3*sin(t);
      c.translate(-(peptide?188:220)*at(9.25,11.15),0);
      box(386,y-33,128,66,33,'#f5fcff','#66afc3',2);
      tag('H₂O',450,y,38,night)
    })
  }
  function glycines(){
    const a=mix(276+5*sin(t+s),405,dock),b=mix(591+5*cos(t+s),495,dock),y=224;
    fade(1-at(7,8.2),()=>{
      box(a-32,y-116,146,218,22,'#fff1ddbd','#c88026');
      box(b-95,y-116,131,218,22,'#e0edffba','#5385ba');
      tag('カルボキシ基',a+14,359,30,amber);tag('アミノ基',b-9,359,30,night)
    });
    fade(join,()=>{
      box(a-33,113,b-a+67,145,24,'#f6fffb','#38a989',3);
      rule(a+20,y,mix(a+20,b-20,join),y,link,10);
      tag('ペプチド結合',450,388,32,link);
      rule(450,242,450,351,link,3)
    });
    tag('H₂N',a-206,y,40,night);rule(a-157,y,a-144,y);
    tag('CH₂',a-97,y,40);rule(a-51,y,a-23,y);
    tag('C',a,y,43);rule(a-6,y-30,a-6,y-53);rule(a+6,y-30,a+6,y-53);tag('O',a,y-83,40,red);
    tag('N',b,y,42,night);tag('H',b,y-83,38);rule(b,y-28,b,y-54);
    rule(b+23,y,b+47,y);tag('CH₂',b+94,y,40);rule(b+140,y,b+151,y);tag('COOH',b+217,y,38);
    fade(1-at(7.5,8.25),()=>{
      rule(a+18,y+17,a+43,y+47);rule(b-18,y+18,b-43,y+45)
    });
    departing(a+72,y+65,b-60,y+64)
  }
  // A ring symbol includes the ring oxygen. C1 faces right and C4 faces left.
  function hexagon(x,y,r,detail){
    c.save();c.translate(x,y);c.scale(r/100,r/100);
    const g=c.createLinearGradient(0,-65,0,72);g.addColorStop(0,'#fffceb');g.addColorStop(1,'#ffd384');
    c.beginPath();
    for(let [u,v] of [[100,0],[50,68],[-50,68],[-100,0],[-50,-68],[50,-68]])c.lineTo(u,v);
    c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#9b5d23';c.lineWidth=6;c.stroke();
    rule(-50,68,50,68,'#894719',10);
    disc(50,-68,23,'#fffdf0');tag('O',50,-67,37,red);
    if(detail){
      rule(-50,-68,-50,-99,amber,5);
      tag('CH₂OH',-50,-123,31,amber);
      tag('1',69,0,25,amber);tag('4',-69,0,25,amber)
    }
    c.restore()
  }
  function sugars(){
    const a=mix(300+4*cos(t+s),395,dock),b=mix(604+5*sin(t+s),505,dock),y=235;
    hexagon(a-100,y,100,true);hexagon(b+100,y,100,true);
    const ox=b-55,oy=y+50;
    rule(b,y,ox+19,oy-16,join>.3?link:muted,6);
    if(join>0){
      rule(a,y,mix(a,ox-18,join),mix(y,oy-16,join),link,7);
      fade(join,()=>{
        box(377,205,146,112,23,'#00a1700a','#028575',3);
        tag('グリコシド結合',450,388,32,link);rule(450,323,450,353,link,3)
      })
    }
    tag('O',ox,oy,40,join>.5?link:red);
    fade(1-at(7.5,8.25),()=>{rule(a,y,a+39,y+39);rule(ox-20,oy,ox-37,oy)});
    departing(a+65,y+59,ox-56,oy);
    fade(1-at(7,7.7),()=>tag('結合に関わる部分を表示',450,376,29,muted))
  }
  function pair(){
    const header=peptide?'グリシン ＋ グリシン':'グルコース ＋ グルコース';
    const product=peptide?'ジペプチド（グリシルグリシン）':'二糖（マルトース）';
    tag(t<10.7?header:product,450,51,36);
    if(peptide)glycines();else sugars()
  }
  const gly=['#aff7ec','#10a298','#00616d'],ala=['#c2ecff','#3c98cf','#12507e'];
  const isAla=i=>i>1&&[2,4,5,8,9,13,16].includes(i%17);
  function chain(){
    // At first the same pair becomes two units. Four more are attached individually.
    const n=peptide?40:28;
    const pts=[];
    for(let i=0;i<n;i++){
      // Smooth bends keep the terminal groups of adjacent units facing each other.
      const row=floor(i/10),col=i%10,dir=row%2?-1:1;
      const turn=col>7&&(i+2<n),theta=dir*(turn?(col-7)*PI/3:0);
      const bend=67,step=85;
      const xend=450+dir*step*(min(col,7)-3.5)+bend*sin(theta)+4*sin(t*.73+.61*i);
      const yend=110+row*2*bend+bend*(1-cos(theta))+8*sin(t*1.35+.76*i);
      const enter=i<2?1:i<6?at(15.45+(i-2)*1.52,17.05+(i-2)*1.52):at(24.75+(i-6)*3.2/(n-6),25.25+(i-6)*3.2/(n-6));
      const q=i<2?1:i<6?at(16.86+(i-2)*1.52,17.35+(i-2)*1.52):enter;
      const px=450+(row%2?-1:1)*(col-4.5)*77+4*sin(t*.73+.5*i);
      const py=116+row*83+8*sin(t*.81+.83*i)+1.8*cos(i*2+t);
      const x=mix(117+133*i+(1-enter)*(54+7*sin(t*2+i)),peptide?px:xend,long);
      const y=mix(214+10*sin(t*1.4+i*2)+(1-enter)*(i%2===0?-1:1)*(87+6*cos(t+i)),peptide?py:yend,long);
      const angle=(row===1?PI:0)+theta;
      pts.push({x,y,q,angle,alpha:i<2?1:i<6?at(15.35+(i-2)*1.52,16.1+(i-2)*1.52):enter})
    }
    for(let i=1;i<n;i++){
      const a=pts[i-1],b=pts[i];
      if(!b.q)continue;
      const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
      fade(b.q,()=>{
        if(peptide){
          rule(a.x,a.y,b.x,b.y,link,15-6*long);rule(a.x,a.y-2,b.x,b.y-2,'#90d0bd',4-2*long)
        }else{
          const r=48-19*long,aa=a.angle,ba=b.angle;
          const ux=a.x+r*cos(aa),uy=a.y+r*sin(aa),vx=b.x-r*cos(ba),vy=b.y-r*sin(ba);
          const tangent=Math.atan2(b.y-a.y,b.x-a.x);
          const sx=(ux+vx)/2-(.78-.27*long)*r*sin(tangent);
          const sy=(uy+vy)/2+(.78-.27*long)*r*cos(tangent);
          rule(ux,uy,sx,sy,link,6-2*long);rule(sx,sy,vx,vy,link,6-2*long);
          disc(sx,sy,17-9*long,'#f5fffa');tag('O',sx,sy,30-14*long,link)
        }
        if(b.q<1&&i<6){c.beginPath();c.arc(mx,my+(peptide?0:37),27,0,tau);c.strokeStyle=link;c.lineWidth=3;c.stroke()}
      })
    }
    pts.forEach(({x,y,angle,alpha},i)=>fade(alpha,()=>{
      if(peptide){
        const a=isAla(i);
        pearl(x,y,47-20*long,a?ala:gly);
        fade(1-long,()=>tag(a?'Ala':'Gly',x,y+2,34,'white'))
      }else{c.translate(x,y);c.rotate(angle);hexagon(0,0,48-19*long,false)}
    }));
    if(long<1)fade(1-long,()=>{
      tag(peptide?'アミノ酸がつながる':'グルコースがつながる',450,53,36);
      if(peptide){
        pearl(201,358,17,gly);tag('グリシン',296,358,29);
        pearl(525,358,17,ala);tag('アラニン',618,358,29)
      }else tag('環の間の O は、２つの糖をつなぐ酸素',450,354,30,muted)
    });
    fade(long,()=>tag(peptide?'ポリペプチド':'多糖（アミロース）',450,42,36))
  }
  const colors={
    A:['#8ce8ae','#31b984','#117750'],U:['#ffa39f','#eb6064','#b5344f'],
    G:['#ffe692','#ffbc38','#d6850d'],C:['#97d8ff','#439ee8','#2167a9']
  };
  function rnaUnit(x,y,r,key){
    c.save();c.translate(x,y);c.scale(r,r);
    rule(-65,-7,-40,-24);rule(-40,-24,-18,-24);rule(0,23,0,68);
    pearl(-65,-7,18,['#fff8d9','#ffcf69','#ac6915']);
    tag('P',-65,-6,20,amber);
    const g=c.createLinearGradient(0,-32,0,32);g.addColorStop(0,'#fff');g.addColorStop(1,'#89cddd');
    c.beginPath();for(let i=0;i<5;i++)c.lineTo(31*sin(i*tau/5),31*cos(i*tau/5));
    c.closePath();c.fillStyle=g;c.fill();c.strokeStyle=muted;c.lineWidth=4;c.stroke();
    const [a,b,d]=colors[key],v=c.createLinearGradient(0,48,0,117);
    v.addColorStop(0,a);v.addColorStop(.48,b);v.addColorStop(1,d);
    box(-39,54,78,68,17,v,d,3);tag(key,0,88,46,key==='G'?'#583402':'white');
    c.restore()
  }
  function nucleotides(){
    const shrink=at(14,16.3),sw=at(7.5,10.4);
    const r=mix(1.66,1,shrink);
    const p=[];
    for(let i=0;i<6;i++){
      const u=i<2?1:at(15.6+(i-2)*1.48,17.05+(i-2)*1.48);
      const q=i===0?0:i===1?join:at(16.95+(i-2)*1.48,17.44+(i-2)*1.48);
      const alpha=i<2?1:at(15.38+(i-2)*1.48,16.08+(i-2)*1.48);
      const bx=i===0?mix(287+5*sin(t*1.1),388,sw):mix(712+5*cos(t*1.15),604,sw);
      const x=mix(bx,153+130*i+(1-u)*43,shrink),y=mix(159+3*sin(t+i),208+6*sin(i+t)+(1-u)*49,shrink);
      p.push({x,y,q,alpha})
    }
    tag(t<7.5?'ヌクレオチドの構造':t<15?'糖とリン酸の間にできる結合':t<22.5?'３′末端にヌクレオチドが加わる':'ヌクレオチド鎖（RNA）',450,46,35);
    for(let i=1;i<6;i++){
      const {x,y,q}=p[i],a=p[i-1];
      if(q>0){
        const u=a.x+18*r,v=a.y-25*r;
        rule(u,v,mix(u,x-65*r,q),mix(v,y-7*r,q),link,8*r)
      }
    }
    p.forEach(({x,y,alpha},i)=>fade(alpha,()=>rnaUnit(x,y,r,seq[i])));
    fade(1-at(7,7.7),()=>{
      const x=p[0].x;
      tag('リン酸',x-132,247,32,amber);rule(x-119,192,x-126,214,amber,3);
      tag('糖',x+107,148,33,night);rule(x+54,149,x+79,149,night,3);
      tag('塩基',x+133,313,32,link);rule(x+76,311,x+93,311,link,3)
    });
    fade(join*(1-shrink),()=>{
      box(322,88,220,136,29,'#00746708',link,3);
      rule(484,224,484,365,link,3);
      tag('糖',p[0].x,p[0].y,30,night);
      tag('ホスホジエステル結合',450,396,31,link)
    });
    fade(shrink,()=>{
      tag('5′',48,132,34,night);
      if(p[5].q>0)fade(p[5].q,()=>tag('3′',852,132,34,night));

    });
    fade(long,()=>{
      box(53,153,797,102,47,'#0074670c',link,3);
      tag('糖とリン酸の骨格',450,110,29,link);
      tag('塩基配列　'+seq.split('').join(' '),450,384,30)
    })
  }
  if(rna)nucleotides();
  else{fade(1-scaleOut,pair);fade(scaleOut,chain)}
  c.fillStyle='#fbfefd';c.fillRect(0,432,900,78);
  const captions=peptide?['グリシン２分子の結合する部分に注目','水１分子が取れ、ペプチド結合ができる','アミノ酸が次々に加わり、鎖が伸びる','多数のアミノ酸がつながるとポリペプチドになる']:
    rna?['１組のリン酸・糖・塩基でヌクレオチドになる','一方の糖と、次のヌクレオチドのリン酸がつながる','糖とリン酸が交互に並んでいく','塩基の並び順が遺伝情報を表す']:
    ['グルコースの１位と４位の炭素に注目','２つの糖が酸素原子を介してつながる','同じ位置でグリコシド結合を繰り返す','アミロースはデンプンに含まれる多糖の一つ'];
  tag(captions[phase],450,471,31);
  c.restore()
}

function drawFatty(c,t,o,seed){
  const {sin,cos,PI,min,max}=Math;
  const mix=(a,b,k)=>a+(b-a)*k;
  function ease(a,b){const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
  const ink='#15434c',blue='#027676',brown='#935310', salt=((seed||0)%107)*.19;
  c.save();
  c.lineCap='round';c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';
  function text(s,x,y,size=30,col=ink){
    c.fillStyle=col;c.font='bold '+size+'px "Hiragino Sans","Noto Sans CJK JP",sans-serif';c.fillText(s,x,y)
  }
  function path(ps,width,col){
    c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.lineWidth=width;c.strokeStyle=col;c.stroke()
  }
  function circle(x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill()
  }
  function ball(x,y,r,type){
    const colors=[['#dce8ed','#5c7381','#293d4d','#1a3144'],['#fff2ed','#fb7972','#cb3538','#882937'],['#edffff','#4be2d7','#039698','#025064']][type];
    const g=c.createRadialGradient(x-r*.35,y-r*.5,.02*r,x-r*.15,y-r*.25,1.3*r);
    [0,.35,.72,1].forEach((p,i)=>g.addColorStop(p,colors[i]));
    circle(x+1,y+r*.18,r,'#14475d24');circle(x,y,r,g);
    c.lineWidth=.068*r;c.strokeStyle=colors[3];c.stroke()
  }
  function fatty(x,y,angle,len,r,flex){
    c.save();c.translate(x,y);c.rotate(angle);
    const a=[[0,0]];
    for(let i=1;i<=9;i++)a.push([len*i/9, (i%2?1:-1)*len*.045+flex*i/9]);
    const w=min(24,.17*len);
    path(a,w,'#bb7514');path(a,w*.75,'#ffbf35');
    c.translate(0,-w*.13);path(a,w*.27,'#ffe593');c.translate(0,w*.13);
    ball(0,0,r,2);c.restore()
  }
  const zoom=ease(14.35,16.5),halves=ease(7.5,8.45),symbol=ease(12.5,13.5);
  const bg=c.createLinearGradient(0,0,0,435);
  bg.addColorStop(0,'#f0fbfd');bg.addColorStop(.5,'#dcf6fa');bg.addColorStop(1,'#c8eaf3');
  c.fillStyle=bg;c.fillRect(0,0,900,510);
  c.save();c.globalAlpha=.55+.45*zoom;
  for(let i=0;i<220;i++){
    const x=450+449*sin(822.7*i+salt)+5*cos(t*1.2+2*i),y=214+219*cos(3.73*i)+5*sin(t+i);
    circle(x,y,1.4+(i%6)*.4,i%4?'#ffffffa0':'#368b9c38')
  }
  c.restore();
  if(t<16.5){
    c.save();c.globalAlpha=1-ease(14.35,15.4);
    if(t<7.5){
      text('脂肪酸の炭素骨格',450,54,35);
      text('炭素原子だけを表示',450,369,29,'#386877')
    }else{
      text('親水性の頭部',145,51,33,blue);text('疎水性の尾部',522,51,33,brown);
      text('−COOH',145,94,30,blue);text('炭化水素鎖',522,94,30,brown);
      text('デカン酸',216,363,31);text('HOOC',399,363,32,blue);text('− (CH₂)₈ − CH₃',590,363,32,brown);
      c.globalAlpha=(1-ease(14.35,15.4))*halves;
      for(const [x,w,fill,stroke] of [[45,179,'#16beba18','#129b9c'],[232,582,'#fff4cc99','#d28e31']]){
        c.beginPath();c.roundRect(x,126,w,194,30);c.fillStyle=fill;c.fill();
        c.lineWidth=2.5;c.strokeStyle=stroke;c.stroke()
      }
    }
    c.restore();
    if(symbol<1){
      c.save();c.globalAlpha=1-symbol;
      const atoms=[];
      for(let i=0;i<10;i++){
        const q=i<2?1:ease(.21+(i-2)*.78,1.4+(i-2)*.78);
        const x=178+i*66+(i?10:0)+14*(1-q)+2*sin(t+i*.6);
        const y=222+(i?i%2?-19:19:0)+(1-q)*((i%2?1:-1)*53+12*sin(t*3+i));
        atoms.push([x,y]);
        if(i&&q>.7){
          c.save();c.globalAlpha*=(q-.7)/.3;
          path([atoms[i-1],atoms[i]],12,'#476370');path([atoms[i-1],atoms[i]],5,'#96afba');c.restore()
        }
      }
      if(halves>0){
        c.save();c.globalAlpha*=halves;
        const [x,y]=atoms[0];
        for(const u of [-5,5])path([[x+u,y-u],[110+u,166-u]],5,'#476370');
        path([[x,y],[110,275]],10,'#476370');
        ball(110,166,25,1);text('O',110,168,26,'white');
        ball(110,275,25,1);text('O',110,277,26,'white');
        path([[84,275],[75,275]],5,'#476370');text('H',65,276,26);
        c.restore()
      }
      atoms.forEach(([x,y])=>{ball(x,y,25,0);text('C',x,y+2,26,'#fff')});
      c.restore()
    }
  }
  const layer=ease(20.4,23.7),labels=ease(22.5,23.4);
  if(layer>0){
    c.save();c.globalAlpha=layer;
    const band=c.createLinearGradient(0,142,0,302);
    band.addColorStop(0,'#f8e5af');band.addColorStop(.5,'#fff5d1');band.addColorStop(1,'#f8e5af');
    c.fillStyle=band;c.fillRect(-1,148,902,148);
    c.restore()
  }
  // The enlarged molecule becomes one of the molecules in the upper leaflet.
  if(symbol>0){
    const n=24;
    for(let i=0;i<n*2;i++){
      const focal=i===11,side=i<n?-1:1,j=i%n;
      const p=i*3.632+salt,offset=j-11.5;
      const align=ease(16.7+Math.abs(offset)*.18,19.4+Math.abs(offset)*.24+.55*sin(p));
      const join=ease(17.4+Math.abs(offset)*.19,19.9+Math.abs(offset)*.23);
      const r=mix(10.3,16.65,join),len=mix(40,69.5,join);
      const a=-side*PI/2+(1-align)*(1.8*sin(p*.41)+.56*cos(t*1.8+p))+.065*sin(p+3*t);
      const freeX=450+offset*37+4*sin(t*1.45+p)-cos(a)*20;
      const freeY=222+side*((j%2===0?59:145)+9*sin(t*1.6+p))-sin(a)*19;
      const x=mix(freeX,450+offset*37.5+sin(p+2*t),join);
      const y=mix(freeY,222+side*74+2.8*sin(t*1.3+offset*.4)+1.1*sin(p+3*t),join);
      const z=focal?zoom:1;
      c.save();c.globalAlpha=focal?symbol:ease(15.45,16.65);
      if(c.globalAlpha>0)fatty(mix(169,x,z),mix(223,y,z),a*z,mix(589,len,z),mix(47,r,z),z*3*sin(t*3.2+p));
      c.restore()
    }
  }
  if(labels>0){
    c.save();c.globalAlpha=labels;
    text('水',450,64,35,blue);text('水',450,383,35,blue);
    text('親水性の頭部',176,61,29,blue);path([[175,86],[175,102],[168,126]],3,blue);
    text('親水性の頭部',724,382,29,blue);path([[724,357],[724,342],[732,318]],3,blue);
    c.beginPath();c.roundRect(336,195,228,54,27);c.fillStyle='#fffdf3f5';c.fill();text('疎水性の尾部',450,222,29,brown);
    c.restore()
  }
  c.fillStyle='#fbfefd';c.fillRect(0,432,900,78);
  text(t<7.5?'炭素どうしが結合し、鎖が伸びる':t<15?'脂肪酸の頭部は水になじみ、尾部は水になじみにくい':t<22.5?'水中で脂肪酸が集まり、尾部が内側を向く':'脂肪酸が自己集合し、脂質二重層ができる',450,471,31);
  c.restore()
}

  window.lessons.poly={draw(c,t,o,seed=0){
    if(o.example==='cycle')return drawWetDry(c,t,o,seed);
    if(o.example==='fatty')return drawFatty(c,t,o,seed);
    drawChains(c,t,o,seed)
  }};
})();
