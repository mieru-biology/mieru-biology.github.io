/* Register the diagram's Blender plate to the motion in media/euglena-light.mp4. */
(function (global) {
  'use strict';

  const BASE = [400, 161, 0];
  const ARC_LENGTH = 380.27; // Blender mesh, before camera projection
  const BEAT = 1750; // about 42 frames in the 24 fps whole-cell view
  const PERIOD = 2 * BEAT;
  const TAU = 2 * Math.PI;
  const PIECES = 32;
  const STEPS = 4;
  const SEGMENTS = PIECES * STEPS;

  // Centreline landmarks traced every second video frame. Coordinates in
  // the half-size (260,180)-(760,480) crop, beginning at the opening. The
  // two tight loops move along opposite sides of the shaft in one beat.
  const traces = [
    [127,135,130,124,137,108,140,78,142,48,138,53,126,58,110,57],
    [129,135,132,126,143,118,144,96,146,64,141,49,131,42,113,43,96,44],
    [131,135,135,126,149,124,147,104,148,70,141,52,122,38,96,32],
    [134,135,139,126,152,129,143,106,139,72,134,50,125,36,112,28],
    [136,135,140,126,151,130,135,117,125,100,129,54,127,38],
    [137,135,139,125,141,123,142,125,123,123,106,114,110,86,119,51],
    [139,135,139,122,127,112,96,116,84,113,93,93,103,60],
    [140,135,140,118,130,103,112,98,85,104,75,104,90,85,103,64],
    [141,135,144,112,138,95,121,87,87,91,106,85,123,70],
    [141,134,147,100,143,81,131,74,120,74,135,79,150,79,156,76],
    [141,134,146,103,158,72,162,58,181,70,196,74],
    [141,133,142,111,154,86,170,57,186,47,200,54,220,68],
    [141,131,141,122,138,114,153,96,166,60,185,45,203,48,222,60],
    [141,130,140,121,136,117,132,118,149,107,164,66,180,49,194,48,211,52],
    [140,128,138,118,134,118,131,122,143,120,159,108,174,61,191,44],
    [139,127,140,116,137,118,138,124,151,126,167,121,176,104,180,47],
    [138,126,143,114,160,121,182,124,193,120,189,91,190,60],
    [136,124,141,112,163,106,184,110,208,120,198,102,199,69],
    [134,123,141,104,165,90,190,95,201,107,194,104,183,89,181,68],
    [133,121,141,84,152,74,165,75,175,87,164,86,152,77,146,61],
    [131,120,136,84,139,59,143,57,144,60,138,62,116,58,106,51]
  ];

  // Cubic interpolation through landmarks, then resample all 21 poses
  // at equal arc intervals so changing the number of knots is harmless.
  function cubic(a, b, c, d, t) {
    return b + .5 * t * (c - a + t * (2*a - 5*b + 4*c - d + t * (3*(b-c) + d - a)));
  }

  function sample(row) {
    const line = [[0, 0, 0]];
    let length = 0;
    for (let i = 0; i < row.length - 2; i += 2) {
      for (let j = 1; j <= 16; j++) {
        const [x, y] = [0, 1].map(k => cubic(
          row[Math.max(0, i-2)+k], row[i+k], row[i+2+k],
          row[Math.min(row.length-2, i+4)+k], j / 16) - row[k]);
        const last = line[line.length - 1];
        length += Math.hypot(x - last[0], y - last[1]);
        line.push([x, y, length]);
      }
    }
    let next = 1;
    return Array.from({length: SEGMENTS + 1}, (_, i) => {
      const s = i * length / SEGMENTS;
      while (line[next][2] < s) next++;
      const a = line[next-1], b = line[next], t = (s - a[2]) / (b[2] - a[2]);
      return [0, 1].map(k => 2.1 * (a[k] + t * (b[k] - a[k])));
    });
  }

  const poses = traces.map(sample);
  function frame(timeMs) {
    const time = Number.isFinite(timeMs) ? ((timeMs % PERIOD) + PERIOD) % PERIOD : 0;
    const beat = (time % BEAT) / BEAT;
    const f = beat * poses.length;
    const i = Math.floor(f);
    const [a, b, c, d] = [-1, 0, 1, 2].map(n => poses[(i + n + poses.length) % poses.length]);
    const points = b.map((p, j) => [
      BASE[0] + cubic(a[j][0], p[0], c[j][0], d[j][0], f-i),
      BASE[1] + cubic(a[j][1], p[1], c[j][1], d[j][1], f-i),
      0
    ]);

    // A single view constrains x and y only. Infer a travelling depth
    // wave for shading and crossings, scaling it to keep the 3D length.
    // The phase follows the traced loops so points that cross in the
    // image stay separated in depth on each side of the beat.
    const planar = [], depth = [];
    for (let j = 1; j <= SEGMENTS; j++) {
      const [x, y] = points[j], prev = points[j-1];
      planar.push((x - prev[0])**2 + (y - prev[1])**2);
      depth.push(Math.sin(TAU * (.44 * j / SEGMENTS - beat - .124)));
    }
    let low = 0, high = 6;
    for (let k = 0; k < 31; k++) {
      const scale = (low + high) / 2;
      let length = 0;
      for (let j = 0; j < SEGMENTS; j++) length += Math.sqrt(planar[j] + (scale * depth[j])**2);
      if (length < ARC_LENGTH) low = scale;
      else high = scale;
    }
    for (let j = 1; j <= SEGMENTS; j++) {
      points[j][2] = points[j-1][2] + low * depth[j-1];
    }

    // Track the swimmer, retaining its measured lateral sway, rise and
    // pitch while the camera follows its net forward motion.
    const roll = TAU * time / PERIOD;
    const angle = .071 * Math.sin(roll + .12);
    const cos = .89 * Math.cos(angle), sin = .89 * Math.sin(angle);
    const tx = 438 + 23 * Math.sin(roll) - cos * BASE[0] + sin * BASE[1];
    const ty = 237 + 18 * Math.cos(roll) - sin * BASE[0] - cos * BASE[1];
    const matrix = [cos, sin, -sin, cos, tx, ty];
    const project = ([x, y]) => [cos*x - sin*y + tx, sin*x + cos*y + ty];
    const anchor = project(points[76]);
    return {points, matrix, project, anchor};
  }

  function prepare(art, diagram, {setAnchor}) {
    const axis = art.querySelector('[data-eugl-flagellum]');
    const outline = art.querySelector('[data-eugl-outline]');
    const surface = art.querySelector('[data-eugl-surface]');
    if (!axis || !outline || !surface) throw new Error('Missing Euglena artwork');
    const swimmer = document.createElementNS(art.namespaceURI, 'g');
    swimmer.setAttribute('data-eugl-swimmer', '');
    swimmer.append(art.querySelector('[data-eugl-body]'), axis.parentNode);
    art.appendChild(swimmer);
    const parts = Array.from(diagram.querySelectorAll('.target[data-part]'))
      .filter(target => Number(target.dataset.part) > 0)
      .map(target => {
        const halo = target.querySelector('.halo');
        return [Number(target.dataset.part), [Number(halo.getAttribute('cx')), Number(halo.getAttribute('cy'))]];
      });
    const segments = Array.from({length: PIECES}, () => {
      const edge = document.createElementNS(art.namespaceURI, 'path');
      const fill = document.createElementNS(art.namespaceURI, 'path');
      outline.appendChild(edge);
      surface.appendChild(fill);
      return {edge, fill};
    });
    return {
      draw(timeMs) {
        const {points, anchor, matrix, project} = frame(timeMs);
        swimmer.setAttribute('transform', 'matrix(' + matrix.join(' ') + ')');
        for (const [index, point] of parts) setAnchor(index, ...project(point));
        const coords = points.map(([x, y]) => +x.toFixed(2) + ' ' + +y.toFixed(2));
        axis.setAttribute('d', 'M' + coords.join('L'));
        // Taper the shaft from root to tip. Paint the
        // nearest part last, so projected crossings keep their depth cue.
        const order = segments.map((_, i) => i).sort((a, b) =>
          points[a * STEPS + 2][2] - points[b * STEPS + 2][2]);
        order.forEach((i, j) => {
          const start = i * STEPS;
          const path = 'M' + coords.slice(start, start + STEPS + 1).join('L');
          const width = 8 - 5.4 * (i + .5) / PIECES;
          const light = Math.round(35 + points[start + 2][2] * .039);
          const {edge, fill} = segments[j];
          edge.setAttribute('d', path);
          edge.setAttribute('stroke-width', width);
          fill.setAttribute('d', path);
          fill.setAttribute('stroke-width', width * .74);
          fill.setAttribute('stroke', 'hsl(173, 59%, ' + light + '%)');
        });
        setAnchor(0, anchor[0], anchor[1]);
      }
    };
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = {frame, BASE, PERIOD, BEAT, ARC_LENGTH};
  }
  if (global) {
    global.ProtistMotionModels = global.ProtistMotionModels || {};
    global.ProtistMotionModels.eugl = {
      asset: 'eugl',
      note: '泳ぐミドリムシを追いながら、前端の長い鞭毛が左右に大きくしなり、輪を描く様子を観察できます。動きは動画に合わせてゆっくり示しています。',
      prepare
    };
  }
})(typeof window === 'undefined' ? null : window);
