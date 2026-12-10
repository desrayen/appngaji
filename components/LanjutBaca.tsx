"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/Auth";
import { infoSurat } from "@/lib/ayat";
import { supabase } from "@/lib/supabase";

/** Pintasan "lanjutkan membaca" di beranda untuk pengguna yang sudah masuk. */
export default function LanjutBaca() {
  const { session } = useAuth();
  const [t, setT] = useState<{ surat: number; ayat: number } | null>(null);
  useEffect(() => {
    if (!session) return setT(null);
    supabase()
      .from("appngaji_last_read")
      .select("surat,ayat")
      .maybeSingle()
      .then(({ data }) => setT(data));
  }, [session]);
  if (!t) return null;
  const s = infoSurat(t.surat);
  return (
    <p className="lanjut-baca">
      <Link href={`/${s.slug}/#ayat-${t.ayat}`} prefetch={false}>
        {`Lanjutkan membaca: QS. ${s.nama} ayat ${t.ayat} →`}
      </Link>
    </p>
  );
}
