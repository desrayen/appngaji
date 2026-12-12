// Perhitungan waktu sholat, arah kiblat, dan tanggal untuk halaman jadwal.
// Murni fungsi tanpa dependensi dan tanpa API luar, dipakai di server maupun di browser.
//
// Kriteria mengikuti Kementerian Agama RI:
// - Subuh: matahari 20° di bawah ufuk timur
// - Isya: matahari 18° di bawah ufuk barat
// - Ashar: panjang bayangan = panjang benda + bayangan saat zawal (Syafi'i, Maliki, Hanbali)
// - Terbit/Maghrib: piringan atas matahari di ufuk (semidiameter 16' + refraksi 34')
//   ditambah kerendahan ufuk menurut ketinggian tempat (1,76' x akar tinggi meter),
//   paling sedikit 1° di bawah ufuk
// - Dhuha: matahari 4,5° di atas ufuk timur
// - Dzuhur: matahari melewati meridian, ditambah 1 menit sampai piringannya lepas dari meridian
// - Imsak: 10 menit sebelum Subuh
// - Ihtiyat (pengaman) 2 menit, lalu dibulatkan ke menit berikutnya; Terbit dikurangi 2 menit

export const NAMA_WAKTU = ["Imsak", "Subuh", "Terbit", "Dhuha", "Dzuhur", "Ashar", "Maghrib", "Isya"] as const;
export const IMSAK = 0;
export const SUBUH = 1;
export const TERBIT = 2;
export const DHUHA = 3;
export const DZUHUR = 4;
export const ASHAR = 5;
export const MAGHRIB = 6;
export const ISYA = 7;

/** Delapan waktu dalam menit sejak 00.00 waktu setempat, urutan sesuai NAMA_WAKTU. */
export type Waktu = number[];

export type Lokasi = { lat: number; lng: number; elv: number; tz: number };

const IHTIYAT = 2;
const SUDUT_SUBUH = 20;
const SUDUT_ISYA = 18;
const SUDUT_DHUHA = 4.5;
const UFUK = 0.8333;
/** Menit tambahan Dzuhur supaya piringan matahari sudah lepas dari meridian (zawal). */
const ZAWAL = 1;
/** Kerendahan ufuk paling kecil untuk Terbit dan Maghrib, dalam derajat. */
const UFUK_MIN = 1;

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const sin = (d: number) => Math.sin(rad(d));
const cos = (d: number) => Math.cos(rad(d));
const tan = (d: number) => Math.tan(rad(d));
const putar = (a: number, n: number) => a - n * Math.floor(a / n);

/** Nomor hari Julian untuk pukul 00.00 UT tanggal Gregorian. */
export function julian(y: number, m: number, d: number): number {
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
}

/** Deklinasi matahari (derajat) dan perata waktu (jam). */
function matahari(jd: number): { dek: number; eqt: number } {
  const D = jd - 2451545.0;
  const g = putar(357.529 + 0.98560028 * D, 360);
  const q = putar(280.459 + 0.98564736 * D, 360);
  const L = putar(q + 1.915 * sin(g) + 0.02 * sin(2 * g), 360);
  const e = 23.439 - 0.00000036 * D;
  const ra = putar(deg(Math.atan2(cos(e) * sin(L), cos(L))), 360) / 15;
  return { dek: deg(Math.asin(sin(e) * sin(L))), eqt: q / 15 - putar(ra, 24) };
}

/**
 * Waktu sholat satu hari. Hasil dalam menit sejak tengah malam waktu setempat.
 * Di lintang Indonesia semua waktu selalu ada, jadi tidak ada penanganan lintang tinggi.
 */
export function waktuSholat(lok: Lokasi, y: number, m: number, d: number): Waktu {
  const jd = julian(y, m, d) - lok.lng / 360;
  const tengah = (t: number) => putar(12 - matahari(jd + t).eqt, 24);
  /** Jam (UT lokal matahari) saat matahari setinggi `tinggi` derajat; arah -1 pagi, +1 sore. */
  const saatTinggi = (tinggi: number, t: number, arah: -1 | 1) => {
    const { dek } = matahari(jd + t);
    const x = (sin(tinggi) - sin(dek) * sin(lok.lat)) / (cos(dek) * cos(lok.lat));
    const sudut = deg(Math.acos(Math.max(-1, Math.min(1, x)))) / 15;
    return tengah(t) + arah * sudut;
  };
  const ashar = (t: number) => {
    const { dek } = matahari(jd + t);
    const tinggi = deg(Math.atan(1 / (1 + tan(Math.abs(lok.lat - dek)))));
    return saatTinggi(tinggi, t, 1);
  };
  const ufuk = -Math.max(UFUK_MIN, UFUK + 0.0293 * Math.sqrt(Math.max(0, lok.elv)));

  // Dua putaran: putaran kedua memakai posisi matahari pada jam hasil putaran pertama.
  let t = { subuh: 5, terbit: 6, dhuha: 6.5, dzuhur: 12, ashar: 15, maghrib: 18, isya: 19 };
  for (let i = 0; i < 2; i++) {
    t = {
      subuh: saatTinggi(-SUDUT_SUBUH, t.subuh / 24, -1),
      terbit: saatTinggi(ufuk, t.terbit / 24, -1),
      dhuha: saatTinggi(SUDUT_DHUHA, t.dhuha / 24, -1),
      dzuhur: tengah(t.dzuhur / 24),
      ashar: ashar(t.ashar / 24),
      maghrib: saatTinggi(ufuk, t.maghrib / 24, 1),
      isya: saatTinggi(-SUDUT_ISYA, t.isya / 24, 1),
    };
  }
  // Dari waktu matahari di bujur setempat ke waktu daerah (WIB/WITA/WIT), dalam menit.
  const geser = (lok.tz - lok.lng / 15) * 60;
  const naik = (jam: number, tambah = 0) => Math.ceil(jam * 60 + geser + IHTIYAT + tambah - 1e-6);
  const subuh = naik(t.subuh);
  return [
    subuh - 10,
    subuh,
    Math.floor(t.terbit * 60 + geser - IHTIYAT + 1e-6),
    naik(t.dhuha),
    naik(t.dzuhur, ZAWAL),
    naik(t.ashar),
    naik(t.maghrib),
    naik(t.isya),
  ];
}

