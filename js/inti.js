/* Penyimpanan, jarak, pemeriksaan isian, foto, peta, dan gambar kanal */
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"'`]/g, c => '&#' + c.charCodeAt(0) + ';');
const N = v => { const x = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(x) ? x : NaN; };
const nf = (n, d = 0) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: d });
const ik = (n, c = '') => `<svg class="ik ${c}" aria-hidden="true"><use href="img/ikon.svg#${n}"/></svg>`;
const tgl = s => s ? new Date(s).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-';
const jrk = m => m < 1000 ? nf(m) + ' m' : nf(m / 1000, 1) + ' km';
const krd = (a, b) => a.toFixed(6).replace('.', ',') + ' ; ' + b.toFixed(6).replace('.', ',');
const pil = s => `<span class="st ${s}">${ST[s]}</span>`;

/* ---------- simpan di perangkat ---------- */
const Db = (() => {
  let db; const mem = new Map();
  const buka = new Promise(ok => { try { const q = indexedDB.open('sitirta-beta', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => ok(db = q.result); q.onerror = () => ok(null); } catch { ok(null); } });
  const jalan = (mode, f) => buka.then(d => new Promise((ok, no) => { const t = d.transaction('kv', mode), q = f(t.objectStore('kv')); t.oncomplete = () => ok(q?.result); t.onerror = () => no(t.error); }));
  return {
    get: k => buka.then(d => d ? jalan('readonly', s => s.get(k)) : mem.get(k)),
    put: (k, v) => buka.then(d => d ? jalan('readwrite', s => s.put(v, k)) : void mem.set(k, v)),
    del: k => buka.then(d => d ? jalan('readwrite', s => s.delete(k)) : void mem.delete(k)),
    kunci: () => buka.then(d => d ? jalan('readonly', s => s.getAllKeys()) : [...mem.keys()]),
    bersih: () => buka.then(d => d ? jalan('readwrite', s => s.clear()) : void mem.clear())
  };
})();
let S, FO = {};
const siar = 'BroadcastChannel' in window ? new BroadcastChannel('sitirta-beta') : null;
const awal = () => ({ titik: dataContoh(), luring: false, pos: { ...POS0 }, rab: null });
async function muat() {
  try { S = await Db.get('S'); } catch { /* mulai baru */ }
  if (!S?.titik) S = awal();
  FO = {}; for (const k of await Db.kunci().catch(() => [])) if (String(k).startsWith('f:')) FO[k.slice(2)] = await Db.get(k);
}
const simpan = async () => { try { await Db.put('S', S); siar?.postMessage(1); } catch { pesan('Penyimpanan perangkat penuh. Hapus sebagian foto lalu coba lagi.'); } };
const cari = id => S.titik.find(t => t.id === id);
const daring = () => navigator.onLine && !S.luring;
const catat = (t, s) => t.log.push([new Date().toISOString(), s]);

/* ---------- jarak dan arah ---------- */
const RAD = Math.PI / 180;
const jarak = (a, b, c, d) => { const x = Math.sin((c - a) * RAD / 2), y = Math.sin((d - b) * RAD / 2); return 12742000 * Math.asin(Math.sqrt(x * x + Math.cos(a * RAD) * Math.cos(c * RAD) * y * y)); };
const arah = (a, b, c, d) => (Math.atan2(Math.sin((d - b) * RAD) * Math.cos(c * RAD), Math.cos(a * RAD) * Math.sin(c * RAD) - Math.sin(a * RAD) * Math.cos(c * RAD) * Math.cos((d - b) * RAD)) / RAD + 360) % 360;
const mata = b => ['utara', 'timur laut', 'timur', 'tenggara', 'selatan', 'barat daya', 'barat', 'barat laut'][Math.round(b / 45) % 8];
const maju = (la, lo, b, m) => [la + m * Math.cos(b * RAD) / 111320, lo + m * Math.sin(b * RAD) / (111320 * Math.cos(la * RAD))];
const kePos = t => jarak(S.pos.lat, S.pos.lon, t.lat, t.lon);
const geseran = (t, f = t.lap) => f?.hasil === 'geser' && f.ulat != null ? jarak(t.lat, t.lon, f.ulat, f.ulon) : 0;
const timbun = t => t.jenis === 'Timbun kanal';

/* ---------- aturan pemeriksaan: SKPL bagian 5.1, ditambah jarak petugas (JAUH) ---------- */
// jarak petugas saat mengisi, ke titik rencana atau ke lokasi baru, mana yang lebih dekat
const jarakIsi = (t, f) => { const p = f?.gps, g = geseran(t, f); return !p ? 0 : !g ? p.j : Math.min(p.j, p.lat != null ? jarak(p.lat, p.lon, f.ulat, f.ulon) : Math.abs(p.j - g)); };
function cek(t, f) {
  const h = [], w = [], nb = f.hasil === 'batal', ada = k => N(f[k]) > 0, g = geseran(t, f);
  if (!nb) {
    if (!ada('lebar')) h.push(['Lebar kanal belum diisi', 1]);
    if (timbun(t) ? !ada('dt') : !(ada('dki') && ada('dt') && ada('dka'))) h.push(['Kedalaman kanal belum lengkap', 1]);
    if (timbun(t) && !ada('panjang')) h.push(['Panjang timbunan belum diisi', 1]);
    if (!['jm', 'jr', 'jp', 'jd'].some(ada)) h.push(['Jarak angkut belum diisi', 2]);
    if (!timbun(t) && !f.tanah) h.push(['Jenis tanah timbunan belum dipilih', 2]);
  }
  if (f.hasil === 'geser' && f.ulat == null) h.push(['Lokasi baru belum ditandai', 0]);
  if (nb || g > GESER) { if (!f.alasan) h.push(['Alasan belum dipilih', 0]); if (!String(f.jelas).trim()) h.push(['Penjelasan belum ditulis', 0]); if (!f.foto.Bukti) h.push(['Foto bukti belum diambil', 0]); }
  const k = ARAH.filter(a => !f.foto[a]); if (k.length) h.push(['Foto ' + k.join(', ').toLowerCase() + ' belum diambil', 3]);
  if (N(f.kem) > N(f.bjr)) w.push('Muka air kemarau lebih tinggi dari banjir. Cek ulang ukurannya.');
  if (f.alir === 'Kering' && N(f.ukr) > 0) w.push('Aliran ditulis kering, tetapi muka air saat ini lebih dari 0.');
  const d = [N(f.dki), N(f.dt), N(f.dka)].filter(x => x > 0); if (d.length === 3 && Math.max(...d) > 3 * Math.min(...d)) w.push('Kedalaman kiri, tengah, dan kanan terlalu jauh berbeda.');
  if (t.jenis === JENIS[0] && !nb && ((ada('lebar') && (N(f.lebar) < 3 || N(f.lebar) > 7)) || (ada('dt') && (N(f.dt) < .75 || N(f.dt) > 3)))) w.push('Ukuran kanal di luar batas template DED dan RAB (lebar 3–7 m, dalam 0,75–3 m).');
  if (timbun(t) && f.kawasan && !/lindung|konservasi/.test(f.kawasan)) w.push('Timbun kanal di luar kawasan lindung atau konservasi.');
  if (f.gps?.acc > AKURASI) w.push(`Ketelitian GPS ±${nf(f.gps.acc)} m. Ambil ulang di tempat terbuka.`);
  if (jarakIsi(t, f) > JAUH) w.push(`Laporan diisi ${jrk(jarakIsi(t, f))} dari titik, lebih jauh dari batas ${JAUH} m.`);
  const [la, lo] = g ? [f.ulat, f.ulon] : [t.lat, t.lon];
  if (!nb && INFRA.some(i => jarak(la, lo, i.lat, i.lon) < DEKAT)) w.push('Terlalu dekat dengan sekat yang sudah ada.');
  if (S.titik.some(o => o !== t && jarak(la, lo, o.lat, o.lon) < 5)) w.push('Koordinatnya sama dengan titik lain.');
  return { h, w };
}
function kirimAntre() {
  if (!daring()) return 0; const q = S.titik.filter(t => t.status === 'antre');
  q.forEach(t => { t.status = 'terkirim'; catat(t, `Laporan versi ${t.ver} terkirim`); }); if (q.length) simpan(); return q.length;
}

/* ---------- foto ---------- */
const srcFoto = (t, a, f = t.lap) => { const v = f?.foto?.[a]; return !v ? '' : v[0] === 'c' ? `foto/${v.slice(1)}${v.includes('-') ? '' : '-' + a.toLowerCase()}.jpg` : FO[`${t.id}/${v}`] || ''; };
const fotoLain = f => LAIN.filter(a => f?.foto?.[a]);
const besarFoto = s => s.startsWith('data:') ? (s.length - s.indexOf(',') - 1) * .75 : 0;
function buangFoto(t, v) { if (v?.[0] !== 'u' || Object.values(t.lap?.foto || {}).includes(v)) return; delete FO[`${t.id}/${v}`]; Db.del(`f:${t.id}/${v}`).catch(() => 0); }
const gbr = (t, a, f) => `<button class="gb" data-a="besar" data-i="${esc(t.id)}" data-k="${a}" aria-label="Perbesar foto ${a.toLowerCase()}"><img src="${esc(srcFoto(t, a, f))}" alt="Foto ${a.toLowerCase()} ${esc(t.kode)}" loading="lazy"><b>${a}</b></button>`;
const potret = (file, t, a) => new Promise((ok, no) => {
  const u = URL.createObjectURL(file), m = new Image(); m.onerror = no;
  m.onload = () => {
    const c = document.createElement('canvas'), x = c.getContext('2d'), b = [`${t.kode}, ${a.replace(/ \d+$/, '').toLowerCase()}`, `${new Date().toLocaleString('id-ID')}`, `${krd(S.pos.lat, S.pos.lon)} ±${nf(S.pos.acc)} m${S.pos.sim ? ' (posisi simulasi)' : ''}`]; let d;
    // diperkecil bertahap sampai masuk batas MAKS_KB: mutunya dulu, baru ukurannya
    cari: for (const sisi of [1280, 1024, 800, 640]) {
      const k = Math.min(1, sisi / Math.max(m.width, m.height)); c.width = m.width * k; c.height = m.height * k; x.drawImage(m, 0, 0, c.width, c.height);
      const h = Math.max(13, c.width / 38); x.fillStyle = 'rgba(20,28,12,.72)'; x.fillRect(0, c.height - h * 4.4, c.width, h * 4.4); x.fillStyle = '#fff'; x.font = `500 ${h}px Barlow,sans-serif`; b.forEach((s, i) => x.fillText(s, h * .7, c.height - h * (3.2 - i * 1.3), c.width - h * 1.4));
      for (const mutu of [.78, .64, .5]) { d = c.toDataURL('image/jpeg', mutu); if (besarFoto(d) <= MAKS_KB * 1024) break cari; }
    }
    URL.revokeObjectURL(u); ok(d);
  }; m.src = u;
});

/* ---------- peta Leaflet ---------- */
const PETA = new Set();
const buangPeta = () => { PETA.forEach(m => m.remove()); PETA.clear(); };
let dasarAktif = 'jalan';
const lapisDasar = j => j === 'satelit'
  ? L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, maxNativeZoom: 17, attribution: 'Citra: Esri, Maxar, Earthstar Geographics' })
  : L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, className: 'abu', attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' });
