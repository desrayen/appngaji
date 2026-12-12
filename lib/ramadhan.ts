import { type Tgl, geserHari } from "@/lib/sholat";

// Ramadhan 1448 H / 2027 M.
// 1 Ramadhan = Senin, 8 Februari 2027 menurut Kalender Hijriah Indonesia (Kemenag), Kalender
// Hijriah Global Tunggal (Muhammadiyah), dan perhitungan BRIN. Idul Fitri: Rabu 10 Maret 2027
// menurut kalender Kemenag (Ramadhan 30 hari), Selasa 9 Maret 2027 menurut KHGT (29 hari).
// Penetapan resmi pemerintah menunggu sidang isbat Kementerian Agama.
export const RAMADHAN = {
  hijriah: 1448,
  masehi: 2027,
  mulai: { y: 2027, m: 2, d: 8 } as Tgl,
  /** Jumlah hari yang ditampilkan di tabel (hari ke-30 berlaku kalau Ramadhan digenapkan). */
  hari: 30,
  tarawihPertama: { y: 2027, m: 2, d: 7 } as Tgl,
  nuzululQuran: { y: 2027, m: 2, d: 24 } as Tgl,
  sepuluhAkhir: { y: 2027, m: 2, d: 28 } as Tgl,
  idulFitriKemenag: { y: 2027, m: 3, d: 10 } as Tgl,
  idulFitriKhgt: { y: 2027, m: 3, d: 9 } as Tgl,
};

/** Tanggal Masehi untuk hari ke-n Ramadhan (n mulai dari 1). */
export const hariRamadhan = (n: number): Tgl => geserHari(RAMADHAN.mulai, n - 1);
export const akhirRamadhan = hariRamadhan(RAMADHAN.hari);
