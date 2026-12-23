"use client";

import Link from "next/link";
import { m, useReducedMotion } from "framer-motion";
import { useAtmosphere } from "@/components/providers/AtmosphereProvider";
import { Book3D } from "./Book3D";
import { formatTanggal } from "@/lib/utils";

export interface ReviewCardProps {
  cover?: string;
  judul: string;
  rating: number;
  teksReview: string;
  tanggal: string;
  penulis?: string;
  totalHalaman?: number;
  href?: string;
  cuplikanMaks?: number;
  className?: string;
}

const EASE_ATELIER = [0.22, 1, 0.36, 1] as const;

const STAR_PATH =
  "M12 2.5l2.95 5.98 6.6.96-4.78 4.66 1.13 6.58L12 17.34 6.1 20.68l1.13-6.58L2.45 9.44l6.6-.96L12 2.5z";

function useSafeMotionPaused(): boolean {
  try {
    return useAtmosphere().motionPaused;
  } catch {
    return false;
  }
}

function ekstrakKutipanPembuka(teks: string, maks: number): string {
  const bersih = teks.trim();
  if (!bersih) return "";
  const batas = Math.min(maks, 128);
  const cocokKalimat = bersih.match(/^[^.!?]+[.!?]/);
  if (cocokKalimat && cocokKalimat[0].length <= batas) {
    return cocokKalimat[0].trim();
  }
  if (bersih.length <= batas) return bersih;
  return bersih.slice(0, batas).trimEnd() + "…";
}

function formatTanggalLinimasa(iso: string): {
  hari: string;
  bulanTahun: string;
} {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return { hari: "—", bulanTahun: formatTanggal(iso) };
  }
  const hari = d.toLocaleDateString("id-ID", { day: "2-digit" });
  const bulanTahun = d.toLocaleDateString("id-ID", {
    month: "short",
    year: "numeric",
  });
  return { hari, bulanTahun };
}

/**
 * ReviewCard — Editorial 2-column review spread with vertical timeline marker,
 * ledger-style rating, expressive Fraunces opening quote, full reflection body,
 * and naked Book3D object linking to the book detail page.
 */
