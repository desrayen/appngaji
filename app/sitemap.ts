import type { MetadataRoute } from "next";
import lastmod from "@/data/lastmod.json";
import { JUMLAH_JUZ, SURAT, ayatPath, juzPath, suratPath } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

// data/lastmod.json dijaga oleh scripts/lastmod.mjs: tanggal tiap URL hanya
// berubah kalau isi halaman itu berubah.
const catatan = lastmod as unknown as Record<string, [string, string]>;

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (p: string) => ({ url: `${SITE_URL}${p}`, lastModified: catatan[p]?.[1] });
  return [
    url("/"),
    ...Array.from({ length: JUMLAH_JUZ }, (_, i) => url(juzPath(i + 1))),
    ...SURAT.map((s) => url(suratPath(s))),
    ...SURAT.flatMap((s) => Array.from({ length: s.ayat }, (_, i) => url(ayatPath(s, i + 1)))),
    url("/program-appngaji/"),
    url("/kebijakan-privasi/"),
    url("/syarat-ketentuan/"),
  ];
}
