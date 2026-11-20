import React, { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import {
  Dog,
  Mountain,
  Coffee,
  Monitor,
  Upload,
  Copy,
  Check,
  Sparkles,
  Scan,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";

interface PlaygroundLabel {
  name: string;
  confidence: number;
  active: boolean;
}

interface BoundingBox {
  top: string;
  left: string;
  width: string;
  height: string;
  label: string;
  confidence: number;
}

interface PlaygroundPreset {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  originalName: string;
  imageUrl: string;
  labels: Array<{ name: string; confidence: number }>;
  dimensions: string;
  box: BoundingBox;
}

const PRESETS: PlaygroundPreset[] = [
  {
    id: "dog",
    title: "Golden Retriever",
    icon: Dog,
    originalName: "IMG_20261119_1402.jpg",
    imageUrl:
      "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80",
    dimensions: "4032 × 3024 px",
    labels: [
      { name: "Golden Retriever", confidence: 99.4 },
      { name: "Dog", confidence: 98.7 },
      { name: "Pet", confidence: 95.2 },
      { name: "Park", confidence: 91.8 },
      { name: "Grass", confidence: 86.4 },
    ],
    box: {
      top: "18%",
      left: "26%",
      width: "48%",
      height: "65%",
      label: "Golden Retriever",
      confidence: 99,
    },
  },
  {
    id: "mountain",
    title: "Mountain Summit",
    icon: Mountain,
    originalName: "DSC_4819.png",
    imageUrl:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
    dimensions: "6000 × 4000 px",
    labels: [
      { name: "Mountain", confidence: 99.5 },
      { name: "Summit", confidence: 97.9 },
      { name: "Sunset", confidence: 94.2 },
      { name: "Landscape", confidence: 91.6 },
      { name: "Alps", confidence: 87.1 },
    ],
    box: {
      top: "16%",
      left: "20%",
      width: "60%",
      height: "50%",
      label: "Mountain Summit",
      confidence: 100,
    },
  },
  {
    id: "coffee",
    title: "Coffee Espresso",
    icon: Coffee,
    originalName: "PXL_20261119_0823.jpg",
    imageUrl:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
    dimensions: "3840 × 2160 px",
    labels: [
      { name: "Coffee Cup", confidence: 99.1 },
      { name: "Espresso", confidence: 96.8 },
      { name: "Cafe", confidence: 93.4 },
      { name: "Table", confidence: 89.2 },
      { name: "Morning", confidence: 84.0 },
    ],
    box: {
      top: "25%",
      left: "28%",
      width: "44%",
      height: "54%",
      label: "Coffee Cup",
      confidence: 99,
    },
  },
  {
    id: "workspace",
    title: "Modern Workspace",
    icon: Monitor,
    originalName: "Screenshot_20261118_analytics.png",
    imageUrl:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
    dimensions: "2560 × 1440 px",
    labels: [
      { name: "Dashboard", confidence: 98.8 },
      { name: "Analytics", confidence: 96.5 },
      { name: "Computer", confidence: 93.1 },
      { name: "Chart", confidence: 88.7 },
      { name: "Software", confidence: 85.3 },
    ],
    box: {
      top: "15%",
      left: "18%",
      width: "64%",
      height: "58%",
      label: "Dashboard",
      confidence: 99,
    },
  },
];

function buildKebabSlug(labels: PlaygroundLabel[], ext = "jpg"): string {
  const activeLabels = labels.filter((l) => l.active);
  if (activeLabels.length === 0) return `renamed-image.${ext}`;

  const slug = activeLabels
    .map((l) =>
      l.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
    )
    .join("-")
    .split("-")
    .filter((token, idx, arr) => arr.indexOf(token) === idx)
    .join("-");

  return `${slug}.${ext}`;
}

export function InteractivePlayground() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>("dog");
  const [originalFilename, setOriginalFilename] = useState<string>(PRESETS[0]!.originalName);
  const [dimensions, setDimensions] = useState<string>(PRESETS[0]!.dimensions);
  const [labels, setLabels] = useState<PlaygroundLabel[]>(
    PRESETS[0]!.labels.map((l) => ({ ...l, active: true }))
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activePreset = PRESETS.find((p) => p.id === selectedPresetId);

  // Switch preset
  const selectPreset = (preset: PlaygroundPreset) => {
    setSelectedPresetId(preset.id);
    setOriginalFilename(preset.originalName);
    setDimensions(preset.dimensions);
    setLabels(preset.labels.map((l) => ({ ...l, active: true })));
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  // Toggle label inclusion
  const toggleLabel = (name: string) => {
    setLabels((prev) =>
      prev.map((lbl) => (lbl.name === name ? { ...lbl, active: !lbl.active } : lbl))
    );
  };

  // Handle local file upload
  const handleFileSelection = (file: File) => {
    if (!file.type.startsWith("image/")) return;

    setSelectedPresetId("custom");
    setOriginalFilename(file.name);

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    const img = new Image();
    img.onload = () => {
      setDimensions(`${img.naturalWidth} × ${img.naturalHeight} px`);
    };
    img.src = url;

    const baseName = file.name.substring(0, file.name.lastIndexOf(".")) || file.name;
    const tokens = baseName
      .replace(/[_-]+/g, " ")
      .split(/\s+/)
      .filter((t) => t.length > 2 && !/^\d+$/.test(t));

    const simulated: PlaygroundLabel[] = [
      {
        name: tokens[0] ? tokens[0].charAt(0).toUpperCase() + tokens[0].slice(1) : "Subject",
        confidence: 99.1,
        active: true,
      },
      {
        name: tokens[1] ? tokens[1].charAt(0).toUpperCase() + tokens[1].slice(1) : "Photography",
        confidence: 96.4,
        active: true,
      },
      { name: "High Resolution", confidence: 94.0, active: true },
      { name: "Visual Asset", confidence: 89.5, active: false },
      { name: "Outdoor Scene", confidence: 85.2, active: false },
    ];
    setLabels(simulated);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelection(file);
  };

  const ext = originalFilename.includes(".")
    ? originalFilename.split(".").pop()?.toLowerCase() || "jpg"
    : "jpg";

  const generatedSlug = buildKebabSlug(labels, ext);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedSlug);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  return (
    <section
      id="playground"
      data-testid="interactive-playground"
      className="py-12 sm:py-16 border-t border-black/5 dark:border-white/5"
    >
      <div className="text-center mb-8">
        <Badge variant="glow" className="mb-3 px-3 py-1">
          <Sparkles className="w-3 h-3 mr-1 text-primary-neon" />
          No Sign-up Needed
        </Badge>
        <h2 className="font-display tracking-display text-3xl sm:text-4xl font-bold mb-3 text-text">
          Interactive Rekognition Playground
        </h2>
        <p className="text-base text-muted max-w-xl mx-auto leading-relaxed">
          Test how Rekognition computer-vision detects labels and synthesizes clean filenames.
          Click any preset or drop your own image.
        </p>
      </div>

      {/* Preset Selector Buttons */}
      <div className="flex justify-center gap-2.5 flex-wrap mb-8">
        {PRESETS.map((p) => {
          const isActive = selectedPresetId === p.id;
          const PresetIcon = p.icon;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => selectPreset(p)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 select-none ${
                isActive
                  ? "bg-primary text-white shadow-[0_0_15px_rgba(153,0,17,0.35)] scale-105"
                  : "bg-white/80 dark:bg-white/[0.04] text-text border border-black/5 dark:border-white/10 hover:border-black/20 dark:hover:border-white/20"
              }`}
            >
              <PresetIcon className="w-4 h-4 shrink-0" />
              <span>{p.title}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all duration-200 ${
            selectedPresetId === "custom"
              ? "bg-primary text-white border-primary shadow-[0_0_15px_rgba(153,0,17,0.35)]"
              : "bg-white/80 dark:bg-white/[0.04] text-text border-dashed border-black/20 dark:border-white/20 hover:border-primary"
          }`}
        >
          <Upload className="w-4 h-4 shrink-0" />
          <span>Upload Custom Image</span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFileSelection(f);
          }}
        />
      </div>

      {/* Main Interactive Card */}
      <Card
        variant="glass-elevated"
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        className={`max-w-3xl mx-auto p-6 sm:p-8 transition-all duration-300 ${
          isDragOver ? "border-primary-neon ring-2 ring-primary-neon/30" : ""
        }`}
      >
        {/* Top Info Bar */}
        <div className="flex items-center justify-between gap-3 flex-wrap pb-4 border-b border-black/5 dark:border-white/10 mb-6">
          <div>
            <div className="text-[11px] font-bold text-muted uppercase tracking-wider">
              ORIGINAL ASSET
            </div>
            <div className="font-mono text-sm sm:text-base font-semibold text-text mt-0.5">
              {originalFilename}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-bold text-muted uppercase tracking-wider">
              RESOLUTION
            </div>
            <div className="font-mono text-xs sm:text-sm text-muted mt-0.5">
              {dimensions}
            </div>
          </div>
        </div>

        {/* Real Photography with Computer-Vision Scanning & Bounding Box */}
        <div className="relative mb-6 rounded-xl overflow-hidden bg-void/90 border border-black/10 dark:border-white/10 flex items-center justify-center max-h-[280px]">
          {/* Laser scanning vertical sweep */}
          <div
            className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary-neon to-transparent z-20 pointer-events-none animate-laser-scan shadow-[0_0_12px_rgba(230,0,26,0.8)]"
            aria-hidden="true"
          />

          {/* Real Photo or Custom Image */}
          <img
            src={previewUrl || activePreset?.imageUrl || PRESETS[0]!.imageUrl}
            alt={previewUrl ? "Uploaded Preview" : activePreset?.title || "Preset Image"}
            className="w-full h-full object-cover max-h-[280px] select-none opacity-90"
            crossOrigin="anonymous"
          />

          {/* Real-time Rekognition Bounding Box (when preset is active) */}
          {!previewUrl && activePreset && (
            <div
              className="absolute z-10 border-2 border-primary-neon/80 rounded pointer-events-none shadow-[0_0_15px_rgba(230,0,26,0.4)]"
              style={{
                top: activePreset.box.top,
                left: activePreset.box.left,
                width: activePreset.box.width,
                height: activePreset.box.height,
              }}
            >
              {/* Corner brackets */}
              <div className="absolute -top-1 -left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-primary-neon" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-primary-neon" />
              <div className="absolute -bottom-1 -left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-primary-neon" />
              <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-primary-neon" />

              {/* Floating detection label pill */}
              <div className="absolute -top-6 left-0 px-2 py-0.5 rounded bg-void/85 border border-primary-neon/40 text-[10px] font-mono text-primary-neon flex items-center gap-1 backdrop-blur-md whitespace-nowrap shadow-md">
                <Scan className="w-2.5 h-2.5" />
                <span>{activePreset.box.label}</span>
                <span className="text-emerald-400 font-bold">{activePreset.box.confidence}%</span>
              </div>
            </div>
          )}

          {/* Live Scanner Badge in Top Corner */}
          <div className="absolute bottom-3 right-3 z-10 px-2.5 py-1 rounded-full bg-void/80 border border-white/10 text-[11px] font-mono text-white/90 backdrop-blur-md flex items-center gap-1.5 shadow-lg">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Rekognition Active</span>
          </div>
        </div>

        {/* Rekognition Detected Labels Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <div className="text-xs sm:text-sm font-bold text-text">
              Detected Labels &amp; Confidence Scores:
            </div>
            <span className="text-xs text-muted">
              Click chip to toggle in filename
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {labels.map((lbl) => (
              <button
                key={lbl.name}
                type="button"
                onClick={() => toggleLabel(lbl.name)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all duration-200 select-none ${
                  lbl.active
                    ? "bg-primary/[0.12] dark:bg-primary/[0.18] border border-primary-neon text-primary-neon font-semibold shadow-[0_0_10px_rgba(230,0,26,0.15)]"
                    : "bg-surface dark:bg-white/[0.03] border border-black/10 dark:border-white/10 text-muted opacity-60 hover:opacity-100"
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

        {/* Live Synthesized Filename Bar */}
        <div className="p-4 sm:p-5 rounded-xl bg-surface/70 dark:bg-white/[0.03] border border-black/10 dark:border-white/10 flex items-center justify-between flex-wrap gap-4 mb-5">
          <div className="flex-1 min-w-[240px]">
            <div className="text-[11px] font-bold text-primary-neon uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Synthesized Kebab-Case Filename
            </div>
            <div className="font-mono text-sm sm:text-base font-bold text-text break-all select-all">
              {generatedSlug}
            </div>
          </div>

          <Button
            type="button"
            variant={copied ? "default" : "glow"}
            size="sm"
            onClick={copyToClipboard}
            className="rounded-full px-4 text-xs font-semibold"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 mr-1 text-emerald-300" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 mr-1" />
                Copy Filename
              </>
            )}
          </Button>
        </div>

        {/* CTA to Process at Scale */}
        <div className="flex items-center justify-between flex-wrap gap-3 text-xs sm:text-sm text-muted pt-2 border-t border-black/5 dark:border-white/5">
          <span>Need to rename hundreds of camera files at once?</span>
          <Link
            href="/auth"
            className="text-primary-neon font-semibold hover:underline inline-flex items-center gap-1"
          >
            <span>Process in Bulk on AWS</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </Card>
    </section>
  );
}
