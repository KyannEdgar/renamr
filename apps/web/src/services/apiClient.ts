import { env } from "../config/env";
import { getStoredSession, refreshSession } from "./auth";
import type {
  ImageItem,
  UploadUrlRequest,
  UploadResponse,
  ImagesListResponse,
  GetImageResponse,
  AllowedMimeType,
} from "../types";
import { AllowedMimeTypes } from "../types";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message = "UNAUTHORIZED") {
    super(message, 401);
    this.name = "UnauthorizedError";
  }
}

function normalizeNetworkError(err: unknown, contextLabel: string): Error {
  if (err instanceof ApiError) return err;
  if (err instanceof TypeError) {
    return new Error(
      `Unable to reach the ${contextLabel} right now. Check your internet connection or try refreshing the page.`
    );
  }
  return err instanceof Error ? err : new Error(`Unexpected ${contextLabel} error.`);
}

async function resolveBearerToken(fallbackToken?: string): Promise<string | undefined> {
  const stored = getStoredSession();
  if (!stored) return fallbackToken;

  const isExpiringSoon = Date.now() >= stored.expiresAt - 60_000;
  if (isExpiringSoon && stored.refreshToken) {
    const renewed = await refreshSession();
    if (renewed?.idToken) {
      return renewed.idToken;
    }
  }
  return fallbackToken ?? stored.idToken;
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  token?: string,
  retryOnAuth = true
): Promise<T> {
  const activeToken = await resolveBearerToken(token);

  const buildHeaders = (bearer?: string) => {
    const headers = new Headers(options.headers);
    if (bearer) {
      headers.set("Authorization", `Bearer ${bearer}`);
    }
    if (options.body && !(options.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }
    return headers;
  };

  let response: Response;
  try {
    response = await fetch(endpoint, { ...options, headers: buildHeaders(activeToken) });
  } catch (err: unknown) {
    throw normalizeNetworkError(err, "renaming service");
  }

  if (response.status === 401 && retryOnAuth) {
    const stored = getStoredSession();
    if (stored?.refreshToken) {
      const renewed = await refreshSession();
      if (renewed?.idToken && renewed.idToken !== activeToken) {
        return apiFetch<T>(endpoint, options, renewed.idToken, false);
      }
    }
    throw new UnauthorizedError();
  }

  if (response.status === 401) {
    throw new UnauthorizedError();
  }

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => ({}))) as {
      error?: string;
      message?: string;
    };
    const errorMessage =
      errorBody.error ||
      errorBody.message ||
      (response.statusText
        ? `Request failed (${response.status}: ${response.statusText})`
        : `Request failed (${response.status})`);

    throw new ApiError(errorMessage, response.status, errorBody);
  }

  return response.json() as Promise<T>;
}

export async function listImages(token: string): Promise<ImageItem[]> {
  const data = await apiFetch<ImagesListResponse>(
    `${env.apiUrl}/images`,
    { method: "GET" },
    token
  );
  return data.items ?? [];
}

export async function getImage(token: string, imageId: string): Promise<ImageItem> {
  const data = await apiFetch<GetImageResponse>(
    `${env.apiUrl}/images/${encodeURIComponent(imageId)}`,
    { method: "GET" },
    token
  );
  return data.item;
}

export async function getUploadUrl(
  token: string,
  req: UploadUrlRequest
): Promise<UploadResponse> {
  return apiFetch<UploadResponse>(
    `${env.apiUrl}/upload-url`,
    {
      method: "POST",
      body: JSON.stringify(req),
    },
    token
  );
}

export const requestUploadUrl = getUploadUrl;

export async function uploadToS3(
  uploadUrl: string,
  fields: Record<string, string>,
  file: File
): Promise<void> {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    formData.append(key, value);
  }
  formData.append("file", file);

  let response: Response;
  try {
    response = await fetch(uploadUrl, {
      method: "POST",
      body: formData,
    });
  } catch (err: unknown) {
    throw normalizeNetworkError(err, "upload server");
  }

  if (!response.ok) {
    throw new Error(`Direct S3 upload rejected (${response.status})`);
  }
}

export async function uploadImage(token: string, file: File): Promise<string> {
  const allowed = Object.values(AllowedMimeTypes) as string[];
  if (!allowed.includes(file.type)) {
    throw new Error("Only JPEG and PNG images are supported.");
  }
  if (file.size === 0 || file.size > 15 * 1024 * 1024) {
    throw new Error("File size must be between 1 byte and 15 MB.");
  }

  const { imageId, uploadUrl, fields } = await getUploadUrl(token, {
    filename: file.name,
    contentType: file.type as AllowedMimeType,
  });

  await uploadToS3(uploadUrl, fields, file);
  return imageId;
}

export async function deleteImage(token: string, imageId: string): Promise<void> {
  await apiFetch<{ message: string; imageId: string }>(
    `${env.apiUrl}/images/${encodeURIComponent(imageId)}`,
    { method: "DELETE" },
    token
  );
}
