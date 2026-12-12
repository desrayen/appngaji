import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // URL lama appngaji.com selalu diakhiri garis miring: /al-fatihah/, /juz-1/
  trailingSlash: true,
  poweredByHeader: false,
  // Halaman jadwal dibuat ulang berkala di server dan membaca data tersimpan data/jadwal/*.json,
  // jadi file itu harus ikut terbawa ke fungsi server.
  outputFileTracingIncludes: {
    "/jadwal-sholat": ["./data/jadwal/kota-*.json"],
    "/jadwal-sholat/[kota]": ["./data/jadwal/*.json"],
    "/jadwal-imsakiyah": ["./data/jadwal/kota-*.json"],
    "/jadwal-imsakiyah/[kota]": ["./data/jadwal/*.json"],
    "/jadwal-buka-puasa": ["./data/jadwal/kota-*.json"],
    "/jadwal-buka-puasa/[kota]": ["./data/jadwal/*.json"],
  },
  async redirects() {
    return [
      // Halaman lama di sitemap yang tidak punya konten sendiri
      { source: "/page", destination: "/", permanent: true },
      { source: "/quranlite", destination: "/", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
