import type { Metadata } from "next";
import Link from "next/link";
import BackToTop from "@/components/BackToTop";
import CariKota from "@/components/jadwal/CariKota";
import { DaftarProvinsi, Faq, LdHalaman, Remah, type Tanya } from "@/components/jadwal/Bagian";
import LiveSholat from "@/components/jadwal/LiveSholat";
import { KOTA, KOTA_BESAR, PROVINSI, getKota, waktuKota } from "@/lib/kota";
import { RAMADHAN } from "@/lib/ramadhan";
import {
  ASHAR,
  BULAN,
  DZUHUR,
  IMSAK,
  ISYA,
  MAGHRIB,
  NAMA_WAKTU,
  SUBUH,
  hijriah,
  iso,
  jam,
  sekarangDi,
  selisihHari,
  tanggalBiasa,
  tanggalPanjang,
} from "@/lib/sholat";

export const revalidate = 3600;

const DASAR = "/jadwal-sholat/";
const FARDHU = [SUBUH, DZUHUR, ASHAR, MAGHRIB, ISYA];
const jakarta = getKota("kota-jakarta-pusat")!;

function teks() {
  const kini = sekarangDi(7);
  const bulan = `${BULAN[kini.m - 1]} ${kini.y}`;
  const judul = `Jadwal Sholat Hari Ini ${bulan} untuk ${KOTA.length} Kota dan Kabupaten di Indonesia`;
  const deskripsi = `Jadwal sholat hari ini, ${tanggalBiasa(kini)}, dan sebulan penuh ${bulan} untuk ${KOTA.length} kabupaten/kota di ${PROVINSI.length} provinsi: Imsak, Subuh, Terbit, Dhuha, Dzuhur, Ashar, Maghrib, Isya, tanggal Hijriah, dan arah kiblat.`;
  return { kini, bulan, judul, deskripsi };
}

export function generateMetadata(): Metadata {
  const { judul, deskripsi } = teks();
  return {
    title: judul,
    description: deskripsi,
    alternates: { canonical: DASAR },
    openGraph: { title: judul, description: deskripsi, type: "website", url: DASAR, locale: "id_ID" },
    twitter: { card: "summary", title: judul, description: deskripsi },
  };
}

