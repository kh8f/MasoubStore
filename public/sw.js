/* ==========================================================================
   MaSoub Store — offline-first service worker (zero build)
   Strategy: precache the app shell, network-first for same-origin assets,
   network-first for navigations with an offline fallback to index.html.
   ========================================================================== */
const VERSION = 'msb-v3.0.0';
const SHELL = VERSION + '-shell';
const RUNTIME = VERSION + '-runtime';

const PRECACHE = [
  './',
  './index.html',
  './admin.html',
  './manifest.json',
  './og-image.svg',
  './logo-mark.svg',
  './icon-512.png',
  './favicon-48.png',
  './css/base.css',
  './css/store.css',
  './css/admin.css',
  './js/logo.js',
  './js/data.js',
  './js/i18n.js',
  './js/storage.js',
  './js/security.js',
  './js/artwork.js',
  './js/effects.js',
  './js/qrcode.js',
  './js/store.js',
  './js/admin.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL).then(cache =>
      Promise.allSettled(PRECACHE.map(url => cache.add(new Request(url, { cache: 'reload' }))))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== SHELL && k !== RUNTIME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Navigations: fresh HTML when online, cached shell when offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(RUNTIME).then(c => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(async () => {
          return (await caches.match(req)) ||
            (await caches.match('./index.html')) ||
            (await caches.match('./')) ||
            new Response('<h1>غير متصل | Offline</h1>', {
              status: 503,
              headers: { 'Content-Type': 'text/html; charset=utf-8' }
            });
        })
    );
    return;
  }

  // Same-origin assets: network-first so a new deploy is visible immediately;
  // fall back to cache only when offline. (Cache-first here caused visitors to
  // keep seeing stale CSS/JS after every update.)
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(RUNTIME).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then(cached => cached || Response.error()))
    );
    return;
  }

  // Cross-origin (Google Fonts): stale-while-revalidate.
  event.respondWith(
    caches.match(req).then(cached => {
      const network = fetch(req).then(res => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(RUNTIME).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
