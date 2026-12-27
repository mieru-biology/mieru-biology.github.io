// Follow the same β1 as the rotor. Connectivity follows RCSB ligand ATP.
// Acid-form atom accounting for a condensation. The paths explain the net
// change in bonds, not proton trajectories inside the active site.
(() => {
  'use strict';
  const cap = v => Math.min(1,Math.max(0,v));
  const ease = v => {v=cap(v);return v*v*(3-2*v)};
  const font='system-ui,-apple-system,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
  window.drawATPChem = (c,w,h,s) => {
    if(w<1||h<1)return;
    const phase=s.beta(0), t=s.phase, release=!phase && s.atp>0 && t<.8;
    const mix=(a,b,p)=>a+(b-a)*p;
    const small=w<448, fs=w<520?12:14;
    const teal='#17745e', blue='#246881', green='#007551', ink='#284c43', bond='#536f68';
    const hFromADP='#1466a1', ohFromPi='#ac411c';
    // On phones, fold the adenosine up to leave a full row for the phosphates.
    const u=small?Math.min(24,w/11.5):Math.min(31,w/22);
    const d=Math.min(small?47:65,(w-(small?60:7.96*u+58))/8);
    const x=small?(w-8*d)/2:(w+7.96*u-8*d)/2-3;
    const y=small?h-108:h*.545;
    const v=Math.min(small?37:43,Math.max(28,.98*d)), r=Math.min(14,.321*d);
    const progress=release?ease(t/.80):0;
    const k=release?3:phase+t;
    const part=(a,b)=>ease((k-a)/(b-a));
    const approach=part(0,1.27), lift=part(1.33,2.01);
    const link=part(1.78,2.34), escape=part(2.08,2.62);
    const product=k>=2;
    const fade=release?1-ease((t-.43)/.37):!phase&&s.atp?ease((t-.8)/.20):1;
    const dock=x+(7-.24*approach)*d;
    const pg=mix(dock,x+5*d,link);
    const start=small?x-15:x-7.69*u, end=x+4*d, edge=x+8*d+r;
    const shift=(small?8:13)*progress + (product?0:(1-approach)*6);
    const opacity=(.12+.88*fade)*(s.substrate?1:.63);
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
      const isP=symbol==='P',isOH=symbol==='OH', R=sz*(isP?1.09:1);
      const g=c.createRadialGradient(X-R*.3,Y-R*.38,0,X,Y,R);
      g.addColorStop(0,'#fffef9');g.addColorStop(1,isP?'#ffd379':'#ffd2c6');
      if(isOH){
        // Keep the O, rather than the gap between O and H, at the bond.
        const extra=R*.88;
        c.beginPath();c.roundRect(X-R,Y-R,R*2+extra,R*2,R);
        c.fillStyle=g;c.fill();c.lineWidth=1.15;c.strokeStyle='#d98375';c.stroke();
        text('OH',X+extra/2,Y+.15,Math.min(15,Math.max(10,R*1.08)),'#913c34',730,2.55*R);
        return;
      }
      disc(X,Y,R,g,highlight?green:isP?'#c98929':'#d98375',highlight?2.4:1.1);
      text(symbol,X,Y+.15,Math.min(16,Math.max(10,R*1.24)),isP?'#774308':'#913c34',730);
    }
    function tracked(p,sym,color,radius){
      disc(...p,radius+1.3,'#fff');
      disc(...p,radius,color,color,.75);
      text(sym,p[0],p[1]+.15,Math.min(16,Math.max(10,radius*1.32)),'white',750,1.56*radius);
    }
    function phosphate(px,terminal=false){
      const b=Math.min(2.3,d*.065);
      for(const off of [-b,b])line([px+off,y-v],[px+off,y],bond,1.55);
      line([px,y],[px,y+v]);
      atom(px,y-v,'O');atom(px,y+v,'OH');atom(px,y,'P',terminal&&product);
    }
    // Ring heteroatoms are explicit. Unlabelled vertices are carbons.
    function adenosine(){
      const pt=(a,b)=>[x+a*u,y+b*u];
      const C5=small?[x+.52*u,y-68]:pt(-1.51,-.51);
      const sugar=small?
        [[2.65,-.80],[2.3,-1.82],[1.22,-1.82],[.87,-.8],[1.76,-.17]].map(([a,b])=>[x+(a+1.02)*u,y-104+b*u]):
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
      const titleY=small?57:h-63;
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
      release?'ATPを放出する':k<1.33?'水になる H と OH を探そう':
      k<2.1?'H と OH から水ができる':k<2.44?'新しい O–P 結合ができる':'ATP と水ができた';
    const tag=small?54:69;
    c.beginPath();c.roundRect(10,10,tag,27,9);c.fillStyle='#ebe6f8';c.fill();
    text(s.preview?'脱水縮合':'β1  '+'OLT'[phase],10+tag*.5,23,fs,'#5b488a',700,tag-6);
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
    // H from ADP and the two atoms of the Pi hydroxyl are drawn once.
    // The OH pivots as a bonded unit. The ADP oxygen stays in the bridge.
    const oR=r, hR=Math.max(7.35,r*.79), span=r*2.55;
    const theta=(90-104.5/2)*Math.PI/180;
    const dx=span*Math.cos(theta), dy=span*Math.sin(theta);
    const peak=y-v-r-oR-12;
    const wx=mix(mix(dock-d,end+1.06*d,lift),x+7.6*d,escape);
    const wy=mix(mix(y,peak,lift),y-.26*d,part(2.43,2.82))-progress*39;
    const oxygen=[wx,wy];
    const turn=mix(-1.91,-theta,lift);
    const rightH=[wx+span*Math.cos(turn),wy+span*Math.sin(turn)];
    const leftH=[mix(end+.52*span,wx-dx,lift),mix(y-.85*span,wy-dy,lift)];
    const betaO=[end,y],gammaP=[pg,y];
    function changingBond(a,b,frac,color,width){
      if(frac<=0)return;
      c.save();c.globalAlpha*=Math.min(1,frac*1.5);
      if(frac<.995)c.setLineDash([3,3]);
      line(a,b,color,width);c.restore();
    }
    line(gammaP,[pg+d,y]);atom(pg+d,y,'OH');
    const breaking=1-part(1.34,1.79);
    changingBond(betaO,leftH,breaking,hFromADP,2.6);
    changingBond(gammaP,oxygen,breaking,ohFromPi,2.6);
    const making=part(1.66,2.22);
    if(making>0){
      changingBond(betaO,gammaP,making,'#b4ecd7',Math.min(14,d*.39));
      changingBond(betaO,gammaP,making,green,3.6);
    }
    atom(end,y,'O',making>.5);phosphate(pg,true);
    if(k<1.47){
      c.save();c.globalAlpha*=1-part(1.25,1.47);
      text('＋',(end+dock-d)/2,y+2,fs+1,bond);
      c.restore();
    }
    if(!release||progress<.46){
      c.save();c.globalAlpha*=1-ease(progress/.46);
      const arriving=part(1.50,1.99);
      line(oxygen,rightH,ohFromPi,2.6);
      changingBond(oxygen,leftH,arriving,hFromADP,2.6);
      tracked(oxygen,'O',ohFromPi,oR);
      tracked(rightH,'H',ohFromPi,hR);
      tracked(leftH,'H',hFromADP,hR);
      c.save();c.globalAlpha*=part(2.51,2.81);
      text('＋',x+6.94*d,y+3,fs+1,ink);
      c.restore();c.restore();
    }
    c.restore();
    c.save();c.globalAlpha=opacity;
    if(k<1.79){
      c.globalAlpha*=1-part(1.51,1.79);
      bracket(start,end+r,'ADP（リン酸基 2個）',blue,1.07);
      bracket(dock-d-r,Math.min(w-4,dock+d+1.75*r),small?'無機リン酸 Pi':'無機リン酸（Pi）','#87521a');
    }else if(k<2.26){
      c.globalAlpha*=part(1.79,1.91)*(1-part(2.13,2.26));
      text('緑の線は新しい O–P 結合',w/2,h-22,fs+1,green,720);
    }else{
      c.globalAlpha*=part(2.26,2.45);
      bracket(start,pg+d+1.75*r,'ATP（リン酸基 3個）',green,1.07);
      if(!release){
        c.globalAlpha*=part(2.46,2.8);
        bracket(x+6.95*d,Math.min(w-5,x+8.33*d),'水 H₂O',blue);
      }
    }
    c.restore();c.restore();
  };
})();
