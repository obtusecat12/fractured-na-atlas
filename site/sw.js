// sw.js — Version-aware Cache-First Service Worker for hashed (?v=) static assets
// Speeds up repeat loads and sub-site revisits to <5ms from local Cache Storage.
var CACHE = 'fna-atlas-v1';

self.addEventListener('install', function (e) {
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) return;
  if (/\.mp4$/i.test(url.pathname)) return;

  // Immutable content-hashed assets (?v=<sha1>): Cache-First, auto-pruning stale hashes of same path
  if (url.searchParams.has('v')) {
    e.respondWith(
      caches.open(CACHE).then(function (cache) {
        return cache.match(req).then(function (hit) {
          if (hit) return hit;
          return fetch(req).then(function (res) {
            if (res && res.ok) {
              var clone = res.clone();
              cache.keys().then(function (keys) {
                keys.forEach(function (k) {
                  try {
                    var ku = new URL(k.url);
                    if (ku.pathname === url.pathname && ku.search !== url.search) cache.delete(k);
                  } catch (_) {}
                });
                cache.put(req, clone);
              });
            }
            return res;
          });
        });
      })
    );
    return;
  }

  // HTML navigation (index.html / root): Network-First with Cache fallback
  if (req.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname)) {
    e.respondWith(
      caches.open(CACHE).then(function (cache) {
        return fetch(req).then(function (res) {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(function () {
          return cache.match(req);
        });
      })
    );
  }
});
