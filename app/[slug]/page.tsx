import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BackToTop from "@/components/BackToTop";
import Daftar from "@/components/Daftar";
import JsonLd from "@/components/JsonLd";
import MenuAyat from "@/components/MenuAyat";
import {
  BISMILLAH,
  JUMLAH_JUZ,
  JUZ,
  SURAT,
  ayatPath,
  getAyat,
  getSurat,
  getSuratByNo,
  juzPath,
  parseJuz,
  suratPath,
  type Surat,
} from "@/lib/data";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...SURAT.map((s) => ({ slug: s.slug })),
    ...Array.from({ length: JUMLAH_JUZ }, (_, i) => ({ slug: `juz-${i + 1}` })),
  ];
}

// Judul dan deskripsi mengikuti pola situs lama, termasuk nama surat huruf kecil.
const judulSurat = (s: Surat) => `Surat ${s.slug}, ${s.ayat} Ayat, Arab Serta Latin Terjemahan Indonesia`;
const deskripsiSurat = (s: Surat) =>
  `Yuk bentengi iman dengan membaca Alquran surat ${s.slug} yang terdiri dari ${s.ayat} ayat hanya di Appngaji.com`;
const judulJuz = (n: number) => `Juz ${n} Al-Qur'an Latin & Terjemahannya Lengkap, Yuk Ngaji?`;

function deskripsiJuz(n: number) {
  const bagian = JUZ[n - 1];
  const awal = bagian[0];
  const akhir = bagian[bagian.length - 1];
  return `Baca Juz ${n} Al-Qur'an lengkap dengan tulisan Arab, latin, dan terjemahan Indonesia, dari Surat ${getSuratByNo(awal[0]).nama} ayat ${awal[1]} sampai Surat ${getSuratByNo(akhir[0]).nama} ayat ${akhir[2]}.`;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const juz = parseJuz(slug);
  const surat = getSurat(slug);
  if (!juz && !surat) return {};
  const title = juz ? judulJuz(juz) : judulSurat(surat!);
  const description = juz ? deskripsiJuz(juz) : deskripsiSurat(surat!);
  const url = `/${slug}/`;
  return {
    title,
    description,
    keywords: juz ? `Juz ${juz}` : slug,
    alternates: { canonical: url },
    openGraph: { title, description, type: "website", url },
    twitter: { card: "summary", title, description },
  };
}

function Remah({ nama, url }: { nama: string; url: string }) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: nama, item: `${SITE_URL}${url}` },
        ],
      }}
    />
  );
}

function HalamanSurat({ surat }: { surat: Surat }) {
  const ayat = getAyat(surat.no);
  const judul = judulSurat(surat);
  return (
    <main className="content wrap">
      <article className="surat" title="surat">
        <header>
          <h1 className="page-title">{judul}</h1>
          <p className="surat-arab" lang="ar" dir="rtl">
            {surat.arab}
          </p>
          <p className="surat-arti">{surat.arti}</p>
          <p className="surat-deskripsi">
            {`Surat ${surat.jenis} terdiri dari ${surat.ayat} Ayat`}
          </p>
        </header>
        {surat.bismillah ? (
          <p className="bismillah" lang="ar" dir="rtl">
            {BISMILLAH}
          </p>
        ) : null}
        <ol>
          {ayat.map(([ar, latin, arti, juz], i) => (
            <li key={i} id={`ayat-${i + 1}`}>
              <MenuAyat s={surat.no} a={i + 1} />
              <span className="ayat" lang="ar" title={`Surat ${surat.nama} ayat ${i + 1}`}>
                {ar}
              </span>
              <span className="bacaan">{latin}</span>
              <span className="arti">{arti}</span>
              <span className="relatedlink">
                <Link href={juzPath(juz)} title={`Juz ke-${juz}`} prefetch={false}>
                  {`Juz ke-${juz}`}
                </Link>{" "}
                |{" "}
                <Link href={ayatPath(surat, i + 1)} title={`Tafsir Ayat ke-${i + 1}`} prefetch={false}>
                  {`Tafsir ayat ke-${i + 1}`}
                </Link>
              </span>
            </li>
          ))}
        </ol>
        <p className="placeholder">
          {`${surat.nama} adalah surat yang memiliki arti ${surat.arti} yang mana ${surat.deskripsi}`}
        </p>
      </article>
      <Daftar tanpaSurat={surat.no} />
      <BackToTop />
      <Remah nama={`Surat ${surat.nama}`} url={suratPath(surat)} />
    </main>
  );
}

function HalamanJuz({ juz }: { juz: number }) {
  const judul = judulJuz(juz);
  return (
    <main className="content wrap">
      <article className="surat" title="surat">
        <header>
          <h1 className="page-title">{judul}</h1>
        </header>
        {JUZ[juz - 1].map(([no, dari, sampai]) => {
          const surat = getSuratByNo(no);
          const ayat = getAyat(no).slice(dari - 1, sampai);
          return (
            <section className="juz-bagian" key={no}>
              <header>
                <h2 className="page-title-ayat">{`Surat ${surat.nama}`}</h2>
                {dari === 1 && surat.bismillah ? (
                  <p className="bismillah" lang="ar" dir="rtl">
                    {BISMILLAH}
                  </p>
                ) : null}
              </header>
              <ol style={{ counterReset: `step-counter ${dari - 1}` }}>
                {ayat.map(([ar, latin, arti], i) => {
                  const n = dari + i;
                  return (
                    <li key={n}>
                      <MenuAyat s={surat.no} a={n} />
                      <span className="ayat" lang="ar" title={`Surat ${surat.nama} ayat ${n}`}>
                        {ar}
                      </span>
                      <span className="bacaan">{latin}</span>
                      <span className="arti">{arti}</span>
                      <span className="relatedlink">
                        <Link href={suratPath(surat)} title={`Surat ${surat.nama}`} prefetch={false}>
                          {`Surat ${surat.nama}`}
                        </Link>{" "}
                        |{" "}
                        <Link href={ayatPath(surat, n)} title={`Tafsir Ayat ke-${n}`} prefetch={false}>
                          {`Tafsir ayat ke-${n}`}
                        </Link>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
        <p className="placeholder">{`Juz ke-${juz}`}</p>
      </article>
      <Daftar tanpaJuz={juz} />
      <BackToTop />
      <Remah nama={`Juz ${juz}`} url={juzPath(juz)} />
    </main>
  );
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const juz = parseJuz(slug);
  if (juz) return <HalamanJuz juz={juz} />;
  const surat = getSurat(slug);
  if (!surat) notFound();
  return <HalamanSurat surat={surat} />;
}
