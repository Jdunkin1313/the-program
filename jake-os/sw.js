// Both historical Jake OS worker URLs use this same scoped navigation handler.
const root = new URL('./', self.location.href);
const page = new URL('index.html', root);
const cacheName = 'jake-os-navigation-v1';
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.mode !== 'navigate' || req.method !== 'GET' ||
      url.origin !== root.origin || ![root.pathname,page.pathname].includes(url.pathname)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(req, {cache:'no-store'});
      if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
        try { await (await caches.open(cacheName)).put(page.href, response.clone()); } catch {}
      }
      return response;
    } catch (error) {
      const saved = await caches.match(page.href,{cacheName});
      if (saved) return saved;
      throw error;
    }
  })());
});
