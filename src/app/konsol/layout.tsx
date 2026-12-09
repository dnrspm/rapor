import type { ReactNode } from "react";
import { KonsolShell } from "@/components/konsol/KonsolShell";

export default function KonsolLayout({ children }: { children: ReactNode }) {
  return <KonsolShell>{children}</KonsolShell>;
}
