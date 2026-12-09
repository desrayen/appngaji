"use client";

import Link from "next/link";
import { JUMLAH_JUZ, SURAT_RINGKAS } from "@/lib/ringkas";

const JUZ = Array.from({ length: JUMLAH_JUZ }, (_, i) => i + 1);

/** Nomor urut tetap mengikuti nomor surat/juz walau ada satu yang disembunyikan. */
const nomor = (n: number, tanpa?: number) =>
  tanpa !== undefined && n === tanpa + 1 ? { counterSet: `step-counter ${n}` } : undefined;

/**
 * Daftar surat dan juz di bagian bawah tiap halaman (sama seperti situs lama).
 * Komponen client supaya datanya ikut bundel JS yang di-cache, bukan diulang di tiap halaman.
 */
export default function Daftar({ tanpaSurat, tanpaJuz }: { tanpaSurat?: number; tanpaJuz?: number }) {
  return (
    <article title="surat">
      <header>
        <h2 className="page-title">Daftar Surat Al-Quran</h2>
      </header>
      <ol className="list-surat">
        {SURAT_RINGKAS.map(([slug, nama, arti, ayat], i) =>
          i + 1 === tanpaSurat ? null : (
            <li key={slug} style={nomor(i + 1, tanpaSurat)}>
              <Link href={`/${slug}/`} title={`Surat ${nama}`} prefetch={false}>
                {nama} <span className="list-surat-arti">{`(${arti})`}</span>{" "}
                <span className="list-surat-ayat">{`${ayat} ayat`}</span>
              </Link>
            </li>
          ),
        )}
      </ol>
      <section id="daftar-juz">
        <h2 className="page-title">Daftar Juz dalam Al-Quran</h2>
        <ol className="list">
          {JUZ.map((n) =>
            n === tanpaJuz ? null : (
              <li key={n} style={nomor(n, tanpaJuz)}>
                <Link href={`/juz-${n}/`} title={`Juz ${n}`} prefetch={false}>
                  {`Juz ke-${n}`}
                </Link>
              </li>
            ),
          )}
        </ol>
      </section>
    </article>
  );
}
