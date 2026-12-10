import { SURAT_RINGKAS } from "@/lib/ringkas";

/** Nomor ayat urut se-Al-Qur'an (1..6236), dipakai untuk URL audio. */
const awal: number[] = [];
let n = 0;
for (const s of SURAT_RINGKAS) {
  awal.push(n);
  n += s[3];
}
export const nomorGlobal = (surat: number, ayat: number) => awal[surat - 1] + ayat;

/** Murattal Syaikh Mishary Rashid Alafasy per ayat (CDN islamic.network). */
export const audioAyat = (surat: number, ayat: number) =>
  `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${nomorGlobal(surat, ayat)}.mp3`;

export const infoSurat = (surat: number) => {
  const [slug, nama, arti, ayat] = SURAT_RINGKAS[surat - 1];
  return { slug, nama, arti, ayat };
};

export const urlAyat = (surat: number, ayat: number) => `/${infoSurat(surat).slug}/ayat-${ayat}/`;
