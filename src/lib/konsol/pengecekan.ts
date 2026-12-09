/**
 * State dan aturan transisi untuk "Pengecekan Data" dan "Pengaliran ke Preview"
 * (PRD Improvement Pengecekan Data & Pengaliran ke Preview).
 *
 * Reducer murni: waktu (`at`) dikirim lewat action. Hasil pengecekan sebenarnya
 * datang dari tim data; di prototipe ini disimulasikan lewat `sim` per produsen.
 */

export type ProducerStatus =
  | "belum"
  | "diperiksa"
  | "gagal"
  | "error"
  | "menunggu"
  | "ditolak"
  | "disetujui";

export type SimOutcome = "lolos" | "error" | "gagal";

export type HistoryEntry = {
  at: string;
  status: ProducerStatus | "dibatalkan";
  by: string;
  note?: string;
};

export type Producer = {
  id: string;
  name: string;
  /** Data produsen sudah tersedia di Pusdatin. */
  hasData: boolean;
  /** Hasil pengecekan yang disimulasikan saat data dialirkan. */
  sim: SimOutcome;
  status: ProducerStatus;
  dialirkanAt: string | null;
  checkStartedAt: string | null;
  dicekAt: string | null;
  decidedAt: string | null;
  decidedBy: string | null;
  rejectReason: string | null;
  history: HistoryEntry[];
};

export type PreviewStatus = "idle" | "sedang" | "berhasil" | "gagal";

export type PreviewState = {
  status: PreviewStatus;
  startedAt: string | null;
  doneAt: string | null;
  by: string | null;
  /** Preview pernah berhasil tetapi data/metadata berubah sesudahnya. */
  stale: boolean;
};

export type KonsolState = {
  year: number;
  producers: Producer[];
  /** Tahap "Pengecekan Data" sudah dikonfirmasi (terkunci). */
  confirmed: boolean;
  confirmedAt: string | null;
  /** Pengguna adalah Pusdatin yang berwenang. */
  authorized: boolean;
  /** Hasil simulasi pengaliran ke preview. */
  previewSim: "berhasil" | "gagal";
  preview: PreviewState;
};

export const ACTOR = "adminkonsol1@testing.belajar.id";
export const SYSTEM = "Sistem";

export const statusLabel: Record<ProducerStatus, string> = {
  belum: "Belum Dialirkan",
  diperiksa: "Sedang Diperiksa Sistem",
  gagal: "Gagal Diperiksa Sistem",
  error: "Error Teknis",
  menunggu: "Menunggu Persetujuan Substansi",
  ditolak: "Substansi Ditolak",
  disetujui: "Disetujui",
};

const PRODUCER_NAMES = [
  "GTK PAUD",
  "GTK Dasmen",
  "Pusmendik PAUD",
  "Pusmendik Dasmen",
  "PDM PAUD",
  "PDM Dasmen",
];

const slug = (name: string) => name.toLowerCase().replace(/\s+/g, "-");

export type Preset = "campuran" | "lolos";

const presets: Record<Preset, { hasData: boolean; sim: SimOutcome }[]> = {
  // Skenario campuran seperti pada mockup PRD.
  campuran: [
    { hasData: true, sim: "lolos" },
    { hasData: true, sim: "lolos" },
    { hasData: true, sim: "lolos" },
    { hasData: true, sim: "error" },
    { hasData: false, sim: "lolos" },
    { hasData: true, sim: "gagal" },
  ],
  lolos: PRODUCER_NAMES.map(() => ({ hasData: true, sim: "lolos" as const })),
};

function makeProducers(preset: Preset): Producer[] {
  return PRODUCER_NAMES.map((name, i) => ({
    id: slug(name),
    name,
    ...presets[preset][i],
    status: "belum",
    dialirkanAt: null,
    checkStartedAt: null,
    dicekAt: null,
    decidedAt: null,
    decidedBy: null,
    rejectReason: null,
    history: [],
  }));
}

const idlePreview: PreviewState = {
  status: "idle",
  startedAt: null,
  doneAt: null,
  by: null,
  stale: false,
};

export function initialState(preset: Preset = "campuran"): KonsolState {
  return {
    year: 2027,
    producers: makeProducers(preset),
    confirmed: false,
    confirmedAt: null,
    authorized: true,
    previewSim: "berhasil",
    preview: idlePreview,
  };
}

export type Action =
  | { type: "alirkan"; at: string }
  | { type: "resolve"; id: string; at: string }
  | { type: "periksaUlang"; id: string; at: string }
  | { type: "setujui"; id: string; at: string }
  | { type: "tolak"; id: string; at: string; reason: string }
  | { type: "alirkanPreview"; at: string }
  | { type: "resolvePreview"; at: string }
  | { type: "unlock" }
  | { type: "metadataBerubah" }
  | {
      type: "config";
      patch: Partial<Pick<KonsolState, "confirmed" | "authorized" | "previewSim">>;
    }
  | { type: "setProducer"; id: string; patch: Partial<Pick<Producer, "sim" | "hasData">> }
  | { type: "preset"; name: Preset };

const mapProducer = (
  state: KonsolState,
  id: string,
  fn: (p: Producer) => Producer,
): KonsolState => ({
  ...state,
  producers: state.producers.map((p) => (p.id === id ? fn(p) : p)),
});

export function decisionCount(state: KonsolState) {
  return state.producers.filter((p) => p.status === "disetujui" || p.status === "ditolak")
    .length;
}

export function approvedCount(state: KonsolState) {
  return state.producers.filter((p) => p.status === "disetujui").length;
}

