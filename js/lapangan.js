/* Aplikasi petugas di ponsel. Alurnya mengikuti SISFO: daftar titik, menuju titik, formulir, foto, kirim. */
const U = { scr: 'titik', id: null, pg: 0, cari: '' };
const HAL = ['Lokasi', 'Ukuran kanal', 'Kondisi lokasi', 'Foto', 'Kirim'];
const tugas = () => S.titik.filter(t => t.prov === 'Riau' || t.dekat);
let mP, gSaya, wGps;

const bilah = (judul, sub, kiri = '') => `<div class="beta pita">Versi beta, data contoh</div><header class="ab">${kiri}<div><b>${judul}</b>${sub ? `<span>${sub}</span>` : ''}</div><button class="sg ${daring() ? '' : 'off'}" data-a="sinyal" title="Simulasi sinyal">${ik(daring() ? 'wifi' : 'wifi-off')}<span>${daring() ? 'Ada sinyal' : 'Tanpa sinyal'}</span></button></header>`;
const kembali = a => `<button class="ib" data-a="${a}" aria-label="Kembali">${ik('arrow-left')}</button>`;

function vTitik() {
  const T = tugas(), n = s => T.filter(t => s.includes(t.status)).length, q = U.cari.toLowerCase();
  return bilah('Titik tugas saya', 'Petugas Contoh, Riau') + `<div class="isi" id="isi">
  <div class="ring"><div><b>${n(['belum', 'draf'])}</b>belum disurvei</div><div><b>${n(['perbaikan'])}</b>perlu perbaikan</div><div><b>${n(['antre'])}</b>menunggu sinyal</div></div>
  <label class="cr">${ik('search')}<input id="cari" type="search" placeholder="Cari kode atau desa" value="${esc(U.cari)}" aria-label="Cari titik"></label>
  <div class="dft">${T.filter(t => !q || (t.kode + t.desa + t.jenis).toLowerCase().includes(q)).sort((a, b) => kePos(a) - kePos(b)).map(t => `<button class="kt1" data-a="buka" data-i="${esc(t.id)}"><i style="background:${WARNA[t.status]}"></i><span><b>${esc(t.kode)}</b>${esc(t.jenis)}, ${esc(t.desa)}<br>${pil(t.status)}</span><em>${jrk(kePos(t))}</em></button>`).join('') || '<p class="kc">Tidak ada titik yang cocok.</p>'}</div>
  <div class="kotak"><b>Coba dengan GPS sungguhan</b><p>Tiga titik contoh dipasang di sekitar tempat Anda berdiri. Berjalanlah ke titiknya dan lihat jaraknya berkurang.</p><button class="bt g" data-a="dekat">${ik('current-location')}Pasang titik di sekitar saya</button></div></div>`;
}
function vPeta() { return bilah('Peta titik', S.pos.sim ? 'Posisi simulasi' : `GPS ±${nf(S.pos.acc)} m`) + '<div class="isi rapat"><div id="mp" class="mp"></div></div>'; }
function vLaporan() {
  const T = tugas().filter(t => t.lap || t.draf);
  return bilah('Laporan saya', `${T.length} laporan di ponsel ini`) + `<div class="isi" id="isi"><div class="dft">${T.map(t => `<div class="kt2"><button class="kt1" data-a="buka" data-i="${esc(t.id)}"><i style="background:${WARNA[t.status]}"></i><span><b>${esc(t.kode)}</b>${tgl(t.lap?.wkt || t.draf?.wkt)}<br>${pil(t.status)}</span>${ik('chevron-right')}</button>${t.cat && t.status === 'perbaikan' ? `<p class="cat">${esc(t.cat)}</p>` : ''}${t.lap && t.ver ? `<button class="bt g kcl" data-a="bagi" data-i="${esc(t.id)}">${ik('share-3')}Bagikan berkas laporan</button>` : ''}</div>`).join('')}</div>
  <p class="kc">Versi beta belum memakai server. Laporan tersimpan di perangkat ini. Untuk membukanya di laptop lain, bagikan berkasnya lalu buka lewat menu Data di halaman kantor.</p></div>`;
}
function vTuju() {
  const t = cari(U.id), bisa = /belum|draf|perbaikan/.test(t.status);
  return bilah(esc(t.kode), `${esc(t.jenis)}, ${esc(t.desa)}`, kembali('kTitik')) + `<div class="isi rapat"><div id="mp" class="mp"></div><div class="lj" id="lj">${ljIsi(t)}</div></div>
  <div class="kaki">${S.pos.sim && kePos(t) > GESER ? `<button class="bt g" data-a="jalan">${ik('walk')}Simulasi jalan</button>` : `<a class="bt g" href="https://www.google.com/maps/dir/?api=1&destination=${t.lat},${t.lon}" target="_blank" rel="noopener">${ik('route')}Rute</a>`}<button class="bt" data-a="isi" ${bisa ? '' : 'disabled'}>${bisa ? t.status === 'perbaikan' ? 'Perbaiki laporan' : t.status === 'draf' ? 'Lanjutkan isian' : 'Mulai survei' : 'Sudah dikirim'}</button></div>`;
}
function ljIsi(t) {
  const d = kePos(t), b = arah(S.pos.lat, S.pos.lon, t.lat, t.lon), sampai = d <= GESER;
  return `<div class="kmp ${sampai ? 'ok' : ''}"><svg viewBox="0 0 80 80" role="img" aria-label="Arah ${mata(b)}"><circle cx="40" cy="40" r="37"/><text x="40" y="13" text-anchor="middle">U</text><g transform="rotate(${b} 40 40)"><path d="M40 14L55 58L40 49L25 58Z"/></g></svg></div><div><strong>${jrk(d)}</strong><span>${sampai ? 'Anda sudah di lokasi' : 'ke arah ' + mata(b)}</span><small>Jarak lurus. ${S.pos.sim ? 'Posisi simulasi' : `GPS ±${nf(S.pos.acc)} m`}</small></div>${t.cat && t.status === 'perbaikan' ? `<p class="cat">Catatan pemeriksa: ${esc(t.cat)}</p>` : ''}`;
}

