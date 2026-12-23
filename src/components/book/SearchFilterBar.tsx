"use client";

import { LayoutGroup, m, useReducedMotion } from "framer-motion";
import { useAtmosphere } from "@/components/providers/AtmosphereProvider";
import type { BookStatus } from "@/lib/types";
import { BOOK_STATUSES, STATUS_LABELS } from "@/lib/types";

export type SortOption = "terbaru" | "rating" | "judul";

export interface SearchFilterBarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;

  filterStatus: BookStatus[];
  onFilterStatusChange: (status: BookStatus[]) => void;

  filterGenre: string[];
  onFilterGenreChange: (genre: string[]) => void;

  genreOptions: string[];

  sort: SortOption;
  onSortChange: (sort: SortOption) => void;

  className?: string;
}

const SORT_LABELS: Record<SortOption, string> = {
  terbaru: "Terbaru",
  rating: "Rating Tertinggi",
  judul: "Judul A–Z",
};

function useSafeMotionPaused(): boolean {
  try {
    return useAtmosphere().motionPaused;
  } catch {
    return false;
  }
}

/**
 * SearchFilterBar — Struktur Swiss hairline terbuka ala arsip Mosby's Files:
 * input pencarian bergaris bawah tegas, tab indeks tipis ber-indikator layoutId,
 * dan kontrol urutan ringkas tanpa pembungkus kartu.
 */
