// pwa/sw.js — Hafız Sarayı çevrimdışı önbellek (scope: /simulasyon/)
// Uygulama kabuğu ağ öncelikli; veri, ses, yazı tipi ve three.js önbellek öncelikli.
const V = 'hafiz-v3';
const SHELL = `${V}-shell`, DATA = `${V}-data`, AUDIO = `${V}-audio`, LIB = `${V}-lib`;
const PRECACHE = ['/simulasyon/', '/simulasyon/manifest.webmanifest', '/simulasyon/icon-192.png', '/assets/icons.svg', '/assets/type.css', '/assets/fonts/inter-latin-wght-normal.woff2', '/assets/fonts/inter-latin-ext-wght-normal.woff2', '/data/starter.json'];
const AUDIO_MAX = 1500;   // en fazla bu kadar ses dosyası saklanır (eskiler silinir)

self.addEventListener('install', e => { e.waitUntil(caches.open(SHELL).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => !k.startsWith(V) && k !== 'hafiz-dl' && k !== 'hafiz-cfg').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function trim(name, max){
  const c = await caches.open(name), keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}
async function cacheFirst(req, name, opts = {}){
  const c = await caches.open(name), hit = await c.match(req, { ignoreSearch: !!opts.ignoreSearch });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque' && opts.opaque){ c.put(req, res.clone()); if (opts.max) trim(name, opts.max); }
  return res;
}
// önce önbellekten hızlıca, arkada güncelle (simge, yazı tipi, stil değişiklikleri sonraki açılışta gelir)
async function swr(req, name){
  const c = await caches.open(name), hit = await c.match(req);
  const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
  return hit || net;
}
async function networkFirst(req, name){
  const c = await caches.open(name);
  try { const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res; }
  catch (e) { const hit = await c.match(req, { ignoreSearch: req.mode === 'navigate' }) || (req.mode === 'navigate' && await c.match('/simulasyon/')); if (hit) return hit; throw e; }
}

// <audio> Range isteği gönderir: dosyanın tamamı önbelleğe alınır, istenen parça 206 ile döner
async function audio(r){
  const full = new Request(r.url), res = (await caches.match(r.url)) || await cacheFirst(full, AUDIO, { max: AUDIO_MAX });   // önce indirilen sureler
  const range = r.headers.get('range'); if (!range || !res.ok) return res;
  const buf = await res.clone().arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(range) || [], size = buf.byteLength;
  const start = m[1] ? +m[1] : 0, end = m[2] ? Math.min(+m[2], size - 1) : size - 1;
  return new Response(buf.slice(start, end + 1), { status: 206, headers: { 'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin){
    if (u.pathname.startsWith('/pb/') || u.pathname.endsWith('/version.json') || u.pathname.startsWith('/audio/manifest')) return;   // canlı veri
    if (r.mode === 'navigate' || u.pathname === '/simulasyon/' || u.pathname.endsWith('/index.html')) return e.respondWith(networkFirst(r, SHELL));
    if (u.pathname.startsWith('/audio/') || u.pathname.includes('/simulasyon/audio/')) return e.respondWith(audio(r));
    if (u.pathname.startsWith('/data/') || u.pathname.includes('/simulasyon/data/')) return e.respondWith(cacheFirst(r, DATA));
    if (u.pathname.startsWith('/assets/fonts/')) return e.respondWith(cacheFirst(r, LIB));
    if (u.pathname.startsWith('/assets/') || u.pathname.startsWith('/simulasyon/')) return e.respondWith(swr(r, SHELL));
    return;
  }
  // three.js, yazı tipleri ve Quran.com/QuranEnc JSON verisi
  if (/cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.host)) return e.respondWith(cacheFirst(r, LIB, { opaque: true }));
  // dışarıdaki ses: indirildiyse önbellekten, yoksa ağdan
  if (/everyayah\.com|audio\.qurancdn\.com|verses\.quran\.com/.test(u.host)) return e.respondWith(caches.match(r.url).then(hit => hit || fetch(r)));
  if (/api\.quran\.com|quranenc\.com|api\.qurancdn\.com/.test(u.host)) return e.respondWith(networkFirst(r, DATA));
});

// Günlük tekrar hatırlatıcısı (telefona kurulu uygulamada, tarayıcı destekliyorsa)
async function remind(){
  const c = await caches.open('hafiz-cfg'), r = await c.match('/simulasyon/__cfg'); if (!r) return;
  const cfg = await r.json(); if (!cfg.on) return;
  const now = new Date(), today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const [h, m] = (cfg.time || '21:00').split(':').map(Number);
  if (cfg.last === today || now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;   // bugün açıldıysa ya da saati gelmediyse sessiz
  const T = { tr: ['Hafız Sarayı', 'Bugünkü ezber ve tekrarın seni bekliyor.'], en: ['Hafiz Palace', 'Your memorization and review for today are waiting.'], ar: ['قصر الحافظ', 'حفظك ومراجعتك اليوم بانتظارك.'] }[cfg.lang] || ['Hafız Sarayı', 'Bugünkü ezber ve tekrarın seni bekliyor.'];
  await self.registration.showNotification(T[0], { body: (cfg.due ? `🔁 ${cfg.due} · ` : '') + T[1], icon: '/simulasyon/icon-192.png', badge: '/simulasyon/icon-192.png', tag: 'hafiz-daily', data: '/simulasyon/?src=notif' });
  cfg.last = today; await c.put('/simulasyon/__cfg', new Response(JSON.stringify(cfg), { headers: { 'Content-Type': 'application/json' } }));
}
self.addEventListener('periodicsync', e => { if (e.tag === 'hafiz-daily') e.waitUntil(remind()); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => { const w = ws.find(x => x.url.includes('/simulasyon/')); return w ? w.focus() : self.clients.openWindow(e.notification.data || '/simulasyon/'); }));
});
