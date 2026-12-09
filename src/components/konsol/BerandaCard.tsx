"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronUpIcon } from "@heroicons/react/24/outline";
import {
  ACTOR,
  formatClock,
  formatTime,
  previewView,
  type PreviewView,
} from "@/lib/konsol/pengecekan";
import { Dialog } from "./Dialog";
import { useKonsol } from "./useKonsol";
import ui from "./ui.module.css";
import styles from "./BerandaCard.module.css";

const steps = [
  { label: "Metadata Indikator", image: "img-metadata-indikator.png" },
  { label: "Metadata IRB", image: "img-metadata-irb.png" },
  { label: "Pengecekan Data", image: "img-pengecekan-data.png" },
  { label: "Simulasi Data", image: "img-simulasi-data.png" },
  { label: "Preview Rapor", image: "img-preview-rapor.png" },
  { label: "Publish Rapor", image: "img-publish-data.png" },
];

/** Prototipe: metadata sudah dikonfirmasi, jadi proses ada di Pengecekan Data. */
const CURRENT_STEP = 2;

const viewLabel: Record<PreviewView, { text: string; tone: string }> = {
  "belum-bisa": { text: "Belum Bisa Dialirkan", tone: ui.neutral },
  siap: { text: "Siap Dialirkan", tone: ui.info },
  sedang: { text: "Sedang Dialirkan ke Preview", tone: ui.info },
  berhasil: { text: "Berhasil Dialirkan", tone: ui.success },
  gagal: { text: "Gagal Dialirkan", tone: ui.critical },
};

const supporting = [
  { name: "Bobot SPM", before: "Simulasi Data" },
  { name: "Metadata Poster Satuan Pendidikan", before: "Preview Rapor" },
];

const LAST_USER = ACTOR;

