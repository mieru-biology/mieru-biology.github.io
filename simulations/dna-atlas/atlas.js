// The classic atlas retains its original seven-field classroom links and #dna entry.
(() => {
  'use strict';
  const host = $('#blender'), classic = $('#classic'), player = $('#movie');
  const panels = {blender: host, classic, film: $('#filmPanel')};
  const controls = {blender: $('#show3D'), classic: $('#showClassic'), film: $('#showFilm')};
  const url = new URL(location.href);
  let viewer, ready, current, filmReady, filmTime = 0;
  const initialStage = url.searchParams.get('stage') || 'chr';
  function entry() {
    if (url.hash === '#dna') return 'classic';
    const token = url.searchParams.get('mb');
    if (token && token.length < 2201) {
      try {
        const state = JSON.parse(atob(token.replaceAll('-', '+').replaceAll('_', '/')))[2];
        if (state[0] === 'blender1') return 'blender';
        if (state[0] === 'film1') return 'film';
        if (state.length === 7) return 'classic';
      } catch { /* lesson-tools reports malformed share links */ }
    }
    const mode = url.searchParams.get('view');
    return Object.hasOwn(panels, mode) ? mode : 'blender';
  }

  function startViewer() {
    if (ready) return ready;
    ready = import('./blender-viewer.js').then(async ({createViewer}) => {
      viewer = createViewer(host, (i, choice) => {
        select('classic');
        go(i);
        if (choice) pair(choice);
        $('#classic nav button[aria-pressed=true]').focus({preventScroll:true});
      });
      await viewer.begin(initialStage);
      if (host.hidden) viewer.pause();
    }).catch(error => {
      console.warn(error);
      $('#boot').textContent = '3Dモデルを読み込めませんでした。再読み込みするか、全体図・原子モデルをお使いください。';
      ready = null;
    });
    return ready;
  }

  // Load the silent film on demand. Keep a single object URL across tab switches.
  function loadFilm() {
    if (filmReady) return filmReady;
    const status = $('#filmStatus');
    $('#reloadMovie').hidden = true;
    status.textContent = '観察動画を読み込んでいます…';
    filmReady = Promise.all([0,1,2,3,4].map(async part => {
      const res = await fetch('chromosome.mp4.part' + part);
      if (!res.ok) throw Error('film HTTP ' + res.status);
      return res.arrayBuffer();
    })).then(parts => {
      const film = new Blob(parts, {type:'video/mp4'});
      if (film.size !== 14805870) throw Error('incomplete film');
      player.src = URL.createObjectURL(film);
      player.preload = 'metadata';
      player.onloadedmetadata = () => {
        player.currentTime = Math.min(player.duration, filmTime);
        status.textContent = '観察動画　約47秒・音声なし';
      };
      player.load();
    }).catch(error => {
      console.warn(error);
      status.textContent = '動画を読み込めませんでした。';
      $('#reloadMovie').hidden = false;
      filmReady = null;
    });
    return filmReady;
  }
  $('#reloadMovie').onclick = loadFilm;
  function seek(t) {
    filmTime = t;
    if (player.readyState >= 1) player.currentTime = t;
  }
  for (const b of document.querySelectorAll('#filmSteps button')) {
    b.onclick = () => seek(Number(b.dataset.time));
  }

  const filmAdapter = {
    capture: () => ['film1', player.readyState ? Number(player.currentTime.toFixed(2)) : filmTime],
    restore(a) {
      if (a[0] !== 'film1' || !Number.isFinite(a[1]) || a[1] < 0 || a[1] > 47) return false;
      seek(a[1]);
      return true;
    }
  };
  const viewerAdapter = {
    capture: () => viewer?.capture(),
    async restore(a) {
      await startViewer();
      if (host.hidden || !viewer) return false;
      return viewer.restore(a);
    }
  };

  function select(name, first = false) {
    if (name === current) return;
    if (current === 'film') player.pause();
    if (current === 'blender') viewer?.pause();
    if (current === 'classic' && idx === 5 && $('#rotate').textContent === '回転を止める') $('#rotate').click();
    current = name;
    for (const [id, el] of Object.entries(panels)) {
      el.hidden = name !== id;
      controls[id].setAttribute('aria-pressed', id === name);
    }
    if (!first) {
      const next = new URL(location.href);
      next.searchParams.delete('mb');
      next.searchParams.delete('stage');
      next.searchParams.set('view', name);
      if (next.hash === '#dna') next.hash = '';
      history.replaceState(null, '', next);
    }
    if (name === 'classic') {
      delete window.MieruLesson;
      paint();
    } else if (name === 'blender') {
      window.MieruLesson = viewerAdapter;
      if (viewer) viewer.resume();
      else startViewer();
    } else {
      window.MieruLesson = filmAdapter;
      loadFilm();
    }
  }
  for (const [name,control] of Object.entries(controls)) control.onclick = () => select(name);
  select(entry(), true);
  go(url.hash === '#dna' ? 5 : 0);
  window.addEventListener('hashchange', () => {
    if (location.hash === '#dna') { select('classic', true); go(5); }
  });
})();
