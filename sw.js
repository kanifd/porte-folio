/* KNI·FD · Portfolio PWA : service worker (scope /porte-folio/, chemins relatifs)
   - Navigations : réseau d'abord, repli sur le cache hors ligne.
   - Ressources statiques : cache immédiat + rafraîchissement en arrière-plan.
   - Mettre à jour CACHE_VERSION à chaque déploiement pour purger l'ancien cache. */
const CACHE_VERSION = 'knifd-portfolio-v4';

const PRECACHE = [
  './index.html',
  './apropos.html',
  './services.html',
  './academy.html',
  './competences.html',
  './realisations.html',
  './collaborer.html',
  './citations.html',
  './contact.html',
  './manifest.webmanifest',
  './assets/favicon.svg',
  './assets/css/style.css',
  './assets/js/main.js',
  './assets/js/hero-scene.js',
  './assets/js/page-scene.js',
  './assets/fonts/inter-latin-ext-wght-normal.woff2',
  './assets/fonts/inter-latin-wght-normal.woff2',
  './assets/fonts/space-grotesk-latin-wght-normal.woff2',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/images/about/portrait-knifd.jpg',
  './assets/images/about/portrait-knifd-square.jpg',
  './assets/images/academy/assistant-virtuel.jpg',
  './assets/images/academy/design-graphique-ia.jpg',
  './assets/images/academy/filtres-snapchat.jpg',
  './assets/images/academy/montage-video.jpg',
  './assets/images/academy/produits-digitaux.jpg',
  './assets/images/academy/prompt-engineering.jpg',
  './assets/images/academy/saas-ia.jpg',
  './assets/images/academy/site-web-ia.jpg',
  './assets/images/academy/videos-ia.jpg',
  './assets/images/home/focus-academy.jpg',
  './assets/images/home/focus-services.jpg',
  './assets/images/logo-knifd.png',
  './assets/images/logo-knifd-banner.png',
  './assets/images/og-knifd.png',
  './assets/images/services/automatisation.jpg',
  './assets/images/services/boutique-design-motion.jpg',
  './assets/images/services/diagnostic-productivite.jpg',
  './assets/images/services/filtres-snapchat-evenements.jpg',
  './assets/images/services/formation-ia.jpg',
  './assets/images/services/motion-design-publicitaire.jpg',
  './assets/images/services/site-vitrine.jpg',
  './assets/images/services/visuels-publicitaires.jpg',
  './assets/vendor/gsap.min.js',
  './assets/vendor/ScrollTrigger.min.js',
  './assets/vendor/ScrollToPlugin.min.js',
  './assets/vendor/SplitText.min.js',
  './assets/vendor/lenis.min.js',
  './assets/vendor/three.module.min.js',
  './assets/vendor/RoomEnvironment.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  /* Navigations de page : réseau d'abord pour recevoir les mises à jour, cache en secours hors ligne. */
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_VERSION);
      try {
        const response = await fetch(request);
        if (response && response.ok) cache.put(request, response.clone());
        return response;
      } catch (error) {
        const cached = await cache.match(request, { ignoreSearch: true });
        if (cached) return cached;
        const home = await cache.match('./index.html');
        if (home) return home;
        return new Response('Hors ligne', {
          status: 503,
          statusText: 'Offline',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })());
    return;
  }

  /* Ressources statiques : cache immédiat (stale-while-revalidate) + mise à jour en arrière-plan. */
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_VERSION);
    const cached = await cache.match(request);
    const network = fetch(request)
      .then((response) => {
        if (response && response.ok) cache.put(request, response.clone());
        return response;
      })
      .catch(() => null);
    if (cached) {
      event.waitUntil(network);
      return cached;
    }
    const fresh = await network;
    if (fresh) return fresh;
    return new Response('', { status: 504, statusText: 'Offline' });
  })());
});
