// Guarda la app en el celular para que abra sin señal
var C = 'madriaga-v1';
var BASE = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(BASE); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || /script\.google|accounts\.google|googleusercontent/.test(u.host)) return;
  if (u.origin === location.origin) { // la app: primero internet (para tener la última versión), si no hay, la guardada
    e.respondWith(fetch(e.request).then(function (r) { var cp = r.clone(); caches.open(C).then(function (c) { c.put(e.request, cp); }); return r; })
      .catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); }); }));
  } else if (/fonts\.(googleapis|gstatic)\.com/.test(u.host)) { // letras: la guardada primero
    e.respondWith(caches.match(e.request).then(function (r) { return r || fetch(e.request).then(function (n) { var cp = n.clone(); caches.open(C).then(function (c) { c.put(e.request, cp); }); return n; }); }));
  }
});
