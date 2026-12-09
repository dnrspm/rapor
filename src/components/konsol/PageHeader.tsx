import type { ReactNode } from "react";
import styles from "./PageHeader.module.css";

/** Header halaman konsol: ilustrasi, eyebrow, dan judul. */
export function KonsolPageHeader({
  eyebrow,
  title,
  image,
  action,
}: {
  eyebrow: string;
  title: string;
  image: string;
  action?: ReactNode;
}) {
  return (
    <div className={styles.header}>
      <div className={styles.inner}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} width={64} height={64} alt="" aria-hidden="true" />
        <div className={styles.copy}>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h1 className={styles.title}>{title}</h1>
        </div>
        {action}
      </div>
    </div>
  );
}
