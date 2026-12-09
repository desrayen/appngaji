import data from "@/data/surat-ringkas.json";

/** Daftar surat versi ringkas untuk komponen client: [slug, nama, arti, jumlah ayat] */
export const SURAT_RINGKAS = data as [string, string, string, number][];
export const JUMLAH_JUZ = 30;
