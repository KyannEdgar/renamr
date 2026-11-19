/**
 * Unicode-safe JWT decoder and validation utilities.
 * Handles multibyte UTF-8 characters and emojis via TextDecoder, avoiding atob() Latin1 truncation.
 */

export interface JwtPayload {
  sub?: string;
  email?: string;
  "cognito:username"?: string;
  exp?: number;
  iat?: number;
  iss?: string;
  aud?: string;
  token_use?: "id" | "access";
  [key: string]: unknown;
}

/**
 * Decodes a base64url string into a standard UTF-8 string using TextDecoder.
 */
export function base64UrlToUtf8(base64Url: string): string {
  if (typeof base64Url !== "string") {
    throw new Error("Input must be a string");
  }

  // 1. Convert Base64URL to standard Base64
  let base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");

  // 2. Strict padding calculation (RFC 4648)
  const remainder = base64.length % 4;
  if (remainder === 1) {
    throw new Error("Invalid base64url string length (remainder 1)");
  } else if (remainder === 2) {
    base64 += "==";
  } else if (remainder === 3) {
    base64 += "=";
  }

  // 3. Decode base64 to binary string
  const binaryString = atob(base64);

  // 4. Map binary string bytes to a Uint8Array
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  // 5. Decode UTF-8 bytes to native string
  if (typeof TextDecoder !== "undefined") {
    return new TextDecoder("utf-8").decode(bytes);
  }

  return decodeURIComponent(escape(binaryString));
}

/**
 * Decodes the payload segment of a JWT string.
 * Returns null if malformed or invalid without throwing.
 */
export function decodeJwtPayload<T = JwtPayload>(token: string | null | undefined): T | null {
  if (!token || typeof token !== "string") {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return null;
  }

  const payloadSegment = parts[1];
  if (!payloadSegment) {
    return null;
  }

  try {
    const jsonString = base64UrlToUtf8(payloadSegment);
    return JSON.parse(jsonString) as T;
  } catch {
    return null;
  }
}

/**
 * Checks whether a JWT token is expired, considering an optional clock skew allowance.
 */
export function isTokenExpired(token: string, clockSkewSeconds = 0): boolean {
  const payload = decodeJwtPayload<JwtPayload>(token);
  if (!payload || typeof payload.exp !== "number") {
    return true;
  }

  const expirationTimestampMs = payload.exp * 1000;
  const currentTimestampMs = Date.now();
  const skewMs = clockSkewSeconds * 1000;

  return currentTimestampMs >= expirationTimestampMs - skewMs;
}

/**
 * Returns the expiration Date of a JWT token, or null if invalid.
 */
export function getTokenExpirationDate(token: string): Date | null {
  const payload = decodeJwtPayload<JwtPayload>(token);
  if (!payload || typeof payload.exp !== "number") {
    return null;
  }
  return new Date(payload.exp * 1000);
}
