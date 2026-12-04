const CACHE_NAME = 'forca-em-jogo-v4';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/theme.css',
  './assets/favicon.svg',
  './assets/icon-192.svg',
  './assets/icon-512.svg',
  './assets/og-cover.svg',
  './js/app.js',
  './js/config.js',
  './js/domain/constants.js',
  './js/domain/rules.js',
  './js/data/storage.js',
  './js/data/mockData.js',
  './js/data/syncEngine.js',
  './js/ui/utils.js',
  './js/ui/views/authView.js',
  './js/ui/views/dashboardView.js',
  './js/ui/views/screeningView.js',
  './js/ui/views/workoutView.js',
  './js/ui/views/teacherView.js',
  './js/ui/views/reportView.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      });
    })
  );
});
