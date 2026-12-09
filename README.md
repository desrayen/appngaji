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

Semua halaman dibuat statis saat build. URL selalu diakhiri garis miring (`trailingSlash: true`).
`/page/` dan `/quranlite/` dari sitemap lama dialihkan ke beranda.

## Menjalankan

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # membuat 6.391 halaman statis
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

## PWA dan Android

- `app/manifest.ts` dan `public/sw.js` membuat situs bisa di-install dan dibaca offline untuk halaman
  yang pernah dibuka.
- App Android dibuat sebagai Trusted Web Activity. Berkas `public/.well-known/assetlinks.json`
  menautkan domain ke app.
