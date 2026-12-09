"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { HomeIcon } from "@heroicons/react/24/solid";
import {
  CalendarDaysIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  DocumentArrowUpIcon,
  EyeIcon,
  FolderPlusIcon,
  TvIcon,
} from "@heroicons/react/24/outline";
import { PrototypeBar } from "./SimulationPanel";
import { useKonsolSimulation } from "./useKonsol";
import styles from "./KonsolShell.module.css";

type Icon = typeof HomeIcon;

type NavItem = {
  label: string;
  icon: Icon;
  href?: string;
  children?: string[];
};

const primary: NavItem[] = [
  { label: "Beranda", icon: HomeIcon, href: "/konsol" },
];

const secondary: NavItem[] = [
  {
    label: "Pengumpulan Metadata",
    icon: DocumentArrowUpIcon,
    children: ["Metadata Indikator", "Metadata IRB"],
  },
  { label: "Pengecekan Data", icon: EyeIcon, href: "/konsol/pengecekan-data" },
  {
    label: "Simulasi Data",
    icon: TvIcon,
    children: ["Rapor Pendidikan Satuan Pendidikan", "Rapor Pendidikan Daerah"],
  },
  { label: "Data Pendukung", icon: FolderPlusIcon },
];

const tertiary: NavItem[] = [
  { label: "Arsip Rapor Pendidikan", icon: CalendarDaysIcon },
];

/** Halaman konsol yang belum dibuat tidak berpindah halaman. */
const stay = (event: React.MouseEvent) => event.preventDefault();

function NavGroup({ items, pathname }: { items: NavItem[]; pathname: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const baseId = useId();

  return (
    <ul className={styles.group}>
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.href !== undefined && pathname === item.href;

        if (item.children) {
          const expanded = open === item.label;
          const panelId = `${baseId}-${item.label}`;
          return (
            <li key={item.label}>
              <button
                type="button"
                className={styles.item}
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? null : item.label)}
              >
                <Icon width={24} height={24} aria-hidden="true" />
                <span className={styles.label}>{item.label}</span>
                {expanded ? (
                  <ChevronUpIcon width={24} height={24} aria-hidden="true" />
                ) : (
                  <ChevronDownIcon width={24} height={24} aria-hidden="true" />
                )}
              </button>
              {expanded ? (
                <ul id={panelId} className={styles.sub}>
                  {item.children.map((child) => (
                    <li key={child}>
                      <a href="#" className={styles.subItem} onClick={stay}>
                        {child}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        }

        const content = (
          <>
            <Icon width={24} height={24} aria-hidden="true" />
            <span className={styles.label}>{item.label}</span>
          </>
        );
        return (
          <li key={item.label}>
            {item.href ? (
              <Link
                href={item.href}
                className={`${styles.item} ${active ? styles.active : ""}`}
                aria-current={active ? "page" : undefined}
              >
                {content}
              </Link>
            ) : (
              <a href="#" className={styles.item} onClick={stay}>
                {content}
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function AccountMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={styles.account} ref={rootRef}>
      <button
        type="button"
        className={styles.accountButton}
        aria-label="Menu akun"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className={styles.avatar} aria-hidden="true">
          A
        </span>
        <ChevronDownIcon width={16} height={16} aria-hidden="true" />
      </button>
      {open ? (
        <div id={menuId} className={styles.menu} role="menu">
          <div className={styles.menuInfo}>
            <b>Admin 1 Konsol</b>
            <span>admin-konsol@contoh.go.id</span>
          </div>
          <Link
            href="/ringkasan"
            role="menuitem"
            className={styles.menuItem}
            onClick={() => setOpen(false)}
          >
            Kembali ke Rapor
          </Link>
          <button
            type="button"
            role="menuitem"
            className={styles.menuItem}
            onClick={() => setOpen(false)}
          >
            Keluar
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** Kerangka Konsol Admin: navbar, sidebar, dan area konten. */
export function KonsolShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  useKonsolSimulation();

  return (
    <div className={styles.root}>
      <PrototypeBar />
      <header className={styles.navbar}>
        <div className={styles.left}>
          <Link
            href="/konsol"
            className={styles.logo}
            aria-label="Rapor Pendidikan"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/spmp/logo-tut-wuri.png"
              width={44}
              height={44}
              alt=""
            />
            <span className={styles.logoText}>
              Rapor
              <br />
              Pendidikan
            </span>
          </Link>
          <p className={styles.title}>Konsol Admin</p>
        </div>
        <AccountMenu />
      </header>

      <div className={styles.body}>
        <aside className={styles.sidebar}>
          <nav aria-label="Navigasi konsol">
            <NavGroup items={primary} pathname={pathname} />
            <hr className={styles.sep} />
            <NavGroup items={secondary} pathname={pathname} />
            <hr className={styles.sep} />
            <NavGroup items={tertiary} pathname={pathname} />
          </nav>
        </aside>
        <main className={styles.main}>{children}</main>
      </div>
    </div>
  );
}
