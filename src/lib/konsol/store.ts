import {
  initialState,
  reduce,
  type Action,
  type KonsolState,
} from "./pengecekan";

const KEY = "konsol-pengecekan-v5";
const DEFAULT = initialState();

let state: KonsolState = DEFAULT;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = { ...DEFAULT, ...JSON.parse(raw) };
  } catch {
    // data rusak: pakai keadaan awal
  }
}

/** Store kecil di luar React (dipakai lewat useSyncExternalStore) supaya state
 *  dibagi antar halaman konsol dan tersimpan di localStorage. */
export const konsolStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot() {
    load();
    return state;
  },
  getServerSnapshot() {
    return DEFAULT;
  },
  dispatch(action: Action) {
    load();
    const next = reduce(state, action);
    if (next === state) return;
    state = next;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // penyimpanan penuh atau dinonaktifkan: tetap jalan di memori
    }
    listeners.forEach((l) => l());
  },
  reset() {
    state = initialState();
    try {
      window.localStorage.removeItem(KEY);
    } catch {}
    listeners.forEach((l) => l());
  },
};
