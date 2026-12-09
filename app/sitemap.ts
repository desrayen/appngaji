import type { MetadataRoute } from "next";
import { JUMLAH_JUZ, SURAT, ayatPath, juzPath, suratPath } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const url = (p: string) => ({ url: `${SITE_URL}${p}`, lastModified });
  return [
    url("/"),
    ...Array.from({ length: JUMLAH_JUZ }, (_, i) => url(juzPath(i + 1))),
    ...SURAT.map((s) => url(suratPath(s))),
    ...SURAT.flatMap((s) => Array.from({ length: s.ayat }, (_, i) => url(ayatPath(s, i + 1)))),
    url("/program-appngaji/"),
  ];
}
