'use strict';

(() => {
  const gate = document.querySelector('.temple-gate');
  const trigger = gate.querySelector('.gate-trigger');
  const content = document.getElementById('invitation-content');
  const invitation = content.querySelector('.invitation');
  const root = document.documentElement;
  const stage = gate.querySelector('.gate-stage');
  const leaves = [...gate.querySelectorAll('.gate-leaf')];
  const lotus = gate.querySelector('.gate-flower-art');
  const recess = gate.querySelector('.gate-recess');
  const swingDuration = 2150;
  const coverImages = invitation.querySelectorAll('.sky-clound-sun-bird-bell img, .temple-background img');
  let artworkReady;
  let coverReady;
  function promoteCoverImages() {
    for (const img of coverImages) {
      if (img.dataset.src && !img.getAttribute('src')) {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
      }
    }
  }
  function ensureArtworkReady() {
    return (artworkReady ||= Promise.allSettled([...gate.querySelectorAll('img')].map(image => image.decode())));
  }
  function ensureCoverReady() {
    promoteCoverImages();
    return (coverReady ||= Promise.allSettled([document.fonts.ready, ...Array.from(coverImages, image => image.decode())]));
  }
  window.addEventListener('load', () => {
    const warm = () => {
      ensureArtworkReady();
      ensureCoverReady();
    };
    if ('requestIdleCallback' in window) window.requestIdleCallback(warm, {timeout: 1200});
    else window.setTimeout(warm, 60);
  }, {once: true});

  history.scrollRestoration = 'manual';
  root.classList.add('temple-gate-locked');
  window.scrollTo({top: 0, behavior: 'instant'});
  content.inert = true;
  gate.hidden = false;

  function revealInvitation() {
    gate.hidden = true;
    content.style.removeProperty('transform');
    root.classList.remove('temple-gate-locked');
    content.inert = false;
    window.scrollTo({top: 0, behavior: 'instant'});
    invitation.focus({preventScroll: true});
    document.dispatchEvent(new Event('templegateopen'));
    for (const img of invitation.querySelectorAll('.scroll-photos img[loading="lazy"]')) {
      img.loading = 'eager';
    }
  }

  trigger.addEventListener('click', async () => {
    trigger.setAttribute('aria-disabled', 'true');
    window.scrollTo({top: 0, behavior: 'instant'});

    try {
      if (!gate.animate) return;
      const coverPromise = ensureCoverReady();
      await ensureArtworkReady();

      gate.dataset.phase = 'unlocking';
      await lotus.animate([
        {transform: 'rotate(0deg)', filter: 'brightness(1)', easing: 'cubic-bezier(.55,.06,.32,1)'},
        {transform: 'rotate(360deg)', filter: 'brightness(1.15)', offset: .83, easing: 'ease-out'},
        {transform: 'rotate(360deg)', filter: 'brightness(1)'}
      ], {duration: 1850, fill: 'forwards'}).finished;

      await coverPromise;
      // Align the live cover with the arch before the leaves uncover it.
      const doorway = stage.getBoundingClientRect();
      const cover = invitation.getBoundingClientRect();
      const scale = doorway.width * .66 / cover.width;
      const depth = doorway.top + doorway.height * .158 - cover.top * scale;
      const portalTransform = `translateY(${depth}px) scale(${scale})`;
      content.style.transform = portalTransform;
      gate.dataset.phase = 'opening';
      const shadow = recess.animate([
        {opacity: .95}, {opacity: .35}
      ], {duration: swingDuration, easing: 'ease-out', fill: 'forwards'});
      const swings = leaves.map((leaf, index) => {
        const direction = index === 0 ? 1 : -1;
        return leaf.animate([
          {transform: 'rotateY(0deg)', filter: 'brightness(1)', easing: 'ease-in'},
          {transform: `rotateY(${7 * direction}deg)`, filter: 'brightness(.98)', offset: .17, easing: 'cubic-bezier(.34,.04,.26,1)'},
          {transform: `rotateY(${87 * direction}deg)`, filter: 'brightness(.58)', offset: .86, easing: 'ease-out'},
          {transform: `rotateY(${85 * direction}deg)`, filter: 'brightness(.6)'}
        ], {duration: swingDuration, delay: index * 95, fill: 'both'}).finished;
      });
      await Promise.all([shadow.finished, ...swings]);
      gate.dataset.phase = 'revealing';
      const timing = {duration: 760, delay: 520, easing: 'cubic-bezier(.37,0,.25,1)', fill: 'both'};
      const fade = gate.animate([{opacity: 1}, {opacity: 0}], timing);
      const approach = content.animate([
        {transform: portalTransform}, {transform: 'translateY(0px) scale(1)'}
      ], timing);
      try {
        await Promise.all([fade.finished, approach.finished]);
      } finally {
        approach.cancel();
      }
    } finally {
      revealInvitation();
    }
  }, {once: true});
})();
