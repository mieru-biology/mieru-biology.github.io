(() => {
  const scenes = [
    ['kinesin', '小胞を運ぶキネシン', 'simulations/motor-proteins/#molecule'],
    ['phage', 'T4ファージの吸着とDNA注入', 'simulations/t4-cycle/'],
    ['animal', '3Dで見る動物細胞', 'simulations/cell-3d/#animal'],
    ['heat', 'タンパク質の熱変性', 'simulations/protein-atlas/denaturation/'],
    ['paramecium', 'ゾウリムシの摂食と食胞の形成', 'simulations/protists.html#para/0/feed'],
    ['clot', '血液凝固とフィブリンの網', 'simulations/blood-coagulation/'],
    ['neurula', 'カエルの神経胚と神経管の形成', 'simulations/frog/?stage=12&view=cut&paint=1'],
    ['otter', 'キーストーン種のラッコ', 'https://mieru-keystone-species.berutunohkr.chatgpt.site/'],
    ['forest', '裸地から森林へ、植生の遷移', 'simulations/succession/']
  ];
  const root = document.getElementById('liveCell');
  const find = selector => root.querySelector(selector);
  const panel = find('.window'), video = find('video'), still = find('img');
  const lesson = find('.lessons a'), run = find('.run'), error = find('.err');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const conserve = () => reduced.matches || navigator.connection?.saveData;
  const asset = (i, type) => 'assets/scenes/' + scenes[i][0] + '.' + type;
  const wrap = i => (i + scenes.length) % scenes.length;
  let current = 0, loaded = -1, ready = false, visible = !('IntersectionObserver' in window);
  // Keep a visitor's pause separate from automatic pauses when the player leaves the screen.
  let wanted = !conserve(), manual = false;

  const steps = scenes.map(([, name], i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'step';
    button.title = name;
    button.setAttribute('aria-label', name);
    button.onclick = () => select(i);
    run.before(button);
    return button;
  });
  function label() {
    const [, name, href] = scenes[current];
    lesson.firstElementChild.textContent = name;
    lesson.href = href;
    lesson.setAttribute('aria-label', name + 'の教材を新しいタブで開く');
    panel.setAttribute('aria-label', name + 'の模式動画');
    steps.forEach((b, i) => b.setAttribute('aria-pressed', String(i === current)));
  }
  function indicator(on) {
    run.toggleAttribute('data-playing', on);
    run.title = on ? '一時停止' : '再生';
    run.setAttribute('aria-label', run.title);
  }
  function poster() {
    still.src = asset(current, 'jpg');
    still.alt = scenes[current][1];
    still.hidden = false;
  }
  function failed() {
    wanted = false;
    loaded = -1;
    indicator(false);
    poster();
    error.hidden = false;
  }
  function sync() {
    if (!ready || !visible || document.hidden || !wanted || (!manual && conserve())) {
      video.pause();
      indicator(false);
      return;
    }
    if (current !== loaded) {
      loaded = current;
      video.src = asset(current, 'mp4');
    }
    error.hidden = true;
    const id = current;
    video.play().catch(e => {
      if (e.name === 'AbortError' || id !== current) return;
      if (e.name !== 'NotAllowedError') return failed();
      wanted = false;
      indicator(false);
      poster();
    });
  }
  function select(i, continuous = false) {
    current = wrap(i);
    label();
    error.hidden = true;
    if (!continuous) {
      ready = true;
      manual = true;
      video.pause();
      poster();
      loaded = -1;
    }
    sync();
  }
  function toggle() {
    manual = ready = visible = true;
    wanted = video.paused;
    sync();
  }

  video.muted = true;
  video.onplaying = () => {
    still.hidden = true;
    indicator(true);
  };
  video.onpause = () => indicator(false);
  video.onerror = () => { if (video.error && loaded === current) failed(); };
  video.onended = () => {
    if (conserve()) wanted = false;
    if (wanted) select(current + 1, true);
    else poster();
  };
  // Hint only the next 10-second file near the cut, never the entire sequence on page load.
  const hint = document.createElement('link');
  hint.rel = 'prefetch';
  video.ontimeupdate = () => {
    if (video.paused || video.currentTime < 6 || conserve() || !visible || document.hidden) return;
    const next = asset(wrap(current + 1), 'mp4');
    if (hint.getAttribute('href') !== next) {
      hint.href = next;
      if (!hint.isConnected) document.head.append(hint);
    }
  };
  find('.prev').onclick = () => select(current - 1);
  find('.next').onclick = () => select(current + 1);
  run.onclick = toggle;
  panel.onclick = toggle;
  root.onkeydown = e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      select(current + (e.key === 'ArrowRight' ? 1 : -1));
    }
  };
  let touch;
  panel.addEventListener('touchstart', e => {
    touch = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  panel.addEventListener('touchend', e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      if (e.cancelable) e.preventDefault();
      select(current + (dx < 0 ? 1 : -1));
    }
  }, {passive:false});

  label();
  indicator(false);
  root.setAttribute('data-ready', '');
  panel.setAttribute('role', 'img');
  find('.prev').hidden = find('.next').hidden = find('.choice').hidden = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .1;
      sync();
    }, {threshold:.1}).observe(panel);
  }
  function preferences() {
    if (conserve()) {
      manual = false;
      wanted = false;
    } else if (!manual) wanted = true;
    sync();
  }
  if (reduced.addEventListener) reduced.addEventListener('change', preferences);
  else reduced.addListener(preferences);
  navigator.connection?.addEventListener?.('change', preferences);
  window.addEventListener('pageshow', sync);
  document.addEventListener('visibilitychange', sync);
  const activate = () => { ready = true; sync(); };
  const afterLoad = () => 'requestIdleCallback' in window
    ? requestIdleCallback(activate, {timeout:1800}) : setTimeout(activate, 250);
  if (document.readyState === 'complete') afterLoad();
  else window.addEventListener('load', afterLoad, {once:true});
})();
