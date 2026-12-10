import type { Metadata } from "next";
import BackToTop from "@/components/BackToTop";
import Daftar from "@/components/Daftar";
import JsonLd from "@/components/JsonLd";
import LanjutBaca from "@/components/LanjutBaca";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: SITE_NAME, description: SITE_DESCRIPTION, type: "website", url: "/" },
  twitter: { card: "summary", title: SITE_NAME, description: SITE_DESCRIPTION },
};

export default function Home() {
  return (
    <main className="index wrap">
      <LanjutBaca />
      <Daftar />
      <BackToTop />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: `${SITE_URL}/`,
          description: SITE_DESCRIPTION,
          inLanguage: "id",
        }}
      />
    </main>
  );
}
