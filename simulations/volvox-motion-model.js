/* Volvox somatic cells. Coordinates are projected from the Blender models
   into the 724-unit viewBox of each plate. Only the flagella move. */
(function (global) {
  'use strict';

  const PERIOD = 2200;
  const DETAIL_STEPS = 48;
  const RIM_STEPS = 12;
  const ANCHOR = 19; // fixed material point, about 40% along the left shaft

  // Tangent angles (radians) at equal distances along the shaft, sampled
  // every eighth of a slowed, schematic beat. A near-straight effective
  // stroke is followed by a bend that travels from the base to the tip.
  const poses = [
    [-.08, -.48, -.80, -1.0, -.80, -.50, -.10, .15, .40],
    [-.05, -.19, -.25, -.30, -.25, -.20, -.10, .10, .20],
    [   0,  .22,  .35,  .35,  .25,  .20,  .10,   0,-.20],
    [ .05,  .45,  .70,  .70,  .63,  .54,  .47, .30, .22],
    [ .08,  .32,  .65,  .85,  .90, 1.00, 1.10,1.00,1.00],
    [   0, -.65, -.75,    0,  .80, 1.20, 1.30,1.30,1.30],
    [-.05, -.80,-1.10,-1.20, -.80,  .25,  .95,1.20,1.30],
    [-.08, -.65, -.95,-1.05,-1.00, -.60,  .02, .65,1.10]
  ];

  function cubic(a, b, c, d, u) {
    return b + .5 * u * (c - a + u * (2*a - 5*b + 4*c - d + u * (3*(b-c) + d - a)));
  }

  // Smooth interpolation in time, including across the loop boundary.
  function angles(phase) {
    const n = poses.length;
    const p = n * (phase - Math.floor(phase)), i = Math.floor(p);
    return poses[i].map((angle, k) => cubic(poses[(i+n-1)%n][k], angle,
      poses[(i+1)%n][k], poses[(i+2)%n][k], p-i));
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
    // Pole-to-pole delay creates the coordinated wave seen around the rim.
    // Close to the poles, the projected beat becomes more foreshortened.
    const angle = detail ? 0 : Math.atan2((x+a)/2 - 362, 362 - (y+b)/2);
    const reach = Math.min(1, Math.abs(Math.sin(angle)) * 4.6);
    // Fit the full stroke inside the detail plate. At colony scale retain
    // the slight size differences of the projected basal pairs.
    const length = detail ? 258 : 46 + (Math.hypot(x-a, y-b) - 4.4) * 4;
    const steps = detail ? DETAIL_STEPS : RIM_STEPS;
    return {
      stems: [filament(group, x, y, detail, 0), filament(group, a, b, detail, 1)],
      angle, steps, step: length / steps,
      delay: 1.45 * Math.abs(angle) / Math.PI,
      scale: detail ? 1 : Math.sign(angle) * reach * .85
    };
  }

  const coord = (x,y) => x.toFixed(2) + ' ' + y.toFixed(2);

  function drawPair(cell, phase, detail, setAnchor) {
    const knots = angles(phase - cell.delay);
    const last = knots.length - 1, steps = cell.steps;
    // Both flagella of a Volvox somatic cell beat in the same direction.
    // Integrate fixed-length elements to keep the shaft from stretching.
    const directions = [];
    for (let j = 0; j < steps; ++j) {
      const s = last * (j+.5)/steps, i = Math.floor(s);
      directions.push(cell.angle + cell.scale * cubic(knots[Math.max(i-1,0)],
        knots[i],knots[i+1],knots[Math.min(last,i+2)],s-i));
    }
    cell.stems.forEach(({x,y,axis,body,light}, side) => {
      const spread = detail ? (side ? .043 : -.043) : (side ? -.042 : .042);
      let axisPath = 'M' + coord(x,y);
      const edge = detail && [], back = detail && [], glint = detail && [];
      for (let j = 0; j <= steps; ++j) {
        if (detail) {
          // A tapered shell and a narrow highlight follow the local normal.
          const t = ((directions[j-1] ?? directions[0]) +
            (directions[j] ?? directions[steps-1]))/2 + spread;
          const r = 4.12 - 2.95 * Math.pow(j/steps,1.18);
          const dx = r * Math.cos(t), dy = r * Math.sin(t);
          edge.push(coord(x-dx,y-dy));
          back.push(coord(x+dx,y+dy));
          glint.push(coord(x-.43*dx,y-.43*dy));
          if (!side && j === ANCHOR) setAnchor(0, x, y);
        }
        if (j === steps) break;
        x += cell.step * Math.sin(directions[j]+spread);
        y -= cell.step * Math.cos(directions[j]+spread);
        axisPath += 'L' + coord(x,y);
      }
      axis.setAttribute('d', axisPath);
      if (detail) body.setAttribute('d', 'M' + edge.join('L') + 'L' + back.reverse().join('L') + 'Z');
      light.setAttribute('d', detail ? 'M' + glint.join('L') : axisPath);
    });
  }

  function prepare(detail) {
    return async function (art, diagram, {setAnchor}) {
      const plate = new Image();
      plate.src = art.querySelector('image').href.baseVal;
      if (plate.decode) await plate.decode();
      const cells = Array.from(art.querySelectorAll('[data-vol-bases]'), g => pair(g, detail));
      if (!cells.length) throw new Error('The Volvox drawing is missing flagellar bases.');
      return {
        draw(ms) {
          const phase = (ms % PERIOD) / PERIOD;
          for (const cell of cells) drawPair(cell, phase, detail, setAnchor);
        }
      };
    };
  }

  const models = global.ProtistMotionModels = global.ProtistMotionModels || {};
  models.vol = {
    asset: 'vol',
    note: '群体の位置を固定し、輪郭に並ぶ体細胞の鞭毛を大きく描いています。上から下へ波のように動きが伝わる様子を、ゆっくり観察できます。',
    prepare: prepare(false)
  };
  models.volCell = {
    asset: 'volCell',
    note: '左の体細胞の動きをゆっくり示しています。2本の鞭毛が同じ方向に水を押し、曲がりながら戻ります。右の生殖細胞には鞭毛がありません。',
    prepare: prepare(true)
  };
})(window);
