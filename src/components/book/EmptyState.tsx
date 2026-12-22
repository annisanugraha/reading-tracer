"use client";

import { type ReactNode } from "react";
import { m } from "framer-motion";

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  variant?: "books" | "search" | "review" | "default";
  className?: string;
}

const VARIANT_ICON: Record<string, string> = {
  books: "ri-book-3-line",
  search: "ri-search-eye-line",
  review: "ri-quill-pen-line",
  default: "ri-book-mark-line",
};

/* Deterministic floating letter fragments (hydration-safe) */
const EMPTY_STATE_FLOATERS = [
  { id: 0, char: "A", left: 24, delay: 0, duration: 3.4, size: 0.7, offsetY: -72, offsetX: -10, rotate: -6 },
  { id: 1, char: "B", left: 36, delay: 0.6, duration: 4.1, size: 0.6, offsetY: -88, offsetX: 8, rotate: 5 },
  { id: 2, char: "C", left: 48, delay: 1.2, duration: 3.8, size: 0.82, offsetY: -66, offsetX: -6, rotate: -4 },
  { id: 3, char: "✦", left: 60, delay: 1.8, duration: 4.5, size: 0.65, offsetY: -94, offsetX: 12, rotate: 8 },
  { id: 4, char: "~", left: 72, delay: 2.4, duration: 3.6, size: 0.75, offsetY: -78, offsetX: -12, rotate: -7 },
  { id: 5, char: "❋", left: 30, delay: 3.0, duration: 4.3, size: 0.58, offsetY: -84, offsetX: 6, rotate: 4 },
  { id: 6, char: "…", left: 66, delay: 3.6, duration: 3.9, size: 0.78, offsetY: -70, offsetX: -4, rotate: 3 },
];

/**
 * EmptyState v2 — animated SVG book illustration, floating letter fragments,
 * gradient text, marching dashed border.
 */
export function EmptyState({
  title,
  description,
  action,
  icon,
  variant = "default",
  className = "",
}: EmptyStateProps) {
  const iconClass = VARIANT_ICON[variant];

  return (
    <m.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={`relative flex flex-col items-center justify-center px-6 py-16 text-center overflow-hidden ${className}`}
      style={{
        background: "rgba(255,255,255,0.45)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderRadius: "1.25rem",
        border: "none",
        position: "relative",
      }}
    >
      {/* Marching dashed border */}
      <DashedBorder />

      {/* Floating letter fragments */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {EMPTY_STATE_FLOATERS.map((f) => (
          <m.span
            key={f.id}
            className="absolute font-display italic"
            style={{
              left: `${f.left}%`,
              bottom: "35%",
              fontSize: `${f.size}rem`,
              color: "var(--blue-soft)",
              opacity: 0,
            }}
            animate={{
              opacity: [0, 0.25, 0],
              y: [0, f.offsetY],
              x: [0, f.offsetX],
              rotate: [0, f.rotate],
            }}
            transition={{
              duration: f.duration,
              delay: f.delay,
              repeat: Infinity,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {f.char}
          </m.span>
        ))}
      </div>

      {/* Animated icon halo */}
      <div className="relative mb-6">
        <m.div
          aria-hidden
          animate={{
            scale: [1, 1.12, 1],
            opacity: [0.4, 0.7, 0.4],
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(194,225,252,0.6) 0%, transparent 65%)",
            filter: "blur(10px)",
            transform: "scale(1.5)",
          }}
        />

        {/* SVG Book illustration */}
        <m.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          className="relative flex h-20 w-20 items-center justify-center"
        >
          <BookIllustration variant={variant} />
        </m.div>
      </div>

      <h3
        className="font-display text-[1.2rem] font-normal tracking-tight"
        style={{ color: "var(--navy)" }}
      >
        {title}
      </h3>
      {description && (
        <p
          className="mt-2 max-w-sm font-display text-[0.88rem] italic leading-relaxed"
          style={{ color: "var(--ink-mid)" }}
        >
          {description}
        </p>
      )}
      {action && <div className="mt-6 relative z-10">{action}</div>}
    </m.div>
  );
}

/* ── Animated SVG book illustration ─────────────────────────── */

function BookIllustration({ variant }: { variant: string }) {
  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Book spine */}
      <m.rect
        x="14"
        y="12"
        width="4"
        height="40"
        rx="1"
        fill="var(--blue-soft)"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        style={{ transformOrigin: "14px 52px" }}
      />

      {/* Left page */}
      <m.path
        d="M18 12 L32 14 L32 54 L18 52 Z"
        fill="var(--paper-soft)"
        stroke="var(--blue-light)"
        strokeWidth="0.8"
        initial={{ opacity: 0, rotateY: -30 }}
        animate={{ opacity: 1, rotateY: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
      />

      {/* Right page — subtle oscillation */}
      <m.path
        d="M32 14 L48 12 L48 52 L32 54 Z"
        fill="var(--surface)"
        stroke="var(--blue-light)"
        strokeWidth="0.8"
        animate={{ rotateY: [0, 2, 0, -1, 0] }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{ transformOrigin: "32px 34px" }}
      />

      {/* Text lines on right page */}
      {[0, 1, 2, 3].map((i) => (
        <m.line
          key={i}
          x1="35"
          y1={22 + i * 6}
          x2={42 - i * 1.5}
          y2={22 + i * 6}
          stroke="var(--ink-light)"
          strokeWidth="0.8"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.5 }}
          transition={{
            duration: 0.6,
            delay: 0.6 + i * 0.12,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      ))}

      {/* Decorative variant icon above book */}
      {variant === "books" && (
        <m.circle
          cx="32"
          cy="8"
          r="2"
          fill="var(--pink-soft)"
          animate={{ scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      {variant === "search" && (
        <m.circle
          cx="42"
          cy="8"
          r="4"
          stroke="var(--blue-soft)"
          strokeWidth="1.2"
          fill="none"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      {variant === "review" && (
        <m.path
          d="M30 6 Q32 2 34 6"
          stroke="var(--pink-soft)"
          strokeWidth="1.2"
          fill="none"
          strokeLinecap="round"
          animate={{ pathLength: [0, 1] }}
          transition={{ duration: 1.5, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
      )}
    </svg>
  );
}

/* ── Marching dashed border ──────────────────────────────────── */

function DashedBorder() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full"
      aria-hidden
      style={{ borderRadius: "inherit" }}
    >
      <m.rect
        x="0.75"
        y="0.75"
        width="calc(100% - 1.5px)"
        height="calc(100% - 1.5px)"
        rx="18"
        ry="18"
        fill="none"
        stroke="rgba(87,132,230,0.2)"
        strokeWidth="1.5"
        strokeDasharray="8 6"
        initial={{ strokeDashoffset: 0 }}
        animate={{ strokeDashoffset: -28 }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "linear",
        }}
      />
    </svg>
  );
}
