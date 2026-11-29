import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../../../lib/utils";

export interface CardSwapItem {
  id: string;
  imageUrl: string;
  originalName: string;
  renamedName: string;
  category: string;
  tags: string[];
}

export interface CardSwapProps {
  items: CardSwapItem[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  autoplayMs?: number;
  className?: string;
}

/**
 * Interactive 3D CardSwap deck inspired by React Bits CardSwap.
 * Supports click-to-advance, drag-fling, and direct card selection.
 */
export function CardSwap({
  items,
  activeIndex,
  onSelectIndex,
  autoplayMs = 4500,
  className = "",
}: CardSwapProps) {
  const prefersReduced = useReducedMotion();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || prefersReduced || items.length <= 1) return undefined;
    const id = window.setInterval(() => {
      onSelectIndex((activeIndex + 1) % items.length);
    }, autoplayMs);
    return () => window.clearInterval(id);
  }, [activeIndex, paused, prefersReduced, items.length, autoplayMs, onSelectIndex]);

  const ordered = items.map((item, idx) => {
    const offset = (idx - activeIndex + items.length) % items.length;
    return { item, idx, offset };
  });

  return (
    <div
      className={cn("relative w-full h-[340px] sm:h-[380px] select-none", className)}
      style={{ perspective: 1100 }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {ordered.map(({ item, idx, offset }) => {
        const isFront = offset === 0;
        const translateY = offset * -16;
        const translateX = offset * 14;
        const scale = Math.max(0.84, 1 - offset * 0.065);
        const rotateZ = offset * 2.2;
        const opacity = Math.max(0.4, 1 - offset * 0.25);
        const zIndex = items.length - offset;

        return (
          <motion.div
            key={item.id}
            style={{
              zIndex,
              originX: 0.5,
              originY: 0.8,
            }}
            initial={false}
            animate={
              prefersReduced
                ? { opacity: isFront ? 1 : 0, scale: 1 }
                : {
                    x: translateX,
                    y: translateY,
                    scale,
                    rotateZ,
                    opacity,
                  }
            }
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            drag={isFront && !prefersReduced ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.3}
            onDragEnd={(_, info) => {
              if (Math.abs(info.offset.x) > 60) {
                onSelectIndex((activeIndex + 1) % items.length);
              }
            }}
            onClick={() =>
              onSelectIndex(isFront ? (activeIndex + 1) % items.length : idx)
            }
            className={cn(
              "absolute inset-x-0 bottom-0 h-[300px] sm:h-[330px] rounded-3xl overflow-hidden border bg-white dark:bg-[#141112] border-black/10 dark:border-white/15 shadow-[0_24px_54px_-16px_rgba(153,0,17,0.22)] dark:shadow-[0_28px_60px_-14px_rgba(0,0,0,0.8)] flex flex-col cursor-pointer",
              isFront && "ring-1 ring-primary/25 dark:ring-primary-neon/35"
            )}
          >
            {/* Photo Window */}
            <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-black/90">
              <img
                src={item.imageUrl}
                alt={item.renamedName}
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                crossOrigin="anonymous"
                draggable={false}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />

              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/65 border border-white/15 text-[11px] font-medium text-white backdrop-blur-md">
                {item.category}
              </span>

              <div className="absolute bottom-3 left-3 right-3 flex items-center gap-1.5 flex-wrap">
                {item.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-medium text-white backdrop-blur-md"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Transformation Footer */}
            <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between">
              <div>
                <div className="text-[11px] font-mono text-muted line-through">
                  {item.originalName}
                </div>
                <div className="text-sm sm:text-base font-mono font-bold text-primary dark:text-primary-neon truncate mt-0.5">
                  {item.renamedName}
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-muted pt-2 border-t border-black/8 dark:border-white/10">
                <span>Click or swipe card to swap</span>
                <span className="font-mono font-semibold text-text">
                  {idx + 1} / {items.length}
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

export default CardSwap;
