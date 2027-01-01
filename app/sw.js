// Cloud 9 service worker: keeps the app working offline.
// Bump VERSION on every release so phones pick up the new files.
const VERSION = 'cloud9-1.3.0-studio34';
// The text reader for scanned pages (ocr/, 12 MB) is not fetched with the app but on the first scan, and it stays
// through updates. Bump this only when the engine or its languages change; read.js itself goes with the app.
const READER = 'cloud9-reader-1';
const isReader = (url) => /\/ocr\/(?!read\.js)/.test(url);
// What the mascot wears (wear/, 3 MB) stays through updates too. Bump this when the models or their pictures change.
const WARDROBE = 'cloud9-wear-1';
const isWear = (url) => /\/wear\//.test(url);
const WEAR = ['./wear/pictures.json', ...[5, 6, 8].map((id) => `./wear/extra-${id}-flat.webp`),
  ...[1, 2, 5, 7].map((id) => `./wear/extra-${id}-front.webp`),
  ...['hat', 'item', 'extra'].flatMap((group) => [1, 2, 3, 4, 5, 6, 7, 8].flatMap((id) => [`./wear/${group}-${id}.bin`, `./wear/${group}-${id}.webp`]))];
const CORE = [
  './',
  './index.html',
  './lang.js',
  './studio.js',
  './orbit.html',
  './orbit.js',
  './orbit-shapes.js',
  './orbit-view.js',
  './orbit-wear.js',
  './orbit-live.js',
  './studio.css',
  './icons/orbit.svg',
  './icons/mascot-moon.svg',
  './icons/mascot-cloud.svg',
  './icons/mascot-star.svg',
  './icons/mascot-comet.svg',
  './icons/mascot-cosmic-cat.svg',
  './manifest.webmanifest',
  './ocr/read.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/icon-maskable-512.png',
  './icons/cloud9-light.svg',
  './icons/cloud9-dark.svg',
  './icons/cloud9-blue.svg',
  './icons/cloud9-red.svg',
  './icons/cloud9-yellow.svg',
  './icons/cloud9-monochrome.svg',
  './fonts/golos-latin.woff2',
  './fonts/golos-latin-ext.woff2',
  './fonts/golos-cyrillic.woff2',
  './fonts/golos-cyrillic-ext.woff2',
  './fonts/jbmono-latin.woff2',
  './fonts/jbmono-latin-ext.woff2',
  './fonts/jbmono-cyrillic.woff2',
  './fonts/jbmono-cyrillic-ext.woff2',
  './fonts/sourceserif-latin.woff2',
  './fonts/sourceserif-latin-ext.woff2',
  './fonts/sourceserif-cyrillic.woff2',
  './fonts/sourceserif-cyrillic-ext.woff2',
  './fonts/sourceserif-italic-latin.woff2',
  './fonts/sourceserif-italic-latin-ext.woff2',
  './fonts/sourceserif-italic-cyrillic.woff2',
  './fonts/sourceserif-italic-cyrillic-ext.woff2',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
  // The app works without these: what does not come now comes when it is put on
  e.waitUntil(caches.open(WARDROBE).then(async (c) => {
    const kept = (await c.keys()).map((req) => req.url);
    await Promise.allSettled(WEAR.filter((file) => !kept.includes(new URL(file, self.location.href).href)).map((file) => c.add(file)));
  }));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => ![VERSION, READER, WARDROBE].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// App pages: network first (fresh after an update), fall back to cache offline.
// Everything else (icons, fonts): cache first.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // The Orbit iframe has its own cached document and must never replace the app shell.
  if (req.mode === 'navigate' && req.url !== new URL('./orbit.html', self.location.href).href) {
    e.respondWith(
      fetch(req)
        .then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put('./index.html', copy)); return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok && (new URL(req.url).origin === location.origin || req.url.includes('fonts.g'))) {
        const copy = res.clone(); caches.open(isReader(req.url) ? READER : isWear(req.url) ? WARDROBE : VERSION).then((c) => c.put(req, copy));
      }
      return res;
    }))
  );
});
