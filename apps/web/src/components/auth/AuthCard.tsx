import React from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export interface AuthCardProps {
  title: string;
  subtitle?: string;
  error?: string | null;
  success?: string | null;
  children?: React.ReactNode;
}

export function AuthCard({ title, subtitle, error, success, children }: AuthCardProps) {
  return (
    <div className="w-full max-w-md mx-4 backdrop-blur-2xl bg-white/80 dark:bg-white/[0.03] border border-black/10 dark:border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-3xl p-7 sm:p-8 transition-all duration-300">
      {/* Card Header */}
      <div className="mb-6">
        <h1 className="font-display tracking-display text-2xl sm:text-3xl font-bold text-text mb-1.5">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-muted leading-relaxed">{subtitle}</p>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 backdrop-blur-md flex items-start gap-2.5" role="alert" aria-live="assertive" aria-atomic="true">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <p className="text-sm text-red-600 dark:text-red-300 leading-snug">{error}</p>
        </div>
      )}

      {/* Success Display */}
      {success && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md flex items-start gap-2.5" role="status" aria-live="polite" aria-atomic="true">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p className="text-sm text-emerald-600 dark:text-emerald-300 leading-snug">{success}</p>
        </div>
      )}

      {children}
    </div>
  );
}