export function ReviewCard({
  cover,
  judul,
  rating,
  teksReview,
  tanggal,
  penulis,
  totalHalaman,
  href,
  cuplikanMaks = 128,
  className = "",
}: ReviewCardProps) {
  const prefersReduced = useReducedMotion();
  const motionPaused = useSafeMotionPaused();
  const reduceMotion = Boolean(prefersReduced || motionPaused);

  const kutipan = ekstrakKutipanPembuka(teksReview, cuplikanMaks);
  const { hari, bulanTahun } = formatTanggalLinimasa(tanggal);
  const ratingValid = Math.max(0, Math.min(5, rating));

  const bookIdentity = (
    <div className="group inline-flex items-center gap-5">
      <div className="shrink-0 py-1">
        <Book3D
          size="sm"
          cover={cover}
          judul={judul}
          penulis={penulis}
          totalHalaman={totalHalaman}
        />
      </div>
      <div className="min-w-0">
        <p className="editorial-kicker mb-1">Tentang Buku</p>
        <h3
          className="font-display line-clamp-2 text-[1.18rem] font-normal leading-snug tracking-tight transition-colors duration-300 group-hover:text-[var(--accent)]"
          style={{ color: "var(--ink)" }}
        >
          {judul}
        </h3>
        {penulis && (
          <p
            className="mt-0.5 truncate text-[0.84rem]"
            style={{ color: "var(--ink-mid)" }}
          >
            {penulis}
          </p>
        )}
        {href && (
          <span
            className="mt-2 inline-flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.1em] transition-transform duration-300 group-hover:translate-x-0.5"
            style={{ color: "var(--accent)" }}
          >
            Buka detail
            <i className="ri-arrow-right-line" aria-hidden="true" />
          </span>
        )}
      </div>
    </div>
  );

  return (
    <m.article
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: 0.55, ease: EASE_ATELIER }
      }
      className={`relative grid grid-cols-1 gap-8 py-10 sm:py-12 lg:grid-cols-12 lg:gap-10 ${className}`}
      style={{ borderTop: "1px solid var(--hairline)" }}
    >
      {/* ── Kolom Kiri (5 cols): Vertical Timeline + Ledger Rating + Pull-Quote ── */}
      <div className="relative flex min-w-0 gap-5 lg:col-span-5">
        {/* Vertical timeline rail */}
        <div
          className="relative flex w-14 shrink-0 flex-col items-start pt-1"
          aria-label={`Tanggal ulasan ${formatTanggal(tanggal)}`}
        >
          <span
            className="mb-2 h-2 w-2 rounded-full"
            style={{ background: "var(--accent)" }}
            aria-hidden="true"
          />
          <time dateTime={tanggal} className="flex flex-col">
            <span
              className="num-ticker font-display text-[1.45rem] font-light leading-none"
              style={{ color: "var(--ink)" }}
            >
              {hari}
            </span>
            <span
              className="mt-1 font-mono text-[0.64rem] uppercase tracking-[0.08em]"
              style={{ color: "var(--ink-mid)" }}
            >
              {bulanTahun}
            </span>
          </time>
          <span
            aria-hidden="true"
            className="mt-4 w-px flex-1"
            style={{ background: "var(--hairline)" }}
          />
        </div>

        {/* Ledger rating + expressive Fraunces italic pull-quote */}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div
            className="flex flex-wrap items-center justify-between gap-2 pb-3"
            style={{ borderBottom: "1px solid var(--hairline)" }}
          >
            <div
              className="inline-flex items-center gap-1"
              role="img"
              aria-label={`Rating ${ratingValid} dari 5`}
            >
              {Array.from({ length: 5 }, (_, idx) => {
                const filled = ratingValid >= idx + 1;
                return (
                  <svg
                    key={idx}
                    viewBox="0 0 24 24"
                    width="14"
                    height="14"
                    aria-hidden="true"
                    style={{
                      fill: filled ? "var(--accent-rose)" : "none",
                      stroke: filled
                        ? "var(--accent-rose)"
                        : "var(--border-control)",
                      strokeWidth: 1.6,
                    }}
                  >
                    <path d={STAR_PATH} />
                  </svg>
                );
              })}
            </div>
            <span
              className="num-ticker font-mono text-[0.72rem] tracking-[0.06em]"
              style={{ color: "var(--ink)" }}
            >
              {ratingValid.toFixed(1)}{" "}
              <span style={{ color: "var(--ink-mid)" }}>/ 5.0</span>
            </span>
          </div>

          {kutipan ? (
            <blockquote
              className="font-display text-[1.3rem] font-light italic leading-[1.35] tracking-[-0.015em] text-pretty sm:text-[1.48rem]"
              style={{ color: "var(--ink)" }}
            >
              &ldquo;{kutipan}&rdquo;
            </blockquote>
          ) : (
            <p
              className="font-display text-[1.15rem] font-light italic leading-snug"
              style={{ color: "var(--ink-mid)" }}
            >
              Ditandai selesai tanpa kutipan singkat.
            </p>
          )}
        </div>
      </div>

      {/* ── Kolom Kanan (7 cols): Full Reflection + Naked Book3D ── */}
      <div className="flex min-w-0 flex-col justify-between gap-8 lg:col-span-7 lg:border-l lg:border-[var(--hairline)] lg:pl-10">
        {teksReview.trim() ? (
          <p
            className="max-w-[60ch] text-[0.96rem] leading-[1.8] text-pretty"
            style={{ color: "var(--ink)" }}
          >
            {teksReview}
          </p>
        ) : (
          <p
            className="max-w-[54ch] text-[0.92rem] leading-relaxed"
            style={{ color: "var(--ink-mid)" }}
          >
            Belum ada catatan refleksi panjang untuk buku ini.
          </p>
        )}

        <div
          className="pt-6"
          style={{ borderTop: "1px solid var(--hairline)" }}
        >
          {href ? (
            <Link
              href={href}
              className="inline-block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]"
            >
              {bookIdentity}
            </Link>
          ) : (
            bookIdentity
          )}
        </div>
      </div>
    </m.article>
  );
}
