# AppNgaji Web

Situs [appngaji.com](https://appngaji.com): baca Al-Qur'an digital dengan tulisan Arab, bacaan latin,
terjemahan Indonesia, dan tafsir Kemenag per ayat. Dibangun ulang dengan Next.js (App Router) dari
arsip situs lama, dengan struktur URL yang sama.

## Struktur URL

| Halaman | Pola | Jumlah |
|---|---|---|
| Beranda | `/` | 1 |
| Surat | `/{slug-surat}/` | 114 |
| Surat dan ayat | `/{slug-surat}/ayat-{n}/` | 6.236 |
| Juz | `/juz-{n}/` | 30 |
| Lainnya | `/program-appngaji/` | 1 |
| Jadwal sholat | `/jadwal-sholat/` dan `/jadwal-sholat/{daerah}/` | 1 + 514 |
| Jadwal imsakiyah Ramadhan 2027 | `/jadwal-imsakiyah/` dan `/jadwal-imsakiyah/{daerah}/` | 1 + 514 |
| Jadwal buka puasa Ramadhan 2027 | `/jadwal-buka-puasa/` dan `/jadwal-buka-puasa/{daerah}/` | 1 + 514 |

`{daerah}` adalah nama kabupaten/kota dengan awalan jenisnya, mis. `kota-bogor` dan `kabupaten-bogor`.

Semua halaman dibuat statis saat build. URL selalu diakhiri garis miring (`trailingSlash: true`).
`/page/` dan `/quranlite/` dari sitemap lama dialihkan ke beranda.

## Halaman jadwal

- **Tanpa API luar.** Daftar 514 kabupaten/kota ada di `data/kota.json` (koordinat ibu kota, ketinggian,
  zona waktu). Jadwal tiap daerah tersimpan di `data/jadwal/{daerah}.json` (1 Des 2026 s.d. 31 Des 2027,
  satu hari per baris). Tanggal di luar rentang itu dihitung langsung dengan rumus yang sama di
  `lib/sholat.ts`, jadi halaman tidak pernah kosong.
- **Kriteria** mengikuti Kementerian Agama RI: Subuh 20°, Isya 18°, Dhuha 4,5°, imsak 10 menit sebelum
  Subuh, ihtiyat 2 menit, Terbit/Maghrib dikoreksi ketinggian tempat. Ini bukan jadwal resmi Kemenag;
  hasilnya bisa selisih 1 sampai 3 menit, terutama Terbit dan Maghrib.
- **Selalu baru.** Halaman jadwal dibuat ulang paling lama tiap jam (`revalidate = 3600`), sehingga
  judul (bulan + tahun), ringkasan hari ini, dan `<lastmod>` di sitemap ikut berganti. Jam, hitung
  mundur, dan tanda "Sekarang" berjalan di browser (`components/jadwal/LiveSholat.tsx`).
- **Ramadhan 1448 H** diatur di `lib/ramadhan.ts` (1 Ramadhan = 8 Februari 2027, masih perkiraan sampai
  sidang isbat). Kalau ketetapan pemerintah berbeda, cukup ubah tanggal di file itu.
- **Tautan internal.** Halaman jadwal hanya ditautkan dari menu utama dan dari sesama halaman jadwal.

```bash
npm run jadwal                         # buat ulang data/jadwal untuk rentang bawaan
npm run jadwal 2028-01-01 2028-12-31   # atau rentang lain (menimpa file lama)
python3 scripts/buat_kota.py ...       # hanya kalau daftar kabupaten/kota berubah
```

## Menjalankan

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # membuat 6.391 halaman Al-Qur'an dan 1.545 halaman jadwal
```

## Data

Folder `data/` dibuat oleh `scripts/build_data.py` dari dua sumber terbuka berlisensi MIT:

- [rioastamal/quran-json](https://github.com/rioastamal/quran-json): teks Arab, terjemahan, dan tafsir
  dari Qur'an Kemenag (quran.kemenag.go.id).
- [gadingnst/quran-api](https://github.com/gadingnst/quran-api): bacaan latin, nama dan deskripsi surat,
  serta pembagian juz per ayat.

Font Arab: LPMQ Isep Misbah dari Lajnah Pentashihan Mushaf Al-Qur'an, Kemenag.

```bash
python3 scripts/build_data.py /path/quran-json /path/quran-api
```

## Sitemap, lastmod, dan llms.txt

- `scripts/lastmod.mjs` jalan otomatis sebelum build. Skrip ini menghitung sidik jari isi tiap halaman
  (data ayat, tafsir, nama surat, template halaman) dan menyimpan tanggalnya di `data/lastmod.json`.
  Tanggal sebuah URL hanya berubah kalau isi halaman itu berubah, dan `/sitemap.xml` memakainya
  sebagai `<lastmod>`.
- Setelah mengubah data atau template, jalankan `npm run lastmod` lalu commit `data/lastmod.json`.
  Tanpa commit itu, tanggal halaman yang berubah akan ikut waktu build tiap deploy.
- Skrip yang sama membuat `public/llms.txt` (tersaji di `/llms.txt`).

## Search Console dan Analytics

- Search Console: properti domain `appngaji.com`, diverifikasi lewat record TXT di DNS Vercel.
- Google Analytics 4: akun "AppNgaji", properti "appngaji.com", Measurement ID `G-ECCF7M17QR`.
  Tag dipasang di `app/layout.tsx` memakai `GOOGLE_TAG_ID` dari `lib/site.ts`.

## PWA dan Android

- `app/manifest.ts` dan `public/sw.js` membuat situs bisa di-install dan dibaca offline untuk halaman
  yang pernah dibuka.
- App Android dibuat sebagai Trusted Web Activity. Berkas `public/.well-known/assetlinks.json`
  menautkan domain ke app.
