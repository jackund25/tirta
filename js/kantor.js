/* Halaman kantor untuk laptop. Tata letaknya mengacu ke PRIMS: peta penuh dengan panel layer, dan dasbor berkartu. */
const K = { hal: 'peta', id: 'RIAU-3', prov: '', st: '', jenis: '', cat: '', lap: { titik: 1, infra: 1, geser: 1 }, buka: null, ded: '' };
const MENU = [['peta', 'Peta'], ['periksa', 'Periksa laporan'], ['data', 'Data'], ['dasbor', 'Dasbor'], ['ded', 'DED dan RAB']];
const saring = () => S.titik.filter(t => (!K.prov || t.prov === K.prov) && (!K.st || t.status === K.st) && (!K.jenis || t.jenis === K.jenis));
const provinsi = () => [...new Set(S.titik.map(t => t.prov))];
const op = (v, l, c) => `<option value="${esc(v)}" ${c === v ? 'selected' : ''}>${esc(l)}</option>`;
const filt = (k, l, o) => `<label class="fl">${l}<select data-s="${k}">${op('', 'Semua', K[k])}${o.map(x => Array.isArray(x) ? op(x[0], x[1], K[k]) : op(x, x, K[k])).join('')}</select></label>`;
let mK, gK;

const kepala = judul => { const n = S.titik.filter(t => /terkirim|perencana/.test(t.status)).length; return `<header class="kp ${judul ? 'tinggi' : ''}"><div class="kb"><a class="lg" href="#/"><img src="img/logo.png" alt="Logo BPGMN"><b>Rengam</b></a><nav>${MENU.map(([k, l]) => `<a href="#/kantor/${k}" ${K.hal === k ? 'aria-current="page"' : ''}>${l}${k === 'periksa' && n ? `<i>${n}</i>` : ''}</a>`).join('')}</nav><span class="beta">Versi beta, data contoh</span></div>${judul || ''}</header>`; };
const judul = (a, b) => `<div class="jd"><h1>${a}</h1><p>${b}</p></div>`;

/* ---------- peta ---------- */
function kPeta() {
  const n = Object.values(K.lap).filter(Boolean).length;
  return kepala() + `<div class="pp"><div id="mk"></div><section class="ly"><h2>${ik('stack-2')}<span id="nly">${n} Layer Aktif</span></h2>
  <div class="lc"><label><input type="checkbox" data-l="titik" ${K.lap.titik ? 'checked' : ''}>Titik survei</label><div class="lgd">${['belum', 'terkirim', 'perbaikan', 'perencana', 'setuju'].map(s => `<span><i style="background:${WARNA[s]}"></i>${ST[s]}</span>`).join('')}</div></div>
  <div class="lc"><label><input type="checkbox" data-l="geser" ${K.lap.geser ? 'checked' : ''}>Usulan titik bergeser</label></div><div class="lc"><label><input type="checkbox" data-l="infra" ${K.lap.infra ? 'checked' : ''}>Sekat yang sudah ada</label></div>
  <div class="dua">${filt('prov', 'Provinsi', provinsi())}${filt('jenis', 'Jenis pekerjaan', JENIS)}</div></section>
  <div class="kn"><button data-a="kDasar" class="dsr"><span>Peta<br>dasar</span></button><div><button data-a="kPlus" aria-label="Perbesar">${ik('plus')}</button><button data-a="kMinus" aria-label="Perkecil">${ik('minus')}</button></div></div><aside class="lci" id="lci" hidden></aside></div>`;
}
const SISI = { Riau: 'left', Jambi: 'left', 'Kalimantan Barat': 'top', 'Kalimantan Selatan': 'right' };
function isiPeta(pas) {
  const T = saring(); $('#nly').textContent = Object.values(K.lap).filter(Boolean).length + ' Layer Aktif';
  if (pas && T.length) mK.fitBounds(L.latLngBounds(T.map(t => [t.lat, t.lon])).pad(.12), { paddingTopLeft: [innerWidth > 860 ? 390 : 16, 30], paddingBottomRight: [innerWidth > 860 ? 40 : 16, innerWidth > 860 ? 40 : $('.ly').offsetHeight + 20], maxZoom: 16 });
  gK?.remove(); gK = L.layerGroup().addTo(mK);
  if (mK.getZoom() < 10) { // dari jauh, titik digabung per provinsi
    if (K.lap.titik) [...new Set(T.map(t => t.prov))].forEach(p => { const a = T.filter(t => t.prov === p), b = L.latLngBounds(a.map(t => [t.lat, t.lon])); L.marker(b.getCenter(), { icon: L.divIcon({ className: 'bw', html: `<b class="klp">${a.length}</b>`, iconSize: [42, 42] }), title: `${p}, ${a.length} titik` }).addTo(gK).bindTooltip(p, { permanent: true, direction: SISI[p] || 'bottom', offset: { left: [-22, 0], right: [22, 0], top: [0, -20] }[SISI[p]] || [0, 20], className: 'tl prv' }).on('click', () => mK.fitBounds(b.pad(.25), { maxZoom: 16 })); });
    return;
  }
  if (K.lap.infra) INFRA.filter(i => !K.prov || i.prov === K.prov).forEach(i => pinInfra(i).addTo(gK));
  if (K.lap.geser) T.filter(t => geseran(t) > 0).forEach(t => { L.polyline([[t.lat, t.lon], [t.lap.ulat, t.lap.ulon]], { color: '#2b2b2b', dashArray: '6 6', weight: 2 }).addTo(gK); pinBaru(t.lap.ulat, t.lap.ulon).addTo(gK); });
  if (K.lap.titik) T.forEach(t => pin(t, K.buka === t.id).addTo(gK).bindTooltip(t.kode, { direction: 'top' }).on('click', () => { K.buka = t.id; isiPeta(); laci(); }));
}
function laci() {
  const t = K.buka && cari(K.buka), e = $('#lci'); if (!e) return; e.hidden = !t; if (!t) return;
  e.innerHTML = `<button class="ib" data-a="kTutupLaci" aria-label="Tutup">${ik('x')}</button><h2>${esc(t.kode)}</h2>${pil(t.status)}<p>${esc(t.jenis)}<br>${esc(t.desa)}, ${esc(t.prov)}</p>${t.lap ? `<div class="ang"><div><b>${esc(t.lap.lebar) || '-'}</b>m lebar</div><div><b>${esc(t.lap.dt) || '-'}</b>m dalam</div><div><b>${nf(geseran(t))}</b>m geser</div></div><div class="f4">${ARAH.map(a => gbr(t, a)).join('')}</div><a class="bt" href="#/kantor/periksa" data-a="kKe" data-i="${esc(t.id)}">Lihat laporan</a>` : '<p class="kc">Belum ada laporan dari petugas.</p>'}<p class="kc">Titik rencana<br>${krd(t.lat, t.lon)}</p>`;
}

