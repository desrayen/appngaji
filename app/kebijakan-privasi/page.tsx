import type { Metadata } from "next";

const title = "Kebijakan Privasi AppNgaji";
const path = "/kebijakan-privasi/";

export const metadata: Metadata = {
  title,
  description: "Data apa yang dikumpulkan AppNgaji, untuk apa dipakai, dan cara menghapusnya.",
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
          <p>Berlaku sejak 12 Desember 2026. Kebijakan ini berlaku untuk situs appngaji.com dan aplikasi Android AppNgaji.</p>
          <h2>Data yang kami kumpulkan</h2>
          <p>
            Anda bisa membaca Al-Qur&apos;an di AppNgaji tanpa akun. Jika Anda masuk dengan Google, kami menerima nama, alamat
            email, dan foto profil dari akun Google Anda. Kami juga menyimpan ayat yang Anda bookmark dan ayat yang Anda tandai
            sebagai terakhir dibaca.
          </p>
          <p>
            Kami memakai Google Analytics untuk menghitung kunjungan secara agregat (halaman yang dibuka, jenis perangkat,
            perkiraan lokasi tingkat negara/kota). Data ini tidak kami pakai untuk mengenali Anda secara pribadi.
          </p>
          <h2>Untuk apa data dipakai</h2>
          <p>
            Data akun hanya dipakai untuk masuk dan menyinkronkan bookmark serta terakhir baca di semua perangkat Anda. Kami
            tidak menjual data, tidak memasang iklan, dan tidak membagikan data Anda kepada pihak lain selain penyedia layanan
            yang menjalankan AppNgaji (Supabase untuk database dan login, Vercel untuk hosting, Google untuk login dan
            analitik).
          </p>
          <h2>Menghapus data</h2>
          <p>
            Bookmark bisa dihapus kapan saja dari halaman <a href="/akun/">Akun Saya</a>. Untuk menghapus akun beserta seluruh
            datanya, kirim email ke <a href="mailto:desrayen@gmail.com">desrayen@gmail.com</a> dari alamat email akun Anda;
            kami hapus paling lambat 30 hari setelah permintaan diterima.
          </p>
          <h2>Kontak</h2>
          <p>
            Pertanyaan tentang privasi bisa dikirim ke <a href="mailto:desrayen@gmail.com">desrayen@gmail.com</a>.
          </p>
        </div>
      </article>
    </main>
  );
}
