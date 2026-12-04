/* ============================================================
   Trek Map Service Worker — sw.js
   Phidim → Charrate | erganesh.com.np
   Offline-first caching for Leaflet tiles, GeoJSON, and UI
   ============================================================ */

const CACHE_VERSION = 'v2.3.0';
const STATIC_CACHE = `trek-map-static-${CACHE_VERSION}`;
const TILE_CACHE = `trek-map-tiles-${CACHE_VERSION}`;

// Core assets required for 100% offline functionality
const STATIC_ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './route.geojson',
  './places.json',
  '/map/',
  '/map/index.html',
  '/map/style.css',
  '/map/app.js',
  '/map/manifest.json',
  '/map/route.geojson',
  '/map/places.json',
  './images/places/ganesh-varieties_1.webp',
  './images/places/ganesh-varieties_2.webp',
  './images/places/ganesh-varieties.webp',
  '/map/images/places/ganesh-varieties.webp',
  './images/places/charrate-yak-lodge.webp',
  './images/places/charrate-yak-lodge_1.webp',
  './images/places/charrate-yak-lodge_2.webp',
  './images/places/charrate-yak-lodge_3.webp',
  '/map/images/places/charrate-yak-lodge.webp',
  './images/places/jhanda-pokhari.jpg',
  './images/places/jhanda-pokhari_1.jpg',
  './images/places/jhanda-pokhari_2.png',
  '/map/images/places/jhanda-pokhari.jpg',
  '/map/images/places/jhanda-pokhari_1.jpg',
  '/map/images/places/jhanda-pokhari_2.png',
  './images/esewa-qr.webp',
  './images/esewa-qr.png',
  '/map/images/esewa-qr.webp',
  '/map/images/esewa-qr.png',
  './images/direct-route-qr.png',
  '/map/images/direct-route-qr.png',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  'https://unpkg.com/localforage@1.10.0/dist/localforage.min.js'
];

// ---- INSTALL: Pre-cache app shell & essential assets ----
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(async cache => {
      // Use allSettled so single asset failure does not abort install
      const promises = STATIC_ASSETS.map(url =>
        cache.add(url).catch(err => {
          console.warn('[SW] Cache add skipped for:', url, err.message);
        })
      );
      await Promise.allSettled(promises);
    }).then(() => self.skipWaiting())
  );
});

// ---- ACTIVATE: Purge stale caches from older versions ----
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== STATIC_CACHE && k !== TILE_CACHE)
          .map(k => {
            console.log('[SW] Deleting old cache:', k);
            return caches.delete(k);
          })
      )
    ).then(() => self.clients.claim())
  );
});

// ---- FETCH: Robust offline routing strategies ----
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  // 1. Map Tiles: Cache-First with seamless offline persistence
  if (isTileRequest(url)) {
    event.respondWith(
      caches.open(TILE_CACHE).then(async cache => {
        const cached = await cache.match(request);
        if (cached) return cached;

        try {
          // Standard fetch without forcing mode: 'cors' so opaque tiles (Google, Esri, Carto) work
          const networkRes = await fetch(request);
          if (networkRes && (networkRes.ok || networkRes.type === 'opaque')) {
            cache.put(request, networkRes.clone());
          }
          return networkRes;
        } catch (err) {
          // If aborted by user zooming/panning rapidly, do not treat as permanent missing tile
          if (err && (err.name === 'AbortError' || request.signal?.aborted)) {
            return new Response('', { status: 499, statusText: 'Aborted Zoom Request' });
          }
          return new Response('', { status: 404, statusText: 'Tile not cached offline' });
        }
      })
    );
    return;
  }

  // 2. JSON & GeoJSON Data: Network-First so route/places updates appear immediately, with offline cache fallback
  if (url.pathname.toLowerCase().endsWith('.json') || url.pathname.toLowerCase().endsWith('.geojson')) {
    event.respondWith(
      fetch(request).then(networkRes => {
        if (networkRes && networkRes.ok) {
          const clone = networkRes.clone();
          caches.open(STATIC_CACHE).then(c => c.put(request, clone));
        }
        return networkRes;
      }).catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        return new Response('{"error":"offline","cached":false}', {
          headers: { 'Content-Type': 'application/json' }
        });
      })
    );
    return;
  }

  // 3. Media (shop photos, QR): Cache-first with network fallback
  if (isDataOrMedia(url)) {
    event.respondWith(
      caches.match(request).then(async cached => {
        if (cached) return cached;
        try {
          const networkRes = await fetch(request);
          if (networkRes && networkRes.ok) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, networkRes.clone());
          }
          return networkRes;
        } catch (err) {
          return new Response('', { status: 404 });
        }
      })
    );
    return;
  }

  // 4. App Shell (HTML, CSS, JS): Network-First so deployments take effect immediately, with offline cache fallback
  if (isAppShell(url)) {
    event.respondWith(
      fetch(request).then(networkRes => {
        if (networkRes && networkRes.ok) {
          const clone = networkRes.clone();
          caches.open(STATIC_CACHE).then(c => c.put(request, clone));
        }
        return networkRes;
      }).catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return new Response('', { status: 503 });
      })
    );
    return;
  }

  // 4. Default: Network with cache fallback
  event.respondWith(
    fetch(request).catch(() => caches.match(request))
  );
});

// Helper filters
function isTileRequest(url) {
  const h = url.hostname.toLowerCase();
  return (
    h.includes('google.com') ||
    h.includes('googleapis.com') ||
    h.includes('arcgisonline.com') ||
    h.includes('tile.openstreetmap.org') ||
    h.includes('opentopomap.org') ||
    h.includes('cartocdn.com')
  );
}

function isDataOrMedia(url) {
  const p = url.pathname.toLowerCase();
  return (
    p.endsWith('.geojson') ||
    p.endsWith('.json') ||
    p.endsWith('.webp') ||
    p.endsWith('.png') ||
    p.endsWith('.jpg') ||
    p.endsWith('.jpeg') ||
    p.endsWith('.svg')
  );
}

function isAppShell(url) {
  const p = url.pathname.toLowerCase();
  return (
    url.hostname.includes('unpkg.com') ||
    p.endsWith('.html') ||
    p.endsWith('.css') ||
    p.endsWith('.js') ||
    url.pathname.endsWith('/map/') ||
    url.pathname.endsWith('/map')
  );
}
