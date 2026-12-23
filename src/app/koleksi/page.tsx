"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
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
  SearchFilterBar,
  type SortOption,
} from "@/components/book";
import {
  STATUS_LABELS,
  type Book,
  type BookInput,
  type BookStatus,
} from "@/lib/types";
import { formatAngka, hitungProgress } from "@/lib/utils";

const EASE_ATELIER = [0.22, 1, 0.36, 1] as const;

/**
 * Mode tampilan /koleksi yang siap diekspansi pada US-2.3
 * (tinggal menambah entri "rak-punggung" dan "panggung" di sini).
 */
type CollectionViewMode = "galeri" | "indeks";

const VIEW_MODES: readonly {
  id: CollectionViewMode;
  label: string;
  icon: string;
}[] = [
  { id: "galeri", label: "Galeri", icon: "ri-layout-grid-line" },
  { id: "indeks", label: "Indeks", icon: "ri-list-unordered" },
];

const STATUS_DOT_COLOR: Record<BookStatus, string> = {
  "sedang-dibaca": "var(--accent)",
  selesai: "var(--accent-rose)",
  "mau-dibaca": "var(--accent-purple)",
  berhenti: "var(--ink-mid)",
};

export default function KoleksiPage() {
  return (
    <Suspense fallback={<KoleksiFallback />}>
      <KoleksiContent />
    </Suspense>
  );
}

function KoleksiFallback() {
  const { motionPaused } = useAtmosphere();
  const prefersReduced = useReducedMotion();
  const reduceMotion = Boolean(prefersReduced || motionPaused);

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
        <p className="editorial-kicker">Memuat koleksi…</p>
      </div>
    </div>
  );
}

function KoleksiContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { books, siap, tambah, hapus } = useBooks();
  const { motionPaused } = useAtmosphere();
  const prefersReduced = useReducedMotion();
  const reduceMotion = Boolean(prefersReduced || motionPaused);

  const [search, setSearch] = useState("");
  const statusParam = searchParams.get("status");
  const initialStatus: BookStatus | null =
    statusParam === "mau-dibaca" ||
    statusParam === "sedang-dibaca" ||
    statusParam === "selesai" ||
    statusParam === "berhenti"
      ? statusParam
      : null;
  const [filterStatus, setFilterStatus] = useState<BookStatus[]>(
    initialStatus ? [initialStatus] : []
  );
  const [lastStatusParam, setLastStatusParam] = useState(statusParam);
  if (statusParam !== lastStatusParam) {
    setLastStatusParam(statusParam);
    setFilterStatus(initialStatus ? [initialStatus] : []);
  }
  const [filterGenre, setFilterGenre] = useState<string[]>([]);
  const [sort, setSort] = useState<SortOption>("terbaru");
  const [viewMode, setViewMode] = useState<CollectionViewMode>("galeri");
  const [previewBookId, setPreviewBookId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const genreOptions = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => b.genre.forEach((g) => set.add(g.toLowerCase())));
    return Array.from(set).sort();
  }, [books]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = books.filter((b) => {
      if (q) {
        const hay = `${b.judul} ${b.penulis}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filterStatus.length > 0 && !filterStatus.includes(b.status)) {
        return false;
      }
      if (filterGenre.length > 0) {
        const bookGenres = b.genre.map((g) => g.toLowerCase());
        const ada = filterGenre.some((g) => bookGenres.includes(g));
        if (!ada) return false;
      }
      return true;
    });

    switch (sort) {
      case "judul":
        list = [...list].sort((a, b) =>
          a.judul.localeCompare(b.judul, "id", { sensitivity: "base" })
        );
        break;
      case "rating":
        list = [...list].sort((a, b) => {
          const ra = a.review?.rating ?? 0;
          const rb = b.review?.rating ?? 0;
          if (rb !== ra) return rb - ra;
          return a.judul.localeCompare(b.judul, "id", { sensitivity: "base" });
        });
        break;
      case "terbaru":
      default:
        list = [...list].sort((a, b) =>
          b.tanggalDitambahkan.localeCompare(a.tanggalDitambahkan)
        );
        break;
    }

    return list;
  }, [books, search, filterStatus, filterGenre, sort]);

  const activePreviewBook = useMemo(() => {
    if (filtered.length === 0) return null;
    if (previewBookId) {
      const found = filtered.find((b) => b.id === previewBookId);
      if (found) return found;
    }
    return filtered[0];
  }, [filtered, previewBookId]);

  const handleAdd = async (data: BookInput) => {
    const id = await tambah(data);
    setShowAdd(false);
    if (id) router.push(`/koleksi/${id}`);
  };

  const bookToDelete = pendingDeleteId
    ? books.find((b) => b.id === pendingDeleteId)
    : null;

  if (!siap) {
    return <KoleksiFallback />;
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 pb-28 pt-24 sm:px-8 sm:pt-32">
      {/* ── Editorial Archive Header ─────────────────────────── */}
      <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="editorial-kicker mb-4">
            Arsip Pribadi · {formatAngka(books.length)} Jilid
          </p>
          {/* LCP H1: static opacity: 1, max 1 italic word */}
          <h1
            className="editorial-display text-balance"
            style={{
              fontSize: "clamp(2.65rem, 5.4vw, 4.75rem)",
              opacity: 1,
            }}
          >
            <em>Koleksi</em> buku
          </h1>
          <p
            className="mt-4 max-w-xl text-pretty text-[0.98rem] leading-relaxed"
            style={{ color: "var(--ink-mid)" }}
          >
            {filtered.length === books.length
              ? `Menampilkan seluruh ${formatAngka(books.length)} buku di rak pribadi.`
              : `${formatAngka(filtered.length)} dari ${formatAngka(books.length)} buku sesuai saringan.`}
          </p>
        </div>

        <m.button
          type="button"
          onClick={() => setShowAdd(true)}
          whileHover={reduceMotion ? undefined : { y: -1 }}
          whileTap={reduceMotion ? undefined : { scale: 0.98 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 0.25, ease: EASE_ATELIER }
          }
          className="btn btn-ink shrink-0 self-start sm:self-end"
        >
          <i className="ri-add-line" aria-hidden="true" style={{ fontSize: "1.05rem" }} />
          Tambah Buku
        </m.button>
      </header>

      {/* ── Mosby's Files Hairline Filter Bar ────────────────── */}
      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        filterStatus={filterStatus}
        onFilterStatusChange={setFilterStatus}
        filterGenre={filterGenre}
        onFilterGenreChange={setFilterGenre}
        genreOptions={genreOptions}
        sort={sort}
        onSortChange={setSort}
      />

      {/* ── Bar Kontrol Mode Tampilan (siap ekspansi US-2.3) ─── */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p
          className="font-mono text-[0.72rem] uppercase tracking-[0.08em]"
          style={{ color: "var(--ink-mid)" }}
        >
          {filtered.length === 0
            ? "0 judul ditampilkan"
            : `${formatAngka(filtered.length)} judul · Tampilan ${
                VIEW_MODES.find((v) => v.id === viewMode)?.label
              }`}
        </p>

        <div
          role="group"
          aria-label="Pilih mode tampilan koleksi"
          className="relative inline-flex items-center gap-1 p-1"
          style={{
            background: "var(--paper-soft)",
            border: "1px solid var(--border-control)",
            borderRadius: "9999px",
          }}
        >
          <LayoutGroup id="koleksi-view-mode">
            {VIEW_MODES.map((mode) => {
              const active = viewMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setViewMode(mode.id)}
                  className="relative inline-flex items-center gap-1.5 px-3.5 py-1.5 font-sans text-[0.76rem] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                  style={{
                    fontWeight: active ? 600 : 500,
                    color: active ? "var(--btn-fg)" : "var(--ink-mid)",
                    zIndex: 1,
                  }}
                >
                  {active && (
                    <m.span
                      layoutId="koleksi-view-active"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: "var(--btn-bg)",
                        boxShadow: "var(--shadow-btn-active)",
                      }}
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 360, damping: 30 }
                      }
                    />
                  )}
                  <i
                    className={`${mode.icon} relative z-10`}
                    aria-hidden="true"
                    style={{ fontSize: "0.9rem" }}
                  />
                  <span className="relative z-10">{mode.label}</span>
                </button>
              );
            })}
          </LayoutGroup>
        </div>
      </div>

      {/* ── Konten Arsip: Kosong / Galeri / Indeks ───────────── */}
      {filtered.length === 0 ? (
        <div
          className="flex flex-col items-start justify-between gap-6 py-14 sm:flex-row sm:items-center"
          style={{
            borderTop: "1px solid var(--hairline)",
            borderBottom: "1px solid var(--hairline)",
          }}
        >
          <div className="max-w-lg">
            <p className="editorial-kicker mb-2">
              {books.length === 0 ? "Rak Kosong" : "Hasil Pencarian"}
            </p>
            <h2
              className="font-display text-[1.5rem] font-normal"
              style={{ color: "var(--ink)" }}
            >
              {books.length === 0
                ? "Belum ada buku di rak ini."
                : "Tidak ada buku yang cocok."}
            </h2>
            <p
              className="mt-2 text-[0.94rem] leading-relaxed"
              style={{ color: "var(--ink-mid)" }}
            >
              {books.length === 0
                ? "Tambahkan buku pertama untuk mulai menyusun arsip bacaanmu."
                : "Ubah kata kunci atau kosongkan saringan status dan genre."}
            </p>
          </div>
          {books.length === 0 ? (
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="btn btn-ink shrink-0"
            >
              <i className="ri-add-line" aria-hidden="true" />
              Tambah Buku Pertama
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilterStatus([]);
                setFilterGenre([]);
              }}
              className="btn btn-paper shrink-0"
            >
              <i className="ri-refresh-line" aria-hidden="true" />
              Reset Filter
            </button>
          )}
        </div>
      ) : viewMode === "galeri" ? (
        <GalleryView
          books={filtered}
          reduceMotion={reduceMotion}
          onRequestDelete={setPendingDeleteId}
        />
      ) : (
        <IndexView
          books={filtered}
          activePreviewBook={activePreviewBook}
          reduceMotion={reduceMotion}
          onPreviewSelect={setPreviewBookId}
          onRequestDelete={setPendingDeleteId}
        />
      )}

      {/* ── Back link ────────────────────────────────────────── */}
      <div className="mt-6 flex justify-start">
        <Link href="/" className="editorial-link">
          <i className="ri-arrow-left-line" aria-hidden="true" />
          <span>Kembali ke Atelier</span>
        </Link>
      </div>

      {/* ── Add modal (glassmorphism diizinkan untuk modal aktif) ─ */}
      <Modal
        open={showAdd}
        title="Tambah Buku Baru"
        onClose={() => setShowAdd(false)}
        reduceMotion={reduceMotion}
      >
        <BookForm
          existingGenres={genreOptions}
          onSubmit={handleAdd}
          onCancel={() => setShowAdd(false)}
          submitLabel="Tambah ke Koleksi"
        />
      </Modal>

      {/* ── Delete confirm ───────────────────────────────────── */}
      {bookToDelete && (
        <ConfirmDialog
          title={`Hapus "${bookToDelete.judul}"?`}
          description="Tindakan ini tidak bisa dibatalkan. Buku dan reviewnya akan hilang dari koleksimu."
          onConfirm={() => {
            hapus(bookToDelete.id);
            setPendingDeleteId(null);
          }}
          onCancel={() => setPendingDeleteId(null)}
        />
      )}
    </div>
  );
}

/* ── Mode Galeri: Grid editorial terbuka tanpa card prison ─── */
function GalleryView({
  books,
  reduceMotion,
  onRequestDelete,
}: {
  books: Book[];
  reduceMotion: boolean;
  onRequestDelete: (id: string) => void;
}) {
  return (
    <m.div
      key="view-galeri"
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        reduceMotion ? { duration: 0 } : { duration: 0.35, ease: EASE_ATELIER }
      }
      className="grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {books.map((book) => {
          const pct = hitungProgress(book);
          const hasRating = Boolean(book.review && book.review.rating > 0);
          return (
            <m.article
              key={book.id}
              layout={!reduceMotion}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.35, ease: EASE_ATELIER }
              }
              className="group relative flex min-w-0 flex-col"
            >
              {/* Delete button positioned cleanly at top-right of open slot */}
              <button
                type="button"
                onClick={() => onRequestDelete(book.id)}
                aria-label={`Hapus buku ${book.judul}`}
                title="Hapus buku"
                className="absolute right-0 top-1 z-10 flex h-8 w-8 items-center justify-center rounded-full opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                style={{
                  color: "var(--danger)",
                  border: "1px solid var(--hairline)",
                  background: "var(--surface)",
                }}
              >
                <i
                  className="ri-delete-bin-3-line"
                  aria-hidden="true"
                  style={{ fontSize: "0.9rem" }}
                />
              </button>

              <Link
                href={`/koleksi/${book.id}`}
                className="flex flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]"
              >
                {/* Book3D standing naked above shelf line */}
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

                {/* Editorial metadata */}
                <div className="mt-4 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.08em]" style={{ color: "var(--ink-mid)" }}>
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ background: STATUS_DOT_COLOR[book.status] }}
                      />
                      {STATUS_LABELS[book.status]}
                    </span>
                    {hasRating ? (
                      <span
                        className="num-ticker font-mono text-[0.72rem] font-medium"
                        style={{ color: "var(--accent-rose)" }}
                      >
                        ★ {book.review?.rating.toFixed(1)}
                      </span>
                    ) : (
                      <span
                        className="num-ticker font-mono text-[0.7rem]"
                        style={{ color: "var(--accent)" }}
                      >
                        {pct}%
                      </span>
                    )}
                  </div>

                  <h2
                    className="font-display line-clamp-1 text-[1.22rem] font-normal tracking-tight transition-colors duration-300 group-hover:text-[var(--accent)]"
                    style={{ color: "var(--ink)" }}
                  >
                    {book.judul}
                  </h2>

                  <p
                    className="truncate text-[0.86rem]"
                    style={{ color: "var(--ink-mid)" }}
                  >
                    {book.penulis}
                  </p>

                  {/* Hairline progress bar */}
                  <div
                    className="mt-2 h-[2px] w-full overflow-hidden"
                    style={{ background: "var(--hairline)" }}
                  >
                    <div
                      className="h-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        background:
                          book.status === "selesai"
                            ? "var(--accent-rose)"
                            : "var(--accent)",
                      }}
                    />
                  </div>

                  <div className="mt-1.5 flex items-center justify-between gap-2 font-mono text-[0.68rem]">
                    <span
                      className="num-ticker"
                      style={{ color: "var(--ink-mid)" }}
                    >
                      {formatAngka(book.halamanTerbaca)} /{" "}
                      {formatAngka(book.totalHalaman)} hlm
                    </span>
                    <span
                      className="inline-flex items-center gap-1 uppercase tracking-[0.08em] transition-transform duration-300 group-hover:translate-x-0.5"
                      style={{ color: "var(--ink)" }}
                    >
                      Buka
                      <i className="ri-arrow-right-line" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            </m.article>
          );
        })}
      </AnimatePresence>
    </m.div>
  );
}

/* ── Mode Indeks: Tabel editorial + sticky Book3D di desktop ─ */
function IndexView({
  books,
  activePreviewBook,
  reduceMotion,
  onPreviewSelect,
  onRequestDelete,
}: {
  books: Book[];
  activePreviewBook: Book | null;
  reduceMotion: boolean;
  onPreviewSelect: (id: string) => void;
  onRequestDelete: (id: string) => void;
}) {
  return (
    <m.div
      key="view-indeks"
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        reduceMotion ? { duration: 0 } : { duration: 0.35, ease: EASE_ATELIER }
      }
      className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_270px] lg:items-start lg:gap-12"
    >
      {/* Daftar baris indeks bergaris 1px */}
      <div className="min-w-0">
        {/* Header kolom indeks */}
        <div
          className="hidden grid-cols-[2.5rem_minmax(0,1fr)_8.5rem_6.5rem_2.25rem] items-center gap-4 pb-3 sm:grid"
          style={{ borderBottom: "1px solid var(--hairline-strong)" }}
        >
          <span className="editorial-kicker">No</span>
          <span className="editorial-kicker">Judul &amp; Penulis</span>
          <span className="editorial-kicker">Status</span>
          <span className="editorial-kicker text-right">Progres</span>
          <span className="sr-only">Aksi</span>
        </div>

        <ol className="flex flex-col" style={{ borderTop: "1px solid var(--hairline)" }}>
          {books.map((book, idx) => {
            const pct = hitungProgress(book);
            const isPreviewed = activePreviewBook?.id === book.id;
            const num = String(idx + 1).padStart(2, "0");
            const hasRating = Boolean(book.review && book.review.rating > 0);

            return (
              <li
                key={book.id}
                data-active={isPreviewed ? "true" : undefined}
                onMouseEnter={() => onPreviewSelect(book.id)}
                onFocus={() => onPreviewSelect(book.id)}
                className="editorial-index-row grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 py-4 sm:grid-cols-[2.5rem_minmax(0,1fr)_8.5rem_6.5rem_2.25rem] sm:gap-4"
              >
                {/* Nomor urut mono */}
                <span
                  className="num-ticker font-mono text-[0.72rem]"
                  style={{ color: "var(--ink-mid)" }}
                >
                  {num}
                </span>

                {/* Judul & Penulis */}
                <Link
                  href={`/koleksi/${book.id}`}
                  className="group min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                >
                  <span
                    className="block truncate font-display text-[1.1rem] font-normal leading-snug transition-colors group-hover:text-[var(--accent)]"
                    style={{ color: "var(--ink)" }}
                  >
                    {book.judul}
                  </span>
                  <span
                    className="mt-0.5 block truncate text-[0.82rem]"
                    style={{ color: "var(--ink-mid)" }}
                  >
                    {book.penulis}
                  </span>
                </Link>

                {/* Status (tersembunyi di baris atas mobile, tampil di baris bawah mobile) */}
                <div className="col-start-2 flex items-center gap-3 sm:col-start-auto">
                  <span
                    className="inline-flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.06em]"
                    style={{ color: "var(--ink-mid)" }}
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ background: STATUS_DOT_COLOR[book.status] }}
                    />
                    {STATUS_LABELS[book.status]}
                  </span>
                  <span
                    className="num-ticker font-mono text-[0.68rem] sm:hidden"
                    style={{
                      color: hasRating ? "var(--accent-rose)" : "var(--accent)",
                    }}
                  >
                    {hasRating
                      ? `★ ${book.review?.rating.toFixed(1)}`
                      : `${pct}%`}
                  </span>
                </div>

                {/* Progres / Rating (desktop & tablet) */}
                <div className="hidden text-right sm:block">
                  {hasRating ? (
                    <span
                      className="num-ticker font-mono text-[0.74rem] font-medium"
                      style={{ color: "var(--accent-rose)" }}
                    >
                      ★ {book.review?.rating.toFixed(1)}
                    </span>
                  ) : (
                    <span
                      className="num-ticker font-mono text-[0.72rem]"
                      style={{ color: "var(--ink)" }}
                    >
                      {pct}%
                    </span>
                  )}
                  <span
                    className="num-ticker block font-mono text-[0.62rem]"
                    style={{ color: "var(--ink-mid)" }}
                  >
                    {formatAngka(book.halamanTerbaca)}/{formatAngka(book.totalHalaman)}
                  </span>
                </div>

                {/* Aksi hapus */}
                <div className="col-start-3 row-start-1 flex justify-end sm:col-start-auto sm:row-start-auto">
                  <button
                    type="button"
                    onClick={() => onRequestDelete(book.id)}
                    aria-label={`Hapus buku ${book.judul}`}
                    title="Hapus buku"
                    className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-[var(--paper-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                    style={{ color: "var(--danger)" }}
                  >
                    <i
                      className="ri-delete-bin-3-line"
                      aria-hidden="true"
                      style={{ fontSize: "0.9rem" }}
                    />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Kolom kanan: Pratinjau Book3D sticky khusus desktop (lg+) */}
      <aside
        aria-label="Pratinjau buku terpilih"
        className="hidden lg:sticky lg:top-28 lg:flex lg:flex-col lg:items-start lg:gap-4 lg:border-l lg:border-[var(--hairline)] lg:pl-8"
      >
        <span className="editorial-kicker">Pratinjau Jilid</span>

        {activePreviewBook && (
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={activePreviewBook.id}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.25, ease: EASE_ATELIER }
              }
              className="flex w-full flex-col items-start gap-4"
            >
              <div className="py-2">
                <Book3D
                  size="md"
                  cover={activePreviewBook.coverUrl}
                  judul={activePreviewBook.judul}
                  penulis={activePreviewBook.penulis}
                  totalHalaman={activePreviewBook.totalHalaman}
                />
              </div>

              <div className="editorial-shelf-line" />

              <div className="flex w-full flex-col gap-1">
                <h3
                  className="font-display line-clamp-2 text-[1.18rem] font-normal leading-snug"
                  style={{ color: "var(--ink)" }}
                >
                  {activePreviewBook.judul}
                </h3>
                <p
                  className="truncate text-[0.84rem]"
                  style={{ color: "var(--ink-mid)" }}
                >
                  {activePreviewBook.penulis}
                </p>
                <p
                  className="num-ticker mt-1 font-mono text-[0.68rem]"
                  style={{ color: "var(--ink-mid)" }}
                >
                  {formatAngka(activePreviewBook.totalHalaman)} halaman ·{" "}
                  {STATUS_LABELS[activePreviewBook.status]}
                </p>
              </div>

              <Link
                href={`/koleksi/${activePreviewBook.id}`}
                className="editorial-link mt-1"
              >
                <span>Buka dossier</span>
                <i className="ri-arrow-right-line" aria-hidden="true" />
              </Link>
            </m.div>
          </AnimatePresence>
        )}
      </aside>
    </m.div>
  );
}

/* ── Modal (add) — glassmorphism aktif sesuai aturan 75/20/5 ─ */
interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  open: boolean;
  reduceMotion: boolean;
}

const emptySubscribe = () => () => {};

function Modal({ title, onClose, children, open, reduceMotion }: ModalProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, open]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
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
                <div className="editorial-kicker mb-1.5">Arsip Baru</div>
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
        </m.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
