(() => {
  'use strict';
  function draw(c,t,o,seed=1){
    c.save();
    const {PI,sin,cos,max,min,abs,floor}=Math,TAU=PI*2;
    const ink='#144655',steel='#467a8d',white='#ffffff',classic=o.gas==='classic';
    const hot=o.heat,energy=o.spark&&t>=7.5,water=hot&&t>=15,full=hot&&energy&&classic;
    const frame=min(3,floor(t/7.5)),phase=(Number(seed)||1)%357;
    const frac=x=>x-floor(x),clamp=x=>min(1,max(0,x));
    function grad(x,y,X,Y,...colors){
      let g=c.createLinearGradient(x,y,X,Y);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    }
    function drawPath(d,fill,stroke,w=1){
      let p=typeof d==='string'?new Path2D(d):d;
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
    }
    function circle(x,y,r,f,b,w){let p=new Path2D();p.arc(x,y,r,0,TAU);drawPath(p,f,b,w)}
    function rect(x,y,w,h,r,f,b,l){let p=new Path2D();p.roundRect(x,y,w,h,r);drawPath(p,f,b,l)}
    function text(s,x,y,z=23,color=ink,weight=700){
      c.font=weight+' '+z+'px "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y)
    }
    function arrow(x1,y1,x2,y2,color,size=11,w=4){
      const d=Math.hypot(x2-x1,y2-y1);
      if(d<2)return;
      c.save();c.translate(x1,y1);c.rotate(Math.atan2(y2-y1,x2-x1));
      let a=min(d*.45,size);
      const p=new Path2D();
      p.moveTo(0,0);p.lineTo(d,0);p.lineTo(d-a,-.68*a);
      p.moveTo(d,0);p.lineTo(d-a,.68*a);
      drawPath(p,null,'#ffffffdb',w+3);drawPath(p,null,color,w);c.restore()
    }
    function glow(x,y,r,color){
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');circle(x,y,r,g)
    }
    c.lineCap='round';c.lineJoin='round';
    const atomColor={C:['#8b9cae','#42536a','#1c2d40'],O:['#ffb9a8','#f3594b','#ac2828'],H:['#ffffff','#f5fcff','#9bbdcb'],N:['#96d0ff','#447eee','#29439d'],X:['#fffeb3','#f9ba38','#c17b13']};
    function atom(x,y,r,element){
      const [top,mid,low]=atomColor[element];
      let g=c.createRadialGradient(x-.36*r,y-.44*r,0,x-.16*r,y-.2*r,r*1.25);
      g.addColorStop(0,white);g.addColorStop(.24,top);g.addColorStop(.6,mid);g.addColorStop(1,low);
      circle(x+.8,y+1.8,r,'#21435b20');circle(x,y,r,g,low,r*.05+.4)
    }
    const molecules={
      H2O:[[-13,10,'H'],[13,10,'H'],[0,0,'O']],
      H2:[[-6,0,'H'],[6,0,'H']],
      CH4:[[-11,-10,'H'],[15,-6,'H'],[-12,11,'H'],[0,0,'C'],[7,12,'H']],
      NH3:[[-15,4,'H'],[14,4,'H'],[0,-4,'N'],[-2,10,'H']],
      CO2:[[-17,0,'O'],[17,0,'O'],[0,0,'C']],
      N2:[[-8,0,'N'],[8,0,'N']]
    };
    function molecule(kind,x,y,s,a){
      c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
      for(let [u,v,k] of molecules[kind])atom(u,v,k==='H'?7.8:10.6,k);
      c.restore()
    }
    const gas=classic?['CH4','NH3','H2','H2O']:['CO2','N2','H2O'];
    function formula(s,x,y){
      const width=letter=>/[0-9]/.test(letter)?12:19;
      let start=x-[...s].reduce((v,k)=>v+width(k),0)/2;
      for(let letter of s){
        let w=width(letter),sub=w===12;
        text(letter,start+w/2,y+(sub?6:0),sub?17:24);
        start+=w;
      }
    }
    const glass='#ffffffa8';
    function pipe(d,w=27){
      drawPath(d,null,steel,w+4);drawPath(d,null,'#b4dfed',w);
      drawPath(d,null,'#def8fd',w-6);drawPath(d,null,glass,w-13)
    }
    function flask(x,y,r,waterFlask){
      let g=c.createRadialGradient(x-r*.3,y-r*.47,r*.08,x,y,r);
      g.addColorStop(0,'#fff');g.addColorStop(.67,'#e1f6fc');g.addColorStop(.9,'#c5ebf7');g.addColorStop(1,'#9ccadb');
      circle(x,y,r,g,steel,2.8);
      c.save();c.beginPath();c.arc(x,y,r-2,0,TAU);c.clip();
      if(waterFlask){
        const surface=y-4+3*sin(t*3)*(hot?1:0);
        const a=hot?4:1;
        let liquid='M'+(x-r)+' '+surface+' q40 '+(a*2)+' '+r+' 0 t'+r+' 0 v95h-170z';
        drawPath(liquid,grad(0,surface,0,y+r,'#72d6f0','#41b9dc','#1394c5'),'#228bad',2);
        if(hot)for(let i=0;i<29;i++){
          let f=frac(t*(.4+.06*(i%7))+i*.388+phase*.629);
          circle(x+sin(130*i)*(21+36*f)+3*sin(i+6*t),y+70-72*f,1.7+4.5*f,'#c7f4ff55','#d2f5ff',1.2);
        }
        if(hot)for(let j=0;j<5;j++){
          let f=frac(t*.5+j*.2);
          molecule('H2O',x+(1-f)*sin(5*j+t)*31,y-12-f*71,.47,f*5+j)
        }
        text('水',x,y+33,25,'#075878',750);
      }else{
        for(let i=0;i<15;i++){
          let angle=TAU*i/15+.13*sin(i+2*t),r0=70+10*sin(i*5.7+2*t+phase);
          let X=x+r0*cos(angle),Y=y+r0*sin(angle);
          molecule(gas[i%gas.length],X,Y,.6+.06*cos(i),i+sin(t*2+i))
        }
      }
      c.restore();
      const p=new Path2D();p.arc(x,y,r*.915,3.44,4.08);
      drawPath(p,null,'#ffffffdc',r*.066);
      const q=new Path2D();q.arc(x,y,r*.925,.17,.91);
      drawPath(q,null,'#ffffffe5',r*.036)
    }
    function spark(x1,y1,x2,y2,scale){
      let parts=14,now=floor(t*11)+phase;
      c.save();glow((x1+x2)/2,y1,74*scale,'#8866ff87');
      let d='M'+x1+' '+y1;
      for(let j=1;j<parts;j++){
        let x=x1+(x2-x1)*j/parts,y=y1+(y2-y1)*j/parts;
        d+=' L'+(x+2*sin(now+23*j))+' '+(y+scale*11*sin(j*23+now*.87))
      }
      d+='L'+x2+' '+y2;
      for(let [w,color] of [[14,'#9f74ff55'],[7,'#7353d2'],[3.3,white]])drawPath(d,null,color,w*scale);
      c.restore()
    }
    function drop(x,y,r){
      c.save();c.translate(x,y);c.scale(r/10,r/10);
      drawPath('M0 -16Q3 -10 8 -3C17 14 -17 14 -8 -3Q-3 -10 0 -16Z',grad(-9,0,9,0,'#e9fbff','#68d2f2','#279bc6'),'#268fb9',1.4);
      circle(-3,0,2.7,white);c.restore()
    }
    // The apparatus is a cutaway, with the return line and water trap in front.
    rect(0,0,900,510,0,grad(0,0,700,510,'#ccebf7','#eafaff','#d5ecf4'));
    glow(175,200,375,'#ffffffa1');
    const upper='M134 291V135Q134 106 163 106H234';
    const right='M382 145H442Q469 145 469 172V424Q469 452 441 452H380Q350 452 350 424V365Q350 345 330 345H173';
    pipe(upper,34);pipe(right);
    // Cooling jacket.
    pipe('M494 207L534 184',14+3);
    pipe('M492 324L534 347',17);
    rect(431,177,76,177,17,grad(431,0,507,0,'#76c2da','#d1f5ff','#67c7eb','#86dcfa','#b4edff','#54adcc'),steel,2.6);
    rect(439,182,6,166,3,glass);
    // Cooling water is a separate stream, outside the central tube.
    c.save();c.beginPath();c.rect(450,175,38,182);c.clip();
    pipe('M469 157V374',27);c.restore();
    const coolant='#0669a2',flow='#087560';
    for(let x of [443,495]){
      for(let j=0;j<4;j++){
        const f=frac(t*.32+j*.25);
        circle(x,335-139*f,3,'#efffffbb','#58b6db',1)
      }
      arrow(x,282,x,246,coolant,8,3.5)
    }
    arrow(508,199,536,183,coolant,9,4);
    arrow(536,348,508,333,coolant,9,4);
    text('出口',518,150,23,coolant);
    text('入口',518,383,23,coolant);
    // Return channel and condensate.
    if(water){
      let f=clamp((t-15.7)/4.5),h=463-116*f;
      c.save();c.beginPath();c.rect(331,h,179,500-h);c.clip();
      drawPath(right,null,full?'#f5cd74':'#5bcbed',21);
      drawPath(right,null,'#ffffff78',6);c.restore();
      for(let j=0;j<3;j++){
        let u=frac(t*.92+j/3);
        const dy=211+u*(h-215);
        drop(469,dy,3.2+u*5);
        if(full&&j!==1)atom(469,dy,2.8,'X')
      }
      if(full&&t>16.6)for(let j=0;j<min(8,floor((t-15)*.78));j++){
        atom(367+11*j+3*sin(2*t+j),451+4*sin(3*t+j*4),4.4,'X')
      }
      if(f>=1){
        const elapsed=t-20.2;
        c.save();c.beginPath();c.rect(340-144*clamp(elapsed),320,185,50);c.clip();
        drawPath('M350 360Q350 345 330 345H200',null,full?'#f5cd74':'#5bcbed',16);
        c.restore();
        for(let j=0;j<4;j++){
          const u=elapsed*.34-j/4;
          if(u>=0)molecule('H2O',340-138*frac(u),345+2*sin(2*t+j),.41,t+j)
        }
      }
    }
    if(hot)for(let j=0;j<6;j++){
      let a=frac(t*.46+j/6)*251;
      let x=134,y=284-a;
      if(a>149&&a<=195){let u=(a-149)/46*PI/2;x=163-29*cos(u);y=135-29*sin(u)}
      if(a>195){x=163+a-195;y=106}
      molecule('H2O',x+3*sin(t*4+j),y,.55,t*2+j)
    }
    flask(134,341,80,true);flask(293,136,103,false);
    // Open glass seams at the necks.
    drawPath('M118 273V254H150V273',glass);
    drawPath('M190 92H205V120H190 M385 134H406V156H385 M206 334H224V356H206',glass);
    if(hot){
      // Follow the elbow into the central tube before condensation.
      for(let j=0;j<2;j++){
        const travel=frac(t*1.38+j*.5)*120;
        const a=clamp((travel-42)/(27*PI/2))*PI/2;
        const x=400+min(42,travel)+27*sin(a);
        const y=172-27*cos(a)+max(0,travel-42-27*PI/2);
        molecule('H2O',x,y,.51,t*2+j);
        if(full&&j===0)atom(x+7*cos(a),y+7*sin(a),3.5,'X')
      }
    }
    drawPath('M118 261V272M150 261V272',null,'#b7e4ef',2);
    for(let x of [247,339]){
      let s=x<293?1:-1,X=x+8*s;
      rect(x-14,17,28,47,6,grad(x-14,0,x+14,0,'#244356','#708699','#203d4f'),ink,1.2);
      for(let i=0;i<3;i++)rect(x-15,22+i*9,30,3,1,'#a0b2bd');
      let rod='M'+x+' 62V112Q'+x+' 130 '+X+' 130H'+(x+s*13);
      drawPath(rod,null,'#2b4055',12);drawPath(rod,null,'#b0bcc5',6);
      circle(x+s*14,130,7,energy?'#fffab6':'#abbcc9','#354a5d',1.8)
    }
    if(energy)spark(262,130,324,130,1);
    if(energy)for(let k of [262,324])glow(k,130,18,'#fff9b2ed');
    // Heat source.
    if(hot){
      glow(134,443,54,'#f9bd5d9f');
      for(let j=0;j<5;j++){
        let x=108+13*j,y=427+6*sin(t*11+j*6);
        drawPath('M'+x+' '+y+'q-16 31 0 37q16 -5 0 -37Z',grad(0,423,0,464,'#ffd247','#ff902e','#3998da'));
      }
    }
    rect(94,463,80,13,5,grad(94,0,174,0,'#607e8c','#c0d6db','#71919e'),steel,2);
    rect(85,476,98,10,4,'#557686');
    // Labels stay in the gaps between components.
    text(o.spark?'火花放電':'放電なし',91,43,23,energy?'#624591':ink);
    drawPath('M149 44H179L243 126',null,'#688797',1.7);
    if(hot){
      text('水蒸気',56,184);
      arrow(177,227,177,162,flow);
      arrow(403,113,450,113,flow);
      if(water)arrow(409,183,409,231,flow);
      if(t>=20.2)arrow(316,311,316-77*clamp(t-20.2),311,flow)
    }
    text(hot?'加熱':'加熱なし',hot?46:48,456,hot?23:20,hot?'#a95716':ink);
    text('冷却水',365,271,24,coolant);
    drawPath('M407 271H433',null,coolant,2);
    text(water&&t>15.7?'回収液':'回収部',271,417);
    drawPath('M309 418L340 447H359',null,steel,1.7);
    // Molecular magnification.
    rect(555,22,324,466,22,'#ffffffda','#a9d0da',2);
    const cx=717;
    const heads=['装置内の気体','火花放電と分子','水蒸気の凝縮','回収液の分析'];
    text((frame===3&&!full||frame===2&&!hot)?'比較する条件':heads[frame],cx,62,26);
    drawPath('M580 92H854',null,'#cee3e9',2);
    function lines(list,y){
      list.forEach((v,j)=>text(v,cx,y+34*j,22,'#305460',500))
    }
    function gasGrid(){
      gas.forEach((k,i)=>{
        let x=gas.length===3&&i===2?cx:648+138*(i%2),y=153+128*floor(i/2);
        molecule(k,x,y,1.74,.38*sin(t*1.7+i));
        formula(k,x,y+53)
      })
    }
    // Miller (1953), Fig. 2. Show two selected spots only. These normalized
    // positions preserve the two solvent directions; intensity is illustrative.
    function chromatogram(){
      const elapsed=t-22.5, v=clamp(elapsed/.58), h=clamp((elapsed-.58)/.64);
      const stain=clamp((elapsed-1.22)/.45);
      const x=601, y=167, w=235, height=181;
      text('ろ紙で２方向に分離',cx,120,25);
      rect(578,145,278,222,5,grad(580,149,860,365,'#fffdf5','#fcf4dd'),'#d8caa8',2);
      c.save(); c.globalAlpha=.32;
      for(let j=0;j<100;j++)circle(588+frac(j*.1473)*258,153+frac(j*.3761)*206,.9,'#c0a774');
      c.restore();
      if(h<1){
        // Successive solvent fronts, followed by development of the color.
        if(v<1){
          rect(x,y,w,v*height,0,'#bee2ed45');
          drawPath('M601 '+(y+height*v)+'h235',null,'#82bdd2',2.5)
        }else{
          rect(x,y,h*w,height,0,'#bee2ed45');
          drawPath('M'+(x+h*w)+' 167v181',null,'#82bdd2',2.5)
        }
      }
      arrow(x,y+10,x,y+10+(height-16)*v,'#527b89',10,3.5);
      arrow(x+10,y,x+10+(w-16)*h,y,'#527b89',10,3.5);
      circle(x,y,4.5,'#527b89');
      function spot(u,v,r,a){
        c.save();c.translate(x+w*u,y+height*v);c.rotate(a);c.scale(1.25,.87);
        let g=c.createRadialGradient(0,0,1,0,0,r);
        g.addColorStop(0,'#4e337d');g.addColorStop(.58,'#6f4399df');g.addColorStop(1,'#79448400');
        c.globalAlpha=stain;circle(0,0,r,g);
        c.restore()
      }
      spot(.31,.28,24,0);spot(.55,.52,21,.4);
      c.save();c.globalAlpha=clamp((elapsed-1.57)/.38);
      const purple='#573175';
      text('グリシン',760,214,24,purple);
      drawPath('M730 286V300',null,purple,2);
      text('α-アラニン',730,322,24,purple);
      c.restore();
      text('模式図（２種を抜粋）',cx,392,21,'#526c74',500);
      text(elapsed<1.22?'溶媒を順にしみ込ませる':elapsed<2.25?'ニンヒドリンで発色':'標準試料と位置が一致',cx,445,24,'#13775d')
    }
    function amino(y,ala){
      c.save();c.translate(cx,y+sin(t*1.7)*2);
      const atoms=[[-71,3,'N'],[-101,-14,'H'],[-90,32,'H'],[-29,-14,'C'],[-32,-46,'H'],[18,6,'C'],[56,-21,'O'],[64,25,'O'],[99,10,'H'],[-28,22,ala?'C':'H']];
      if(ala)atoms.push([-54,43,'H'],[0,40,'H'],[-25,57,'H']);
      for(let [a,b] of [[0,1],[0,2],[0,3],[3,4],[3,5],[5,6],[5,7],[7,8],[3,9],[9,10],[9,11],[9,12]]){
        if(!atoms[b])continue;
        let [x,y]=atoms[a],[u,v]=atoms[b],p='M'+x+' '+y+'L'+u+' '+v;
        drawPath(p,null,'#71929e',b===6?10:5.8);
        if(b===6)drawPath(p,null,'#f4fbfc',3);
      }
      for(let [x,y,k] of atoms)atom(x,y,k==='H'?10:15,k);
      c.restore()
    }
    if(frame===0){
      gasGrid();
      lines(hot?['水を熱すると、水蒸気が','上の容器に移動する。']:['加熱を止めると、','水の循環が弱まる。'],405)
    }else if(frame===1){
      for(let j=0;j<9;j++){
        let a=j*TAU/9+sin(t*1.4+j)*.09;
        molecule(gas[j%gas.length],cx+sin(a)*106,229+cos(a)*102,1.2,t+j)
      }
      if(energy){
        spark(662,226,772,226,1.4);
        // A bond in a gas molecule can break upon discharge.
        const u=frac((t-7.5)*.44), gap=7+41*clamp(3*u-1);
        c.save();c.globalAlpha=clamp(10*u)*clamp(7*(1-u));
        for(let side of [-1,1])atom(cx+side*gap,174+clamp(3*u)*40+clamp(3*u-1)*58,9,classic?'H':'N');
        c.restore();
      }
      lines(energy?['放電のエネルギーで','分子の結合が切れ、','新たな結合ができる。']:['放電によるエネルギーが','供給されない。'],374)
    }else if(frame===2&&water){
      for(let j=0;j<7;j++){
        let f=frac(.61*t+.32*j);
        molecule('H2O',cx+sin(j*5+t)*105*(1-f),124+107*f,1.15-.44*f,j+2*t)
      }
      drop(cx,274,75);
      for(let j=0;j<5;j++){
        let a=j*TAU/5+t*.26;
        molecule('H2O',cx+sin(a)*44,270+cos(a)*42,.79,a)
      }
      if(energy&&classic)for(let i=0;i<3;i++)atom(cx+23*sin(2*i+t),267+20*cos(2*i+t),8,'X');
      lines(energy&&classic?['冷えて水になり、','反応で生じた物質の','一部が溶け込む。']:['水蒸気が冷やされ、','液体の水に戻る。'],371)
    }else if(frame===3&&full&&t<26.5){
      chromatogram()
    }else if(frame===3&&full){
      amino(157,false);text('グリシン',cx,225);
      amino(307,true);text('α-アラニン',cx,397);
      text('アミノ酸を検出',cx,452,24,'#13775d',700)
    }else{
      gasGrid();
      lines(!hot?['加熱を止めたため、','このモデルでは','水の循環が進まない。']:!energy?['放電していないため、','放電による生成物は','示していない。']:['気体が変わると、','生成物の種類や量も','変わりうる。'],377)
    }
    c.restore()
  }
  window.lessons.miller={draw};
})();
