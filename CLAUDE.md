# Rengam beta

Aplikasi survei titik sekat kanal dan timbun kanal di lahan gambut. Versi beta ini dipakai untuk ditunjukkan ke pimpinan. Situs statis tanpa proses build, ditayangkan lewat GitHub Pages dari cabang `main`, folder root.

Repositori dan situsnya terbuka untuk umum. Latar belakang proyek ada di `konteks/KONTEKS.md`, hanya di laptop dan diabaikan git. Baca berkas itu sebelum mengubah fitur atau isi.

## Dua tampilan
- `#/lapangan`: untuk petugas, tampilan ponsel. Di laptop muncul di dalam bingkai ponsel. Alurnya mengikuti SISFO: daftar titik, menuju titik, formulir 5 langkah, foto, kirim.
- `#/kantor/...`: untuk kantor, tampilan laptop. Halamannya `peta`, `periksa`, `data`, `dasbor`, `ded`. Tampilannya mengacu ke PRIMS: header hijau berkontur, panel layer di kiri bawah, kartu putih di latar krem, garis bawah kuning, huruf Barlow.

## Susunan kode
JavaScript biasa, tanpa framework dan tanpa modul. Semua berkas `js/` berbagi satu lingkup global dan dimuat berurutan dari `index.html`.

| Berkas | Isi |
|---|---|
| `js/data.js` | Pilihan isian, ambang jarak, dan data contoh |
| `js/ded-tabel.js` | Volume DED untuk 90 ukuran kanal, hasil hitungan template Excel. Jangan diubah dengan tangan |
| `js/inti.js` | Penyimpanan IndexedDB, jarak, aturan pemeriksaan (`cek`), foto, peta Leaflet, gambar penampang |
| `js/lapangan.js` | Halaman petugas, GPS, dan aksinya (`AL`) |
| `js/kantor.js` | Halaman kantor dan aksinya (`AK`), termasuk baca dan tulis Excel |
| `js/utama.js` | Beranda, perpindahan halaman, dan penanganan klik |
| `css/app.css` | Semua gaya |
| `sw.js` | Menyimpan aplikasi supaya jalan tanpa sinyal |

- `gambar()` menyusun ulang halaman dari keadaan `S` (tersimpan), `U` (layar petugas), dan `K` (layar kantor).
- Tombol memakai `data-a="nama"` yang memanggil fungsi di `A`. Fungsi yang mengembalikan `'diam'` tidak menyusun ulang halaman.
- Semua teks dari pengguna atau berkas wajib lewat `esc()` sebelum masuk HTML.
- Berkas baru yang dibutuhkan tanpa sinyal harus ditambahkan ke daftar `ISI` di `sw.js`, lalu naikkan nilai `V`.

## Menjalankan dan menguji
- Lihat di laptop: `python -m http.server 8000`, lalu buka `http://localhost:8000`.
- Uji alur: `python uji/uji.py`. Butuh `pip install playwright openpyxl` dan `playwright install chromium`. Tangkapan layarnya ada di `uji/hasil/`.
- Jalankan uji dan lihat tangkapan layarnya sebelum setiap push.

## Menerbitkan
1. Repositori harus publik. Mengubahnya butuh persetujuan pemilik di chat.
   `gh repo edit jackund25/tirta --visibility public --accept-visibility-change-consequences`
2. Nyalakan Pages dari `main`, folder root. Di Git Bash Windows, awali dengan `MSYS_NO_PATHCONV=1`.
   `gh api -X POST repos/jackund25/tirta/pages -f "source[branch]=main" -f "source[path]=/"`
3. Alamatnya `https://jackund25.github.io/tirta/`. Setelah itu setiap push ke `main` langsung tayang.

## Aturan isi
- Hanya data contoh: kode `CTH-`, "Desa Contoh", "KHG Contoh". Jangan memasukkan koordinat rencana, jumlah titik program, anggaran, nama orang, atau isi folder `konteks/`.
- Angka rupiah RAB tidak ditulis di kode. Pengguna membukanya dari berkas di laptopnya sendiri.
- Nama lembaga: Badan Pengelolaan Gambut dan Mangrove Nasional, disingkat BPGMN. Nama aplikasi: Rengam, dari kata Perencanaan Gambut, masih usulan (dulu SITIRTA). Nama teknis `sitirta-*` di penyimpanan dan jenis berkas jangan diganti, supaya laporan dan berkas RAB yang sudah ada tetap terbuka.
- Label "Versi beta, data contoh" harus tetap terlihat.
- Jangan menulis bahwa laporan terkirim ke server. Beta ini belum punya server.
- Bahasa Indonesia sehari-hari yang rapi dan pendek. Istilah teknis tetap Inggris.
- Foto memakai foto asli tanpa wajah orang. Jangan memakai gambar buatan AI.
