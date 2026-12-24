"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ReactLenis } from "lenis/react";
import type { LenisOptions } from "lenis";
import { useAtmosphere } from "./AtmosphereProvider";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const LENIS_OPTIONS: LenisOptions = {
  lerp: 0.09,
  smoothWheel: true,
  syncTouch: false,
  autoRaf: true,
  allowNestedScroll: true,
  respectReducedMotion: true,
};

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const { motionPaused } = useAtmosphere();
  const pathname = usePathname();
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const isHeroRoute = pathname === "/";
  const isReaderRoute = pathname?.startsWith("/baca") ?? false;
  const shouldDisable =
    motionPaused || prefersReducedMotion || isHeroRoute || isReaderRoute;

  return (
    <>
      {!shouldDisable && (
        <ReactLenis root options={LENIS_OPTIONS}>
          <></>
        </ReactLenis>
      )}
      {children}
    </>
  );
}
