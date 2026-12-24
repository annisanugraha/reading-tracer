"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  useAtmosphere,
  type Phase,
  type PhaseSetting,
} from "@/components/providers/AtmosphereProvider";
import { cn } from "@/lib/utils";

const DIAL_CENTER = 240;
const R_INNER = 68;
const R_OUTER = 188;
const R_CTRL = 133.1;
const R_LABEL = 208;
const CTRL_ANGLE_OFFSET = (22 * Math.PI) / 180;

interface CurvedSpoke {
  minute: number;
  path: string;
  isMajor: boolean;
  labelX: number;
  labelY: number;
  labelText: string;
}

function round1(value: number): string {
  return value.toFixed(1);
}

const CURVED_SPOKES: ReadonlyArray<CurvedSpoke> = Array.from(
  { length: 60 },
  (_, minute) => {
    const theta = (minute / 60) * Math.PI * 2 - Math.PI / 2;
    const ctrlTheta = theta + CTRL_ANGLE_OFFSET;

    const x1 = DIAL_CENTER + R_INNER * Math.cos(theta);
    const y1 = DIAL_CENTER + R_INNER * Math.sin(theta);
    const cx = DIAL_CENTER + R_CTRL * Math.cos(ctrlTheta);
    const cy = DIAL_CENTER + R_CTRL * Math.sin(ctrlTheta);
    const x2 = DIAL_CENTER + R_OUTER * Math.cos(theta);
    const y2 = DIAL_CENTER + R_OUTER * Math.sin(theta);

    const labelX = DIAL_CENTER + R_LABEL * Math.cos(theta);
    const labelY = DIAL_CENTER + R_LABEL * Math.sin(theta);

    return {
      minute,
      path: `M ${round1(x1)} ${round1(y1)} Q ${round1(cx)} ${round1(cy)} ${round1(x2)} ${round1(y2)}`,
      isMajor: minute % 5 === 0,
      labelX,
      labelY,
      labelText: String(minute).padStart(2, "0"),
    };
  }
);

const PHASE_LABELS: Record<Phase, string> = {
  pagi: "PAGI",
  siang: "SIANG",
  senja: "SENJA",
  malam: "MALAM",
};

const PHASE_OPTIONS: ReadonlyArray<{
  value: PhaseSetting;
  label: string;
}> = [
  { value: "pagi", label: "Pagi" },
  { value: "siang", label: "Siang" },
  { value: "senja", label: "Senja" },
  { value: "malam", label: "Malam" },
  { value: "auto", label: "Auto" },
];

