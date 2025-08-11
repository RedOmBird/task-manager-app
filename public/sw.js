// public/sw.js
const CACHE_NAME = 'ezhednevnik-cache-v2'; // Increment version if you make changes
const APP_SHELL_URLS = [
  '/',
  '/dashboard',
  '/tasks/new',
  '/manifest.json'
  // Next.js build assets (_next/static/...) are harder to pre-cache manually
  // due to hashed filenames. We'll rely on runtime caching for those or
  // they'll be cached by the browser if the user navigates to pages using them.
];

// URLs for runtime caching (e.g., fonts, specific JS chunks not in APP_SHELL_URLS)
const RUNTIME_CACHE_PATTERNS = [
  /^https:\/\/fonts\.googleapis\.com\//,
  /^https:\/\/fonts\.gstatic\.com\//,
  // Matches Next.js static assets (JS, CSS, etc.)
  // Note: This is a broad pattern. For production, next-pwa is more precise.
  /_next\/static\// 
];


self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Service Worker: Caching App Shell');
      const cachePromises = APP_SHELL_URLS.map(url => {
        return cache.add(url).catch(err => {
          console.warn(`Service Worker: Failed to cache ${url} during install`, err);
        });
      });
      return Promise.all(cachePromises);
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Clearing old cache', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim()) // Ensure new SW takes control immediately
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Skip non-GET requests
  if (request.method !== 'GET') {
    event.respondWith(fetch(request));
    return;
  }
  
  // For navigation requests (HTML pages)
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        // Try to fetch from network first to get the latest version
        const fetchPromise = fetch(request).then(networkResponse => {
          if (networkResponse && networkResponse.ok) {
             const responseToCache = networkResponse.clone();
             caches.open(CACHE_NAME).then(cache => {
               cache.put(request, responseToCache);
             });
          }
          return networkResponse;
        }).catch(() => {
          // If network fails, and we have a cached response, return it
          if (cachedResponse) {
            return cachedResponse;
          }
          // If network fails and no cache, it will fail (browser default error)
          // Optionally, return a custom offline page:
          // return caches.match('/offline.html'); 
        });
        
        // If a cached response exists, return it (Cache First for navigation)
        // This makes the app feel faster and work offline for visited pages.
        return cachedResponse || fetchPromise;
      })
    );
    return;
  }

  // For other requests (CSS, JS, Fonts, etc.)
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse; // Serve from cache if available
      }

      // For runtime cache patterns (e.g., Google Fonts, Next.js assets)
      const isRuntimeCachable = RUNTIME_CACHE_PATTERNS.some(pattern => 
        typeof pattern === 'string' ? request.url.includes(pattern) : pattern.test(request.url)
      );

      if (isRuntimeCachable) {
        return fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.ok) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseToCache);
            });
          }
          return networkResponse;
        }).catch(error => {
          console.warn('Service Worker: Fetching and caching failed for runtime asset', request.url, error);
          // Optionally, provide a fallback for images or fonts here
        });
      }
      
      // Default: fetch from network for anything not cached and not runtime cachable.
      return fetch(request);
    })
  );
});
