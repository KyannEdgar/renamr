import React, { useMemo, useRef, useState } from "react";
import { motion, useReducedMotion, type Transition } from "motion/react";

export interface BlurTextProps {
  text?: string;
  delay?: number;
  className?: string;
  animateBy?: "words" | "letters";
  direction?: "top" | "bottom" | "left" | "right";
  stepDuration?: number;
  blur?: number;
  distance?: number;
  trigger?: "view" | "load";
  onAnimationComplete?: () => void;
}

/**
 * React Bits BlurText adapted cleanly with motion/react and accessible sr-only text.
 */
export function BlurText({
  text = "",
  delay = 45,
  className = "",
  animateBy = "words",
  direction = "top",
  stepDuration = 0.38,
  blur = 10,
  distance = 24,
  trigger = "view",
  onAnimationComplete,
}: BlurTextProps) {
  const prefersReduced = useReducedMotion();
  const elements = useMemo(
    () => (animateBy === "words" ? text.split(" ") : text.split("")),
    [text, animateBy]
  );

  const initialOffset = useMemo(() => {
    switch (direction) {
      case "bottom":
        return { x: 0, y: distance };
      case "left":
        return { x: -distance, y: 0 };
      case "right":
        return { x: distance, y: 0 };
      case "top":
      default:
        return { x: 0, y: -distance };
    }
  }, [direction, distance]);

  const completedCountRef = useRef(0);
  const [, setDone] = useState(false);

  if (prefersReduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className} aria-label={text}>
      <span className="sr-only">{text}</span>
      {elements.map((segment, index) => {
        const isLast = index === elements.length - 1;
        const transition: Transition = {
          duration: stepDuration,
          delay: (index * delay) / 1000,
          ease: [0.22, 1, 0.36, 1],
        };

        return (
          <motion.span
            key={`${segment}-${index}`}
            aria-hidden="true"
            className="inline-block will-change-[transform,filter,opacity]"
            initial={{
              opacity: 0,
              filter: `blur(${blur}px)`,
              x: initialOffset.x,
              y: initialOffset.y,
            }}
            {...(trigger === "load"
              ? {
                  animate: {
                    opacity: 1,
                    filter: "blur(0px)",
                    x: 0,
                    y: 0,
                  },
                }
              : {
                  whileInView: {
                    opacity: 1,
                    filter: "blur(0px)",
                    x: 0,
                    y: 0,
                  },
                  viewport: { once: true, amount: 0.2 },
                })}
            transition={transition}
            onAnimationComplete={() => {
              completedCountRef.current += 1;
              if (isLast) {
                setDone(true);
                onAnimationComplete?.();
              }
            }}
          >
            {segment === " " ? "\u00A0" : segment}
            {animateBy === "words" && !isLast && "\u00A0"}
          </motion.span>
        );
      })}
    </span>
  );
}

export default BlurText;
