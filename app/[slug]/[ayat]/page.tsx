import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BackToTop from "@/components/BackToTop";
import Daftar from "@/components/Daftar";
import JsonLd from "@/components/JsonLd";
import MenuAyat from "@/components/MenuAyat";
import {
  BISMILLAH,
  SURAT,
  ayatPath,
  getAyat,
  getSurat,
  getTafsir,
  juzPath,
  parseAyat,
  ringkas,
  suratPath,
} from "@/lib/data";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return SURAT.flatMap((s) =>
    Array.from({ length: s.ayat }, (_, i) => ({ slug: s.slug, ayat: `ayat-${i + 1}` })),
  );
}

type Props = { params: Promise<{ slug: string; ayat: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, ayat } = await params;
  const surat = getSurat(slug);
  const n = surat ? parseAyat(ayat, surat) : null;
  if (!surat || !n) return {};
  const title = `Surat ${surat.nama} ayat ${n}`;
  const description = ringkas(`${title}: ${getAyat(surat.no)[n - 1][2]}`);
  const url = ayatPath(surat, n);
  return {
    title,
    description,
    keywords: slug,
    alternates: { canonical: url },
    openGraph: { title, description, type: "website", url },
    twitter: { card: "summary", title, description },
  };
}

export default async function Page({ params }: Props) {
  const { slug, ayat } = await params;
  const surat = getSurat(slug);
  const n = surat ? parseAyat(ayat, surat) : null;
  if (!surat || !n) notFound();
  const [ar, latin, arti, juz] = getAyat(surat.no)[n - 1];
  const tafsir = getTafsir(surat.no)[n - 1];
  const judul = `Surat ${surat.nama} ayat ${n}`;
  return (
    <main className="content wrap">
      <article className="surat" title="surat">
        <header>
          <h1 className="page-title">{judul}</h1>
          {surat.bismillah ? (
            <p className="bismillah" lang="ar" dir="rtl">
              {BISMILLAH}
            </p>
          ) : null}
        </header>
        <ol style={{ counterReset: `step-counter ${n - 1}`, paddingBottom: 0 }}>
          <li>
            <MenuAyat s={surat.no} a={n} />
            <span className="ayat" lang="ar" title={judul}>
              {ar}
            </span>
            <span className="bacaan">{latin}</span>
            <span className="arti">{arti}</span>
            <span className="relatedlink">
              <Link href={juzPath(juz)} title={`Juz ke-${juz}`} prefetch={false}>
                {`Juz ke-${juz}`}
              </Link>{" "}
              |{" "}
              <Link href={suratPath(surat)} title={`Surat ${surat.nama}`} prefetch={false}>
                {`Surat ${surat.nama}`}
              </Link>
            </span>
          </li>
        </ol>
        <p className="tafsir">{tafsir}</p>
        <nav className="ayat-nav" aria-label="Ayat lain">
          <span>
            {n > 1 ? (
              <Link href={ayatPath(surat, n - 1)} prefetch={false}>
                {`← Ayat ${n - 1}`}
              </Link>
            ) : null}
          </span>
          <span>
            {n < surat.ayat ? (
              <Link href={ayatPath(surat, n + 1)} prefetch={false}>
                {`Ayat ${n + 1} →`}
              </Link>
            ) : null}
          </span>
        </nav>
      </article>
      <Daftar tanpaSurat={surat.no} />
      <BackToTop />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: `Surat ${surat.nama}`, item: `${SITE_URL}${suratPath(surat)}` },
            { "@type": "ListItem", position: 3, name: `Ayat ${n}`, item: `${SITE_URL}${ayatPath(surat, n)}` },
          ],
        }}
      />
    </main>
  );
}
