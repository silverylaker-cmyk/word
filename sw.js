const SHELL_CACHE = 'vocapop-shell-v2';
const CDN_CACHE = 'vocapop-cdn-v1';

const SHELL = [
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

const CDN_PRECACHE = [
  'https://cdn.tailwindcss.com/3.4.17',
  'https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js',
  'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js'
];

const CDN_HOSTS = new Set([
  'cdn.tailwindcss.com',
  'unpkg.com',
  'cdn.jsdelivr.net',
  'tessdata.projectnaptha.com'
]);

async function store(cache, key, response) {
  try {
    if (!response || response.type === 'error') return;
    if (response.type === 'opaque') {
      await cache.put(key, response.clone());
      return;
    }
    const headers = new Headers(response.headers);
    const body = await response.clone().arrayBuffer();
    await cache.put(key, new Response(body, {
      status: response.status,
      statusText: response.statusText,
      headers
    }));
  } catch (e) {}
}

async function precacheCdn(cache, url) {
  try {
    const cors = await fetch(url, { mode: 'cors', cache: 'no-store' });
    if (cors && cors.ok) {
      await store(cache, url, cors);
      return;
    }
  } catch (e) {}
  try {
    const opaque = await fetch(url, { mode: 'no-cors', cache: 'no-store' });
    if (opaque) await cache.put(url, opaque.clone());
  } catch (e) {}
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await cache.addAll(SHELL);
    const indexRes = await cache.match('./index.html');
    if (indexRes) await cache.put('./', indexRes.clone());

    const cdn = await caches.open(CDN_CACHE);
    await Promise.all(CDN_PRECACHE.map((url) => precacheCdn(cdn, url)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = new Set([SHELL_CACHE, CDN_CACHE]);
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => !keep.has(key)).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function fromCache(cacheName, request) {
  const cache = await caches.open(cacheName);
  return (await cache.match(request)) || (await cache.match(request.url));
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (e) {
    return;
  }

  if (url.origin === self.location.origin && url.pathname.endsWith('/sw.js')) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE);
      try {
        const response = await fetch(request, { cache: 'no-store' });
        if (response && response.ok) {
          await store(cache, request, response);
          await store(cache, new URL('./index.html', self.location).href, response);
        }
        return response;
      } catch (e) {
        return (await cache.match(request))
          || (await cache.match(new URL('./index.html', self.location).href))
          || (await cache.match(new URL('./', self.location).href))
          || new Response('오프라인 상태입니다.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
      }
    })());
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request, { cache: 'no-store' });
      if (response && response.ok) await store(cache, request, response);
      return response;
    })());
    return;
  }

  if (CDN_HOSTS.has(url.hostname)) {
    // Tesseract's worker, wasm, and language files are large and easy to
    // leave half-cached. Let those requests fail offline so the page uses
    // its own "type the words yourself" message.
    const skipCache = /tesseract\.js|tessdata|traineddata/i.test(url.href);
    event.respondWith((async () => {
      try {
        const response = await fetch(request, { cache: 'no-store' });
        if (!skipCache && response && (response.ok || response.type === 'opaque')) {
          const cache = await caches.open(CDN_CACHE);
          await store(cache, request.url, response);
        }
        return response;
      } catch (e) {
        if (!skipCache) {
          const cached = await fromCache(CDN_CACHE, request);
          if (cached) return cached;
        }
        return new Response('', { status: 504, statusText: 'Offline' });
      }
    })());
  }
});
