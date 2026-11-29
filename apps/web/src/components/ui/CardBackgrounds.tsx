import React from "react";
import { cn } from "../../lib/utils";

/**
 * Tactile dot-grid background for bento and telemetry cards.
 */
export function DotGridBg({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 opacity-[0.45] dark:opacity-[0.28] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_40%,black,transparent)]",
        className
      )}
      style={{
        backgroundImage:
          "radial-gradient(rgba(153, 0, 17, 0.28) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      }}
    />
  );
}

/**
 * Fine blueprint coordinate grid background for technical / workflow cards.
 */
export function MeshGridBg({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 opacity-[0.4] dark:opacity-[0.22] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_30%,black,transparent)]",
        className
      )}
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(153, 0, 17, 0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(153, 0, 17, 0.1) 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}
    />
  );
}

/**
 * Top corner crimson luminescence aura background for featured bento tiles.
 */
export function CrimsonAuraBg({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-gradient-to-br from-[#E6001A]/20 via-[#990011]/10 to-transparent blur-3xl",
        className
      )}
    />
  );
}
