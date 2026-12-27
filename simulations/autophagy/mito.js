/* Longitudinal section. A swollen matrix and shortened cristae illustrate
   one possible type of injury. The invaginations belong to one inner membrane. */
function paintMito(ctx,damage=0) {
  const c=ctx,d=Math.max(0,Math.min(1,damage)),mix=(a,b)=>a+(b-a)*d;
  const {PI,sin,cos,abs,sqrt,exp,asin,min,max}=Math;
  const rx=mix(101,108),ry=mix(44.5,65.5);
  const meridian=u=>mix(8.8-15.5*exp(-(((u+.03)/.43)**2))+2.6*u,2.7-5*exp(-(((u-.03)/.64)**2))+1.5*u)+1.3*sin(7*u+1.4);
  const breadth=u=>sqrt(max(0,1-abs(u)**mix(2.55,2.28)))*
      (1-mix(.073,.009)*exp(-((u/.37)**2))+.021*cos(9*u+2.6));
  const height=(u,s,r)=>meridian(u)+s*r*breadth(u);
  const side=(p,r,h,s,a,b)=>{
    const t=asin(a),end=asin(b),steps=Math.ceil(abs(end-t)*22);
    for(let i=1;i<=steps;i++){
      const u=sin(t+(end-t)*i/steps);p.lineTo(u*r,height(u,s,h))
    }
  };
  function oval(r,h){
    const p=new Path2D();p.moveTo(-r,meridian(-1));
    side(p,r,h,-1,-1,1);side(p,r,h,1,1,-1);p.closePath();return p
  }
  function cristae(r,h){
    const p=new Path2D();p.moveTo(-r,meridian(-1));
    // Fractions of the local matrix width occupied by individual folds.
    const lengths=[.56,.65,.73,.76,.70,.75,.72,.76,.66,.53];
    const injured=[.32,0,.48,.29,0,.46,.21,0,.44,0];
    for(const s of [-1,1]){
      let from=s;
      for(let i=0;i<5;i++){
        const k=s<0?2*i:9-2*i;
        const u=(k-4.5)*.183+.009*sin(3*k+1);
        const x=r*u,depth=2*h*breadth(u)*mix(lengths[k],injured[k]);
        const a=min(1,depth/21), neck=3.3+.46*cos(k*2.2)+d*.45;
        const w=6.7,lead=x+s*w,trail=x-s*w;
        const Y=x=>height(x/r,s,h);
        const bend=sin(k*2.2+1.3)*mix(2.8,5.8)*a*min(1,depth/38);
        const wave=sin(k*1.91-.8)*mix(3.1,6.4)*a*min(1,depth/43);
        const tip=x+bend,y=Y(x),end=y-s*depth;
        const neckY=y-s*min(depth*.30,4.8),roundY=end+s*min(depth*.35,neck);
        const mid=neckY+(roundY-neckY)*.49;
        const baseY=(z,val)=>val+(Y(z)-y)*(1-min(1,depth/36));
        if(depth<.5)continue;
        side(p,r,h,s,from,lead/r);
        p.bezierCurveTo(lead-2*s,Y(lead-2*s),x+s*neck,baseY(x+s*neck,neckY+s*2.7*a),x+s*neck,baseY(x+s*neck,neckY));
        p.bezierCurveTo(x+s*neck+wave,baseY(x+s*neck,mid),tip+s*neck-wave,baseY(tip+s*neck,mid),tip+s*neck,baseY(tip+s*neck,roundY));
        p.bezierCurveTo(tip+s*neck,baseY(tip+s*neck,end-s*.8*a),tip-s*neck,baseY(tip-s*neck,end-s*.8*a),tip-s*neck,baseY(tip-s*neck,roundY));
        p.bezierCurveTo(tip-s*neck-wave,baseY(tip-s*neck,mid),x-s*neck+wave,baseY(x-s*neck,mid),x-s*neck,baseY(x-s*neck,neckY));
        p.bezierCurveTo(x-s*neck,baseY(x-s*neck,neckY+s*2.7*a),trail+2*s,Y(trail+2*s),trail,Y(trail));
        from=trail/r;
      }
      side(p,r,h,s,from,-s)
    }
    p.closePath();return p
  }
  const shell=oval(rx,ry),gap=oval(rx-7,ry-7.7),folds=cristae(rx-15.5,ry-15);
  const fill=(p,col)=>{c.fillStyle=col;c.fill(p)};
  function stroke(p,w,col,x=0,y=0){
    c.save();c.translate(x,y);c.strokeStyle=col;c.lineWidth=w;c.stroke(p);c.restore()
  }
  function tint(g,cols){cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g}
  const vertical=(...cols)=>tint(c.createLinearGradient(-10,-ry,17,ry),cols);
  const glow=(x,y,r,...cols)=>tint(c.createRadialGradient(x,y,0,x,y,r),cols);
  // The same granules spread with the matrix. Use grouped paths for shading.
  if(!paintMito.grit){
    let seed=521;
    const rand=()=>(seed=(1664525*seed+1013904223)>>>0)/4294967296;
    const grain=()=>new Path2D(),paths=[grain(),grain(),grain(),grain()];
    for(let i=0;i<830;i++){
      const x=rand()*198-99,y=rand()*105-52,r=.18+rand()**4*1.12;
      const dot=(p,x,y,z)=>{p.moveTo(x+z,y);p.arc(x,y,z,0,PI*2)};
      dot(paths[0],x+.2,y+.46,r);dot(paths[rand()<.7?1:2],x,y,r);
      if(r>.69)dot(paths[3],x-.19,y-.33,r*.43)
    }
    paintMito.grit=paths
  }
  function texture(alpha){
    c.save();c.globalAlpha*=alpha;c.scale(rx/98,ry/44);
    paintMito.grit.forEach((p,i)=>fill(p,['#91262069','#ffe8a997','#a833179a','#fff8cbe5'][i]));
    c.restore()
  }
  c.save();c.lineJoin=c.lineCap='round';
  fill(shell,vertical('#ffbb58','#ff5829','#ef3320','#db2823','#ac1b1b'));
  stroke(shell,1.35,vertical('#df5c2a','#b12313','#8e1114'));
  c.save();c.clip(shell);
  fill(shell,glow(-65,-ry*.69,46,'#fff9cc','#ffbf549e','#ff5b1500'));
  fill(shell,glow(71,-ry*.73,52,'#ffda76','#ff942761','#ff5b1500'));
  stroke(shell,10,'#74091248',-2,-3);stroke(shell,4,'#6a052e44',-1,-1);
  stroke(shell,4.3,'#fff6b855',1,1.7);stroke(shell,1.15,'#fff3c4c0',1.12,1.39);
  texture(.37);
  for(const [a,b]of [[-.87,-.50],[-.42,-.18],[.2,.35],[.43,.75]]){
    const p=new Path2D();p.moveTo(a*(rx-2.8),height(a,-1,ry-2.8));
    side(p,rx-2.8,ry-2.8,-1,a,b);stroke(p,1.2,'#fff4c5ba')
  }
  c.restore();
  stroke(gap,5.1,'#ff882578',.4,.7);stroke(gap,2.9,'#ffb449d9',.4,1.1);
  stroke(gap,.8,'#ffe7aed9',.8,1.75);
  fill(gap,vertical('#510f24','#ad201c','#951610','#7a0e17'));
  c.save();c.clip(gap);stroke(gap,10,'#3b031728',1,2);stroke(gap,5,'#3b031745',1,1);
  stroke(folds,6,'#4a041069',1.74,2.25);stroke(folds,3.8,'#ff7b284a',-.7,-.85);
  stroke(folds,1.4,'#ff7f38',-.25,-.55);c.restore();
  fill(folds,vertical('#ab2715','#f78424','#e84712','#bc210d'));
  c.save();c.clip(folds);
  fill(folds,glow(-36,-18,75,'#ffbd3dbe','#ffc45c00'));
  fill(folds,glow(53,12,43,'#ffb95cbd','#ffa34d00'));
  c.save();c.globalAlpha*=d*.83;
  fill(folds,vertical('#d95623','#ffd486','#ffb572','#e55b28'));
  c.restore();texture(mix(.84,.53));
  for(let i=0;i<8;i++){
    const t=i/7;stroke(folds,6.8+14*t,'#7c0f151c',.35+1.35*t,.62+1.65*t)
  }
  stroke(folds,8.6,'#9620184a',.8,1.3);stroke(folds,7,'#ce2b1a');
  stroke(folds,5.85,'#ff701b',-.05,-.06);stroke(folds,4.12,'#ff972b',-.19,-.32);
  stroke(folds,2.88,'#ffbc46',-.34,-.53);stroke(folds,1.23,'#fff3a3',-.55,-.69);
  c.restore();
  stroke(folds,1.4,'#ffb455');stroke(folds,.74,'#fff2a2',-.2,-.28);
  stroke(folds,.78,vertical('#ffdb7800','#fffacc93','#ffcf6f00','#ffef968a','#ffed8b00'),.22,.48);
  c.restore()
}
