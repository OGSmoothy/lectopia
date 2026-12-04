/* Lectopia — service worker : fonctionne hors-ligne, met en cache l'app et les couvertures */
const VERSION = 'lectopia-v16';
const IMG_CACHE = 'lectopia-img-v1';
const LIB_CACHE = 'lectopia-lib-v1';
const SHELL = ['./', 'index.html', 'styles.css', 'app.js', 'manifest.webmanifest',
  'icons/icon-192.png','icons/logo-mark.png','icons/logo-384.webp', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== IMG_CACHE && k !== LIB_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trim(cacheName, max) {
  const c = await caches.open(cacheName);
  const keys = await c.keys();
  if (keys.length > max) await Promise.all(keys.slice(0, keys.length - max).map((k) => c.delete(k)));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // API de recherche : toujours le réseau
  if (/googleapis\.com\/books|openlibrary\.org\/(search|api)|catalogue\.bnf\.fr|supabase\.co/.test(req.url) && req.destination !== 'image') return;

  // Bibliothèques (lecteur de code-barres, OCR) : cache d'abord pour fonctionner hors-ligne ensuite
  if (/cdn\.jsdelivr\.net|tessdata\.projectnaptha\.com|unpkg\.com/.test(url.host)) {
    e.respondWith(caches.open(LIB_CACHE).then(async (c) => {
      const hit = await c.match(req); if (hit) return hit;
      try { const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res; } catch (err) { return Response.error(); }
    }));
    return;
  }

  // Couvertures : cache d'abord
  if (req.destination === 'image' && url.origin !== location.origin) {
    e.respondWith(
      caches.open(IMG_CACHE).then(async (c) => {
        const hit = await c.match(req);
        if (hit) return hit;
        try {
          const res = await fetch(req);
          if (res.ok) { c.put(req, res.clone()); trim(IMG_CACHE, 400); }   // les réponses opaques (échecs possibles) ne sont pas mémorisées ici : l'app mémorise elle-même les couvertures qui s'affichent
          return res;
        } catch (err) { return hit || Response.error(); }
      })
    );
    return;
  }

  // App : réseau d'abord (pour récupérer les mises à jour GitHub), cache en secours
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./')))
    );
  }
});
