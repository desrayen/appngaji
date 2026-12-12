"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useAuth } from "@/components/Auth";
import { JUMLAH_JUZ, SURAT_RINGKAS } from "@/lib/ringkas";

const surat = SURAT_RINGKAS.map(([slug, nama, arti]) => ({ slug, nama, arti }));
const jumlahJuz = JUMLAH_JUZ;

/** Menu utama: satu-satunya pintu masuk ke halaman jadwal dari halaman Al-Qur'an. */
const MENU = [
  ["/", "Al-Qur'an"],
  ["/jadwal-sholat/", "Jadwal Sholat"],
  ["/jadwal-imsakiyah/", "Imsakiyah"],
  ["/jadwal-buka-puasa/", "Buka Puasa"],
] as const;

export default function HeaderNav() {
  const router = useRouter();
  const lokasi = usePathname();
  const Logo = lokasi === "/" ? "h1" : "p";
  const diJadwal = lokasi.startsWith("/jadwal-");
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const { session } = useAuth();
  const foto = session?.user.user_metadata?.avatar_url as string | undefined;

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
        <Link
          href="/akun/"
          prefetch={false}
          className="akun-link"
          aria-label={session ? "Akun saya, bookmark, dan terakhir baca" : "Masuk atau daftar"}
        >
          {foto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={foto} alt="" width={26} height={26} referrerPolicy="no-referrer" />
          ) : (
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5z"
              />
            </svg>
          )}
        </Link>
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
      <nav className="menu-utama" aria-label="Menu utama">
        {MENU.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            prefetch={false}
            aria-current={(href === "/" ? !diJadwal : lokasi.startsWith(href)) ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      {diJadwal ? null : (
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
      )}
    </>
  );
}
