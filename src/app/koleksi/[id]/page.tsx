"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  LayoutGroup,
  m,
  useReducedMotion,
} from "framer-motion";
import { useBooks } from "@/hooks/useBooks";
import { useAtmosphere } from "@/components/providers/AtmosphereProvider";
import { Book3D } from "@/components/book/Book3D";
import {
  BookForm,
  ConfirmDialog,
  RatingStars,
} from "@/components/book";
import {
  BOOK_STATUSES,
  STATUS_LABELS,
  type BookInput,
  type BookStatus,
} from "@/lib/types";
import {
  formatAngka,
  formatTanggal,
  hitungProgress,
} from "@/lib/utils";

const EASE_ATELIER = [0.22, 1, 0.36, 1] as const;

const STATUS_DOT_COLOR: Record<BookStatus, string> = {
  "sedang-dibaca": "var(--accent)",
  selesai: "var(--accent-rose)",
  "mau-dibaca": "var(--accent-purple)",
  berhenti: "var(--ink-mid)",
};

export default function DetailBukuPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;

  const {
    books,
    siap,
    ubah,
    hapus,
    updateProgress,
    updateStatus,
    simpanReview,
  } = useBooks();

  const { motionPaused } = useAtmosphere();
  const prefersReduced = useReducedMotion();
  const reduceMotion = Boolean(prefersReduced || motionPaused);

  const book = useMemo(() => books.find((b) => b.id === id), [books, id]);

  const innerPageId = useId();
  const [showEdit, setShowEdit] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [isCoverOpen, setIsCoverOpen] = useState(false);

  const bookId = book?.id ?? "";
  const [prevBookId, setPrevBookId] = useState(bookId);
  const bookKey = book ? `${book.id}:${book.halamanTerbaca}` : "";
  const [prevBookKey, setPrevBookKey] = useState(bookKey);
  const [progressInput, setProgressInput] = useState<string>(
    book ? book.halamanTerbaca.toString() : ""
  );

  if (bookId !== prevBookId) {
    setPrevBookId(bookId);
    setIsCoverOpen(false);
  }

  if (bookKey !== prevBookKey) {
    setPrevBookKey(bookKey);
    if (book) {
      setProgressInput(book.halamanTerbaca.toString());
    }
  }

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
          <p className="editorial-kicker">Memuat dossier…</p>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 pb-28 pt-24 sm:px-8 sm:pt-32">
        <Link href="/koleksi" className="editorial-link self-start">
          <i className="ri-arrow-left-line" aria-hidden="true" />
          <span>Kembali ke Koleksi</span>
        </Link>
        <div
          className="flex flex-col items-start justify-between gap-6 py-14 sm:flex-row sm:items-center"
          style={{
            borderTop: "1px solid var(--hairline)",
            borderBottom: "1px solid var(--hairline)",
          }}
        >
          <div className="max-w-lg">
            <p className="editorial-kicker mb-2">Arsip Tidak Ditemukan</p>
            <h1
              className="editorial-section-title"
              style={{ opacity: 1 }}
            >
              Buku tidak ditemukan
            </h1>
            <p
              className="mt-2 text-[0.95rem] leading-relaxed"
              style={{ color: "var(--ink-mid)" }}
            >
              Buku ini mungkin sudah dihapus atau alamat arsipnya tidak lagi tersedia.
            </p>
          </div>
          <Link href="/koleksi" className="btn btn-ink shrink-0">
            <i className="ri-book-open-line" aria-hidden="true" />
            Buka Koleksi
          </Link>
        </div>
      </div>
    );
  }

  const progress = hitungProgress(book);
  const isSelesai = book.status === "selesai";
  const hasReview = Boolean(book.review && book.review.rating > 0);

  const excerptText = book.review?.text?.trim()
    ? `“${book.review.text.trim()}”`
    : book.status === "selesai"
    ? "Bacaan ini telah selesai dicatat."
    : book.status === "sedang-dibaca"
    ? "Berjalan pelan, halaman demi halaman."
    : book.status === "mau-dibaca"
    ? "Menunggu waktu tenang untuk dibuka."
    : "Tersimpan sebagai jeda di rak pribadi.";

  function handleSaveProgress() {
    if (!book) return;
    const num = Number(progressInput);
    if (Number.isNaN(num)) return;
    updateProgress(book.id, num);
  }

  function handleChangeStatus(s: BookStatus) {
    if (!book) return;
    updateStatus(book.id, s);
  }

  function handleEditSubmit(data: BookInput) {
    if (!book) return;
    ubah(book.id, {
      judul: data.judul,
      penulis: data.penulis,
      genre: data.genre,
      totalHalaman: data.totalHalaman,
      status: data.status,
      coverUrl: data.coverUrl,
      tanggalMulaiBaca: data.tanggalMulaiBaca,
    });
    setShowEdit(false);
  }

  function handleSaveReview(rating: number, text: string) {
    if (!book) return;
    simpanReview(book.id, { rating, text });
    setShowReviewModal(false);
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-28 pt-24 sm:px-8 sm:pt-32">
      {/* ── Tata Letak Dossier 2 Kolom Asimetris (5fr : 7fr) ─── */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[5fr_7fr] lg:items-start lg:gap-16">
        {/* ══ KOLOM KIRI: Panggung Objek Book3D Sticky ═════════ */}
        <aside
          aria-label="Sampul dan pratinjau jilid buku"
          className="flex flex-col items-center lg:sticky lg:top-28 lg:self-start"
        >
          <div className="flex w-full max-w-[280px] flex-col items-center gap-5">
            <div className="py-2">
              <Book3D
                size="lg"
                cover={book.coverUrl}
                judul={book.judul}
                penulis={book.penulis}
                totalHalaman={book.totalHalaman}
                flippable
                isOpen={isCoverOpen}
                onOpenChange={setIsCoverOpen}
                innerId={innerPageId}
                innerContent={
                  <div className="flex h-full w-full flex-col gap-2.5 p-4 text-left">
                    <div className="flex flex-col gap-1">
                      <span
                        className="font-mono text-[0.58rem] uppercase tracking-[0.16em]"
                        style={{ color: "var(--ink-mid)" }}
                      >
                        Catatan Buku
                      </span>
                      <h2
                        className="font-display line-clamp-3 text-[0.95rem] font-normal leading-snug"
                        style={{ color: "var(--ink)" }}
                      >
                        {book.judul}
                      </h2>
                      <p
                        className="font-display line-clamp-1 text-[0.75rem] italic"
                        style={{ color: "var(--ink-mid)" }}
                      >
                        {book.penulis}
                      </p>
                    </div>

                    <span
                      aria-hidden="true"
                      className="h-px w-full"
                      style={{ background: "var(--hairline)" }}
                    />

                    <p
                      className="font-display line-clamp-3 text-[0.72rem] italic leading-relaxed"
                      style={{ color: "var(--ink-mid)" }}
                    >
                      {excerptText}
                    </p>

                    <div className="mt-auto flex flex-col gap-2">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="font-mono text-[0.56rem] uppercase tracking-[0.12em]"
                            style={{ color: "var(--ink-mid)" }}
                          >
                            Progres
                          </span>
                          <span
                            className="num-ticker font-mono text-[0.6rem]"
                            style={{ color: "var(--ink)" }}
                          >
                            {Math.round(progress)}%
                          </span>
                        </div>
                        <div
                          className="h-1.5 w-full overflow-hidden rounded-full"
                          style={{ background: "var(--paper-soft)" }}
                        >
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(100, Math.max(0, progress))}%`,
                              background: "var(--accent)",
                            }}
                          />
                        </div>
                        <span
                          className="num-ticker font-mono text-[0.58rem]"
                          style={{ color: "var(--ink-mid)" }}
                        >
                          {formatAngka(book.halamanTerbaca)} /{" "}
                          {formatAngka(book.totalHalaman)} hlm
                        </span>
                      </div>

                      <div
                        className="flex items-center justify-between gap-2 pt-2"
                        style={{ borderTop: "1px solid var(--hairline)" }}
                      >
                        <span
                          className="font-sans text-[0.65rem] font-medium"
                          style={{ color: "var(--accent)" }}
                        >
                          {STATUS_LABELS[book.status]}
                        </span>
                        <span
                          className="num-ticker font-sans text-[0.62rem]"
                          style={{ color: "var(--ink-mid)" }}
                        >
                          {book.review && book.review.rating > 0
                            ? `★ ${book.review.rating}/5`
                            : "Belum diulas"}
                        </span>
                      </div>
                    </div>
                  </div>
                }
              />
            </div>

            <div className="editorial-shelf-line" />

            <button
              type="button"
              onClick={() => setIsCoverOpen((prev) => !prev)}
              aria-expanded={isCoverOpen}
              aria-controls={innerPageId}
              className="btn btn-paper py-2 px-4 text-xs"
            >
              <i
                className={isCoverOpen ? "ri-book-line" : "ri-book-open-line"}
                aria-hidden="true"
                style={{ fontSize: "0.95rem" }}
              />
              {isCoverOpen ? "Tutup sampul" : "Intip sampul"}
            </button>

            <p
              className="num-ticker text-center font-mono text-[0.7rem] tracking-[0.06em]"
              style={{ color: "var(--ink-mid)" }}
            >
              {formatAngka(book.totalHalaman)} halaman · {Math.round(progress)}% terbaca
            </p>
          </div>
        </aside>

        {/* ══ KOLOM KANAN: Dossier Bergulir Terbuka ════════════ */}
        <article className="flex min-w-0 flex-col gap-12">
          {/* ── Header Dossier ──────────────────────────────── */}
          <header className="flex flex-col items-start gap-5">
            <Link href="/koleksi" className="editorial-link">
              <i className="ri-arrow-left-line" aria-hidden="true" />
              <span>Kembali ke Koleksi</span>
            </Link>

            <div className="flex flex-col gap-3">
              <p className="editorial-kicker">
                Dossier Arsip · {STATUS_LABELS[book.status]}
              </p>
              {/* LCP H1: static opacity: 1 */}
              <h1
                className="editorial-display text-balance"
                style={{
                  fontSize: "clamp(2.35rem, 4.6vw, 4rem)",
                  opacity: 1,
                }}
              >
                {book.judul}
              </h1>
              <p
                className="font-display italic text-[1.1rem]"
                style={{ color: "var(--ink-mid)" }}
              >
                oleh{" "}
                <span
                  className="not-italic font-normal"
                  style={{ color: "var(--ink)" }}
                >
                  {book.penulis}
                </span>
              </p>
            </div>

            {/* Tabel Metadata Bergaris 1px solid var(--hairline) */}
            <dl className="mt-2 w-full">
              <div className="editorial-meta-row">
                <dt className="editorial-kicker shrink-0">Penulis</dt>
                <dd
                  className="truncate text-right font-sans text-[0.92rem] font-medium"
                  style={{ color: "var(--ink)" }}
                >
                  {book.penulis}
                </dd>
              </div>

              <div className="editorial-meta-row">
                <dt className="editorial-kicker shrink-0">Status</dt>
                <dd
                  className="inline-flex items-center justify-end gap-2 text-right font-mono text-[0.76rem] uppercase tracking-[0.08em]"
                  style={{ color: "var(--ink)" }}
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: STATUS_DOT_COLOR[book.status] }}
                  />
                  {STATUS_LABELS[book.status]}
                </dd>
              </div>

              <div className="editorial-meta-row">
                <dt className="editorial-kicker shrink-0">Genre</dt>
                <dd
                  className="text-right font-sans text-[0.88rem] capitalize"
                  style={{ color: "var(--ink)" }}
                >
                  {book.genre.length > 0 ? book.genre.join(" · ") : "—"}
                </dd>
              </div>

              <div className="editorial-meta-row">
                <dt className="editorial-kicker shrink-0">Halaman</dt>
                <dd
                  className="num-ticker text-right font-mono text-[0.8rem]"
                  style={{ color: "var(--ink)" }}
                >
                  {formatAngka(book.halamanTerbaca)} /{" "}
                  {formatAngka(book.totalHalaman)} hlm
                </dd>
              </div>

              <div className="editorial-meta-row">
                <dt className="editorial-kicker shrink-0">Rating</dt>
                <dd
                  className="num-ticker text-right font-mono text-[0.8rem]"
                  style={{
                    color: hasReview ? "var(--accent-rose)" : "var(--ink-mid)",
                  }}
                >
                  {hasReview
                    ? `★ ${book.review?.rating.toFixed(1)} / 5,0`
                    : "Belum diulas"}
                </dd>
              </div>

              <div className="editorial-meta-row">
                <dt className="editorial-kicker shrink-0">Catatan Tanggal</dt>
                <dd
                  className="num-ticker text-right font-mono text-[0.74rem]"
                  style={{ color: "var(--ink-mid)" }}
                >
                  Ditambah {formatTanggal(book.tanggalDitambahkan)}
                  {book.tanggalSelesai
                    ? ` · Selesai ${formatTanggal(book.tanggalSelesai)}`
                    : book.tanggalMulaiBaca
                    ? ` · Mulai ${formatTanggal(book.tanggalMulaiBaca)}`
                    : ""}
                </dd>
              </div>
            </dl>

            {/* Tombol Aksi: Edit, Tulis/Ubah Review, Hapus */}
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowEdit(true)}
                className="btn btn-paper"
              >
                <i className="ri-edit-2-line" aria-hidden="true" style={{ fontSize: "0.95rem" }} />
                Edit
              </button>

              <button
                type="button"
                onClick={() => setShowReviewModal(true)}
                disabled={!isSelesai}
                title={
                  isSelesai
                    ? hasReview
                      ? "Ubah ulasan pribadi"
                      : "Tulis ulasan pribadi"
                    : "Tandai buku sebagai Selesai untuk menulis review"
                }
                className="btn btn-ink"
              >
                <i className="ri-quill-pen-line" aria-hidden="true" style={{ fontSize: "0.95rem" }} />
                {hasReview ? "Ubah Review" : "Tulis Review"}
              </button>

              <button
                type="button"
                onClick={() => setShowDelete(true)}
                className="btn"
                style={{
                  background: "color-mix(in oklch, var(--danger) 10%, transparent)",
                  color: "var(--danger)",
                  border: "1px solid color-mix(in oklch, var(--danger) 32%, transparent)",
                }}
              >
                <i className="ri-delete-bin-3-line" aria-hidden="true" style={{ fontSize: "0.95rem" }} />
                Hapus
              </button>
            </div>
          </header>

          {/* ── Progres Halaman & Status Bacaan ─────────────── */}
          <section
            aria-label="Progres bacaan dan status"
            className="flex flex-col gap-6 pt-8"
            style={{ borderTop: "1px solid var(--hairline)" }}
          >
            <div>
              <p className="editorial-kicker mb-2">01 · Progres Bacaan</p>
              <h2 className="editorial-section-title">
                Catatan <em>halaman</em>
              </h2>
            </div>

            {/* Hairline progress readout */}
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-4">
                <span
                  className="num-ticker font-mono text-[0.76rem]"
                  style={{ color: "var(--ink-mid)" }}
                >
                  {formatAngka(book.halamanTerbaca)} dari{" "}
                  {formatAngka(book.totalHalaman)} halaman
                </span>
                <span
                  className="num-ticker font-mono text-[0.86rem] font-medium"
                  style={{ color: "var(--accent)" }}
                >
                  {Math.round(progress)}%
                </span>
              </div>
              <div
                className="h-[3px] w-full overflow-hidden"
                style={{ background: "var(--hairline)" }}
              >
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, Math.max(0, progress))}%`,
                    background: isSelesai ? "var(--accent-rose)" : "var(--accent)",
                  }}
                />
              </div>
            </div>

            {/* Input pembaruan halaman */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <label className="flex flex-1 flex-col gap-2">
                <span className="editorial-kicker">Halaman Terakhir Dibaca</span>
                <input
                  type="number"
                  min={0}
                  max={book.totalHalaman}
                  value={progressInput}
                  onChange={(e) => setProgressInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleSaveProgress();
                    }
                  }}
                  className="editorial-search-input num-ticker px-0"
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "1.2rem",
                    paddingLeft: 0,
                    paddingRight: 0,
                  }}
                />
              </label>
              <button
                type="button"
                onClick={handleSaveProgress}
                className="btn btn-ink shrink-0 self-start sm:self-end"
              >
                <i className="ri-check-line" aria-hidden="true" style={{ fontSize: "1rem" }} />
                Simpan Progres
              </button>
            </div>

            {/* Pengubah status bergaya tab indeks */}
            <div
              className="flex flex-col gap-3 pt-6"
              style={{ borderTop: "1px solid var(--hairline)" }}
            >
              <span className="editorial-kicker">Ubah Status</span>
              <div
                role="group"
                aria-label="Ubah status buku"
                className="flex flex-wrap items-center gap-x-1 gap-y-1"
                style={{ borderBottom: "1px solid var(--hairline)" }}
              >
                <LayoutGroup id="dossier-status-tabs">
                  {BOOK_STATUSES.map((s) => {
                    const active = book.status === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleChangeStatus(s)}
                        aria-pressed={active}
                        className="editorial-index-tab"
                      >
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{
                            background: active
                              ? STATUS_DOT_COLOR[s]
                              : "var(--hairline-strong)",
                          }}
                        />
                        <span className="relative z-10">{STATUS_LABELS[s]}</span>
                        {active && (
                          <m.span
                            layoutId="dossier-status-indicator"
                            aria-hidden="true"
                            className="absolute inset-x-1 -bottom-px h-[2px]"
                            style={{ background: STATUS_DOT_COLOR[s] }}
                            transition={
                              reduceMotion
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 360, damping: 30 }
                            }
                          />
                        )}
                      </button>
                    );
                  })}
                </LayoutGroup>
              </div>
            </div>
          </section>

          {/* ── Ulasan Pribadi Bergaya Editorial ────────────── */}
          <section
            aria-label="Ulasan pribadi"
            className="flex flex-col gap-5 pt-8"
            style={{ borderTop: "1px solid var(--hairline)" }}
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="editorial-kicker mb-2">02 · Kesan Bacaan</p>
                <h2 className="editorial-section-title">
                  Review <em>pribadi</em>
                </h2>
              </div>

              {isSelesai && (
                <button
                  type="button"
                  onClick={() => setShowReviewModal(true)}
                  className="editorial-link"
                >
                  <span>{hasReview ? "Sunting ulasan" : "Tulis ulasan"}</span>
                  <i className="ri-quill-pen-line" aria-hidden="true" />
                </button>
              )}
            </div>

            {!isSelesai ? (
              <div
                className="flex items-start gap-3 py-5"
                style={{
                  borderTop: "1px solid var(--hairline)",
                  borderBottom: "1px solid var(--hairline)",
                }}
              >
                <i
                  className="ri-lock-2-line mt-0.5 shrink-0"
                  aria-hidden="true"
                  style={{ fontSize: "0.95rem", color: "var(--ink-mid)" }}
                />
                <p
                  className="font-display italic text-[0.98rem] leading-relaxed"
                  style={{ color: "var(--ink-mid)" }}
                >
                  Ulasan pribadi terbuka setelah status buku ditandai Selesai.
                </p>
              </div>
            ) : hasReview ? (
              <div
                className="flex flex-col gap-4 py-6"
                style={{
                  borderTop: "1px solid var(--hairline)",
                  borderBottom: "1px solid var(--hairline)",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <RatingStars
                      value={book.review?.rating ?? 0}
                      readOnly
                      size="md"
                    />
                    <span
                      className="num-ticker font-mono text-[0.78rem] font-medium"
                      style={{ color: "var(--accent-rose)" }}
                    >
                      {book.review?.rating.toFixed(1)} / 5,0
                    </span>
                  </div>
                  {book.review?.updatedAt && (
                    <span
                      className="font-mono text-[0.68rem] uppercase tracking-[0.08em]"
                      style={{ color: "var(--ink-mid)" }}
                    >
                      Dicatat {formatTanggal(book.review.updatedAt)}
                    </span>
                  )}
                </div>

                {book.review?.text?.trim() ? (
                  <blockquote
                    className="border-l-2 pl-5 font-display text-[1.12rem] italic leading-relaxed"
                    style={{
                      borderColor: "var(--accent-rose)",
                      color: "var(--ink)",
                    }}
                  >
                    “{book.review.text.trim()}”
                  </blockquote>
                ) : (
                  <p
                    className="font-display italic text-[0.96rem]"
                    style={{ color: "var(--ink-mid)" }}
                  >
                    Rating tercatat tanpa catatan tertulis.
                  </p>
                )}
              </div>
            ) : (
              <div
                className="flex flex-col items-start justify-between gap-4 py-6 sm:flex-row sm:items-center"
                style={{
                  borderTop: "1px solid var(--hairline)",
                  borderBottom: "1px solid var(--hairline)",
                }}
              >
                <p
                  className="font-display italic text-[1rem] leading-relaxed"
                  style={{ color: "var(--ink-mid)" }}
                >
                  Belum ada catatan kesan untuk buku ini.
                </p>
                <button
                  type="button"
                  onClick={() => setShowReviewModal(true)}
                  className="btn btn-paper shrink-0"
                >
                  <i className="ri-quill-pen-line" aria-hidden="true" />
                  Tulis Review
                </button>
              </div>
            )}
          </section>
        </article>
      </div>

      {/* ── MODALS (glassmorphism aktif sesuai aturan 75/20/5) ─ */}
      <AnimatePresence>
        {showEdit && (
          <ModalShell
            kicker="Sunting Arsip"
            title="Edit Buku"
            onClose={() => setShowEdit(false)}
            reduceMotion={reduceMotion}
          >
            <BookForm
              initialData={book}
              onSubmit={handleEditSubmit}
              onCancel={() => setShowEdit(false)}
              submitLabel="Simpan Perubahan"
            />
          </ModalShell>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showReviewModal && isSelesai && (
          <ModalShell
            kicker="Kesan Bacaan"
            title={hasReview ? "Ubah Review" : "Tulis Review"}
            onClose={() => setShowReviewModal(false)}
            reduceMotion={reduceMotion}
          >
            <ReviewModalForm
              initialRating={book.review?.rating ?? 0}
              initialText={book.review?.text ?? ""}
              onSave={handleSaveReview}
              onCancel={() => setShowReviewModal(false)}
            />
          </ModalShell>
        )}
      </AnimatePresence>

      {showDelete && (
        <ConfirmDialog
          title={`Hapus "${book.judul}"?`}
          description="Tindakan ini tidak bisa dibatalkan. Buku dan reviewnya akan hilang dari koleksimu."
          onConfirm={() => {
            hapus(book.id);
            router.push("/koleksi");
          }}
          onCancel={() => setShowDelete(false)}
        />
      )}
    </div>
  );
}

/* ── Form Review di dalam Modal Glassmorphism ──────────────── */
function ReviewModalForm({
  initialRating,
  initialText,
  onSave,
  onCancel,
}: {
  initialRating: number;
  initialText: string;
  onSave: (rating: number, text: string) => void;
  onCancel: () => void;
}) {
  const [rating, setRating] = useState(initialRating);
  const [text, setText] = useState(initialText);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="editorial-kicker mb-3 block">Rating</span>
        <RatingStars value={rating} onChange={setRating} size="lg" />
      </div>

      <label className="flex flex-col gap-2">
        <span className="editorial-kicker">Kesan / Pendapat</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          placeholder="Apa yang paling berkesan dari buku ini?"
          className="input-nm font-display italic"
          style={{
            resize: "vertical",
            minHeight: "120px",
            lineHeight: "1.55",
            fontSize: "0.98rem",
          }}
        />
      </label>

      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
        <button type="button" onClick={onCancel} className="btn btn-paper">
          Batal
        </button>
        <button
          type="button"
          onClick={() => onSave(rating, text)}
          disabled={rating === 0}
          className="btn btn-ink"
        >
          <i className="ri-save-3-line" aria-hidden="true" style={{ fontSize: "1rem" }} />
          Simpan Review
        </button>
      </div>
    </div>
  );
}

