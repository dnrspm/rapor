import type { Metadata } from "next";
import { SpmpShell } from "@/components/spmp/SpmpShell";
import { UnduhView } from "@/components/spmp/UnduhView";

export const metadata: Metadata = {
  title: "Unduh Laporan · Rapor Pendidikan",
  description: "Unduh Rapor Pendidikan dan rekomendasi Perencanaan Berbasis Data.",
};

export default function UnduhPage() {
  return (
    <SpmpShell page="downloads">
      <UnduhView />
    </SpmpShell>
  );
}
