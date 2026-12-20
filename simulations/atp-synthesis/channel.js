// Fo viewed from F1. Draw the two membrane-normal half-channels as separate
// bent paths in the picture plane. The whole system shares the engine phase.
(() => {
  'use strict';
  const tau = Math.PI * 2;
  const family = 'system-ui,-apple-system,"Hiragino Sans","Noto Sans CJK JP",sans-serif';
  window.drawATPChannel = (c,w,h,s) => {
    if (!w || !h) return;
    c.save();
    c.clearRect(0,0,w,h);
    const small=w<420, tiny=w<300, size=tiny?11:small?12:14;
    const r=Math.min((w-18)/3.44,(h-75)/2.32), x=w/2-r*.56, y=h/2;
    const ink='#244d44', active=s.rate>0;
    const pr=Math.min(10.2,r*(s.n===8?.111:.093));
    const entry=s.entry, exit=s.exit;
    const radial=(a,radius)=>[x+radius*Math.cos(a),y+radius*Math.sin(a)];
    const E=radial(entry,r*.846), X=radial(exit,r*.846);
    const gateX=x+1.87*r, beginY=46, endY=h-46;
    const pathA=[[gateX,beginY],[gateX,y-r*.47],[x+1.49*r,y-.30*r],E];
    const pathB=[X,[x+1.49*r,y+.30*r],[gateX,y+r*.47],[gateX,endY]];
    const progress=s.passage;
    // Follow one incoming H+ for one complete entry, transit and release.
    // The next demonstration begins at a new arrival, not by teleporting
    // the released particle across the a-subunit gap.
    const step=s.protons%(s.n+1), selected=Math.floor(s.turns*s.n/(s.n+1));
    const selectedIndex=(selected+1)%s.n;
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
        oval(px,py,pr+6,pr+6,'#ffffffed','#008c83',2.8);
      }
      const tg=c.createRadialGradient(px-.28*pr,py-.4*pr,0,px,py,pr);
      tg.addColorStop(0,'#ff9786');tg.addColorStop(.65,'#ef6251');tg.addColorStop(1,'#cb463d');
      oval(px,py,pr,pr,tg,'#fff9f8',1.1);
      c.beginPath();c.moveTo(px-pr*.4,py);c.lineTo(px+pr*.4,py);
      c.moveTo(px,py-pr*.4);c.lineTo(px,py+pr*.4);c.lineWidth=pr*.2;c.strokeStyle='#fff';c.stroke();
    }
    c.lineCap='round';c.lineJoin='round';
    c.fillStyle=grad([0,0],[0,h],'#f2f9f6','#fdfefd','#f2f9f6');c.fillRect(0,0,w,h);
    // Head-group pattern outlines the surrounding membrane in plan view.
    const spacing=Math.max(17,r*.153);
    for(let j=0;j<h/spacing+1;j++)for(let i=0;i<w/spacing+1;i++){
      const xx=spacing*(i+(j%2)*.5),yy=spacing*j;
      if(Math.hypot(xx-x,yy-y)<r*1.18 || Math.hypot((xx-gateX)/.7,yy-y)<r*1.22)continue;
      oval(xx,yy,spacing*.31,spacing*.31,'#9acbbb1e','#8cc6b622',.75);
    }
    // a surrounds the two separate channels and remains fixed against the rotor.
    const far=x+2.18*r;
    c.beginPath();c.moveTo(x+.78*r,y-.74*r);
    c.bezierCurveTo(x+1.04*r,y-.96*r,x+1.62*r,y-.91*r,x+1.8*r,y-.77*r);
    c.bezierCurveTo(far,y-.7*r,far+.08*r,y-.26*r,far-.025*r,y);
    c.bezierCurveTo(far+.1*r,y+.41*r,far-.11*r,y+.69*r,x+1.79*r,y+.76*r);
    c.bezierCurveTo(x+1.56*r,y+.93*r,x+.93*r,y+.89*r,x+.78*r,y+.75*r);
    c.quadraticCurveTo(x+1.26*r,y,x+.78*r,y-.74*r);
    c.closePath();c.fillStyle=grad([x+r,y-r],[far,y+r],'#c1d7cf','#7d9f96','#658980');
    c.fill();c.strokeStyle='#64877d';c.lineWidth=1.7;c.stroke();
    oval(x+1.46*r,y-.72*r,.27*r,.064*r,'#e4f4eb47',null,0,.13);
    // Two concentric helical bundles per c-ring, seen from above.
    oval(x,y+3,r*1.007,r*1.007,'#c879281b');
    oval(x,y,r*.98,r*.98,'#c8752e','#ac6026',1);
    const rr=.695*r, thick=.30*r, spread=rr*Math.tan(s.pitch/2)*1.04;
    const sites=Array.from({length:s.n},(_,i)=>s.site(i));
    for(const p of sites){
      const a=p.angle;
      c.save();c.translate(x,y);c.rotate(a);
      const shell=grad([r*.42,-spread*.9],[r*.91,spread*.65],'#fff2be','#ffc96e','#ed9c42');
      oval(rr,0,thick,spread,shell,'#ba6e25',1.2);
      oval(r*.6,0,r*.13,Math.min(spread*.76,r*.17),'#f8b457','#dc8832',.8);
      oval(r*.573,-.025*r,r*.074,Math.min(spread*.36,r*.08),'#ffe6a1');
      oval(r*.846,0,pr*1.11,pr*1.11,'#e89037','#ad6528');
      c.restore();
    }
    oval(x,y,.441*r,.441*r,'#fefaf1','#d7954d',1.5);
    const arrowColor=active?'#ad5b14':'#8b928c';
    c.save(); c.globalAlpha=active?1:.45;
    const outer=r*1.103;
    c.beginPath();c.arc(x,y,outer,-.94,-4.95,true);
    c.strokeStyle=arrowColor;c.lineWidth=2.7;c.stroke();
    tip(radial(-4.95,outer),-4.95-Math.PI*.5,11,arrowColor);
    c.restore();
    label('cリング',x,y-7,'#794721',small?12:15,700,.8*r);
    label(s.n+'個',x,y+12,'#965620',small?12:15);
    label('a（固定）',x+1.61*r,y,'#fff',small?11:14,700,r*1.03);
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
      if(p.bound){
        const loc=radial(p.angle,r*.846);
        if(i===selectedIndex && step>0 && step<s.n)tracked=loc;
        else ion(loc);
      }
    });
    const inlet=onPath(pathA,progress),outlet=onPath(pathB,progress);
    if(step===0)tracked=inlet;else ion(inlet);
    if(step===s.n)tracked=outlet;else ion(outlet);
    if(tracked)ion(tracked,true);
    const gateLabelX=Math.min(gateX,w-(tiny?65:small?74:95));
    label(s.config.high+'から入口へ',gateLabelX,15,'#a64937',size,700,small?w*.53:w*.45);
    label('出口から'+s.config.low+'へ',gateLabelX,h-15,'#155f55',size,700,small?w*.53:w*.45);
    c.restore();
  };
})();
