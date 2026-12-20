// Follow a single catalytic site. Time, pause and speed come from the common rotor.
// Phosphate connectivity is shown in a conventional resonance form. This is a
// net reaction diagram, not a simulation of proton transfer or transition states.
(() => {
  'use strict';
  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = v => { v=clamp(v); return v*v*(3-2*v); };
  const font = 'system-ui, -apple-system, "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
  window.drawATPChem = function (c,w,h,s) {
    if (w < 1 || h < 1) return;
    const turn = Math.max(0,s.turns), phase = Math.floor(turn*3+1e-9)%3;
    const t = clamp(turn*3 - Math.floor(turn*3+1e-9));
    const release = phase===0 && turn>=1 && t<.64;
    const product = phase===2 || release;
    const mobile = w < 520, small = w<360;
    const dark = '#244b40', blue = '#28798c', green = '#007957';
    const y = h*.516;
    const baseW = mobile ? Math.min(74,w*.208) : Math.min(200,w*.28);
    const d = Math.min(75, (w-baseW-14)/9.67);
    const v = Math.min(40,Math.max(30,d*.94));
    const x = (w - baseW - 8.2*d)/2 + baseW + .66*d;
    const radius = Math.min(14,d*.355), pR = radius*1.15;
    const edge = x-.66*d-baseW;
    const textSize = mobile ? 12 : 14;
    const gap = phase===0 ? 1.94 : 1.94-.56*ease(t*1.8);
    // Pi approaches the terminal oxygen of ADP at the end of L.
    const react = phase===1 ? ease((t-.70)/.30) : product?1:0;
    const placement = 5+gap*(1-react);
    const pg = x+placement*d;
    const rise = release ? ease(t/.64) : 0;
    const uptake = phase===0 ? 0 : phase===1 ? ease(t/.52) : 1;
    const arrive = phase===0 && turn>=1 && !release ? ease((t-.64)/.26) : 1;
    const opacity = (.16+.84*(release ? 1-ease((t-.30)/.34) : arrive)) * (s.substrate===false ? .63 : 1);
    function text(str,tx,ty,size,color,weight=600,max=w-10){
      c.fillStyle=color; c.textAlign='center'; c.textBaseline='middle';
      c.font=weight+' '+size+'px '+font; c.fillText(str,tx,ty,max);
    }
    function line(x1,y1,x2,y2,color='#59716a',width=1.9){
      c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);
      c.strokeStyle=color;c.lineWidth=width;c.stroke();
    }
    function box(bx,by,bw,bh,r,fill,stroke){
      r=Math.min(r,bw/2,bh/2);
      c.beginPath(); c.moveTo(bx+r,by);
      c.arcTo(bx+bw,by,bx+bw,by+bh,r); c.arcTo(bx+bw,by+bh,bx,by+bh,r);
      c.arcTo(bx,by+bh,bx,by,r); c.arcTo(bx,by,bx+bw,by,r); c.closePath();
      c.fillStyle=fill;c.fill(); if(stroke){c.lineWidth=1.1;c.strokeStyle=stroke;c.stroke();}
    }
    function atom(ax,ay,phosphorus=false,accent=false){
      const r=phosphorus?pR:radius;
      const grad=c.createRadialGradient(ax-r*.33,ay-r*.48,0,ax,ay,r);
      grad.addColorStop(0,phosphorus?'#fff8d7':'#fffafa');
      grad.addColorStop(1,phosphorus?'#ffd077':'#ffcec3');
      c.beginPath();c.arc(ax,ay,r,0,Math.PI*2);c.fillStyle=grad;c.fill();
      c.strokeStyle=accent?green:phosphorus?'#c8892d':'#db897d';
      c.lineWidth=accent?2:1;c.stroke();
      text(phosphorus?'P':'O',ax,ay+.15,Math.min(16,Math.max(10,r*1.23)),phosphorus?'#804706':'#913c34',700);
    }
    function phosphate(px,terminal=false){
      const dbl=Math.min(2.35,d*.072);
      for(const dx of [-dbl,dbl])line(px+dx,y-v,px+dx,y,'#627973',1.5);
      line(px,y,px,y+v);
      atom(px,y-v);atom(px,y+v);atom(px,y,true,terminal&&product);
    }
    function bracket(from,to,by,label,col){
      c.beginPath();c.moveTo(from,by-5);c.lineTo(from,by);c.lineTo(to,by);c.lineTo(to,by-5);
      c.strokeStyle=col;c.lineWidth=1.5;c.stroke();
      const margin=small?45:62;
      const labelX=Math.max(margin,Math.min(w-margin,(from+to)*.5));
      text(label,labelX,by+17,textSize+1,col,700,small?75:w);
    }

    c.save();c.clearRect(0,0,w,h);c.lineCap='round';c.lineJoin='round';
    const bg=c.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#f2f7f5');bg.addColorStop(.45,'#ffffff');bg.addColorStop(1,'#f6f9f8');
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    const phrase = s.substrate===false ? '基質の供給を停止中' :
      release ? 'ATPを放出' : phase===0 ? 'ADPと無機リン酸が近づく' :
      phase===1 ? 'ADPと無機リン酸を取り込む' : '新しい O–P 結合ができる';
    const state = ['O','L','T'][phase];
    const headingWidth=small?56:68;
    box(10,11,headingWidth,27,9,'#eae5f6');
    text('β1  '+state,10+headingWidth/2,24,textSize,'#5b488a',700);
    text(phrase,(w+headingWidth+12)*.5,24,textSize+1,phase===2?green:dark,700,w-headingWidth-32);

    // A faint pair of lobes locates the reactants relative to the binding site.
    const close = release || !phase ? 0 : phase===1 ? uptake*.55 : 1;
    const left = edge-1, right = Math.min(w-6,x+8.3*d);
    const pocket = c.createLinearGradient(left,y,right,y);
    pocket.addColorStop(0,'#e4ddf535');pocket.addColorStop(.57,'#dfd4f672');pocket.addColorStop(1,'#e4ddf535');
    for(const dir of [-1,1]){
      const bound=y+dir*(v+radius+9+(1-close)*14);
      c.beginPath(); c.moveTo(left,bound+dir*6);
      c.bezierCurveTo(x+1*d,bound+dir*7,x+4*d,bound-dir*8,right,bound+dir*4);
      c.bezierCurveTo(x+4*d,bound+dir*5,x+1*d,bound+dir*17,left,bound+dir*6);
      c.fillStyle=pocket;c.fill();
    }

    c.save(); c.globalAlpha=opacity;
    c.translate(0,-rise*33 - (product?0:1-uptake)*8);
    // Ribose 5′–O–Pα–O–Pβ–O. The bridge on the ADP side is retained.
    line(x-.68*d,y,x+4*d,y);
    if(mobile){
      const bw=baseW, bh=26;
      line(edge+bw/2,y-34,edge+bw/2,y);
      box(edge,y-48,bw,bh,9,'#d7edf3','#9ac7d2');
      text('アデニン',edge+bw/2,y-35,small?11:12,'#245e6b',700,bw-5);
      box(edge,y-bh/2,bw,bh,9,'#d6efe6','#8ac3b3');
      text('リボース',edge+bw/2,y,small?11:12,'#246555',700,bw-5);
    }else{
      const bw=(baseW-12)/2;
      line(edge+bw,y,edge+bw+12,y);
      for(const i of [0,1]){
        const bx=edge+i*(bw+12);
        box(bx,y-18,bw,36,12,i?'#d6efe6':'#d7edf3',i?'#8ac3b3':'#9ac7d2');
        text(i?'リボース':'アデニン',bx+bw/2,y,14,i?'#246555':'#245e6b',700,bw-5);
      }
    }
    atom(x,y); phosphate(x+d);atom(x+2*d,y);phosphate(x+3*d);
    line(pg,y,pg+d,y);
    atom(pg+d,y);
    if(product){
      const a=x+4*d;
      line(a,y,pg,y,'#9ddfc4',Math.min(13,d*.4));
      line(a,y,pg,y,green,3.6);
      // Show the product water separately, without implying a stepwise pathway.
      if(!release){
        const wx=Math.min(w-26,pg+2.18*d), wy=y-(v+9)*(.65+.53*ease(t*1.55));
        box(wx-21,wy-12,42,24,12,'#e0f1f9','#9bc3d7');
        text('H',wx-8,wy,textSize,blue,700);
        text('2',wx,wy+4,textSize*.72,blue,700);
        text('O',wx+8,wy,textSize,blue,700);
      }
    }else{
      const plusX=(x+4*d+pg-d)/2;
      c.save();c.globalAlpha*=1-ease(react/.51);
      const ox=pg-d+react*.57*d,oy=y-react*1.1*v;
      line(ox,oy,pg,y);atom(ox,oy);
      c.globalAlpha*=1-ease(react/.10);
      text('＋',plusX,y,Math.min(17,d*.54),'#507369',700);
      c.restore();
    }
    atom(x+4*d,y,false,product);phosphate(pg,true);
    c.restore();
    c.save();c.globalAlpha=opacity;
    const by=h-39;
    if(product)bracket(edge,pg+d+radius,by,'ATP',green);
    else {
      bracket(edge,x+4*d+radius,by,'ADP',blue);
      bracket(pg-d-radius+react*d*.82,pg+d+radius,by,small?'無機リン酸 Pi':'無機リン酸（Pi）','#966024');
    }
    c.restore(); c.restore();
  };
})();
