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
  function helix(start,center,end,thickness,tint){
    // Each bundle fans out from a waist anchored beside the binding pocket.
    const pos=(t,offset=0)=>{
      const d=2*t-1, reach=d<0?start:end;
      const swing=(reach-center)*Math.pow(Math.abs(d),1.45);
      return [center+swing+offset*thickness,57*d];
    };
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
    const upper=6+56*top, lower=6+56*bottom;
    const head=-73+12*top+ripple, foot=73-12*bottom+ripple;
    // Two shell-like lobes rock around stationary ion-binding sites. The
    // closed lips overlap at x=0 until the opposite side has fully shut.
    const face=new Path2D();
    face.moveTo(upper,head);
    face.bezierCurveTo(-2+63*top,-70+16*top,-.75+55*top,-54+7*top,-.75+46*top,-44+3*top);
    face.bezierCurveTo(-.75+42*top,-35,8+31*top,-33,19+14*top,-33);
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
    face.bezierCurveTo(8+31*bottom,33,-.75+42*bottom,35,-.75+46*bottom,44-3*bottom);
    face.bezierCurveTo(-.75+55*bottom,54-7*bottom,-2+63*bottom,70-16*bottom,lower,foot);
    const body=new Path2D(face);
    // As the water-facing halves move apart, the outer shoulders swing
    // outward as well, remaining in contact with both membrane leaflets.
    body.bezierCurveTo(24+47*bottom,80-9*bottom,42+40*bottom,70+1*bottom,54+35*bottom,66-2*bottom);
    body.bezierCurveTo(66+35*bottom,62-6*bottom,73+27*bottom,56-17*bottom,76+16*bottom,42-11*bottom);
    body.bezierCurveTo(78+7*bottom,30-11*bottom,75+2*bottom,13,75.5,0);
    body.bezierCurveTo(75+2*top,-13,78+7*top,-30+11*top,76+16*top,-42+11*top);
    body.bezierCurveTo(73+27*top,-56+17*top,66+35*top,-62+6*top,54+35*top,-66+2*top);
    body.bezierCurveTo(42+40*top,-70-top,24+47*top,-80+9*top,upper,head);
    body.closePath();
    fill(body,linear(0,-68,0,71,soft,gold,amber,'#be7325',gold,amber),outline,1.6);
    ctx.save();ctx.clip(body);
    const tilt=side*1.6+ripple;
    const lightCoil=linear(0,-50,0,50,soft,pale,soft,'#ffe489');
    const rearCoil=linear(0,-48,0,54,gold,soft,'#f4ad36',gold);
    helix(58+34*top,68+tilt*.35,58+34*bottom,5.25,rearCoil);
    helix(39+41*top,54+tilt,39+41*bottom,7.2,lightCoil);
    helix(19+48*top,40+tilt*.3,19+48*bottom,5.8,rearCoil);
    // The contoured rim traces the binding sites even after magnification.
    line(face,outline+'99',18);
    line(face,linear(0,-62,0,67,soft,amber,soft,gold,amber),15);
    line(face,'#ffe174',9);
    line(face,'#fff6b4',3.8);
    for(const end of [-1,1]){
      ctx.save();ctx.scale(1,end);
      const open=end<0?top:bottom;
      // Caps rotate with the moving bundle rather than sliding on a fixed wall.
      const edge=4+52*open;
      const lobe=new Path2D();
      lobe.moveTo(edge,69-12*open);
      lobe.bezierCurveTo(edge-4,48-4*open,edge+4,41-5*open,edge+16,46-5*open);
      lobe.bezierCurveTo(37+48*open,54-8*open,56+32*open,33-10*open,69+28*open,49-7*open);
      lobe.bezierCurveTo(68+31*open,72-12*open,edge+19,84-9*open,edge,69-12*open);
      const glare=ctx.createRadialGradient(edge+15,57-7*open,1,edge+16,54-6*open,48-14*open);
      glare.addColorStop(0,pale);glare.addColorStop(.4,soft);
      glare.addColorStop(.76,gold);glare.addColorStop(1,amber);
      fill(lobe,glare,'#a85b20a8',1.15);
      const fold=new Path2D();fold.moveTo(edge+7,52-5*open);
      fold.bezierCurveTo(edge+13,46-5*open,edge+17,56-5*open,edge+24,53-7*open);
      line(fold,'#fff9b9',2.6);
      const seam=new Path2D();seam.moveTo(51+37*open,44-7*open);
      seam.quadraticCurveTo(60+35*open,50-3*open,48+38*open,60-5*open);
      line(seam,'#cb7d22',1.5);
      ctx.restore();
    }
    ctx.restore();
    line(body,outline,1.5);
    if(na){
      // The phosphorylation site is on the cytoplasmic domain.
      const domain=new Path2D();
      domain.moveTo(32+20*bottom,58-4*bottom);
      domain.bezierCurveTo(36+17*bottom,44,49+17*bottom,51,56+16*bottom,44);
      domain.bezierCurveTo(63+18*bottom,36,78+11*bottom,51,70+13*bottom,63);
      domain.bezierCurveTo(63+14*bottom,80,28+18*bottom,81,32+20*bottom,58-4*bottom);
      const tone=ctx.createRadialGradient(51+11*bottom,60,1,51+11*bottom,60,24);
      tone.addColorStop(0,phosphorylated?'#ffe7a4':pale);
      tone.addColorStop(.67,phosphorylated?'#ffad48':soft);
      tone.addColorStop(1,phosphorylated?'#d96728':'#d98d21');
      fill(domain,tone,outline,1.3);
      const fold=new Path2D();
      fold.moveTo(53+14*bottom,50);fold.bezierCurveTo(58+14*bottom,48,61+14*bottom,44,65+14*bottom,50);
      line(fold,'#fffac5',2.4);
    }
    ctx.restore();
  }
  ctx.restore();
}
