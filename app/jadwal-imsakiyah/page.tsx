import type { Metadata } from "next";
import HalamanRamadhan, { metaRamadhan } from "@/components/jadwal/HalamanRamadhan";

// Dibuat ulang paling lama tiap jam supaya hitung mundur dan keterangan "diperbarui" selalu baru.
export const revalidate = 3600;

export function generateMetadata(): Metadata {
  return metaRamadhan("imsakiyah");
}

export default function Page() {
  return <HalamanRamadhan mode="imsakiyah" />;
}
