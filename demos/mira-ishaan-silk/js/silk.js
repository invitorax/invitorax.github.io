// Local animated artwork. One design unit is 1/576 of the invitation width.
// The matte coordinates below are based on a square, transparent satin bow.
const silk = (() => {
  const anchor = document.querySelector("#pull");
  const canvas = document.querySelector("#satin"),
    veil = document.querySelector("#curtain");
  const bow = new Image(),
    lace = new Image();
  bow.src = A.bow;
  lace.src = A.lace;
  const ready = Promise.all([bow, lace].map((asset) => asset.decode().catch(() => {})));
  const sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI;
  let prepared = false,
    width = 0,
    height = 0,
    loops,
    tails,
    knot,
    hem,
    satin,
    ivory,
    drop;
  let g, v, bowScale, clothScale;
  function surface(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }
  function gradient(ctx, x1, y1, x2, y2, stops) {
    const gr = ctx.createLinearGradient(x1, y1, x2, y2);
    for (const [p, c] of stops) gr.addColorStop(p, c);
    return gr;
  }
  function pearl(metal = false) {
    const c = surface(48, 48),
      p = c.getContext("2d");
    const grad = p.createRadialGradient(17, 12, 1, 24, 21, 21);
    const colors = metal
      ? ["#fffdf2", "#ffdf85", "#ad6a26", "#683514"]
      : ["#fff", "#fff9ea", "#dfbc95", "#936441"];
    colors.forEach((col, i) => grad.addColorStop([0, 0.4, 0.79, 1][i], col));
    p.shadowColor = "#602b2585";
    p.shadowBlur = 4;
    p.shadowOffsetY = 4;
    p.fillStyle = grad;
    p.beginPath();
    p.arc(24, 22, 19, 0, 2 * PI);
    p.fill();
    return c;
  }
  function bead(ctx, x, y, r, type = ivory) {
    ctx.drawImage(type, x - r * 1.25, y - r * 1.16, r * 2.5, r * 2.5);
  }
  function makeJewel() {
    const c = surface(180, 450),
      p = c.getContext("2d");
    p.scale(3, 3);
    p.translate(30, 0);
    p.fillStyle = gradient(p, -26, 0, 24, 0, [
      [0, "#684022"],
      [0.31, "#dcac61"],
      [0.49, "#ffeab2"],
      [0.7, "#a97232"],
      [1, "#633920"],
    ]);
    p.beginPath();
    p.moveTo(-23, 56);
    p.quadraticCurveTo(-22, 31, 0, 19);
    p.quadraticCurveTo(22, 31, 23, 56);
    p.quadraticCurveTo(0, 61, -23, 56);
    p.fill();
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 7 + j * 2; i++) {
        const x = (i - 3 - j) * (2.8 + j * 0.09);
        bead(p, x, 28 + j * 6 + Math.abs(x) * 0.28, 1.65, satin);
      }
    p.fillStyle = "#721444";
    p.strokeStyle = "#ffdb96";
    p.lineWidth = 1.3;
    p.beginPath();
    p.moveTo(0, 27);
    p.bezierCurveTo(-18, 51, 18, 51, 0, 27);
    p.fill();
    p.stroke();
    bead(p, -1.8, 36, 1);
    bead(p, 0, 19, 4, satin);
    return c;
  }
  // Cache just the four fabric pieces and the center wrap. No sequence is stored.
  function piece(path, mirror = false) {
    const c = surface(1020, 1020),
      p = c.getContext("2d");
    p.scale(2, 2);
    p.clip(new Path2D(path));
    if (mirror) {
      p.translate(510, 0);
      p.scale(-1, 1);
    }
    p.filter = "brightness(1.135) contrast(.865) saturate(.867)";
    p.drawImage(bow, 0, 0, 510, 510);
    p.filter = "none";
    p.globalCompositeOperation = "source-atop";
    p.fillStyle = gradient(p, 0, 215, 0, 471, [
      [0, "#bb22470c"],
      [0.73, "#f158732b"],
      [1, "#f0849645"],
    ]);
    p.fillRect(0, 0, 510, 510);
    return c;
  }
  function compile() {
    if (prepared) return true;
    if (!bow.naturalWidth || !lace.naturalWidth) return false;
    const loop = "M 0 0 H 247 V 207 L 212 229 Q 150 294 81 299 L 0 320 Z";
    const tail = "M 236 211 L 243 270 L 206 510 H0 V305 H84 L110 292 L124 285 L207 225 L223 218 Z";
    loops = [piece(loop), piece(loop, true)];
    const rightTail = "M 236 211 L 247 270 L 218 510 H0 V310 H90 L126 292 L138 285 L212 225 L223 218 Z";
    tails = [piece(tail), piece(rightTail, true)];
    knot = piece("M215 198 Q217 155 255 156 Q290 154 290 200 Q290 242 253 242 Q215 244 215 198Z");
    hem = surface(1600, 534);
    const laceCtx = hem.getContext("2d");
    laceCtx.filter = "brightness(1.08) saturate(1.13) contrast(.9)";
    laceCtx.drawImage(lace, 0, 0, 1600, 534);
    satin = pearl(true);
    ivory = pearl(false);
    drop = makeJewel();
    prepared = true;
    return true;
  }
  function size() {
    const rect = $("#intro").getBoundingClientRect();
    if (!rect.width) return;
    width = rect.width;
    height = (576 * rect.height) / rect.width;
    const pixels = Math.min(1280, Math.max(700, Math.round(width * Math.max(1.68, devicePixelRatio))));
    canvas.width = pixels;
    canvas.height = Math.round((pixels * 616) / 576);
    bowScale = pixels / 576;
    g = canvas.getContext("2d");
    g.scale(bowScale, bowScale);
    veil.width = pixels;
    veil.height = Math.round((height * pixels) / 576);
    clothScale = pixels / 576;
    v = veil.getContext("2d");
    v.scale(clothScale, clothScale);
  }
  // Continuous velocity interpolation of tension and release measurements.
  function sample(keys, t) {
    let i = 0;
    if (t <= keys[0][0]) return keys[0][1];
    while (i + 1 < keys.length && t > keys[i + 1][0]) i++;
    if (i === keys.length - 1) return keys[i][1];
    function slope(k) {
      if (k === 0 || k === keys.length - 1) return 0;
      const [a, b] = keys[k - 1],
        [x, y] = keys[k],
        [c, d] = keys[k + 1];
      const m = (y - b) / (x - a),
        n = (d - y) / (c - x);
      return m * n <= 0 ? 0 : (2 * m * n) / (m + n);
    }
    const [a, b] = keys[i],
      [c, d] = keys[i + 1],
      h = c - a,
      u = (t - a) / h;
    return b + (d - b) * u * u * (3 - 2 * u) + h * u * (1 - u) * ((1 - u) * slope(i) - u * slope(i + 1));
  }
  function runOfPearls(x, y, sag, r, spacing, phase) {
    // Integrate length along the curve to keep pearl spacing independent of curvature.
    const start = phase ? 64 : 40,
      end = y + 24;
    const path = (u) => start + (end - start) * u + 4 * sag * u * (1 - u);
    const n = Math.max(16, Math.ceil((x + 2 * sag) / 3));
    let carry = 0,
      py = path(0);
    g.strokeStyle = "#9b633699";
    g.lineWidth = 1.05;
    g.beginPath();
    g.moveTo(0, start);
    g.quadraticCurveTo(x * 0.5, (end + start) * 0.5 + 2 * sag, x, end);
    g.stroke();
    for (let i = 1; i <= n; i++) {
      const fy = path(i / n),
        len = Math.hypot(x / n, fy - py);
      while (carry <= len) {
        const f = carry / len;
        bead(g, (x * (i - 1 + f)) / n, py + (fy - py) * f, r);
        carry += spacing;
      }
      carry -= len;
      py = fy;
    }
  }
  function band(x, y, release, slack) {
    if (x < 2) return;
    runOfPearls(x, y, 42 + slack * 14 - release * 26, 3.5, 8.04, 0);
    runOfPearls(x, y, 57 + slack * 15 - release * 32, 2.7, 6.8, 1);
    const end = 25 - 10 * slack;
    // The satin cross section narrows with tension. Curved contours follow the same center line.
    function edge(z, reverse) {
      const a = 26 * z,
        b = end * z + y,
        m = y * 0.625 + z * (end + 4);
      if (!reverse) {
        g.moveTo(-6, a);
        g.bezierCurveTo(x * 0.27, a + y * 0.04, x * 0.69, m, x + 3, b);
      } else {
        g.lineTo(x + 3, b);
        g.bezierCurveTo(x * 0.69, m, x * 0.27, a + y * 0.04, -6, a);
      }
    }
    g.fillStyle = "#823956";
    g.beginPath();
    edge(-1);
    edge(1, true);
    g.closePath();
    g.fill();
    for (let k = 0; k < 29; k++) {
      const p = k / 28,
        b = (1 - p) * 0.47 + 0.28 * Math.sin(PI * p) + 0.14 * Math.exp(-(((p - 0.27) * 8) ** 2));
      const light = 33 + 54 * b - (k === 0 ? 12 : 0) + 1.7 * sin(35 * p);
      g.fillStyle = "hsl(336 39% " + light + "%)";
      g.beginPath();
      edge((2 * k) / 29 - 1);
      edge(Math.min(1, (2 * (k + 1.5)) / 29 - 1), true);
      g.fill();
    }
    // A long specular streak on the bend fades into softer satin at the pin.
    g.fillStyle = gradient(g, 0, 0, x, 0, [
      [0, "#ffcfce1d"],
      [0.36, "#fff2e42b"],
      [0.74, "#ffdbea18"],
      [1, "#561b3919"],
    ]);
    g.beginPath();
    edge(-0.92);
    edge(0.73, true);
    g.fill();
  }
  function drawLoop(idx, u) {
    if (u > 0.998) return;
    const tex = loops[idx],
      w = 1 - 0.88 * u,
      h = 1 - 0.78 * u;
    // The outer rim folds over and sinks while its root stays under the knot.
    g.save();
    g.rotate(-u * 0.72 + sin(u * PI) * 0.07);
    g.scale(w, h);
    g.globalAlpha = 1 - part(u, 0.83, 0.17);
    const slices = 48;
    for (let i = 0; i < slices; i++) {
      const x = (i * 250) / slices,
        k = (250 - x) / 250,
        dy = (36 * k * k + 12 * sin(k * PI)) * u + sin(PI * u) * 8 * k * sin(k * 5.4 - 3 * u);
      const bend = 1 - 0.18 * sin(PI * u) * k;
      const x1 = (x - 255) * 0.742,
        ww = (0.742 * 250) / slices;
      g.drawImage(tex, 2 * x, 0, 500 / slices, 640, x1, -148 * bend + dy, ww + 0.48, 237.5 * bend);
    }
    g.restore();
  }
  function drawTail(idx, u, slip, t) {
    const tex = tails[idx];
    // Bend the free end with a delay, keeping the top fixed at the folded lip.
    const extend = 1 + 0.305 * u + 0.025 * sin(6 * t + idx) * u,
      sw = 1 - 0.132 * u;
    const drift = sample(
      [
        [0, 0],
        [0.55, 4],
        [0.93, -2],
        [1.33, 1],
        [1.7, -13],
        [1.98, -7],
        [2.19, 10],
        [2.36, 4],
        [2.65, -5],
        [3.1, 0],
      ],
      t,
    );
    const start = 211,
      end = 479,
      count = 90;
    for (let i = 0; i < count; i++) {
      const z = i / count,
        y = start + (end - start) * z,
        dy = (end - start) / count;
      const edge = part(z, 0, 0.94);
      const drag = slip * (8 * z + 18 * z * z);
      const wave = sin(z * 8.4 - 6 * t + idx * 0.71) * (1.55 + u * (6 + 9 * slip)) * z;
      const ripple = u * (idx === 0 ? 1 : -1) * sin(6 * t - 2.2 * z) * 8 * z * z;
      const follow = part(z, 0.15, 0.85) * (idx ? -1 : 1) * drift;
      const pull = u * (12 + 70 * edge) - sin(u * PI) * 10 * z * z;
      const offset = pull + drag + wave + ripple + follow;
      const x = (0 - 255) * 0.742 * sw + offset;
      g.globalAlpha = 1 - 0.087 * edge * (0.6 + 0.4 * u);
      g.drawImage(
        tex,
        0,
        y * 2,
        500,
        dy * 2,
        x,
        (y - 199) * 0.742 * extend,
        250 * 0.742 * sw,
        dy * 0.742 * extend + 0.62,
      );
    }
    g.globalAlpha = 1;
  }
  function lip(u) {
    if (u <= 0) return;
    g.save();
    g.globalAlpha = u;
    g.fillStyle = gradient(g, -31, 10, 9, 28, [
      [0, "#5c1a38"],
      [0.4, "#b6658b"],
      [0.57, "#9f476b"],
      [1, "#762c4b"],
    ]);
    g.beginPath();
    g.moveTo(-34, -25);
    g.bezierCurveTo(-2, -13, 17, 5, 5, 62);
    g.quadraticCurveTo(-11, 35, -35, 42);
    g.bezierCurveTo(-29, 21, -15, 2, -34, -25);
    g.fill();
    g.restore();
  }
  function jewel(x, y, angle, extension, t) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    for (let i = 0; i < 18; i++)
      bead(g, 0, 16 + i * (3.7 + extension / 17), 2.35, i % 4 ? ivory : satin);
    g.drawImage(drop, -30, 62 + extension, 60, 151);
    // Strands are hinged to the rim. Each has a different drop and a small phase lag.
    for (let i = -3; i <= 3; i++) {
      const length = [6, 8, 9, 13, 10, 7, 6][i + 3];
      g.save();
      g.translate(i * 6.3, 118 + extension);
      const swing = M.swing * (0.065 * sin(9 * t - i * 0.34) + 0.092 * sin(t * 5.2 - Math.abs(i) * 0.3));
      g.rotate(-angle * 0.48 + swing * 1.4 + i * 0.009);
      bead(g, 0, 0, 3.24, ivory);
      for (let j = 1; j <= length; j++) {
        const x = Math.sin(j * 0.3) * swing * 6;
        bead(g, x, j * 4.4, 2.17, (j + i) % 3 === 0 ? satin : ivory);
      }
      g.translate(0, 4.4 * length + 6);
      g.scale(1, 1.88);
      bead(g, 0, 0, i === 0 ? 4.1 : 3.5, i % 2 === 0 ? ivory : satin);
      g.restore();
    }
    g.restore();
  }
  // The right loop releases first. The left end pulls away first, leaving the charm on the right.
  function ribbon(t) {
    g.clearRect(0, 0, 576, 616);
    g.save();
    g.translate(0, 164);
    const tight = sample(
      [
        [0, 0],
        [0.13, 0],
        [0.36, 0.35],
        [0.75, 0.78],
        [1.12, 0.91],
        [1.96, 1],
      ],
      t,
    );
    const dropY = 96.5 * tight;
    const a = sample(
      [
        [0, 0],
        [1.97, 0],
        [2.14, 61],
        [2.34, 151],
        [2.55, 230],
        [2.91, 389],
      ],
      t,
    );
    const b = sample(
      [
        [0, 0],
        [2.11, 0],
        [2.22, 16],
        [2.35, 55],
        [2.55, 127],
        [2.75, 219],
        [3.06, 378],
      ],
      t,
    );
    const liftL = sample(
      [
        [0, 0],
        [1.96, 0],
        [2.15, 12],
        [2.35, 56],
        [2.55, 90],
        [2.83, 137],
      ],
      t,
    );
    const liftR = sample(
      [
        [0, 0],
        [2.03, 0],
        [2.35, 32],
        [2.55, 76],
        [2.75, 103],
        [3.06, 139],
      ],
      t,
    );
    const loose = [part(t, 1.135, 0.72), part(t, 0.623, 0.815)];
    const unroll = part(t, 1.72, 0.42);
    const pivot = 288 + 2 * (1 - tight);
    for (let i = 0; i < 2; i++) {
      const x = i ? 576 - pivot - b : pivot - a,
        y = dropY + (i ? liftR : liftL),
        lag = clamp((i ? b : a) / 164);
      g.save();
      if (i) {
        g.translate(576, 0);
        g.scale(-1, 1);
      }
      // The ends are under tension beyond the edges, so they never turn vertical.
      const hidden = Math.max(0, 206 - x);
      g.save();
      g.translate(-hidden, 0);
      band(x + hidden, y, lag, tight);
      g.restore();
      g.translate(x, y);
      drawTail(i, part(t, i ? 0.605 : 1.158, i ? 0.695 : 0.675), lag, t);
      lip(part(loose[i], 0.58, 0.42));
      drawLoop(i, loose[i]);
      g.restore();
    }
    const angle =
      M.swing *
      sample(
        [
          [0, -0.1],
          [0.16, -0.084],
          [0.49, 0.083],
          [0.86, -0.013],
          [1.2, -0.03],
          [1.64, 0.102],
          [1.83, 0.07],
          [2.095, -0.137],
          [2.25, 0.074],
          [2.43, 0.142],
          [2.68, 0.124],
          [2.88, 0.224],
          [3.1, 0.18],
        ],
        t,
      );
    jewel(pivot + b, dropY + liftR, angle, 14 + 5 * (1 - tight), t);
    g.translate(pivot + b, dropY + liftR);
    g.rotate(0.14 * sin(8 * t) * tight - 0.64 * part(t, 1.96, 0.25));
    const k = 0.742 * (1 - 0.04 * unroll - 0.22 * part(t, 2.03, 0.38));
    g.scale(k, k);
    g.drawImage(knot, -255, -199, 510, 510);
    g.restore();
  }
  // Continuous time along the handoff from the two doors to the suspended veil.
  function doors(t) {
    return sample(
      [
        [0, 0],
        [0.16, 0.038],
        [0.25, 0.104],
        [0.395, 0.255],
        [0.615, 0.544],
        [0.818, 0.83],
        [1, 1],
      ],
      t,
    );
  }
  function curtain(t) {
    const u = clamp((t - M.liftStart) / M.liftSeconds);
    // The lace initially hangs low. The cloth takes up slack, then accelerates.
    // Heights are measured on the 1146-unit opening canvas.
    const seam = sample(
      [
        [0, 962],
        [0.075, 954],
        [0.167, 916],
        [0.26, 849],
        [0.353, 752],
        [0.447, 636],
        [0.54, 505],
        [0.632, 367],
        [0.725, 229],
        [0.819, 100],
        [0.911, -26],
        [1, -150],
      ],
      u,
    );
    const tension = sin(u * PI);
    const base = (height * seam) / 1146;
    v.clearRect(0, 0, 576, height);
    if (u >= 1) return;
    const phase = 3.6 * t,
      amplitude = M.billow;
    const edge = (x) => {
      const distance = x - 165 - 18 * sin(6 * u - 3.5);
      return (
        base +
        amplitude *
          (-(16 + 4 * tension) * cos(distance * 0.01025) +
            3.7 * sin(x * 0.024 + u * 4) +
            2.8 * cos(0.017 * x - 5 * u) +
            12 * tension * (x / 576 - 0.5))
      );
    };
    const glow = 0.5 + 0.5 * sin(phase * 0.7);
    const shade = v.createLinearGradient(0, 0, 576, 0);
    for (let x = 0; x <= 576; x += 16) {
      const p =
        x * 0.059 + sin(x * 0.019 + phase * 0.4) * 0.55 + (glow - 0.5) * 0.54 + sin(6 * u) * 0.33;
      const q = 0.5 + 0.5 * cos(p);
      const k =
        0.65 * q * q +
        0.23 * (0.5 + 0.5 * sin(x * 0.144 + 0.7)) +
        0.12 * (0.5 + 0.5 * sin(0.037 * x + phase));
      shade.addColorStop(
        x / 576,
        "rgba(" +
          Math.round(255 - 33 * k) +
          "," +
          Math.round(250 - 46 * k) +
          "," +
          Math.round(246 - 20 * k) +
          "," +
          (0.69 + 0.172 * k).toFixed(3) +
          ")",
      );
    }
    v.save();
    v.beginPath();
    v.moveTo(-18, -8);
    v.lineTo(594, -8);
    for (let x = 590; x >= -14; x -= 4) v.lineTo(x, edge(x) + 17);
    v.closePath();
    v.clip();
    v.transform(1, 0, 0.024 * sin(phase * 0.51) + 0.024 * tension, 1, -5, 0);
    v.fillStyle = shade;
    v.fillRect(-64, -10, 724, height + 20);
    const warm = v.createLinearGradient(0, 0, 576, 0);
    warm.addColorStop(0, "#fff2e883");
    warm.addColorStop(0.43, "#fff3ed40");
    warm.addColorStop(1, "#f7dfea3b");
    v.fillStyle = warm;
    v.fillRect(-50, 0, 690, height);
    const bottomShade = v.createLinearGradient(0, Math.max(0, base - 425), 0, base + 26);
    bottomShade.addColorStop(0, "#f7ebf300");
    bottomShade.addColorStop(0.88, "#edcfc326");
    v.fillStyle = bottomShade;
    v.fillRect(-50, 0, 690, height);
    for (let i = 0; i < 105; i++) {
      const x = (i * 113.4 + 61 + sin(i * 12) * 18) % 593;
      const y = ((i * 137.5 + 18 * cos(i * 13.7)) % 1200) + (base - height * 0.836) * 0.91;
      if (y < 0 || y > base + 25) continue;
      v.globalAlpha = 0.24 + 0.32 * (0.5 + 0.5 * cos(phase + i * 13.13));
      bead(v, x, y, i % 3 === 0 ? 2.7 : 1.9, i % 5 === 1 ? ivory : satin);
    }
    v.restore();
    // Draw connected strips along the moving hem, maintaining pearl spacing as the lace flexes.
    // The painted braid has a built-in arch. Subtract it before bending the textile.
    const topOfLace = (x) => edge(x) - 73.5 + 18 * cos((x - 282) * 0.0103);
    const cols = 92,
      w = 588 / cols;
    for (let i = 0; i < cols; i++) {
      const x = i * w - 6,
        h = topOfLace(x),
        slope = (topOfLace(x + w) - h) / w;
      v.save();
      v.transform(1, slope, 0, 1, x, h);
      v.drawImage(hem, 250 + (i * 1100) / cols, 0, 1100 / cols, 534, 0, 0, w + 0.52, 238);
      v.restore();
    }
  }
  function draw(t) {
    if (!compile()) return;
    if (!width) size();
    const time = t + M.delay;
    const rt = (time * 3.1) / M.releaseSeconds;
    canvas.hidden = rt >= 3.1;
    if (rt < 3.1) ribbon(rt);
    const h = t >= M.slideStart - 0.05 && t < M.liftStart + M.liftSeconds;
    veil.hidden = !h;
    if (h) curtain(t);
    anchor.style.visibility = rt >= 3.1 ? "hidden" : "visible";
  }
  return { size, draw, doors, compile, ready, sample };
})();
