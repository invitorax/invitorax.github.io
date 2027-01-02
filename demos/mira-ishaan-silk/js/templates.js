// Layout templates. All text comes from content.js or from dates formatted here.
const escapeText = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("\n", "<br>");
const e = escapeText,
  bride = W.bride,
  groom = W.groom;
const dateObj = (iso) => new Date(iso + "T12:00:00");
const fmt = (iso, options) => dateObj(iso).toLocaleDateString("en-GB", options);
const short = (iso) => fmt(iso, { day: "numeric", month: "short" });
const dayText = fmt(W.day, { day: "numeric", month: "long", year: "numeric" });
const plan = fmt(W.day, { weekday: "long", day: "numeric", month: "long" }).replace(",", "");
const monogram = e(bride.name[0]) + "&amp;" + e(groom.name[0]);
const names = `<div class="names"><span>${e(bride.name)}</span><i>&amp;</i><em>${e(groom.name)}</em></div>`;
const when = `<div class="when">${dayText}<b></b>${e(W.city)}</div>`;
const url =
  W.mapURL ||
  "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent([W.venue, ...W.address].join(" "));
const link = (id) => `<button data-save="${id}" class="link">${e(W.save)}</button>`;
const sprig = (right) => `<div class="sprig">${corner(right)}</div>`;
const time = (iso) => {
  const [h, m] = iso.split(":");
  return (+h % 12 || 12) + ":" + m + (+h >= 12 ? " pm" : " am");
};
document.title = bride.name + " & " + groom.name + " · " + dayText;
$("#music").src = A.song;
$("#skip").textContent = W.skip;
$("#sound").setAttribute("aria-label", W.labels.sound);
$("#sound").innerHTML = svg(
  "0 0 32 32",
  '<path fill="currentColor" d="M10 7L25 3V22A5 4 0 1 1 22 18V10L13 12V25A5 4 0 1 1 10 21Z"/>',
);
$("#menu").setAttribute("aria-label", W.labels.menu);
$("#menu").innerHTML = svg(
  "0 0 32 32",
  '<path stroke="currentColor" stroke-width="1.6" d="M3 8H29M5 16H27M8 24H24"/>',
);
$("#close").setAttribute("aria-label", W.labels.close);
$("#intro").innerHTML = `
 <canvas id="curtain" aria-hidden="true" hidden></canvas>
 <div class="panel left">${textile()}</div><div class="panel right">${textile()}</div>
 <div id="front">
   <div class="blessing">${ganesh}<div class="devanagari"><s></s>${e(W.opening)}<s></s></div></div>
   ${names}${when}
 </div>
 <button id="pull" aria-label="${e(W.pull)}">
   <canvas id="satin" aria-hidden="true"></canvas>
   <span>${e(W.pull)}<i></i></span>
 </button>`;
$("#hero").innerHTML = `
 ${image(A.garden, "garden")}${image(A.couple, "couple")}
 <div class="canopy">${corner()}${corner(true)}</div>
 <div class="flock">${dove.repeat(3)}</div>
 <div class="blessing">${ganesh}<div class="devanagari">${e(W.prayer)}</div></div>
 ${names}${when}
 <button class="pill" data-go="invitation">${e(W.next)}<i></i></button>
 <button class="round" id="restart" title="${e(W.labels.replay)}" aria-label="${e(W.labels.replay)}">↺</button>`;
function family(person) {
  return `<div><div class="person">${e(person.name)}</div><div class="surname">${e(person.family)}</div>
 <i>${e(person.relation)}</i><div>${person.parents.map(e).join(" &amp;<br>")}</div></div>`;
}
$("#invitation").innerHTML =
  sprig(false) +
  title(W.invitation) +
  `
 <article class="book">
  <div class="paper">
   ${corner()}${corner(true)}
   <i>${e(W.salutation)}</i><p>${e(W.note)}</p>
   <div class="families">${family(bride)}<span>&amp;</span>${family(groom)}</div>
   <i>${e(W.love)}</i><div class="signature">${e(W.signature)}</div>
  </div>
  <div class="cover">${textile()}<div class="bookband"></div><div class="seal">${ganesh}</div></div>
 </article>`;
