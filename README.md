# Dompet Wijaya — Situs Anggaran Rumah Tangga

Situs anggaran rumah tangga untuk **Keluarga Wijaya** (keluarga fiktif di Jakarta):
Budi (ayah), Sari (ibu), dan dua anak, Nara (12) dan Dimas (8). Semua angka dalam
Rupiah dan semua data adalah contoh yang dibuat untuk situs ini.

## Yang bisa dilakukan

- **Dasbor** (`#/`) — ringkasan bulan berjalan: pemasukan vs pengeluaran, sisa uang,
  progres tabungan, pengeluaran per kategori, tagihan yang segera jatuh tempo.
- **Transaksi** (`#/transaksi`) — tambah, ubah, dan hapus transaksi; saring per
  kategori dan cari berdasarkan keterangan. Total dihitung ulang seketika.
- **Anggaran** (`#/anggaran`) — anggaran per kategori dengan bilah progres, plus
  pemilih bulan (Oktober vs November 2026).
- **Tagihan** (`#/tagihan`) — tagihan rutin dan cicilan; tandai sudah dibayar,
  lihat yang masih menunggak dan yang jatuh tempo minggu ini.
- **Tujuan** (`#/tujuan`) — target tabungan (dana darurat, liburan, laptop anak,
  renovasi dapur) dengan progres dan form tambah setoran.
- **Laporan** (`#/laporan`) — grafik SVG buatan sendiri: donat kategori, batang
  perbandingan antar bulan, garis pengeluaran harian, dan wawasan bulan ini.

Perubahan yang dibuat tersimpan di `localStorage` peramban, jadi situs tetap
berfungsi dan datanya tetap ada saat dibuka lagi. Data awal dimuat dari
`app/data.js`.

## Menjalankan

```sh
node serve.ts        # lalu buka http://localhost:8080
```

Tidak ada build step, tidak ada dependensi, tidak ada permintaan jaringan:
semua file berada di bawah `app/` dan memakai JavaScript + CSS murni.

## Struktur

- `app/index.html` — kerangka halaman dan navigasi
- `app/style.css` — seluruh tampilan
- `app/data.js` — data awal keluarga Wijaya dan penyimpanan lokal
- `app/charts.js` — grafik SVG (donat, batang, garis) buatan sendiri
- `app/views.js` — perute dan perender tiap halaman
- `app/main.js` — titik masuk: memuat state dan mengikat semua kontrol
- `main.ts` — menyalin `app/` + `screenshots/` ke `/output` dan menulis dossier
