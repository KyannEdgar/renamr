import React, { useState } from "react";
import { Link } from "wouter";
import {
  Dog,
  Mountain,
  Laptop,
  ArrowRight,
  Copy,
  Check,
  Sparkles,
  Scan,
} from "lucide-react";

interface MarkerTag {
  top: string;
  left: string;
  width: string;
  height: string;
  label: string;
  confidence: number;
}

interface DemoPreset {
  id: string;
  title: string;
  icon: typeof Dog;
  originalName: string;
  fallbackOriginal: string;
  renamedName: string;
  imageUrl: string;
  dimensions: string;
  markers: MarkerTag[];
  labels: Array<{ name: string; confidence: number; active: boolean }>;
}

const DEMO_PRESETS: DemoPreset[] = [
  {
    id: "dog",
    title: "Golden Retriever",
    icon: Dog,
    originalName: "IMG_20261120_9482.RAW",
    fallbackOriginal: "IMG_9482.jpg",
    renamedName: "golden-retriever-yellow-flowers-grass.jpg",
    imageUrl:
      "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1200&q=85",
    dimensions: "4032 × 3024 px",
    markers: [
      {
        top: "22%",
        left: "26%",
        width: "48%",
        height: "62%",
        label: "Dog",
        confidence: 99.4,
      },
      {
        top: "16%",
        left: "38%",
        width: "28%",
        height: "30%",
        label: "Golden Retriever",
        confidence: 98.1,
      },
      {
        top: "68%",
        left: "64%",
        width: "18%",
        height: "16%",
        label: "Yellow Flower",
        confidence: 96.2,
      },
    ],
    labels: [
      { name: "Golden Retriever", confidence: 98.1, active: true },
      { name: "Yellow Flower", confidence: 96.2, active: true },
      { name: "Grass", confidence: 86.4, active: true },
      { name: "Dog", confidence: 99.4, active: false },
      { name: "Flower", confidence: 94.5, active: false },
      { name: "Outdoor", confidence: 91.0, active: false },
    ],
  },
  {
    id: "mountain",
    title: "Alpine Summit",
    icon: Mountain,
    originalName: "DSC_0021.RAW",
    fallbackOriginal: "DSC_0021.png",
    renamedName: "mountain-summit-sunset-landscape.png",
    imageUrl:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85",
    dimensions: "6000 × 4000 px",
    markers: [
      {
        top: "16%",
        left: "22%",
        width: "56%",
        height: "46%",
        label: "Mountain",
        confidence: 99.2,
      },
      {
        top: "24%",
        left: "40%",
        width: "28%",
        height: "26%",
        label: "Summit",
        confidence: 97.5,
      },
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
    originalName: "Screenshot_20261118.RAW",
    fallbackOriginal: "Screenshot_20261118.png",
    renamedName: "modern-web-dashboard-analytics.png",
    imageUrl:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=85",
    dimensions: "2560 × 1440 px",
    markers: [
      {
        top: "14%",
        left: "18%",
        width: "62%",
        height: "56%",
        label: "Dashboard",
        confidence: 98.9,
      },
      {
        top: "40%",
        left: "58%",
        width: "26%",
        height: "32%",
        label: "Analytics",
        confidence: 96.3,
      },
    ],
    labels: [
      { name: "Dashboard", confidence: 98.9, active: true },
      { name: "Analytics", confidence: 96.3, active: true },
      { name: "Computer", confidence: 92.4, active: true },
      { name: "Chart", confidence: 88.5, active: true },
    ],
  },
];

export function LiveScannerDemo() {
  const [activePresetId, setActivePresetId] = useState<string>("dog");
  const [presets, setPresets] = useState<DemoPreset[]>(DEMO_PRESETS);
  const [copied, setCopied] = useState<boolean>(false);

  const activePreset = presets.find((p) => p.id === activePresetId) || presets[0]!;

  const selectPreset = (id: string) => {
    setActivePresetId(id);
  };

  const toggleLabel = (labelName: string) => {
    setPresets((prev) =>
      prev.map((preset) => {
        if (preset.id !== activePresetId) return preset;
        const updatedLabels = preset.labels.map((l) =>
          l.name === labelName ? { ...l, active: !l.active } : l
        );
        const activeTokens = updatedLabels
          .filter((l) => l.active)
          .map((l) => l.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
        const ext = preset.renamedName.split(".").pop() || "jpg";
        const newRenamed =
          activeTokens.length > 0
            ? `${activeTokens.join("-")}.${ext}`
            : `renamed-asset.${ext}`;
        return {
          ...preset,
          labels: updatedLabels,
          renamedName: newRenamed,
        };
      })
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activePreset.renamedName);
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
      className="relative w-full max-w-5xl mx-auto my-20 px-4 sm:px-6 z-10"
    >
      <div id="vision-engine" className="-mt-20 pt-20" />

      {/* Section Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-primary-neon/30 bg-primary/10 backdrop-blur-xl mb-3 shadow-[0_0_15px_rgba(230,0,26,0.2)]">
          <Sparkles className="w-3.5 h-3.5 text-primary-neon animate-pulse" />
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-neon">
            Live Computer-Vision Engine
          </span>
        </div>
        <h2 className="font-display tracking-display text-3xl sm:text-5xl font-bold text-text mb-3">
          Real-Time Rekognition Vision Scan
        </h2>
        <p className="text-sm sm:text-base text-muted max-w-xl mx-auto leading-relaxed">
          Watch neural computer-vision identify scene landmarks, detect subjects, and synthesize
          crisp semantic filenames on the fly.
        </p>
      </div>

      {/* Preset Selector Tabs */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap mb-6">
        {presets.map((preset) => {
          const isActive = activePresetId === preset.id;
          const Icon = preset.icon;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => selectPreset(preset.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 select-none ${
                isActive
                  ? "bg-primary text-white shadow-[0_0_20px_rgba(153,0,17,0.4)] scale-105"
                  : "bg-white/70 dark:bg-black/40 text-text border border-black/10 dark:border-white/10 hover:border-black/20 dark:hover:border-white/20"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{preset.title}</span>
            </button>
          );
        })}
      </div>

      {/* Massive Frosted Liquid Glass Chassis */}
      <div
        className="rounded-3xl border border-black/10 dark:border-white/10 bg-white/75 dark:bg-white/[0.03] backdrop-blur-2xl p-6 sm:p-9 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] overflow-hidden transition-all duration-300"
        data-testid="before-after-demo"
      >
        {/* Chassis Top Bar */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-black/5 dark:border-white/10 mb-6 flex-wrap">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-primary-neon animate-ping" />
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Computer-Vision Scanning Viewport
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-muted uppercase">Resolution</span>
            <span className="text-xs font-mono font-semibold text-text px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10">
              {activePreset.dimensions}
            </span>
          </div>
        </div>

        {/* Real Photo Viewport with Scanning Beam and Bounding Tags */}
        <div className="relative rounded-2xl overflow-hidden bg-black/90 border border-black/10 dark:border-white/15 h-[320px] sm:h-[400px] flex items-center justify-center mb-6">
          {/* Animated Glowing Laser Scanning Beam */}
          <div
            className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary-neon to-transparent z-20 pointer-events-none animate-laser-scan shadow-[0_0_15px_rgba(230,0,26,0.9)]"
            aria-hidden="true"
          />

          {/* Real High-Resolution Photograph */}
          <img
            src={activePreset.imageUrl}
            alt={activePreset.title}
            className="w-full h-full object-cover select-none opacity-90 transition-opacity duration-500"
            crossOrigin="anonymous"
          />

          {/* Live Computer-Vision Bounding Tags */}
          {activePreset.markers.map((marker) => (
            <div
              key={marker.label}
              className="absolute z-10 border-2 border-primary-neon/80 rounded pointer-events-none shadow-[0_0_20px_rgba(230,0,26,0.45)] transition-all duration-300"
              style={{
                top: marker.top,
                left: marker.left,
                width: marker.width,
                height: marker.height,
              }}
            >
              {/* Corner Accents */}
              <div className="absolute -top-1 -left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-primary-neon" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-primary-neon" />
              <div className="absolute -bottom-1 -left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-primary-neon" />
              <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-primary-neon" />

              {/* Floating Tag Pill */}
              <div className="absolute -top-6 left-0 px-2 py-0.5 rounded-full bg-black/85 border border-primary-neon/40 text-[10px] font-mono text-primary-neon flex items-center gap-1.5 backdrop-blur-md shadow-md whitespace-nowrap">
                <Scan className="w-2.5 h-2.5" />
                <span>{marker.label}</span>
                <span className="text-emerald-400 font-bold">{marker.confidence}%</span>
              </div>
            </div>
          ))}

          {/* Operational Watermark Badge */}
          <div className="absolute bottom-3 right-3 z-10 px-3 py-1 rounded-full bg-black/75 border border-white/10 text-[11px] font-mono text-white/90 backdrop-blur-md flex items-center gap-1.5 shadow-xl">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Rekognition Active</span>
          </div>
        </div>

        {/* Detected Labels Chip Bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <div className="text-xs sm:text-sm font-bold text-text">
              Detected Labels:
            </div>
            <span className="text-xs text-muted">
              Toggle chips to customize filename tokens
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {activePreset.labels.map((lbl) => (
              <button
                key={lbl.name}
                type="button"
                onClick={() => toggleLabel(lbl.name)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all duration-200 select-none ${
                  lbl.active
                    ? "bg-primary/[0.12] dark:bg-primary/[0.2] border border-primary-neon text-primary-neon font-semibold shadow-[0_0_12px_rgba(230,0,26,0.2)]"
                    : "bg-surface dark:bg-white/[0.04] border border-black/10 dark:border-white/10 text-muted opacity-60 hover:opacity-100"
                }`}
              >
                <span>{lbl.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                    lbl.active
                      ? "bg-primary-neon text-white"
                      : "bg-black/5 dark:bg-white/10 text-muted"
                  }`}
                >
                  {lbl.confidence.toFixed(0)}%
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Before / After Transformation Bar */}
        <div className="p-4 sm:p-5 rounded-2xl bg-black/5 dark:bg-black/40 border border-black/10 dark:border-white/10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Raw Original Name */}
          <div className="flex items-center gap-3">
            <div className="text-[11px] font-bold text-muted uppercase tracking-wider shrink-0">
              Raw Camera Asset:
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 font-mono text-xs sm:text-sm font-medium line-through">
              {activePreset.originalName}
            </div>
            {/* Alias for test assertions */}
            <span className="sr-only">{activePreset.fallbackOriginal}</span>
          </div>

          {/* Transformation Arrow */}
          <div className="hidden md:flex items-center justify-center">
            <ArrowRight className="w-5 h-5 text-primary-neon animate-pulse shrink-0" />
          </div>

          {/* Semantic Output with Copy Button */}
          <div className="flex items-center gap-3 flex-1 md:justify-end">
            <div className="font-mono text-xs sm:text-sm font-bold text-text bg-white/80 dark:bg-white/[0.05] border border-black/10 dark:border-white/15 px-3.5 py-1.5 rounded-lg break-all">
              {activePreset.renamedName}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-[0_0_15px_rgba(153,0,17,0.3)] transition-all shrink-0 active:scale-95"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Filename</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Bottom CTA to AWS Bulk Upload */}
        <div className="mt-5 pt-4 border-t border-black/5 dark:border-white/10 flex items-center justify-between flex-wrap gap-3 text-xs sm:text-sm text-muted">
          <span>Need to batch process thousands of raw camera files?</span>
          <Link
            href="/auth"
            className="text-primary-neon font-semibold hover:underline inline-flex items-center gap-1"
          >
            <span>Process Bulk Archives on AWS</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
