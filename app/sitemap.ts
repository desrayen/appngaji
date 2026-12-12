import type { MetadataRoute } from "next";
import lastmod from "@/data/lastmod.json";
import { JUMLAH_JUZ, SURAT, ayatPath, juzPath, suratPath } from "@/lib/data";
import { KOTA } from "@/lib/kota";
import { akhirRamadhan } from "@/lib/ramadhan";
import { type Tgl, geserHari, sekarangDi, selisihHari } from "@/lib/sholat";
import { SITE_URL } from "@/lib/site";

// Dibuat ulang tiap jam: halaman jadwal berubah setiap hari, jadi <lastmod>-nya ikut tanggal
// hari ini. Halaman Al-Qur'an tetap memakai data/lastmod.json.
export const revalidate = 3600;

// data/lastmod.json dijaga oleh scripts/lastmod.mjs: tanggal tiap URL hanya
// berubah kalau isi halaman itu berubah.
const catatan = lastmod as unknown as Record<string, [string, string]>;

/** Pukul 00.00 WIB tanggal itu, dalam ISO UTC. */
const awalHari = (t: Tgl) => new Date(Date.UTC(t.y, t.m - 1, t.d) - 7 * 3600000).toISOString().replace(".000Z", "Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (p: string) => ({ url: `${SITE_URL}${p}`, lastModified: catatan[p]?.[1] });

  // Jadwal sholat: ringkasan dan tabel "hari ini" berganti tiap hari.
  const kini = sekarangDi(7);
  const hariIni = awalHari(kini);
  // Imsakiyah dan buka puasa: hitung mundurnya berganti tiap hari sampai Ramadhan selesai.
  const selesai = geserHari(akhirRamadhan, 1);
  const ramadhan = selisihHari(kini, selesai) >= 0 ? hariIni : awalHari(selesai);
  const jadwal = (dasar: string, tanggal: string) => [
    { url: `${SITE_URL}${dasar}`, lastModified: tanggal },
    ...KOTA.map((k) => ({ url: `${SITE_URL}${dasar}${k.slug}/`, lastModified: tanggal })),
  ];

  return [
    url("/"),
    ...Array.from({ length: JUMLAH_JUZ }, (_, i) => url(juzPath(i + 1))),
    ...SURAT.map((s) => url(suratPath(s))),
    ...SURAT.flatMap((s) => Array.from({ length: s.ayat }, (_, i) => url(ayatPath(s, i + 1)))),
    url("/program-appngaji/"),
    url("/kebijakan-privasi/"),
    url("/syarat-ketentuan/"),
    ...jadwal("/jadwal-sholat/", hariIni),
    ...jadwal("/jadwal-imsakiyah/", ramadhan),
    ...jadwal("/jadwal-buka-puasa/", ramadhan),
  ];
}
