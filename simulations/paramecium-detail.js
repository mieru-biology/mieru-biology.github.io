(() => {
  'use strict';

  const dialog = document.getElementById('paramecium-detail');
  const canvas = document.getElementById('para-detail-canvas');
  const angle = document.getElementById('para-angle');
  const context = canvas.getContext('2d');
  const fullTurn = 2 * Math.PI;
  const center = 280;
  const top = 45;
  const length = 476;
  const profile = [0, 61, 91, 111, 120, 121, 115, 105, 89, 69, 42, 0];
  const views = [...dialog.querySelectorAll('[data-para-view]')];
  const guides = {
    surface: document.getElementById('para-surface-guide'),
    section: document.getElementById('para-section-guide')
  };
  const descriptions = {
    surface: 'ゾウリムシの表面。1は体の長軸に沿う繊毛列。2は口側を斜めに走る口溝。',
    section: 'ゾウリムシの縦断面。口溝の反対側に1の前方と2の後方の収縮胞があり、3の放射管が各収縮胞につながる。4は口溝と細胞口。'
  };
  let view = 'surface';
  let pendingFrame = 0;
  let opener;

  function smooth(value) {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  }

  function radius(t) {
    if (t <= 0 || t >= 1) return 0;
    const index = t * (profile.length - 1);
    const i = Math.floor(index);
    const a = profile[Math.max(0, i - 1)];
    const b = profile[i];
    const c = profile[i + 1];
    const d = profile[Math.min(profile.length - 1, i + 2)];
    const f = index - i;
    // Round the anterior cap and match the slope of the adjoining profile.
    if (i === 0) return c * Math.sqrt(f) + .5 * (d - c) * f * (f - 1);
    return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d
      + f * (3 * (b - c) + d - a)));
  }

  function grooveCenter(t) {
    return -.57 + .83 * t;
  }

  function grooveEnvelope(t) {
    return smooth((t - .09) / .16) * smooth((.64 - t) / .13);
  }

  function angularDistance(value) {
    return Math.atan2(Math.sin(value), Math.cos(value));
  }

  function surface(t, theta, rotation) {
    const distance = angularDistance(theta - grooveCenter(t));
    const recess = 31 * grooveEnvelope(t) * Math.exp(-Math.pow(distance / .225, 2));
    const r = radius(t) - recess;
    const x = r * Math.sin(theta);
    const z = .82 * r * Math.cos(theta);
    return {
      x: x * Math.cos(rotation) - z * Math.sin(rotation),
      y: top + t * length,
      z: x * Math.sin(rotation) + z * Math.cos(rotation)
    };
  }

  function mark(number, x, y, targetX, targetY) {
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(targetX, targetY);
    context.lineWidth = 1.8;
    context.strokeStyle = '#15483f';
    context.stroke();
    context.fillStyle = '#15483f';
    context.beginPath();
    context.arc(targetX, targetY, 3.2, 0, fullTurn);
    context.fill();
    context.beginPath();
    context.arc(x, y, 15, 0, fullTurn);
    context.fill();
    context.strokeStyle = '#f7fffb';
    context.lineWidth = 2;
    context.stroke();
    context.fillStyle = '#fff';
    context.font = '700 17px system-ui, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(number, x, y + .4);
  }

  function orientation() {
    context.fillStyle = '#426e62';
    context.font = '16px system-ui, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText('前端', center, 20);
    context.fillText('後端', center, 550);
  }

  // Ciliary rows follow the long axis. Near the mouth they bend around the oral field.
  function ciliaryRow(t, initialAngle) {
    const distance = angularDistance(initialAngle - grooveCenter(t));
    const bend = .16 * grooveEnvelope(t) * Math.max(0, 1 - Math.abs(distance) / .65);
    return initialAngle + Math.sign(distance) * bend;
  }

  function drawCilia(rotation, front) {
    const shafts = new Path2D();
    const bases = new Path2D();
    for (let row = 0; row < 42; row++) {
      const initialAngle = fullTurn * row / 42;
      for (let i = 0; i < 47; i++) {
        const t = .027 + (.944 * (i + (row % 2) * .38)) / 46.4;
        const theta = ciliaryRow(t, initialAngle);
        if (grooveEnvelope(t) > .44 && Math.abs(angularDistance(theta - grooveCenter(t))) < .23) continue;
        const point = surface(t, theta, rotation);
        if ((point.z >= 0) !== front) continue;
        const adjacent = surface(t, theta + .02, rotation);
        const facing = (adjacent.x - point.x) / .02;
        const side = (point.x / Math.max(radius(t), 1));
        const ciliumLength = t > .91 ? 15 + 7 * smooth((t - .91) / .06) : 8.5 + 1.7 * Math.sin(row * 9 + i * 3);
        const tipX = point.x + side * ciliumLength;
        const tipY = point.y + ciliumLength * (.58 + .12 * Math.cos(row + i));
        shafts.moveTo(center + point.x, point.y);
        shafts.quadraticCurveTo(center + tipX, point.y + ciliumLength * .04, center + tipX - facing * .013, tipY);
        if (front) {
          bases.moveTo(center + point.x + .83, point.y);
          bases.arc(center + point.x, point.y, .83, 0, fullTurn);
        }
      }
    }
    context.lineWidth = front ? .83 : .95;
    context.strokeStyle = front ? '#2b635a8c' : '#467b7095';
    context.stroke(shafts);
    if (front) {
      context.fillStyle = '#4c7d7290';
      context.fill(bases);
    }
  }

  function drawSurface() {
    const rotation = (Number(angle.value) - 37) * Math.PI / 180;
    const bands = 74;
    const sectors = 90;
    const points = Array.from({ length: bands + 1 }, (_, i) =>
      Array.from({ length: sectors + 1 }, (_, j) => surface(i / bands, fullTurn * j / sectors, rotation)));
    const faces = [];
    for (let i = 0; i < bands; i++) {
      for (let j = 0; j < sectors; j++) {
        const a = points[i][j];
        const b = points[i][j + 1];
        const c = points[i + 1][j + 1];
        const d = points[i + 1][j];
        const nx = b.z - a.z + c.z - d.z;
        const nz = a.x - b.x + d.x - c.x;
        const normalLength = Math.hypot(nx, nz);
        const light = normalLength ? Math.max(0, (nx * .46 - nz * .87) / normalLength) : 0;
        const theta = fullTurn * (j + .5) / sectors;
        const t = (i + .5) / bands;
        const lip = grooveEnvelope(t) * Math.exp(-Math.pow(angularDistance(theta - grooveCenter(t)) / .18, 2));
        faces.push({
          points: [a, b, c, d],
          depth: (a.z + b.z + c.z + d.z) / 4,
          light: 42 + 42 * light - 19 * lip
        });
      }
    }
    faces.sort((a, b) => a.depth - b.depth);
    drawCilia(rotation, false);
    context.lineWidth = .65;
    for (const face of faces) {
      context.beginPath();
      for (const point of face.points) context.lineTo(center + point.x, point.y);
      context.closePath();
      context.fillStyle = context.strokeStyle = 'hsl(163, 23%, ' + face.light + '%)';
      context.fill();
      context.stroke();
    }
    drawCilia(rotation, true);

    const row = ciliaryRow(.29, rotation - .66);
    const rowPoint = surface(.29, row, rotation);
    mark(1, 101, 162, center + rowPoint.x, rowPoint.y);
    const groove = surface(.43, grooveCenter(.43), rotation);
    if (groove.z > 12) mark(2, 466, 236, center + groove.x, groove.y);
  }

  function fillOval(x, y, width, height, rotation, palette) {
    const gradient = context.createRadialGradient(x - width * .17, y - height * .2, 0, x, y, Math.max(width, height));
    gradient.addColorStop(0, palette[0]);
    gradient.addColorStop(1, palette[1]);
    context.beginPath();
    context.ellipse(x, y, width, height, rotation, 0, fullTurn);
    context.fillStyle = gradient;
    context.fill();
    context.strokeStyle = palette[2];
    context.lineWidth = 1.1;
    context.stroke();
  }

  function vacuole(x, y, size) {
    // The visible arms summarize canals extending at several depths.
    const arms = [-2.12, -1.32, -.72, -.2, .48, 1.13, 1.9];
    let markerTarget;
    arms.forEach((a, index) => {
      const outer = size * (2 + .23 * Math.sin(index * 4));
      const dx = Math.cos(a), dy = Math.sin(a);
      const startX = x + dx * size * .6, startY = y + dy * size * .6;
      const endX = x + dx * outer, endY = y + dy * outer;
      context.beginPath();
      context.moveTo(startX, startY);
      context.quadraticCurveTo(x + dx * outer * .78 - dy * 5, y + dy * outer * .78 + dx * 5, endX, endY);
      context.strokeStyle = '#397673';
      context.lineWidth = 3.3;
      context.stroke();
      context.strokeStyle = '#aadbda';
      context.lineWidth = 1.45;
      context.stroke();
      fillOval(x + dx * size * 1.03, y + dy * size * 1.03, size * .26, size * .11, a, ['#e9fbf6', '#70aaa5', '#4e8b86']);
      if (index === 5) markerTarget = [endX, endY];
    });

    const edge = center - radius((y - top) / length);
    context.beginPath();
    context.moveTo(x - size * .63, y);
    context.lineTo(edge, y + 2);
    context.strokeStyle = '#34726c';
    context.lineWidth = 2;
    context.stroke();
    fillOval(edge, y + 2, 2, 3.5, 0, ['#e4fffa', '#5b9691', '#29645c']);
    fillOval(x, y, size * .72, size * .66, 0, ['#fbfffb', '#79b8b8', '#316c6c']);
    return markerTarget;
  }

  function drawSection() {
    const body = new Path2D();
    body.moveTo(center, top);
    for (let i = 1; i <= 100; i++) {
      const t = i / 100;
      const notch = 29 * grooveEnvelope(t) + 13 * Math.exp(-Math.pow((t - .53) / .038, 2));
      body.lineTo(center + radius(t) - notch, top + t * length);
    }
    for (let i = 99; i >= 0; i--) {
      const t = i / 100;
      body.lineTo(center - radius(t), top + t * length);
    }
    body.closePath();
    const interior = context.createLinearGradient(155, 0, 401, 0);
    interior.addColorStop(0, '#a3c9bd');
    interior.addColorStop(.24, '#d6e8df');
    interior.addColorStop(.62, '#eff7ee');
    interior.addColorStop(1, '#aeccbc');
    context.fillStyle = interior;
    context.fill(body);
    context.save();
    context.clip(body);
    context.fillStyle = '#54847235';
    context.beginPath();
    for (let i = 1; i < 370; i++) {
      const x = 154 + (i * 69.641) % 250;
      const y = 55 + (i * 19.371) % 466;
      const r = .52 + (i * .312) % 1.12;
      context.moveTo(x + r, y);
      context.arc(x, y, r, 0, fullTurn);
    }
    context.fill();
    const foodPalette = ['#eef3da', '#b3c7a3', '#89a58b'];
    for (const [x, y, r] of [[280,125,14],[322,160,10],[257,220,13],[301,354,15],[260,405,11],[300,425,8]]) {
      fillOval(x, y, r, r * .88, .2, foodPalette);
    }
    fillOval(275, 291, 28, 48, -.27, ['#edf0e8', '#9baba8', '#819793']);
    fillOval(307, 287, 8, 10, -.2, ['#eaf2ea', '#a6b8af', '#829891']);
    context.restore();
    context.strokeStyle = '#4b7b70';
    context.lineWidth = 2.6;
    context.stroke(body);
    context.beginPath();
    context.moveTo(365, 257);
    context.bezierCurveTo(354, 271, 329, 275, 327, 297);
    context.strokeStyle = '#557e6d';
    context.lineWidth = 2.7;
    context.stroke();

    context.save();
    context.clip(body);
    vacuole(217, 173, 22);
    const target = vacuole(215, 391, 19);
    context.restore();
    mark(1, 95, 155, 217, 173);
    mark(2, 95, 410, 215, 391);
    mark(3, 434, 404, target[0], target[1]);
    mark(4, 451, 256, 337, 278);
  }

  function requestDraw() {
    canvas.setAttribute('aria-label', descriptions[view]);
    if (pendingFrame || !dialog.open) return;
    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = 0;
      if (!dialog.open) return;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = 560 * density;
      canvas.height = 570 * density;
      context.scale(density, density);
      if (view === 'surface') drawSurface();
      else drawSection();
      orientation();
    });
  }

  document.getElementById('work').addEventListener('click', event => {
    const trigger = event.target.closest('.paramecium-open');
    if (!trigger) return;
    opener = trigger;
    requestDraw();
  });
  dialog.addEventListener('close', () => {
    if (opener?.isConnected) opener.focus();
  });
  angle.addEventListener('input', requestDraw);
  for (const preset of dialog.querySelectorAll('[data-para-angle]')) {
    preset.addEventListener('click', () => {
      angle.value = preset.dataset.paraAngle;
      requestDraw();
    });
  }
  for (const button of views) {
    button.addEventListener('click', () => {
      view = button.dataset.paraView;
      for (const candidate of views) {
        const isActive = candidate.dataset.paraView === view;
        candidate.setAttribute('aria-pressed', String(isActive));
        guides[candidate.dataset.paraView].hidden = !isActive;
      }
      requestDraw();
    });
  }
})();
