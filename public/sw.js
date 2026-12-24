// Placeholders are filled by scripts/precache.mjs after each export.
const VERSION = '__VERSION__';
const FILES = ['__FILES__'];
// Other projects share this origin on GitHub Pages: only touch caches with our prefix.
const PREFIX = 'panchis-';
const CACHE = PREFIX + VERSION;
// new URL() encodes like the browser does when it requests a file: brackets in "[id]-….js" stay as they are.
const url = path => new URL(path, self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(f => new Request(url(f), { cache: 'reload' })))));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))));
});

async function page(request) {
  try {
    return await fetch(request);
  } catch {
    const cache = await caches.open(CACHE);
    const path = request.url.split(/[?#]/)[0].replace(/\/$/, '');
    return (await cache.match(`${path}.html`)) ?? (await cache.match(url('index.html')));
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(request.mode === 'navigate' ? page(request) : caches.open(CACHE).then(c => c.match(request)).then(hit => hit ?? fetch(request)));
});
