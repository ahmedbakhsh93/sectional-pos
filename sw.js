// Sectional app shell: always try the network first so updates arrive at once,
// and fall back to the last copy when the connection drops. Data lives in Firestore,
// which keeps its own offline cache, so only same-origin files are handled here.
const CACHE = 'sectional-v2';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // video: iPhone/iPad ask for byte ranges, which this cache can't answer, so let the browser fetch it directly
  if (r.headers.has('range') || /\.mp4$/.test(new URL(r.url).pathname)) return;
  e.respondWith(
    // no-cache: always ask the server (cheap ETag check), so a fresh deploy shows on the next open, not after the 10-minute HTTP cache
    fetch(r, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./index.html')))
  );
});
