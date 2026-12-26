// Fills in the version, the prices and the ways to reach us, and moves the few things on the pages that move.
"use strict";
const base = document.currentScript.src.replace(/site\.js.*$/, "");
// The app reads version and prices from this address. A copy of the website on another host reads the same files, so it never shows old ones.
const MAIN = "https://jownuer48.github.io/jnplay-drive-android/";
const SHARED = "https://jownuer48.github.io/jnplay-config/config.json";   // free minutes per day: one setting for the iPhone and the Android app
const APK = "https://github.com/Jownuer48/jnplay-drive-android/releases/latest";

const all = name => document.querySelectorAll("[data-" + name + "]");
const one = what => document.querySelector(what);
const get = address => fetch(address, { cache: "no-cache" }).then(r => { if (!r.ok) throw r.status; return r.json(); });
const trying = /^(file:|https?:\/\/(localhost|127\.|10\.|192\.168\.|\[::1\]))/.test(base);
const info = name => trying || base === MAIN ? get(base + name) : get(MAIN + name).catch(() => get(base + name));
const baht = n => "฿" + n.toLocaleString("th-TH");
const LETTER = ["รุ่นมือถือและเวอร์ชัน Android: ", "รุ่นรถหรือจอ: ", "ต่อแบบสายหรือไร้สาย: ", "ปัญหาที่เจอ: ", "", "(แนบรูปหน้าจอได้)"].join("\r\n");
let apk = APK;

info("latest.json").then(app => {
  if (!app.url.startsWith("https://")) return;
  apk = app.url; all("download").forEach(a => { a.href = apk; });
  all("version").forEach(e => { e.textContent = "เวอร์ชัน " + app.versionName + " · " + (app.size / 1048576).toFixed(1) + " MB · "; });
  all("sha").forEach(e => { e.textContent = app.sha256; e.closest("[hidden]")?.removeAttribute("hidden"); });
}).catch(() => {});

info("pay.json").then(pay => {
  const open = pay.open && Object.values(pay.plans).some(p => p > 0);
  all("price").forEach(e => { const price = pay.plans[e.dataset.price]; e.textContent = price ? baht(price) : ""; e.closest(".card").hidden = !price; });
  all("open").forEach(e => { e.hidden = !open; });
  all("closed").forEach(e => { e.hidden = open; });
  // The contact page
  const { line, email } = pay.contact;
  if (line) all("line").forEach(a => { a.href = line; a.closest(".card").hidden = false; });
  if (email) all("mail").forEach(a => { a.href = "mailto:" + email + "?subject=" + encodeURIComponent("JN-PLAY Drive (Android)") + "&body=" + encodeURIComponent(LETTER); a.closest(".card").hidden = false; });
  all("address").forEach(e => { e.textContent = email; });
  all("copy").forEach(b => { b.onclick = async () => { await navigator.clipboard.writeText(email); b.textContent = "คัดลอกแล้ว"; }; });
}).catch(() => all("failed").forEach(e => { e.hidden = false; }));

// A message to fill in, ready for the chat. Where a page may not copy by itself, the words are marked instead.
all("take").forEach(b => { const words = document.getElementById(b.dataset.take); b.hidden = false; b.onclick = () => navigator.clipboard.writeText(words.textContent).then(() => { b.textContent = "คัดลอกแล้ว"; }, () => getSelection().selectAllChildren(words)); });

if (all("minutes").length) get(SHARED).then(c => { if (c.browsingMinutes > 0) all("minutes").forEach(e => { e.textContent = c.browsingMinutes; }); }).catch(() => {});

// The small browsers inside Facebook, Instagram and LINE often cannot save a file.
if (/FBAN|FBAV|FB_IAB|Instagram|Line\//.test(navigator.userAgent)) all("inside").forEach(e => { e.hidden = false; });

// Menu on phones
const menu = one(".menu");
if (menu) {
  document.addEventListener("click", e => { if (menu.open && (!menu.contains(e.target) || e.target.closest("a"))) menu.open = false; });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); } });
}

// One big car screen with four things to see. Without this script they stand one below the other.
const tabs = one(".tabs");
if (tabs) {
  const buttons = [...tabs.children], panes = buttons.map(b => document.getElementById(b.getAttribute("aria-controls")));
  const show = (n, focus) => buttons.forEach((b, i) => { const on = i === n; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; panes[i].classList.toggle("on", on); if (on && focus) b.focus(); });
  panes.forEach((p, i) => { p.setAttribute("role", "tabpanel"); p.setAttribute("aria-labelledby", buttons[i].id); p.querySelector("img").loading = "eager"; });
  buttons.forEach((b, i) => { b.onclick = () => show(i); });
  tabs.onkeydown = e => { const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (step) show((buttons.findIndex(b => b.tabIndex === 0) + step + buttons.length) % buttons.length, true); };
  tabs.hidden = false; tabs.nextElementSibling.classList.add("one"); show(0);
}

