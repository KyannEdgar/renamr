import React, { useState } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Sparkles, ChevronDown } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useOptionalTheme } from "../../hooks/useTheme";
import { Aurora } from "../ui/reactbits/Aurora";
import { BlurText } from "../ui/reactbits/BlurText";
import { GradientText } from "../ui/reactbits/GradientText";
import { CountUp } from "../ui/reactbits/CountUp";
import { Orb } from "../ui/reactbits/Orb";
import { CardSwap, type CardSwapItem } from "../ui/reactbits/CardSwap";

const HERO_DECK_ITEMS: CardSwapItem[] = [
  {
    id: "hero-dog",
    category: "Personal & Pets",
    originalName: "IMG_20261120_9482.JPG",
    renamedName: "golden-retriever-yellow-flowers-grass.jpg",
    imageUrl:
      "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=900&q=85",
    tags: ["Dog 99%", "Yellow Flower 96%", "Grass 86%"],
  },
  {
    id: "hero-mountain",
    category: "Travel Shoot",
    originalName: "DSC_0048_RAW.PNG",
    renamedName: "mountain-summit-sunset-landscape.png",
    imageUrl:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85",
    tags: ["Mountain 99%", "Summit 98%", "Sunset 95%"],
  },
  {
    id: "hero-studio",
    category: "Product & Workspace",
    originalName: "Screenshot_20261118.PNG",
    renamedName: "modern-web-dashboard-analytics.png",
    imageUrl:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=85",
    tags: ["Dashboard 99%", "Analytics 96%", "Studio 92%"],
  },
];

