import { describe, it, expect, vi, beforeEach } from "vitest";
import { UploadService } from "../../../src/services/upload.service";
import type { IImageRepository } from "../../../src/repositories/image.repository";
import type { IStorageService } from "../../../src/repositories/storage.service";
import { AllowedMimeTypes } from "@image-renamer/shared";

describe("UploadService", () => {
  let mockImageRepo: IImageRepository;
  let mockStorageService: IStorageService;
  let service: UploadService;

  beforeEach(() => {
    mockImageRepo = {
      createPendingImage: vi.fn().mockResolvedValue(undefined),
      acquireProcessingLock: vi.fn(),
      releaseProcessingLock: vi.fn(),
      markCompleted: vi.fn(),
      markFailed: vi.fn(),
      getImage: vi.fn(),
      listImages: vi.fn(),
      deleteImage: vi.fn().mockResolvedValue(undefined),
    };

    mockStorageService = {
      createPresignedUpload: vi.fn().mockResolvedValue({
        url: "https://input-bucket.s3.amazonaws.com/",
        fields: {
          key: "user-123/01ARZ3NDEKTSV4RRFFQ69G5FAV.jpg",
          "Content-Type": "image/jpeg",
        },
      }),
      readHeaderBytes: vi.fn(),
      copyObject: vi.fn(),
      deleteObject: vi.fn(),
      createPresignedGetUrl: vi.fn(),
      createPresignedDownloadUrl: vi.fn(),
    };

    service = new UploadService(mockImageRepo, mockStorageService, {
      inputBucket: "test-input-bucket",
    });
  });

  it("creates upload URL, registers PENDING record, and returns presigned POST payload for JPEG", async () => {
    const result = await service.createUploadUrl("user-123", {
      filename: "vacation.jpeg",
      contentType: AllowedMimeTypes.JPEG,
    });

    expect(result.imageId).toBeDefined();
    expect(result.uploadUrl).toBe("https://input-bucket.s3.amazonaws.com/");
    expect(result.fields).toBeDefined();

    expect(mockImageRepo.createPendingImage).toHaveBeenCalledWith({
      userId: "user-123",
      imageId: result.imageId,
      originalFilename: "vacation.jpeg",
    });

    expect(mockStorageService.createPresignedUpload).toHaveBeenCalledWith(
      "test-input-bucket",
      `user-123/${result.imageId}.jpg`,
      "image/jpeg",
      15 * 1024 * 1024
    );
  });

  it("creates upload URL with .png extension for PNG contentType", async () => {
    const result = await service.createUploadUrl("user-456", {
      filename: "diagram.png",
      contentType: AllowedMimeTypes.PNG,
    });

    expect(mockStorageService.createPresignedUpload).toHaveBeenCalledWith(
      "test-input-bucket",
      `user-456/${result.imageId}.png`,
      "image/png",
      15 * 1024 * 1024
    );
  });
});
