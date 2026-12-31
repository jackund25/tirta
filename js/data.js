/* Aturan, pilihan isian, dan data contoh. Tidak ada titik atau angka program yang sebenarnya di file ini. */
const GESER = 20;   // meter. Usulan di SKPL, menunggu keputusan tim perencana
const DEKAT = 50;   // meter ke infrastruktur lama. Angka contoh, menunggu tim perencana
const AKURASI = 10; // meter
const JAUH = 50;    // meter, petugas ke titik saat mengisi. Usulan, menunggu tim perencana
const MAKS_FOTO = 10; // foto tambahan per laporan, di luar empat arah dan foto bukti
const MAKS_KB = 300;  // ukuran terbesar tiap foto setelah diperkecil

const ST = { belum: 'Belum disurvei', draf: 'Draf', antre: 'Menunggu sinyal', terkirim: 'Terkirim', perbaikan: 'Perlu perbaikan', perencana: 'Di tim perencana', setuju: 'Disetujui', batal: 'Tidak dibangun' };
const WARNA = { belum: '#ffffff', draf: '#ffffff', antre: '#f2c75c', terkirim: '#2f6db5', perbaikan: '#b5432a', perencana: '#7a5230', setuju: '#3f7a35', batal: '#6b6b66' };
const JENIS = ['Sekat permanen', 'Sekat semi permanen', 'Timbun kanal'];
const ARAH = ['Hulu', 'Hilir', 'Kanan', 'Kiri'];
const LAIN = Array.from({ length: MAKS_FOTO }, (_, i) => `Tambahan ${i + 1}`);
const ALASAN = ['Kanal tidak ada atau sudah tertutup', 'Sudah ada sekat di titik itu', 'Lebar atau kedalaman kanal tidak sesuai', 'Tanah atau tebing tidak stabil', 'Lokasi tidak bisa dijangkau', 'Pemilik lahan tidak mengizinkan', 'Koordinat rencana keliru', 'Lainnya'];
const PILIH = {
  alir: ['Mengalir deras', 'Mengalir pelan', 'Tergenang', 'Kering'],
  tanah: ['Gambut', 'Mineral'],
  pemilik: ['Desa', 'Perorangan', 'Perusahaan', 'Pemerintah'],
  lahan: ['Semak belukar', 'Kebun', 'Sawah', 'Hutan'],
  kawasan: ['Hutan lindung', 'Kawasan konservasi', 'Hutan produksi', 'Areal penggunaan lain', 'Belum tahu'],
  padi: ['Sudah disetujui', 'Belum dilakukan', 'Ditolak'],
  lama: ['Tidak ada', 'Baik', 'Rusak ringan', 'Rusak berat']
};
const KOSONG = { hasil: 'bisa', lebar: '', dki: '', dt: '', dka: '', kem: '', ukr: '', bjr: '', alir: '', panjang: '', jm: '', jr: '', jp: '', jd: '', tanah: '', pemilik: '', lahan: '', kawasan: '', izin: '', padi: '', keras: '', lama: '', alasan: '', jelas: '', ulat: null, ulon: null, foto: {}, gps: null, wkt: null };

/* Pusat tiap provinsi hanya untuk menaruh titik contoh di peta */
const PROV = [['Riau', 'RIAU', .52, 101.92], ['Jambi', 'JAMBI', -1.35, 103.95], ['Sumatera Selatan', 'SUMSEL', -3.35, 105.3], ['Kalimantan Barat', 'KALBAR', -.55, 109.6], ['Kalimantan Tengah', 'KALTENG', -2.45, 113.4], ['Kalimantan Selatan', 'KALSEL', -2.55, 115.1], ['Papua Selatan', 'PASEL', -7.4, 139.6]];

