"use client";

import { useState } from "react";
import { summaryIndicators } from "@/lib/summary";
import { SdIcon } from "./SdIcon";

const parts = [
  "1. Panduan Pemanfaatan Rapor & PBD",
  "2. Laporan Rapor Pendidikan",
  "2.1 Rekomendasi Keseluruhan",
  "2.2 Rekomendasi Prioritas",
  "3. Lembar Kerja RKT",
  "4. Lembar Kerja ARKAS",
];

const steps: [string, string][] = [
  [
    "Kumpulkan dan maknai data kondisi Satuan Pendidikan",
    "Gunakan data Rapor Pendidikan dan data penunjang lain yang relevan untuk memahami kondisi Satuan Pendidikan Anda.",
  ],
  [
    "Tetapkan perbaikan prioritas layanan Anda",
    "Penetapan prioritas dapat dilakukan lewat analisis mandiri atau dengan alat bantu rekomendasi PBD dari Kemendikbudristek.",
  ],
  [
    "Rencanakan upaya perbaikan layanan Anda",
    "Buatlah rencana perbaikan yang meliputi aspek pembelajaran, pengembangan profesional PTK, dan pengelolaan sumber daya.",
  ],
  [
    "Implementasi dan evaluasi hasilnya secara berkala",
    "Dalam penerapannya, Anda dapat menyesuaikan kembali perencanaan yang dibuat sesuai dengan kebutuhan.",
  ],
];

const YEARS = ["2025", "2024", "2023"];

/** Contoh unduhan: CSV berisi indikator pada data contoh. */
function downloadReport() {
  const rows = [
    ["Indikator", "Skor 2025", "Skor 2024", "Satuan", "Kategori"],
    ...summaryIndicators.map((i) => [i.name, i.score, i.previous, i.unit, i.level]),
  ];
  const csv =
    "﻿" +
    rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";"))
      .join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "rapor-pendidikan-sma-rakyat-3-2025.csv";
  link.click();
  URL.revokeObjectURL(url);
}

/** Halaman Unduh, mengikuti downloadsPage() di platform-spmp. */
export function UnduhView() {
  const [year, setYear] = useState("2025");
  const available = year === "2025";

  return (
    <section className="unduh-page">
      <div className="unduh-hero">
        <h1>Unduh Laporan Rapor Pendidikan</h1>
        <p>
          Unduh Rapor Pendidikan dan dapatkan rekomendasi Perencanaan Berbasis
          Data satuan pendidikan Anda.
        </p>
      </div>
      <article className="unduh-card">
        <section className="unduh-report" aria-labelledby="unduh-laporan">
          <h2 id="unduh-laporan" className="unduh-title">
            Laporan Rapor Pendidikan
          </h2>
          <p className="unduh-sub">
            Laporan akan terunduh dalam 1 file Excel yang terdiri dari 6 bagian:
          </p>
          <ul className="unduh-parts">
            {parts.map((t) => (
              <li key={t}>
                <SdIcon name="check" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <div className="unduh-input">
            <label className="sd-select">
              <span className="sd-field-label">Tahun</span>
              <span className="sd-select-box">
                <select value={year} onChange={(e) => setYear(e.target.value)}>
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <SdIcon name="arrow-drop-down" />
              </span>
            </label>
            <button
              type="button"
              className="sd-btn sd-btn-lg sd-btn-ultimate"
              disabled={!available}
              onClick={downloadReport}
            >
              Unduh Rapor Pendidikan
            </button>
          </div>
          {available ? null : (
            <div className="unduh-unavailable">
              <div className="sd-banner sd-banner-warning" role="status">
                <SdIcon name="warning" />
                <div className="sd-banner-body">
                  <p className="sd-banner-title">
                    Rapor Pendidikan tahun {year} belum tersedia
                  </p>
                  <p>Pilih tahun 2025 untuk mengunduh laporan pada prototipe ini.</p>
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="unduh-pbd" aria-labelledby="unduh-pbd">
          <div className="unduh-rule">
            <h2 id="unduh-pbd" className="unduh-heading">
              Tahapan Penerapan Perencanaan Berbasis Data
            </h2>
          </div>
          <p className="unduh-body">
            Berikut adalah gambaran umum 4 tahap melakukan PBD. Kumpulan materi
            panduan dan alat bantu terlengkap terkait pemanfaatan Rapor
            Pendidikan dan PBD dapat Anda temukan melalui tautan{" "}
            <a href="#" onClick={(e) => e.preventDefault()}>
              berikut
            </a>{" "}
            (diperbarui berkala).
          </p>
          <ol className="unduh-steps">
            {steps.map(([title, text], i) => (
              <li key={title}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/assets/spmp/langkah-${i + 1}.svg`}
                  width={276}
                  height={140}
                  alt=""
                />
                <div className="unduh-step-text">
                  <span className="unduh-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </article>
    </section>
  );
}
