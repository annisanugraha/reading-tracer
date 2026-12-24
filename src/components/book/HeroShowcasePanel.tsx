"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ReactLenis } from "lenis/react";
import type { LenisOptions } from "lenis";
import { m, useReducedMotion } from "framer-motion";
import { Book3D } from "@/components/book/Book3D";
import { useAtmosphere } from "@/components/providers/AtmosphereProvider";
import { EASE_ATELIER, REDUCED_FADE } from "@/lib/motionTokens";
import type { Book } from "@/lib/types";
import { formatAngka, formatTanggal, hitungProgress } from "@/lib/utils";

const DESKTOP_MEDIA_QUERY = "(min-width: 1024px)";

const SHOWCASE_LENIS_OPTIONS: LenisOptions = {
  lerp: 0.085,
  smoothWheel: true,
  syncTouch: false,
  autoRaf: true,
  respectReducedMotion: true,
};

function subscribeDesktop(callback: () => void): () => void {
  const mq = window.matchMedia(DESKTOP_MEDIA_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getDesktopSnapshot(): boolean {
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
}

function getDesktopServerSnapshot(): boolean {
  return false;
}

function selectActiveBooks(books: Book[]): Book[] {
  const sedang = books
    .filter((book) => book.status === "sedang-dibaca")
    .sort((a, b) =>
      (b.tanggalMulaiBaca ?? "").localeCompare(a.tanggalMulaiBaca ?? "")
    );
  if (sedang.length > 0) {
    return sedang.slice(0, 2);
  }
  const terbaru = [...books].sort((a, b) =>
    (b.tanggalDitambahkan ?? "").localeCompare(a.tanggalDitambahkan ?? "")
  );
  return terbaru.slice(0, 1);
}

function selectLatestReviewedBook(books: Book[]): Book | null {
  return (
    books
      .filter((book) => Boolean(book.review?.text?.trim()))
      .sort((a, b) =>
        (b.review?.updatedAt ?? "").localeCompare(a.review?.updatedAt ?? "")
      )[0] ?? null
  );
}

export interface HeroShowcasePanelProps {
  books: Book[];
  siap: boolean;
  statistik: {
    total: number;
    sedang: number;
    selesai: number;
  };
}

export function HeroShowcasePanel({
  books,
  siap,
  statistik,
}: HeroShowcasePanelProps) {
  const { motionPaused } = useAtmosphere();
  const prefersReduced = useReducedMotion();
  const reduceMotion = Boolean(prefersReduced || motionPaused);

  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot
  );

  const activeBooks = useMemo(() => selectActiveBooks(books), [books]);

  const isActiveReading = useMemo(
    () => books.some((book) => book.status === "sedang-dibaca"),
    [books]
  );

  const latestReviewedBook = useMemo(
    () => selectLatestReviewedBook(books),
    [books]
  );

  const chapterMotion = reduceMotion
    ? {
        initial: { opacity: 0.92 },
        whileInView: { opacity: 1 },
        transition: REDUCED_FADE,
      }
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        transition: { duration: 0.45, ease: EASE_ATELIER },
      };

  const content = (
    <div className="flex flex-col px-5 pb-16 pt-7 sm:px-8 sm:pt-9 lg:px-12 lg:pb-20 lg:pt-8">
      {/* ════ BAB 01: SEDANG DIBACA ════════════════════════════════ */}
      <section aria-label="Sedang dibaca" className="pb-12 lg:pb-16">
        <div className="mb-8 flex items-baseline justify-between gap-4">
          <p className="editorial-kicker">
            01 · {isActiveReading ? "Sedang Dibaca" : "Meja Baca"}
          </p>
          <span
            className="num-ticker font-mono text-[0.68rem] uppercase tracking-[0.12em]"
            style={{ color: "var(--ink-mid)" }}
          >
            {siap ? `${formatAngka(statistik.total)} jilid` : "memuat"}
          </span>
        </div>

        {!siap ? (
          <div
            className="flex min-h-[20rem] items-end py-8"
            style={{ borderBottom: "1px solid var(--hairline)" }}
            aria-busy="true"
          >
            <p
              className="font-mono text-[0.72rem] uppercase tracking-[0.14em]"
              style={{ color: "var(--ink-mid)" }}
            >
              Menyiapkan meja baca…
            </p>
          </div>
        ) : activeBooks.length === 0 ? (
          <div className="flex flex-col gap-8">
            <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-end sm:gap-10">
              <div className="shrink-0 py-2">
                <Book3D
                  size="lg"
                  flippable
                  judul="Jilid 00 — Meja Baca"
                  penulis="Reading Atelier"
                  totalHalaman={240}
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <span
                  className="inline-flex w-fit border px-2 py-0.5 font-mono text-[0.64rem] font-medium uppercase tracking-[0.16em]"
                  style={{
                    color: "var(--accent)",
                    borderColor: "var(--border-control)",
                  }}
                >
                  SPESIMEN
                </span>

                <h1
                  className="font-display text-[clamp(1.75rem,3vw,2.4rem)] font-normal leading-[1.08] tracking-[-0.025em]"
                  style={{ color: "var(--ink)", opacity: 1 }}
                >
                  Jilid 00 — Meja Baca
                </h1>

                <p
                  className="text-[0.9rem] leading-relaxed"
                  style={{ color: "var(--ink-mid)" }}
                >
                  Belum ada buku di rak ini. Klik sampul spesimen untuk
                  membukanya, atau mulai koleksi pertamamu.
                </p>

                {/* Bilah progres 1px kosong */}
                <div
                  className="mt-1 h-px w-full"
                  style={{ background: "var(--hairline)" }}
                  aria-hidden="true"
                />

                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <Link href="/koleksi" className="btn btn-ink">
                    <i className="ri-book-open-line" aria-hidden="true" />
                    Tambah Buku
                  </Link>
                  <Link href="/review" className="btn btn-paper">
                    <i className="ri-quill-pen-line" aria-hidden="true" />
                    Jurnal Review
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-[var(--hairline)]">
            {activeBooks.map((book, index) => {
              const pct = hitungProgress(book);
              const HeadingTag = index === 0 ? "h1" : "h2";

              return (
                <article
                  key={book.id}
                  className={
                    index === 0
                      ? "flex flex-col items-start gap-8 pb-10 sm:flex-row sm:items-end sm:gap-10"
                      : "flex flex-col items-start gap-8 pb-2 pt-10 sm:flex-row sm:items-end sm:gap-10"
                  }
                >
                  {/* Book3D telanjang tanpa kotak kartu */}
                  <Link
                    href={`/koleksi/${book.id}`}
                    aria-label={`Buka dossier ${book.judul}`}
                    className="shrink-0 py-2 focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-[var(--focus-ring)]"
                  >
                    <Book3D
                      size="lg"
                      cover={book.coverUrl}
                      judul={book.judul}
                      penulis={book.penulis}
                      totalHalaman={book.totalHalaman}
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                    <HeadingTag
                      className="font-display line-clamp-2 text-[clamp(1.65rem,2.8vw,2.35rem)] font-normal leading-[1.08] tracking-[-0.025em]"
                      style={{ color: "var(--ink)", opacity: 1 }}
                    >
                      {book.judul}
                    </HeadingTag>

                    <p
                      className="truncate text-[0.9rem]"
                      style={{ color: "var(--ink-mid)" }}
                    >
                      {book.penulis}
                    </p>

                    {/* Bilah progres 1px + angka tabular */}
                    <div className="mt-2 flex flex-col gap-2">
                      <div
                        className="h-px w-full overflow-hidden"
                        style={{ background: "var(--hairline)" }}
                        role="progressbar"
                        aria-valuenow={pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Progres membaca ${book.judul}: ${pct}%`}
                      >
                        <div
                          className="h-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            background: "var(--accent)",
                          }}
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2 font-mono text-[0.7rem]">
                        <span
                          className="num-ticker"
                          style={{ color: "var(--ink-mid)" }}
                        >
                          hal. {formatAngka(book.halamanTerbaca)} /{" "}
                          {formatAngka(book.totalHalaman)}
                        </span>
                        <span
                          className="num-ticker font-medium"
                          style={{ color: "var(--accent)" }}
                        >
                          {pct}%
                        </span>
                      </div>
                    </div>

                    {/* 2 aksi ringkas: Lanjut Baca / Dossier */}
                    <div className="mt-3 flex flex-wrap items-center gap-2.5">
                      <Link
                        href={`/koleksi/${book.id}`}
                        className="btn btn-ink"
                      >
                        <i className="ri-book-open-line" aria-hidden="true" />
                        Lanjut Baca
                      </Link>
                      <Link
                        href={`/koleksi/${book.id}`}
                        className="btn btn-paper"
                      >
                        <i className="ri-file-list-3-line" aria-hidden="true" />
                        Dossier
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <hr className="editorial-rule" />

      {/* ════ BAB 02: KESAN TERAKHIR ═══════════════════════════════ */}
      <m.section
        aria-label="Kesan terakhir"
        {...chapterMotion}
        viewport={{ once: true, amount: 0.25 }}
        className="py-12 lg:py-16"
      >
        <p className="editorial-kicker mb-6">02 · Kesan Terakhir</p>

        {latestReviewedBook?.review ? (
          <figure className="flex flex-col gap-6">
            <blockquote
              className="font-display hero-italic-safe line-clamp-5 text-[clamp(1.45rem,2.5vw,2.15rem)] font-light italic leading-[1.35] tracking-[-0.02em]"
              style={{ color: "var(--ink)" }}
            >
              “{latestReviewedBook.review.text.trim()}”
            </blockquote>

            <figcaption
              className="flex flex-wrap items-baseline justify-between gap-4 pt-4"
              style={{ borderTop: "1px solid var(--hairline)" }}
            >
              <div className="min-w-0">
                <Link
                  href={`/koleksi/${latestReviewedBook.id}`}
                  className="font-display text-[1.05rem] transition-colors duration-200 hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]"
                  style={{ color: "var(--ink)" }}
                >
                  {latestReviewedBook.judul}
                </Link>
                <p
                  className="text-[0.82rem]"
                  style={{ color: "var(--ink-mid)" }}
                >
                  {latestReviewedBook.penulis}
                </p>
              </div>

              <div className="flex items-center gap-3 font-mono text-[0.7rem]">
                {latestReviewedBook.review.rating > 0 && (
                  <span
                    className="num-ticker font-medium"
                    style={{ color: "var(--accent-rose)" }}
                  >
                    ★ {latestReviewedBook.review.rating.toFixed(1)}
                  </span>
                )}
                <span style={{ color: "var(--ink-mid)" }}>
                  {formatTanggal(latestReviewedBook.review.updatedAt)}
                </span>
              </div>
            </figcaption>
          </figure>
        ) : (
          <div className="flex flex-col gap-5">
            <blockquote
              className="font-display hero-italic-safe text-[clamp(1.45rem,2.4vw,2rem)] font-light italic leading-[1.38] tracking-[-0.02em]"
              style={{ color: "var(--ink)" }}
            >
              “Catatan bacaan, progres halaman, dan kesan yang ingin disimpan.”
            </blockquote>
            <div>
              <Link href="/review" className="editorial-link">
                <span>Tulis kesan pertama</span>
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </m.section>

      <hr className="editorial-rule" />

      {/* ════ BAB 03: PINTU KOLEKSI ════════════════════════════════ */}
      <m.section
        aria-label="Pintu koleksi"
        {...chapterMotion}
        viewport={{ once: true, amount: 0.25 }}
        className="pt-12 lg:pt-16"
      >
        <p className="editorial-kicker mb-5">03 · Pintu Koleksi</p>

        <h2 className="editorial-section-title text-balance">
          Seluruh rak, satu <em className="hero-italic-safe">napas</em>.
        </h2>

        <p
          className="num-ticker mt-4 font-mono text-[0.72rem] uppercase tracking-[0.12em]"
          style={{ color: "var(--ink-mid)" }}
        >
          {formatAngka(statistik.total)} buku · {formatAngka(statistik.sedang)}{" "}
          sedang dibaca · {formatAngka(statistik.selesai)} selesai
        </p>

        <nav
          aria-label="Navigasi ruang utama"
          className="mt-8 flex flex-col"
          style={{ borderTop: "1px solid var(--hairline)" }}
        >
          <Link
            href="/koleksi"
            className="group flex items-baseline justify-between gap-4 py-5 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]"
            style={{ borderBottom: "1px solid var(--hairline)" }}
          >
            <span
              className="font-display text-[clamp(1.5rem,2.6vw,2.1rem)] font-normal tracking-[-0.025em] transition-colors duration-200 group-hover:text-[var(--accent)]"
              style={{ color: "var(--ink)" }}
            >
              Koleksi Rak Buku
            </span>
            <span
              className="inline-flex items-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-[0.12em] transition-transform duration-200 group-hover:translate-x-1"
              style={{ color: "var(--ink-mid)" }}
            >
              Buka
              <i className="ri-arrow-right-line" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/review"
            className="group flex items-baseline justify-between gap-4 py-5 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]"
            style={{ borderBottom: "1px solid var(--hairline)" }}
          >
            <span
              className="font-display text-[clamp(1.5rem,2.6vw,2.1rem)] font-normal tracking-[-0.025em] transition-colors duration-200 group-hover:text-[var(--accent-rose)]"
              style={{ color: "var(--ink)" }}
            >
              Jurnal Review
            </span>
            <span
              className="inline-flex items-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-[0.12em] transition-transform duration-200 group-hover:translate-x-1"
              style={{ color: "var(--ink-mid)" }}
            >
              Baca
              <i className="ri-arrow-right-line" aria-hidden="true" />
            </span>
          </Link>
        </nav>
      </m.section>
    </div>
  );

  if (isDesktop && !reduceMotion) {
    return (
      <ReactLenis
        className="hero-showcase-scroll h-full overflow-y-auto overscroll-contain"
        options={SHOWCASE_LENIS_OPTIONS}
      >
        {content}
      </ReactLenis>
    );
  }

  return (
    <div className="hero-showcase-scroll h-auto overflow-visible lg:h-full lg:overflow-y-auto lg:overscroll-contain">
      {content}
    </div>
  );
}
