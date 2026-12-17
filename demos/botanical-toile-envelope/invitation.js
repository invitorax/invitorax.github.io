'use strict';

(function () {
  const cfg = typeof invitationConfig !== 'undefined' ? invitationConfig : {};
  const $ = (s) => document.querySelector(s);

  const first = (cfg.firstName || 'Fernanda').trim();
  const second = (cfg.secondName || 'Josue').trim();
  const coupleText = `${first} & ${second}`;

  // 1. Bind Hero Monogram & Couple Names
  const splitName = (name, capId, restId) => {
    const clean = String(name).trim();
    const capEl = $(capId);
    const restEl = $(restId);
    if (capEl && restEl && clean.length > 0) {
      capEl.textContent = clean[0].toUpperCase();
      restEl.textContent = clean.slice(1).toUpperCase();
    }
  };
  splitName(first, '#top-cap-first', '#top-name-first');
  splitName(second, '#top-cap-second', '#top-name-second');

  document.querySelectorAll('[data-couple]').forEach((n) => { n.textContent = coupleText; });
  if ($('#cover-first')) $('#cover-first').textContent = first;
  if ($('#cover-second')) $('#cover-second').textContent = second;
  if ($('#first-name')) $('#first-name').textContent = first;
  if ($('#second-name')) $('#second-name').textContent = second;
  if ($('#first-family')) $('#first-family').textContent = cfg.firstFamily || 'With the blessing of God and our parents';
  if ($('#second-family')) $('#second-family').textContent = cfg.secondFamily || 'Have the honour of inviting you to our wedding.';
  if ($('#couple-quote')) $('#couple-quote').textContent = cfg.quote || '';
  if ($('#quote-author')) $('#quote-author').textContent = cfg.quoteAuthor || '';

  // 2. Interactive Top Envelope + Ambient Audio
  const heroEnvelope = $('#hero-envelope');
  const openEnvBtn = $('#open-envelope');
  const replayEnvBtn = $('#replay-envelope');
  const audio = $('#score');
  const playBtn = $('#btn-play');
  const iconPlay = playBtn?.querySelector('.icon-play');
  const iconPause = playBtn?.querySelector('.icon-pause');
  const eqBars = $('#eq-bars');
  const playerFill = $('#player-fill');
  const playerDot = $('#player-dot');
  const playerTrack = $('#player-track');

  if ($('#music-prompt') && cfg.musicTitle) $('#music-prompt').textContent = cfg.musicTitle;

  function syncAudioUI() {
    if (!audio || !playBtn) return;
    const playing = !audio.paused;
    playBtn.setAttribute('aria-pressed', String(playing));
    playBtn.classList.toggle('is-playing', playing);
    if (iconPlay) iconPlay.hidden = playing;
    if (iconPause) iconPause.hidden = !playing;
    if (eqBars) eqBars.classList.toggle('active', playing);
  }

  function tryStartMusic() {
    if (!audio) return;
    audio.volume = 0.65;
    if (audio.paused) {
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  }

  if (audio) {
    audio.addEventListener('play', syncAudioUI);
    audio.addEventListener('pause', syncAudioUI);
    audio.addEventListener('timeupdate', () => {
      if (!audio.duration || !Number.isFinite(audio.duration)) return;
      const pct = Math.max(2, Math.min(100, (audio.currentTime / audio.duration) * 100));
      if (playerFill) playerFill.style.width = `${pct.toFixed(1)}%`;
      if (playerDot) playerDot.style.left = `${pct.toFixed(1)}%`;
    });
  }

  openEnvBtn?.addEventListener('click', () => {
    if (!heroEnvelope) return;
    heroEnvelope.dataset.state = 'open';
    if (replayEnvBtn) replayEnvBtn.hidden = false;
    tryStartMusic();
  });

  replayEnvBtn?.addEventListener('click', () => {
    if (!heroEnvelope) return;
    heroEnvelope.dataset.state = 'sealed';
    replayEnvBtn.hidden = true;
  });

  playBtn?.addEventListener('click', () => {
    if (!audio) return;
    if (audio.paused) tryStartMusic();
    else audio.pause();
  });

  $('#btn-prev')?.addEventListener('click', () => {
    if (!audio) return;
    audio.currentTime = 0;
    tryStartMusic();
  });

  $('#btn-next')?.addEventListener('click', () => {
    if (!audio) return;
    audio.currentTime = 0;
    tryStartMusic();
  });

  playerTrack?.addEventListener('click', (e) => {
    if (!audio || !audio.duration) return;
    const rect = playerTrack.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * audio.duration;
  });

  // 3. Date, Dynamic Month Calendar & Countdown
  const targetIso = cfg.invitationDate || cfg.events?.[0]?.start || '2027-11-20T14:30:00-05:00';
  const tz = cfg.timeZone || 'America/Lima';
  const parsedMs = Date.parse(targetIso);

  const dateObj = Number.isFinite(parsedMs) ? new Date(parsedMs) : new Date('2027-11-20T14:30:00-05:00');
  const getTzPart = (opts) => new Intl.DateTimeFormat('en-US', { timeZone: tz, ...opts }).format(dateObj);
  const yearNum = Number(getTzPart({ year: 'numeric' }));
  const monthIdx = Number(getTzPart({ month: 'numeric' })) - 1;
  const dayNum = Number(getTzPart({ day: 'numeric' }));
  const monthUpper = getTzPart({ month: 'long' }).toUpperCase();
  const weekdayUpper = getTzPart({ weekday: 'long' }).toUpperCase();
  const shortMonth = getTzPart({ month: 'short' });

  if ($('#hero-letter-date')) $('#hero-letter-date').textContent = `${dayNum} · ${shortMonth} · ${yearNum}`;
  if ($('#cal-lead') && cfg.calendarSubheading) $('#cal-lead').textContent = cfg.calendarSubheading;
  if ($('#cal-month-top')) $('#cal-month-top').textContent = monthUpper;
  if ($('#cal-weekday')) $('#cal-weekday').textContent = weekdayUpper;
  if ($('#cal-day-num')) $('#cal-day-num').textContent = String(dayNum);
  if ($('#cal-year')) $('#cal-year').textContent = String(yearNum);
  if ($('#cal-script-label') && cfg.bigDayLabel) $('#cal-script-label').textContent = cfg.bigDayLabel;
  if ($('#cal-month-year')) $('#cal-month-year').textContent = `${monthUpper} ${yearNum}`;

  const calGrid = $('#mini-calendar');
  if (calGrid) {
    ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].forEach((d) => {
      const h = document.createElement('div');
      h.className = 'cal-dow';
      h.textContent = d;
      calGrid.append(h);
    });
    const firstDow = (new Date(Date.UTC(yearNum, monthIdx, 1)).getUTCDay() + 6) % 7;
    const totalDays = new Date(Date.UTC(yearNum, monthIdx + 1, 0)).getUTCDate();
    for (let i = 0; i < firstDow; i++) {
      calGrid.append(document.createElement('div'));
    }
    for (let d = 1; d <= totalDays; d++) {
      const cell = document.createElement('div');
      cell.className = d === dayNum ? 'cal-cell is-wedding' : 'cal-cell';
      const span = document.createElement('span');
      span.textContent = String(d);
      cell.append(span);
      if (d === dayNum) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 40 32');
        svg.setAttribute('class', 'cal-ring');
        svg.setAttribute('aria-hidden', 'true');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M20 3 C31 2 37 8 37 16 C37 24 29 29 19 29 C8 29 3 23 3 15 C3 8 11 4 23 4');
        svg.append(path);
        cell.append(svg);
      }
      calGrid.append(cell);
    }
  }

  // Live Countdown Tick
  const cdDays = $('#cd-days'), cdHours = $('#cd-hours'), cdMins = $('#cd-mins'), cdSecs = $('#cd-secs');
  function updateCountdown() {
    const diff = Math.max(0, Math.floor((dateObj.getTime() - Date.now()) / 1000));
    const vals = [
      String(Math.floor(diff / 86400)).padStart(2, '0'),
      String(Math.floor((diff % 86400) / 3600)).padStart(2, '0'),
      String(Math.floor((diff % 3600) / 60)).padStart(2, '0'),
      String(diff % 60).padStart(2, '0')
    ];
    [cdDays, cdHours, cdMins, cdSecs].forEach((el, idx) => {
      if (!el || el.textContent === vals[idx]) return;
      el.textContent = vals[idx];
      el.classList.add('tick');
      setTimeout(() => el.classList.remove('tick'), 200);
    });
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 4. Venue Details
  const ev = cfg.events?.[0] || {};
  const evVenue = ev.venue || cfg.invitationVenue || '';
  const evAddr = ev.address || cfg.invitationAddress || '';
  if ($('#venue-event-name') && ev.name) $('#venue-event-name').textContent = ev.name;
  if ($('#invitation-venue')) $('#invitation-venue').textContent = evVenue;
  if ($('#venue-address')) $('#venue-address').textContent = evAddr;
  if ($('#venue-time-text')) {
    const evMs = Date.parse(ev.start || targetIso);
    $('#venue-time-text').textContent = Number.isFinite(evMs)
      ? new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(evMs))
      : '';
  }
  const mapLink = $('#venue-map-link');
  if (mapLink) {
    mapLink.href = ev.mapsLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([evVenue, evAddr].filter(Boolean).join(', '))}`;
  }

  // 5. Itinerary Timeline Icons & Rows
  const icons = {
    arch: '<svg viewBox="0 0 24 24"><path d="M4 20V11a8 8 0 0 1 16 0v9M2 20h20M8 20v-7a4 4 0 0 1 8 0v7"/></svg>',
    cocktail: '<svg viewBox="0 0 24 24"><path d="M8 21h8M12 15v6M6 4h12l-6 9-6-9z"/></svg>',
    toast: '<svg viewBox="0 0 24 24"><path d="M5 10 8 3h4l-1 8a3 3 0 0 1-6-1zM7.5 14v6M5 20h5M19 10l-3-7h-4l1 8a3 3 0 0 0 6-1zM16.5 14v6M14 20h5"/></svg>',
    dinner: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M4 5v14M2 5v4a2 2 0 0 0 4 0V5M20 5v14M20 5c1.8 1.5 2 4.5 0 6"/></svg>',
    music: '<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>',
    coffee: '<svg viewBox="0 0 24 24"><path d="M4 10h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-5zM16 11h2a2.5 2.5 0 0 1 0 5h-2M8 5c0 1.2 1 1.8 1 3M12 5c0 1.2 1 1.8 1 3"/></svg>'
  };

  const tl = $('#itinerary-list');
  if (tl && Array.isArray(cfg.itinerary)) {
    cfg.itinerary.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'tl-row';
      row.dataset.side = item.side || (idx % 2 === 0 ? 'left' : 'right');
      row.style.transitionDelay = `${0.18 + idx * 0.14}s`;
      row.innerHTML = `
        <div class="tl-icon">${icons[item.icon] || icons.arch}</div>
        <span class="tl-dot" aria-hidden="true"></span>
        <div class="tl-text"><b>${item.time || ''}</b><span>${item.title || ''}</span></div>
      `;
      tl.append(row);
    });
  }

  // 6. Dress Code
  const dc = cfg.dressCode || {};
  if ($('#dress-title') && dc.title) $('#dress-title').textContent = dc.title;
  if ($('#dress-tag-text') && dc.tagLabel) $('#dress-tag-text').textContent = dc.tagLabel;
  if ($('#dress-men-label') && dc.menLabel) $('#dress-men-label').textContent = dc.menLabel;
  if ($('#dress-women-label') && dc.womenLabel) $('#dress-women-label').textContent = dc.womenLabel;
  const fillUl = (sel, arr) => {
    const ul = $(sel);
    if (!ul || !Array.isArray(arr)) return;
    ul.innerHTML = '';
    arr.forEach((txt) => {
      const li = document.createElement('li');
      li.textContent = txt;
      ul.append(li);
    });
  };
  fillUl('#dress-men-list', dc.menItems);
  fillUl('#dress-women-list', dc.womenItems);

  // 7. Gift Registry & Bank Copy
  const gift = cfg.giftRegistry || {};
  if ($('#gift-message') && gift.message) $('#gift-message').textContent = gift.message;
  if ($('#gift-tag-text') && gift.tagLabel) $('#gift-tag-text').textContent = gift.tagLabel;
  if ($('#gift-card-title') && gift.cardTitle) $('#gift-card-title').textContent = gift.cardTitle;
  if ($('#gift-card-sub') && gift.cardSubtitle) $('#gift-card-sub').textContent = gift.cardSubtitle;

  const bankLines = $('#bank-lines');
  if (bankLines) {
    bankLines.innerHTML = `
      <strong>Bank</strong><span>${gift.bankName || ''}</span>
      <strong>Account Number</strong><span>${gift.accountNumber || ''}</span>
      <strong>Code</strong><span>${gift.routingCode || ''}</span>
      <strong>Account Holder</strong><span>${gift.holderName || coupleText}</span>
    `;
  }
  const copyBankBtn = $('#copy-bank-btn');
  copyBankBtn?.addEventListener('click', async () => {
    const summary = `${gift.bankName}\nAccount: ${gift.accountNumber}\n${gift.routingCode}\nHolder: ${gift.holderName || coupleText}`;
    try {
      await navigator.clipboard.writeText(summary);
      copyBankBtn.textContent = 'Copied!';
      setTimeout(() => { copyBankBtn.textContent = 'Copy Details'; }, 2200);
    } catch {
      copyBankBtn.textContent = 'Details Displayed';
    }
  });

  // 8. Bottom RSVP Envelope & Modal
  if ($('#rsvp-heading') && cfg.rsvpTitle) $('#rsvp-heading').textContent = cfg.rsvpTitle;
  if ($('#rsvp-desc') && cfg.rsvpPrompt) $('#rsvp-desc').textContent = cfg.rsvpPrompt;

  const rsvpDialog = $('#rsvp-dialog');
  const rsvpForm = $('#rsvp-form');
  const rsvpStatus = $('#rsvp-status');

  $('#open-rsvp-btn')?.addEventListener('click', () => rsvpDialog?.showModal());
  $('#close-rsvp')?.addEventListener('click', () => rsvpDialog?.close());

  rsvpForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const guest = $('#guest-name')?.value?.trim() || 'Guest';
    const phone = $('#guest-phone')?.value?.trim() || '';
    const attendance = rsvpForm.querySelector('input[name="attendance"]:checked')?.value || 'Attending';
    const count = $('#guest-count')?.value || '1';
    const note = $('#guest-note')?.value?.trim() || '';
    const msg = `Wedding RSVP · ${coupleText}\nName: ${guest}\nStatus: ${attendance}\nGuests: ${count}${phone ? `\nPhone: ${phone}` : ''}${note ? `\nNote: ${note}` : ''}`;

    const hostWa = String(cfg.whatsapp || '').replace(/\D/g, '');
    if (hostWa) {
      window.open(`https://wa.me/${hostWa}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      if (rsvpStatus) rsvpStatus.textContent = 'Opening WhatsApp to send your RSVP...';
      return;
    }
    try {
      await navigator.clipboard.writeText(msg);
      if (rsvpStatus) rsvpStatus.textContent = 'Thank you! Your RSVP message has been copied.';
    } catch {
      if (rsvpStatus) rsvpStatus.textContent = 'Thank you! Your confirmation has been recorded.';
    }
  });

  // 9. Populate Ambient Floating Leaves & Golden Motes
  const ambient = $('#ambient-layer');
  if (ambient) {
    for (let i = 0; i < 12; i++) {
      const m = document.createElement('i');
      m.className = 'ambient-mote';
      m.style.setProperty('--x', `${(8 + i * 7.8) % 94}%`);
      m.style.setProperty('--sz', `${3 + (i % 3)}px`);
      m.style.setProperty('--dur', `${11 + (i % 5) * 2.2}s`);
      m.style.setProperty('--del', `${-(i * 1.4)}s`);
      m.style.setProperty('--dx', `${((i % 2 ? 1 : -1) * (14 + (i % 4) * 6))}px`);
      ambient.append(m);
    }
    for (let j = 0; j < 6; j++) {
      const lf = document.createElement('i');
      lf.className = 'ambient-leaf';
      lf.style.setProperty('--x', `${10 + j * 15}%`);
      lf.style.setProperty('--sz', `${7 + (j % 3) * 2}px`);
      lf.style.setProperty('--dur', `${15 + j * 1.9}s`);
      lf.style.setProperty('--del', `${-(j * 2.3)}s`);
      lf.style.setProperty('--dx', `${((j % 2 ? 1 : -1) * (20 + j * 5))}px`);
      ambient.append(lf);
    }
  }

  // 10. IntersectionObserver for Smooth Scroll-Reveal Animations
  const reveals = document.querySelectorAll('.reveal-card');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => obs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in-view'));
  }
})();
