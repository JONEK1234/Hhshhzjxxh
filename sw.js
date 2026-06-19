/**
 * Service Worker autogenerato da PWA Builder
 */

const CACHE_NAME = 'pwa-cache-1781904267536';
const ASSETS_TO_CACHE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon-192x192.png",
  "icon-512x512.png",
  "./metadata.json",
  "./.gitignore",
  "./.env.example",
  "./src/main.tsx",
  "./package.json",
  "./src/App.tsx",
  "./assets/.aistudio/.gitignore",
  "./tsconfig.json",
  "./src/index.css",
  "./package-lock.json",
  "./src/data/presetPlants.ts",
  "./vite.config.ts",
  "./firebase-applet-config.json",
  "./src/types.ts",
  "./firebase-blueprint.json",
  "./server.ts",
  "./firestore.rules",
  "./src/firebase.ts",
  "./README.md"
];

// Fase di installazione: creiamo la cache iniziale
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Installazione: memorizzazione dei file in cache');
      return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
        console.warn('[Service Worker] Attenzione: alcuni file non sono stati pre-caricati:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Fase di attivazione: eliminiamo le vecchie cache
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[Service Worker] Eliminazione vecchia cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Strategia Fetch: Network-First con Fallback su Cache per una PWA reattiva e offline-ready
self.addEventListener('fetch', (event) => {
  // Gestione speciale per le richieste di navigazione (pagine HTML)
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          return caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, networkResponse.clone());
            return networkResponse;
          });
        })
        .catch(() => {
          // Fallback offline su index.html o file nella cache
          return caches.match('./index.html') || caches.match('./') || caches.match(event.request);
        })
    );
    return;
  }

  // Gestione per asset (CSS, JS, Immagini)
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Se disponibile in cache, la serviamo subito e in background aggiorniamo la cache
        fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(event.request, networkResponse);
              });
            }
          })
          .catch(() => {/* Silente in caso offline */});
        return cachedResponse;
      }

      // Altrimenti facciamo fetch tradizionale e memorizziamo il nuovo asset
      return fetch(event.request)
        .then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
            return networkResponse;
          }
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
          return networkResponse;
        })
        .catch(() => {
          // Eventuale fallback offline per immagini
          if (event.request.url.includes('.png') || event.request.url.includes('.jpg') || event.request.url.includes('.svg')) {
            return caches.match('./icon-192x192.png');
          }
        });
    })
  );
});
