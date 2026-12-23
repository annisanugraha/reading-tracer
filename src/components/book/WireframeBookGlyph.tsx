"use client";

import { useEffect, useRef } from "react";
import { useAnimationFrame } from "framer-motion";

type Vec3 = readonly [number, number, number];
type Edge = readonly [number, number];

const HALF_W = 0.62;
const HALF_H = 0.86;
const HALF_D = 0.18;
const SPINE_CREASE_X = -HALF_W + 0.16;

// 12 vertices: front cover (0-3), back cover (4-7), spine crease (8-9), page block midline (10-11)
const VERTICES: readonly Vec3[] = [
  [-HALF_W, -HALF_H, HALF_D],
  [HALF_W, -HALF_H, HALF_D],
  [HALF_W, HALF_H, HALF_D],
  [-HALF_W, HALF_H, HALF_D],
  [-HALF_W, -HALF_H, -HALF_D],
  [HALF_W, -HALF_H, -HALF_D],
  [HALF_W, HALF_H, -HALF_D],
  [-HALF_W, HALF_H, -HALF_D],
  [SPINE_CREASE_X, -HALF_H, HALF_D],
  [SPINE_CREASE_X, HALF_H, HALF_D],
  [HALF_W - 0.02, -HALF_H + 0.03, 0],
  [HALF_W - 0.02, HALF_H - 0.03, 0],
];

// 14 edges: 4 front cover + 4 back cover + 4 thickness ribs + 1 spine crease + 1 page block midline
const EDGES: readonly Edge[] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
  [8, 9],
  [10, 11],
];

const FOCAL_LENGTH = 4.2;
const SCALE = 54;
const CENTER = 80;
const ICONIC_RX = (14 * Math.PI) / 180;
const ICONIC_RY = (32 * Math.PI) / 180;

function projectVertex(
  v: Vec3,
  rx: number,
  ry: number
): readonly [number, number] {
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);

  // Rotate around Y axis
  const x1 = v[0] * cosY + v[2] * sinY;
  const z1 = -v[0] * sinY + v[2] * cosY;

  // Rotate around X axis
  const y2 = v[1] * cosX - z1 * sinX;
  const z2 = v[1] * sinX + z1 * cosX;

  const perspective = FOCAL_LENGTH / (FOCAL_LENGTH - z2);
  const px = CENTER + x1 * SCALE * perspective;
  const py = CENTER + y2 * SCALE * perspective;

  return [px, py];
}

const INITIAL_POINTS = VERTICES.map((v) =>
  projectVertex(v, ICONIC_RX, ICONIC_RY)
);

export interface WireframeBookGlyphProps {
  active?: boolean;
  reducedMotion?: boolean;
  className?: string;
}

export function WireframeBookGlyph({
  active = false,
  reducedMotion = false,
  className,
}: WireframeBookGlyphProps) {
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const angleRef = useRef({ rx: ICONIC_RX, ry: ICONIC_RY });

  const applyPose = (rx: number, ry: number) => {
    const projected = VERTICES.map((v) => projectVertex(v, rx, ry));
    for (let i = 0; i < EDGES.length; i++) {
      const line = lineRefs.current[i];
      if (!line) continue;
      const [a, b] = EDGES[i];
      const [x1, y1] = projected[a];
      const [x2, y2] = projected[b];
      line.setAttribute("x1", x1.toFixed(2));
      line.setAttribute("y1", y1.toFixed(2));
      line.setAttribute("x2", x2.toFixed(2));
      line.setAttribute("y2", y2.toFixed(2));
    }
  };

  useEffect(() => {
    if (reducedMotion || !active) {
      angleRef.current = { rx: ICONIC_RX, ry: ICONIC_RY };
      applyPose(ICONIC_RX, ICONIC_RY);
    }
  }, [active, reducedMotion]);

  useAnimationFrame((time, delta) => {
    if (!active || reducedMotion) return;
    const dt = Math.min(delta, 50) / 1000;
    angleRef.current.ry += dt * 1.15;
    angleRef.current.rx = ICONIC_RX + Math.sin(time * 0.0018) * 0.09;
    applyPose(angleRef.current.rx, angleRef.current.ry);
  });

  return (
    <svg
      viewBox="0 0 160 160"
      width={72}
      height={72}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {EDGES.map(([a, b], index) => {
        const [x1, y1] = INITIAL_POINTS[a];
        const [x2, y2] = INITIAL_POINTS[b];
        return (
          <line
            key={`${a}-${b}`}
            ref={(el) => {
              lineRefs.current[index] = el;
            }}
            x1={x1.toFixed(2)}
            y1={y1.toFixed(2)}
            x2={x2.toFixed(2)}
            y2={y2.toFixed(2)}
            stroke="currentColor"
            strokeWidth={1.1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      })}
    </svg>
  );
}
