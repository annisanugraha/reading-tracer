"use client";

import Link from "next/link";
import { useRef, useState, type MouseEvent } from "react";
import { m, AnimatePresence } from "framer-motion";
import type { BookStatus } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";
import { RatingStars } from "./RatingStars";
import { escapeAlt, hitungProgress, inisialJudul } from "@/lib/utils";

export interface BookCardProps {
  cover?: string;
  judul: string;
  penulis: string;
  status: BookStatus;
  rating?: number;
  progressPercent?: number;
  totalHalaman?: number;
  halamanTerbaca?: number;
  href?: string;
  className?: string;
}

/**
 * BookCard v2 — 3D book spine, status ribbon, circular progress ring,
 * "open book" hover micro-animation, magnetic cursor glow.
 */
export function BookCard({
  cover,
  judul,
  penulis,
  status,
  rating,
  progressPercent,
  totalHalaman,
  halamanTerbaca,
  href,
  className = "",
}: BookCardProps) {
  const progress =
    progressPercent ??
    (typeof totalHalaman === "number" && typeof halamanTerbaca === "number"
      ? hitungProgress({ totalHalaman, halamanTerbaca })
      : undefined);

  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const onMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--tilt-x", `${y * -3}deg`);
    el.style.setProperty("--tilt-y", `${x * 5}deg`);
    el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  };

  const onMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--tilt-x", `0deg`);
    el.style.setProperty("--tilt-y", `0deg`);
    setIsHovered(false);
  };

  const inner = (
    <m.div
      ref={cardRef}
      onMouseMove={onMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={onMouseLeave}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 220, damping: 22 }}
      className={`book-tilt group relative flex gap-5 p-4 ${className}`}
      style={{
        background: "var(--surface-elev)",
        border: "1px solid var(--hairline)",
        borderRadius: "1rem",
        boxShadow: "var(--shadow-float)",
        transform:
          "perspective(900px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))",
        transition:
          "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {/* Cursor-following specular highlight */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          borderRadius: "inherit",
          background: "var(--specular-highlight)",
        }}
      />

      {/* Top hairline accent */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-0 left-8 right-8 h-px"
        style={{
          background: "var(--top-highlight-line)",
        }}
      />

      {/* Circular Progress Ring — top-right corner */}
      {typeof progress === "number" && progress > 0 && progress < 100 && (
        <div
          className="absolute top-3 right-3 z-20"
          title={`${Math.round(progress)}%`}
        >
          <CircularProgress value={progress} size={32} />
        </div>
      )}

      {/* Cover with 3D spine */}
      <CoverImage
        src={cover}
        judul={judul}
        isHovered={isHovered}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-2 justify-center">
        <div className="flex items-start justify-between gap-2">
          <h3
            className="font-display line-clamp-2 text-[1.02rem] font-normal leading-snug tracking-tight"
            style={{ color: "var(--ink)" }}
          >
            <span className="font-display italic">{judul.split(" ")[0]}</span>{" "}
            {judul.split(" ").slice(1).join(" ")}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <i
            className="ri-user-3-line"
            style={{ fontSize: "0.7rem", color: "var(--ink-mid)" }}
          />
          <p
            className="line-clamp-1 text-[0.78rem] font-light"
            style={{ color: "var(--ink-mid)" }}
          >
            {penulis}
          </p>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2">
          <StatusBadge status={status} />
          {status === "selesai" && typeof rating === "number" && rating > 0 && (
            <RatingStars value={rating} readOnly size="sm" />
          )}
        </div>

        {/* Inline progress text for active reading */}
        {typeof progress === "number" && progress > 0 && (
          <div className="mt-0.5 flex items-center gap-2">
            <div className="flex-1 h-[2px] rounded-full overflow-hidden" style={{ background: "var(--paper-soft)" }}>
              <m.div
                className="h-full rounded-full"
                style={{
                  background: "linear-gradient(90deg, var(--accent), var(--accent-rose))",
                }}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
              />
            </div>
            <span
              className="num-ticker font-display text-[0.7rem] italic shrink-0"
              style={{ color: "var(--ink-mid)" }}
            >
              {Math.round(progress)}%
            </span>
          </div>
        )}
      </div>

      {/* Hover-only corner arrow */}
      <span
        aria-hidden
        className="pointer-events-none absolute right-4 bottom-4 opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        style={{ color: "var(--ink-mid)" }}
      >
        <i className="ri-arrow-right-up-line" style={{ fontSize: "0.92rem" }} />
      </span>
    </m.div>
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

/* ── Cover image with 3D spine ────────────────────────────────── */

const COVER_GRADIENTS = [
  "linear-gradient(135deg, var(--badge-blue) 0%, var(--sky-blob-1) 100%)",
  "linear-gradient(135deg, var(--badge-purple) 0%, var(--badge-pink) 100%)",
  "linear-gradient(135deg, var(--sky-blob-1) 0%, var(--sky-blob-3) 100%)",
  "linear-gradient(135deg, var(--badge-pink) 0%, var(--sky-blob-2) 100%)",
  "linear-gradient(135deg, var(--badge-blue) 0%, var(--badge-purple) 100%)",
];

function CoverImage({
  src,
  judul,
  isHovered,
}: {
  src?: string;
  judul: string;
  isHovered: boolean;
}) {
  const alt = escapeAlt(`Cover buku ${judul}`);
  const inisial = inisialJudul(judul);
  const idx = inisial.charCodeAt(0) % COVER_GRADIENTS.length;

  const coverStyle = {
    borderRadius: "0.6rem",
    boxShadow: "var(--shadow-cover)",
  };

  return (
    <div className="relative flex-shrink-0" style={{ perspective: "600px" }}>
      {/* 3D spine — darker edge on the left */}
      <div
        aria-hidden
        className="absolute top-1 bottom-1 left-0 w-[6px] z-10"
        style={{
          background: "var(--cover-spine-shadow)",
          borderRadius: "2px 0 0 2px",
          transform: "translateX(-3px)",
        }}
      />

      <m.div
        animate={{
          rotateY: isHovered ? 6 : 0,
        }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        style={{ transformOrigin: "left center" }}
      >
        {src ? (
          <div
            className="relative h-[7.5rem] w-[5.25rem] overflow-hidden"
            style={coverStyle}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alt}
              className="h-full w-full object-cover"
              loading="lazy"
              onError={(e) => {
                const t = e.currentTarget;
                t.style.display = "none";
              }}
            />
            {/* Page peek on hover */}
            <m.div
              aria-hidden
              className="absolute inset-y-0 left-0 w-2"
              style={{
                background: "var(--cover-page-peek)",
              }}
              animate={{ opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.4 }}
            />
          </div>
        ) : (
          <div
            className="relative flex h-[7.5rem] w-[5.25rem] items-center justify-center"
            style={{
              background: COVER_GRADIENTS[idx],
              ...coverStyle,
            }}
            aria-label={alt}
          >
            <span
              className="font-display text-2xl font-normal italic"
              style={{
                color: "var(--ink)",
                letterSpacing: "-0.03em",
              }}
            >
              {inisial}
            </span>
            {/* Spine hairline */}
            <span
              aria-hidden
              className="absolute left-0 top-1 bottom-1 w-px"
              style={{ background: "var(--hairline-light)" }}
            />
          </div>
        )}
      </m.div>
    </div>
  );
}

/* ── Circular Progress Ring ───────────────────────────────────── */

function CircularProgress({
  value,
  size = 32,
}: {
  value: number;
  size?: number;
}) {
  const radius = (size - 6) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <svg
      width={size}
      height={size}
      className="progress-ring"
      style={{ filter: "var(--shadow-ring-drop)" }}
    >
      <defs>
        <linearGradient id="progress-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--accent-rose)" />
        </linearGradient>
      </defs>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="var(--surface-elev)"
        stroke="var(--paper-soft)"
        strokeWidth={2.5}
      />
      <m.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="url(#progress-gradient)"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
      />
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dy="0.35em"
        style={{
          fontSize: "7px",
          fontFamily: "var(--font-mono)",
          fontWeight: 600,
          fill: "var(--ink)",
        }}
      >
        {Math.round(value)}
      </text>
    </svg>
  );
}
