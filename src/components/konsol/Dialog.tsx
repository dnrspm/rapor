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
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer: ReactNode;
  /** Matikan untuk aksi kritis agar tidak salah tutup (panduan Modal Seragam). */
  dismissOnOverlay?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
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
