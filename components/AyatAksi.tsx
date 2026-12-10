"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { TombolGoogle, useAuth } from "@/components/Auth";
import { audioAyat, infoSurat, urlAyat } from "@/lib/ayat";
import { SITE_URL } from "@/lib/site";
import { supabase } from "@/lib/supabase";

type Pilihan = { s: number; a: number; li: HTMLElement | null };
type Antrean = { s: number; a: number; li: HTMLElement | null }[];

const kunci = (s: number, a: number) => `${s}:${a}`;
const judul = (s: number, a: number) => {
  const i = infoSurat(s);
  return `QS. ${i.nama} ${s}: Ayat ${a}`;
};

function teksAyat(p: Pilihan) {
  const li = p.li;
  const ambil = (c: string) => li?.querySelector(`.${c}`)?.textContent?.trim() ?? "";
  const i = infoSurat(p.s);
  return [
    ambil("ayat"),
    ambil("bacaan"),
    `"${ambil("arti")}"`,
    `(QS. ${i.nama} ${p.s}: ${p.a})`,
    `${SITE_URL}${urlAyat(p.s, p.a)}`,
  ]
    .filter((x) => x && x !== '""')
    .join("\n\n");
}

/** Semua tombol menu ayat di halaman, urut sesuai tampilan. */
function ayatDiHalaman(): Antrean {
  return [...document.querySelectorAll<HTMLButtonElement>("button.ayat-menu")].map((b) => ({
    s: Number(b.dataset.s),
    a: Number(b.dataset.a),
    li: b.closest("li"),
  }));
}

