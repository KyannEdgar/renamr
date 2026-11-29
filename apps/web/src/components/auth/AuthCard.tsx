import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useOptionalTheme } from "../../hooks/useTheme";
import { SpotlightCard } from "../ui/reactbits/SpotlightCard";
import { CrimsonAuraBg } from "../ui/CardBackgrounds";

export interface AuthCardProps {
  title: string;
  subtitle?: string;
  error?: string | null;
  success?: string | null;
  children?: React.ReactNode;
}

export function AuthCard({ title, subtitle, error, success, children }: AuthCardProps) {
  const theme = useOptionalTheme();
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-md mx-4"
    >
      <SpotlightCard
        theme={theme}
        spotlightColor={theme === "dark" ? "#E6001A" : "#990011"}
        intensity={0.12}
        borderGlow={0.6}
        className="w-full p-7 sm:p-8"
      >
        <CrimsonAuraBg className="-top-28 -right-28 w-56 h-56 opacity-70" />

        {/* Card Header */}
        <div className="relative z-10 mb-6">
          <h1 className="font-display tracking-display text-2xl sm:text-3xl font-bold text-text mb-1.5">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-muted leading-relaxed">{subtitle}</p>
          )}
        </div>

        {/* Error Display */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              key={error}
              initial={prefersReduced ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="relative z-10 mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 backdrop-blur-md flex items-start gap-2.5"
              role="alert"
              aria-live="assertive"
              aria-atomic="true"
            >
              <AlertCircle className="w-4 h-4 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
              <p className="text-sm text-red-600 dark:text-red-300 leading-snug">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success Display */}
        <AnimatePresence mode="wait">
          {success && (
            <motion.div
              key={success}
              initial={prefersReduced ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="relative z-10 mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md flex items-start gap-2.5"
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-sm text-emerald-700 dark:text-emerald-300 leading-snug">{success}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative z-10">{children}</div>
      </SpotlightCard>
    </motion.div>
  );
}
