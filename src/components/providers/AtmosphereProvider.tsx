"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type Phase = "pagi" | "siang" | "senja" | "malam";
export type PhaseSetting = "auto" | Phase;

export const PHASE_STORAGE_KEY = "atelier-phase-override";
export const MOTION_STORAGE_KEY = "atelier-motion";

const PHASE_EVENT = "atelier:phase-change";
const MOTION_EVENT = "atelier:motion-change";
const listeners = new Set<() => void>();
const motionListeners = new Set<() => void>();

export function isValidPhase(value: string | null): value is Phase {
  return (
    value === "pagi" ||
    value === "siang" ||
    value === "senja" ||
    value === "malam"
  );
}

export function resolvePhaseFromHour(hour: number): Phase {
  if (hour >= 5 && hour < 11) return "pagi";
  if (hour >= 11 && hour < 16) return "siang";
  if (hour >= 16 && hour < 19) return "senja";
  return "malam";
}

function readStoredPhaseSetting(): PhaseSetting {
  if (typeof window === "undefined") return "auto";
  try {
    const raw = window.localStorage.getItem(PHASE_STORAGE_KEY);
    return isValidPhase(raw) ? raw : "auto";
  } catch {
    return "auto";
  }
}

function notifyPhaseListeners() {
  listeners.forEach((listener) => listener());
}

function subscribePhase(callback: () => void) {
  listeners.add(callback);

  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === PHASE_STORAGE_KEY) {
      callback();
    }
  };
  const onCustom = () => callback();

  window.addEventListener("storage", onStorage);
  window.addEventListener(PHASE_EVENT, onCustom);

  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(PHASE_EVENT, onCustom);
  };
}

function getServerPhaseSetting(): PhaseSetting {
  return "auto";
}

function subscribeClock(callback: () => void) {
  const intervalId = window.setInterval(callback, 60_000);
  return () => window.clearInterval(intervalId);
}

function getClientPhaseFromClock(): Phase {
  return resolvePhaseFromHour(new Date().getHours());
}

function getServerPhaseFromClock(): Phase {
  return "siang";
}

function readStoredMotionPaused(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(MOTION_STORAGE_KEY) === "paused";
  } catch {
    return false;
  }
}

function notifyMotionListeners() {
  motionListeners.forEach((listener) => listener());
}

function subscribeMotion(callback: () => void) {
  motionListeners.add(callback);

  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === MOTION_STORAGE_KEY) {
      callback();
    }
  };
  const onCustom = () => callback();

  window.addEventListener("storage", onStorage);
  window.addEventListener(MOTION_EVENT, onCustom);

  return () => {
    motionListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(MOTION_EVENT, onCustom);
  };
}

function getServerMotionPaused(): boolean {
  return false;
}

function syncMotionDataset(paused: boolean) {
  if (paused) {
    document.documentElement.dataset.motion = "paused";
  } else {
    delete document.documentElement.dataset.motion;
  }
}

interface AtmosphereContextValue {
  phase: Phase;
  phaseSetting: PhaseSetting;
  setPhaseSetting: (next: PhaseSetting) => void;
  motionPaused: boolean;
  toggleMotionPaused: () => void;
}

const AtmosphereContext = createContext<AtmosphereContextValue | null>(null);

export function AtmosphereProvider({ children }: { children: ReactNode }) {
  const phaseSetting = useSyncExternalStore(
    subscribePhase,
    readStoredPhaseSetting,
    getServerPhaseSetting
  );

  const clockPhase = useSyncExternalStore(
    subscribeClock,
    getClientPhaseFromClock,
    getServerPhaseFromClock
  );

  const motionPaused = useSyncExternalStore(
    subscribeMotion,
    readStoredMotionPaused,
    getServerMotionPaused
  );

  const phase: Phase = phaseSetting === "auto" ? clockPhase : phaseSetting;

  useEffect(() => {
    document.documentElement.dataset.phase = phase;
  }, [phase]);

  useEffect(() => {
    syncMotionDataset(motionPaused);
  }, [motionPaused]);

  const setPhaseSetting = useCallback((next: PhaseSetting) => {
    try {
      if (next === "auto") {
        window.localStorage.removeItem(PHASE_STORAGE_KEY);
      } else {
        window.localStorage.setItem(PHASE_STORAGE_KEY, next);
      }
    } catch {
      // Ignore storage errors (e.g. private browsing restrictions)
    }

    const resolved = next === "auto" ? getClientPhaseFromClock() : next;
    document.documentElement.dataset.phase = resolved;
    window.dispatchEvent(new Event(PHASE_EVENT));
    notifyPhaseListeners();
  }, []);

  const toggleMotionPaused = useCallback(() => {
    const nextPaused = !readStoredMotionPaused();
    try {
      if (nextPaused) {
        window.localStorage.setItem(MOTION_STORAGE_KEY, "paused");
      } else {
        window.localStorage.removeItem(MOTION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors (e.g. private browsing restrictions)
    }

    syncMotionDataset(nextPaused);
    window.dispatchEvent(new Event(MOTION_EVENT));
    notifyMotionListeners();
  }, []);

  const value = useMemo<AtmosphereContextValue>(
    () => ({
      phase,
      phaseSetting,
      setPhaseSetting,
      motionPaused,
      toggleMotionPaused,
    }),
    [phase, phaseSetting, setPhaseSetting, motionPaused, toggleMotionPaused]
  );

  return (
    <AtmosphereContext.Provider value={value}>
      {children}
    </AtmosphereContext.Provider>
  );
}

export function useAtmosphere(): AtmosphereContextValue {
  const ctx = useContext(AtmosphereContext);
  if (!ctx) {
    throw new Error("useAtmosphere must be used within an AtmosphereProvider");
  }
  return ctx;
}
