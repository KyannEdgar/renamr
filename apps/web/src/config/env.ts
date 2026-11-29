/**
 * Application environment configuration and runtime validation.
 * Ensures all required environment variables are set, valid, and sanitized.
 */

export interface AppConfig {
  readonly apiUrl: string;
  readonly cognitoDomain: string;
  readonly cognitoClientId: string;
  readonly appOrigin: string;
  readonly isDev: boolean;
  readonly isTest: boolean;
  readonly isProd: boolean;
}

function cleanUrl(
  key: string,
  value: string | undefined,
  allowHttpLocal: boolean,
  errors: string[]
): string {
  if (!value || typeof value !== "string" || !value.trim()) {
    errors.push(`Missing required environment variable: ${key}`);
    return "";
  }

  const trimmed = value.trim();

  // Guard against unconfigured placeholder strings from .env.example
  if (trimmed.includes("<") || trimmed.includes(">")) {
    errors.push(`Environment variable ${key} contains unconfigured placeholder: "${trimmed}"`);
    return "";
  }

  try {
    const parsed = new URL(trimmed);
    const isHttps = parsed.protocol === "https:";
    const isLocalHttp =
      allowHttpLocal &&
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1");

    if (!isHttps && !isLocalHttp) {
      errors.push(`Environment variable ${key} must use HTTPS (received: ${parsed.protocol})`);
      return "";
    }

    // Strip trailing slashes to prevent double-slash bugs in URL concatenation
    return trimmed.replace(/\/+$/, "");
  } catch {
    errors.push(`Environment variable ${key} is not a valid URL: "${trimmed}"`);
    return "";
  }
}

function cleanClientId(key: string, value: string | undefined, errors: string[]): string {
  if (!value || typeof value !== "string" || !value.trim()) {
    errors.push(`Missing required environment variable: ${key}`);
    return "";
  }

  const trimmed = value.trim();
  if (trimmed.includes("<") || trimmed.includes(">")) {
    errors.push(`Environment variable ${key} contains unconfigured placeholder: "${trimmed}"`);
    return "";
  }

  if (!/^[a-zA-Z0-9_-]{16,64}$/.test(trimmed)) {
    errors.push(`Environment variable ${key} must be a 16-64 character alphanumeric string`);
    return "";
  }

  return trimmed;
}

export function loadAndValidateConfig(
  rawEnv: Record<string, string | undefined> = import.meta.env
): AppConfig {
  const isDev = rawEnv.DEV ?? rawEnv.MODE === "development";
  const nodeEnv =
    typeof (globalThis as { process?: { env?: Record<string, string> } }).process !== "undefined"
      ? (globalThis as { process?: { env?: Record<string, string> } }).process?.env?.NODE_ENV
      : undefined;
  const isTest = rawEnv.MODE === "test" || nodeEnv === "test";
  const isProd = rawEnv.PROD ?? rawEnv.MODE === "production";

  // In automated test environments (Vitest / jsdom), inject resilient defaults if variables are omitted
  if (isTest && !rawEnv.VITE_API_URL) {
    return {
      apiUrl: "https://mock-api.execute-api.us-east-1.amazonaws.com/dev",
      cognitoDomain: "https://mock-domain.auth.us-east-1.amazoncognito.com",
      cognitoClientId: "mockclientid1234567890abcdef",
      appOrigin: "http://localhost:5173",
      isDev: false,
      isTest: true,
      isProd: false,
    };
  }

  const errors: string[] = [];

  const apiUrl = cleanUrl("VITE_API_URL", rawEnv.VITE_API_URL, Boolean(isDev || isTest), errors);
  const cognitoDomain = cleanUrl(
    "VITE_COGNITO_DOMAIN",
    rawEnv.VITE_COGNITO_DOMAIN,
    Boolean(isDev || isTest),
    errors
  );
  const cognitoClientId = cleanClientId(
    "VITE_COGNITO_CLIENT_ID",
    rawEnv.VITE_COGNITO_CLIENT_ID,
    errors
  );

  const rawOrigin =
    rawEnv.VITE_APP_ORIGIN ||
    (typeof window !== "undefined" && window.location ? window.location.origin : "http://localhost:5173");
  const appOrigin = cleanUrl("VITE_APP_ORIGIN", rawOrigin, Boolean(isDev || isTest), errors);

  if (errors.length > 0) {
    const message = `[Config Error] Failed to initialize application configuration:\n${errors
      .map((e) => `  - ${e}`)
      .join("\n")}`;
    console.error(message);
    if (isProd) {
      throw new Error(message);
    }
  }

  const isLocalBrowser =
    typeof window !== "undefined" &&
    window.location &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

  const effectiveApiUrl =
    isDev && !isTest && isLocalBrowser && apiUrl.includes(".execute-api.")
      ? "/aws-api"
      : apiUrl;

  return {
    apiUrl: effectiveApiUrl,
    cognitoDomain,
    cognitoClientId,
    appOrigin,
    isDev: Boolean(isDev),
    isTest: Boolean(isTest),
    isProd: Boolean(isProd),
  };
}

export const appConfig: AppConfig = loadAndValidateConfig();
export const env = appConfig;
