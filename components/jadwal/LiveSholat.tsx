"use client";

import { useEffect, useState } from "react";
import {
  ASHAR,
  DHUHA,
  DZUHUR,
  IMSAK,
  ISYA,
  type Lokasi,
  MAGHRIB,
  NAMA_WAKTU,
  SUBUH,
  TERBIT,
  type Tgl,
  geserHari,
  hijriah,
  iso,
  jam,
  sekarangDi,
  tanggalPanjang,
  waktuSholat,
} from "@/lib/sholat";

export type Kini = Tgl & { menit: number; detik: number };

const FARDHU = [SUBUH, DZUHUR, ASHAR, MAGHRIB, ISYA];
const dua = (n: number) => String(n).padStart(2, "0");

function hitungMundur(detik: number): string {
  const j = Math.floor(detik / 3600);
  const m = Math.floor((detik % 3600) / 60);
  const d = detik % 60;
  return j ? `${j} jam ${dua(m)} menit ${dua(d)} detik` : `${m} menit ${dua(d)} detik`;
}

/**
 * Bagian dinamis halaman jadwal sholat: jam saat ini di kota itu, sholat yang sedang
 * berlangsung, hitung mundur ke sholat berikutnya, dan jadwal hari ini.
 * Render pertama memakai tanggal dari server (`awal`) supaya cocok dengan HTML-nya, lalu
 * berjalan tiap detik dengan jam perangkat. Waktunya dihitung di browser, tanpa API.
 */
export default function LiveSholat({
  lok,
  zona,
  awal,
  hijriahAwal,
}: {
  lok: Lokasi;
  zona: string;
  awal: Kini;
  hijriahAwal: string | null;
}) {
  const [kini, setKini] = useState<Kini>(awal);
  // Sebelum browser mengambil alih, jam dan hitung mundur belum ditampilkan: HTML dari server
  // hanya memuat hal yang tetap sepanjang hari (tanggal dan jadwalnya).
  const [hidup, setHidup] = useState(false);

  useEffect(() => {
    const detak = () => {
      setKini(sekarangDi(lok.tz));
      setHidup(true);
    };
    detak();
    const id = setInterval(detak, 1000);
    return () => clearInterval(id);
  }, [lok.tz]);

  // Sorot baris hari ini di tabel jadwal (HTML dari server bisa berumur beberapa jam).
  const hariIni = iso(kini);
  useEffect(() => {
    document.querySelectorAll<HTMLElement>("tr[data-tgl]").forEach((tr) => {
      tr.classList.toggle("hari-ini", tr.dataset.tgl === hariIni);
    });
  }, [hariIni]);

  const w = waktuSholat(lok, kini.y, kini.m, kini.d);
  const detikKini = kini.menit * 60 + kini.detik;

  // Sholat berikutnya: fardhu pertama yang belum masuk, atau Subuh besok.
  let berikut = FARDHU.find((i) => w[i] * 60 > detikKini) ?? -1;
  let sisa: number;
  let jamBerikut: number;
  if (berikut === -1) {
    const b = geserHari(kini, 1);
    jamBerikut = waktuSholat(lok, b.y, b.m, b.d)[SUBUH];
    sisa = 86400 - detikKini + jamBerikut * 60;
    berikut = SUBUH;
  } else {
    jamBerikut = w[berikut];
    sisa = jamBerikut * 60 - detikKini;
  }

  // Sholat yang waktunya sedang berlangsung. Waktu Subuh habis saat matahari terbit.
  let aktif = -1;
  if (kini.menit < w[SUBUH]) aktif = ISYA;
  else {
    for (const i of FARDHU) if (kini.menit >= w[i]) aktif = i;
    if (aktif === SUBUH && kini.menit >= w[TERBIT]) aktif = -1;
  }
  if (!hidup) {
    aktif = -1;
    berikut = -1;
  }
  const samar = hidup ? undefined : ({ visibility: "hidden" } as const);

  const sama = kini.y === awal.y && kini.m === awal.m && kini.d === awal.d;
  const h = sama ? hijriahAwal : (hijriah(kini)?.teks ?? null);

  return (
    <section className="jd-hero" aria-label="Jadwal sholat hari ini">
      <p className="jd-tanggal">
        <time dateTime={hariIni}>{tanggalPanjang(kini)}</time>
        {h ? ` · ${h}` : ""}
      </p>
      <p className="jd-jam" style={samar} aria-hidden={!hidup}>
        {`${jam(Math.max(0, kini.menit))}:${dua(kini.detik)}`} <small>{zona}</small>
      </p>
      <p className="jd-berikut" style={samar} aria-hidden={!hidup}>
        {`Menuju ${NAMA_WAKTU[Math.max(0, berikut)]} pukul ${jam(jamBerikut)} ${zona}: `}
        <strong>{hitungMundur(sisa)}</strong>
      </p>
      <ol className="jd-kartu">
        {FARDHU.map((i) => (
          <li key={i} className={i === aktif ? "aktif" : i === berikut ? "berikut" : undefined}>
            <b>{NAMA_WAKTU[i]}</b>
            <span>{jam(w[i])}</span>
            <small>{i === aktif ? "Sekarang" : i === berikut ? "Berikutnya" : ""}</small>
          </li>
        ))}
      </ol>
      <p className="jd-lain">
        Imsak <b>{jam(w[IMSAK])}</b> · Terbit <b>{jam(w[TERBIT])}</b> · Dhuha <b>{jam(w[DHUHA])}</b>
      </p>
    </section>
  );
}
