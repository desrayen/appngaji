import type { Metadata } from "next";
import Link from "next/link";
import BackToTop from "@/components/BackToTop";
import { DaftarProvinsi, Faq, KotaLain, LdHalaman, Remah, type Tanya } from "@/components/jadwal/Bagian";
import CariKota from "@/components/jadwal/CariKota";
import LiveRamadhan from "@/components/jadwal/LiveRamadhan";
import { getAyat } from "@/lib/data";
import { KOTA, KOTA_BESAR, type Kota, getKota, waktuKota } from "@/lib/kota";
import { RAMADHAN, akhirRamadhan, hariRamadhan } from "@/lib/ramadhan";
import {
  BULAN,
  BULAN_PENDEK,
  HARI,
  IMSAK,
  ISYA,
  MAGHRIB,
  NAMA_WAKTU,
  SUBUH,
  type Tgl,
  type Waktu,
  durasi,
  hariKe,
  iso,
  jam,
  sekarangDi,
  selisihHari,
  tanggalBiasa,
  tanggalPanjang,
} from "@/lib/sholat";

export type Mode = "imsakiyah" | "buka";

const R = RAMADHAN;
const jakarta = getKota("kota-jakarta-pusat")!;
const DASAR: Record<Mode, string> = { imsakiyah: "/jadwal-imsakiyah/", buka: "/jadwal-buka-puasa/" };
const NAMA: Record<Mode, string> = { imsakiyah: "Jadwal Imsakiyah", buka: "Jadwal Buka Puasa" };
const RENTANG = `${BULAN[R.mulai.m - 1]}-${BULAN[akhirRamadhan.m - 1]} ${R.masehi}`;
const tglPendek = (t: Tgl) => `${HARI[hariKe(t)].slice(0, 3)}, ${t.d} ${BULAN_PENDEK[t.m - 1]}`;

type Baris = { n: number; t: Tgl; w: Waktu };
const barisRamadhan = (k: Kota): Baris[] =>
  Array.from({ length: R.hari }, (_, i) => {
    const t = hariRamadhan(i + 1);
    return { n: i + 1, t, w: waktuKota(k, t) };
  });

function teks(mode: Mode, k?: Kota) {
  const kota = k ?? jakarta;
  const kini = sekarangDi(kota.tz);
  const w1 = waktuKota(kota, R.mulai);
  const di = k ? ` ${k.label}` : "";
  const cakupan = k ? "" : ` untuk ${KOTA.length} Kota dan Kabupaten`;
  const judul = `${NAMA[mode]} Ramadhan ${R.masehi}${di} (${R.hijriah} H)${cakupan}, ${RENTANG}`;
  const baru = `Diperbarui ${BULAN[kini.m - 1]} ${kini.y}.`;
  const tempat = k ? `di ${k.label}, ${k.provinsi.nama}` : `di ${KOTA.length} kabupaten/kota Indonesia`;
  const contoh = k ? "" : " (Jakarta)";
  const deskripsi =
    mode === "imsakiyah"
      ? `Jadwal imsakiyah Ramadhan ${R.hijriah} H ${tempat}, ${tanggalBiasa(R.mulai)} sampai ${tanggalBiasa(akhirRamadhan)}. Hari pertama${contoh}: imsak ${jam(w1[IMSAK])}, Subuh ${jam(w1[SUBUH])}, Maghrib ${jam(w1[MAGHRIB])} ${kota.zona}. Tabel ${R.hari} hari lengkap. ${baru}`
      : `Jadwal buka puasa Ramadhan ${R.hijriah} H ${tempat}, ${tanggalBiasa(R.mulai)} sampai ${tanggalBiasa(akhirRamadhan)}. Hari pertama${contoh} berbuka pukul ${jam(w1[MAGHRIB])} ${kota.zona}. Waktu Maghrib, Isya, dan lama puasa ${R.hari} hari. ${baru}`;
  return { kota, kini, w1, judul, deskripsi };
}

export function metaRamadhan(mode: Mode, k?: Kota): Metadata {
  const { judul, deskripsi } = teks(mode, k);
  const url = `${DASAR[mode]}${k ? `${k.slug}/` : ""}`;
  return {
    title: judul,
    description: deskripsi,
    alternates: { canonical: url },
    openGraph: { title: judul, description: deskripsi, type: "website", url, locale: "id_ID" },
    twitter: { card: "summary", title: judul, description: deskripsi },
  };
}

