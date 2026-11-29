import { LandingNav } from "../components/landing/LandingNav";
import { HeroSection } from "../components/landing/HeroSection";
import { LiveScannerDemo } from "../components/landing/LiveScannerDemo";
import { HowItWorksSection } from "../components/landing/HowItWorksSection";
import { LandingFooter } from "../components/landing/LandingFooter";
import { ScrollVelocityRow } from "../components/ui/reactbits/ScrollVelocity";

export function LandingPage() {
  return (
    <div className="relative min-h-screen w-full bg-[#FCF6F5] dark:bg-[#08080a] text-text selection:bg-primary selection:text-white transition-colors duration-500 overflow-x-hidden">
      <LandingNav />

      <main>
        <HeroSection />

        {/* Full-Bleed Kinetic Scroll-Velocity Bridge (Smooth Transition Between Hero & Studio) */}
        <section
          aria-label="Capabilities Ticker"
          className="relative py-6 border-y border-black/6 dark:border-white/8 bg-white/40 dark:bg-white/[0.02] backdrop-blur-sm select-none"
        >
          <ScrollVelocityRow
            baseVelocity={18}
            className="font-display tracking-display text-lg sm:text-2xl font-bold text-text/80 uppercase"
            items={[
              "Vacation Albums",
              "Client Photo Shoots",
              "Product Catalogs",
              "Screenshots",
              "Pet Libraries",
            ]}
          />
          <ScrollVelocityRow
            baseVelocity={15}
            reverse
            className="font-mono text-xs sm:text-sm font-semibold text-primary/80 dark:text-primary-neon/80 uppercase tracking-widest mt-1"
            items={[
              "100+ Batch Upload",
              "Visual Scene Naming",
              "Range Multi-Select",
              "1-Click ZIP Export",
              "Custom File Templates",
            ]}
          />
        </section>

        <LiveScannerDemo />
        <HowItWorksSection />
      </main>

      <LandingFooter />
    </div>
  );
}
