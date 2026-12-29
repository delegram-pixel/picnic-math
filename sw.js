/* ==========================================================================
   Picnic Math — service worker: offline app shell + voice clips + quiet updates
   Bump CACHE when the list of app files or voice clips changes.
   ========================================================================== */
'use strict';

const CACHE = 'picnic-math-v2';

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
  './js/voice-map.js',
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
  './assets/fonts/nunito-latin.woff2',
  './assets/voice/add-full-7-3-fill.mp3',
  './assets/voice/add-full-7-3-none.mp3',
  './assets/voice/add-full-7-3-rounds.mp3',
  './assets/voice/add-full-7-3-share.mp3',
  './assets/voice/add-full-7-3-three.mp3',
  './assets/voice/add-full-7-3-two.mp3',
  './assets/voice/add-full-8-2-fill.mp3',
  './assets/voice/add-full-8-2-none.mp3',
  './assets/voice/add-full-8-2-rounds.mp3',
  './assets/voice/add-full-8-2-share.mp3',
  './assets/voice/add-full-8-2-three.mp3',
  './assets/voice/add-full-8-2-two.mp3',
  './assets/voice/add-full-9-1-fill.mp3',
  './assets/voice/add-full-9-1-none.mp3',
  './assets/voice/add-full-9-1-rounds.mp3',
  './assets/voice/add-full-9-1-share.mp3',
  './assets/voice/add-full-9-1-three.mp3',
  './assets/voice/add-full-9-1-two.mp3',
  './assets/voice/add-prompt-blueberry-1.mp3',
  './assets/voice/add-prompt-blueberry-2.mp3',
  './assets/voice/add-prompt-blueberry-3.mp3',
  './assets/voice/add-prompt-clementine-1.mp3',
  './assets/voice/add-prompt-clementine-2.mp3',
  './assets/voice/add-prompt-clementine-3.mp3',
  './assets/voice/add-prompt-eq-1-1.mp3',
  './assets/voice/add-prompt-eq-1-2.mp3',
  './assets/voice/add-prompt-eq-1-3.mp3',
  './assets/voice/add-prompt-eq-2-1.mp3',
  './assets/voice/add-prompt-eq-2-2.mp3',
  './assets/voice/add-prompt-eq-2-3.mp3',
  './assets/voice/add-prompt-eq-3-1.mp3',
  './assets/voice/add-prompt-eq-3-2.mp3',
  './assets/voice/add-prompt-eq-3-3.mp3',
  './assets/voice/add-prompt-eq-4-1.mp3',
  './assets/voice/add-prompt-eq-4-2.mp3',
  './assets/voice/add-prompt-eq-4-3.mp3',
  './assets/voice/add-prompt-eq-5-1.mp3',
  './assets/voice/add-prompt-eq-5-2.mp3',
  './assets/voice/add-prompt-eq-5-3.mp3',
  './assets/voice/add-prompt-eq-6-1.mp3',
  './assets/voice/add-prompt-eq-6-2.mp3',
  './assets/voice/add-prompt-eq-6-3.mp3',
  './assets/voice/add-prompt-eq-7-1.mp3',
  './assets/voice/add-prompt-eq-7-2.mp3',
  './assets/voice/add-prompt-eq-8-1.mp3',
  './assets/voice/add-prompt-lime-1.mp3',
  './assets/voice/add-prompt-lime-2.mp3',
  './assets/voice/add-prompt-lime-3.mp3',
  './assets/voice/add-prompt-peach-1.mp3',
  './assets/voice/add-prompt-peach-2.mp3',
  './assets/voice/add-prompt-peach-3.mp3',
  './assets/voice/add-prompt-strawberry-1.mp3',
  './assets/voice/add-prompt-strawberry-2.mp3',
  './assets/voice/add-prompt-strawberry-3.mp3',
  './assets/voice/add-reset.mp3',
  './assets/voice/add-roll-1.mp3',
  './assets/voice/add-roll-2.mp3',
  './assets/voice/add-roll-3.mp3',
  './assets/voice/add-start.mp3',
  './assets/voice/count-1.mp3',
  './assets/voice/count-10.mp3',
  './assets/voice/count-2.mp3',
  './assets/voice/count-3.mp3',
  './assets/voice/count-4.mp3',
  './assets/voice/count-5.mp3',
  './assets/voice/count-6.mp3',
  './assets/voice/count-7.mp3',
  './assets/voice/count-8.mp3',
  './assets/voice/count-9.mp3',
  './assets/voice/share-almost.mp3',
  './assets/voice/share-fair-1-fill.mp3',
  './assets/voice/share-fair-1-none.mp3',
  './assets/voice/share-fair-1-rounds.mp3',
  './assets/voice/share-fair-1-share.mp3',
  './assets/voice/share-fair-1-three.mp3',
  './assets/voice/share-fair-1-two.mp3',
  './assets/voice/share-fair-2-fill.mp3',
  './assets/voice/share-fair-2-none.mp3',
  './assets/voice/share-fair-2-rounds.mp3',
  './assets/voice/share-fair-2-share.mp3',
  './assets/voice/share-fair-2-three.mp3',
  './assets/voice/share-fair-2-two.mp3',
  './assets/voice/share-fair-3-fill.mp3',
  './assets/voice/share-fair-3-none.mp3',
  './assets/voice/share-fair-3-rounds.mp3',
  './assets/voice/share-fair-3-share.mp3',
  './assets/voice/share-fair-3-three.mp3',
  './assets/voice/share-fair-3-two.mp3',
  './assets/voice/share-fair-4-fill.mp3',
  './assets/voice/share-fair-4-none.mp3',
  './assets/voice/share-fair-4-rounds.mp3',
  './assets/voice/share-fair-4-share.mp3',
  './assets/voice/share-fair-4-three.mp3',
  './assets/voice/share-fair-4-two.mp3',
  './assets/voice/share-fair-5-fill.mp3',
  './assets/voice/share-fair-5-none.mp3',
  './assets/voice/share-fair-5-rounds.mp3',
  './assets/voice/share-fair-5-share.mp3',
  './assets/voice/share-fair-5-three.mp3',
  './assets/voice/share-fair-5-two.mp3',
  './assets/voice/share-fair-6-fill.mp3',
  './assets/voice/share-fair-6-none.mp3',
  './assets/voice/share-fair-6-rounds.mp3',
  './assets/voice/share-fair-6-share.mp3',
  './assets/voice/share-fair-6-three.mp3',
  './assets/voice/share-fair-6-two.mp3',
  './assets/voice/share-fair-7-fill.mp3',
  './assets/voice/share-fair-7-none.mp3',
  './assets/voice/share-fair-7-rounds.mp3',
  './assets/voice/share-fair-7-share.mp3',
  './assets/voice/share-fair-7-three.mp3',
  './assets/voice/share-fair-7-two.mp3',
  './assets/voice/share-fair-8-fill.mp3',
  './assets/voice/share-fair-8-none.mp3',
  './assets/voice/share-fair-8-rounds.mp3',
  './assets/voice/share-fair-8-share.mp3',
  './assets/voice/share-fair-8-three.mp3',
  './assets/voice/share-fair-8-two.mp3',
  './assets/voice/share-intro-1.mp3',
  './assets/voice/share-intro-2.mp3',
  './assets/voice/share-intro-3.mp3',
  './assets/voice/share-intro-4.mp3',
  './assets/voice/share-intro-5.mp3',
  './assets/voice/share-intro-6.mp3',
  './assets/voice/share-intro-7.mp3',
  './assets/voice/share-intro-8.mp3',
  './assets/voice/share-keep.mp3',
  './assets/voice/share-tidy.mp3',
  './assets/voice/ui-sound-on.mp3'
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
