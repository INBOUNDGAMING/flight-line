// Keeps a full copy of the game on the device so it opens with no internet. BUILD is filled in by package/build.mjs.
const BUILD = 'e670d7290d33', NAME = 'flightline-' + BUILD, REST = ['manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(NAME), page = await fetch('./', { cache: 'reload' });
  if (!page.ok || !(await page.clone().text()).includes(`content="${BUILD}"`)) throw new Error('page and worker are from different versions, try again next time');
  await c.put('./', page); await c.addAll(REST.map((f) => new Request(f, { cache: 'reload' }))); await skipWaiting();
})()));
addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('flightline-') && k !== NAME) await caches.delete(k);
  await clients.claim();
})()));
// The saved copy answers first. A new version is fetched in the background and shows the next time the game opens.
addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(registration.scope)) return;
  const page = e.request.mode === 'navigate';
  e.respondWith((async () => (await (await caches.open(NAME)).match(page ? './' : e.request, { ignoreSearch: true })) || fetch(e.request))());
});
