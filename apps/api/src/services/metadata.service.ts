import type { ImageItem } from "@image-renamer/shared";
import type { ImageRecord } from "../domain/models";
import { NotFoundError } from "../domain/errors";
import type { IImageRepository } from "../repositories/image.repository";
import type { IStorageService } from "../repositories/storage.service";
import { DynamoImageRepository } from "../repositories/image.repository";
import { S3StorageService } from "../repositories/storage.service";

export interface MetadataServiceOptions {
  outputBucket?: string;
  signedUrlTtlSeconds?: number;
}

export function sanitizeHeaderFilename(name: string): string {
  const withoutCrlf = name.replace(/[\r\n]/g, "");
  const sanitized = withoutCrlf.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/^_+$/, "");
  return sanitized || "image";
}

export class MetadataService {
  private readonly imageRepo: IImageRepository;
  private readonly storageService: IStorageService;
  private readonly defaultOutputBucket: string;
  private readonly signedUrlTtlSeconds: number;

  constructor(
    imageRepo?: IImageRepository,
    storageService?: IStorageService,
    options?: MetadataServiceOptions
  ) {
    this.imageRepo = imageRepo ?? new DynamoImageRepository();
    this.storageService = storageService ?? new S3StorageService();
    this.defaultOutputBucket =
      options?.outputBucket ?? process.env.OUTPUT_BUCKET_NAME ?? "";
    this.signedUrlTtlSeconds = options?.signedUrlTtlSeconds ?? 900;
  }

  async enrichWithUrls(
    item: ImageRecord,
    customBucket?: string
  ): Promise<ImageItem> {
    if (item.status !== "COMPLETED" || !item.outputKey) {
      return item;
    }

    const bucket = customBucket ?? this.defaultOutputBucket;
    const downloadName = sanitizeHeaderFilename(
      item.generatedFilename ?? item.originalFilename
    );

    const [previewUrl, downloadUrl] = await Promise.all([
      this.storageService.createPresignedGetUrl(
        bucket,
        item.outputKey,
        this.signedUrlTtlSeconds
      ),
      this.storageService.createPresignedDownloadUrl(
        bucket,
        item.outputKey,
        downloadName,
        this.signedUrlTtlSeconds
      ),
    ]);

    return {
      ...item,
      previewUrl,
      downloadUrl,
    };
  }

  async getImage(
    userId: string,
    imageId: string,
    customBucket?: string
  ): Promise<ImageItem> {
    const item = await this.imageRepo.getImage(userId, imageId);
    if (!item) {
      throw new NotFoundError("Image not found");
    }

    return this.enrichWithUrls(item, customBucket);
  }

  async listImages(
    userId: string,
    limit = 50,
    customBucket?: string
  ): Promise<ImageItem[]> {
    const rawItems = await this.imageRepo.listImages(userId, limit);
    return Promise.all(rawItems.map((item) => this.enrichWithUrls(item, customBucket)));
  }

  async deleteImage(
    userId: string,
    imageId: string,
    customBucket?: string
  ): Promise<void> {
    const item = await this.imageRepo.getImage(userId, imageId);
    if (!item) {
      throw new NotFoundError("Image not found");
    }
    const bucket = customBucket ?? this.defaultOutputBucket;
    if (item.outputKey) {
      await this.storageService.deleteObject(bucket, item.outputKey);
    }
    await this.imageRepo.deleteImage(userId, imageId);
  }
}