function dataContoh() {
  let n = 7; const acak = () => (n = (n * 16807) % 2147483647) / 2147483647, r1 = (a, b) => (a + acak() * (b - a)).toFixed(1);
  const waktu = i => new Date(Date.now() - i * 864e5 / 3).toISOString(), set = [5, 7, 8, 11], foto = i => Object.fromEntries(ARAH.map(a => [a, 'c' + set[i % 4]]));
  const laporan = (i, x = {}) => ({ ...KOSONG, lebar: r1(3.4, 6.8), dki: r1(1, 1.4), dt: r1(1.5, 2.3), dka: r1(1, 1.4), kem: r1(.2, .5), ukr: r1(.6, 1), bjr: r1(1.2, 1.8), alir: 'Mengalir pelan', jm: '0,1', jr: i % 2 ? '1,5' : '', jp: i % 3 ? '' : '4', tanah: 'Gambut', pemilik: 'Desa', lahan: 'Semak belukar', kawasan: 'Areal penggunaan lain', padi: 'Sudah disetujui', keras: r1(3.5, 5.5), lama: 'Tidak ada', foto: foto(i), gps: { acc: 4, j: 6, sim: true }, wkt: waktu(i + 1), ...x });
  const T = [], tambah = (p, no, jenis, dx, dy, status, lap, x = {}) => T.push({ id: `${p[1]}-${no}`, kode: `CTH-${p[1]}-${String(no).padStart(3, '0')}`, prov: p[0], khg: `KHG Contoh ${p[0]}`, desa: 'Desa Contoh ' + 'ABC'[no % 3], jenis, lat: p[2] + dy / 111320, lon: p[3] + dx / 111320, status, lap, log: lap ? [[lap.wkt, 'Laporan versi 1 diterima']] : [], ver: lap ? 1 : 0, ...x });
  const R = PROV[0];
  tambah(R, 1, JENIS[0], 210, 150, 'belum', null);
  tambah(R, 2, JENIS[1], 520, 90, 'terkirim', laporan(3, { lebar: '5,2', dt: '1,6' }));
  tambah(R, 3, JENIS[0], 760, 380, 'terkirim', laporan(0, { hasil: 'geser', ulat: R[2] + 334 / 111320, ulon: R[3] + 770 / 111320, alasan: ALASAN[3], jelas: 'Tebing di titik rencana longsor sekitar 3 m. Lokasi baru lebih padat dan lebarnya sama.', lebar: '6,4', dt: '2,1', kem: '1,2', bjr: '1,0', ukr: '0,8', alir: 'Kering', foto: { ...foto(0), Bukti: 'cn' } }));
  tambah(R, 4, JENIS[2], 380, 470, 'belum', null);
  tambah(R, 5, JENIS[1], 90, 420, 'perbaikan', laporan(1, { dka: '9' }), { cat: 'Kedalaman sisi kanan 9 m belum masuk akal. Tolong ukur ulang.' });
  tambah(R, 6, JENIS[0], 900, 40, 'setuju', laporan(2, { lebar: '6', dt: '2' }));
  const pola = ['setuju', 'setuju', 'terkirim', 'belum', 'belum', 'setuju'];
  PROV.slice(1).forEach((p, i) => { for (let k = 0; k < 6; k++) { const s = pola[(k + i) % 6 > 6 - i ? 3 : k]; tambah(p, k + 1, JENIS[k % 5 === 4 ? 2 : k % 2], acak() * 9000 - 4500, acak() * 7000 - 3500, s, s === 'belum' ? null : laporan(i + k, k % 5 === 4 ? { panjang: '50', kawasan: 'Hutan lindung' } : {})); } });
  T.forEach(t => { if (t.status === 'setuju') { t.blat = t.lat; t.blon = t.lon; t.log.push([t.lap.wkt, 'Disetujui pemeriksa']); } if (t.status === 'perbaikan') t.log.push([t.lap.wkt, 'Dikembalikan: ' + t.cat]); });
  return T;
}
const INFRA = PROV.flatMap(p => [[430, 260], [980, 300]].map(([x, y], i) => ({ lat: p[2] + y / 111320, lon: p[3] + x / 111320, n: `Sekat lama contoh ${i + 1}`, prov: p[0] })));
const POS0 = { lat: PROV[0][2] - 60 / 111320, lon: PROV[0][3] - 40 / 111320, acc: 4, sim: true };
