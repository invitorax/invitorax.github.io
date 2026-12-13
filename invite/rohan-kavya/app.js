
(function () {
  const cd = document.getElementById('countdown');
  if (cd) {
    const raw = cd.getAttribute('data-target');
    const target = new Date(raw);
    function tick() {
      if (Number.isNaN(target.getTime())) {
        cd.textContent = 'Date to be announced';
        return;
      }
      const diff = Math.max(0, target.getTime() - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      cd.textContent = d + ' days · ' + h + ' hrs · ' + m + ' mins';
    }
    tick();
    setInterval(tick, 30000);
  }
  const btn = document.getElementById('musicToggle');
  if (btn) {
    let playing = false;
    btn.addEventListener('click', () => {
      playing = !playing;
      btn.setAttribute('aria-pressed', String(playing));
      btn.textContent = playing ? 'Pause Ambient Chime' : 'Play Ambient Chime';
    });
  }
})();
