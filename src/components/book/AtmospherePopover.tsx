"use client";

import { useEffect, useRef, type RefObject } from "react";
import { AnimatePresence, m } from "framer-motion";
import {
  useAtmosphere,
  type PhaseSetting,
} from "@/components/providers/AtmosphereProvider";
import { cn } from "@/lib/utils";

const PHASE_OPTIONS: ReadonlyArray<{
  value: PhaseSetting;
  label: string;
  icon: string;
}> = [
  { value: "auto", label: "Auto", icon: "ri-time-line" },
  { value: "pagi", label: "Pagi", icon: "ri-sun-foggy-line" },
  { value: "siang", label: "Siang", icon: "ri-sun-line" },
  { value: "senja", label: "Senja", icon: "ri-sun-cloudy-line" },
  { value: "malam", label: "Malam", icon: "ri-moon-foggy-line" },
];

interface AtmospherePopoverProps {
  id: string;
  open: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

export function AtmospherePopover({
  id,
  open,
  onClose,
  triggerRef,
}: AtmospherePopoverProps) {
  const { phaseSetting, setPhaseSetting, motionPaused, toggleMotionPaused } =
    useAtmosphere();
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        triggerRef.current?.focus();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        popoverRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, onClose, triggerRef]);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          ref={popoverRef}
          id={id}
          role="dialog"
          aria-label="Pengaturan atmosfer"
          initial={{ opacity: 0, scale: 0.94, y: -6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -4 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-0 top-[calc(100%+0.6rem)] z-50 w-[18.5rem] max-w-[calc(100vw-2rem)] p-4"
          style={{
            transformOrigin: "top left",
            background: "var(--glass-base)",
            backdropFilter: "blur(24px) saturate(1.4)",
            WebkitBackdropFilter: "blur(24px) saturate(1.4)",
            border: "1px solid var(--border-control)",
            borderRadius: "1rem",
            boxShadow: "var(--shadow-modal)",
          }}
        >
          {/* Fase Waktu */}
          <section aria-labelledby={`${id}-phase-label`}>
            <p
              id={`${id}-phase-label`}
              className="label-meta mb-2.5"
              style={{ fontSize: "0.6rem", letterSpacing: "0.18em" }}
            >
              Fase waktu
            </p>
            <div
              role="group"
              aria-labelledby={`${id}-phase-label`}
              className="grid grid-cols-5 gap-1.5"
            >
              {PHASE_OPTIONS.map((option) => {
                const active = phaseSetting === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPhaseSetting(option.value)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-[0.68rem] font-medium transition-colors duration-200",
                      "border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                    )}
                    style={{
                      background: active ? "var(--btn-bg)" : "var(--surface-elev)",
                      color: active ? "var(--btn-fg)" : "var(--ink)",
                      borderColor: active
                        ? "var(--btn-bg)"
                        : "var(--border-control)",
                    }}
                  >
                    <i
                      className={cn(option.icon, "leading-none")}
                      style={{ fontSize: "0.95rem" }}
                      aria-hidden="true"
                    />
                    <span className="leading-none">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <div
            className="my-3.5 h-px w-full"
            style={{ background: "var(--hairline)" }}
            aria-hidden="true"
          />

          {/* Kontrol jeda gerak WCAG 2.2.2 — label bertukar tanpa aria-pressed ganda */}
          <section aria-labelledby={`${id}-motion-label`}>
            <p
              id={`${id}-motion-label`}
              className="label-meta mb-2"
              style={{ fontSize: "0.6rem", letterSpacing: "0.18em" }}
            >
              Gerak latar
            </p>
            <button
              type="button"
              onClick={toggleMotionPaused}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left text-[0.8rem] font-medium transition-colors duration-200",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              )}
              style={{
                background: "var(--surface-elev)",
                color: "var(--ink)",
                borderColor: "var(--border-control)",
              }}
            >
              <span className="inline-flex items-center gap-2">
                <i
                  className={cn(
                    motionPaused ? "ri-play-circle-line" : "ri-pause-circle-line",
                    "leading-none"
                  )}
                  style={{ fontSize: "1rem", color: "var(--accent)" }}
                  aria-hidden="true"
                />
                <span>{motionPaused ? "Aktifkan latar" : "Tenangkan latar"}</span>
              </span>
              <span
                className="font-mono text-[0.62rem] uppercase tracking-[0.14em]"
                style={{ color: "var(--ink-mid)" }}
              >
                {motionPaused ? "Jeda" : "Aktif"}
              </span>
            </button>
          </section>
        </m.div>
      )}
    </AnimatePresence>
  );
}
