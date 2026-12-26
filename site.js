// Fills in the version, the prices and the contact link from the same two files the app reads.
"use strict";
const base = document.currentScript.src.replace(/site\.js.*$/, "");
const all = name => document.querySelectorAll("[data-" + name + "]");
const get = address => fetch(address, { cache: "no-cache" }).then(r => { if (!r.ok) throw r.status; return r.json(); });
const baht = n => "฿" + n.toLocaleString("th-TH");

get(base + "latest.json").then(app => {
  if (!app.url.startsWith("https://")) return;
  all("download").forEach(a => { a.href = app.url; a.removeAttribute("aria-disabled"); a.textContent = "ดาวน์โหลด APK"; });
  all("version").forEach(e => { e.textContent = "เวอร์ชัน " + app.versionName + " · " + (app.size / 1048576).toFixed(1) + " MB"; });
  all("sha").forEach(e => { e.textContent = app.sha256; e.closest("[hidden]")?.removeAttribute("hidden"); });
}).catch(() => {});

get(base + "pay.json").then(pay => {
  const open = pay.open && Object.values(pay.plans).some(p => p > 0);
  all("price").forEach(e => { const price = pay.plans[e.dataset.price]; e.textContent = price ? baht(price) : ""; e.closest(".card").hidden = !price; });
  all("open").forEach(e => { e.hidden = !open; });
  all("closed").forEach(e => { e.hidden = open; });
  // Nobody is told to write to us before there is an address to write to.
  if (pay.contact.url.startsWith("https://")) { all("reach").forEach(e => { e.hidden = false; }); all("contact").forEach(a => { a.href = pay.contact.url; a.textContent = "ติดต่อเราทาง " + (pay.contact.name || "แชต"); a.hidden = false; }); }
}).catch(() => {});

// Free minutes per day: one setting for the iPhone and the Android app.
if (all("minutes").length) get(new URL("/jnplay-config/config.json", location.origin).href).then(c => { if (c.browsingMinutes > 0) all("minutes").forEach(e => { e.textContent = c.browsingMinutes + " นาที/วัน"; }); }).catch(() => {});
