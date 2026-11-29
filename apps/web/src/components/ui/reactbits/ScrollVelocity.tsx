import React, { useRef, type ReactNode } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { cn } from "../../../lib/utils";

export interface ScrollVelocityProps {
  items: ReactNode[];
  baseVelocity?: number;
  className?: string;
  reverse?: boolean;
}

/**
 * Kinetic scroll-velocity marquee inspired by React Bits ScrollVelocity.
 */
export function ScrollVelocityRow({
  items,
  baseVelocity = 35,
  className = "",
  reverse = false,
}: ScrollVelocityProps) {
  const prefersReduced = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 360 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 3.5], {
    clamp: false,
  });

  const directionFactor = useRef(reverse ? -1 : 1);

  useAnimationFrame((_, delta) => {
    if (prefersReduced) return;
    let moveBy = directionFactor.current * baseVelocity * (delta / 1000);
    const vf = velocityFactor.get();
    if (vf < 0) directionFactor.current = reverse ? 1 : -1;
    else if (vf > 0) directionFactor.current = reverse ? -1 : 1;

    moveBy += directionFactor.current * moveBy * Math.min(Math.abs(vf), 4);
    let next = baseX.get() + moveBy;
    if (next <= -50) next += 50;
    if (next > 0) next -= 50;
    baseX.set(next);
  });

  const x = useTransform(baseX, (v) => `${v}%`);

  const copies = [0, 1, 2, 3];

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]",
        className
      )}
    >
      <motion.div
        style={prefersReduced ? undefined : { x }}
        className="flex w-max items-center gap-8 whitespace-nowrap will-change-transform"
      >
        {copies.map((copyIdx) => (
          <div key={copyIdx} className="flex items-center gap-8 shrink-0">
            {items.map((node, i) => (
              <React.Fragment key={`${copyIdx}-${i}`}>
                <span className="inline-flex items-center gap-3">{node}</span>
                <span className="text-primary dark:text-primary-neon opacity-60">&bull;</span>
              </React.Fragment>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export default ScrollVelocityRow;
