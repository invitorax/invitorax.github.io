// All ornaments are inline, editable vectors; coordinates are in the stated viewBox.
const W = wedding,
  A = W.art,
  M = W.motion;
const $ = (s, el = document) => el.querySelector(s),
  all = (s, el = document) => Array.from(el.querySelectorAll(s));
const range = (n, cb) => Array.from({ length: n }, (_, i) => cb(i)).join("");
const svg = (box, markup, cls = "") =>
  `<svg class="${cls}" viewBox="${box}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${markup}</svg>`;
const image = (file, cls, alt = "", lazy = false) =>
  `<img class="${cls}" decoding="async"${lazy ? ' loading="lazy"' : ""} draggable="false" src="${file}" alt="${alt}">`;
const corner = (right = false) => image(A.corner, "corner" + (right ? " mirror" : ""));
const ganesh = svg(
  "0 0 100 90",
  `<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.1">
<path d="M37 21Q40 14 30 8Q45 12 50 2Q56 12 70 8Q62 14 63 21Q50 13 37 21ZM49 31Q29 18 18 27L3 37Q12 36 15 49Q21 70 37 61M51 31Q73 17 84 28L97 37Q88 37 85 49Q78 69 63 60M37 42Q41 49 46 45M64 42Q59 49 54 45M46 54Q35 78 49 84C65 92 70 70 60 70Q55 70 57 75M50 25V34"/>
</g>`,
  "ganesh",
);
const ornament = svg(
  "0 0 60 132",
  `<g stroke="#a6753c" stroke-width="1" fill="#f7e5bd">
<path d="M30 0V34" stroke-width="4" stroke-dasharray="1 2"/><circle cx="30" cy="34" r="4" fill="#b6853f"/>
<path d="M5 70Q5 48 30 37Q55 48 55 70Z" fill="#bb8a4b"/>
${range(7, (i) => `<circle cx="${9 + 7 * i}" cy="67" r="3"/><path d="M${9 + 7 * i} 70v${20 + 11 * (3 - Math.abs(i - 3))}" stroke-dasharray="2 2" stroke-width="2.5"/><ellipse cx="${9 + 7 * i}" cy="${90 + 11 * (3 - Math.abs(i - 3))}" rx="2.7" ry="6"/>`)}
${range(5, (i) => `<ellipse cx="30" cy="61" rx="2.5" ry="5" transform="rotate(${(i - 2) * 27} 30 43)"/>`)}
<path fill="#881446" stroke="#ffdc8e" d="M30 42Q16 56 30 59Q44 56 30 42"/><path d="M6 62H54M11 54H20M40 54H49"/>
</g>`,
  "pendant",
);
const pearlSwag = svg(
  "0 0 500 96",
  `<g fill="none" stroke-linecap="round" stroke="#ae8047" stroke-width="3" stroke-dasharray=".4 6"><path d="M0 3Q125 91 250 36Q375 91 500 3M0 0Q125 122 250 35Q375 122 500 0"/><path d="M0 2Q125 90 250 35Q375 90 500 2M0 0Q125 121 250 34Q375 121 500 0" stroke="ivory" stroke-width="2"/></g>`,
  "swag",
);
const butterfly = svg(
  "-36 -27 72 54",
  [-1, 1]
    .map(
      (
        d,
      ) => `<g transform="scale(${d} 1)"><g class="wing" stroke="#753725" stroke-width="1.3" fill="#c37270">
<path d="M0 3Q5-18 30-20Q31-1 19 5Q20 23 10 19Q2 15 0 3"/><path fill="#f7ce88" d="M1 3L26-16L19-6ZM3 4L23-5L17 2ZM4 5L16 6L14 14Z"/><circle fill="#fff4c3" cx="24" cy="-12" r="2.6"/><path fill="none" d="M0 0Q1-12 7-13"/></g></g>`,
    )
    .join("") + '<ellipse fill="#643631" rx="1.7" ry="10"/>',
  "butterfly",
);
const dove = svg(
  "0 0 100 60",
  `<g fill="#fffcf7" stroke="#ab897b" stroke-width="1.4"><path class="flap" d="M44 36Q21 21 21 2Q52 14 60 38"/><path d="M8 39L31 37Q46 31 65 34Q75 22 83 32L92 35L83 37Q60 54 31 42L6 48Z"/><path class="flap" d="M54 40Q54 13 22 4Q22 15 27 20L26 23L36 34Z"/><circle cx="78" cy="32" r="1" fill="#603931"/></g>`,
  "dove",
);

