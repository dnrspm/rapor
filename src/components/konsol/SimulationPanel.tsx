"use client";

import { konsolStore } from "@/lib/konsol/store";
import type { SimOutcome } from "@/lib/konsol/pengecekan";
import { useKonsol } from "./useKonsol";
import ui from "./ui.module.css";
import styles from "./SimulationPanel.module.css";

const outcomes: { value: SimOutcome; label: string }[] = [
  { value: "lolos", label: "Lolos pengecekan" },
  { value: "error", label: "Error teknis" },
  { value: "gagal", label: "Gagal diperiksa sistem" },
];

/**
 * Kontrol khusus prototipe: hasil pengecekan asli datang dari tim data, jadi di
 * sini hasilnya dipilih manual agar semua status bisa dicoba.
 */
export function SimulationPanel() {
  const { state, dispatch } = useKonsol();

  return (
    <details className={styles.panel}>
      <summary className={styles.summary}>Kontrol simulasi (prototipe)</summary>
      <div className={styles.body}>
        <p className={styles.note}>
          Pilih hasil pengecekan setiap produsen sebelum menekan Alirkan Data. Hasil asli
          datang dari tim data.
        </p>

        <div className={styles.row}>
          <button
            type="button"
            className={`${ui.btn} ${ui.secondary}`}
            onClick={() => dispatch({ type: "preset", name: "campuran" })}
          >
            Skenario campuran
          </button>
          <button
            type="button"
            className={`${ui.btn} ${ui.secondary}`}
            onClick={() => dispatch({ type: "preset", name: "lolos" })}
          >
            Semua lolos
          </button>
          <button
            type="button"
            className={`${ui.btn} ${ui.secondary}`}
            onClick={() => dispatch({ type: "metadataBerubah" })}
          >
            Simulasikan metadata berubah
          </button>
          <button
            type="button"
            className={`${ui.btn} ${ui.secondary}`}
            onClick={() => konsolStore.reset()}
          >
            Reset semua
          </button>
        </div>

        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Produsen</th>
              <th scope="col">Data tersedia</th>
              <th scope="col">Hasil pengecekan</th>
            </tr>
          </thead>
          <tbody>
            {state.producers.map((p) => (
              <tr key={p.id}>
                <th scope="row">{p.name}</th>
                <td>
                  <input
                    type="checkbox"
                    aria-label={`Data ${p.name} tersedia`}
                    checked={p.hasData}
                    onChange={(e) =>
                      dispatch({
                        type: "setProducer",
                        id: p.id,
                        patch: { hasData: e.target.checked },
                      })
                    }
                  />
                </td>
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
                dispatch({ type: "config", patch: { confirmed: e.target.checked } })
              }
            />
            Tahap Pengecekan Data sudah dikonfirmasi (terkunci)
          </label>
          <label>
            <input
              type="checkbox"
              checked={state.authorized}
              onChange={(e) =>
                dispatch({ type: "config", patch: { authorized: e.target.checked } })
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
                  patch: { previewSim: e.target.value as "berhasil" | "gagal" },
                })
              }
            >
              <option value="berhasil">Berhasil</option>
              <option value="gagal">Gagal</option>
            </select>
          </label>
        </div>
      </div>
    </details>
  );
}
