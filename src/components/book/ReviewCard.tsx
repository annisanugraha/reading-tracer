"use client";

import Link from "next/link";
import { useRef, useState, type MouseEvent } from "react";
import { m, AnimatePresence } from "framer-motion";
import { RatingStars } from "./RatingStars";
import { escapeAlt, formatTanggal, inisialJudul } from "@/lib/utils";

export interface ReviewCardProps {
  cover?: string;
  judul: string;
  rating: number;
  teksReview: string;
  tanggal: string;
  penulis?: string;
  href?: string;
  cuplikanMaks?: number;
  className?: string;
}

const COVER_GRADIENTS = [
  "linear-gradient(135deg, var(--badge-blue) 0%, var(--sky-blob-1) 100%)",
  "linear-gradient(135deg, var(--badge-purple) 0%, var(--badge-pink) 100%)",
  "linear-gradient(135deg, var(--sky-blob-1) 0%, var(--sky-blob-3) 100%)",
  "linear-gradient(135deg, var(--badge-pink) 0%, var(--sky-blob-2) 100%)",
];

/**
 * ReviewCard v2 — editorial review with quote-mark flourish, neumorphism,
 * enhanced hover interactions.
 */
export function ReviewCard({
  cover,
  judul,
  rating,
  teksReview,
  tanggal,
  penulis,
  href,
  cuplikanMaks = 200,
  className = "",
}: ReviewCardProps) {
  const cuplikan =
    teksReview.length > cuplikanMaks
      ? teksReview.slice(0, cuplikanMaks).trimEnd() + "…"
      : teksReview;
  const inisial = inisialJudul(judul);
  const bgIdx = inisial.charCodeAt(0) % COVER_GRADIENTS.length;

  const cardRef = useRef<HTMLDivElement>(null);
  const onMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  };

  const inner = (
    <m.article
      ref={cardRef}
      onMouseMove={onMouseMove}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 220, damping: 22 }}
      className={`group relative flex gap-5 p-5 ${className}`}
      style={{
        background: "var(--surface-elev)",
        border: "1px solid var(--hairline)",
        borderRadius: "1rem",
        boxShadow: "var(--shadow-float)",
        transition: "box-shadow 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {/* Quote mark flourish */}
      <m.span
        initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
        whileInView={{ opacity: 0.15, scale: 1, rotate: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden
        className="font-display pointer-events-none absolute -top-2 left-4 select-none"
        style={{
          fontSize: "5rem",
          fontStyle: "italic",
          fontWeight: 400,
          color: "var(--accent)",
          lineHeight: 1,
        }}
      >
        &ldquo;
      </m.span>

      {/* Top hairline accent */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-0 left-8 right-8 h-px"
        style={{
          background: "var(--top-highlight-line)",
        }}
      />

      {/* Cursor-following specular highlight */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          borderRadius: "inherit",
          background: "var(--specular-highlight)",
        }}
      />

      <div className="flex-shrink-0">
        {cover ? (
          <div
            className="overflow-hidden"
            style={{
              height: "7rem",
              width: "5rem",
              borderRadius: "0.6rem",
              boxShadow: "var(--shadow-cover)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cover}
              alt={escapeAlt(`Cover ${judul}`)}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
        ) : (
          <div
            className="flex items-center justify-center"
            style={{
              height: "7rem",
              width: "5rem",
              borderRadius: "0.6rem",
              background: COVER_GRADIENTS[bgIdx],
              boxShadow: "var(--shadow-cover)",
            }}
          >
            <span
              className="font-display text-xl font-normal italic"
              style={{
                color: "var(--ink)",
                letterSpacing: "-0.03em",
              }}
            >
              {inisial}
            </span>
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3
              className="font-display line-clamp-1 text-[1.05rem] font-normal tracking-tight"
              style={{ color: "var(--ink)" }}
            >
              {judul}
            </h3>
            {penulis && (
              <p
                className="mt-0.5 line-clamp-1 text-[0.72rem] font-light italic"
                style={{ color: "var(--ink-mid)" }}
              >
                — {penulis}
              </p>
            )}
          </div>
          <time
            className="label-meta shrink-0"
            style={{ fontSize: "0.58rem", color: "var(--ink-mid)" }}
          >
            {formatTanggal(tanggal)}
          </time>
        </div>

        <RatingStars value={rating} readOnly size="sm" />

        {cuplikan && (
          <p
            className="font-display text-[0.9rem] italic leading-relaxed text-pretty"
            style={{ color: "var(--ink)" }}
          >
            {cuplikan}
          </p>
        )}

        <div className="mt-1 flex items-center gap-2">
          <span className="label-meta" style={{ fontSize: "0.58rem" }}>
            <i className="ri-chat-quote-line mr-1" />
            Review
          </span>
        </div>
      </div>

      {/* Hover arrow */}
      {href && (
        <span
          aria-hidden
          className="pointer-events-none absolute right-4 bottom-4 opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          style={{ color: "var(--ink-mid)" }}
        >
          <i className="ri-arrow-right-up-line" style={{ fontSize: "0.88rem" }} />
        </span>
      )}
    </m.article>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block focus:outline-none"
        style={{ borderRadius: "1rem" }}
      >
        {inner}
      </Link>
    );
  }
  return inner;
}
