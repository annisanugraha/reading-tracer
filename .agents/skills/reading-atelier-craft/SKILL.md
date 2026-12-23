---
name: reading-atelier-craft
description: Design engineering, motion physics, OKLCH 4-phase color tokens, CSS 3D guardrails, and Windows build verification rules for the Reading Atelier Next.js 16 + React 19 + Tailwind v4 + Framer Motion 12 codebase. Use whenever editing UI, motion, CSS 3D books, Dossier tabs, PDF reader, or Storybook stories in perpustakaan-pribadi.
compatibility: Next.js 16.2.9, React 19.2.4, Tailwind CSS 4, Framer Motion 12 (LazyMotion strict + domMax), Lenis 1.3.32, next-transition-router, Supabase, Storybook 10.4.6, Windows PowerShell.
---

# Reading Atelier Craft & Motion Contract

## 1. Non-Negotiable Brand Guardrails

- **Floating Top Bar (`Navbar.tsx`)**: Keep intact at `z-40`, isolated outside any `preserve-3d` tree.
- **4-Phase OKLCH Sky (`pagi`, `siang`, `senja`, `malam`)**: Preserve Pink–Blue–Purple (+ Navy) DNA. NEVER write hardcoded hex/rgba in `.tsx` UI files; consume CSS variables from `src/app/globals.css`.
- **Minimal Text (Awwwards Discipline)**: Strip explanatory UI copy, pulsing status dots, eyebrow chips above headings, and nested `rounded-2xl` cards. Let books, typography, and `1px solid var(--hairline)` structure carry hierarchy.
- **Windows DPI Safety**: Always use `1px` borders (NEVER `0.5px`). Use JetBrains Mono or Inter with `tabular-nums` for clocks/counters (NEVER Fraunces, which lacks tabular figures). Add `padding-right: 0.14em` on italic Fraunces display `em`.

## 2. Motion & GPU Rules (Framer Motion 12 + Lenis 1.3.32)

- Use `m.*` ONLY (never `motion.*` inside `<LazyMotion strict>`).
- Never mix GSAP or Three.js with Framer Motion 12; keep Framer Motion 12 (`m.*`) and CSS transitions/masks as the single motion source.
- Never use `useState` for continuous pointer/wheel/drag values; use `useMotionValue` + `useTransform`.
- Never animate `opacity: 0` on Hero LCP elements or show a blocking cold-load SSR preloader.
- Never apply `overflow: hidden`, `opacity < 1`, `filter`, `clip-path`, or `backdrop-filter` to a `transform-style: preserve-3d` parent (causes flattening and breaks Chrome/Firefox glassmorphism).
- Promote `will-change: transform` ONLY on active hover/drag/transition, then reset to `auto`.
- Always ship reduced-motion parity (WCAG 2.2.2 & 2.3.3: `useReducedMotion()` + `motionPaused` from `useAtmosphere()`): replace 3D rotation/spatial slides with 180ms opacity crossfade; never omit state feedback.
- Gate hover effects with `@media (hover: hover)` and keep `syncTouch: false` and `allowNestedScroll: true` on Lenis.

## 3. Sequential Windows Verification Gate (MANDATORY)

Never run checks in parallel on this Windows machine. Run strictly in order from `perpustakaan-pribadi/`:

```powershell
npx tsc --noEmit
npm run lint
$env:NODE_OPTIONS='--max-old-space-size=768'; npm run build
npx vitest --project=storybook # when stories or shared UI components change
```

## 4. Git Hygiene (Branch `v2`)

- Stay on branch `v2`. NEVER run `git add .` or `git push --force`.
- Stage ONLY the explicitly scoped files for the active stage; never commit `.env.local`, local mock fixtures, or private PDFs.