const icons = {
  paisley:
    '<path d="M10-17C-16-16-23 6-11 15C3 26 19 10 7 1C-5-7-10 9-1 9C5 9 3 2-1 4M10-17Q0-9 10-1M-13-14L-16-18M-7-18L-9-22M15 1L18-4L21 1L18 6Z"/>',
  bells:
    '<path d="M-20 9H-1Q-6 4-5-2A6 6 0 0 0-17-2Q-16 4-20 9M1 9H20Q17 4 17-2A6 6 0 0 0 5-2Q5 4 1 9M-14 11q3 7 6 0M8 11q3 7 6 0M-11-9Q-9-20 0-16Q9-20 11-9M0-16V-5M0 14L3 18L0 22L-3 18Z"/>',
  flower:
    range(8, (i) => `<ellipse cx="0" cy="-12" rx="4" ry="8" transform="rotate(${i * 45})"/>`) +
    '<circle r="4"/>',
  fire: '<path d="M-20 4H20L14 15H-14ZM-18 18H18M-12 2Q-18-5-11-10L-8-5Q-1-11-4-21Q9-14 8-5L13-12Q19-4 11 2M-4 3Q-6-4 1-7Q6-2 4 3M-19-17L-15-13M18-17L14-13"/>',
};
// Twenty overlapping leaves and a silk guard, all pinned to the local origin.
// Each leaf is rigid. Its neighbor conceals the embroidery until the hinge opens.
function fan(event, index) {
  const [dark, mid, light, edge] = event.colors,
    id = "fan" + index;
  const count = Math.max(10, Math.round(M.fanRibs));
  const gold = "url(#" + id + "Gold)";
  const face = "M0 0L-35.2-198 Q-27-204 -11-202 Q0-205 11-202 Q26-204 35.2-198Z";
  const defs = `<defs>
 <radialGradient id="${id}Gold" cx=".32" cy=".27" r=".75">
 <stop stop-color="white"/><stop offset=".34" stop-color="#fff7bf"/><stop offset=".67" stop-color="#f4d391"/><stop offset="1" stop-color="#945226"/></radialGradient>
 <linearGradient id="${id}Front" x1="0" x2="1" y1="0" y2=".08">
 <stop stop-color="${light}"/><stop offset=".45" stop-color="${light}"/><stop offset=".72" stop-color="${mid}"/><stop offset=".91" stop-color="${dark}"/><stop offset="1" stop-color="${light}"/>
 </linearGradient>
 <linearGradient id="${id}Shade" x1="0" y1="0" x2="1" y2=".38">
 <stop stop-color="${edge}"/><stop offset=".08" stop-color="${light}"/><stop offset=".29" stop-color="${mid}"/><stop offset=".405" stop-color="${dark}"/><stop offset=".5" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
 <g id="${id}Cloth">
 <path d="${face}" fill="url(#${id}Shade)" stroke="${mid}" stroke-width=".55"/>
 <path d="M-35-198L-5-72L-13-201Z" fill="${dark}" opacity=".21"/>
 <path d="M-35-198L-10-68L-28-200Z" fill="${edge}" opacity=".33"/>
 <path d="M0 0L-35-198 L-27-201Z" fill="${light}" opacity=".45"/>
 <path d="M0 0L-35-198 L-32-200Z" fill="${edge}" opacity=".26"/>
 <path d="M0 0L-12-201 L-19-201Z" fill="${dark}" opacity=".28"/>
 </g>
 <g id="${id}Trim" fill="none" stroke="#f6d78b" stroke-width="1.55">
 <path d="M-34-192Q0-198 34-192M-32-180Q0-186 32-180M-14-78Q0-81 14-78"/>
 <path d="M-35-198Q0-205 35-198" stroke="#feefbb" stroke-width="1.4" stroke-dasharray="1 2.2"/>
 </g>
 <g id="${id}Jewel">
 <circle cy="-189" r="4.45" fill="${gold}" stroke="#8d592e" stroke-width=".7"/>
 <path d="M0-169C-11-160 -5-155 0-151C5-155 11-160 0-169Z" fill="${dark}" stroke="#e6c080" stroke-width=".8"/>
 <circle cy="-160" r="3.3" fill="${gold}"/>
 <path d="M0-147C-6-147 -5-114 0-96C5-114 6-147 0-147Z" stroke="#eedda6" stroke-width="1" stroke-dasharray=".85 1.8" fill="${dark}" opacity=".86"/>
 <circle cy="-141" r="2.3" fill="${gold}"/><circle cy="-103" r="1.4" fill="#f2d295"/>
 <path d="M-1.5-22L-2.45-57Q0-62 2.45-57L1.5-22" fill="#ecd0a2" stroke="#af7f49" stroke-width=".58"/>
 </g>
 </defs>`;
  const ribs = range(count, (i) => {
    const last = i === count - 1;
    const paint = `<use href="#${id}Cloth"/><path class="foldLight" d="${face}" fill="${light}"/>`;
    const angle = last ? 7.15 : -6.35;
    const fabric = last
      ? `<path d="${face}" fill="url(#${id}Front)"/><g class="guardShading">${paint}<use href="#${id}Jewel" transform="rotate(-6.4)"/><use href="#${id}Jewel" transform="rotate(.45)"/></g>`
      : paint;
    return `<g class="rib" transform="rotate(-20)">${fabric}<use href="#${id}Trim"/>
 <use href="#${id}Jewel" transform="rotate(${angle})"/>
 ${i % 5 === 0 || last ? `<path transform="rotate(${angle})" d="M0-169C-11-160 -5-155 0-151C5-155 11-160 0-169Z" fill="#fff1b6" stroke="#c29850" stroke-width=".8"/>` : ""}</g>`;
  });
  const medal = `<g class="medal" transform="scale(1.36)">
 <circle r="36" fill="${event.ink}" stroke="url(#${id}Gold)" stroke-width="3.2"/>
 <circle r="32" fill="none" stroke="#efbb74" stroke-width=".7"/>
 <circle r="29.7" fill="none" stroke="#ffe6a1" stroke-dasharray="0.4 3.3" stroke-linecap="round" stroke-width="1.9"/>
 <g stroke="#ffe8ad" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="1.5">${icons[event.icon] || icons.flower}</g></g>`;
  return `<div class="fan">${ornament}${svg("-212 -205 424 248", defs + ribs + medal, "silk")}</div>`;
}
function title(parts) {
  return `<h2><span>${escapeText(parts[0])}</span> <em>${escapeText(parts[1])}</em></h2>`;
}
function textile() {
  return `<div class="textile">${corner()}${corner(true)}${image(A.border, "border")}${range(18, (i) => `<i class="bead" style="left:${(i * 37 + 1) % 99}%;top:${(i * 47 + 8) % 92}%;animation-delay:-${i * 0.73}s"></i>`)}</div>`;
}
function veil() {
  return `<div class="veil"><div class="chiffon"></div>${image(A.lace, "lace")}</div>`;
}
