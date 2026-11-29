import React from "react";
import { cn } from "../../lib/utils";

export interface BorderBeamProps {
  active?: boolean;
  borderRadius?: number;
  duration?: number;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Animated perimeter beam container adapted from 21st.dev File Upload & Magic UI BorderBeam,
 * styled for the Renamr crimson palette (#990011 -> #E6001A).
 */
export function BorderBeam({
  active = false,
  borderRadius = 24,
  duration = 5,
  className,
  children,
}: BorderBeamProps) {
  return (
    <div
      className={cn("relative p-[1.5px] overflow-hidden", className)}
      style={{ borderRadius }}
    >
      {/* Rotating Crimson Conic Beam */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -inset-[120%] transition-opacity duration-500",
          active ? "opacity-100" : "opacity-35 group-hover:opacity-80"
        )}
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg 260deg, rgba(153,0,17,0.45) 295deg, #E6001A 330deg, rgba(255,107,121,0.9) 348deg, transparent 360deg)",
          animation: `spin ${active ? Math.max(1.8, duration * 0.5) : duration}s linear infinite`,
        }}
      />
      {/* Inner Surface Container */}
      <div
        className="relative z-10 w-full h-full bg-[#FCF6F5] dark:bg-[#0c0c10] overflow-hidden"
        style={{ borderRadius: Math.max(0, borderRadius - 1.5) }}
      >
        {children}
      </div>
    </div>
  );
}
