// Fo viewed from F1. Draw the two membrane-normal half-channels as separate
// bent paths in the picture plane. The whole system shares the engine phase.
(() => {
  'use strict';
  const tau = Math.PI * 2;
  const family = 'system-ui,-apple-system,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
  window.drawATPChannel = (c,w,h,s) => {
    if (w<60 || h<100) return;
    c.save();
    c.clearRect(0,0,w,h);
    const small=w<420, tiny=w<300, size=tiny?11:small?12:14;
    // Leave enough space for the two half-channels on the right. The
    // relative diameter is illustrative, as are the size of H+ and the cleft.
    const chl=s.n===14, unit=Math.min((w-16)/3.38,(h-69)/2.26);
    const r=unit*(chl?1:.83), y=h/2, x=w/2-unit*.51;
    const ink='#244d44', active=s.rate>0;
    const pr=Math.min(10.3,unit*.085), siteR=r*(chl?.902:.882);
    const radial=(a,radius)=>[x+radius*Math.cos(a),y+radius*Math.sin(a)];
    const E=radial(s.entry,siteR), X=radial(s.exit,siteR);
    const edge=x+r, gateX=edge+.79*unit, beginY=47, endY=h-47;
    const pathA=[[gateX,beginY],[gateX,y-r*.35],[edge+.52*unit,y-r*.31],E];
    const pathB=[X,[edge+.52*unit,y+r*.31],[gateX,y+r*.35],[gateX,endY]];
    // Tick k releases site k and fills site k+1 by the end of that tick.
    // The chosen H+ travels in, stays on that same site for n−1 ticks,
    // then travels out. Track a new arrival only after the release.
    const tick=s.protons, step=tick%(s.n+1), progress=s.passage;
    const selectedIndex=(tick-step+1)%s.n;
    const vacantIndex=(tick+1)%s.n;
    function grad(a,b,...colors){
      const g=c.createLinearGradient(...a,...b);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
      return g;
    }
    function label(t,xx,yy,color=ink,sz=size,bold=700,max=w-10){
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
      c.font=bold+' '+sz+'px '+family;c.fillText(t,xx,yy,max);
    }
    function oval(px,py,rx,ry,fill,stroke,width=1,az=0){
      c.beginPath();c.ellipse(px,py,rx,ry,az,0,tau);c.fillStyle=fill;c.fill();
      if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
    }
    function path(pts,color,width){
      c.beginPath();c.moveTo(...pts[0]);c.bezierCurveTo(...pts[1],...pts[2],...pts[3]);
      c.strokeStyle=color;c.lineWidth=width;c.stroke();
    }
    function onPath(pts,t){
      const u=1-t;
      return [0,1].map(i=>u*u*u*pts[0][i]+3*u*u*t*pts[1][i]+3*u*t*t*pts[2][i]+t*t*t*pts[3][i]);
    }
    function tip(p,a,d,color){
      c.save();c.translate(...p);c.rotate(a);c.fillStyle=color;c.beginPath();c.moveTo(d*.6,0);
      c.lineTo(-d*.69,-d*.55);c.lineTo(-d*.45,0);c.lineTo(-d*.69,d*.55);c.closePath();c.fill();c.restore();
    }
    function ion(pos,focus=false){
      const [px,py]=pos;
      if(focus){
        const halo=pr+Math.min(5,pr*.58);
        oval(px,py,halo,halo,'#fffffffa','#007d73',Math.min(3,pr*.36));
      }
      const tg=c.createRadialGradient(px-.28*pr,py-.4*pr,0,px,py,pr);
      tg.addColorStop(0,'#ff9786');tg.addColorStop(.65,'#ef6251');tg.addColorStop(1,'#cb463d');
      oval(px,py,pr,pr,tg,'#fff9f8',1.1);
      c.beginPath();c.moveTo(px-pr*.4,py);c.lineTo(px+pr*.4,py);
      c.moveTo(px,py-pr*.4);c.lineTo(px,py+pr*.4);c.lineWidth=pr*.2;c.strokeStyle='#fff';c.stroke();
    }
    c.lineCap='round';c.lineJoin='round';
    c.fillStyle=grad([0,0],[0,h],'#f2f9f6','#fdfefd','#f2f9f6');c.fillRect(0,0,w,h);
    // A quiet field of lipid heads sets off the rotating ring.
    const spacing=Math.max(16,unit*.145);
    c.beginPath();
    for(let j=0;j<h/spacing+1;j++)for(let i=0;i<w/spacing+1;i++){
      const xx=spacing*(i+(j%2)*.5+.08*Math.cos(5*i+2*j));
      const yy=spacing*(j+.1*Math.sin(3*i+4*j));
      if(yy<31||yy>h-31||Math.hypot(xx-x,yy-y)<r*1.21 ||
        Math.hypot((xx-gateX)/.76,yy-y)<unit*1.12)continue;
      const radius=spacing*(.29+.032*Math.sin(i+5*j));
      c.moveTo(xx+radius,yy);c.arc(xx,yy,radius,0,tau);
    }
    c.fillStyle='#98cbba18';c.fill();c.strokeStyle='#8cc6b61c';c.lineWidth=.7;c.stroke();

    // Subunit a hugs the rotor. Two grooves face the ring but stay separated.
    c.save();c.translate(edge,y);c.scale(unit,unit);
    c.beginPath();c.moveTo(-.27,-.72);
    c.bezierCurveTo(-.12,-.96,.38,-.98,.55,-.86);
    c.bezierCurveTo(.93,-.95,1.20,-.55,1.12,-.26);
    c.bezierCurveTo(1.26,-.10,1.18,.18,1.12,.25);
    c.bezierCurveTo(1.15,.69,.95,.89,.60,.84);
    c.bezierCurveTo(.28,1.02,-.06,.87,-.24,.67);
    c.bezierCurveTo(.09,.25,.05,-.34,-.27,-.72);
    c.closePath();
    c.fillStyle=grad([.27,-.94],[.88,.97],'#b6d6cc','#648d83','#406c65','#76998f');
    c.fill();c.lineWidth=1.2/unit;c.strokeStyle='#50796f';c.stroke();
    c.clip();
    for(const side of [-1,1]){
      const g=grad([.17,side*.89],[.23,side*.38],'#d6eee55c','#27574e30');
      oval(.23,side*.70,.43,.15,g,'#44736638',.012,side*.14);
      oval(.16,side*.76,.23,.037,'#ddf2e864',null,0,side*.19);
      oval(1.02,side*.36,.105,.31,'#9fc6b834','#24494026',.009,side*.23);
    }
    c.restore();

    // Cross section of each c hairpin. A continuous amber outline pairs
    // the two transmembrane helices; only the outer helix carries H+.
    const aperture=r*(chl?.485:.385), innerR=r*(chl?.61:.54), outerR=r*(chl?.836:.80);
    const innerWidth=innerR*Math.tan(s.pitch/2), outerWidth=outerR*Math.tan(s.pitch/2);
    const sites=Array.from({length:s.n},(_,i)=>s.site(i));
    oval(x,y+3,r*1.012,r*1.012,'#9d531b24');
    oval(x,y,r*.982,r*.982,grad([x,y-r],[x,y+r],'#e8a245','#b56521','#985222'),'#b1682c');
    for(const p of sites){
      c.save();c.translate(x,y);c.rotate(p.angle);
      const ri=innerR, ro=outerR, hi=innerWidth*.96, ho=outerWidth*.95;
      const offset=hi*.22;
      const g=grad([aperture,-hi],[r,ho],'#fff0b9','#ffca62','#ec8c2f');
      c.beginPath();c.moveTo(ri,offset-hi);
      c.bezierCurveTo(ri+.06*r,offset-hi,ro-.06*r,-ho,ro,-ho);
      c.bezierCurveTo(r*1.06,-ho,r*1.09,ho,ro,ho);
      c.bezierCurveTo(ro-.10*r,ho,ri+.04*r,offset+hi,ri,offset+hi);
      c.bezierCurveTo(aperture-.06*r,offset+hi,aperture-.06*r,offset-hi,ri,offset-hi);
      c.fillStyle=g;c.fill();c.strokeStyle='#af5e1d';c.lineWidth=1;c.stroke();

      function helix(px,py,rx,ry){
        const col=grad([px-rx,py-ry],[px+rx,py+ry],'#fff0ba','#ffb542','#cf6925');
        oval(px,py,rx,ry,col,'#c77a26',.85);
        c.beginPath();c.ellipse(px,py,rx*.79,ry*.8,0,-2.86,-.54);
        c.lineWidth=Math.min(2,rx*.17);c.strokeStyle='#fff1b4';c.stroke();
        oval(px,py,rx*.51,ry*.54,'#e68b2ac9','#d97b22',.7);
        oval(px,py+ry*.07,rx*.37,ry*.37,'#ffc15f');
      }
      helix(ri,offset,ri-aperture-.017*r,hi*.80);
      helix(ro-.016*r,0,r-ro-.016*r,ho*.82);
      oval(siteR,0,pr*1.14,pr*1.14,'#aa591e','#ffd581',1);
      c.restore();
    }
    oval(x,y,aperture,aperture,grad([x,y-aperture],[x,y+aperture],'#fff5dd','#fffcf4'),'#ca8128',1.2);
    const arrowColor=active?'#ad5b14':'#8b928c';
    c.save(); c.globalAlpha=active?1:.45;
    const outer=r*1.103;
    c.beginPath();c.arc(x,y,outer,-.94,-4.95,true);
    c.strokeStyle=arrowColor;c.lineWidth=2.7;c.stroke();
    tip(radial(-4.95,outer),-4.95-Math.PI*.5,11,arrowColor);
    c.restore();
    const titleSize=Math.min(small?12:15,aperture*.43);
    label('cリング',x,y-titleSize*.56,'#774011',titleSize,700,aperture*1.75);
    label('c × '+s.n,x,y+titleSize*.68,'#874714',titleSize,700,aperture*1.55);
    label('a（固定）',edge+unit*.58,y,'#fff',small?11:14,700,unit*.99);
    // The green channel walls terminate at distinct mouths. Arrows indicate
    // the direction of net transport only when synthesis is proceeding.
    const channel=pr*2.05+3;
    for(const pts of [pathA,pathB]){
      path(pts,'#528779',channel+3);path(pts,'#d7f0e8',channel);
      if(active){
        path(pts,'#94baae',1.5);
        for(const t of [.24,.67]){
          const u=onPath(pts,t),v=onPath(pts,t+.01);
          tip(u,Math.atan2(v[1]-u[1],v[0]-u[0]),pr*.99,'#3f806f');
        }
      }
    }
    let tracked;
    sites.forEach((p,i)=>{
      if(i!==vacantIndex){
        const loc=radial(p.angle,siteR);
        if(i===selectedIndex && step>0 && step<s.n)tracked=loc;
        else ion(loc);
      }
    });
    const inlet=onPath(pathA,progress),outlet=onPath(pathB,progress);
    if(step===0)tracked=inlet;else ion(inlet);
    if(step===s.n)tracked=outlet;else ion(outlet);
    if(tracked)ion(tracked,true);
    const labelW=Math.min(size*12,w*.53), gateLabelX=Math.min(gateX,w-labelW/2-7);
    label(s.config.high+'から入口へ',gateLabelX,16,'#a04436',size,700,labelW);
    label('出口から'+s.config.low+'へ',gateLabelX,h-16,'#155f55',size,700,labelW);
    c.restore();
  };
})();
