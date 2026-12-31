"""Uji alur utama. Jalankan: python uji/uji.py"""
import functools, http.server, json, os, sys, tempfile, threading, warnings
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
    g = halaman(b.new_context(viewport={'width': 1366, 'height': 820}), '#/kantor/peta'); foto(g, 'kantor-peta'); g.goto(U + '#/kantor/dasbor'); foto(g, 'kantor-dasbor'); g.goto(U + '#/'); foto(g, 'beranda')
    ok('Tidak ada galat JavaScript', not galat); b.close()
if galat: print(*galat, sep='\n')
print(f'\n{len(gagal)} gagal. Tangkapan layar: {HASIL}'); sys.exit(bool(gagal))
