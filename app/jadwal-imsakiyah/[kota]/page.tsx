import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HalamanRamadhan, { metaRamadhan } from "@/components/jadwal/HalamanRamadhan";
import { KOTA, getKota } from "@/lib/kota";

// Dibuat ulang paling lama tiap jam supaya hitung mundur dan keterangan "diperbarui" selalu baru.
// Jadwalnya dibaca dari data tersimpan (data/jadwal), bukan dari API.
export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return KOTA.map((k) => ({ kota: k.slug }));
}

type Props = { params: Promise<{ kota: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const k = getKota((await params).kota);
  return k ? metaRamadhan("imsakiyah", k) : {};
}

export default async function Page({ params }: Props) {
  const k = getKota((await params).kota);
  if (!k) notFound();
  return <HalamanRamadhan mode="imsakiyah" k={k} />;
}
