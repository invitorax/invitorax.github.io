(() => {
  const PI = Math.PI;
  const sin = Math.sin;
  const cos = Math.cos;

  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const progress = (t, a, b) => ease((t - a) / (b - a));
  const lerp = (a, b, t) => a + (b - a) * t;
  const damp = (x) => {
    const c = clamp(x);
    return c * c * c * (10 + c * (6 * c - 15));
  };
  const blend = (x, a, b) => damp((x - a) / (b - a));

  /**
   * Monotone cubic interpolation with continuous slopes and zero slope at extrema.
   */
  function trace(keys, t, axis = 1) {
    let j = 0;
    if (t <= keys[0][0]) return keys[0][axis];
    while (j + 1 < keys.length && t > keys[j + 1][0]) j++;
    if (j === keys.length - 1) return keys[j][axis];
    const a = keys[j];
    const b = keys[j + 1];
    const h = b[0] - a[0];
    const u = (t - a[0]) / h;
    function slope(i) {
      if (i === 0 || i === keys.length - 1) return 0;
      const l = keys[i - 1];
      const m = keys[i];
      const r = keys[i + 1];
      const s = (m[axis] - l[axis]) / (m[0] - l[0]);
      const v = (r[axis] - m[axis]) / (r[0] - m[0]);
      return s * v > 0 ? (2 * s * v) / (s + v) : 0;
    }
    return (
      lerp(a[axis], b[axis], ease(u)) +
      h * u * (1 - u) * ((1 - u) * slope(j) - u * slope(j + 1))
    );
  }

  function createCamelRide(ctx) {
    const {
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
      getPos,
      getRaf,
      paintFn
    } = ctx;

    const city = layer(ride, "cityView", "city");
    const haze = layer(ride, "glow");
    const dust = layer(ride, "glow");
    dust.id = "dust";

    const gate = nodes[1].art;
    gate.classList.add("gateway");
    const light = layer(gate, "glow");

    const vf = document.createElement("canvas");
    vf.className = "ground";
    vf.width = 720;
    vf.height = 1000;
    ride.append(vf);

    const ground = vf.getContext("2d");
    const brush = new Image();
    const sand = new Image();

    let seed = 4417;
    const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);

    const tufts = Array.from({ length: 42 }, (_, i) => ({
      z: 4 + i * 0.94 + 0.78 * random(),
      x: (i % 2 ? 1 : -1) * (1.47 + 1.14 * random()),
      w: 0.45 + 0.72 * random(),
      id: Math.floor(random() * 3)
    })).reverse();

    const gravel = Array.from({ length: 720 }, () => ({
      x: (random() - 0.5) * 13,
      z: 2 + random() * 40,
      r: 0.006 + random() ** 3 * 0.037,
      tone: random() > 0.5 ? "#954f30" : "#fff0b8"
    }));

    const breeze = Array.from({ length: 42 }, (_, i) => ({
      z: 3 + i * 0.88,
      x: random() * 10 - 5,
      y: random() * 1.55 + 0.08,
      phase: random() * 6.28
    }));

    const tracks = Array.from({ length: 36 }, (_, i) => ({
      z: i * 0.95 + 2,
      x: (i % 2 ? 1 : -1) * 0.14 + 0.85 + 0.14 * sin(i * 0.63)
    }));

    function repaint() {
      if (getPos() <= E[1].seconds && !getRaf()) paintFn(getPos());
    }

    brush.onload = sand.onload = repaint;
    brush.src = A.brush;
    sand.src = A.sand0;

    function gait(t) {
      const power = reduced ? 0 : Math.min(1.9, D.sway) * blend(t, 0.22, 0.47) * (1 - blend(t, 4.22, 4.41));
      const phi = 2 * PI * t * 0.955 * D.stride + 0.135 * sin(t * 1.62);
      const distance = (3.18 * t + 0.15 * sin(2 * phi - 0.7) * 0.32 + 0.031) * D.travel;
      const lean = power * (0.86 * sin(phi) + 0.14 * sin(3 * phi - 0.37));
      const lift = power * (0.8 * sin(2 * phi - 1.07) + 0.13 * sin(4 * phi - 0.19) + 0.12 * cos(phi + 0.33));
      const crest = sin(t * 1.43) * sin(t * 0.76);
      const turn = 0.23 * sin(t * 1.37) * sin(t * 0.67);
      const eyeX = turn + 0.062 * lean;
      const eyeY = 2.43 + 0.061 * lift + 0.08 * crest;
      const roll = -0.0095 * lean;
      const lookX = 5.2 * lean + turn * 17;
      const lookY = 4.3 * lift + crest * 6;
      return { t, power, phi, distance, lean, lift, eyeX, eyeY, roll, lookX, lookY };
    }

    function landscape(g, cityMix) {
      const c = ground;
      const { t, distance: d, eyeX, eyeY, roll, lookX, lookY } = g;
      c.clearRect(0, 0, 720, 1000);
      const amount = (1 - blend(t, 3.96, 4.48)) * blend(t, 0, 0.5);
      if (reduced || amount <= 0) return;

      const horizon = 662 + cityMix * 240 + lookY;
      const focus = 1050;
      c.save();
      c.translate(360 + lookX, horizon - 440);
      c.rotate(roll);

      if (sand.naturalWidth) {
        const bottom = 1520 - horizon;
        const sw = sand.naturalWidth;
        const sh = sand.naturalHeight;
        for (let y = 85; y < bottom; ) {
          const h = 3 + Math.floor(y / 112);
          const z = (eyeY * focus) / y;
          let v = ((z + d) / 4.85) % 2;
          v = v < 1 ? v : 2 - v;
          const sy = sh * (0.987 - 0.153 * v);
          const height = Math.min(sh * 0.07, (sh * 0.153 * z * h) / y / 4.85);
          const width = sw * Math.min(1, (6.6 / y) * 45);
          const u = (sw - width) * (0.5 + eyeX * 0.095);
          c.globalAlpha = amount * (0.61 - 0.14 * cityMix) * progress(y, 86, 300);
          c.drawImage(sand, u, sy, width, Math.min(height, sh - sy), -425, y, 850, h + 0.25);
          y += h;
        }
      }

      for (const v of gravel) {
        const z = v.z - d;
        if (z < 2.7 || z > 21) continue;
        const f = focus / z;
        const x = (v.x - eyeX) * f;
        const y = eyeY * f;
        if (Math.abs(x) > 415 || y > 1510 - horizon) continue;
        c.globalAlpha = 0.38 * progress(z, 21, 6) * amount;
        c.fillStyle = v.tone;
        c.beginPath();
        c.ellipse(x, y, Math.max(0.6, f * v.r), Math.max(0.42, (1.45 * f * v.r) / z), 0.03, 0, 2 * PI);
        c.fill();
      }

      for (const v of tracks) {
        const z = v.z - d;
        if (z < 2.8 || z > 18) continue;
        const f = focus / z;
        const y = f * eyeY;
        const x = f * (v.x - eyeX);
        c.globalAlpha = amount * 0.23 * progress(z, 18, 6);
        for (const k of [-1, 1]) {
          c.beginPath();
          c.ellipse(x + k * 0.038 * f, y, 0.037 * f, (0.112 * f * eyeY) / z, -k * 0.14, 0, 2 * PI);
          c.fillStyle = "#995832";
          c.fill();
          c.strokeStyle = "#ffe5ad";
          c.lineWidth = 0.008 * f;
          c.stroke();
        }
      }

      if (brush.naturalWidth) {
        for (const v of tufts) {
          const z = v.z - d;
          if (z < 2.25 || z > 19) continue;
          const f = focus / z;
          const x = (v.x - eyeX) * f;
          const y = eyeY * f;
          const w = f * v.w * D.brushScale;
          if (Math.abs(x) > 420 + w * 0.52) continue;
          const alpha = 0.51 * progress(z, 19, 8) * amount * progress(z, 2.25, 3.1);
          c.globalAlpha = 0.19 * alpha;
          c.fillStyle = "#935130";
          c.beginPath();
          c.ellipse(x + w * 0.16, y, w * 0.58, w * 0.068, -0.055, 0, 2 * PI);
          c.fill();
          const sw = brush.naturalWidth / 3;
          const sh = brush.naturalHeight;
          c.globalAlpha = 0.94 * alpha;
          c.drawImage(brush, v.id * sw, 0, sw, sh, x - w * 0.5, y - w * 0.89, w, w);
        }
      }

      for (const v of breeze) {
        const z = v.z - d;
        if (z < 2 || z > 14) continue;
        const f = focus / z;
        const x = f * (v.x - eyeX + 0.16 * sin(t + v.phase));
        const y = f * (eyeY - v.y + 0.13 * cos(v.phase + t * 2.3));
        c.fillStyle = "#fff2bd";
        c.globalAlpha = amount * 0.53 * progress(z, 14, 4) * progress(z, 2, 3);
        c.beginPath();
        c.arc(x, y, Math.max(0.6, f * 0.009), 0, 2 * PI);
        c.fill();
      }
      c.restore();

      c.save();
      c.globalAlpha = 0.62 * blend(t, 1.7, 3.1) * (1 - blend(t, 4, 4.43));
      c.strokeStyle = "#5f3b3c";
      c.lineWidth = 1.55;
      for (let k = 0; k < 8; k++) {
        const x = 80 + k * 79 + 53 * sin(0.7 * t + k * 0.7) + lookX;
        const y = 265 + 55 * cos(k * 1.27) - t * 26 + lookY;
        const wing = (3 + sin(k * 8) * 1.2) * sin(t * 10 + k * 3);
        c.beginPath();
        c.moveTo(x - 7, y - wing);
        c.quadraticCurveTo(x - 4, y - wing - 2, x, y);
        c.quadraticCurveTo(x + 4, y - wing - 2, x + 7, y - wing);
        c.stroke();
      }
      c.restore();
    }

    const skin = document.createElement("canvas");
    skin.className = "mount";
    skin.width = 1080;
    skin.height = 1350;
    ride.append(skin);

    const bridle = document.createElement("canvas");
    bridle.className = "lines";
    bridle.width = 720;
    bridle.height = 900;
    ride.append(bridle);

    let rig = null;

    function makeRig() {
      const gl = skin.getContext("webgl", {
        alpha: true,
        antialias: true,
        premultipliedAlpha: true,
        depth: false,
        stencil: false
      });
      if (!gl) return null;

      const prog = gl.createProgram();
      function shader(type, s) {
        const a = gl.createShader(type);
        gl.shaderSource(a, s);
        gl.compileShader(a);
        if (!gl.getShaderParameter(a, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(a));
        gl.attachShader(prog, a);
      }

      shader(
        gl.VERTEX_SHADER,
        "attribute vec2 point;attribute vec2 tex;varying vec2 uv;void main(){uv=tex;gl_Position=vec4(point.x/360.-1.,1.-(point.y-540.)/450.,0.,1.);}"
      );
      shader(
        gl.FRAGMENT_SHADER,
        "precision mediump float;varying vec2 uv;uniform sampler2D paint;void main(){gl_FragColor=texture2D(paint,uv);}"
      );
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("Could not link projection");

      gl.useProgram(prog);
      gl.viewport(0, 0, skin.width, skin.height);
      gl.clearColor(0, 0, 0, 0);

      const cols = 40;
      const rows = 72;
      const uv = [];
      const ix = [];
      const levels = [];
      for (let y = 0; y <= rows; y++) {
        for (let x = 0; x <= cols; x++) {
          uv.push(x / cols, y / rows);
          levels.push(y / rows);
          if (x < cols && y < rows) {
            const a = y * (cols + 1) + x;
            const b = a + cols + 1;
            ix.push(a, b, a + 1, b, b + 1, a + 1);
          }
        }
      }

      function attribute(key) {
        const loc = gl.getAttribLocation(prog, key);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      }

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
      attribute("tex");
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);

      const xy = new Float32Array(uv.length);
      attribute("point");
      gl.bufferData(gl.ARRAY_BUFFER, xy.byteLength, gl.DYNAMIC_DRAW);

      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, camel);

      const renderPose = (pose) => {
        for (let k = 0; k < uv.length; k += 2) pose(uv[k], levels[k / 2], xy, k);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, xy);
        gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
      };
      renderPose.type = "webgl";
      return renderPose;
    }

    function canvasRig() {
      const c = skin.getContext("2d");
      if (!c) return null;
      const w = camel.naturalWidth;
      const h = camel.naturalHeight;
      const point = [];
      const left = [];
      const right = [];
      const next = [];
      const k = skin.width / 720;
      const steps = 56;
      const texture = Array.from({ length: steps + 1 }, (_, i) => (h * i) / steps);
      c.imageSmoothingEnabled = true;

      return (project) => {
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, skin.width, skin.height);
        project(0.5, 0, point, 0);
        for (let i = 0; i < steps; i++) {
          const a = i / steps;
          const b = (i + 1) / steps;
          const mid = (a + b) * 0.5;
          project(0.5, b, next, 0);
          project(0.2, mid, left, 0);
          project(0.8, mid, right, 0);
          const x = (right[0] - left[0]) / 0.6;
          const y = (right[1] - left[1]) / 0.6;
          const dx = next[0] - point[0];
          const dy = next[1] - point[1];
          if (point[1] - Math.abs(y) / 2 > 1450) break;
          const band = texture[i + 1] - texture[i];
          c.setTransform((k * x) / w, (k * y) / w, (k * dx) / band, (k * dy) / band, k * (point[0] - x / 2), k * (point[1] - y / 2 - 540));
          const bleed = i === steps - 1 ? 0 : 2.6;
          c.drawImage(camel, 0, texture[i], w, band + bleed, 0, 0, w, band + bleed);
          point[0] = next[0];
          point[1] = next[1];
        }
      };
    }

    function rigReady() {
      if (!camel.naturalWidth) return;
      try {
        rig = makeRig() || canvasRig();
      } catch {
        rig = canvasRig();
      }
      skin.dataset.renderer = rig ? rig.type || "canvas" : "image";
      camel.style.visibility = rig ? "hidden" : "visible";
      skin.hidden = !rig;
      repaint();
    }

    skin.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      rig = null;
      skin.hidden = true;
      camel.style.visibility = "visible";
      repaint();
    });
    skin.addEventListener("webglcontextrestored", rigReady);
    camel.onload = rigReady;
    if (camel.complete && camel.naturalWidth) queueMicrotask(rigReady);

    const neckPath = [
      [0.0, 0.0, 0.0], [0.266667, 0.0, 0.0], [0.333333, 0.0, 0.0], [0.4, 5.0, 1.0],
      [0.5, 13.0, -2.0], [0.6, 23.0, -7.0], [0.666667, 30.0, -2.0], [0.7, 30.0, 1.0],
      [0.766667, 25.0, 10.0], [0.8, 21.0, 10.0], [0.866667, 13.0, -1.0], [0.9, 8.0, 0.0],
      [0.966667, 10.0, 0.0], [1.0, 0.0, 0.0], [1.066667, 0.25, -0.25], [1.133333, 1.0, -1.5],
      [1.2, 1.25, -4.25], [1.3, 2.0, -8.75], [1.4, 3.0, -13.0], [1.5, 4.0, -15.25],
      [1.6, 4.75, -15.0], [1.7, 5.0, -13.0], [1.8, 5.25, -10.0], [1.9, 6.0, -8.25],
      [2.0, 5.25, -7.5], [2.1, 5.0, -9.0], [2.2, 5.0, -12.0], [2.3, 4.0, -15.0],
      [2.4, 4.0, -17.75], [2.5, 3.25, -18.25], [2.6, 3.0, -17.0], [2.7, 3.0, -14.0],
      [2.8, 3.0, -11.0], [2.9, 3.0, -8.75], [3.0, 3.0, -7.25], [3.1, 4.0, -7.75],
      [3.2, 4.25, -9.5], [3.3, 5.25, -12.25], [3.4, 6.0, -15.5], [3.5, 7.0, -17.75],
      [3.6, 7.25, -18.0], [3.7, 8.0, -17.75], [3.8, 8.0, -16.0], [3.9, 8.25, -13.0],
      [4.0, 9.0, -10.75], [4.1, 9.0, -8.75], [4.2, 8.75, -7.75], [4.266667, 8.0, -7.5],
      [4.31, 8, -7], [4.46, 8, -8]
    ];
    const saddleDrop = [[0.928, 0], [0.9667, 2], [1, 106], [1.045, 106]];
    const dismount = [[4.267, 0], [4.3, 42.8], [4.3333, 116.5], [4.389, 254], [4.47, 342]];
    const firstPose = layer(ride, "handover", "camel");

    function rider(g) {
      const { t, phi, power, lean, lift } = g;
      const settle = trace(saddleDrop, t) / 106;
      const depart = trace(dismount, t);
      const turnIn = blend(t, 0.31, 0.7) * (1 - blend(t, 0.7, 1.035));
      const strideTime = t + (D.stride - 1) * Math.max(0, t - 1.08);
      const sampleTime = strideTime > 4.22 ? 1.98 + ((strideTime - 4.22) % 2.24) : strideTime;
      const gain = reduced ? 0 : Math.min(1.9, D.sway);
      const headX = 1.875 * (2.5 + gain * trace(neckPath, t));
      const headY = 1.875 * gain * trace(neckPath, sampleTime, 2);
      const pitch = 0.017 * power * cos(phi - 0.58) + 0.011 * power * sin(2 * phi - 1.13);
      const headRoll = 0.013 * power * sin(phi - 0.32) + 0.044 * turnIn * gain;
      const size = Math.max(0.45, Math.min(1.65, D.camelSize));
      const height = (681 - 9 * settle) * size;
      const width = (399 - 9 * settle) * size;
      const top = (421 + 106 * settle + depart) * 1.875 - 0.018 * height + (1 - size) * 288 + Math.max(0, 1 - size) * 195;
      const lag = power * (sin(phi - 1.3) * 10 + sin(2 * phi - 0.5) * 4);
      const flick = power * sin(t * 3.7) ** 16 * 0.012;

      function project(u, v, out, n) {
        const edge = u - 0.5;
        const line = v - 0.026 * progress(v, 0.33, 0.55) * (1 - progress(v, 0.74, 0.97));
        const blendHead = 1 - progress(v, 0.22, 0.94);
        const weight = blendHead * blendHead;
        const depth = 2.04 - 0.99 * v - 0.19 * v * v + edge * edge * 0.34;
        const dx = blendHead * headX - 0.012 * lean * width * (1 - blendHead);
        const dy = blendHead * headY + 6 * (1 - blendHead) * lift;
        const moveZ = pitch * blendHead + 0.012 * lift * (1 - blendHead);
        const perspective = depth / (depth + moveZ);
        const twist = headRoll * blendHead - 0.009 * lean * (1 - blendHead);
        const tassel = progress(Math.abs(edge), 0.17, 0.31) * progress(v, 0.143, 0.285) * (1 - progress(v, 0.54, 0.627));
        const ear = progress(Math.abs(edge), 0.1, 0.22) * (1 - progress(v, 0, 0.16));
        const shoulder =
          1 +
          0.089 * progress(v, 0.12, 0.28) +
          0.021 * progress(v, 0.3, 0.45) -
          0.011 * progress(v, 0.62, 0.7) +
          0.55 * progress(v, 0.715, 0.988);
        const x = edge * width * shoulder;

        out[n] =
          360 +
          dx +
          (x - (v - 0.018) * height * twist) * perspective +
          (lag * 0.56 - 6.2 * power * cos(phi - 2 * v) * Math.sign(edge)) * tassel +
          ear * flick * width;
        out[n + 1] =
          top +
          height * line +
          dy +
          x * twist +
          height * (v - 0.018) * (perspective - 1) * weight +
          lag * edge * tassel * 0.46 +
          ear * flick * height * edge;
      }

      camel.style.transform = `translate3d(${headX / 7.2}cqw,${(top + headY) / 14.4}cqh,0) rotate(${headRoll}rad) scale(${width / 461.016},${(height / 828) * (1 - pitch * 0.28)})`;

      const amount = blend(t, 0.935, 1.066);
      firstPose.hidden = t <= 0.952 || t >= 1.066 || reduced;
      const between = sin(PI * amount);
      if (!firstPose.hidden) {
        firstPose.style.opacity = 0.61 * between;
        firstPose.style.transform = `translate3d(${10.2 - 8 * amount}cqw,0,0) scale(${size})`;
      }
      skin.style.opacity = camel.style.opacity = 1 - 0.49 * between;
      if (rig) rig(project);

      const c = bridle.getContext("2d");
      c.clearRect(0, 0, 720, 900);
      c.save();
      c.translate(0, -540);
      c.globalAlpha = (1 - depart / 342) * 0.82 * blend(t, 0, 0.37) * D.reins;
      for (const dir of [-1, 1]) {
        const pt = [];
        project(0.5 + dir * 0.182, 0.223, pt, 0);
        const [x, y] = pt;
        const slack = lag * 1.06 + dir * lift * 5 + power * 7 * sin(phi - 1.82);
        const bottom = 360 + dir * 234 - lean * 9;
        c.beginPath();
        c.moveTo(x, y);
        c.bezierCurveTo(x + dir * 90 + slack, y + 139 + lift * 6, bottom - dir * 93 + lag, 1360 + lift * 12, bottom, 1470);
        c.lineCap = "round";
        c.setLineDash([]);
        c.lineWidth = 6;
        c.strokeStyle = "#84412e";
        c.stroke();
        c.lineWidth = 3.6;
        c.strokeStyle = "#bf533f";
        c.stroke();
        c.setLineDash([1.6, 7]);
        c.lineWidth = 2.1;
        c.strokeStyle = "#ffce76";
        c.stroke();
      }
      c.restore();
    }

    const procession = layer(ride, "procession");
    const caravan = [-1, 1].map(() => layer(procession, "sideCamel", "caravan"));

    function passDunes(t, g) {
      procession.hidden = reduced || t <= 1.05 || t >= 3.82;
      if (procession.hidden) return;
      for (let k = 0; k < caravan.length; k++) {
        const c = caravan[k];
        const dir = k ? 1 : -1;
        const phase = t + (k ? 0 : 0.38);
        const p = progress(phase, 1.12, 3.72);
        const reach = 1 / (3.03 - p * 2.29);
        const x = 50 + dir * (reach * 41 + 9) + g.lookX / 9;
        const y = 63.8 + reach * 14.1 + 0.29 * sin(phase * 9.7) + g.lookY / 20;
        c.style.opacity = 0.78 * blend(phase, 1.15, 1.88) * (1 - blend(phase, 3.38, 3.84));
        c.style.transform = `translate3d(${x}cqw,${y}cqh,0) translate(-50%,-50%) scale(${dir * reach * 1.16},${reach * 1.16})`;
      }
    }

    function gateway(t, opacity = 1) {
      const enter = blend(t, 4.86, 5.74);
      openScene(1, 1, opacity);
      gate.style.transform = `translateY(${7.6 * (1 - blend(t, 4.31, 4.74)) - 2.9}%) scale(${E[1].zoom * (1.008 + 0.19 * blend(t, 4.35, 4.93) + 0.2 * enter)})`;
      light.style.opacity = 0.39 + 0.24 * (1 - opacity) + 0.22 * enter;
    }

    function travel(t) {
      const g = gait(t);
      const cityIn = blend(t, 0.909, 1.096);
      const gateIn = blend(t, 4.3, 4.59);
      const camera = `translate3d(${g.lookX / 7.2}%,${g.lookY / 14.4}%,0) rotate(${g.roll}rad) `;
      openScene(0, 0);
      cover.style.opacity = 1 - blend(t, 0.171, 0.456);
      cover.style.transform = `translateY(${-9 * blend(t, 0, 0.78)}%)`;

      const startZoom = 1.058 * E[0].zoom;
      road.style.transform = `${camera}translate(1.9%,.35%) scale(${startZoom / (1 - 0.087 * Math.min(1.6, t))})`;
      city.style.opacity = cityIn;

      const cityZoom = trace(
        [
          [0.84, 1.022], [1.52, 1.036], [2.02, 1.088], [2.77, 1.21], [3.47, 1.365],
          [4.03, 1.596], [4.25, 1.8], [4.38, 2.13], [4.53, 3.64], [4.67, 4.15]
        ],
        t
      );
      city.style.transform = `${camera}translateY(${2.37 + 2.89 * progress(t, 1.62, 3.92) - 5.3 * progress(t, 4, 4.6)}%) scale(${cityZoom})`;

      const air = sin(PI * cityIn);
      haze.style.opacity = 0.14 * air;
      dust.style.opacity = 0.35 * air + 0.32 * sin(gateIn * PI);
      landscape(g, cityIn);

      if (!reduced && cityIn > 0.03) {
        ground.save();
        ground.translate(335 + g.lookX * 2 + 36 * sin(t * 1.48), 255 - 44 * (t - 2) + g.lookY);
        ground.scale(cityZoom, cityZoom);
        ground.globalAlpha = 0.82 * cityIn * (1 - blend(t, 4.12, 4.46));
        ground.lineCap = "round";
        ground.strokeStyle = "#5f3949";
        for (let k = 0; k < 19; k++) {
          const x = 119 * sin(k * 13.52) + k * 2;
          const y = 55 * cos(k * 3.342) + 4 * sin(t * 2 + k);
          const w = 2 + (k % 6) * 0.65;
          const wing = w * (0.46 + 0.65 * sin(k * 9 + t * 9));
          ground.lineWidth = 1.52;
          ground.beginPath();
          ground.moveTo(x - w, y - wing);
          ground.quadraticCurveTo(x - w * 0.23, y - wing * 0.6, x, y + 1.6);
          ground.quadraticCurveTo(x + w * 0.22, y - wing * 0.6, x + w, y - wing);
          ground.stroke();
        }
        ground.restore();
      }

      passDunes(t, g);
      rider(g);

      cityText.style.opacity = blend(t, 1.196, 1.535) * (1 - blend(t, 2.633, 2.875));
      cityText.style.transform = `translateY(${9 - 15 * progress(t, 1, 2.99)}%)`;
      firstText.style.opacity = blend(t, 2.827, 3.038) * (1 - blend(t, 3.572, 3.895));
      firstText.style.transform = `translateY(${9 - 14 * progress(t, 2.54, 4.1)}%)`;

      if (gateIn > 0) gateway(t, gateIn);
    }

    return { travel, gateway };
  }

  window.CamelRide = {
    clamp,
    ease,
    progress,
    lerp,
    damp,
    blend,
    trace,
    createCamelRide
  };
})();
