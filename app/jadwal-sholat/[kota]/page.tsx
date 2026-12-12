import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BackToTop from "@/components/BackToTop";
import CariKota from "@/components/jadwal/CariKota";
import { Faq, KotaLain, LdHalaman, Remah, type Tanya } from "@/components/jadwal/Bagian";
import LiveSholat from "@/components/jadwal/LiveSholat";
import { getAyat } from "@/lib/data";
import { KOTA, type Kota, angka, dms, getKota, waktuKota } from "@/lib/kota";
import { RAMADHAN } from "@/lib/ramadhan";
import {
  ASHAR,
  BULAN,
  BULAN_PENDEK,
  DHUHA,
  DZUHUR,
  HARI,
  IMSAK,
  ISYA,
  MAGHRIB,
  NAMA_WAKTU,
  SUBUH,
  TERBIT,
  type Tgl,
  arahKiblat,
  durasi,
  geserHari,
  hariKe,
  hijriah,
  iso,
  jam,
  jarakKabah,
  jumlahHari,
  mataAngin,
  sekarangDi,
  selisihHari,
  tanggalBiasa,
  tanggalPanjang,
} from "@/lib/sholat";

// Dibuat ulang paling lama tiap jam supaya tanggal, bulan di judul, dan ringkasan hari ini
// selalu baru. Waktu sholatnya dibaca dari data tersimpan, bukan dari API.
export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return KOTA.map((k) => ({ kota: k.slug }));
}

type Props = { params: Promise<{ kota: string }> };

const DASAR = "/jadwal-sholat/";
const FARDHU = [SUBUH, DZUHUR, ASHAR, MAGHRIB, ISYA];

function teks(k: Kota) {
  const kini = sekarangDi(k.tz);
  const w = waktuKota(k, kini);
  const bulan = `${BULAN[kini.m - 1]} ${kini.y}`;
  const judul = `Jadwal Sholat ${k.label} Hari Ini, ${bulan}`;
  const deskripsi = `Jadwal sholat ${k.label} hari ini, ${tanggalBiasa(kini)}: ${FARDHU.map((i) => `${NAMA_WAKTU[i]} ${jam(w[i])}`).join(", ")} ${k.zona}. Ada waktu imsak, jadwal sebulan ${bulan}, tanggal Hijriah, dan arah kiblat.`;
  return { kini, w, bulan, judul, deskripsi };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const k = getKota((await params).kota);
  if (!k) return {};
  const { judul, deskripsi } = teks(k);
  const url = `${DASAR}${k.slug}/`;
  return {
    title: judul,
    description: deskripsi,
    alternates: { canonical: url },
    openGraph: { title: judul, description: deskripsi, type: "website", url, locale: "id_ID" },
    twitter: { card: "summary", title: judul, description: deskripsi },
  };
}