/* ---------- formulir ---------- */
const isian = (f, k, l, u = 'm') => `<label class="is">${l}${u ? ` <small>(${u})</small>` : ''}<input id="f-${k}" data-f="${k}" inputmode="decimal" autocomplete="off" value="${esc(f[k])}"></label>`;
const pilihan = (f, k, l, o = PILIH[k]) => `<label class="is">${l}<select id="f-${k}" data-f="${k}"><option value="">Pilih</option>${o.map(x => `<option ${f[k] === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`;
const kFoto = (t, f, a) => { const s = srcFoto(t, a, f); return `<div class="kf"><label class="${s ? 'ada' : ''}">${s ? `<img src="${esc(s)}" alt="Foto ${a.toLowerCase()}">` : `${ik('camera')}<span>Ambil foto</span>`}<input type="file" accept="image/*" capture="environment" data-p="${a}" aria-label="Ambil foto ${a.toLowerCase()}"></label><div><b>${a}</b><button data-a="${s ? 'hapusFoto' : 'fotoContoh'}" data-k="${a}">${s ? 'Hapus' : 'Pakai contoh'}</button></div></div>`; };
function vFotoLain(t, f) {
  const A = fotoLain(f), kb = A.reduce((n, a) => n + besarFoto(srcFoto(t, a, f)), 0) / 1024;
  return `<h3>Foto kondisi titik <small>(boleh dilewati)</small></h3><p class="kc">Bisa sampai ${MAKS_FOTO} foto. Tiap foto diperkecil otomatis, paling besar ${MAKS_KB} KB.</p><div class="fts lain">${LAIN.slice(0, A.length + 1).map(a => kFoto(t, f, a)).join('')}</div><p class="kc" id="jfl"><b>${A.length} dari ${MAKS_FOTO} foto</b>${kb ? `, ${kb < 1000 ? nf(kb) + ' KB' : nf(kb / 1024, 1) + ' MB'}` : ''}</p>`;
}
function vForm() {
  const t = cari(U.id), f = t.draf, g = geseran(t, f); let h = '';
  const alasan = () => pilihan(f, 'alasan', 'Alasan', ALASAN) + `<label class="is">Penjelasan<textarea data-f="jelas" id="f-jelas" rows="3">${esc(f.jelas)}</textarea></label><div class="fts satu">${kFoto(t, f, 'Bukti')}</div>`;
  if (U.pg === 0) h = `<div class="oto"><div><small>Waktu</small>${tgl(f.wkt)}</div><div><small>GPS</small>±${nf(f.gps.acc)} m${f.gps.sim ? ', simulasi' : ''}</div><div><small>Jarak ke titik</small>${jrk(f.gps.j)}</div></div><p class="kc">Terisi otomatis dari ponsel.</p>${jarakIsi(t, f) > JAUH ? `<div class="al jauh"><b>Anda mengisi ${jrk(jarakIsi(t, f))} dari titik.</b> Isi formulir di lokasi, paling jauh ${JAUH} m. Kalau sudah sampai, perbarui posisinya.</div><button class="bt g" data-a="isi">${ik('current-location')}Perbarui posisi</button>` : ''}
    <fieldset><legend>Titik rencana bisa dibangun?</legend>${[['bisa', 'Bisa, di titik rencana'], ['geser', 'Perlu bergeser'], ['batal', 'Tidak bisa dibangun']].map(([v, l]) => `<label class="pl"><input type="radio" name="hasil" data-f="hasil" value="${v}" ${f.hasil === v ? 'checked' : ''}>${l}</label>`).join('')}</fieldset>
    ${f.hasil === 'geser' ? `<p>Ketuk peta di lokasi yang baru.</p><div id="mp" class="mp kecil"></div><button class="bt g" data-a="posBaru">${ik('current-location')}Pakai posisi saya</button>${f.ulat != null ? `<div class="al">Bergeser <b>${nf(g)} m</b> dari titik rencana. ${g > GESER ? 'Alasan, penjelasan, dan foto bukti wajib diisi.' : `Masih dalam batas ${GESER} m.`}</div>` : ''}${g > GESER ? alasan() : ''}` : f.hasil === 'batal' ? alasan() : ''}${vFotoLain(t, f)}`;
  if (U.pg === 1) h = f.hasil === 'batal' ? '<p>Titik ini tidak bisa dibangun, jadi ukuran kanal tidak wajib. Lanjutkan ke foto.</p>' : timbun(t) ? isian(f, 'lebar', 'Lebar kanal') + isian(f, 'dt', 'Kedalaman kanal') + isian(f, 'panjang', 'Panjang timbunan') + `<div id="pn">${penampang(t, f)}</div><p class="kc">Isian timbun kanal masih sementara, menunggu formulir dari tim lapangan.</p>`
    : isian(f, 'lebar', 'Lebar kanal') + `<h3>Kedalaman kanal (m)</h3><div class="tiga">${isian(f, 'dki', 'Kiri', '')}${isian(f, 'dt', 'Tengah', '')}${isian(f, 'dka', 'Kanan', '')}</div><h3>Tinggi muka air (m)</h3><div class="tiga">${isian(f, 'kem', 'Kemarau', '')}${isian(f, 'ukr', 'Saat ini', '')}${isian(f, 'bjr', 'Banjir', '')}</div>${pilihan(f, 'alir', 'Kondisi aliran')}<div id="pn">${penampang(t, f)}</div>`;
  if (U.pg === 2) h = `<h3>Jarak angkut material (km)</h3><p class="kc">Isi yang dilewati saja. Dipakai untuk menghitung biaya angkut di RAB.</p><div class="dua">${isian(f, 'jm', 'Jalan kaki', '')}${isian(f, 'jr', 'Motor', '')}${isian(f, 'jp', 'Perahu', '')}${isian(f, 'jd', 'Dump truck', '')}</div>${timbun(t) ? '' : pilihan(f, 'tanah', 'Jenis tanah timbunan')}${isian(f, 'keras', 'Kedalaman tanah keras')}${pilihan(f, 'pemilik', 'Pemilik kanal')}${pilihan(f, 'lahan', 'Penggunaan lahan')}${pilihan(f, 'kawasan', 'Status kawasan')}<label class="is">Pemegang izin usaha <small>(kalau ada)</small><input data-f="izin" id="f-izin" value="${esc(f.izin)}"></label>${pilihan(f, 'padi', 'Persetujuan masyarakat')}${pilihan(f, 'lama', 'Sekat lama di lokasi')}`;
  if (U.pg === 3) h = `<p>Ambil empat foto ke arah hulu, hilir, kanan, dan kiri. Kode titik, waktu, dan koordinat ditulis otomatis di foto.</p><div class="fts">${ARAH.map(a => kFoto(t, f, a)).join('')}</div>`;
  if (U.pg === 4) {
    const c = cek(t, f); h = c.h.length ? `<div class="al s"><b>Belum bisa dikirim</b><ul>${c.h.map(x => `<li>${x[0]}</li>`).join('')}</ul></div>${[...new Set(c.h.map(x => x[1]))].map(n => `<button class="bt g" data-a="hal" data-k="${n}">Lengkapi ${HAL[n].toLowerCase()}</button>`).join('')}` : `<div class="al ok"><b>Isian lengkap.</b> ${daring() ? 'Laporan langsung terkirim.' : 'Laporan disimpan dulu dan terkirim saat ada sinyal.'}</div>`;
    if (c.w.length) h += `<div class="al"><b>Perlu dicek ulang</b><ul>${c.w.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
    h += `<div class="fts rgk">${[...ARAH, ...LAIN].filter(a => f.foto[a]).map(a => gbr(t, a, f)).join('')}</div><button class="bt" data-a="kirim" ${c.h.length ? 'disabled' : ''}>${ik('send')}Kirim laporan</button>`;
  }
  return bilah(HAL[U.pg], `${esc(t.kode)}, langkah ${U.pg + 1} dari 5`, kembali('kTuju')) + `<div class="lk">${HAL.map((x, i) => `<button data-a="hal" data-k="${i}" class="${i === U.pg ? 'on' : i < U.pg ? 'sd' : ''}" aria-label="Langkah ${i + 1}, ${x}"></button>`).join('')}</div><div class="isi" id="isi">${t.cat && t.status === 'perbaikan' ? `<p class="cat">Catatan pemeriksa: ${esc(t.cat)}</p>` : ''}${h}</div><div class="kaki"><button class="bt g" data-a="hal" data-k="${U.pg - 1}" ${U.pg ? '' : 'disabled'}>Kembali</button><button class="bt" data-a="hal" data-k="${U.pg + 1}" ${U.pg < 4 ? '' : 'disabled'}>Lanjut</button></div>`;
}
function vLapangan() {
  const ck = cari(U.id); if (/tuju|form/.test(U.scr) && !ck) U.scr = 'titik'; else if (U.scr === 'form' && !ck.draf) U.scr = 'tuju';
  const v = { titik: vTitik, peta: vPeta, laporan: vLaporan, tuju: vTuju, form: vForm }[U.scr](), nav = /titik|peta|laporan/.test(U.scr) ? `<nav class="bn">${[['titik', 'map-pin', 'Titik'], ['peta', 'map', 'Peta'], ['laporan', 'clipboard-check', 'Laporan']].map(([k, i, l]) => `<button data-a="tab" data-k="${k}" ${U.scr === k ? 'aria-current="page"' : ''}>${ik(i)}${l}</button>`).join('')}</nav>` : '';
  const url = location.origin + location.pathname + '#/lapangan';
  return `<div class="pgl"><div class="hp">${v}${nav}</div><aside class="smp"><a class="blk" href="#/">${ik('arrow-left')}Beranda</a><h1>Aplikasi petugas lapangan</h1><p>Di ponsel, tampilan ini memenuhi layar. Pindai kode untuk mencobanya di HP Anda.</p><div class="qr">${qr(url)}</div>
  <h2>Yang bisa dicoba</h2><ol class="cb"><li><button data-a="d1">Survei titik baru</button>Menuju titik 001, isi formulir, ambil foto, kirim.</li><li><button data-a="d2">Titik yang bergeser</button>Tandai lokasi baru dan lihat isian alasannya muncul.</li><li><button data-a="d3">Kirim tanpa sinyal</button>Laporan antre di ponsel, lalu terkirim saat sinyal kembali.</li><li><button data-a="d4">Laporan yang dikembalikan</button>Perbaiki kedalaman sesuai catatan pemeriksa.</li></ol>
  <a class="bt g" href="#/kantor/periksa" target="_blank" rel="noopener">${ik('device-laptop')}Buka halaman kantor di jendela lain</a><p class="kc">Kalau kedua jendela dibuka berdampingan, laporan yang dikirim langsung muncul di halaman kantor.</p></aside></div>`;
}
function setelahLapangan() {
  const el = $('#mp'); if (!el) return; const t = U.id && cari(U.id);
  if (U.scr === 'peta') { mP = peta(el); const T = tugas(); mP.fitBounds(L.latLngBounds([...T.map(t => [t.lat, t.lon]), [S.pos.lat, S.pos.lon]]).pad(.2)); INFRA.filter(i => i.prov === 'Riau').forEach(i => pinInfra(i).addTo(mP)); T.forEach(t => pin(t).addTo(mP).bindTooltip(t.kode.slice(-3), { permanent: true, direction: 'top', className: 'tl' }).on('click', () => { U.id = t.id; U.scr = 'tuju'; setTimeout(gambar); })); gSaya = pinSaya().addTo(mP); }
  if (U.scr === 'tuju') { mP = peta(el); mP.fitBounds(L.latLngBounds([[t.lat, t.lon], [S.pos.lat, S.pos.lon]]).pad(.35), { maxZoom: 18 }); INFRA.forEach(i => pinInfra(i).addTo(mP)); pin(t, 1).addTo(mP); segarSaya(t); }
  if (U.scr === 'form') { const f = t.draf; mP = peta(el, { center: f.ulat != null ? [f.ulat, f.ulon] : [t.lat, t.lon], zoom: 18 }); pin(t, 1).addTo(mP); gSaya = pinSaya().addTo(mP); if (f.ulat != null) { pinBaru(f.ulat, f.ulon).addTo(mP); L.polyline([[t.lat, t.lon], [f.ulat, f.ulon]], { color: '#2b2b2b', dashArray: '6 6', weight: 2 }).addTo(mP); } mP.on('click', e => { f.ulat = e.latlng.lat; f.ulon = e.latlng.lng; simpan(); setTimeout(gambar); }); }
}
function segarSaya(t) { gSaya?.remove(); gSaya = L.layerGroup([L.polyline([[S.pos.lat, S.pos.lon], [t.lat, t.lon]], { color: '#2f6db5', weight: 3, dashArray: '8 8' }), pinSaya()]).addTo(mP); }

