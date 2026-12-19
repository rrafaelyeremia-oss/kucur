"use strict";

const SHELL_CACHE = "buthak-navigator-shell-v31";
const root = new URL("./", self.registration.scope);
const mapPage = new URL("buthak-hirarc-gis.html", root);
const files = [
  "assets/pos.js", "assets/pos/basecamp.jpg", "assets/pos/pintu-rimba.jpg",
  "assets/pos/pos-1.webp", "assets/pos/bayangan-2.jpg", "assets/pos/pos-2.png",
  "assets/pos/pos-3.jpg", "assets/pos/bayangan-4.jpg", "assets/pos/pos-4.jpg",
  "assets/pos/pos-5.webp", "assets/pos/puncak.png",
  "assets/lora-latin-wght-normal.woff2", "assets/lora-latin-wght-italic.woff2",
  "assets/plus-jakarta-sans-latin-wght-normal.woff2",
  "buthak-hirarc-gis.html", "buthak-bg-659201940.webp", "assets/mwl.png", "assets/basecamp-kelor.png",
  "assets/alam.css", "assets/alam.js", "assets/jejak.js", "assets/acuan.js", "assets/peta.css", "assets/peta.js",
  "buthak_3d_landcover.png", "buthak_3d_landcover.json",
  "segmen-buthak-osm.geojson", "jalur_lain_buthak.geojson"
];
const urls = new Set(files.map(file => new URL(file, root).href));

self.addEventListener("install", event => {
  event.waitUntil(caches.open(SHELL_CACHE)
    .then(cache => cache.addAll([...urls].map(url => new Request(url, { cache:"reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys()
    .then(names => Promise.all(names
      .filter(name => name.startsWith("buthak-navigator-shell-") && name !== SHELL_CACHE)
      .map(name => caches.delete(name))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  url.search = "";
  url.hash = "";
  // Keep the portal and registration online. When the network is gone, only the map is available.
  if (request.mode === "navigate" && (url.href === root.href || url.href === new URL("index.html", root).href)) {
    event.respondWith(fetch(request).catch(() => caches.open(SHELL_CACHE).then(cache => cache.match(mapPage.href))));
    return;
  }
  const key = url.href === new URL("buthak-hirarc-gis",root).href ? mapPage.href : url.href;
  if (!urls.has(key)) return;
  event.respondWith(caches.open(SHELL_CACHE)
    .then(cache => cache.match(key))
    .then(hit => hit || fetch(request)));
});
