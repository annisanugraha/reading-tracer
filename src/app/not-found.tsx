"use client";

import { useState } from "react";
import Link from "next/link";
import { m, useReducedMotion } from "framer-motion";
import { Book3D } from "@/components/book/Book3D";
import { useAtmosphere } from "@/components/providers/AtmosphereProvider";

const EASE_ATELIER = [0.22, 1, 0.36, 1] as const;

export default function NotFound() {
  const { motionPaused } = useAtmosphere();
  const prefersReduced = useReducedMotion();
  const reduceMotion = Boolean(prefersReduced || motionPaused);
  const [bookOpen, setBookOpen] = useState(false);

  return (
    <section
      aria-labelledby="not-found-heading"
      className="relative flex w-full flex-1 flex-col justify-center overflow-x-clip px-4 pb-16 pt-28 sm:px-8 sm:pt-32 lg:px-12"
    >
      <div className="mx-auto w-full max-w-6xl">
        {/* Top hairline meta bar */}
        <div
          className="mb-10 flex flex-wrap items-center justify-between gap-3 border-b pb-4"
          style={{ borderColor: "var(--hairline)" }}
        >
          <span
            className="font-mono text-[11px] uppercase tracking-[0.08em]"
            style={{ color: "var(--ink-muted)" }}
          >
            Indeks 404 · Rak Kosong
          </span>
          <span
            className="font-mono text-[11px] uppercase tracking-[0.08em]"
            style={{ color: "var(--ink-muted)" }}
          >
            Reading Atelier
          </span>
        </div>

        {/* 12-column Swiss editorial stage */}
        <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-12 md:gap-8 lg:gap-12">
          {/* Left column: Display 404 & quiet-warmth copy */}
          <div className="flex flex-col items-start text-left md:col-span-7">
            <h1
              id="not-found-heading"
              className="editorial-display mb-5 select-none"
              style={{
                color: "var(--ink)",
                opacity: 1,
                fontSize: "clamp(4.5rem, 11vw, 8.75rem)",
                lineHeight: 0.94,
                letterSpacing: "-0.04em",
              }}
            >
              4<span style={{ color: "var(--accent)" }}>0</span>4
            </h1>

            <p
              className="font-display mb-3 text-balance text-2xl sm:text-3xl"
              style={{
                color: "var(--ink)",
                lineHeight: 1.15,
                letterSpacing: "-0.02em",
              }}
            >
              Halaman yang{" "}
              <em className="italic" style={{ color: "var(--accent)" }}>
                hilang
              </em>{" "}
              dari rak.
            </p>

            <p
              className="mb-8 max-w-md text-balance"
              style={{
                fontSize: "0.975rem",
                lineHeight: 1.65,
                color: "var(--ink-mid)",
              }}
            >
              Tautan ini tidak merujuk ke catatan atau buku mana pun. Sentuh
              sampul di samping untuk membuka sisipan arsip, atau kembali ke
              beranda atelier.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <m.div
                whileHover={reduceMotion ? undefined : { y: -1 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.2, ease: EASE_ATELIER }}
              >
                <Link
                  href="/"
                  className="btn btn-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                >
                  <i className="ri-arrow-left-line mr-2" aria-hidden="true" />
                  Kembali ke Atelier
                </Link>
              </m.div>

              <Link
                href="/koleksi"
                className="font-mono text-[11px] uppercase tracking-[0.08em] underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]"
                style={{ color: "var(--ink-mid)" }}
              >
                Lihat Koleksi
              </Link>
            </div>
          </div>

          {/* Right column: Interactive 2.5D Book3D object stage */}
          <m.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.35,
              ease: EASE_ATELIER,
            }}
            className="flex flex-col items-center md:col-span-5 md:items-end"
          >
            <div className="flex flex-col items-center gap-5">
              <Book3D
                judul="Halaman yang Hilang"
                penulis="Arsip Atelier"
                totalHalaman={144}
                size="lg"
                flippable
                isOpen={bookOpen}
                onOpenChange={setBookOpen}
                innerId="not-found-book-inner"
                innerContent={
                  <div
                    className="flex h-full w-full flex-col justify-between p-4 text-left"
                    style={{ color: "var(--ink)" }}
                  >
                    <span
                      className="font-mono text-[10px] uppercase tracking-[0.08em]"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      Catatan No. 404
                    </span>
                    <p
                      className="font-display text-sm italic leading-relaxed"
                      style={{ color: "var(--ink)" }}
                    >
                      Beberapa lembar memang sengaja dibiarkan kosong, agar
                      pembaca sempat berhenti sejenak sebelum pulang ke rak
                      utama.
                    </p>
                    <span
                      className="font-mono text-[10px] tracking-[0.06em]"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      — Reading Atelier
                    </span>
                  </div>
                }
              />

              <p
                className="font-mono text-[11px] uppercase tracking-[0.08em]"
                style={{ color: "var(--ink-muted)" }}
              >
                {bookOpen
                  ? "Klik sampul untuk menutup"
                  : "Klik sampul untuk membuka"}
              </p>
            </div>
          </m.div>
        </div>
      </div>
    </section>
  );
}
