(() => {
  'use strict';

  const section = document.getElementById('atp');
  const find = id => section.querySelector('#atp-' + id);
  const player = find('play');
  const caption = find('caption');
  const introduction = caption.textContent;
  const steps = [...section.querySelectorAll('.atp-steps button')];
  const panels = [find('source'), find('carrier'), find('target')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const notes = [
    '呼吸などの異化で、複雑な物質がより単純な物質に分解され、エネルギーが放出されます。',
    '異化で放出されたエネルギーの一部を使って、ADPにリン酸が1個結合し、ATPができます。',
    'ATPが水と反応してADPとリン酸に分かれます。この反応全体でエネルギーが放出されます。',
    'ATPの分解で放出されたエネルギーを使って、単純な物質からより複雑な物質を合成します。'
  ];
  const summary = 'ATPは異化と同化の間でエネルギーを受け渡します。ADPとリン酸は再びATPの合成に使われます。';
  const interpolate = (a, b, t) => a + (b - a) * t;
  const smooth = (time, a, b) => {
    if (reduced.matches) return Number(time >= (a + b) / 2);
    const t = Math.min(1, Math.max(0, (time - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  // Use the same molecular symbols as in the comparison above.
  function makeMolecule(svg) {
    const free = [[30, 76], [93, 29], [112, 125], [174, 104], [228, 32]];
    const pieces = [...document.querySelectorAll('#joined use')].map(node => node.cloneNode());
    const joined = pieces.map(p => [Number(p.getAttribute('x')), Number(p.getAttribute('y'))]);
    const bonds = document.querySelector('#joined g').cloneNode(true);
    const [line, highlight] = bonds.querySelectorAll('path');
    highlight.setAttribute('transform', 'translate(0 -2)');
    svg.replaceChildren(bonds, ...pieces);
    let last;
    return fraction => {
      if (fraction === last) return;
      last = fraction;
      const coords = pieces.map((part, i) => {
        const x = interpolate(free[i][0], joined[i][0], fraction);
        const y = interpolate(free[i][1], joined[i][1], fraction);
        part.setAttribute('x', x);
        part.setAttribute('y', y);
        return x + ' ' + y;
      });
      const path = 'M' + coords.join(' ');
      line.setAttribute('d', path);
      highlight.setAttribute('d', path);
      bonds.setAttribute('opacity', smooth(fraction, .52, .94));
    };
  }
  const catabolism = makeMolecule(panels[0].querySelector('svg'));
  const anabolism = makeMolecule(panels[2].querySelector('svg'));
  const phosphate = find('free'), plus = find('plus'), bond = find('bond');
  const name = find('name'), count = find('count');
  const range = find('range'), freeLabel = find('free-label'), fullName = find('fullname');
  let attached;
  function drawCarrier(f) {
    // Keep adenosine and both phosphates of ADP fixed for direct comparison.
    const x = interpolate(380, 342, f);
    phosphate.setAttribute('transform', 'translate(' + x + ' ' + (-16 * Math.sin(Math.PI * f)) + ')');
    const separate = 1 - smooth(f, .02, .27);
    plus.setAttribute('opacity', separate);
    freeLabel.setAttribute('opacity', separate);
    bond.setAttribute('opacity', smooth(f, .83, .99));
    if (attached !== (f >= .91)) {
      attached = f >= .91;
      name.textContent = attached ? 'ATP' : 'ADP ＋ リン酸';
      fullName.textContent = attached ? 'ATP ＝ アデノシン三リン酸' : 'ADP ＝ アデノシン二リン酸';
      // Only count the phosphates that are part of the nucleotide.
      const right = attached ? 365 : 298;
      const center = (185 + right) / 2;
      range.setAttribute('d', 'M185 32V40H' + (center - 6) + 'l6 6 6 -6H' + right + 'V32');
      count.setAttribute('x', center);
      count.textContent = attached ? 'リン酸 3個' : 'リン酸 2個';
    }
  }
  // Energy markers travel between whole reactions, never on the phosphate itself.
  const input = find('in'), output = find('out');
  function transfer(arrow, t, start, end) {
    const u = Math.min(1, Math.max(0, (t - start) / (end - start)));
    const strength = reduced.matches ? Number(u > 0 && u < 1) : Math.min(1, u * 5, (1 - u) * 5);
    arrow.style.setProperty('--strength', strength);
    arrow.style.setProperty('--pass', (reduced.matches ? 50 : 8 + 84 * u) + '%');
  }

  // Position is measured in scenes. Selecting one scene holds its final state.
  const sceneMs = 3600;
  let position = 0, current = -1, end = 4, origin = 0, frame = null;
  const setCaption = text => {
    if (caption.textContent !== text) caption.textContent = text;
  };
  function render() {
    const t = position;
    catabolism(1 - smooth(t, .10, .78));
    transfer(input, t, .54, 1.42);
    drawCarrier(smooth(t, 1.23, 1.78) - smooth(t, 2.14, 2.68));
    transfer(output, t, 2.54, 3.44);
    anabolism(smooth(t, 3.19, 3.84));
    const scene = Math.min(3, Math.floor(t), end - 1);
    if (scene !== current) {
      current = scene;
      steps.forEach((b, i) => {
        if (i === current) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
      panels.forEach((el, i) => el.classList.toggle('is-active', i === [0, 1, 1, 2][current]));
      setCaption(notes[current]);
    }
    steps.forEach((b, i) => {
      const done = Math.min(1, Math.max(0, t - i));
      b.style.setProperty('--done', (reduced.matches ? Math.floor(done) : done) * 100 + '%');
    });
  }
  function controls() {
    const active = frame !== null;
    const icon = active ? 'pause' : position === 4 ? 'replay' : 'play';
    const label = active ? '一時停止' : position === 4 ? 'もう一度' : position > 0 ? '再開' : '再生';
    player.querySelector('use').setAttribute('href', '#' + icon);
    player.querySelector('span').textContent = label;
    player.setAttribute('aria-label', 'ATPのアニメーションを' + label);
  }
  function pause() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    controls();
  }
  function tick(now) {
    position = Math.min(end, Math.max(0, (now - origin) / sceneMs));
    render();
    if (position >= end) {
      pause();
      if (end === 4) setCaption(summary);
    } else {
      frame = requestAnimationFrame(tick);
    }
  }
  function play(from, until) {
    pause();
    end = until;
    position = from;
    current = -1;
    origin = performance.now() - from * sceneMs;
    render();
    frame = requestAnimationFrame(tick);
    controls();
  }
  function reset() {
    pause();
    end = 4;
    position = 0;
    render();
    current = -1;
    panels.forEach(p => p.classList.remove('is-active'));
    steps.forEach(b => b.removeAttribute('aria-current'));
    setCaption(introduction);
    controls();
  }
  player.addEventListener('click', () => {
    if (frame !== null) pause();
    else play(position === 4 ? 0 : position, 4);
  });
  find('reset').addEventListener('click', reset);
  steps.forEach((button, index) => {
    button.setAttribute('aria-label', button.textContent.slice(1) + 'の場面を再生');
    button.addEventListener('click', () => play(index, index + 1));
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  reset();
  section.querySelector('.atp-actions').hidden = false;
// Start shared lesson state

  // Both deferred scripts run in document order. Keep the upper players
  // independent of the four ATP scenes, preserving their individual clocks.
  const overview = window.MieruLesson;
  window.MieruLesson = {
    capture: () => [
      ...overview.capture(), Math.round(position * 100000), end, current >= 0,
      section.getBoundingClientRect().top < innerHeight * .45
    ],
    restore(a) {
      if (!Array.isArray(a) || a.length !== 7) return false;
      const [, , , t, limit, active, focus] = a;
      if (![1, 2, 3, 4].includes(limit) || !Number.isInteger(t) || t < 0 ||
          t > limit * 100000 || typeof active !== 'boolean' ||
          typeof focus !== 'boolean' || (!active && (t || limit !== 4)) ||
          !overview.restore(a.slice(0, 3))) return false;
      reset();
      if (active) {
        position = t / 100000;
        end = limit;
        render();
        if (position === 4) setCaption(summary);
        controls();
      }
      if (focus) section.scrollIntoView({block: 'start'});
      else if (location.hash === '#atp') window.scrollTo(0, 0);
      return true;
    }
  };
// End shared lesson state
  section.querySelector('.atp-steps').hidden = false;
})();
