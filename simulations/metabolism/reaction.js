(() => {
  'use strict';
  const duration = 5400;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const together = document.querySelector('#together');
  const reset = document.querySelector('#reset');
  const clamp = x => Math.max(0, Math.min(1, x));
  const mix = (a, b, t) => a + (b - a) * t;
  function ease(t, a, b) {
    const u = clamp((t - a) / (b - a));
    return u * u * (3 - 2 * u);
  }

  // Read positions from the static diagram so the moving parts line up at both ends.
  const simple = [...document.querySelectorAll('#separate use')];
  const chain = [...document.querySelectorAll('#joined use')];
  const coords = node => ['x', 'y'].map(k => Number(node.getAttribute(k)));
  // Spread the free molecules across the middle, then bring each part into place.
  const spread = [[-43, 94], [40, 52], [120, 110], [202, 100], [293, 52]];
  const positions = simple.map((node, i) => [coords(node), coords(chain[i])]);

  function createReaction(section) {
    const diagram = section.querySelector('.diagram');
    const track = diagram.querySelector('.track');
    const traveller = diagram.querySelector('.start').cloneNode(false);
    traveller.classList.replace('start', 'traveller');
    const links = document.querySelector('#joined g').cloneNode(true);
    const [shadow, shine] = links.querySelectorAll('path');
    shine.setAttribute('transform', 'translate(0 -2)');
    const parts = simple.map(node => node.cloneNode(true));
    traveller.append(links, ...parts);
    track.append(traveller);
    return {
      building: section.id === 'anabolism',
      name: section.querySelector('h2').firstChild.textContent,
      button: section.querySelector('button'),
      start: diagram.querySelector('.start'),
      end: diagram.querySelector('.end'),
      arrow: diagram.querySelector('.arrow'),
      diagram, traveller, parts, links, shadow, shine,
      progress: 0, running: false, origin: 0
    };
  }
  const reactions = [...document.querySelectorAll('.reaction')].map(createReaction);

  function paint(r) {
    const t = r.progress;
    const inMotion = t > 0 && t < 1;
    const enter = ease(t, .06, .36);
    const exit = ease(t, .65, .94);
    const center = ease(t, .07, .31) - ease(t, .69, .93);
    const pulse = r.building ? ease(t, .21, .54) : ease(t, .46, .79);
    const power = Math.sin(Math.PI * pulse);
    r.diagram.style.setProperty('--beam', pulse);
    r.diagram.style.setProperty('--pulse', power);
    r.diagram.style.setProperty('--curve', reduced.matches ? 0 : center);
    r.traveller.style.display = !inMotion || reduced.matches ? 'none' : 'block';

    if (reduced.matches) {
      // Step through the same stages without moving the molecules across the screen.
      r.start.style.opacity = !inMotion || t < .53 ? 1 : .2;
      r.end.style.opacity = !inMotion || t >= .53 ? 1 : .2;
      r.arrow.style.opacity = !inMotion || (t > .26 && t < .76) ? 1 : .35;
      return;
    }
    r.start.style.opacity = inMotion ? .14 * enter + .86 * ease(t, .89, 1) : 1;
    r.end.style.opacity = inMotion ? (1 - .86 * ease(t, 0, .07)) * (1 - exit) : 1;
    r.arrow.style.opacity = 1 - .94 * (ease(t, .06, .20) - ease(t, .8, .94));
    if (!inMotion) return;

    const change = ease(t, .365, .635);
    const joined = r.building ? change : 1 - change;
    r.traveller.style.setProperty('--travel', (enter + exit) * 33 + '%');
    const path = r.parts.map((part, i) => {
      const [[x0, y0], [x1, y1]] = positions[i];
      const x = mix(mix(x0, spread[i][0], center), x1, joined);
      const y = mix(mix(y0, spread[i][1], center), y1, joined);
      part.setAttribute('x', x);
      part.setAttribute('y', y);
      return x + ' ' + y;
    });
    const d = 'M' + path.join(' ');
    r.shadow.setAttribute('d', d);
    r.shine.setAttribute('d', d);
    r.links.setAttribute('opacity', ease(joined, .61, .96));
  }

  let frameId = null;
  let paired = false;
  function label(button, icon, text, prefix = '') {
    button.querySelector('use').setAttribute('href', '#' + icon);
    button.querySelector('span').textContent = text;
    button.setAttribute('aria-label', prefix + text);
  }
  function updateControls() {
    for (const r of reactions) {
      if (r.running) label(r.button, 'pause', '一時停止', r.name + 'を');
      else if (r.progress === 1) label(r.button, 'replay', 'もう一度', r.name + 'を');
      else label(r.button, 'play', r.progress ? '再開' : '再生', r.name + 'を');
    }
    if (paired && reactions[0].running) label(together, 'pause', '同時に停止');
    else if (paired && reactions[0].progress > 0 && reactions[0].progress < 1) label(together, 'play', '同時に再開');
    else label(together, 'play', '同時に再生');
  }
  function tick(now) {
    frameId = null;
    for (const r of reactions) {
      if (!r.running) continue;
      r.progress = clamp((now - r.origin) / duration);
      paint(r);
      if (r.progress === 1) {
        r.running = false;
        updateControls();
      }
    }
    if (reactions.some(r => r.running)) frameId = requestAnimationFrame(tick);
  }
  function toggle(items, restart = false) {
    const play = restart || !items[0].running;
    const now = performance.now();
    for (const r of items) {
      if (restart || r.progress === 1) r.progress = 0;
      r.running = play;
      r.origin = now - r.progress * duration;
      paint(r);
    }
    if (play && frameId === null) frameId = requestAnimationFrame(tick);
    updateControls();
  }
  for (const r of reactions) {
    paint(r);
    r.button.addEventListener('click', () => {
      paired = false;
      toggle([r]);
    });
    r.button.hidden = false;
  }
  together.addEventListener('click', () => {
    const restart = !paired;
    paired = true;
    toggle(reactions, restart);
  });
  reset.addEventListener('click', () => {
    paired = false;
    for (const r of reactions) {
      r.running = false;
      r.progress = 0;
      paint(r);
    }
    updateControls();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      for (const r of reactions) r.running = false;
      updateControls();
    }
  });
  updateControls();
// Start shared lesson state

  // The two reactions may have been paused together or independently.
  window.MieruLesson = {
    capture: () => [paired, ...reactions.map(r => Math.round(r.progress * 100000))],
    restore(a) {
      if (!Array.isArray(a) || a.length !== 3 || typeof a[0] !== 'boolean' ||
          !a.slice(1).every(x => Number.isInteger(x) && x >= 0 && x <= 100000) ||
          (a[0] && a[1] !== a[2])) return false;
      paired = a[0];
      reactions.forEach((r, i) => {
        r.running = false;
        r.progress = a[i + 1] / 100000;
        paint(r);
      });
      updateControls();
      return true;
    }
  };
// End shared lesson state
  document.querySelector('.controls').hidden = false;
})();
