"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { TransitionRouter } from "next-transition-router";
import { m, useReducedMotion } from "framer-motion";
import { useAtmosphere } from "@/components/providers/AtmosphereProvider";

const LEAVE_MS = 160;
const ENTER_MS = 200;
const EASE_ATELIER = [0.22, 1, 0.36, 1] as const;

const CURTAIN_COLORS = [
  "linear-gradient(180deg, color-mix(in oklch, var(--sky-blob-1) 86%, var(--surface)) 0%, var(--surface) 100%)",
  "linear-gradient(180deg, color-mix(in oklch, var(--sky-blob-3) 84%, var(--surface)) 0%, var(--surface) 100%)",
  "linear-gradient(180deg, color-mix(in oklch, var(--sky-blob-2) 84%, var(--surface)) 0%, var(--surface) 100%)",
  "linear-gradient(180deg, color-mix(in oklch, var(--surface) 88%, var(--sky-blob-1)) 0%, var(--surface) 100%)",
] as const;

function hashPath(pathname: string): number {
  let h = 0;
  for (let i = 0; i < pathname.length; i++) {
    h = (h * 31 + pathname.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function curtainFor(pathname: string): string {
  return CURTAIN_COLORS[hashPath(pathname) % CURTAIN_COLORS.length];
}

type TransitionPhase = "idle" | "leaving" | "entering";

/**
 * PageTransition — coordinated route transition powered by `next-transition-router`.
 * - Leave phase: 160ms, Enter phase: 200ms (total <= 360ms, `--ease-atelier`).
 * - Curtain stays at `z-30` so the floating `Navbar` (`z-40`) remains anchored above.
 * - Immediately bypasses animation when `motionPaused` or `prefers-reduced-motion` is active.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { motionPaused } = useAtmosphere();
  const prefersReduced = useReducedMotion();
  const reduceMotion = Boolean(prefersReduced || motionPaused);

  const reduceMotionRef = useRef(reduceMotion);
  const timerRef = useRef<number | null>(null);

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    reduceMotionRef.current = reduceMotion;
    if (reduceMotion) {
      clearPendingTimer();
    }
  }, [reduceMotion, clearPendingTimer]);

  useEffect(() => {
    return () => {
      clearPendingTimer();
    };
  }, [clearPendingTimer]);

  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const [targetPath, setTargetPath] = useState<string>(pathname ?? "/");

  const handleLeave = useCallback(
    (next: () => void, from?: string, to?: string) => {
      clearPendingTimer();

      if (reduceMotionRef.current) {
        setPhase("idle");
        next();
        return;
      }

      setTargetPath(to ?? from ?? "/");
      setPhase("leaving");

      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        next();
      }, LEAVE_MS);

      return () => {
        clearPendingTimer();
      };
    },
    [clearPendingTimer]
  );

  const handleEnter = useCallback(
    (next: () => void) => {
      clearPendingTimer();

      if (reduceMotionRef.current) {
        setPhase("idle");
        next();
        return;
      }

      setPhase("entering");

      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        setPhase("idle");
        next();
      }, ENTER_MS);

      return () => {
        clearPendingTimer();
      };
    },
    [clearPendingTimer]
  );

  const activePhase: TransitionPhase = reduceMotion ? "idle" : phase;
  const curtainBackground = curtainFor(targetPath);

  const curtainAnimate =
    activePhase === "leaving"
      ? { scaleY: 1, opacity: 1 }
      : { scaleY: 0, opacity: 0 };

  const curtainTransition =
    activePhase === "leaving"
      ? { duration: LEAVE_MS / 1000, ease: EASE_ATELIER }
      : activePhase === "entering"
      ? { duration: ENTER_MS / 1000, ease: EASE_ATELIER }
      : { duration: 0 };

  return (
    <TransitionRouter auto leave={handleLeave} enter={handleEnter}>
      {children}
      <m.div
        aria-hidden="true"
        initial={false}
        animate={curtainAnimate}
        transition={curtainTransition}
        style={{
          transformOrigin: activePhase === "leaving" ? "bottom" : "top",
          background: curtainBackground,
        }}
        className="pointer-events-none fixed inset-0 z-30"
      />
    </TransitionRouter>
  );
}
