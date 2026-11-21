import React, { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";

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
    <div className="relative w-full group">
      {/* Lock Icon */}
      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none transition-colors duration-200 group-focus-within:text-primary-neon" />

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
        className="w-full pl-10 pr-11 py-3 rounded-xl bg-white/[0.04] dark:bg-white/[0.03] border border-black/10 dark:border-white/10 text-text placeholder-black/30 dark:placeholder-white/30 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/60 transition-all duration-200 disabled:opacity-50"
      />

      {/* Show/Hide Toggle */}
      <button
        type="button"
        aria-label={showPassword ? "Hide password" : "Show password"}
        onClick={() => setShowPassword((prev) => !prev)}
        disabled={disabled}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-text transition-colors duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
      >
        {showPassword ? (
          <EyeOff className="w-4 h-4" />
        ) : (
          <Eye className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}
