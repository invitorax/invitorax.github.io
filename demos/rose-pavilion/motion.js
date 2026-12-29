// GSAP timing is in seconds. Animation coordinates refer to the 432 x 960 design.
const rnd = gsap.utils.random;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function particle(parent, type = 'petal') {
  const p = document.createElement('i');
  p.className = type;
  parent.append(p);
  return p;
}

function atmosphere(i) {
  const box = $('#effects');
  gsap.killTweensOf([...box.children]);
  box.replaceChildren();
  if (document.documentElement.classList.contains('poster')) return;

  const sparkCount = reducedMotion ? Math.min(6, M.sparkles) : M.sparkles;
  for (let a = 0; a < sparkCount; a++) {
    const p = particle(box, 'spark');
    const glints = [
      [80, 57], [339, 60], [215, 94], [40, 225], [392, 342],
      [31, 548], [397, 594], [142, 505], [300, 578], [190, 370],
      [236, 510], [350, 868], [79, 880], [343, 753], [89, 668]
    ];
    const [x, y] = i ? [rnd(0, 432), rnd(0, 960)] : glints[a % glints.length];
    gsap.set(p, { x, y, opacity: 0, scale: 0.3, force3D: true });
    if (!reducedMotion) {
      gsap.to(p, {
        opacity: i ? 0.92 : 0.85,
        scale: rnd(0.65, i ? 1.65 : 1.35),
        rotation: 90,
        delay: rnd(0, 3),
        duration: rnd(1.1, 2.2),
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        force3D: true
      });
    } else {
      gsap.set(p, { opacity: 0.55, scale: 0.9 });
    }
  }

  if (reducedMotion) return;
  const petalCount = i ? M.petals : Math.min(5, Math.max(3, Math.round((M.petals || 12) * 0.42)));
  for (let a = 0; a < petalCount; a++) {
    const p = particle(box);
    gsap.set(p, {
      x: rnd(0, 410),
      y: -36,
      scale: rnd(i ? 0.34 : 0.32, i ? 0.95 : 0.72),
      opacity: rnd(i ? 0.32 : 0.25, i ? 0.76 : 0.56),
      force3D: true
    });
    gsap.to(p, {
      y: 996,
      rotation: rnd(160, 560),
      rotationY: rnd(320, 840),
      duration: rnd(i ? 8.5 : 10.5, i ? 16 : 18),
      ease: 'none',
      repeat: -1,
      force3D: true
    }).progress(Math.random());
    gsap.to(p, {
      x: '+=' + rnd(-76, 76),
      rotationX: 95,
      duration: rnd(2.4, 4.2),
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      force3D: true
    });
  }
}

function handwriting(tl, target, when, len = 0.85) {
  tl.fromTo(
    target,
    { clipPath: 'inset(-25% 102% -25% -15%)' },
    { clipPath: 'inset(-25% -15% -25% -15%)', duration: len, ease: 'sine.inOut' },
    when
  );
}

function blossom() {
  const source = $('.cover .bottle');
  const stageBox = main.getBoundingClientRect();
  const b = source.getBoundingClientRect();
  const mouth = ((b.top - stageBox.top + 0.035 * b.height) * 960) / stageBox.height;
  const center = ((b.left - stageBox.left + 0.5 * b.width) * 432) / stageBox.width;
  const box = document.createElement('div');
  box.className = 'blast';
  box.innerHTML = pic('bloom');
  $('main').append(box);

  const t = gsap.timeline({
    defaults: { force3D: true },
    onComplete: () => {
      box.remove();
      show(1, 0);
    }
  });

  t.to('.stopper', { y: -132, rotation: 17, duration: 0.72, ease: 'power2.inOut' }, 0)
    .to('.crystalLight', { opacity: 0, duration: 0.22 }, 0.02)
    .to('.stopper', { y: -236, x: -64, rotation: 152, opacity: 0, duration: 0.68, ease: 'power2.in' }, 0.66)
    .to('.bottle,.contactShadow', { scale: 1.04, opacity: 0, duration: 0.58, ease: 'power2.inOut' }, 1.2);

  const burstCount = reducedMotion ? 18 : 56;
  for (let j = 0; j < burstCount; j++) {
    const p = particle(box);
    const side = rnd(-1, 1);
    t.fromTo(
      p,
      { x: center - 7, y: mouth - 6, scale: 0, rotation: rnd(0, 360), opacity: 0.9 },
      {
        x: center - 7 + side * 86,
        y: mouth - rnd(75, 210),
        scale: rnd(0.7, 2.7),
        rotation: '+=138',
        duration: 0.52,
        ease: 'power2.out'
      },
      0.56 + j * 0.014
    ).to(
      p,
      {
        x: 208 + side * 355,
        y: rnd(-125, 215),
        rotationX: rnd(90, 320),
        rotation: '+=260',
        opacity: 0.24,
        scale: rnd(1.2, 6),
        duration: 0.76,
        ease: 'power1.in'
      },
      '<.46'
    );
  }

  t.fromTo('.bloom', { scale: 0, rotation: -65, opacity: 0 }, { scale: 0.88, rotation: 0, opacity: 1, duration: 0.62, ease: 'power2.out' }, 1.1)
    .to('.bloom', { scale: 5.8, rotation: 44, duration: 0.78, ease: 'power2.in' }, 1.66)
    .to(box, { backgroundColor: '#fceafb', duration: 0.36, ease: 'sine.inOut' }, 2.06)
    .to('.bloom', { opacity: 0, duration: 0.24 }, 2.24);

  return t;
}