function makeCalendar() {
  const day = dateObj(W.day),
    year = day.getFullYear(),
    month = day.getMonth(),
    count = new Date(year, month + 1, 0).getDate(),
    offset = new Date(year, month, 1).getDay();
  const labels = range(
    7,
    (i) =>
      `<small>${new Date(2024, 8, 1 + i).toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 2)}</small>`,
  );
  return (
    sprig(true) +
    title(W.calendar) +
    `
 <div class="calendarPage">
   <div class="wax">${monogram}</div>
   <div class="month"><em>${fmt(W.day, { month: "long" })}</em> ${year}</div>
   <div class="grid">${labels}${"<span></span>".repeat(offset)}${range(count, (i) => `<span data-day="${i + 1}" style="--i:${i}">${i + 1}</span>`)}
   ${svg("0 0 56 54", '<path d="M28 50C21 43 2 30 2 15C2 1 20-3 28 10C36-3 54 1 54 15C54 30 35 43 28 50Z" stroke="#990f48" fill="none" stroke-width="2.65" stroke-linejoin="round"/>', "heart")}</div>
   <div class="finalDate">${plan}</div>
 </div>${link("all")}`
  );
}
$("#calendar").innerHTML = makeCalendar();
$("#celebrations").innerHTML =
  title(W.celebrations) +
  W.events
    .map(
      (ev, i) => `
 <article id="event${i}" class="event" style="--ink:${ev.ink}">
   ${sprig(i % 2 === 1)}${butterfly}${fan(ev, i)}
   <div class="info">
    <h3>${e(ev.name)}</h3>
    <div class="clock">${fmt(ev.day, { weekday: "short" })} ${fmt(ev.day, { day: "numeric", month: "long" })}<b></b>${time(ev.at)}</div>
    <div class="place">${e(ev.venue || W.venue)}</div>
    <p>${e(ev.note)}</p>${link(i)}<div class="strand"></div>
   </div>
 </article>`,
    )
    .join("");
$("#moments").innerHTML =
  title(W.moments) +
  W.photos
    .map(
      (photo, i) => `
 <figure id="photo${i}">${sprig(i % 2 === 0)}
  <div class="frame">${image(photo.file, "photo", e(photo.caption), true)}${veil()}${ornament}</div>
  <div class="pins"><i></i><i></i></div>
  <figcaption>${e(photo.caption)}</figcaption>
 </figure>`,
    )
    .join("");
$("#attire").innerHTML =
  title(W.attire) +
  `
 ${butterfly}${sprig(false)}<div class="rings">${W.rings.map((color, i) => `<i style="--metal:${color};--i:${i};--y:${Math.sin((Math.PI * i) / (W.rings.length - 1)) * 5}cqw"></i>`).join("")}</div>
 <div class="looks">${W.outfits.map(([label, text]) => `<div><em>${e(label)}</em><span>${e(text)}</span></div>`).join("")}</div>`;
$("#venue").innerHTML =
  sprig(true) +
  title([W.meet, W.city]) +
  `
 <a target="_blank" rel="noopener" href="${e(url)}" class="hotel" aria-label="${e(W.directionsButton)}">${image(A.hotel, "", "", true)}<i></i></a>
 <div class="address"><h3>${e(W.venue)}</h3><p>${W.address.map(e).join("<br>")}</p>
 <i>${e(W.directions)}</i><a class="link" href="${e(url)}" target="_blank" rel="noopener">${e(W.directionsButton)}</a></div>`;
const R = W.rsvp;
$("#reply").innerHTML =
  title(W.reply) +
  `<div class="deadline">${e(W.deadline)}</div>
 <form autocomplete="on">
 <div class="decoration">${image(A.lace, "lace", "", true)}${pearlSwag}${ornament}</div>
 <h3>${e(R.dear)} ${e(bride.name)} &amp; ${e(groom.name)},</h3>
 <label>${e(R.name)}<input required type="text" name="guest" maxlength="90" autocomplete="name" pattern=".*\\S.*"></label>
 <p>${e(R.join)}</p>
 <div class="choices">${[R.yes, R.no].map((text, i) => `<label><input type="radio" name="going" value="${i}" ${i ? "" : "checked"}>${e(text)}</label>`).join("")}</div>
 <fieldset>
 <legend>${e(R.guests)} <i>${e(R.including)}</i></legend>
 <div class="counter"><button type="button" aria-label="${e(R.less)}">−</button><output>1</output><button type="button" aria-label="${e(R.more)}">+</button></div>
 <p>${e(R.choose)}</p>
 ${W.events.map((ev) => `<label><input type="checkbox" name="celebration" value="${e(ev.name)}">${e(ev.name)}<span></span><i>${short(ev.day)}</i></label>`).join("")}
 </fieldset>
 <label>${e(R.wish)} <i>${e(R.optional)}</i><textarea name="wish" rows="2" maxlength="600"></textarea></label>
 <button class="submit">${e(R.preview)}</button>
 <small>${e(R.info)}</small>
 </form>`;
$("#farewell").innerHTML =
  `<div class="finalBow">${image(A.bow, "bowArt", "", true)}${ornament}</div><i>${e(W.goodbye)}</i>${names}
<button class="link" data-replay>${e(W.again)}</button>${image(A.border, "border", "", true)}`;
