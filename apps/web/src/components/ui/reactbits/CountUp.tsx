import React, { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

export interface CountUpProps {
  to: number;
  from?: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  className?: string;
}

/**
 * Viewport-triggered number counter inspired by React Bits CountUp.
 */
export function CountUp({
  to,
  from = 0,
  duration = 1.4,
  suffix = "",
  prefix = "",
  decimals = 0,
  className = "",
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px" });
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    if (prefersReduced || !inView) {
      el.textContent = `${prefix}${to.toFixed(decimals)}${suffix}`;
      return undefined;
    }

    const controls = animate(from, to, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        if (ref.current) {
          ref.current.textContent = `${prefix}${latest.toFixed(decimals)}${suffix}`;
        }
      },
    });
    return () => controls.stop();
  }, [from, to, duration, decimals, prefix, suffix, inView, prefersReduced]);

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {prefix}
      {to.toFixed(decimals)}
      {suffix}
    </span>
  );
}

export default CountUp;