/** 239 -> "03:59" */
export function jam(menit: number): string {
  const m = ((Math.round(menit) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** 835 -> "13 jam 55 menit" */
export function durasi(menit: number): string {
  const j = Math.floor(menit / 60);
  const m = Math.round(menit - j * 60);
  if (!j) return `${m} menit`;
  return m ? `${j} jam ${m} menit` : `${j} jam`;
}

// ---------- Kiblat ----------
const KABAH = { lat: 21.4225, lng: 39.8262 };

/** Arah kiblat dalam derajat dari utara sejati, searah jarum jam. */
export function arahKiblat(lat: number, lng: number): number {
  const dl = lng - KABAH.lng;
  const y = sin(-dl);
  const x = cos(lat) * tan(KABAH.lat) - sin(lat) * cos(-dl);
  return putar(deg(Math.atan2(y, x)), 360);
}

/** Jarak garis lengkung bumi antara dua titik, dalam km. */
export function jarakKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 + cos(lat1) * cos(lat2) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const jarakKabah = (lat: number, lng: number) => jarakKm(lat, lng, KABAH.lat, KABAH.lng);

const MATA_ANGIN = ["utara", "timur laut", "timur", "tenggara", "selatan", "barat daya", "barat", "barat laut"];
export const mataAngin = (derajat: number) => MATA_ANGIN[Math.round(putar(derajat, 360) / 45) % 8];

// ---------- Tanggal ----------
export const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
export const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
export const BULAN_PENDEK = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
export const ZONA: Record<number, string> = { 7: "WIB", 8: "WITA", 9: "WIT" };

export type Tgl = { y: number; m: number; d: number };

/** Tanggal dan jam saat ini di zona waktu kota (tz = selisih jam dari UTC). */
export function sekarangDi(tz: number, saat: Date = new Date()): Tgl & { menit: number; detik: number } {
  const t = new Date(saat.getTime() + tz * 3600000);
  return {
    y: t.getUTCFullYear(),
    m: t.getUTCMonth() + 1,
    d: t.getUTCDate(),
    menit: t.getUTCHours() * 60 + t.getUTCMinutes(),
    detik: t.getUTCSeconds(),
  };
}

const utc = (t: Tgl) => Date.UTC(t.y, t.m - 1, t.d);
export const geserHari = (t: Tgl, n: number): Tgl => {
  const x = new Date(utc(t) + n * 86400000);
  return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() };
};
export const selisihHari = (a: Tgl, b: Tgl) => Math.round((utc(b) - utc(a)) / 86400000);
export const hariKe = (t: Tgl) => new Date(utc(t)).getUTCDay();
export const jumlahHari = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
export const iso = (t: Tgl) => `${t.y}-${String(t.m).padStart(2, "0")}-${String(t.d).padStart(2, "0")}`;
/** "Sabtu, 12 Desember 2026" */
export const tanggalPanjang = (t: Tgl) => `${HARI[hariKe(t)]}, ${t.d} ${BULAN[t.m - 1]} ${t.y}`;
/** "12 Desember 2026" */
export const tanggalBiasa = (t: Tgl) => `${t.d} ${BULAN[t.m - 1]} ${t.y}`;

const BULAN_HIJRIAH = [
  "Muharram",
  "Safar",
  "Rabiul Awal",
  "Rabiul Akhir",
  "Jumadil Awal",
  "Jumadil Akhir",
  "Rajab",
  "Sya'ban",
  "Ramadhan",
  "Syawal",
  "Dzulqa'dah",
  "Dzulhijjah",
];

let fmtHijriah: Intl.DateTimeFormat | null | undefined;

/** Tanggal Hijriah menurut kalender Ummul Qura (perkiraan hisab). null kalau tidak didukung. */
export function hijriah(t: Tgl): { d: number; m: number; y: number; teks: string } | null {
  if (fmtHijriah === undefined) {
    try {
      fmtHijriah = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
        day: "numeric",
        month: "numeric",
        year: "numeric",
        timeZone: "UTC",
      });
    } catch {
      fmtHijriah = null;
    }
  }
  if (!fmtHijriah) return null;
  try {
    const bagian = fmtHijriah.formatToParts(new Date(utc(t) + 12 * 3600000));
    const ambil = (k: string) => Number(bagian.find((b) => b.type === k)?.value);
    const d = ambil("day");
    const m = ambil("month");
    const y = ambil("year");
    if (!d || !m || !y || y > 2000) return null;
    return { d, m, y, teks: `${d} ${BULAN_HIJRIAH[m - 1]} ${y} H` };
  } catch {
    return null;
  }
}
