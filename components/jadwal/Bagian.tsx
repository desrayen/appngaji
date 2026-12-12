import Link from "next/link";
import type { ReactNode } from "react";
import JsonLd from "@/components/JsonLd";
import { KOTA, KOTA_BESAR, type Kota, PROVINSI, angka, kotaProvinsi, kotaTerdekat } from "@/lib/kota";
import { SITE_URL } from "@/lib/site";

/** Remah roti di bawah halaman (seperti rujukan), sekaligus data terstruktur BreadcrumbList. */
export function Remah({ jalur }: { jalur: [string, string][] }) {
  return (
    <nav className="jd-remah" aria-label="Remah roti">
      <ol>
        {jalur.map(([label, href], i) => (
          <li key={href}>
            {i === jalur.length - 1 ? (
              <span aria-current="page">{label}</span>
            ) : (
              <Link href={href} prefetch={false}>
                {label}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: jalur.map(([name, href], i) => ({
            "@type": "ListItem",
            position: i + 1,
            name,
            item: `${SITE_URL}${href}`,
          })),
        }}
      />
    </nav>
  );
}

export type Tanya = { q: string; a: string };

/** Pertanyaan umum: terlihat di halaman dan sama persis dengan data terstruktur FAQPage. */
export function Faq({ judul, daftar }: { judul: string; daftar: Tanya[] }) {
  return (
    <section className="jd-faq" id="pertanyaan">
      <h2>{judul}</h2>
      {daftar.map(({ q, a }, i) => (
        <details key={q} open={i === 0}>
          <summary>
            <h3>{q}</h3>
          </summary>
          <p>{a}</p>
        </details>
      ))}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: daftar.map(({ q, a }) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }}
      />
    </section>
  );
}

/** Data terstruktur WebPage dengan tanggal pembaruan dan lokasi yang dibahas. */
export function LdHalaman({
  url,
  judul,
  deskripsi,
  diubah,
  kota,
}: {
  url: string;
  judul: string;
  deskripsi: string;
  diubah: string;
  kota?: Kota;
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: judul,
        description: deskripsi,
        url: `${SITE_URL}${url}`,
        inLanguage: "id",
        dateModified: diubah,
        isPartOf: { "@type": "WebSite", name: "AppNgaji", url: `${SITE_URL}/` },
        ...(kota
          ? {
              about: {
                "@type": "AdministrativeArea",
                name: kota.label,
                containedInPlace: { "@type": "AdministrativeArea", name: kota.provinsi.nama },
                geo: { "@type": "GeoCoordinates", latitude: kota.lat, longitude: kota.lng, elevation: kota.elv },
              },
            }
          : {}),
      }}
    />
  );
}

/** Semua 514 kabupaten/kota, dikelompokkan per provinsi (terlipat, tetapi tetap ada di HTML). */
export function DaftarProvinsi({ dasar }: { dasar: string }) {
  return (
    <>
      {PROVINSI.map((p, i) => {
        const daftar = kotaProvinsi(p.kode);
        return (
          <details key={p.kode} id={p.slug} className="jd-prov" open={i === 0}>
            <summary>{`${p.nama} (${daftar.length})`}</summary>
            <ul className="jd-kota">
              {daftar.map((k) => (
                <li key={k.slug}>
                  <Link href={`${dasar}${k.slug}/`} prefetch={false}>
                    {k.label}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </>
  );
}

/**
 * Tautan ke kota lain: terdekat (dengan satu waktu pembanding), satu provinsi, dan kota besar.
 * Semua tautan tetap di dalam kelompok halaman yang sama (`dasar`).
 */
export function KotaLain({
  kota,
  dasar,
  awalan,
  nilai,
  labelNilai,
}: {
  kota: Kota;
  dasar: string;
  awalan: string;
  nilai: (k: Kota) => string;
  labelNilai: string;
}) {
  const dekat = kotaTerdekat(kota, 8);
  const seprov = kotaProvinsi(kota.provinsi.kode).filter((k) => k !== kota);
  const besar = KOTA_BESAR.filter((k) => k !== kota);
  const tautan = (k: Kota, isi: ReactNode) => (
    <Link href={`${dasar}${k.slug}/`} prefetch={false} title={`${awalan} ${k.label}`}>
      {isi}
    </Link>
  );
  return (
    <section id="kota-lain">
      <h2>{`${awalan} di Sekitar ${kota.label}`}</h2>
      <p className="jd-kecil">{`Delapan kabupaten/kota terdekat dari ${kota.ibukota}, lengkap dengan ${labelNilai} dan jarak antar ibu kotanya.`}</p>
      <ul className="jd-kota">
        {dekat.map(({ kota: k, km }) => (
          <li key={k.slug}>
            {tautan(
              k,
              <>
                {k.label} <span>{`${nilai(k)} ${k.zona} · ${angka(km)} km`}</span>
              </>,
            )}
          </li>
        ))}
      </ul>
      {seprov.length > 0 ? (
        <details>
          <summary>{`Semua kabupaten/kota di ${kota.provinsi.nama} (${seprov.length + 1})`}</summary>
          <ul className="jd-kota">
            {seprov.map((k) => (
              <li key={k.slug}>{tautan(k, k.label)}</li>
            ))}
          </ul>
        </details>
      ) : null}
      <h3>Kota besar di Indonesia</h3>
      <div className="jd-tautan">
        {besar.map((k) => (
          <span key={k.slug}>{tautan(k, k.label.replace(/^Kota /, ""))}</span>
        ))}
        <Link href={dasar} prefetch={false}>{`Semua ${KOTA.length} kabupaten/kota`}</Link>
      </div>
    </section>
  );
}
