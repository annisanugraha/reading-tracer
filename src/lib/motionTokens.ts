/**
 * Canonical motion tokens for Reading Atelier v2.
 * Shared across Framer Motion transitions, springs, and reduced-motion fallbacks.
 */

export const EASE_OUT_HOUSE = [0.23, 1, 0.32, 1] as const;
export const EASE_ATELIER = [0.22, 1, 0.36, 1] as const;
export const EASE_IN_OUT_MOVE = [0.77, 0, 0.175, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

export const SPRING_TACTILE = {
  type: "spring" as const,
  stiffness: 360,
  damping: 32,
  mass: 0.9,
};

export const SPRING_SETTLE = {
  type: "spring" as const,
  visualDuration: 0.38,
  bounce: 0,
};

export const SPRING_HEAVY_PAPER = {
  type: "spring" as const,
  visualDuration: 0.48,
  bounce: -0.15,
};

export const REDUCED_FADE = {
  duration: 0.18,
  ease: "easeInOut" as const,
};
