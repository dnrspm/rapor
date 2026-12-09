import type { Metadata } from "next";
import { GlosariumView } from "@/components/spmp/GlosariumView";
import { SpmpShell } from "@/components/spmp/SpmpShell";

export const metadata: Metadata = {
  title: "Glosarium · Rapor Pendidikan",
  description: "Definisi istilah-istilah yang ada di Rapor Pendidikan.",
};

export default function GlosariumPage() {
  return (
    <SpmpShell page="glossary">
      <GlosariumView />
    </SpmpShell>
  );
}
