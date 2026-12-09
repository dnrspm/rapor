import type { Metadata } from "next";
import { KonsolDashboard } from "@/components/konsol/KonsolDashboard";
import { KonsolShell } from "@/components/konsol/KonsolShell";

export const metadata: Metadata = {
  title: "Dasbor Konsol Admin · Rapor Pendidikan",
  description: "Dasbor Konsol Admin Rapor Pendidikan.",
};

export default function KonsolPage() {
  return (
    <KonsolShell>
      <KonsolDashboard />
    </KonsolShell>
  );
}
