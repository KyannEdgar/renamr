import React, { useEffect, useState } from "react";
import {
  X,
  ShieldCheck,
  KeyRound,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Info,
  Mail,
  ArrowLeft,
} from "lucide-react";
import { PasswordInput } from "./PasswordInput";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

export interface ForgotPasswordModalProps {
  isOpen: boolean;
  initialEmail?: string;
  onRequestCode: (email: string) => Promise<string>;
  onConfirmReset: (email: string, code: string, newPassword: string) => Promise<void>;
  onClose: () => void;
  onSuccess: (email: string) => void;
}

export function ForgotPasswordModal({
  isOpen,
  initialEmail = "",
  onRequestCode,
  onConfirmReset,
  onClose,
  onSuccess,
}: ForgotPasswordModalProps) {
  const [step, setStep] = useState<"request" | "confirm">("request");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(60);
  const [resendSuccess, setResendSuccess] = useState(false);

  // Sync state when modal opens or closes
  useEffect(() => {
    if (!isOpen) {
      setStep("request");
      setEmail("");
      setCode("");
      setNewPassword("");
      setError(null);
      setResendCooldown(60);
      setResendSuccess(false);
      return;
    }

    setEmail(initialEmail.trim());
    setStep("request");
    setCode("");
    setNewPassword("");
    setError(null);
    setResendCooldown(60);
    setResendSuccess(false);
  }, [isOpen, initialEmail]);

  // 60-second resend countdown
  useEffect(() => {
    if (!isOpen || step !== "confirm") return;
    if (resendCooldown <= 0) return;

    const timer = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen, step, resendCooldown]);

  if (!isOpen) return null;

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await onRequestCode(trimmedEmail);
      setStep("confirm");
      setResendCooldown(60);
      setResendSuccess(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to send reset code. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedCode = code.trim();

    if (trimmedCode.length < 6) {
      setError("Please enter the full 6-digit verification code.");
      return;
    }
    if (newPassword.length < 12) {
      setError("New password must be at least 12 characters long.");
      return;
    }
    if (!/[^a-zA-Z0-9]/.test(newPassword)) {
      setError("New password must include at least one special symbol.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await onConfirmReset(trimmedEmail, trimmedCode, newPassword);
      onSuccess(trimmedEmail);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Password reset failed. Please check your code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setError(null);
    setResendSuccess(false);
    try {
      await onRequestCode(email.trim());
      setResendSuccess(true);
      setResendCooldown(60);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to resend code.");
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="forgot-modal-title"
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 backdrop-blur-md bg-black/60"
    >
      <div className="w-full max-w-sm backdrop-blur-2xl bg-white/80 dark:bg-white/[0.04] border border-black/10 dark:border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-3xl p-7 relative">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary-neon/20 flex items-center justify-center">
              <KeyRound className="w-4 h-4 text-primary-neon" />
            </div>
            <h2
              id="forgot-modal-title"
              className="font-display tracking-display text-xl font-bold text-text"
            >
              {step === "request" ? "Reset Password" : "Set New Password"}
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-text hover:bg-white/10 transition-all duration-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Prompt description */}
        <p className="text-sm text-muted leading-relaxed mb-5">
          {step === "request" ? (
            "Enter your account email address. We'll send you a 6-digit verification code to reset your password."
          ) : (
            <>
              We sent a 6-digit confirmation code to{" "}
              <strong className="text-text font-semibold">{email}</strong>. Enter the
              code and choose your new password.
            </>
          )}
        </p>

        {/* Error Alert */}
        {error && (
          <div
            className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 backdrop-blur-md flex items-start gap-2"
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
          >
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <p className="text-sm text-red-600 dark:text-red-300">{error}</p>
          </div>
        )}

        {/* Resend Success Alert */}
        {resendSuccess && (
          <div
            className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md flex items-start gap-2"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-sm text-emerald-600 dark:text-emerald-300">
              A new verification code has been dispatched to your email.
            </p>
          </div>
        )}

        {/* Step 1: Request Code Form */}
        {step === "request" && (
          <form onSubmit={handleRequestCode} className="flex flex-col gap-4">
            <div>
              <label
                htmlFor="forgot-email-input"
                className="block text-xs font-semibold text-muted mb-2 uppercase tracking-wider"
              >
                Account Email
              </label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none transition-colors duration-200 group-focus-within:text-primary-neon" />
                <input
                  id="forgot-email-input"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={isSubmitting}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] dark:bg-white/[0.03] border border-black/10 dark:border-white/10 text-text placeholder-black/30 dark:placeholder-white/30 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/60 transition-all duration-200 disabled:opacity-50"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !email.trim()}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-primary-neon text-white font-medium text-sm shadow-[0_0_20px_rgba(153,0,17,0.4)] hover:shadow-[0_0_30px_rgba(230,0,26,0.6)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-[0_0_20px_rgba(153,0,17,0.4)] flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Sending code...</span>
                </>
              ) : (
                <span>Send Reset Code</span>
              )}
            </button>
          </form>
        )}

        {/* Step 2: Confirm Reset Form */}
        {step === "confirm" && (
          <form onSubmit={handleConfirmReset} className="flex flex-col gap-4">
            <div>
              <label
                htmlFor="forgot-code-input"
                className="block text-xs font-semibold text-muted mb-2 uppercase tracking-wider"
              >
                Verification Code
              </label>
              <input
                id="forgot-code-input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                disabled={isSubmitting}
                className="w-full py-3 px-4 text-center text-xl font-mono tracking-[0.3em] rounded-xl bg-white/[0.04] dark:bg-white/[0.03] border border-black/10 dark:border-white/10 text-text placeholder-black/20 dark:placeholder-white/20 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/60 transition-all duration-200 disabled:opacity-50"
              />
            </div>

            <div>
              <label
                htmlFor="forgot-password-input"
                className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wider"
              >
                New Password
              </label>
              <PasswordInput
                id="forgot-password-input"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="12+ characters with symbol"
                disabled={isSubmitting}
                required
                autoComplete="new-password"
              />
              <PasswordStrengthMeter password={newPassword} />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || code.length < 6 || newPassword.length < 12}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-primary-neon text-white font-medium text-sm shadow-[0_0_20px_rgba(153,0,17,0.4)] hover:shadow-[0_0_30px_rgba(230,0,26,0.6)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-[0_0_20px_rgba(153,0,17,0.4)] flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Updating password...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Reset Password</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep("request");
                }}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1 text-muted hover:text-text transition-colors duration-200 cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Change email</span>
              </button>

              <button
                type="button"
                onClick={handleResend}
                disabled={resendCooldown > 0 || isSubmitting}
                className={`font-semibold transition-colors duration-200 cursor-pointer ${
                  resendCooldown > 0
                    ? "text-muted cursor-not-allowed"
                    : "text-primary-neon hover:text-primary hover:underline"
                }`}
              >
                {resendCooldown > 0
                  ? `Resend code (${resendCooldown}s)`
                  : "Resend code"}
              </button>
            </div>
          </form>
        )}

        {/* Security Stamp */}
        <div className="mt-5 pt-4 border-t border-black/5 dark:border-white/[0.06] flex items-center justify-center gap-1.5 text-muted">
          <ShieldCheck className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
          <span className="text-[10px] font-medium">Encrypted Password Reset</span>
        </div>
      </div>
    </div>
  );
}