export function SearchFilterBar({
  searchValue,
  onSearchChange,
  filterStatus,
  onFilterStatusChange,
  filterGenre,
  onFilterGenreChange,
  genreOptions,
  sort,
  onSortChange,
  className = "",
}: SearchFilterBarProps) {
  const prefersReduced = useReducedMotion();
  const motionPaused = useSafeMotionPaused();
  const reduceMotion = Boolean(prefersReduced || motionPaused);

  const indicatorTransition = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 380, damping: 32 };

  const toggleStatus = (s: BookStatus) => {
    if (filterStatus.includes(s)) {
      onFilterStatusChange(filterStatus.filter((x) => x !== s));
    } else {
      onFilterStatusChange([...filterStatus, s]);
    }
  };

  const toggleGenre = (g: string) => {
    if (filterGenre.includes(g)) {
      onFilterGenreChange(filterGenre.filter((x) => x !== g));
    } else {
      onFilterGenreChange([...filterGenre, g]);
    }
  };

  const primaryStatus =
    filterStatus.length > 0 ? filterStatus[filterStatus.length - 1] : null;
  const primaryGenre =
    filterGenre.length > 0 ? filterGenre[filterGenre.length - 1] : null;

  return (
    <section
      aria-label="Pencarian dan penyaringan koleksi"
      className={`flex flex-col ${className}`}
      style={{
        borderTop: "1px solid var(--hairline)",
        borderBottom: "1px solid var(--hairline)",
      }}
    >
      {/* ── Baris 1: Pencarian editorial & Kontrol urutan ──────── */}
      <div
        className="flex flex-col gap-5 py-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8"
        style={{ borderBottom: "1px solid var(--hairline)" }}
      >
        <div className="relative flex-1 min-w-0">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 flex items-center"
          >
            <i
              className="ri-search-line"
              style={{ fontSize: "0.98rem", color: "var(--ink-mid)" }}
            />
          </span>
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari judul atau penulis…"
            className="editorial-search-input"
            aria-label="Cari buku"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Bersihkan pencarian"
              className="absolute inset-y-0 right-0 my-auto flex h-7 w-7 items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              style={{ color: "var(--ink-mid)" }}
            >
              <i className="ri-close-line" style={{ fontSize: "1rem" }} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 shrink-0">
          <span className="editorial-kicker shrink-0">Urutkan</span>
          <div
            role="group"
            aria-label="Urutkan koleksi"
            className="flex flex-wrap items-center gap-1"
            style={{ borderBottom: "1px solid var(--hairline)" }}
          >
            <LayoutGroup id="koleksi-sort-tabs">
              {(Object.keys(SORT_LABELS) as SortOption[]).map((opt) => {
                const active = sort === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSortChange(opt)}
                    className="editorial-index-tab"
                  >
                    <span className="relative z-10">{SORT_LABELS[opt]}</span>
                    {active && (
                      <m.span
                        layoutId="koleksi-sort-indicator"
                        aria-hidden="true"
                        className="absolute inset-x-1 -bottom-px h-[2px]"
                        style={{ background: "var(--accent)" }}
                        transition={indicatorTransition}
                      />
                    )}
                  </button>
                );
              })}
            </LayoutGroup>
          </div>
        </div>
      </div>

      {/* ── Baris 2: Tab Indeks Status ─────────────────────────── */}
      <div
        className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-5"
        style={
          genreOptions.length > 0
            ? { borderBottom: "1px solid var(--hairline)" }
            : undefined
        }
      >
        <span className="editorial-kicker w-16 shrink-0">Status</span>
        <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
          <LayoutGroup id="koleksi-status-tabs">
            <button
              type="button"
              onClick={() => onFilterStatusChange([])}
              data-active={filterStatus.length === 0 ? "true" : undefined}
              className="editorial-index-tab"
            >
              <span className="relative z-10">Semua</span>
              {filterStatus.length === 0 && (
                <m.span
                  layoutId="koleksi-status-indicator"
                  aria-hidden="true"
                  className="absolute inset-x-1 bottom-0 h-[2px]"
                  style={{ background: "var(--ink)" }}
                  transition={indicatorTransition}
                />
              )}
            </button>

            {BOOK_STATUSES.map((s) => {
              const active = filterStatus.includes(s);
              const isPrimary = primaryStatus === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleStatus(s)}
                  aria-pressed={active}
                  className="editorial-index-tab"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{
                      background: active ? "var(--accent)" : "var(--hairline-strong)",
                    }}
                  />
                  <span className="relative z-10">{STATUS_LABELS[s]}</span>
                  {active && isPrimary && (
                    <m.span
                      layoutId="koleksi-status-indicator"
                      aria-hidden="true"
                      className="absolute inset-x-1 bottom-0 h-[2px]"
                      style={{ background: "var(--accent)" }}
                      transition={indicatorTransition}
                    />
                  )}
                  {active && !isPrimary && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-1 bottom-0 h-[2px]"
                      style={{ background: "var(--accent)" }}
                    />
                  )}
                </button>
              );
            })}
          </LayoutGroup>

          {filterStatus.length > 0 && (
            <button
              type="button"
              onClick={() => onFilterStatusChange([])}
              className="ml-1 px-2 py-1 font-mono text-[0.66rem] uppercase tracking-[0.12em] transition-colors hover:text-[var(--accent-rose)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              style={{ color: "var(--ink-mid)" }}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* ── Baris 3: Tab Indeks Genre ──────────────────────────── */}
      {genreOptions.length > 0 && (
        <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-5">
          <span className="editorial-kicker w-16 shrink-0">Genre</span>
          <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
            <LayoutGroup id="koleksi-genre-tabs">
              <button
                type="button"
                onClick={() => onFilterGenreChange([])}
                data-active={filterGenre.length === 0 ? "true" : undefined}
                className="editorial-index-tab"
              >
                <span className="relative z-10">Semua</span>
                {filterGenre.length === 0 && (
                  <m.span
                    layoutId="koleksi-genre-indicator"
                    aria-hidden="true"
                    className="absolute inset-x-1 bottom-0 h-[2px]"
                    style={{ background: "var(--ink)" }}
                    transition={indicatorTransition}
                  />
                )}
              </button>

              {genreOptions.map((g) => {
                const active = filterGenre.includes(g);
                const isPrimary = primaryGenre === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => toggleGenre(g)}
                    aria-pressed={active}
                    className="editorial-index-tab capitalize"
                  >
                    <span className="relative z-10">{g}</span>
                    {active && isPrimary && (
                      <m.span
                        layoutId="koleksi-genre-indicator"
                        aria-hidden="true"
                        className="absolute inset-x-1 bottom-0 h-[2px]"
                        style={{ background: "var(--accent-purple)" }}
                        transition={indicatorTransition}
                      />
                    )}
                    {active && !isPrimary && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-1 bottom-0 h-[2px]"
                        style={{ background: "var(--accent-purple)" }}
                      />
                    )}
                  </button>
                );
              })}
            </LayoutGroup>

            {filterGenre.length > 0 && (
              <button
                type="button"
                onClick={() => onFilterGenreChange([])}
                className="ml-1 px-2 py-1 font-mono text-[0.66rem] uppercase tracking-[0.12em] transition-colors hover:text-[var(--accent-rose)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                style={{ color: "var(--ink-mid)" }}
              >
                Reset
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
