"""Uji alur utama. Jalankan: python uji/uji.py"""
import functools, http.server, json, os, re, struct, sys, tempfile, threading, warnings, zipfile
import openpyxl
from playwright.sync_api import sync_playwright

warnings.filterwarnings('ignore')
AKAR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); HASIL = os.path.join(AKAR, 'uji', 'hasil'); os.makedirs(HASIL, exist_ok=True)
RAB = os.path.join(AKAR, 'konteks', 'RAB contoh untuk SITIRTA beta.json'); TMP = tempfile.mkdtemp()
class Diam(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Diam, directory=AKAR)); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{srv.server_port}/'
gagal, galat = [], []
def ok(nama, benar):
    print(('OK    ' if benar else 'GAGAL ') + nama); benar or gagal.append(nama)

with sync_playwright() as p:
    b = p.chromium.launch()
    def halaman(c, u):
        g = c.new_page(); g.on('pageerror', lambda e: galat.append(str(e))); g.goto(U + u); g.wait_for_selector('#app *'); return g
    def foto(g, n): g.wait_for_timeout(300); g.screenshot(path=os.path.join(HASIL, n + '.png'))
    c = b.new_context(viewport={'width': 1366, 'height': 820}, accept_downloads=True, geolocation={'latitude': -6.2, 'longitude': 106.8, 'accuracy': 9}, permissions=['geolocation'])
    L, K = halaman(c, '#/lapangan'), halaman(c, '#/kantor/periksa')

    # titik bergeser, dari ponsel ke kantor lalu dikembalikan
    L.click('[data-a=d2]'); L.select_option('#f-alasan', 'Tanah atau tebing tidak stabil'); L.fill('#f-jelas', '<b>Tebing longsor</b>')
    L.set_input_files('input[data-p=Bukti]', os.path.join(AKAR, 'img', 'kanal-1.jpg')); L.wait_for_selector('.kf .ada')
    for _ in range(4): L.click('.kaki >> text=Lanjut')
    foto(L, 'lapangan-kirim'); L.click('[data-a=kirim]'); K.wait_for_selector('.kol1 >> text=CTH-RIAU-001'); ok('Laporan dari lapangan muncul di kantor', True)
    K.click('.kol1 >> text=CTH-RIAU-001'); ok('Teks petugas tidak menjadi HTML', K.locator('.rn p b:text-is("Tebing longsor")').count() == 0); foto(K, 'kantor-periksa')
    K.click('[data-a=kBalik]'); ok('Pengembalian wajib memakai catatan', 'catatan' in K.inner_text('#pesan'))
    K.fill('#kcat', 'Foto kiri kurang jelas'); K.click('[data-a=kBalik]'); L.wait_for_selector('.cat >> text=Foto kiri kurang jelas'); ok('Catatan sampai ke petugas', True)

    # setujui, DED, RAB
    K.click('.kol1 >> text=CTH-RIAU-003'); K.click('[data-a=kSetuju]'); K.click('[data-a=kDed]'); K.wait_for_selector('.dd'); K.select_option('select[data-s=ded]', 'RIAU-6')
    ok('Volume beton kanal 6 x 2 m', '14,57' in K.inner_text('.dd')); ok('Rupiah tersembunyi sebelum berkas dibuka', 'Rp' not in K.inner_text('.dd'))
    if os.path.exists(RAB):
        baris = next(r for r in json.load(open(RAB, encoding='utf-8'))['rab'] if r[:2] == [6, 2]); rp = ['Rp' + f'{int(x):,}'.replace(',', '.') for x in baris[2:]]
        K.set_input_files('input[data-u=rab]', RAB); K.wait_for_selector('text=' + rp[0]); ok('Rupiah tampil sesuai berkas RAB', rp[1] in K.inner_text('.dd'))
    foto(K, 'kantor-ded')

    # tanpa sinyal, lalu berkas laporan
    L.click('[data-a=d3]'); L.click('[data-a=kirim]'); L.wait_for_selector('.st.antre'); L.click('.sg'); L.wait_for_timeout(300); ok('Laporan antre terkirim saat sinyal kembali', L.locator('.st.antre').count() == 0)
    with L.expect_download() as d: L.click('[data-a=bagi] >> nth=0')
    berkas = os.path.join(TMP, 'laporan.json'); d.value.save_as(berkas)
    c2 = b.new_context(viewport={'width': 1366, 'height': 820}); g = halaman(c2, '#/kantor/data'); g.set_input_files('input[data-u=laporan]', berkas); g.wait_for_selector('.rn h2'); ok('Berkas laporan terbuka di laptop lain', g.locator('.rn h2').first.inner_text() == json.load(open(berkas, encoding='utf-8'))['titik']['kode'])

    # titik bisa dibangun, foto kondisi boleh dilewati, paling banyak 10, dan ukurannya dibatasi
    c5 = b.new_context(viewport={'width': 1366, 'height': 820}, accept_downloads=True); P, Q = halaman(c5, '#/lapangan'), halaman(c5, '#/kantor/periksa')
    P.click('[data-a=d3]'); P.click('.lk [data-k="0"]'); ok('Bisa dibangun tetap punya opsi foto', P.locator('input[value=bisa]').is_checked() and P.locator('.lain input[type=file]').count() == 1)
    P.click('.lk [data-k="4"]'); ok('Foto kondisi boleh dilewati', P.locator('[data-a=kirim]').is_enabled()); P.click('.lk [data-k="0"]')
    berat = os.path.join(TMP, 'berat.bmp'); lb, tg = 2400, 1800  # gambar acak, paling sulit diperkecil
    open(berat, 'wb').write(struct.pack('<2sIHHIIiiHHIIiiII', b'BM', 54 + lb * tg * 3, 0, 0, 54, 40, lb, tg, 1, 24, 0, lb * tg * 3, 0, 0, 0, 0) + os.urandom(lb * tg * 3))
    for i in range(10):
        P.set_input_files(f'input[data-p="Tambahan {i + 1}"]', berat if i == 0 else os.path.join(AKAR, 'img', 'kanal-1.jpg')); P.wait_for_selector(f'#jfl >> text={i + 1} dari 10 foto')
    ok('Berhenti di 10 foto', P.locator('.lain .kf').count() == 10 and P.locator('.lain label:not(.ada)').count() == 0)
    besar = P.evaluate("fotoLain(cari(U.id).draf).map(a => Math.round(besarFoto(srcFoto(cari(U.id), a, cari(U.id).draf)) / 1024))"); ok(f'Tiap foto paling besar 300 KB (terbesar {max(besar)} KB)', len(besar) == 10 and 0 < max(besar) <= 300)
    P.locator('#jfl').scroll_into_view_if_needed(); foto(P, 'lapangan-foto-kondisi')
    P.click('[data-a=hapusFoto][data-k="Tambahan 3"]'); P.wait_for_selector('#jfl >> text=9 dari 10 foto'); ok('Foto yang dihapus ikut hilang dari penyimpanan', P.evaluate("new Promise(r => setTimeout(async () => r((await Db.kunci()).filter(k => String(k).includes('uTambahan')).length), 300))") == 9)
    P.reload(); P.wait_for_selector('#app *'); ok('Foto kondisi tetap ada setelah dibuka ulang', P.evaluate("Math.max(...S.titik.filter(t => t.draf).map(t => fotoLain(t.draf).filter(a => srcFoto(t, a, t.draf)).length))") == 9)
    P.evaluate("U.id = S.titik.find(t => fotoLain(t.draf).length).id; U.scr = 'form'; U.pg = 4; gambar()"); kode = P.evaluate('cari(U.id).kode'); P.click('[data-a=kirim]'); P.wait_for_selector('.st.antre'); P.click('.sg')
    Q.click(f'.kol1 >> text={kode}'); ok('Kantor melihat semua foto kondisi', Q.locator('.lima .gb').count() == 9 and Q.evaluate("Promise.all([...document.querySelectorAll('.lima img')].map(i => { i.loading = 'eager'; return i.decode().then(() => i.naturalWidth > 0); })).then(a => a.every(Boolean))")); Q.locator('.lima').scroll_into_view_if_needed(); foto(Q, 'kantor-foto-kondisi')
    with P.expect_download() as d: P.locator('.kt2', has_text=kode).locator('[data-a=bagi]').click()
    f = os.path.join(TMP, 'foto.json'); d.value.save_as(f); g = halaman(b.new_context(), '#/kantor/data'); g.set_input_files('input[data-u=laporan]', f); g.wait_for_selector('.rn h2'); ok('Berkas laporan membawa foto kondisi', g.locator('.lima .gb').count() == 9)
    Q.goto(U + '#/kantor/data'); Q.wait_for_selector('.dt')
    with Q.expect_download() as d: Q.click('[data-a=kExcel]')
    f = os.path.join(TMP, 'foto.xlsx'); d.value.save_as(f); w = openpyxl.load_workbook(f).active; ok('Excel memuat kolom foto tambahan', w.max_column == 32 and w.cell(1, 32).value == 'Tambahan 9' and sum(int(k) >= 23 for k in re.findall(r'<xdr:from><xdr:col>(\d+)', zipfile.ZipFile(f).read('xl/drawings/drawing1.xml').decode())) == 9)

    # petugas mengisi dari jauh: diperingatkan di HP dan di kantor, tetapi tetap bisa dikirim
    c6 = b.new_context(viewport={'width': 1366, 'height': 820}); P, Q = halaman(c6, '#/lapangan'), halaman(c6, '#/kantor/periksa')
    P.click('.kt1 >> text=CTH-RIAU-001'); P.click('[data-a=isi]'); ok('Mengisi dari jauh diperingatkan sejak langkah pertama', '326 m dari titik' in P.inner_text('.al.jauh')); foto(P, 'lapangan-jauh')
    P.evaluate("sampaiDi(cari('RIAU-1'))"); P.click('.isi [data-a=isi]'); ok('Peringatan hilang setelah posisi diperbarui di lokasi', P.locator('.al.jauh').count() == 0)
    ok('Berdiri di lokasi baru tidak dianggap jauh', P.evaluate("(() => { const t = cari('RIAU-1'), [ulat, ulon] = maju(t.lat, t.lon, 70, 120), f = (la, lo) => ({ hasil: 'geser', ulat, ulon, gps: { j: jarak(la, lo, t.lat, t.lon), lat: la, lon: lo } }); return jarakIsi(t, f(ulat, ulon)) < 1 && jarakIsi(t, f(t.lat, t.lon)) < 1 && jarakIsi(t, f(...maju(t.lat, t.lon, 250, 200))) > JAUH; })()"))
    P.evaluate("(() => { const t = cari('RIAU-1'); [S.pos.lat, S.pos.lon] = maju(t.lat, t.lon, 200, 300); isiContoh(t); U.pg = 4; gambar(); })()"); ok('Peringatan jarak tidak menghalangi pengiriman', 'Laporan diisi 300 m dari titik' in P.inner_text('.isi') and P.locator('[data-a=kirim]').is_enabled())
    P.click('[data-a=kirim]'); Q.click('.kol1 >> text=CTH-RIAU-001'); ok('Pemeriksa melihat laporan yang diisi dari jauh', 'Laporan diisi 300 m dari titik' in Q.inner_text('.rn .al')); foto(Q, 'kantor-jauh')
    ok('Laporan contoh lain tidak ikut ditandai', Q.evaluate("S.titik.filter(t => t.lap && jarakIsi(t, t.lap) > JAUH).length") == 1)

    # GPS
    L.click('.bn >> text=Titik'); L.click('[data-a=dekat]'); L.wait_for_selector('text=CTH-DEKAT-001'); L.click('.kt1 >> nth=0'); L.wait_for_selector('.lj'); L.wait_for_timeout(200)
    awal = L.inner_text('.lj strong'); c.set_geolocation({'latitude': -6.1998, 'longitude': 106.8002, 'accuracy': 6}); L.wait_for_timeout(800); ok(f'Jarak mengikuti GPS ({awal} menjadi {L.inner_text(".lj strong")})', L.inner_text('.lj strong') != awal)

    # Excel
    K.goto(U + '#/kantor/data'); K.wait_for_selector('.dt')
    with K.expect_download() as d: K.click('[data-a=kExcel]')
    f = os.path.join(TMP, 'data.xlsx'); d.value.save_as(f); w = openpyxl.load_workbook(f).active; ok(f'Excel berisi {w.max_row - 1} titik', w.max_row > 40 and w.max_column == 23)
    with K.expect_download() as d: K.click('[data-a=kContohXl]')
    f = os.path.join(TMP, 'titik.xlsx'); d.value.save_as(f); w = openpyxl.load_workbook(f); w.active.append(['CTH-RIAU-101', 'Sekat permanen', 'Riau', 'x', 'y', .6, 101]); w.active.append(['Z1', 'Sekat permanen', 'Riau', 'x', 'y', .6, 300]); w.save(f)
    K.set_input_files('input[data-u=titik]', f); K.wait_for_selector('dialog h2'); s = K.inner_text('dialog'); ok('Titik ganda dan di luar Indonesia ditolak', '2 titik siap' in s and '2 baris dilewati' in s); K.click('[data-a=kTambah]')

    # tanpa jaringan sama sekali
    c3 = b.new_context(viewport={'width': 390, 'height': 844}); g = halaman(c3, '#/lapangan')
    g.evaluate("navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => new Promise(r => setTimeout(r, 1500)))")
    c3.set_offline(True); g.reload(); g.wait_for_selector('.kt1'); ok('Aplikasi terbuka tanpa jaringan', 'Tanpa sinyal' in g.inner_text('.sg'))
    g.click('text=CTH-RIAU-005'); g.click('[data-a=isi]'); g.click('.kaki >> text=Lanjut'); g.fill('#f-dka', '1,2'); [g.click('.kaki >> text=Lanjut') for _ in range(3)]; g.click('[data-a=kirim]'); g.wait_for_selector('.st.antre'); g.reload(); g.wait_for_selector('.kt1'); ok('Laporan tidak hilang setelah dibuka ulang', g.locator('.st.antre').count() == 1)

    # ukuran layar
    c4 = b.new_context(viewport={'width': 360, 'height': 740}, is_mobile=True, has_touch=True); g = halaman(c4, '')
    for u, n in [('#/', 'hp-beranda'), ('#/lapangan', 'hp-lapangan'), ('#/kantor/peta', 'hp-peta'), ('#/kantor/periksa', 'hp-periksa'), ('#/kantor/data', 'hp-data'), ('#/kantor/ded', 'hp-ded')]:
        g.goto(U + u); foto(g, n); ok(f'Tidak melebar di 360 piksel: {u}', g.evaluate('document.documentElement.scrollWidth') <= 360)
    # label beta wajib terlihat di setiap halaman dan setiap layar lapangan
    terlihat = lambda: g.evaluate("(e => { const r = e?.getBoundingClientRect(); return !!r && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && e.textContent === 'Versi beta, data contoh'; })(document.querySelector('.beta'))"); tanpa = []
    for u in ['#/', '#/kantor/peta', '#/kantor/periksa', '#/kantor/data', '#/kantor/dasbor', '#/kantor/ded', '#/lapangan']: g.goto(U + u); g.wait_for_timeout(150); terlihat() or tanpa.append(u)
    for x in ["U.scr='titik'", "U.scr='peta'", "U.scr='laporan'", "AL.d1()"] + [f"AL.d2(); U.pg={i}" for i in range(5)]: g.evaluate(f"{x}; gambar()"); g.wait_for_timeout(150); terlihat() or tanpa.append(x)
    ok('Label beta terlihat di semua layar' + (f', kecuali {tanpa}' if tanpa else ''), not tanpa)
    g = halaman(b.new_context(viewport={'width': 1366, 'height': 820}), '#/kantor/peta'); foto(g, 'kantor-peta'); g.goto(U + '#/kantor/dasbor'); foto(g, 'kantor-dasbor'); g.goto(U + '#/'); foto(g, 'beranda')
    ok('Tidak ada galat JavaScript', not galat); b.close()
if galat: print(*galat, sep='\n')
print(f'\n{len(gagal)} gagal. Tangkapan layar: {HASIL}'); sys.exit(bool(gagal))
