// One continuous, simplified electron path: NADH-linked respiration or linear photosynthesis.
// A blue carrier in the bilayer is Q / PQ. The other, on the positive side, is cyt c / PC.
// The red b₆f arrow represents net proton transfer via the PQ cycle.
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  window.drawATPChain = function drawATPChain(ctx, w, h, s) {
    if (!(w > 0 && h > 0)) return;
    ctx.save();
    const chl = s.kind === 'chl', small = w < 520, wide = w >= 740;
    const mid = Math.round(h * .54);
    const time = s.time, phase = s.turns * TAU, on = s.drive > 0;
    const xs = [.126, .355, .575].map(f => Math.round(w*f)), [a,b,c] = xs, x = Math.round(w*.85);
    const gap = Math.min(39, w*.045), body = Math.min(48, w*.078);
    const fs = small ? (w < 320 ? 11 : 12) : 14;
    const ink = '#24534b', blue = '#236abb', red = '#ce4c3d';
    const font = 'system-ui, -apple-system, Arial, "DejaVu Sans", "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    function fill(x0,y0,x1,y1,...colors) {
      const g=ctx.createLinearGradient(x0,y0,x1,y1);
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
      return g;
    }
    function oval(px,py,rx,ry,color,line,rot=0) {
      ctx.beginPath();ctx.ellipse(px,py,rx,ry,rot,0,TAU);ctx.fillStyle=color;ctx.fill();
      if (line){ctx.lineWidth=1;ctx.strokeStyle=line;ctx.stroke()}
    }
    function label(t,px,py,col=ink,size=fs,align='center',bg=false) {
      ctx.font='700 '+size+'px '+font;ctx.textAlign=align;ctx.textBaseline='middle';
      if (bg) {ctx.strokeStyle='#fbfffe';ctx.lineWidth=4;ctx.strokeText(t,px,py)}
      ctx.fillStyle=col;ctx.fillText(t,px,py);
    }
    function trace(pts,col,lw) {
      ctx.beginPath();pts.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));
      ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.stroke();
    }
    function arrow(pts,col,lw=2,out=false) {
      const [ex,ey]=pts[pts.length-1], [px,py]=pts[pts.length-2];
      const angle = Math.atan2(ey-py,ex-px), len=lw*2+3;
      if(out) trace(pts,'#ffffffce',lw+3);
      trace(pts,col,lw);
      ctx.beginPath();ctx.moveTo(ex,ey);
      for (const dir of [1,-1]) ctx.lineTo(ex-len*Math.cos(angle+dir*.55),ey-len*Math.sin(angle+dir*.55));
      ctx.closePath();ctx.fillStyle=col;ctx.fill();
    }
    function bead(px,py,proton,r,symbol=true) {
      oval(px,py,r,r,proton?'#e45a49':'#347ace','#fff');
      if (symbol) label(proton?'H⁺':'e⁻',px,py,'#fff',Math.max(9,r));
      else oval(px-.27*r,py-.34*r,.31*r,.25*r,'#ffffff94');
    }
    function follow(pts,t,proton,r) {
      const lengths = pts.slice(1).map(([px,py],i)=>Math.hypot(px-pts[i][0],py-pts[i][1]));
      let d=(t%1)*lengths.reduce((acc,n)=>acc+n,0);
      for(let i=0;i<lengths.length;i++){
        if(d<=lengths[i]) {
          const k=d/lengths[i];
          bead(pts[i][0]*(1-k)+pts[i+1][0]*k,pts[i][1]*(1-k)+pts[i+1][1]*k,proton,r);
          break;
        }
        d-=lengths[i];
      }
    }
    ctx.fillStyle=fill(0,0,0,h,'#f3faf6','#fbfffd', '#fff5ee');ctx.fillRect(0,0,w,h);
    // Relative density only. Timed particle paths show directions, not stoichiometric counts.
    const n=Math.max(4,Math.round(w/84)), dots=(upper,count)=>{
      for(let i=0;i<count;i++) {
        const cols=Math.ceil(count/2), j=i%cols, row=Math.floor(i/cols);
        let px=(j+.38+row*.26)*w/cols+2.4*Math.cos(i*7.1+time*1.25);
        let py=(upper ? 30+(row?10:0) : h-35-(row?16:0)) + 4.3*Math.sin(time*1.65+i*1.73);
        if (upper) {
          px*=.73;
          if (chl && w>=520 && px>w*.39) py = 28 + 3*Math.sin(time+i);
        }
        bead(px,py,true,small?4.2:5.4,false);
      }
    };
    dots(true,n);dots(false,Math.round(n*(1+1.7*s.gradient)));
    label(chl?'ストロマ':'マトリックス',12,15,ink,fs,'left',true);
    label(chl?'チラコイド内腔':'膜間腔',12,h-15,ink,fs,'left',true);
    const delta = s.gradient > .01;
    label(delta?'H⁺ が少ない':'H⁺ 濃度は同じ',w-12,15,'#985044',fs-1,'right',true);
    label(delta?'H⁺ が多い':'H⁺ 濃度は同じ',w-12,h-15,'#985044',fs-1,'right',true);

    // Lipid bilayer, cut through the plane of the electron carriers.
    const dist=small?17:19;
    ctx.fillStyle=fill(0,mid-dist,0,mid+dist,'#c1e0d7','#f1eacf','#c0e0d5');
    ctx.fillRect(0,mid-dist,w,dist*2);
    for(const side of [-1,1]){
      const top=mid+side*dist;
      for(let px=0;px<w+5;px+=small?10:12) {
        for (const sign of [-1,1]) trace([[px+sign*1.8,top],[px+sign*2.5,mid+side*9],[px+sign*1.5,mid+side*3]],'#c5ae74',1.8);
        oval(px,top,small?4.5:5.5,small?4.5:5.5,'#89c2b2','#6fad9b');
        oval(px-1,top-1,2,1.5,'#b9e3d6');
      }
    }
    // Electron transport complexes, projecting into both compartments.
    const main = chl ? '#36875c' : '#3e8293', edge = chl ? '#216842' : '#286579';
    const initial = chl ? '#83c37e' : '#77bbc1';
    const shapes = [[.87,1.08],[.92,.87],[.83,.99]];
    xs.forEach((px,i)=>{
      const d=body*shapes[i][0], bot=mid+34*shapes[i][1];
      const top=mid-(i===0&&!chl?50:39);
      const g=fill(px-d,top,px+d,top,initial,main,edge);
      ctx.beginPath();
      ctx.moveTo(px-d,mid-13);
      ctx.bezierCurveTo(px-d*1.32,top+3,px-d*.5,top-8,px+.15*d,top+1);
      ctx.bezierCurveTo(px+d,top-7,px+1.16*d,mid-25,px+d,mid-10);
      ctx.bezierCurveTo(px+.89*d,mid+4,px+1.32*d,bot-3,px+.54*d,bot);
      ctx.bezierCurveTo(px+.24*d,bot+3,px+.16*d,bot-2,px-.18*d,bot);
      ctx.bezierCurveTo(px-d*1.28,bot+5,px-d,mid+15,px-d,mid-13);
      ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=1;ctx.stroke();
      for (const j of [-.52,0,.52]){
        const q=px+d*j;
        trace([[q,mid-15],[q-d*.1,mid+14]],'#ffffff29',d*.28);
      }
      oval(px-d*.37,top+7,d*.32,3.4,'#ffffff40',null,-.35);
    });
    const qx=(a+b)/2, pcx=(b+c)/2, pcy=mid+39;
    const ei=a-gap, eo=c+gap;
    const electrons=[
      [ei,chl?mid+55:mid-78],[ei,mid-2],[qx,mid-2],[b,mid-2],
      [b+gap*.48,mid+20],[pcx,pcy],[c-gap*.48,mid+20],[eo,mid-3],[eo,mid-(chl?103:78)]
    ];
    ctx.save(); if(!on)ctx.globalAlpha=.28;
    arrow(electrons,blue,2.6,true);
    arrow([[qx-6,mid-2],[qx+6,mid-2]],blue,2.4);
    arrow([[pcx-8,pcy-5],[pcx,pcy]],blue,2.4);
    ctx.restore();
    const markers=[[qx,mid-21,chl?'PQ':'Q'],[pcx,pcy+16,chl?'PC':'Cyt c']];
    for(const [px,py,title] of markers) label(title,px,py,'#285c94',fs-1,'center',true);
    // Oxidation/reduction endpoints are simplified labels, not balanced half reactions.
    if(chl){
      label('H₂O → O₂',a+1,mid+69,on?ink:'#7c8985',fs);
      label('NADP⁺ → NADPH',c-4,mid-117,on?ink:'#7c8985',fs);
      for (const px of [a,c]) {
        ctx.save(); if(!s.enabled)ctx.globalAlpha=.32;
        const st=px-gap*.56;
        label('光',st,mid-96,'#986105',fs+1);
        arrow([[st-3,mid-85],[st+1,mid-70],[st-5,mid-70],[px-4,mid-49]],'#e7a516',3.2);
        ctx.restore();
      }
    } else {
      label(w>=380?'NADH → NAD⁺':'NADH',a+(w>=380?5:0),mid-94,on?ink:'#758682',fs);
      label('O₂ → H₂O',c,mid-94,on?ink:'#758682',fs);
    }
    const pumps=chl ? [b] : [a+gap*.75,b,c-gap*.75];
    const nr=small?(w<320?8:9):10.5;
    for(const [i,px] of pumps.entries()) {
      const route=[[px,mid-67],[px,mid+65]];
      ctx.save(); if(!on)ctx.globalAlpha=.27;
      arrow(route,red,2.5,true);
      if(on) follow(route, time*.53+i*.37,true,nr);
      ctx.restore();
    }
    if(chl){
      const row=[[a+gap*.56,mid+27],[a+gap*.56,mid+54]];
      ctx.save();if(!on)ctx.globalAlpha=.27;
      arrow(row,red,2.5,true);
      if(on)follow(row,time*.53,true,nr);
      ctx.restore();
    }
    if(on){
      const num=wide?6:3;
      for(let i=0;i<num;i++)follow(electrons,time/(wide?5.5:4)+i/num,false,nr);
    }
    // Complex names are offset from the paths.
    const names=chl?(wide?['光化学系Ⅱ','b₆f','光化学系Ⅰ']:['PSⅡ','b₆f','PSⅠ']):['Ⅰ','Ⅲ','Ⅳ'];
    for (const [i,px] of xs.entries()) {
      const dx=(i===1?-Math.max(20,gap*.69):(chl?(i===0?5:-5):0));
      const dy=i===1?mid-38:mid-27;
      label(names[i],px+dx,dy,edge,fs,'center',true);
    }

    // Membrane motor, fixed stator and the rotating central shaft.
    const r=Math.min(31,w*.07), cy=mid-74, nC=chl?14:8;
    trace([[x-r*.95,mid+13],[x-r*1.25,mid-7],[x-r*1.25,cy],[x-r*.72,cy-10]],'#74958a',5.5);
    trace([[x,mid],[x,cy]],'#b2682e',r*.56);
    trace([[x-1,mid],[x-1,cy]],'#f2b461',r*.36);
    const dotX = Math.sin(phase)*r*.21;
    if(Math.cos(phase)>0)trace([[x+dotX,mid-34],[x+dotX,mid-53]],'#ae6629',2);
    const active=s.rate>0 && s.substrate;
    oval(x,mid,r*.86,22,'#bf793e');
    // With F₁ above the bilayer, the front edge moves from left to right.
    const front=[];
    for(let i=0;i<nC;i++) {
      const ang=phase+Math.PI/2+i*TAU/nC;
      if(Math.cos(ang)<-.35)continue;
      const px=x+Math.sin(ang)*r*.74;
      front.push({px,z:Math.cos(ang)});
    }
    const helix=r*(chl?.18:.28);
    for (const {px,z} of front.sort((left,right)=>left.z-right.z)) {
      oval(px,mid+z*3,helix,25,fill(px-helix,mid,px+helix,mid,'#fada8a','#eeae59','#d0833c'),'#bd7534');
      if (z>.15) bead(px,mid+z*3, true, Math.max(2,helix*.48), false);
    }
    for(const k of [-1,1,0]){
      const px=x+k*r*.69, py=cy+(k?0:3);
      oval(px,py,r*.6,k?17:20,fill(px-10,py-12,px+6,py+14,...(k?['#a0dce1','#45899c']:['#c5a7e6','#8264aa'])),k?'#468596':'#725799');
      oval(px-2,py-8,4,2.6,'#ffffff80',null,-.36);
    }
    const inPath=[[x+r*1.33,mid+66],[x+r*1.33,mid+21],[x+r*.92,mid+6]];
    const outPath=[[x+r*.92,mid-6],[x+r*1.27,mid-19],[x+r*1.42,mid-47]];
    ctx.save(); if(!active)ctx.globalAlpha=.27;
    arrow(inPath,red,2.7,true);arrow(outPath,red,2.7,true);
    if(active){
      const passage=s.turns*nC;
      follow(inPath,passage,true,nr);
      follow(outPath,passage,true,nr);
    }
    ctx.restore();
    const step=(s.turns*3)%1;
    label('ADP + Pi',x,cy-58,ink,fs);
    arrow([[x,cy-49],[x,cy-43]],active?'#558575':'#a0b5ac',2);
    label('ATP',x,cy-32,active?'#116947':'#7c8985',fs+2);
    if(active&&s.turns>=1/3&&step<.6){
      ctx.save();ctx.globalAlpha=1-step/.6;
      oval(x+19+step*12,cy-32-step*12,3.4,3.4,'#e6a138');ctx.restore();
    }
    ctx.restore();
  };
})();
