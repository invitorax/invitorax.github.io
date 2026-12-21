'use strict';

const invitationDetails = { whatsapp: '919886807862' };

function getLang() {
  return document.documentElement.lang === 'en' ? 'en' : 'kn';
}

function setupVenue() {
  const address = document.querySelector('.venue-address');
  const copy = document.querySelector('.copy-address');
  const live = document.querySelector('.address-panel [role="status"]');
  if (!address || !copy) return;
  let reset;
  copy.addEventListener('click', async () => {
    const isEn = getLang() === 'en';
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      copy.textContent = isEn ? 'Copied' : 'ನಕಲಿಸಲಾಗಿದೆ';
      if (live) live.textContent = isEn ? 'Address copied' : 'ವಿಳಾಸ ನಕಲಿಸಲಾಗಿದೆ';
      clearTimeout(reset);
      reset = setTimeout(() => {
        copy.textContent = getLang() === 'en' ? 'Copy address' : 'ವಿಳಾಸ ನಕಲಿಸಿ';
        if (live) live.textContent = '';
      }, 1600);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      if (live) live.textContent = isEn ? 'Address selected. Use Copy to copy it.' : 'ವಿಳಾಸ ಆಯ್ಕೆಯಾಗಿದೆ, ಕಾಪಿ ಮಾಡಿ.';
    }
  });
}

function setupRsvp() {
  const form = document.getElementById('rsvp-form');
  const toggle = document.getElementById('event-toggle');
  const label = toggle ? toggle.querySelector('span') : null;
  const menu = document.getElementById('event-options');
  const send = document.getElementById('rsvp-send');
  const statusEl = document.getElementById('rsvp-status');
  if (!form || !toggle || !label || !menu || !send) return;

  function showOptions(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    const icon = toggle.querySelector('svg');
    if (icon) icon.style.transform = open ? 'rotate(180deg)' : '';
  }

  function update() {
    const isEn = getLang() === 'en';
    const fields = new FormData(form);
    const guest = String(fields.get('guest') || '').trim();
    const events = fields.getAll('event');
    const people = fields.get('people');
    const valid = Boolean(guest && events.length && people);

    if (events.length) {
      label.textContent = isEn ? 'Shubh Vivah' : 'ಶುಭ ವಿವಾಹ';
    } else {
      label.textContent = isEn ? 'Select Event' : 'ಸಮಾರಂಭ ಆಯ್ಕೆ';
    }

    toggle.style.color = events.length ? '#6e3704' : 'rgba(0,0,0,.52)';
    form.elements.people.style.color = people ? '#6e3704' : 'rgba(0,0,0,.52)';
    send.setAttribute('aria-disabled', String(!valid));
    send.style.cursor = valid ? 'pointer' : 'not-allowed';
    send.style.opacity = valid ? '1' : '.5';

    if (valid) {
      const evLabel = isEn ? 'Shubh Vivah (11 Feb 2027 · 12:42 PM)' : 'ಶುಭ ವಿವಾಹ (11 ಫೆಬ್ರವರಿ 2027 · ಮಧ್ಯಾಹ್ನ 12:42)';
      const message = isEn
        ? `Namaste! I confirm my attendance for Goutam & Aishwarya's wedding.\nName: ${guest}\nEvent: ${evLabel}\nGuests: ${people}`
        : `ನಮಸ್ಕಾರ! ಗೌತಮ್ ಮತ್ತು ಐಶ್ವರ್ಯ ವಿವಾಹಕ್ಕೆ ಹಾಜರಾತಿ ದೃಢೀಕರಣ.\nಹೆಸರು: ${guest}\nಸಮಾರಂಭ: ${evLabel}\nಅತಿಥಿಗಳ ಸಂಖ್ಯೆ: ${people}`;
      const baseUrl = invitationDetails.whatsapp ? `https://wa.me/${invitationDetails.whatsapp}` : 'https://wa.me/';
      send.href = `${baseUrl}?text=${encodeURIComponent(message)}`;
      send.dataset.message = message;
    } else {
      send.removeAttribute('href');
      delete send.dataset.message;
    }
  }

  toggle.addEventListener('click', () => showOptions(menu.hidden));
  document.addEventListener('pointerdown', e => { if (!toggle.parentElement.contains(e.target)) showOptions(false); });
  form.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { showOptions(false); toggle.focus(); } });
  form.addEventListener('focusout', e => { if (e.relatedTarget && !toggle.parentElement.contains(e.relatedTarget)) showOptions(false); });
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (send.hasAttribute('href')) send.click();
  });

  send.addEventListener('click', async e => {
    if (send.getAttribute('aria-disabled') === 'true') {
      e.preventDefault();
      return;
    }
    const isEn = getLang() === 'en';
    const msg = send.dataset.message || '';
    if (msg && navigator.clipboard) {
      navigator.clipboard.writeText(msg).catch(() => {});
    }
    if (statusEl) {
      statusEl.hidden = false;
      statusEl.textContent = isEn
        ? 'Thank you! Opening WhatsApp (+91 98868 07862) with your RSVP confirmation.'
        : 'ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ಹಾಜರಾತಿ ಸಂದೇಶದೊಂದಿಗೆ WhatsApp (+91 98868 07862) ತೆರೆಯಲಾಗುತ್ತಿದೆ.';
    }
  });

  document.addEventListener('invitorax:langchange', () => {
    if (statusEl) statusEl.hidden = true;
    update();
  });

  update();
}

setupVenue();
setupRsvp();
