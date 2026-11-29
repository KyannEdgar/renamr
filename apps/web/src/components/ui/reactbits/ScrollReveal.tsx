import React from "react";
import { motion, useReducedMotion } from "motion/react";

export interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  blurStrength?: number;
}

/**
 * Scroll-triggered entrance wrapper inspired by React Bits ScrollReveal / AnimatedContent.
 */
export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  yOffset = 22,
  blurStrength = 6,
}: ScrollRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        y: yOffset,
        filter: `blur(${blurStrength}px)`,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
      }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.65,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

export default ScrollReveal;
