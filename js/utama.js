/* Beranda, perpindahan halaman, dan tombol */
function vBeranda() {
  const url = location.origin + location.pathname + '#/lapangan';
  return `<div class="br"><header class="kb"><a class="lg" href="#/"><img src="img/logo.png" alt="Logo BPGMN"><b>Rengam</b></a><nav><a href="#/lapangan">Lapangan</a><a href="#/kantor/peta">Peta</a><a href="#/kantor/dasbor">Dasbor</a></nav><span class="beta">Versi beta, data contoh</span></header>
  <section class="hr"><div><h1>Survei infrastruktur pembasahan gambut, dari ponsel petugas ke meja kantor</h1><p>Petugas mengukur dan memotret kanal di lapangan. Kantor memeriksa laporannya, melihat kemajuannya di peta, dan memakai datanya untuk DED dan RAB.</p><div class="ad"><a class="bt bs" href="#/lapangan">${ik('device-mobile')}Buka aplikasi lapangan</a><a class="bt bs g" href="#/kantor/peta">${ik('device-laptop')}Buka data kantor</a></div></div><img class="ft" src="img/kanal-1.jpg" alt="Kanal di lahan gambut"></section>
  <section class="pt"><div class="hpq"><div class="qr">${qr(url)}</div><p>Pindai untuk membuka aplikasi lapangan di ponsel.</p></div><div><h2>Alur kerjanya</h2><ol class="alr"><li><b>Menuju titik</b>Jarak dan arah ke titik rencana terlihat di ponsel.</li><li><b>Mengisi formulir</b>Ukuran kanal, kondisi lokasi, dan empat foto. Isian yang kurang langsung diperingatkan.</li><li><b>Mengirim laporan</b>Tanpa sinyal, laporan antre di ponsel.</li><li><b>Memeriksa di kantor</b>Laporan disetujui atau dikembalikan dengan catatan.</li><li><b>Menyusun DED dan RAB</b>Ukuran sekat dan volume keluar dari data yang disetujui.</li></ol></div></section>
  <section class="bd"><h2>Beta ini dan aplikasi jadinya</h2><table class="tb"><thead><tr><th></th><th>Versi beta ini</th><th>Aplikasi jadi</th></tr></thead><tbody><tr><td>Data</td><td>Contoh, tersimpan di perangkat masing-masing</td><td>Tersimpan di server dan terlihat semua pengguna sesuai wilayahnya</td></tr><tr><td>Laporan ke kantor</td><td>Langsung di perangkat yang sama, atau lewat berkas</td><td>Otomatis dari ponsel ke kantor</td></tr><tr><td>Akun</td><td>Tanpa masuk</td><td>Akun per petugas, pemeriksa, dan pimpinan</td></tr><tr><td>DED dan RAB</td><td>Sekat permanen beton, belum disahkan</td><td>Tahap 2, setelah template semua jenis pekerjaan lengkap</td></tr></tbody></table></section>
  <footer><p>Rengam, dari kata Perencanaan Gambut, adalah usulan nama dan belum ditetapkan. Badan Pengelolaan Gambut dan Mangrove Nasional.</p><button class="tx" data-a="ulang">${ik('refresh')}Ulangi data contoh dari awal</button></footer></div>`;
}
const lap = () => location.hash.startsWith('#/lapangan'), kan = () => location.hash.startsWith('#/kantor');
function gambar() {
  const fok = document.activeElement?.id, kur = document.activeElement?.selectionStart, sc = $('#isi')?.scrollTop, dl = $('.kol1 .dft')?.scrollTop, app = $('#app'); buangPeta(); mP = mK = gSaya = null;
  if (kan()) { const h = location.hash.split('/')[2]; K.hal = MENU.some(m => m[0] === h) ? h : 'peta'; }
  document.body.className = lap() ? 'b-lap' : kan() ? 'b-kan k-' + K.hal : 'b-brd';
  app.innerHTML = lap() ? vLapangan() : kan() ? vKantor() : vBeranda();
  document.title = lap() ? 'Aplikasi lapangan | Rengam beta' : kan() ? MENU.find(m => m[0] === K.hal)[1] + ' | Rengam beta' : 'Rengam beta';
  if (sc && !U.atas && $('#isi')) $('#isi').scrollTop = sc; U.atas = 0; if (dl && $('.kol1 .dft')) $('.kol1 .dft').scrollTop = dl;
  if (fok) { const e = document.getElementById(fok); if (e) { e.focus({ preventScroll: true }); try { e.setSelectionRange(kur, kur); } catch { /* bukan kolom teks */ } } }
  lap() ? setelahLapangan() : kan() && setelahKantor();
}
const A = {
  ...AL, ...AK, tutup: () => { tutup(); return 'diam'; },
  besar: e => { const t = cari(e.dataset.i), a = e.dataset.k, f = U.scr === 'form' && lap() ? t.draf : t.lap; dialog(`<img class="bsr" src="${esc(srcFoto(t, a, f))}" alt="Foto ${a.toLowerCase()}"><div class="ad"><p>${esc(t.kode)}, ${a.toLowerCase()}</p><button class="bt g" data-a="tutup">Tutup</button></div>`); return 'diam'; },
  ulang: async () => { await Db.bersih().catch(() => 0); navigator.geolocation?.clearWatch(wGps); S = awal(); FO = {}; Object.assign(U, { scr: 'titik', id: null, pg: 0, cari: '' }); await simpan(); pesan('Data contoh kembali seperti semula.'); }
};
document.addEventListener('click', async e => {
  if (e.target.id === 'dialog') return tutup();
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const r = await A[b.dataset.a]?.(b, e); if (r !== 'diam' && b.dataset.a !== 'bagi' && b.dataset.a !== 'dekat') gambar();
});
document.addEventListener('input', e => {
  const x = e.target; if (x.id === 'cari') { U.cari = x.value; return gambar(); } if (x.id === 'kcat') { K.cat = x.value; return; }
  if (x.dataset.f && lap()) { const t = cari(U.id); t.draf[x.dataset.f] = x.value; simpan(); if (x.type === 'radio' || x.dataset.f === 'alasan' && 0) return gambar(); const p = $('#pn'); if (p) p.innerHTML = penampang(t, t.draf); }
});
document.addEventListener('change', async e => {
  const x = e.target;
  if (x.dataset.s) { K[x.dataset.s] = x.value; if (K.hal === 'peta') { K.buka = null; laci(); return isiPeta(true); } return gambar(); }
  if (x.dataset.l) { K.lap[x.dataset.l] = x.checked ? 1 : 0; return isiPeta(); }
  if (x.dataset.p && x.files[0]) { const t = cari(U.id), a = x.dataset.p; try { const d = await potret(x.files[0], t, a), nm = 'u' + a + Date.now(), lama = t.draf.foto[a]; FO[`${t.id}/${nm}`] = d; await Db.put(`f:${t.id}/${nm}`, d); t.draf.foto[a] = nm; buangFoto(t, lama); await simpan(); } catch { pesan('Foto tidak bisa dibaca. Coba ambil ulang.'); } return gambar(); }
  if (x.dataset.u && x.files.length) {
    const f = [...x.files]; x.value = '';
    if (x.dataset.u === 'titik') return bacaTitik(f[0]).catch(() => pesan('Berkas Excel tidak bisa dibaca.')); if (x.dataset.u === 'laporan') return bacaLaporan(f);
    try { const j = JSON.parse(await f[0].text()); if (j.tipe !== 'sitirta-rab' || !j.rab.every(r => r.length === 4 && r.every(Number.isFinite))) throw 0; S.rab = j.rab; await simpan(); pesan('Angka RAB tampil di laptop ini saja.'); gambar(); } catch { pesan('Ini bukan berkas RAB yang benar.'); }
  }
});
addEventListener('hashchange', () => { tutup(); scrollTo(0, 0); gambar(); });
addEventListener('online', () => { const n = kirimAntre(); if (n) pesan(`${n} laporan antre terkirim.`); gambar(); }); addEventListener('offline', gambar);
let tSiar; if (siar) siar.onmessage = () => { clearTimeout(tSiar); tSiar = setTimeout(terima, 200); };
async function terima() { const isi = lap() && U.scr === 'form' || kan() && document.activeElement?.id === 'kcat'; const pos = S.pos; await muat(); if (!pos.sim) S.pos = pos; if (!isi) gambar(); }
muat().then(() => { kirimAntre(); gambar(); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => 0);
