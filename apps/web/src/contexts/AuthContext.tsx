import React, { createContext, useCallback, useEffect, useState } from "react";
import type { AuthContextValue, AuthSession, SignUpResult } from "../types";
import {
  clearSession as clearStorageSession,
  completeLoginFromCallback,
  getStoredSession,
  logout as authLogout,
  refreshSession as authRefreshSession,
  startLogin,
} from "../services/auth";
import {
  confirmForgotPassword as cognitoConfirmForgotPassword,
  confirmUserSignUp,
  forgotPassword as cognitoForgotPassword,
  registerWithEmailPassword,
  resendSignUpCode,
  signInWithEmailPassword,
} from "../services/cognitoAuth";

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => getStoredSession());
  const [isLoading, setIsLoading] = useState<boolean>(
    typeof window !== "undefined" && window.location.pathname === "/callback"
  );
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const logout = useCallback(() => {
    clearStorageSession();
    setSession(null);
    authLogout();
  }, []);

  const refreshSession = useCallback(async (): Promise<AuthSession | null> => {
    const renewed = await authRefreshSession();
    if (renewed) {
      setSession(renewed);
    } else {
      setSession(null);
    }
    return renewed;
  }, []);

  const login = useCallback(async (provider?: "Google"): Promise<void> => {
    setError(null);
    await startLogin(provider);
  }, []);

  const loginWithPassword = useCallback(
    async (email: string, password: string): Promise<void> => {
      setError(null);
      setIsLoading(true);
      try {
        const newSession = await signInWithEmailPassword(email, password);
        setSession(newSession);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to sign in";
        setError(msg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const registerWithPassword = useCallback(
    async (email: string, password: string): Promise<SignUpResult> => {
      setError(null);
      setIsLoading(true);
      try {
        return await registerWithEmailPassword(email, password);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to create account";
        setError(msg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const confirmSignUpCode = useCallback(
    async (email: string, code: string): Promise<void> => {
      setError(null);
      setIsLoading(true);
      try {
        await confirmUserSignUp(email, code);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to verify code";
        setError(msg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const resendConfirmation = useCallback(async (email: string): Promise<string> => {
    setError(null);
    try {
      return await resendSignUpCode(email);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to resend code";
      setError(msg);
      throw err;
    }
  }, []);

  const forgotPassword = useCallback(async (email: string): Promise<string> => {
    setError(null);
    try {
      return await cognitoForgotPassword(email);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to request password reset";
      setError(msg);
      throw err;
    }
  }, []);

  const confirmForgotPassword = useCallback(
    async (email: string, code: string, newPassword: string): Promise<void> => {
      setError(null);
      try {
        await cognitoConfirmForgotPassword(email, code, newPassword);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to reset password";
        setError(msg);
        throw err;
      }
    },
    []
  );

  // Handle PKCE callback exchange
  useEffect(() => {
    if (typeof window === "undefined" || window.location.pathname !== "/callback") {
      return;
    }

    setIsLoading(true);
    completeLoginFromCallback()
      .then((newSession) => {
        if (newSession) {
          setSession(newSession);
        }
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Authentication failed");
        if (typeof window !== "undefined") {
          window.history.replaceState({}, document.title, "/auth");
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  // Proactive background refresh timer (Tier 1: 5 minutes before expiry)
  useEffect(() => {
    if (!session?.refreshToken || !session.expiresAt) return;

    const REFRESH_LEAD_TIME_MS = 5 * 60 * 1000; // 5 minutes
    const delay = session.expiresAt - Date.now() - REFRESH_LEAD_TIME_MS;

    if (delay <= 0) {
      void refreshSession();
      return;
    }

    const timer = window.setTimeout(() => {
      void refreshSession();
    }, delay);

    return () => window.clearTimeout(timer);
  }, [session, refreshSession]);

  return (
    <AuthContext.Provider
      value={{
        session,
        isLoading,
        error,
        login,
        loginWithPassword,
        registerWithPassword,
        confirmSignUpCode,
        resendConfirmation,
        forgotPassword,
        confirmForgotPassword,
        logout,
        refreshSession,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
