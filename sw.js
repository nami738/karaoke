// 電波がなくても開けるように、アプリ本体を端末に保存する
const C = 'karaoke-app-v1';
const FILES = ['./', 'index.html', 'icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    net.catch(() => {});
    const wait = new Promise(r => setTimeout(r, 3000));
    const r = await Promise.race([net.catch(() => null), wait]);
    return r || await c.match(e.request, { ignoreSearch: true }) || net;
  })());
});
