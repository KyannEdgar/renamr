import React from "react";

export interface ButtonProps {
  variant?: "primary" | "secondary";
  isLoading?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  className?: string;
  ariaLabel?: string;
}

export function Button({
  variant = "secondary",
  isLoading = false,
  disabled = false,
  children,
  onClick,
  type = "button",
  className = "",
  ariaLabel,
}: ButtonProps) {
  const variantClass = variant === "primary" ? "btn-primary" : "";

  return (
    <button
      type={type}
      className={`btn ${variantClass} ${className}`.trim()}
      disabled={disabled || isLoading}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-busy={isLoading}
    >
      {isLoading ? "Loading..." : children}
    </button>
  );
}