/* ---------- GPS ---------- */
function nyalaGps(sekali) {
  if (!navigator.geolocation) return pesan('Perangkat ini tidak punya GPS.');
  navigator.geolocation.clearWatch(wGps);
  wGps = navigator.geolocation.watchPosition(p => {
    const baru = S.pos.sim; S.pos = { lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy, sim: false };
    if (sekali) { const f = sekali; sekali = null; f(); return; }
    if (location.hash.startsWith('#/lapangan') && U.scr === 'tuju' && mP) { const t = cari(U.id); segarSaya(t); $('#lj').innerHTML = ljIsi(t); if (baru) gambar(); } simpan();
  }, () => S.pos.sim && pesan('Lokasi tidak bisa dibaca. Izinkan akses lokasi di browser, lalu coba lagi.'), { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
}
const isiContoh = (t, x = {}) => { t.draf = { ...KOSONG, lebar: '4,2', dki: '1,1', dt: '1,5', dka: '1,2', kem: '0,3', ukr: '0,8', bjr: '1,3', alir: 'Mengalir pelan', jm: '0,1', jp: '2', tanah: 'Gambut', pemilik: 'Desa', lahan: 'Semak belukar', kawasan: 'Areal penggunaan lain', padi: 'Sudah disetujui', keras: '4', lama: 'Tidak ada', foto: Object.fromEntries(ARAH.map(a => [a, 'cn'])), gps: { acc: S.pos.acc, j: kePos(t), sim: S.pos.sim }, wkt: new Date().toISOString(), ...x }; };
const sampaiDi = t => { if (S.pos.sim) { const [la, lo] = maju(t.lat, t.lon, 200, 8); S.pos.lat = la; S.pos.lon = lo; } };
const demoTitik = () => cari('RIAU-1') || tugas()[0];

const AL = {
  tab: e => { U.scr = e.dataset.k; }, kTitik: () => { U.scr = 'titik'; }, kTuju: () => { U.scr = 'tuju'; pesan('Isian tersimpan sebagai draf.'); },
  buka: e => { U.id = e.dataset.i; U.scr = 'tuju'; },
  sinyal: () => { S.luring = !S.luring; const n = kirimAntre(); pesan(S.luring ? 'Simulasi tanpa sinyal menyala.' : n ? `${n} laporan antre terkirim.` : 'Sinyal kembali.'); simpan(); },
  jalan: () => { const t = cari(U.id), d = kePos(t), m = Math.min(d - 6, Math.max(60, d / 3)); [S.pos.lat, S.pos.lon] = maju(S.pos.lat, S.pos.lon, arah(S.pos.lat, S.pos.lon, t.lat, t.lon), m); simpan(); },
  isi: () => { const t = cari(U.id); if (!t.draf) t.draf = { ...KOSONG, ...(t.lap || {}), foto: { ...(t.lap?.foto || {}) } }; t.draf.wkt = new Date().toISOString(); t.draf.gps = { acc: S.pos.acc, j: kePos(t), sim: S.pos.sim, lat: S.pos.lat, lon: S.pos.lon }; if (t.status === 'belum') t.status = 'draf'; U.scr = 'form'; U.pg = 0; simpan(); },
  hal: e => { U.pg = Math.max(0, Math.min(4, +e.dataset.k)); U.atas = 1; },
  posBaru: () => { const f = cari(U.id).draf; f.ulat = S.pos.lat; f.ulon = S.pos.lon; simpan(); },
  fotoContoh: e => { const a = e.dataset.k, i = LAIN.indexOf(a); cari(U.id).draf.foto[a] = i < 0 ? 'cn' : `c${[5, 7, 8, 11][i % 4]}-${ARAH[Math.floor(i / 4)].toLowerCase()}`; simpan(); },
  hapusFoto: e => { const t = cari(U.id), f = t.draf.foto, v = f[e.dataset.k]; delete f[e.dataset.k]; const sisa = fotoLain(t.draf).map(a => f[a]); LAIN.forEach((a, i) => { if (sisa[i]) f[a] = sisa[i]; else delete f[a]; }); buangFoto(t, v); simpan(); },
  kirim: async () => { const t = cari(U.id); if (cek(t, t.draf).h.length) return; t.lap = t.draf; delete t.draf; delete t.cat; t.ver++; t.status = daring() ? 'terkirim' : 'antre'; catat(t, `Laporan versi ${t.ver} ${daring() ? 'terkirim' : 'disimpan, menunggu sinyal'}`); await simpan(); pesan(daring() ? 'Laporan terkirim ke pemeriksa.' : 'Laporan disimpan. Terkirim saat ada sinyal.'); U.scr = 'laporan'; },
  dekat: () => { pesan('Mencari posisi Anda...'); nyalaGps(() => { S.titik = S.titik.filter(t => !t.dekat); [[40, 45, 0], [150, 90, 1], [270, 160, 2]].forEach(([b, m, j], i) => { const [lat, lon] = maju(S.pos.lat, S.pos.lon, b, m); S.titik.push({ id: 'DEKAT-' + (i + 1), kode: `CTH-DEKAT-00${i + 1}`, prov: 'Sekitar Anda', khg: 'KHG Contoh', desa: 'Sekitar Anda', jenis: JENIS[j], lat, lon, status: 'belum', lap: null, log: [], ver: 0, dekat: 1 }); }); simpan(); pesan('Tiga titik contoh terpasang di sekitar Anda.'); gambar(); }); },
  bagi: async e => {
    const t = cari(e.dataset.i), foto = {}; for (const [a, v] of Object.entries(t.lap.foto)) foto[a] = v[0] === 'c' ? v : srcFoto(t, a);
    const b = new File([JSON.stringify({ tipe: 'sitirta-laporan', titik: { ...t, draf: undefined }, foto })], `Laporan ${t.kode}.json`, { type: 'application/json' });
    try { if (navigator.canShare?.({ files: [b] })) return await navigator.share({ files: [b], title: b.name }); } catch (x) { if (x.name === 'AbortError') return; } unduh(b, b.name); pesan('Berkas laporan diunduh.');
  },
  d1: () => { const t = demoTitik(); U.id = t.id; U.scr = 'tuju'; pesan('Tekan Simulasi jalan sampai jaraknya di bawah 20 m.'); },
  d2: () => { const t = demoTitik(); if (!/belum|draf/.test(t.status)) return pesan('Titik ini sudah dikirim. Tekan Ulangi data contoh di beranda.'); sampaiDi(t); const [ulat, ulon] = maju(t.lat, t.lon, 70, 34); isiContoh(t, { hasil: 'geser', ulat, ulon }); t.status = 'draf'; U.id = t.id; U.scr = 'form'; U.pg = 0; U.atas = 1; simpan(); },
  d3: () => { const t = cari('RIAU-4'); if (!t || !/belum|draf/.test(t.status)) return pesan('Titik contoh ini sudah dikirim. Tekan Ulangi data contoh di beranda.'); S.luring = true; sampaiDi(t); isiContoh(t, { panjang: '50', kawasan: 'Hutan lindung' }); t.status = 'draf'; U.id = t.id; U.scr = 'form'; U.pg = 4; pesan('Sinyal dimatikan. Tekan Kirim, lalu nyalakan sinyal di kanan atas.'); simpan(); },
  d4: () => { const t = cari('RIAU-5'); U.id = t.id; U.scr = 'tuju'; }
};
