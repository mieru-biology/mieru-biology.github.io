// Colonial invertebrates. Only the rigid skeletons are cached. The paired
// arms of each zooid and the individual polyps react to the passing current.
(() => {
  'use strict';
  const {sin,cos,abs,PI,sqrt,hypot,max,min}=Math, tau=2*PI;
  const skeletons=new Map(), cells=[], cups=[];
  function close(c){
    const m=c.getTransform();return hypot(m.a,m.b)>1.65;
  }
  function draw(c,p,fill,edge,width=.4){
    if(typeof p==='string')p=new Path2D(p);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(p)}
  }
  function oval(c,x,y,w,h,color,rot=0){
    c.beginPath();c.ellipse(x,y,w,h,rot,0,tau);c.fillStyle=color;c.fill();
  }
  function ramp(g,...ink){
    ink.forEach((v,i)=>g.addColorStop(i/(ink.length-1),v));return g;
  }
  function plate(c,key,x,y,w,h,paint){
    const m=c.getTransform(), density=hypot(m.a,m.b)>1.65?6:1.65;
    const tag=key+density;
    let layer=skeletons.get(tag);
    if(!layer){
      const W=Math.ceil(w*density),H=Math.ceil(h*density);
      layer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(W,H):
        typeof document!=='undefined'?document.createElement('canvas'):new c.canvas.constructor(W,H);
      layer.width=W;layer.height=H;
      const ctx=layer.getContext('2d');
      ctx.scale(W/w,H/h);ctx.translate(-x,-y);
      ctx.lineJoin=ctx.lineCap='round';
      paint(ctx);skeletons.set(tag,layer);
    }
    c.drawImage(layer,x,y,w,h);
  }

  // A stipe of a two-branched graptolite. The oblique thecae share the
  // dorsal canal. Their openings point towards the growing end of the branch.
  function axis(x){return -.00135*x*x+.13*x}
  for(let i=0;i<14;i++){
    const x=2+i*7.28;
    cups.push({x,y:axis(x),r:.13-.0027*x,k:.79+.21*sin(.34+i*.18)});
  }
  function stipe(c){
    const canal=new Path2D();
    canal.moveTo(0,-2.2);canal.quadraticCurveTo(55,5.3,110,-2.2);
    canal.lineTo(106,2.4);canal.quadraticCurveTo(53,13,0,2.4);canal.closePath();
    draw(c,canal,ramp(c.createLinearGradient(0,-2,0,8),'#ffe9a1','#b16b31','#652f22','#351e21'),'#351b1a',.68);
    for(let i=cups.length-1;i>=0;i--){
      const {x,y,r,k}=cups[i];
      c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);
      const tube=new Path2D('M-3 2 Q3 -1 11 3 L16 10 Q14 13 9 14 Q6 8 -3 8Z');
      draw(c,tube,ramp(c.createLinearGradient(10,3,4,11),
        '#311e24','#854031','#efb66a','#af6136','#44232a'),'#452227',.55);
      c.clip(tube);
      // Slanted growth increments (fuselli) follow the wall right up to the lip.
      for(let j=-3;j<13;j++){
        const t=j*.78,a=.13*sin(i*11+j*4);
        const lamina=new Path2D();lamina.moveTo(-3+t*1.4,7+t*.72);
        lamina.quadraticCurveTo(3+t*1.18,8.5+t*.61+a,6+t,1.5+t*.68);
        draw(c,lamina,null,'#4c1c26a0',.31);
        c.save();c.translate(.17,.24);draw(c,lamina,null,'#fff3c083',.2);c.restore();
      }
      draw(c,'M0 4 Q9 4 13 12 M2 5 Q8 6 10 11',null,'#ffda8a9e',.42);
      for(let j=0;j<60;j++){
        const f=9.73*j+i;
        oval(c,6+9.33*sin(3*f),7+6.6*cos(f),.09+.12*abs(sin(f*17)),.08,
          j%3?'#46232f91':'#fff6c482',.46*sin(f));
      }
      draw(c,'M5 13 Q13 10 16 7',null,'#512135aa',1.13);
      c.restore();
      c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);
      oval(c,12.35,11.7,4.48,1.72,'#f7c579',-.54);
      oval(c,12.35,11.85,3.83,1.21,'#391d20',-.54);
      draw(c,'M8.6 13.6 Q10.2 15.6 16.1 10.4',null,'#ffe5a0',.45);
      c.restore();
    }
    draw(c,'M0 -1.3 Q55 6.2 109 -1.65',null,'#ffedaae6',.72);
    draw(c,'M0 .25 Q55 7.6 108 -.36',null,'#4a2935e8',.63);
  }
  function zooids(c,t,action,effort,side,seed){
    const arms=new Path2D(),fans=new Path2D(),heads=new Path2D(),shine=new Path2D(),fringe=new Path2D();
    const fine=close(c);
    // Turn the flow into each branch's local coordinates. The two branches
    // are mirrored, but the individual feeding fans bend downstream together.
    const stream=side*sin(.83*t+seed);
    for(let i=0;i<cups.length;i++){
      const {x,y,r,k}=cups[i], phase=t*1.85+seed-i*.61+side;
      const open=(.78+.19*sin(i*14.71+seed)+.09*sin(i*3.14+side+t*2.2))*(1-action*(.81+.12*sin(i*2.14)));
      const flow=sin(phase)*(.7+effort*.42)+1.24*stream+.36*sin(t*.93+i*.36);
      const dx=cos(r)*k,dy=sin(r)*k;
      const X=x+12.35*dx-11.71*dy,Y=y+12.35*dy+11.71*dx;
      const u=X+(1.55+flow*.64)*open,v=Y+4.28*open;
      arms.moveTo(X,Y);arms.quadraticCurveTo(X+.36,Y+open*3,u,v);
      heads.moveTo(u+1.51*open,v);heads.ellipse(u,v,1.51*open,1.22*open,-.49,0,tau);
      for(const d of [-1,1]){
        const bend=flow+d*(2.7+.8*cos(phase*.87));
        const l=(5.9-d*.87+.41*sin(i*9.7))*open;
        const vx=(1.8+bend)*open,vy=l;
        const mx=(1+d*2.45+flow*.2)*open,my=.48*l;
        arms.moveTo(u,v);arms.quadraticCurveTo(u+mx,v+my,u+vx,v+vy);
        shine.moveTo(u,v-.36);shine.quadraticCurveTo(u+mx,v+my-.36,u+vx,v+vy-.24);
        const teeth=fine?10:6;
        for(let n=1;n<=teeth;n++){
          const p=n/(teeth+1), q=2*(1-p)*p;
          const a=u+mx*q+vx*p*p, b=v+my*q+vy*p*p;
          const len=(1.13+.88*sin(p*PI))*open;
          const tx=a+(d+.33*flow)*len,ty=b+len*(.64+.23*cos(t*3.1-p*5+i));
          fans.moveTo(a,b);fans.quadraticCurveTo(a+d*len*.78,b-.12,tx,ty);
          if(fine){fringe.moveTo(tx+.14,ty);fringe.arc(tx,ty,.14,0,tau)}

        }
      }
    }
    if(fine)draw(c,fans,null,'#5c2d2bb8',.44);
    draw(c,fans,null,'#fff0b9eb',fine?.24:.39);
    if(fine)draw(c,fringe,'#fff0c5');
    draw(c,arms,null,'#632f22d6',1.37);
    draw(c,arms,null,'#f2bd74',.92);
    draw(c,heads,'#dc904e','#ffefaa',.37);
    draw(c,shine,null,'#ffeeb4',.38);
  }
  function graptolite(c,t,{yaw=0,action=0,effort=0,seed=0}){
    const a=yaw*.69+.08*sin(t*.83+seed), ca=cos(a),sa=sin(a);
    c.translate(0,-27);
    const filament=new Path2D();
    filament.moveTo(0,1);
    filament.bezierCurveTo(1,-8,2*sin(t+seed),-17,5*cos(t*.78+seed),-28);
    draw(c,filament,null,'#341b18',1.23);
    draw(c,filament,null,'#f8d89c',.52);
    for(const side of (sa<0?[1,-1]:[-1,1])){
      c.save();
      const scale=1+side*.086*sa;
      c.transform(side*ca*scale,.109*side*sa,-.095*sa,scale,0,0);
      c.rotate(.551+.025*sin(t*.71+seed+side*.6));
      plate(c,'stipe',-4,-4,117,23,stipe);
      zooids(c,t,action,effort,side,seed);
      c.restore();
    }
    draw(c,'M-.4 -12 Q-3 -2 -3.9 9 Q0 11 3.8 9 Q2 -4 -.4 -12Z',
      ramp(c.createLinearGradient(-4,0,4,0),'#36232c','#95502f','#ffce78','#a85832','#44212a'),'#402626',.52);
    for(let i=0;i<9;i++){
      const w=.7+i*.31,y=i*1.78-6;
      const ridge=new Path2D();ridge.moveTo(-w,y);ridge.quadraticCurveTo(0,y+.95,w,y);
      draw(c,ridge,null,'#48222da3',.46);
    }
    oval(c,0,9.4,3.7,1.18,'#421e20');
    oval(c,-.5,9,2,.68,'#efaf69');
  }

  // The corallite walls are shared edges of a slightly uneven hexagonal
  // mesh. Map the mesh onto a dome before projecting it towards the viewer.
  function project(u,v){
    u+=.011*sin(35*u+17*v)+.008*sin(88*v+39*u);
    v+=.012*sin(43*v-29*u)+.008*cos(73*u-17*v);
    const r=hypot(u,v),angle=min(1,r)*PI*.5;
    const factor=sin(angle)/(r||1);
    const px=u*factor,py=v*factor;
    const irregular=1+.012*sin(px*14+py*5.2)+.019*cos(py*9-px*6);
    return [91*px*irregular,64*py*irregular-2,cos(angle)];
  }
  function makeCells(){
    const s=.089;
    for(let j=-8;j<=8;j++)for(let i=-7;i<=7;i++){
      const u=(i+(j%2)*.5)*sqrt(3)*s,v=j*s*1.5;
      if(hypot(u,v)>1.057)continue;
      const [x,y,z]=project(u,v);
      if(y>38+17*z+3.8*cos(x*.18))continue;
      const corners=[];
      for(let k=0;k<6;k++){
        const a=PI/6+k*PI/3;
        corners.push(project(u+s*cos(a),v+s*sin(a)));
      }
      const seed=i*11.227+j*4.313+sin(i*j*3.13+i*.75-j*.45)*4.24;
      const active=z>.11&&y<43&&sin(5*seed)>-.12;
      cells.push({x,y,z,seed,corners,active});
    }
    cells.sort((a,b)=>a.z-b.z);
  }
  function cellPath({x,y,corners},k,dx=0,dy=0){
    const p=new Path2D();
    corners.forEach(([X,Y],i)=>{
      const a=x+dx+(X-x)*k,b=y+dy+(Y-y)*k;
      if(i)p.lineTo(a,b);else p.moveTo(a,b);
    });
    p.closePath();return p;
  }
  function corallum(c){
    const foot='M-90 13 Q-92 42 -72 49 L-73 51 Q-54 61 -36 61 L-34 63 Q-16 68 8 66 L17 67 25 64 Q46 64 58 58 L70 56 Q86 50 89 16Z';
    draw(c,foot,ramp(c.createLinearGradient(0,19,0,68),'#a7784a','#674532','#422f29','#211e20'));
    c.save();c.clip(new Path2D(foot));
    for(let i=-21;i<=21;i++){
      const x=i*4.38+sin(i*3.81);
      const ridges=new Path2D();ridges.moveTo(x,24);ridges.quadraticCurveTo(x,54,.66*x,69);
      draw(c,ridges,null,'#1e161a63',1.6);
      c.save();c.translate(1.38,0);draw(c,ridges,null,'#fac78755',.81);c.restore();
    }
    for(let i=0;i<25;i++){
      const line=new Path2D();
      line.moveTo(-97,16+1.37*i);line.quadraticCurveTo(-12,54+1.4*i,101,13+1.2*i);
      draw(c,line,null,i%3?'#1e191b70':'#ac856280',.45+.46*abs(sin(i*28)));
    }
    for(let i=0;i<2300;i++){
      const x=97*sin(i*1.365), y=24+48*abs(sin(4.937*i));
      const w=.14+.74*abs(sin(73.172*i));
      oval(c,x,y,w,w*.73,i%3?'#1a132181':'#fcbc7638');
    }
    c.restore();
    for(const cell of cells){
      const {x,y,z,seed}=cell;
      const light=min(1,max(0,.52+z*.27-y*.007-x*.002+.081*sin(seed*35)));
      const warm=sin(seed*2)>.2;
      const tone=(r,g,b)=>'rgb('+[r,g,b].map(x=>Math.round(x*light)).join(',')+')';
      const wall=cellPath(cell,1.046);
      draw(c,wall,warm?tone(241,161,87):tone(235,140,83),tone(255,212,136),.67);
      const bowl=cellPath(cell,.867);
      draw(c,bowl,ramp(c.createLinearGradient(x,y-6,x,y+6),
        tone(84,35,38),tone(156,57,39),tone(244,149,76)),tone(110,43,33),.45);
      draw(c,cellPath(cell,.63,-.2*z,-.26*z),tone(93,36,35),tone(203,87,50),.44);
      draw(c,cellPath(cell,.46),tone(55,28,34),tone(124,52,46),.45);
      for(let i=0;i<6;i++){
        const [A,B]=cell.corners[i],u=A-x,v=B-y;
        const stria=new Path2D();
        stria.moveTo(x+u*.47,y+v*.47);stria.lineTo(x+u*.83,y+v*.83);
        draw(c,stria,null,'#43172588',.42);
      }
      // Recess the mural pores below the calice rim. The irregularly
      // spaced dark openings occur inside shared walls, not on the crest.
      if(z>.32){
        for(let j=0;j<6;j++){
          if(sin(seed*2.58+j*1.42)<-.42)continue;
          const [a,b]=cell.corners[j],[u,v]=cell.corners[(j+1)%6];
          const r=.5+.16*cos(seed+j*42),ang=Math.atan2(v-b,u-a);
          const px=x+.736*(a+r*(u-a)-x),py=y+.736*(b+r*(v-b)-y);
          oval(c,px,py+.21,.62*z+.11,.45*z+.08,'#ffe4a29e',ang);
          oval(c,px,py,.5*z+.108,.31*z+.12,'#461723ed',ang);
        }
        for(let j=0;j<2;j++)
          draw(c,cellPath(cell,.52+j*.061),null,j?'#ffd89c5e':'#501a237d',.18);
      }
      const border=cellPath(cell,.92,.15,-.36);
      draw(c,border,null,tone(255,205,127),.58);
      for(let n=0;n<11;n++){
        const [a,b]=cell.corners[n%6], [A,B]=cell.corners[(n+1)%6];
        const p=(sin(n*39+seed)+1)*.5,k=.86+.13*cos(n*5.18);
        const h=x+(a+(A-a)*p-x)*k,j=y+(b+(B-b)*p-y)*k;
        oval(c,h,j,.17+.24*abs(cos(seed+n)),.27,n%3?'#ffe6a59c':'#421c25a6');
      }
    }
    c.save();c.globalCompositeOperation='source-atop';
    const relief=ramp(c.createRadialGradient(-26,-27,8,-10,-27,101),
      '#ffd17315','#4b212000','#230f206d');
    c.fillStyle=relief;c.fillRect(-100,-74,200,148);c.restore();
  }
  function coral(c,t,{yaw=0,effort=0,action=0,seed=0}){
    if(!cells.length)makeCells();
    c.transform(1-.067*yaw*yaw,0,-.028*yaw,1,0,0);
    plate(c,'coral',-100,-74,200,148,corallum);
    const arms=new Path2D(),tips=new Path2D(),mouths=new Path2D(),throats=new Path2D(),stems=new Path2D();
    const fine=close(c),pleats=new Path2D(),highlights=new Path2D(),shadow=new Path2D();
    for(const cell of cells){
      if(!cell.active)continue;
      const {x,y,z}=cell, q=cell.seed+seed;
      const wave=sin(1.61*t+.037*x-.015*y+seed);
      const drift=wave*(1.24+effort)+.48*cos(t*.89+q);
      const pulse=sin(1.12*t-.064*x-.028*y+seed);
      const retract=min(.97,action*(.7+.23*sin(.048*x+q*.01))+.31*max(0,pulse)**8);
      const k=(.84+.12*cos(t*1.6+q)+.09*sin(q*15))*(1-retract);
      const nx=x/91,ny=(y+2)/64;
      const a=x+(4*nx+drift)*k,b=y+(4*ny-.9)*k;
      stems.moveTo(x,y);stems.lineTo(a,b);
      const angle=Math.atan2(ny,nx);
      const w=3*k,h=w*(.33+.67*z);
      mouths.moveTo(a+h*cos(angle),b+h*sin(angle));mouths.ellipse(a,b,h,w,angle,0,tau);
      throats.moveTo(a+k,b);throats.ellipse(a,b,k,k*.78,0,0,tau);
      // Petrified Favosites polyps from the Canadian Silurian preserve
      // twelve retracted tentacles (Nature 316, 142, 1985). Extension and
      // the small travelling contraction below are illustrative.
      if(fine){
        shadow.moveTo(a+3.6*k,b+1.8*k);
        shadow.ellipse(a,b+1.8*k,3.6*k,2.32*k,0,0,tau);
      }
      for(let n=0;n<12;n++){
        const r=q+n*tau/12;
        const s=sin(2.18*t+q+n*.93);
        const ux=cos(r),uy=sin(r);
        const dot=(ux*nx+uy*ny)/(1+z);
        const px=ux-dot*nx,py=uy-dot*ny;
        const length=(6.64+s*.86-.84*max(0,pulse)**5)*k;
        const X=a+px*length+(nx*3+drift)*k,Y=b+py*length+(ny*3-1+.52*s)*k;
        const cx=a+px*length+nx*k+.35*k*wave,cy=b+py*length+ny*k;
        arms.moveTo(a+px*w*.61,b+py*w*.61);
        arms.quadraticCurveTo(cx,cy,X,Y);
        tips.moveTo(X+.48*k,Y);tips.arc(X,Y,.48*k,0,tau);
        if(fine){
          pleats.moveTo(a+px*k,b+py*k);pleats.lineTo(a+px*w*.93,b+py*w*.93);
          highlights.moveTo(a+px*w*.82-.16,b+py*w*.82-.17);
          highlights.quadraticCurveTo(cx-.16,cy-.17,X,Y);
        }
      }
    }
    if(fine)draw(c,shadow,'#56162785');
    draw(c,stems,null,'#592535aa',5.2);
    draw(c,stems,null,'#e0956599',4.1);
    draw(c,arms,null,'#572134bc',fine?1.22:1.44);
    draw(c,arms,null,ramp(c.createLinearGradient(0,-70,0,59),
        '#fff2bb','#ffc489','#ee996b','#b45241'),fine?.84:1);
    if(fine)draw(c,highlights,null,'#fff5d995',.28);
    draw(c,tips,'#fff4bdd2');
    draw(c,mouths,ramp(c.createLinearGradient(-40,-50,40,62),
      '#ffe0aa','#ed8a55','#9d3a35'),'#ffcf87',fine?.51:.81);
    if(fine)draw(c,pleats,null,'#913c33b3',.24);
    draw(c,throats,'#662033','#ffb069',.39);
  }
  window.paintColonies=function(c,id,t,variant,pose={}){
    c.save();c.lineCap=c.lineJoin='round';
    if(id==='graptolite')graptolite(c,t,pose);
    else if(id==='coral')coral(c,t,pose);
    c.restore();
  };
})();
