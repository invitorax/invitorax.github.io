// Timelines use seconds for the opening, milliseconds for short scroll effects.
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (x) => Math.max(0, Math.min(1, x)),
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const part = (t, start, length) => smooth((t - start) / length);
const split = $("#pull"),
  intro = $("#intro"),
  hero = $("#hero");
const left = $(".panel.left"),
  right = $(".panel.right");
const front = $("#front"),
  promptEl = $("#pull span");
const words = all(".blessing,.names,.when", hero);
// Accumulate time only while the page is visible. A slow first frame or a
// background tab must never consume the bow and curtain before a guest sees them.
let elapsed = 0,
  lastTick = null,
  introFrame = 0,
  running = false,
  tourAfterOpening = false;
let autoHold = 0;
const elapsedStep = (now, previous) =>
  previous === null || document.hidden ? 0 : Math.max(0, Math.min(0.08, (now - previous) / 1000));
function openingTime() {
  return Math.max(0, elapsed - autoHold - M.delay);
}
function pose(t) {
  silk.draw(t);
  const ribbonTime = ((t + M.delay) * 3.1) / M.releaseSeconds - M.delay;
  promptEl.style.opacity = 1 - part(ribbonTime, 0.038, 0.23);
  front.style.opacity = 1 - part(ribbonTime, 1.97, 0.8);
  const p = silk.doors((t - M.slideStart) / M.slideSeconds);
  left.style.transform = "translate3d(" + -101 * p + "%,0,0)";
  right.style.transform = "translate3d(" + 101 * p + "%,0,0)";
  intro.style.setProperty("--gleam", Math.min(1, Math.sin(Math.PI * Math.pow(p, 0.44)) * 1.38));
  for (let i = 0; i < words.length; i++) {
    const y = part(t, M.wordsStart + i * 0.4, 0.89);
    words[i].style.opacity = y;
    words[i].style.translate = "0 " + (1 - y) * 3.7 + "cqw";
  }
  hero.style.setProperty("--mist", part(t, M.ready - 0.9, 0.9) * 0.64);
}
function finish(skip = false) {
  cancelAnimationFrame(introFrame);
  running = false;
  pose(99);
  document.body.classList.remove("opening", "waiting");
  $("#site").inert = false;
  const continueTour = tourAfterOpening && !skip;
  tourAfterOpening = false;
  if (continueTour) playTour();
  else bindFocus();
}
function drawOpening(now) {
  elapsed += elapsedStep(now, lastTick);
  lastTick = now;
  if (elapsed >= autoHold) document.body.classList.remove("waiting");
  const t = openingTime();
  if (t >= M.ready) return finish();
  if (elapsed >= autoHold) pose(t);
  introFrame = requestAnimationFrame(drawOpening);
}
function run(hold = 0) {
  if (running || !document.body.classList.contains("opening")) return;
  running = true;
  autoHold = hold;
  elapsed = 0;
  lastTick = null;
  introFrame = requestAnimationFrame(drawOpening);
}
function begin(tour = false, replay = false) {
  cancelAnimationFrame(introFrame);
  stopTour();
  running = false;
  tourAfterOpening = tour;
  lastTick = null;
  autoHold = elapsed = 0;
  document.body.classList.add("opening", "waiting");
  $("#site").inert = true;
  window.scrollTo(0, 0);
  silk.size();
  pose(0);
  resetScenes();
  // All visitors see a tied bow. An explicit replay is itself a request to play.
  if (replay) run(0.38);
  else if (!reduceMotion && (!M.manual || new URLSearchParams(location.search).has("autoplay"))) {
    run(M.coverHold);
  }
}
document.addEventListener("visibilitychange", () => {
  lastTick = null;
});
window.addEventListener("resize", () => {
  if (document.body.classList.contains("opening") && !$("#tuner")) {
    silk.size();
    pose(openingTime());
  }
});
function openByGesture() {
  if (!document.body.classList.contains("opening") || document.body.classList.contains("loading"))
    return;
  if (!running) run();
  else if (elapsed < autoHold) autoHold = elapsed;
  if (music.paused) musicOn();
}
let touchY = null;
intro.addEventListener("pointerdown", (ev) => {
  touchY = ev.clientY;
});
intro.addEventListener("pointermove", (ev) => {
  if (touchY !== null && ev.buttons && ev.clientY - touchY > 9) {
    touchY = null;
    openByGesture();
  }
});
for (const name of ["pointerup", "pointercancel"])
  intro.addEventListener(name, () => {
    touchY = null;
  });
