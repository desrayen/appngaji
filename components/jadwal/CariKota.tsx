"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

/** [slug, nama lengkap, kode provinsi, lintang, bujur] */
type Ringkas = [string, string, string, number, number];

let muatan: Promise<Ringkas[]> | null = null;
/** Daftar 514 kabupaten/kota baru diunduh saat kotak pencarian dipakai. */
const muat = () =>
  (muatan ??= import("@/data/kota-ringkas.json").then((m) => m.default as unknown as Ringkas[]));

const sederhana = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Kotak "ketik lokasi Anda" dan tombol lokasi terdekat untuk berpindah antarkota. */
export default function CariKota({ dasar }: { dasar: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [daftar, setDaftar] = useState<Ringkas[]>([]);
  const [pesan, setPesan] = useState("");
  const kotak = useRef<HTMLInputElement>(null);

  const kunci = sederhana(q);
  const hasil = kunci.length < 2 ? [] : daftar.filter((k) => sederhana(k[1]).includes(kunci)).slice(0, 12);

  const terdekat = () => {
    if (!navigator.geolocation) {
      setPesan("Perangkat ini tidak mendukung deteksi lokasi. Ketik nama kota di kotak pencarian.");
      return;
    }
    setPesan("Mencari lokasi Anda…");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const semua = await muat();
        const { latitude, longitude } = pos.coords;
        let pilih = semua[0];
        let dekat = Infinity;
        for (const k of semua) {
          const dLat = k[3] - latitude;
          const dLng = (k[4] - longitude) * Math.cos((latitude * Math.PI) / 180);
          const d = dLat * dLat + dLng * dLng;
          if (d < dekat) {
            dekat = d;
            pilih = k;
          }
        }
        setPesan(`Lokasi terdekat: ${pilih[1]}. Membuka jadwalnya…`);
        router.push(`${dasar}${pilih[0]}/`);
      },
      () => setPesan("Lokasi tidak bisa dibaca. Izinkan akses lokasi atau ketik nama kota."),
      { maximumAge: 600000, timeout: 10000 },
    );
  };

  return (
    <div className="jd-cari">
      <div className="jd-cari-baris">
        <input
          ref={kotak}
          type="search"
          autoComplete="off"
          placeholder="Ketik nama kota atau kabupaten"
          aria-label="Cari kota atau kabupaten"
          value={q}
          onFocus={() => muat().then(setDaftar)}
          onChange={(e) => {
            setQ(e.target.value);
            muat().then(setDaftar);
          }}
        />
        <button type="button" onClick={terdekat}>
          Lokasi saya
        </button>
      </div>
      {hasil.length > 0 ? (
        <ul className="jd-cari-hasil">
          {hasil.map((k) => (
            <li key={k[0]}>
              <Link href={`${dasar}${k[0]}/`} prefetch={false} onClick={() => setQ("")}>
                {k[1]}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {kunci.length >= 2 && daftar.length > 0 && hasil.length === 0 ? (
        <p className="jd-cari-pesan">Tidak ada kabupaten/kota bernama itu. Coba ejaan lain.</p>
      ) : null}
      {pesan ? <p className="jd-cari-pesan">{pesan}</p> : null}
    </div>
  );
}
