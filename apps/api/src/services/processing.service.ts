import type { IImageRepository } from "../repositories/image.repository";
import type { IStorageService } from "../repositories/storage.service";
import type { IVisionService } from "../repositories/vision.service";
import { DynamoImageRepository } from "../repositories/image.repository";
import { S3StorageService } from "../repositories/storage.service";
import { RekognitionVisionService } from "../repositories/vision.service";
import { NonRetryableError } from "../domain/errors";
import type { ParsedObjectKey } from "../domain/models";
import { USER_ID_REGEX } from "../schemas/auth.schema";
import { IMAGE_ID_REGEX } from "../schemas/params.schema";
import { detectImageType } from "../shared/magicBytes";
import { buildFilenameFromLabels } from "../shared/labelNaming";
import { logger } from "../shared/logger";

export interface ProcessingServiceOptions {
  expectedInputBucket?: string;
  outputBucket?: string;
}

export class ProcessingService {
  private readonly imageRepo: IImageRepository;
  private readonly storageService: IStorageService;
  private readonly visionService: IVisionService;
  private readonly expectedInputBucket: string;
  private readonly defaultOutputBucket: string;

  constructor(
    imageRepo?: IImageRepository,
    storageService?: IStorageService,
    visionService?: IVisionService,
    options?: ProcessingServiceOptions
  ) {
    this.imageRepo = imageRepo ?? new DynamoImageRepository();
    this.storageService = storageService ?? new S3StorageService();
    this.visionService = visionService ?? new RekognitionVisionService();
    this.expectedInputBucket =
      options?.expectedInputBucket ?? process.env.INPUT_BUCKET_NAME ?? "";
    this.defaultOutputBucket =
      options?.outputBucket ?? process.env.OUTPUT_BUCKET_NAME ?? "";
  }

  parseObjectKey(rawKey: string): ParsedObjectKey | null {
    let key: string;
    try {
      key = decodeURIComponent(rawKey.replace(/\+/g, " "));
    } catch {
      return null;
    }

    const parts = key.split("/");
    if (parts.length !== 2) return null;

    const userId = parts[0];
    const filePart = parts[1];
    if (!userId || !filePart) return null;

    const dotIndex = filePart.lastIndexOf(".");
    if (dotIndex <= 0 || dotIndex === filePart.length - 1) return null;

    const imageId = filePart.slice(0, dotIndex);
    if (!imageId) return null;

    if (!USER_ID_REGEX.test(userId) || !IMAGE_ID_REGEX.test(imageId)) {
      return null;
    }

    return { key, userId, imageId };
  }

  async processS3Object(
    inputBucket: string,
    rawKey: string,
    expectedBucketOverride?: string,
    outputBucketOverride?: string
  ): Promise<void> {
    const expectedBucket = expectedBucketOverride ?? this.expectedInputBucket;
    if (expectedBucket && inputBucket !== expectedBucket) {
      logger.error("Foreign bucket event detected; rejecting processing", {
        inputBucket,
        expectedBucket,
      });
      throw new Error(
        `Bucket mismatch: received event from bucket '${inputBucket}', expected '${expectedBucket}'`
      );
    }

    const parsed = this.parseObjectKey(rawKey);
    if (!parsed) {
      logger.warn("Skipping object with unexpected key format", { rawKey });
      return;
    }

    const { key, userId, imageId } = parsed;
    const log = logger.createChild({ persistentLogAttributes: { userId, imageId } });

    const lockAcquired = await this.imageRepo.acquireProcessingLock(userId, imageId);
    if (!lockAcquired) {
      log.info("Skipping duplicate delivery or missing PENDING metadata record", { key });
      return;
    }

    const outputBucket = outputBucketOverride ?? this.defaultOutputBucket;

    try {
      // 1. Validate JPEG/PNG magic bytes using 16-byte range read
      const headerBytes = await this.storageService.readHeaderBytes(
        inputBucket,
        key,
        "bytes=0-15"
      );
      const detected = detectImageType(headerBytes);

      if (!detected.valid) {
        throw new NonRetryableError("Unsupported or invalid image binary (JPEG/PNG required)");
      }

      // 2. Call Rekognition DetectLabels directly against S3
      const rawLabels = await this.visionService.detectLabels(inputBucket, key, 20, 80);

      // 3. Build sanitized filename from specific leaf labels
      const { filename, labels } = buildFilenameFromLabels(rawLabels, detected.extension);

      // 4. Copy to Output Bucket under immutable key and remove raw upload
      const outputKey = `${userId}/${imageId}.${detected.extension}`;
      await this.storageService.copyObject(
        inputBucket,
        key,
        outputBucket,
        outputKey,
        detected.mimeType
      );

      await this.storageService.deleteObject(inputBucket, key);

      // 5. Commit COMPLETED metadata to DynamoDB
      await this.imageRepo.markCompleted(userId, imageId, outputKey, filename, labels);

      log.info("Image processed successfully", {
        outputKey,
        generatedFilename: filename,
      });
    } catch (err: unknown) {
      if (err instanceof NonRetryableError) {
        log.warn("Unrecoverable processing failure; deleting raw upload", {
          reason: err.message,
        });
        await this.storageService
          .deleteObject(inputBucket, key)
          .catch((delErr) => log.error("Failed to delete invalid input object", { delErr }));
        await this.imageRepo.markFailed(userId, imageId, err.message);
        return;
      }

      // Transient failure: revert lock to PENDING so SQS retry can succeed
      log.error("Transient processing error; releasing lock for SQS retry", { err });
      await this.imageRepo.releaseProcessingLock(userId, imageId);
      throw err;
    }
  }
}
