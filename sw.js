/* ==========================================================================
   Picnic Math — service worker: offline app shell + quiet background updates
   Bump CACHE when the list of app files changes (or after big edits).
   ========================================================================== */
'use strict';

const CACHE = 'picnic-math-v1';

const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/base.css',
  './css/home.css',
  './css/game.css',
  './css/share.css',
  './css/overlays.css',
  './js/art.js',
  './js/audio.js',
  './js/core.js',
  './js/modals.js',
  './js/add.js',
  './js/share.js',
  './js/boot.js',
  './assets/favicon.svg',
  './assets/icons/icon-32.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/fonts/fraunces-latin.woff2',
  './assets/fonts/nunito-latin.woff2'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Pages: try the network first so updates appear right away, fall back to
  // the cached shell when offline (or on a flaky connection).
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put('./index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html', { ignoreSearch: true })
          .then((hit) => hit || caches.match('./')))
    );
    return;
  }

  // Everything else: serve from cache immediately, refresh quietly in the
  // background when online (stale-while-revalidate).
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const fromNetwork = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      if (cached) {
        event.waitUntil(fromNetwork.then(() => undefined, () => undefined));
        return cached;
      }
      return fromNetwork;
    })
  );
});