function attachSceneAmbience(scene, i) {
  if (reducedMotion || document.documentElement.classList.contains('poster')) return;

  if (i === 0) {
    gsap.to(scene.querySelector('.stopper'), {
      y: -6,
      rotation: 1.4,
      duration: 2.7,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      force3D: true
    });
    gsap.to(scene.querySelector('.contactShadow'), {
      scaleX: 0.91,
      opacity: 0.7,
      duration: 2.7,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      force3D: true
    });
    gsap.to(scene.querySelectorAll('.leftBird, .rightBird'), {
      y: -1.8,
      duration: 3.6,
      repeat: -1,
      yoyo: true,
      stagger: 0.5,
      ease: 'sine.inOut',
      force3D: true
    });
  } else if (i === 1) {
    gsap.to(scene.querySelector('.car'), {
      y: -2,
      duration: 2.6,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      force3D: true
    });
    gsap.to(scene.querySelectorAll('.mini img'), {
      rotation: 1.6,
      duration: 3.8,
      repeat: -1,
      yoyo: true,
      stagger: 0.4,
      ease: 'sine.inOut',
      force3D: true
    });
  } else if (i === 2) {
    gsap.to(scene.querySelector('.paper'), {
      y: -3.5,
      rotation: -0.9,
      duration: 3.8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      force3D: true
    });
    gsap.to(scene.querySelector('.seal'), {
      scale: 1.05,
      duration: 2.6,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      force3D: true
    });
  } else if (i === 3) {
    gsap.to(scene.querySelector('.slider'), {
      x: -8,
      duration: 1.35,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      force3D: true
    });
  } else if (i === 4) {
    scene.querySelectorAll('.card .photo').forEach((photo, idx) => {
      gsap.to(photo, {
        scale: 1.06,
        duration: 6.2 + idx * 0.45,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        force3D: true
      });
    });
  } else if (i === 5) {
    gsap.to(scene.querySelectorAll('.outfit'), {
      y: -3,
      duration: 3.2,
      stagger: { each: 0.35, from: 'start' },
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      force3D: true
    });
  } else if (i === 6) {
    gsap.to(scene.querySelector('.pin'), {
      rotation: 5,
      scale: 1.05,
      duration: 2.8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      force3D: true
    });
  } else if (i === 7) {
    gsap.to(scene.querySelector('.car'), {
      y: -2,
      duration: 2.8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      force3D: true
    });
  } else if (i === 8) {
    gsap.to(scene.querySelector('.stamp'), {
      scale: 1.06,
      rotation: -4,
      duration: 2.8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      force3D: true
    });
  } else if (i === 9) {
    gsap.to(scene.querySelector('.sun'), {
      scale: 1.18,
      opacity: 0.85,
      duration: 3.2,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      force3D: true
    });
  }
}

function heart(t) {
  const container = $('.petalHeart');
  t.from('.bench', { y: 220, duration: 1.2, ease: 'power3.out' }, 0)
    .from('.bud', { y: -220, rotationY: 540, duration: 0.95 }, 0)
    .to('.bud', { scale: 0.05, opacity: 0, rotation: 32, duration: 0.34 }, 0.97);

  const count = reducedMotion ? Math.min(48, M.heartPetals) : M.heartPetals;
  for (let j = 0; j < count; j++) {
    const p = particle(container);
    const q = (2 * Math.PI * j) / count;
    const x = 172 * Math.sin(q) ** 3;
    const y = -10 * (13 * Math.cos(q) - 5 * Math.cos(2 * q) - 2 * Math.cos(3 * q) - Math.cos(4 * q));
    const at = 0.87 + Math.random() * 0.27;
    t.fromTo(
      p,
      { x: rnd(-38, 24), y: rnd(-78, -35), rotation: 0, scale: 0.06, force3D: true },
      { x: x + rnd(-7, 3), y: y + rnd(-5, 4), scale: rnd(0.53, 1.19), rotation: rnd(90, 385), duration: 0.94, ease: 'power2.inOut', force3D: true },
      at
    )
      .to(p, { x: x * 1.035, y: y * 1.045, duration: 0.36, repeat: 1, yoyo: true, ease: 'sine.inOut', force3D: true }, 2.1)
      .to(
        p,
        {
          x: x + rnd(-110, 110),
          y: y + rnd(90, 320),
          rotation: '+=290',
          rotationY: 280,
          opacity: 0,
          scale: 0.2,
          duration: rnd(0.62, 1.22),
          ease: 'power1.in',
          force3D: true
        },
        2.84 + Math.random() * 0.22
      );
  }
  t.from('.farewell .caps', { opacity: 0, duration: 0.6 }, 3.36);
  handwriting(t, '.bride', 3.48, 0.62);
  handwriting(t, '.groom', 3.97, 0.64);
  t.from('.join,.farewell .italic', { opacity: 0, y: 10, stagger: 0.27, duration: 0.67 }, 3.9);
}

