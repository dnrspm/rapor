"use client";

import { useState } from "react";
import { glossaryLetters, glossaryTerms } from "@/lib/glossary";
import { SdIcon } from "./SdIcon";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function Results({ query }: { query: string }) {
  const k = query.trim().toLowerCase();
  const hit = glossaryTerms.filter(
    (t) => !k || `${t.term} ${t.definition}`.toLowerCase().includes(k),
  );
  if (!hit.length) {
    return (
      <p className="gloss-empty" role="status">
        Tidak ada istilah untuk &quot;{query}&quot;. Periksa ejaan atau coba
        kata kunci lain.
      </p>
    );
  }
  return (
    <>
      {glossaryLetters.map((L) => {
        const items = hit.filter((t) => t.letter === L);
        if (k && !items.length) return null;
        return (
          <section key={L} className="gloss-group" id={`gloss-${L}`} aria-label={`Istilah huruf ${L}`}>
            <h2 className="gloss-letter">{L}</h2>
            <div className="gloss-list">
              {items.length ? (
                items.map((t, n) => (
                  <article key={`${t.term}-${n}`} className="gloss-item">
                    <h3>{t.term}</h3>
                    <p>{t.definition}</p>
                  </article>
                ))
              ) : (
                <p className="gloss-none">Tidak ada istilah yang diawali huruf {L}.</p>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}

/** Halaman Glosarium, mengikuti glossaryPage() di platform-spmp. */
export function GlosariumView() {
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");

  const jump = (L: string) => {
    const el = document.getElementById(`gloss-${L}`);
    if (!el) {
      setNotice(`Belum ada istilah yang diawali huruf ${L}.`);
      return;
    }
    setNotice("");
    el.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
  };

  return (
    <section className="gloss-page">
      <div className="gloss-hero">
        <h1>Glosarium</h1>
        <p>Temukan definisi dari istilah-istilah yang ada di Rapor Pendidikan.</p>
        <form className="gloss-form" role="search" onSubmit={(e) => e.preventDefault()}>
          <div className="gloss-search">
            <div className="sd-field">
              <label className="sd-field-label sd-sr-only" htmlFor="gloss-q">
                Cari istilah atau kata kunci
              </label>
              <div className="sd-field-row">
                <input
                  className="sd-input"
                  id="gloss-q"
                  type="text"
                  value={query}
                  placeholder="Cari istilah atau kata kunci"
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>
            <SdIcon name="search" />
          </div>
          <button type="submit" className="sd-btn sd-btn-lg sd-btn-ultimate">
            Cari
          </button>
        </form>
      </div>
      <nav className="gloss-letters" aria-label="Loncat ke huruf">
        {ALPHABET.map((L) => (
          <button
            key={L}
            type="button"
            className="sd-btn sd-btn-sm sd-btn-quiet gloss-letter-btn"
            aria-label={`Huruf ${L}`}
            onClick={() => jump(L)}
          >
            {L}
          </button>
        ))}
      </nav>
      <p className="sd-sr-only" role="status">
        {notice}
      </p>
      <div id="gloss-results" className="gloss-results">
        <Results query={query} />
      </div>
    </section>
  );
}
