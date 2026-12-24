"use client";

import { useBooks } from "@/hooks/useBooks";
import { CurvedHorologicalClock } from "@/components/book/CurvedHorologicalClock";
import { HeroShowcasePanel } from "@/components/book/HeroShowcasePanel";

export default function HomePage() {
  const { books, siap, statistik } = useBooks();

  return (
    <div className="hero-split-shell grid w-full min-h-[100svh] h-auto grid-cols-1 overflow-visible pt-20 lg:h-[100svh] lg:grid-cols-[44fr_56fr] lg:overflow-hidden">
      {/* Panel Kiri Diam — Jam Horologis Radial Melengkung */}
      <div
        className="min-w-0 border-b lg:h-full lg:min-h-0 lg:border-b-0 lg:border-r"
        style={{ borderColor: "var(--hairline)" }}
      >
        <CurvedHorologicalClock />
      </div>

      {/* Panel Kanan Scrollable Independen — Pameran Bacaan Aktif */}
      <div className="min-w-0 lg:h-full lg:min-h-0">
        <HeroShowcasePanel
          books={books}
          siap={siap}
          statistik={{
            total: statistik.total,
            sedang: statistik.sedang,
            selesai: statistik.selesai,
          }}
        />
      </div>
    </div>
  );
}
