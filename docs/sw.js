/* Service worker: igra radi i bez interneta, a nova verzija stiže čim ima veze.
   Oznaku verzije upisuje build. */
const VERZIJA = 'zirko-fbe9cdb65f25';
const FAJLOVI = ['./', './manifest.webmanifest', './ikone/ikona-192.png', './ikone/ikona-512.png', './ikone/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERZIJA).then(c => c.addAll(FAJLOVI.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('zirko-') && n !== VERZIJA).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') return e.respondWith(stranica(r));
  e.respondWith(caches.match(r).then(k => k || fetch(r)));
});
// stranica: prvo mreža (najviše 3 s), pa sačuvana kopija
async function stranica(r) {
  const c = await caches.open(VERZIJA), kopija = await c.match('./');
  const mreza = fetch(r.url, { cache: 'no-cache' }).then(o => { const putanja = new URL(r.url).pathname; if (o.ok && (putanja.endsWith('/') || putanja.endsWith('/index.html'))) c.put('./', o.clone()); return o; });
  if (!kopija) return mreza;
  mreza.catch(() => {});
  return Promise.race([mreza, new Promise(d => setTimeout(d, 3000, kopija))]).catch(() => kopija);
}
