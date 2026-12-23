"use client";

import Link from "next/link";
import { useMemo, useRef, type PointerEvent } from "react";
import {
  m,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import { useBooks } from "@/hooks/useBooks";
import { useAtmosphere } from "@/components/providers/AtmosphereProvider";
import { Book3D } from "@/components/book/Book3D";
import { formatAngka, formatTanggal, hitungProgress } from "@/lib/utils";
import type { Book } from "@/lib/types";

const EASE_ATELIER = [0.22, 1, 0.36, 1] as const;

const staggerList = (delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: delay } },
});

const revealItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE_ATELIER },
  },
};

/* ── Editorial Section Header ────────────────────────────────── */
function EditorialSectionHeader({
  kicker,
  title,
  href,
  linkLabel,
}: {
  kicker: string;
  title: React.ReactNode;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="editorial-kicker mb-2.5">{kicker}</p>
        <h2 className="editorial-section-title text-balance">{title}</h2>
      </div>
      {href && linkLabel && (
        <Link href={href} className="editorial-link shrink-0 self-start sm:self-end">
          <span>{linkLabel}</span>
          <i className="ri-arrow-right-line" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

/* ── Open Editorial Empty Notice (no card prison) ────────────── */
function EditorialEmpty({
  title,
  description,
  href,
  actionLabel,
}: {
  title: string;
  description: string;
  href?: string;
  actionLabel?: string;
}) {
  return (
    <div
      className="flex flex-col items-start justify-between gap-5 py-10 sm:flex-row sm:items-center"
      style={{
        borderTop: "1px solid var(--hairline)",
        borderBottom: "1px solid var(--hairline)",
      }}
    >
      <div className="max-w-lg">
        <p
          className="font-display text-[1.2rem] font-normal"
          style={{ color: "var(--ink)" }}
        >
          {title}
        </p>
        <p
          className="mt-1.5 text-[0.9rem] leading-relaxed"
          style={{ color: "var(--ink-mid)" }}
        >
          {description}
        </p>
      </div>
      {href && actionLabel && (
        <Link href={href} className="btn btn-ink shrink-0">
          <i className="ri-book-open-line" aria-hidden="true" />
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────── */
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

  const bukuTerbaru = useMemo(
    () =>
      [...books].sort((a, b) =>
        (b.tanggalDitambahkan ?? "").localeCompare(a.tanggalDitambahkan ?? "")
      )[0] ?? null,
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

  const heroBook = sedangDibaca[0] ?? bukuTerbaru;
  const isHeroActive = Boolean(sedangDibaca[0]);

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
        <p className="editorial-kicker">Menyiapkan ruang baca…</p>
      </div>
    );
  }

  const listInitial = reduceMotion ? false : "hidden";
  const itemProps = reduceMotion ? {} : { variants: revealItem };

  const statItems = [
    {
      label: "Total Buku",
      value: formatAngka(statistik.total),
      hint: `${formatAngka(statistik.selesai)} selesai`,
      accent: "var(--ink)",
    },
    {
      label: "Sedang Dibaca",
      value: formatAngka(statistik.sedang),
      hint: "Aktif sekarang",
      accent: "var(--accent)",
    },
    {
      label: "Selesai",
      value: formatAngka(statistik.selesai),
      hint: `${formatAngka(statistik.berhenti)} berhenti`,
      accent: "var(--accent-rose)",
    },
    {
      label: "Halaman Dibaca",
      value: formatAngka(statistik.totalHalamanDibaca),
      hint: "Sepanjang waktu",
      accent: "var(--ink)",
    },
    {
      label: "Rata-rata Rating",
      value: statistik.rataRating > 0 ? statistik.rataRating.toFixed(1) : "—",
      hint: statistik.rataRating > 0 ? "skala 5,0" : "belum ada review",
      accent: "var(--accent-purple)",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-28 pt-24 sm:px-8 sm:pt-32">
      {/* ════ 1. HERO SALON EDITORIAL (7fr : 5fr) ════════════════ */}
      <HeroSalon
        featuredBook={heroBook}
        isActiveReading={isHeroActive}
        statistik={statistik}
        reduceMotion={reduceMotion}
      />

      <hr className="editorial-rule my-14 sm:my-20" />

      {/* ════ 2. ANGKA STATISTIK EDITORIAL ═══════════════════════ */}
      <section aria-label="Statistik bacaan">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="editorial-kicker mb-2">01 · Ikhtisar Arsip</p>
            <h2 className="editorial-section-title">
              Angka dari <em>rakmu</em>
            </h2>
          </div>
          <p
            className="font-mono text-[0.72rem] uppercase tracking-[0.08em]"
            style={{ color: "var(--ink-mid)" }}
          >
            {formatAngka(statistik.mauDibaca)} menunggu dibaca
          </p>
        </div>

        <m.dl
          variants={reduceMotion ? undefined : staggerList()}
          initial={listInitial}
          whileInView={reduceMotion ? undefined : "show"}
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
          style={{
            borderTop: "1px solid var(--hairline)",
            borderBottom: "1px solid var(--hairline)",
          }}
        >
          {statItems.map((stat, idx) => (
            <m.div
              key={stat.label}
              {...itemProps}
              className={`flex min-w-0 flex-col justify-between gap-4 py-7 pr-4 sm:py-8 sm:pr-6 ${
                idx === 4 ? "col-span-2 sm:col-span-1" : ""
              } ${idx > 0 ? "lg:border-l lg:border-[var(--hairline)] lg:pl-6" : ""} ${
                idx % 2 === 1 ? "border-l border-[var(--hairline)] pl-4 sm:border-l-0 sm:pl-0" : ""
              } ${
                idx >= 2 ? "border-t border-[var(--hairline)] lg:border-t-0" : ""
              } ${
                idx === 1 || idx === 2 || idx === 4
                  ? "sm:border-l sm:border-[var(--hairline)] sm:pl-6"
                  : ""
              } ${idx === 3 ? "sm:border-t sm:border-[var(--hairline)] lg:border-t-0" : ""}`}
            >
              <dt className="editorial-kicker">{stat.label}</dt>
              <div>
                <dd
                  className="editorial-stat-figure num-ticker truncate"
                  style={{ color: stat.accent }}
                >
                  {stat.value}
                </dd>
                <p
                  className="mt-2 font-mono text-[0.68rem] tracking-[0.04em]"
                  style={{ color: "var(--ink-mid)" }}
                >
                  {stat.hint}
                </p>
              </div>
            </m.div>
          ))}
        </m.dl>
      </section>

      <hr className="editorial-rule my-14 sm:my-20" />

      {/* ════ 3. KURASI RAK TERBUKA — LEMBAR YANG TERBUKA ════════ */}
      <section aria-label="Sedang dibaca">
        <EditorialSectionHeader
          kicker="02 · Sedang Dibaca"
          title={
            <>
              Lembar yang <em>terbuka</em>
            </>
          }
          href="/koleksi?status=sedang-dibaca"
          linkLabel="Lihat semua"
        />

        {sedangDibaca.length === 0 ? (
          <EditorialEmpty
            title="Belum ada buku di rak ini."
            description="Tandai satu buku sebagai Sedang Dibaca untuk mulai mencatat progres halaman."
            href="/koleksi"
            actionLabel="Buka Koleksi"
          />
        ) : (
          <m.div
            variants={reduceMotion ? undefined : staggerList()}
            initial={listInitial}
            whileInView={reduceMotion ? undefined : "show"}
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3"
          >
            {sedangDibaca.map((book) => {
              const pct = hitungProgress(book);
              return (
                <m.article key={book.id} {...itemProps} className="min-w-0">
                  <Link
                    href={`/koleksi/${book.id}`}
                    className="group flex flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]"
                  >
                    {/* Naked Book3D standing above thin shelf rule */}
                    <div className="flex items-end justify-start pb-5 pt-2">
                      <Book3D
                        size="md"
                        cover={book.coverUrl}
                        judul={book.judul}
                        penulis={book.penulis}
                        totalHalaman={book.totalHalaman}
                      />
                    </div>
                    <div className="editorial-shelf-line" />

                    {/* Editorial metadata below shelf */}
                    <div className="mt-4 flex flex-col gap-1.5">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3
                          className="font-display line-clamp-1 text-[1.2rem] font-normal tracking-tight transition-colors duration-300 group-hover:text-[var(--accent)]"
                          style={{ color: "var(--ink)" }}
                        >
                          {book.judul}
                        </h3>
                        <span
                          className="num-ticker shrink-0 font-mono text-[0.72rem] font-medium"
                          style={{ color: "var(--accent)" }}
                        >
                          {pct}%
                        </span>
                      </div>

                      <p
                        className="truncate text-[0.84rem]"
                        style={{ color: "var(--ink-mid)" }}
                      >
                        {book.penulis}
                      </p>

                      {/* Hairline progress track */}
                      <div
                        className="mt-2 h-[2px] w-full overflow-hidden"
                        style={{ background: "var(--hairline)" }}
                      >
                        <div
                          className="h-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            background: "var(--accent)",
                          }}
                        />
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2 font-mono text-[0.68rem]">
                        <span
                          className="num-ticker"
                          style={{ color: "var(--ink-mid)" }}
                        >
                          hal. {formatAngka(book.halamanTerbaca)} /{" "}
                          {formatAngka(book.totalHalaman)}
                        </span>
                        <span
                          className="inline-flex items-center gap-1 uppercase tracking-[0.08em] transition-transform duration-300 group-hover:translate-x-0.5"
                          style={{ color: "var(--ink)" }}
                        >
                          Lanjut
                          <i
                            className="ri-arrow-right-line"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </div>
                  </Link>
                </m.article>
              );
            })}
          </m.div>
        )}
      </section>

      <hr className="editorial-rule my-14 sm:my-20" />

      {/* ════ 4. KURASI RAK TERBUKA — KISAH YANG USAI ════════════ */}
      <section aria-label="Baru selesai">
        <EditorialSectionHeader
          kicker="03 · Baru Selesai"
          title={
            <>
              Kisah yang <em>usai</em>
            </>
          }
          href="/review"
          linkLabel="Buka jurnal review"
        />

        {baruSelesai.length === 0 ? (
          <EditorialEmpty
            title="Belum ada buku di rak ini."
            description="Buku yang sudah ditandai selesai akan tersusun rapi di sini."
            href="/koleksi"
            actionLabel="Lihat Koleksi"
          />
        ) : (
          <m.div
            variants={reduceMotion ? undefined : staggerList(0.04)}
            initial={listInitial}
            whileInView={reduceMotion ? undefined : "show"}
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
          >
            {baruSelesai.map((book) => (
              <m.article key={book.id} {...itemProps} className="min-w-0">
                <Link
                  href={`/koleksi/${book.id}`}
                  className="group flex flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]"
                >
                  <div className="flex items-end justify-start pb-5 pt-2">
                    <Book3D
                      size="md"
                      cover={book.coverUrl}
                      judul={book.judul}
                      penulis={book.penulis}
                      totalHalaman={book.totalHalaman}
                    />
                  </div>
                  <div className="editorial-shelf-line" />

                  <div className="mt-4 flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3
                        className="font-display line-clamp-1 text-[1.18rem] font-normal tracking-tight transition-colors duration-300 group-hover:text-[var(--accent)]"
                        style={{ color: "var(--ink)" }}
                      >
                        {book.judul}
                      </h3>
                      {book.review?.rating ? (
                        <span
                          className="num-ticker shrink-0 font-mono text-[0.72rem] font-medium"
                          style={{ color: "var(--accent-rose)" }}
                          aria-label={`Rating ${book.review.rating} dari 5`}
                        >
                          ★ {book.review.rating.toFixed(1)}
                        </span>
                      ) : null}
                    </div>

                    <p
                      className="truncate text-[0.84rem]"
                      style={{ color: "var(--ink-mid)" }}
                    >
                      {book.penulis}
                    </p>

                    <div
                      className="mt-2 flex items-center justify-between gap-2 pt-2 font-mono text-[0.68rem]"
                      style={{ borderTop: "1px solid var(--hairline)" }}
                    >
                      <span style={{ color: "var(--ink-mid)" }}>
                        {book.tanggalSelesai
                          ? formatTanggal(book.tanggalSelesai)
                          : "Selesai"}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 uppercase tracking-[0.08em] transition-transform duration-300 group-hover:translate-x-0.5"
                        style={{ color: "var(--ink)" }}
                      >
                        Detail
                        <i className="ri-arrow-right-line" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              </m.article>
            ))}
          </m.div>
        )}
      </section>
    </div>
  );
}

/* ── Hero Salon: 7fr : 5fr asymmetric open layout ────────────── */
function HeroSalon({
  featuredBook,
  isActiveReading,
  statistik,
  reduceMotion,
}: {
  featuredBook: Book | null;
  isActiveReading: boolean;
  statistik: {
    total: number;
    sedang: number;
    selesai: number;
  };
  reduceMotion: boolean;
}) {
  const heroRef = useRef<HTMLElement>(null);

  /* Scroll-linked gentle vertical drift on the open 3D stage */
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const stageScrollY = useTransform(scrollYProgress, [0, 1], [0, 24]);

  /* Pointer-responsive tilt on the open 3D stage (idle net angle ≈ -16deg) */
  const pointerTiltY = useMotionValue(2);
  const pointerTiltX = useMotionValue(0);
  const smoothTiltY = useSpring(pointerTiltY, { stiffness: 140, damping: 24 });
  const smoothTiltX = useSpring(pointerTiltX, { stiffness: 140, damping: 24 });

  const handleStagePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerTiltY.set(2 + nx * 10);
    pointerTiltX.set(-ny * 6);
  };

  const handleStagePointerLeave = () => {
    pointerTiltY.set(2);
    pointerTiltX.set(0);
  };

  const progressPct = featuredBook ? hitungProgress(featuredBook) : 0;

  return (
    <section
      ref={heroRef}
      aria-label="Pembuka Editorial"
      className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[7fr_5fr] lg:gap-14"
    >
      {/* ── Panel Kiri (7fr): Editorial Typography & Hairline Metadata ── */}
      <div className="flex min-w-0 flex-col items-start">
        <p className="editorial-kicker mb-5">
          Reading Atelier · Arsip Pribadi · {formatAngka(statistik.total)} Jilid
        </p>

        {/* LCP H1: static opacity: 1, max 1 italic word with 1 accent color */}
        <h1 className="editorial-display text-balance" style={{ opacity: 1 }}>
          Ruang tenang untuk <em>bacaan</em> yang bertahan.
        </h1>

        <p
          className="mt-6 max-w-xl text-pretty text-[1rem] leading-relaxed sm:text-[1.06rem]"
          style={{ color: "var(--ink-mid)" }}
        >
          Catatan bacaan, progres halaman, dan kesan yang ingin disimpan.
        </p>

        {/* Hairline 1px metadata ledger */}
        <dl className="mt-8 w-full max-w-xl">
          <div className="editorial-meta-row">
            <dt className="editorial-kicker shrink-0">Sedang dibaca</dt>
            <dd
              className="truncate text-right font-display text-[1rem]"
              style={{ color: "var(--ink)" }}
            >
              {featuredBook ? featuredBook.judul : "Belum ada bacaan aktif"}
            </dd>
          </div>
          <div className="editorial-meta-row">
            <dt className="editorial-kicker shrink-0">Progres</dt>
            <dd
              className="num-ticker text-right font-mono text-[0.78rem]"
              style={{ color: "var(--ink)" }}
            >
              {featuredBook
                ? `hal. ${formatAngka(featuredBook.halamanTerbaca)} / ${formatAngka(
                    featuredBook.totalHalaman
                  )} · ${progressPct}%`
                : "—"}
            </dd>
          </div>
          <div className="editorial-meta-row">
            <dt className="editorial-kicker shrink-0">Koleksi aktif</dt>
            <dd
              className="num-ticker text-right font-mono text-[0.78rem]"
              style={{ color: "var(--ink-mid)" }}
            >
              {formatAngka(statistik.total)} buku ·{" "}
              {formatAngka(statistik.sedang)} sedang dibaca ·{" "}
              {formatAngka(statistik.selesai)} selesai
            </dd>
          </div>
        </dl>

        {/* 2 clean CTAs */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/koleksi" className="btn btn-ink">
            <i className="ri-book-open-line" aria-hidden="true" />
            Buka Koleksi
          </Link>
          <Link href="/review" className="btn btn-paper">
            <i className="ri-quill-pen-line" aria-hidden="true" />
            Jurnal Review
          </Link>
        </div>
      </div>

      {/* ── Panel Kanan (5fr): Open Naked Book3D Stage ── */}
      <div className="flex min-w-0 flex-col items-center lg:items-end">
        {featuredBook ? (
          <div
            className="flex w-full max-w-sm flex-col items-center lg:items-end"
            onPointerMove={handleStagePointerMove}
            onPointerLeave={handleStagePointerLeave}
          >
            <Link
              href={`/koleksi/${featuredBook.id}`}
              aria-label={`Buka detail ${featuredBook.judul}`}
              className="group flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-[var(--focus-ring)] lg:items-end"
            >
              <m.div
                style={
                  reduceMotion
                    ? undefined
                    : {
                        y: stageScrollY,
                        perspective: 1200,
                      }
                }
                className="flex items-center justify-center py-4 sm:py-6"
              >
                <m.div
                  style={
                    reduceMotion
                      ? undefined
                      : {
                          rotateY: smoothTiltY,
                          rotateX: smoothTiltX,
                        }
                  }
                >
                  <Book3D
                    size="lg"
                    cover={featuredBook.coverUrl}
                    judul={featuredBook.judul}
                    penulis={featuredBook.penulis}
                    totalHalaman={featuredBook.totalHalaman}
                  />
                </m.div>
              </m.div>

              <div className="editorial-shelf-line mt-4" />

              <div className="mt-4 flex w-full flex-col gap-1 text-center lg:text-right">
                <span className="editorial-kicker">
                  {isActiveReading ? "Pilihan Utama · Sedang Dibaca" : "Terbaru di Rak"}
                </span>
                <span
                  className="font-display line-clamp-2 text-[1.25rem] leading-snug transition-colors duration-300 group-hover:text-[var(--accent)]"
                  style={{ color: "var(--ink)" }}
                >
                  {featuredBook.judul}
                </span>
                <span
                  className="truncate text-[0.86rem]"
                  style={{ color: "var(--ink-mid)" }}
                >
                  {featuredBook.penulis}
                </span>
                <span
                  className="mt-2 inline-flex items-center justify-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] transition-transform duration-300 group-hover:translate-x-0.5 lg:justify-end"
                  style={{ color: "var(--accent)" }}
                >
                  Buka detail buku
                  <i className="ri-arrow-right-line" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </div>
        ) : (
          <div
            className="flex w-full max-w-sm flex-col items-start gap-4 py-8 lg:items-end lg:text-right"
            style={{
              borderTop: "1px solid var(--hairline)",
              borderBottom: "1px solid var(--hairline)",
            }}
          >
            <span className="editorial-kicker">Meja Baca Kosong</span>
            <p
              className="font-display text-[1.35rem] leading-snug"
              style={{ color: "var(--ink)" }}
            >
              Belum ada buku di rak ini.
            </p>
            <p className="text-[0.88rem]" style={{ color: "var(--ink-mid)" }}>
              Tambahkan buku pertama untuk menampilkannya di panggung utama.
            </p>
            <Link href="/koleksi" className="editorial-link mt-1">
              <span>Tambah di Koleksi</span>
              <i className="ri-arrow-right-line" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
