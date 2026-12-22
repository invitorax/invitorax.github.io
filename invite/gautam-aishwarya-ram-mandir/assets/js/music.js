(() => {
  const song = document.getElementById('wedding-song');
  const toggleBtn = document.getElementById('music-toggle');
  if (!song || !toggleBtn) return;

  const LABELS = {
    kn: {
      playing: 'ಹಾಡು ನಿಲ್ಲಿಸಿ',
      paused: 'ಹಾಡು ಕೇಳಿ',
      ariaPlaying: 'ಮದುವೆ ಹಾಡನ್ನು ನಿಲ್ಲಿಸಿ',
      ariaPaused: 'ಮದುವೆ ಹಾಡನ್ನು ಕೇಳಿ'
    },
    en: {
      playing: 'Mute Song',
      paused: 'Play Song',
      ariaPlaying: 'Mute wedding song',
      ariaPaused: 'Play wedding song'
    }
  };

  const ICON_ON =
    '<svg class="music-icon" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">' +
    '<path fill="currentColor" d="M12 3v10.55a4 4 0 1 0 2 3.45V7h5V3h-7z"/>' +
    '</svg>';
  const ICON_OFF =
    '<svg class="music-icon" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">' +
    '<path fill="currentColor" d="M4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4zm4.5 8c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63z"/>' +
    '</svg>';

  let userPaused = false;
  let unlocked = false;
  let pausedByVisibility = false;

  function currentLang() {
    return document.documentElement.lang === 'en' ? 'en' : 'kn';
  }

  function renderControl() {
    const copy = LABELS[currentLang()];
    const isPlaying = !song.paused && !song.ended;
    toggleBtn.innerHTML = `${isPlaying ? ICON_ON : ICON_OFF}<span>${isPlaying ? copy.playing : copy.paused}</span>`;
    toggleBtn.classList.toggle('is-playing', isPlaying);
    toggleBtn.setAttribute('aria-pressed', String(isPlaying));
    toggleBtn.setAttribute('aria-label', isPlaying ? copy.ariaPlaying : copy.ariaPaused);
  }

  function attemptPlay() {
    if (userPaused) return;
    song.volume = 0.85;
    const result = song.play();
    if (result && typeof result.then === 'function') {
      result.then(renderControl).catch(() => {
        renderControl();
      });
    } else {
      renderControl();
    }
  }

  function attachRetryOnFirstGesture() {
    const retry = () => {
      if (!userPaused && song.paused && unlocked) {
        attemptPlay();
      }
      document.removeEventListener('pointerdown', retry, true);
      document.removeEventListener('keydown', retry, true);
    };
    document.addEventListener('pointerdown', retry, true);
    document.addEventListener('keydown', retry, true);
  }

  const gateTrigger = document.querySelector('.gate-trigger');
  if (gateTrigger) {
    gateTrigger.addEventListener('click', () => {
      unlocked = true;
      userPaused = false;
      pausedByVisibility = false;
      attemptPlay();
    });
  }

  document.addEventListener('templegateopen', () => {
    unlocked = true;
    toggleBtn.hidden = false;
    if (!userPaused && song.paused) {
      attemptPlay();
      attachRetryOnFirstGesture();
    }
    renderControl();
  });

  toggleBtn.addEventListener('click', () => {
    unlocked = true;
    if (song.paused) {
      userPaused = false;
      pausedByVisibility = false;
      attemptPlay();
    } else {
      userPaused = true;
      pausedByVisibility = false;
      song.pause();
      renderControl();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !song.paused) {
      pausedByVisibility = true;
      song.pause();
    } else if (!document.hidden && pausedByVisibility && !userPaused) {
      pausedByVisibility = false;
      attemptPlay();
    }
  });

  song.addEventListener('play', renderControl);
  song.addEventListener('pause', renderControl);
  song.addEventListener('ended', renderControl);
  document.addEventListener('invitorax:langchange', renderControl);

  renderControl();
})();
