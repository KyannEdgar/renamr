import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  MetadataService,
  sanitizeHeaderFilename,
} from "../../../src/services/metadata.service";
import type { IImageRepository } from "../../../src/repositories/image.repository";
import type { IStorageService } from "../../../src/repositories/storage.service";
import { NotFoundError } from "../../../src/domain/errors";
import {
  MOCK_COMPLETED_ITEM,
  MOCK_PENDING_ITEM,
} from "../../fixtures/items";

describe("MetadataService", () => {
  let mockImageRepo: IImageRepository;
  let mockStorageService: IStorageService;
  let service: MetadataService;

  beforeEach(() => {
    mockImageRepo = {
      createPendingImage: vi.fn(),
      acquireProcessingLock: vi.fn(),
      releaseProcessingLock: vi.fn(),
      markCompleted: vi.fn(),
      markFailed: vi.fn(),
      getImage: vi.fn().mockResolvedValue(MOCK_COMPLETED_ITEM),
      listImages: vi.fn().mockResolvedValue([MOCK_COMPLETED_ITEM, MOCK_PENDING_ITEM]),
      deleteImage: vi.fn().mockResolvedValue(undefined),
    };

    mockStorageService = {
      createPresignedUpload: vi.fn(),
      readHeaderBytes: vi.fn(),
      copyObject: vi.fn(),
      deleteObject: vi.fn(),
      createPresignedGetUrl: vi
        .fn()
        .mockResolvedValue("https://output-bucket.s3.amazonaws.com/preview"),
      createPresignedDownloadUrl: vi
        .fn()
        .mockResolvedValue("https://output-bucket.s3.amazonaws.com/download"),
    };

    service = new MetadataService(mockImageRepo, mockStorageService, {
      outputBucket: "test-output-bucket",
      signedUrlTtlSeconds: 900,
    });
  });

  describe("sanitizeHeaderFilename", () => {
    it("strips CRLF characters to prevent HTTP Response Header Splitting", () => {
      const malicious = "image\r\nContent-Type: text/html\r\n.jpg";
      const sanitized = sanitizeHeaderFilename(malicious);
      expect(sanitized).not.toContain("\r");
      expect(sanitized).not.toContain("\n");
      expect(sanitized).toBe("imageContent-Type__text_html.jpg");
    });

    it("replaces special characters with underscores", () => {
      expect(sanitizeHeaderFilename("my photo (1).jpg")).toBe("my_photo__1_.jpg");
    });

    it("falls back to 'image' for empty or non-alphanumeric input", () => {
      expect(sanitizeHeaderFilename("")).toBe("image");
      expect(sanitizeHeaderFilename("???")).toBe("image");
    });
  });

  describe("getImage", () => {
    it("fetches image and enriches COMPLETED item with preview and download URLs", async () => {
      const result = await service.getImage("user-123", "01ARZ3NDEKTSV4RRFFQ69G5FAV");

      expect(mockImageRepo.getImage).toHaveBeenCalledWith(
        "user-123",
        "01ARZ3NDEKTSV4RRFFQ69G5FAV"
      );
      expect(result.previewUrl).toBe("https://output-bucket.s3.amazonaws.com/preview");
      expect(result.downloadUrl).toBe("https://output-bucket.s3.amazonaws.com/download");
      expect(mockStorageService.createPresignedDownloadUrl).toHaveBeenCalledWith(
        "test-output-bucket",
        "user-123/01ARZ3NDEKTSV4RRFFQ69G5FAV.jpg",
        "golden-retriever-park.jpg",
        900
      );
    });

    it("throws NotFoundError when image record does not exist in repository", async () => {
      vi.mocked(mockImageRepo.getImage).mockResolvedValueOnce(null);

      await expect(
        service.getImage("user-123", "01ARZ3NDEKTSV4RRFFQ69G5FAV")
      ).rejects.toThrow(NotFoundError);
    });

    it("does not generate presigned URLs for PENDING items without outputKey", async () => {
      vi.mocked(mockImageRepo.getImage).mockResolvedValueOnce(MOCK_PENDING_ITEM);

      const result = await service.getImage("user-123", "01ARZ3NDEKTSV4RRFFQ69G5FAV");
      expect(result.previewUrl).toBeUndefined();
      expect(result.downloadUrl).toBeUndefined();
      expect(mockStorageService.createPresignedGetUrl).not.toHaveBeenCalled();
    });
  });

  describe("listImages", () => {
    it("lists images for user and enriches completed items", async () => {
      const items = await service.listImages("user-123", 25);

      expect(mockImageRepo.listImages).toHaveBeenCalledWith("user-123", 25);
      expect(items).toHaveLength(2);
      expect(items[0]?.previewUrl).toBe("https://output-bucket.s3.amazonaws.com/preview");
      expect(items[1]?.previewUrl).toBeUndefined(); // Pending item
    });
  });
});