export function HeroSection() {
  const { login } = useAuth();
  const theme = useOptionalTheme();
  const prefersReduced = useReducedMotion();
  const [activeCardIndex, setActiveCardIndex] = useState(0);

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const el = document.getElementById(targetId);
    if (el) {
      const yOffset = -84;
      const yPos = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: yPos, behavior: "smooth" });
    }
  };

  const orbColors: [string, string, string] =
    theme === "dark"
      ? ["#990011", "#E6001A", "#260307"]
      : ["#990011", "#E6001A", "#F8D2D7"];

  const rise = (delay: number) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section className="relative w-full min-h-[92vh] pt-28 pb-16 sm:pt-32 sm:pb-24 overflow-hidden flex items-center">
      {/* Full-Bleed WebGL2 Aurora Background that Fades Cleanly Into the Next Section */}
      <div
        className="pointer-events-none absolute inset-0 z-0 [mask-image:linear-gradient(to_bottom,black_55%,transparent_100%)]"
        aria-hidden="true"
      >
        <Aurora
          colorStops={["#990011", "#E6001A", "#FF6B79"]}
          lightMode={theme === "light"}
          amplitude={1.05}
          blend={0.7}
          height={0.54}
          speed={0.75}
        />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Editorial Column (6 cols) */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            <motion.div
              {...rise(0)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/25 dark:border-primary-neon/35 bg-white/80 dark:bg-white/[0.06] backdrop-blur-xl mb-6 shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-primary dark:text-primary-neon animate-pulse" />
              <span className="text-xs font-semibold uppercase tracking-wider text-primary dark:text-primary-neon">
                Batch Visual Renaming &bull; 1-Click ZIP Export
              </span>
            </motion.div>

            <h1 className="font-display tracking-display text-4xl sm:text-5xl xl:text-6xl font-bold leading-[1.06] text-text mb-5">
              <BlurText
                text="Rename 100 Photos at Once."
                trigger="load"
                delay={35}
                className="block"
              />
              <GradientText className="mt-1">
                Download Everything in One ZIP.
              </GradientText>
            </h1>

            <motion.p
              {...rise(0.14)}
              className="text-base sm:text-lg text-muted max-w-xl leading-relaxed mb-8"
            >
              Tired of folders packed with{" "}
              <code className="px-1.5 py-0.5 rounded-md bg-black/5 dark:bg-white/10 font-mono text-xs sm:text-sm text-text">
                IMG_4821.JPG
              </code>
              ? Drop vacation memories or full client shoots, let Renamr give every picture a clear name, and save the entire batch with one click.
            </motion.p>

            {/* High-Contrast CTA Group */}
            <motion.div
              {...rise(0.22)}
              className="flex flex-wrap items-center gap-2.5 mb-10 w-full"
            >
              <Link
                href="/auth?mode=signup"
                className="group inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#990011] to-[#E6001A] shadow-[0_12px_28px_rgba(153,0,17,0.34)] hover:shadow-[0_14px_34px_rgba(230,0,26,0.5)] hover:scale-[1.03] active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <span>Start Free Workspace</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <a
                href="#playground"
                onClick={(e) => handleSmoothScroll(e, "playground")}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-full text-sm font-semibold text-text bg-white/85 dark:bg-white/[0.06] backdrop-blur-xl border border-black/10 dark:border-white/12 hover:border-primary/45 transition-all shadow-sm whitespace-nowrap"
              >
                <span>Interactive Studio</span>
                <ChevronDown className="w-4 h-4 opacity-70" />
              </a>

              <button
                type="button"
                onClick={() => void login("Google")}
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-full text-sm font-medium text-text bg-white/85 dark:bg-white/[0.06] backdrop-blur-xl border border-black/10 dark:border-white/12 hover:border-black/25 dark:hover:border-white/25 transition-all shadow-sm whitespace-nowrap"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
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
                <span>Google Sign In</span>
              </button>
            </motion.div>

            {/* CountUp Quick Stats Strip */}
            <motion.div
              {...rise(0.3)}
              className="grid grid-cols-3 gap-5 sm:gap-8 pt-6 border-t border-black/10 dark:border-white/10 w-full max-w-lg"
            >
              <div>
                <div className="font-display tracking-display text-2xl sm:text-3xl font-bold text-text">
                  <CountUp to={100} suffix="+" />
                </div>
                <div className="text-xs text-muted mt-0.5">Photos per batch</div>
              </div>
              <div>
                <div className="font-display tracking-display text-2xl sm:text-3xl font-bold text-primary dark:text-primary-neon">
                  <CountUp to={99} suffix="%" />
                </div>
                <div className="text-xs text-muted mt-0.5">Scene accuracy</div>
              </div>
              <div>
                <div className="font-display tracking-display text-2xl sm:text-3xl font-bold text-text">
                  <CountUp to={1} from={1} suffix="-Click" />
                </div>
                <div className="text-xs text-muted mt-0.5">ZIP archive export</div>
              </div>
            </motion.div>
          </div>

          {/* Right Interactive 3D CardSwap + WebGL Orb Column (6 cols) */}
          <motion.div
            {...rise(0.24)}
            className="lg:col-span-6 relative flex flex-col items-center"
          >
            {/* Atmospheric WebGL 3D Orb Glow Behind Card Deck */}
            <div
              className="pointer-events-none absolute -top-14 left-1/2 -translate-x-1/2 w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] opacity-80 z-0"
              aria-hidden="true"
            >
              <Orb colors={orbColors} hoverIntensity={0.4} rotateOnHover />
            </div>

            <div className="relative z-10 w-full max-w-md pt-6">
              <CardSwap
                items={HERO_DECK_ITEMS}
                activeIndex={activeCardIndex}
                onSelectIndex={setActiveCardIndex}
              />

              {/* Direct Card Selector Dots */}
              <div className="mt-5 flex items-center justify-center gap-2">
                {HERO_DECK_ITEMS.map((item, idx) => {
                  const isActive = idx === activeCardIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveCardIndex(idx)}
                      aria-label={`Show ${item.category} example`}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                        isActive
                          ? "bg-primary text-white shadow-sm"
                          : "bg-white/80 dark:bg-white/[0.06] text-muted border border-black/10 dark:border-white/10 hover:text-text"
                      }`}
                    >
                      {item.category}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
