/* Paired Chlamydomonas flagellar strokes for the Blender observation drawing. */
(function (global) {
  'use strict';

  const PERIOD = 2400;
  // Coordinates in the 724-unit viewBox. A 312-unit centreline starts at
  // each basal opening of the approved orthographic Blender render.
  const ARC_LENGTH = 312;
  const SEGMENTS = 48;
  const LEFT_BASE = [346.3, 229.9];
  const RIGHT_BASE = [377.7, 229.9];
  const KNOTS = [0, .08, .16, .22, .28, .34, .40, .47, .56, .68, .80, .92, 1];

  // Tangent angles, measured outwards from the anterior direction. The broad
  // effective stroke is followed by a bent recovery stroke, mirrored by the
  // second flagellum. These are slowed teaching poses, not measured beat data.
  const POSES = [
    // The resting bend follows the still image. The first few segments sit
    // against the flagellar collars throughout the effective and return strokes.
    {phase: 0,   angles: [.16, .19, .30, .47, .73, 1.04, 1.22, 1.35, 1.40, 1.33, 1.17, 1.07, 1.04]},
    {phase: .42, angles: [.16, .19, .32, .60, 1.17, 1.51, 1.75, 1.95, 2.02, 2.09, 2.14, 2.21, 2.25]},
    {phase: .65, angles: [.16, .19, .32, .61, 1.18, 1.52, 1.78, 2.29, 2.57, 1.79, 1.02, .10, -.40]},
    {phase: .84, angles: [.16, .19, .30, .54, .98, 1.29, 1.39, 1.59, 1.72, 1.22, .72, .53, .43]}
  ];

  // Periodic, shape-preserving Hermite tangents. Individual bends turn at
  // different times, so the whole flagellum does not stop between poses.
  const SLOPES = POSES.map((pose, index) => {
    const previous = POSES[(index + POSES.length - 1) % POSES.length];
    const next = POSES[(index + 1) % POSES.length];
    const before = pose.phase - previous.phase + (index === 0 ? 1 : 0);
    const after = next.phase - pose.phase + (index === POSES.length - 1 ? 1 : 0);
    return pose.angles.map((angle, knot) => {
      const incoming = (angle - previous.angles[knot]) / before;
      const outgoing = (next.angles[knot] - angle) / after;
      if (incoming * outgoing <= 0) return 0;
      const w1 = 2 * after + before;
      const w2 = after + 2 * before;
      return (w1 + w2) / (w1 / incoming + w2 / outgoing);
    });
  });

  function anglesAt(phase) {
    let index = POSES.length - 1;
    while (index > 0 && phase < POSES[index].phase) index--;
    const nextIndex = (index + 1) % POSES.length;
    const start = POSES[index];
    const end = POSES[nextIndex];
    const duration = (nextIndex === 0 ? 1 : end.phase) - start.phase;
    const u = (phase - start.phase) / duration;
    const u2 = u * u;
    const u3 = u2 * u;
    return start.angles.map((angle, knot) =>
      (2 * u3 - 3 * u2 + 1) * angle +
      (u3 - 2 * u2 + u) * duration * SLOPES[index][knot] +
      (-2 * u3 + 3 * u2) * end.angles[knot] +
      (u3 - u2) * duration * SLOPES[nextIndex][knot]
    );
  }

  function pointsAt(phase) {
    const angles = anglesAt(phase);
    const points = [LEFT_BASE.slice()];
    const step = ARC_LENGTH / SEGMENTS;
    let knot = 0;
    for (let index = 0; index < SEGMENTS; index++) {
      const s = (index + .5) / SEGMENTS;
      while (knot < KNOTS.length - 2 && s > KNOTS[knot + 1]) knot++;
      const u = (s - KNOTS[knot]) / (KNOTS[knot + 1] - KNOTS[knot]);
      const blend = u * u * (3 - 2 * u);
      const angle = angles[knot] + (angles[knot + 1] - angles[knot]) * blend;
      const previous = points[points.length - 1];
      // Integrating equal-length segments prevents the flagellum stretching
      // or shrinking while it bends. The base is never transformed.
      points.push([
        previous[0] - step * Math.sin(angle),
        previous[1] - step * Math.cos(angle)
      ]);
    }
    return points;
  }

  function pathFromPoints(points) {
    const number = value => Number(value.toFixed(2));
    let path = `M${points[0][0]} ${points[0][1]}`;
    for (let index = 0; index < points.length - 1; index++) {
      const before = points[Math.max(0, index - 1)];
      const start = points[index];
      const end = points[index + 1];
      const after = points[Math.min(points.length - 1, index + 2)];
      const control1 = [start[0] + (end[0] - before[0]) / 6,
        start[1] + (end[1] - before[1]) / 6];
      const control2 = [end[0] - (after[0] - start[0]) / 6,
        end[1] - (after[1] - start[1]) / 6];
      path += `C${number(control1[0])} ${number(control1[1])} ` +
        `${number(control2[0])} ${number(control2[1])} ` +
        `${number(end[0])} ${number(end[1])}`;
    }
    return path;
  }

  function frame(timeMs) {
    const time = Number.isFinite(timeMs) ? timeMs : 0;
    const phase = ((time % PERIOD) + PERIOD) % PERIOD / PERIOD;
    const leftPoints = pointsAt(phase);
    const rightPoints = leftPoints.map(point => [724 - point[0], point[1]]);
    // Follow one material point, rather than allowing the leader to slide
    // along the flagellum. Other organelle anchors remain unchanged.
    const anchor = leftPoints[Math.round(SEGMENTS * .6875)].slice();
    return {
      left: pathFromPoints(leftPoints),
      right: pathFromPoints(rightPoints),
      leftPoints,
      rightPoints,
      anchor
    };
  }

  // Offset both edges along the local normal. Width is tied to arc length,
  // so the shaft tapers consistently as it bends, even at the recovery tip.
  function shaft(points) {
    const edge = [];
    const opposite = [];
    const n = points.length - 1;
    for (let i = 0; i <= n; i++) {
      const a = points[Math.max(0, i - 1)];
      const b = points[Math.min(n, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const radius = 4.59 - 3.18 * Math.pow(i / n, 1.24);
      const k = radius / Math.hypot(dx, dy);
      const [x, y] = points[i];
      edge.push([x - dy * k, y + dx * k]);
      opposite.push([x + dy * k, y - dx * k]);
    }
    return pathFromPoints(edge) + 'L' + pathFromPoints(opposite.reverse()).slice(1) + 'Z';
  }

  function prepare(art, diagram, helpers) {
    const left = Array.from(art.querySelectorAll('[data-chl-flagellum="left"]'));
    const right = Array.from(art.querySelectorAll('[data-chl-flagellum="right"]'));
    const surface = Array.from(art.querySelectorAll('[data-chl-shaft]'));
    if (left.length !== 2 || right.length !== 2) {
      throw new Error('The Chlamydomonas drawing is missing its flagellar paths.');
    }
    return {
      draw(timeMs) {
        const current = frame(timeMs);
        left.forEach(path => path.setAttribute('d', current.left));
        right.forEach(path => path.setAttribute('d', current.right));
        // Both shafts share one outline. The right one is mirrored in the SVG.
        if (surface.length) {
          const outline = shaft(current.leftPoints);
          surface.forEach(path => path.setAttribute('d', outline));
        }
        helpers.setAnchor(0, current.anchor[0], current.anchor[1]);
      }
    };
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = {frame, PERIOD, ARC_LENGTH, LEFT_BASE, RIGHT_BASE};
  }
  if (global) {
    global.ProtistMotionModels = global.ProtistMotionModels || {};
    global.ProtistMotionModels.chl = {
      asset: 'chlProto',
      note: '2本の鞭毛の動きを、観察しやすい速さで表した模式アニメーションです。',
      prepare
    };
  }
})(typeof window === 'undefined' ? null : window);
