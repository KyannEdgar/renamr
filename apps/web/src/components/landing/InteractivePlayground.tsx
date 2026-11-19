import React, { useEffect, useRef, useState } from "react";
import { Link } from "wouter";

interface PlaygroundLabel {
  name: string;
  confidence: number;
  active: boolean;
}

interface PlaygroundPreset {
  id: string;
  title: string;
  icon: string;
  originalName: string;
  labels: Array<{ name: string; confidence: number }>;
  mockColor: string;
  dimensions: string;
}

const PRESETS: PlaygroundPreset[] = [
  {
    id: "dog",
    title: "Golden Retriever",
    icon: "🐕",
    originalName: "IMG_20261119_1402.jpg",
    dimensions: "4032 × 3024 px",
    mockColor: "#d97706",
    labels: [
      { name: "Golden Retriever", confidence: 99.4 },
      { name: "Dog", confidence: 98.7 },
      { name: "Pet", confidence: 95.2 },
      { name: "Park", confidence: 91.8 },
      { name: "Grass", confidence: 86.4 },
    ],
  },
  {
    id: "mountain",
    title: "Mountain Summit",
    icon: "🏔️",
    originalName: "DSC_4819.png",
    dimensions: "6000 × 4000 px",
    mockColor: "#0284c7",
    labels: [
      { name: "Mountain", confidence: 99.5 },
      { name: "Summit", confidence: 97.9 },
      { name: "Sunset", confidence: 94.2 },
      { name: "Landscape", confidence: 91.6 },
      { name: "Alps", confidence: 87.1 },
    ],
  },
  {
    id: "coffee",
    title: "Coffee Espresso",
    icon: "☕",
    originalName: "PXL_20261119_0823.jpg",
    dimensions: "3840 × 2160 px",
    mockColor: "#854d0e",
    labels: [
      { name: "Coffee Cup", confidence: 99.1 },
      { name: "Espresso", confidence: 96.8 },
      { name: "Cafe", confidence: 93.4 },
      { name: "Table", confidence: 89.2 },
      { name: "Morning", confidence: 84.0 },
    ],
  },
  {
    id: "workspace",
    title: "Modern Workspace",
    icon: "💻",
    originalName: "Screenshot_20261118_analytics.png",
    dimensions: "2560 × 1440 px",
    mockColor: "#4f46e5",
    labels: [
      { name: "Dashboard", confidence: 98.8 },
      { name: "Analytics", confidence: 96.5 },
      { name: "Computer", confidence: 93.1 },
      { name: "Chart", confidence: 88.7 },
      { name: "Software", confidence: 85.3 },
    ],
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
    // Deduplicate duplicate tokens like golden-retriever-retriever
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

    // Measure dimensions via Image
    const img = new Image();
    img.onload = () => {
      setDimensions(`${img.naturalWidth} × ${img.naturalHeight} px`);
    };
    img.src = url;

    // Generate intelligent simulated Rekognition labels from filename or heuristics
    const baseName = file.name.substring(0, file.name.lastIndexOf(".")) || file.name;
    const tokens = baseName
      .replace(/[_-]+/g, " ")
      .split(/\s+/)
      .filter((t) => t.length > 2 && !/^\d+$/.test(t));

    const simulated: PlaygroundLabel[] = [
      { name: tokens[0] ? tokens[0].charAt(0).toUpperCase() + tokens[0].slice(1) : "Subject", confidence: 99.1, active: true },
      { name: tokens[1] ? tokens[1].charAt(0).toUpperCase() + tokens[1].slice(1) : "Photography", confidence: 96.4, active: true },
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

  // Extract extension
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
      style={{
        padding: "48px 0 64px",
        borderTop: "1px solid var(--color-border-subtle)",
      }}
    >
      <div style={{ textAlign: "center", marginBottom: "32px" }}>
        <div
          style={{
            display: "inline-block",
            padding: "4px 12px",
            borderRadius: "var(--radius-full)",
            background: "var(--color-accent-subtle)",
            color: "var(--color-accent-primary)",
            fontSize: "0.8rem",
            fontWeight: 600,
            marginBottom: "12px",
          }}
        >
          No Sign-up Needed
        </div>
        <h2
          className="font-display tracking-display"
          style={{
            fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
            fontWeight: 700,
            margin: "0 0 12px",
            color: "var(--color-text-main)",
          }}
        >
          Interactive Rekognition Playground
        </h2>
        <p
          style={{
            fontSize: "1rem",
            color: "var(--color-text-muted)",
            maxWidth: "600px",
            margin: "0 auto",
            lineHeight: 1.6,
          }}
        >
          Test how Rekognition computer-vision detects labels and synthesizes clean filenames.
          Click any preset or drop your own image.
        </p>
      </div>

      {/* Preset Selector Buttons */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "10px",
          flexWrap: "wrap",
          marginBottom: "24px",
        }}
      >
        {PRESETS.map((p) => {
          const isActive = selectedPresetId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => selectPreset(p)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 14px",
                borderRadius: "var(--radius-full)",
                fontSize: "0.85rem",
                fontWeight: 600,
                border: isActive
                  ? "1px solid var(--color-accent-primary)"
                  : "1px solid var(--color-border-subtle)",
                background: isActive
                  ? "var(--color-accent-subtle)"
                  : "var(--color-surface-card)",
                color: isActive ? "var(--color-accent-primary)" : "var(--color-text-main)",
                cursor: "pointer",
                boxShadow: isActive ? "0 2px 6px rgba(153, 0, 17, 0.1)" : "none",
                transition: "var(--transition-fast)",
              }}
            >
              <span>{p.icon}</span>
              <span>{p.title}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "8px 14px",
            borderRadius: "var(--radius-full)",
            fontSize: "0.85rem",
            fontWeight: 600,
            border:
              selectedPresetId === "custom"
                ? "1px solid var(--color-accent-primary)"
                : "1px dashed var(--color-border-hover)",
            background:
              selectedPresetId === "custom"
                ? "var(--color-accent-subtle)"
                : "var(--color-surface-card)",
            color:
              selectedPresetId === "custom"
                ? "var(--color-accent-primary)"
                : "var(--color-text-main)",
            cursor: "pointer",
          }}
        >
          <span>📁</span>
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
      <div
        className="card"
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        style={{
          maxWidth: "760px",
          margin: "0 auto",
          padding: "28px",
          borderRadius: "var(--radius-md)",
          boxShadow: "var(--shadow-card)",
          background: "var(--color-surface-card)",
          border: isDragOver
            ? "2px dashed var(--color-accent-primary)"
            : "1px solid var(--color-border-subtle)",
          transition: "var(--transition-fast)",
        }}
      >
        {/* Top Info Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
            paddingBottom: "16px",
            borderBottom: "1px solid var(--color-border-subtle)",
            marginBottom: "20px",
          }}
        >
          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", fontWeight: 600 }}>
              ORIGINAL ASSET
            </div>
            <div
              className="font-mono"
              style={{
                fontSize: "0.95rem",
                color: "var(--color-text-main)",
                fontWeight: 600,
                marginTop: "2px",
              }}
            >
              {originalFilename}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", fontWeight: 600 }}>
              RESOLUTION
            </div>
            <div
              className="font-mono"
              style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginTop: "2px" }}
            >
              {dimensions}
            </div>
          </div>
        </div>

        {/* Custom Image Preview If Present */}
        {previewUrl && (
          <div
            style={{
              textAlign: "center",
              marginBottom: "20px",
              padding: "12px",
              background: "var(--color-bg-base)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            <img
              src={previewUrl}
              alt="Uploaded Preview"
              style={{
                maxHeight: "220px",
                maxWidth: "100%",
                borderRadius: "var(--radius-sm)",
                objectFit: "contain",
              }}
            />
          </div>
        )}

        {/* Rekognition Detected Labels Section */}
        <div style={{ marginBottom: "24px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "10px",
            }}
          >
            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--color-text-main)" }}>
              Detected Labels &amp; Confidence Scores:
            </div>
            <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>
              Click chip to toggle in filename
            </span>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {labels.map((lbl) => (
              <button
                key={lbl.name}
                type="button"
                onClick={() => toggleLabel(lbl.name)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "5px 12px",
                  borderRadius: "var(--radius-full)",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  border: lbl.active
                    ? "1px solid var(--color-accent-primary)"
                    : "1px solid var(--color-border-subtle)",
                  background: lbl.active
                    ? "var(--color-accent-subtle)"
                    : "var(--color-bg-base)",
                  color: lbl.active
                    ? "var(--color-accent-primary)"
                    : "var(--color-text-muted)",
                  transition: "var(--transition-fast)",
                }}
              >
                <span>{lbl.name}</span>
                <span
                  style={{
                    fontSize: "0.72rem",
                    padding: "1px 5px",
                    borderRadius: "var(--radius-full)",
                    background: lbl.active
                      ? "var(--color-accent-primary)"
                      : "var(--color-border-subtle)",
                    color: lbl.active
                      ? "var(--color-text-inverse)"
                      : "var(--color-text-muted)",
                    fontWeight: 700,
                  }}
                >
                  {lbl.confidence.toFixed(0)}%
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Live Synthesized Filename Bar */}
        <div
          style={{
            padding: "16px",
            background: "var(--color-bg-base)",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--color-border-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div style={{ flex: 1, minWidth: "240px" }}>
            <div
              style={{
                fontSize: "0.75rem",
                fontWeight: 700,
                color: "var(--color-accent-primary)",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                marginBottom: "4px",
              }}
            >
              Synthesized Kebab-Case Filename
            </div>
            <div
              className="font-mono"
              style={{
                fontSize: "1rem",
                fontWeight: 700,
                color: "var(--color-text-main)",
                wordBreak: "break-all",
              }}
            >
              {generatedSlug}
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={copyToClipboard}
            style={{ padding: "8px 16px", fontSize: "0.85rem" }}
          >
            {copied ? "✓ Copied!" : "Copy Filename"}
          </button>
        </div>

        {/* CTA to Process at Scale */}
        <div
          style={{
            marginTop: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
            fontSize: "0.85rem",
            color: "var(--color-text-muted)",
          }}
        >
          <span>Need to rename hundreds of camera files at once?</span>
          <Link
            href="/auth"
            style={{
              color: "var(--color-accent-primary)",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Process in Bulk on AWS &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}
