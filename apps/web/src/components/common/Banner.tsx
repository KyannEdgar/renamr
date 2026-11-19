import React from "react";

export type BannerVariant = "error" | "warning" | "info" | "success";

export interface BannerProps {
  message: string | null;
  variant?: BannerVariant;
  onDismiss?: () => void;
}

export function Banner({ message, variant = "error", onDismiss }: BannerProps) {
  if (!message) return null;

  // WCAG 4.1.3: Assertive for high-priority errors, polite for non-disruptive alerts
  const role = variant === "error" || variant === "warning" ? "alert" : "status";
  const ariaLive = variant === "error" ? "assertive" : "polite";

  return (
    <aside
      role={role}
      aria-live={ariaLive}
      aria-atomic="true"
      className={`banner banner-${variant}`}
    >
      <div className="banner-icon" aria-hidden="true">
        {variant === "error" && "⚠️"}
        {variant === "warning" && "⚡"}
        {variant === "info" && "ℹ️"}
        {variant === "success" && "✓"}
      </div>
      <div className="banner-content">
        <p className="banner-message">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="banner-close-btn"
          aria-label="Dismiss alert notification"
          onClick={onDismiss}
        >
          ✕
        </button>
      )}
    </aside>
  );
}
