import React, { useEffect, useState } from "react";
import { Link, Redirect, useLocation, useSearch } from "wouter";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, FolderArchive, Mail, ShieldCheck, Sparkles, UploadCloud } from "lucide-react";
import { AuthCard } from "../components/auth/AuthCard";
import { PasswordInput } from "../components/auth/PasswordInput";
import { PasswordStrengthMeter } from "../components/auth/PasswordStrengthMeter";
import { VerificationModal } from "../components/auth/VerificationModal";
import { ForgotPasswordModal } from "../components/auth/ForgotPasswordModal";
import { ThemeToggle } from "../components/common/ThemeToggle";
import { Aurora } from "../components/ui/reactbits/Aurora";
import { Orb } from "../components/ui/reactbits/Orb";
import { useAuth } from "../hooks/useAuth";
import { useOptionalTheme } from "../hooks/useTheme";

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
  const theme = useOptionalTheme();
  const [, setLocation] = useLocation();
  const search = useSearch();
  const prefersReduced = useReducedMotion();

  const [mode, setMode] = useState<"signin" | "signup">(() => parseAuthMode(search));

  useEffect(() => {
    setMode(parseAuthMode(search));
  }, [search]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [pendingPassword, setPendingPassword] = useState("");
  const [showForgotModal, setShowForgotModal] = useState(false);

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
        // Fallback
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
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[#FCF6F5] dark:bg-[#08080a] text-text selection:bg-primary selection:text-white transition-colors duration-500">
      {/* Left Split Showcase Canvas (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-10 overflow-hidden bg-[#160709] text-white border-r border-white/10">
        <div className="pointer-events-none absolute inset-0 opacity-85" aria-hidden="true">
          <Aurora colorStops={["#990011", "#E6001A", "#240307"]} speed={0.6} height={0.7} />
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="font-display tracking-display text-2xl font-bold text-white">
            Renamr<span className="text-[#FF4D5E] font-black">.</span>
          </Link>
        </div>

        {/* Centerpiece 3D Orb & Promise */}
        <div className="relative z-10 my-auto flex flex-col items-start gap-6">
          <div className="w-44 h-44 -ml-4">
            <Orb colors={["#990011", "#E6001A", "#38040C"]} hoverIntensity={0.35} />
          </div>

          <h2 className="font-display tracking-display text-4xl font-bold leading-tight text-white">
            One drop turns a messy folder into a searchable archive.
          </h2>

          <div className="space-y-3 text-sm text-white/80">
            <div className="flex items-center gap-3">
              <UploadCloud className="w-4 h-4 text-[#FF6B79] shrink-0" />
              <span>Upload dozens or hundreds of JPG &amp; PNG files at once</span>
            </div>
            <div className="flex items-center gap-3">
              <Sparkles className="w-4 h-4 text-[#FF6B79] shrink-0" />
              <span>Descriptive, readable filenames generated automatically</span>
            </div>
            <div className="flex items-center gap-3">
              <FolderArchive className="w-4 h-4 text-[#FF6B79] shrink-0" />
              <span>Select everything &amp; export a clean ZIP archive in one click</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-white/65">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Private, encrypted personal photo library</span>
        </div>
      </aside>

      {/* Right Split Form Panel */}
      <div className="lg:col-span-7 relative flex flex-col min-h-screen justify-between">
        <div
          className="pointer-events-none absolute inset-0 opacity-30 dark:opacity-50 lg:hidden [mask-image:linear-gradient(to_bottom,black_30%,transparent_75%)]"
          aria-hidden="true"
        >
          <Aurora colorStops={["#990011", "#E6001A", "#FF6B79"]} lightMode={theme === "light"} />
        </div>

        {/* Top Bar */}
        <header className="relative z-20 w-full max-w-xl mx-auto px-5 pt-6 flex items-center justify-between">
          <Link
            href="/"
            className="lg:hidden brand font-display tracking-display text-xl font-bold text-text"
          >
            Renamr<span className="brand-dot text-primary-neon font-black">.</span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-muted hover:text-primary dark:hover:text-[#FF8592] lg:mr-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>

          <ThemeToggle />
        </header>

        {/* Centered Auth Card */}
        <main className="relative z-10 flex-1 flex items-center justify-center w-full px-4 py-8">
          <AuthCard
            title={mode === "signin" ? "Sign in" : "Create Account"}
            subtitle={
              mode === "signin"
                ? "Welcome back. Access your workspace to upload, rename, and export ZIP batches."
                : "Create your free workspace to turn messy photo files into organized folders."
            }
            error={error}
            success={successMessage}
          >
            {/* Spring Tab Switcher */}
            <div
              role="tablist"
              className="relative flex items-center p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 mb-6 select-none"
            >
              {(["signin", "signup"] as const).map((tabMode) => {
                const isSelected = mode === tabMode;
                return (
                  <button
                    key={tabMode}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleModeChange(tabMode)}
                    className={`relative z-10 flex-1 py-2 px-4 text-xs sm:text-sm font-semibold rounded-full transition-colors text-center ${
                      isSelected ? "text-text" : "text-muted hover:text-text"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : "auth-tab-pill"}
                        transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-full bg-white dark:bg-white/[0.14] shadow-sm -z-10"
                        aria-hidden="true"
                      />
                    )}
                    {tabMode === "signin" ? "Sign In" : "Create Account"}
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={mode === "signin" ? handleSignIn : handleSignUp}
              className="flex flex-col gap-4"
            >
              <div>
                <label
                  htmlFor="auth-email-input"
                  className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wider"
                >
                  Email address
                </label>
                <div className="relative group">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none group-focus-within:text-primary" />
                  <input
                    id="auth-email-input"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    disabled={isSubmitting}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/80 dark:bg-white/[0.03] border border-black/10 dark:border-white/10 text-text text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/60 transition-all disabled:opacity-50"
                  />
                </div>
              </div>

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
                      ? "12+ chars: A-Z, 0-9, !@#"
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
                      className="text-xs font-medium text-muted hover:text-primary transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}
                {mode === "signup" && <PasswordStrengthMeter password={password} />}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#990011] to-[#E6001A] text-white font-semibold text-sm shadow-[0_8px_22px_rgba(153,0,17,0.3)] hover:shadow-[0_12px_28px_rgba(230,0,26,0.45)] hover:scale-[1.01] active:scale-[0.98] transition-all disabled:opacity-60 mt-1"
              >
                {isSubmitting
                  ? "Please wait..."
                  : mode === "signin"
                    ? "Sign in with Email"
                    : "Create Account"}
              </button>
            </form>

            <div className="flex items-center my-5 gap-3">
              <div className="flex-1 h-px bg-black/10 dark:bg-white/10" />
              <span className="text-xs text-muted font-medium">or continue with</span>
              <div className="flex-1 h-px bg-black/10 dark:bg-white/10" />
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void login("Google")}
              className="w-full py-3 rounded-xl bg-white/85 dark:bg-white/[0.04] hover:bg-white dark:hover:bg-white/[0.08] border border-black/10 dark:border-white/10 text-text text-sm font-medium transition-all flex items-center justify-center gap-3 shadow-sm"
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

        <footer className="relative z-10 pb-5 flex lg:hidden items-center justify-center">
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/80 dark:bg-white/[0.04] border border-black/8 dark:border-white/10 text-[11px] text-muted">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Private, encrypted account protection</span>
          </div>
        </footer>
      </div>

      <VerificationModal
        isOpen={showVerifyModal}
        email={pendingEmail}
        onConfirm={handleConfirmCode}
        onResend={handleResendCode}
        onClose={() => setShowVerifyModal(false)}
      />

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
