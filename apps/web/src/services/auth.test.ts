import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  OAUTH_STATE_KEY,
  PKCE_VERIFIER_KEY,
  SESSION_KEY,
  clearSession,
  completeLoginFromCallback,
  getStoredSession,
  getValidIdToken,
  logout,
  refreshSession,
  saveSession,
  startLogin,
} from "./auth";
import type { AuthSession } from "../types";

function createMockJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" })).replace(/=/g, "");
  const payloadB64 = btoa(JSON.stringify(payload)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${header}.${payloadB64}.sig`;
}

describe("auth service", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  describe("session storage", () => {
    it("stores, retrieves, and clears authentication session", () => {
      const session: AuthSession = {
        idToken: "token-1",
        refreshToken: "refresh-1",
        expiresAt: Date.now() + 10000,
        email: "user@example.com",
      };

      expect(getStoredSession()).toBeNull();
      saveSession(session);
      expect(getStoredSession()).toEqual(session);
      clearSession();
      expect(getStoredSession()).toBeNull();
    });
  });

  describe("startLogin", () => {
    it("stores PKCE verifier and state, and navigates to Cognito authorize endpoint", async () => {
      const assignSpy = vi.spyOn(window.location, "assign");

      await startLogin("Google");

      expect(sessionStorage.getItem(PKCE_VERIFIER_KEY)).toBeTruthy();
      expect(sessionStorage.getItem(OAUTH_STATE_KEY)).toBeTruthy();
      expect(assignSpy).toHaveBeenCalled();
      const url = assignSpy.mock.calls[0]![0];
      expect(url).toContain("response_type=code");
      expect(url).toContain("identity_provider=Google");
      expect(url).toContain("code_challenge_method=S256");

      assignSpy.mockRestore();
    });
  });

  describe("refreshSession", () => {
    it("returns null if no session or refresh token exists", async () => {
      expect(await refreshSession()).toBeNull();

      saveSession({
        idToken: "token-no-refresh",
        expiresAt: Date.now() + 10000,
        email: "test@example.com",
      });
      expect(await refreshSession()).toBeNull();
    });

    it("successfully refreshes session via Cognito POST /oauth2/token", async () => {
      const newIdToken = createMockJwt({
        sub: "user-123",
        email: "renewed@example.com",
        exp: Math.floor(Date.now() / 1000) + 3600,
      });

      saveSession({
        idToken: "old-token",
        refreshToken: "valid-refresh-token",
        expiresAt: Date.now() - 1000,
        email: "old@example.com",
      });

      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          id_token: newIdToken,
          expires_in: 3600,
        }),
      });

      const renewed = await refreshSession();
      expect(renewed).not.toBeNull();
      expect(renewed?.idToken).toBe(newIdToken);
      expect(renewed?.email).toBe("renewed@example.com");
      expect(getStoredSession()?.idToken).toBe(newIdToken);
    });

    it("clears session and returns null if refresh token is rejected (HTTP 400)", async () => {
      saveSession({
        idToken: "old-token",
        refreshToken: "revoked-refresh-token",
        expiresAt: Date.now() - 1000,
        email: "user@example.com",
      });

      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
      });

      const result = await refreshSession();
      expect(result).toBeNull();
      expect(getStoredSession()).toBeNull();
    });
  });

  describe("getValidIdToken", () => {
    it("throws UNAUTHORIZED if no session exists", async () => {
      await expect(getValidIdToken()).rejects.toThrow("UNAUTHORIZED");
    });

    it("returns active token without refresh if plenty of time remains", async () => {
      saveSession({
        idToken: "active-token",
        expiresAt: Date.now() + 3600_000,
        email: "user@example.com",
      });

      const token = await getValidIdToken();
      expect(token).toBe("active-token");
    });
  });

  describe("completeLoginFromCallback", () => {
    it("throws when error parameter is present in URL", async () => {
      Object.defineProperty(window, "location", {
        writable: true,
        value: {
          ...window.location,
          pathname: "/callback",
          search: "?error=access_denied&error_description=User+cancelled",
        },
      });

      await expect(completeLoginFromCallback()).rejects.toThrow("User cancelled");
    });

    it("returns null if no code is present in URL", async () => {
      Object.defineProperty(window, "location", {
        writable: true,
        value: {
          ...window.location,
          pathname: "/callback",
          search: "",
        },
      });

      expect(await completeLoginFromCallback()).toBeNull();
    });

    it("throws if state does not match stored state", async () => {
      sessionStorage.setItem(OAUTH_STATE_KEY, "expected-state");
      sessionStorage.setItem(PKCE_VERIFIER_KEY, "verifier-123");

      Object.defineProperty(window, "location", {
        writable: true,
        value: {
          ...window.location,
          pathname: "/callback",
          search: "?code=auth-code-123&state=wrong-state",
        },
      });

      await expect(completeLoginFromCallback()).rejects.toThrow(
        "Invalid OAuth state or missing PKCE verifier"
      );
    });

    it("completes code exchange successfully", async () => {
      sessionStorage.setItem(OAUTH_STATE_KEY, "matching-state");
      sessionStorage.setItem(PKCE_VERIFIER_KEY, "verifier-123");

      Object.defineProperty(window, "location", {
        writable: true,
        value: {
          ...window.location,
          pathname: "/callback",
          search: "?code=auth-code-success&state=matching-state",
        },
      });

      const idToken = createMockJwt({
        sub: "user-123",
        email: "callback@example.com",
        exp: Math.floor(Date.now() / 1000) + 3600,
      });

      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          id_token: idToken,
          refresh_token: "refresh-token-xyz",
          expires_in: 3600,
        }),
      });

      const replaceStateSpy = vi.spyOn(window.history, "replaceState");

      const session = await completeLoginFromCallback();
      expect(session).not.toBeNull();
      expect(session?.email).toBe("callback@example.com");
      expect(getStoredSession()?.email).toBe("callback@example.com");
      expect(replaceStateSpy).toHaveBeenCalledWith({}, document.title, "/dashboard");
      replaceStateSpy.mockRestore();
    });
  });

  describe("logout", () => {
    it("clears session and redirects to Cognito logout endpoint", () => {
      saveSession({
        idToken: "token-1",
        expiresAt: Date.now() + 10000,
        email: "user@example.com",
      });

      const assignSpy = vi.spyOn(window.location, "assign");
      logout();

      expect(getStoredSession()).toBeNull();
      expect(assignSpy).toHaveBeenCalled();
      expect(assignSpy.mock.calls[0]![0]).toContain("/logout");
      assignSpy.mockRestore();
    });
  });
});
