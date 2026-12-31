/* Menyimpan aplikasi dan petak peta yang sudah dibuka, supaya tetap jalan tanpa sinyal */
const V = 'sitirta-1', PETAK = 'sitirta-peta', BATAS = 600;
const ISI = ["./", "css/app.css", "fonts/barlow-latin-300-normal.woff2", "fonts/barlow-latin-400-normal.woff2", "fonts/barlow-latin-500-normal.woff2", "fonts/barlow-latin-600-normal.woff2", "foto/11-hilir.jpg", "foto/11-hulu.jpg", "foto/11-kanan.jpg", "foto/11-kiri.jpg", "foto/5-hilir.jpg", "foto/5-hulu.jpg", "foto/5-kanan.jpg", "foto/5-kiri.jpg", "foto/7-hilir.jpg", "foto/7-hulu.jpg", "foto/7-kanan.jpg", "foto/7-kiri.jpg", "foto/8-hilir.jpg", "foto/8-hulu.jpg", "foto/8-kanan.jpg", "foto/8-kiri.jpg", "foto/n-bukti.jpg", "foto/n-hilir.jpg", "foto/n-hulu.jpg", "foto/n-kanan.jpg", "foto/n-kiri.jpg", "img/ikon-192.png", "img/ikon-512.png", "img/ikon.svg", "img/kanal-1.jpg", "img/kontur-gelap.svg", "img/kontur-terang.svg", "img/logo.png", "js/data.js", "js/ded-tabel.js", "js/inti.js", "js/kantor.js", "js/lapangan.js", "js/utama.js", "vendor/exceljs.min.js", "vendor/leaflet/leaflet.css", "vendor/leaflet/leaflet.js", "vendor/qrcode.js", "index.html", "manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(ISI)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x !== PETAK).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return; const u = new URL(e.request.url);
  if (/tile\.openstreetmap\.org|arcgisonline\.com/.test(u.host)) return e.respondWith(caches.open(PETAK).then(async c => {
    const ada = await c.match(e.request); if (ada) return ada; const r = await fetch(e.request);
    if (r.ok || r.type === 'opaque') { c.put(e.request, r.clone()); c.keys().then(k => k.length > BATAS && k.slice(0, 60).forEach(x => c.delete(x))); } return r;
  }));
  if (u.origin === location.origin) e.respondWith(fetch(e.request).then(r => { if (r.ok) { const s = r.clone(); caches.open(V).then(c => c.put(e.request, s)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
