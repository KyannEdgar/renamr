import React from "react";
import { cn } from "../../../lib/utils";

export interface GradientTextProps {
  children: React.ReactNode;
  colors?: string[];
  className?: string;
}

/**
 * Animated crimson gradient text adapted from React Bits GradientText.
 */
export function GradientText({
  children,
  colors = ["#990011", "#E6001A", "#FF6B79", "#990011"],
  className = "",
}: GradientTextProps) {
  return (
    <span
      className={cn(
        "inline-block bg-clip-text text-transparent bg-[length:250%_auto] animate-[shimmer_6s_linear_infinite]",
        className
      )}
      style={{
        backgroundImage: `linear-gradient(90deg, ${colors.join(", ")})`,
      }}
    >
      {children}
    </span>
  );
}

export default GradientText;
