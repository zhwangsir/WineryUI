const CACHE_NAME = 'wineryui-v2';
const urlsToCache = [
  '/index.html',
  '/docs.html',
  '/motion.html',
  '/ecosystem.html',
  '/theme.html',
  '/vanilla.html',
  '/favicon.svg',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', (event) => {
  const isHtml = event.request.headers.get('accept')?.includes('text/html');
  if (isHtml) {
    // Network-first for HTML pages to avoid stale cache
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
          return response;
        })
        .catch(() => caches.match(event.request))
    );
  } else {
    // Cache-first for static assets
    event.respondWith(
      caches.match(event.request)
        .then((response) => response || fetch(event.request))
    );
  }
});