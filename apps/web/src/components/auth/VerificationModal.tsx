import React, { useEffect, useState } from "react";
import { Banner } from "../common/Banner";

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
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(26, 24, 24, 0.45)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "16px",
      }}
    >
      <div
        className="card"
        style={{
          width: "100%",
          maxWidth: "400px",
          padding: "28px",
          backgroundColor: "var(--color-surface-card)",
          boxShadow: "var(--shadow-float)",
          borderRadius: "var(--radius-md)",
          border: "1px solid var(--color-border-subtle)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
          <h2
            id="verify-modal-title"
            className="font-display tracking-display"
            style={{ margin: 0, fontSize: "1.35rem", color: "var(--color-text-main)" }}
          >
            Confirm Email
          </h2>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              fontSize: "1.2rem",
              color: "var(--color-text-muted)",
              padding: "4px 8px",
            }}
          >
            &times;
          </button>
        </div>

        <p style={{ margin: "0 0 16px", fontSize: "0.88rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
          We sent a 6-digit confirmation code to{" "}
          <strong style={{ color: "var(--color-text-main)" }}>{email}</strong>. Enter it below to activate your account.
        </p>

        {error && <Banner message={error} variant="error" />}
        {resendSuccess && <Banner message="A new verification code has been dispatched to your email." variant="info" />}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "12px" }}>
          <div>
            <label
              htmlFor="verify-code-input"
              style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "6px", color: "var(--color-text-main)" }}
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
              placeholder="123456"
              style={{
                width: "100%",
                padding: "12px 14px",
                fontSize: "1.35rem",
                letterSpacing: "0.25em",
                textAlign: "center",
                fontFamily: "var(--font-mono)",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--color-border-subtle)",
                background: "var(--color-surface-card)",
                color: "var(--color-text-main)",
                boxSizing: "border-box",
              }}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting || code.length < 6}
            style={{ width: "100%", padding: "10px", fontSize: "0.95rem" }}
          >
            {isSubmitting ? "Verifying..." : "Verify & Continue"}
          </button>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.82rem" }}>
            <span style={{ color: "var(--color-text-muted)" }}>Didn't receive a code?</span>
            <button
              type="button"
              onClick={handleResend}
              disabled={resendCooldown > 0}
              style={{
                background: "transparent",
                border: "none",
                color: resendCooldown > 0 ? "var(--color-text-muted)" : "var(--color-accent-primary)",
                cursor: resendCooldown > 0 ? "not-allowed" : "pointer",
                fontWeight: 600,
                padding: "4px",
              }}
            >
              {resendCooldown > 0 ? `Resend code (${resendCooldown}s)` : "Resend code"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
