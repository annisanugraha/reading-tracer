"use client";

import Link from "next/link";
import { m, useReducedMotion } from "framer-motion";
import { useAtmosphere } from "@/components/providers/AtmosphereProvider";

export default function NotFound() {
  const { motionPaused } = useAtmosphere();
  const prefersReduced = useReducedMotion();
  const reduceMotion = Boolean(prefersReduced || motionPaused);

  return (
    <div className="flex w-full flex-1 flex-col items-center justify-center px-4 pb-12 pt-32 text-center">
      <m.div
        initial={reduceMotion ? false : { opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="flex max-w-md flex-col items-center"
      >
        <div className="eyebrow mb-5 opacity-80">Halaman Tidak Ditemukan</div>
        <h1
          className="heading-display mb-4 flex gap-2 text-balance"
          style={{
            fontSize: "clamp(4rem, 12vw, 7.5rem)",
            color: "var(--ink)",
            lineHeight: 1,
          }}
        >
          <m.span
            className="inline-block"
            animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
            transition={
              reduceMotion
                ? undefined
                : { duration: 4.4, repeat: Infinity, ease: "easeInOut" }
            }
          >
            4
          </m.span>
          <m.span
            className="inline-block"
            style={{ color: "var(--accent)" }}
            animate={reduceMotion ? undefined : { y: [0, -12, 0] }}
            transition={
              reduceMotion
                ? undefined
                : {
                    duration: 4.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.2,
                  }
            }
          >
            0
          </m.span>
          <m.span
            className="inline-block"
            animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
            transition={
              reduceMotion
                ? undefined
                : {
                    duration: 4.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.4,
                  }
            }
          >
            4
          </m.span>
        </h1>

        <p
          className="mb-9 max-w-sm text-balance"
          style={{
            fontSize: "1rem",
            lineHeight: 1.6,
            color: "var(--ink-mid)",
          }}
        >
          Halaman ini tidak tersedia di rak. Kamu bisa kembali ke beranda untuk
          melanjutkan bacaan.
        </p>

        <m.div
          whileHover={reduceMotion ? undefined : { y: -1 }}
          whileTap={reduceMotion ? undefined : { scale: 0.98 }}
        >
          <Link href="/" className="btn btn-ink">
            <i className="ri-arrow-left-line mr-2" />
            Kembali ke Atelier
          </Link>
        </m.div>
      </m.div>
    </div>
  );
}
