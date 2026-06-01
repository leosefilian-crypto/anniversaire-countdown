// Service Worker pour Notre Anniversaire App
const CACHE_NAME = 'notre-anniversaire-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/src/main.jsx',
  '/src/index.css',
];

// Installation: cache les fichiers essentiels
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Service Worker: Caching app shell');
      return cache.addAll(urlsToCache).catch((err) => {
        console.warn('Service Worker: Some files failed to cache:', err);
        // Continue même si certains fichiers échouent
        return Promise.resolve();
      });
    })
  );
  self.skipWaiting();
});

// Activation: nettoie les anciens caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch: stratégie Network First (try network, fallback to cache)
self.addEventListener('fetch', (event) => {
  // Ignorer les requêtes non-GET
  if (event.request.method !== 'GET') {
    return;
  }

  // Ignorer les requêtes pour les ressources externes (API calls, etc.)
  if (!event.request.url.startsWith(self.location.origin)) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Ne mettre en cache que les réponses valides
        if (!response || response.status !== 200 || response.type === 'error') {
          return response;
        }

        // Cloner la réponse
        const responseToCache = response.clone();

        // Mettre en cache les ressources statiques
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });

        return response;
      })
      .catch(() => {
        // Retourner depuis le cache si offline
        return caches.match(event.request).then((response) => {
          if (response) {
            return response;
          }
          // Page offline si disponible
          if (event.request.destination === 'document') {
            return caches.match('/index.html');
          }
        });
      })
  );
});

// Gérer les notifications de background sync
self.addEventListener('sync', (event) => {
  if (event.tag === 'send-notification') {
    event.waitUntil(sendNotification());
  }
});

// Envoyer une notification
async function sendNotification() {
  const now = new Date();
  const day = now.getDate();

  if (day === 2) {
    self.registration.showNotification('🎉 Notre Anniversaire!', {
      body: 'Aujourd\'hui est à nous. Je t\'aime, mon amour ♡',
      icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><defs><style>.heart{fill:%23c96478;}</style></defs><rect width="192" height="192" fill="%230a0a0a"/><path class="heart" d="M96,168c-8,0-16-3-21-8l-36-36c-12-12-18-28-18-44 0-16,6-32,18-44 12-12,28-18,44-18 16,0 32,6 44,18 12,12 18,28 18,44 0,16-6,32-18,44l-36,36C112,165 104,168 96,168Z" transform="translate(-15,-15) scale(1.15)"/></svg>',
      badge: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><text x="48" y="48" font-size="48" fill="%23c96478" text-anchor="middle" dominant-baseline="middle" font-family="monospace" font-weight="bold">02</text></svg>',
      tag: 'notre-anniversaire-notification',
      requireInteraction: false,
      actions: [
        {
          action: 'open',
          title: 'Ouvrir',
          icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><text x="48" y="48" font-size="48" fill="%23ffffff">→</text></svg>',
        },
      ],
    });
  }
}

// Gérer les clics sur les notifications
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url === '/' && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('/');
      }
    })
  );
});
