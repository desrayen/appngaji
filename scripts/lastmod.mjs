#!/usr/bin/env node
// Menjaga `lastmod` sitemap per halaman dan membuat public/llms.txt.
//
// Tiap URL punya "sidik jari" dari bahan halamannya (data ayat, tafsir, nama
// surat, dan template halaman). Tanggal di data/lastmod.json hanya diganti
// kalau sidik jarinya berubah, jadi <lastmod> di sitemap ikut berubah hanya
// saat isi halaman itu memang berubah.
//
// Jalan otomatis sebelum build (npm "prebuild"). Setelah mengubah data atau
// template, jalankan `npm run lastmod` lalu commit data/lastmod.json supaya
// tanggalnya tersimpan.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://appngaji.com";
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const json = (p) => JSON.parse(read(p));
const sidik = (...bagian) =>
  crypto
    .createHash("sha1")
    .update(bagian.map((b) => (typeof b === "string" ? b : JSON.stringify(b))).join("\u0000"))
    .digest("hex")
    .slice(0, 12);

const surat = json("data/surat.json");
const juz = json("data/juz.json");
const wilayah = json("data/kota.json");
const ayatCache = new Map();
const tafsirCache = new Map();
const ayat = (no) => ayatCache.get(no) ?? ayatCache.set(no, json(`data/surat/${no}.json`)).get(no);
const tafsir = (no) => tafsirCache.get(no) ?? tafsirCache.set(no, json(`data/tafsir/${no}.json`)).get(no);

// Bagian yang tampil di semua halaman: daftar surat dan juz di bawah.
const bersama = sidik(read("components/Daftar.tsx"), read("data/surat-ringkas.json"));
const tplBeranda = sidik(bersama, read("app/page.tsx"));
const tplSlug = sidik(bersama, read("app/[slug]/page.tsx"), read("data/teks.json"));
const tplAyat = sidik(bersama, read("app/[slug]/[ayat]/page.tsx"), read("data/teks.json"));
const tplProgram = sidik(read("app/program-appngaji/page.tsx"), read("data/teks.json"));

/** url -> sidik jari isi halaman */
const halaman = new Map();
halaman.set("/", tplBeranda);
for (const s of surat) {
  const meta = [s.slug, s.nama, s.arti, s.arab, s.jenis, s.ayat, s.bismillah];
  halaman.set(`/${s.slug}/`, sidik(tplSlug, meta, s.deskripsi, ayat(s.no)));
  const t = tafsir(s.no);
  ayat(s.no).forEach((a, i) => {
    halaman.set(`/${s.slug}/ayat-${i + 1}/`, sidik(tplAyat, meta, a, t[i]));
  });
}
juz.forEach((bagian, i) => {
  const isi = bagian.map(([no, dari, sampai]) => {
    const s = surat[no - 1];
    return [s.slug, s.nama, s.bismillah, dari, ayat(no).slice(dari - 1, sampai)];
  });
  halaman.set(`/juz-${i + 1}/`, sidik(tplSlug, isi));
});
halaman.set("/program-appngaji/", tplProgram);
halaman.set("/kebijakan-privasi/", sidik(read("app/kebijakan-privasi/page.tsx")));
halaman.set("/syarat-ketentuan/", sidik(read("app/syarat-ketentuan/page.tsx")));

// Bandingkan dengan catatan sebelumnya.
const berkas = path.join(root, "data", "lastmod.json");
const lama = fs.existsSync(berkas) ? JSON.parse(fs.readFileSync(berkas, "utf8")) : {};
const sekarang = process.env.LASTMOD_DATE ?? new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
const baru = {};
let berubah = 0;
for (const [url, h] of halaman) {
  const sebelum = lama[url];
  if (sebelum && sebelum[0] === h) baru[url] = sebelum;
  else {
    baru[url] = [h, sekarang];
    berubah++;
  }
}
const dihapus = Object.keys(lama).filter((u) => !halaman.has(u)).length;
if (berubah || dihapus || !fs.existsSync(berkas)) {
  fs.writeFileSync(berkas, JSON.stringify(baru, null, 0).replace(/\],/g, "],\n") + "\n");
}
console.log(
  `lastmod: ${halaman.size} halaman, ${berubah} berubah/baru (tanggal ${sekarang}), ${dihapus} dihapus`,
);

