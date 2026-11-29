import React, { useState } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "motion/react";
import { Dog, Mountain, Laptop, ArrowRight, Copy, Check, SlidersHorizontal } from "lucide-react";
import { useOptionalTheme } from "../../hooks/useTheme";
import { SpotlightCard } from "../ui/reactbits/SpotlightCard";
import { ScrollReveal } from "../ui/reactbits/ScrollReveal";
import { CompareSlider } from "../ui/reactbits/CompareSlider";
import { DotGridBg } from "../ui/CardBackgrounds";

type NamingFormat = "kebab" | "title" | "snake";

interface DemoPreset {
  id: string;
  title: string;
  icon: typeof Dog;
  originalName: string;
  imageUrl: string;
  extension: string;
  markers: Array<{
    top: string;
    left: string;
    width: string;
    height: string;
    label: string;
    confidence: number;
  }>;
  labels: Array<{ name: string; confidence: number; active: boolean }>;
}

const DEMO_PRESETS: DemoPreset[] = [
  {
    id: "dog",
    title: "Golden Retriever",
    icon: Dog,
    originalName: "IMG_20261120_9482.JPG",
    extension: "jpg",
    imageUrl:
      "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1200&q=85",
    markers: [
      { top: "22%", left: "26%", width: "48%", height: "62%", label: "Dog", confidence: 99.4 },
      { top: "16%", left: "38%", width: "28%", height: "30%", label: "Golden Retriever", confidence: 98.1 },
      { top: "68%", left: "64%", width: "18%", height: "16%", label: "Yellow Flower", confidence: 96.2 },
    ],
    labels: [
      { name: "Golden Retriever", confidence: 98.1, active: true },
      { name: "Yellow Flowers", confidence: 96.2, active: true },
      { name: "Grass", confidence: 86.4, active: true },
      { name: "Dog", confidence: 99.4, active: false },
      { name: "Outdoor", confidence: 91.0, active: false },
    ],
  },
  {
    id: "mountain",
    title: "Alpine Summit",
    icon: Mountain,
    originalName: "DSC_0021.PNG",
    extension: "png",
    imageUrl:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85",
    markers: [
      { top: "16%", left: "22%", width: "56%", height: "46%", label: "Mountain", confidence: 99.2 },
      { top: "24%", left: "40%", width: "28%", height: "26%", label: "Summit", confidence: 97.5 },
    ],
    labels: [
      { name: "Mountain", confidence: 99.2, active: true },
      { name: "Summit", confidence: 97.5, active: true },
      { name: "Sunset", confidence: 95.1, active: true },
      { name: "Landscape", confidence: 90.8, active: true },
    ],
  },
  {
    id: "workspace",
    title: "Creative Studio",
    icon: Laptop,
    originalName: "Screenshot_20261118.PNG",
    extension: "png",
    imageUrl:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=85",
    markers: [
      { top: "14%", left: "18%", width: "62%", height: "56%", label: "Dashboard", confidence: 98.9 },
      { top: "40%", left: "58%", width: "26%", height: "32%", label: "Analytics", confidence: 96.3 },
    ],
    labels: [
      { name: "Modern", confidence: 98.9, active: true },
      { name: "Web", confidence: 96.3, active: true },
      { name: "Dashboard", confidence: 94.1, active: true },
      { name: "Analytics", confidence: 88.5, active: true },
    ],
  },
];

function formatPresetFilename(
  labels: DemoPreset["labels"],
  ext: string,
  style: NamingFormat
): string {
  const active = labels.filter((l) => l.active);
  if (active.length === 0) return `renamed-photo.${ext}`;

  if (style === "title") {
    const words = active
      .flatMap((l) => l.name.split(/\s+/))
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
    return `${words.join("_")}.${ext}`;
  }

  const tokens = active
    .map((l) => l.name.toLowerCase().replace(/[^a-z0-9]+/g, style === "snake" ? "_" : "-"))
    .filter(Boolean);

  return `${tokens.join(style === "snake" ? "_" : "-")}.${ext}`;
}

