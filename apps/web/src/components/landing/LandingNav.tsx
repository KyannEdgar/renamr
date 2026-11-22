import React from "react";
import { Link } from "wouter";
import { ThemeToggle } from "../common/ThemeToggle";
import { useAuth } from "../../hooks/useAuth";

export function LandingNav() {
  const { session } = useAuth();

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const el = document.getElementById(targetId);
    if (el) {
      const yOffset = -90; // offset for the floating pill navbar
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
      window.history.pushState(null, "", `#${targetId}`);
    } else {
      // Fallback
      window.location.hash = `#${targetId}`;
    }
  };

  return (
    <header className="fixed top-5 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-5xl pointer-events-auto transition-all duration-300">
      <div className="relative rounded-full backdrop-blur-2xl bg-white/75 dark:bg-black/50 border border-black/10 dark:border-white/10 px-6 py-3 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] flex items-center justify-between gap-4">
        {/* Left: Brand Logo in Coolvetica */}
        <Link
          href="/"
          className="brand font-display tracking-display text-xl font-bold flex items-center text-text hover:opacity-90 transition-opacity select-none z-10"
          data-testid="landing-brand"
        >
          Renamr<span className="brand-dot text-primary-neon font-black">.</span>
        </Link>

        {/* Center: Navigation Links with Smooth Scroll Animation (Strictly centered on screen) */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2">
          <a
            href="#playground"
            onClick={(e) => handleSmoothScroll(e, "playground")}
            className="text-muted hover:text-text hover:text-primary transition-colors duration-200"
          >
            Playground
          </a>
          <a
            href="#features"
            onClick={(e) => handleSmoothScroll(e, "features")}
            className="text-muted hover:text-text hover:text-primary transition-colors duration-200"
          >
            Features
          </a>
          <a
            href="#architecture"
            onClick={(e) => handleSmoothScroll(e, "architecture")}
            className="text-muted hover:text-text hover:text-primary transition-colors duration-200"
          >
            Architecture
          </a>
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-3 z-10">
          <ThemeToggle />

          {session ? (
            <Link
              href="/dashboard"
              className="bg-primary text-white text-xs sm:text-sm px-5 py-2 rounded-full font-medium shadow-[0_0_20px_rgba(153,0,17,0.4)] hover:shadow-[0_0_30px_rgba(230,0,26,0.6)] hover:scale-105 active:scale-95 transition-all duration-200 inline-flex items-center gap-1.5"
              data-testid="dashboard-cta"
            >
              Dashboard &rarr;
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/auth?mode=signin"
                className="text-xs sm:text-sm font-medium text-muted hover:text-text transition-colors duration-200 hidden sm:inline-block"
              >
                Log In
              </Link>
              <Link
                href="/auth?mode=signup"
                className="bg-primary text-white text-xs sm:text-sm px-5 py-2 rounded-full font-medium shadow-[0_0_20px_rgba(153,0,17,0.4)] hover:shadow-[0_0_30px_rgba(230,0,26,0.6)] hover:scale-105 active:scale-95 transition-all duration-200"
                data-testid="signup-cta"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
