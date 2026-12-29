(() => {
  const { clamp, ease, progress, lerp, blend, trace, createCamelRide } = window.CamelRide;
  const { createTransitions } = window.Transitions;

  const $ = (s) => document.querySelector(s);
  const stage = $("main");
  const nav = $("nav");
  const song = $("audio");
  const flakes = $("#flakes");
  const reduced = false;

  const config = window.INVITATION_CONFIG;
  const W = config.Wedding;
  const D = config.Design;
  const R = config.Reply;
  const A = config.Artwork;
  const E = config.Events;

  const esc = (v) =>
    String(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");

  const back = $("#sky1");
  const front = $("#sky2");
  const names = `${W.groom} & ${W.bride}`;
  document.title = `${names} · ${W.city}`;
  stage.setAttribute("aria-label", document.title);
  song.src = A.music;

  for (const k of ["ink", "script", "gold", "night", "typeScale", "camelSize"]) {
    stage.style.setProperty("--" + k, D[k]);
  }

  const scenes = E.map((ev) => [ev.seconds, ev.art, ev.title]);
  const set = (q, t) => ($(q).textContent = t);

  set("nav h2", W.menu);
  set("#hint", W.start);
  set("form h2", E[18].title);
  $("footer h1").innerHTML = `${esc(W.groom)} <span>&amp;</span> ${esc(W.bride)}`;
  set("footer em", R.footer);
  set("footer h2", R.love);
  set("label[for=guest]", R.name);
  set("label[for=wish]", R.wish);
  set("#qtyLabel", R.quantity);
  $("#guest").placeholder = R.placeholder;
  $("#wish").placeholder = R.message;
  set("#yes", R.yes);
  set("#no", R.no);
  set("#receipt h2", R.reply);
  set("#share", R.share);
  set("#edit", R.edit);
  set("#receipt small", W.whatsapp ? "" : R.instructions);

  const rule =
    '<svg class="rule" viewBox="0 0 200 14"><path d="M5 7h69q10-10 17-4c7 8-10 14-8 4q1-4 5-1M195 7h-69q-10-10-17-4c-7 8 10 14 8 4q-1-4-5-1M95 7l5-5 5 5-5 5ZM2 7l3-2 3 2-3 2ZM192 7l3-2 3 2-3 2Z"/></svg>';
  const pin =
    '<svg viewBox="0 0 24 24"><path d="M12 22S4 14 4 9a8 8 0 1116 0c0 5-8 13-8 13Z"/><circle cx="12" cy="9" r="3"/></svg>';

  function formatDate(v) {
    const d = new Date(v + "T12:00:00");
    const n = d.getDate();
    const suffix = n > 10 && n < 14 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th";
    return `<div class="date">${d.toLocaleString("en-US", { month: "short" })} <strong>${n}<sup>${suffix}</sup></strong> ${d.getFullYear()}</div>`;
  }

  $("#sign").innerHTML = rule + formatDate(W.date);

  const bg = (k) => `url("${new URL(A[k], location.href).href}")`;
  const dark = (i) => [7, 10, 12, 13, 17, 18].includes(i);

  const nodes = scenes.map(([, key, title], i) => {
    const item = document.createElement("button");
    item.textContent = title;
    item.onclick = () => jump(i);
    nav.append(item);

    const sec = i === 18 ? $("#answer") : document.createElement("section");
    sec.classList.toggle("dark", dark(i));
    sec.setAttribute("aria-label", title);

    if (i !== 18) {
      let copy = "";
      const event = E[i];
      const x = esc;

      if (!i) {
        sec.id = "ride";
        copy = `<img id="camel" src="${x(A.camel)}" alt="">
          <article>
            <p class="caps">${x(W.familyIntro)}</p>
            <h1>${x(W.groom)}</h1>
            <i>${x(W.son)}</i>
            <p class="caps">${x(W.groomParents)}</p>
            <h1>${x(W.bride)}</h1>
            <i>${x(W.daughter)}</i>
            <p class="caps">${x(W.brideParents)}</p>
            ${rule}
            <em>${x(W.blessing)}</em>
          </article>
          <article class="city">
            <p class="caps">${x(W.journey)}</p>
            <h2 class="${/^[JGSMPNTBVR& abcdefhiklmnoprsty]+$/.test(W.city) ? "hand" : ""}">${x(W.city)}</h2>
            ${rule + formatDate(W.date)}
          </article>
          <article id="cover">
            <svg viewBox="0 0 80 84" aria-hidden="true">
              <g stroke-width="4" stroke-linecap="round">
                <path d="M39 3v7m-9 4h18M25 21h30M22 29q16-6 32 0M32 33c-8 19 22 17 12 34-4 6-16-1-8-4M24 36C2 23 0 41 17 51m38-15c22-13 24 5 7 15M18 56C1 79 48 86 63 68c9-12-8-19-13-7M44 35l-1 6 5 3 3-6"/>
              </g>
            </svg>
            <p class="caps">${x(W.headline)}</p>
            <div class="pair"><h1>${x(W.groom)}</h1><span>&amp;</span><h1>${x(W.bride)}</h1></div>
            ${formatDate(W.date)}
          </article>`;
      }

      const hand = /^[JGSMPNTBVR& abcdefhiklmnoprsty]+$/.test(title) && i < 13;
      const heading = `<h2 class="${hand ? "hand " : ""}${title.length > 12 ? "long" : ""}">${x(title)}</h2>`;

      if (event.date) {
        const weekday = new Date(event.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "long" });
        const href = /^https?:\/\//i.test(event.mapLink)
          ? event.mapLink
          : "https://maps.google.com/?q=" + encodeURIComponent([event.venue, event.street, W.city].join(", "));
        copy = `<article>${heading + formatDate(event.date)}<p class="caps">${weekday}, ${x(event.time)}</p>${rule}<b>${x(event.venue)}</b><p class="caps">${x(event.street)}, ${x(W.city)}</p><em>${x(event.note)}</em><a target="_blank" rel="noopener" href="${x(href)}">${pin + x(W.directions)}</a></article>`;
      }

      if (i === 7) copy = `<article>${heading + rule}<em>${x(event.note)}</em></article>`;
      if (i === 13 || i === 17) copy = `<article class="last">${heading}${i === 17 ? rule + '<div id="clock"></div>' : ""}</article>`;

      sec.innerHTML = `<div class="art"></div>${copy ? '<div class="wash"></div>' : ""}${copy}`;
      $("#story").append(sec);
    }

    const art = sec.querySelector(".art");
    art.style.backgroundImage = bg(key);
    return { sec, art, item, copy: sec.querySelector("article") };
  });

  // Preload all scene and transition assets
  [
    ...new Set(
      scenes
        .map((s) => s[1])
        .concat(["fabric0", "fabric1", "fort1", "city", "sandWash", "courtyard", "caravan", "facade", "photos3", "photos4"])
    )
  ].forEach((k) => {
    const im = new Image();
    im.src = A[k];
  });

  for (let i = 0; i < D.petals; i++) {
    const a = document.createElement("i");
    a.style.cssText = `--x:${(i * 61.807) % 100}%;--y:${(i * 39.9) % 95}%;--d:${4 + ((i * 2.5) % 7)}s;--l:-${(i * 4.673) % 11}s`;
    flakes.append(a);
  }

  function layer(parent, cls, key) {
    const el = document.createElement("div");
    el.className = cls;
    if (key) el.style.backgroundImage = bg(key);
    parent.append(el);
    return el;
  }

  function tick() {
    const t = Math.max(0, Math.floor((Date.parse(`${W.date}T${W.countdownTime}:00+05:30`) - Date.now()) / 1000));
    $("#clock").innerHTML = [Math.floor(t / 86400), Math.floor(t / 3600) % 24, Math.floor(t / 60) % 60, t % 60]
      .map((v, i) => `<div>${String(v).padStart(2, "0")}<small>${esc([R.days, R.hours, R.minutes, R.seconds][i])}</small></div>`)
      .join("");
  }
  tick();
  setInterval(tick, 1000);

  const weights = E.map((s) => s.seconds);
  const total = weights.at(-1);
  const stops = [0, weights[1] * 0.36, weights[1] * 0.74, ...weights.slice(1)];

  function fit() {
    for (const h of stage.querySelectorAll("article h2,article h1,footer h1")) {
      h.style.transform = "";
      if (!h.clientWidth) continue;
      if (h.classList.contains("hand")) {
        const span = document.createElement("span");
        span.textContent = h.textContent;
        span.style.cssText = "white-space:nowrap;position:absolute;visibility:hidden;width:max-content";
        h.append(span);
        const width = span.offsetWidth;
        span.remove();

        const w = stage.clientWidth;
        const ideal = {
          Jaisalmer: 0.743,
          "Ganesh Sthapana": 0.87,
          Pithi: 0.285,
          Mehndi: 0.467,
          Mahira: 0.456,
          Mehfil: 0.435,
          "Ghoomar by the fire": 0.886,
          "Nikasi & Baraat": 0.91,
          "Toran & Varmala": 0.876,
          Phere: 0.334,
          Vidai: 0.315,
          Reception: 0.565
        }[h.textContent];
        const sx = ideal ? (Math.min(0.918, ideal * D.typeScale) * w) / width : Math.min(1, (0.886 * w) / width);
        h.style.transform = `${h.textContent === "Jaisalmer" ? "translateX(1.1cqw)" : "translateX(-.76cqw)"} scaleX(${sx})`;
        continue;
      }
      if (h.scrollWidth > h.clientWidth + 1) {
        h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * h.clientWidth) / h.scrollWidth * 0.97 + "px";
      }
    }
  }
  if (document.fonts) document.fonts.ready.then(fit);

  let pos = 0;
  let current = -1;
  let playing = false;
  let raf = 0;
  let last = 0;
  let destination = null;
  let span = 1;

  const visible = new Set();
  const scale = (el, x) => (el.style.transform = `scale(${x})`);

  function openScene(i, z, opacity = 1) {
    const { sec } = nodes[i];
    visible.add(sec);
    if (!sec.classList.contains("active")) sec.classList.add("active");
    sec.style.zIndex = z;
    sec.style.opacity = opacity;
    sec.style.transform = "none";
    sec.style.clipPath = "none";
    sec.style.pointerEvents = i === current ? "auto" : "none";
    sec.inert = i !== current || !nav.hidden;
  }

  const camel = $("#camel");
  const ride = $("#ride");
  const cityText = $(".city");
  const cover = $("#cover");
  const firstText = nodes[0].copy;
  const road = nodes[0].art;
  const hint = $("#hint");
  const rail = $("#rail");

  const { travel, gateway } = createCamelRide({
    D,
    E,
    A,
    nodes,
    ride,
    camel,
    cityText,
    cover,
    firstText,
    road,
    reduced,
    layer,
    openScene,
    getPos: () => pos,
    getRaf: () => raf,
    paintFn: (q) => paint(q)
  });

  const center = [
    0, 0, 5.34, 7.921, 10.415, 12.835, 14.936, 16.956, 19.866, 22.131,
    24.648, 27.283, 29.207, 31.635, 33.267, 34.116, 35.69, 37.403, 39.505
  ];
  const originalTimes = [
    0, 4.76, 6.5, 9.5, 11.75, 14, 16.4, 18.6, 21.6, 23.5,
    25.5, 28.5, 30.65, 32.5, 33.76, 34.85, 37.02, 39.3, 40.06
  ];
  const halfSpan = [
    0, 0, 0.552, 0.355, 0.235, 0.654, 0.324, 0.222, 0.939, 0.423,
    0.248, 0.201, 0.67, 0.446, 0.437, 0.55, 1.03, 0.36, 0.173
  ];

  function sectionPhase(i, p) {
    const j = i + 1;
    const len = originalTimes[j] - originalTimes[i];
    const time = p * len + originalTimes[i];
    const width = i === 0 ? 1 : Math.min(center[j] - originalTimes[i], originalTimes[j] - center[j], halfSpan[j]);
    const low = center[j] - width;
    const high = center[j] + width;
    let f = i === 0 ? blend(time, 4.16, 4.56) : clamp((time - low) / (high - low));

    if (j === 2) f = trace([[4.788, 0], [4.95, 0.171], [5, 0.259], [5.172, 0.288], [5.217, 0.323], [5.3, 0.459], [5.344, 0.502], [5.393, 0.556], [5.5, 0.724], [5.633, 0.974], [5.73, 1]], time);
    if (j === 3) f = trace([[7.65, 0], [7.725, 0.126], [7.788, 0.283], [7.865, 0.389], [8, 0.595], [8.055, 0.682], [8.135, 0.827], [8.246, 0.947], [8.3, 1]], time);
    if (j === 4) f = trace([[10.18, 0], [10.257, 0.166], [10.3, 0.303], [10.332, 0.36], [10.399, 0.499], [10.467, 0.573], [10.507, 0.606], [10.537, 0.689], [10.61, 0.966], [10.65, 1]], time);
    if (j === 5) f = trace([[12.2, 0], [12.264, 0.083], [12.307, 0.161], [12.35, 0.237], [12.48, 0.399], [12.85, 0.578], [13.24, 0.699], [13.41, 0.802], [13.48, 0.939], [13.55, 1]], time);
    if (j === 6) f = trace([[14.61, 0], [14.733, 0.163], [14.784, 0.277], [14.87, 0.4], [15, 0.597], [15.05, 0.683], [15.127, 0.83], [15.22, 0.959], [15.29, 1]], time);
    if (j === 7) f = trace([[16.75, 0], [16.82, 0.131], [16.91, 0.377], [16.966, 0.536], [17.035, 0.615], [17.099, 0.807], [17.206, 1]], time);
    if (j === 8) f = trace([[19.203, 0], [19.303, 0.063], [19.36, 0.192], [19.416, 0.246], [19.57, 0.43], [20.09, 0.634], [20.311, 0.745], [20.368, 0.91], [20.5, 1]], time);
    if (j === 9) f = trace([[21.74, 0], [21.827, 0.145], [21.89, 0.275], [21.95, 0.405], [22, 0.495], [22.094, 0.56], [22.2, 0.624], [22.325, 0.692], [22.43, 0.79], [22.55, 1]], time);
    if (j === 10) f = trace([[24.453, 0], [24.527, 0.21], [24.577, 0.426], [24.67, 0.564], [24.758, 0.752], [24.866, 1]], time);
    if (j === 11) f = trace([[27.072, 0], [27.157, 0.115], [27.248, 0.208], [27.322, 0.27], [27.405, 0.49], [27.534, 0.765], [27.642, 1]], time);
    if (j === 12) f = trace([[28.69, 0], [28.84, 0.167], [28.955, 0.355], [29.17, 0.506], [29.373, 0.611], [29.565, 0.776], [29.73, 1]], time);
    if (j === 13) f = trace([[31.28, 0], [31.412, 0.167], [31.5, 0.278], [31.591, 0.463], [31.698, 0.51], [31.799, 0.585], [31.924, 0.695], [32, 0.844], [32.148, 1]], time);

    return { time, f, low, high };
  }

  function compose(i, time, f, incoming) {
    const { art, copy } = nodes[i];
    const u = time - originalTimes[i];
    let zoom = 1.038 + 0.018 * u;

    if (i === 13) zoom = 1.011 + 0.046 * progress(time, 31.84, 32.754) + 0.117 * progress(time, 32.815, 33.46);
    if (i === 3 || i === 4 || i === 7 || i === 9) zoom = 1.004 + 0.028 * progress(u, -1.22, 1.14);
    if (i === 10) zoom = 1.001 + 0.236 * progress(time, 24.98, 26.78);
    if (i === 17) zoom = 1.24 - 0.24 * progress(u, -2.65, 0.11);
    if (i === 18) zoom = 1;
    if (i >= 14 && i <= 16) zoom = 1.069 + 0.03 * u;

    art.style.transformOrigin = i === 13 ? "50% 63%" : i === 10 ? "50% 76%" : "50% 65%";
    scale(art, (reduced ? 1 : Math.max(1.002, zoom)) * Math.max(1, E[i].zoom));

    if (copy) {
      const entry = [0, 0, 5.925, 8.542, 10.813, 13.659, 15.325, 17.412, 20.651, 22.917, 25.14, 27.297, 29.65, 32.337, 0, 0, 0, 38.48];
      const exit = [0, 0, 6.926, 9.587, 11.89, 14.32, 16.1, 18.71, 21.502, 24.21, 26.389, 28.425, 30.91, 32.758, 0, 0, 0, 39.97];
      const intro = blend(time, entry[i], i === 13 ? 32.506 : Math.min(originalTimes[i], entry[i] + (i === 11 ? 0.275 : 0.38)));
      const outro = blend(time, exit[i], exit[i] + (i === 17 ? 1.04 : i === 13 ? 0.409 : 0.3));
      const alpha = intro * (1 - outro);
      copy.style.opacity = alpha;
      copy.style.transform = `translateY(${reduced ? 0 : (incoming ? 10 : -10) * (1 - alpha) - u * 2.6}%)`;
    }
  }

  const continuous = E[18].transition === "rise" && !reduced;
  const finalSky = nodes[17].sec;
  const answer = nodes[18].sec;
  const replyForm = $("form");
  const guest = $("#guest");

  const controlPos = lerp(weights[17], total, (39.78 - 39.3) / 0.76);
  const focusPos = lerp(weights[17], total, (39.844 - 39.3) / 0.76);

  finalSky.classList.toggle("finalSky", continuous);
  answer.classList.toggle("floatReply", continuous);
  if (continuous) {
    finalSky.style.setProperty("--nightSky", bg("fort0"));
    finalSky.style.setProperty("--lowSand", bg("sand0"));
    stops.splice(stops.length - 1, 0, controlPos);
  }

  const { portals, textile, mosaic, dune, jewel, crossing, gallery, fireflies, nightPan } = createTransitions({
    D,
    E,
    A,
    nodes,
    stage,
    reduced,
    layer,
    bg,
    openScene,
    gateway,
    weights,
    total,
    continuous,
    setPos: (q) => setPos(q),
    replyForm,
    finalSky
  });

  $("#ornament").innerHTML = rule;
  $("#nameError").textContent = R.missingName || "Please write your name first";

  guest.addEventListener("invalid", (ev) => {
    ev.preventDefault();
    stop();
    if (continuous) {
      const r = guest.getBoundingClientRect();
      const sr = stage.getBoundingClientRect();
      if (r.top < sr.top + 8 || r.bottom > sr.bottom - 40) setPos(focusPos);
    }
    $("#nameError").hidden = false;
    guest.setAttribute("aria-invalid", "true");
    guest.focus({ preventScroll: true });
  });

  guest.addEventListener("input", () => {
    if (guest.value.trim()) {
      $("#nameError").hidden = true;
      guest.removeAttribute("aria-invalid");
    }
  });

  replyForm.addEventListener("focusin", (e) => {
    if (!continuous || !e.target.matches("input,textarea")) return;
    if (pos > focusPos + 0.06 || pos < controlPos - 0.07) setPos(focusPos);
  });

  function paint(q) {
    pos = Math.max(0, Math.min(total, q));
    const i = Math.min(17, weights.findLastIndex((t) => t <= pos));
    const p = clamp((pos - weights[i]) / (weights[i + 1] - weights[i]));
    const { f, time } = sectionPhase(i, p);
    const chosen = i === 0 ? (time < 4.36 ? 0 : 1) : i + (f >= 0.5 ? 1 : 0);
    const changed = chosen !== current;

    if (changed) {
      if (current >= 0) nodes[current].item.removeAttribute("aria-current");
      current = chosen;
      nodes[current].item.setAttribute("aria-current", "true");
      flakes.className = current === 13 ? "lamp" : dark(current) ? "star" : "";
      flakes.hidden = ![2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 17].includes(current) || reduced;
    }

    const strength = i === 0 ? blend(time, 4.05, 4.66) : blend(f, 0.04, 0.96);
    if (back.dataset.scene !== String(i)) {
      back.dataset.scene = i;
      back.style.backgroundImage = bg(scenes[i][1]);
      front.style.backgroundImage = bg(scenes[i + 1][1]);
    }
    front.style.opacity = strength;

    flakes.style.opacity =
      current === 13
        ? 0.19
        : continuous && i === 17
        ? 1 - progress(time, 39.3, 39.68)
        : 1 - progress(f, 0.05, 0.46) * (1 - progress(f, 0.54, 0.95));

    visible.clear();
    hint.style.opacity = 1 - blend(time, 0.06, 0.4);
    hint.hidden = time > 0.41;

    const tools = $("#tools");
    const activeScene = E[i + 1].transition === "mirror" && f < 0.918 ? i : current;
    tools.classList.toggle("night", dark(activeScene) || (activeScene >= 14 && activeScene <= 16));
    tools.style.opacity = playing ? 1 : blend(time, 0.91, 1.204);
    tools.hidden = time < 0.81 && !playing;

    portals.hidden = textile.hidden = mosaic.hidden = dune.hidden = jewel.hidden = true;
    gallery(time);
    fireflies(time);

    stage.style.setProperty("--elapsed", time * 1.25 + "s");
    stage.style.setProperty("--fire", 0.57 + 0.3 * Math.sin(time * 12));
    stage.style.setProperty("--drift", Math.sin(time * 3) * 8 + "%");

    if (!i) travel(time);
    else {
      if (i > 1) compose(i, time, f, false);
      compose(i + 1, time, f, true);
      if (continuous && i === 17) openScene(17, 0, 1);
      else crossing(i, f, time);
      if (continuous && i >= 16) nightPan(time);
    }

    for (const { sec } of nodes) {
      if (!visible.has(sec) && sec.classList.contains("active")) sec.classList.remove("active");
    }
    if (changed && document.fonts) fit();
    if (window !== parent && typeof parent.postMessage === "function") parent.postMessage({ previewTime: pos }, "*");
    showPlay();
  }

  function showPlay() {
    const mode = playing ? "Pause" : pos > total - 0.04 ? "Replay" : "Play";
    const btn = $("#play");
    if (btn.dataset.mode === mode) return;
    btn.dataset.mode = mode;
    btn.setAttribute("aria-label", mode);
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" style="fill:currentColor">' +
      (playing
        ? '<path d="M6 4h3v16H6zM15 4h3v16h-3z"/>'
        : mode === "Replay"
        ? '<path fill="none" d="M3 5v6h6M3 11a9 9 0 119 10"/>'
        : '<path d="M6 4l13 8-13 8Z"/>') +
      "</svg>";
  }

  let speed = 0;
  let gliding = false;
  let rideSpan = 0;
  let endSpan = 0;
  const endStep = continuous ? lerp(weights[16], weights[17], 0.77) : weights[17];

  function resize() {
    const height = Math.max(310, stage.offsetHeight);
    const unit = height * Math.max(0.2, D.scrollLength);
    const a = weights[1] * 0.93;
    const b = (endStep - weights[1]) * 0.63;
    const c = (total - endStep) * (continuous ? 2.32 : 0.63);
    const route = a + b + c;
    rail.style.height = Math.ceil(unit * route + innerHeight) + "px";
    span = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    rideSpan = (span * a) / route;
    endSpan = (span * (a + b)) / route;
  }

  function fromScroll(y) {
    if (y <= rideSpan) return weights[1] * clamp(y / rideSpan);
    if (y < endSpan) return lerp(weights[1], endStep, clamp((y - rideSpan) / (endSpan - rideSpan)));
    return lerp(endStep, total, clamp((y - endSpan) / (span - endSpan)));
  }

  function scrollAt(q) {
    if (q <= weights[1]) return (rideSpan * q) / weights[1];
    if (q <= endStep) return lerp(rideSpan, endSpan, (q - weights[1]) / (endStep - weights[1]));
    return lerp(endSpan, span, (q - endStep) / (total - endStep));
  }

  function setPos(q) {
    gliding = false;
    speed = 0;
    scrollTo(0, Math.round(scrollAt(q)));
    paint(q);
  }

  function stop() {
    playing = false;
    destination = null;
    showPlay();
  }

  function follow(dt) {
    const target = fromScroll(scrollY);
    const gap = target - pos;
    if (reduced || Math.abs(gap) < 0.00045) {
      speed = 0;
      gliding = false;
      paint(target);
      return;
    }

    let x = pos;
    let remain = Math.max(0.001, Math.min(0.064, dt * 0.001));
    if (speed * gap < 0) speed = 0;

    while (remain > 0) {
      const h = Math.min(0.008, remain);
      const e = target - x;
      const k = blend(x, weights[1] - 0.6, weights[1] + 0.5);
      const tau = lerp(lerp(0.084, 0.066, k), 0.048, progress(x, endStep, endStep + 0.3)) * Math.max(0.3, D.smoothing);
      const v = speed - e / tau;
      const decay = Math.exp(-h / tau);
      const fast = lerp(1.42, 1.81, k) + 0.72 * Math.abs(e) + 3.6 * Math.max(0, Math.abs(e) - 1.45);
      const id = Math.min(17, weights.findLastIndex((w) => w <= x));
      let limit = fast;
      if (id > 0 && id <= 12 && !reduced) {
        const u = sectionPhase(id, (x - weights[id]) / (weights[id + 1] - weights[id])).f;
        const threshold = (halfSpan[id + 1] * 4.26 * (weights[id + 1] - weights[id])) / (originalTimes[id + 1] - originalTimes[id]);
        const seam = blend(u, 0, 0.18) * (1 - blend(u, 0.8, 1));
        limit = lerp(fast, Math.min(fast, threshold + Math.min(3.8, Math.abs(e) * 0.22)), seam);
      }
      speed = Math.sign(e) * Math.min(limit, Math.abs((speed - (v * h) / tau) * decay));
      x += Math.sign(e) * Math.min(Math.abs(e), limit * h, Math.abs(e + (-e + v * h) * decay));
      remain -= h;
    }

    paint(x);
    gliding = true;
  }

  function frame(now) {
    raf = 0;
    const d = Math.max(0, Math.min(64, now - last));
    last = now;
    if (playing) {
      const x = Math.min(total, pos + (d * D.playSpeed) / 1000);
      setPos(x);
      if (x === total) stop();
    } else if (destination) {
      const { from, to, duration } = destination;
      destination.elapsed += d;
      const t = clamp(destination.elapsed / duration);
      setPos(lerp(from, to, destination.linear ? t : ease(t)));
      if (t === 1) destination = null;
    } else {
      follow(d);
    }
    if (playing || destination || gliding) request();
  }

  function request() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function go(q) {
    stop();
    if (reduced) {
      setPos(q);
      return;
    }
    last = performance.now();
    destination = {
      from: pos,
      to: q,
      elapsed: 0,
      duration: Math.min(1950, 350 + Math.abs(q - pos) * (pos < weights[1] ? 870 : 480))
    };
    request();
  }

  function closeMenu() {
    nav.hidden = true;
    $("#story").inert = false;
    $("#answer").inert = false;
    document.documentElement.style.overflow = "";
    paint(pos);
  }

  function jump(i) {
    const fromMenu = !nav.hidden;
    closeMenu();
    stop();
    setPos(continuous && i === 18 ? controlPos : weights[i]);
    if (fromMenu && stage.animate && !reduced) {
      stage.animate([{ opacity: 0.62 }, { opacity: 1 }], { duration: 270, easing: "ease-out" });
    }
    if (fromMenu) (i ? $("#menu") : hint).focus({ preventScroll: true });
  }

  function step(dir) {
    go(dir > 0 ? stops.find((x) => x > pos + 0.03) ?? total : stops.findLast((x) => x < pos - 0.03) ?? 0);
  }

  history.scrollRestoration = "manual";
  resize();
  setPos(0);

  addEventListener(
    "scroll",
    () => {
      if (!playing && !destination && nav.hidden) {
        if (!raf) last = performance.now() - 12;
        request();
      }
    },
    { passive: true }
  );

  let oldWidth = stage.offsetWidth;
  let oldHeight = stage.offsetHeight;
  let oldInnerHeight = innerHeight;
  addEventListener("resize", () => {
    const widthChanged = oldWidth !== stage.offsetWidth;
    const heightChanged = oldHeight !== stage.offsetHeight || oldInnerHeight !== innerHeight;
    if (!widthChanged && !heightChanged) return;
    oldWidth = stage.offsetWidth;
    oldHeight = stage.offsetHeight;
    oldInnerHeight = innerHeight;
    if (!widthChanged && document.activeElement?.matches("input, textarea")) return;
    resize();
    if (widthChanged || (!gliding && !playing && !destination)) {
      setPos(pos);
    } else {
      request();
    }
  });

  for (const type of ["wheel", "touchstart", "pointerdown"]) {
    addEventListener(
      type,
      (e) => {
        if ((type === "wheel" || !e.target.closest("#tools")) && nav.hidden) {
          stop();
          if (type === "touchstart" && gliding) {
            gliding = false;
            setPos(pos);
          }
        }
      },
      { passive: true }
    );
  }

  $("#play").onclick = () => {
    if (playing) {
      stop();
      return;
    }
    destination = null;
    if (pos > total - 0.04) setPos(0);
    playing = true;
    last = performance.now();
    request();
  };

  hint.onclick = () => {
    song.play().catch(() => {});
    go(Math.min(1.72, weights[1] * 0.38));
  };

  $("#menu").onclick = () => {
    stop();
    nav.hidden = false;
    $("#story").inert = $("#answer").inert = true;
    $("#close").focus({ preventScroll: true });
  };

  $("#close").onclick = () => {
    closeMenu();
    $("#menu").focus({ preventScroll: true });
  };

  document.onkeydown = (e) => {
    if (!nav.hidden) {
      if (e.key === "Escape") $("#close").click();
      return;
    }
    if (e.target.matches("textarea,input")) return;
    stop();
    if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    }
  };

  $("#sound").onclick = () => {
    if (song.paused) song.play().catch(() => {});
    else song.pause();
  };

  song.onplay = song.onpause = () => {
    $("#mute").style.display = song.paused ? "" : "none";
    $("#sound").setAttribute("aria-label", song.paused ? "Play music" : "Mute music");
  };

  let n = 2;
  let msg = "";

  $("#qty").onclick = (e) => {
    if (e.target.tagName === "BUTTON") {
      $("output").value = n = Math.max(1, Math.min(25, n + (e.target.innerText === "+" ? 1 : -1)));
    }
  };

  $("form").onsubmit = (e) => {
    e.preventDefault();
    if (continuous) setPos(controlPos);
    msg = `Dear ${names},\n${$("#guest").value.trim()} here. ${e.submitter?.id === "no" ? R.no : `${R.yes} · ${n}`}\n${$("#wish").value.trim()}`;
    $("#receipt p").textContent = msg;
    $("form").hidden = true;
    $("form").style.display = "none";
    $("#receipt").hidden = false;
  };

  $("#edit").onclick = () => {
    if (continuous) setPos(controlPos);
    $("#receipt").hidden = true;
    $("form").hidden = false;
    $("form").style.display = "flex";
  };

  $("#share").onclick = () =>
    window.open(`https://wa.me/${W.whatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");

  document.addEventListener("visibilitychange", () => {
    last = performance.now();
  });

  window.addEventListener("message", (e) => {
    if (e.source !== parent || window === parent || !Number.isInteger(e.data?.scene) || !nodes[e.data.scene]) return;
    const { scene, motion, position, play } = e.data;
    if (Number.isFinite(e.data.seek)) {
      stop();
      if (!nav.hidden) closeMenu();
      setPos(Math.max(0, Math.min(total, e.data.seek)));
      return;
    }
    if (Number.isFinite(e.data.still)) {
      const t = e.data.still;
      const i = originalTimes.findLastIndex((x) => x <= t);
      if (i >= 0 && i < 18) {
        closeMenu();
        stop();
        setPos(lerp(weights[i], weights[i + 1], (t - originalTimes[i]) / (originalTimes[i + 1] - originalTimes[i])));
        return;
      }
    }
    if (!motion) {
      jump(scene);
      return;
    }
    const start = weights[Math.max(0, scene - 1)];
    const end = weights[scene || 1];
    closeMenu();
    stop();
    if (play) {
      setPos(start);
      if (reduced) {
        setPos(end);
        return;
      }
      last = performance.now();
      destination = {
        from: start,
        to: end,
        elapsed: 0,
        duration: Math.max(250, (1000 * (end - start)) / D.playSpeed),
        linear: true
      };
      request();
    } else if (Number.isFinite(position)) {
      setPos(lerp(start, end, clamp(position)));
    }
  });
})();