export default function AyatAksi() {
  const router = useRouter();
  const { session } = useAuth();
  const [pilih, setPilih] = useState<Pilihan | null>(null);
  const [perluMasuk, setPerluMasuk] = useState<string | null>(null);
  const [pesan, setPesan] = useState("");
  const [bookmark, setBookmark] = useState<Set<string>>(new Set());
  const [terakhir, setTerakhir] = useState<string | null>(null);

  // Murattal
  const audio = useRef<HTMLAudioElement | null>(null);
  const [antrean, setAntrean] = useState<Antrean>([]);
  const [posisi, setPosisi] = useState(-1);
  const [main, setMain] = useState(false);

  const toast = useCallback((t: string) => {
    setPesan(t);
    window.clearTimeout((toast as unknown as { t?: number }).t);
    (toast as unknown as { t?: number }).t = window.setTimeout(() => setPesan(""), 2500);
  }, []);

  // Buka menu saat tombol titik tiga di ayat diklik.
  useEffect(() => {
    const klik = (e: MouseEvent) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button.ayat-menu");
      if (!b) return;
      e.preventDefault();
      setPerluMasuk(null);
      setPilih({ s: Number(b.dataset.s), a: Number(b.dataset.a), li: b.closest("li") });
    };
    document.addEventListener("click", klik);
    return () => document.removeEventListener("click", klik);
  }, []);

  // Tutup menu dengan Escape.
  useEffect(() => {
    if (!pilih) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setPilih(null);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [pilih]);

  // Muat bookmark dan terakhir baca milik pengguna.
  useEffect(() => {
    if (!session) {
      setBookmark(new Set());
      setTerakhir(null);
      return;
    }
    const sb = supabase();
    sb.from("appngaji_bookmarks")
      .select("surat,ayat")
      .then(({ data }) => setBookmark(new Set((data ?? []).map((r) => kunci(r.surat, r.ayat)))));
    sb.from("appngaji_last_read")
      .select("surat,ayat")
      .maybeSingle()
      .then(({ data }) => setTerakhir(data ? kunci(data.surat, data.ayat) : null));
  }, [session]);

  // Tandai ayat yang sedang diputar.
  useEffect(() => {
    document.querySelectorAll("li.diputar").forEach((el) => el.classList.remove("diputar"));
    const cur = antrean[posisi];
    if (cur?.li) {
      cur.li.classList.add("diputar");
      cur.li.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [antrean, posisi]);

  const putarDari = (indeks: number, daftar: Antrean) => {
    const item = daftar[indeks];
    if (!item) {
      berhenti();
      return;
    }
    if (!audio.current) {
      audio.current = new Audio();
      audio.current.preload = "auto";
    }
    const el = audio.current;
    el.onended = () => putarDari(indeks + 1, daftar);
    el.onerror = () => {
      toast("Audio gagal dimuat. Periksa koneksi internet.");
      setMain(false);
    };
    el.src = audioAyat(item.s, item.a);
    el.play().then(
      () => setMain(true),
      () => setMain(false),
    );
    setAntrean(daftar);
    setPosisi(indeks);
    // Muat ayat berikutnya lebih dulu supaya jedanya pendek.
    const lanjut = daftar[indeks + 1];
    if (lanjut) fetch(audioAyat(lanjut.s, lanjut.a), { mode: "no-cors" }).catch(() => {});
  };

  function berhenti() {
    audio.current?.pause();
    setMain(false);
    setPosisi(-1);
    setAntrean([]);
  }

  const jeda = () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) el.play().then(() => setMain(true));
    else {
      el.pause();
      setMain(false);
    }
  };

  // ---------- aksi menu ----------
  const aksiPutar = (p: Pilihan) => {
    const daftar = ayatDiHalaman();
    const i = daftar.findIndex((x) => x.s === p.s && x.a === p.a);
    putarDari(Math.max(0, i), daftar.length ? daftar : [p]);
    setPilih(null);
  };

  const aksiTerjemahan = (p: Pilihan) => {
    setPilih(null);
    const target = urlAyat(p.s, p.a);
    if (location.pathname === target) document.querySelector(".tafsir")?.scrollIntoView({ behavior: "smooth" });
    else router.push(target);
  };

  const aksiBagikan = async (p: Pilihan) => {
    const url = `${SITE_URL}${urlAyat(p.s, p.a)}`;
    setPilih(null);
    if (navigator.share) {
      try {
        await navigator.share({ title: judul(p.s, p.a), text: teksAyat(p).replace(`\n\n${url}`, ""), url });
      } catch {
        /* dibatalkan */
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    toast("Tautan ayat disalin");
  };

  const aksiSalin = async (p: Pilihan) => {
    setPilih(null);
    try {
      await navigator.clipboard.writeText(teksAyat(p));
      toast("Ayat disalin");
    } catch {
      toast("Gagal menyalin");
    }
  };

  const aksiBookmark = async (p: Pilihan) => {
    if (!session) return setPerluMasuk("menyimpan bookmark");
    const k = kunci(p.s, p.a);
    const sb = supabase().from("appngaji_bookmarks");
    if (bookmark.has(k)) {
      const { error } = await sb.delete().match({ surat: p.s, ayat: p.a });
      if (error) return toast("Gagal menghapus bookmark");
      setBookmark((b) => {
        const n = new Set(b);
        n.delete(k);
        return n;
      });
      toast("Bookmark dihapus");
    } else {
      const { error } = await sb.insert({ surat: p.s, ayat: p.a });
      if (error) return toast("Gagal menyimpan bookmark");
      setBookmark((b) => new Set(b).add(k));
      toast("Ditambahkan ke bookmark");
    }
    setPilih(null);
  };

  const aksiTerakhir = async (p: Pilihan) => {
    if (!session) return setPerluMasuk("menandai terakhir baca");
    const { error } = await supabase()
      .from("appngaji_last_read")
      .upsert({ user_id: session.user.id, surat: p.s, ayat: p.a, updated_at: new Date().toISOString() });
    if (error) return toast("Gagal menandai terakhir baca");
    setTerakhir(kunci(p.s, p.a));
    toast(`Terakhir baca: ${judul(p.s, p.a)}`);
    setPilih(null);
  };

  const sekarang = antrean[posisi];
  const k = pilih ? kunci(pilih.s, pilih.a) : "";

  return (
    <>
      {pilih ? (
        <div className="sheet-latar" onClick={() => setPilih(null)}>
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={judul(pilih.s, pilih.a)}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-pegangan" />
            <p className="sheet-judul">{judul(pilih.s, pilih.a)}</p>
            {perluMasuk ? (
              <div className="sheet-masuk">
                <p>{`Masuk dengan akun Google untuk ${perluMasuk}.`}</p>
                <TombolGoogle onMasuk={() => setPerluMasuk(null)} />
                <button type="button" className="sheet-batal" onClick={() => setPerluMasuk(null)}>
                  Kembali
                </button>
              </div>
            ) : (
              <ul className="sheet-daftar">
                <li>
                  <button type="button" onClick={() => aksiPutar(pilih)}>
                    <Ikon d="M8 5v14l11-7z" />
                    Putar Murattal
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => aksiTerjemahan(pilih)}>
                    <Ikon d="M6 3h11a2 2 0 0 1 2 2v14l-3-2-3 2-3-2-3 2V5a2 2 0 0 1 2-2zm2 5h7M8 11h7M8 14h4" />
                    Lihat Terjemahan &amp; Tafsir
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => aksiBagikan(pilih)}>
                    <Ikon d="M18 8a3 3 0 1 0-2.8-4M6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm12 6a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
                    Bagikan Ayat
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => aksiSalin(pilih)}>
                    <Ikon d="M9 9h10v12H9zM5 15V3h10" />
                    Salin Ayat
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => aksiBookmark(pilih)}>
                    <Ikon
                      d={
                        bookmark.has(k)
                          ? "M6 3h12v18l-6-4-6 4z"
                          : "M6 3h12v18l-6-4-6 4zM12 7v6M9 10h6"
                      }
                    />
                    {bookmark.has(k) ? "Hapus dari Bookmark" : "Tambah ke Bookmark"}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => aksiTerakhir(pilih)}>
                    <Ikon d="M4 4h16v16H4zM8 9h8M8 13h5" />
                    {terakhir === k ? "Sudah Ditandai Terakhir Baca" : "Tandai Terakhir Baca"}
                  </button>
                </li>
              </ul>
            )}
          </div>
        </div>
      ) : null}

      {sekarang ? (
        <div className="murattal" role="region" aria-label="Pemutar murattal">
          <span className="murattal-judul">{`Murattal · ${judul(sekarang.s, sekarang.a)}`}</span>
          <button type="button" onClick={jeda} aria-label={main ? "Jeda" : "Lanjutkan"}>
            {main ? "❚❚" : "▶"}
          </button>
          <button type="button" onClick={berhenti} aria-label="Berhenti">
            ■
          </button>
        </div>
      ) : null}

      {pesan ? (
        <div className="toast" role="status">
          {pesan}
        </div>
      ) : null}
    </>
  );
}

function Ikon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
      <path d={d} />
    </svg>
  );
}
