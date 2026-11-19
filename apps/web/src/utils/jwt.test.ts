import { describe, expect, it } from "vitest";
import { decodeJwtPayload, isTokenExpired } from "./jwt";

function createMockJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" })).replace(/=/g, "");
  const jsonStr = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(jsonStr);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  const payloadB64 = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${header}.${payloadB64}.mocksignature`;
}

describe("jwt utilities", () => {
  describe("decodeJwtPayload", () => {
    it("decodes standard ASCII JWT payload", () => {
      const token = createMockJwt({
        sub: "user-123",
        email: "user@example.com",
        exp: 1700000000,
      });

      const payload = decodeJwtPayload<{ sub: string; email: string; exp: number }>(token);
      expect(payload).toEqual({
        sub: "user-123",
        email: "user@example.com",
        exp: 1700000000,
      });
    });

    it("decodes multibyte UTF-8 characters and emojis without corruption", () => {
      const token = createMockJwt({
        sub: "user-456",
        name: "René Müller",
        family_name: "José García",
        locale: "日本語",
        greeting: "👋 World",
      });

      const payload = decodeJwtPayload<{
        sub: string;
        name: string;
        family_name: string;
        locale: string;
        greeting: string;
      }>(token);

      expect(payload).not.toBeNull();
      expect(payload?.name).toBe("René Müller");
      expect(payload?.family_name).toBe("José García");
      expect(payload?.locale).toBe("日本語");
      expect(payload?.greeting).toBe("👋 World");
    });

    it("returns null for malformed or invalid tokens without throwing", () => {
      expect(decodeJwtPayload("")).toBeNull();
      expect(decodeJwtPayload("not-a-token")).toBeNull();
      expect(decodeJwtPayload("header.payload")).toBeNull();
      expect(decodeJwtPayload("a.b.c.d")).toBeNull();
      expect(decodeJwtPayload(null)).toBeNull();
      expect(decodeJwtPayload(undefined)).toBeNull();
      // Corrupt base64
      expect(decodeJwtPayload("header.!!invalid_base64!!.sig")).toBeNull();
      // Valid base64 but not JSON: "hello world" in base64 is aGVsbG8gd29ybGQ=
      expect(decodeJwtPayload("header.aGVsbG8gd29ybGQ.sig")).toBeNull();
    });
  });

  describe("isTokenExpired", () => {
    it("returns true for expired token (timestamp in the past)", () => {
      const pastExp = Math.floor(Date.now() / 1000) - 60;
      const token = createMockJwt({ exp: pastExp });
      expect(isTokenExpired(token)).toBe(true);
    });

    it("returns true for token nearing expiry when clock skew is applied", () => {
      // Expires in 15 seconds; with 30s skew, it should be treated as expired
      const nearExp = Math.floor(Date.now() / 1000) + 15;
      const token = createMockJwt({ exp: nearExp });
      expect(isTokenExpired(token, 30)).toBe(true);
    });

    it("returns false for active token with remaining validity", () => {
      const futureExp = Math.floor(Date.now() / 1000) + 3600;
      const token = createMockJwt({ exp: futureExp });
      expect(isTokenExpired(token, 30)).toBe(false);
    });

    it("returns true when exp claim is missing or invalid (fail closed)", () => {
      const tokenNoExp = createMockJwt({ sub: "user-123" });
      expect(isTokenExpired(tokenNoExp)).toBe(true);

      const tokenStringExp = createMockJwt({ exp: "not-a-number" });
      expect(isTokenExpired(tokenStringExp)).toBe(true);

      expect(isTokenExpired("invalid-jwt")).toBe(true);
    });
  });
});
