"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  m,
  useReducedMotion,
} from "framer-motion";
import { useBooks } from "@/hooks/useBooks";
import { useAtmosphere } from "@/components/providers/AtmosphereProvider";
import { ReviewCard } from "@/components/book/ReviewCard";
import { formatAngka } from "@/lib/utils";

type SortMode = "rating" | "terbaru";

const EASE_ATELIER = [0.22, 1, 0.36, 1] as const;

export default function ReviewPage() {
  const { books, siap } = useBooks();
  const { motionPaused } = useAtmosphere();
  const prefersReduced = useReducedMotion();
  const reduceMotion = Boolean(prefersReduced || motionPaused);
  const [sort, setSort] = useState<SortMode>("rating");

  const reviewed = useMemo(
    () =>
      books.filter(
        (b) => b.status === "selesai" && b.review && b.review.rating > 0
      ),
    [books]
  );

  const sorted = useMemo(() => {
    const arr = [...reviewed];
    if (sort === "rating") {
      arr.sort((a, b) => {
        const rDiff = (b.review?.rating ?? 0) - (a.review?.rating ?? 0);
        if (rDiff !== 0) return rDiff;
        return (b.review?.updatedAt ?? "").localeCompare(
          a.review?.updatedAt ?? ""
        );
      });
    } else {
      arr.sort((a, b) =>
        (b.review?.updatedAt ?? "").localeCompare(a.review?.updatedAt ?? "")
      );
    }
    return arr;
  }, [reviewed, sort]);

  const rataRating =
    reviewed.length === 0
      ? 0
      : reviewed.reduce((acc, b) => acc + (b.review?.rating ?? 0), 0) /
        reviewed.length;

  if (!siap) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <m.div
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={
              reduceMotion
                ? undefined
                : { duration: 2, repeat: Infinity, ease: "linear" }
            }
            className="h-7 w-7 rounded-full"
            style={{
              border: "1.5px solid var(--border-control)",
              borderTopColor: "var(--accent)",
            }}
          />
          <p className="editorial-kicker">Memuat jurnal review…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col px-4 pb-28 pt-24 sm:px-8 sm:pt-32">
      {/* ── Editorial Header & Rating Ledger ─────────────────── */}
      <header className="grid grid-cols-1 gap-8 pb-10 lg:grid-cols-12 lg:items-end lg:gap-10">
        <div className="min-w-0 lg:col-span-8">
          <p className="editorial-kicker mb-4">Jurnal Kritis · Arsip Ulasan</p>
          {/* Static opacity: 1 for LCP, max 1 italic word */}
          <h1
            className="editorial-display text-balance"
            style={{
              fontSize: "clamp(2.65rem, 5.4vw, 4.75rem)",
              opacity: 1,
            }}
          >
            Riwayat <em>review</em>
          </h1>
          <p
            className="mt-4 max-w-xl text-pretty text-[0.98rem] leading-relaxed"
            style={{ color: "var(--ink-mid)" }}
          >
            Catatan singkat setelah sampul terakhir ditutup.
          </p>
        </div>

        {/* Typographic average rating summary */}
        <div className="flex items-end justify-between gap-6 border-t border-[var(--hairline)] pt-5 lg:col-span-4 lg:justify-end lg:border-l lg:border-t-0 lg:border-[var(--hairline)] lg:pl-8 lg:pt-0">
          <div className="lg:text-right">
            <p className="editorial-kicker mb-1.5">Rata-rata Rating</p>
            <p
              className="editorial-stat-figure num-ticker"
              style={{ color: "var(--accent-rose)" }}
            >
              {rataRating > 0 ? rataRating.toFixed(1) : "—"}
              {rataRating > 0 && (
                <span
                  className="ml-1.5 font-mono text-[0.9rem] font-normal"
                  style={{ color: "var(--ink-mid)" }}
                >
                  / 5
                </span>
              )}
            </p>
          </div>
          <div
            className="pl-6 text-right"
            style={{ borderLeft: "1px solid var(--hairline)" }}
          >
            <p className="editorial-kicker mb-1.5">Tercatat</p>
            <p
              className="editorial-stat-figure num-ticker"
              style={{ color: "var(--ink)" }}
            >
              {formatAngka(reviewed.length)}
            </p>
          </div>
        </div>
      </header>

      {/* ── Hairline Control Strip ──────────────────────────── */}
      <div
        className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
        style={{ borderTop: "1px solid var(--hairline)" }}
      >
        <p
          className="font-mono text-[0.72rem] uppercase tracking-[0.08em]"
          style={{ color: "var(--ink-mid)" }}
        >
          {reviewed.length === 0
            ? "Belum ada ulasan tercatat"
            : `Menampilkan ${formatAngka(sorted.length)} ulasan`}
        </p>

        {reviewed.length > 0 && (
          <div
            role="group"
            aria-label="Urutkan ulasan"
            className="relative inline-flex items-center self-start p-1 sm:self-auto"
            style={{
              background: "var(--paper-soft)",
              border: "1px solid var(--border-control)",
              borderRadius: "9999px",
            }}
          >
            <LayoutGroup id="review-sort">
              {(
                [
                  { key: "rating", label: "Rating Tertinggi" },
                  { key: "terbaru", label: "Terbaru" },
                ] as { key: SortMode; label: string }[]
              ).map((opt) => {
                const active = sort === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSort(opt.key)}
                    className="relative px-4 py-1.5 font-sans text-[0.76rem] transition-colors"
                    style={{
                      fontWeight: active ? 600 : 500,
                      color: active ? "var(--btn-fg)" : "var(--ink-mid)",
                      zIndex: 1,
                    }}
                  >
                    {active && (
                      <m.span
                        layoutId="review-sort-active"
                        className="absolute inset-0 rounded-full"
                        style={{
                          background: "var(--btn-bg)",
                          boxShadow: "var(--shadow-btn-active)",
                        }}
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : {
                                type: "spring",
                                stiffness: 360,
                                damping: 30,
                              }
                        }
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </LayoutGroup>
          </div>
        )}
      </div>

      {/* ── Editorial Review Spreads ────────────────────────── */}
      {sorted.length === 0 ? (
        <div
          className="flex flex-col items-start justify-between gap-6 py-14 sm:flex-row sm:items-center"
          style={{
            borderTop: "1px solid var(--hairline)",
            borderBottom: "1px solid var(--hairline)",
          }}
        >
          <div className="max-w-lg">
            <p className="editorial-kicker mb-2">Halaman Kosong</p>
            <h2
              className="font-display text-[1.5rem] font-normal"
              style={{ color: "var(--ink)" }}
            >
              Belum ada ulasan yang ditulis.
            </h2>
            <p
              className="mt-2 text-[0.94rem] leading-relaxed"
              style={{ color: "var(--ink-mid)" }}
            >
              Tandai sebuah buku sebagai Selesai dan simpan kesan pertamamu di
              halaman detail buku.
            </p>
          </div>
          <Link href="/koleksi" className="btn btn-ink shrink-0">
            <i className="ri-book-open-line" aria-hidden="true" />
            Buka Koleksi
          </Link>
        </div>
      ) : (
        <section
          aria-label="Daftar ulasan buku"
          style={{ borderBottom: "1px solid var(--hairline)" }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {sorted.map((book) => (
              <m.div
                key={book.id}
                layout={!reduceMotion}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { duration: 0.4, ease: EASE_ATELIER }
                }
                exit={reduceMotion ? undefined : { opacity: 0 }}
              >
                <ReviewCard
                  cover={book.coverUrl}
                  judul={book.judul}
                  penulis={book.penulis}
                  totalHalaman={book.totalHalaman}
                  rating={book.review?.rating ?? 0}
                  teksReview={book.review?.text ?? ""}
                  tanggal={
                    book.review?.updatedAt ??
                    book.tanggalSelesai ??
                    book.tanggalDitambahkan
                  }
                  href={`/koleksi/${book.id}`}
                />
              </m.div>
            ))}
          </AnimatePresence>
        </section>
      )}

      {/* ── Footer Return Link ──────────────────────────────── */}
      <div className="mt-12 flex justify-start">
        <Link href="/" className="editorial-link">
          <i className="ri-arrow-left-line" aria-hidden="true" />
          <span>Kembali ke Atelier</span>
        </Link>
      </div>
    </div>
  );
}
