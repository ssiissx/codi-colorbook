/* 코디 컬러북 서비스 워커: 한 번 열면 오프라인에서도 열린다 */
const VERSION = 'codi-v3';
const FONTS = 'codi-fonts';
const ASSETS = [
  './', './index.html', './css/app.css', './js/data.js', './js/app.js', './manifest.webmanifest',
  './icons/favicon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('codi-') && k !== VERSION && k !== FONTS).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* 같은 출처: 네트워크 우선(2.5초 안에 응답이 없으면 캐시), 실패하면 캐시 */
function networkFirst(req) {
  return new Promise(resolve => {
    let settled = false;
    const fromCache = async () => (await caches.match(req, { ignoreSearch: true })) ||
      (req.mode === 'navigate' ? await caches.match('./index.html') : undefined);
    const timer = setTimeout(async () => {
      const hit = await fromCache();
      if (hit && !settled) { settled = true; resolve(hit); }
    }, 2500);
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      if (!settled) { settled = true; clearTimeout(timer); resolve(res); }
    }).catch(async () => {
      const hit = await fromCache();
      if (!settled) { settled = true; clearTimeout(timer); resolve(hit || Response.error()); }
    });
  });
}

/* 구글 폰트: 캐시 우선, 뒤에서 갱신 */
async function fontCache(req) {
  const cache = await caches.open(FONTS);
  const hit = await cache.match(req);
  const net = fetch(req).then(res => {
    if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
    return res;
  }).catch(() => hit);
  return hit || net;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') { e.respondWith(fontCache(req)); return; }
  if (url.origin === self.location.origin) e.respondWith(networkFirst(req));
});
