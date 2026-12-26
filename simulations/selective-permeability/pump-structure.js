'use strict';
// Na+/K+-ATPase cross-section. Positive gate opens to cytoplasm (bottom),
// negative gate opens outside. Between them both entrances seal.
// The three round and two triangular outlines are symbolic binding guides.
function drawPump(ctx, gate, phosphorylated, time = 0) {
  const g = Math.max(-1, Math.min(1, gate));
  const top = Math.max(0, -g), bottom = Math.max(0, g);
  const outline = '#855018', amber = '#d58021', gold = '#f8ba35';
  const soft = '#ffdc66', pale = '#fff6ac';
  function linear(x,y,X,Y,...colors) {
    const grad=ctx.createLinearGradient(x,y,X,Y);
    colors.forEach((color,i)=>grad.addColorStop(i/(colors.length-1),color));
    return grad;
  }
  function line(p,stroke,w){
    ctx.strokeStyle=stroke; ctx.lineWidth=w; ctx.stroke(p);
  }
  function fill(p,color,stroke,w){
    ctx.fillStyle=color;ctx.fill(p);
    if(stroke)line(p,stroke,w);
  }
  // A curved transmembrane helix, with a darker back and lit front turns.
  function helix(start,end,bend,thickness,tint){
    const pos=(t,offset=0)=>[start+(end-start)*t+bend*Math.sin(Math.PI*t)+offset*thickness,106*t-53];
    const stem=new Path2D();
    stem.moveTo(...pos(0));
    for(let i=1;i<=12;i++)stem.lineTo(...pos(i/12));
    line(stem,'#9a5219',thickness*2.25);
    line(stem,'#c07622',thickness*1.9);
    const coil=new Path2D();
    for(let i=0;i<12;i++){
      coil.moveTo(...pos(i/12,.75));
      coil.bezierCurveTo(...pos((i+.65)/12,1.24),...pos((i+.28)/12,-1.12),...pos((i+.92)/12,-.76));
    }
    line(coil,'#8c4e1d98',thickness*1.27);
    line(coil,tint,thickness*.98);
    line(coil,'#fffce76e',thickness*.24);
  }
  ctx.save();
  ctx.lineCap=ctx.lineJoin='round';
  for(const side of [-1,1]){
    ctx.save();
    ctx.scale(side,1);
    const na=side===-1;
    const ripple=.75*Math.sin(time*1.4+side);
    const upper=7+39*top, lower=6+39*bottom;
    const head=-62+4*top+ripple, foot=65-5*bottom+ripple;
    // Shape each half from the extracellular rim, through the pocket,
    // to the intracellular rim. The inner and outer seals never open together.
    const face=new Path2D();
    face.moveTo(upper,head);
    face.bezierCurveTo(-3+42*top,-59,-.65+35*top,-51,-.65+35*top,-43);
    face.bezierCurveTo(-.65+35*top,-35,6+26*top,-33,19+14*top,-33);
    if(na){
      face.quadraticCurveTo(18+8*top,-32.8,21,-31.5);
      for(const y of [-21,0,21]){
        face.bezierCurveTo(35.5,y-10.5,35.5,y+10.5,21,y+10.5);
      }
      face.quadraticCurveTo(18+8*bottom,32.8,19+14*bottom,33);
    }else{
      face.quadraticCurveTo(21,-30,19,-24);
      for(const y of [-12,12]){
        face.lineTo(21,y-12);
        face.lineTo(33,y+8.5);
        face.lineTo(19,y+8.5);
        if(y<0)face.lineTo(19,0);
      }
      face.bezierCurveTo(20,26,25+7*bottom,31,19+14*bottom,33);
    }
    face.bezierCurveTo(6+26*bottom,33,-.65+35*bottom,35,-.65+35*bottom,43);
    face.bezierCurveTo(-.65+35*bottom,51,-3+42*bottom,59,lower,foot);
    const body=new Path2D(face);
    body.bezierCurveTo(31+20*bottom,72,56,77,73,59);
    body.bezierCurveTo(82,51,72,39,75,28);
    body.bezierCurveTo(79,15,74,3,76,-8);
    body.bezierCurveTo(78,-23,73,-30,76,-41);
    body.bezierCurveTo(82,-61,67,-68,56,-66);
    body.bezierCurveTo(43+5*top,-66,upper+11-9*top,head-12+5*top,upper,head);
    body.closePath();
    fill(body,linear(0,-68,0,71,soft,gold,amber,'#be7325',gold,amber),outline,1.6);
    ctx.save();ctx.clip(body);
    const tilt=6*g+side*1.6+ripple;
    const lightCoil=linear(0,-50,0,50,soft,pale,soft,'#ffe489');
    const rearCoil=linear(0,-48,0,54,gold,soft,'#f4ad36',gold);
    helix(68-tilt*.55,68+tilt*.5,1,5.1,rearCoil);
    helix(53-tilt,51+tilt,2*side,7,lightCoil);
    helix(21+24*top,22+23*bottom,11-9*Math.abs(g),5.8,rearCoil);
    // The contoured rim traces the binding sites even after magnification.
    line(face,outline+'99',18);
    line(face,linear(0,-62,0,67,soft,amber,soft,gold,amber),15);
    line(face,'#ffe174',9);
    line(face,'#fff6b4',3.8);
    for(const end of [-1,1]){
      ctx.save();ctx.scale(1,end);
      const open=end<0?top:bottom;
      const edge=5+35*open;
      const lobe=new Path2D();
      lobe.moveTo(edge-1,61);
      lobe.bezierCurveTo(edge-4,46,edge+6,43,edge+14,46);
      lobe.bezierCurveTo(56+6*open,56,64,29,75,46);
      lobe.bezierCurveTo(88,70,edge+17,79,edge-1,61);
      const glare=ctx.createRadialGradient(edge+16,52,0,edge+18,51,39);
      glare.addColorStop(0,pale);glare.addColorStop(.4,soft);
      glare.addColorStop(.76,gold);glare.addColorStop(1,amber);
      fill(lobe,glare,'#a85b20a8',1.15);
      const fold=new Path2D();fold.moveTo(edge+9,50);
      fold.bezierCurveTo(edge+14,47,edge+16,54,edge+20,53);
      line(fold,'#fff9b9',2.6);
      const seam=new Path2D();seam.moveTo(61,47);
      seam.quadraticCurveTo(67,52,61-8*open,59);
      line(seam,'#cb7d22',1.5);
      ctx.restore();
    }
    ctx.restore();
    line(body,outline,1.5);
    if(na){
      // The phosphorylation site is on the cytoplasmic domain.
      const domain=new Path2D();
      domain.moveTo(37+bottom*8,53);
      domain.bezierCurveTo(45,37,57,50,63,42);
      domain.bezierCurveTo(72,34,85,52,78,63);
      domain.bezierCurveTo(70,79,37+bottom*7,79,37+bottom*8,53);
      const tone=ctx.createRadialGradient(57,60,1,57,60,24);
      tone.addColorStop(0,phosphorylated?'#ffe7a4':pale);
      tone.addColorStop(.67,phosphorylated?'#ffad48':soft);
      tone.addColorStop(1,phosphorylated?'#d96728':'#d98d21');
      fill(domain,tone,outline,1.3);
      const fold=new Path2D();
      fold.moveTo(60,49);fold.bezierCurveTo(66,48,69,43,73,50);
      line(fold,'#fffac5',2.4);
    }
    ctx.restore();
  }
  ctx.restore();
}
