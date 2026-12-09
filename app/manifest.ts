import type { MetadataRoute } from "next";
import { SHORT_NAME, SITE_DESCRIPTION, THEME_COLOR } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "AppNgaji - Baca Al-Qur'an Digital",
    short_name: SHORT_NAME,
    description: SITE_DESCRIPTION,
    lang: "id",
    dir: "ltr",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: THEME_COLOR,
    categories: ["books", "education", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Surat Yasin", url: "/yasin/" },
      { name: "Surat Al-Kahf", url: "/al-kahf/" },
      { name: "Surat Al-Mulk", url: "/al-mulk/" },
      { name: "Juz 30", url: "/juz-30/" },
    ],
  };
}
