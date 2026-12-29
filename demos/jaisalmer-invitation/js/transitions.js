(() => {
  const { clamp, ease, progress, lerp, blend, trace } = window.CamelRide;
  const PI = Math.PI;
  const sin = Math.sin;
  const cos = Math.cos;

  function createTransitions(ctx) {
    const {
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
      setPos,
      replyForm,
      finalSky
    } = ctx;

    /* 1. Scalloped Floral Archway Portals */
    const portals = layer(stage, "portals");
    const shape =
      "M0 -488 Q17 -467 65 -452 Q200 -439 231 -315 Q341 -277 341 -106 V460 Q341 474 327 474 H-327 Q-341 474 -341 460 V-106 Q-341 -277 -231 -315 Q-200 -439 -65 -452 Q-17 -467 0 -488Z";
    const archScale = [
      [0, 3.62], [0.134, 2.31], [0.233, 1.67], [0.312, 1.036], [0.358, 0.654],
      [0.402, 0.418], [0.45, 0.198], [0.486, 0.001], [0.52, 0.001], [0.58, 0.435],
      [0.619, 0.684], [0.673, 0.936], [0.783, 1.86], [0.89, 2.638], [1, 3.62]
    ];

    function inlays() {
      const pts = [
        [0, -487], [33, -468], [68, -455], [102, -449], [138, -435], [172, -415], [199, -387],
        [220, -355], [233, -318], [266, -300], [293, -273], [315, -239], [330, -197], [338, -154]
      ];
      for (let k = 0; k <= 14; k++) pts.push([341, -110 + k * 39]);
      pts.push([341, 474]);
      for (let k = 1; k <= 8; k++) pts.push([341 - (k * 341) / 8, 474]);

      const sections = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const [x, y] = pts[i];
        const [u, v] = pts[i + 1];
        const pt = (q, dir) => [(x + (u - x) * q) * (1 + dir * 0.101), (y + (v - y) * q) * (1 + dir * 0.061)].join(",");
        sections.push("M" + [pt(0.13, 1), pt(0.87, 1), pt(0.87, -1), pt(0.13, -1)].join("L") + "Z");
      }
      const panels = `<path d="${sections.join("")}" fill="var(--inlay)"/>`;
      return panels + `<g transform="scale(-1 1)">${panels}</g>`;
    }

    portals.innerHTML = `<svg viewBox="0 0 720 1440" preserveAspectRatio="none" width="720" height="1440">
      <defs>
        <pattern id="buds" width="257" height="251" patternUnits="userSpaceOnUse" patternTransform="translate(-24 11)">
          <g id="bloom" transform="translate(32 15) scale(1.47)" stroke="#673044" stroke-width="1.7" stroke-linejoin="round">
            <path d="M46 42q-3 25 0 54m-1-14q-15-13-26-12 6 14 26 12m1 5q13-16 23-15-6 15-23 15" fill="#7d4564"/>
            <path d="M46 9l7 14 15-4-6 14 12 9-15 2-1 13-12-8-12 8-2-13-14-3 11-9-5-13 15 4Z" fill="var(--petal)"/>
            <path d="M46 15l6 13 12-6-7 13 9 6-14 1-6 12-6-12-14-1 9-6-7-13 12 6Z" fill="none" stroke="#f6b2be" stroke-width="1.2"/>
            <circle cx="46" cy="35" r="9" fill="var(--pollen)"/>
            <circle cx="46" cy="35" r="4" fill="var(--pollen)"/>
          </g>
          <use href="#bloom" x="129" y="125"/>
          <use href="#bloom" x="129" y="-126"/>
          <use href="#bloom" x="-128" y="125"/>
          <use href="#bloom" x="-128" y="-126"/>
          <circle cx="7" cy="92" r="3" fill="#c88939"/>
          <circle cx="125" cy="215" r="3" fill="#c88939"/>
        </pattern>
        <linearGradient id="foiling">
          <stop stop-color="#94531f"/>
          <stop offset=".22" stop-color="#ffeeab"/>
          <stop offset=".49" stop-color="#c58738"/>
          <stop offset=".81" stop-color="#ffdf87"/>
          <stop offset="1" stop-color="#a76326"/>
        </linearGradient>
        <mask id="opening" maskUnits="userSpaceOnUse" x="0" y="0" width="720" height="1440">
          <rect width="720" height="1440" fill="white"/>
          <path class="cut" fill="black" d="${shape}"/>
        </mask>
      </defs>
      <g mask="url(#opening)">
        <rect width="720" height="1440" fill="var(--paper)"/>
        <rect width="720" height="1440" fill="url(#buds)"/>
      </g>
      <g class="rim" fill="none" stroke-linejoin="round">
        <path d="${shape}" stroke="#fff0d7" stroke-width="235" opacity="var(--ring)"/>
        <path d="${shape}" stroke="var(--lining)" stroke-width="201" opacity="var(--ring)"/>
        <path d="${shape}" stroke="#ffebd3" stroke-width="161"/>
        <path d="${shape}" stroke="url(#foiling)" stroke-width="138"/>
        <path d="${shape}" stroke="#ffde91" stroke-width="123"/>
        <path d="${shape}" stroke="var(--border)" stroke-width="103"/>
        ${inlays()}
      </g>
    </svg>`;
    layer(portals, "heart");
    const opening = portals.querySelector(".cut");
    const rim = portals.querySelector(".rim");

    function arch(f, j) {
      const s = trace(archScale, f) * (j === 9 ? 1.02 : j === 13 ? 0.953 : 1);
      portals.style.setProperty("--pollen", j === 9 ? "#2a968f" : j === 13 ? "#efb55a" : j === 4 ? "#eb3473" : "#ef8d55");
      portals.style.setProperty("--lining", j === 2 ? "#fff7e6" : j === 4 ? "#9a3362" : j === 9 ? "#277568" : "#78527c");
      portals.style.setProperty("--ring", j === 2 || j === 13 ? 0 : 1);
      portals.style.setProperty("--shut", j === 4 || j === 13 ? 0 : blend(f, 0.43, 0.48) * (1 - blend(f, 0.53, 0.58)));
      const xform = `translate(360 ${823 - 40 * progress(f, 0.74, 1) + 39 * (1 - progress(f, 0, 0.36))}) scale(${s} ${s * 1.105})`;
      portals.hidden = false;
      const green = E[j].transition === "emerald";
      const blue = j === 13;
      portals.style.setProperty("--inlay", green ? "#c5ead9" : blue ? "#e4cee8" : "#f5b0c1");
      portals.style.setProperty("--border", green ? "#107460" : blue ? "#4b2f89" : "#b4225c");
      portals.style.setProperty("--paper", green ? "#d3ddd0" : blue ? "#c0a6ce" : j === 9 ? "#dfaec4" : "#edc2b5");
      portals.style.setProperty("--petal", green ? "#39a299" : blue ? "#6b4ba0" : j === 9 ? "#c01d6c" : "#cd4964");
      opening.setAttribute("transform", xform);
      rim.setAttribute("transform", xform);
    }

    /* 2. Flowing Silk Textile Drapes (Turmeric, Bandhani, Vidai Veil) */
    const textile = layer(stage, "silk");
    textile.innerHTML = `<svg viewBox="0 0 720 1440" preserveAspectRatio="none">
      <defs>
        <clipPath id="foldEdge"><path class="silhouette"/></clipPath>
        <linearGradient id="fold" x2="90%" y2="28%">
          <stop stop-color="#471122" stop-opacity=".2"/>
          <stop offset=".17" stop-color="#ffe8ce" stop-opacity=".12"/>
          <stop offset=".43" stop-color="#400b20" stop-opacity=".18"/>
          <stop offset=".71" stop-color="#ffeacc" stop-opacity=".19"/>
          <stop offset="1" stop-color="#422033" stop-opacity=".18"/>
        </linearGradient>
      </defs>
      <g clip-path="url(#foldEdge)">
        <image class="clothImage" x="-365" y="-515" width="1500" height="2630" preserveAspectRatio="none"/>
        <rect class="foldLight" x="-610" width="1850" height="1440" fill="url(#fold)"/>
      </g>
      <g class="piping" fill="none" stroke-linejoin="round">
        <path stroke="#9d531c" stroke-width="45"/>
        <path stroke="#ecb74e" stroke-width="38"/>
        <path stroke="#f6da88" stroke-width="32"/>
        <path stroke="#bf7d23" stroke-width="27"/>
      </g>
      <path class="stitches" stroke="#f9da70" stroke-width="6.5" stroke-linejoin="round" fill="none"/>
    </svg>`;

    const clothImage = textile.querySelector(".clothImage");
    const silhouette = textile.querySelector(".silhouette");
    const piping = textile.querySelectorAll(".piping path");
    const foldLight = textile.querySelector(".foldLight");
    const goldStitch = textile.querySelector(".stitches");

    const leadingHem = [
      [0, 1640, 1810, 1970, 2110, 2205, 2300, 2430],
      [0.068, 950, 1135, 1270, 1360, 1530, 1775, 1930],
      [0.115, 448, 664, 745, 796, 893, 1225, 1578],
      [0.157, -110, 89, 331, 465, 512, 654, 1010],
      [0.192, -434, -205, 96, 292, 365, 449, 578],
      [0.237, -810, -610, -431, -193, -4, 66, 217],
      [0.286, -1034, -902, -778, -540, -317, -132, -64],
      [1, -2500, -2370, -2200, -2100, -1970, -1840, -1730]
    ];
    const trailingHem = [
      [0, 3500, 3700, 3900, 4000, 4100, 4200, 4300],
      [0.534, 1788, 1924, 2086, 2163, 2263, 2387, 2510],
      [0.588, 1410, 1495, 1580, 1843, 1931, 2114, 2222],
      [0.644, 930, 995, 1116, 1442, 1609, 1728, 1844],
      [0.7, 495, 647, 814, 911, 993, 1112, 1420],
      [0.758, 257, 309, 409, 517, 753, 904, 1038],
      [0.814, 62, 175, 215, 311, 364, 507, 749],
      [0.873, -222, -69, 68, 153, 236, 285, 410],
      [0.932, -534, -365, -199, -106, 12, 85, 138],
      [1, -987, -844, -645, -467, -342, -170, -99]
    ];

    function borderPath(keys, p, rev) {
      const y = [1, 2, 3, 4, 5, 6, 7].map((k) => trace(keys, p, k));
      y.unshift(2 * y[0] - y[1]);
      y.push(2 * y[7] - y[6]);

      const xy = (u) => {
        const i = Math.min(7, Math.floor(u));
        const v = u - i;
        const a = y[i];
        const b = y[i + 1];
        const left = (b - (y[i - 1] ?? 2 * a - b)) * 0.5;
        const right = ((y[i + 2] ?? 2 * b - a) - a) * 0.5;
        return [(u - 1) * 120, lerp(a, b, ease(v)) + v * (1 - v) * ((1 - v) * left - v * right)];
      };

      let d = "";
      let seam = "";
      let carry = 0;
      let prev;
      let odd = false;

      for (let step = 0; step <= 112; step++) {
        const [x, py] = xy((rev ? 112 - step : step) / 14);
        d += (step ? "L" : "M") + x.toFixed(2) + " " + py.toFixed(2);
        if (prev) {
          const vx = x - prev[0];
          const vy = py - prev[1];
          const len = Math.hypot(vx, vy);
          for (; carry < len; carry += 17) {
            const n = odd ? -11 : 11;
            odd = !odd;
            seam +=
              (seam ? "L" : "M") +
              (prev[0] + (carry * vx - n * vy) / len).toFixed(2) +
              " " +
              (prev[1] + (carry * vy + n * vx) / len).toFixed(2);
          }
          carry -= len;
        }
        prev = [x, py];
      }
      return { d, seam };
    }

    function silkPass(f, j, kind) {
      textile.hidden = false;
      if (textile.dataset.scene !== String(j)) {
        textile.dataset.scene = String(j);
        clothImage.setAttribute("href", kind === "turmeric" ? A.fabric0 : A.fabric1);
      }
      const veil = j === 11;
      const sun = kind === "turmeric";
      const early = veil
        ? trace([[0, 0], [0.083, 0.115], [0.128, 0.149], [0.163, 0.172], [0.197, 0.192], [0.223, 0.214], [0.25, 0.25], [1, 1]], f)
        : sun
        ? trace([[0, 0], [0.071, 0.045], [0.145, 0.115], [0.235, 0.184], [0.308, 0.241], [0.366, 0.303], [1, 1]], f)
        : trace([[0, 0], [0.071, 0.05], [0.11, 0.115], [0.163, 0.187], [0.228, 0.243], [0.32, 0.315], [1, 1]], f);

      const late = veil
        ? f * 0.87
        : sun
        ? trace(
            [
              [0, 0], [0.595, 0.582], [0.647, 0.644], [0.703, 0.7], [0.766, 0.758],
              [0.824, 0.814], [0.865, 0.873], [0.904, 0.94], [0.962, 1], [1, 1]
            ],
            f
          )
        : trace(
            [
              [0, 0], [0.538, 0.51], [0.597, 0.599], [0.652, 0.673], [0.71, 0.739],
              [0.776, 0.8], [0.84, 0.876], [0.934, 0.988], [1, 1]
            ],
            f
          );

      const a = borderPath(leadingHem, early, false);
      const b = borderPath(trailingHem, late, true);
      silhouette.setAttribute("d", a.d + "L" + b.d.slice(1) + "Z");
      piping.forEach((p) => p.setAttribute("d", a.d + b.d));
      goldStitch.setAttribute("d", a.seam + b.seam);

      const t = f - 0.58;
      const ripple = sin(PI * 2 * f);
      const s = 1 + 0.071 * sin(PI * f);
      const dx = 22 * Math.tanh((135 * t - 21 * ripple - 4) / 22);
      const dy = 85 * Math.tanh((-416 * t + 12) / 85);
      clothImage.setAttribute(
        "transform",
        `translate(${360 + dx} ${720 + dy}) rotate(${3.2 * t + 1.1 * ripple}) scale(${s * 0.546} ${s * 0.647}) translate(-379 -800)`
      );
      foldLight.setAttribute("transform", `translate(${682 * (0.5 - f)} 0)`);
      textile.style.opacity = veil ? 0.79 * (1 - blend(f, 0.197, 0.68)) : 1;
      textile.style.filter = veil
        ? "saturate(.62) hue-rotate(-17deg) blur(.44cqw)"
        : sun
        ? "saturate(.98) brightness(.926)"
        : "saturate(.947) brightness(.958)";
    }

    /* 3. Desert Sand Dune Wipe & Mosaic Fallback */
    const mosaic = layer(stage, "mosaic");
    const pieces = Array.from({ length: 20 }, (_, k) => {
      const el = layer(mosaic, "piece");
      el.style.left = (k % 4) * 25 + "%";
      el.style.top = Math.floor(k / 4) * 20 + "%";
      const art = layer(el, "fragment");
      art.style.left = -100 * (k % 4) + "%";
      art.style.top = -100 * Math.floor(k / 4) + "%";
      return { el, art };
    });

    const dune = layer(stage, "dune");
    dune.innerHTML = `<svg viewBox="0 0 720 1500" preserveAspectRatio="none">
      <defs>
        <linearGradient id="duneLight" x2="20%" y2="100%">
          <stop stop-color="#c28b72"/><stop offset=".52" stop-color="#e2b398"/><stop offset="1" stop-color="#c59481"/>
        </linearGradient>
        <linearGradient id="duneDark" x2="45%" y2="100%">
          <stop stop-color="#b87868"/><stop offset=".54" stop-color="#da928e"/><stop offset="1" stop-color="#f7c7a7"/>
        </linearGradient>
      </defs>
      <g stroke="#f5c89b" stroke-width="2.8">
        <path d="M-260 80Q240 -94 404 90T990 38V1300H-260Z" fill="url(#duneLight)"/>
        <path d="M-260 228Q331 652 990 220V1300H-260Z" fill="url(#duneDark)"/>
        <path d="M-260 645Q550 520 990 716V1330H-260Z" fill="url(#duneLight)"/>
        <path d="M-260 922Q240 1022 760 789T990 866V1260H-260Z" fill="url(#duneDark)"/>
        <path d="M-260 1238Q90 970 470 1180T990 1210V1438Q513 1550 273 1422T-260 1495Z" fill="url(#duneLight)"/>
      </g>
    </svg>`;
    const dunes = Array.from(dune.querySelectorAll("path"));
    dune.style.setProperty("--sandTexture", bg("sandWash"));

    function wipe(f, j, kind) {
      if (kind !== "sand") return silkPass(f, j, kind);
      dune.hidden = false;
      const rise = trace(
        [
          [0, 1.39], [0.06, 1.09], [0.13, 0.53], [0.214, 0.037], [0.286, 0.007],
          [0.71, -0.004], [0.824, -0.044], [0.931, -0.84], [1, -1.4]
        ],
        f
      );
      const haze = progress(f, 0.42, 0.86);
      dune.style.opacity = 1 - blend(f, 0.782, 0.937);
      dune.style.setProperty("--sandDepth", haze);
      dune.style.setProperty("--grain", 23 + f * 59 + "%");
      dune.style.transform = `translate3d(0,${rise * 100 - 3}%,0) scale(-1.132,1.154)`;
      dunes.forEach((p, k) =>
        p.setAttribute("transform", `translate(${(k % 2 ? 1 : -1) * (rise * 65 + 123 * sin(f * 3.4 - 0.63))} ${(k - 2) * 7 * sin(f * 4.87)})`)
      );
    }

    function tileReveal(f, j) {
      const src = nodes[j].art;
      mosaic.hidden = false;
      for (let k = 0; k < pieces.length; k++) {
        const { el, art } = pieces[k];
        const delay = ((k * 13) % 19) / 36;
        const t = blend(f, delay, delay + 0.46);
        art.style.backgroundImage = src.style.backgroundImage;
        art.style.transform = src.style.transform;
        art.style.transformOrigin = src.style.transformOrigin;
        el.style.opacity = progress(t, 0, 0.75);
        el.style.transform = `translateY(${(1 - t) * (k % 2 ? -54 : 54)}%) scaleY(${0.12 + 0.88 * t})`;
      }
      mosaic.style.opacity = 1 - progress(f, 0.87, 1);
    }

    /* 4. 3D Brocade Mirror Flip Grid */
    const jewel = layer(stage, "jewel");
    jewel.style.setProperty("--thread", bg("fabric1"));
    const stones = Array.from({ length: 10 }, (_, k) => {
      const row = [0, 0, 0, 1, 1, 2, 2, 2, 3, 3][k];
      const col = [-1, 0, 1, -0.5, 0.5, -1, 0, 1, -0.5, 0.5][k];
      const square = layer(jewel, "brocade");
      square.style.left = 25 + 50 * col + "%";
      square.style.top = row * 25.75 + 1.85 + "%";
      layer(square, "");
      return { square, row, col, offset: [0.192, 0.221, 0.244, 0.115, 0.077, 0.06, 0, 0.156, 0.145, 0.177][k] };
    });

    function mirrorTurn(f, j) {
      jewel.hidden = false;
      const lake = j === 12;
      const midnight = j === 7;
      jewel.style.setProperty("--weave", lake ? "#817cc0" : midnight ? "#654ea7" : "#ac375f");
      jewel.style.setProperty("--weft", lake ? "#a390c4" : midnight ? "#bd7398" : "#d793a3");
      jewel.style.setProperty("--lining", progress(f, 0.04, 0.221) * (1 - progress(f, 0.72, 0.965)));

      stones.forEach(({ square, row, col, offset }) => {
        const a = progress(f, offset, offset + 0.184);
        const b = progress(f, 0.556 + 0.83 * offset, 0.758 + 0.83 * offset);
        const side = col < 0 ? -1 : 1;
        square.style.opacity = progress(a, 0, 0.19) * (1 - progress(b, 0.79, 1));
        square.style.transform = `perspective(104cqw) rotateY(${side * (1 - a - b) * 89.98}deg)`;
        square.style.setProperty("--specular", (f - 0.5) * 200 + col * 21 + row * 8 + 14 * sin(row * 2 + col * 3) + "%");
        square.style.setProperty("--glint", (0.16 + 0.84 * (0.5 + 0.5 * cos(col * 5 + row * 2.2 + (f - 0.517) * 12))) ** 1.2);
        square.style.setProperty("--twinkle", Math.max(0, sin(12 * f + row + 3 * col)) ** 8 * 0.46);
      });
    }

    /* 5. 3D Haveli Courtyard Walkthrough Gallery */
    const walk = layer(stage, "walkway");
    const courtyard = layer(walk, "courtyard", "courtyard");
    const shine = layer(courtyard, "lanternHaze");
    const leftWall = layer(walk, "portico");
    const rightWall = layer(walk, "portico");
    const directGallery = ["window", "slide", "slide", "pan"].every((name, i) => E[14 + i].transition === name);

    function panels(wall, keys, verticalNeighbors) {
      keys.forEach((key, index) => {
        const panel = layer(wall, "portrait", key);
        panel.style.left = index * 100 - 0.07 + "%";
        const eventZoom = key === "photos2" ? E[14] : key === "photos0" ? E[15] : key === "photos1" ? E[16] : { zoom: 1 };
        const pct = Math.max(1.012, eventZoom.zoom) * 100 + "%";
        panel.style.backgroundSize = `${pct} ${pct}`;

        const pair = verticalNeighbors?.[index];
        if (pair?.above) {
          panel.dataset.above = pair.above;
          panel.style.setProperty("--above", bg(pair.above));
        }
        if (pair?.below) {
          panel.dataset.below = pair.below;
          panel.style.setProperty("--below", bg(pair.below));
        }
        if (key === "photos1") {
          const inset = layer(panel, "upper-window", "photos3");
          inset.setAttribute("aria-hidden", "true");
        }
      });
    }

    panels(
      leftWall,
      ["photos2", "facade", "photos3", "facade", "photos0"],
      {
        0: { above: "photos4", below: "photos3" },
        2: { above: "photos2", below: "photos0" },
        4: { above: "photos4", below: "photos3" }
      }
    );
    panels(
      rightWall,
      ["facade", "photos1", "facade", "photos4"],
      {
        1: { above: "photos3", below: "photos0" },
        3: { above: "photos0", below: "photos2" }
      }
    );

    const edgeTrim = layer(leftWall, "portrait balcony", "facade");
    edgeTrim.style.left = "499.95%";
    const trim = layer(leftWall, "portrait balcony", "facade");
    trim.style.left = "-100%";
    const extra = layer(rightWall, "portrait balcony", "facade");
    extra.style.left = "-100%";

    const nearPath = [
      [33.06, 3.58, 0.525, 0.55, 2], [33.21, 3.265, 0.528, 0.584, 2], [33.32, 3.174, 0.669, 0.665, 1],
      [33.4, 4.53, 0.51, 0.924, 0], [33.463, 5.035, 0.499, 1.012, 0], [33.64, 5.048, 0.499, 1.012, 0],
      [33.78, 5.0, 0.499, 1.014, 0], [33.96, 4.461, 0.5, 1.006, 0], [34.1, 2.811, 0.51, 1.016, 0],
      [34.205, 1.984, 0.52, 0.999, 0], [34.33, 1.122, 0.508, 1.025, 0], [34.46, 0.92, 0.505, 1.034, 0],
      [34.88, 0.913, 0.505, 1.034, 0], [35.012, 0.753, 0.518, 0.97, 8], [35.154, 0.703, 0.521, 0.545, 41],
      [35.305, 0.839, 0.501, 0.463, 51], [35.391, 0.365, 0.501, 0.455, 57], [35.501, -0.05, 0.49, 0.43, 62]
    ];
    const farPath = [
      [35.612, 1.14, 0.49, 0.49, -55], [35.7, 0.363, 0.484, 0.513, -46], [35.82, 0.124, 0.504, 0.85, -19],
      [35.968, 0.128, 0.501, 1.017, 0], [36.309, 0.154, 0.497, 1.038, 0], [36.463, 0.917, 0.5, 0.961, 0],
      [36.543, 1.59, 0.5, 0.85, 0], [36.696, 2.032, 0.5, 0.833, 0], [36.863, 2.132, 0.5, 1.006, 0],
      [37.196, 2.066, 0.5, 1.028, 0], [37.303, 2.142, 0.5, 1.021, 0], [37.4, 2.937, 0.504, 0.93, -1],
      [37.497, 3.612, 0.494, 0.896, -4], [37.62, 3.99, 0.49, 0.85, -9]
    ];

    function fly(wall, keys, t, pivot) {
      const x = trace(keys, t);
      const y = trace(keys, t, 2);
      const z = trace(keys, t, 3);
      const tilt = trace(keys, t, 4);
      wall.style.transformOrigin = `${pivot * 100}% 50%`;
      wall.style.transform = `translate3d(${(x - pivot) * 100}%,${(y - 0.5) * 100}%,0) rotateY(${tilt}deg) scale(${z})`;
      wall.style.setProperty("--shade", Math.min(1, Math.abs(tilt) / 43));
    }

    function gallery(time) {
      walk.hidden = !(directGallery && !reduced && time > 33.015 && time < 37.653);
      if (walk.hidden) return;
      fly(leftWall, nearPath, time, 5);
      fly(rightWall, farPath, time, 3);
      leftWall.style.opacity = 1 - blend(time, 35.44, 35.516);
      rightWall.style.opacity = blend(time, 35.612, 35.77);
      for (let k = 0; k < 3; k++) rightWall.children[k].style.opacity = blend(time, 35.761, 35.921);
      edgeTrim.style.opacity = 1 - blend(time, 35.07, 35.294);
      extra.style.opacity = 1 - blend(time, 37.224, 37.389);
      const gap = 1 - blend(time, 37.02, 37.231);
      courtyard.style.opacity = gap;
      courtyard.style.transform = `translateX(${(35.53 - time) * 9}%) scale(${1.02 + 0.22 * progress(time, 35.47, 35.95)})`;
      shine.style.opacity = 0.5 + 0.35 * sin(7 * time);
      walk.style.opacity = blend(time, 33.029, 33.272) * (1 - blend(time, 37.57, 37.643));
    }

    /* 6. Campfire Sparks */
    const sparks = layer(nodes[7].art, "sprinkle");
    const flecks = Array.from({ length: 22 }, () => {
      const dot = document.createElement("span");
      sparks.append(dot);
      return dot;
    });

    function fireflies(t) {
      if (t < 16 || t > 21 || reduced) return;
      flecks.forEach((el, k) => {
        const age = (k * 0.618 + t * 0.66) % 1;
        el.style.opacity = (1 - age) * sin(PI * age);
        el.style.transform = `translate3d(${4 * sin(k * 6.8 + age * 7) + age * 8 * sin(k)}cqw,${-22 * age}cqh,0) scale(${1.2 - 0.68 * age})`;
      });
    }

    /* 7. Continuous Night Pan, Diyas, Countdown & Floating RSVP */
    const diyas = layer(finalSky, "diyas");
    const lights = [
      [6, 83], [29, 78], [43, 80], [53, 79], [78, 81], [91, 78],
      [32, 86], [23, 87.4], [12, 86.5], [45, 87.6], [27, 91], [79, 88]
    ];
    for (const [x, y] of lights) {
      const teaLight = layer(diyas, "diya");
      teaLight.style.left = x + "%";
      teaLight.style.top = y + "%";
      teaLight.style.transform = `scale(${0.75 + (y - 78) / 21})`;
    }

    const clockPath = [
      [38.74, 115], [38.98, 96], [39.18, 79], [39.3, 45], [39.404, 10],
      [39.467, -7.5], [39.5, -14.2], [39.6, -34.2], [39.667, -42.95], [39.7, -47.31],
      [39.767, -54.4], [39.8, -54.6], [39.866, -70.1], [39.9, -88.44], [39.9333, -104.35],
      [39.9667, -113.97], [40, -115.63], [40.036, -115.13], [40.06, -110.35]
    ];
    const viewPath = [
      [37.07, -118, -8, 0.85], [37.596, -34, -10, 0.78], [37.82, -4, -11, 0.85],
      [38.094, 0, -11.1, 0.86], [38.43, 0, -3.9, 0.94], [38.764, 0, 2.6, 1.01],
      [38.995, 0, 5.95, 1.023], [39.32, 0, 9.2, 1.04], [39.78, 0, 9.85, 1.03],
      [40.06, 0, 10.0, 1.025]
    ];

    function nightPan(time) {
      const { art, copy } = nodes[17];
      const x = trace(viewPath, time);
      const y = trace(viewPath, time, 2);
      const z = trace(viewPath, time, 3);
      const drift = trace(clockPath, time);

      diyas.style.transform = `translate3d(${x}%,${(y + 8.8) * 1.31}%,0)`;
      diyas.style.opacity = 0.81 * progress(time, 37.71, 38.145) * (1 - progress(time, 38.25, 38.76));
      art.style.transformOrigin = "50% 50%";
      art.style.transform = `translate3d(${x}%,${y}%,0) scale(${(1.101 + 0.025 * progress(time, 38.2, 38.9)) * E[17].zoom},${z * E[17].zoom})`;
      art.style.opacity = progress(time, 37.44, 37.79);

      finalSky.style.setProperty("--shade", 0.01 + 0.9 * progress(time, 39.055, 39.5));
      finalSky.style.setProperty("--sunset", 1 - progress(time, 37.8, 38.91));
      finalSky.style.setProperty("--edge", 80 + 24 * progress(time, 38.065, 38.21) + "%");
      finalSky.style.setProperty("--floor", 80 + 23 * progress(time, 38.08, 38.77) + "%");
      finalSky.style.setProperty("--mix", 1 - progress(time, 38.46, 38.77));

      copy.style.transform = `translate3d(0,${drift}cqh,0)`;
      copy.style.opacity = progress(time, 38.85, 39.055) * (1 - progress(time, 39.515, 39.65));

      if (time < 39.3) return;
      openScene(18, 2, 1);
      replyForm.style.transform = `translate3d(0,${drift + 69.6}cqh,0)`;
      document.querySelector("#receipt").style.opacity = progress(time, 39.52, 39.72);
    }

    function crossing(i, f, time) {
      const j = i + 1;
      const kind = D.drapes === "Every event" && j >= 2 && j <= 13 ? (j % 2 === 1 && j !== 11 ? "turmeric" : "band") : E[j].transition;
      const a = nodes[i].sec;
      const b = nodes[j].sec;
      const amount = blend(f, 0.09, 0.91);

      openScene(i, 0);
      openScene(j, 1, amount);
      if (i === 1) gateway(time);
      if (reduced || f <= 0 || f >= 1) {
        if (j === 18) b.querySelector("form").style.transform = "none";
        return;
      }

      if (directGallery && j >= 14 && j <= 17) {
        b.style.opacity = j === 14 ? blend(f, 0.8, 1) : j === 17 ? blend(f, 0, 0.19) : blend(f, 0.37, 0.67);
        return;
      }
      if (kind === "mirror") {
        mirrorTurn(f, j);
        b.style.opacity = blend(f, 0.426, 0.555);
        return;
      }
      if (kind === "arch" || kind === "emerald") {
        arch(f, j);
        b.style.opacity = blend(f, 0.43, 0.56);
      } else if (kind === "tiles") {
        tileReveal(f, j);
        b.style.opacity = blend(f, 0.78, 0.98);
      } else if (["turmeric", "band", "sand"].includes(kind)) {
        wipe(f, j, kind);
        b.style.opacity = j === 11 ? blend(f, 0.166, 0.529) : blend(f, 0.428, 0.548);
      } else if (kind === "slide" || kind === "window" || kind === "pan") {
        const z = progress(f, 0, 1);
        a.style.transform = `translate3d(${-z * 99.95}%,0,0)`;
        b.style.transform = `translate3d(${(1 - z) * 99.95}%,0,0)`;
        b.style.opacity = 1;
        if (kind === "window") a.style.transform = `translate3d(${-z * 40}%,0,0) scale(${1 + z * 0.22})`;
      } else if (kind === "rise") {
        const rise = progress(f, 0, 1);
        b.style.opacity = rise;
        b.querySelector("form").style.transform = `translateY(${75 * (1 - rise)}%)`;
      }
    }

    return {
      portals,
      textile,
      mosaic,
      dune,
      jewel,
      crossing,
      gallery,
      fireflies,
      nightPan
    };
  }

  window.Transitions = { createTransitions };
})();
