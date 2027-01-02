const music = $("#music"),
  sound = $("#sound"),
  dialog = $("#dialog"),
  inside = $("#inside");
function musicOn() {
  music.play().catch(() => sound.setAttribute("aria-pressed", "false"));
}
sound.onclick = () => (music.paused ? musicOn() : music.pause());
music.onpause = music.onplaying = () => {
  sound.setAttribute("aria-pressed", String(!music.paused));
  sound.classList.toggle("playing", !music.paused);
};
function to(id) {
  dialog.close();
  if (id === "event0") id = "celebrations";
  $("#" + id).scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth", block: "start" });
}
function nav() {
  const items = [
    ["hero", bride.name + " & " + groom.name],
    ["invitation", W.invitation.join(" ")],
    ["calendar", W.calendar.join(" ")],
    ...W.events.map((item, i) => ["event" + i, item.name]),
    ["moments", W.moments.join(" ")],
    ["attire", W.attire.join(" ")],
    ["venue", W.venue],
    ["reply", W.reply.join(" ")],
  ];
  inside.innerHTML =
    "<h3>" +
    monogram +
    "</h3>" +
    items.map(([id, label]) => `<button data-go="${id}">${e(label)}</button>`).join("") +
    `<button data-replay>${e(W.labels.replay)}</button><button data-tour>${e(W.labels.tour)}</button>`;
  dialog.showModal();
}
$("#menu").onclick = nav;
$("#close").onclick = () => dialog.close();
dialog.onclick = (ev) => {
  if (ev.target === dialog) dialog.close();
};
function restart(tour = false) {
  dialog.close();
  music.currentTime = 0;
  begin(tour, true);
}
$("#restart").onclick = () => restart();
// Local downloads only. The calendar includes times converted from IST to UTC.
function saveCalendar(id) {
  const stamp = (date) => date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const utc = (d, t) => stamp(new Date(d + "T" + t + ":00+05:30"));
  const esc = (s) =>
    s.replaceAll("\\", "\\\\").replaceAll(";", "\\;").replaceAll(",", "\\,").replaceAll("\n", "\\n");
  const evs = id === "all" ? W.events : [W.events[Number(id)]];
  const calendar = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Invitation//Celebrations//EN",
    "CALSCALE:GREGORIAN",
    ...evs.flatMap((item) => [
      "BEGIN:VEVENT",
      "UID:" +
        encodeURIComponent(bride.name + "-" + groom.name + "-" + item.name + item.day) +
        "@invite.local",
      "DTSTAMP:" + stamp(new Date()),
      "SUMMARY:" + esc(item.name + " | " + bride.name + " & " + groom.name),
      "LOCATION:" + esc([item.venue || W.venue, ...W.address].join(" ")),
      "DTSTART:" + utc(item.day, item.at),
      "DTEND:" + utc(item.day, item.end),
      "DESCRIPTION:" + esc(item.note),
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([calendar], { type: "text/calendar;charset=utf-8" }));
  a.download = (id === "all" ? W.labels.calendar : evs[0].name) + ".ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 6000);
}
document.addEventListener("click", (ev) => {
  const el = ev.target.closest("button");
  if (!el) return;
  const data = el.dataset;
  if ("go" in data) to(data.go);
  if ("tour" in data) restart(true);
  if ("replay" in data) restart();
  if ("save" in data) saveCalendar(data.save);
});
const form = $("form"),
  amount = $("output"),
  [minus, plus] = all(".counter button");
function count(n) {
  amount.value = String(Math.max(1, n));
  minus.disabled = n <= 1;
}
count(1);
minus.onclick = () => count(Number(amount.value) - 1);
plus.onclick = () => count(Number(amount.value) + 1);
form.onchange = () => {
  $("fieldset").hidden = form.elements.going.value === "1";
};
form.onsubmit = (event) => {
  event.preventDefault();
  const data = new FormData(form),
    yes = data.get("going") === "0";
  const lines = [
    data.get("guest").trim(),
    yes ? R.yes : R.no,
    yes ? R.guests + " · " + amount.value : "",
    yes ? data.getAll("celebration").join(", ") : "",
    data.get("wish").trim(),
    R.info,
  ];
  inside.innerHTML =
    "<h3>" +
    monogram +
    "</h3><p>" +
    lines.filter(Boolean).map(e).join("<br><br>") +
    '</p><br><button id="edit">' +
    e(R.edit) +
    "</button>";
  $("#edit").onclick = () => dialog.close();
  dialog.showModal();
};
// Shrink only when a replacement name would exceed the available space.
function fit() {
  all(".names,.person,.info h3,.when").forEach((el) => {
    el.style.fontSize = "";
    const base = parseFloat(getComputedStyle(el).fontSize);
    if (!el.clientWidth) return;
    let width = el.scrollWidth;
    if (el.matches(".names")) {
      width =
        Array.from(el.children).reduce((sum, node) => sum + node.offsetWidth, 0) +
        2 * parseFloat(getComputedStyle(el).columnGap);
    }
    if (width > el.clientWidth) el.style.fontSize = (base * 0.96 * el.clientWidth) / width + "px";
  });
}
history.scrollRestoration = "manual";

window.addEventListener("resize", fit);
fit();
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(fit).catch(() => {});
}
async function startInvitation() {
  const waitFonts =
    document.fonts && document.fonts.ready
      ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 200))])
      : Promise.resolve();
  await Promise.all([silk.ready, waitFonts]);
  if (!silk.compile()) {
    const note = $("#loadNote");
    if (note) {
      note.hidden = false;
      note.style.display = "grid";
      note.textContent =
        "The bow and curtain files could not load. Extract the entire ZIP and open index.html in Chrome.";
    }
    return;
  }
  document.body.classList.remove("loading");
  fit();
  if (document.getElementById("tuner")) return setupTuner();
  begin(M.tourByDefault || new URLSearchParams(location.search).has("tour"));
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startInvitation, { once: true });
} else {
  startInvitation();
}
