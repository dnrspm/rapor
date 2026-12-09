import {
  CheckCircleIcon,
  ClockIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  MinusCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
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

const icon: Partial<Record<ProducerStatus, typeof CheckCircleIcon>> = {
  belum: MinusCircleIcon,
  gagal: ExclamationTriangleIcon,
  error: ExclamationCircleIcon,
  menunggu: ClockIcon,
  ditolak: XCircleIcon,
  disetujui: CheckCircleIcon,
};

/** Badge status produsen. Warna sesuai PRD: abu-abu, biru, ungu, merah, kuning, oranye, hijau. */
export function StatusBadge({ status }: { status: ProducerStatus }) {
  return (
    <span className={`${ui.badge} ${tone[status]}`}>
      {status === "diperiksa" ? (
        <span className={ui.spinner} aria-hidden="true" />
      ) : (
        (() => {
          const Icon = icon[status];
          return Icon ? (
            <Icon width={14} height={14} aria-hidden="true" />
          ) : null;
        })()
      )}
      {statusLabel[status]}
    </span>
  );
}