const emptySubscribe = () => () => {};

/* ── Modal Shell (glassmorphism) ───────────────────────────── */
function ModalShell({
  kicker,
  title,
  onClose,
  children,
  reduceMotion,
}: {
  kicker: string;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  reduceMotion: boolean;
}) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  if (!mounted) return null;

  return createPortal(
    <m.div
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.3 }}
      className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-8"
      style={{
        background: "var(--modal-backdrop)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
      }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <m.div
        initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97, y: 10 }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 0.35, ease: EASE_ATELIER }
        }
        className="relative w-full max-w-lg overflow-hidden"
        style={{
          background: "var(--glass-base)",
          backdropFilter: "blur(36px) saturate(1.6)",
          WebkitBackdropFilter: "blur(36px) saturate(1.6)",
          borderRadius: "1.25rem",
          border: "1px solid var(--border-control)",
          boxShadow: "var(--shadow-modal)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-7 py-5"
          style={{ borderBottom: "1px solid var(--hairline)" }}
        >
          <div>
            <div className="editorial-kicker mb-1.5">{kicker}</div>
            <h2
              className="font-display text-[1.2rem] font-normal tracking-tight"
              style={{ color: "var(--ink)" }}
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="btn-icon"
          >
            <i className="ri-close-line" style={{ fontSize: "1.05rem" }} />
          </button>
        </div>
        <div className="max-h-[68vh] overflow-y-auto px-7 py-6 no-scrollbar">
          {children}
        </div>
      </m.div>
    </m.div>,
    document.body
  );
}
