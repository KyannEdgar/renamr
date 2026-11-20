import { useEffect, useState } from "react";
import { LandingNav } from "../components/landing/LandingNav";
import { HeroSection } from "../components/landing/HeroSection";
import { LiveScannerDemo } from "../components/landing/LiveScannerDemo";
import { HowItWorksSection } from "../components/landing/HowItWorksSection";
import { LandingFooter } from "../components/landing/LandingFooter";

export function LandingPage() {
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({
    x: typeof window !== "undefined" ? window.innerWidth / 2 : 600,
    y: typeof window !== "undefined" ? window.innerHeight / 2 : 400,
  });

  useEffect(() => {
    let animationFrameId: number;

    const handlePointerMove = (e: PointerEvent) => {
      animationFrameId = requestAnimationFrame(() => {
        setMousePos({ x: e.clientX, y: e.clientY });
      });
    };

    window.addEventListener("pointermove", handlePointerMove);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-[#FCF6F5] dark:bg-[#08080a] text-text selection:bg-primary selection:text-white transition-colors duration-500 overflow-x-hidden">
      {/* Interactive Cursor Spotlight Follower */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-300 opacity-60 dark:opacity-80"
        style={{
          background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, rgba(153, 0, 17, 0.12), transparent 75%)`,
        }}
        aria-hidden="true"
      />

      {/* Ambient Drifting Liquid Atmosphere */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -top-[10%] left-[15%] w-[450px] h-[450px] rounded-full bg-gradient-to-tr from-primary/20 via-primary-neon/10 to-transparent blur-[110px] animate-liquid-drift opacity-60"
          aria-hidden="true"
        />
        <div
          className="absolute top-[35%] right-[10%] w-[400px] h-[400px] rounded-full bg-gradient-to-bl from-amber-500/15 via-primary/10 to-transparent blur-[120px] animate-liquid-drift-slow opacity-50"
          aria-hidden="true"
        />
        <div
          className="absolute bottom-[10%] left-[20%] w-[420px] h-[420px] rounded-full bg-gradient-to-tr from-primary/15 via-purple-900/10 to-transparent blur-[110px] animate-liquid-drift opacity-40"
          aria-hidden="true"
        />
      </div>

      {/* 1. Fixed Floating Glass Header */}
      <LandingNav />

      {/* 2. Full-Viewport Immersive Hero (100vh / min-h-screen) */}
      <HeroSection mousePos={mousePos} />

      {/* 3. Section 2: Real-Photo Auto-Renaming Vision Demo */}
      <LiveScannerDemo />

      {/* 4. Section 3: Interactive 3-Stage Pipeline */}
      <HowItWorksSection />

      {/* 5. Section 4: Modern Minimalist Liquid Glass Footer */}
      <LandingFooter />
    </div>
  );
}
