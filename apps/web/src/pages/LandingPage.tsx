import { FeatureGrid } from "../components/landing/FeatureGrid";
import { HeroSection } from "../components/landing/HeroSection";
import { InteractivePlayground } from "../components/landing/InteractivePlayground";
import { LandingFooter } from "../components/landing/LandingFooter";
import { LandingNav } from "../components/landing/LandingNav";
import { Shell } from "../components/layout/Shell";

export function LandingPage() {
  return (
    <Shell>
      <LandingNav />
      <HeroSection />
      <InteractivePlayground />
      <FeatureGrid />
      <LandingFooter />
    </Shell>
  );
}