function animateScene(i, dir, done) {
  const t = gsap.timeline({
    defaults: { ease: 'power2.out', force3D: true },
    onComplete: () => {
      attachSceneAmbience(scene, i);
      done();
    }
  });
  const scene = $('#stage section:not(.leaving):last-of-type') || $('section:last-child');
  if (i === 1 || !dir) {
    t.from(scene, { opacity: 0, duration: 0.48, ease: 'power2.out' }, 0);
  } else {
    t.from(scene, { y: 960 * dir, duration: 0.62, ease: 'power3.inOut' }, 0);
  }

  if (i === 0) {
    t.from('.trim', { opacity: 0, duration: 0.72 }, 0)
      .from('.bottle,.stopper,.contactShadow', { opacity: 0, y: 10, scale: 0.96, duration: 0.85, ease: 'power2.out' }, 0.1)
      .from('.crystalLight', { opacity: 0, scale: 0.4, duration: 0.45 }, 0.62);
  } else if (i === 1) {
    t.from('.car', { scale: 2.18, y: 232, duration: 4.35, ease: 'power2.out' }, 0)
      .from('.landscape', { scale: 1.065, transformOrigin: '50% 0%', duration: 4.0, ease: 'power1.out' }, 0)
      .from('.symbol', { opacity: 0, y: -26, duration: 0.72 }, 0.18)
      .from('.bless', { opacity: 0, y: 8, duration: 0.55 }, 0.6)
      .to('.bless', { opacity: 0, y: -6, duration: 0.58 }, 1.94)
      .from('.intro .caps', { opacity: 0, y: 12, duration: 0.55, stagger: 0.28 }, 2.48);
    handwriting(t, '.intro .bride', 2.54, 0.98);
    handwriting(t, '.intro .groom', 3.24, 1.04);
    t.from('.intro .diamond,.intro .italic', { opacity: 0, y: 8, duration: 0.55, stagger: 0.13 }, 3.9)
      .from('.join', { opacity: 0, scale: 0.85, duration: 0.48 }, 3.18);
  } else if (i === 2) {
    t.from('.paper', { y: 690, rotation: 4.5, duration: 1.32, ease: 'power3.out' }, 0.25)
      .from('.flap,.seal', { y: -378, duration: 1.22, ease: 'power3.out' }, 0.22)
      .from('.paper>div:not(.vines)', { opacity: 0, y: 10, stagger: 0.08, duration: 0.42 }, 0.62);
    all('.familyName').forEach((e, j) => handwriting(t, e, 0.98 + j * 0.44));
  } else if (i === 3) {
    t.from('.book', { rotationX: -48, y: -85, opacity: 0, duration: 0.8, ease: 'power3.out' }, 0.28)
      .to('.lid', { rotationY: -178, duration: 1.26, ease: 'power2.inOut' }, 1)
      .set('.lid', { visibility: 'hidden' }, 2.26);
    t.add(calendarFlight(scene), 2.16);
    t.from('.ribbon,.slideHint', { opacity: 0, y: 18, duration: 0.48, stagger: 0.14 }, '-=0.42');
    handwriting(t, '.heading', 0.35);
  } else if (i === 4 || i === 5) {
    handwriting(t, '.heading', 0.32);
    t.from(i === 4 ? '.card' : '.outfit', { opacity: 0, y: 44, scale: 0.97, rotationX: i === 4 ? -22 : 0, stagger: 0.26, duration: 0.76, ease: 'power3.out' }, 0.42);
    if (i === 4) {
      t.from('.details', { opacity: 0, y: 12, stagger: 0.26, duration: 0.52 }, 0.72);
    } else {
      t.from('.outfit i', { scale: 0.3, opacity: 0, stagger: 0.045, duration: 0.42, ease: 'back.out(1.7)' }, 1.15)
        .from('#tip', { opacity: 0, y: 8, duration: 0.46 }, 1.6);
    }
  } else if (i === 6) {
    handwriting(t, '.heading', 0.28);
    t.from('.print', { y: 195, rotation: 15, opacity: 0, duration: 0.8, stagger: -0.14, ease: 'power3.out' }, 0.32)
      .from('.pin,.caption', { opacity: 0, y: 26, stagger: 0.26, duration: 0.52 }, 0.9);
  } else if (i === 7) {
    t.from('.car', { y: 246, scale: 1.56, duration: 1.85, ease: 'power2.out' }, 0)
      .from('.locations button', { opacity: 0, y: 16, stagger: 0.22, duration: 0.62, ease: 'power2.out' }, 0.72);
    handwriting(t, '.heading', 0.38);
  } else if (i === 8) {
    t.from('.envelope,.pocket,.mono,.stamp', { y: 318, duration: 0.64, ease: 'power3.out' }, 0.26)
      .from('form', { y: 675, clipPath: 'inset(0 0 100% 0)', duration: 1.06, ease: 'power2.inOut' }, 0.56)
      .from('form label,form .submit', { opacity: 0, y: 8, stagger: 0.08, duration: 0.36 }, 1.36);
  } else {
    heart(t);
  }
  return t;
}

