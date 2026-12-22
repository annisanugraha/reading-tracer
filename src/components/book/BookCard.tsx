"use client";

import Link from "next/link";
import { useId, useRef, useState, type PointerEvent } from "react";
import { m, useReducedMotion } from "framer-motion";
import { useAtmosphere } from "@/components/providers/AtmosphereProvider";
import type { BookStatus } from "@/lib/types";
import { Book3D } from "./Book3D";
import { GenreBadge } from "./GenreBadge";
import { StatusBadge } from "./StatusBadge";
import { RatingStars } from "./RatingStars";
import { hitungProgress } from "@/lib/utils";

export interface BookCardProps {
  cover?: string;
  judul: string;
  penulis: string;
  status: BookStatus;
  genre?: string[];
  rating?: number;
  progressPercent?: number;
  totalHalaman?: number;
  halamanTerbaca?: number;
  href?: string;
  className?: string;
}

function useSafeMotionPaused(): boolean {
  try {
    return useAtmosphere().motionPaused;
  } catch {
    return false;
  }
}

/**
 * BookCard v3 — integrates proportional 6-sided Book3D geometry, status & genre badges,
 * circular progress ring, lazy GPU layer promotion, and reduced-motion support.
 */
export function BookCard({
  cover,
  judul,
  penulis,
  status,
  genre,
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

  const prefersReduced = useReducedMotion();
  const motionPaused = useSafeMotionPaused();
  const reduceMotion = Boolean(prefersReduced || motionPaused);

  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isSettling, setIsSettling] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const isHoveredRef = useRef(false);
  const isFocusedRef = useRef(false);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  };

  const handlePointerEnter = () => {
    isHoveredRef.current = true;
    setIsHovered(true);
  };

  const handlePointerLeave = () => {
    isHoveredRef.current = false;
    setIsHovered(false);
    if (!reduceMotion && !isFocusedRef.current) {
      setIsSettling(true);
    }
  };

  const handleFocus = () => {
    isFocusedRef.current = true;
    setIsFocused(true);
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
    setIsFocused(false);
    if (!reduceMotion && !isHoveredRef.current) {
      setIsSettling(true);
    }
  };

  const handleAnimationStart = () => {
    if (!reduceMotion) {
      setIsAnimating(true);
    }
  };

  const handleAnimationComplete = () => {
    setIsAnimating(false);
    if (!isHoveredRef.current && !isFocusedRef.current) {
      setIsSettling(false);
    }
  };

  const handleTransitionEnd = () => {
    if (!isHoveredRef.current && !isFocusedRef.current) {
      setIsSettling(false);
    }
  };

  const isEngaged = isHovered || isFocused;
  const isCardPromoted =
    !reduceMotion && (isEngaged || isSettling || isAnimating);

  const visibleGenres = Array.isArray(genre) ? genre.slice(0, 2) : [];

  const inner = (
    <m.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={href ? undefined : handleFocus}
      onBlur={href ? undefined : handleBlur}
      onAnimationStart={handleAnimationStart}
      onAnimationComplete={handleAnimationComplete}
      onTransitionEnd={handleTransitionEnd}
      initial={false}
      animate={reduceMotion ? { y: 0 } : { y: isEngaged ? -4 : 0 }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 220, damping: 22 }
      }
      className={`group relative flex gap-5 p-4 ${className}`}
      style={{
        background: "var(--surface-elev)",
        border: "1px solid var(--hairline)",
        borderRadius: "1rem",
        boxShadow: isEngaged ? "var(--shadow-hover)" : "var(--shadow-float)",
        transition: reduceMotion
          ? "none"
          : "box-shadow 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: isCardPromoted ? "transform" : "auto",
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
          <CircularProgress
            value={progress}
            size={32}
            reduceMotion={reduceMotion}
          />
        </div>
      )}

      {/* 6-sided proportional 2.5D book */}
      <Book3D
        cover={cover}
        judul={judul}
        penulis={penulis}
        totalHalaman={totalHalaman}
        size="sm"
        active={isEngaged}
        promoting={isCardPromoted}
        className="shrink-0"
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

        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <StatusBadge status={status} />
            {visibleGenres.map((g) => (
              <GenreBadge key={g} nama={g} />
            ))}
          </div>
          {status === "selesai" && typeof rating === "number" && rating > 0 && (
            <RatingStars value={rating} readOnly size="sm" />
          )}
        </div>

        {/* Inline progress text for active reading */}
        {typeof progress === "number" && progress > 0 && (
          <div className="mt-0.5 flex items-center gap-2">
            <div
              className="flex-1 h-[2px] rounded-full overflow-hidden"
              style={{ background: "var(--paper-soft)" }}
            >
              <m.div
                className="h-full rounded-full"
                style={{
                  background:
                    "linear-gradient(90deg, var(--accent), var(--accent-rose))",
                }}
                initial={reduceMotion ? false : { width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }
                }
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
        onFocus={handleFocus}
        onBlur={handleBlur}
        className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
        style={{ borderRadius: "1rem" }}
      >
        {inner}
      </Link>
    );
  }
  return inner;
}

/* ── Circular Progress Ring ───────────────────────────────────── */

function CircularProgress({
  value,
  size = 32,
  reduceMotion = false,
}: {
  value: number;
  size?: number;
  reduceMotion?: boolean;
}) {
  const gradientId = useId();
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
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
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
        stroke={`url(#${gradientId})`}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={reduceMotion ? false : { strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.3 }
        }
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
