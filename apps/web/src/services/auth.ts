import { env } from "../config/env";
import type { AuthSession } from "../types";
import { generateRandomString, sha256Base64Url } from "../utils/crypto";
import { decodeJwtPayload, isTokenExpired } from "../utils/jwt";

export const SESSION_KEY = "img_renamer_auth";
export const PKCE_VERIFIER_KEY = "img_renamer_pkce_verifier";
export const OAUTH_STATE_KEY = "img_renamer_oauth_state";

const exchangedCodes = new Set<string>();

export function getStoredSession(): AuthSession | null {
  const raw = sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed.idToken) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession): void {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(PKCE_VERIFIER_KEY);
  sessionStorage.removeItem(OAUTH_STATE_KEY);
}

let inFlightRefreshPromise: Promise<AuthSession | null> | null = null;

/**
 * Renews the Cognito user session using the stored refresh_token.
 * Thread-safe via promise memoization mutex.
 */
export async function refreshSession(): Promise<AuthSession | null> {
  if (inFlightRefreshPromise) {
    return inFlightRefreshPromise;
  }

  const executeRefresh = async (): Promise<AuthSession | null> => {
    try {
      const currentSession = getStoredSession();
      if (!currentSession?.refreshToken) {
        return null;
      }

      const body = new URLSearchParams({
        grant_type: "refresh_token",
        client_id: env.cognitoClientId,
        refresh_token: currentSession.refreshToken,
      });

      const response = await fetch(`${env.cognitoDomain}/oauth2/token`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });

      if (!response.ok) {
        clearSession();
        return null;
      }

      const data = (await response.json()) as {
        id_token: string;
        access_token?: string;
        refresh_token?: string;
        expires_in: number;
      };

      const claims = decodeJwtPayload(data.id_token);
      const email = typeof claims?.email === "string" ? claims.email : currentSession.email;

      const renewedSession: AuthSession = {
        idToken: data.id_token,
        refreshToken: data.refresh_token ?? currentSession.refreshToken,
        expiresAt: Date.now() + data.expires_in * 1000,
        email,
      };

      saveSession(renewedSession);
      return renewedSession;
    } catch {
      return null;
    }
  };

  inFlightRefreshPromise = executeRefresh().finally(() => {
    inFlightRefreshPromise = null;
  });

  return inFlightRefreshPromise;
}

export async function getValidIdToken(): Promise<string> {
  const session = getStoredSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }

  const LEAD_TIME_MS = 60 * 1000;
  const isExpiringSoon = Date.now() >= session.expiresAt - LEAD_TIME_MS;

  if (isExpiringSoon && session.refreshToken) {
    const renewed = await refreshSession();
    if (renewed) {
      return renewed.idToken;
    }
    throw new Error("UNAUTHORIZED");
  }

  const isExpired = session.idToken.includes(".")
    ? isTokenExpired(session.idToken)
    : Date.now() >= session.expiresAt;

  if (isExpired) {
    throw new Error("UNAUTHORIZED");
  }

  return session.idToken;
}

export async function startLogin(provider?: "Google"): Promise<void> {
  const verifier = generateRandomString(48);
  const challenge = await sha256Base64Url(verifier);
  const state = generateRandomString(24);

  sessionStorage.setItem(PKCE_VERIFIER_KEY, verifier);
  sessionStorage.setItem(OAUTH_STATE_KEY, state);

  const redirectUri = `${env.appOrigin}/callback`;

  const params = new URLSearchParams({
    response_type: "code",
    client_id: env.cognitoClientId,
    redirect_uri: redirectUri,
    scope: "openid email profile",
    code_challenge_method: "S256",
    code_challenge: challenge,
    state,
  });

  if (provider) {
    params.set("identity_provider", provider);
  }

  window.location.assign(`${env.cognitoDomain}/oauth2/authorize?${params.toString()}`);
}

export async function completeLoginFromCallback(): Promise<AuthSession | null> {
  const params = new URLSearchParams(window.location.search);
  const error = params.get("error");
  if (error) {
    throw new Error(params.get("error_description") ?? error);
  }

  const code = params.get("code");
  const returnedState = params.get("state");
  if (!code) return null;

  if (exchangedCodes.has(code)) {
    return getStoredSession();
  }
  exchangedCodes.add(code);

  const expectedState = sessionStorage.getItem(OAUTH_STATE_KEY);
  const verifier = sessionStorage.getItem(PKCE_VERIFIER_KEY);

  if (!verifier || !expectedState || returnedState !== expectedState) {
    clearSession();
    throw new Error("Invalid OAuth state or missing PKCE verifier. Please sign in again.");
  }

  const redirectUri = `${env.appOrigin}/callback`;

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: env.cognitoClientId,
    code,
    redirect_uri: redirectUri,
    code_verifier: verifier,
  });

  const resp = await fetch(`${env.cognitoDomain}/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!resp.ok) {
    const text = await resp.text();
    clearSession();
    throw new Error(`Token exchange failed (${resp.status}): ${text}`);
  }

  const tokens = (await resp.json()) as {
    id_token: string;
    refresh_token?: string;
    expires_in: number;
  };

  const claims = decodeJwtPayload(tokens.id_token);
  const email = typeof claims?.email === "string" ? claims.email : "Authenticated User";

  const session: AuthSession = {
    idToken: tokens.id_token,
    refreshToken: tokens.refresh_token,
    expiresAt: Date.now() + tokens.expires_in * 1000,
    email,
  };

  saveSession(session);
  sessionStorage.removeItem(PKCE_VERIFIER_KEY);
  sessionStorage.removeItem(OAUTH_STATE_KEY);
  window.history.replaceState({}, document.title, "/dashboard");

  return session;
}

export function logout(): void {
  clearSession();
  const params = new URLSearchParams({
    client_id: env.cognitoClientId,
    logout_uri: env.appOrigin,
  });
  window.location.assign(`${env.cognitoDomain}/logout?${params.toString()}`);
}
