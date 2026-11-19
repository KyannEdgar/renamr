import React, { createContext, useCallback, useEffect, useState } from "react";
import type { AuthContextValue, AuthSession } from "../types";
import {
  clearSession as clearStorageSession,
  completeLoginFromCallback,
  getStoredSession,
  logout as authLogout,
  refreshSession as authRefreshSession,
  startLogin,
} from "../services/auth";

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
          window.history.replaceState({}, document.title, "/");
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
        logout,
        refreshSession,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
