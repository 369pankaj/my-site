const CACHE_VERSION = '__CACHE_VERSION__';
const SHELL_CACHE = `pa-shell-${CACHE_VERSION}`;
const PRECACHE_URLS = ['/en/', '/en/offline/', '/bn/offline/', '/hi/offline/', '/manifest.webmanifest', '/icons/icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== SHELL_CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Immutable hashed Astro assets & self-hosted fonts: Cache-First
  if (url.pathname.startsWith('/_astro/') || url.pathname.startsWith('/fonts/')) {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }))
    );
    return;
  }

  // HTML pages, search indexes, and citation/molecule data: Network-First (3s timeout) so citation freshness is never stuck
  event.respondWith(
    Promise.race([
      fetch(req),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 3000)),
    ])
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        if (req.mode === 'navigate') {
          const loc = url.pathname.startsWith('/bn/') ? 'bn' : url.pathname.startsWith('/hi/') ? 'hi' : 'en';
          return (await caches.match(`/${loc}/offline/`)) || (await caches.match('/en/offline/'));
        }
        return new Response('Offline', { status: 503 });
      })
  );
});