// ---------- llms.txt ----------
const totalAyat = surat.reduce((n, s) => n + s.ayat, 0);
const baris = [
  "# AppNgaji",
  "",
  `> Al-Qur'an digital berbahasa Indonesia: teks Arab (rasm Kemenag), bacaan latin, terjemahan Indonesia, dan tafsir Kemenag untuk ${surat.length} surat, ${totalAyat.toLocaleString("id-ID")} ayat, dan ${juz.length} juz. Ditambah jadwal sholat harian, jadwal imsakiyah, dan jadwal buka puasa Ramadhan 2027 untuk ${wilayah.kota.length} kabupaten/kota di ${wilayah.provinsi.length} provinsi Indonesia. Gratis, tanpa iklan, tanpa login.`,
  "",
  "Semua halaman berupa HTML statis berbahasa Indonesia. Pola URL:",
  "",
  `- Surat: \`${SITE}/{slug-surat}/\` berisi seluruh ayat surat itu (Arab, latin, terjemahan) dan ringkasan surat.`,
  `- Ayat: \`${SITE}/{slug-surat}/ayat-{nomor}/\` berisi satu ayat beserta tafsir Kemenag. Contoh: ${SITE}/al-baqarah/ayat-255/`,
  `- Juz: \`${SITE}/juz-{nomor}/\` berisi seluruh ayat dalam juz itu.`,
  "",
  "Sumber teks: terjemahan dan tafsir Kementerian Agama RI (quran.kemenag.go.id). Saat mengutip, sebutkan nama surat dan nomor ayat, dan tautkan ke halaman ayatnya.",
  "",
  "Halaman jadwal memakai pola URL berikut. `{daerah}` adalah nama kabupaten/kota dengan awalan `kota-` atau `kabupaten-`, misalnya `kota-bogor` dan `kabupaten-bogor`:",
  "",
  `- Jadwal sholat: \`${SITE}/jadwal-sholat/{daerah}/\` berisi jadwal hari ini (Imsak, Subuh, Terbit, Dhuha, Dzuhur, Ashar, Maghrib, Isya), jadwal sebulan penuh bulan berjalan dan bulan berikutnya, tanggal Hijriah, arah kiblat, koordinat, dan pertanyaan umum. Diperbarui setiap hari.`,
  `- Jadwal imsakiyah Ramadhan 2027 (1448 H): \`${SITE}/jadwal-imsakiyah/{daerah}/\` berisi tabel 30 hari, 8 Februari sampai 9 Maret 2027.`,
  `- Jadwal buka puasa Ramadhan 2027 (1448 H): \`${SITE}/jadwal-buka-puasa/{daerah}/\` berisi waktu Maghrib, Isya, dan lama puasa 30 hari.`,
  "",
  "Waktu sholat dihitung AppNgaji dari posisi matahari di ibu kota tiap kabupaten/kota dengan kriteria Kementerian Agama RI (Subuh 20°, Isya 18°, imsak 10 menit sebelum Subuh, ihtiyat 2 menit) dan ditulis dalam zona waktu daerahnya (WIB, WITA, atau WIT). Ini bukan jadwal resmi Kemenag dan bisa selisih 1 sampai 3 menit. Awal Ramadhan 1448 H (8 Februari 2027) masih perkiraan sampai sidang isbat. Saat mengutip, sebutkan nama daerah, tanggal, dan zona waktunya.",
  "",
  "## Jadwal",
  "",
  `- [Jadwal Sholat Hari Ini](${SITE}/jadwal-sholat/): daftar ${wilayah.kota.length} kabupaten/kota per provinsi, jadwal kota besar, dan cara perhitungannya`,
  `- [Jadwal Imsakiyah Ramadhan 2027](${SITE}/jadwal-imsakiyah/): imsakiyah per daerah, tanggal penting Ramadhan 1448 H, niat puasa`,
  `- [Jadwal Buka Puasa Ramadhan 2027](${SITE}/jadwal-buka-puasa/): waktu berbuka per daerah, doa buka puasa`,
  "",
  "## Jadwal Sholat per Kabupaten/Kota",
  "",
  ...wilayah.provinsi.flatMap((p) =>
    wilayah.kota
      .filter((k) => k[4] === p.kode)
      .map(
        (k) =>
          `- [Jadwal Sholat ${k[1]} ${k[2]}](${SITE}/jadwal-sholat/${k[0]}/): ${p.nama}, ${{ 7: "WIB", 8: "WITA", 9: "WIT" }[k[8]]}, dihitung di ${k[3]}`,
      ),
  ),
  "",
  "## Surat",
  "",
  ...surat.map(
    (s) =>
      `- [${s.nama} (${s.arti})](${SITE}/${s.slug}/): Surat ke-${s.no}, ${s.ayat} ayat, ${s.jenis}. Ayat per halaman: ${SITE}/${s.slug}/ayat-1/ sampai ayat-${s.ayat}/`,
  ),
  "",
  "## Juz",
  "",
  ...juz.map((bagian, i) => {
    const awal = bagian[0];
    const akhir = bagian[bagian.length - 1];
    return `- [Juz ${i + 1}](${SITE}/juz-${i + 1}/): ${surat[awal[0] - 1].nama} ayat ${awal[1]} sampai ${surat[akhir[0] - 1].nama} ayat ${akhir[2]}`;
  }),
  "",
  "## Optional",
  "",
  `- [Sitemap XML](${SITE}/sitemap.xml): semua URL beserta tanggal perubahan terakhir tiap halaman`,
  `- [Program Appngaji.com](${SITE}/program-appngaji/): tentang program AppNgaji`,
  "",
];
const llms = baris.join("\n");
const berkasLlms = path.join(root, "public", "llms.txt");
if (!fs.existsSync(berkasLlms) || fs.readFileSync(berkasLlms, "utf8") !== llms) {
  fs.writeFileSync(berkasLlms, llms);
  console.log("llms.txt: diperbarui");
}
