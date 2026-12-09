import Link from "next/link";
import { BerandaCard } from "./BerandaCard";
import styles from "./KonsolDashboard.module.css";

/**
 * CONTOH DATA: status rilis, pengguna, dan waktu di bawah hanyalah placeholder
 * dari Konsol Admin. Ganti dengan data dari API.
 */
const release = {
  status: "Sudah Rilis",
  message: "Selamat! Rapor Pendidikan 2026 sudah rilis!",
  lastBy: "yuhando.charlilio@teknologi.belajar.id",
  lastAt: "20/11/2026 02:46",
};

export function KonsolDashboard() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>
        Selamat datang di Dasbor Konsol Admin, Admin 1 Konsol!
      </h1>

      <BerandaCard />

      <article className={styles.card}>
        <div className={styles.banner}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/konsol/img-expectation-score-arrow-target.svg"
            width={64}
            height={64}
            alt=""
            aria-hidden="true"
          />
          <div className={styles.bannerCopy}>
            <span className={styles.badge}>{release.status}</span>
            <p className={styles.bannerText}>{release.message}</p>
          </div>
        </div>

        <div className={styles.info}>
          <dl className={styles.meta}>
            <dt>Terakhir dikerjakan oleh:</dt>
            <dd>{release.lastBy}</dd>
            <dt>Terakhir dikerjakan pada:</dt>
            <dd>{release.lastAt}</dd>
          </dl>
          <div className={styles.actions}>
            <Link href="/unduh" className={styles.secondary}>
              Lihat Unduhan
            </Link>
            <Link href="/ringkasan" className={styles.primary}>
              Lihat Rapor
            </Link>
          </div>
        </div>

        <div className={styles.edit}>
          <button type="button" className={styles.editButton}>
            Ubah Rapor
          </button>
        </div>
      </article>

      <section className={`${styles.card} ${styles.create}`} aria-labelledby="buat-rapor">
        <div className={styles.createCopy}>
          <h2 id="buat-rapor" className={styles.createTitle}>
            Buat Rapor Pendidikan Baru
          </h2>
          <p>
            Proses ini terdiri dari pengumpulan, pengecekan, simulasi, dan
            preview data serta metadata. Pastikan dokumen yang Anda input adalah
            dokumen terkini.
          </p>
          <button type="button" className={styles.start}>
            Mulai
          </button>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.illustration}
          src="/assets/konsol/img-presentation-data-chart.svg"
          width={240}
          height={176}
          alt=""
          aria-hidden="true"
        />
      </section>
    </div>
  );
}
