"use client";

import {
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { TransitionRouter } from "next-transition-router";
import { m, useReducedMotion } from "framer-motion";
import { useAtmosphere } from "@/components/providers/AtmosphereProvider";
import { EASE_ATELIER } from "@/lib/motionTokens";
import { WireframeBookGlyph } from "@/components/book/WireframeBookGlyph";

const LEAVE_MS = 170;
const ENTER_MS = 190;
const REDUCED_HALF_MS = 75; // 75ms leave + 75ms enter = 150ms total crossfade

type TransitionPhase = "idle" | "leaving" | "entering";

function statusForRoute(pathname: string): string {
  const clean = pathname.split("?")[0].split("#")[0];
  if (clean === "/" || clean === "") return "Kembali ke Atelier";
  if (clean === "/koleksi") return "Menuju Rak";
  if (clean.startsWith("/koleksi/")) return "Membuka Dossier";
  if (clean === "/review" || clean.startsWith("/review/")) {
    return "Menyiapkan Ruang Baca";
  }
  return "Kembali ke Atelier";
}

/**
 * PageTransition — coordinated route transition powered by `next-transition-router`.
 * - Leave: 170ms vertical clip-path curtain (`EASE_ATELIER`) with 3-column stage.
 * - Enter: rAF + `startTransition`, 190ms reveal (total <= 360ms).
 * - Reduced motion / motionPaused: 150ms opacity crossfade with static wireframe.
 * - Zero SSR cold-load blocking: starts `idle` with `pointer-events-none`.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { motionPaused } = useAtmosphere();
  const prefersReduced = useReducedMotion();
  const reduceMotion = Boolean(prefersReduced || motionPaused);

  const reduceMotionRef = useRef(reduceMotion);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const progressRafRef = useRef<number | null>(null);

  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const [targetPath, setTargetPath] = useState<string>(pathname ?? "/");
  const [percent, setPercent] = useState<number>(0);

  const cancelAll = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (progressRafRef.current !== null) {
      window.cancelAnimationFrame(progressRafRef.current);
      progressRafRef.current = null;
    }
  }, []);

  useEffect(() => {
    reduceMotionRef.current = reduceMotion;
  }, [reduceMotion]);

  useEffect(() => {
    return () => {
      cancelAll();
    };
  }, [cancelAll]);

  const handleLeave = useCallback(
    (next: () => void, from?: string, to?: string) => {
      cancelAll();

      const destination = to ?? from ?? "/";
      setTargetPath(destination);
      setPhase("leaving");

      if (reduceMotionRef.current) {
        setPercent(100);
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          next();
        }, REDUCED_HALF_MS);

        return () => {
          cancelAll();
        };
      }

      const start = performance.now();
      setPercent(12);

      const tickProgress = (now: number) => {
        const elapsed = now - start;
        const ratio = Math.min(elapsed / LEAVE_MS, 1);
        const eased = 1 - Math.pow(1 - ratio, 3);
        setPercent(Math.round(12 + eased * 78));
        if (ratio < 1) {
          progressRafRef.current = window.requestAnimationFrame(tickProgress);
        } else {
          progressRafRef.current = null;
        }
      };
      progressRafRef.current = window.requestAnimationFrame(tickProgress);

      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        next();
      }, LEAVE_MS);

      return () => {
        cancelAll();
      };
    },
    [cancelAll]
  );

  const handleEnter = useCallback(
    (next: () => void) => {
      cancelAll();

      const duration = reduceMotionRef.current ? REDUCED_HALF_MS : ENTER_MS;

      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        startTransition(() => {
          setPercent(100);
          setPhase("entering");
        });

        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          startTransition(() => {
            setPhase("idle");
          });
          next();
        }, duration);
      });

      return () => {
        cancelAll();
      };
    },
    [cancelAll]
  );

  const isVisible = phase !== "idle";
  const statusLabel = statusForRoute(targetPath);

  const curtainAnimate = reduceMotion
    ? {
        opacity: phase === "leaving" ? 1 : 0,
        clipPath: "inset(0% 0% 0% 0%)",
      }
    : phase === "leaving"
    ? {
        opacity: 1,
        clipPath: "inset(0% 0% 0% 0%)",
      }
    : phase === "entering"
    ? {
        opacity: 1,
        clipPath: "inset(0% 0% 100% 0%)",
      }
    : {
        opacity: 0,
        clipPath: "inset(100% 0% 0% 0%)",
      };

  const curtainTransition = reduceMotion
    ? {
        duration: phase === "idle" ? 0 : REDUCED_HALF_MS / 1000,
        ease: "easeInOut" as const,
      }
    : phase === "leaving"
    ? { duration: LEAVE_MS / 1000, ease: EASE_ATELIER }
    : phase === "entering"
    ? { duration: ENTER_MS / 1000, ease: EASE_ATELIER }
    : { duration: 0 };

  return (
    <TransitionRouter auto leave={handleLeave} enter={handleEnter}>
      {children}
      <m.div
        aria-hidden={!isVisible}
        initial={false}
        animate={curtainAnimate}
        transition={curtainTransition}
        style={{
          backgroundColor: "var(--surface)",
          color: "var(--ink)",
        }}
        className={`fixed inset-0 z-30 flex items-center justify-center px-6 sm:px-12 ${
          isVisible ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div className="grid w-full max-w-3xl grid-cols-3 items-center gap-4">
          <div
            className="font-mono text-[11px] uppercase tracking-[0.2em]"
            style={{ color: "var(--ink-mid)" }}
          >
            {statusLabel}
          </div>

          <div className="flex items-center justify-center">
            <WireframeBookGlyph
              active={isVisible}
              reducedMotion={reduceMotion}
              className="h-16 w-16 sm:h-20 sm:w-20"
            />
          </div>

          <div
            className="text-right font-mono text-[11px] tabular-nums tracking-[0.16em]"
            style={{ color: "var(--ink-mid)" }}
          >
            {String(percent).padStart(3, "0")}%
          </div>
        </div>
      </m.div>
    </TransitionRouter>
  );
}
