import React, { useEffect, useState } from "react";
import { X, ShieldCheck, KeyRound, RefreshCw, AlertCircle, CheckCircle, Info } from "lucide-react";

export interface VerificationModalProps {
  isOpen: boolean;
  email: string;
  onConfirm: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
  onClose: () => void;
}

export function VerificationModal({
  isOpen,
  email,
  onConfirm,
  onResend,
  onClose,
}: VerificationModalProps) {
  const [code, setCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(60);
  const [resendSuccess, setResendSuccess] = useState(false);

  // 60-second resend countdown
  useEffect(() => {
    if (!isOpen) {
      setCode("");
      setError(null);
      setResendCooldown(60);
      setResendSuccess(false);
      return;
    }

    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen, resendCooldown]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().length < 6) {
      setError("Please enter the full 6-digit verification code.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await onConfirm(code.trim());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Verification failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setError(null);
    setResendSuccess(false);
    try {
      await onResend();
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
      aria-labelledby="verify-modal-title"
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
              id="verify-modal-title"
              className="font-display tracking-display text-xl font-bold text-text"
            >
              Confirm Email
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

        <p className="text-sm text-muted leading-relaxed mb-5">
          We sent a 6-digit confirmation code to{" "}
          <strong className="text-text font-semibold">{email}</strong>. Enter it
          below to activate your account.
        </p>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 backdrop-blur-md flex items-start gap-2" role="alert" aria-live="assertive" aria-atomic="true">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <p className="text-sm text-red-600 dark:text-red-300">{error}</p>
          </div>
        )}

        {/* Resend Success */}
        {resendSuccess && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md flex items-start gap-2" role="status" aria-live="polite" aria-atomic="true">
            <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-sm text-emerald-600 dark:text-emerald-300">A new verification code has been dispatched to your email.</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="verify-code-input"
              className="block text-xs font-semibold text-muted mb-2 uppercase tracking-wider"
            >
              Verification Code
            </label>
            <input
              id="verify-code-input"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="000000"
              className="w-full py-3.5 px-4 text-center text-2xl font-mono tracking-[0.3em] rounded-xl bg-white/[0.04] dark:bg-white/[0.03] border border-black/10 dark:border-white/10 text-text placeholder-black/20 dark:placeholder-white/20 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/60 transition-all duration-200"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || code.length < 6}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-primary-neon text-white font-medium text-sm shadow-[0_0_20px_rgba(153,0,17,0.4)] hover:shadow-[0_0_30px_rgba(230,0,26,0.6)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-[0_0_20px_rgba(153,0,17,0.4)] flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                <span>Verify &amp; Continue</span>
              </>
            )}
          </button>

          <div className="flex items-center justify-between text-xs">
            <span className="text-muted">Didn't receive a code?</span>
            <button
              type="button"
              onClick={handleResend}
              disabled={resendCooldown > 0}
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

        {/* Security Stamp */}
        <div className="mt-5 pt-4 border-t border-black/5 dark:border-white/[0.06] flex items-center justify-center gap-1.5 text-muted">
          <ShieldCheck className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
          <span className="text-[10px] font-medium">Encrypted Account Verification</span>
        </div>
      </div>
    </div>
  );
}
