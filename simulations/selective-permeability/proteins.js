// Schematic cross-section. Local origin is the center of the membrane.
// gate: ion-channel opening 0..1, or GLUT access -1 (outside)..1 (inside).
function drawProtein(ctx, kind, gate, time = 0) {
  const carrier = kind === 'glut', water = kind === 'aqp', potassium = kind === 'k';
  const [ink, dark, base, light, gleam] = ({
    aqp:  ['#10506e','#106b8d','#1799ad','#59cccd','#c2f9f5'],
    na:   ['#503979','#66469e','#9266c8','#bf99e3','#f0d9ff'],
    k:    ['#2d407e','#3c539d','#5571cf','#96b7f4','#d9eeff'],
    glut: ['#983d2a','#c44f36','#e6754b','#f9ac74','#ffe2ac']
  })[kind];
  const g = Math.min(1, Math.max(carrier ? -1 : 0, gate));
  const gradient = (x,y,X,Y,stops) => {
    const grad = ctx.createLinearGradient(x,y,X,Y);
    for (let i=0; i<stops.length; i++) grad.addColorStop(i/(stops.length-1),stops[i]);
    return grad;
  };
  const fill = (p, paint, edge, width = 1) => {
    ctx.fillStyle = paint;
    ctx.fill(p);
    if (edge) line(p,edge,width);
  };
  const line = (p, edge, width) => {
    ctx.strokeStyle = edge;
    ctx.lineWidth = width;
    ctx.stroke(p);
  };
  // Follow the path of a transmembrane helix with alternating front/back turns.
  function helix(x,y,u,v,bend,width,turns) {
    const point = (t,s) => [x+(u-x)*t+bend*Math.sin(Math.PI*t)+s*width, y+(v-y)*t];
    const p = new Path2D();
    p.moveTo(...point(0,0));
    for (let i=1;i<=turns;i++) p.lineTo(...point(i/turns,0));
    line(p, ink+'59', width*2.3);
    line(p, dark, width*1.9);
    const paint=gradient(0,y,0,v,[gleam,light,light,base,light]);
    for(let i=0;i<turns;i++){
      const t=i/turns, dt=1/turns;
      const turn=new Path2D();
      turn.moveTo(...point(t,0.79));
      turn.bezierCurveTo(...point(t+dt*.45,1.46), ...point(t+dt*.35,-1.38), ...point(t+dt,-.83));
      line(turn,ink+'6b',width*1.23);
      line(turn,paint,width*.93);
      line(turn,'#ffffff4a',width*.23);
    }
  }
  ctx.save();
  ctx.lineJoin=ctx.lineCap='round';
  for(const side of [-1,1]) {
    ctx.save();
    ctx.scale(side,1);
    const wave = Math.sin(time*1.6+side)*.85;
    const head = wave + side*1.6, foot = wave - side*1.3;
    const w = carrier ? 51 : 40;
    const outer = carrier ? Math.max(-g,0) : 0;
    const inner = carrier ? Math.max(g,0) : 0;
    const low = (g-1)*10;
    const skew = (outer-inner)*5;
    // One continuous solvent-facing boundary per half, from outside to inside.
    const face=new Path2D();
    if(carrier){
      face.moveTo(12+16*outer,-62+head);
      face.bezierCurveTo(8+16*outer,-55, -1+19*outer,-48, -.8+16*outer,-30);
      face.bezierCurveTo(-.8+16*outer,-18, 14,-20, 14,0);
      face.bezierCurveTo(14,20, -.8+16*inner,18, -.8+16*inner,30);
      face.bezierCurveTo(-1+19*inner,48, 8+16*inner,55, 12+16*inner,62+foot);
    }else if(water){
      face.moveTo(21,-61+head);
      face.bezierCurveTo(12,-51,16,-29,11,-19);
      face.bezierCurveTo(7,-10,8,3+side*4,11,16);
      face.bezierCurveTo(15,31,11,46,20,62+foot);
    }else{
      face.moveTo(potassium?27:19,-62+head);
      face.bezierCurveTo(18,-57,11,-42,10,-34);
      face.bezierCurveTo(8,-27,8,-23,11,-18);
      face.bezierCurveTo(18,-9,15,6,12,12);
      face.bezierCurveTo(10+low,19,9.5+low,23,9.5+low,30);
      face.bezierCurveTo(9.5+low,46,16+low,52,22+low,61+foot);
    }
    const body = new Path2D(face);
    body.bezierCurveTo(w-10,73+foot,w+6,62,w+2,48);
    body.bezierCurveTo(w+10,35,w-2,26,w+1,15);
    body.bezierCurveTo(w+5,4,w-2,-6,w,-19);
    body.bezierCurveTo(w+4,-31,w-2,-36,w+3,-45);
    body.bezierCurveTo(w+10,-63,w-5,-73+head,carrier?12+16*outer:water?21:potassium?27:19,-62+head);
    body.closePath();
    fill(body,gradient(0,-65,0,65,[light,base,dark,dark,base,base]),ink,1.4);
    ctx.save();
    ctx.clip(body);
    // Neighboring domains have slightly different tilt and movement.
    const tilt = side*2 + wave;
    helix(w-4,-46, w-9+tilt,43, -1.6, 5, 11);
    if(carrier){
      helix(32+skew,-51,31-skew,52,tilt,6.5,12);
      helix(13+outer*10,-45,21,0, -1, 5.5,6);
      helix(21,0,13+inner*10,45, -1, 5.5,6);
    }else if(water){
      helix(26,-52,19,48,3,5.8,12);
      helix(14,-43,12,0,2,4.4,6);
      helix(12,3,27,48,-.2,4.5,6);
    }else{
      helix(25+tilt,-48,22+low,45,-1,5.5,12);
      helix(16,-38,15,-13,-1.5,4.8,4);
    }
    // Sculpted rim of the pore and its flexible gates.
    line(face,ink+'95',18);
    line(face,gradient(0,-60,0,60,[gleam,base,light,base,light]),15);
    line(face,gradient(0,-60,0,60,[light,dark,base,dark,base]),8);
    line(face,gleam,3.1);
    if(!water&&!carrier){
      // Pore-loops turn into the selectivity filter.
      for(const y of (potassium?[-33,-27,-21]:[-29,-23])){
        const loop=new Path2D();
        loop.moveTo(16,y-2);
        loop.quadraticCurveTo(14,y+1,10,y);
        line(loop,ink,4.4);
        line(loop,gleam,2.7);
      }
    }
    // Extramembrane loops cap the bundles of helices on both surfaces.
    for (const end of [-1,1]){
      ctx.save();
      ctx.scale(1,end);
      const dy=end<0?-head:foot;
      const x=carrier? 10+16*(end<0?outer:inner) : water?19 : end<0?(potassium?25:18):21+low;
      const cap=new Path2D();
      cap.moveTo(x-4,51+dy);
      cap.bezierCurveTo(x+4,43+dy,w-11,54+dy,w-8,40);
      cap.bezierCurveTo(w-1,33,w+10,44,w+9,52+dy);
      cap.bezierCurveTo(w+8,61+dy,w+2,62+dy,w-3,62+dy);
      cap.bezierCurveTo(w-10,72+dy,x-8,69+dy,x-4,51+dy);
      const shine=ctx.createRadialGradient(w-14,55+dy,2,w-15,52+dy,27);
      shine.addColorStop(0,light);
      shine.addColorStop(.55,base);
      shine.addColorStop(1,dark);
      fill(cap,shine,ink+'85',1.1);
      const fold=new Path2D();
      fold.moveTo(w-3,62+dy);
      fold.quadraticCurveTo(w,57+dy,w-5,52+dy);
      line(fold,dark,1.7);
      const highlight=new Path2D();
      highlight.moveTo(w-21,62+dy);
      highlight.quadraticCurveTo(w-15,66+dy,w-9,61+dy);
      line(highlight,gleam+'ae',2.5);
      ctx.restore();
    }
    ctx.restore();
    line(body,ink,1.2);
    ctx.restore();
  }
  ctx.restore();
}
