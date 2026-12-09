"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  HELP_URL,
  highlights,
  improvementTip,
  rootCausePages,
  school,
  summaryIndicators,
  type SummaryIndicator,
} from "@/lib/summary";

const number = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
const levelName = { kurang: "Kurang", sedang: "Sedang", baik: "Baik" } as const;
const levelColor = { kurang: "red", sedang: "amber", baik: "green" } as const;

function statusText(i: SummaryIndicator) {
  const score = number.format(i.score);
  return i.percentMinimum
    ? `${levelName[i.level]} (${score}% peserta didik sudah mencapai kompetensi minimum)`
    : `${levelName[i.level]} · ${score}${i.unit ? ` ${i.unit}` : ""}`;
}

function Delta({ i }: { i: SummaryIndicator }) {
  const d = Math.round((i.score - i.previous) * 100) / 100;
  return (
    <p className="report-delta">
      <span className={d > 0 ? "report-up" : d < 0 ? "report-down" : "muted"}>
        {d !== 0 ? (
          <svg viewBox="0 0 24 24" className="ic" aria-hidden="true">
            <path
              d={
                d > 0
                  ? "M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z"
                  : "M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z"
              }
            />
          </svg>
        ) : (
          "−"
        )}
      </span>{" "}
      Capaian {d > 0 ? "naik" : d < 0 ? "turun" : "tidak berubah"}
      {d !== 0 ? (
        <>
          {" "}
          <b>{number.format(Math.abs(d))} poin</b>
        </>
      ) : null}{" "}
      dari tahun 2024
    </p>
  );
}

