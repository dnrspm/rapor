import { statusLabel, type ProducerStatus } from "@/lib/konsol/pengecekan";
import ui from "./ui.module.css";

const tone: Record<ProducerStatus, string> = {
  belum: ui.neutral,
  diperiksa: ui.info,
  gagal: ui.purple,
  error: ui.critical,
  menunggu: ui.warning,
  ditolak: ui.orange,
  disetujui: ui.success,
};

/** Badge status produsen. Warna sesuai PRD: abu-abu, biru, ungu, merah, kuning, oranye, hijau. */
export function StatusBadge({ status }: { status: ProducerStatus }) {
  return (
    <span className={`${ui.badge} ${tone[status]}`}>
      {status === "diperiksa" ? <span className={ui.spinner} aria-hidden="true" /> : null}
      {statusLabel[status]}
    </span>
  );
}
