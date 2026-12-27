// F1 faces up. Follow one quinone between its two binding sites. Only the
// net electron path is shown; the branches of the Q cycle are omitted.
(() => {
  'use strict';
  const TAU = 2 * Math.PI;
  const font = 'system-ui,-apple-system,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
  const {sin,cos,min,max} = Math;
  function line(c,pts,color,width) {
    c.beginPath();
    pts.forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function oval(c,x,y,rx,ry,color,rim,angle=0){
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);
    c.fillStyle=color;c.fill();
    if(rim){c.lineWidth=.85;c.strokeStyle=rim;c.stroke()}
  }
  function gradient(c,x,y,x2,y2,...colors){
    const g=c.createLinearGradient(x,y,x2,y2);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    return g;
  }
  // Scaled version of the two-tail lipids in 見える選択的透過性. Cache
  // only the individual lipids: the two leaflets can move independently.
  function lipid(bend){
    const tile=document.createElement('canvas');tile.width=60;tile.height=132;
    const c=tile.getContext('2d');
    c.scale(4,4);c.translate(7.5,6);c.lineJoin=c.lineCap='round';
    for(const k of [-1,1]){
      const pts=[[0,2],[2*k,5]];
      for(let i=0;i<9;i++){
        const t=i/8;
        pts.push([k*2.35+(i%2?.46:-.46)+bend*t*t-(k>0?max(0,t-.48)*4.1:0),6+2*i]);
      }
      line(c,pts,'#bb8a4a',2.5);line(c,pts,'#f4c575',1.77);
      line(c,pts.map(([x,y])=>[x-.36,y]),'#ffe7af',.71);
      oval(c,2*k,5,1.1,1.1,'#ffda8d','#b9843b');
    }
    const g=c.createRadialGradient(-1.55,-1.87,0,0,0,5.1);
    g.addColorStop(0,'#ecffff');g.addColorStop(.52,'#79cfc5');g.addColorStop(1,'#429e96');
    oval(c,0,0,4.62,4.62,g,'#438e88');
    return tile;
  }
  let lipids;
  function membrane(c,w,t,d) {
    if(!lipids)lipids=[-.8,0,.7,1.3].map(lipid);
    c.fillStyle=gradient(c,0,-d,0,d,'#eac27f','#ffedc9','#eac27f');
    c.fillRect(0,-d,w,2*d);
    for(const f of [-1,1]){
      const step=w<520?9:10.5;
      for(let i=-1;i<w/step+1;i++){
        const x=step*(i+.2*f)+.42*sin(i*1.71+2*t);
        const y=f*d+.75*sin(.047*x+t*1.1)+.31*cos(i*2.83+f*t*1.68);
        c.save();c.translate(x,y);c.scale(-f*step/10,-f*d/23);
        c.transform(1,0,.054*sin(i*.9+1.5*t),1,0,0);
        c.drawImage(lipids[(i+4+f)%4],-7.5,-6,15,33);
        c.restore();
      }
    }
  }
  window.drawATPChain=function(ctx,w,h,s) {
    if(w<1||h<1)return;
    const chl=s.kind==='chl', small=w<520, narrow=w<320, wide=w>=710;
    const mid=Math.round(h*.54), t=s.time, on=s.drive>0, active=s.rate>0;
    const fs=narrow?11:small?12:14, ink='#214c47', blue='#1d63b8', red='#cd4535';
    const d=min(w*.087,70), half=small?21:24, nr=narrow?7.6:small?8.4:10;
    const a=.122*w, b=.380*w, c=.604*w, x=.852*w, r=min(37,w*.069);
    const edge=chl?'#1d6145':'#215d71';
    ctx.save();ctx.lineJoin=ctx.lineCap='round';
    ctx.fillStyle=gradient(ctx,0,0,0,h,'#edf8f5','#fbfffd','#fff4ec');
    ctx.fillRect(0,0,w,h);
    ctx.translate(0,mid);
    function label(text,x,y,color=ink,size=fs,align='center',halo=true,limit=w){
      ctx.font='700 '+size+'px '+font;ctx.textAlign=align;ctx.textBaseline='middle';
      if(halo){ctx.strokeStyle='#fbfffeee';ctx.lineWidth=4;ctx.strokeText(text,x,y,limit)}
      ctx.fillStyle=color;ctx.fillText(text,x,y,limit);
    }
    const fill=(...args)=>gradient(ctx,...args);
    const path=(...args)=>line(ctx,...args);
    const disk=(...args)=>oval(ctx,...args);
    function arrow(pts,col,lw=2.45,halo=true) {
      const [u,v]=pts.at(-1),[u0,v0]=pts.at(-2);
      const dir=Math.atan2(v-v0,u-u0), size=lw*2.9;
      if(halo)path(pts,'#fffffff0',lw+2.85);
      path(pts,col,lw);
      ctx.beginPath();ctx.moveTo(u+cos(dir)*1.4,v+sin(dir)*1.4);
      for(const k of [-1,1])ctx.lineTo(u-size*cos(dir+k*.57),v-size*sin(dir+k*.57));
      ctx.closePath();ctx.fillStyle=col;ctx.fill();
    }
    function bead(u,v,proton,radius,symbol=true) {
      if(symbol==='H'){
        disk(u,v,radius+.55,radius+.55,'#fff2e3','#b33426');
        label('H',u,v,'#942d20',max(8.4,radius*1.4),'center',false,radius*1.6);return;
      }
      const g=ctx.createRadialGradient(u-radius*.3,v-radius*.46,0,u,v,radius);
      g.addColorStop(0,proton?'#ff9079':'#51a3f5');
      g.addColorStop(.6,proton?'#dc4839':'#236bc3');
      g.addColorStop(1,proton?'#b43429':'#164996');
      disk(u,v,radius,radius,g,'#fff');
      if(symbol)label(symbol===true?(proton?'H⁺':'e⁻'):symbol,u,v,'white',max(8.2,radius*1.04),'center',false,radius*1.61);
      else disk(u-radius*.31,v-radius*.36,.35*radius,.27*radius,'#ffffffae');
    }
    function at(pts,time){
      const len=pts.slice(1).map(([u,v],i)=>Math.hypot(u-pts[i][0],v-pts[i][1]));
      let d=(time%1)*len.reduce((p,q)=>p+q,0);
      for(let i=0;i<len.length;i++){
        if(d<=len[i])return pts[i].map((x,k)=>x+(pts[i+1][k]-x)*d/len[i]);
        d-=len[i];
      }
      return pts.at(-1);
    }
    // Mildly irregular silhouettes give each folded domain its own contour.
    const teal=['#a4e0d9','#55abae','#266a80','#225d73'];
    const sea=['#98d6e8','#56a1bd','#316788','#245974'];
    const leaf=['#bbe299','#65b476','#29845f','#256746'];
    const pine=['#9edac3','#4baa89','#247563','#1f6355'];
    const gray=['#dce8df','#8cac9e','#58776f','#527269'];
    const purple=['#dec3f5','#a37acd','#7650a9','#633f91'];

    function domain(u,v,rx,ry,palette,angle=0,seed=0) {
      ctx.save();ctx.translate(u,v);ctx.rotate(angle);
      const verts=[];
      for(let i=0;i<24;i++){
        const p=i*TAU/24, rad=1+.125*cos(5*p+seed)+.061*sin(3*p+seed)+.043*sin(8*p+1.6*seed);
        verts.push([rx*rad*cos(p),ry*rad*sin(p)]);
      }
      ctx.beginPath();
      for(let i=0;i<=24;i++){
        const [u,v]=verts[i%24], [u2,v2]=verts[(i+1)%24];
        if(!i)ctx.moveTo((u+u2)/2,(v+v2)/2);
        else ctx.quadraticCurveTo(u,v,(u+u2)/2,(v+v2)/2);
      }
      ctx.closePath();
      ctx.fillStyle=fill(-rx*.43,-ry*.89,rx*.47,ry*.85,...palette);
      ctx.fill();ctx.strokeStyle=palette[3];ctx.lineWidth=.86;ctx.stroke();
      ctx.clip();
      // Secondary contours give the outer domains volume without extra labels.
      for(let i=0;i<3;i++){
        const phi=seed+i*2.08,px=rx*.71*cos(phi),py=ry*.70*sin(phi);
        const g=ctx.createRadialGradient(px,py,0,px,py,max(rx,ry)*.66);
        g.addColorStop(0,i===2?'#10384b36':'#f4ffff4a');g.addColorStop(1,'#ffffff00');
        disk(px,py,rx*.86,ry*.86,g);
      }
      disk(-rx*.24,-ry*.61,rx*.24,ry*.105,'#ffffff56',null,-.4);
      disk(-rx*.54,-ry*.40,rx*.065,ry*.087,'#ffffff4c');
      ctx.restore();
    }
    // A bank of packed transmembrane helices. Width follows the available
    // column; height stays matched to the hydrophobic core on narrow screens.
    function bundle(u,rx,n,pal,seed,lean=0){
      const step=rx*2/n;
      domain(u,0,rx*.95,half*.96,pal,0,seed);
      for(let i=0;i<n;i++){
        const y=2.2*sin(seed+i*3.6), len=half+4+2*cos(i*2.2+seed);
        const rad=step*.68, px=u-rx+(i+.5)*step;
        ctx.save();ctx.translate(px,y);ctx.rotate((lean+.067*sin(i*2.77+seed))*min(d/50,1));
        const g=fill(-rad,0,rad,0,pal[2],pal[0],pal[1],pal[2]);
        const bend=rad*(.21+.36*cos(seed+i));
        ctx.beginPath();ctx.moveTo(-rad,-len+rad);
        ctx.bezierCurveTo(-rad,-len-rad*.53,rad,-len-rad*.26,rad,-len+rad);
        ctx.bezierCurveTo(rad,-len*.43,rad-bend,len*.24,rad,len-rad);
        ctx.bezierCurveTo(rad,len+rad*.18,-rad,len+rad*.42,-rad,len-rad);
        ctx.bezierCurveTo(-rad+bend,len*.41,-rad,-len*.14,-rad,-len+rad);
        ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=pal[3];ctx.lineWidth=.7;ctx.stroke();
        ctx.clip();
        ctx.fillStyle=fill(0,-len,0,len,'#ffffff6b','#ffffff00','#0e3f431a','#113b4d5b');
        ctx.fillRect(-rad*1.4,-len,rad*2.8,len*2);
        for(let k=-len+5;k<len;k+=max(4.9,rad*.76)){
          ctx.beginPath();ctx.moveTo(-rad,k+2.5);ctx.quadraticCurveTo(-rad*.08,k+1,rad,k-2.5);
          ctx.strokeStyle='#123c452c';ctx.lineWidth=1;ctx.stroke();
        }
        ctx.restore();
      }
    }
    // Small embedded heme groups and Fe–S centers. The visible groups
    // identify the type of complex; their number is schematic.
    function heme(px,py,angle){
      const r=min(5.6,d*.14);
      ctx.save();ctx.translate(px,py);ctx.rotate(angle);ctx.scale(1,.76);
      disk(0,0,r*1.38,r*1.30,'#1e3a472d');
      for(let k=0;k<4;k++){
        ctx.rotate(Math.PI/2);
        disk(.73*r,0,.48*r,.63*r,'#a37061','#613d3f');
      }
      disk(0,0,r*.51,r*.51,'#f1b773','#623d3e');
      ctx.restore();
    }
    function cluster(px,py){
      const r=min(2.25,d*.063);
      for(let i=0;i<4;i++){
        const a=i*TAU/4+.45;
        disk(px+1.32*r*cos(a),py+1.28*r*sin(a),r,r,i%2?'#e7be69':'#8b5843','#613f37');
      }
    }
    membrane(ctx,w,t,half);
    if(!chl) {
      // Respiratory complex I: matrix arm bends down to the membrane arm.
      bundle(a,d*1.08,small?7:10,teal,1,-.04);
      domain(a-.46*d,-37,d*.57,21,teal,-.17);
      domain(a-.62*d,-61,d*.55,21,teal,-.27,2.1);
      domain(a-.74*d,-72,d*.33,14,sea,-.35,3.1);
      domain(a-.27*d,-21,d*.45,12,teal,.14,1.5);
      domain(a+.53*d,21,d*.45,8,teal,0,3);
      cluster(a-.38*d,-58);cluster(a-.74*d,-33);
      cluster(a-.14*d,-20);
      // Complex IV has a compact helical core and a cytochrome c docking domain.
      domain(c-.02*d,-25,d*.66,13,sea,-.14,1.4);
      bundle(c,d*.79,6,sea,2,.09);
      domain(c-.38*d,27,d*.49,15,sea,-.1,1.2);
      domain(c+.39*d,21,d*.33,12,teal,-.17,2.5);
      heme(c+.14*d,-8,-.14);heme(c+.06*d,11,.55);
    } else {
      // Lateral antenna domains, paired reaction-center pigments and the
      // lumen-facing water-oxidation site of PSII. PSI protrudes stromally.
      for(const center of [a,c]){
        const ps2=center===a,pal=ps2?leaf:pine;
        const q=ps2?1:-1;
        domain(center,24*q,d*.65,18,pal,.06,2.3);
        bundle(center,d*.83,6,pal,ps2?1:2,-.07);
        for(const f of [-1,1]){
          domain(center+f*d*.79,1,d*.29,27,pal,-.09*f,2+f);
          for(let i=0;i<3;i++){
            const px=center+f*d*(i===1?.87:.72),py=-14+11*i;
            const rp=min(5.2,d*.122);
            path([[px,py],[px+f*rp*.49,py+4],[px,py+6.5]],'#305f45',1.25);
            disk(px,py,rp,3.8,fill(px-rp,py-2,px+rp,py+3,'#e6f491','#abd442','#6a9830'),'#427825',f*.49);
            disk(px,py,1,1,'#699339');
          }
          disk(center+f*d*.145,-11,min(5,d*.128),5.6,'#639e25','#285b2a',f*.24);
        }
        domain(center-.21*d,32*q,d*.45,13,ps2?pine:leaf,.08,1);
        if(ps2){
          for(const [i,j] of [[0,0],[1,0],[.5,1],[1.5,1]])disk(center+.09*d+(i-.75)*4.4,33+j*4,3.4,3.4,'#9b7453','#644531');
        }
      }
    }
    // III and b6f are dimers, with a visible seam and two helical bundles.
    for(const f of [-1,1]){
      const px=b+f*d*.46, palette=chl?(f>0?leaf:pine):(f>0?teal:sea);
      domain(px,-26,d*.46,chl?9:21,palette,f*.1,3+f);
      bundle(px,d*.44,4,palette,2+f,-.08*f);
      domain(px,23,d*.43,chl?19:13,palette,-f*.12,1+f);
      domain(px+f*d*.14,chl?31:-36,d*.28,10,palette,.18*f,2);
      heme(px,-11,.33*f);
      if(f===1)cluster(px+.13*d,12);
    }
    // Bound H symbols travel with the ring. Free H⁺ moves only in the
    // aqueous pools / access paths, not alongside e⁻ across the bilayer.
    const u=s.driveTime, cycle=s.transport;
    const smooth=v=>(v=max(0,min(1,v)),v*v*(3-2*v));
    const loaded=smooth((cycle-.32)/.24), empty=smooth((cycle-.8)/.20);
    const travel=loaded-empty;
    const q0=a+.86*d, q1=b-.68*d;
    const qr=min(12,max(7.7,d*.31)), qx=q0+(q1-q0)*travel;
    const qy=-6+travel*12+1.3*sin(cycle*TAU*3)*sin(travel*Math.PI);
    const bind=.27, leave=.59, full=cycle>=bind&&cycle<leave;
    const pcCenter=(b+c)/2, pcx=pcCenter+sin(u*1.6)*min(w*.014,11), pcy=half+23;
    const carrier=['#d1edff','#89c4e8','#4384bd','#346898'];
    domain(pcx,pcy,small?10:14,small?9:11,carrier,.06,3.5);
    const start=a-.70*d,end=c-max((chl?.61:.39)*d,chl?(wide?47:22):16);
    const eIn=[[start,chl?68:-99],[start,chl?23:-46],[a-.28*d,-6],[q0,-6]];
    const eOut=[[q1,6],[b+.22*d,6],[b+.51*d,half+5],[pcx,pcy],
      [c-.65*d,half+7],[c-(chl?.49:.36)*d,-4],[end,-40],[end,-98]];
    const eNext=[[b,-12],...eOut.slice(1)];
    const inX=q0+min(6,d*.18),outX=q1+min(10,d*.24);
    const pumps=chl?[[[a+.09*d,40],[a+.09*d,66]]]:
      [a+.01*d,c+max(.56*d,17.5)].map(px=>[[px,-73],[px,83]]);
    const fromPool=[[inX,-95],[inX,-37],[q0,-14]];
    const toPool=[[q1,14],[outX,38],[outX,87]];
    ctx.save();
    if(!on)ctx.globalAlpha=.26;
    // Transport between the docks is by the quinol, not a free electron.
    ctx.save();
    path([[q0,-6],[q1,6]],'#fff9ec',4.8);
    ctx.setLineDash([3,4]);path([[q0,-6],[q1,6]],'#a27537',1.6);ctx.restore();
    arrow(eIn,blue);arrow(eOut,blue);
    const approach=eOut[2],k=9/Math.hypot(pcx-approach[0],pcy-approach[1]);
    arrow([[pcx+k*(approach[0]-pcx),pcy+k*(approach[1]-pcy)],[pcx,pcy]],blue,2.16,false);
    for(const route of pumps)arrow(route,red);
    ctx.globalAlpha*=cycle<.32?1:.45;arrow(fromPool,red,2.1);
    ctx.restore();
    ctx.save();ctx.globalAlpha=on?(cycle>=.56&&cycle<.8?1:.45):.13;
    arrow(toPool,red,2.1);ctx.restore();
    const protons=on?pumps.map((route,i)=>at(route,(chl?.64:.90)*((u*.48+i*.39)%1))):[];
    protons.forEach(([px,py])=>{
      ctx.save();
      if(px<qx)ctx.globalAlpha=smooth((Math.hypot(px-qx+qr+3.7,py-qy)-nr*.8)/nr);
      bead(px,py,true,nr);ctx.restore();
    });
    // A benzoquinone core with opposite oxygen sites and a folded lipid tail.
    // The tail bends slightly as the molecule travels between the two pockets.
    const tail=[[.49,.86],[.8,1.40],[1.55,1.16],[2.13,1.47],[2.76,.91],[3.21,1.09]]
      .map(([dx,dy],i)=>[qx+qr*dx,qy+qr*(dy+sin(u*2+i*.56)*i*.027-travel*i*.14)]);
    path(tail,'#fff9ed',4.1);path(tail,'#886032',2.5);
    const ring=Array.from({length:7},(_,i)=>[qx+qr*cos(i*TAU/6),qy+qr*sin(i*TAU/6)]);
    path(ring,'#fff',4);ctx.fillStyle=fill(qx-qr,qy-qr,qx+qr,qy+qr,'#fffce5',full?'#ffcf60':'#fff0b9','#e9a441');
    ctx.fill();path(ring,'#83501c',1.65);
    const lx=.239*w,ly=55;
    const pointer=[[qx,qy+qr],[qx+(lx-qx)*.65,half+8],[lx,ly-10]];
    path(pointer,'#fffffff2',3.2);path(pointer,'#86541a',1);
    for(const sign of [-1,1]){
      const k=(sign+1)/2;
      const hx=qx+sign*(qr+3.7),hy=qy;
      path([[qx+sign*qr,qy],[hx,hy]],'#80522e',1.6);
      disk(hx,hy,2.35,2.35,'#f9c9ad','#b25331');
      const take=.032+k*.091, drop=.702+k*.089;
      const eInStart=k*.108, eInEnd=.14+k*.108;
      const eOutStart=.59+k*.093,eOutEnd=.876+k*.093;
      if(cycle>=eInEnd&&cycle<leave){
        bead(qx+sign*.4*qr,qy, false,qr*.325,false);
      }else if(cycle>=leave&&cycle<eOutStart){
        // The second electron waits at the complex; cyt c/PC carries one at a time.
        bead(...eNext[0],false,nr*.57,false);
      }else if(on&&((cycle>=eInStart&&cycle<eInEnd)||(cycle>=eOutStart&&cycle<eOutEnd))){
        const arriving=cycle<.5, v=arriving?(cycle-eInStart)/(eInEnd-eInStart):(cycle-eOutStart)/(eOutEnd-eOutStart);
        const [eu,ev]=at(arriving?eIn:k?eNext:eOut,v);
        const radius=nr*(arriving?1-.7*smooth((v-.83)/.17):.32+.68*smooth(v/.13));
        const dist=min(...protons.map(([px,py])=>Math.hypot(eu-px,ev-py)));
        ctx.save();ctx.globalAlpha=min(1,max(0,dist/nr-1));
        bead(eu,ev,false,radius,radius>6.6);ctx.restore();
      }
      if(full){
        bead(hx,hy,true,narrow?5.5:small?6:6.9,'H');
      }else if(on&&cycle>=take&&cycle<drop){
        const arriving=cycle<bind;
        const v=arriving?(cycle-take)/(bind-take):(cycle-leave)/(drop-leave);
        const f=arriving?v:1-v, drift=smooth((f-.47)/.53);
        // Bow the second H⁺ track slightly, keeping the two labels apart.
        const px=(arriving?inX:outX)*(1-drift)+hx*drift+nr*k*.70*sin(v*Math.PI);
        const py=hy*f+(arriving?-95:87)*(1-f);
        bead(px,py,true,nr*(1-.24*drift));
      }
    }
    const qName=chl?'PQ':'Q',qn=full?qName+'H₂':qName;
    ctx.font='700 '+fs+'px '+font;
    const tagW=min(w*.135,max(28,ctx.measureText(qn).width+13));
    ctx.beginPath();ctx.roundRect(lx-tagW/2,ly-11,tagW,22,7);
    ctx.fillStyle=full?'#ffe4a7':'#fff7e4';ctx.fill();ctx.strokeStyle='#cd9e5a';ctx.lineWidth=.9;ctx.stroke();
    label(qn,lx,ly,'#74450e',fs,'center',false,tagW-6);
    label(chl?'PC':'Cyt c',pcCenter,pcy+21,'#225c92',fs-1);
    const re=on?ink:'#758682';
    if(chl){
      label('H₂O → O₂',a,89,re,fs,'center',true,.235*w);
      label('NADP⁺ → NADPH',c-.49*d,-120,re,fs,'center',true,w*.365);
      ctx.save();if(!s.enabled)ctx.globalAlpha=.30;
      for(const [u,dir] of [[a-.74*d,1],[c+max(.88*d,22),-1]]){
        label('光',u,-91,'#965906',fs);
        arrow([[u,-79],[u+dir*4,-62],[u-dir*2,-62],[u+dir*3,-31]],'#e6a117',3.15);
      }
      ctx.restore();
      label(wide?'光化学系Ⅱ':'PSⅡ',a+.25*d,-55,edge,fs,'center',true,w*.14);
      label(wide?'光化学系Ⅰ':'PSⅠ',c+.09*d,-55,edge,fs,'center',true,w*.10);
    }else{
      label('NADH → NAD⁺',max(a,fs*3.9),-120,re,fs,'center',true,w*.316);
      label('O₂ → H₂O',c,-120,re,fs);
      label('Ⅰ',a+.03*d,-92,edge,fs+1);
      label('Ⅳ',c+.02*d,-53,edge,fs+1);
    }
    label(chl?'b₆f':'Ⅲ',b+.42*d,chl?-55:-58,edge,fs+1);

    // Stator with a fixed lateral a subunit; c ring and shaft share a phase.
    const head=-70, phase=s.turns*TAU, radius=r*(chl?.91:.76);
    const stator=[[x+r*1.04,12],[x+r*1.2,-24],[x+r*1.16,head+7],[x+r*.71,head-16],[x,head-19]];
    path(stator,'#4f7468',6.8);path(stator,'#8fab9f',4.8);
    domain(x+r*1.08,0,r*.49,half+7,gray,.02);
    path([[x,0],[x,head]],'#b56720',r*.44);
    path([[x-1,0],[x-1,head]],'#f7b954',r*.31);
    for(const sign of [-1,1]){
      const strand=[];
      for(let j=0;j<=12;j++){
        const a=phase+j*.15+(sign>0?0:Math.PI);
        strand.push([x+sin(a)*r*.145,-22-j*3.5]);
      }
      path(strand,sign>0?'#b76520':'#ffe49e',2.4);
    }
    disk(x,0,radius,half+1,'#c77f30');
    const front=[];
    for(let i=0;i<s.n;i++){
      const site=s.site(i), z=sin(site.angle);
      if(z>-.2)front.push({u:x+cos(site.angle)*radius*.84,z,bound:site.bound});
    }
    const helix=radius*(chl?.196:.33);
    for(const {u,z,bound} of front.sort((a,b)=>a.z-b.z)){
      const g=fill(u-helix,0,u+helix,0,'#da822f','#ffe097','#ee9d38','#c47727');
      const dy=4*z,hh=half+1;
      ctx.beginPath();ctx.roundRect(u-helix,dy-hh,2*helix,2*hh,helix);
      ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#ae6421';ctx.lineWidth=.85;ctx.stroke();
      if(z>.18&&bound)bead(u,dy,true,min(3.2,helix*.68),false);
    }
    for(const i of [-1,1,0]){
      const u=x+i*r*.67,v=head+(i?0:3),palette=i?teal:purple;
      const opening=!i?s.opening(0):0;
      domain(u,v,r*.52,19,palette,i*.23,1.9+i);
      domain(u,v-9-opening*2,r*.52,12,palette,i*.17,3+i);
      domain(u,v+10+opening*2,r*.47,10,palette,-i*.24,2+i);
    }
    const inPath=[[x+r*1.4,68],[x+r*1.4,21],[x+radius*.99,6]];
    const outPath=[[x+radius*.99,-5],[x+r*1.56,-23],[x+r*1.56,-46]];
    ctx.save();if(!active)ctx.globalAlpha=.26;
    arrow(inPath,red);arrow(outPath,red);
    if(active)for(const route of [inPath,outPath])bead(...at(route,s.passage),true,nr);
    ctx.restore();
    label('ADP + Pi',x,-132,ink,fs,'center',true,w*.28);
    arrow([[x,-123],[x,-117]],active?'#478570':'#a0b5ac',2,false);
    label('ATP',x,-105,active?'#116947':'#7c8985',fs+2);
    if(active&&s.atp>0&&s.phase<.62){
      ctx.save();ctx.globalAlpha=1-s.phase/.62;
      disk(x+fs*1.7+s.phase*12,-105-s.phase*11,3.5,3.5,'#e6a138');ctx.restore();
    }
    // Keep concentration cues in their own bands, clear of labels and paths.
    const n=max(3,Math.round(w/94));
    for(const upper of [true,false]){
      const count=upper?n:Math.round(n*(1+1.7*s.gradient));
      const cols=upper?count:Math.ceil(count/2);
      for(let i=0;i<count;i++){
        const j=i%cols,row=Math.floor(i/cols);
        const u=(j+.36+row*.28)*w*(upper?.73:1)/cols+1.5*sin(i*1.47+t);
        const v=(upper?34-mid:h-mid-43+row*13)+2.4*cos(i*3.7+t*1.6);
        bead(u,v,true,small?3.7:4.4,false);
      }
    }
    const delta=s.gradient>.01;
    for(const upper of [true,false]){
      const y=(upper?15:h-15)-mid;
      label(upper?s.config.low:s.config.high,11,y,ink,fs,'left');
      label(delta?(upper?'H⁺ が少ない':'H⁺ が多い'):'H⁺ 濃度は同じ',w-11,y,'#914538',fs-1,'right');
    }
    ctx.restore();
  };
})();
