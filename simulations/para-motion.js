(function () {
  'use strict';

  const assetURL = new URL('new-art/blender/para-motion.svg?v=blender1', document.currentScript?.src || document.baseURI).href;
  const noteText = '繊毛と収縮胞の動きを、観察しやすい速さで示しています。体の位置は固定した模式表現です。';
  const smooth = t => t * t * (3 - 2 * t);
  const number = n => Number(n).toFixed(2);
  let templatePromise = null;

  function template() {
    if (!templatePromise) {
      templatePromise = fetch(assetURL).then(response => {
        if (!response.ok) throw new Error('The paramecium artwork could not be loaded.');
        return response.text();
      }).then(text => {
        const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
        const art = doc.documentElement;
        if (doc.querySelector('parsererror') || art.localName !== 'svg' ||
            art.querySelectorAll('[data-para-reservoir]').length !== 2 ||
            art.querySelectorAll('[data-para-cilium]').length < 100) {
          throw new Error('The paramecium artwork is incomplete.');
        }
        // Transfer only after the embedded plate has decoded, leaving
        // the stationary fallback in place if decoding fails.
        const plate = new Image();
        plate.src = art.querySelector('[data-para-plate]').getAttribute('href');
        return plate.decode().then(() => art);
      }).catch(error => {
        templatePromise = null;
        throw error;
      });
    }
    return templatePromise;
  }

  // Work in a local frame at each root, matching the tilted orthographic
  // camera and tapered fibres of the Blender model. A short, relatively rigid
  // power stroke is followed by a curved recovery; the phase travels in rows.
  const framePhase = 10 / 24;
  const stations = Array.from({length: 12}, (_, k) => {
    const u = k / 11;
    return {
      u, wave: Math.sin(Math.PI * u),
      surface: 1.395 * (1 - .76 * u ** 1.3),
      oral: .797 * (1 - .85 * u ** 1.3)
    };
  });

  function shaftPath(time, hair) {
    const {oral, index, gain, length} = hair;
    const offset = oral ? -(index % 44) * .074 + .023 * gain : -index * .043;
    const cycle = framePhase + time / 1380 + offset;
    const phase = cycle - Math.floor(cycle);
    const end = oral ? .405 : .42;
    const recovery = phase >= end;
    const t = recovery ? (1 - phase) / (1 - end) : phase / end;
    const bend = recovery ? Math.sin(Math.PI * t) : 0;
    const sweep = oral ? 1.12 - 2.04 * smooth(t) : .705 - 1.41 * smooth(t);
    const step = length / (stations.length - 1);
    let x = 0, y = 0, a = '', b = '';
    let lastX = 0, lastY = 0;
    for (const station of stations) {
      const {u, wave} = station;
      const angle = oral
        ? Math.PI / 2 - (sweep * (.68 + .52 * u) - .53 + bend * (.78 - 1.44 * wave + 1.75 * u ** 3))
        : -gain * (sweep * (.59 + .73 * u) + bend * (.32 - 1.73 * wave + 2.2 * u ** 3));
      const co = Math.cos(angle), si = Math.sin(angle);
      const distance = oral ? step * Math.cos(.62 - .43 * u - .68 * bend * u) : step;
      const dx = distance * co / 2, dy = distance * si / 2;
      if (u) { x += lastX + dx; y += lastY + dy; }
      lastX = dx; lastY = dy;
      const width = oral ? station.oral : station.surface;
      a += number(x - si * width) + ' ' + number(y + co * width) + ' ';
      b = number(x + si * width) + ' ' + number(y - co * width) + ' ' + b;
    }
    return 'M' + a + b + 'Z';
  }

  // The two central chambers have separate cycles. The radiating canals
  // remain fixed, as in the stationary Blender cutaway.
  function reservoirRadius(time, rear) {
    const phase = (time / (rear ? 7400 : 6800) + 10 / 72 + .27 + (rear ? .49 : 0)) % 1;
    const size = phase < .77 ? .32 + .68 * (phase / .77) ** .69 :
      phase < .82 ? 1 : 1 - .68 * smooth((phase - .82) / .18);
    return size * (rear ? 19.13 : 21.32);
  }

  function mount({diagram, button, note, state}) {
    if (!diagram || !button) throw new Error('An observation diagram and motion button are required.');
    diagram.paraMotion?.destroy();
    state = state || {running: null, time: 0};
    if (state.running == null) state.running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    state.time = Number.isFinite(state.time) ? Math.max(0, state.time) : 0;

    let dead = false, ready = false, failed = false, visible = true;
    let raf = 0, lastDraw = null, art = null;
    let cilia = [], reservoirs = [];
    const fallback = [...diagram.children].find(element => element.localName === 'image');
    button.classList.add('para-motion-toggle');
    button.disabled = true;
    button.textContent = '動きを準備中…';
    button.setAttribute('aria-pressed', String(state.running));
    diagram.dataset.motionState = 'loading';
    if (note) note.textContent = noteText;

    function updateControls() {
      diagram.dataset.motionState = failed ? 'error' : ready ? (state.running ? 'running' : 'paused') : 'loading';
      if (!ready || failed) return;
      button.disabled = false;
      button.textContent = state.running ? '動きを止める' : '動きを再開';
      button.setAttribute('aria-pressed', String(state.running));
      button.title = state.running ? '繊毛と収縮胞の動きを一時停止します' : '止めた位置から動きを再開します';
      button.classList.toggle('is-running', Boolean(state.running));
    }

    function draw() {
      const time = state.time;
      for (const cilium of cilia) {
        const d = shaftPath(time, cilium);
        for (const shaft of cilium.shafts) shaft.setAttribute('d', d);
      }
      for (const reservoir of reservoirs) {
        const radius = number(reservoirRadius(time, reservoir.dataset.paraReservoir === 'rear'));
        reservoir.setAttribute('rx', radius);
        reservoir.setAttribute('ry', radius);
        reservoir.nextElementSibling.setAttribute('transform', 'scale(' + radius + ')');
      }
    }

    function active() {
      return !dead && ready && state.running && visible && !document.hidden && diagram.isConnected;
    }

    function tick(now) {
      raf = 0;
      if (!active()) { lastDraw = null; return; }
      if (lastDraw === null) lastDraw = now;
      if (now - lastDraw >= 32) {
        state.time += Math.min(150, now - lastDraw);
        lastDraw = now;
        draw();
      }
      raf = requestAnimationFrame(tick);
    }

    function synchronize() {
      if (!active()) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        lastDraw = null;
      } else if (!raf) {
        lastDraw = null;
        raf = requestAnimationFrame(tick);
      }
    }

    function toggle() {
      if (!ready || dead || failed) return;
      // state.time always describes the last drawn frame. Do not add wall
      // time here, so pausing and rebuilding preserve precisely that frame.
      state.running = !state.running;
      updateControls();
      synchronize();
    }

    const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting);
      synchronize();
    }, {rootMargin: '100px'}) : null;
    observer?.observe(diagram);
    button.addEventListener('click', toggle);
    document.addEventListener('visibilitychange', synchronize);

    const api = {
      toggle,
      getState() { return {running: Boolean(state.running), time: state.time, ready, failed}; },
      destroy() {
        if (dead) return;
        dead = true;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        observer?.disconnect();
        button.removeEventListener('click', toggle);
        document.removeEventListener('visibilitychange', synchronize);
        if (diagram.paraMotion === api) delete diagram.paraMotion;
      }
    };
    diagram.paraMotion = api;

    template().then(source => {
      if (dead) return;
      art = document.importNode(source, true);
      art.setAttribute('class', 'para-motion-art');
      art.setAttribute('x', '0');
      art.setAttribute('y', '0');
      art.setAttribute('width', '724');
      art.setAttribute('height', '724');
      art.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      art.setAttribute('aria-hidden', 'true');
      art.setAttribute('focusable', 'false');
      art.setAttribute('pointer-events', 'none');
      cilia = [...art.querySelectorAll('[data-para-cilium]')].map(element => ({
        oral: element.hasAttribute('data-para-oral'),
        index: Number(element.dataset.paraCilium.split('-').pop()),
        gain: Number(element.dataset.gain),
        length: Number(element.dataset.length),
        shafts: [...element.querySelectorAll('[data-para-shaft]')]
      }));
      reservoirs = [...art.querySelectorAll('[data-para-reservoir]')];
      draw();
      if (fallback?.parentNode === diagram) diagram.replaceChild(art, fallback);
      else diagram.insertBefore(art, diagram.firstChild);
      ready = true;
      updateControls();
      synchronize();
    }).catch(() => {
      if (dead) return;
      failed = true;
      diagram.dataset.motionState = 'error';
      button.disabled = true;
      button.textContent = '静止図を表示中';
      button.setAttribute('aria-pressed', 'false');
      if (note) note.textContent = '動きを読み込めなかったため、静止図を表示しています。ページを再読み込みすると、もう一度読み込めます。';
    });
    return api;
  }

  window.ParameciumMotion = {mount};
})();
