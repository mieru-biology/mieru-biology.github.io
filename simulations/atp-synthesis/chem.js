// Follow the same β1 as the rotor. Connectivity follows RCSB ligand ATP.
// This net reaction diagram omits charges, stereochemistry and proton transfers.
(() => {
  'use strict';
  const cap = v => Math.min(1,Math.max(0,v));
  const ease = v => {v=cap(v);return v*v*(3-2*v)};
  const font='system-ui,-apple-system,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
  window.drawATPChem = (c,w,h,s) => {
    if(w<1||h<1)return;
    const phase=s.beta(0), t=s.phase, release=!phase && s.atp>0 && t<.8;
    const product=phase===2||release;
    const small=w<448, fs=w<520?12:14;
    const teal='#17745e', blue='#246881', green='#007551', ink='#284c43', bond='#536f68';
    // On phones the 5′–O link turns down so the phosphates have a full row.
    const u=small?Math.min(24,w/11.5):Math.min(31,w/22);
    const d=Math.min(small?47:65,(w-(small?54:7.96*u+50))/8);
    const x=small?(w-8*d)/2:(w+7.96*u-8*d)/2-3;
    const y=small?h-107:h*.505;
    const v=Math.min(small?37:43,Math.max(28,.98*d)), r=Math.min(14,.321*d);
    const progress=release?ease(t/.80):0;
    const approach=phase===1 ? .46+.54*ease(t/.55) : phase===2?1:
      .46*ease(s.atp?(t-.8)/.2:t);
    // All four oxygens on Pi remain visible through L. As T begins,
    // shorten the newly formed bond and separate the water symbol.
    const react=phase===1?ease((t-.60)/.40):0;
    const join=phase===2?ease(t/.18):1;
    const fade=release?1-ease((t-.43)/.37):!phase&&s.atp?ease((t-.8)/.20):1;
    const pg=x+(product?5+.77*(1-join):7-.57*approach-.66*react)*d;
    const start=small?x-15:x-7.69*u, end=x+4*d, edge=x+8*d+r;
    const shift=(small?8:13)*progress + (product?0:(1-approach)*6);
    const opacity=(.19+.81*fade)*(s.substrate?1:.63);
    function text(str,X,Y,size,color,weight=650,max=w-12) {
      c.fillStyle=color;c.font=weight+' '+size+'px '+font;
      c.textBaseline='middle';c.textAlign='center';c.fillText(str,X,Y,max);
    }
    function line(a,b,color=bond,width=1.9){
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();
      c.moveTo(...a);c.lineTo(...b);c.stroke();
    }
    function disc(X,Y,R,fill,stroke,width=1){
      c.beginPath();c.arc(X,Y,R,0,2*Math.PI);c.fillStyle=fill;c.fill();
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
    }
    function atom(X,Y,symbol,highlight=false,sz=r){
      const isP=symbol==='P', isH=symbol==='H', R=sz*(isP?1.09:1);
      const g=c.createRadialGradient(X-R*.3,Y-R*.38,0,X,Y,R);
      g.addColorStop(0,'#fffef9');
      g.addColorStop(1,isP?'#ffd379':isH?'#daeffa':'#ffd2c6');
      disc(X,Y,R,g,highlight?green:isP?'#c98929':isH?'#86b4cf':'#d98375',highlight?2.4:1.1);
      text(symbol,X,Y+.15,Math.min(isH?12:16,Math.max(10,R*1.24)),isP?'#774308':isH?blue:'#913c34',730);
    }
    function phosphate(px,terminal=false){
      const b=Math.min(2.3,d*.065);
      for(const off of [-b,b])line([px+off,y-v],[px+off,y],bond,1.55);
      line([px,y],[px,y+v]);
      atom(px,y-v,'O');atom(px,y+v,'O');atom(px,y,'P',terminal&&product);
    }
    // Ring heteroatoms are explicit. Unlabelled vertices are carbons.
    function adenosine(){
      const pt=(a,b)=>[x+a*u,y+b*u];
      const C5=small?[x+.48*u,y-53]:pt(-1.51,-.51);
      const sugar=small?
        [[2.65,-.80],[2.3,-1.82],[1.22,-1.82],[.87,-.8],[1.76,-.17]].map(([a,b])=>[x+(a+1.02)*u,y-65+b*u]):
        [[-3.95,.16],[-3.61,1.18],[-2.53,1.18],[-2.18,.16],[-3.07,-.47]].map(([a,b])=>pt(a-.39,b));
      const [C1,C2,C3,C4,O4]=sugar;
      const N9=[C1[0]+(small?1:-1)*1.09*u,C1[1]-.28*u];
      const purine=(a,b)=>[N9[0]+(small?-1:1)*(a-1.817)*u,N9[1]+(b-.809)*u];
      const hex=[[0,-1],[.866,-.5],[.866,.5],[0,1],[-.866,.5],[-.866,-.5]].map(q=>purine(...q));
      const pent=[hex[1],purine(1.817,-.809),purine(2.405,0),N9,hex[2]];
      const size=Math.max(11,Math.min(15,u*.54));
      function group(p,name,col){
        c.font='700 '+size+'px '+font;
        const width=c.measureText(name).width;
        const dx=(width-c.measureText(name[0]).width)/2;
        if(name==='NH₂'||name==='OH')p=[p[0]+dx,p[1]];
        if(name==='H₂C')p=[p[0]-(width-c.measureText('C').width)/2,p[1]];
        c.fillStyle='#fbfefd';c.fillRect(p[0]-width/2-1.3,p[1]-size*.48,width+2.6,size);
        text(name,...p,size,col,700);
      }
      function ring(nodes,col,fill,doubles){
        c.fillStyle=fill;c.strokeStyle=col;c.lineWidth=1.8;c.beginPath();
        nodes.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));
        c.closePath();c.fill();c.stroke();
        const center=[0,1].map(i=>nodes.reduce((total,p)=>total+p[i],0)/nodes.length);
        const inset=p=>p.map((v,i)=>.77*v+.23*center[i]);
        for(const i of doubles)line(inset(nodes[i]),inset(nodes[(i+1)%nodes.length]),col,1.45);
      }
      line([x,y],C5);line(C5,C4);line(C1,N9);
      ring(sugar,teal,'#d9f3e7',[]);
      ring(hex,blue,'#deeff8',[1,3,5]);ring(pent,blue,'#deeff8',[1]);
      const amino=purine(0,-1.98);
      line(hex[0],amino,blue);group(amino,'NH₂',blue);
      for(const p of [hex[3],hex[5],pent[1],N9])group(p,'N',blue);
      group(O4,'O',teal);group(C5,small?'H₂C':'CH₂',teal);
      for(const p of [C2,C3]){
        const oh=[p[0]+(p[0]<O4[0]?-.23:.23)*u,p[1]+(small?-1:1)*.85*u];
        line(p,oh,teal);group(oh,'OH',teal);
      }
      const titleY=small?56:h-63;
      text('アデニン',purine(.54,0)[0],titleY,fs,blue,700);
      text('リボース',O4[0],titleY,fs,teal,700);
    }
    function bracket(a,b,str,color,scale=1){
      const by=h-39;
      c.strokeStyle=color;c.lineWidth=1.5;
      c.beginPath();c.moveTo(a,by-5);c.lineTo(a,by);c.lineTo(b,by);c.lineTo(b,by-5);c.stroke();
      text(str,(a+b)/2,by+17,fs*scale,color,700,Math.max(1,b-a+8));
    }
    c.save();c.clearRect(0,0,w,h);c.lineJoin='round';c.lineCap='round';
    const bg=c.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#f2f8f5');bg.addColorStop(.48,'#fff');bg.addColorStop(1,'#f6f9f8');
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    const phrase = !s.substrate?'ADP・無機リン酸の供給停止中':
      release?'ATPを放出する':!phase?'ADPと無機リン酸が近づく':
      phase===1?'ADPと無機リン酸が結合部位に入る':'新しい O–P 結合ができる';
    const tag=small?54:69;
    c.beginPath();c.roundRect(10,10,tag,27,9);c.fillStyle='#ebe6f8';c.fill();
    text('β1  '+'OLT'[phase],10+tag*.5,23,fs,'#5b488a',700);
    text(phrase,(w+tag+13)/2,23,fs+1,phase===2?green:ink,700,w-tag-35);

    // The two edges of the pocket move with the β1 hinge.
    const left=x+(small?1.2:.12)*d, right=edge, open=s.opening(0);
    const shade=c.createLinearGradient(left,y,right,y);
    shade.addColorStop(0,'#bca5de00');shade.addColorStop(.59,'#bca5de76');shade.addColorStop(1,'#bca5de00');
    for(const sign of [-1,1]){
      const base=y+sign*(v+r+(small?1:4)+open*(small?3:14));
      c.fillStyle=shade;c.beginPath();c.moveTo(left,base+sign*6);
      c.bezierCurveTo(x+d,base+sign*8,end,base-sign*8,right,base+sign*6);
      c.bezierCurveTo(end,base+sign*5,x+d,base+sign*19,left,base+sign*6);c.fill();
    }
    c.save();c.globalAlpha=opacity;c.translate(0,-shift);
    adenosine();
    line([x,y],[end,y]);atom(x,y,'O');phosphate(x+d);atom(x+2*d,y,'O');phosphate(x+3*d);
    line([pg,y],[pg+d,y]);atom(pg+d,y,'O');
    if(product){
      line([end,y],[pg,y],'#9ce3c5',Math.min(14,d*.39));
      line([end,y],[pg,y],green,3.6);
      if(!release){
        // H–O–H is bent. Water is shown separately, without a mechanism.
        const enter=ease(t/.42), size=Math.min(13,.29*d);
        c.save();c.globalAlpha*=ease((join-.25)/.75);
        const wx=x+7.73*d, wy=y-v*(.25+.43*enter);
        const dx=size*1.85, dy=size*1.43;
        const oxygen=[wx,wy], hydrogens=[[-dx,dy],[dx,dy]].map(([a,b])=>[wx+a,wy+b]);
        for(const p of hydrogens){line(oxygen,p,blue);atom(...p,'H',false,size*.76)}
        atom(...oxygen,'O',false,size);
        c.globalAlpha*=ease((join-.8)/.2);text('＋',x+6.6*d,y,fs+1,ink);
        c.restore();
      }
    }else{
      c.save();
      const ox=pg-d, oy=y;
      line([ox,oy],[pg,y]);atom(ox,oy,'O');
      c.globalAlpha*=1-ease(react/.4);
      text('＋',(end+pg-d)*.5,y,fs+1,bond);
      c.restore();
    }
    atom(end,y,'O',product);phosphate(pg,true);
    c.restore();
    c.save();c.globalAlpha=opacity;
    if(product){
      bracket(start,pg+d+r,'ATP（リン酸基 3個）',green,1.07);
      if(!release){c.globalAlpha*=ease((join-.25)/.75);bracket(x+7.02*d,x+8.44*d,'水 H₂O',blue)}
    }else{
      bracket(start,end+r,'ADP（リン酸基 2個）',blue,1.07);
      bracket(Math.max(end+r+8,pg-d-r),pg+d+r,small?'無機リン酸 Pi':'無機リン酸（Pi）','#87521a');
    }
    c.restore();c.restore();
  };
})();