/* ---------- periksa ---------- */
const baris = (l, v) => `<div><dt>${l}</dt><dd>${v === '' || v == null ? '-' : esc(v)}</dd></div>`, km = v => v ? v + ' km' : '';
function kPeriksa() {
  const urut = ['terkirim', 'perencana', 'perbaikan', 'antre', 'setuju', 'batal'], T = saring().filter(t => t.lap).sort((a, b) => urut.indexOf(a.status) - urut.indexOf(b.status)); if (!T.some(t => t.id === K.id)) K.id = T[0]?.id;
  const t = K.id && cari(K.id);
  return kepala(judul('Periksa laporan', 'Setujui laporan petugas atau kembalikan dengan catatan')) + `<main class="pr"><div class="kol1"><div class="dua">${filt('prov', 'Provinsi', provinsi())}${filt('st', 'Status', urut.map(s => [s, ST[s]]))}</div><div class="dft kartu">${T.map(x => `<button class="kt1" data-a="kPilih" data-i="${esc(x.id)}" ${x.id === K.id ? 'aria-current="true"' : ''}><i style="background:${WARNA[x.status]}"></i><span><b>${esc(x.kode)}</b>${esc(x.jenis)}<br>${pil(x.status)}</span><em>${geseran(x) ? `geser ${nf(geseran(x))} m` : ''}</em></button>`).join('') || '<p class="kc">Tidak ada laporan yang cocok.</p>'}</div></div>${t ? rinci(t) : ''}</main>`;
}
function rinci(t) {
  const f = t.lap, g = geseran(t), c = cek(t, f), buka = /terkirim|perencana/.test(t.status);
  return `<article class="kartu rn"><div class="rh"><div><h2>${esc(t.kode)}</h2><p>${esc(t.jenis)}, ${esc(t.desa)}, ${esc(t.prov)}. Diisi ${tgl(f.wkt)}.</p></div>${pil(t.status)}</div>
  ${c.w.length ? `<div class="al"><b>Aplikasi menandai ${c.w.length} hal</b><ul>${c.w.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
  <div class="f4 lbr">${ARAH.map(a => gbr(t, a)).join('')}</div>
  ${fotoLain(f).length ? `<div class="ftl"><h3>Foto kondisi titik (${fotoLain(f).length})</h3><div class="f4 lbr lima">${fotoLain(f).map(a => gbr(t, a)).join('')}</div></div>` : ''}
  <div class="duo"><div><h3>Penampang kanal</h3>${penampang(t, f)}</div><div><h3>${f.hasil === 'geser' ? `Titik bergeser ${nf(g)} m` : f.hasil === 'batal' ? 'Tidak bisa dibangun' : 'Lokasi sesuai rencana'}</h3><div id="mk" class="mp kecil"></div>${f.hasil !== 'bisa' ? `<p><b>${esc(f.alasan)}</b><br>${esc(f.jelas)}</p>${f.foto.Bukti ? `<div class="f4 sat">${gbr(t, 'Bukti')}</div>` : ''}` : ''}</div></div>
  <dl class="dl">${baris('Kedalaman kiri, tengah, kanan', timbun(t) ? f.dt + ' m' : [f.dki, f.dt, f.dka].join(' ; ') + ' m')}${baris('Muka air kemarau, ukur, banjir', [f.kem, f.ukr, f.bjr].join(' ; ') + ' m')}${baris('Kondisi aliran', f.alir)}${baris('Tanah keras', f.keras && f.keras + ' m')}${baris('Tanah timbunan', f.tanah)}${baris('Jarak jalan kaki', km(f.jm))}${baris('Jarak motor', km(f.jr))}${baris('Jarak perahu', km(f.jp))}${baris('Jarak dump truck', km(f.jd))}${baris('Status kawasan', f.kawasan)}${baris('Persetujuan masyarakat', f.padi)}${baris('Jarak petugas saat mengisi', f.gps ? jrk(f.gps.j) : '')}</dl>
  ${buka ? `<div class="aksi"><label class="is">Catatan untuk petugas<textarea id="kcat" rows="2" placeholder="Wajib diisi kalau laporan dikembalikan">${esc(K.cat)}</textarea></label><div><button class="bt" data-a="kSetuju">${ik('check')}${f.hasil === 'batal' ? 'Setujui, titik tidak dibangun' : 'Setujui'}</button><button class="bt g" data-a="kBalik">Minta perbaikan</button>${g > GESER && t.status !== 'perencana' ? '<button class="bt g" data-a="kRencana">Teruskan ke tim perencana</button>' : ''}</div></div>` : t.status === 'setuju' && t.jenis === JENIS[0] ? `<div class="aksi"><a class="bt" href="#/kantor/ded" data-a="kDed" data-i="${esc(t.id)}">${ik('ruler-measure')}Lihat draf DED dan RAB</a></div>` : ''}
  <details><summary>Riwayat</summary><ul>${t.log.map(([w, s]) => `<li>${tgl(w)}: ${esc(s)}</li>`).join('')}</ul></details></article>`;
}

/* ---------- data ---------- */
const KOL = [['Kode', t => t.kode, 18], ['Jenis pekerjaan', t => t.jenis, 20], ['Provinsi', t => t.prov, 18], ['Desa', t => t.desa, 16], ['Status', t => ST[t.status], 16], ['Lintang rencana', t => +t.lat.toFixed(6), 13], ['Bujur rencana', t => +t.lon.toFixed(6), 13], ['Lintang bangun', t => t.blat == null ? '' : +t.blat.toFixed(6), 13], ['Bujur bangun', t => t.blon == null ? '' : +t.blon.toFixed(6), 13], ['Geser (m)', t => t.lap ? Math.round(geseran(t)) : '', 9], ['Alasan bergeser', t => t.lap?.alasan || '', 24], ['Lebar (m)', t => angka(t.lap?.lebar), 9], ['Dalam (m)', t => angka(t.lap?.dt), 9], ['Muka air (m)', t => angka(t.lap?.ukr), 11], ['Jalan kaki (km)', t => angka(t.lap?.jm), 12], ['Motor (km)', t => angka(t.lap?.jr), 10], ['Perahu (km)', t => angka(t.lap?.jp), 10], ['Dump truck (km)', t => angka(t.lap?.jd), 12], ['Tanah timbunan', t => t.lap?.tanah || '', 14]];
const angka = v => isNaN(N(v)) ? '' : N(v);
const kolFoto = T => [...ARAH, ...LAIN.slice(0, Math.max(0, ...T.map(t => fotoLain(t.lap).length)))]; // kolom tambahan hanya sebanyak yang terpakai
function kData() {
  const T = saring(), KF = kolFoto(T);
  return kepala(judul('Data', 'Satu baris per titik, foto di kolom paling kanan')) + `<main class="kartu dt"><div class="alat">${filt('prov', 'Provinsi', provinsi())}${filt('jenis', 'Jenis pekerjaan', JENIS)}${filt('st', 'Status', Object.entries(ST))}<div class="kan"><button class="bt" data-a="kExcel">${ik('file-spreadsheet')}Unduh Excel</button><label class="bt g">${ik('upload')}Unggah titik rencana<input type="file" accept=".xlsx" data-u="titik"></label><label class="bt g">${ik('photo')}Buka berkas laporan<input type="file" accept=".json,application/json" multiple data-u="laporan"></label></div></div>
  <p class="kc">${T.length} titik. <button class="tx" data-a="kContohXl">Unduh contoh format titik rencana</button></p><div class="gl"><table><thead><tr>${KOL.map(k => `<th>${k[0]}</th>`).join('')}${KF.map(a => `<th>${a}</th>`).join('')}</tr></thead><tbody>${T.map(t => `<tr>${KOL.map((k, i) => { const v = k[1](t); return i === 4 ? `<td>${pil(t.status)}</td>` : `<td class="${typeof v === 'number' ? 'n' : ''}">${typeof v === 'number' ? v.toLocaleString('id-ID', { maximumFractionDigits: 6, useGrouping: false }) : esc(v)}</td>`; }).join('')}${KF.map(a => `<td>${t.lap?.foto?.[a] ? gbr(t, a) : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div></main>`;
}
async function excel() {
  pesan('Menyiapkan Excel...'); await skrip('vendor/exceljs.min.js'); const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet('Data survei', { views: [{ state: 'frozen', xSplit: 1, ySplit: 1 }] }), T = saring(), KF = kolFoto(T);
  ws.columns = [...KOL.map(k => ({ header: k[0], width: k[2] })), ...KF.map(a => ({ header: a, width: 15 }))]; const h = ws.getRow(1); h.font = { bold: true, color: { argb: 'FFFFFFFF' } }; h.eachCell(c => c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F6B33' } });
  const id = new Map(), gb = async s => { if (id.has(s)) return id.get(s); const o = s.startsWith('data:') ? { base64: s, extension: 'jpeg' } : { buffer: await (await fetch(s)).arrayBuffer(), extension: 'jpeg' }, i = wb.addImage(o); id.set(s, i); return i; };
  for (const t of T) { const r = ws.addRow(KOL.map(k => k[1](t))); r.alignment = { vertical: 'middle', wrapText: true }; if (t.lap) { r.height = 60; for (let i = 0; i < KF.length; i++) { const s = srcFoto(t, KF[i]); if (s) ws.addImage(await gb(s), { tl: { col: KOL.length + i + .05, row: r.number - 1 + .05 }, ext: { width: 100, height: 74 } }); } } }
  unduh(new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Data survei contoh.xlsx'); pesan('Excel selesai diunduh.');
}
const KEP = ['Kode', 'Jenis pekerjaan', 'Provinsi', 'KHG', 'Desa', 'Lintang', 'Bujur'];
async function contohXl() { await skrip('vendor/exceljs.min.js'); const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet('Titik rencana'); ws.columns = KEP.map(h => ({ header: h, width: 22 })); ws.getRow(1).font = { bold: true }; ws.addRow(['CTH-RIAU-101', JENIS[0], 'Riau', 'KHG Contoh Riau', 'Desa Contoh A', .5262, 101.9248]); ws.addRow(['CTH-RIAU-102', JENIS[2], 'Riau', 'KHG Contoh Riau', 'Desa Contoh B', .5281, 101.9267]); unduh(new Blob([await wb.xlsx.writeBuffer()]), 'Contoh titik rencana.xlsx'); }
let antreT = [];
async function bacaTitik(file) {
  await skrip('vendor/exceljs.min.js'); const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await file.arrayBuffer()); const ws = wb.worksheets[0], val = c => { const v = c.value; return v && typeof v === 'object' ? v.result ?? v.text ?? v.richText?.map(x => x.text).join('') ?? '' : v ?? ''; };
  const kol = {}; ws.getRow(1).eachCell((c, i) => { const k = KEP.findIndex(x => x.toLowerCase() === String(val(c)).trim().toLowerCase()); if (k >= 0) kol[KEP[k]] = i; }); const kr = KEP.filter(k => !kol[k]); if (kr.length) return dialog(`<h2>Kolom belum lengkap</h2><p>Tambahkan kolom ${esc(kr.join(', '))} di baris pertama.</p><button class="bt" data-a="tutup">Tutup</button>`);
  antreT = []; const salah = [], ingat = [], kode = new Set(S.titik.map(t => t.kode));
  ws.eachRow((r, i) => {
    if (i === 1) return; const g = k => val(r.getCell(kol[k])), t = { kode: String(g('Kode')).trim(), jenis: String(g('Jenis pekerjaan')).trim(), prov: String(g('Provinsi')).trim(), khg: String(g('KHG')).trim(), desa: String(g('Desa')).trim(), lat: N(g('Lintang')), lon: N(g('Bujur')) }; if (!t.kode && isNaN(t.lat)) return;
    if (!t.kode || !JENIS.includes(t.jenis) || isNaN(t.lat) || isNaN(t.lon)) return salah.push(`Baris ${i}: kode, jenis pekerjaan, atau koordinat belum benar`); if (kode.has(t.kode)) return salah.push(`Baris ${i}: kode ${t.kode} sudah dipakai`); if (t.lat < -11.5 || t.lat > 6.5 || t.lon < 94.5 || t.lon > 141.5) return salah.push(`Baris ${i}: koordinat di luar Indonesia`);
    const s = [...S.titik, ...antreT].find(o => jarak(o.lat, o.lon, t.lat, t.lon) < 5); if (s) ingat.push(`Baris ${i}: koordinatnya sama dengan ${s.kode}`); if (INFRA.some(o => jarak(o.lat, o.lon, t.lat, t.lon) < DEKAT)) ingat.push(`Baris ${i}: kurang dari ${DEKAT} m dari sekat yang sudah ada`);
    kode.add(t.kode); antreT.push({ ...t, id: 'U-' + t.kode, status: 'belum', lap: null, log: [], ver: 0 });
  });
  const ul = a => `<ul>${a.slice(0, 8).map(x => `<li>${esc(x)}</li>`).join('')}${a.length > 8 ? `<li>dan ${a.length - 8} lainnya</li>` : ''}</ul>`;
  dialog(`<h2>${antreT.length} titik siap ditambahkan</h2>${salah.length ? `<div class="al s"><b>${salah.length} baris dilewati</b>${ul(salah)}</div>` : ''}${ingat.length ? `<div class="al"><b>${ingat.length} peringatan</b>${ul(ingat)}</div>` : ''}<p>Setelah ditambahkan, koordinat rencana terkunci.</p><div class="ad"><button class="bt" data-a="kTambah" ${antreT.length ? '' : 'disabled'}>Tambahkan</button><button class="bt g" data-a="tutup">Batal</button></div>`);
}
async function bacaLaporan(files) {
  let n = 0; for (const x of files) { try {
    const j = JSON.parse(await x.text()), a = j.titik, f = a?.lap; if (j.tipe !== 'sitirta-laporan' || !f || !JENIS.includes(a.jenis) || !ST[a.status] || !isFinite(a.lat) || !isFinite(a.lon)) throw 0;
    const id = String(a.id), lap = { ...KOSONG, foto: {} }; for (const k in KOSONG) if (!/foto|gps|ulat|ulon/.test(k)) lap[k] = String(f[k] ?? ''); if (isFinite(f.ulat) && f.ulat !== null) { lap.ulat = +f.ulat; lap.ulon = +f.ulon; } lap.gps = { acc: +f.gps?.acc || 0, j: +f.gps?.j || 0, sim: !!f.gps?.sim }; if (f.gps?.lat != null && isFinite(f.gps.lat) && isFinite(f.gps.lon)) { lap.gps.lat = +f.gps.lat; lap.gps.lon = +f.gps.lon; }
    for (const k of [...ARAH, 'Bukti', ...LAIN]) { const v = j.foto?.[k]; if (/^c(5|7|8|11|n)(-(hulu|hilir|kanan|kiri))?$/.test(v)) lap.foto[k] = v; else if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v || '')) { const nm = 'u' + k + Date.now(); FO[`${id}/${nm}`] = v; await Db.put(`f:${id}/${nm}`, v); lap.foto[k] = nm; } }
    const t = { id, kode: String(a.kode), prov: String(a.prov), khg: String(a.khg), desa: String(a.desa), jenis: a.jenis, lat: +a.lat, lon: +a.lon, status: a.status === 'antre' ? 'terkirim' : a.status, lap, ver: +a.ver || 1, log: [[new Date().toISOString(), 'Dibuka dari berkas laporan']] }, i = S.titik.findIndex(o => o.kode === t.kode); if (i < 0) S.titik.push(t); else { t.id = S.titik[i].id; S.titik[i] = t; if (t.id !== id) for (const v of Object.values(lap.foto)) if (v[0] === 'u') { FO[`${t.id}/${v}`] = FO[`${id}/${v}`]; await Db.put(`f:${t.id}/${v}`, FO[`${t.id}/${v}`]); } } K.id = t.id; n++;
  } catch { pesan(`${x.name} bukan berkas laporan yang benar.`); } }
  if (n) { await simpan(); pesan(`${n} laporan dibuka.`); location.hash = '#/kantor/periksa'; gambar(); }
}

/* ---------- dasbor ---------- */
function kDasbor() {
  const T = S.titik, n = f => T.filter(f).length, sdh = t => t.lap && !/belum|draf|antre/.test(t.status), krt = (l, v, u) => `<div class="kr"><span>${l}</span><b>${nf(v)}</b><em>${u}</em></div>`, P = provinsi();
  return kepala(judul('Dasbor', 'Ringkasan kemajuan survei di 7 provinsi prioritas')) + `<main><section class="kartu ds"><h2>Kemajuan survei</h2><p class="kc">Semua angka di halaman ini data contoh.</p><div class="krs">${krt('Titik rencana', T.length, 'titik')}${krt('Sudah disurvei', n(sdh), 'titik')}${krt('Disetujui', n(t => t.status === 'setuju'), 'titik')}${krt('Menunggu diperiksa', n(t => /terkirim|perencana/.test(t.status)), 'laporan')}${krt('Titik bergeser', n(t => geseran(t) > GESER), 'titik')}</div></section>
  <section class="kartu ds"><h2>Per provinsi</h2><div class="lgd"><span><i style="background:${WARNA.setuju}"></i>Disetujui</span><span><i style="background:${WARNA.terkirim}"></i>Sudah disurvei</span><span><i style="background:#e6e7dc"></i>Belum</span></div>${P.map(p => { const a = T.filter(t => t.prov === p), s = a.filter(t => t.status === 'setuju').length, d = a.filter(sdh).length - s; return `<a class="bp" href="#/kantor/peta" data-a="kProv" data-k="${esc(p)}"><span>${esc(p)}</span><div role="img" aria-label="${s} disetujui, ${d} disurvei, dari ${a.length}"><i style="width:${s / a.length * 100}%;background:${WARNA.setuju}"></i><i style="width:${d / a.length * 100}%;background:${WARNA.terkirim}"></i></div><b>${s + d} dari ${a.length}</b></a>`; }).join('')}</section>
  <section class="kartu ds"><h2>Per jenis pekerjaan</h2><div class="krs">${JENIS.map(j => krt(j, n(t => t.jenis === j && sdh(t)), `dari ${n(t => t.jenis === j)} titik`)).join('')}</div></section></main>`;
}

/* ---------- DED dan RAB ---------- */
function hitung(f) {
  const w = N(f.lebar), d = N(f.dt); if (!(w >= 3 && w <= 7 && d >= .75 && d <= 3)) return null;
  const gw = Math.ceil(w * 2 - 1e-9) / 2, gd = Math.ceil(d * 4 - 1e-9) / 4, r = DED_TABEL.find(x => x[0] === gw && x[1] === gd), b = w > 5, rab = S.rab?.find(x => x[0] === gw && x[1] === gd);
  return { w, d, gw, gd, ls: Math.ceil(w + 2 - 1e-9), ps: b ? 6 : 4, sp: b ? 3 : 2, pl: 2, r, rab };
}
function gbrAtas(h) {
  const W = 430, s = 300 / (h.ls + 3), cx = W / 2, x = m => cx + m * s, y0 = 74, y = m => y0 + m * s, sp = h.sp / 2, a = (h.ps - h.sp) / 2, H = y(h.ps + h.pl) + 46, dm = (x1, x2, yy, t) => `<path d="M${x1} ${yy}H${x2}M${x1} ${yy - 5}V${yy + 5}M${x2} ${yy - 5}V${yy + 5}" class="uk"/><text x="${(x1 + x2) / 2}" y="${yy - 6}" text-anchor="middle" class="tt">${t}</text>`, dv = (y1, y2, xx, t) => `<path d="M${xx} ${y1}V${y2}M${xx - 5} ${y1}H${xx + 5}M${xx - 5} ${y2}H${xx + 5}" class="uk"/><text x="${xx + 7}" y="${(y1 + y2) / 2 + 4}" class="tt">${t}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Skema tampak atas sekat"><rect x="0" y="44" width="${W}" height="${H - 44}" fill="#dfe6cd"/><rect x="${x(-h.w / 2)}" y="44" width="${h.w * s}" height="${H - 44}" fill="#bcd6ea"/>
  <path d="M${x(-h.ls / 2)} ${y(0)}L${x(-sp)} ${y(a)}H${x(sp)}L${x(h.ls / 2)} ${y(0)}V${y(h.ps)}L${x(sp)} ${y(a + h.sp)}H${x(-sp)}L${x(-h.ls / 2)} ${y(h.ps)}Z" fill="#cfcabd" stroke="#4a463c" stroke-width="3"/><rect x="${x(-sp)}" y="${y(a)}" width="${h.sp * s}" height="${h.sp * s}" fill="#efece3" stroke="#4a463c" stroke-width="2"/><rect x="${x(-sp)}" y="${y(a + h.sp)}" width="${h.sp * s}" height="${h.pl * s}" fill="#efece3" stroke="#4a463c" stroke-dasharray="5 4"/>
  <text x="${cx}" y="${y(h.ps / 2) + 4}" text-anchor="middle" class="tt">pelimpah</text><text x="${cx}" y="${y(a + h.sp + h.pl / 2) + 4}" text-anchor="middle" class="tt">peluncur</text>
  ${dm(x(-h.ls / 2), x(h.ls / 2), 34, `lebar sekat ${nf(h.ls, 1)} m`)}${dm(x(-h.w / 2), x(h.w / 2), H - 12, `lebar kanal ${nf(h.w, 1)} m`)}${dv(y(0), y(h.ps), x(h.ls / 2) + 12, `${h.ps} m`)}${dv(y(a + h.sp), y(a + h.sp + h.pl), x(sp) + 10, `${h.pl} m`)}</svg>`;
}
function gbrDepan(h) {
  const W = 430, s = 300 / (h.ls + 3), cx = W / 2, x = m => cx + m * s, y = m => 40 + m * s, H = y(h.d + 2.3) + 14, sp = h.sp / 2, n = Math.round(h.ls * 2);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Skema tampak depan sekat"><path d="M0 40H${x(-h.w / 2)}V${y(h.d)}H${x(h.w / 2)}V40H${W}V${H}H0Z" fill="#8a6748"/><path d="M0 40H${x(-h.w / 2)}V46H0ZM${x(h.w / 2)} 40H${W}V46H${x(h.w / 2)}Z" fill="#6b9448"/>
  ${Array.from({ length: n }, (_, i) => `<path d="M${x(-h.ls / 2 + .25 + i * (h.ls - .5) / (n - 1))} ${y(h.d + .3)}V${y(h.d + 2)}" stroke="#e8d3ae" stroke-width="4"/>`).join('')}
  <path d="M${x(-h.ls / 2)} 40H${x(-sp)}V${y(.4)}H${x(sp)}V40H${x(h.ls / 2)}V${y(h.d + .3)}H${x(-h.ls / 2)}Z" fill="#cfcabd" stroke="#4a463c" stroke-width="2.5"/><path d="M${x(-sp)} 24H${x(sp)}M${x(-sp)} 19V29M${x(sp)} 19V29" class="uk"/><text x="${cx}" y="16" text-anchor="middle" class="tt">pelimpah ${h.sp} m</text><path d="M${x(h.ls / 2) + 12} 40V${y(h.d)}M${x(h.ls / 2) + 7} 40H${x(h.ls / 2) + 17}M${x(h.ls / 2) + 7} ${y(h.d)}H${x(h.ls / 2) + 17}" stroke="#fff" fill="none"/><text x="${x(h.ls / 2) + 18}" y="${y(h.d / 2) + 4}" class="tw">${nf(h.d, 2)} m</text><text x="${cx}" y="${y(h.d + 1.3)}" text-anchor="middle" class="tt" paint-order="stroke" stroke="#8a6748" stroke-width="4" style="fill:#fff">cerucuk</text></svg>`;
}
function kDed() {
  const T = S.titik.filter(t => t.status === 'setuju' && t.jenis === JENIS[0]); if (!T.some(t => t.id === K.ded)) K.ded = T.find(t => t.prov === 'Riau')?.id || T[0]?.id || ''; const t = cari(K.ded), h = t && hitung(t.lap), rp = v => 'Rp' + nf(v);
  return kepala(judul('DED dan RAB', 'Contoh Tahap 2: ukuran, volume, dan biaya keluar dari data survei')) + `<main class="kartu dd"><div class="alat"><label class="fl lb">Titik yang sudah disetujui<select data-s="ded">${T.map(x => op(x.id, `${x.kode}, ${x.prov}`, K.ded)).join('')}</select></label><div class="kan"><button class="bt g" data-a="cetak">${ik('printer')}Cetak draf</button></div></div>
  ${!t ? '<p>Belum ada titik sekat permanen yang disetujui.</p>' : !h ? '<div class="al"><b>Ukuran kanal di luar batas template.</b> Template hanya menghitung lebar 3–7 m dan kedalaman 0,75–3 m. Titik ini diteruskan ke tenaga ahli.</div>' : `<h2>Draf ${esc(t.kode)}</h2><p class="kc">Dari laporan petugas: kanal ${nf(h.w, 1)} m × ${nf(h.d, 2)} m. Draf ini belum disahkan tenaga ahli.</p>
  <div class="duo"><figure>${gbrAtas(h)}<figcaption>Skema tampak atas</figcaption></figure><figure>${gbrDepan(h)}<figcaption>Skema tampak depan</figcaption></figure></div>
  <div class="duo"><div><h3>Volume pekerjaan</h3><table class="tb">${[['Beton', h.r[2], 'm³', 2], ['Besi beton', h.r[3], 'kg', 0], ['Cerucuk', h.r[4], 'batang', 0], ['Karung tanah', h.r[5], 'karung', 0], ['Semen', h.r[9], 'zak', 0], ['Galian tanah biasa', h.r[7], 'm³', 2], ['Galian lumpur', h.r[8], 'm³', 2], ['Tenaga kerja', h.r[6], 'orang-hari', 0]].map(([a, b, c, d]) => `<tr><td>${a}</td><td class="n">${nf(b, d)}</td><td>${c}</td></tr>`).join('')}</table></div>
  <div><h3>RAB</h3>${h.rab ? `<table class="tb"><tr><td>Swakelola</td><td class="n">${rp(h.rab[2])}</td></tr><tr><td>Kontraktual</td><td class="n">${rp(h.rab[3])}</td></tr></table><button class="tx" data-a="kHapusRab">Sembunyikan angka rupiah</button>` : `<div class="kunci">${ik('lock')}<p>Angka rupiah tidak dipasang di halaman yang terbuka untuk umum. Buka berkas RAB di laptop Anda untuk menampilkannya.</p><label class="bt g">${ik('upload')}Buka berkas RAB<input type="file" accept=".json,application/json" data-u="rab"></label></div>`}
  <p class="kc">Dihitung dengan template Excel sekat permanen beton. Volume memakai ukuran yang dibulatkan ke atas, ${nf(h.gw, 1)} × ${nf(h.gd, 2)} m, dengan jarak angkut jalan kaki 100 m dan tanah gambut. Beberapa rumus template masih perlu dipastikan pembuatnya.</p></div></div>`}</main>`;
}

function setelahKantor() {
  const el = $('#mk'); if (!el) return;
  if (K.hal === 'peta') { mK = peta(el, { center: [-2.5, 118], zoom: 5 }); L.control.scale({ imperial: false, position: 'bottomright' }).addTo(mK); gK = null; isiPeta(!K.pandang); if (K.pandang) mK.setView(...K.pandang); mK.on('zoomend', () => isiPeta()); mK.on('moveend', () => K.pandang = [mK.getCenter(), mK.getZoom()]); laci(); }
  if (K.hal === 'periksa') { const t = cari(K.id), f = t.lap; mK = peta(el, { center: [t.lat, t.lon], zoom: 17, scrollWheelZoom: false }); INFRA.forEach(i => pinInfra(i).addTo(mK)); pin(t, 1).addTo(mK).bindTooltip('Rencana', { permanent: true, direction: 'left', className: 'tl' }); if (f.ulat != null && f.hasil === 'geser') { L.polyline([[t.lat, t.lon], [f.ulat, f.ulon]], { color: '#2b2b2b', dashArray: '6 6', weight: 2 }).addTo(mK); pinBaru(f.ulat, f.ulon).addTo(mK).bindTooltip('Usulan', { permanent: true, direction: 'right', className: 'tl' }); mK.fitBounds(L.latLngBounds([[t.lat, t.lon], [f.ulat, f.ulon]]).pad(.8), { maxZoom: 18 }); } }
}
const vKantor = () => ({ peta: kPeta, periksa: kPeriksa, data: kData, dasbor: kDasbor, ded: kDed }[K.hal] || kPeta)();
const putus = (s, c) => { const t = cari(K.id); t.status = s; catat(t, c); K.cat = ''; simpan(); };
const AK = {
  kPilih: e => { K.id = e.dataset.i; K.cat = ''; }, kKe: e => { K.id = e.dataset.i; K.st = ''; K.prov = ''; return 'diam'; }, kDed: e => { K.ded = e.dataset.i; return 'diam'; }, kProv: e => { K.prov = e.dataset.k; K.pandang = null; K.jenis = ''; return 'diam'; },
  kSetuju: () => { const t = cari(K.id), f = t.lap; if (f.hasil === 'batal') { putus('batal', 'Disetujui, titik tidak dibangun'); return pesan('Titik ditandai tidak dibangun.'); } const g = f.hasil === 'geser' && f.ulat != null; t.blat = g ? f.ulat : t.lat; t.blon = g ? f.ulon : t.lon; putus('setuju', g ? 'Disetujui, titik bangun pindah ke usulan petugas' : 'Disetujui pemeriksa'); pesan('Laporan disetujui. Koordinatnya menjadi titik bangun.'); },
  kBalik: () => { const c = $('#kcat').value.trim(); if (!c) { pesan('Tulis catatan untuk petugas dulu.'); $('#kcat').focus(); return 'diam'; } cari(K.id).cat = c; putus('perbaikan', 'Dikembalikan: ' + c); pesan('Laporan dikembalikan ke petugas.'); },
  kRencana: () => { putus('perencana', 'Diteruskan ke tim perencana'); pesan('Diteruskan ke tim perencana.'); },
  kPlus: () => { mK.zoomIn(); return 'diam'; }, kMinus: () => { mK.zoomOut(); return 'diam'; }, kDasar: () => { gantiDasar(mK); return 'diam'; }, kTutupLaci: () => { K.buka = null; isiPeta(); laci(); return 'diam'; },
  kExcel: () => { excel().catch(() => pesan('Excel gagal dibuat. Coba lagi.')); return 'diam'; }, kContohXl: () => { contohXl(); return 'diam'; }, kTambah: () => { S.titik.push(...antreT); pesan(`${antreT.length} titik ditambahkan.`); antreT = []; tutup(); simpan(); }, kHapusRab: () => { S.rab = null; simpan(); }, cetak: () => { print(); return 'diam'; }
};
