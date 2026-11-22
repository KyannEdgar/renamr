import React, { useEffect, useState } from "react";
import { Link, Redirect, useLocation, useSearch } from "wouter";
import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";
import { AuthCard } from "../components/auth/AuthCard";
import { PasswordInput } from "../components/auth/PasswordInput";
import { PasswordStrengthMeter } from "../components/auth/PasswordStrengthMeter";
import { VerificationModal } from "../components/auth/VerificationModal";
import { ForgotPasswordModal } from "../components/auth/ForgotPasswordModal";
import { ThemeToggle } from "../components/common/ThemeToggle";
import { useAuth } from "../hooks/useAuth";

function parseAuthMode(searchString?: string): "signin" | "signup" {
  try {
    const raw =
      searchString !== undefined && searchString !== ""
        ? searchString
        : typeof window !== "undefined"
        ? window.location.search
        : "";
    const params = new URLSearchParams(raw);
    return params.get("mode") === "signup" ? "signup" : "signin";
  } catch {
    return "signin";
  }
}

export function AuthPage() {
  const {
    session,
    error: authContextError,
    login,
    loginWithPassword,
    registerWithPassword,
    confirmSignUpCode,
    resendConfirmation,
    forgotPassword,
    confirmForgotPassword,
    clearError,
  } = useAuth();
  const [, setLocation] = useLocation();
  const search = useSearch();

  const [mode, setMode] = useState<"signin" | "signup">(() => parseAuthMode(search));

  useEffect(() => {
    setMode(parseAuthMode(search));
  }, [search]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Verification modal state
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [pendingPassword, setPendingPassword] = useState("");

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Interactive mouse tracking for background depth
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({
    x: typeof window !== "undefined" ? window.innerWidth / 2 : 600,
    y: typeof window !== "undefined" ? window.innerHeight / 2 : 400,
  });

  useEffect(() => {
    let animationFrameId: number;
    const handlePointerMove = (e: PointerEvent) => {
      animationFrameId = requestAnimationFrame(() => {
        setMousePos({ x: e.clientX, y: e.clientY });
      });
    };
    window.addEventListener("pointermove", handlePointerMove);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  if (session) {
    return <Redirect to="/dashboard" replace />;
  }

  const handleModeChange = (newMode: "signin" | "signup") => {
    setMode(newMode);
    setFormError(null);
    setSuccessMessage(null);
    clearError();
    if (typeof window !== "undefined") {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("mode", newMode);
        window.history.replaceState(null, "", url.toString());
      } catch {
        // Fallback
      }
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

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
      setLocation("/dashboard");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to sign in.";
      setFormError(msg);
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
    setSuccessMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setFormError("Please enter your email address.");
      return;
    }
    if (password.length < 12) {
      setFormError("Password must be at least 12 characters long.");
      return;
    }
    if (!/[^a-zA-Z0-9]/.test(password)) {
      setFormError("Password must include at least one special symbol.");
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
        await loginWithPassword(trimmedEmail, password);
        setLocation("/dashboard");
      }
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Failed to register account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmCode = async (code: string) => {
    await confirmSignUpCode(pendingEmail, code);
    if (pendingPassword) {
      try {
        await loginWithPassword(pendingEmail, pendingPassword);
        setShowVerifyModal(false);
        setLocation("/dashboard");
        return;
      } catch {
        // Auto-login fallback if session initiation is delayed
      }
    }
    setShowVerifyModal(false);
    setMode("signin");
    setEmail(pendingEmail);
    setPassword("");
    setSuccessMessage("Account confirmed successfully! Please sign in with your password.");
  };

  const handleResendCode = async () => {
    await resendConfirmation(pendingEmail);
  };

  const handleForgotSuccess = (resetEmail: string) => {
    setShowForgotModal(false);
    setMode("signin");
    setEmail(resetEmail);
    setPassword("");
    setFormError(null);
    setSuccessMessage("Password reset successfully! Please sign in with your new password.");
  };

  const error = formError || authContextError;

  return (
    <div className="min-h-screen w-full relative flex flex-col items-center justify-between overflow-hidden bg-porcelain dark:bg-[#08080a] text-text selection:bg-primary selection:text-white transition-colors duration-500">
      {/* Interactive Cursor Spotlight */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-300 opacity-50 dark:opacity-80"
        style={{
          background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, rgba(153, 0, 17, 0.10), transparent 75%)`,
        }}
        aria-hidden="true"
      />

      {/* Ambient Liquid Atmosphere Orbs */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-[15%] right-[10%] w-[380px] h-[380px] rounded-full bg-gradient-to-tr from-primary/20 via-primary-neon/10 to-transparent blur-[100px] animate-liquid-drift opacity-50" />
        <div className="absolute top-[55%] left-[5%] w-[320px] h-[320px] rounded-full bg-gradient-to-bl from-amber-500/10 via-primary/10 to-transparent blur-[110px] animate-liquid-drift-slow opacity-40" />
        <div className="absolute bottom-[5%] right-[25%] w-[300px] h-[300px] rounded-full bg-gradient-to-tr from-primary/15 via-purple-900/10 to-transparent blur-[100px] animate-liquid-drift opacity-35" />
      </div>

      {/* ===== Floating Top Nav Bar ===== */}
      <header className="relative z-20 w-full max-w-lg mx-auto px-4 pt-5 flex items-center justify-between">
        <Link
          href="/"
          className="font-display tracking-display text-xl font-bold text-text hover:opacity-90 transition-opacity select-none flex items-center"
        >
          Renamr<span className="text-primary-neon font-black">.</span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-muted hover:text-text transition-colors duration-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      {/* ===== Centered Auth Card ===== */}
      <main className="relative z-10 flex-1 flex items-center justify-center w-full px-4 py-8">
        <AuthCard
          title={mode === "signin" ? "Sign in" : "Create Account"}
          subtitle={
            mode === "signin"
              ? "Upload JPEG or PNG images to auto-generate descriptive filenames via Amazon Rekognition."
              : "Sign up to start auto-renaming your camera and project assets with AWS Rekognition."
          }
          error={error}
          success={successMessage}
        >
          {/* Pill Tab Switcher */}
          <div
            role="tablist"
            className="relative flex items-center p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 mb-6 backdrop-blur-md select-none"
          >
            {/* Sliding Glass Pill Highlight */}
            <div
              className={`absolute top-1 bottom-1 rounded-full transition-all duration-300 ease-out pointer-events-none bg-white dark:bg-white/[0.12] shadow-[0_2px_8px_rgba(0,0,0,0.12)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.35)] ${
                mode === "signin"
                  ? "left-1 w-[calc(50%-4px)]"
                  : "left-[calc(50%+2px)] w-[calc(50%-4px)]"
              }`}
              aria-hidden="true"
            />

            <button
              type="button"
              role="tab"
              aria-selected={mode === "signin"}
              onClick={() => handleModeChange("signin")}
              className={`relative z-10 flex-1 py-2 px-4 text-xs sm:text-sm font-semibold rounded-full transition-colors duration-200 cursor-pointer text-center justify-center border-none outline-none ${
                mode === "signin" ? "text-text" : "text-muted hover:text-text"
              }`}
              style={{ border: "none", background: "transparent" }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              onClick={() => handleModeChange("signup")}
              className={`relative z-10 flex-1 py-2 px-4 text-xs sm:text-sm font-semibold rounded-full transition-colors duration-200 cursor-pointer text-center justify-center border-none outline-none ${
                mode === "signup" ? "text-text" : "text-muted hover:text-text"
              }`}
              style={{ border: "none", background: "transparent" }}
            >
              Create Account
            </button>
          </div>

          {/* Email / Password Form */}
          <form
            onSubmit={mode === "signin" ? handleSignIn : handleSignUp}
            className="flex flex-col gap-4"
          >
            {/* Email Input */}
            <div>
              <label
                htmlFor="auth-email-input"
                className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wider"
              >
                Email address
              </label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none transition-colors duration-200 group-focus-within:text-primary-neon" />
                <input
                  id="auth-email-input"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={isSubmitting}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] dark:bg-white/[0.03] border border-black/10 dark:border-white/10 text-text placeholder-black/30 dark:placeholder-white/30 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/60 transition-all duration-200 disabled:opacity-50"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label
                htmlFor="auth-password-input"
                className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wider"
              >
                Password
              </label>
              <PasswordInput
                id="auth-password-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  mode === "signup"
                    ? "Create a strong password (12+ characters & symbol)"
                    : "Enter your password"
                }
                disabled={isSubmitting}
                required
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
              />
              {mode === "signin" && (
                <div className="flex justify-end mt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setFormError(null);
                      setSuccessMessage(null);
                      setShowForgotModal(true);
                    }}
                    className="text-xs font-medium text-muted hover:text-text dark:hover:text-white transition-colors duration-200 cursor-pointer p-0 bg-transparent border-none outline-none shadow-none"
                    style={{ background: "transparent", border: "none", boxShadow: "none" }}
                  >
                    Forgot password?
                  </button>
                </div>
              )}
              {mode === "signup" && <PasswordStrengthMeter password={password} />}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-primary-neon text-white font-medium text-sm shadow-[0_0_20px_rgba(153,0,17,0.4)] hover:shadow-[0_0_30px_rgba(230,0,26,0.6)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-[0_0_20px_rgba(153,0,17,0.4)] mt-1 cursor-pointer"
            >
              {isSubmitting
                ? "Please wait..."
                : mode === "signin"
                  ? "Sign in with Email"
                  : "Create Account"}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center my-5 gap-3">
            <div className="flex-1 h-px bg-black/10 dark:bg-white/10" />
            <span className="text-xs text-muted font-medium">or continue with</span>
            <div className="flex-1 h-px bg-black/10 dark:bg-white/10" />
          </div>

          {/* Google OAuth */}
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => void login("Google")}
            className="w-full py-3 rounded-xl bg-white/60 dark:bg-white/[0.04] hover:bg-white/80 dark:hover:bg-white/[0.08] border border-black/10 dark:border-white/10 text-text text-sm font-medium transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50"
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
            <span>Continue with Google</span>
          </button>
        </AuthCard>
      </main>

      {/* ===== Bottom Security Badge ===== */}
      <footer className="relative z-10 pb-5 flex items-center justify-center gap-2">
        <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/50 dark:bg-white/[0.03] border border-black/5 dark:border-white/[0.06] backdrop-blur-xl">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-[10px] sm:text-[11px] text-muted font-medium">
            Protected by AWS Cognito User Pools &amp; PKCE Encryption
          </span>
        </div>
      </footer>

      {/* Verification Code Modal */}
      <VerificationModal
        isOpen={showVerifyModal}
        email={pendingEmail}
        onConfirm={handleConfirmCode}
        onResend={handleResendCode}
        onClose={() => setShowVerifyModal(false)}
      />

      {/* Forgot Password Modal */}
      <ForgotPasswordModal
        isOpen={showForgotModal}
        initialEmail={email}
        onRequestCode={forgotPassword}
        onConfirmReset={confirmForgotPassword}
        onClose={() => setShowForgotModal(false)}
        onSuccess={handleForgotSuccess}
      />
    </div>
  );
}
