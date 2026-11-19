import React, { useState } from "react";

export interface PasswordInputProps {
  id?: string;
  name?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  autoComplete?: string;
  "aria-describedby"?: string;
}

export function PasswordInput({
  id = "password",
  name = "password",
  value,
  onChange,
  placeholder = "Enter password",
  disabled = false,
  required = false,
  autoComplete = "current-password",
  "aria-describedby": ariaDescribedBy,
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <input
        id={id}
        name={name}
        type={showPassword ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        autoComplete={autoComplete}
        aria-describedby={ariaDescribedBy}
        style={{
          width: "100%",
          padding: "10px 42px 10px 14px",
          borderRadius: "var(--radius-sm)",
          border: "1px solid var(--color-border-subtle)",
          background: "var(--color-surface-card)",
          color: "var(--color-text-main)",
          fontSize: "0.9rem",
          boxSizing: "border-box",
          fontFamily: "inherit",
          transition: "var(--transition-fast)",
        }}
      />
      <button
        type="button"
        aria-label={showPassword ? "Hide password" : "Show password"}
        onClick={() => setShowPassword((prev) => !prev)}
        disabled={disabled}
        style={{
          position: "absolute",
          right: "8px",
          top: "50%",
          transform: "translateY(-50%)",
          background: "transparent",
          border: "none",
          padding: "4px 8px",
          color: "var(--color-text-muted)",
          cursor: "pointer",
          fontSize: "0.8rem",
          fontWeight: 600,
        }}
      >
        {showPassword ? "Hide" : "Show"}
      </button>
    </div>
  );
}