// Does it work with this phone and car? Everything is worked out here in the page, nothing is sent.
const check = one("form.check");
if (check) {
  const box = check.querySelector(".answer"), load = () => `<a class="button" href="${apk}">ดาวน์โหลด APK</a>`;
  const say = (kind, title, text, button = "") => { box.className = "answer " + kind; box.innerHTML = `<strong>${title}</strong><p>${text}</p>${button}`; };
  const answer = () => {
    const { phone, car } = Object.fromEntries(new FormData(check));
    if (phone === "apple") say("near", "ลงใน iPhone ไม่ได้", "ไฟล์ APK ใช้กับมือถือ Android เท่านั้น");
    else if (phone === "ask") say("", "ดูเวอร์ชันก่อน", "เปิด การตั้งค่า → เกี่ยวกับโทรศัพท์ แล้วดูเลขเวอร์ชัน Android บางรุ่นอยู่ในข้อมูลซอฟต์แวร์");
    else if (!phone || !car) { if (phone || car) { box.className = "answer"; box.innerHTML = `<p class="muted">เหลืออีกข้อเดียว</p>`; } }
    else if (car === "no") say("near", "ต้องมี Android Auto ก่อน", "แอปนี้ขึ้นจอรถผ่าน Android Auto อย่างเดียว ถ้าเปลี่ยนจอใหม่ ให้เลือกจอที่รองรับ");
    else if (phone === "old") say("near", "ฟังเพลงบนจอรถได้ แต่ยังดูวิดีโอไม่ได้", "บนจอรถจะมีแค่ JN-PLAY Audio สำหรับเพลงในคลังของคุณ" + (car === "knob" ? "" : " ถ้ามือถืออัปเดตเป็น Android 15 ได้ ก็เปิดเว็บและวิดีโอได้"));
    else if (car === "knob") say("near", "จอที่แตะไม่ได้ ยังเปิดแอปนี้ไม่ได้", "Android Auto ให้ใช้แอปตอนจอดเฉพาะจอสัมผัส จอที่ใช้แค่ปุ่มหมุนหรือทัชแพดจะไม่มีไอคอน แต่ยังเปิดเพลงในคลังจากมือถือ แล้วฟังผ่านลำโพงรถได้");
    else if (car === "ask") say("", "มือถือพร้อมแล้ว เหลือเช็กรถ", "ตอนจอดรถ เสียบสาย USB จากมือถือเข้ารถ ถ้ามีหน้าจอ Android Auto ขึ้นมาและแตะบนจอได้ แปลว่าน่าจะใช้ได้", load());
    else say("good", "น่าจะใช้ได้ครบ ทั้งเว็บและวิดีโอ", "ดูให้แน่ใจก่อนได้ ถ้าบนจอรถมีไอคอน GameSnacks เกมของ Google แปลว่ารถรองรับแอปที่ใช้ตอนจอด", load());
  };
  check.onchange = answer; check.onsubmit = e => e.preventDefault(); check.hidden = false; check.nextElementSibling.hidden = true;
  const pick = value => { if (check.querySelector("[name=phone]:checked")) return; const input = check.querySelector(`[value=${value}]`); input.checked = true; answer(); };
  if (/iPhone|iPad/.test(navigator.userAgent)) pick("apple");
  else navigator.userAgentData?.platform === "Android" && navigator.userAgentData.getHighEntropyValues(["platformVersion"]).then(v => { const n = parseInt(v.platformVersion); if (n >= 8) pick(n >= 15 ? "new" : "old"); }).catch(() => {});
}

// The small download bar on phones comes once the big button is out of sight, and leaves at the end of the page.
const stay = one(".stay");
if (stay && "IntersectionObserver" in window) {
  const seen = new Map(), watch = new IntersectionObserver(list => { list.forEach(e => seen.set(e.target, e.isIntersecting)); stay.classList.toggle("on", ![...seen.values()].some(Boolean)); });
  [one("#get"), one(".end .button"), one("footer")].forEach(e => watch.observe(e));
}

// The film on the car screen: only when the reader has not asked for less motion or less data, and always with a button to stop it.
const film = one("video[data-loop]"), still = one(".still"), net = navigator.connection || {};
if (film && !matchMedia("(prefers-reduced-motion: reduce)").matches && !net.saveData && !/2g|3g/.test(net.effectiveType || "")) addEventListener("load", () => {
  const button = () => { still.classList.toggle("paused", film.paused); still.setAttribute("aria-label", film.paused ? "เล่นวิดีโอในภาพ" : "หยุดวิดีโอในภาพ"); };
  let wanted = true; film.src = new URL(film.dataset.loop, base); film.onplaying = () => { film.classList.add("on"); still.hidden = false; button(); }; film.onpause = button;
  still.onclick = () => { wanted = film.paused; wanted ? film.play() : film.pause(); };
  new IntersectionObserver(([e]) => { if (!wanted) return; e.isIntersecting ? film.play().catch(() => {}) : film.pause(); }).observe(film);
});

// Lessons: one film at a time. Help: a link such as help/#samsung opens that question.
const films = document.querySelectorAll("video[controls]");
films.forEach(v => v.addEventListener("play", () => films.forEach(o => { if (o !== v) o.pause(); })));
const opened = () => { const d = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (d && d.tagName === "DETAILS") { d.open = true; d.scrollIntoView(); } };
opened(); addEventListener("hashchange", opened);
