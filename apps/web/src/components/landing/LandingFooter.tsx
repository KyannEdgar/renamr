import { Link } from "wouter";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";

export function LandingFooter() {
  return (
    <footer className="relative w-full mt-12 border-t border-black/8 dark:border-white/10 bg-white/60 dark:bg-[#0c0a0b]/80 backdrop-blur-2xl z-10">
      {/* Final Conversion CTA Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 border-b border-black/8 dark:border-white/10">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary dark:text-primary-neon mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Ready in Seconds
          </span>
          <h2 className="font-display tracking-display text-3xl sm:text-4xl font-bold text-text m-0 mb-2">
            Drop 100 photos. Download 1 clean ZIP.
          </h2>
          <p className="text-sm sm:text-base text-muted m-0">
            Create your free workspace and organize your next photo batch without renaming a single file by hand.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Link
            href="/auth?mode=signup"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#990011] to-[#E6001A] text-white text-sm font-semibold shadow-[0_10px_28px_rgba(153,0,17,0.3)] hover:scale-[1.03] transition-all"
          >
            <span>Open Free Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Bottom Legal & Navigation Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-muted">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="brand font-display tracking-display text-lg font-bold text-text"
            data-testid="landing-footer-brand"
          >
            Renamr<span className="brand-dot text-primary-neon font-black">.</span>
          </Link>
          <span className="opacity-40">|</span>
          <span>Smart Visual Photo Naming</span>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>All Systems Operational</span>
        </div>

        <div className="flex items-center gap-5">
          <a href="#playground" className="hover:text-primary transition-colors">
            Studio
          </a>
          <a href="#features" className="hover:text-primary transition-colors">
            Showcase
          </a>
          <a
            href="https://github.com/KyannEdgar/renamr"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors inline-flex items-center gap-1"
          >
            <span>GitHub</span>
            <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
          </a>
          <span>&copy; {new Date().getFullYear()} Renamr.</span>
        </div>
      </div>
    </footer>
  );
}
