/**
 * URL and filename sanitization utilities for apps/web.
 * Hardens preview and download links against XSS, protocol injection, and path traversal.
 */

export interface SanitizeUrlOptions {
  /**
   * Whether to allow http: in general (e.g. for explicit dev/test options).
   * Defaults to false.
   */
  allowHttp?: boolean;
  /**
   * Whether to allow http: on localhost and 127.0.0.1 for local development and testing.
   * Defaults to false in strict mode.
   */
  allowHttpLocalhost?: boolean;
  /**
   * Whether to permit blob: URLs (used for client-side file previews before upload).
   * Defaults to false.
   */
  allowBlob?: boolean;
}

/**
 * Validates and sanitizes preview and download URLs.
 * Strictly verifies the protocol scheme and eliminates malicious vectors (javascript:, data:, vbscript:).
 *
 * @param url The candidate URL string to sanitize.
 * @param options Configuration options for allowed schemes.
 * @returns The sanitized absolute URL string, or undefined if the URL is invalid or unsafe.
 */
export function sanitizeUrl(
  url: unknown,
  options: SanitizeUrlOptions = {}
): string | undefined {
  if (typeof url !== "string" || !url.trim()) {
    return undefined;
  }

  const trimmed = url.trim();

  // Guard against ASCII / ISO-8859 control characters (0x00-0x1F, 0x7F-0x9F)
  if (/[\x00-\x1F\x7F-\x9F]/.test(trimmed)) {
    return undefined;
  }

  // Reject protocol-relative URLs (e.g. "//attacker.com/evil.png")
  if (trimmed.startsWith("//")) {
    return undefined;
  }

  try {
    const parsed = new URL(trimmed);

    // 1. Production standard: HTTPS
    if (parsed.protocol === "https:") {
      return parsed.href;
    }

    // 2. Explicit HTTP allow flag
    if (options.allowHttp && parsed.protocol === "http:") {
      return parsed.href;
    }

    // 3. Local development HTTP on localhost or 127.0.0.1
    if (
      options.allowHttpLocalhost &&
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    ) {
      return parsed.href;
    }

    // 4. Optional: Blob URLs for local file preview
    if (options.allowBlob && parsed.protocol === "blob:") {
      return parsed.href;
    }

    // Reject all other schemes (javascript:, data:, vbscript:, file:, ftp:, etc.)
    return undefined;
  } catch {
    return undefined;
  }
}

/**
 * Boolean helper to quickly assert if a URL is a valid, secure HTTPS URL.
 */
export function isValidHttpsUrl(url: unknown): boolean {
  return sanitizeUrl(url) !== undefined;
}

/**
 * Sanitizes a filename for use in the HTML5 `download` attribute,
 * stripping path separators, control characters, and dangerous symbols.
 */
export function sanitizeDownloadFilename(
  filename: string | null | undefined,
  fallback = "downloaded-image"
): string {
  if (!filename || typeof filename !== "string") {
    return fallback;
  }

  // Strip path traversal sequences (..), slashes, backslashes, quotes, and control chars
  const cleaned = filename
    .replace(/\.\./g, "--")
    .replace(/[/\\?%*:|"<>]/g, "-")
    .replace(/[\x00-\x1F\x7F]/g, "")
    .trim();

  // Truncate to maximum 255 characters (standard OS filename limit)
  const truncated = cleaned.slice(0, 255);

  return truncated.length > 0 ? truncated : fallback;
}
