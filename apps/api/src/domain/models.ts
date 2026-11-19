import type { ImageItem, ImageStatus, ImageLabel } from "@image-renamer/shared";

export interface ImageRecord extends ImageItem {
  outputKey?: string;
}

export interface PendingImageParams {
  userId: string;
  imageId: string;
  originalFilename: string;
}

export interface ParsedObjectKey {
  key: string;
  userId: string;
  imageId: string;
}

export { ImageStatus, type ImageLabel, type ImageItem };
