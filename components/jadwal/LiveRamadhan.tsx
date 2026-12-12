"use client";

import { type ReactNode, useEffect, useState } from "react";
import type { Kini } from "@/components/jadwal/LiveSholat";
import { RAMADHAN, akhirRamadhan } from "@/lib/ramadhan";
import {
  IMSAK,
  ISYA,
  type Lokasi,
  MAGHRIB,
  SUBUH,
  geserHari,
  iso,
  jam,
  sekarangDi,
  selisihHari,
  tanggalPanjang,
  waktuSholat,
} from "@/lib/sholat";

const dua = (n: number) => String(n).padStart(2, "0");
function hitungMundur(detik: number): string {
  const j = Math.floor(detik / 3600);
  const m = Math.floor((detik % 3600) / 60);
  return `${j} jam ${dua(m)} menit ${dua(detik % 60)} detik`;
}

/**
 * Bagian dinamis halaman imsakiyah dan buka puasa: hitung mundur ke 1 Ramadhan, lalu selama
 * Ramadhan hitung mundur ke imsak atau buka puasa hari itu. Dihitung di browser, tanpa API.
 */
export default function LiveRamadhan({
  lok,
  zona,
  awal,
  mode,
}: {
  lok: Lokasi;
  zona: string;
  awal: Kini;
  mode: "imsakiyah" | "buka";
}) {
  const [kini, setKini] = useState<Kini>(awal);
  // Jam dan hitung mundur per detik baru muncul setelah browser mengambil alih; HTML dari
  // server hanya memuat hal yang tetap sepanjang hari.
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

  const hariIni = iso(kini);
  useEffect(() => {
    document.querySelectorAll<HTMLElement>("tr[data-tgl]").forEach((tr) => {
      tr.classList.toggle("hari-ini", tr.dataset.tgl === hariIni);
    });
  }, [hariIni]);

  const menuju = selisihHari(kini, RAMADHAN.mulai);
  const ke = 1 - menuju; // hari ke berapa Ramadhan hari ini
  const detikKini = kini.menit * 60 + kini.detik;
  const waktu = (t: { y: number; m: number; d: number }) => waktuSholat(lok, t.y, t.m, t.d);

  const samar = hidup ? undefined : ({ visibility: "hidden" } as const);
  let isi: ReactNode;
  if (menuju > 0) {
    const w = waktu(RAMADHAN.mulai);
    isi = (
      <>
        <p className="jd-tanggal">{hidup ? `${tanggalPanjang(kini)} · pukul ${jam(kini.menit)} ${zona}` : tanggalPanjang(kini)}</p>
        <p className="jd-angka">{`${menuju} hari lagi`}</p>
        <p>
          {`menuju 1 Ramadhan ${RAMADHAN.hijriah} H, ${tanggalPanjang(RAMADHAN.mulai)}`}
          {menuju === 1 ? ". Sholat Tarawih pertama malam ini." : ""}
        </p>
        <p className="jd-lain">
          {mode === "imsakiyah" ? (
            <>
              Hari pertama puasa: Imsak <b>{jam(w[IMSAK])}</b> · Subuh <b>{jam(w[SUBUH])}</b> · Maghrib{" "}
              <b>{jam(w[MAGHRIB])}</b> {zona}
            </>
          ) : (
            <>
              Buka puasa hari pertama: Maghrib <b>{jam(w[MAGHRIB])}</b> {zona} · Isya <b>{jam(w[ISYA])}</b>
            </>
          )}
        </p>
      </>
    );
  } else if (ke <= RAMADHAN.hari) {
    const w = waktu(kini);
    const besok = waktu(geserHari(kini, 1));
    const adaBesok = ke < RAMADHAN.hari;
    // Kejadian berikutnya: imsak (sebelum Subuh), buka puasa (siang), atau imsak besok (malam).
    let label: string;
    let sisa: number | null;
    if (kini.menit < w[IMSAK]) {
      label = `Menuju imsak pukul ${jam(w[IMSAK])} ${zona}`;
      sisa = w[IMSAK] * 60 - detikKini;
    } else if (kini.menit < w[MAGHRIB]) {
      label = `Menuju buka puasa (Maghrib) pukul ${jam(w[MAGHRIB])} ${zona}`;
      sisa = w[MAGHRIB] * 60 - detikKini;
    } else if (adaBesok) {
      label = `Sudah waktu berbuka. Menuju imsak besok pukul ${jam(besok[IMSAK])} ${zona}`;
      sisa = 86400 - detikKini + besok[IMSAK] * 60;
    } else {
      label = "Sudah waktu berbuka di hari terakhir Ramadhan.";
      sisa = null;
    }
    isi = (
      <>
        <p className="jd-tanggal">{`${tanggalPanjang(kini)} · ${ke} Ramadhan ${RAMADHAN.hijriah} H`}</p>
        <p className="jd-jam" style={samar} aria-hidden={!hidup}>
          {`${jam(Math.max(0, kini.menit))}:${dua(kini.detik)}`} <small>{zona}</small>
        </p>
        <p className="jd-berikut" style={samar} aria-hidden={!hidup}>
          {label}
          {sisa !== null ? ": " : ""}
          {sisa !== null ? <strong>{hitungMundur(sisa)}</strong> : null}
        </p>
        <p className="jd-lain">
          Imsak <b>{jam(w[IMSAK])}</b> · Subuh <b>{jam(w[SUBUH])}</b> · Buka puasa <b>{jam(w[MAGHRIB])}</b> ·
          Isya <b>{jam(w[ISYA])}</b>
        </p>
      </>
    );
  } else {
    isi = (
      <>
        <p className="jd-tanggal">{tanggalPanjang(kini)}</p>
        <p>
          {`Ramadhan ${RAMADHAN.hijriah} H sudah berakhir pada ${tanggalPanjang(akhirRamadhan)}. Tabel di bawah tetap tersedia sebagai arsip jadwal Ramadhan ${RAMADHAN.masehi}.`}
        </p>
      </>
    );
  }

  return (
    <section className="jd-hero" aria-label={`Hitung mundur Ramadhan ${RAMADHAN.masehi}`}>
      {isi}
    </section>
  );
}
