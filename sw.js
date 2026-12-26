const CACHE = 'stylista-shell-v260-4.29.0-hub-worker';
// Il nome cambia solo se cambiano le miniature (lo calcola tools/set-version.mjs).
const THUMBS = 'stylista-hair-thumbs-c00f865e82';
const CDN_CACHE = 'stylista-cdn-v1';
const CDN_HOSTS = ['cdn.jsdelivr.net','unpkg.com','esm.sh','storage.googleapis.com','staticimgly.com'];
const CORE = ['index.html','styles.css','fashion.css','app.css','ux.css','home.css','theme.css','js/ai-wait.js','js/account.js','js/app-base.js','js/app-ai.js','js/app-guardaroba.js','js/style-memory.js','js/recolor.js','js/garment-mask.js','js/simplify.js','js/experience.js','js/home-v2.js','home2.css','js/style-memory-ui.js','js/style-memory-ai.js','js/style-voice.js','js/app-outfit.js','js/app-profilo.js','js/worker-config.js','js/config.js','js/colornames.js','js/standards.js','js/dresscode.js','js/shopping.js','js/outfit-engine.js','js/data-check.js','js/makeup-plus.js','js/home-compact.js','js/makeup-engine.js','js/hair-catalog.js','js/catalog-plus.js','js/makeup-shop.js','js/glasses.js','assets/glasses/aviator-lens.webp','assets/glasses/aviator.webp','assets/glasses/browline-lens.webp','assets/glasses/browline.webp','assets/glasses/cateye-lens.webp','assets/glasses/cateye.webp','assets/glasses/rectangle-lens.webp','assets/glasses/rectangle.webp','assets/glasses/round-lens.webp','assets/glasses/round.webp','assets/glasses/square-lens.webp','assets/glasses/square.webp','assets/glasses/tortoise.webp','assets/glasses/wayfarer-lens.webp','assets/glasses/wayfarer.webp','js/makeup-studio.js','fonts/bodoni-moda-latin-400-normal.woff2','fonts/bodoni-moda-latin-500-normal.woff2','fonts/bodoni-moda-latin-600-normal.woff2','fonts/bodoni-moda-latin-400-italic.woff2','fonts/bodoni-moda-latin-500-italic.woff2','fonts/jost-latin-300-normal.woff2','fonts/jost-latin-400-normal.woff2','fonts/jost-latin-500-normal.woff2','fonts/jost-latin-600-normal.woff2','js/install.js','js/router.js','js/app.js','js/gestures.js','couture.css','js/couture.js','js/tutor.js','js/wardrobe-extras.js','js/onboarding.js','js/guide.js','js/choice-enhancer.js','js/updates.js','js/ux-restructure.js','js/add-sheet.js','js/ready.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','assets/starter/tee.jpg','assets/starter/jeans.jpg','assets/starter/shirt.jpg','assets/starter/blazer.jpg','assets/starter/dress.jpg','assets/starter/coat.jpg','assets/starter/sneaker.jpg','assets/starter/sweater.jpg'];
const BASE = new URL('./', self.location.href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE.map(path => new Request(new URL(path, BASE).href, { cache: 'reload' })))));
});
self.addEventListener('message', event => { if (event.data?.type === 'ACTIVATE_UPDATE') self.skipWaiting(); });
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (((name.startsWith('wardrobe-shell-') || name.startsWith('stylista-shell-')) && name !== CACHE) || (name.startsWith('stylista-vendor-') && name !== 'stylista-vendor-v3') || (name.startsWith('stylista-hair-thumbs-') && name !== THUMBS)) await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  // Rilevatore del viso incluso nell'app (~10 MB): scaricato solo quando serve e poi sempre disponibile offline
  if (request.method === 'GET' && url.origin === BASE.origin && (url.pathname.startsWith(BASE.pathname + 'vendor/') || url.pathname.startsWith(BASE.pathname + 'assets/hair/thumb/'))) {
    const thumb = url.pathname.includes('/assets/hair/thumb/');
    event.respondWith((async () => {
      const cache = await caches.open(thumb ? THUMBS : 'stylista-vendor-v3');
      const hit = await cache.match(request);
      if (hit) return hit;
      const res = await fetch(request, thumb ? { cache: 'no-cache' } : undefined);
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
  // App shell: prima la cache di QUESTA versione (niente attese e niente file mescolati); la rete solo se manca.
  const shell = request.mode === 'navigate' ? url.pathname === BASE.pathname || url.pathname === BASE.pathname + 'index.html' : /\.(?:js|css)$/.test(url.pathname);
  if (shell && url.pathname.startsWith(BASE.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const key = request.mode === 'navigate' ? new URL('index.html', BASE).href : request;
      return (await cache.match(key, { ignoreSearch: true })) || fetch(request);
    })());
    return;
  }
  const core = CORE.map(path => new URL(path, BASE).href);
  if (!core.includes(url.href)) return;
  event.respondWith((async () => { const cache = await caches.open(CACHE); return (await cache.match(request)) || fetch(request); })());
});
