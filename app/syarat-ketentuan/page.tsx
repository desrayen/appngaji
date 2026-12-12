import type { Metadata } from "next";

const title = "Syarat dan Ketentuan AppNgaji";
const path = "/syarat-ketentuan/";

export const metadata: Metadata = {
  title,
  description: "Syarat penggunaan situs dan aplikasi AppNgaji.",
  alternates: { canonical: path },
  openGraph: { title, type: "website", url: path },
  twitter: { card: "summary", title },
};

export default function Page() {
  return (
    <main className="content wrap">
      <article className="page" title={title}>
        <header>
          <h1 className="page-title">{title}</h1>
        </header>
        <div className="page-content">
          <p>Berlaku sejak 12 Desember 2026.</p>
          <p>
            AppNgaji menyediakan teks Al-Qur&apos;an, terjemahan, dan tafsir Kementerian Agama RI, serta murattal, secara gratis
            untuk dibaca dan dipelajari. Teks dan audio berasal dari sumber terbuka; kami berusaha menjaga ketepatannya, namun
            untuk kebutuhan kajian mendalam rujuklah mushaf dan tafsir resmi.
          </p>
          <p>
            Akun dibuat dengan login Google dan dipakai untuk menyimpan bookmark dan terakhir baca. Anda bertanggung jawab atas
            akun Google yang Anda gunakan. Kami boleh menonaktifkan akun yang dipakai untuk menyalahgunakan layanan.
          </p>
          <p>
            Layanan diberikan apa adanya. Kami bisa mengubah fitur atau syarat ini sewaktu-waktu; perubahan diumumkan di halaman
            ini. Penggunaan data pribadi diatur dalam <a href="/kebijakan-privasi/">Kebijakan Privasi</a>. Kontak:{" "}
            <a href="mailto:desrayen@gmail.com">desrayen@gmail.com</a>.
          </p>
        </div>
      </article>
    </main>
  );
}
