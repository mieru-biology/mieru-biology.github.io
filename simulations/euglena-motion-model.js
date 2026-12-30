/* Non-planar, slowed Euglena beat in the coordinates of the Blender plate. */
(function (global) {
  'use strict';

  // Projected basal opening and true axis length from the 120 cross-sections
  // of the Blender mesh. The 2D length changes as the filament turns in depth.
  const BASE = [400, 161, 0];
  const ARC_LENGTH = 380.27;
  const PERIOD = 2600;
  const TAU = 2 * Math.PI;
  const PIECES = 32;
  const STEPS = 4;
  const SEGMENTS = PIECES * STEPS;

  function smooth(start, end, s) {
    const t = Math.max(0, Math.min(1, (s - start) / (end - start)));
    return t * t * (3 - 2 * t);
  }

  function frame(timeMs) {
    const time = Number.isFinite(timeMs) ? timeMs : 0;
    const phase = TAU * (((time % PERIOD) + PERIOD) % PERIOD) / PERIOD;
    const points = [BASE.slice()];
    const step = ARC_LENGTH / SEGMENTS;
    for (let i = 0; i < SEGMENTS; i++) {
      const s = (i + .5) / SEGMENTS;
      const wave = TAU * 1.42 * s - phase;
      const gain = smooth(.062, .54, s);
      const bend = -Math.PI / 2 + 1.65 * smooth(.03, .305, s)
        + .25 * smooth(.05, .25, s) * Math.cos(phase);

      // A travelling bend with alternating torsion, after the spinning-lasso
      // observations in Cicconofri et al., eLife 2021. This is a schematic
      // beat, not digitised motion data. Only its projection forms a loop.
      const along = 1 + 1.68 * gain * Math.cos(wave);
      const across = 1.64 * gain * Math.sin(wave);
      const depth = 1.86 * gain * (.41 * Math.cos(wave) +
        .52 * Math.sin(2 * wave) + .44 * Math.sin(wave));
      const scale = step / Math.hypot(along, across, depth);
      const [x, y, z] = points[i];
      points.push([
        x + scale * (along * Math.cos(bend) - across * Math.sin(bend)),
        y + scale * (along * Math.sin(bend) + across * Math.cos(bend)),
        z + scale * depth
      ]);
    }
    // The teaching leader follows the same point along the physical shaft.
    const anchor = points[88].slice(0, 2);
    return {points, anchor};
  }

  function prepare(art, diagram, {setAnchor}) {
    const axis = art.querySelector('[data-eugl-flagellum]');
    const outline = art.querySelector('[data-eugl-outline]');
    const surface = art.querySelector('[data-eugl-surface]');
    if (!axis || !outline || !surface) throw new Error('Missing Euglena artwork');
    const segments = Array.from({length: PIECES}, () => {
      const edge = document.createElementNS(art.namespaceURI, 'path');
      const fill = document.createElementNS(art.namespaceURI, 'path');
      outline.appendChild(edge);
      surface.appendChild(fill);
      return {edge, fill};
    });
    return {
      draw(timeMs) {
        const {points, anchor} = frame(timeMs);
        const coords = points.map(([x, y]) => +x.toFixed(2) + ' ' + +y.toFixed(2));
        axis.setAttribute('d', 'M' + coords.join('L'));
        // Use the fixed 3D arc coordinate to taper the shaft. Paint the
        // nearest part last, so projected crossings keep their depth cue.
        const order = segments.map((_, i) => i).sort((a, b) =>
          points[a * STEPS + 2][2] - points[b * STEPS + 2][2]);
        order.forEach((i, j) => {
          const start = i * STEPS;
          const path = 'M' + coords.slice(start, start + STEPS + 1).join('L');
          const width = 8 - 5.4 * (i + .5) / PIECES;
          const light = Math.round(36 + points[start + 2][2] * .18);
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
    module.exports = {frame, BASE, PERIOD, ARC_LENGTH};
  }
  if (global) {
    global.ProtistMotionModels = global.ProtistMotionModels || {};
    global.ProtistMotionModels.eugl = {
      asset: 'eugl',
      note: '体の外に長く伸びる鞭毛は1本です。曲がりが根元から先へ伝わり、立体的な動きが輪のように見える瞬間をゆっくり示しています。',
      prepare
    };
  }
})(typeof window === 'undefined' ? null : window);