export default function Page() {
  const { kini, bulan, judul, deskripsi } = teks();
  const h = hijriah(kini);
  const w = waktuKota(jakarta, kini);
  const menujuRamadhan = selisihHari(kini, RAMADHAN.mulai);
  const kab = KOTA.filter((k) => k.jenis === "Kabupaten").length;

  const faq: Tanya[] = [
    {
      q: "Jadwal sholat hari ini jam berapa?",
      a: `Waktu sholat berbeda di tiap daerah. Di Jakarta hari ini, ${tanggalPanjang(kini)}, Subuh pukul ${jam(w[SUBUH])}, Dzuhur ${jam(w[DZUHUR])}, Ashar ${jam(w[ASHAR])}, Maghrib ${jam(w[MAGHRIB])}, dan Isya ${jam(w[ISYA])} WIB. Pilih kabupaten/kota Anda di daftar untuk melihat jadwal daerah sendiri.`,
    },
    {
      q: "Kota dan kabupaten mana saja yang tersedia?",
      a: `Semua ${KOTA.length} kabupaten/kota di ${PROVINSI.length} provinsi Indonesia, terdiri atas ${kab} kabupaten dan ${KOTA.length - kab} kota, dari Kota Sabang sampai Kabupaten Merauke.`,
    },
    {
      q: "Bagaimana jadwal sholat di AppNgaji dihitung?",
      a: "Jadwal dihitung dari posisi matahari di ibu kota tiap kabupaten/kota dengan kriteria Kementerian Agama RI: Subuh saat matahari 20 derajat di bawah ufuk, Isya 18 derajat, Ashar saat bayangan sepanjang bendanya, Dhuha 4,5 derajat di atas ufuk, imsak 10 menit sebelum Subuh, dan ihtiyat 2 menit. Ketinggian tempat ikut diperhitungkan untuk Terbit dan Maghrib.",
    },
    {
      q: "Mengapa waktu sholat tiap kota berbeda?",
      a: "Waktu sholat mengikuti posisi matahari, sehingga bergantung pada bujur, lintang, dan ketinggian tempat. Makin ke timur, matahari terbit dan terbenam makin awal: tiap selisih 1 derajat bujur (sekitar 111 km) menggeser waktu 4 menit. Indonesia juga terbagi dalam tiga zona waktu, yaitu WIB, WITA, dan WIT.",
    },
    {
      q: "Apakah jadwal ini sama dengan jadwal Kemenag?",
      a: "Kriterianya sama, tetapi titik koordinat dan ketinggian yang dipakai bisa berbeda, sehingga hasilnya bisa selisih 1 sampai 3 menit, terutama pada Terbit dan Maghrib. Untuk memulai sholat dan berbuka puasa, ikuti adzan masjid setempat atau jadwal resmi Kementerian Agama.",
    },
    {
      q: `Kapan Ramadhan ${RAMADHAN.masehi} dimulai?`,
      a: `1 Ramadhan ${RAMADHAN.hijriah} H diperkirakan jatuh pada ${tanggalPanjang(RAMADHAN.mulai)}, menurut Kalender Hijriah Indonesia Kementerian Agama dan Kalender Hijriah Global Tunggal Muhammadiyah. Kepastian dari pemerintah menunggu sidang isbat.`,
    },
  ];

  return (
    <main className="wrap jd">
      <article>
        <header>
          <h1>
            Jadwal Sholat Hari Ini di Seluruh Indonesia
            <span>{`${KOTA.length} kabupaten/kota · ${bulan}`}</span>
          </h1>
          <CariKota dasar={DASAR} />
        </header>

        <LiveSholat
          lok={{ lat: jakarta.lat, lng: jakarta.lng, elv: jakarta.elv, tz: jakarta.tz }}
          zona={jakarta.zona}
          awal={{ y: kini.y, m: kini.m, d: kini.d, menit: 0, detik: 0 }}
          hijriahAwal={h?.teks ?? null}
        />
        <p className="jd-kecil jd-tengah">
          Jadwal di atas untuk{" "}
          <Link href={`${DASAR}${jakarta.slug}/`} prefetch={false}>
            Jakarta (Kota Jakarta Pusat)
          </Link>
          . Ketik nama daerah atau tekan &quot;Lokasi saya&quot; untuk jadwal di tempat Anda.
        </p>

        <section id="kota-besar">
          <h2>{`Jadwal Sholat Kota Besar, ${tanggalBiasa(kini)}`}</h2>
          <div className="jd-gulir">
            <table className="jd-tabel rapat">
              <caption>Waktu setempat tiap kota (WIB, WITA, atau WIT).</caption>
              <thead>
                <tr>
                  <th scope="col">Kota</th>
                  <th scope="col">Imsak</th>
                  {FARDHU.map((i) => (
                    <th key={i} scope="col">
                      {NAMA_WAKTU[i]}
                    </th>
                  ))}
                  <th scope="col">Zona</th>
                </tr>
              </thead>
              <tbody>
                {KOTA_BESAR.map((k) => {
                  const x = waktuKota(k, sekarangDi(k.tz));
                  return (
                    <tr key={k.slug}>
                      <td>
                        <Link href={`${DASAR}${k.slug}/`} prefetch={false} title={`Jadwal Sholat ${k.label}`}>
                          {k.nama}
                        </Link>
                      </td>
                      <td>{jam(x[IMSAK])}</td>
                      {FARDHU.map((i) => (
                        <td key={i}>{jam(x[i])}</td>
                      ))}
                      <td>{k.zona}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section id="daftar-kota">
          <h2>{`Jadwal Sholat ${KOTA.length} Kabupaten dan Kota per Provinsi`}</h2>
          <p>
            {`Pilih daerah untuk melihat jadwal hari ini, jadwal sebulan ${bulan}, tanggal Hijriah, dan arah kiblatnya. Jadwal kabupaten dihitung di ibu kota kabupatennya.`}
          </p>
          <DaftarProvinsi dasar={DASAR} />
        </section>

        <section id="metode">
          <h2>Cara Jadwal Sholat Ini Dihitung</h2>
          <div className="jd-gulir">
            <table className="jd-tabel">
              <thead>
                <tr>
                  <th scope="col">Waktu</th>
                  <th scope="col">Kriteria</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Imsak", "10 menit sebelum Subuh"],
                  ["Subuh", "Matahari 20° di bawah ufuk timur (fajar shadiq)"],
                  ["Terbit", "Piringan atas matahari muncul di ufuk, dikoreksi ketinggian tempat"],
                  ["Dhuha", "Matahari 4,5° di atas ufuk timur"],
                  ["Dzuhur", "Matahari melewati titik tertinggi (zawal)"],
                  ["Ashar", "Bayangan benda sepanjang bendanya ditambah bayangan saat zawal"],
                  ["Maghrib", "Piringan atas matahari terbenam, dikoreksi ketinggian tempat"],
                  ["Isya", "Matahari 18° di bawah ufuk barat"],
                ].map(([n, ket]) => (
                  <tr key={n}>
                    <td>{n}</td>
                    <td style={{ whiteSpace: "normal", textAlign: "left" }}>{ket}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Semua waktu ditambah ihtiyat (pengaman) 2 menit lalu dibulatkan ke menit berikutnya, kecuali
            Terbit yang dikurangi 2 menit. Kriteria ini mengikuti Kementerian Agama RI. Data jadwal
            disimpan di AppNgaji sendiri, jadi halaman tetap bisa dibuka cepat dan tidak bergantung pada
            layanan lain.
          </p>
          <h3>Tiga zona waktu Indonesia</h3>
          <p>
            WIB (UTC+7) berlaku di Sumatera, Jawa, Kalimantan Barat, dan Kalimantan Tengah. WITA (UTC+8)
            berlaku di Bali, Nusa Tenggara, Kalimantan Selatan, Kalimantan Timur, Kalimantan Utara, dan
            Sulawesi. WIT (UTC+9) berlaku di Maluku dan Papua. Setiap jadwal ditulis dalam zona waktu
            daerahnya sendiri.
          </p>
        </section>

        <section id="ramadhan">
          <h2>{`Jadwal Ramadhan ${RAMADHAN.masehi}`}</h2>
          <p>
            {menujuRamadhan > 0
              ? `Ramadhan ${RAMADHAN.hijriah} H diperkirakan mulai ${tanggalPanjang(RAMADHAN.mulai)}, ${menujuRamadhan} hari lagi. `
              : `Ramadhan ${RAMADHAN.hijriah} H dimulai ${tanggalPanjang(RAMADHAN.mulai)}. `}
            Jadwal imsak dan buka puasa tiap daerah sudah tersedia.
          </p>
          <div className="jd-tautan">
            <Link href="/jadwal-imsakiyah/" prefetch={false}>{`Jadwal imsakiyah Ramadhan ${RAMADHAN.masehi}`}</Link>
            <Link href="/jadwal-buka-puasa/" prefetch={false}>{`Jadwal buka puasa Ramadhan ${RAMADHAN.masehi}`}</Link>
          </div>
        </section>

        <Faq judul="Pertanyaan Umum Jadwal Sholat" daftar={faq} />

        <Remah
          jalur={[
            ["Beranda", "/"],
            ["Jadwal Sholat", DASAR],
          ]}
        />
      </article>
      <BackToTop />
      <LdHalaman url={DASAR} judul={judul} deskripsi={deskripsi} diubah={iso(kini)} />
    </main>
  );
}
