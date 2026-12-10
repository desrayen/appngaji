import type { Metadata } from "next";
import AkunSaya from "@/components/AkunSaya";

export const metadata: Metadata = {
  title: "Akun Saya: Bookmark & Terakhir Baca",
  robots: { index: false, follow: true },
  alternates: { canonical: "/akun/" },
};

export default function Page() {
  return (
    <main className="content wrap">
      <article className="page">
        <h1 className="page-title">Akun Saya</h1>
        <AkunSaya />
      </article>
    </main>
  );
}
