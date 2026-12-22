"use client";

import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { m, useInView, AnimatePresence } from "framer-motion";

export interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: string;
  accent?: "blue" | "pink" | "pale" | "mauve" | "mute";
  className?: string;
}

/**
 * StatCard v2 — neumorphism card with odometer rolling digits,
 * hover sparkle particles, animated progressive border reveal,
 * and gradient background rotation.
 */
export function StatCard({
  label,
  value,
  hint,
  icon = "ri-book-mark-line",
  accent = "pale",
  className = "",
}: StatCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const [isHovered, setIsHovered] = useState(false);

  const accentBg: Record<string, string> = {
    blue: "linear-gradient(135deg, var(--badge-blue) 0%, var(--surface-elev) 100%)",
    pink: "linear-gradient(135deg, var(--badge-pink) 0%, var(--surface-elev) 100%)",
    pale: "linear-gradient(135deg, var(--badge-blue) 0%, var(--badge-purple) 100%)",
    mauve: "linear-gradient(135deg, var(--badge-purple) 0%, var(--surface-elev) 100%)",
    mute: "linear-gradient(135deg, var(--surface) 0%, var(--surface-elev) 100%)",
  };

  const accentColor: Record<string, string> = {
    blue: "var(--accent)",
    pink: "var(--accent-rose)",
    pale: "var(--accent)",
    mauve: "var(--accent-purple)",
    mute: "var(--ink-mid)",
  };

  return (
    <m.div
      ref={ref}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative overflow-hidden p-5 ${className}`}
      style={{
        background: accentBg[accent],
        border: "1px solid var(--hairline)",
        borderRadius: "1rem",
        boxShadow: "var(--shadow-nm)",
      }}
    >
      {/* Animated border reveal — draws itself when card enters viewport */}
      <m.span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius: "inherit",
          border: `1.5px solid ${accentColor[accent]}`,
          opacity: 0.35,
          clipPath: inView
            ? "inset(0% 0% 0% 0%)"
            : "inset(0% 100% 100% 0%)",
          transition: "clip-path 1.2s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />

      {/* Top hairline accent */}
      <span
        aria-hidden
        className="absolute top-0 left-6 right-6 h-px"
        style={{
          background: "var(--top-highlight-line)",
        }}
      />

      {/* Icon bubble — morphs on hover */}
      <m.div
        whileHover={{ scale: 1.08, rotate: -6 }}
        transition={{ type: "spring", stiffness: 320, damping: 18 }}
        className="mb-3 inline-flex h-9 w-9 items-center justify-center"
        style={{
          background: "var(--surface-elev)",
          border: "1px solid var(--border-control)",
          borderRadius: "10px",
          boxShadow: "var(--shadow-float)",
        }}
      >
        <i
          className={isHovered ? icon.replace("-line", "-fill") : icon}
          style={{
            fontSize: "1.05rem",
            color: "var(--ink)",
            transition: "all 0.4s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </m.div>

      {/* Odometer value */}
      <div
        className="num-ticker font-display text-[2.2rem] font-normal leading-none tracking-tight"
        style={{ color: "var(--ink)" }}
      >
        <OdometerValue value={value} active={inView} />
      </div>

      <div className="mt-2 label-meta" style={{ color: "var(--ink-mid)" }}>
        {label}
      </div>

      {hint && (
        <div
          className="mt-1 font-display text-[0.78rem] italic"
          style={{ color: "var(--ink-mid)" }}
        >
          {hint}
        </div>
      )}

      {/* Hover sparkle particles */}
      <AnimatePresence>
        {isHovered && <SparkleParticles color={accentColor[accent]} />}
      </AnimatePresence>
    </m.div>
  );
}

/* ── Odometer Rolling Value ──────────────────────────────────── */

function OdometerValue({
  value,
  active,
}: {
  value: ReactNode;
  active: boolean;
}) {
  if (typeof value === "number") {
    return <OdometerNumber target={active ? value : 0} />;
  }

  if (typeof value === "string") {
    const match = value.match(/(-?\d+\.?\d*)/);
    if (match) {
      const num = parseFloat(match[0]);
      const prefix = value.slice(0, value.indexOf(match[0]));
      const suffix = value.slice(value.indexOf(match[0]) + match[0].length);
      const isFloat = match[0].includes(".");
      return (
        <>
          {prefix && <span>{prefix}</span>}
          <OdometerNumber
            target={active ? num : 0}
            decimals={isFloat ? 1 : 0}
          />
          {suffix && <span>{suffix}</span>}
        </>
      );
    }
    return <>{value}</>;
  }

  return <>{value}</>;
}

function OdometerNumber({
  target,
  decimals = 0,
}: {
  target: number;
  decimals?: number;
}) {
  const [display, setDisplay] = useState(0);
  const prevRef = useRef(0);
  const rafRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const start = prevRef.current;
    const end = target;
    const duration = 1400;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (end - start) * eased;
      setDisplay(current);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        prevRef.current = end;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString("id-ID");

  const digits = formatted.split("");

  return (
    <span className="odometer-container" aria-label={formatted}>
      {digits.map((char, i) => {
        const isDigit = /\d/.test(char);
        if (!isDigit) {
          return (
            <span key={`sep-${i}`} style={{ width: "0.35em", textAlign: "center" }}>
              {char}
            </span>
          );
        }
        return <RollingDigit key={`d-${i}`} digit={parseInt(char)} />;
      })}
    </span>
  );
}

function RollingDigit({ digit }: { digit: number }) {
  return (
    <span className="odometer-digit">
      <span
        className="odometer-digit-inner"
        style={{
          transform: `translateY(-${digit * 10}%)`,
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n}>{n}</span>
        ))}
      </span>
    </span>
  );
}

/* ── Sparkle Particles ──────────────────────────────────────── */

const SPARKLE_PARTICLES = [
  { id: 0, left: "18%", delay: 0.05, size: 3, offsetY: -28, duration: 0.9 },
  { id: 1, left: "34%", delay: 0.18, size: 4, offsetY: -36, duration: 1.05 },
  { id: 2, left: "50%", delay: 0.32, size: 2.5, offsetY: -24, duration: 0.85 },
  { id: 3, left: "64%", delay: 0.12, size: 4.5, offsetY: -34, duration: 1.1 },
  { id: 4, left: "78%", delay: 0.26, size: 3, offsetY: -30, duration: 0.95 },
  { id: 5, left: "42%", delay: 0.4, size: 2.5, offsetY: -22, duration: 1.0 },
];

function SparkleParticles({ color }: { color: string }) {
  return (
    <>
      {SPARKLE_PARTICLES.map((p) => (
        <m.span
          key={p.id}
          initial={{ opacity: 0, y: 0, scale: 0 }}
          animate={{
            opacity: [0, 1, 0],
            y: [0, p.offsetY],
            scale: [0, 1, 0.3],
          }}
          exit={{ opacity: 0 }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="pointer-events-none absolute"
          style={{
            left: p.left,
            bottom: "30%",
            width: `${p.size}px`,
            height: `${p.size}px`,
            borderRadius: "50%",
            background: color,
          }}
        />
      ))}
    </>
  );
}
