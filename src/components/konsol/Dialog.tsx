"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import styles from "./Dialog.module.css";

/** Dialog konfirmasi konsol: judul pertanyaan, penjelasan, Batal di kiri dan
 *  tombol konfirmasi di kanan. Esc dan klik di luar dialog menutupnya. */
export function Dialog({
  open,
  onClose,
  title,
  children,
  footer,
  dismissOnOverlay = true,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer: ReactNode;
  /** Matikan untuk aksi kritis agar tidak salah tutup (panduan Modal Seragam). */
  dismissOnOverlay?: boolean;
  /** Lebar Modal Seragam: sm 432, md 660 (bawaan), lg 888. */
  size?: "sm" | "md" | "lg";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Kunci gulir halaman selama Modal terbuka (panduan Modal Seragam).
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`${styles.dialog} ${styles[size]}`}
      aria-modal="true"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (dismissOnOverlay && event.target === ref.current) onClose();
      }}
    >
      {open ? (
        <>
          <div className={styles.header}>
            <h2 id={titleId} className={styles.title}>
              {title}
            </h2>
          </div>
          <div className={styles.body}>{children}</div>
          <div className={styles.footer}>{footer}</div>
        </>
      ) : null}
    </dialog>
  );
}