intro.onclick = openByGesture;
$("#skip").onclick = () => finish(true);
// The pin rises into place as the tilted stack opens. Angle and vertical
// travel are independent so the first few leaves can slide before the lift.
const spreadKeys = [
  [0, 0],
  [0.08, 1.1],
  [0.17, 8],
  [0.25, 18],
  [0.38, 41],
  [0.5, 64],
  [0.64, 94],
  [0.76, 117],
  [0.87, 137],
  [1, 148],
];
const tiltKeys = [
  [0, -20],
  [0.14, -19.6],
  [0.24, -15.7],
  [0.37, -11.5],
  [0.5, -8],
  [0.68, -3],
  [0.8, -0.55],
  [0.9, 0],
  [1, 0],
];
const hangKeys = [
  [0, 1],
  [0.19, 1],
  [0.26, 0.95],
  [0.43, 0.68],
  [0.58, 0.389],
  [0.74, 0.1],
  [0.86, 0],
  [1, 0],
];
function setFanPose(el, folds, u) {
  const a = silk.sample(spreadKeys, u);
  const tilt = silk.sample(tiltKeys, u);
  const hang = silk.sample(hangKeys, u);
  const fanNode = $(".fan", el);
  fanNode.style.setProperty("--hang", hang);
  fanNode.style.setProperty("--tassel", 1 - part(u, 0.29, 0.37));
  fanNode.style.setProperty("--light", 0.84 * (1 - part(u, 0.21, 0.5)));
  fanNode.style.setProperty("--guard", part(u, 0.49, 0.45));
  $(".medal", el).setAttribute("transform", "scale(" + (1 + 0.36 * hang) + ")");
  folds.forEach((leaf, i) => {
    const f = i / (folds.length - 1);
    const r = tilt + a * (f - 0.5) + Math.sin(f * Math.PI * 2) * Math.sin(u * Math.PI) * 1.05;
    leaf.setAttribute("transform", "rotate(" + r.toFixed(3) + ")");
  });
}
function fanTime(el) {
  const event = W.events[Number(el.id.slice(5))];
  return Math.max(0.25, M.fanSeconds * (event?.fanRate || 1));
}
function openFan(el) {
  const folds = all(".rib", el),
    duration = 1000 * fanTime(el);
  const top = performance.now(),
    token = (el.dataset.run = String(top));
  function step(now) {
    if (el.dataset.run !== token) return;
    const u = reduceMotion ? 1 : clamp((now - top) / duration);
    setFanPose(el, folds, u);
    if (u < 1) requestAnimationFrame(step);
    else el.classList.add("fan-open");
  }
  requestAnimationFrame(step);
}
// Small differences in trajectory are repeatable on replay and in the studio.
function sequence(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function shower() {
  const random = sequence(140430);
  if (reduceMotion) return;
  const book = $(".book");
  for (let i = 0; i < 38; i++) {
    const petal = document.createElement("i");
    petal.className = "burst";
    petal.style.setProperty("--size", 0.75 + random() * 1.4 + "cqw");
    book.append(petal);
    const x = (random() - 0.5) * 90,
      y = random() * 55;
    petal.animate(
      [
        { opacity: 0, transform: "translate(0,0)" },
        {
          offset: 0.28,
          opacity: 0.8,
          transform: `translate(${x * 0.76}cqw,${-y * 0.55}cqw) rotate(114deg)`,
        },
        { opacity: 0, transform: `translate(${x}cqw,${y + 29}cqw) rotate(430deg) rotateY(355deg)` },
      ],
      {
        duration: 2100 + random() * 1200,
        delay: random() * 360 + 2350,
        easing: "ease-out",
        fill: "both",
      },
    ).onfinish = () => petal.remove();
  }
}
const heart = $(".heart"),
  page = $(".calendarPage"),
  finalDay = dateObj(W.day).getDate();
let heartTimer, chosen, flight;
function coords(day) {
  const box = $('[data-day="' + day + '"]'),
    grid = $(".grid");
  if (!box) return { x: 0, y: 0 };
  return {
    x: box.offsetLeft + (box.offsetWidth - heart.clientWidth) / 2,
    y: box.offsetTop + (box.offsetHeight - heart.clientHeight) / 2 - 2,
  };
}
function moveHeart(from, to, duration = 0) {
  const a = coords(from),
    b = coords(to);
  const at = (p, s) => `translate(${p.x}px,${p.y}px) scale(${s})`;
  flight?.cancel();
  heart.style.transform = at(b, 1);
  if (reduceMotion || from === to || !duration) return;
  // A short arcing hop across the grid and a longer glide to the chosen date.
  const arc = to === finalDay ? 0.075 : 0.16;
  const poses = Array.from({ length: 13 }, (_, step) => {
    const f = step / 12,
      lift = Math.sin(f * Math.PI);
    return {
      transform: at(
        {
          x: a.x + (b.x - a.x) * f,
          y: a.y + (b.y - a.y) * f - lift * arc * heart.clientHeight,
        },
        1 + 0.065 * lift,
      ),
    };
  });
  flight = heart.animate(poses, { duration, easing: "cubic-bezier(.32,0,.68,1)" });
}
function startCalendar() {
  clearTimeout(heartTimer);
  flight?.cancel();
  page.classList.remove("landed");
  heart.classList.remove("visible");
  const path = reduceMotion
    ? []
    : M.calendarPath.filter((d) => d !== finalDay && $('[data-day="' + d + '"]'));
  path.push(finalDay);
  chosen = path.shift();
  moveHeart(chosen, chosen);
  function visit() {
    heart.classList.add("visible");
    if (!path.length) {
      page.classList.add("landed");
      return;
    }
    const day = path.shift();
    const duration = day === finalDay ? M.finalHeartStep : M.heartStep;
    moveHeart(chosen, day, duration);
    chosen = day;
    heartTimer = setTimeout(visit, duration);
  }
  heartTimer = setTimeout(visit, reduceMotion ? 0 : 450);
}
page.onclick = startCalendar;
window.addEventListener("resize", () => {
  if (chosen) moveHeart(chosen, chosen);
});
document.documentElement.style.setProperty("--lift", M.curtainSeconds + "s");

all(".info").forEach((info) =>
  Array.from(info.children).forEach((child, i) => child.style.setProperty("--i", i)),
);
const petalRandom = sequence(371);
$("#particles").innerHTML = range(
  M.particles,
  (i) =>
    `<span style="left:${petalRandom() * 98}%;--size:${1.35 + petalRandom() * 1.75}cqw;--alpha:${0.48 + petalRandom() * 0.42};--speed:${8.5 + 6.5 * petalRandom()}s;--phase:-${petalRandom() * 15}s;--drift:${petalRandom() * 36 - 18}cqw"><i></i></span>`,
);
// Observe a small trigger inside each tall section to avoid threshold problems on short screens.
const targets =
  "section:not(#hero),.book,.calendarPage,.event,figure,.rings,.hotel,.address,.decoration,form>h3,form>label,.choices,fieldset,.submit,footer";
const reveal = (entries) =>
  entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting || target.classList.contains("in")) return;
    target.classList.add("in");
    if (target === page) startCalendar();
    if (target.matches(".event")) openFan(target);
    if (target.matches(".book")) shower();
  });
