import fs from "node:fs";
import path from "node:path";
import dataKota from "@/data/kota.json";
import {
  type Lokasi,
  type Tgl,
  type Waktu,
  ZONA,
  jarakKm,
  selisihHari,
  waktuSholat,
} from "@/lib/sholat";

export type Provinsi = { kode: string; nama: string; slug: string; ibukota: string };

export type Kota = Lokasi & {
  slug: string;
  /** "Kabupaten" atau "Kota" */
  jenis: string;
  /** Nama tanpa jenis, mis. "Bogor" */
  nama: string;
  /** Nama lengkap, mis. "Kota Bogor" */
  label: string;
  ibukota: string;
  provinsi: Provinsi;
  zona: string;
  luas: number | null;
  penduduk: number | null;
};

type Baris = [string, string, string, string, string, number, number, number, number, number | null, number | null];

export const PROVINSI = dataKota.provinsi as Provinsi[];
const provByKode = new Map(PROVINSI.map((p) => [p.kode, p]));

export const KOTA: Kota[] = (dataKota.kota as Baris[]).map(
  ([slug, jenis, nama, ibukota, kode, lat, lng, elv, tz, luas, penduduk]) => ({
    slug,
    jenis,
    nama,
    label: `${jenis} ${nama}`,
    ibukota,
    provinsi: provByKode.get(kode)!,
    lat,
    lng,
    elv,
    tz,
    zona: ZONA[tz],
    luas,
    penduduk,
  }),
);

const bySlug = new Map(KOTA.map((k) => [k.slug, k]));
export const getKota = (slug: string) => bySlug.get(slug);
export const kotaProvinsi = (kode: string) => KOTA.filter((k) => k.provinsi.kode === kode);

/** Kota besar yang ditampilkan di tabel ringkas dan tautan antarkota. */
export const KOTA_BESAR = [
  "kota-jakarta-pusat",
  "kota-surabaya",
  "kota-bandung",
  "kota-medan",
  "kota-semarang",
  "kota-makassar",
  "kota-palembang",
  "kota-yogyakarta",
  "kota-denpasar",
  "kota-balikpapan",
  "kota-banjarmasin",
  "kota-pontianak",
  "kota-pekanbaru",
  "kota-padang",
  "kota-banda-aceh",
  "kota-manado",
  "kota-ambon",
  "kota-jayapura",
].map((s) => bySlug.get(s)!);

/** Kabupaten/kota terdekat menurut jarak antar ibu kotanya. */
export function kotaTerdekat(k: Kota, n: number): { kota: Kota; km: number }[] {
  return KOTA.filter((x) => x !== k)
    .map((x) => ({ kota: x, km: jarakKm(k.lat, k.lng, x.lat, x.lng) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, n);
}

// ---------- Jadwal tersimpan ----------
// data/jadwal/{slug}.json dibuat oleh scripts/jadwal.mts. Di luar rentang file (atau kalau
// file tidak terbaca) waktunya dihitung dengan rumus yang sama, jadi hasilnya tetap sama.
type Simpanan = { mulai: Tgl; hari: Waktu[] } | null;
const simpanan = new Map<string, Simpanan>();
const menit = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));

function muat(slug: string): Simpanan {
  let v = simpanan.get(slug);
  if (v === undefined) {
    try {
      const berkas = path.join(process.cwd(), "data", "jadwal", `${slug}.json`);
      const d = JSON.parse(fs.readFileSync(berkas, "utf8")) as { mulai: string; jadwal: string[] };
      const [y, m, h] = d.mulai.split("-").map(Number);
      v = { mulai: { y, m, d: h }, hari: d.jadwal.map((j) => j.split(" ").map(menit)) };
    } catch {
      v = null;
    }
    simpanan.set(slug, v);
  }
  return v;
}

/** Delapan waktu sholat kota pada satu tanggal (menit sejak 00.00 waktu setempat). */
export function waktuKota(k: Kota, t: Tgl): Waktu {
  const s = muat(k.slug);
  if (s) {
    const i = selisihHari(s.mulai, t);
    if (i >= 0 && i < s.hari.length && s.hari[i].length === 8) return s.hari[i];
  }
  return waktuSholat(k, t.y, t.m, t.d);
}

export const angka = (n: number, pecahan = 0) =>
  n.toLocaleString("id-ID", { minimumFractionDigits: pecahan, maximumFractionDigits: pecahan });

/** -6.5951 -> "6°35′42″ LS" */
export function dms(nilai: number, positif: string, negatif: string): string {
  const a = Math.abs(nilai);
  let d = Math.floor(a);
  let m = Math.floor((a - d) * 60);
  let s = Math.round(((a - d) * 60 - m) * 60);
  if (s === 60) {
    s = 0;
    m += 1;
  }
  if (m === 60) {
    m = 0;
    d += 1;
  }
  return `${d}°${String(m).padStart(2, "0")}′${String(s).padStart(2, "0")}″ ${nilai >= 0 ? positif : negatif}`;
}