function YearSelect() {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(school.dataYear);
  const root = useRef<HTMLDivElement>(null);
  const years = [...school.availableYears, ...school.otherYears];

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="diagnosis-year-picker">
      <span className="year-select-label" id="diagnosis-data-year-label">
        Pilih Tahun Data
      </span>
      <div className="year-select" ref={root}>
        <button
          type="button"
          className="year-select-trigger"
          id="diagnosis-data-year"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby="diagnosis-data-year-label diagnosis-data-year"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="year-select-value">{year}</span>
          <svg className="year-select-caret" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 10l5 5 5-5z" />
          </svg>
        </button>
        <ul
          className="year-select-list"
          role="listbox"
          aria-labelledby="diagnosis-data-year-label"
          hidden={!open}
        >
          {years.map((v) => {
            const available = school.availableYears.includes(v);
            return (
              <li
                key={v}
                role="option"
                aria-selected={v === year}
                aria-disabled={available ? undefined : true}
                onClick={() => {
                  if (!available) return;
                  setYear(v);
                  setOpen(false);
                }}
              >
                {v}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function MeaningDialog({
  indicator,
  onClose,
}: {
  indicator: SummaryIndicator | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const i = indicator;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (indicator && !dialog.open) dialog.showModal();
    if (!indicator && dialog.open) dialog.close();
  }, [indicator]);

  return (
    <dialog
      ref={ref}
      id="report-dialog"
      className="report-dialog"
      tabIndex={-1}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div id="report-dialog-content">
        {i ? (
          <>
            <h2>{i.name}</h2>
            <p>{i.definition}</p>
            <div className="line" />
            <p>
              <b>
                Capaian {school.dataYear}: {number.format(i.score)} {i.unit}
              </b>
            </p>
            <p>{i.achievementDefinition}</p>
            <p>
              Kategori pada data referensi: <b>{levelName[i.level]}</b>.
            </p>
            {i.percentMinimum ? (
              <p>
                Persentase menunjukkan proporsi murid yang mencapai kompetensi
                minimum pada indikator ini.
              </p>
            ) : null}
            <p className="sub">
              Gunakan capaian ini bersama subindikator dan bukti dari sekolah
              untuk memahami area perbaikan.
            </p>
          </>
        ) : null}
      </div>
      <button type="button" className="primary" onClick={onClose}>
        Mengerti
      </button>
    </dialog>
  );
}

/** Halaman Ringkasan Rapor Pendidikan, mengikuti raporSituation() di platform-spmp. */
export function RingkasanView() {
  const router = useRouter();
  const [selected, setSelected] = useState<SummaryIndicator | null>(null);
  const headingId = useId();

  return (
    <section className="diagnosis-alternatives rapor-situation">
      <div className="rapor-band">
        <div className="rapor-banners" />
        <section className="diagnosis-school-summary" aria-label="Identitas sekolah">
          <div>
            <p className="diagnosis-summary-label">Rapor Pendidikan</p>
            <h2>{school.name}</h2>
            <dl>
              <dt>NPSN</dt>
              <dd>{school.npsn}</dd>
              <dt>Alamat</dt>
              <dd>{school.address}</dd>
              <dt>Kota/Provinsi</dt>
              <dd>{school.region}</dd>
            </dl>
          </div>
          <div className="diagnosis-school-side">
            <YearSelect />
            <div className="diagnosis-accreditation">
              <b>
                <svg className="accreditation-info" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
                </svg>
                Akreditasi
              </b>
              <span
                className="accreditation-badge"
                aria-label={`Akreditasi ${school.accreditation}`}
              >
                {school.accreditation}
              </span>
            </div>
          </div>
        </section>
      </div>

      <section className="diagnosis-overview-banner" aria-labelledby="diagnosis-overview-title">
        <h2 id="diagnosis-overview-title">
          Ringkasan kondisi Satuan Pendidikan Anda berdasarkan Rapor Pendidikan
          Tahun {school.dataYear}
        </h2>
        <div className="diagnosis-highlight-grid">
          {highlights.map((h) => (
            <article key={h.label}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="diagnosis-highlight-icon"
                src={h.icon}
                width={60}
                height={60}
                alt=""
                aria-hidden="true"
              />
              <div>
                <p>{h.label}</p>
                <h3>{h.value}</h3>
              </div>
            </article>
          ))}
        </div>
        <div className="diagnosis-improvement-tip">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/ringkasan/emoji-objects.svg"
            width={24}
            height={24}
            alt=""
            aria-hidden="true"
          />
          <div>
            <p>{improvementTip.title}</p>
            <b>{improvementTip.text}</b>
          </div>
        </div>
        <div className="diagnosis-overview-actions">
          <button
            type="button"
            onClick={() =>
              document
                .getElementById("report-indicators")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
          >
            Buka Seluruh Capaian Satdik Saya ↓
          </button>
          <p>
            Perlu panduan?{" "}
            <button
              type="button"
              className="diagnosis-guide-link"
              aria-label="Buka cara menggunakan Rapor Pendidikan dan PBD di tab baru"
              onClick={() => window.open(HELP_URL, "_blank", "noopener,noreferrer")}
            >
              Buka cara menggunakan Rapor Pendidikan &amp; PBD
            </button>
          </p>
        </div>
      </section>

      <section id="report-indicators" aria-labelledby={headingId}>
        <h2 id={headingId} className="diagnosis-indicators-title">
          Bagaimana situasi yang dihadapi oleh satuan pendidikan saya saat ini?
        </h2>
        <div className="diagnosis-reference-grid">
          {summaryIndicators.map((i) => (
            <article key={i.id} className="diagnosis-reference-card">
              <div className="diagnosis-reference-body">
                <h3>{i.name}</h3>
                <div className={`diagnosis-achievement ${levelColor[i.level]}`}>
                  {statusText(i)}
                </div>
                <Delta i={i} />
                <button
                  type="button"
                  className="diagnosis-meaning"
                  onClick={() => setSelected(i)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 4C6.5 4 2.2 8.4 1 12c1.2 3.6 5.5 8 11 8s9.8-4.4 11-8c-1.2-3.6-5.5-8-11-8Zm0 13a5 5 0 1 1 0-10 5 5 0 0 1 0 10Zm0-2a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
                  </svg>{" "}
                  Apa arti capaian saya?
                </button>
                <p className="diagnosis-rank-heading">
                  Dibandingkan satuan pendidikan lain
                </p>
                <div className="diagnosis-rank">
                  <p>
                    <strong>{i.rankProvince}</strong>
                    <span>di provinsi</span>
                  </p>
                  <p>
                    <strong>{i.rankNational}</strong>
                    <span>secara nasional</span>
                  </p>
                </div>
              </div>
              <div className="diagnosis-reference-footer">
                <button
                  type="button"
                  onClick={() => router.push(rootCausePages[i.id] ?? "/ringkasan")}
                >
                  Pelajari Akar Masalah
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <MeaningDialog indicator={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
