// Rupee diary service worker: lets the app open offline.
const CACHE = 'rupee-diary-v0.1-d6833231';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('rupee-diary-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Open from cache first for speed, then refresh the cache in the background so the next open has any update.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const fetching = fetch(req).then(res => { if (res && res.ok && (res.type === 'basic' || res.type === 'cors')) cache.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || fetching;
  }));
});