/** Baris tabel jadwal sebulan penuh. */
function TabelBulan({ k, y, m, hariIni }: { k: Kota; y: number; m: number; hariIni: string }) {
  const hari = Array.from({ length: jumlahHari(y, m) }, (_, i) => ({ y, m, d: i + 1 }));
  return (
    <div className="jd-gulir">
      <table className="jd-tabel rapat">
        <caption>{`Jadwal sholat ${k.label} bulan ${BULAN[m - 1]} ${y}, dalam ${k.zona}.`}</caption>
        <thead>
          <tr>
            <th scope="col">Tgl</th>
            {NAMA_WAKTU.map((n) => (
              <th key={n} scope="col">
                {n}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {hari.map((t) => {
            const w = waktuKota(k, t);
            const kelas = [iso(t) === hariIni ? "hari-ini" : "", hariKe(t) === 5 ? "jumat" : ""].join(" ").trim();
            return (
              <tr key={t.d} data-tgl={iso(t)} className={kelas || undefined}>
                <td>{`${HARI[hariKe(t)].slice(0, 3)} ${t.d}`}</td>
                {w.map((x, i) => (
                  <td key={i}>{jam(x)}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Waktu paling awal dan paling akhir sepanjang satu tahun. */
function rentangTahun(k: Kota, y: number) {
  const awal = { y, m: 1, d: 1 };
  const n = selisihHari(awal, { y: y + 1, m: 1, d: 1 });
  type Catatan = { v: number; t: Tgl };
  const min: Catatan[] = [];
  const max: Catatan[] = [];
  let panjang: Catatan = { v: -1, t: awal };
  let pendek: Catatan = { v: 9999, t: awal };
  for (let i = 0; i < n; i++) {
    const t = geserHari(awal, i);
    const w = waktuKota(k, t);
    w.forEach((v, j) => {
      if (!min[j] || v < min[j].v) min[j] = { v, t };
      if (!max[j] || v > max[j].v) max[j] = { v, t };
    });
    const puasa = w[MAGHRIB] - w[SUBUH];
    if (puasa > panjang.v) panjang = { v: puasa, t };
    if (puasa < pendek.v) pendek = { v: puasa, t };
  }
  return { min, max, panjang, pendek };
}

const tglPendek = (t: Tgl) => `${t.d} ${BULAN[t.m - 1]}`;

export default async function Page({ params }: Props) {
  const k = getKota((await params).kota);
  if (!k) notFound();

  const { kini, w, bulan, judul, deskripsi } = teks(k);
  const hariIni = iso(kini);
  const besok = waktuKota(k, geserHari(kini, 1));
  const h = hijriah(kini);
  const kiblat = arahKiblat(k.lat, k.lng);
  const jarak = jarakKabah(k.lat, k.lng);
  const depan = kini.m === 12 ? { y: kini.y + 1, m: 1 } : { y: kini.y, m: kini.m + 1 };
  const minggu = Array.from({ length: 7 }, (_, i) => geserHari(kini, i));
  const tahun = rentangTahun(k, kini.y);
  const menujuRamadhan = selisihHari(kini, RAMADHAN.mulai);
  const wRamadhan = waktuKota(k, RAMADHAN.mulai);
  const ayat = getAyat(4)[102];
  const url = `${DASAR}${k.slug}/`;
  const z = k.zona;
  const diTempat = `di ${k.label}`;

  const batas: [string, string, string][] = [
    ["Subuh", jam(w[SUBUH]), `${jam(w[TERBIT])}, saat matahari terbit`],
    ["Dhuha (sunnah)", jam(w[DHUHA]), "menjelang Dzuhur (istiwa)"],
    ["Dzuhur", jam(w[DZUHUR]), `${jam(w[ASHAR])}, saat masuk Ashar`],
    ["Ashar", jam(w[ASHAR]), `${jam(w[MAGHRIB])}, saat matahari terbenam`],
    ["Maghrib", jam(w[MAGHRIB]), `${jam(w[ISYA])}, saat masuk Isya`],
    ["Isya", jam(w[ISYA]), `${jam(besok[SUBUH])}, saat Subuh esok hari`],
  ];


  const faq: Tanya[] = [
    {
      q: `Jam berapa sholat Subuh ${diTempat} hari ini?`,
      a: `Hari ini, ${tanggalPanjang(kini)}, waktu Subuh ${diTempat} masuk pukul ${jam(w[SUBUH])} ${z}, dengan imsak pukul ${jam(w[IMSAK])} ${z}. Waktu Subuh berakhir saat matahari terbit pukul ${jam(w[TERBIT])} ${z}. Sepanjang ${kini.y}, Subuh ${diTempat} bergeser antara pukul ${jam(tahun.min[SUBUH].v)} dan ${jam(tahun.max[SUBUH].v)} ${z}.`,
    },
    {
      q: `Jam berapa adzan Maghrib ${diTempat} hari ini?`,
      a: `Adzan Maghrib ${diTempat} hari ini pukul ${jam(w[MAGHRIB])} ${z}. Di bulan Ramadhan, waktu Maghrib juga menjadi waktu berbuka puasa. Sepanjang ${kini.y}, Maghrib ${diTempat} berada di antara pukul ${jam(tahun.min[MAGHRIB].v)} dan ${jam(tahun.max[MAGHRIB].v)} ${z}.`,
    },
    {
      q: `Jam berapa sholat Dzuhur, Ashar, dan Isya ${diTempat}?`,
      a: `Hari ini Dzuhur pukul ${jam(w[DZUHUR])} ${z}, Ashar pukul ${jam(w[ASHAR])} ${z}, dan Isya pukul ${jam(w[ISYA])} ${z}. Untuk sholat Jumat, waktunya sama dengan waktu Dzuhur.`,
    },
    {
      q: `Kapan waktu sholat Dhuha ${diTempat}?`,
      a: `Waktu Dhuha ${diTempat} hari ini mulai pukul ${jam(w[DHUHA])} ${z}, yaitu saat matahari sudah setinggi 4,5 derajat (sekitar ${w[DHUHA] - w[TERBIT]} menit setelah terbit pukul ${jam(w[TERBIT])} ${z}), dan berlangsung sampai menjelang Dzuhur.`,
    },
    {
      q: `Ke mana arah kiblat dari ${k.label}?`,
      a: `Arah kiblat dari ${k.ibukota}, ${k.label}, adalah ${angka(kiblat, 1)} derajat dari utara sejati searah jarum jam, yaitu ke arah ${mataAngin(kiblat)}. Jarak lurus ke Ka'bah di Makkah sekitar ${angka(jarak)} km. Kompas ponsel menunjuk utara magnet, jadi hasilnya bisa selisih sekitar satu derajat.`,
    },
    {
      q: `Bagaimana jadwal sholat ${k.label} ini dihitung?`,
      a: `Jadwal dihitung dari posisi matahari di titik ${dms(k.lat, "LU", "LS")}, ${dms(k.lng, "BT", "BB")} (${k.ibukota}) pada ketinggian ${angka(k.elv)} meter, memakai kriteria Kementerian Agama RI: Subuh saat matahari 20 derajat di bawah ufuk, Isya 18 derajat, Ashar saat bayangan sepanjang bendanya, Dhuha 4,5 derajat di atas ufuk, imsak 10 menit sebelum Subuh, ditambah ihtiyat (pengaman) 2 menit.`,
    },
    {
      q: `Mengapa jadwal ini bisa berbeda 1 sampai 3 menit dari jadwal masjid atau Kemenag?`,
      a: `Selisih kecil itu wajar. Penyebabnya titik koordinat dan ketinggian yang dipakai tiap sumber berbeda, begitu pula cara pembulatan. Waktu Terbit dan Maghrib paling terpengaruh ketinggian tempat. Untuk memulai sholat dan berbuka puasa, ikuti adzan masjid setempat atau jadwal resmi Kementerian Agama.`,
    },
    {
      q: `Apakah jadwal ini berlaku untuk semua kecamatan di ${k.label}?`,
      a: `Jadwal dihitung untuk ${k.ibukota} sebagai pusat ${k.label}${k.luas ? `, sementara wilayahnya seluas ${angka(k.luas)} km persegi` : ""}. Tempat yang lebih ke timur masuk waktu lebih cepat dan yang lebih ke barat lebih lambat, sekitar 1 menit untuk tiap 27 km. Ihtiyat 2 menit dipakai untuk menutup selisih itu.`,
    },
  ];

  return (
    <main className="wrap jd">
      <article>
        <header>
          <h1>
            {`Jadwal Sholat ${k.label} Hari Ini`}
            <span>{`${k.provinsi.nama} · ${bulan}`}</span>
          </h1>
          <CariKota dasar={DASAR} />
        </header>

        <LiveSholat
          lok={{ lat: k.lat, lng: k.lng, elv: k.elv, tz: k.tz }}
          zona={z}
          awal={{ y: kini.y, m: kini.m, d: kini.d, menit: 0, detik: 0 }}
          hijriahAwal={h?.teks ?? null}
        />
        <p className="jd-kecil jd-tengah">
          {`Kriteria Kementerian Agama RI · titik hitung ${k.ibukota} · waktu dalam ${z} (UTC+${k.tz})`}
        </p>

        <section id="ringkasan">
          <h2>{`Waktu Sholat ${k.label}, ${tanggalBiasa(kini)}`}</h2>
          <p>
            {`Hari ini, ${tanggalPanjang(kini)}${h ? ` (${h.teks})` : ""}, jadwal sholat ${diTempat}, ${k.provinsi.nama}, adalah Subuh pukul ${jam(w[SUBUH])}, Dzuhur ${jam(w[DZUHUR])}, Ashar ${jam(w[ASHAR])}, Maghrib ${jam(w[MAGHRIB])}, dan Isya ${jam(w[ISYA])} ${z}. Imsak pukul ${jam(w[IMSAK])}, matahari terbit pukul ${jam(w[TERBIT])}, dan waktu Dhuha mulai pukul ${jam(w[DHUHA])} ${z}.`}
          </p>
          <dl className="jd-info">
            <div>
              <dt>Arah kiblat</dt>
              <dd>{`${angka(kiblat, 1)}° dari utara (${mataAngin(kiblat)})`}</dd>
            </div>
            <div>
              <dt>Jarak ke Ka&apos;bah</dt>
              <dd>{`${angka(jarak)} km`}</dd>
            </div>
            <div>
              <dt>Koordinat titik hitung</dt>
              <dd>{`${dms(k.lat, "LU", "LS")}, ${dms(k.lng, "BT", "BB")}`}</dd>
            </div>
            <div>
              <dt>Ketinggian</dt>
              <dd>{`${angka(k.elv)} m di atas permukaan laut`}</dd>
            </div>
            <div>
              <dt>Lama siang hari ini</dt>
              <dd>{durasi(w[MAGHRIB] - w[TERBIT])}</dd>
            </div>
            <div>
              <dt>Jarak Subuh ke Maghrib</dt>
              <dd>{durasi(w[MAGHRIB] - w[SUBUH])}</dd>
            </div>
          </dl>
        </section>

        <section id="minggu-ini">
          <h2>{`Jadwal Sholat ${k.label} 7 Hari ke Depan`}</h2>
          <div className="jd-gulir">
            <table className="jd-tabel">
              <thead>
                <tr>
                  <th scope="col">Tanggal</th>
                  <th scope="col">Hijriah</th>
                  {FARDHU.map((i) => (
                    <th key={i} scope="col">
                      {NAMA_WAKTU[i]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {minggu.map((t) => {
                  const x = waktuKota(k, t);
                  const hj = hijriah(t);
                  return (
                    <tr key={iso(t)} data-tgl={iso(t)} className={iso(t) === hariIni ? "hari-ini" : undefined}>
                      <td>{`${HARI[hariKe(t)].slice(0, 3)}, ${t.d} ${BULAN_PENDEK[t.m - 1]}`}</td>
                      <td>{hj ? hj.teks.replace(` ${hj.y} H`, "") : "-"}</td>
                      {FARDHU.map((i) => (
                        <td key={i}>{jam(x[i])}</td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="jd-kecil">
            Tanggal Hijriah memakai hisab kalender Ummul Qura. Awal bulan Hijriah di Indonesia ditetapkan
            lewat rukyat dan sidang isbat, jadi bisa bergeser satu hari.
          </p>
        </section>

        <section id="bulan-ini">
          <h2>{`Jadwal Sholat ${k.label} Bulan ${bulan}`}</h2>
          <TabelBulan k={k} y={kini.y} m={kini.m} hariIni={hariIni} />
          <details>
            <summary>{`Lihat jadwal bulan ${BULAN[depan.m - 1]} ${depan.y}`}</summary>
            <TabelBulan k={k} y={depan.y} m={depan.m} hariIni={hariIni} />
          </details>
        </section>

        <section id="batas-waktu">
          <h2>{`Awal dan Akhir Waktu Sholat ${diTempat} Hari Ini`}</h2>
          <div className="jd-gulir">
            <table className="jd-tabel">
              <thead>
                <tr>
                  <th scope="col">Sholat</th>
                  <th scope="col">Masuk</th>
                  <th scope="col">Berakhir</th>
                </tr>
              </thead>
              <tbody>
                {batas.map(([nama, masuk, akhir]) => (
                  <tr key={nama}>
                    <td>{nama}</td>
                    <td className="utama">{masuk}</td>
                    <td style={{ whiteSpace: "normal" }}>{akhir}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="jd-kecil">
            Sholat fardhu sah dikerjakan selama waktunya belum habis, tetapi yang utama adalah di awal
            waktu. Sholat sunnah tidak dikerjakan saat matahari sedang terbit, tepat di atas kepala, dan
            sedang terbenam.
          </p>
        </section>

        <section id="setahun">
          <h2>{`Pergeseran Waktu Sholat ${k.label} Sepanjang ${kini.y}`}</h2>
          <div className="jd-gulir">
            <table className="jd-tabel">
              <thead>
                <tr>
                  <th scope="col">Sholat</th>
                  <th scope="col">Paling awal</th>
                  <th scope="col">Paling akhir</th>
                </tr>
              </thead>
              <tbody>
                {[SUBUH, TERBIT, DZUHUR, ASHAR, MAGHRIB, ISYA].map((i) => (
                  <tr key={i}>
                    <td>{NAMA_WAKTU[i]}</td>
                    <td>{`${jam(tahun.min[i].v)} (${tglPendek(tahun.min[i].t)})`}</td>
                    <td>{`${jam(tahun.max[i].v)} (${tglPendek(tahun.max[i].t)})`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            {`Jarak Subuh ke Maghrib ${diTempat} paling panjang ${durasi(tahun.panjang.v)} (${tglPendek(tahun.panjang.t)}) dan paling pendek ${durasi(tahun.pendek.v)} (${tglPendek(tahun.pendek.t)}). Indonesia tidak memakai jam musim panas, jadi pergeseran ini murni karena gerak semu matahari.`}
          </p>
        </section>

        <KotaLain
          kota={k}
          dasar={DASAR}
          awalan="Jadwal Sholat"
          labelNilai="waktu Maghrib hari ini"
          nilai={(x) => jam(waktuKota(x, sekarangDi(x.tz))[MAGHRIB])}
        />

        <section id="ramadhan">
          <h2>{`Ramadhan ${RAMADHAN.hijriah} H ${diTempat}`}</h2>
          <p>
            {menujuRamadhan > 0
              ? `Ramadhan ${RAMADHAN.hijriah} H diperkirakan mulai ${tanggalPanjang(RAMADHAN.mulai)}, ${menujuRamadhan} hari lagi. `
              : `Ramadhan ${RAMADHAN.hijriah} H dimulai ${tanggalPanjang(RAMADHAN.mulai)}. `}
            {`Pada hari pertama puasa ${diTempat}, imsak pukul ${jam(wRamadhan[IMSAK])}, Subuh ${jam(wRamadhan[SUBUH])}, dan buka puasa (Maghrib) pukul ${jam(wRamadhan[MAGHRIB])} ${z}.`}
          </p>
          <div className="jd-tautan">
            <Link href={`/jadwal-imsakiyah/${k.slug}/`} prefetch={false}>
              {`Jadwal imsakiyah ${RAMADHAN.masehi} ${k.label}`}
            </Link>
            <Link href={`/jadwal-buka-puasa/${k.slug}/`} prefetch={false}>
              {`Jadwal buka puasa ${RAMADHAN.masehi} ${k.label}`}
            </Link>
          </div>
        </section>

        <Faq judul={`Pertanyaan Umum Jadwal Sholat ${k.label}`} daftar={faq} />

        <section id="tentang">
          <h2>{`Jadwal Sholat Hari Ini ${diTempat}`}</h2>
          <p>
            {`${k.label} adalah ${k.jenis.toLowerCase()} di Provinsi ${k.provinsi.nama} dengan pusat pemerintahan di ${k.ibukota}`}
            {k.luas ? `, luas wilayah ${angka(k.luas)} km²` : ""}
            {k.penduduk ? `, dan penduduk sekitar ${angka(k.penduduk)} jiwa (data Kemendagri)` : ""}
            {`. Seluruh wilayahnya memakai ${z} (UTC+${k.tz}).`}
          </p>
          <p>
            {`Halaman ini memuat delapan waktu harian: Imsak, Subuh, Terbit, Dhuha, Dzuhur, Ashar, Maghrib, dan Isya. Terbit bukan waktu sholat, melainkan batas akhir Subuh. Jam, hitung mundur, dan tanda "Sekarang" di bagian atas berjalan mengikuti jam perangkat Anda, sedangkan tabel dan ringkasan diperbarui setiap hari.`}
          </p>
          <h3>Sholat adalah kewajiban yang ditentukan waktunya</h3>
          <p className="jd-arab" lang="ar" dir="rtl">
            {ayat[0]}
          </p>
          <p>{`"${ayat[2]}" (QS. An-Nisa': 103)`}</p>
          <h3>Doa setelah adzan</h3>
          <p className="jd-arab" lang="ar" dir="rtl">
            اَللّٰهُمَّ رَبَّ هٰذِهِ الدَّعْوَةِ التَّامَّةِ وَالصَّلَاةِ الْقَائِمَةِ آتِ مُحَمَّدًا الْوَسِيْلَةَ وَالْفَضِيْلَةَ
            وَابْعَثْهُ مَقَامًا مَحْمُوْدًا الَّذِيْ وَعَدْتَهُ
          </p>
          <p className="jd-latin">
            Allahumma rabba hadzihid da&apos;watit tammah, wash shalatil qa&apos;imah, ati Muhammadanil
            wasilata wal fadhilah, wab&apos;atshu maqamam mahmudanil ladzi wa&apos;adtah.
          </p>
          <p>
            &quot;Ya Allah, Tuhan pemilik seruan yang sempurna ini dan sholat yang akan didirikan,
            berikanlah kepada Muhammad wasilah dan keutamaan, dan bangkitkanlah beliau di tempat terpuji
            yang telah Engkau janjikan.&quot; (HR. Bukhari)
          </p>
        </section>

        <Remah
          jalur={[
            ["Beranda", "/"],
            ["Jadwal Sholat", DASAR],
            [k.label, url],
          ]}
        />
      </article>
      <BackToTop />
      <LdHalaman url={url} judul={judul} deskripsi={deskripsi} diubah={hariIni} kota={k} />
    </main>
  );
}
