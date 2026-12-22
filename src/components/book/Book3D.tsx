"use client";

import { useRef, useState, type CSSProperties } from "react";
import { m, useReducedMotion } from "framer-motion";
import { useAtmosphere } from "@/components/providers/AtmosphereProvider";
import { escapeAlt, inisialJudul } from "@/lib/utils";

const COVER_GRADIENTS = [
  "linear-gradient(135deg, var(--badge-blue) 0%, var(--sky-blob-1) 100%)",
  "linear-gradient(135deg, var(--badge-purple) 0%, var(--badge-pink) 100%)",
  "linear-gradient(135deg, var(--sky-blob-1) 0%, var(--sky-blob-3) 100%)",
  "linear-gradient(135deg, var(--badge-pink) 0%, var(--sky-blob-2) 100%)",
  "linear-gradient(135deg, var(--badge-blue) 0%, var(--badge-purple) 100%)",
] as const;

type Book3DStyle = CSSProperties & { "--page-count"?: number };

export interface Book3DProps {
  cover?: string;
  judul: string;
  penulis?: string;
  totalHalaman?: number;
  size?: "sm" | "md" | "lg";
  active?: boolean;
  promoting?: boolean;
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
 * Book3D — 6-sided proportional 2.5D book geometry with CSS-derived spine thickness,
 * strict stacking-context isolation, lazy GPU layer promotion, and reduced-motion support.
 */
export function Book3D({
  cover,
  judul,
  penulis,
  totalHalaman,
  size = "sm",
  active = false,
  promoting = false,
  className = "",
}: Book3DProps) {
  const prefersReduced = useReducedMotion();
  const motionPaused = useSafeMotionPaused();
  const reduceMotion = Boolean(prefersReduced || motionPaused);

  const [selfHovered, setSelfHovered] = useState(false);
  const [selfFocused, setSelfFocused] = useState(false);
  const [isSettling, setIsSettling] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [failedCoverSrc, setFailedCoverSrc] = useState<string | null>(null);

  const selfHoveredRef = useRef(false);
  const selfFocusedRef = useRef(false);

  const handlePointerEnter = () => {
    selfHoveredRef.current = true;
    setSelfHovered(true);
  };

  const handlePointerLeave = () => {
    selfHoveredRef.current = false;
    setSelfHovered(false);
    if (!reduceMotion && !selfFocusedRef.current && !active) {
      setIsSettling(true);
    }
  };

  const handleFocus = () => {
    selfFocusedRef.current = true;
    setSelfFocused(true);
  };

  const handleBlur = () => {
    selfFocusedRef.current = false;
    setSelfFocused(false);
    if (!reduceMotion && !selfHoveredRef.current && !active) {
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
    if (!selfHoveredRef.current && !selfFocusedRef.current) {
      setIsSettling(false);
    }
  };

  const handleTransitionEnd = () => {
    if (!selfHoveredRef.current && !selfFocusedRef.current) {
      setIsSettling(false);
    }
  };

  const isEngaged = Boolean(active || selfHovered || selfFocused);
  const shouldPromote =
    !reduceMotion &&
    (isEngaged || isSettling || isAnimating || Boolean(promoting));

  const stageStyle: Book3DStyle =
    typeof totalHalaman === "number" &&
    Number.isFinite(totalHalaman) &&
    totalHalaman > 0
      ? { "--page-count": totalHalaman }
      : {};

  const alt = escapeAlt(`Cover buku ${judul}`);
  const inisial = inisialJudul(judul);
  const gradientIdx = inisial.charCodeAt(0) % COVER_GRADIENTS.length;
  const showCoverImage = Boolean(cover && failedCoverSrc !== cover);

  return (
    <div
      className={`book3d-stage ${className}`}
      data-size={size}
      style={stageStyle}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <m.div
        className="book3d-object"
        initial={false}
        animate={
          reduceMotion
            ? { rotateX: 0, rotateY: 0, y: 0 }
            : isEngaged
            ? { rotateY: -26, rotateX: -6, y: -3 }
            : { rotateY: -18, rotateX: -4, y: 0 }
        }
        transition={
          reduceMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 210, damping: 24 }
        }
        onAnimationStart={handleAnimationStart}
        onAnimationComplete={handleAnimationComplete}
        onTransitionEnd={handleTransitionEnd}
        style={{
          willChange: shouldPromote ? "transform" : "auto",
        }}
      >
        {/* 1. Front cover */}
        <div className="book3d-face book3d-face--front" data-face="front">
          {showCoverImage ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cover}
                alt={alt}
                className="h-full w-full object-cover"
                loading="lazy"
                onError={() => setFailedCoverSrc(cover ?? null)}
              />
            </>
          ) : (
            <div
              className="relative flex h-full w-full flex-col items-center justify-center px-2 text-center"
              style={{
                background: COVER_GRADIENTS[gradientIdx],
              }}
              aria-label={alt}
            >
              <span
                className="font-display font-normal italic leading-none"
                style={{
                  color: "var(--ink)",
                  letterSpacing: "-0.03em",
                  fontSize:
                    size === "lg"
                      ? "2.25rem"
                      : size === "md"
                      ? "1.75rem"
                      : "1.5rem",
                }}
              >
                {inisial}
              </span>
              {size !== "sm" && (
                <div className="mt-2 flex w-full flex-col items-center gap-0.5">
                  <span
                    className="font-display line-clamp-2 text-[0.65rem] leading-tight"
                    style={{ color: "var(--ink)" }}
                  >
                    {judul}
                  </span>
                  {penulis && (
                    <span
                      className="line-clamp-1 font-sans text-[0.55rem]"
                      style={{ color: "var(--ink-mid)" }}
                    >
                      {penulis}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Spine crease */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-3"
            style={{ background: "var(--book-cover-crease)" }}
          />
          {/* Subtle sheen */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: "var(--book-cover-sheen)" }}
          />
        </div>

        {/* 2. Left spine */}
        <div
          className="book3d-face book3d-face--spine"
          data-face="spine"
          aria-hidden="true"
        >
          <span
            className="max-h-[82%] truncate font-display text-[0.52rem] font-normal tracking-wide"
            style={{
              writingMode: "vertical-rl",
              transform: "rotate(180deg)",
              color: "var(--book-spine-fg)",
            }}
          >
            {judul}
          </span>
        </div>

        {/* 3. Right page stack */}
        <div
          className="book3d-face book3d-face--pages"
          data-face="pages"
          aria-hidden="true"
        />

        {/* 4. Back cover */}
        <div
          className="book3d-face book3d-face--back"
          data-face="back"
          aria-hidden="true"
        />

        {/* 5. Top edge */}
        <div
          className="book3d-face book3d-face--top"
          data-face="top"
          aria-hidden="true"
        />

        {/* 6. Bottom edge */}
        <div
          className="book3d-face book3d-face--bottom"
          data-face="bottom"
          aria-hidden="true"
        />
      </m.div>

      <span aria-hidden="true" className="book3d-shadow" />
    </div>
  );
}
