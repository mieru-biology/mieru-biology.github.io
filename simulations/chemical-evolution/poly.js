/* A schematic wet–dry cycle with lactic acid and glycine. The exchange shown
   here illustrates the proposed mechanism in doi:10.1002/anie.201503792.
   Cycle number changes the sample chain, not a fitted experimental yield. */
(() => {
  const {sin, cos, PI, max, min, floor} = Math, tau=2*PI;
  const mix=(a,b,f)=>a+(b-a)*f, ease=(a,b,t)=>{let v=max(0,min(1,(t-a)/(b-a)));return v*v*(3-2*v)};
  const ink='#164b50',amide='#00766f',ester='#d77919';
  function draw(c,t,o,seed=0){
    c.save();
    const cycle=!!o.cycle, round=cycle?min(3,max(1,floor(Number(o.round)||1))):1;
    const r=2*round-1;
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
    // Orange hydroxy acids and blue-green amino acids. Glyphs represent whole residues.
    function unit(x,y,gly,rad){
      const gr=c.createRadialGradient(x-rad*.37,y-rad*.43,0,x-rad*.16,y-rad*.21,rad*1.21);
      let cols=gly?['#ecffff','#70e9e5','#20bbb6','#068083','#035061']:['#fff5e0','#ffbb94','#f4825f','#d3543c','#9e3331'];
      [0,.27,.58,.84,1].forEach((s,i)=>gr.addColorStop(s,cols[i]));
      disc(x+.08*rad,y+.17*rad,rad*1.02,'#20534b21');disc(x,y,rad,gr);
      c.lineWidth=.055*rad;c.strokeStyle=cols[4];c.stroke();
    }
    const s=(seed%773)*.126;
    for(let i=0;i<36;i++){
      let height=(1-dry)*max(2,146-level),x=450+(165-77*dry)*sin(i*32.9+.1*s)+5*sin(t*3.1+i);
      let y=159-(height*.5)*(1+cos(i*3.8+s))+(2-dry)*sin(5*t+i);
      unit(x,y,i%3!==0,3.5)
    }
    // Magnification cue
    c.strokeStyle='#f7ffff';c.lineWidth=2.7;c.beginPath();c.arc(450,151,24,0,tau);c.stroke();
    line([427,156,345,181,555,181,473,156],'#ffffff65',0,true);
    line([427,156,345,181],'#fff',2);line([473,156,555,181],'#fff',2);
    capsule(14,12,184,43,'#f9ffff');
    txt(!cycle?'常に水中':t<7.5?'水中で分散':t<15?'加熱・蒸発':t<22.5?'高温・乾燥':'再び水中へ',106,34,23);
    if(cycle){capsule(753,12,131,43,'#fff9ee');txt(round+' 周目',818,34,23)}
    box(0,178,900,332,grad(178,332,'#effbfc','#d2f0f6'));
    c.globalAlpha=dry;box(0,178,900,332,grad(178,335,'#fff9eb','#f6e6ca'));c.globalAlpha=1;
    box(0,178,900,4,'#fff');
    for(let i=0;i<160;i++){
      let x=450+454*sin(i*987.1123)+7*cos(i+t), y=349+164*cos(i*11.29)+3*sin(i+t*2);
      disc(x,y,1.7+1.4*sin(i+5),'#4b958e25')
    }
    unit(32,211,true,13);txt('グリシン',55,212,22,'left');
    unit(186,211,false,13);txt('乳酸',209,212,22,'left');
    txt(!cycle?'水中で分散したまま':t<7.5?'水中の分子を拡大':t<15?'水が減り、分子が濃縮される':t<17?'エステル結合ができる':t<22.5?'アミノ酸が鎖に加わる':t<26?'水が戻り、鎖の一部が切れる':'切れずに残る結合もある',875,212,23,'right');
    const dock=(x,y,j,range=10)=>[x+range*(sin(1.4*t+s+j)+.45*sin(4.6*t+5*j)),y+range*(cos(1.65*t+s+1.5*j)+.36*cos(6.2*t+2*j))];
    // Background molecules move closer to the reacting chain when concentrated.
    for(let j=0;j<12;j++){
      let left=j<6, idx=j%6, x=left?43:857, y=264+floor(idx/2)*85;
      x+=(left?1:-1)*((idx%2)*80+dry*(32-(idx%2)*25));
      let p=dock(x,mix(y,345,.28*dry),j,12-6*dry);
      unit(...p,(idx+left)%3===0,14.5)
    }
    const gap=min(93,508/(r+2)),x0=450-(r+2)*gap*.5;
    const X=i=>x0+i*gap;
    const spots=Array.from({length:r+3},(_,i)=>[X(i)+6*sin(s+1.3*t)+1.8*cos(6*t+i),335+(i%2?1:-1)*14+7*cos(1.4*t+s)+2*sin(5*t+3*i)]);
    // A short illustrative chain is carried over on later cycles.
    const lerp=(a,b,f)=>[mix(a[0],b[0],f),mix(a[1],b[1],f)];
    const anchor=dock(237,326,47,22),shift=lerp([anchor[0]-x0,anchor[1]-335],[0,0],ease(6.6,14,clock));
    for(let i=0;i<r;i++){
      spots[i][0]+=shift[0];spots[i][1]+=shift[1]
    }
    function bond(a,b,isAmide,alpha=1){
      c.save();c.globalAlpha=alpha;
      line([...a,...b],isAmide?amide:ester,12);
      line([a[0],a[1]-2,b[0],b[1]-2],isAmide?'#6fcaba':'#ffc364',3);
      c.restore()
    }
    const a1=clock>=16.55,a2=clock>=18.88;
    for(let i=1;i<r;i++)bond(spots[i-1],spots[i],true);
    for(let i=0;i<r;i++)unit(...spots[i],i>0,24);
    for(let i=0;i<2;i++){
      let target=spots[r+i],join=i?17.4:15.15,swap=i?18.88:16.55;
      let la=dock(370+175*i,266,27+i,14),g=dock(360+169*i,411,38+i,18);
      let lp=lerp(la,target,ease(join-3.6,join,clock)-ease(swap-.42,swap+.56,clock));
      let gp=lerp(g,target,ease(swap-1.3,swap+.49,clock));
      if(clock>=join&&clock<swap)bond(spots[r+i-1],lp,false,1-ease(swap-.46,swap,clock));
      if(clock>=swap)bond(spots[r+i-1],gp,true,ease(swap,swap+.43,clock));
      unit(...lp,false,22);unit(...gp,true,24)
    }
    const tail=spots[r+2],free=dock(699,277,52,12);
    let lp=lerp(free,tail,ease(19.3,20.7,clock)-ease(24.7,26.8,clock));
    if(clock>=20.4&&clock<=25.1)bond(spots[r+1],lp,false,ease(20.4,20.7,clock)-ease(24.65,25.1,clock));
    unit(...lp,false,22);
    let label=clock>=15.1&&clock<16.55?'エステル結合':clock>=16.55&&clock<18.88?'アミド結合':clock>=18.88?'ペプチド結合':'';
    if(label){
      let idx=a2?r+1:r;
      let p=lerp(spots[idx-1],spots[idx],.5),col=a1?amide:'#ac5611';
      line([p[0],p[1]+7,p[0],402,440,444],col,2.4);disc(...p,4,col);
      capsule(328,438,224,47,'#fff');txt(label,440,462,24,'center',col);
      if(clock>20.75&&clock<26.6){
        let q=lerp(spots[r+1],lp,.5);
        line([...q,q[0]+20,395,702,421],'#ae5e12',2.4);
        capsule(604,413,220,46,'#fff');txt(clock<24.8?'エステル結合':'加水分解',714,437,23,'center','#a7550d')
      }
    }
    c.restore();
  }
  window.lessons.poly={draw};
})();
