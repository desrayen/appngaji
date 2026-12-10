"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TombolGoogle, useAuth } from "@/components/Auth";
import { infoSurat, urlAyat } from "@/lib/ayat";
import { supabase } from "@/lib/supabase";

type Baris = { surat: number; ayat: number };

export default function AkunSaya() {
  const { session, siap, keluar } = useAuth();
  const [bookmark, setBookmark] = useState<Baris[] | null>(null);
  const [terakhir, setTerakhir] = useState<Baris | null>(null);

  useEffect(() => {
    if (!session) return;
    const sb = supabase();
    sb.from("appngaji_bookmarks")
      .select("surat,ayat")
      .order("surat")
      .order("ayat")
      .then(({ data }) => setBookmark(data ?? []));
    sb.from("appngaji_last_read")
      .select("surat,ayat")
      .maybeSingle()
      .then(({ data }) => setTerakhir(data));
  }, [session]);

  const hapus = async (b: Baris) => {
    const { error } = await supabase().from("appngaji_bookmarks").delete().match(b);
    if (!error) setBookmark((l) => (l ?? []).filter((x) => x.surat !== b.surat || x.ayat !== b.ayat));
  };

  if (!siap) return <p className="page-content">Memuat…</p>;

  if (!session)
    return (
      <div className="page-content akun-masuk">
        <p>
          Masuk atau daftar dengan akun Google untuk menyimpan bookmark ayat dan menandai bacaan terakhir. Data
          Anda tersimpan di akun, jadi bisa dibuka dari perangkat mana pun.
        </p>
        <TombolGoogle />
      </div>
    );

  const u = session.user;
  const nama = (u.user_metadata?.full_name as string) || u.email;

  return (
    <div className="page-content akun">
      <p className="akun-nama">
        {`Assalamu'alaikum, ${nama}`}
        <br />
        <small>{u.email}</small>
      </p>

      <h2 className="page-title-kecil">Terakhir Baca</h2>
      {terakhir ? (
        <p>
          <Link href={urlAyat(terakhir.surat, terakhir.ayat)} prefetch={false}>
            {`QS. ${infoSurat(terakhir.surat).nama} ${terakhir.surat}: Ayat ${terakhir.ayat}`}
          </Link>{" "}
          ·{" "}
          <Link href={`/${infoSurat(terakhir.surat).slug}/#ayat-${terakhir.ayat}`} prefetch={false}>
            Lanjutkan di halaman surat
          </Link>
        </p>
      ) : (
        <p>Belum ada. Ketuk tombol ⋮ di samping ayat, lalu pilih &ldquo;Tandai Terakhir Baca&rdquo;.</p>
      )}

      <h2 className="page-title-kecil">Bookmark</h2>
      {bookmark === null ? (
        <p>Memuat…</p>
      ) : bookmark.length === 0 ? (
        <p>Belum ada bookmark. Ketuk tombol ⋮ di samping ayat, lalu pilih &ldquo;Tambah ke Bookmark&rdquo;.</p>
      ) : (
        <ul className="bookmark-daftar">
          {bookmark.map((b) => (
            <li key={`${b.surat}:${b.ayat}`}>
              <Link href={urlAyat(b.surat, b.ayat)} prefetch={false}>
                {`QS. ${infoSurat(b.surat).nama} ${b.surat}: Ayat ${b.ayat}`}
              </Link>
              <button type="button" onClick={() => hapus(b)} aria-label="Hapus bookmark">
                Hapus
              </button>
            </li>
          ))}
        </ul>
      )}

      <p>
        <button type="button" className="tombol-keluar" onClick={keluar}>
          Keluar
        </button>
      </p>
    </div>
  );
}
