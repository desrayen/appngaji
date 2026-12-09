import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sedang offline",
  robots: { index: false, follow: false },
};

export default function Offline() {
  return (
    <main className="content wrap">
      <article className="page">
        <h1 className="page-title">Sedang offline</h1>
        <div className="page-content">
          <p>
            Halaman ini belum tersimpan di perangkat Anda. Surat dan juz yang pernah dibuka tetap bisa dibaca
            tanpa internet.
          </p>
          <p>
            <Link href="/" prefetch={false}>
              Kembali ke daftar surat
            </Link>
          </p>
        </div>
      </article>
    </main>
  );
}
