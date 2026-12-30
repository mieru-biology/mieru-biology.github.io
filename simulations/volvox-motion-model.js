/* Volvox somatic cells. Coordinates are projected from the Blender models
   into the 724-unit viewBox of each plate. The colony rolls about its swimming axis. */
(function (global) {
  'use strict';

  const PERIOD = 1120; // The source beat repeats in about 27 frames at 24 fps.
  const DETAIL_STEPS = 64;
  const RIM_STEPS = 16;
  const ANCHOR = 25;

  // Projected centreline of the centre cell in volvox-colony.mp4, 6–7.1 s.
  // Each row holds sixteen (x,y) offsets from the fixed base. Start the loop
  // with the tip extended forward. During recovery the tip rolls back under
  // the shaft, and its projection briefly passes behind the other flagellum.
  const poses = [
    [6,-16, 11,-33, 17,-49, 25,-65, 34,-80, 43,-95, 54,-109, 65,-122, 77,-134, 90,-146, 104,-157, 118,-167, 133,-177, 148,-186, 164,-193, 180,-200],
    [6,-16, 12,-33, 18,-49, 25,-65, 34,-80, 43,-95, 53,-109, 64,-123, 76,-136, 89,-148, 102,-159, 117,-170, 131,-179, 147,-188, 162,-195, 179,-201],
    [5,-17, 10,-34, 16,-50, 22,-66, 30,-82, 38,-98, 47,-113, 57,-127, 68,-141, 79,-154, 92,-167, 105,-179, 118,-190, 132,-200, 147,-210, 162,-219],
    [4,-17, 8,-34, 12,-52, 17,-68, 23,-85, 29,-102, 36,-118, 44,-134, 52,-149, 62,-164, 71,-179, 82,-193, 93,-207, 104,-221, 116,-233, 129,-246],
    [2,-18, 4,-35, 7,-53, 9,-70, 13,-88, 17,-105, 21,-123, 25,-140, 31,-157, 36,-174, 42,-191, 48,-207, 55,-223, 62,-240, 70,-256, 78,-271],
    [0,-18, 0,-36, 1,-54, 1,-72, 1,-90, 2,-108, 2,-126, 3,-144, 4,-162, 5,-180, 6,-198, 8,-216, 9,-233, 11,-251, 13,-269, 14,-287],
    [-2,-18, -4,-36, -6,-54, -9,-72, -12,-90, -15,-108, -18,-126, -21,-144, -25,-162, -29,-180, -33,-198, -37,-215, -41,-233, -46,-250, -50,-268, -55,-286],
    [-4,-18, -8,-36, -13,-54, -18,-71, -24,-89, -31,-106, -38,-123, -45,-140, -53,-157, -61,-173, -70,-189, -79,-205, -89,-221, -99,-236, -109,-252, -120,-266],
    [-5,-18, -12,-35, -19,-52, -27,-69, -35,-86, -45,-102, -55,-117, -65,-132, -77,-147, -89,-161, -102,-175, -115,-188, -129,-200, -143,-212, -157,-223, -173,-234],
    [-7,-17, -15,-34, -24,-51, -33,-66, -44,-82, -56,-96, -68,-110, -81,-124, -95,-136, -110,-148, -125,-158, -141,-168, -157,-178, -174,-186, -191,-193, -209,-199],
    [-8,-17, -17,-33, -27,-49, -38,-65, -50,-79, -63,-93, -77,-105, -92,-117, -107,-128, -124,-137, -140,-146, -157,-154, -175,-160, -193,-165, -211,-169, -230,-172],
    [-9,-17, -18,-33, -29,-49, -41,-64, -54,-78, -67,-91, -82,-103, -98,-114, -114,-123, -131,-132, -148,-140, -166,-146, -184,-151, -202,-154, -221,-156, -239,-158],
    [-10,-16, -20,-32, -31,-48, -43,-63, -56,-77, -70,-91, -84,-103, -100,-114, -117,-124, -133,-133, -150,-141, -167,-147, -186,-150, -205,-151, -224,-152, -241,-155],
    [-12,-14, -23,-30, -34,-46, -45,-62, -57,-76, -70,-91, -84,-105, -99,-117, -115,-128, -130,-139, -146,-147, -163,-152, -182,-155, -202,-155, -221,-154, -237,-153],
    [-15,-12, -26,-27, -37,-43, -49,-58, -59,-74, -70,-90, -82,-105, -94,-120, -108,-133, -123,-145, -138,-154, -155,-160, -174,-162, -193,-161, -211,-156, -228,-148],
    [-17,-8, -30,-21, -42,-36, -52,-52, -61,-69, -69,-86, -78,-103, -87,-120, -97,-136, -110,-149, -125,-160, -142,-166, -161,-168, -179,-164, -195,-155, -207,-140],
    [-19,-5, -34,-14, -46,-28, -55,-45, -62,-62, -67,-80, -71,-99, -76,-117, -83,-134, -93,-150, -107,-162, -123,-170, -141,-171, -159,-164, -172,-151, -176,-133],
    [-19,-1, -36,-8, -48,-21, -56,-38, -60,-56, -62,-74, -61,-93, -62,-112, -65,-130, -71,-147, -82,-161, -98,-170, -116,-171, -133,-163, -142,-148, -140,-129],
    [-19,1, -36,-4, -49,-17, -55,-33, -57,-52, -55,-71, -50,-89, -46,-107, -45,-125, -47,-142, -56,-157, -70,-168, -88,-171, -105,-162, -113,-146, -107,-129],
    [-19,2, -36,-3, -48,-16, -53,-33, -52,-52, -47,-70, -40,-86, -32,-104, -26,-121, -25,-138, -30,-154, -44,-167, -61,-172, -78,-165, -88,-150, -83,-132],
    [-19,1, -35,-6, -46,-20, -49,-38, -46,-56, -39,-73, -29,-89, -19,-104, -10,-121, -6,-139, -9,-156, -20,-169, -37,-177, -55,-174, -67,-161, -67,-142],
    [-19,-2, -33,-12, -41,-27, -43,-46, -38,-64, -29,-80, -18,-94, -6,-109, 4,-125, 10,-142, 10,-160, 3,-176, -11,-187, -29,-190, -45,-182, -54,-166],
    [-17,-7, -28,-20, -33,-37, -33,-56, -27,-73, -17,-88, -5,-102, 7,-116, 18,-131, 26,-147, 30,-165, 28,-182, 19,-197, 4,-207, -13,-210, -29,-203],
    [-13,-12, -20,-28, -22,-46, -19,-64, -12,-80, -2,-95, 9,-109, 22,-122, 33,-136, 44,-151, 51,-167, 54,-185, 52,-202, 45,-218, 33,-231, 18,-238],
    [-7,-16, -10,-33, -8,-51, -4,-68, 4,-84, 14,-99, 25,-113, 37,-126, 49,-139, 60,-152, 70,-167, 78,-183, 83,-199, 85,-217, 83,-234, 77,-250],
    [-1,-17, 0,-35, 4,-52, 10,-68, 18,-84, 28,-98, 39,-112, 50,-125, 62,-138, 74,-151, 86,-164, 97,-177, 108,-191, 117,-206, 125,-222, 131,-238],
    [4,-17, 8,-34, 13,-51, 20,-66, 29,-82, 38,-96, 49,-110, 60,-123, 72,-136, 85,-148, 98,-160, 111,-171, 125,-182, 138,-193, 152,-204, 165,-215]
  ];

  function cubic(a, b, c, d, u) {
    return b + .5 * u * (c - a + u * (2*a - 5*b + 4*c - d + u * (3*(b-c) + d - a)));
  }

  // Interpolate across the seam as well as between successive video frames.
  function beat(phase) {
    const n = poses.length;
    const p = n * (phase - Math.floor(phase)), i = Math.floor(p);
    const offsets = poses[i].map((value, k) => cubic(poses[(i+n-1)%n][k], value,
      poses[(i+1)%n][k], poses[(i+2)%n][k], p-i));
    offsets.unshift(0, 0);
    return offsets;
  }

  function sample(row, s, axis) {
    const i = 2 * Math.floor(s) + axis;
    return cubic(row[i-2] ?? row[i], row[i], row[i+2] ?? row[i],
      row[i+4] ?? row[i+2] ?? row[i], s - Math.floor(s));
  }

  function path(parent, color, width, fill = 'none') {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('stroke', color);
    el.setAttribute('stroke-width', width);
    el.setAttribute('fill', fill);
    parent.appendChild(el);
    return el;
  }

  function filament(group, x, y, detail, index) {
    const body = detail ? path(group, '#134d48', 1.05, '#24877b') : null;
    const axis = path(group, detail ? '#3aa79a' : '#176953', detail ? 1.8 : 1.65);
    axis.setAttribute('data-vol-flagellum', index);
    const light = path(group, detail ? '#96dfc8' : '#71b89f', detail ? .86 : .54);
    return {x, y, body, axis, light};
  }

  function pair(group, detail) {
    const [x, y, a, b] = group.getAttribute('data-vol-bases').split(' ').map(Number);
    const angle = detail ? 0 : Math.atan2((x+a)/2 - 362, 362 - (y+b)/2);
    const length = 46 + (Math.hypot(x-a, y-b) - 4.4) * 4;
    return {
      stems: [filament(group, x, y, detail, 0), filament(group, a, b, detail, 1)],
      angle, length,
      cos: Math.cos(angle), sin: Math.sin(angle)
    };
  }

  const coord = (x,y) => x.toFixed(2) + ' ' + y.toFixed(2);

  function drawPair(cell, phase, detail, setAnchor, rotation) {
    // A rightward swimmer sweeps water to the left. With the pole on
    // the right, anterior cells lead and the same beat projects in opposite
    // directions on the upper and lower rims in local coordinates.
    const angle = cell.angle + rotation;
    const delay = detail ? 0 : 1.65 * Math.acos(Math.sin(angle)) / Math.PI;
    const reach = Math.tanh(4 * Math.cos(angle));
    const row = beat(phase - delay);
    const steps = detail ? DETAIL_STEPS : RIM_STEPS;
    for (const [side, stem] of cell.stems.entries()) {
      const points = [];
      for (let j = 0; j <= steps; ++j) {
        const u = j / steps;
        const dx = detail ? sample(row, u * RIM_STEPS, 0) : row[2*j];
        const dy = detail ? sample(row, u * RIM_STEPS, 1) : row[2*j+1];
        // Fit the full sideways sweep to the detail plate without moving
        // the original Blender bases. The two shafts fan out toward the tips.
        const x = detail ? .63 * dx + side * 21 * u :
          cell.length * (.00295 * dx * reach + (side ? -.043 : .043) * u);
        const y = detail ? .87 * dy : cell.length * dy / 286;
        points.push([stem.x + cell.cos*x - cell.sin*y, stem.y + cell.sin*x + cell.cos*y]);
      }
      const axisPath = 'M' + points.map(([x,y]) => coord(x,y)).join('L');
      stem.axis.setAttribute('d', axisPath);
      if (!detail) {
        stem.light.setAttribute('d', axisPath);
        continue;
      }
      if (!side) setAnchor(0, ...points[ANCHOR]);
      const edge = [], back = [], glint = [];
      for (let j = 0; j <= steps; ++j) {
        // Offset along the local normal for the tapered body and highlight.
        const [x,y] = points[j];
        const a = points[Math.max(0, j-1)], b = points[Math.min(steps, j+1)];
        const tx = b[0] - a[0], ty = b[1] - a[1];
        const r = (4.12 - 2.95 * Math.pow(j/steps, 1.18)) / Math.hypot(tx,ty);
        const dx = -ty*r, dy = tx*r;
        edge.push(coord(x-dx, y-dy));
        back.push(coord(x+dx, y+dy));
        glint.push(coord(x-.43*dx, y-.43*dy));
      }
      stem.body.setAttribute('d', 'M' + edge.join('L') + 'L' + back.reverse().join('L') + 'Z');
      stem.light.setAttribute('d', 'M' + glint.join('L'));
    }
  }

  // Orthographic section of a swimming V. carteri. The tracking view runs
  // along the positive x axis. y is down the screen and z points at us.
  function swimmer(plate, art, diagram, setAnchor) {
    const frame = document.createElement('canvas');
    frame.className = 'vol-surface';
    frame.setAttribute('aria-hidden','true');
    frame.width = frame.height = 1448;
    const ctx = frame.getContext('2d',{alpha:false});
    if (!ctx || plate.naturalWidth !== 1800) throw new Error('Missing Volvox layers');
    ctx.scale(2,2);
    const rim = art.querySelector('g[data-vol-rim]');
    // Limit the surface to a representative sample. Equal area bands avoid
    // packing too many cells around the poles. Each point retains its latitude.
    const shell = [];
    const TAU = Math.PI * 2;
    for (let i=0; i<878; i++) {
      const x = 1 - (2*i+1)/878;
      const a = i * 2.3999632297;
      const r = Math.sqrt(1-x*x);
      shell.push([x*261, Math.cos(a)*r*261, Math.sin(a)*r*261]);
    }
    // The 55 pairs drawn on the silhouette stand for the cells in profile.
    const bases = Array.from(art.querySelectorAll('[data-vol-bases]'), group => {
      const [x,y,u,v] = group.getAttribute('data-vol-bases').split(' ').map(Number);
      const a=(x+u)*.5-362, b=(y+v)*.5-362;
      return [a*.976,b*.976];
    });
    const top=bases.reduce((a,b)=>a[1]<b[1]?a:b);
    // Centre, depth and radius of the representative gonidia and daughter
    // colonies in the Blender section. The two indicated bodies have their
    // own tracks, even when another object passes in front of them.
    const inside = [
      [42,-141,25,29,1], [-89,74,32,64,2],
      [-61,-152,22,23],[-117,-93,68,30],[-41,-44,-80,25],[-172,-11,-66,21],
      [168,-60,-22,23],[-1,163,54,22],[164,53,-88,26],
      [3,2,-111,37],[109,129,-52,37]
    ];
    const followers = [1,2].map(index => diagram.querySelector('.target[data-part="'+index+'"]'));
    setAnchor(1,362+inside[0][0],362+inside[0][1]);
    setAnchor(2,362+inside[1][0],362+inside[1][1]);
    // One texture contains the Blender gel, somatic cell, gonidium and daughter.
    const sprites = [[10,10,96,1.17], [1620,10,160,1.11],[4,1444,352,1.05]];
    function sprite(index,x,y,r,alpha) {
      const [sx,sy,size,margin] = sprites[index];
      r *= margin;
      ctx.globalAlpha=alpha;
      ctx.drawImage(plate,sx,sy,size,size,x-r,y-r,2*r,2*r);
    }
    function draw(ms) {
      const t=ms*.001, roll=TAU*(t%6)/6;
      const c=Math.cos(roll), s=Math.sin(roll);
      // Initially swim into view, then let the camera catch up without
      // rewinding the organism when a stroke or a whole turn wraps.
      const progress=Math.max(0,Math.min(1,t/4.2));
      const advance=progress*progress*(3-2*progress);
      const dx=-30+43*advance+4*Math.sin(roll);
      const dy=9-11*advance+3*Math.sin(roll*2);
      const ox=362+dx, oy=362+dy;
      rim.setAttribute('transform','translate('+dx+' '+dy+')');
      ctx.globalAlpha=1;
      ctx.fillStyle='#fff';
      ctx.fillRect(0,0,724,724);
      // Sparse suspended particles give a reference for forward travel
      // while the camera follows the colony.
      ctx.fillStyle='#7daaa2';
      for (let i=0;i<44;i++) {
        const x=724-((i*127.7+t*(36+(i%4)*7))%724);
        const y=(i*277.43+27)%724;
        ctx.globalAlpha=.38*Math.min(1,x/44,(724-x)/44);
        ctx.beginPath();ctx.arc(x,y,1.4+(i%3)*.5,0,TAU);ctx.fill();
      }
      ctx.save();
      ctx.translate(ox,oy);
      ctx.globalAlpha=1;
      // Isolate the circular gel from the three sprites in the atlas corners.
      ctx.save();
      ctx.beginPath();
      ctx.arc(0,0,267,0,TAU);
      ctx.clip();
      ctx.drawImage(plate,225,225,1350,1350,-271.5,-271.5,543,543);
      ctx.restore();
      // Reproject the same 3D points on every frame. Attenuate far cells
      // and taper their contrast into the band of cells seen edge-on.
      const near = [];
      for (const [x,y,z] of shell) {
        const py=y*c-z*s, pz=z*c+y*s;
        if (pz<0) sprite(0,x,py,5.5,.29);
        else near.push([x,py,pz]);
      }
      const bodies = inside.map(([x,y,z,r,n],i)=>({x,y:y*c-z*s,z:z*c+y*s,r,n,daughter:i===1||i>8}));
      const focus = bodies.slice(0,2);
      bodies.sort((a,b)=>a.z-b.z);
      for(const b of bodies) {
        let alpha=b.n ? .94+.06*Math.tanh(b.z/72) : .80+.16*Math.tanh(b.z/72);
        // Preserve both features in this translucent cutaway during overlap.
        for(const f of focus) if(f!==b && f.z<b.z) {
          const d=Math.hypot(b.x-f.x,b.y-f.y);
          alpha*=.14+.86*Math.max(0,Math.min(1,(d-f.r*.50)/(b.r+f.r*.5)));
        }
        sprite(b.daughter?2:1,b.x,b.y,b.r,alpha);
      }
      for(const [x,y,z] of near) {
        let opacity=.96;
        for (const b of bodies) {
          if(Math.abs(x-b.x)>b.r+10||Math.abs(y-b.y)>b.r+10) continue;
          const d=Math.hypot(x-b.x,y-b.y);
          opacity=Math.min(opacity,.18+.78*Math.max(0,Math.min(1,(d-b.r+9)/19)));
        }
        // Leave a small clear window at the matrix marker.
        opacity*=Math.min(1,Math.hypot(x-133,y+185)/19);
        sprite(0,x,y,5.45+1.5*z/261,opacity);
      }
      for(const [x,y] of bases) sprite(0,x,y,8.3,1);
      ctx.restore();
      setAnchor(0,ox+top[0],oy+top[1]);
      setAnchor(3,ox+133,oy-185);
      // Move the two numbered buttons with the specimens they identify.
      focus.forEach((b,i) => {
        const shiftX=dx, shiftY=dy+b.y-inside[i][1];
        followers[i].setAttribute('transform','translate('+shiftX+' '+shiftY+')');
      });
      if(!frame.parentNode){
        frame.style.width=diagram.style.width||'100%';
        diagram.after(frame);
      }
    }
    return {draw,destroy(){
      for(const marker of followers) marker.removeAttribute('transform');
      frame.remove();
      frame.width=frame.height=1;
    }};
  }

  function prepare(detail) {
    return async function (art, diagram, {setAnchor}) {
      const plate = new Image();
      plate.src = art.querySelector('image').href.baseVal;
      if (plate.decode) await plate.decode();
      const cells = Array.from(art.querySelectorAll('[data-vol-bases]'), g => pair(g, detail));
      if (!cells.length) throw new Error('The Volvox drawing is missing flagellar bases.');
      const colony=detail ? null : swimmer(plate,art,diagram,setAnchor);
      return {
        destroy(){colony?.destroy()},
        draw(ms, rotation = 0) {
          colony?.draw(ms);
          const phase = (ms % PERIOD) / PERIOD;
          for (const cell of cells) drawPair(cell, phase, detail, setAnchor, rotation);
        }
      };
    };
  }

  const models = global.ProtistMotionModels = global.ProtistMotionModels || {};
  models.vol = {
    asset: 'vol-swim',
    note: '右へ泳ぐ群体を追っています。鞭毛で水を後ろへかき、進む方向を軸に回転します。②の生殖細胞と③の娘群体の動きに注目しましょう。',
    prepare: prepare(false)
  };
  models.volCell = {
    asset: 'volCell',
    note: '左の体細胞の2本の鞭毛は、水を左へかいた後、先端を丸めて右へ戻ります。右の生殖細胞には鞭毛がありません。',
    prepare: prepare(true)
  };
})(window);
