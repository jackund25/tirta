# SITIRTA beta

Versi beta aplikasi survei infrastruktur pembasahan gambut. Semua titik, koordinat, dan laporan di dalamnya data contoh.

- **Lapangan** (`#/lapangan`): tampilan ponsel untuk petugas. Menuju titik, mengisi formulir, memotret, dan mengirim laporan, termasuk tanpa sinyal.
- **Kantor** (`#/kantor/peta`): tampilan laptop. Peta, pemeriksaan laporan, data dan unduhan Excel, dasbor, serta contoh DED dan RAB.

## Menerbitkan di github.io
Settings > Pages > Deploy from a branch > `main`, folder `/ (root)`. Tidak ada proses build.

## Menjalankan di komputer sendiri
`python -m http.server 8000`, lalu buka `http://localhost:8000`.

## Batasan versi beta
- Belum ada server. Data tersimpan di browser perangkat masing-masing.
- Formulir timbun kanal masih sementara.
- Jangan memasukkan data rahasia, koordinat rencana, atau anggaran yang belum disetujui ke repositori ini.

## Komponen pihak ketiga
Leaflet, ExcelJS, qrcode-generator, Tabler Icons, huruf Barlow, peta OpenStreetMap, dan citra Esri.
