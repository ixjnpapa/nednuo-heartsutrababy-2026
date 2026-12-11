/* 12/11：沒有網路時也能讀看過的卷。
   一律先上網拿最新的；上網失敗時才用這台裝置上存過的那一份（所以改了網站，大家馬上看到新的）。
   只存這個網站自己的檔案，影片（YouTube）和其他網站的東西都不存。
   12/11 例外：楷書字型檔（Google Fonts）也存一份在裝置上，下次打開直接用，不用再等網路，字就不會「先一種字、一兩秒後才換」。
   字型檔本身不會變，所以先用存的；字型清單（css）先用存的、背後再上網更新。只存字型，不送出任何資料。 */
const CACHE = 'xj-offline-v1', FONTS = 'xj-fonts-v1';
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
  if (u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(c => c.match(r).then(m => m || fetch(r).then(res => { if (res && res.ok) c.put(r, res.clone()).catch(() => {}); return res; }))).catch(() => fetch(r)));
    return;
  }
  if (u.hostname === 'fonts.googleapis.com') {
    e.respondWith(caches.open(FONTS).then(c => c.match(r).then(m => {
      const net = fetch(r).then(res => { if (res && res.ok) c.put(r, res.clone()).catch(() => {}); return res; });
      if (m) { e.waitUntil(net.catch(() => {})); return m; }
      return net;
    })).catch(() => fetch(r)));
    return;
  }
  if (u.origin !== location.origin || !u.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res && res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)).catch(() => {}); }
      return res;
    }).catch(() => caches.open(CACHE).then(c => c.match(r).then(m => m || c.match(r, { ignoreSearch: true })).then(m => m || (r.mode === 'navigate' ? c.match('./index.html') : undefined)))
      .then(m => m || Response.error()))
  );
});
