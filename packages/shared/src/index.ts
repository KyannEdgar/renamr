/**
 * @image-renamer/shared
 * Shared domain models, contracts, status enums, and types
 * consumed by apps/api and apps/web.
 */

export const ImageStatus = {
  PENDING: "PENDING",
  PROCESSING: "PROCESSING",
  COMPLETED: "COMPLETED",
  FAILED: "FAILED",
} as const;

export type ImageStatus = (typeof ImageStatus)[keyof typeof ImageStatus];

export interface ImageLabel {
  name: string;
  confidence: number;
}

export interface ImageItem {
  userId: string;
  imageId: string;
  status: ImageStatus;
  originalFilename: string;
  generatedFilename?: string;
  labels?: ImageLabel[];
  errorReason?: string;
  previewUrl?: string;
  downloadUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export const AllowedMimeTypes = {
  JPEG: "image/jpeg",
  PNG: "image/png",
} as const;

export type AllowedMimeType = (typeof AllowedMimeTypes)[keyof typeof AllowedMimeTypes];

export type SupportedExtension = "jpg" | "png";

export const MimeTypeExtensionMap: Record<AllowedMimeType, SupportedExtension> = {
  [AllowedMimeTypes.JPEG]: "jpg",
  [AllowedMimeTypes.PNG]: "png",
};

export const ExtensionMimeTypeMap: Record<SupportedExtension, AllowedMimeType> = {
  jpg: AllowedMimeTypes.JPEG,
  png: AllowedMimeTypes.PNG,
};

export interface UploadUrlRequest {
  filename: string;
  contentType: AllowedMimeType;
}

export interface UploadResponse {
  imageId: string;
  uploadUrl: string;
  fields: Record<string, string>;
}

export interface ImagesListResponse {
  items: ImageItem[];
  nextToken?: string;
}

export interface GetImageResponse {
  item: ImageItem;
}

export interface ApiErrorResponse {
  error: string;
  details?: unknown;
}
