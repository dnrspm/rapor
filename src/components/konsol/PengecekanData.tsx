"use client";

import Link from "next/link";
import { useEffect, useId, useState, type ReactNode } from "react";
import {
  ArrowPathIcon,
  ArrowTopRightOnSquareIcon,
  LockClosedIcon,
} from "@heroicons/react/24/outline";
import {
  approvedCount,
  decisionCount,
  formatClock,
  formatTime,
  isChecking,
  previewView,
  statusLabel,
  type Producer,
  type ProducerStatus,
} from "@/lib/konsol/pengecekan";
import { Dialog } from "./Dialog";
import { KonsolPageHeader } from "./PageHeader";
import { StatusBadge } from "./StatusBadge";
import { useKonsol } from "./useKonsol";
import ui from "./ui.module.css";
import styles from "./PengecekanData.module.css";

/**
 * Dashboard Kualitas Data. Sementara memakai halaman dummy; ganti dengan URL Looker yang sebenarnya;
 * filter Data Owner dan Tahun ditambahkan sebagai parameter.
 */
const LOOKER_URL = "/dummy-looker";

type DialogState =
  | { kind: "alirkan" }
  | { kind: "setujui"; id: string }
  | { kind: "tolak"; id: string }
  | { kind: "riwayat"; id: string }
  | { kind: "alasan"; id: string }
  | { kind: "akses" }
  | null;

const tone: Record<ProducerStatus, string> = {
  belum: styles.toneNeutral,
  diperiksa: styles.toneInfo,
  gagal: styles.tonePurple,
  error: styles.toneCritical,
  menunggu: styles.toneWarning,
  ditolak: styles.toneOrange,
  disetujui: styles.toneSuccess,
};

function message(p: Producer): ReactNode {
  switch (p.status) {
    case "belum":
      return "Data belum dialirkan.";
    case "diperiksa":
      return `Sedang dicek sistem sejak ${formatClock(p.checkStartedAt)}.`;
    case "gagal":
      return "Pengecekan gagal. Silakan periksa ulang.";
    case "error":
      return "Ada error teknis. Cek detailnya di Dashboard Looker.";
    case "menunggu":
      return "Data lolos pengecekan. Silakan tinjau substansinya.";
    case "ditolak":
      return (
        <>
          <strong>Alasan:</strong> {p.rejectReason}
        </>
      );
    case "disetujui":
      return "Data siap dialirkan ke preview.";
  }
}

