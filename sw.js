const CACHE_NAME = 'my-vault-kit-v1';
const CACHE_PREFIX = 'my-vault-kit-';
const APP_SHELL = ['./', './index.html', './manifest.webmanifest'];
const LOCAL_DEPENDENCIES = [
  './libs/lucide.min.js',
  './libs/pdf-lib.min.js',
  './libs/pdf.min.js',
  './libs/pdf.worker.min.js',
  './libs/tesseract.min.js',
  './libs/worker.min.js',
  './libs/tesseract-core-simd-lstm.wasm.js',
  './libs/tesseract-core-simd-lstm.wasm',
  './libs/tessdata/eng.traineddata.gz',
  './libs/mammoth.browser.min.js',
  './libs/docx.min.js',
  './libs/xlsx.full.min.js',
  './libs/jszip.min.js',
  './libs/jspdf.umd.min.js',
  './libs/qrcode.min.js',
  './libs/jsQR.min.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL.map(path => new URL(path, self.registration.scope).href)))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(names => Promise.all(
        names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
          .map(name => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match(request)) ||
          cache.match(new URL('./index.html', self.registration.scope).href);
      })
    );
    return;
  }

  if (url.pathname.startsWith(new URL('./libs/', self.registration.scope).pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) return cached;

      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    })());
  }
});

self.addEventListener('message', event => {
  if (event.data?.type !== 'MVK_REFRESH_OFFLINE_CACHE' || !event.source) return;

  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const missing = [];
    for (const path of LOCAL_DEPENDENCIES) {
      const url = new URL(path, self.registration.scope);
      if (!await cache.match(url.href)) missing.push({ path });
    }
    event.source.postMessage({ type: 'MVK_OFFLINE_CACHE_RESULT', missing });
  })());
});
