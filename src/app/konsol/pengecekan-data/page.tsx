import type { Metadata } from "next";
import { PengecekanData } from "@/components/konsol/PengecekanData";

export const metadata: Metadata = {
  title: "Pengecekan Data · Konsol Admin Rapor Pendidikan",
  description: "Pengecekan data produsen sebelum dialirkan ke preview.",
};

export default function PengecekanDataPage() {
  return <PengecekanData />;
}