export function LiveScannerDemo() {
  const theme = useOptionalTheme();
  const prefersReduced = useReducedMotion();
  const [activePresetId, setActivePresetId] = useState("dog");
  const [presets, setPresets] = useState<DemoPreset[]>(DEMO_PRESETS);
  const [namingStyle, setNamingStyle] = useState<NamingFormat>("kebab");
  const [hoveredTag, setHoveredTag] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const activePreset = presets.find((p) => p.id === activePresetId) ?? presets[0]!;
  const liveFilename = formatPresetFilename(
    activePreset.labels,
    activePreset.extension,
    namingStyle
  );

  const toggleLabel = (labelName: string) => {
    setPresets((prev) =>
      prev.map((p) => {
        if (p.id !== activePresetId) return p;
        return {
          ...p,
          labels: p.labels.map((l) =>
            l.name === labelName ? { ...l, active: !l.active } : l
          ),
        };
      })
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(liveFilename);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <section
      id="playground"
      data-testid="interactive-playground"
      className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 z-10"
    >
      <ScrollReveal>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary dark:text-primary-neon mb-2">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Interactive Compare Studio
            </span>
            <h2 className="font-display tracking-display text-3xl sm:text-5xl font-bold text-text m-0">
              Slide to Compare. Click to Customize.
            </h2>
          </div>

          {/* Preset Tabs */}
          <div className="inline-flex p-1.5 rounded-full bg-white/85 dark:bg-white/[0.05] border border-black/10 dark:border-white/12 self-start shadow-sm">
            {presets.map((preset) => {
              const Icon = preset.icon;
              const active = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setActivePresetId(preset.id)}
                  className={`relative z-10 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                    active ? "text-white" : "text-muted hover:text-text"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : "studio-preset-tab"}
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-[#990011] to-[#E6001A] -z-10"
                    />
                  )}
                  <Icon className="w-4 h-4" />
                  <span>{preset.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal delay={0.08}>
        <SpotlightCard
          theme={theme}
          spotlightColor={theme === "dark" ? "#E6001A" : "#990011"}
          intensity={0.1}
          borderGlow={0.5}
          className="p-5 sm:p-8"
          data-testid="before-after-demo"
        >
          <DotGridBg className="opacity-25 dark:opacity-15" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            {/* Left (7 cols): Draggable Split Before/After Slider */}
            <div className="lg:col-span-7">
              <CompareSlider
                imageUrl={activePreset.imageUrl}
                alt={activePreset.title}
                beforeLabel={activePreset.originalName}
                afterLabel={liveFilename}
                markers={activePreset.markers}
                highlightedTag={hoveredTag}
              />
            </div>

            {/* Right (5 cols): Live Controls & Filename Builder */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              {/* Format Switcher */}
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                  Filename Format
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "kebab", label: "clean-kebab" },
                      { id: "title", label: "Title_Case" },
                      { id: "snake", label: "snake_case" },
                    ] as const
                  ).map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setNamingStyle(fmt.id)}
                      className={`py-2 px-2.5 rounded-xl font-mono text-[11px] font-semibold border transition-all ${
                        namingStyle === fmt.id
                          ? "bg-primary/12 dark:bg-[#E6001A]/20 border-primary dark:border-[#FF6B79] text-primary dark:text-[#FF8592]"
                          : "bg-black/[0.03] dark:bg-white/[0.04] border-black/10 dark:border-white/10 text-muted hover:text-text"
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive Tag Pills */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Detected Elements
                  </span>
                  <span className="text-[11px] text-muted">Click to toggle</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {activePreset.labels.map((lbl) => (
                    <button
                      key={lbl.name}
                      type="button"
                      onMouseEnter={() => setHoveredTag(lbl.name)}
                      onMouseLeave={() => setHoveredTag(null)}
                      onClick={() => toggleLabel(lbl.name)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                        lbl.active
                          ? "bg-primary text-white shadow-sm"
                          : "bg-black/[0.04] dark:bg-white/[0.05] text-muted border border-black/10 dark:border-white/10 hover:text-text"
                      }`}
                    >
                      <span>{lbl.name}</span>
                      <span className="text-[10px] opacity-80">
                        {lbl.confidence.toFixed(0)}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Result Box */}
              <div className="p-4 rounded-2xl bg-black/[0.03] dark:bg-black/45 border border-black/8 dark:border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>Original: <span className="line-through font-mono">{activePreset.originalName}</span></span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-white/[0.06] border border-black/10 dark:border-white/12 font-mono text-xs sm:text-sm font-bold text-text break-all">
                    {liveFilename}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    aria-label={copied ? "Copied!" : "Copy filename"}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-all"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? "Copied!" : "Copy"}</span>
                  </button>
                </div>
              </div>

              <Link
                href="/auth?mode=signup"
                className="inline-flex items-center justify-between px-4 py-3 rounded-2xl bg-primary/10 dark:bg-[#E6001A]/15 border border-primary/25 dark:border-[#FF6B79]/35 text-xs sm:text-sm font-semibold text-primary dark:text-[#FF8592] hover:bg-primary/15 dark:hover:bg-[#E6001A]/25 transition-colors"
              >
                <span>Upload up to 100 photos &amp; export ZIP</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </SpotlightCard>
      </ScrollReveal>
    </section>
  );
}
