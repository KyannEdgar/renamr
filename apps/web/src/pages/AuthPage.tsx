import React, { useState } from "react";
import { Link, Redirect } from "wouter";
import { AuthCard } from "../components/auth/AuthCard";
import { PasswordInput } from "../components/auth/PasswordInput";
import { PasswordStrengthMeter } from "../components/auth/PasswordStrengthMeter";
import { VerificationModal } from "../components/auth/VerificationModal";
import { Header } from "../components/layout/Header";
import { Shell } from "../components/layout/Shell";
import { useAuth } from "../hooks/useAuth";

export function AuthPage() {
  const {
    session,
    isLoading,
    error: authContextError,
    login,
    loginWithPassword,
    registerWithPassword,
    confirmSignUpCode,
    resendConfirmation,
    clearError,
  } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Verification modal state
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [pendingPassword, setPendingPassword] = useState("");

  if (isLoading) {
    return (
      <Shell>
        <AuthCard
          title="Signing in..."
          subtitle="Completing PKCE token exchange with Cognito."
        />
      </Shell>
    );
  }

  if (session) {
    return <Redirect to="/dashboard" replace />;
  }

  const handleModeChange = (newMode: "signin" | "signup") => {
    setMode(newMode);
    setFormError(null);
    clearError();
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setFormError("Please enter your email address.");
      return;
    }
    if (!password) {
      setFormError("Please enter your password.");
      return;
    }

    setIsSubmitting(true);
    try {
      await loginWithPassword(trimmedEmail, password);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to sign in.";
      setFormError(msg);
      // If user is unconfirmed, prompt to verify code
      if (msg.includes("Account not verified") || msg.includes("UserNotConfirmedException")) {
        setPendingEmail(trimmedEmail);
        setPendingPassword(password);
        setShowVerifyModal(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setFormError("Please enter your email address.");
      return;
    }
    if (password.length < 8) {
      setFormError("Password must be at least 8 characters long.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await registerWithPassword(trimmedEmail, password);
      if (result.requiresConfirmation) {
        setPendingEmail(trimmedEmail);
        setPendingPassword(password);
        setShowVerifyModal(true);
      } else {
        // If auto-confirmed by UserPool, sign in immediately
        await loginWithPassword(trimmedEmail, password);
      }
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Failed to register account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmCode = async (code: string) => {
    await confirmSignUpCode(pendingEmail, code);
    setShowVerifyModal(false);
    // Auto sign in with saved password if available
    if (pendingPassword) {
      await loginWithPassword(pendingEmail, pendingPassword);
    } else {
      setMode("signin");
      setEmail(pendingEmail);
    }
  };

  const handleResendCode = async () => {
    await resendConfirmation(pendingEmail);
  };

  const error = formError || authContextError;

  return (
    <Shell>
      <Header />

      <AuthCard
        title={mode === "signin" ? "Sign in" : "Create Account"}
        subtitle={
          mode === "signin"
            ? "Upload JPEG or PNG images to auto-generate descriptive filenames via Amazon Rekognition."
            : "Sign up to start auto-renaming your camera and project assets with AWS Rekognition."
        }
        error={error}
      >
        {/* Tab Toggle Switcher */}
        <div
          role="tablist"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "4px",
            background: "var(--color-bg-base)",
            padding: "4px",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--color-border-subtle)",
            marginBottom: "16px",
          }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signin"}
            onClick={() => handleModeChange("signin")}
            style={{
              padding: "8px",
              fontSize: "0.85rem",
              fontWeight: 600,
              border: "none",
              borderRadius: "4px",
              background: mode === "signin" ? "var(--color-surface-card)" : "transparent",
              color: mode === "signin" ? "var(--color-text-main)" : "var(--color-text-muted)",
              boxShadow: mode === "signin" ? "0 1px 3px rgba(0,0,0,0.06)" : "none",
              cursor: "pointer",
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            onClick={() => handleModeChange("signup")}
            style={{
              padding: "8px",
              fontSize: "0.85rem",
              fontWeight: 600,
              border: "none",
              borderRadius: "4px",
              background: mode === "signup" ? "var(--color-surface-card)" : "transparent",
              color: mode === "signup" ? "var(--color-text-main)" : "var(--color-text-muted)",
              boxShadow: mode === "signup" ? "0 1px 3px rgba(0,0,0,0.06)" : "none",
              cursor: "pointer",
            }}
          >
            Create Account
          </button>
        </div>

        {/* Email / Password Form */}
        <form
          onSubmit={mode === "signin" ? handleSignIn : handleSignUp}
          style={{ display: "flex", flexDirection: "column", gap: "14px" }}
        >
          <div>
            <label
              htmlFor="auth-email-input"
              style={{
                display: "block",
                fontSize: "0.82rem",
                fontWeight: 600,
                marginBottom: "4px",
                color: "var(--color-text-main)",
              }}
            >
              Email address
            </label>
            <input
              id="auth-email-input"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              disabled={isSubmitting}
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--color-border-subtle)",
                background: "var(--color-surface-card)",
                color: "var(--color-text-main)",
                fontSize: "0.9rem",
                boxSizing: "border-box",
              }}
            />
          </div>

          <div>
            <label
              htmlFor="auth-password-input"
              style={{
                display: "block",
                fontSize: "0.82rem",
                fontWeight: 600,
                marginBottom: "4px",
                color: "var(--color-text-main)",
              }}
            >
              Password
            </label>
            <PasswordInput
              id="auth-password-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === "signup" ? "Create a strong password" : "Enter your password"}
              disabled={isSubmitting}
              required
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
            />
            {mode === "signup" && <PasswordStrengthMeter password={password} />}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
            style={{ width: "100%", padding: "10px", fontSize: "0.92rem", marginTop: "4px" }}
          >
            {isSubmitting
              ? "Please wait..."
              : mode === "signin"
                ? "Sign in with Email"
                : "Create Account"}
          </button>
        </form>

        {/* Divider */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            margin: "16px 0",
            color: "var(--color-text-muted)",
            fontSize: "0.78rem",
          }}
        >
          <div style={{ flex: 1, height: "1px", background: "var(--color-border-subtle)" }} />
          <span style={{ padding: "0 10px" }}>or continue with</span>
          <div style={{ flex: 1, height: "1px", background: "var(--color-border-subtle)" }} />
        </div>

        {/* Google OAuth Option */}
        <button
          type="button"
          className="btn"
          disabled={isSubmitting}
          onClick={() => void login("Google")}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          Continue with Google
        </button>

        <div style={{ textAlign: "center", marginTop: "16px" }}>
          <Link
            href="/"
            style={{
              fontSize: "0.85rem",
              color: "var(--color-text-muted)",
              textDecoration: "none",
            }}
          >
            &larr; Back to Home
          </Link>
        </div>
      </AuthCard>

      {/* Verification Code Modal */}
      <VerificationModal
        isOpen={showVerifyModal}
        email={pendingEmail}
        onConfirm={handleConfirmCode}
        onResend={handleResendCode}
        onClose={() => setShowVerifyModal(false)}
      />
    </Shell>
  );
}
