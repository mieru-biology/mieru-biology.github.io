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
    c.save();c.scale(1,.74);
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
    c.restore();
    capsule(15,12,212,47,'#f9ffff');
    txt(!cycle?'常に水中':t<7.5?'水中で分散':t<15?'加熱・蒸発':t<22.5?'加熱・乾燥':'再び水中へ',121,36,27);
    if(cycle){capsule(741,12,143,47,'#fff9ee');txt(round+' 周目',812,36,27)}

    // The magnified field shows whole residues. Follow ONE possible chain,
    // starting with a hydroxy acid and retaining the previous cycle's amides.
    box(0,132,900,183,grad(132,183,'#effbfc','#cbeaf0'));
    c.globalAlpha=dry;box(0,132,900,183,grad(132,183,'#fff9eb','#f6e6ca'));c.globalAlpha=1;
    box(0,132,900,4,'#fff');
    for(let i=0;i<78;i++){
      let x=450+435*sin(i*987.1123)+7*cos(i+t),y=227+79*cos(i*11.29)+3*sin(i+t*2);
      disc(x,y,1.7+1.4*sin(i+5),'#4b958e25')
    }
    const dock=(x,y,j,range=10)=>[x+range*(sin(1.4*t+s+j)+.45*sin(4.6*t+5*j)),y+.68*range*(cos(1.65*t+s+1.5*j)+.36*cos(6.2*t+2*j))];
    for(let i=0;i<10;i++){
      const side=i%2?1:-1, k=floor(i/2);
      const x=450+side*(409-45*(k%2)-dry*23);
      unit(...dock(x,159+33*k,i,10-4*dry),(i+k)%2===0,11)
    }
    const gap=min(110,518/(r+2)), center=450-(r+2)*gap*.5;
    const drift=1-ease(8,14,clock);
    const spots=Array.from({length:r+3},(_,i)=>[
      center+i*gap+5*sin(s+1.3*t)+1.8*cos(6*t+i)-(i<r?drift*min(83,center-140):0),
      226+(i%2?1:-1)*8+4*cos(1.4*t+s)+2*sin(5*t+3*i)
    ]);
    const lerp=(a,b,f)=>[mix(a[0],b[0],f),mix(a[1],b[1],f)];
    function bond(a,b,isAmide,alpha=1){
      c.save();c.globalAlpha=alpha;
      line([...a,...b],isAmide?amide:ester,13);
      line([a[0],a[1]-2,b[0],b[1]-2],isAmide?'#6fcaba':'#ffc364',3);
      c.restore()
    }
    // Net reactions, not elementary steps. The time schedule is shared by
    // both the particle animation and the expanded structural formula.
    const events=[
      {join:15,swap:16.8}, {join:18.2,swap:19.4}, {join:21.1,cut:25.2}
    ];
    const focus=clock<17.6?0:(clock<20.45||clock>=27?1:2);
    for(let i=1;i<r;i++)bond(spots[i-1],spots[i],true);
    const foreground=spots.slice(0,r).map((p,i)=>[...p,i>0,23]);
    for(let i=0;i<3;i++){
      const {join,swap,cut}=events[i],a=spots[r+i-1],b=spots[r+i];
      const approach=ease(join-(i?1:3.7),join,clock);
      const depart=swap?ease(swap-.36,swap+.37,clock):ease(cut+.15,cut+1.55,clock);
      const spread=[1,.75,.35][round-1];
      const free=dock(b[0]+(i-1)*54*drift*spread,164+drift*spread*[12,32,5][i],27+i,9);
      const lp=lerp(free,b,approach-depart);
      const g=dock(b[0]+(i===0?-79:53)*drift*spread,283-drift*spread*(i?5:24),38+i,8);
      const gp=lerp(g,b,swap?ease(swap-.46,swap+.27,clock):0);
      const orange=ease(join-.15,join+.16,clock)*(1-(swap?ease(swap-.25,swap,clock):ease(cut-.1,cut+.27,clock)));
      const green=swap?ease(swap,swap+.27,clock):0;
      if(i===focus&&clock>=11.3){
        let p=lerp(a,b,.5);
        c.save(); c.strokeStyle=green>.5?amide:'#b85c09';
        c.lineWidth=3;c.setLineDash([6,6]);
        c.beginPath();c.arc(...p,min(32,gap*.5-15),0,tau);c.stroke();c.restore()
      }
      if(orange)bond(a,lp,false,orange);
      if(green)bond(a,gp,true,green);
      foreground.push([...lp,false,21]);
      if(swap)foreground.push([...gp,true,22])
    }
    // Draw the molecules over their bonds, including at a moving exchange site.
    for(const particle of foreground)unit(...particle);

    // Condensed structural formulas. Carbonyl C is always under the double
    // bond. Ionization states, intermediates and individual proton transfers
    // are omitted; an ester–amide exchange releases lactic acid, not water.
    box(0,315,900,195,'#fcfefd');
    const teal='#006c65', sienna='#a44b18', acid='#b3442e', waterInk='#236da5';
    const y=430;
    function atom(label,x,col=ink,z=y){
      txt(label,x,z,34,'center',col)
    }
    function stick(x1,x2,color=ink,w=3.5){
      line([x1,y,x2,y],color,w)
    }
    function carbonyl(x,col=ink){
      atom('C',x,col);atom('O',x,col,y-52);
      for(let offset of [-4,4])line([x+offset,y-19,x+offset,y-33],col,3.4)
    }
    function alphaC(x,isGly,col=ink){
      atom(isGly?'CH₂':'CH',x,col);
      if(!isGly){
        // The vertical line meets the C in CH, not the H.
        line([x-12,y+18,x-12,y+33],col,3.5);
        atom('CH₃',x+8,col,y+51)
      }
    }
    if(clock<11.3){
      line([450,338,450,492],'#d4e7e4',2);
      for(let i=0;i<2;i++){
        const x=225+i*450,col=i?acid:teal;
        unit(x-76,343,!i,14);
        txt(i?'乳酸':'グリシン',x+13,344,27,'center',col);
        atom(i?'HO':'H₂N',x-142,col);stick(x-103,x-76);
        alphaC(x-40,!i);stick(x-3,x+39);
        carbonyl(x+58);stick(x+77,x+110);atom('OH',x+142,col)
      }
      c.restore();return
    }

    const e=events[focus],isExchange=e.swap&&clock>=e.swap;
    const remaining=clock>=27, hydro=e.cut&&clock>=22.5;
    const peptide=isExchange&&(r>1||focus>0);
    const formed=ease(e.join-.37,e.join+.28,clock);
    const cleaved=hydro?ease(e.cut-.18,e.cut+.57,clock):0;
    const linked=formed-cleaved;
    const accent=isExchange?teal:sienna;
    const caption=remaining?'グリシンどうしのペプチド結合が残る':
      hydro?(clock<e.cut?'水が加わると、エステル結合が切れやすい':'加水分解で末端の乳酸が離れる'):
      isExchange?(peptide?'グリシンどうしがペプチド結合でつながる':'グリシンが乳酸と入れ替わり、アミド結合ができる'):
      clock<14.6?'水が減り、分子が近づく':'エステル結合ができ、水が外れる';
    txt(caption,450,342,27,'center',accent);
    const first=r===1&&focus===0;
    const x=remaining?402:isExchange?333:294;
    if(!first){atom('…',x-254);stick(x-233,x-218)}
    atom(first?'HO':'NH',x-185,first?acid:teal);
    stick(x-154,x-133);
    alphaC(x-97,!first);stick(x-60,x-19);
    // Clear a space for the incoming group before drawing either bond;
    // this also keeps the formula readable while paused mid-reaction.
    const shift=ease(.18,.82,linked);
    const reactants=1-ease(0,.24,linked), product=ease(.76,1,linked);
    const incoming=x+mix(252,95,shift);
    if(reactants<1&&product<1){
      c.save();c.globalAlpha=(1-reactants)*(1-product);
      c.setLineDash([2,10]);stick(x+19,incoming-19,accent,4);c.restore()
    }
    if(product>0){
      c.save();c.globalAlpha=product;
      capsule(x-31,407,175,49,isExchange?'#cff3ea':'#ffebbc');
      stick(x+19,x+95-(isExchange?32:19),accent,8);
      c.restore()
    }
    carbonyl(x,linked>.5?accent:ink);
    if(reactants>0){
      c.save();c.globalAlpha=reactants;
      stick(x+19,x+57);atom('OH',x+89,waterInk);
      atom('+',x+154);
      atom('H',incoming-26,waterInk);
      c.restore()
    }
    atom(isExchange?'NH':'O',incoming,accent);
    stick(incoming+(isExchange?32:19),incoming+61);
    alphaC(incoming+97,!!isExchange);
    stick(incoming+134,incoming+171);
    if(remaining){
      carbonyl(incoming+190);stick(incoming+209,incoming+243);
      atom('OH',incoming+275)
    }else{
      atom('COOH',incoming+229);
      if(isExchange){
        atom('+',744);unit(788,429,false,17);txt('乳酸',846,430,27,'center',acid)
      }else if(reactants<1){
        // The blue H and OH account for a single H₂O, in both directions.
        const wx=mix(x+134,805,ease(.22,.85,linked));
        const wy=y-46*(ease(0,.24,linked)-ease(.83,1,linked));
        c.save();c.globalAlpha=1-reactants;
        capsule(wx-55,wy-23,111,49,'#e0f1fc');
        atom('H₂O',wx,waterInk,wy);
        c.globalAlpha=product;atom('+',721);c.restore()
      }
    }
    c.restore()
  }
  window.lessons.poly={draw};
})();
