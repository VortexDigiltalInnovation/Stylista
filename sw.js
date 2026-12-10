const CACHE = 'stylista-shell-v147-4.8.0';
const CDN_CACHE = 'stylista-cdn-v1';
const CDN_HOSTS = ['cdn.jsdelivr.net','unpkg.com','esm.sh','storage.googleapis.com','staticimgly.com'];
const CORE = ['index.html','styles.css','fashion.css','app.css','ux.css','home.css','js/ai-wait.js','js/config.js','js/colornames.js','js/standards.js','js/dresscode.js','js/shopping.js','js/outfit-engine.js','js/data-check.js','js/makeup-plus.js','js/home-compact.js','js/makeup-engine.js','js/hair-catalog.js','js/catalog-plus.js','js/makeup-shop.js','js/glasses.js','js/makeup-studio.js','fonts/bodoni-moda-latin-400-normal.woff2','fonts/bodoni-moda-latin-500-normal.woff2','fonts/bodoni-moda-latin-600-normal.woff2','fonts/bodoni-moda-latin-400-italic.woff2','fonts/bodoni-moda-latin-500-italic.woff2','fonts/jost-latin-300-normal.woff2','fonts/jost-latin-400-normal.woff2','fonts/jost-latin-500-normal.woff2','fonts/jost-latin-600-normal.woff2','js/install.js','js/router.js','js/app.js','js/wardrobe-extras.js','js/onboarding.js','js/guide.js','js/choice-enhancer.js','js/updates.js','js/ux-restructure.js','js/ready.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','assets/starter/tee.jpg','assets/starter/jeans.jpg','assets/starter/shirt.jpg','assets/starter/blazer.jpg','assets/starter/dress.jpg','assets/starter/coat.jpg','assets/starter/sneaker.jpg','assets/starter/sweater.jpg'];
const BASE = new URL('./', self.location.href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE.map(path => new URL(path, BASE).href))));
});
self.addEventListener('message', event => { if (event.data?.type === 'ACTIVATE_UPDATE') self.skipWaiting(); });
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (((name.startsWith('wardrobe-shell-') || name.startsWith('stylista-shell-')) && name !== CACHE) || (name.startsWith('stylista-vendor-') && name !== 'stylista-vendor-v3')) await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  // Rilevatore del viso incluso nell'app (~10 MB): scaricato solo quando serve e poi sempre disponibile offline
  if (request.method === 'GET' && url.origin === BASE.origin && url.pathname.startsWith(BASE.pathname + 'vendor/')) {
    event.respondWith((async () => {
      const cache = await caches.open('stylista-vendor-v3');
      const hit = await cache.match(request);
      if (hit) return hit;
      const res = await fetch(request);
      if (res && res.ok && res.status === 200) cache.put(request, res.clone()).catch(() => {});
      return res;
    })());
    return;
  }
  if (request.method === 'GET' && CDN_HOSTS.includes(url.hostname)) {
    // Librerie e modelli locali (trucco, scontorno): scaricati una volta, poi disponibili offline.
    event.respondWith((async () => {
      const cache = await caches.open(CDN_CACHE);
      const hit = await cache.match(request);
      if (hit) return hit;
      const res = await fetch(request);
      if (res && res.ok && res.type !== 'opaque') cache.put(request, res.clone()).catch(() => {});
      return res;
    })());
    return;
  }
  if (request.method !== 'GET' || url.origin !== BASE.origin) return;
  if (request.mode === 'navigate' && url.pathname.startsWith(BASE.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const indexUrl = new URL('index.html', BASE).href;
      try {
        const fresh = await fetch(request);
        if (fresh && fresh.ok) { cache.put(indexUrl, fresh.clone()); return fresh; }
        throw new Error('risposta non valida');
      } catch (e) { const stored = await cache.match(indexUrl); return stored || Response.error(); }
    })());
    return;
  }
  // CSS e JS dell'app: rete prima (così HTML e script restano sempre della stessa versione), cache se offline.
  if (url.pathname.startsWith(BASE.pathname) && /\.(?:js|css)$/.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const fresh = await fetch(request);
        if (fresh && fresh.ok) { cache.put(request, fresh.clone()); return fresh; }
        throw new Error('risposta non valida');
      } catch (e) { return (await cache.match(request, { ignoreSearch: true })) || Response.error(); }
    })());
    return;
  }
  const core = CORE.map(path => new URL(path, BASE).href);
  if (!core.includes(url.href)) return;
  event.respondWith((async () => { const cache = await caches.open(CACHE); return (await cache.match(request)) || fetch(request); })());
});
