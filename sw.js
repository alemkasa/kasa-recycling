const CACHE_NAME = 'kasa-v1';
const CORE_ASSETS = [
  '/',
  './index.html',
  './style.css',
  './base.css',
  './app.js',
  './manifest.json',
  './assets/kasa-logo.jpeg',
  './assets/hero-bg.jpg',
  './assets/kasa-machine-render.jpeg',
  './assets/kasa-station-ux.jpeg'
];

// Install: cache core assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate: clean old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Fetch: cache-first for core assets, network-first for others
self.addEventListener('fetch', event => {
  const { request } = event;

  // Skip non-GET and cross-origin
  if (request.method !== 'GET') return;

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        // Cache successful same-origin responses
        if (response.ok && request.url.startsWith(self.location.origin)) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
        }
        return response;
      });
    }).catch(() => {
      // Fallback for navigation requests
      if (request.mode === 'navigate') {
        return caches.match('./index.html');
      }
    })
  );
});
