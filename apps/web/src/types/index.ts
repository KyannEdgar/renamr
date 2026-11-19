/**
 * Cross-boundary contracts and UI types for @image-renamer/web.
 * Re-exports shared domain models from @image-renamer/shared.
 */

export {
  ImageStatus,
  AllowedMimeTypes,
  MimeTypeExtensionMap,
  ExtensionMimeTypeMap,
} from "@image-renamer/shared";

export type {
  ImageItem,
  ImageLabel,
  AllowedMimeType,
  SupportedExtension,
  UploadUrlRequest,
  UploadResponse,
  ImagesListResponse,
  GetImageResponse,
  ApiErrorResponse,
} from "@image-renamer/shared";

export interface AuthSession {
  idToken: string;
  refreshToken?: string;
  expiresAt: number;
  email: string;
}

export type Theme = "light" | "dark";

export interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

export interface AuthContextValue {
  session: AuthSession | null;
  isLoading: boolean;
  error: string | null;
  login: (provider?: "Google") => Promise<void>;
  logout: () => void;
  refreshSession: () => Promise<AuthSession | null>;
  clearError: () => void;
}
