import React, { useEffect, useState } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion, useReducedMotion, useScroll } from "motion/react";
import { ArrowRight, Menu, X } from "lucide-react";
import { ThemeToggle } from "../common/ThemeToggle";
import { useAuth } from "../../hooks/useAuth";

const NAV_LINKS = [
  { id: "playground", label: "Compare Studio" },
  { id: "features", label: "Showcase" },
  { id: "how-it-works", label: "Workflow" },
];

export function LandingNav() {
  const { session } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    setMobileOpen(false);
    const el = document.getElementById(targetId);
    if (el) {
      const yOffset = -84;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-shadow duration-150 ${
        scrolled
          ? "bg-[#FCF6F5]/95 dark:bg-[#08080a]/95 backdrop-blur-2xl border-b border-black/8 dark:border-white/10 shadow-[0_10px_30px_-14px_rgba(26,24,24,0.12)]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      {/* Top Scroll Progress Bar */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-[#990011] via-[#E6001A] to-[#FF6B79] opacity-80"
          style={{ scaleX: scrollYProgress }}
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4">
        {/* Left: Brand + Workspace Readiness Chip */}
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="brand font-display tracking-display text-2xl font-bold flex items-center text-[#1A1818] dark:text-[#F5EBEA] select-none"
            data-testid="landing-brand"
          >
            Renamr<span className="brand-dot text-primary-neon font-black">.</span>
          </Link>

          <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-black/[0.04] dark:bg-white/[0.06] text-muted border border-black/8 dark:border-white/10">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Batch ZIP Export Ready
          </span>
        </div>

        {/* Center Navigation */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => handleSmoothScroll(e, link.id)}
              className="px-3.5 py-2 rounded-full text-sm font-medium text-muted hover:text-text hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-all duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Utility + Auth Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />

          {session ? (
            <Link
              href="/dashboard"
              className="group bg-gradient-to-r from-[#990011] to-[#E6001A] text-white text-xs sm:text-sm px-4 sm:px-5 py-2 rounded-full font-semibold shadow-[0_8px_22px_rgba(153,0,17,0.3)] hover:shadow-[0_10px_28px_rgba(230,0,26,0.45)] hover:scale-[1.03] active:scale-[0.98] transition-all inline-flex items-center gap-1.5"
              data-testid="dashboard-cta"
            >
              <span>Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/auth?mode=signin"
                className="px-3.5 py-2 rounded-full text-sm font-medium text-muted hover:text-text hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-all"
              >
                Log In
              </Link>
              <Link
                href="/auth?mode=signup"
                className="bg-gradient-to-r from-[#990011] to-[#E6001A] text-white text-sm px-5 py-2 rounded-full font-semibold shadow-[0_8px_22px_rgba(153,0,17,0.3)] hover:shadow-[0_10px_28px_rgba(230,0,26,0.45)] hover:scale-[1.03] active:scale-[0.98] transition-all"
                data-testid="signup-cta"
              >
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 rounded-full border border-black/10 dark:border-white/12 bg-white/80 dark:bg-white/[0.05] text-text"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Panel */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-b border-black/10 dark:border-white/12 bg-[#FCF6F5]/95 dark:bg-[#0c0a0b]/95 backdrop-blur-2xl px-5 py-4 space-y-3"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => handleSmoothScroll(e, link.id)}
                  className="px-3 py-2.5 rounded-xl text-sm font-medium text-text hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                >
                  {link.label}
                </a>
              ))}
            </div>
            {!session && (
              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-black/8 dark:border-white/10">
                <Link
                  href="/auth?mode=signin"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 rounded-xl text-center text-sm font-medium border border-black/10 dark:border-white/12 text-text"
                >
                  Log In
                </Link>
                <Link
                  href="/auth?mode=signup"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 rounded-xl text-center text-sm font-semibold bg-gradient-to-r from-[#990011] to-[#E6001A] text-white"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
