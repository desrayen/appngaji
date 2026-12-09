"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { JUMLAH_JUZ, SURAT_RINGKAS } from "@/lib/ringkas";

const surat = SURAT_RINGKAS.map(([slug, nama, arti]) => ({ slug, nama, arti }));
const jumlahJuz = JUMLAH_JUZ;

export default function HeaderNav() {
  const router = useRouter();
  const Logo = usePathname() === "/" ? "h1" : "p";
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  const hasil = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return [];
    return surat.filter((s) => s.nama.toLowerCase().includes(k) || s.slug.includes(k)).slice(0, 12);
  }, [q]);

  const tutup = () => {
    setOpen(false);
    setQ("");
  };

  return (
    <>
      <div className="header">
        <Logo className="logo">
          <Link href="/" prefetch={false}>
            Baca Al Qur&apos;an Digital hanya di AppNgaji
          </Link>
        </Logo>
        <input
          type="checkbox"
          id="nav-trigger"
          className="nav-trigger"
          checked={open}
          onChange={(e) => setOpen(e.target.checked)}
          aria-label="Buka pencarian surat"
        />
        <label htmlFor="nav-trigger" />
        <input
          id="search"
          name="q"
          type="search"
          autoComplete="off"
          placeholder="Ketik nama surat & pilih hasil pencarian."
          aria-label="Cari surat"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div id="result">
          {open && hasil.length > 0 && (
            <ul>
              {hasil.map((s) => (
                <li key={s.slug}>
                  <Link href={`/${s.slug}/`} prefetch={false} onClick={tutup}>
                    {`${s.nama} (${s.arti})`}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="short-filter">
        <select
          className="filter-surat"
          aria-label="Pilih surat"
          value=""
          onChange={(e) => e.target.value && router.push(e.target.value)}
        >
          <option value="">-- Pilih Surat ---</option>
          {surat.map((s) => (
            <option key={s.slug} value={`/${s.slug}/`} title={`Surat ${s.nama}`}>
              {`${s.nama} (${s.arti})`}
            </option>
          ))}
        </select>{" "}
        <select
          className="filter-juz"
          aria-label="Pilih juz"
          value=""
          onChange={(e) => e.target.value && router.push(e.target.value)}
        >
          <option value="">-- Pilih Juz --</option>
          {Array.from({ length: jumlahJuz }, (_, i) => i + 1).map((n) => (
            <option key={n} value={`/juz-${n}/`} title={`Juz ${n}`}>
              {`Juz ke-${n}`}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}
