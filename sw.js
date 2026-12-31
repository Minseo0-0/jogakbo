/* 게임 파일만 저장해서 인터넷이 없어도 혼자 하기가 열리게 한다 */
const V = 'jogakbo-36', FILES = ['./', 'index.html', 'game.js', 'net.js', 'sfx/key.wav', 'sfx/dice.wav', 'sfx/glass.wav', 'sfx/ice.wav', 'sfx/wood.wav', 'sfx/jelly.wav', 'sfx/sugar.wav', 'sfx/fur.wav', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('jogakbo-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then(q => q.put(e.request, c))) } return r }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