function peta(el, o = {}) {
  const m = L.map(el, { zoomControl: false, attributionControl: true, zoomSnap: .5, zoomAnimation: false, markerZoomAnimation: false, fadeAnimation: false, ...o }); m.attributionControl.setPrefix(''); m.dasar = lapisDasar(dasarAktif).addTo(m); PETA.add(m); return m;
}
const gantiDasar = m => { dasarAktif = dasarAktif === 'jalan' ? 'satelit' : 'jalan'; m.dasar.remove(); m.dasar = lapisDasar(dasarAktif).addTo(m); };
const pin = (t, besar) => L.circleMarker([t.lat, t.lon], { radius: besar ? 10 : 7, weight: besar ? 4 : 2, color: besar ? '#f2c75c' : /belum|draf/.test(t.status) ? '#4c5a3c' : '#fff', fillColor: WARNA[t.status], fillOpacity: 1 });
const pinInfra = i => L.marker([i.lat, i.lon], { icon: L.divIcon({ className: 'inf', iconSize: [12, 12] }), title: i.n, keyboard: false });
const pinSaya = () => L.layerGroup([L.circle([S.pos.lat, S.pos.lon], { radius: S.pos.acc, weight: 0, fillColor: '#2f6db5', fillOpacity: .2 }), L.circleMarker([S.pos.lat, S.pos.lon], { radius: 7, weight: 3, color: '#fff', fillColor: '#2f6db5', fillOpacity: 1 })]);
const pinBaru = (a, b) => L.marker([a, b], { icon: L.divIcon({ className: 'bw', html: '<i class="baru"></i>', iconSize: [20, 20], iconAnchor: [10, 22] }), title: 'Usulan lokasi baru', keyboard: false });

