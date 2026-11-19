import { describe, expect, it } from "vitest";
import {
  isValidHttpsUrl,
  sanitizeDownloadFilename,
  sanitizeUrl,
} from "./sanitize";

describe("sanitize utilities", () => {
  describe("sanitizeUrl", () => {
    it("permits valid HTTPS URLs", () => {
      const s3Url =
        "https://input-bucket.s3.us-east-1.amazonaws.com/user/image.jpg?X-Amz-Algorithm=AWS4-HMAC-SHA256";
      expect(sanitizeUrl(s3Url)).toBe(s3Url);

      const customPortUrl = "https://example.com:8443/test.png?param=1#anchor";
      expect(sanitizeUrl(customPortUrl)).toBe(customPortUrl);
    });

    it("rejects dangerous protocol vectors (XSS)", () => {
      expect(sanitizeUrl("javascript:alert(document.cookie)")).toBeUndefined();
      expect(
        sanitizeUrl(
          "javascript:/*--></title></style></textarea>*/<svg/onload=alert(1)>"
        )
      ).toBeUndefined();
      expect(sanitizeUrl("JAVASCRIPT:alert(1)")).toBeUndefined();
      expect(sanitizeUrl("javascript :alert(1)")).toBeUndefined();
      expect(sanitizeUrl("\x00javascript:alert(1)")).toBeUndefined();
      expect(sanitizeUrl("data:text/html,<script>alert(1)</script>")).toBeUndefined();
      expect(
        sanitizeUrl("data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+")
      ).toBeUndefined();
      expect(sanitizeUrl("vbscript:msgbox(1)")).toBeUndefined();
      expect(sanitizeUrl("file:///C:/Windows/System32/calc.exe")).toBeUndefined();
      expect(sanitizeUrl("//evil.com/phishing.jpg")).toBeUndefined();
    });

    it("enforces HTTPS strictly by default, allowing HTTP only when explicitly opted in", () => {
      const httpUrl = "http://example.com/image.jpg";
      // Default strict mode rejects HTTP
      expect(sanitizeUrl(httpUrl)).toBeUndefined();

      // With explicit allowHttp option, permits HTTP
      expect(sanitizeUrl(httpUrl, { allowHttp: true })).toBe(httpUrl);
    });

    it("handles edge cases and invalid inputs gracefully", () => {
      expect(sanitizeUrl(null)).toBeUndefined();
      expect(sanitizeUrl(undefined)).toBeUndefined();
      expect(sanitizeUrl("")).toBeUndefined();
      expect(sanitizeUrl("   ")).toBeUndefined();
      expect(sanitizeUrl("random-string")).toBeUndefined();
      expect(sanitizeUrl(12345 as unknown as string)).toBeUndefined();
      expect(sanitizeUrl({} as unknown as string)).toBeUndefined();
    });
  });

  describe("isValidHttpsUrl", () => {
    it("returns true for valid https URLs and false for others", () => {
      expect(isValidHttpsUrl("https://example.com/photo.jpg")).toBe(true);
      expect(isValidHttpsUrl("http://example.com/photo.jpg")).toBe(false);
      expect(isValidHttpsUrl("javascript:alert(1)")).toBe(false);
      expect(isValidHttpsUrl("")).toBe(false);
      expect(isValidHttpsUrl(null)).toBe(false);
    });
  });

  describe("sanitizeDownloadFilename", () => {
    it("strips path separators, quotes, and dangerous characters", () => {
      expect(sanitizeDownloadFilename("../../etc/passwd")).toBe("------etc-passwd");
      expect(sanitizeDownloadFilename('my"file<name>:test?.jpg')).toBe("my-file-name--test-.jpg");
    });

    it("returns fallback for empty or non-string inputs", () => {
      expect(sanitizeDownloadFilename("")).toBe("downloaded-image");
      expect(sanitizeDownloadFilename(null, "fallback.jpg")).toBe("fallback.jpg");
      expect(sanitizeDownloadFilename("   ")).toBe("downloaded-image");
    });
  });
});
