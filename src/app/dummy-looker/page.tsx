import type { Metadata } from "next";
import { Suspense } from "react";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Dashboard Kualitas Data (dummy) · Rapor Pendidikan",
  robots: { index: false },
};

const rows = [
  { check: "Kolom wajib kosong", detail: "nama_satuan_pendidikan", count: 12 },
  { check: "Format NPSN tidak valid", detail: "npsn", count: 5 },
  { check: "Metadata tidak cocok", detail: "indikator_literasi", count: 3 },
];

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

async function Filters({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const pick = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value) || "Semua";
  };

  return (
    <dl className={styles.filters}>
      <div>
        <dt>Data Owner</dt>
        <dd>{pick("data_owner")}</dd>
      </div>
      <div>
        <dt>Tahun</dt>
        <dd>{pick("tahun")}</dd>
      </div>
    </dl>
  );
}

/** Pengganti sementara Dashboard Looker. Menampilkan filter yang diterima dari konsol. */
export default function DummyLookerPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className={styles.page}>
      <p className={styles.badge}>Halaman dummy pengganti Looker</p>
      <h1 className={styles.title}>Dashboard Kualitas Data</h1>
      <Suspense fallback={<p className={styles.note}>Memuat filter…</p>}>
        <Filters searchParams={searchParams} />
      </Suspense>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Pengecekan</th>
            <th scope="col">Kolom</th>
            <th scope="col">Jumlah baris</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.check}>
              <td>{row.check}</td>
              <td>{row.detail}</td>
              <td>{row.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.note}>Data contoh. Ganti tautan ini dengan Looker yang asli.</p>
    </main>
  );
}
