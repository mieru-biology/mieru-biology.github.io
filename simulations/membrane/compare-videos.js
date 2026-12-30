// Native controls play a single film. The shared controls start both at the same scene.
(() => {
  const panel = document.querySelector('#videos');
  const films = [...panel.querySelectorAll('video')];
  const [basic, carbon] = films;
  const movie = document.querySelector('#movie');
  const toggle = panel.querySelector('#pair-play');
  const status = panel.querySelector('[role=status]');
  let paired = false;
  let attempt = 0;

  function showPlaying(active) {
    toggle.querySelector('span').textContent = active ? '2本を一時停止' : '2本を再生';
    toggle.querySelector('path').setAttribute('d', active ? 'M3 1h4v14H3zM10 1h4v14h-4z' : 'M3 1L15 8 3 15Z');
  }
  function stopPair() {
    ++attempt;
    paired = false;
    for (const film of films) film.pause();
    showPlaying(false);
  }
  function startPair(time) {
    const current = ++attempt;
    paired = true;
    status.textContent = '';
    movie.pause();
    showPlaying(true);
    // Both play calls must run during the same user gesture, including on mobile.
    Promise.all(films.map(film => {
      film.playbackRate = basic.playbackRate;
      film.currentTime = time;
      return film.play();
    })).catch(() => {
      if (attempt !== current) return;
      stopPair();
      status.textContent = '同時に再生できませんでした。各動画の再生ボタンか「MP4を開く」をお試しください。';
    });
  }
  toggle.onclick = () => {
    if (paired) stopPair();
    else startPair(films.some(film => film.ended) ? 0 : basic.currentTime);
  };
  for (const button of panel.querySelectorAll('[data-start]')) {
    button.onclick = () => startPair(Number(button.dataset.start));
  }
  movie.addEventListener('play', () => { if (!movie.paused) stopPair(); });
  for (const film of films) {
    const other = film === basic ? carbon : basic;
    film.addEventListener('play', () => {
      if (film.paused) return;
      movie.pause();
      if (!paired) other.pause();
    });
    film.addEventListener('pause', () => {
      // Mirror a manual pause, but let both clips finish their last frames.
      if (paired && film.paused && (!film.ended || other.ended)) stopPair();
    });
    film.addEventListener('ratechange', () => {
      if (paired && other.playbackRate !== film.playbackRate) other.playbackRate = film.playbackRate;
    });
    film.addEventListener('seeking', () => {
      if (paired && other.readyState && Math.abs(other.currentTime - film.currentTime) > 0.15) {
        other.currentTime = film.currentTime;
      }
    });
  }
  // Rejoin at the earlier frame after buffering, so the slower film skips no scene.
  basic.addEventListener('timeupdate', () => {
    if (!paired || films.some(film => film.ended || film.seeking || film.readyState < 3)) return;
    const diff = carbon.currentTime - basic.currentTime;
    if (diff > 0.2) carbon.currentTime = basic.currentTime;
    if (diff < -0.2) basic.currentTime = carbon.currentTime;
  });
  panel.querySelector('.film-controls').hidden = false;
})();