function TanggalPenting() {
  const daftar: [string, string][] = [
    [tanggalPanjang(R.tarawihPertama), "Malam 1 Ramadhan, sholat Tarawih pertama"],
    [tanggalPanjang(R.mulai), `1 Ramadhan ${R.hijriah} H, hari pertama puasa`],
    [tanggalPanjang(R.nuzululQuran), "17 Ramadhan, peringatan Nuzulul Qur'an"],
    [tanggalPanjang(R.sepuluhAkhir), "21 Ramadhan, awal sepuluh hari terakhir dan i'tikaf"],
    [tanggalPanjang(R.idulFitriKhgt), `1 Syawal ${R.hijriah} H menurut Muhammadiyah (Ramadhan 29 hari)`],
    [tanggalPanjang(R.idulFitriKemenag), `1 Syawal ${R.hijriah} H menurut kalender Kementerian Agama (Ramadhan 30 hari)`],
  ];
  return (
    <section id="tanggal-penting">
      <h2>{`Tanggal Penting Ramadhan ${R.hijriah} H`}</h2>
      <div className="jd-gulir">
        <table className="jd-tabel">
          <thead>
            <tr>
              <th scope="col">Tanggal</th>
              <th scope="col">Peristiwa</th>
            </tr>
          </thead>
          <tbody>
            {daftar.map(([t, p]) => (
              <tr key={p}>
                <td>{t}</td>
                <td style={{ whiteSpace: "normal", textAlign: "left" }}>{p}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        {`Awal Ramadhan ${R.hijriah} H pada ${tanggalPanjang(R.mulai)} sama menurut Kalender Hijriah Indonesia terbitan Kementerian Agama, Kalender Hijriah Global Tunggal (KHGT) Muhammadiyah, dan perhitungan BRIN. Idul Fitri berbeda sehari: ${tanggalBiasa(R.idulFitriKhgt)} menurut KHGT dan ${tanggalBiasa(R.idulFitriKemenag)} menurut kalender Kementerian Agama. Ketetapan resmi pemerintah menunggu sidang isbat menjelang Ramadhan dan Syawal.`}
      </p>
    </section>
  );
}

function IsiImsakiyah({ k, baris }: { k?: Kota; baris: Baris[] }) {
  const ayat = getAyat(2)[182];
  return (
    <>
      <TanggalPenting />
      <section id="imsak">
        <h2>Apa Itu Imsak dan Kapan Batas Sahur</h2>
        <p>
          Imsak adalah tanda berhenti makan dan minum yang dipasang 10 menit sebelum Subuh sebagai
          bentuk kehati-hatian. Batas sahur yang sebenarnya adalah terbit fajar, yaitu saat masuk
          waktu Subuh (QS. Al-Baqarah: 187). Jadi puasa tetap sah bila masih makan setelah imsak
          selama belum masuk Subuh, tetapi berhenti saat imsak lebih aman.
          {k
            ? ` Selama Ramadhan ${R.masehi}, imsak di ${k.label} berada di antara pukul ${jam(Math.min(...baris.map((b) => b.w[IMSAK])))} dan ${jam(Math.max(...baris.map((b) => b.w[IMSAK])))} ${k.zona}.`
            : ""}
        </p>
        <h3>Niat puasa Ramadhan</h3>
        <p className="jd-arab" lang="ar" dir="rtl">
          نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ شَهْرِ رَمَضَانَ هٰذِهِ السَّنَةِ لِلّٰهِ تَعَالَى
        </p>
        <p className="jd-latin">
          Nawaitu shauma ghadin &apos;an ada&apos;i fardhi syahri Ramadhana hadzihis sanati lillahi
          ta&apos;ala.
        </p>
        <p>
          &quot;Aku berniat puasa esok hari untuk menunaikan fardhu bulan Ramadhan tahun ini karena Allah
          Ta&apos;ala.&quot; Niat dilakukan di malam hari, sejak Maghrib sampai sebelum Subuh.
        </p>
        <h3>Perintah berpuasa</h3>
        <p className="jd-arab" lang="ar" dir="rtl">
          {ayat[0]}
        </p>
        <p>{`"${ayat[2].replace(/,$/, "")}." (QS. Al-Baqarah: 183)`}</p>
      </section>
    </>
  );
}

function IsiBuka({ k, baris }: { k?: Kota; baris: Baris[] }) {
  const lama = baris.map((b) => b.w[MAGHRIB] - b.w[SUBUH]);
  return (
    <section id="doa-buka">
      <h2>Doa Buka Puasa dan Adab Berbuka</h2>
      {k ? (
        <p>
          {`Selama Ramadhan ${R.masehi}, puasa di ${k.label} berlangsung ${durasi(Math.min(...lama))} sampai ${durasi(Math.max(...lama))} per hari, dihitung dari Subuh sampai Maghrib. Waktu berbuka adalah saat masuk Maghrib, yaitu ketika seluruh piringan matahari sudah terbenam.`}
        </p>
      ) : (
        <p>
          Waktu berbuka adalah saat masuk Maghrib, yaitu ketika seluruh piringan matahari sudah terbenam.
          Karena matahari terbenam lebih dulu di timur, daerah di timur tiap zona waktu berbuka lebih
          awal daripada daerah di baratnya.
        </p>
      )}
      <h3>Doa buka puasa</h3>
      <p className="jd-arab" lang="ar" dir="rtl">
        ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوْقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللّٰهُ
      </p>
      <p className="jd-latin">Dzahabazh zhama&apos;u wabtallatil &apos;uruqu wa tsabatal ajru insya Allah.</p>
      <p>
        &quot;Telah hilang rasa haus, telah basah urat-urat, dan telah tetap pahala, insya Allah.&quot; (HR.
        Abu Dawud)
      </p>
      <p className="jd-arab" lang="ar" dir="rtl">
        اَللّٰهُمَّ لَكَ صُمْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ
      </p>
      <p className="jd-latin">Allahumma laka shumtu wa &apos;ala rizqika afthartu.</p>
      <p>
        &quot;Ya Allah, untuk-Mu aku berpuasa dan dengan rezeki-Mu aku berbuka.&quot; (HR. Abu Dawud)
      </p>
      <h3>Adab berbuka</h3>
      <ul style={{ listStyle: "disc", paddingLeft: "1.2em" }}>
        <li style={{ listStyle: "disc" }}>Menyegerakan berbuka begitu waktu Maghrib masuk.</li>
        <li style={{ listStyle: "disc" }}>Berbuka dengan kurma, atau air putih bila tidak ada kurma.</li>
        <li style={{ listStyle: "disc" }}>Memperbanyak doa menjelang dan saat berbuka.</li>
        <li style={{ listStyle: "disc" }}>Tidak berlebihan saat makan supaya ringan sholat Maghrib, Isya, dan Tarawih.</li>
      </ul>
    </section>
  );
}

export default function HalamanRamadhan({ mode, k }: { mode: Mode; k?: Kota }) {
  const { kota, kini, w1, judul, deskripsi } = teks(mode, k);
  const dasar = DASAR[mode];
  const url = `${dasar}${k ? `${k.slug}/` : ""}`;
  const baris = barisRamadhan(kota);
  const hariIni = iso(kini);
  const menuju = selisihHari(kini, R.mulai);
  const z = kota.zona;
  const di = k ? `di ${k.label}` : "di Jakarta";
  const imsakiyah = mode === "imsakiyah";
  const awalMaghrib = Math.min(...baris.map((b) => b.w[MAGHRIB]));
  const akhirMaghrib = Math.max(...baris.map((b) => b.w[MAGHRIB]));
  const lama = baris.map((b) => b.w[MAGHRIB] - b.w[SUBUH]);
  const terakhir = baris[baris.length - 1];
  const lain: Mode = imsakiyah ? "buka" : "imsakiyah";

  const umum: Tanya[] = [
    {
      q: `Kapan puasa Ramadhan ${R.masehi} dimulai?`,
      a: `1 Ramadhan ${R.hijriah} H diperkirakan jatuh pada ${tanggalPanjang(R.mulai)}, dengan sholat Tarawih pertama pada malam ${tanggalPanjang(R.tarawihPertama)}. Tanggal ini sama menurut kalender Kementerian Agama dan Muhammadiyah, tetapi ketetapan resmi pemerintah menunggu sidang isbat.`,
    },
    {
      q: `Berapa hari puasa Ramadhan ${R.masehi} dan kapan Idul Fitri?`,
      a: `Menurut Kalender Hijriah Global Tunggal Muhammadiyah, Ramadhan ${R.hijriah} H berlangsung 29 hari dan Idul Fitri jatuh pada ${tanggalPanjang(R.idulFitriKhgt)}. Menurut kalender Kementerian Agama, Ramadhan berlangsung 30 hari dan Idul Fitri jatuh pada ${tanggalPanjang(R.idulFitriKemenag)}. Tabel di halaman ini memuat 30 hari supaya kedua kemungkinan tercakup.`,
    },
  ];
  const resmi: Tanya = {
    q: "Apakah jadwal ini jadwal resmi Kementerian Agama?",
    a: "Bukan. Jadwal ini dihitung AppNgaji dengan kriteria Kementerian Agama RI (Subuh 20 derajat, Isya 18 derajat, imsak 10 menit sebelum Subuh, ihtiyat 2 menit), sehingga hasilnya bisa selisih 1 sampai 3 menit dari jadwal resmi, terutama pada waktu Maghrib. Untuk sahur dan berbuka, ikuti adzan masjid setempat atau jadwal resmi Kementerian Agama di daerah Anda.",
  };
  const faq: Tanya[] = imsakiyah
    ? [
        {
          q: `Jam berapa imsak ${di} pada hari pertama puasa ${R.masehi}?`,
          a: `Pada ${tanggalPanjang(R.mulai)}, imsak ${di} pukul ${jam(w1[IMSAK])} ${z} dan Subuh pukul ${jam(w1[SUBUH])} ${z}. Buka puasa hari itu pukul ${jam(w1[MAGHRIB])} ${z}. Pada hari terakhir, ${tanggalPanjang(terakhir.t)}, imsak pukul ${jam(terakhir.w[IMSAK])} ${z}.`,
        },
        umum[0],
        {
          q: "Apa beda imsak dan Subuh? Masih boleh makan setelah imsak?",
          a: "Imsak adalah waktu kehati-hatian 10 menit sebelum Subuh. Batas akhir sahur yang sebenarnya adalah terbit fajar, yaitu saat masuk waktu Subuh. Makan setelah imsak tetapi sebelum Subuh tidak membatalkan puasa, namun berhenti saat imsak lebih aman.",
        },
        umum[1],
        resmi,
      ]
    : [
        {
          q: `Jam berapa buka puasa ${di} pada hari pertama Ramadhan ${R.masehi}?`,
          a: `Pada ${tanggalPanjang(R.mulai)}, buka puasa ${di} pukul ${jam(w1[MAGHRIB])} ${z}, bersamaan dengan adzan Maghrib. Isya dan Tarawih mulai pukul ${jam(w1[ISYA])} ${z}.`,
        },
        {
          q: `Jam berapa buka puasa paling awal dan paling akhir ${di}?`,
          a: `Selama Ramadhan ${R.masehi}, waktu berbuka ${di} paling awal pukul ${jam(awalMaghrib)} ${z} dan paling akhir pukul ${jam(akhirMaghrib)} ${z}. Dari hari ke hari pergeserannya tidak lebih dari satu menit.`,
        },
        {
          q: `Berapa lama puasa ${di} dalam sehari?`,
          a: `Dari Subuh sampai Maghrib, puasa ${di} berlangsung antara ${durasi(Math.min(...lama))} dan ${durasi(Math.max(...lama))} per hari selama Ramadhan ${R.masehi}.`,
        },
        {
          q: "Apakah waktu buka puasa sama dengan waktu Maghrib?",
          a: "Ya. Puasa berakhir saat matahari terbenam, yaitu ketika masuk waktu Maghrib. Disunnahkan segera berbuka begitu adzan Maghrib terdengar, lalu sholat Maghrib.",
        },
        umum[0],
        resmi,
      ];

  return (
    <main className="wrap jd">
      <article>
        <header>
          <h1>
            {`${NAMA[mode]} Ramadhan ${R.masehi}${k ? ` ${k.label}` : " Seluruh Indonesia"}`}
            <span>{`${k ? `${k.provinsi.nama} · ` : `${KOTA.length} kabupaten/kota · `}${R.hijriah} H · ${RENTANG}`}</span>
          </h1>
          <CariKota dasar={dasar} />
        </header>

        <LiveRamadhan lok={{ lat: kota.lat, lng: kota.lng, elv: kota.elv, tz: kota.tz }} zona={z} awal={{ y: kini.y, m: kini.m, d: kini.d, menit: 0, detik: 0 }} mode={mode} />
        {k ? (
          <p className="jd-kecil jd-tengah">{`Kriteria Kementerian Agama RI · titik hitung ${k.ibukota} · waktu dalam ${z} (UTC+${k.tz})`}</p>
        ) : (
          <p className="jd-kecil jd-tengah">
            Waktu di atas untuk{" "}
            <Link href={`${dasar}${jakarta.slug}/`} prefetch={false}>
              Jakarta (Kota Jakarta Pusat)
            </Link>
            . Ketik nama daerah atau tekan &quot;Lokasi saya&quot; untuk jadwal di tempat Anda.
          </p>
        )}

        <section id="ringkasan">
          <h2>{imsakiyah ? `Imsakiyah Ramadhan ${R.hijriah} H ${k ? k.label : "di Indonesia"}` : `Waktu Buka Puasa Ramadhan ${R.hijriah} H ${k ? k.label : "di Indonesia"}`}</h2>
          <p>
            {menuju > 0
              ? `Ramadhan ${R.hijriah} H diperkirakan berlangsung dari ${tanggalPanjang(R.mulai)} sampai ${tanggalPanjang(akhirRamadhan)}, ${menuju} hari lagi dari hari ini (${tanggalBiasa(kini)}). `
              : `Ramadhan ${R.hijriah} H berlangsung dari ${tanggalPanjang(R.mulai)} sampai ${tanggalPanjang(akhirRamadhan)}. `}
            {imsakiyah
              ? `Pada hari pertama puasa ${di}, imsak pukul ${jam(w1[IMSAK])}, Subuh ${jam(w1[SUBUH])}, dan Maghrib ${jam(w1[MAGHRIB])} ${z}.`
              : `Pada hari pertama puasa ${di}, waktu berbuka (Maghrib) pukul ${jam(w1[MAGHRIB])} ${z}. Sepanjang bulan, waktu berbuka bergeser antara pukul ${jam(awalMaghrib)} dan ${jam(akhirMaghrib)} ${z}.`}
          </p>
        </section>

        {k ? (
          <section id="jadwal">
            <h2>{imsakiyah ? `Tabel Imsakiyah ${k.label}, ${RENTANG}` : `Tabel Buka Puasa ${k.label}, ${RENTANG}`}</h2>
            <div className="jd-gulir">
              <table className={imsakiyah ? "jd-tabel rapat" : "jd-tabel"}>
                <caption>{`Hari ke-30 berlaku bila Ramadhan digenapkan 30 hari. Waktu dalam ${z}.`}</caption>
                <thead>
                  {imsakiyah ? (
                    <tr>
                      <th scope="col">Ke</th>
                      <th scope="col">Tanggal</th>
                      {NAMA_WAKTU.map((n) => (
                        <th key={n} scope="col">
                          {n}
                        </th>
                      ))}
                    </tr>
                  ) : (
                    <tr>
                      <th scope="col">Ke</th>
                      <th scope="col">Tanggal</th>
                      <th scope="col">Subuh</th>
                      <th scope="col">Buka puasa</th>
                      <th scope="col">Isya</th>
                      <th scope="col">Lama puasa</th>
                    </tr>
                  )}
                </thead>
                <tbody>
                  {baris.map(({ n, t, w }) => (
                    <tr
                      key={n}
                      data-tgl={iso(t)}
                      className={[iso(t) === hariIni ? "hari-ini" : "", hariKe(t) === 5 ? "jumat" : ""].join(" ").trim() || undefined}
                    >
                      <td>{n}</td>
                      <td style={{ textAlign: "left" }}>{imsakiyah ? `${HARI[hariKe(t)].slice(0, 3)} ${t.d}/${t.m}` : tglPendek(t)}</td>
                      {imsakiyah ? (
                        w.map((x, i) => (
                          <td key={i} className={i === IMSAK ? "utama" : undefined}>
                            {jam(x)}
                          </td>
                        ))
                      ) : (
                        <>
                          <td>{jam(w[SUBUH])}</td>
                          <td className="utama">{jam(w[MAGHRIB])}</td>
                          <td>{jam(w[ISYA])}</td>
                          <td>{durasi(w[MAGHRIB] - w[SUBUH]).replace(" jam ", "j ").replace(" menit", "m")}</td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <section id="kota-besar">
            <h2>{`${NAMA[mode]} Hari Pertama di Kota Besar, ${tanggalBiasa(R.mulai)}`}</h2>
            <div className="jd-gulir">
              <table className="jd-tabel">
                <caption>Waktu setempat tiap kota (WIB, WITA, atau WIT).</caption>
                <thead>
                  <tr>
                    <th scope="col">Kota</th>
                    <th scope="col">Imsak</th>
                    <th scope="col">Subuh</th>
                    <th scope="col">Buka puasa</th>
                    <th scope="col">Isya</th>
                    <th scope="col">Zona</th>
                  </tr>
                </thead>
                <tbody>
                  {KOTA_BESAR.map((x) => {
                    const w = waktuKota(x, R.mulai);
                    return (
                      <tr key={x.slug}>
                        <td>
                          <Link href={`${dasar}${x.slug}/`} prefetch={false} title={`${NAMA[mode]} ${x.label}`}>
                            {x.nama}
                          </Link>
                        </td>
                        <td className={imsakiyah ? "utama" : undefined}>{jam(w[IMSAK])}</td>
                        <td>{jam(w[SUBUH])}</td>
                        <td className={imsakiyah ? undefined : "utama"}>{jam(w[MAGHRIB])}</td>
                        <td>{jam(w[ISYA])}</td>
                        <td>{x.zona}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {imsakiyah ? <IsiImsakiyah k={k} baris={baris} /> : <IsiBuka k={k} baris={baris} />}

        {k ? (
          <>
            <KotaLain
              kota={k}
              dasar={dasar}
              awalan={NAMA[mode]}
              labelNilai={imsakiyah ? "waktu imsak hari pertama" : "waktu berbuka hari pertama"}
              nilai={(x) => jam(waktuKota(x, R.mulai)[imsakiyah ? IMSAK : MAGHRIB])}
            />
            <section id="terkait">
              <h2>{`Jadwal Lain untuk ${k.label}`}</h2>
              <div className="jd-tautan">
                <Link href={`${DASAR[lain]}${k.slug}/`} prefetch={false}>
                  {`${NAMA[lain]} ${R.masehi} ${k.label}`}
                </Link>
                <Link href={`/jadwal-sholat/${k.slug}/`} prefetch={false}>
                  {`Jadwal sholat ${k.label} hari ini`}
                </Link>
              </div>
            </section>
          </>
        ) : (
          <section id="daftar-kota">
            <h2>{`${NAMA[mode]} ${KOTA.length} Kabupaten dan Kota per Provinsi`}</h2>
            <p>
              {imsakiyah
                ? `Pilih daerah untuk melihat tabel imsakiyah ${R.hari} hari, dari imsak sampai Isya.`
                : `Pilih daerah untuk melihat waktu berbuka ${R.hari} hari beserta lama puasanya.`}
            </p>
            <DaftarProvinsi dasar={dasar} />
            <div className="jd-tautan">
              <Link href={DASAR[lain]} prefetch={false}>{`${NAMA[lain]} Ramadhan ${R.masehi}`}</Link>
              <Link href="/jadwal-sholat/" prefetch={false}>
                Jadwal sholat hari ini
              </Link>
            </div>
          </section>
        )}

        <Faq judul={`Pertanyaan Umum ${NAMA[mode]} ${R.masehi}${k ? ` ${k.label}` : ""}`} daftar={faq} />

        <Remah
          jalur={
            k
              ? [
                  ["Beranda", "/"],
                  [NAMA[mode], dasar],
                  [k.label, url],
                ]
              : [
                  ["Beranda", "/"],
                  [NAMA[mode], dasar],
                ]
          }
        />
      </article>
      <BackToTop />
      <LdHalaman url={url} judul={judul} deskripsi={deskripsi} diubah={hariIni} kota={k} />
    </main>
  );
}
