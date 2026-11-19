import { describe, expect, it } from "vitest";
import { base64UrlEncode, generateRandomString, sha256Base64Url } from "./crypto";

describe("crypto utilities", () => {
  describe("base64UrlEncode", () => {
    it("returns empty string for empty Uint8Array", () => {
      expect(base64UrlEncode(new Uint8Array([]))).toBe("");
    });

    it("correctly converts base64 + and / characters to - and _", () => {
      // 0xfb, 0xff, 0xfe in base64 is "+//+" -> URL-safe base64 is "-__-"
      const input = new Uint8Array([251, 255, 254]);
      expect(base64UrlEncode(input)).toBe("-__-");
    });

    it("strips trailing equals padding", () => {
      const oneByte = new Uint8Array([65]); // 'A'
      const twoBytes = new Uint8Array([65, 66]); // 'AB'

      const encodedOne = base64UrlEncode(oneByte);
      const encodedTwo = base64UrlEncode(twoBytes);

      expect(encodedOne).not.toContain("=");
      expect(encodedTwo).not.toContain("=");
      expect(encodedOne).toMatch(/^[A-Za-z0-9_-]+$/);
      expect(encodedTwo).toMatch(/^[A-Za-z0-9_-]+$/);
    });
  });

  describe("generateRandomString", () => {
    it("generates exact 64-character verifier for 48 bytes (RFC 7636 PKCE)", () => {
      const verifier = generateRandomString(48);
      expect(verifier).toHaveLength(64);
      expect(verifier).toMatch(/^[A-Za-z0-9_-]{64}$/);
    });

    it("generates exact 32-character state for 24 bytes (OAuth 2.0 state)", () => {
      const state = generateRandomString(24);
      expect(state).toHaveLength(32);
      expect(state).toMatch(/^[A-Za-z0-9_-]{32}$/);
    });

    it("produces high-entropy distinct values across invocations", () => {
      const val1 = generateRandomString(32);
      const val2 = generateRandomString(32);
      expect(val1).not.toBe(val2);
    });

    it("returns empty string when length is 0", () => {
      expect(generateRandomString(0)).toBe("");
    });
  });

  describe("sha256Base64Url", () => {
    it("matches RFC 7636 Appendix B authoritative test vector", async () => {
      const verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
      const expectedChallenge = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";

      await expect(sha256Base64Url(verifier)).resolves.toBe(expectedChallenge);
    });

    it("computes exact SHA-256 base64url digest of empty string", async () => {
      // Standard empty SHA-256 is e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
      // Base64URL: 47DEQpj8HBSa-_TImW-5JCeuQeRkm5NMpJWZG3hSuFU
      await expect(sha256Base64Url("")).resolves.toBe(
        "47DEQpj8HBSa-_TImW-5JCeuQeRkm5NMpJWZG3hSuFU"
      );
    });
  });
});
