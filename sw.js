// Keeps a full copy of the game on the device so it opens with no internet. BUILD is filled in by package/build.mjs.
const BUILD = '2cb644dd7489', NAME = 'flightline-' + BUILD, REST = ['manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
let began = 0;
addEventListener('install', (e) => e.waitUntil((async () => {
  began = Date.now();
  const c = await caches.open(NAME), page = await fetch('./', { cache: 'reload' });
  if (!page.ok || !(await page.clone().text()).includes(`content="${BUILD}"`)) throw new Error('page and worker are from different versions, try again next time');
  await c.put('./', page); await c.addAll(REST.map((f) => new Request(f, { cache: 'reload' }))); await skipWaiting();
})()));
addEventListener('activate', (e) => e.waitUntil((async () => {
  const old = (await caches.keys()).filter((k) => k.startsWith('flightline-') && k !== NAME); for (const k of old) await caches.delete(k);
  await clients.claim();
  // Pages from before 2026-12-30 cannot refresh themselves, so do it for them, but only right after they open, never in the middle of a mission. Not awaited: the reload waits for this to finish.
  if (old.length && Date.now() - began < 15000) for (const w of await clients.matchAll({ type: 'window' })) fresh(w);
})()));
function fresh(w) {
  const c = new MessageChannel(), t = setTimeout(() => w.navigate(w.url).catch(() => 0), 3000);
  c.port1.onmessage = () => clearTimeout(t); w.postMessage('flightline-new', [c.port2]);
}
// The saved copy answers first. A new version is fetched in the background, and the menu reloads into it as soon as it is ready (save.html).
addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(registration.scope)) return;
  const page = e.request.mode === 'navigate';
  e.respondWith((async () => (await (await caches.open(NAME)).match(page ? './' : e.request, { ignoreSearch: true })) || fetch(e.request))());
});
