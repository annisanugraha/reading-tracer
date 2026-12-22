"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  m,
  useScroll,
  useMotionValue,
  useSpring,
  AnimatePresence,
} from "framer-motion";
import { cn } from "@/lib/utils";
import { AtmospherePopover } from "@/components/book/AtmospherePopover";
import { useAtmosphere } from "@/components/providers/AtmosphereProvider";

const ATMOSPHERE_POPOVER_ID = "atmosphere-popover";

const NAV_ITEMS = [
  { href: "/", label: "Atelier", icon: "ri-home-5-line", iconFilled: "ri-home-5-fill" },
  { href: "/koleksi", label: "Koleksi", icon: "ri-book-2-line", iconFilled: "ri-book-2-fill" },
  { href: "/review", label: "Review", icon: "ri-quill-pen-line", iconFilled: "ri-quill-pen-fill" },
];

const subscribeNoop = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

function getGreeting(): { text: string; icon: string } {
  const h = new Date().getHours();
  if (h < 5) return { text: "Selamat malam", icon: "ri-moon-foggy-line" };
  if (h < 11) return { text: "Selamat pagi", icon: "ri-sun-foggy-line" };
  if (h < 15) return { text: "Selamat siang", icon: "ri-sun-line" };
  if (h < 18) return { text: "Selamat sore", icon: "ri-sun-cloudy-line" };
  return { text: "Selamat malam", icon: "ri-moon-foggy-line" };
}

/* Magnetic hover hook */
function useMagnetic(strength = 0.3) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 250, damping: 20 });
  const sy = useSpring(y, { stiffness: 250, damping: 20 });
  const ref = useRef<HTMLSpanElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    x.set((e.clientX - cx) * strength);
    y.set((e.clientY - cy) * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return { ref, sx, sy, handleMove, handleLeave };
}

export function Navbar() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { motionPaused } = useAtmosphere();

  const closePopover = useCallback(() => setPopoverOpen(false), []);

  useEffect(() => {
    return scrollY.on("change", (v) => {
      setScrolled(v > 60);
    });
  }, [scrollY]);

  const isHydrated = useSyncExternalStore(
    subscribeNoop,
    getClientHydrated,
    getServerHydrated
  );
  const greeting = isHydrated ? getGreeting() : null;

  return (
    <m.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
      className="fixed top-0 left-0 right-0 z-40 px-3 sm:px-6"
      style={{ paddingTop: scrolled ? "0.6rem" : "1.1rem" }}
    >
      <m.div
        className="relative mx-auto"
        animate={{
          maxWidth: scrolled ? "32rem" : "72rem",
        }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <m.nav
          className={cn(
            "flex items-center justify-between transition-all duration-700",
            scrolled ? "px-2 sm:px-3" : "px-3 sm:px-4"
          )}
          style={{
            height: scrolled ? "3rem" : "3.75rem",
            background: "var(--glass-base)",
            backdropFilter: "blur(24px) saturate(1.5)",
            WebkitBackdropFilter: "blur(24px) saturate(1.5)",
            border: "1px solid var(--glass-border)",
            borderRadius: scrolled ? "9999px" : "1rem",
            boxShadow: scrolled
              ? "var(--shadow-nav-scrolled)"
              : "var(--shadow-nav)",
            transition: "height 0.7s cubic-bezier(0.22,1,0.36,1), background 0.7s, border-radius 0.7s cubic-bezier(0.22,1,0.36,1), box-shadow 0.7s, padding 0.7s",
          }}
          aria-label="Navigasi utama"
        >
          {/* Logo + slot sapaan/atmosfer */}
          <div className="flex items-center gap-2 shrink-0 min-w-0">
            <Link
              href="/"
              className="group flex items-baseline gap-1.5 leading-none shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              <m.span
                className="font-display font-medium italic tracking-tight"
                style={{
                  color: "var(--ink)",
                  fontSize: scrolled ? "18px" : "21px",
                  transition: "font-size 0.7s cubic-bezier(0.22,1,0.36,1)",
                }}
              >
                Atelier
              </m.span>
              <m.span
                aria-hidden
                animate={
                  motionPaused
                    ? { rotate: 0, scale: 1 }
                    : {
                        rotate: [0, 14, -10, 0],
                        scale: [1, 1.2, 0.9, 1],
                      }
                }
                transition={
                  motionPaused
                    ? { duration: 0.2 }
                    : {
                        duration: 5.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }
                }
                style={{
                  color: "var(--decor-pink)",
                  fontSize: scrolled ? "9px" : "11px",
                  transition: "font-size 0.7s",
                }}
              >
                ✦
              </m.span>
            </Link>

            <span className="hairline-v h-3 inline-block shrink-0" aria-hidden="true" />

            {/* Slot sapaan — tombol aksesibel pembuka AtmospherePopover */}
            <button
              ref={triggerRef}
              type="button"
              aria-expanded={popoverOpen}
              aria-controls={ATMOSPHERE_POPOVER_ID}
              aria-label={
                greeting
                  ? `${greeting.text} — buka pengaturan atmosfer dan gerak latar`
                  : "Buka pengaturan atmosfer dan gerak latar"
              }
              onClick={() => setPopoverOpen((prev) => !prev)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border transition-colors duration-200",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]",
                scrolled ? "px-2 py-1" : "px-2.5 py-1 lg:min-w-[132px]"
              )}
              style={{
                background: popoverOpen ? "var(--surface-elev)" : "transparent",
                borderColor: popoverOpen ? "var(--border-control)" : "transparent",
                color: "var(--ink-mid)",
              }}
            >
              <i
                className={cn(
                  greeting ? greeting.icon : "ri-sun-cloudy-line",
                  "leading-none shrink-0"
                )}
                style={{
                  fontSize: scrolled ? "0.9rem" : "0.85rem",
                  color: popoverOpen ? "var(--ink)" : "var(--ink-mid)",
                }}
                aria-hidden="true"
              />
              <AnimatePresence initial={false}>
                {!scrolled && (
                  <m.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="hidden lg:inline-block overflow-hidden whitespace-nowrap"
                  >
                    {greeting ? (
                      <span
                        className="label-meta whitespace-nowrap"
                        style={{
                          fontSize: "0.55rem",
                          letterSpacing: "0.15em",
                          color: popoverOpen ? "var(--ink)" : "var(--ink-mid)",
                        }}
                      >
                        {greeting.text}
                      </span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="inline-block h-3 w-[92px]"
                      />
                    )}
                  </m.span>
                )}
              </AnimatePresence>
            </button>
          </div>

          {/* Nav links */}
          <ul className="relative flex items-center gap-0.5">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href} className="relative">
                  <NavLink item={item} active={active} compact={scrolled} />
                </li>
              );
            })}
          </ul>
        </m.nav>

        <AtmospherePopover
          id={ATMOSPHERE_POPOVER_ID}
          open={popoverOpen}
          onClose={closePopover}
          triggerRef={triggerRef}
        />
      </m.div>
    </m.header>
  );
}

