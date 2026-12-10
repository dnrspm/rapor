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

/** "belum": setelah dicek, data produsen ternyata belum tersedia di Pusdatin. */
export type SimOutcome = "lolos" | "error" | "gagal" | "belum";

export type HistoryEntry = {
  at: string;
  status: ProducerStatus | "dibatalkan";
  by: string;
  note?: string;
};

/** Keputusan sebelum pengaliran ulang; dipulihkan bila data tidak berubah. */
export type PriorDecision = {
  status: "disetujui" | "ditolak";
  decidedAt: string | null;
  decidedBy: string | null;
  rejectReason: string | null;
};

export type Producer = {
  id: string;
  name: string;
  /** Hasil pengecekan yang disimulasikan saat data dialirkan. */
  sim: SimOutcome;
  /** Simulasi: data berbeda dari pengaliran sebelumnya. */
  dataBerubah: boolean;
  /** Keputusan yang berlaku sebelum pengaliran ulang berjalan. */
  prior: PriorDecision | null;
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
  /** Variasi tata letak kartu: ringkas (usulan UX) atau sesuai PRD (semua field per kartu). */
  cardLayout: "ringkas" | "prd";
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

/** Skenario awal, seperti pada prototipe produk. */
export type Preset = "awal" | "campuran" | "disetujui";

/** Hasil pengecekan simulasi saat data dialirkan; produsen lain lolos. */
const SIMS: SimOutcome[] = [
  "lolos",
  "lolos",
  "error",
  "lolos",
  "gagal",
  "lolos",
];

function makeProducers(preset: Preset): Producer[] {
  const today = new Date();
  /** Waktu hari ini pada jam dan menit tertentu (ISO). */
  const at = (h: number, m: number) => {
    const d = new Date(today);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  };
  const base = (name: string, i: number): Producer => ({
    id: slug(name),
    name,
    // Skenario awal: PDM Dasmen belum mengirim data, agar terlihat bahwa
    // sebuah produsen bisa tetap "Belum Dialirkan" setelah pengecekan.
    sim: preset === "awal" && i === SIMS.length - 1 ? "belum" : SIMS[i],
    dataBerubah: false,
    prior: null,
    status: "belum",
    dialirkanAt: null,
    checkStartedAt: null,
    dicekAt: null,
    decidedAt: null,
    decidedBy: null,
    rejectReason: null,
    history: [],
  });
  const flowed = (p: Producer, checked: string | null): Producer => ({
    ...p,
    dialirkanAt: at(8, 30),
    dicekAt: checked,
    history: [
      { at: at(8, 30), status: "diperiksa", by: ACTOR, note: "Data dialirkan" },
    ],
  });

  return PRODUCER_NAMES.map((name, i) => {
    const p = base(name, i);
    if (preset === "awal") return p;
    if (preset === "disetujui") {
      return {
        ...flowed(p, at(8, 42)),
        status: "disetujui" as const,
        decidedAt: at(10, 5),
        decidedBy: ACTOR,
        history: [
          {
            at: at(8, 30),
            status: "diperiksa" as const,
            by: ACTOR,
            note: "Data dialirkan",
          },
          { at: at(8, 42), status: "menunggu" as const, by: SYSTEM },
          { at: at(10, 5), status: "disetujui" as const, by: ACTOR },
        ],
      };
    }
    // Campuran: setiap status ada, kecuali yang sedang diperiksa berjalan sungguhan.
    switch (name) {
      case "GTK PAUD":
        return {
          ...flowed(p, at(8, 41)),
          status: "disetujui" as const,
          decidedAt: at(9, 20),
          decidedBy: ACTOR,
          history: [
            {
              at: at(8, 30),
              status: "diperiksa" as const,
              by: ACTOR,
              note: "Data dialirkan",
            },
            { at: at(8, 41), status: "menunggu" as const, by: SYSTEM },
            { at: at(9, 20), status: "disetujui" as const, by: ACTOR },
          ],
        };
      case "GTK Dasmen":
        return {
          ...flowed(p, at(8, 44)),
          status: "menunggu" as const,
          history: [
            {
              at: at(8, 30),
              status: "diperiksa" as const,
              by: ACTOR,
              note: "Data dialirkan",
            },
            { at: at(8, 44), status: "menunggu" as const, by: SYSTEM },
          ],
        };
      case "Pusmendik PAUD":
        return {
          ...flowed(p, at(8, 47)),
          status: "error" as const,
          history: [
            {
              at: at(8, 30),
              status: "diperiksa" as const,
              by: ACTOR,
              note: "Data dialirkan",
            },
            { at: at(8, 47), status: "error" as const, by: SYSTEM },
          ],
        };
      case "Pusmendik Dasmen":
        return {
          ...flowed(p, at(8, 45)),
          status: "ditolak" as const,
          decidedAt: at(9, 35),
          decidedBy: ACTOR,
          rejectReason: "Nilai indikator A.1 jenjang SMP turun lebih dari 40%.",
          history: [
            {
              at: at(8, 30),
              status: "diperiksa" as const,
              by: ACTOR,
              note: "Data dialirkan",
            },
            { at: at(8, 45), status: "menunggu" as const, by: SYSTEM },
            {
              at: at(9, 35),
              status: "ditolak" as const,
              by: ACTOR,
              note: "Nilai indikator A.1 jenjang SMP turun lebih dari 40%.",
            },
          ],
        };
      case "PDM PAUD":
        return {
          ...flowed(p, null),
          status: "gagal" as const,
          history: [
            {
              at: at(8, 30),
              status: "diperiksa" as const,
              by: ACTOR,
              note: "Data dialirkan",
            },
            { at: at(8, 36), status: "gagal" as const, by: SYSTEM },
          ],
        };
      default: {
        // PDM Dasmen: sedang diperiksa sejak sekarang, selesai lewat simulasi.
        const started = new Date().toISOString();
        return {
          ...p,
          status: "diperiksa" as const,
          dialirkanAt: started,
          checkStartedAt: started,
          history: [
            {
              at: started,
              status: "diperiksa" as const,
              by: ACTOR,
              note: "Data dialirkan",
            },
          ],
        };
      }
    }
  });
}

const idlePreview: PreviewState = {
  status: "idle",
  startedAt: null,
  doneAt: null,
  by: null,
  stale: false,
};

export function initialState(preset: Preset = "awal"): KonsolState {
  return {
    year: 2027,
    producers: makeProducers(preset),
    confirmed: false,
    confirmedAt: null,
    authorized: true,
    previewSim: "berhasil",
    cardLayout: "ringkas",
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
      patch: Partial<
        Pick<
          KonsolState,
          "confirmed" | "authorized" | "previewSim" | "cardLayout"
        >
      >;
    }
  | {
      type: "setProducer";
      id: string;
      patch: Partial<Pick<Producer, "sim" | "dataBerubah">>;
    }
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
  return state.producers.filter(
    (p) => p.status === "disetujui" || p.status === "ditolak",
  ).length;
}

export function approvedCount(state: KonsolState) {
  return state.producers.filter((p) => p.status === "disetujui").length;
}

export const isChecking = (state: KonsolState) =>
  state.producers.some((p) => p.status === "diperiksa");

export type PreviewView =
  "belum-bisa" | "siap" | "sedang" | "berhasil" | "gagal";

export function previewView(state: KonsolState): PreviewView {
  if (state.preview.status !== "idle") return state.preview.status;
  return approvedCount(state) === state.producers.length
    ? "siap"
    : "belum-bisa";
}

export function reduce(state: KonsolState, action: Action): KonsolState {
  switch (action.type) {
    case "alirkan": {
      if (state.confirmed || isChecking(state)) return state;
      return {
        ...state,
        producers: state.producers.map((p) => {
          const decided = p.status === "disetujui" || p.status === "ditolak";
          const history: HistoryEntry[] = [
            ...p.history,
            {
              at: action.at,
              status: "diperiksa",
              by: ACTOR,
              note: "Data dialirkan",
            },
          ];
          // Keputusan tidak langsung dibatalkan: ditentukan setelah dicek ulang.
          const prior: PriorDecision | null = decided
            ? {
                status: p.status as "disetujui" | "ditolak",
                decidedAt: p.decidedAt,
                decidedBy: p.decidedBy,
                rejectReason: p.rejectReason,
              }
            : null;
          return {
            ...p,
            status: "diperiksa",
            prior,
            dialirkanAt: action.at,
            checkStartedAt: action.at,
            dicekAt: null,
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
        const prior = p.prior;
        const cancelled = (note: string): HistoryEntry[] =>
          prior
            ? [
                {
                  at: action.at,
                  status: "dibatalkan",
                  by: SYSTEM,
                  note,
                },
              ]
            : [];
        // Data ternyata belum tersedia: kembali ke Belum Dialirkan.
        if (p.sim === "belum") {
          return {
            ...p,
            status: "belum",
            prior: null,
            dialirkanAt: null,
            checkStartedAt: null,
            dicekAt: null,
            history: [
              ...p.history,
              ...cancelled(
                prior?.status === "disetujui"
                  ? "Persetujuan dibatalkan karena data belum tersedia"
                  : "Penolakan dibatalkan karena data belum tersedia",
              ),
              {
                at: action.at,
                status: "belum",
                by: SYSTEM,
                note: "Data belum tersedia",
              },
            ],
          };
        }
        if (p.sim === "lolos") {
          // Data tidak berubah: keputusan sebelumnya tetap berlaku.
          if (prior && !p.dataBerubah) {
            return {
              ...p,
              status: prior.status,
              prior: null,
              dicekAt: action.at,
              decidedAt: prior.decidedAt,
              decidedBy: prior.decidedBy,
              rejectReason: prior.rejectReason,
              history: [
                ...p.history,
                {
                  at: action.at,
                  status: prior.status,
                  by: SYSTEM,
                  note: "Dicek ulang, tidak ada perubahan data",
                },
              ],
            };
          }
          return {
            ...p,
            status: "menunggu",
            prior: null,
            dicekAt: action.at,
            history: [
              ...p.history,
              ...cancelled(
                prior?.status === "disetujui"
                  ? "Persetujuan dibatalkan karena data berubah"
                  : "Penolakan dibatalkan karena data berubah",
              ),
              { at: action.at, status: "menunggu", by: SYSTEM },
            ],
          };
        }
        const status: ProducerStatus = p.sim === "error" ? "error" : "gagal";
        return {
          ...p,
          status,
          prior: null,
          // Pengecekan yang gagal tidak menghasilkan waktu "terakhir dicek".
          dicekAt: status === "gagal" ? null : action.at,
          history: [
            ...p.history,
            ...cancelled(
              prior?.status === "disetujui"
                ? "Persetujuan dibatalkan karena pengecekan ulang"
                : "Penolakan dibatalkan karena pengecekan ulang",
            ),
            { at: action.at, status, by: SYSTEM },
          ],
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
                {
                  at: action.at,
                  status: "diperiksa",
                  by: ACTOR,
                  note: "Periksa ulang",
                },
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
              history: [
                ...p.history,
                { at: action.at, status: "disetujui", by: ACTOR },
              ],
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
                {
                  at: action.at,
                  status: "ditolak",
                  by: ACTOR,
                  note: action.reason.trim(),
                },
              ],
            },
      );
    case "alirkanPreview":
      if (previewView(state) !== "siap" && previewView(state) !== "gagal")
        return state;
      return {
        ...state,
        preview: {
          ...idlePreview,
          status: "sedang",
          startedAt: action.at,
          by: ACTOR,
        },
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
      return {
        ...initialState(action.name),
        authorized: state.authorized,
        previewSim: state.previewSim,
        cardLayout: state.cardLayout,
      };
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