function getClientTimeSnapshot(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function getServerTimeSnapshot(): string {
  return "--:--";
}

function subscribeMinuteClock(callback: () => void): () => void {
  let intervalId: number | undefined;
  const now = new Date();
  const msUntilNextMinute =
    (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 50;

  const timeoutId = window.setTimeout(() => {
    callback();
    intervalId = window.setInterval(callback, 60_000);
  }, msUntilNextMinute);

  return () => {
    window.clearTimeout(timeoutId);
    if (intervalId !== undefined) {
      window.clearInterval(intervalId);
    }
  };
}

export interface CurvedHorologicalClockProps {
  /** Optional ready-to-wire hook for ambient soundboard integration. */
  ambientPlaying?: boolean;
  onToggleAmbient?: () => void;
  ambientLabel?: string;
}

export function CurvedHorologicalClock({
  ambientPlaying = false,
  onToggleAmbient,
  ambientLabel,
}: CurvedHorologicalClockProps) {
  const {
    phase,
    phaseSetting,
    setPhaseSetting,
    motionPaused,
    toggleMotionPaused,
  } = useAtmosphere();

  const timeString = useSyncExternalStore(
    subscribeMinuteClock,
    getClientTimeSnapshot,
    getServerTimeSnapshot
  );

  const activeMinute =
    timeString === "--:--" ? -1 : Number.parseInt(timeString.slice(3, 5), 10);
  const resolvedAmbientLabel =
    ambientLabel ?? (ambientPlaying ? "Hentikan hujan" : "Putar hujan");

  return (
    <aside
      aria-label="Jam horologis dan kontrol atmosfer"
      className="flex h-full min-h-0 flex-col justify-between gap-6 px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-8"
    >
      {/* Zona Atas: Label fase mono tipis — langsung opacity: 1 untuk LCP */}
      <header className="flex items-center justify-between gap-3">
        <p
          className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.16em]"
          style={{ color: "var(--ink-mid)", opacity: 1 }}
        >
          {PHASE_LABELS[phase]} · ATELIER
        </p>
        <span
          className="font-mono text-[0.68rem] uppercase tracking-[0.14em]"
          style={{ color: "var(--ink-mid)" }}
        >
          {phaseSetting === "auto" ? "OTOMATIS" : "MANUAL"}
        </span>
      </header>

      {/* Zona Tengah: Dial SVG 60 jari-jari lengkung Bézier + jam pusat tabular-nums */}
      <div className="relative mx-auto flex w-full max-w-[21rem] flex-1 items-center justify-center sm:max-w-[23.5rem] lg:max-w-[26rem]">
        <svg
          viewBox="0 0 480 480"
          role="img"
          aria-label={`Dial horologis menunjukkan pukul ${timeString === "--:--" ? "saat ini" : timeString}`}
          className="h-auto w-full select-none"
          style={{ color: "var(--ink)" }}
        >
          {/* Lingkar referensi pusat tipis 1px */}
          <circle
            cx={DIAL_CENTER}
            cy={DIAL_CENTER}
            r={R_INNER}
            fill="none"
            stroke="currentColor"
            strokeWidth={1}
            opacity={0.14}
          />

          {/* 60 jari-jari lengkung Bézier kuadratik */}
          <g fill="none" strokeLinecap="round">
            {CURVED_SPOKES.map((spoke) => {
              const isActive = spoke.minute === activeMinute;
              return (
                <path
                  key={spoke.minute}
                  d={spoke.path}
                  stroke={isActive ? "var(--accent)" : "currentColor"}
                  strokeWidth={isActive ? 1.65 : spoke.isMajor ? 1.15 : 1}
                  opacity={isActive ? 0.92 : spoke.isMajor ? 0.28 : 0.14}
                  className="transition-opacity duration-300"
                />
              );
            })}
          </g>

          {/* Label menit pada r_label = 208 (opacity 0.35) */}
          <g
            aria-hidden="true"
            textAnchor="middle"
            dominantBaseline="central"
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "10.5px",
              letterSpacing: "0.06em",
            }}
          >
            {CURVED_SPOKES.filter((spoke) => spoke.isMajor).map((spoke) => {
              const isActive = spoke.minute === activeMinute;
              return (
                <text
                  key={spoke.minute}
                  x={round1(spoke.labelX)}
                  y={round1(spoke.labelY)}
                  fill={isActive ? "var(--accent)" : "currentColor"}
                  opacity={isActive ? 0.92 : 0.35}
                >
                  {spoke.labelText}
                </text>
              );
            })}
          </g>
        </svg>

        {/* Jam digital pusat HH:MM — JetBrains Mono tabular-nums, langsung opacity: 1 */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <time
            dateTime={timeString === "--:--" ? undefined : timeString}
            className="num-ticker font-mono text-[clamp(2rem,3.6vw,2.75rem)] font-normal leading-none tracking-[-0.04em]"
            style={{ color: "var(--ink)", opacity: 1 }}
          >
            {timeString}
          </time>
        </div>
      </div>

      {/* Zona Bawah: Kontrol fase, jeda latar (WCAG 2.2.2), kait audio, & tautan rak */}
      <footer className="flex flex-col gap-3.5 pt-4" style={{ borderTop: "1px solid var(--hairline)" }}>
        {/* Pemilih Fase Waktu */}
        <div
          role="group"
          aria-label="Pilih fase waktu"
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
                  "rounded-md border px-1.5 py-2 font-mono text-[0.68rem] font-medium tracking-[0.04em] transition-colors duration-200",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                )}
                style={{
                  background: active ? "var(--btn-bg)" : "transparent",
                  color: active ? "var(--btn-fg)" : "var(--ink)",
                  borderColor: active
                    ? "var(--btn-bg)"
                    : "var(--border-control)",
                }}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* Kontrol jeda latar (tanpa aria-pressed ganda) + kait suara ambient */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleMotionPaused}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-sans text-[0.76rem] font-medium transition-colors duration-200",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              )}
              style={{
                background: "transparent",
                color: "var(--ink)",
                borderColor: "var(--border-control)",
              }}
            >
              <i
                className={cn(
                  motionPaused ? "ri-play-circle-line" : "ri-pause-circle-line",
                  "leading-none"
                )}
                style={{ color: "var(--accent)", fontSize: "0.92rem" }}
                aria-hidden="true"
              />
              <span>{motionPaused ? "Aktifkan latar" : "Tenangkan latar"}</span>
            </button>

            <button
              type="button"
              onClick={onToggleAmbient}
              disabled={!onToggleAmbient}
              aria-label={
                onToggleAmbient
                  ? resolvedAmbientLabel
                  : `${resolvedAmbientLabel} (audio ambient belum terhubung)`
              }
              title={
                onToggleAmbient
                  ? resolvedAmbientLabel
                  : "Kontrol suara ambient siap dihubungkan"
              }
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-sans text-[0.76rem] font-medium transition-colors duration-200",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              )}
              style={{
                background: ambientPlaying ? "var(--btn-bg)" : "transparent",
                color: ambientPlaying ? "var(--btn-fg)" : "var(--ink)",
                borderColor: ambientPlaying
                  ? "var(--btn-bg)"
                  : "var(--border-control)",
              }}
            >
              <i
                className={cn(
                  ambientPlaying ? "ri-volume-up-line" : "ri-rainy-line",
                  "leading-none"
                )}
                style={{
                  color: ambientPlaying ? "var(--btn-fg)" : "var(--accent)",
                  fontSize: "0.92rem",
                }}
                aria-hidden="true"
              />
              <span>{resolvedAmbientLabel}</span>
            </button>
          </div>

          <Link href="/koleksi" className="editorial-link shrink-0">
            <span>Buka Rak Buku</span>
            <i className="ri-arrow-right-line" aria-hidden="true" />
          </Link>
        </div>
      </footer>
    </aside>
  );
}
