#!/usr/bin/env node
// Membuat data jadwal sholat tersimpan: data/jadwal/{slug}.json untuk 514 kabupaten/kota.
//
// Halaman jadwal membaca file ini, jadi situs tidak memanggil API mana pun. Tanggal di luar
// rentang file dihitung langsung dengan rumus yang sama (lib/sholat.ts).
//
// Pakai: npm run jadwal            -> rentang bawaan (1 Des 2026 s.d. 31 Des 2027)
//        npm run jadwal 2028-01-01 2028-12-31   -> rentang lain (menimpa file lama)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ZONA, geserHari, iso, jam, selisihHari, waktuSholat } from "../lib/sholat.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(fs.readFileSync(path.join(root, "data", "kota.json"), "utf8"));
const tgl = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return { y, m, d };
};
const mulai = tgl(process.argv[2] ?? "2026-12-01");
const sampai = tgl(process.argv[3] ?? "2027-12-31");
const hari = selisihHari(mulai, sampai) + 1;
if (!(hari > 0)) throw new Error("Rentang tanggal tidak valid");

const dir = path.join(root, "data", "jadwal");
fs.mkdirSync(dir, { recursive: true });
for (const [slug, jenis, nama, , , lat, lng, elv, tz] of data.kota) {
  const jadwal: string[] = [];
  for (let i = 0; i < hari; i++) {
    const t = geserHari(mulai, i);
    jadwal.push(waktuSholat({ lat, lng, elv, tz }, t.y, t.m, t.d).map(jam).join(" "));
  }
  const kepala = {
    kota: slug,
    nama: `${jenis} ${nama}`,
    zona: ZONA[tz],
    mulai: iso(mulai),
    sampai: iso(sampai),
    kolom: ["imsak", "subuh", "terbit", "dhuha", "dzuhur", "ashar", "maghrib", "isya"],
  };
  // Satu hari per baris supaya mudah dibaca dan diperiksa.
  const isi = `${JSON.stringify(kepala).slice(0, -1)},"jadwal":[\n${jadwal.map((j) => `"${j}"`).join(",\n")}\n]}\n`;
  fs.writeFileSync(path.join(dir, `${slug}.json`), isi);
}
console.log(`jadwal: ${data.kota.length} kota, ${hari} hari (${iso(mulai)} s.d. ${iso(sampai)})`);