export const isChecking = (state: KonsolState) =>
  state.producers.some((p) => p.status === "diperiksa");

export type PreviewView = "belum-bisa" | "siap" | "sedang" | "berhasil" | "gagal";

export function previewView(state: KonsolState): PreviewView {
  if (state.preview.status !== "idle") return state.preview.status;
  return approvedCount(state) === state.producers.length ? "siap" : "belum-bisa";
}

export function reduce(state: KonsolState, action: Action): KonsolState {
  switch (action.type) {
    case "alirkan": {
      if (state.confirmed || isChecking(state)) return state;
      return {
        ...state,
        producers: state.producers.map((p) => {
          if (!p.hasData) return p;
          const decided = p.status === "disetujui" || p.status === "ditolak";
          const history: HistoryEntry[] = [...p.history];
          if (decided) {
            history.push({
              at: action.at,
              status: "dibatalkan",
              by: SYSTEM,
              note:
                p.status === "disetujui"
                  ? "Persetujuan dibatalkan karena pengaliran ulang"
                  : "Penolakan dibatalkan karena pengaliran ulang",
            });
          }
          history.push({ at: action.at, status: "diperiksa", by: ACTOR, note: "Data dialirkan" });
          return {
            ...p,
            status: "diperiksa",
            dialirkanAt: action.at,
            checkStartedAt: action.at,
            decidedAt: null,
            decidedBy: null,
            rejectReason: null,
            history,
          };
        }),
        preview: {
          ...idlePreview,
          stale: state.preview.stale || state.preview.status === "berhasil",
        },
      };
    }
    case "resolve":
      return mapProducer(state, action.id, (p) => {
        if (p.status !== "diperiksa") return p;
        const status: ProducerStatus =
          p.sim === "lolos" ? "menunggu" : p.sim === "error" ? "error" : "gagal";
        return {
          ...p,
          status,
          dicekAt: action.at,
          history: [...p.history, { at: action.at, status, by: SYSTEM }],
        };
      });
    case "periksaUlang":
      return mapProducer(state, action.id, (p) =>
        p.status !== "gagal" || state.confirmed
          ? p
          : {
              ...p,
              status: "diperiksa",
              checkStartedAt: action.at,
              history: [
                ...p.history,
                { at: action.at, status: "diperiksa", by: ACTOR, note: "Periksa ulang" },
              ],
            },
      );
    case "setujui":
      return mapProducer(state, action.id, (p) =>
        p.status !== "menunggu" || state.confirmed
          ? p
          : {
              ...p,
              status: "disetujui",
              decidedAt: action.at,
              decidedBy: ACTOR,
              rejectReason: null,
              history: [...p.history, { at: action.at, status: "disetujui", by: ACTOR }],
            },
      );
    case "tolak":
      return mapProducer(state, action.id, (p) =>
        p.status !== "menunggu" || state.confirmed || !action.reason.trim()
          ? p
          : {
              ...p,
              status: "ditolak",
              decidedAt: action.at,
              decidedBy: ACTOR,
              rejectReason: action.reason.trim(),
              history: [
                ...p.history,
                { at: action.at, status: "ditolak", by: ACTOR, note: action.reason.trim() },
              ],
            },
      );
    case "alirkanPreview":
      if (previewView(state) !== "siap" && previewView(state) !== "gagal") return state;
      return {
        ...state,
        preview: { ...idlePreview, status: "sedang", startedAt: action.at, by: ACTOR },
      };
    case "resolvePreview":
      if (state.preview.status !== "sedang") return state;
      return {
        ...state,
        preview: {
          ...state.preview,
          status: state.previewSim === "berhasil" ? "berhasil" : "gagal",
          doneAt: action.at,
          stale: false,
        },
      };
    case "metadataBerubah": {
      // Persetujuan lama tidak berlaku lagi: kembali ke menunggu persetujuan.
      const at = new Date().toISOString();
      return {
        ...state,
        producers: state.producers.map((p) =>
          p.status === "disetujui" || p.status === "ditolak"
            ? {
                ...p,
                status: "menunggu" as const,
                decidedAt: null,
                decidedBy: null,
                rejectReason: null,
                history: [
                  ...p.history,
                  {
                    at,
                    status: "dibatalkan" as const,
                    by: SYSTEM,
                    note: "Dibatalkan karena metadata berubah",
                  },
                ],
              }
            : p,
        ),
        preview: {
          ...idlePreview,
          stale: state.preview.status === "berhasil" || state.preview.stale,
        },
      };
    }
    case "unlock":
      return { ...state, confirmed: false, confirmedAt: null };
    case "config": {
      const next = { ...state, ...action.patch };
      if (action.patch.confirmed === true && !state.confirmed) {
        next.confirmedAt = new Date().toISOString();
      }
      if (action.patch.confirmed === false) next.confirmedAt = null;
      return next;
    }
    case "setProducer":
      return mapProducer(state, action.id, (p) => ({ ...p, ...action.patch }));
    case "preset":
      return { ...initialState(action.name), authorized: state.authorized, previewSim: state.previewSim };
  }
}

/** 09/12/2026 17:48 */
export function formatTime(iso: string | null) {
  if (!iso) return "–";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** 17:48 */
export function formatClock(iso: string | null) {
  if (!iso) return "–";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Lama simulasi pengecekan per produsen (ms); berbeda tipis agar terasa nyata. */
export const checkDuration = (index: number) => 2500 + index * 700;
export const PREVIEW_DURATION = 3000;