/* ---------- gambar penampang kanal ---------- */
function penampang(t, f) {
  const w = N(f.lebar), d = N(f.dt); if (!(w > 0 && d > 0)) return '<p class="kc">Penampang muncul setelah lebar dan kedalaman diisi.</p>';
  const a = timbun(t) ? d * .8 : N(f.dki) || d * .8, c = timbun(t) ? d * .8 : N(f.dka) || d * .8, bn = N(f.bjr), uk = N(f.ukr), base = Math.max(a, d, c), mx = Math.max(base, bn || 0) * 1.1, y = v => 50 + v / mx * 130, ly = v => y(base - v), p = `M70 50L108 ${y(a)}L200 ${y(d)}L292 ${y(c)}L330 50`;
  return `<svg class="pn" viewBox="0 0 400 210" role="img" aria-label="Penampang kanal lebar ${nf(w, 1)} m, dalam ${nf(d, 1)} m"><defs><clipPath id="kn"><path d="${p}Z"/></clipPath></defs><path d="M0 50H70L108 ${y(a)}L200 ${y(d)}L292 ${y(c)}L330 50H400V205H0Z" fill="#7a5230"/><path d="M0 50H70L75 58H0ZM330 50H400V58H325Z" fill="#6b9448"/>
  ${uk > 0 ? `<rect clip-path="url(#kn)" x="0" width="400" y="${ly(uk)}" height="200" fill="#6ea3cf"/><text x="200" y="${Math.min(ly(uk) + 17, y(d) - 5)}" text-anchor="middle" class="tw">air ${nf(uk, 1)} m</text>` : ''}
  ${bn > 0 ? `<path d="M74 ${ly(bn)}H326" stroke="#2f6db5" stroke-width="2" stroke-dasharray="6 5"/><text x="334" y="${Math.max(ly(bn) + 4, 74)}" class="tw" font-size="11">banjir ${nf(bn, 1)}</text>` : ''}
  <path d="M70 32H330M70 26V38M330 26V38" stroke="#2b2b2b" fill="none"/><rect x="152" y="22" width="96" height="20" class="kt"/><text x="200" y="37" text-anchor="middle" class="tt">lebar ${nf(w, 1)} m</text><text x="200" y="${y(d) + 18}" text-anchor="middle" class="tw">dalam ${nf(d, 1)} m</text></svg>`;
}

/* ---------- lain-lain ---------- */
let tmr; const pesan = s => { const e = $('#pesan'); e.textContent = s; e.classList.add('on'); clearTimeout(tmr); tmr = setTimeout(() => e.classList.remove('on'), 3800); };
const unduh = (blob, nama) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4e3); };
const skrip = src => new Promise((ok, no) => { if ($(`script[src="${src}"]`)?.dataset.ok) return ok(); const s = document.createElement('script'); s.src = src; s.onload = () => { s.dataset.ok = 1; ok(); }; s.onerror = no; document.head.append(s); });
const dialog = h => { const d = $('#dialog'); d.innerHTML = h; if (!d.open) d.showModal(); };
const tutup = () => $('#dialog').open && $('#dialog').close();
const qr = u => { const q = qrcode(0, 'M'); q.addData(u); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true, alt: 'Kode QR untuk membuka aplikasi lapangan di ponsel' }); };
