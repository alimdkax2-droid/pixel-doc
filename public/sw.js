/*
 * Pixel Doc service worker.
 *
 * Strategy:
 *  - App shell is precached on install (relative URLs so it also works when the
 *    game is hosted from a sub-path such as GitHub Pages project sites).
 *  - Same-origin GET requests are cache-first with a network fallback, so the
 *    hashed JS/CSS/font bundles are available offline after the first visit.
 *  - Navigations are network-first with an offline fallback to the cached shell.
 *  - The Studio API is never cached (it is POST-only and server-side).
 *
 * Bump CACHE_VERSION when the shell changes in a way that must invalidate.
 */
const CACHE_VERSION = 'pixel-doc-v1';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.svg',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    // The build emits sw-precache.json listing every hashed asset.
    let files = SHELL;
    try {
      const res = await fetch('./sw-precache.json', { cache: 'no-store' });
      if (res.ok) {
        const manifest = await res.json();
        if (Array.isArray(manifest?.files)) files = manifest.files;
      }
    } catch {
      // Fall back to the static shell list.
    }
    // A missing optional file must not break the install.
    await Promise.all(files.map((url) => cache.add(url).catch(() => undefined)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/api/')) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put('./index.html', copy)).catch(() => undefined);
          return res;
        })
        .catch(async () => (await caches.match('./index.html')) ?? (await caches.match('./')) ?? Response.error()),
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreVary: true }).then((hit) => {
      if (hit) return hit;
      // Fall back to a URL-only lookup: module-script requests are CORS-mode and
      // can carry different `Vary` headers than the precached copy.
      return caches.match(new URL(req.url).pathname, { ignoreVary: true }).then((byUrl) => {
        if (byUrl) return byUrl;
        return fetch(req).then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy)).catch(() => undefined);
          }
          return res;
        });
      });
    }),
  );
});