export function PengecekanData() {
  const { state, dispatch } = useKonsol();
  const [dialog, setDialog] = useState<DialogState>(null);
  const [reason, setReason] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const reasonId = useId();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const total = state.producers.length;
  const approved = approvedCount(state);
  const decisions = decisionCount(state);
  const checking = isChecking(state);
  const view = previewView(state);
  const pending = state.producers.filter((p) => p.status !== "disetujui");
  const needAction = state.producers.filter(
    (p) =>
      p.status === "menunggu" || p.status === "gagal" || p.status === "error",
  ).length;
  const ringkas = state.cardLayout === "ringkas";
  // Waktu "Terakhir dialirkan" yang dipakai bersama (paling sering muncul).
  const counts = new Map<string, number>();
  for (const p of state.producers) {
    if (p.dialirkanAt) {
      counts.set(p.dialirkanAt, (counts.get(p.dialirkanAt) ?? 0) + 1);
    }
  }
  const commonAt =
    [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const [filter, setFilter] = useState<"semua" | "tindakan">("semua");
  const needsAction = (s: string) =>
    s === "menunggu" || s === "gagal" || s === "error";
  const shown =
    ringkas && filter === "tindakan"
      ? state.producers.filter((p) => needsAction(p.status))
      : state.producers;
  const target =
    dialog && "id" in dialog
      ? state.producers.find((p) => p.id === dialog.id)
      : undefined;

  const close = () => {
    setDialog(null);
    setReason("");
  };
  const now = () => new Date().toISOString();

  /** Aksi yang hanya boleh dilakukan Pusdatin yang berwenang. */
  const guarded = (action: () => void) => {
    if (!state.authorized) {
      setDialog({ kind: "akses" });
      return;
    }
    action();
  };

  const alirkan = () => {
    close();
    dispatch({ type: "alirkan", at: now() });
    setToast("Data dialirkan. Sistem sedang mengecek setiap produsen.");
  };

  const lookerHref = (p: Producer) =>
    `${LOOKER_URL}?data_owner=${encodeURIComponent(p.name)}&tahun=${state.year}`;

  const alirkanHint = state.confirmed
    ? "Tahap sudah dikonfirmasi. Pilih Ubah Data untuk mengalirkan ulang."
    : checking
      ? "Menunggu pengecekan sistem selesai."
      : null;

  return (
    <>
      <KonsolPageHeader
        eyebrow="Pengecekan Data"
        title="Data Rapor Pendidikan"
        image="/assets/konsol/img-magnifying-glass-identify.svg"
      />

      <div className={styles.content}>
        <div className={styles.year}>
          <label htmlFor="tahun-data" className={styles.yearLabel}>
            Pilih Konsol (Tahun Data)
          </label>
          <select
            id="tahun-data"
            className={styles.select}
            defaultValue={state.year}
          >
            <option value={state.year}>Rapor Pendidikan {state.year}</option>
          </select>
        </div>

        {state.confirmed ? (
          <div className={styles.locked} role="status">
            <LockClosedIcon width={24} height={24} aria-hidden="true" />
            <p>
              Proses Pengecekan Data telah berhasil dikonfirmasi pada{" "}
              <b>{formatTime(state.confirmedAt)}</b>. Pilih Ubah Data untuk
              mengalirkan atau menyetujui data lagi.
            </p>
            <button
              type="button"
              className={`${ui.btn} ${ui.secondary}`}
              onClick={() => dispatch({ type: "unlock" })}
            >
              Ubah Data
            </button>
          </div>
        ) : null}

        <section className={ui.panel} aria-labelledby="panel-alirkan">
          <div className={styles.panelMain}>
            <h2 id="panel-alirkan" className={ui.panelTitle}>
              Alirkan data dari Pusdatin
            </h2>
            <p className={ui.panelText}>
              Tarik data terbaru semua produsen. Sistem akan mengecek error
              teknis dan kecocokan metadata.
            </p>
            <div className={styles.progress}>
              <progress
                className={styles.bar}
                value={approved}
                max={total}
                aria-label="Produsen disetujui"
              />
              <p className={styles.summary}>
                <b>
                  {approved}/{total}
                </b>{" "}
                produsen disetujui
                {needAction > 0 ? (
                  <span className={styles.attention}>
                    {" "}
                    · {needAction} perlu tindakan
                  </span>
                ) : null}
              </p>
            </div>
          </div>
          <div className={styles.panelAction}>
            <button
              type="button"
              className={`${ui.btn} ${ui.ultimate}`}
              disabled={state.confirmed || checking}
              aria-describedby={alirkanHint ? "alirkan-hint" : undefined}
              onClick={() =>
                guarded(() =>
                  decisions > 0 ? setDialog({ kind: "alirkan" }) : alirkan(),
                )
              }
            >
              <ArrowPathIcon width={20} height={20} aria-hidden="true" />
              Alirkan Data
            </button>
            {alirkanHint ? (
              <p id="alirkan-hint" className={styles.hint}>
                {alirkanHint}
              </p>
            ) : null}
          </div>
        </section>

        {ringkas ? (
          <div
            className={styles.filters}
            role="group"
            aria-label="Filter kartu"
          >
            <button
              type="button"
              className={`${ui.btn} ${ui.sm} ${ui.secondary} ${filter === "semua" ? styles.filterOn : ""}`}
              aria-pressed={filter === "semua"}
              onClick={() => setFilter("semua")}
            >
              Semua ({total})
            </button>
            <button
              type="button"
              className={`${ui.btn} ${ui.sm} ${ui.secondary} ${filter === "tindakan" ? styles.filterOn : ""}`}
              aria-pressed={filter === "tindakan"}
              onClick={() => setFilter("tindakan")}
            >
              Perlu tindakan ({needAction})
            </button>
          </div>
        ) : null}

        <ul className={`${styles.grid} ${ringkas ? styles.gridSub : ""}`}>
          {shown.length === 0 ? (
            <li className={styles.empty}>
              Tidak ada produsen yang perlu tindakan.
            </li>
          ) : null}
          {shown.map((p) => {
            const decided = p.status === "disetujui" || p.status === "ditolak";
            const decisionLabel =
              p.status === "ditolak" ? "Ditolak" : "Disetujui";
            const noLookData = p.status === "belum" || p.status === "diperiksa";
            const attention = needsAction(p.status);
            const longReason =
              p.status === "ditolak" && (p.rejectReason?.length ?? 0) > 64;
            const actionsNode = (
              <div className={styles.actions}>
                {p.status === "gagal" ? (
                  <button
                    type="button"
                    className={`${ui.btn} ${ui.primary}`}
                    disabled={state.confirmed}
                    onClick={() =>
                      guarded(() => {
                        dispatch({
                          type: "periksaUlang",
                          id: p.id,
                          at: now(),
                        });
                        setToast(`${p.name} sedang diperiksa ulang.`);
                      })
                    }
                  >
                    Periksa Ulang
                  </button>
                ) : null}
                {p.status === "error" ? (
                  <a
                    className={`${ui.btn} ${ui.primary}`}
                    href={lookerHref(p)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Cek Detail Error
                    <ArrowTopRightOnSquareIcon
                      width={16}
                      height={16}
                      aria-hidden="true"
                    />
                    <span className={ui.srOnly}> (tab baru)</span>
                  </a>
                ) : null}
                {p.status === "menunggu" ? (
                  <>
                    <button
                      type="button"
                      className={`${ui.btn} ${ui.danger}`}
                      disabled={state.confirmed}
                      onClick={() =>
                        guarded(() => setDialog({ kind: "tolak", id: p.id }))
                      }
                    >
                      Tolak
                    </button>
                    <button
                      type="button"
                      className={`${ui.btn} ${ui.primary}`}
                      disabled={state.confirmed}
                      onClick={() =>
                        guarded(() => setDialog({ kind: "setujui", id: p.id }))
                      }
                    >
                      Setujui
                    </button>
                  </>
                ) : null}
              </div>
            );
            if (ringkas) {
              return (
                <li key={p.id} className={`${styles.card} ${styles.cardSub}`}>
                  <div className={styles.rHead}>
                    <div className={styles.cardHead}>
                      <h3 className={styles.name}>{p.name}</h3>
                      <div className={styles.badgeRow}>
                        <StatusBadge status={p.status} />
                      </div>
                    </div>
                    <div className={styles.msgBox}>
                      <p
                        className={`${styles.statusMsg} ${longReason ? styles.clamp1 : ""}`}
                      >
                        {message(p)}
                      </p>
                      {longReason ? (
                        <button
                          type="button"
                          className={`${ui.btn} ${ui.sm} ${ui.quiet} ${styles.moreBtn}`}
                          onClick={() =>
                            setDialog({ kind: "alasan", id: p.id })
                          }
                        >
                          Selengkapnya
                        </button>
                      ) : null}
                    </div>
                    <div className={styles.btnRow}>
                      <button
                        type="button"
                        className={`${ui.btn} ${ui.sm} ${ui.secondary}`}
                        disabled={p.history.length === 0}
                        onClick={() => setDialog({ kind: "riwayat", id: p.id })}
                      >
                        Tampilkan riwayat
                      </button>
                    </div>
                  </div>
                  <div className={styles.rDetail}>
                    <hr className={styles.sep} />
                    <dl className={styles.times}>
                      <div>
                        <dt>Dialirkan</dt>
                        <dd>{formatTime(p.dialirkanAt)}</dd>
                      </div>
                      <div>
                        <dt>Dicek sistem</dt>
                        <dd>{formatTime(p.dicekAt)}</dd>
                      </div>
                      <div>
                        <dt>Diputuskan oleh</dt>
                        <dd className={styles.wrap}>
                          {decided && p.decidedBy ? p.decidedBy : "-"}
                        </dd>
                      </div>
                      <div>
                        <dt>Diputuskan pada</dt>
                        <dd>{decided ? formatTime(p.decidedAt) : "-"}</dd>
                      </div>
                    </dl>
                  </div>
                  <div className={`${styles.rFoot} ${styles.footer}`}>
                    {noLookData ? (
                      <button
                        type="button"
                        className={`${ui.btn} ${ui.secondary}`}
                        disabled
                        title={
                          p.status === "belum"
                            ? "Alirkan data dulu untuk menampilkan data."
                            : "Data bisa ditampilkan setelah pengecekan selesai."
                        }
                      >
                        Tampilkan Data
                      </button>
                    ) : (
                      <a
                        className={`${ui.btn} ${ui.secondary}`}
                        href={lookerHref(p)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Tampilkan Data
                        <span className={ui.srOnly}> (tab baru)</span>
                      </a>
                    )}
                    {attention ? actionsNode : null}
                  </div>
                </li>
              );
            }
            return (
              <li key={p.id} className={styles.card}>
                <div className={styles.cardBody}>
                  <div className={styles.cardHead}>
                    <h3 className={styles.name}>{p.name}</h3>
                    <div className={styles.badgeRow}>
                      <StatusBadge status={p.status} />
                    </div>
                  </div>
                  {ringkas ? (
                    <dl className={styles.times}>
                      {p.dialirkanAt && p.dialirkanAt !== commonAt ? (
                        <div>
                          <dt>Dialirkan</dt>
                          <dd>{formatTime(p.dialirkanAt)}</dd>
                        </div>
                      ) : null}
                      <div>
                        <dt>Dicek sistem</dt>
                        <dd>{formatTime(p.dicekAt)}</dd>
                      </div>
                      {decided ? (
                        <div>
                          <dt>{decisionLabel} oleh</dt>
                          <dd className={styles.wrap}>
                            {p.decidedBy}
                            <span className={styles.sub}>
                              {formatTime(p.decidedAt)}
                            </span>
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                  ) : (
                    <dl className={styles.times}>
                      <div>
                        <dt>Terakhir dialirkan</dt>
                        <dd>{formatTime(p.dialirkanAt)}</dd>
                      </div>
                      <div>
                        <dt>Terakhir dicek sistem</dt>
                        <dd>{formatTime(p.dicekAt)}</dd>
                      </div>
                      {decided ? (
                        <>
                          <div>
                            <dt>{decisionLabel} oleh</dt>
                            <dd className={styles.wrap}>{p.decidedBy}</dd>
                          </div>
                          <div>
                            <dt>{decisionLabel} pada</dt>
                            <dd>{formatTime(p.decidedAt)}</dd>
                          </div>
                        </>
                      ) : null}
                    </dl>
                  )}
                  <p className={`${styles.callout} ${tone[p.status]}`}>
                    <span className={ui.srOnly}>{statusLabel[p.status]}: </span>
                    {message(p)}
                  </p>
                  {ringkas ? (
                    <div className={styles.links}>
                      {noLookData ? (
                        <span
                          className={styles.linkOff}
                          title={
                            p.status === "belum"
                              ? "Alirkan data dulu untuk menampilkan data."
                              : "Data bisa ditampilkan setelah pengecekan selesai."
                          }
                        >
                          Tampilkan Data
                        </span>
                      ) : (
                        <a
                          className={styles.linkA}
                          href={lookerHref(p)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Tampilkan Data
                          <ArrowTopRightOnSquareIcon
                            width={14}
                            height={14}
                            aria-hidden="true"
                          />
                          <span className={ui.srOnly}> (tab baru)</span>
                        </a>
                      )}
                      {p.history.length > 0 ? (
                        <button
                          type="button"
                          className={styles.link}
                          onClick={() =>
                            setDialog({ kind: "riwayat", id: p.id })
                          }
                        >
                          Tampilkan riwayat
                        </button>
                      ) : null}
                    </div>
                  ) : p.history.length > 0 ? (
                    <button
                      type="button"
                      className={styles.link}
                      onClick={() => setDialog({ kind: "riwayat", id: p.id })}
                    >
                      Tampilkan riwayat
                    </button>
                  ) : null}
                </div>

                {!ringkas ||
                p.status === "gagal" ||
                p.status === "error" ||
                p.status === "menunggu" ? (
                  <div className={styles.footer}>
                    {ringkas ? null : noLookData ? (
                      <button
                        type="button"
                        className={`${ui.btn} ${ui.secondary}`}
                        disabled
                        title={
                          p.status === "belum"
                            ? "Alirkan data dulu untuk menampilkan data."
                            : "Data bisa ditampilkan setelah pengecekan selesai."
                        }
                      >
                        Tampilkan Data
                      </button>
                    ) : (
                      <a
                        className={`${ui.btn} ${ui.secondary}`}
                        href={lookerHref(p)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Tampilkan Data
                        <span className={ui.srOnly}> (tab baru)</span>
                      </a>
                    )}
                    {actionsNode}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>

        <section className={ui.panel} aria-labelledby="panel-preview">
          <div>
            <h2 id="panel-preview" className={ui.panelTitle}>
              Alirkan ke preview:{" "}
              {view === "belum-bisa" ? "Belum bisa" : "Siap"}
            </h2>
            <p className={ui.panelText}>
              {view === "belum-bisa"
                ? `Semua produsen harus disetujui dulu. Belum disetujui: ${pending
                    .map((p) => p.name)
                    .join(", ")}.`
                : "Semua produsen sudah disetujui. Alirkan ke preview dari Beranda."}
            </p>
          </div>
          <Link href="/konsol" className={`${ui.btn} ${ui.secondary}`}>
            Buka Beranda
          </Link>
        </section>
      </div>

      {toast ? (
        <div className={styles.toast} role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}

      <Dialog
        open={dialog?.kind === "alirkan"}
        onClose={close}
        size="sm"
        dismissOnOverlay={false}
        title="Alirkan ulang semua data?"
        footer={
          <>
            <button
              type="button"
              className={`${ui.btn} ${ui.secondary}`}
              onClick={close}
            >
              Batal
            </button>
            <button
              type="button"
              className={`${ui.btn} ${ui.primary}`}
              onClick={alirkan}
            >
              Alirkan Data
            </button>
          </>
        }
      >
        <p>
          Semua data akan dicek ulang. {decisions} persetujuan/penolakan akan
          dibatalkan.
        </p>
      </Dialog>

      <Dialog
        open={dialog?.kind === "setujui"}
        onClose={close}
        size="sm"
        dismissOnOverlay={false}
        title={`Setujui data ${target?.name ?? ""}?`}
        footer={
          <>
            <button
              type="button"
              className={`${ui.btn} ${ui.secondary}`}
              onClick={close}
            >
              Batal
            </button>
            <button
              type="button"
              className={`${ui.btn} ${ui.primary}`}
              onClick={() => {
                if (target) {
                  dispatch({ type: "setujui", id: target.id, at: now() });
                  setToast(`Data ${target.name} disetujui.`);
                }
                close();
              }}
            >
              Setujui
            </button>
          </>
        }
      >
        <p>Data akan ditandai disetujui.</p>
      </Dialog>

      <Dialog
        open={dialog?.kind === "tolak"}
        onClose={close}
        size="sm"
        dismissOnOverlay={false}
        title={`Tolak data ${target?.name ?? ""}?`}
        footer={
          <>
            <button
              type="button"
              className={`${ui.btn} ${ui.secondary}`}
              onClick={close}
            >
              Batal
            </button>
            <button
              type="button"
              className={`${ui.btn} ${ui.destructive}`}
              disabled={!reason.trim()}
              onClick={() => {
                if (target) {
                  dispatch({ type: "tolak", id: target.id, at: now(), reason });
                  setToast(`Data ${target.name} ditolak.`);
                }
                close();
              }}
            >
              Tolak
            </button>
          </>
        }
      >
        <p>Tulis alasan agar produsen tahu apa yang perlu diperbaiki.</p>
        <div className={styles.field}>
          <label htmlFor={reasonId} className={styles.fieldLabel}>
            Alasan
          </label>
          <textarea
            id={reasonId}
            className={styles.textarea}
            rows={4}
            value={reason}
            required
            autoFocus
            onChange={(event) => setReason(event.target.value)}
          />
        </div>
      </Dialog>

      <Dialog
        open={dialog?.kind === "alasan"}
        onClose={close}
        size="sm"
        title={`Alasan penolakan ${target?.name ?? ""}`}
        footer={
          <button
            type="button"
            className={`${ui.btn} ${ui.secondary}`}
            onClick={close}
          >
            Tutup
          </button>
        }
      >
        <p className={styles.reasonFull}>{target?.rejectReason}</p>
      </Dialog>

      <Dialog
        open={dialog?.kind === "riwayat"}
        onClose={close}
        title={`Riwayat ${target?.name ?? ""}`}
        footer={
          <button
            type="button"
            className={`${ui.btn} ${ui.secondary}`}
            onClick={close}
          >
            Tutup
          </button>
        }
      >
        <ol className={styles.history}>
          {target?.history
            .slice()
            .reverse()
            .map((entry, index) => (
              <li key={`${entry.at}-${index}`}>
                <div className={styles.historyHead}>
                  {entry.status === "dibatalkan" ? (
                    <b>Dibatalkan</b>
                  ) : (
                    <StatusBadge status={entry.status} />
                  )}
                  <span>{formatTime(entry.at)}</span>
                </div>
                <p className={styles.historyBy}>{entry.by}</p>
                {entry.note ? (
                  <p className={styles.historyNote}>{entry.note}</p>
                ) : null}
              </li>
            ))}
        </ol>
      </Dialog>

      <Dialog
        open={dialog?.kind === "akses"}
        onClose={close}
        size="sm"
        title="Anda tidak memiliki akses"
        footer={
          <button
            type="button"
            className={`${ui.btn} ${ui.primary}`}
            onClick={close}
          >
            Mengerti
          </button>
        }
      >
        <p>Hanya Pusdatin yang berwenang yang dapat melakukan aksi ini.</p>
      </Dialog>
    </>
  );
}
