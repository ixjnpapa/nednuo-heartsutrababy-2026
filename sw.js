/* 12/11：沒有網路時也能讀看過的卷。
   一律先上網拿最新的；上網失敗時才用這台裝置上存過的那一份（所以改了網站，大家馬上看到新的）。
   只存這個網站自己的檔案，影片（YouTube）和其他網站的東西都不存。 */
const CACHE = 'xj-offline-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html'])).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('xj-offline-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin || !u.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res && res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)).catch(() => {}); }
      return res;
    }).catch(() => caches.open(CACHE).then(c => c.match(r).then(m => m || c.match(r, { ignoreSearch: true })).then(m => m || (r.mode === 'navigate' ? c.match('./index.html') : undefined)))
      .then(m => m || Response.error()))
  );
});