/* Individual nav link with magnetic effect */
function NavLink({
  item,
  active,
  compact,
}: {
  item: (typeof NAV_ITEMS)[number];
  active: boolean;
  compact: boolean;
}) {
  const { ref, sx, sy, handleMove, handleLeave } = useMagnetic(0.25);

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative inline-flex items-center gap-1.5 rounded-full",
        "text-[0.78rem] font-medium transition-colors duration-500",
        active ? "text-(--btn-fg)" : "text-(--ink-mid) hover:text-(--ink)"
      )}
      style={{
        padding: compact ? "0.35rem 0.7rem" : "0.45rem 0.9rem",
        transition: "padding 0.7s cubic-bezier(0.22,1,0.36,1)",
      }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {active && (
        <m.span
          layoutId="nav-active"
          className="absolute inset-0 rounded-full"
          style={{
            background: "var(--btn-bg)",
            boxShadow: "var(--shadow-btn-active)",
          }}
          transition={{
            type: "spring",
            stiffness: 380,
            damping: 30,
          }}
        />
      )}
      {/* Subtle glow under active item */}
      {active && (
        <m.span
          layoutId="nav-glow"
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 h-4 w-12 rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse, color-mix(in oklch, var(--accent) 22%, transparent), transparent 70%)",
            filter: "blur(6px)",
          }}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
        />
      )}
      <m.span
        ref={ref}
        style={{ x: sx, y: sy }}
        className="relative z-10 inline-flex items-center gap-1.5"
      >
        <i
          className={cn(
            active ? item.iconFilled : item.icon,
            "leading-none"
          )}
          style={{
            fontSize: compact ? "0.92rem" : "1rem",
            transition: "font-size 0.5s",
          }}
        />
        <span
          className={cn(
            compact ? "hidden sm:inline" : "hidden sm:inline"
          )}
          style={{ fontSize: compact ? "0.72rem" : "0.78rem", transition: "font-size 0.5s" }}
        >
          {item.label}
        </span>
      </m.span>
    </Link>
  );
}
