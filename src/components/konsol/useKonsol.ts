"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  PREVIEW_DURATION,
  checkDuration,
  type Action,
  type KonsolState,
} from "@/lib/konsol/pengecekan";
import { konsolStore } from "@/lib/konsol/store";

export function useKonsol(): {
  state: KonsolState;
  dispatch: (action: Action) => void;
} {
  const state = useSyncExternalStore(
    konsolStore.subscribe,
    konsolStore.getSnapshot,
    konsolStore.getServerSnapshot,
  );
  return { state, dispatch: konsolStore.dispatch };
}

/** Menjalankan simulasi: pengecekan produsen dan pengaliran preview selesai
 *  setelah beberapa detik. Dipasang sekali di KonsolShell. */
export function useKonsolSimulation() {
  const { state, dispatch } = useKonsol();

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const now = Date.now();

    state.producers.forEach((p, index) => {
      if (p.status !== "diperiksa" || !p.checkStartedAt) return;
      const left = new Date(p.checkStartedAt).getTime() + checkDuration(index) - now;
      timers.push(
        setTimeout(
          () => dispatch({ type: "resolve", id: p.id, at: new Date().toISOString() }),
          Math.max(0, left),
        ),
      );
    });

    if (state.preview.status === "sedang" && state.preview.startedAt) {
      const left = new Date(state.preview.startedAt).getTime() + PREVIEW_DURATION - now;
      timers.push(
        setTimeout(
          () => dispatch({ type: "resolvePreview", at: new Date().toISOString() }),
          Math.max(0, left),
        ),
      );
    }

    return () => timers.forEach(clearTimeout);
  }, [state, dispatch]);
}
