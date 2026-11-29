import React, { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { cn } from "../../../lib/utils";

export interface DockItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}

function DockTile({
  item,
  mouseX,
}: {
  item: DockItem;
  mouseX: MotionValue<number>;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthTransform = useTransform(distance, [-130, 0, 130], [44, 62, 44]);
  const width = useSpring(widthTransform, { mass: 0.12, stiffness: 220, damping: 16 });

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={item.onClick}
      aria-label={item.label}
      title={item.label}
      style={prefersReduced ? { width: 44, height: 44 } : { width, height: width }}
      className={cn(
        "relative flex items-center justify-center rounded-2xl border transition-colors cursor-pointer shrink-0",
        item.active
          ? "bg-gradient-to-br from-[#990011] to-[#E6001A] text-white border-transparent shadow-[0_6px_18px_rgba(153,0,17,0.38)]"
          : "bg-white/90 dark:bg-[#1a1617] text-text border-black/10 dark:border-white/12 hover:border-primary/40"
      )}
    >
      {item.icon}
    </motion.button>
  );
}

/**
 * Interactive magnifying Dock inspired by React Bits Dock.
 */
export function Dock({
  items,
  className = "",
}: {
  items: DockItem[];
  className?: string;
}) {
  const mouseX = useMotionValue(Infinity);

  return (
    <div
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className={cn(
        "inline-flex items-end gap-2.5 h-[62px] px-3.5 pb-2 rounded-3xl backdrop-blur-2xl bg-white/80 dark:bg-black/55 border border-black/10 dark:border-white/12 shadow-[0_12px_32px_-12px_rgba(26,24,24,0.12)] dark:shadow-[0_14px_38px_rgba(0,0,0,0.6)]",
        className
      )}
    >
      {items.map((item) => (
        <DockTile key={item.id} item={item} mouseX={mouseX} />
      ))}
    </div>
  );
}

export default Dock;