// Calendar coordinates are measured inside the grid, independent of phone scaling.
// Keep the SVG in the wedding cell. Its final transform always returns to zero.
let replayFlight;
let heartPulseTween;
function heartRoute(days, goal, random = Math.random) {
  const visits = random() < 0.5 ? 2 : 3;
  let pool = days.filter((n) => n !== goal);
  const route = [];
  const distance = (a, b) => Math.hypot(a.offsetLeft - b.offsetLeft, a.offsetTop - b.offsetTop);
  for (let i = 0; i < visits; i++) {
    let choices = pool.filter((n) => distance(n, goal) > 72 && route.every((prev) => distance(n, prev) > 85));
    if (!choices.length) choices = pool;
    const stop = choices[Math.floor(random() * choices.length)];
    pool = pool.filter((n) => n !== stop);
    route.push(stop);
  }
  return route.concat(goal);
}

function startHeartPulse(svg) {
  heartPulseTween?.kill();
  if (reducedMotion || document.documentElement.classList.contains('poster')) return;
  heartPulseTween = gsap.timeline({ repeat: -1, repeatDelay: 1.05 })
    .to(svg, { scale: 1.12, duration: 0.18, ease: 'power2.out', force3D: true })
    .to(svg, { scale: 1.0, duration: 0.16, ease: 'power1.in', force3D: true })
    .to(svg, { scale: 1.07, duration: 0.14, ease: 'power2.out', force3D: true })
    .to(svg, { scale: 1.0, duration: 0.24, ease: 'sine.out', force3D: true });
}

function calendarFlight(scene) {
  const svg = scene.querySelector('.heart');
  const goal = svg.parentElement;
  heartPulseTween?.kill();
  const sequence = heartRoute([...scene.querySelectorAll('[data-day]')], goal);
  const points = sequence.map((n) => ({ x: n.offsetLeft - goal.offsetLeft, y: n.offsetTop - goal.offsetTop }));
  const travel = Math.max(0.25, Math.min(3, Number(M.heartTravel) || 0.64));
  const pause = Math.max(0.08, Math.min(3, M.heartPause ?? 0.32));
  const t = gsap.timeline({ onComplete: () => startHeartPulse(svg) });
  t.set(svg, { ...points[0], rotation: 0, scale: 1, opacity: 1, transformOrigin: '50% 50%', force3D: true }, 0);
  t.fromTo(svg.querySelector('path'), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.57, ease: 'sine.inOut' }, 0);
  for (let j = 1; j < points.length; j++) {
    const a = points[j - 1];
    const b = points[j];
    const last = j === points.length - 1;
    const start = t.duration() + pause;
    const d = travel * (last ? 1.18 : 1);
    const tilt = Math.sign(b.x - a.x) * 9;
    t.to(svg, { x: b.x, duration: d, ease: 'sine.inOut', force3D: true }, start)
      .to(svg, { y: (a.y + b.y) / 2 - 17, rotation: tilt, scale: 0.83, duration: d / 2, ease: 'sine.in', force3D: true }, start)
      .to(svg, { y: b.y, rotation: 0, scale: 1, duration: d / 2, ease: 'sine.out', force3D: true }, start + d / 2)
      .to(svg, { scale: last ? 1.15 : 1.06, duration: last ? 0.19 : 0.12, repeat: 1, yoyo: true, ease: 'sine.inOut', force3D: true }, start + d);
  }
  t.set(svg, { x: 0, y: 0, rotation: 0, scale: 1, force3D: true });
  return t;
}
