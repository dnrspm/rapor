"use client";

import { usePathname, useRouter } from "next/navigation";
import { useRef } from "react";
import { HELP_URL } from "@/lib/summary";

const links = [
  { label: "Ringkasan", href: "/ringkasan", paths: ["/ringkasan", "/"] },
  { label: "Unduh", href: "/unduh", paths: ["/unduh"] },
  { label: "Glosarium", href: "/glosarium", paths: ["/glosarium"] },
];

/** Navbar rapor dari platform-spmp (raporNavbar). */
export function RaporNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const account = useRef<HTMLDetailsElement>(null);

  return (
    <header className="platform-navbar rapor-navbar">
      <div className="navbar-identity">
        <span className="navbar-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="rapor-logo-emblem"
            src="/assets/spmp/logo-tut-wuri.png"
            width={44}
            height={44}
            alt=""
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="rapor-logo-wordmark"
            src="/assets/spmp/logo-rapor-pendidikan.svg"
            width={137}
            height={44}
            alt="Rapor Pendidikan"
          />
        </span>
      </div>
      <nav aria-label="Navigasi utama">
        {links.map(({ label, href, paths }) => {
          const active = paths.includes(pathname);
          return (
            <button
              key={label}
              type="button"
              className={active ? "active" : undefined}
              aria-current={active ? "page" : undefined}
              onClick={() => router.push(href)}
            >
              {label}
            </button>
          );
        })}
        <button
          type="button"
          aria-label="Pusat Bantuan, buka di tab baru"
          onClick={() => window.open(HELP_URL, "_blank", "noopener,noreferrer")}
        >
          Pusat Bantuan
        </button>
      </nav>
      <details className="navbar-account rapor-account" ref={account}>
        <summary aria-label="Menu profil">
          <span className="avatar" aria-hidden="true">
            AR
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="navbar-chevron"
            src="/assets/spmp/arrow-down.svg"
            width={24}
            height={24}
            alt=""
            aria-hidden="true"
          />
        </summary>
        <div className="rapor-profile-menu" role="menu" aria-label="Menu profil">
          <div className="rapor-profile-info">
            <b>Rapor Satdik Demo</b>
            <span>rapor-demo@contoh.sch.id</span>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => router.push("/konsol")}
          >
            Dasbor Konsol
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => account.current?.removeAttribute("open")}
          >
            Keluar
          </button>
        </div>
      </details>
    </header>
  );
}
