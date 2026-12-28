'use strict';

(() => {
  const STRINGS = {
    kn: {
      pageTitle: 'ಗೌತಮ್ ಜೊತೆ ಐಶ್ವರ್ಯ · ವಿವಾಹ ಆಮಂತ್ರಣ',
      gateAria: 'ದೇವಾಲಯದ ಬಾಗಿಲು',
      gateButton: 'ಆಮಂತ್ರಣ ತೆರೆಯಿರಿ',
      langToggleText: 'English',
      langToggleAria: 'Switch language to English',
      coupleAria: 'ಗೌತಮ್ ಜೊತೆ ಐಶ್ವರ್ಯ',
      groomDisplay: 'ಗೌತಮ್',
      joiningDisplay: 'ಜೊತೆ',
      brideDisplay: 'ಐಶ್ವರ್ಯ',
      blessingKula: '॥ ಶ್ರೀ ಓಂ ನಮಃ ಶಿವಾಯ ॥<br>॥ ಶ್ರೀ ರೇಣುಕಾದೇವಿ ಪ್ರಸನ್ನ ॥',
      shlok1: 'ವಕ್ರತುಂಡ ಮಹಾಕಾಯ ಸೂರ್ಯಕೋಟಿ ಸಮಪ್ರಭ ।',
      shlok2: 'ನಿರ್ವಿಘ್ನಂ ಕುರು ಮೇ ದೇವ ಸರ್ವಕಾರ್ಯೇಷು ಸರ್ವದಾ ॥',
      heavenlyHeading: 'ಶ್ರೀ ಕುಲದೇವತಾ ಅನುಗ್ರಹದಿಂದ ಹಾಗೂ ಶ್ರೀ ಗುರು-ಹಿರಿಯರ ಕೃಪಾಶೀರ್ವಾದದಿಂದ',
      grandparentsLine: 'ಶ್ರೀಮತಿ ಸರಸ್ವತಿ ದಿ|| ಶ್ರೀ ಶಿವರುದ್ರಪ್ಪ ದೊಡವಾಡ ಇವರ ಹಿರಿಯ ಮಗನಾದ',
      groomParentsLine: 'ದಿ|| ಶ್ರೀ ಪ್ರಕಾಶ ಶಿವರುದ್ರಪ್ಪ ದೊಡವಾಡ ಹಾಗೂ ಶ್ರೀಮತಿ ಸುಜಾತಾ ಪ್ರ. ದೊಡವಾಡ ಇವರ ಹಿರಿಯ ಸುಪುತ್ರ',
      groomFullName: 'ಚಿ|| ಗೌತಮ MCA',
      groomSubtitle: 'MCA',
      joiningWord: 'ಜೊತೆ',
      brideFullName: 'ಚಿ|| ಕು|| ಸೌ|| ಕಾಂ|| ಐಶ್ವರ್ಯ MA, B.Ed.',
      brideDegreeLine: 'MA, B.Ed.',
      brideParentsLine: 'ಶ್ರೀಮತಿ ಅಂಬಿಕಾ ಕೋಂ. ಶ್ರೀಯುತ ಸಿದ್ದಪ್ಪಾ ಬಾಲಕೃಷ್ಣ ಕಾಂಬಳೆ (ತಾ|| ಜಮಖಂಡಿ, ಜಿ|| ಬಾಗಲಕೋಟೆ) ಇವರ ಸುಪುತ್ರಿ',
      timelineHeading: 'ದೊಡವಾಡ ಬಂಧುಗಳ ಮದುವೆಯ ಆಮಂತ್ರಣ ಪತ್ರಿಕೆ',
      timelineSubtext: 'ಶ್ರೀ ಶಾಲಿವಾಹನ ಶಕೆ 1948 ಪರಾಭವ ನಾಮ ಸಂವತ್ಸರ ಮಾಘ ಮಾಸ ಶುಕ್ಲ ಪಕ್ಷ ಪಂಚಮಿ ತಿಥಿ',
      eventTitle: 'ಶುಭ ವಿವಾಹ',
      eventDate: 'ಗುರುವಾರ, 11-02-2027',
      eventVenue: 'ಅಕ್ಕನ ಬಳಗ ಕಲ್ಯಾಣ ಮಂಟಪ, ಸ್ವಿಮ್ಮಿಂಗ್ ಪೂಲ್, ಕೋರ್ಟ ಸರ್ಕಲ್ ಹತ್ತಿರ, ಧಾರವಾಡ',
      eventTime: 'ಮಧ್ಯಾಹ್ನ 12-42 ಕ್ಕೆ (ಅಭಿಜಿತ್ ಲಗ್ನ)',
      meetHeading: 'ಶುಭ ವಿವಾಹ ಮಹೋತ್ಸವ',
      galleryLine1: 'ಒಲವಿನ ಸುಂದರ',
      galleryLine2: 'ಕ್ಷಣಗಳು',
      storyCopy: 'ಸಪ್ರೇಮ ವಂದನೆಗಳು, ತರುವಾಯ ಶ್ರೀ ಕುಲದೇವತಾ ಅನುಗ್ರಹದಿಂದ ಹಾಗೂ ಶ್ರೀ ಗುರು-ಹಿರಿಯರ ಕೃಪಾಶೀರ್ವಾದದಿಂದ [[ದಿನಾಂಕ 11-02-2027 ರಂದು ಮಧ್ಯಾಹ್ನ 12-42 ನಿಮಿಷಕ್ಕೆ]] ಸಲ್ಲುವ ಅಭಿಜಿತ್ ಲಗ್ನದ ಶುಭ ಮುಹೂರ್ತದಲ್ಲಿ ಮಾಂಗಲ್ಯ ಧಾರಣ ವ, ಅಕ್ಷತಾರೋಪಣವನ್ನು [[ಅಕ್ಕನ ಬಳಗ ಕಲ್ಯಾಣ ಮಂಟಪದಲ್ಲಿ]] ಮಾಡುವುದಾಗಿ ಗುರು-ಹಿರಿಯರು ನಿಶ್ಚಯಿಸಿದ್ದಾರೆ. ಸಹಕುಟುಂಬ ಪರಿವಾರದೊಡನೆ ಆಗಮಿಸಿ ವಧು-ವರರನ್ನು ಆಶೀರ್ವದಿಸಬೇಕಾಗಿ ವಿನಂತಿ.',
      blessingVerse: 'ಕೈಗೆ ಕಂಕಣ ಶೋಭೆ । ಹಣೆಗೆ ಕುಂಕುಮ ಶೋಭೆ<br>ಕೊರಳಿಗೆ ಮಾಂಗಲ್ಯ ಶೋಭೆ । ಮುಡಿಗೆ ಮಲ್ಲಿಗೆ ಶೋಭೆ ॥<br>ಸತಿ-ಪತಿಗೆ ನಿಮ್ಮ ಆಶೀರ್ವಾದವೇ ಶೋಭೆ ।',
      hostsHeading: 'ತಮ್ಮ ಆಗಮನಾಭಿಲಾಷಿಗಳು,',
      hostsLead: 'ಶ್ರೀಮತಿ ಸುಜಾತಾ ದಿ|| ಶ್ರೀ ಪ್ರಕಾಶ ದೊಡವಾಡ',
      hostsList: [
        'ಶ್ರೀ ವಿಶಾಲ ಪ್ರಕಾಶ ದೊಡವಾಡ',
        'ಶ್ರೀಮತಿ ಪ್ರಿಯಾಂಕಾ ವಿಶಾಲ ದೊಡವಾಡ',
        'ಶ್ರೀ ಮಂಜುನಾಥ ಶಿವರುದ್ರಪ್ಪ ದೊಡವಾಡ',
        'ಶ್ರೀಮತಿ ಸುಮಿತ್ರಾ ಮ. ದೊಡವಾಡ',
        'ಶ್ರೀ ಕರಿಸ್ವಾಮಿ ಶಿವರುದ್ರಪ್ಪ ದೊಡವಾಡ',
        'ಶ್ರೀಮತಿ ಸುವರ್ಣಾ ಕ. ದೊಡವಾಡ'
      ],
      wishesHeading: 'ತಮ್ಮ ಸುಖಾಗಮನ ಬಯಸುವವರು',
      hostsClans: 'ದೊಡವಾಡ, ದೊಡಮನಿ, ಕಿತ್ತೂರ, ಉಳ್ಳಿಕಾಶಿ, ತೆಲಗಾವಿ, ಬೆಳಗಲಿ, ಸಣಕೆ, ಬೆಟಗೇರಿ ಹಾಗೂ ಕಾಂಬಳೆ ಬಂಧುಗಳು, ರಾಮದುರ್ಗ ಮತ್ತು ಧಾರವಾಡದ ಸಮಸ್ತ ಗುರು-ಹಿರಿಯರು ಹಾಗೂ ಆತ್ಮೀಯ ಮಿತ್ರರು.',
      welcomeHeading: 'ವಿಶೇಷ ಸ್ವಾಗತ',
      welcomeLine1: 'ಸೂರ್ಯಪ್ರಕಾಶ, ಭುವನೇಶ, ಸಂಜನಾ, ಸಾಗರ, ಗಣೇಶ,',
      welcomeLine2: 'ಕಾರ್ತಿಕ್, ಹಷ್ವೀತ, ಮನೋಜ, ರಂಜನಾ,<br>ಚೈತ್ರಾ, ವೈಭವ, ಸ್ವರಾ',
      mapHeading: 'ವಿವಾಹ ಸ್ಥಳ',
      venueTitle: 'ಅಕ್ಕನ ಬಳಗ ಕಲ್ಯಾಣ ಮಂಟಪ',
      venueAddress: 'ಸ್ವಿಮ್ಮಿಂಗ್ ಪೂಲ್, ಕೋರ್ಟ ಸರ್ಕಲ್ ಹತ್ತಿರ, ಧಾರವಾಡ, ಕರ್ನಾಟಕ 580001',
      mapDirections: 'Google ನಕ್ಷೆಯಲ್ಲಿ ದಾರಿ ನೋಡಿ',
      copyAddress: 'ವಿಳಾಸ ನಕಲಿಸಿ',
      rsvpTitle: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹಾಜರಾತಿಯನ್ನು ದೃಢಪಡಿಸಿ',
      rsvpNamePlaceholder: 'ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು',
      rsvpEventOption: 'ಶುಭ ವಿವಾಹ (11 ಫೆಬ್ರವರಿ 2027)',
      rsvpPeoplePlaceholder: 'ಅತಿಥಿಗಳ ಸಂಖ್ಯೆ',
      rsvpButtonText: 'WhatsApp ಮೂಲಕ ತಿಳಿಸಿ',
      countdownHeadingFuture: 'ಶುಭ ಕ್ಷಣಗಣನೆ',
      countdownHeadingPast: 'ಶುಭ ವಿವಾಹ ನೆರವೇರಿದೆ',
      countdownDateText: '11 ಫೆಬ್ರವರಿ 2027 · ಮಧ್ಯಾಹ್ನ 12:42 IST',
      unitDays: 'ದಿನಗಳು',
      unitHours: 'ಗಂಟೆಗಳು',
      unitMinutes: 'ನಿಮಿಷಗಳು',
      unitSeconds: 'ಸೆಕೆಂಡುಗಳು',
      scrollCue: 'ಕೆಳಗೆ ಸ್ಕ್ರಾಲ್ ಮಾಡಿ',
      pauseMotion: 'ಚಲನೆ ನಿಲ್ಲಿಸಿ',
      resumeMotion: 'ಚಲನೆ ಆರಂಭಿಸಿ',
      replayOpening: 'ಮರು ಪ್ರಾರಂಭಿಸಿ'
    },
    en: {
      pageTitle: 'Goutam weds Aishwarya · Ram Mandir Wedding Invitation',
      gateAria: 'Temple door entrance',
      gateButton: 'Open invitation',
      langToggleText: 'ಕನ್ನಡ',
      langToggleAria: 'ಕನ್ನಡ ಭಾಷೆಗೆ ಬದಲಿಸಿ',
      coupleAria: 'Goutam weds Aishwarya',
      groomDisplay: 'Goutam',
      joiningDisplay: 'weds',
      brideDisplay: 'Aishwarya',
      blessingKula: '|| Shri Om Namah Shivaya ||<br>|| Shri Renukadevi Prasanna ||',
      shlok1: 'Vakratunda Mahakaya Suryakoti Samaprabha |',
      shlok2: 'Nirvighnam Kuru Me Deva Sarvakaryeshu Sarvada ||',
      heavenlyHeading: 'By the Grace of Shri Kuladevata & Blessings of Elders',
      grandparentsLine: 'Eldest Son of Smt. Saraswati & Late Shri Shivarudrappa Dodawad —',
      groomParentsLine: 'Eldest Son of Late Shri Prakash Shivarudrappa Dodawad & Smt. Sujata Pr. Dodawad',
      groomFullName: 'Goutam, MCA',
      groomSubtitle: 'MCA',
      joiningWord: 'with',
      brideFullName: 'Aishwarya, MA, B.Ed.',
      brideDegreeLine: 'MA, B.Ed.',
      brideParentsLine: 'D/O Smt. Ambika & Shri Siddappa Balakrishna Kamble (Tq: Jamkhandi, Dist: Bagalkot)',
      timelineHeading: 'Dodawad Family Wedding Invitation',
      timelineSubtext: 'Shri Shalivahana Shaka 1948 Parabhava · Magha Shukla Panchami · Abhijit Lagna',
      eventTitle: 'Shubh Vivah',
      eventDate: 'Thu, 11 Feb 2027',
      eventVenue: 'Akkana Balaga Kalyana Mantapa, Near Swimming Pool, Court Circle, Dharwad',
      eventTime: '12:42 PM (Abhijit Lagna)',
      meetHeading: 'Wedding Invitation',
      galleryLine1: 'A little glimpse of',
      galleryLine2: 'our forever',
      storyCopy: 'With warm greetings, by the grace of Shri Kuladevata and elders, the sacred wedding of [[Goutam & Aishwarya]] (Mangalya Dharana & Akshataropana) is fixed on [[Thursday, 11-02-2027 at 12:42 PM]] in Abhijit Lagna Muhurta at [[Akkana Balaga Kalyana Mantapa, Dharwad.]] Please grace us with your family and blessings.',
      blessingVerse: 'Kankana graces the wrist, kumkuma graces the brow,<br>Mangalya graces the neck, jasmine adorns the hair —<br>Your blessings remain the noblest ornament for the couple.',
      hostsHeading: 'Awaiting Your Presence,',
      hostsLead: 'Smt. Sujata W/o Late Shri Prakash Dodawad',
      hostsList: [
        'Shri Vishal Prakash Dodawad',
        'Smt. Priyanka V. Dodawad',
        'Shri Manjunath Shivarudrappa Dodawad',
        'Smt. Sumitra M. Dodawad',
        'Shri Kariswami Shivarudrappa Dodawad',
        'Smt. Suvarna K. Dodawad'
      ],
      wishesHeading: 'With Warmest Wishes From',
      hostsClans: 'Dodawad, Dodamani, Kittur, Ullikashi, Telagavi, Belagali, Sanake, Betageri & Kamble families, and all elders & dear friends of Ramdurg & Dharwad.',
      welcomeHeading: 'Special Welcome',
      welcomeLine1: 'Suryaprakash, Bhuvanesh, Sanjana, Sagara, Ganesha,',
      welcomeLine2: 'Karthik, Hashveetha, Manoj, Ranjana,<br>Chaitra, Vaibhav, Swara',
      mapHeading: 'Wedding Venue & Directions',
      venueTitle: 'Akkana Balaga Kalyana Mantapa',
      venueAddress: 'Near Municipal Swimming Pool, Court Circle, Dharwad, Karnataka 580001',
      mapDirections: 'Google Maps directions',
      copyAddress: 'Copy address',
      rsvpTitle: 'Please confirm your presence',
      rsvpNamePlaceholder: 'Full Name',
      rsvpEventOption: 'Shubh Vivah (11 Feb 2027)',
      rsvpPeoplePlaceholder: 'No. of People',
      rsvpButtonText: 'Send via WhatsApp',
      countdownHeadingFuture: 'Countdown',
      countdownHeadingPast: 'Happily Married',
      countdownDateText: '11 February 2027 · 12:42 pm IST',
      unitDays: 'Days',
      unitHours: 'Hours',
      unitMinutes: 'Minutes',
      unitSeconds: 'Seconds',
      scrollCue: 'Scroll to explore',
      pauseMotion: 'Pause motion',
      resumeMotion: 'Resume motion',
      replayOpening: 'Replay entrance'
    }
  };

  const SVG_WHATSAPP = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.6 6.32A7.85 7.85 0 0012.05 4a7.94 7.94 0 00-6.9 11.9L4 20l4.2-1.1a7.9 7.9 0 003.85 1h.01a7.94 7.94 0 005.54-13.58zM12.05 18.4a6.6 6.6 0 01-3.36-.92l-.24-.14-2.5.65.67-2.43-.16-.25a6.6 6.6 0 1112.24-3.5 6.55 6.55 0 01-6.65 6.6zm3.6-4.93c-.2-.1-1.17-.58-1.35-.64-.18-.07-.32-.1-.45.1-.13.2-.5.64-.62.77-.11.13-.23.14-.43.05-.2-.1-.83-.31-1.58-.98a5.9 5.9 0 01-1.1-1.36c-.11-.2-.01-.3.09-.4.09-.09.2-.23.3-.35.1-.11.13-.2.2-.33.07-.13.03-.25-.02-.35-.05-.1-.45-1.08-.61-1.48-.16-.39-.33-.33-.45-.34h-.38c-.13 0-.35.05-.53.25-.18.2-.7.68-.7 1.66 0 .98.71 1.93.81 2.06.1.13 1.4 2.14 3.4 3 .47.2.84.33 1.13.42.47.15.9.13 1.24.08.38-.06 1.17-.48 1.33-.94.17-.46.17-.86.12-.94-.05-.09-.18-.14-.38-.24z" fill="currentColor"></path></svg>';

  function buildCoupleNameSpan(el, text, splitLetters) {
    if (!el) return;
    el.innerHTML = '';
    const line = document.createElement('span');
    line.className = 'name-line';
    line.setAttribute('aria-hidden', 'true');
    if (splitLetters) {
      [...text].forEach((ch, idx) => {
        const span = document.createElement('span');
        span.className = 'name-letter';
        span.style.setProperty('--order', String(idx));
        span.textContent = ch;
        line.appendChild(span);
      });
    } else {
      const span = document.createElement('span');
      span.className = 'name-letter';
      span.style.setProperty('--order', '0');
      span.textContent = text;
      line.appendChild(span);
    }
    el.appendChild(line);
  }

  function setText(selector, value) {
    const el = document.querySelector(selector);
    if (el) el.textContent = value;
  }

  function applyLanguage(lang) {
    const safeLang = lang === 'en' ? 'en' : 'kn';
    const t = STRINGS[safeLang];
    document.documentElement.lang = safeLang;
    document.title = t.pageTitle;

    const gate = document.querySelector('.temple-gate');
    if (gate) gate.setAttribute('aria-label', t.gateAria);
    setText('.gate-trigger span', t.gateButton);

    const toggleBtn = document.getElementById('lang-toggle');
    if (toggleBtn) {
      toggleBtn.textContent = t.langToggleText;
      toggleBtn.setAttribute('aria-label', t.langToggleAria);
    }

    const coupleWrap = document.querySelector('.couple-name');
    if (coupleWrap) coupleWrap.setAttribute('aria-label', t.coupleAria);
    buildCoupleNameSpan(document.querySelector('.couple-name .groom .type-akash'), t.groomDisplay, safeLang === 'en');
    const joinScript = document.querySelector('.couple-name .joining-script');
    if (joinScript) joinScript.textContent = t.joiningDisplay;
    buildCoupleNameSpan(document.querySelector('.couple-name .bride .type-akash'), t.brideDisplay, safeLang === 'en');

    const shlokBox = document.querySelector('.vakratunda-shlok');
    if (shlokBox) {
      shlokBox.setAttribute('lang', safeLang);
      const blessingEl = document.querySelector('.blessing-kula-line');
      if (blessingEl) blessingEl.innerHTML = t.blessingKula;
      setText('.shlok-line-1', t.shlok1);
      setText('.shlok-line-2', t.shlok2);
    }

    setText('.heavenly-heading .type-with-the-heavenly-blessings-from', t.heavenlyHeading);
    setText('.grandparents-line', t.grandparentsLine);
    setText('.groom-parents-line', t.groomParentsLine);
    const groomDetailEl = document.querySelector('.groom-name .type-akash-detail');
    if (groomDetailEl) {
      if (safeLang === 'kn') {
        groomDetailEl.innerHTML = '<span class="kn-prefix">ಚಿ|| </span><span class="kn-couple-main">ಗೌತಮ</span><span class="kn-deg"> MCA</span>';
      } else {
        groomDetailEl.textContent = t.groomFullName;
      }
    }
    setText('.groom-parents-name .type-g-s-o-shri-rajmani-pathak-smt-ambika', t.groomSubtitle);
    setText('.joining-word .type-with mark', t.joiningWord);
    const brideDetailEl = document.querySelector('.bride-name .type-akash-detail');
    if (brideDetailEl) {
      if (safeLang === 'kn') {
        brideDetailEl.innerHTML = '<span class="kn-prefix">ಚಿ|| ಕು|| ಸೌ|| ಕಾಂ|| </span><span class="kn-couple-main">ಐಶ್ವರ್ಯ</span><span class="kn-deg"> MA, B.Ed.</span>';
      } else {
        brideDetailEl.textContent = t.brideFullName;
      }
    }
    setText('.bride-degree-line', t.brideDegreeLine);
    setText('.bride-parents-line', t.brideParentsLine);

    setText('.timeline-heading .type-a-journey-of-celebration', t.timelineHeading);
    setText('.timeline-subtext .type-mark-your-calendars-we-can-t-wait-to', t.timelineSubtext);
    setText('.event-5-title .type-ring-ceremony', t.eventTitle);
    setText('.event-5-date time', t.eventDate);
    setText('.event-5-venue .type-pune-maharashtra', t.eventVenue);
    setText('#wedding-start', t.eventTime);

    setText('.meet-couple-heading .type-meet-thebride-groom', t.meetHeading);
    setText('.gallery-sub-1', t.galleryLine1);
    setText('.gallery-sub-2', t.galleryLine2);
    const storyEl = document.querySelector('.story-copy');
    if (storyEl) {
      storyEl.innerHTML = t.storyCopy
        .split(/(\[\[[^\]]+\]\])/)
        .filter(Boolean)
        .flatMap(segment => {
          const isHl = segment.startsWith('[[') && segment.endsWith(']]');
          const raw = isHl ? segment.slice(2, -2) : segment;
          return raw
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .map(w => `<span${isHl ? ' class="story-hl"' : ''}>${w}</span>`);
        })
        .join(' ');
      if (typeof window.__refreshStoryWords === 'function') {
        window.__refreshStoryWords();
      }
    }

    const verseEl = document.querySelector('.blessing-verse');
    if (verseEl) verseEl.innerHTML = t.blessingVerse;
    setText('.hosts-heading', t.hostsHeading);
    setText('.hosts-lead', t.hostsLead);
    const hostItems = document.querySelectorAll('.hosts-grid .host-item');
    t.hostsList.forEach((txt, i) => {
      if (hostItems[i]) hostItems[i].textContent = txt;
    });
    setText('.wishes-heading', t.wishesHeading);
    setText('.hosts-clans', t.hostsClans);
    setText('.welcome-heading', t.welcomeHeading);
    const welcomeEl = document.querySelector('.welcome-names');
    if (welcomeEl) welcomeEl.innerHTML = `${t.welcomeLine1}<br>${t.welcomeLine2}`;

    setText('.map-heading .type-looking-forward-to-see-you', t.mapHeading);
    setText('.venue-title', t.venueTitle);
    setText('.venue-address', t.venueAddress);
    setText('.map-google', t.mapDirections);
    setText('.copy-address', t.copyAddress);

    setText('.rsvp-heading-text', t.rsvpTitle);
    const guestInput = document.querySelector('#rsvp-form input[name="guest"]');
    if (guestInput) guestInput.placeholder = t.rsvpNamePlaceholder;
    const evLabelSpan = document.querySelector('#event-options .event-option-text');
    if (evLabelSpan) evLabelSpan.textContent = t.rsvpEventOption;
    const peoplePlaceholder = document.querySelector('#rsvp-form select[name="people"] option[value=""]');
    if (peoplePlaceholder) peoplePlaceholder.textContent = t.rsvpPeoplePlaceholder;
    const sendBtn = document.getElementById('rsvp-send');
    if (sendBtn) sendBtn.innerHTML = `${SVG_WHATSAPP}<span>${t.rsvpButtonText}</span>`;

    const timerStart = document.getElementById('wedding-start')?.dateTime;
    const targetMs = timerStart ? Date.parse(timerStart) : NaN;
    const isFuture = Number.isFinite(targetMs) ? targetMs > Date.now() : true;
    setText('.timer-heading', isFuture ? t.countdownHeadingFuture : t.countdownHeadingPast);
    setText('.timer-date', t.countdownDateText);
    setText('[data-unit="days"] .timer-unit', t.unitDays);
    setText('[data-unit="hours"] .timer-unit', t.unitHours);
    setText('[data-unit="minutes"] .timer-unit', t.unitMinutes);
    setText('[data-unit="seconds"] .timer-unit', t.unitSeconds);

    setText('.scroll-cue', t.scrollCue);
    const isPaused = document.documentElement.classList.contains('motion-enabled') === false;
    setText('.pause-motion', isPaused ? t.resumeMotion : t.pauseMotion);
    setText('.replay-opening', t.replayOpening);

    document.dispatchEvent(new CustomEvent('invitorax:langchange', { detail: { lang: safeLang } }));
  }

  window.invitoraxSetLang = applyLanguage;

  const toggleBtn = document.getElementById('lang-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const next = document.documentElement.lang === 'en' ? 'kn' : 'en';
      applyLanguage(next);
    });
  }

  const params = new URLSearchParams(window.location.search);
  const initialLang = params.get('lang') === 'en' || window.location.hash === '#en' ? 'en' : 'kn';
  applyLanguage(initialLang);

  // Interactive couple portrait switcher inside the ornate Ram Mandir arch frame
  const featuredImg = document.getElementById('featured-couple-img');
  const thumbs = [...document.querySelectorAll('.portrait-thumb')];
  if (featuredImg && thumbs.length) {
    function selectPortrait(btn) {
      const nextSrc = btn.dataset.src;
      const nextPos = btn.dataset.pos || '50% 10%';
      if (!nextSrc || featuredImg.getAttribute('src') === nextSrc) {
        thumbs.forEach(t => {
          const active = t === btn;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-pressed', String(active));
        });
        return;
      }
      featuredImg.style.opacity = '0.35';
      featuredImg.src = nextSrc;
      featuredImg.style.objectPosition = nextPos;
      requestAnimationFrame(() => { featuredImg.style.opacity = '1'; });
      thumbs.forEach(t => {
        const active = t === btn;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-pressed', String(active));
      });
    }
    thumbs.forEach(btn => btn.addEventListener('click', () => selectPortrait(btn)));

    // Also let clicking any spinning wheel thumbnail showcase that portrait large
    document.querySelectorAll('.gallery-wheel figure img').forEach(img => {
      img.style.cursor = 'pointer';
      img.addEventListener('click', () => {
        const src = img.getAttribute('src');
        const match = thumbs.find(t => t.dataset.src === src);
        if (match) {
          selectPortrait(match);
          featuredImg.closest('.couple-photo-venue-background')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });
  }
})();
