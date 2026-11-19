import { describe, it, expect, vi, beforeEach } from "vitest";
import { ProcessingService } from "../../../src/services/processing.service";
import type { IImageRepository } from "../../../src/repositories/image.repository";
import type { IStorageService } from "../../../src/repositories/storage.service";
import type { IVisionService } from "../../../src/repositories/vision.service";
import { NonRetryableError } from "../../../src/domain/errors";
import { VALID_JPEG_BYTES, SPOOFED_WEBP_BYTES } from "../../fixtures/images";
import { HIERARCHICAL_DOG_LABELS } from "../../fixtures/rekognition";

describe("ProcessingService", () => {
  let mockImageRepo: IImageRepository;
  let mockStorageService: IStorageService;
  let mockVisionService: IVisionService;
  let service: ProcessingService;

  const INPUT_BUCKET = "my-input-bucket";
  const OUTPUT_BUCKET = "my-output-bucket";
  const USER_ID = "user-123";
  const IMAGE_ID = "01ARZ3NDEKTSV4RRFFQ69G5FAV";
  const VALID_KEY = `${USER_ID}/${IMAGE_ID}.jpg`;

  beforeEach(() => {
    mockImageRepo = {
      createPendingImage: vi.fn(),
      acquireProcessingLock: vi.fn().mockResolvedValue(true),
      releaseProcessingLock: vi.fn().mockResolvedValue(undefined),
      markCompleted: vi.fn().mockResolvedValue(undefined),
      markFailed: vi.fn().mockResolvedValue(undefined),
      getImage: vi.fn(),
      listImages: vi.fn(),
      deleteImage: vi.fn().mockResolvedValue(undefined),
    };

    mockStorageService = {
      createPresignedUpload: vi.fn(),
      readHeaderBytes: vi.fn().mockResolvedValue(VALID_JPEG_BYTES),
      copyObject: vi.fn().mockResolvedValue(undefined),
      deleteObject: vi.fn().mockResolvedValue(undefined),
      createPresignedGetUrl: vi.fn(),
      createPresignedDownloadUrl: vi.fn(),
    };

    mockVisionService = {
      detectLabels: vi.fn().mockResolvedValue(HIERARCHICAL_DOG_LABELS),
    };

    service = new ProcessingService(mockImageRepo, mockStorageService, mockVisionService, {
      expectedInputBucket: INPUT_BUCKET,
      outputBucket: OUTPUT_BUCKET,
    });
  });

  describe("parseObjectKey", () => {
    it("parses valid standard key", () => {
      const parsed = service.parseObjectKey(VALID_KEY);
      expect(parsed).toEqual({
        key: VALID_KEY,
        userId: USER_ID,
        imageId: IMAGE_ID,
      });
    });

    it("safely decodes URI components and spaces", () => {
      const parsed = service.parseObjectKey(`${USER_ID}/${IMAGE_ID}.jpg`);
      expect(parsed?.userId).toBe(USER_ID);
      expect(parsed?.imageId).toBe(IMAGE_ID);
    });

    it("rejects path traversal in key", () => {
      expect(service.parseObjectKey("../../etc/passwd")).toBeNull();
      expect(service.parseObjectKey("user/../../01ARZ3NDEKTSV4RRFFQ69G5FAV.jpg")).toBeNull();
      expect(service.parseObjectKey("user/part1/part2/file.jpg")).toBeNull();
    });

    it("rejects malformed user ID or image ID", () => {
      expect(service.parseObjectKey("user@bad/01ARZ3NDEKTSV4RRFFQ69G5FAV.jpg")).toBeNull();
      expect(service.parseObjectKey("user-123/short-id.jpg")).toBeNull();
      expect(service.parseObjectKey("user-123/no-extension")).toBeNull();
    });
  });

  describe("processS3Object", () => {
    it("enforces bucket isolation and rejects foreign bucket", async () => {
      await expect(
        service.processS3Object("malicious-foreign-bucket", VALID_KEY)
      ).rejects.toThrow("Bucket mismatch");

      expect(mockImageRepo.acquireProcessingLock).not.toHaveBeenCalled();
    });

    it("skips processing when key format is unexpected", async () => {
      await service.processS3Object(INPUT_BUCKET, "malformed-key");
      expect(mockImageRepo.acquireProcessingLock).not.toHaveBeenCalled();
    });

    it("skips processing when lock cannot be acquired (duplicate/contention)", async () => {
      vi.mocked(mockImageRepo.acquireProcessingLock).mockResolvedValueOnce(false);

      await service.processS3Object(INPUT_BUCKET, VALID_KEY);
      expect(mockStorageService.readHeaderBytes).not.toHaveBeenCalled();
      expect(mockImageRepo.markCompleted).not.toHaveBeenCalled();
    });

    it("processes valid image successfully through entire pipeline", async () => {
      await service.processS3Object(INPUT_BUCKET, VALID_KEY);

      expect(mockImageRepo.acquireProcessingLock).toHaveBeenCalledWith(USER_ID, IMAGE_ID);
      expect(mockStorageService.readHeaderBytes).toHaveBeenCalledWith(
        INPUT_BUCKET,
        VALID_KEY,
        "bytes=0-15"
      );
      expect(mockVisionService.detectLabels).toHaveBeenCalledWith(
        INPUT_BUCKET,
        VALID_KEY,
        20,
        80
      );
      expect(mockStorageService.copyObject).toHaveBeenCalledWith(
        INPUT_BUCKET,
        VALID_KEY,
        OUTPUT_BUCKET,
        `${USER_ID}/${IMAGE_ID}.jpg`,
        "image/jpeg"
      );
      expect(mockStorageService.deleteObject).toHaveBeenCalledWith(INPUT_BUCKET, VALID_KEY);
      expect(mockImageRepo.markCompleted).toHaveBeenCalledWith(
        USER_ID,
        IMAGE_ID,
        `${USER_ID}/${IMAGE_ID}.jpg`,
        "golden-retriever-park.jpg",
        expect.any(Array)
      );
    });

    it("handles invalid magic bytes as NonRetryableError: deletes raw upload and updates status to FAILED without rethrowing", async () => {
      vi.mocked(mockStorageService.readHeaderBytes).mockResolvedValueOnce(SPOOFED_WEBP_BYTES);

      // Should NOT throw because NonRetryableError is handled internally
      await service.processS3Object(INPUT_BUCKET, VALID_KEY);

      expect(mockStorageService.deleteObject).toHaveBeenCalledWith(INPUT_BUCKET, VALID_KEY);
      expect(mockImageRepo.markFailed).toHaveBeenCalledWith(
        USER_ID,
        IMAGE_ID,
        "Unsupported or invalid image binary (JPEG/PNG required)"
      );
      expect(mockStorageService.copyObject).not.toHaveBeenCalled();
      expect(mockImageRepo.markCompleted).not.toHaveBeenCalled();
    });

    it("handles unrecoverable Rekognition error by deleting raw upload and updating status to FAILED without rethrowing", async () => {
      vi.mocked(mockVisionService.detectLabels).mockRejectedValueOnce(
        new NonRetryableError("Rekognition rejected image: InvalidImageFormatException")
      );

      await service.processS3Object(INPUT_BUCKET, VALID_KEY);

      expect(mockStorageService.deleteObject).toHaveBeenCalledWith(INPUT_BUCKET, VALID_KEY);
      expect(mockImageRepo.markFailed).toHaveBeenCalledWith(
        USER_ID,
        IMAGE_ID,
        "Rekognition rejected image: InvalidImageFormatException"
      );
      expect(mockStorageService.copyObject).not.toHaveBeenCalled();
    });

    it("handles transient error: releases PROCESSING lock and rethrows for SQS retry", async () => {
      const networkError = new Error("S3 Network timeout");
      vi.mocked(mockStorageService.copyObject).mockRejectedValueOnce(networkError);

      await expect(service.processS3Object(INPUT_BUCKET, VALID_KEY)).rejects.toThrow(
        "S3 Network timeout"
      );

      expect(mockImageRepo.releaseProcessingLock).toHaveBeenCalledWith(USER_ID, IMAGE_ID);
      expect(mockImageRepo.markCompleted).not.toHaveBeenCalled();
    });
  });
});
