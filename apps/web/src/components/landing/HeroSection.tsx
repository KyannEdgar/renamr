import { Link } from "wouter";
import { Sparkles, ArrowUpRight, Zap, ChevronDown } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

export interface HeroSectionProps {
  mousePos?: { x: number; y: number };
}

export function HeroSection({ mousePos }: HeroSectionProps) {
  const { login } = useAuth();

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const el = document.getElementById(targetId);
    if (el) {
      const yOffset = -90;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
      window.history.pushState(null, "", `#${targetId}`);
    } else {
      window.location.hash = `#${targetId}`;
    }
  };

  return (
    <section className="min-h-screen w-full relative flex flex-col items-center justify-between pt-28 pb-10 px-4 sm:px-6 overflow-hidden select-none">
      {/* Top Hero Content */}
      <div className="flex flex-col items-center text-center max-w-4xl mx-auto z-10">
        {/* Floating Engine Chip */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary-neon/30 bg-primary/10 backdrop-blur-xl mb-6 shadow-[0_0_20px_rgba(230,0,26,0.25)] transition-transform hover:scale-105">
          <Sparkles className="w-3.5 h-3.5 text-primary-neon animate-pulse" />
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-neon">
            AWS Rekognition Computer-Vision
          </span>
          <span className="sr-only">Cloud-Native AWS Rekognition Engine</span>
        </div>

        {/* Headline in Coolvetica */}
        <h1 className="font-display tracking-display text-4xl sm:text-6xl md:text-7xl font-bold leading-[1.08] text-text mb-4">
          Transform Raw Camera Files into{" "}
          <span className="bg-gradient-to-r from-primary via-primary-neon to-red-400 bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(230,0,26,0.45)]">
            Semantic Assets
          </span>
          <span className="sr-only">
            {" "}
            - Transform raw filenames into descriptive assets in seconds.
          </span>
        </h1>

        {/* Subhead */}
        <p className="text-base sm:text-lg text-muted max-w-xl mx-auto leading-relaxed mb-8">
          AI-driven scene, object, and action recognition that renames photo batches in seconds.
        </p>

        {/* CTAs with Magnetic Hover Feel */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 flex-wrap z-20">
          <Link
            href="/auth"
            className="group relative inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-primary to-primary-neon shadow-[0_0_25px_rgba(153,0,17,0.45)] hover:shadow-[0_0_35px_rgba(230,0,26,0.65)] hover:scale-105 active:scale-95 transition-all duration-300"
          >
            <span>Sign Up &amp; Renamr.</span>
            <span className="sr-only">Get Started Free</span>
            <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
          </Link>

          <a
            href="#playground"
            onClick={(e) => handleSmoothScroll(e, "playground")}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-text bg-white/[0.06] dark:bg-white/[0.03] backdrop-blur-2xl border border-black/10 dark:border-white/10 hover:border-primary-neon/40 hover:bg-primary/10 hover:scale-105 active:scale-95 transition-all duration-300 shadow-glass"
          >
            <span>Try Live Vision Demo</span>
            <span className="sr-only">Try Live Playground</span>
            <span>&darr;</span>
          </a>

          <button
            type="button"
            className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full text-sm font-medium text-text bg-white/[0.06] dark:bg-white/[0.03] backdrop-blur-2xl border border-black/10 dark:border-white/10 hover:border-black/20 dark:hover:border-white/20 hover:scale-105 active:scale-95 transition-all duration-300 shadow-glass"
            onClick={() => void login("Google")}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>
      </div>

      {/* Centerpiece: 3D Iridescent Molten Liquid Sphere & Flanking Metric Cards */}
      <div className="relative w-full max-w-6xl mx-auto my-auto py-6 sm:py-8 flex flex-col lg:flex-row items-center justify-between gap-6 px-4 z-10">
        {/* Left Metric Card: Detection Engine */}
        <div className="w-full lg:w-64 order-2 lg:order-1 rounded-2xl p-5 backdrop-blur-2xl bg-white/70 dark:bg-black/45 border border-black/10 dark:border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] hover:border-primary-neon/40 hover:-translate-y-1 transition-all duration-300">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted tracking-wide uppercase">
              Detection Engine
            </span>
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="font-display tracking-display text-2xl font-bold text-text mb-2">
            99.4% Confidence
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-primary/20 text-primary-neon border border-primary-neon/30">
              Rekognition v2
            </span>
            <span className="text-[11px] text-muted">Deep Multi-label</span>
          </div>
        </div>

        {/* Center: Iridescent Molten Liquid Sphere */}
        <div className="order-1 lg:order-2 relative flex items-center justify-center">
          {/* Outer ethereal blur halo */}
          <div
            className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-tr from-primary via-primary-neon to-amber-500/25 blur-[85px] opacity-70 animate-pulse pointer-events-none"
            aria-hidden="true"
          />

          {/* Floor ambient light reflection */}
          <div
            className="absolute -bottom-6 w-48 h-8 rounded-full bg-primary-neon/30 blur-xl pointer-events-none"
            aria-hidden="true"
          />

          {/* 3D Molten Orb Container */}
          <div
            className="relative w-56 h-56 sm:w-72 sm:h-72 md:w-80 md:h-80 rounded-full overflow-hidden select-none cursor-grab active:cursor-grabbing transition-transform duration-500 ease-out"
            style={{
              background:
                "radial-gradient(circle at 35% 28%, #ff6b7e 0%, #ff223a 18%, #c40014 40%, #7d000d 68%, #360005 88%, #1c0003 100%)",
              boxShadow:
                "inset -16px -16px 40px rgba(0, 0, 0, 0.65), inset 14px 14px 35px rgba(255, 255, 255, 0.22), 0 0 55px rgba(230, 0, 26, 0.35)",
              transform: mousePos
                ? `translate3d(${(mousePos.x - (typeof window !== "undefined" ? window.innerWidth / 2 : 600)) * 0.012}px, ${(mousePos.y - (typeof window !== "undefined" ? window.innerHeight / 2 : 400)) * 0.012}px, 0)`
                : undefined,
            }}
          >
            {/* Smooth Bottom/Rim Ambient Fluid Glow - Anchored at bottom center to naturally curve with sphere */}
            <div
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle at 50% 100%, rgba(245, 158, 11, 0.4) 0%, rgba(230, 0, 26, 0.25) 30%, transparent 60%)",
              }}
            />

            {/* Inner fluid swirling layers */}
            <div
              className="absolute inset-0 rounded-full opacity-60 mix-blend-screen animate-molten-pulse pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle at 72% 68%, rgba(245, 158, 11, 0.45) 0%, transparent 50%), radial-gradient(circle at 32% 65%, rgba(255, 60, 90, 0.6) 0%, transparent 55%)",
              }}
            />

            {/* Specular Highlight Arc - Smoothly shifting with cursor light */}
            <div
              className="absolute top-2 left-6 right-6 h-28 rounded-full pointer-events-none opacity-60 transition-transform duration-300 ease-out"
              style={{
                background:
                  "radial-gradient(ellipse at 42% 25%, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.15) 40%, transparent 65%)",
                transform: mousePos
                  ? `translate3d(${(mousePos.x - (typeof window !== "undefined" ? window.innerWidth / 2 : 600)) * 0.025}px, ${(mousePos.y - (typeof window !== "undefined" ? window.innerHeight / 2 : 400)) * 0.025}px, 0)`
                  : undefined,
              }}
            />
          </div>
        </div>

        {/* Right Metric Card: Processing Speed */}
        <div className="w-full lg:w-64 order-3 rounded-2xl p-5 backdrop-blur-2xl bg-white/70 dark:bg-black/45 border border-black/10 dark:border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] hover:border-amber-500/40 hover:-translate-y-1 transition-all duration-300">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted tracking-wide uppercase">
              Processing Speed
            </span>
            <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="font-display tracking-display text-2xl font-bold text-text mb-2">
            120ms Latency
          </div>
          {/* Glowing Progress Bar */}
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mb-1">
            <div className="h-full w-[94%] bg-gradient-to-r from-amber-400 to-emerald-400 rounded-full shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
          </div>
          <div className="text-[11px] text-muted text-right">Direct S3 Ingest</div>
        </div>
      </div>

      {/* Bottom Scroll Prompt */}
      <a
        href="#playground"
        onClick={(e) => handleSmoothScroll(e, "playground")}
        className="flex flex-col items-center gap-1.5 text-xs text-muted hover:text-text transition-colors duration-200 z-10 pt-2 cursor-pointer"
      >
        <span>Scroll to experience</span>
        <ChevronDown className="w-4 h-4 animate-bounce text-primary-neon" />
      </a>
    </section>
  );
}
