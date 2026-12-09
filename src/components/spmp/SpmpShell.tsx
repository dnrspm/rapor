import type { ReactNode } from "react";
import { RaporNavbar } from "./RaporNavbar";

/**
 * Kerangka halaman Seragam dari platform-spmp: navbar rapor + <main>.
 * Semua gaya di bawah ".spmp" berasal dari src/styles/spmp-*.css.
 */
export function SpmpShell({
  page,
  children,
}: {
  page: "rapor" | "glossary" | "downloads";
  children: ReactNode;
}) {
  return (
    <div className="spmp" style={{ minHeight: "100vh" }}>
      <RaporNavbar />
      <main className={`wrap page-${page}`}>{children}</main>
    </div>
  );
}
