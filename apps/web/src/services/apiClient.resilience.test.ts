import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { listImages } from "./apiClient";
import { saveSession } from "./auth";

describe("apiClient network normalization & silent 401 token retry", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    sessionStorage.clear();
  });

  it("normalizes browser TypeError network failures into an actionable message", async () => {
    globalThis.fetch = vi
      .fn()
      .mockRejectedValue(
        new TypeError("NetworkError when attempting to fetch resource.")
      ) as unknown as typeof fetch;

    await expect(listImages("valid-token")).rejects.toThrow(
      /unable to reach|network|connection|cors/i
    );
  });

  it("retries with refreshed session when stored token returns 401", async () => {
    const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const payload = btoa(
      JSON.stringify({
        sub: "user-123",
        email: "dev@example.com",
        exp: Math.floor(Date.now() / 1000) + 3600,
      })
    );
    const refreshedIdToken = `${header}.${payload}.fresh`;

    saveSession({
      idToken: "stale-token",
      refreshToken: "mock-refresh-token",
      email: "dev@example.com",
      expiresAt: Date.now() + 3600_000,
    });

    const seenAuthHeaders: string[] = [];
    globalThis.fetch = vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
      if (typeof url === "string" && url.includes("/oauth2/token")) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            id_token: refreshedIdToken,
            expires_in: 3600,
          }),
        };
      }
      if (typeof url === "string" && url.includes("/images")) {
        const authHeader = new Headers(init?.headers).get("Authorization") ?? "";
        seenAuthHeaders.push(authHeader);
        if (authHeader === "Bearer stale-token") {
          return { ok: false, status: 401, json: async () => ({}) };
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({ items: [] }),
        };
      }
      return { ok: true, status: 200, json: async () => ({}) };
    }) as unknown as typeof fetch;

    const result = await listImages("stale-token");
    expect(result).toEqual([]);
    expect(seenAuthHeaders).toEqual(["Bearer stale-token", `Bearer ${refreshedIdToken}`]);
  });
});
