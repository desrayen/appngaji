import type { Metadata } from "next";
import BackToTop from "@/components/BackToTop";
import { BISMILLAH } from "@/lib/data";

const title = "Program Appngaji.com";

export const metadata: Metadata = {
  title,
  keywords: "program appngaji.com",
  alternates: { canonical: "/program-appngaji/" },
  openGraph: { title, type: "website", url: "/program-appngaji/" },
  twitter: { card: "summary", title },
};

export default function Page() {
  return (
    <main className="content wrap">
      <article className="page" title={title}>
        <header>
          <p className="bismillah" lang="ar" dir="rtl">
            {BISMILLAH}
          </p>
          <h1 className="page-title">{title}</h1>
        </header>
        <div className="page-content">
          <p>Selamat datang di Appngaji.com,</p>
          <p>
            Halaman ini adalah halaman dimana Anda akan menemukan program yang tim Appngaji siapkan dari
            ummat dan untuk ummat.
          </p>
        </div>
      </article>
      <BackToTop />
    </main>
  );
}
