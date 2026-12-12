import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Semua halaman publik boleh dirayapi, termasuk oleh perayap AI. Ketiga kelompok halaman
// jadwal ditulis eksplisit supaya jelas ikut dibuka.
const BUKA = ["/", "/jadwal-sholat/", "/jadwal-imsakiyah/", "/jadwal-buka-puasa/", "/llms.txt"];
const TUTUP = ["/offline/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: BUKA, disallow: TUTUP },
      {
        userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "PerplexityBot", "Google-Extended", "Applebot-Extended", "CCBot"],
        allow: BUKA,
        disallow: TUTUP,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
