import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // URL lama appngaji.com selalu diakhiri garis miring: /al-fatihah/, /juz-1/
  trailingSlash: true,
  poweredByHeader: false,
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
