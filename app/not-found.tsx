import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="content wrap">
      <article className="page">
        <h1 className="page-title">Halaman tidak ditemukan</h1>
        <div className="page-content">
          <p>Alamat yang Anda buka tidak ada.</p>
          <p>
            <Link href="/" prefetch={false}>
              Lihat daftar surat dan juz
            </Link>
          </p>
        </div>
      </article>
    </main>
  );
}
