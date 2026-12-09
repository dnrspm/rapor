import type { Metadata } from "next";
import { RingkasanView } from "@/components/spmp/RingkasanView";
import { SpmpShell } from "@/components/spmp/SpmpShell";

export const metadata: Metadata = {
  title: "Ringkasan · Rapor Pendidikan",
  description:
    "Ringkasan kondisi satuan pendidikan Anda berdasarkan Rapor Pendidikan.",
};

export default function RingkasanPage() {
  return (
    <SpmpShell page="rapor">
      <RingkasanView />
    </SpmpShell>
  );
}
