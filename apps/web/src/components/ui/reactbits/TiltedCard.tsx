import React, { useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { cn } from "../../../lib/utils";

export interface TiltedCardLayerProps {
  depth?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export function TiltedCardLayer({
  depth = 24,
  className = "",
  style,
  children,
}: TiltedCardLayerProps) {
  return (
    <div
      className={cn("relative will-change-transform", className)}
      style={{
        transform: `translateZ(${depth}px)`,
        transformStyle: "preserve-3d",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export interface TiltedCardProps {
  children?: ReactNode;
  imageSrc?: string;
  altText?: string;
  captionText?: string;
  showTooltip?: boolean;
  scaleOnHover?: number;
  rotateAmplitude?: number;
  perspective?: number;
  glare?: number;
  glareColor?: string;
  className?: string;
  style?: CSSProperties;
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
}

/**
 * 3D Perspective TiltedCard inspired by React Bits TiltedCard with Motion springs & specular glare.
 */
export function TiltedCard({
  children,
  imageSrc,
  altText = "Tilted showcase card",
  captionText = "",
  showTooltip = false,
  scaleOnHover = 1.03,
  rotateAmplitude = 10,
  perspective = 900,
  glare = 0.25,
  glareColor = "rgba(255, 255, 255, 0.35)",
  className = "",
  style,
  onClick,
}: TiltedCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { damping: 24, stiffness: 220, mass: 0.6 };
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [rotateAmplitude, -rotateAmplitude]), springConfig);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-rotateAmplitude, rotateAmplitude]), springConfig);
  const scale = useSpring(1, springConfig);

  const glareX = useSpring(useTransform(x, [-0.5, 0.5], [0, 100]), springConfig);
  const glareY = useSpring(useTransform(y, [-0.5, 0.5], [0, 100]), springConfig);
  const glareBg = useMotionTemplate`radial-gradient(360px circle at ${glareX}% ${glareY}%, ${glareColor}, transparent 65%)`;

  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === "touch" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(px);
    y.set(py);
  };

  const handleMouseEnter = () => {
    setHovered(true);
    if (!prefersReduced) {
      scale.set(scaleOnHover);
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    x.set(0);
    y.set(0);
    scale.set(1);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMouseMove}
      onPointerEnter={handleMouseEnter}
      onPointerLeave={handleMouseLeave}
      onClick={onClick}
      className={cn("relative", className)}
      style={{
        perspective,
        ...style,
      }}
    >
      <motion.div
        style={{
          rotateX: prefersReduced ? 0 : rotateX,
          rotateY: prefersReduced ? 0 : rotateY,
          scale: prefersReduced ? 1 : scale,
          transformStyle: "preserve-3d",
        }}
        className="relative w-full h-full will-change-transform rounded-[inherit]"
      >
        {imageSrc && (
          <img
            src={imageSrc}
            alt={altText}
            className="w-full h-full object-cover rounded-[inherit]"
          />
        )}
        {children}

        {/* Specular glare overlay */}
        {glare > 0 && !prefersReduced && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
            style={{
              backgroundImage: glareBg,
              opacity: hovered ? glare : 0,
            }}
          />
        )}
      </motion.div>

      {/* Optional floating tooltip label */}
      {showTooltip && captionText && hovered && !prefersReduced && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none hidden sm:block absolute left-4 bottom-4 z-30 rounded-full bg-black/80 text-white px-3 py-1 text-[11px] font-medium backdrop-blur-md border border-white/15 shadow-lg"
        >
          {captionText}
        </motion.div>
      )}
    </div>
  );
}

export default TiltedCard;