const observer = new IntersectionObserver(reveal, { threshold: 0, rootMargin: "0px 0px -10% 0px" });
// Delay large interactive pieces until they are high enough to watch in full.
let focusObserver, photoObserver;
const timedSelector = ".book,.event,.calendarPage,figure,.rings,.hotel,.address,form>h3,footer";
function trigger(target) {
  if (target) reveal([{ isIntersecting: true, target }]);
}
function bindFocus() {
  focusObserver?.disconnect();
  photoObserver?.disconnect();
  if (tourID || document.body.classList.contains("opening")) return;
  focusObserver = new IntersectionObserver(reveal, {
    threshold: 0,
    rootMargin: "0px 0px -" + Math.round(innerHeight * 0.38) + "px 0px",
  });
  photoObserver = new IntersectionObserver(reveal, {
    rootMargin: "0px 0px -" + Math.round(innerHeight * 0.28) + "px 0px",
  });
  all(".event,.book,.calendarPage,.address").forEach((el) => focusObserver.observe(el));
  all("figure,.rings,.hotel,form>h3,footer").forEach((el) => photoObserver.observe(el));
}
window.addEventListener("resize", bindFocus);
function resetScenes() {
  observer.disconnect();
  all(".burst").forEach((p) => p.remove());
  clearTimeout(heartTimer);
  flight?.cancel();
  chosen = null;
  heart.classList.remove("visible");
  page.classList.remove("landed");
  all(targets).forEach((el) => {
    el.classList.remove("in", "fan-open");
    el.dataset.run = "";
    if (el.matches(".event")) {
      el.style.setProperty("--fanTime", fanTime(el) + "s");
      setFanPose(el, all(".rib", el), 0);
    }
    if (!el.matches(timedSelector)) observer.observe(el);
  });
  bindFocus();
}
// Camera stops mirror the supplied 86 s walkthrough. Touch, keyboard or wheel takes over.
let tourID = 0;
function stopTour() {
  cancelAnimationFrame(tourID);
  const active = !!tourID;
  tourID = 0;
  if (active) bindFocus();
}
function playTour() {
  focusObserver?.disconnect();
  photoObserver?.disconnect();
  // The pre-play hold is off the tour clock. Scroll only after the lettering settles.
  let t = 9.08,
    previous = null;
  let cue = 0,
    route,
    sizeKey = "";
  function scroll(now) {
    t += elapsedStep(now, previous);
    previous = now;
    while (cue < revealTimes.length && t >= revealTimes[cue][0]) trigger($(revealTimes[cue++][1]));
    if (t >= travel[1][0]) {
      const key = [innerWidth, innerHeight, document.documentElement.scrollHeight].join("/");
      if (sizeKey !== key) {
        route = routeForScreen();
        sizeKey = key;
      }
      window.scrollTo(0, positionForDistance(route, silk.sample(travel, t)));
    }
    if (t < travel[travel.length - 1][0]) tourID = requestAnimationFrame(scroll);
    else stopTour();
  }
  tourID = requestAnimationFrame(scroll);
}
["wheel", "pointerdown", "keydown", "touchstart"].forEach((name) =>
  window.addEventListener(name, stopTour, { passive: true }),
);

function fadeInvitationButtons() {
  const t = clamp(1 - scrollY / (innerHeight * 0.19));
  hero.style.setProperty("--hint", t);
  hero.classList.toggle("scrolled", t < 0.08);
  if (!reduceMotion && !document.body.classList.contains("opening")) {
    const shift = Math.min(1, scrollY / Math.max(1, innerHeight));
    hero.style.setProperty("--parallax", shift.toFixed(4));
  }
}
window.addEventListener("scroll", fadeInvitationButtons, { passive: true });