export function BerandaCard() {
  const { state, dispatch } = useKonsol();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(true);

  const view = previewView(state);
  const label = viewLabel[view];
  const pending = state.producers.filter((p) => p.status !== "disetujui");
  const lastAt = state.producers
    .flatMap((p) => p.history.map((h) => h.at))
    .concat(state.preview.startedAt ?? [], state.preview.doneAt ?? [])
    .sort()
    .at(-1);

  const startPreview = () => {
    setConfirmOpen(false);
    dispatch({ type: "alirkanPreview", at: new Date().toISOString() });
  };

  const onAlirkan = () => {
    if (!state.authorized) {
      setAccessOpen(true);
      return;
    }
    setConfirmOpen(true);
  };

  return (
    <article className={styles.card}>
      <h2 className={styles.title}>Pembuatan Rapor Pendidikan {state.year}</h2>

      <ol className={styles.stepper} aria-label="Tahapan pembuatan rapor">
        {steps.map(({ label: stepLabel, image }, index) => {
          const done = index < CURRENT_STEP;
          const current = index === CURRENT_STEP;
          return (
            <li
              key={stepLabel}
              className={`${styles.step} ${done ? styles.done : ""} ${current ? styles.current : ""}`}
              aria-current={current ? "step" : undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className={styles.stepImage}
                src={`/assets/konsol/${image}`}
                alt=""
                width={54}
                height={54}
              />
              <span className={styles.stepLabel}>
                {stepLabel}
                <span className={ui.srOnly}>
                  {done
                    ? " (selesai)"
                    : current
                      ? " (tahap saat ini)"
                      : " (belum dimulai)"}
                </span>
              </span>
            </li>
          );
        })}
      </ol>

      <section className={styles.preview} aria-labelledby="alirkan-preview">
        <div className={styles.previewHead}>
          <div>
            <h3 id="alirkan-preview" className={styles.sectionTitle}>
              Alirkan ke Preview
            </h3>
            <p className={styles.sectionText}>
              Data seluruh produsen harus disetujui sebelum dialirkan ke
              preview.
            </p>
          </div>
          <span className={`${ui.badge} ${label.tone}`} role="status">
            {view === "sedang" ? (
              <span className={ui.spinner} aria-hidden="true" />
            ) : null}
            {label.text}
          </span>
        </div>

        {view === "belum-bisa" ? (
          <div className={styles.helper}>
            <p>
              Semua produsen harus disetujui dulu. Belum disetujui:{" "}
              {pending.map((p) => p.name).join(", ")}.
            </p>
            {state.preview.stale ? (
              <p>
                Data atau metadata berubah. Preview belum memakai data terbaru.
              </p>
            ) : null}
          </div>
        ) : null}

        {view === "siap" ? (
          <p className={styles.helper}>Semua produsen sudah disetujui.</p>
        ) : null}

        {view === "sedang" ? (
          <p className={styles.helper}>
            Dialirkan sejak {formatClock(state.preview.startedAt)}. Mohon
            tunggu.
          </p>
        ) : null}

        {view === "berhasil" ? (
          <p className={styles.helper}>
            Dialirkan oleh {state.preview.by} pada{" "}
            {formatTime(state.preview.doneAt)}.
          </p>
        ) : null}

        {view === "gagal" ? (
          <p className={styles.helper}>
            Pengaliran ke preview gagal pada {formatTime(state.preview.doneAt)}.
            Data belum berubah. Coba alirkan lagi.
          </p>
        ) : null}

        <div className={styles.previewActions}>
          {view === "belum-bisa" ? (
            <Link
              href="/konsol/pengecekan-data"
              className={`${ui.btn} ${ui.secondary}`}
            >
              Buka Pengecekan Data
            </Link>
          ) : null}
          {view === "berhasil" ? (
            <Link href="/ringkasan" className={`${ui.btn} ${ui.ultimate}`}>
              Buka Preview
            </Link>
          ) : (
            <button
              type="button"
              className={`${ui.btn} ${ui.ultimate}`}
              disabled={view === "belum-bisa" || view === "sedang"}
              onClick={onAlirkan}
            >
              {view === "gagal" ? "Coba Lagi" : "Alirkan ke Preview"}
            </button>
          )}
        </div>
      </section>

      <section className={styles.support}>
        <button
          type="button"
          className={styles.supportHead}
          aria-expanded={supportOpen}
          onClick={() => setSupportOpen((v) => !v)}
        >
          <span>
            <b className={styles.sectionTitle}>Lengkapi Data Pendukung</b>
            <span className={styles.sectionText}>
              Data harus diunggah untuk dapat merilis Rapor Pendidikan.
            </span>
          </span>
          <ChevronUpIcon
            width={24}
            height={24}
            aria-hidden="true"
            className={supportOpen ? "" : styles.flip}
          />
        </button>
        {supportOpen ? (
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Data</th>
                <th scope="col">Harus diunggah sebelum</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {supporting.map((row) => (
                <tr key={row.name}>
                  <td>{row.name}</td>
                  <td>{row.before}</td>
                  <td>
                    <span className={styles.pill}>Belum Diunggah</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </section>

      <div className={styles.footer}>
        <dl className={styles.meta}>
          <dt>Terakhir dikerjakan oleh:</dt>
          <dd>{LAST_USER}</dd>
          <dt>Terakhir dikerjakan pada:</dt>
          <dd>{formatTime(lastAt ?? null)}</dd>
        </dl>
        <Link href="/konsol/pengecekan-data" className={styles.continue}>
          Lanjutkan Proses
        </Link>
      </div>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        size="sm"
        dismissOnOverlay={false}
        title="Alirkan ke preview?"
        footer={
          <>
            <button
              type="button"
              className={`${ui.btn} ${ui.secondary}`}
              onClick={() => setConfirmOpen(false)}
            >
              Batal
            </button>
            <button
              type="button"
              className={`${ui.btn} ${ui.primary}`}
              onClick={startPreview}
            >
              Alirkan ke Preview
            </button>
          </>
        }
      >
        <p>
          Seluruh produsen sudah disetujui. Data Rapor Pendidikan {state.year}{" "}
          akan dialirkan ke preview.
        </p>
      </Dialog>

      <Dialog
        open={accessOpen}
        onClose={() => setAccessOpen(false)}
        size="sm"
        title="Anda tidak memiliki akses"
        footer={
          <button
            type="button"
            className={`${ui.btn} ${ui.primary}`}
            onClick={() => setAccessOpen(false)}
          >
            Mengerti
          </button>
        }
      >
        <p>Hanya Pusdatin yang berwenang yang dapat melakukan aksi ini.</p>
      </Dialog>
    </article>
  );
}
