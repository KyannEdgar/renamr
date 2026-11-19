import { ulid } from "ulid";
import { MimeTypeExtensionMap } from "@image-renamer/shared";
import type { UploadResponse } from "@image-renamer/shared";
import type { ValidatedUploadRequest } from "../schemas/upload.schema";
import type { IImageRepository } from "../repositories/image.repository";
import type { IStorageService } from "../repositories/storage.service";
import { DynamoImageRepository } from "../repositories/image.repository";
import { S3StorageService } from "../repositories/storage.service";
import { logger } from "../shared/logger";

export interface UploadServiceOptions {
  inputBucket?: string;
  maxSizeBytes?: number;
}

export class UploadService {
  private readonly imageRepo: IImageRepository;
  private readonly storageService: IStorageService;
  private readonly defaultBucket: string;
  private readonly maxSizeBytes: number;

  constructor(
    imageRepo?: IImageRepository,
    storageService?: IStorageService,
    options?: UploadServiceOptions
  ) {
    this.imageRepo = imageRepo ?? new DynamoImageRepository();
    this.storageService = storageService ?? new S3StorageService();
    this.defaultBucket = options?.inputBucket ?? process.env.INPUT_BUCKET_NAME ?? "";
    this.maxSizeBytes = options?.maxSizeBytes ?? 15 * 1024 * 1024;
  }

  async createUploadUrl(
    userId: string,
    request: ValidatedUploadRequest,
    customBucket?: string
  ): Promise<UploadResponse> {
    const bucket = customBucket ?? this.defaultBucket;
    const extension = MimeTypeExtensionMap[request.contentType];
    const imageId = ulid();
    const key = `${userId}/${imageId}.${extension}`;

    const log = logger.createChild({ persistentLogAttributes: { userId, imageId } });

    await this.imageRepo.createPendingImage({
      userId,
      imageId,
      originalFilename: request.filename,
    });

    const { url, fields } = await this.storageService.createPresignedUpload(
      bucket,
      key,
      request.contentType,
      this.maxSizeBytes
    );

    log.info("Issued presigned upload policy", { key, contentType: request.contentType });

    return {
      imageId,
      uploadUrl: url,
      fields,
    };
  }
}
