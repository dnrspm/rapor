"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { konsolStore } from "@/lib/konsol/store";
import type { Preset, SimOutcome } from "@/lib/konsol/pengecekan";
import { useKonsol } from "./useKonsol";
import ui from "./ui.module.css";
import styles from "./SimulationPanel.module.css";

const outcomes: { value: SimOutcome; label: string }[] = [
  { value: "lolos", label: "Lolos pengecekan" },
  { value: "error", label: "Error teknis" },
  { value: "gagal", label: "Gagal diperiksa sistem" },
  { value: "belum", label: "Data belum tersedia" },
];

const scenarios: { name: Preset; label: string }[] = [
  { name: "awal", label: "Awal (belum dialirkan)" },
  { name: "campuran", label: "Campuran" },
  { name: "disetujui", label: "Semua disetujui" },
];

/**
 * Bilah kontrol khusus prototipe, tampil di atas navbar. Hasil pengecekan asli
 * datang dari tim data, jadi di sini skenario dan hasilnya dipilih manual agar
 * semua status bisa dicoba.
 */
export function PrototypeBar() {
  const { state, dispatch } = useKonsol();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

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

  const small = `${ui.btn} ${ui.sm} ${ui.inverse}`;

  return (
    <div
      className={styles.bar}
      ref={rootRef}
      role="region"
      aria-label="Kontrol prototipe"
    >
      <div className={styles.row}>
        <span className={styles.tag}>Prototipe</span>
        <span className={styles.label}>Skenario</span>
        {scenarios.map((s) => (
          <button
            key={s.name}
            type="button"
            className={small}
            onClick={() => dispatch({ type: "preset", name: s.name })}
          >
            {s.label}
          </button>
        ))}
        <button
          type="button"
          className={small}
          onClick={() => konsolStore.reset()}
        >
          Reset
        </button>
        <span className={styles.label}>Kartu</span>
        {(
          [
            { value: "ringkas", label: "Ringkas" },
            { value: "prd", label: "Sesuai PRD" },
          ] as const
        ).map((o) => (
          <button
            key={o.value}
            type="button"
            className={`${small} ${state.cardLayout === o.value ? styles.on : ""}`}
            aria-pressed={state.cardLayout === o.value}
            onClick={() =>
              dispatch({ type: "config", patch: { cardLayout: o.value } })
            }
          >
            {o.label}
          </button>
        ))}
        <button
          type="button"
          className={`${small} ${styles.more}`}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
        >
          Pengaturan simulasi
          <ChevronDownIcon
            width={16}
            height={16}
            aria-hidden="true"
            className={open ? styles.flip : undefined}
          />
        </button>
      </div>

      {open ? (
        <div id={panelId} className={styles.panel}>
          <p className={styles.note}>
            Tentukan hasil pengecekan tiap produsen sebelum menekan Alirkan
            Data. Hasil asli datang dari tim data.
          </p>

          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Produsen</th>
                <th scope="col">Hasil pengecekan</th>
                <th scope="col">Data berubah</th>
              </tr>
            </thead>
            <tbody>
              {state.producers.map((p) => (
                <tr key={p.id}>
                  <th scope="row">{p.name}</th>
                  <td>
                    <select
                      aria-label={`Hasil pengecekan ${p.name}`}
                      className={styles.select}
                      value={p.sim}
                      onChange={(e) =>
                        dispatch({
                          type: "setProducer",
                          id: p.id,
                          patch: { sim: e.target.value as SimOutcome },
                        })
                      }
                    >
                      {outcomes.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Data ${p.name} berubah dari pengaliran sebelumnya`}
                      checked={p.dataBerubah}
                      onChange={(e) =>
                        dispatch({
                          type: "setProducer",
                          id: p.id,
                          patch: { dataBerubah: e.target.checked },
                        })
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className={styles.toggles}>
            <label>
              <input
                type="checkbox"
                checked={state.confirmed}
                onChange={(e) =>
                  dispatch({
                    type: "config",
                    patch: { confirmed: e.target.checked },
                  })
                }
              />
              Tahap Pengecekan Data sudah dikonfirmasi (terkunci)
            </label>
            <label>
              <input
                type="checkbox"
                checked={state.authorized}
                onChange={(e) =>
                  dispatch({
                    type: "config",
                    patch: { authorized: e.target.checked },
                  })
                }
              />
              Pengguna adalah Pusdatin yang berwenang
            </label>
            <label>
              Hasil pengaliran ke preview{" "}
              <select
                className={styles.select}
                value={state.previewSim}
                onChange={(e) =>
                  dispatch({
                    type: "config",
                    patch: {
                      previewSim: e.target.value as "berhasil" | "gagal",
                    },
                  })
                }
              >
                <option value="berhasil">Berhasil</option>
                <option value="gagal">Gagal</option>
              </select>
            </label>
            <button
              type="button"
              className={`${ui.btn} ${ui.sm} ${ui.secondary}`}
              onClick={() => dispatch({ type: "metadataBerubah" })}
            >
              Simulasikan metadata berubah
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
