"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import {
  m,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import { useBooks } from "@/hooks/useBooks";
import { useAtmosphere } from "@/components/providers/AtmosphereProvider";
import { BookCard } from "@/components/book/BookCard";
import { StatCard } from "@/components/book/StatCard";
import { EmptyState } from "@/components/book/EmptyState";
import type { Book } from "@/lib/types";

/* ── Motion presets ─────────────────────────────────────────── */
const stagger = (delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: delay } },
});

const itemSpring: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 200, damping: 24 },
  },
};

/* ── Section heading ────────────────────────────────────────── */
function SectionHeading({
  eyebrow,
  title,
  href,
  linkLabel,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-6">
      <div>
        {eyebrow && <div className="eyebrow mb-2.5">{eyebrow}</div>}
        <h2 className="heading-section text-[1.55rem] sm:text-[1.8rem]">
          {title}
        </h2>
      </div>
      {href && linkLabel && (
        <Link href={href} className="section-link shrink-0">
          {linkLabel}
          <i className="ri-arrow-right-line" style={{ fontSize: "0.85rem" }} />
        </Link>
      )}
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────── */
export default function DashboardPage() {
  const { books, siap, statistik } = useBooks();
  const { motionPaused } = useAtmosphere();
  const prefersReduced = useReducedMotion();
  const reduceMotion = Boolean(prefersReduced || motionPaused);

  const sedangDibaca = useMemo(
    () =>
      books
        .filter((b) => b.status === "sedang-dibaca")
        .sort((a, b) =>
          (b.tanggalMulaiBaca ?? "").localeCompare(a.tanggalMulaiBaca ?? "")
        ),
    [books]
  );

  const baruSelesai = useMemo(
    () =>
      books
        .filter((b) => b.status === "selesai")
        .sort((a, b) =>
          (b.tanggalSelesai ?? "").localeCompare(a.tanggalSelesai ?? "")
        )
        .slice(0, 6),
    [books]
  );

  if (!siap) {
    return (
      <div className="flex min-h-dvh w-full flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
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
        <p className="label-meta opacity-80">Menyiapkan ruang baca…</p>
      </div>
    );
  }

  const listInitial = reduceMotion ? false : "hidden";
  const itemProps = reduceMotion ? {} : { variants: itemSpring };

  return (
    <>
      {/* ════ HERO (workspace-first, 2-col desktop) ════════════ */}
      <div className="mx-auto w-full max-w-6xl px-3 pt-24 sm:px-6 sm:pt-28">
        <HeroSection
          bukuAktif={sedangDibaca[0] ?? null}
          statistik={statistik}
          reduceMotion={reduceMotion}
        />
      </div>

      {/* ════ REST OF PAGE ════════════════════════════════════ */}
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-3 pb-24 sm:px-6">
        {/* ════ STATISTIK ═══════════════════════════════════ */}
        <section aria-label="Statistik">
          <SectionHeading
            eyebrow="Atelier Notes"
            title={
              <>
                Angka-angka <em>dari rakmu</em>
              </>
            }
          />
          <m.div
            variants={reduceMotion ? undefined : stagger()}
            initial={listInitial}
            whileInView={reduceMotion ? undefined : "show"}
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
          >
            <m.div {...itemProps}>
              <StatCard
                label="Total Buku"
                value={statistik.total}
                hint={`${statistik.selesai} selesai`}
                icon="ri-book-shelf-line"
                accent="pale"
              />
            </m.div>
            <m.div {...itemProps}>
              <StatCard
                label="Sedang Dibaca"
                value={statistik.sedang}
                hint="Aktif sekarang"
                icon="ri-book-open-line"
                accent="blue"
              />
            </m.div>
            <m.div {...itemProps}>
              <StatCard
                label="Selesai"
                value={statistik.selesai}
                hint={`${statistik.berhenti} berhenti`}
                icon="ri-checkbox-circle-line"
                accent="pink"
              />
            </m.div>
            <m.div {...itemProps}>
              <StatCard
                label="Halaman Dibaca"
                value={statistik.totalHalamanDibaca}
                hint="sepanjang waktu"
                icon="ri-file-text-line"
                accent="mauve"
              />
            </m.div>
            <m.div
              {...itemProps}
              className="col-span-2 sm:col-span-1"
            >
              <StatCard
                label="Rata-rata Rating"
                value={
                  statistik.rataRating > 0
                    ? `★ ${statistik.rataRating}`
                    : "—"
                }
                hint={
                  statistik.rataRating > 0
                    ? "dari reviewmu"
                    : "belum ada review"
                }
                icon="ri-star-half-line"
                accent="mute"
              />
            </m.div>
          </m.div>
        </section>

        {/* ════ SEDANG DIBACA ══════════════════════════════ */}
        <section aria-label="Sedang dibaca">
          <SectionHeading
            eyebrow="In Progress"
            title={
              <>
                Lembar yang <em>terbuka</em>
              </>
            }
            href="/koleksi?status=sedang-dibaca"
            linkLabel="Lihat semua"
          />
          {sedangDibaca.length === 0 ? (
            <EmptyState
              variant="books"
              title="Belum ada buku di rak ini."
              description="Tandai satu buku sebagai Sedang Dibaca untuk mulai mencatat progres halaman."
              action={
                <Link href="/koleksi" className="btn btn-ink">
                  <i className="ri-book-open-line" />
                  Buka Koleksi
                </Link>
              }
            />
          ) : (
            <m.div
              variants={reduceMotion ? undefined : stagger()}
              initial={listInitial}
              whileInView={reduceMotion ? undefined : "show"}
              viewport={{ once: true, margin: "-60px" }}
              className="grid grid-cols-1 gap-3 md:grid-cols-2"
            >
              {sedangDibaca.map((b) => (
                <m.div key={b.id} {...itemProps}>
                  <BookCard
                    cover={b.coverUrl}
                    judul={b.judul}
                    penulis={b.penulis}
                    status={b.status}
                    totalHalaman={b.totalHalaman}
                    halamanTerbaca={b.halamanTerbaca}
                    href={`/koleksi/${b.id}`}
                  />
                </m.div>
              ))}
            </m.div>
          )}
        </section>

        {/* ════ BARU SELESAI ═══════════════════════════════ */}
        <section aria-label="Baru selesai">
          <SectionHeading
            eyebrow="Recently Closed"
            title={
              <>
                Kisah yang <em>usai</em>
              </>
            }
            href="/review"
            linkLabel="Lihat review"
          />
          {baruSelesai.length === 0 ? (
            <EmptyState
              variant="review"
              title="Belum ada buku yang selesai dibaca."
              description="Buku yang sudah ditandai selesai akan tersusun rapi di sini."
            />
          ) : (
            <m.div
              variants={reduceMotion ? undefined : stagger(0.04)}
              initial={listInitial}
              whileInView={reduceMotion ? undefined : "show"}
              viewport={{ once: true, margin: "-60px" }}
              className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3"
            >
              {baruSelesai.map((b) => (
                <m.div key={b.id} {...itemProps}>
                  <BookCard
                    cover={b.coverUrl}
                    judul={b.judul}
                    penulis={b.penulis}
                    status={b.status}
                    rating={b.review?.rating}
                    href={`/koleksi/${b.id}`}
                  />
                </m.div>
              ))}
            </m.div>
          )}
        </section>
      </div>
    </>
  );
}

/* ── Hero — compact 2-column, calm, LCP-safe ────────────────── */
function HeroSection({
  bukuAktif,
  statistik,
  reduceMotion,
}: {
  bukuAktif: Book | null;
  statistik: {
    total: number;
    sedang: number;
    selesai: number;
  };
  reduceMotion: boolean;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 55, damping: 20 });
  const smy = useSpring(my, { stiffness: 55, damping: 20 });
  const blob2X = useTransform(smx, (v) => v * -0.5);
  const blob2Y = useTransform(smy, (v) => v * -0.5);

  useEffect(() => {
    if (reduceMotion) {
      mx.set(0);
      my.set(0);
      return;
    }

    const onMove = (e: MouseEvent) => {
      const el = heroRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      mx.set(x * 18);
      my.set(y * 18);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [mx, my, reduceMotion]);

  const liveMetaText = bukuAktif
    ? `Sedang dibaca · ${bukuAktif.judul} · hal. ${bukuAktif.halamanTerbaca}/${bukuAktif.totalHalaman}`
    : "Arsip bacaan pribadi";

  const activeProgress =
    bukuAktif && bukuAktif.totalHalaman > 0
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round((bukuAktif.halamanTerbaca / bukuAktif.totalHalaman) * 100)
          )
        )
      : 0;

  return (
    <section
      ref={heroRef}
      aria-label="Pembuka"
      className="relative mb-10 w-full overflow-hidden px-6 py-7 text-left sm:mb-12 sm:px-8 sm:py-9 lg:px-10 lg:py-10"
      style={{
        borderRadius: "1.125rem",
        border: "1px solid var(--hairline)",
        background:
          "linear-gradient(140deg, color-mix(in oklch, var(--sky-blob-1) 58%, transparent) 0%, color-mix(in oklch, var(--surface-elev) 84%, transparent) 48%, color-mix(in oklch, var(--sky-blob-2) 52%, transparent) 100%)",
        boxShadow: "var(--shadow-float)",
      }}
    >
      {/* Subtle decorative ambient blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <m.div
          style={
            reduceMotion
              ? { animationPlayState: "paused" }
              : { x: smx, y: smy }
          }
          className="blob-a morph-shape absolute -right-20 -top-20 h-[16rem] w-[16rem]"
        >
          <div
            className="h-full w-full"
            style={{
              background:
                "radial-gradient(circle, var(--sky-blob-3) 0%, transparent 68%)",
              filter: "blur(46px)",
              borderRadius: "inherit",
            }}
          />
        </m.div>
        <m.div
          style={
            reduceMotion
              ? { animationPlayState: "paused" }
              : { x: blob2X, y: blob2Y }
          }
          className="blob-b morph-shape absolute -bottom-24 left-1/3 h-[14rem] w-[14rem]"
        >
          <div
            className="h-full w-full"
            style={{
              background:
                "radial-gradient(circle, var(--sky-blob-2) 0%, transparent 68%)",
              filter: "blur(52px)",
              borderRadius: "inherit",
            }}
          />
        </m.div>
      </div>

      {/* Hero content — 2 columns on desktop, stacked cleanly on mobile/tablet */}
      <div className="relative z-10 grid grid-cols-1 items-center gap-7 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
        {/* Left column — direct opacity: 1 for LCP */}
        <div className="flex min-w-0 flex-col items-start">
          <p
            className="label-meta mb-3 max-w-full truncate"
            style={{ color: "var(--ink-mid)", letterSpacing: "0.1em" }}
          >
            {liveMetaText}
          </p>

          <h1
            className="heading-hero text-balance"
            style={{
              fontSize: "clamp(1.75rem, 3.4vw, 2.65rem)",
              lineHeight: 1.08,
              opacity: 1,
            }}
          >
            Ruang tenang untuk{" "}
            <em style={{ color: "var(--accent)" }}>bacaan</em> yang bertahan.
          </h1>

          <p
            className="mt-3.5 max-w-lg text-balance"
            style={{
              fontSize: "clamp(0.92rem, 1.08vw, 1.02rem)",
              lineHeight: 1.6,
              color: "var(--ink-mid)",
            }}
          >
            Mencatat halaman, merawat ulasan, satu bab demi satu bab.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <Link href="/koleksi" className="btn btn-ink">
              <i className="ri-book-open-line" style={{ fontSize: "1rem" }} />
              Buka Koleksi
            </Link>
            <Link href="/review" className="btn btn-paper">
              <i className="ri-quill-pen-line" style={{ fontSize: "1rem" }} />
              Lihat Review
            </Link>
          </div>
        </div>

        {/* Right column — companion card */}
        <div className="w-full min-w-0">
          {bukuAktif ? (
            <Link
              href={`/koleksi/${bukuAktif.id}`}
              className="group block w-full rounded-2xl p-4 sm:p-5 transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              style={{
                background: "var(--glass-base)",
                backdropFilter: "blur(18px)",
                WebkitBackdropFilter: "blur(18px)",
                border: "1px solid var(--hairline)",
                boxShadow: "var(--shadow-float)",
              }}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span
                  className="label-meta"
                  style={{ fontSize: "0.6rem", color: "var(--ink-mid)" }}
                >
                  Lanjut Baca
                </span>
                <span
                  className="num-ticker font-mono text-[0.68rem] font-medium"
                  style={{ color: "var(--accent)" }}
                >
                  {activeProgress}%
                </span>
              </div>

              <div className="flex items-center gap-4">
                {bukuAktif.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={bukuAktif.coverUrl}
                    alt={`Cover ${bukuAktif.judul}`}
                    className="h-20 w-14 shrink-0 rounded-md object-cover"
                    style={{ boxShadow: "var(--shadow-cover)" }}
                  />
                ) : (
                  <div
                    className="flex h-20 w-14 shrink-0 items-center justify-center rounded-md font-display text-lg italic"
                    style={{
                      background:
                        "linear-gradient(135deg, var(--badge-blue) 0%, var(--badge-purple) 100%)",
                      color: "var(--ink)",
                      border: "1px solid var(--hairline)",
                    }}
                    aria-hidden="true"
                  >
                    {bukuAktif.judul.slice(0, 1).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p
                    className="font-display line-clamp-2 text-[1.05rem] leading-snug"
                    style={{ color: "var(--ink)" }}
                  >
                    {bukuAktif.judul}
                  </p>
                  <p
                    className="mt-0.5 truncate text-[0.8rem]"
                    style={{ color: "var(--ink-mid)" }}
                  >
                    {bukuAktif.penulis}
                  </p>

                  <div className="mt-3">
                    <div
                      className="h-1.5 w-full overflow-hidden rounded-full"
                      style={{ background: "var(--paper-soft)" }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${activeProgress}%`,
                          background:
                            "linear-gradient(90deg, var(--accent), var(--accent-rose))",
                        }}
                      />
                    </div>
                    <p
                      className="num-ticker mt-1.5 font-mono text-[0.66rem]"
                      style={{ color: "var(--ink-mid)" }}
                    >
                      hal. {bukuAktif.halamanTerbaca}/{bukuAktif.totalHalaman}
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          ) : (
            <div
              className="w-full rounded-2xl p-5 sm:p-6"
              style={{
                background: "var(--glass-base)",
                backdropFilter: "blur(18px)",
                WebkitBackdropFilter: "blur(18px)",
                border: "1px solid var(--hairline)",
                boxShadow: "var(--shadow-float)",
              }}
            >
              <p
                className="label-meta mb-3.5"
                style={{ fontSize: "0.6rem", color: "var(--ink-mid)" }}
              >
                Ringkasan Atelier
              </p>

              <div className="grid grid-cols-3 py-1">
                <div className="px-3 py-2 text-center">
                  <div
                    className="num-ticker font-display text-[1.45rem] leading-none"
                    style={{ color: "var(--ink)" }}
                  >
                    {statistik.total}
                  </div>
                  <div
                    className="mt-1 font-mono text-[0.58rem] uppercase tracking-[0.1em]"
                    style={{ color: "var(--ink-mid)" }}
                  >
                    Total
                  </div>
                </div>
                <div
                  className="px-3 py-2 text-center"
                  style={{ borderLeft: "1px solid var(--hairline)" }}
                >
                  <div
                    className="num-ticker font-display text-[1.45rem] leading-none"
                    style={{ color: "var(--accent)" }}
                  >
                    {statistik.sedang}
                  </div>
                  <div
                    className="mt-1 font-mono text-[0.58rem] uppercase tracking-[0.1em]"
                    style={{ color: "var(--ink-mid)" }}
                  >
                    Aktif
                  </div>
                </div>
                <div
                  className="px-3 py-2 text-center"
                  style={{ borderLeft: "1px solid var(--hairline)" }}
                >
                  <div
                    className="num-ticker font-display text-[1.45rem] leading-none"
                    style={{ color: "var(--accent-rose)" }}
                  >
                    {statistik.selesai}
                  </div>
                  <div
                    className="mt-1 font-mono text-[0.58rem] uppercase tracking-[0.1em]"
                    style={{ color: "var(--ink-mid)" }}
                  >
                    Selesai
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <span
                  className="text-[0.8rem]"
                  style={{ color: "var(--ink-mid)" }}
                >
                  Siap memulai bacaan baru.
                </span>
                <Link
                  href="/koleksi"
                  className="shrink-0 font-mono text-[0.66rem] uppercase tracking-[0.12em] underline-offset-4 hover:underline"
                  style={{ color: "var(--accent)" }}
                >
                  Ke Koleksi →
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
