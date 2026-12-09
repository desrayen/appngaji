import fs from "node:fs";
import path from "node:path";
import suratIndex from "@/data/surat.json";
import juzIndex from "@/data/juz.json";
import teks from "@/data/teks.json";

export type Surat = {
  no: number;
  slug: string;
  nama: string;
  arti: string;
  arab: string;
  jenis: string;
  ayat: number;
  bismillah: boolean;
  deskripsi: string;
};

/** [teks Arab, bacaan latin, terjemahan, nomor juz] */
export type Ayat = [string, string, string, number];

/** [nomor surat, ayat awal, ayat akhir] */
export type JuzBagian = [number, number, number];

export const SURAT = suratIndex as Surat[];
export const JUZ = juzIndex as JuzBagian[][];
export const BISMILLAH = teks.bismillah;
export const JUMLAH_JUZ = JUZ.length;

const bySlug = new Map(SURAT.map((s) => [s.slug, s]));
const dataDir = path.join(process.cwd(), "data");
const ayatCache = new Map<number, Ayat[]>();
const tafsirCache = new Map<number, string[]>();

export function getSurat(slug: string): Surat | undefined {
  return bySlug.get(slug);
}

export function getSuratByNo(no: number): Surat {
  return SURAT[no - 1];
}

export function getAyat(no: number): Ayat[] {
  let v = ayatCache.get(no);
  if (!v) {
    v = JSON.parse(fs.readFileSync(path.join(dataDir, "surat", `${no}.json`), "utf8")) as Ayat[];
    ayatCache.set(no, v);
  }
  return v;
}

export function getTafsir(no: number): string[] {
  let v = tafsirCache.get(no);
  if (!v) {
    v = JSON.parse(fs.readFileSync(path.join(dataDir, "tafsir", `${no}.json`), "utf8")) as string[];
    tafsirCache.set(no, v);
  }
  return v;
}

/** "juz-28" -> 28, selain itu null */
export function parseJuz(slug: string): number | null {
  const m = /^juz-([1-9]\d?)$/.exec(slug);
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 1 && n <= JUMLAH_JUZ ? n : null;
}

/** "ayat-6" -> 6, selain itu null */
export function parseAyat(seg: string, surat: Surat): number | null {
  const m = /^ayat-([1-9]\d{0,2})$/.exec(seg);
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 1 && n <= surat.ayat ? n : null;
}

export const suratPath = (s: Surat) => `/${s.slug}/`;
export const ayatPath = (s: Surat, n: number) => `/${s.slug}/ayat-${n}/`;
export const juzPath = (n: number) => `/juz-${n}/`;

export function ringkas(text: string, max = 155): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.]$/, "") + "…";
}
