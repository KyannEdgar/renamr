import React, { useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { cn } from "../../../lib/utils";

export interface CompareSliderProps {
  imageUrl: string;
  alt: string;
  beforeLabel: string;
  afterLabel: string;
  markers?: Array<{
    top: string;
    left: string;
    width: string;
    height: string;
    label: string;
    confidence: number;
  }>;
  highlightedTag?: string | null;
  className?: string;
}

/**
 * Interactive draggable split comparison slider showing raw file metadata vs detected smart naming.
 */
export function CompareSlider({
  imageUrl,
  alt,
  beforeLabel,
  afterLabel,
  markers = [],
  highlightedTag = null,
  className = "",
}: CompareSliderProps) {
  const [position, setPosition] = useState(58);

  return (
    <div
      className={cn(
        "relative w-full h-[310px] sm:h-[390px] rounded-2xl overflow-hidden border border-black/10 dark:border-white/15 bg-black select-none",
        className
      )}
    >
      {/* Left Base Layer ("Raw File" slightly muted & unlabeled) */}
      <img
        src={imageUrl}
        alt={alt}
        className="w-full h-full object-cover opacity-75 grayscale-[30%]"
        crossOrigin="anonymous"
        draggable={false}
      />
      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 text-[11px] font-mono text-red-300 backdrop-blur-md">
        Before: {beforeLabel}
      </div>

      {/* Clipped Right Layer ("Renamr Visual Scan & Bounding Boxes") */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
      >
        <img
          src={imageUrl}
          alt={alt}
          className="w-full h-full object-cover"
          crossOrigin="anonymous"
          draggable={false}
        />

        {markers.map((m) => {
          const active =
            highlightedTag !== null &&
            highlightedTag.toLowerCase() === m.label.toLowerCase();
          return (
            <div
              key={m.label}
              className={cn(
                "absolute rounded transition-all duration-300",
                active
                  ? "border-[2.5px] border-white bg-primary/20 shadow-[0_0_24px_rgba(230,0,26,0.7)]"
                  : "border-2 border-primary-neon/85 shadow-[0_0_14px_rgba(230,0,26,0.35)]"
              )}
              style={{ top: m.top, left: m.left, width: m.width, height: m.height }}
            >
              <span className="absolute -top-6 left-0 px-2 py-0.5 rounded-full bg-black/85 border border-primary-neon/50 text-[10px] font-mono text-white whitespace-nowrap shadow">
                {m.label} {m.confidence}%
              </span>
            </div>
          );
        })}

        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-primary/90 border border-white/20 text-[11px] font-mono text-white backdrop-blur-md shadow">
          After: {afterLabel}
        </div>
      </div>

      {/* Divider Line & Handle */}
      <div
        className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)]"
        style={{ left: `${position}%` }}
        aria-hidden="true"
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-[#990011] shadow-xl flex items-center justify-center border border-black/10">
          <MoveHorizontal className="w-4 h-4" />
        </div>
      </div>

      {/* Accessible Range Overlay Control */}
      <input
        type="range"
        min={5}
        max={95}
        value={position}
        aria-label="Drag to compare before and after renaming"
        onChange={(e) => setPosition(Number(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30"
      />
    </div>
  );
}

export default CompareSlider;
