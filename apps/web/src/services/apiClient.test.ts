import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getUploadUrl,
  listImages,
  uploadImage,
  uploadToS3,
} from "./apiClient";
import type { ImageItem } from "../types";
import { ImageStatus } from "../types";

describe("apiClient", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  describe("listImages", () => {
    it("injects Bearer token in request headers", async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ items: [] }),
      });
      globalThis.fetch = mockFetch;

      await listImages("mock-token-xyz");

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const [url, init] = mockFetch.mock.calls[0] as [string, RequestInit];
      expect(url).toContain("/images");
      const headers = new Headers(init.headers);
      expect(headers.get("Authorization")).toBe("Bearer mock-token-xyz");
    });

    it("parses image list response and defaults to empty array if items is undefined", async () => {
      const mockItem: ImageItem = {
        userId: "user-1",
        imageId: "img-1",
        status: ImageStatus.COMPLETED,
        originalFilename: "test.jpg",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ items: [mockItem] }),
      });

      const result = await listImages("valid-token");
      expect(result).toEqual([mockItem]);

      // If items is undefined
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({}),
      });

      const emptyResult = await listImages("valid-token");
      expect(emptyResult).toEqual([]);
    });

    it("rejects with UNAUTHORIZED on HTTP 401 response", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
      });

      await expect(listImages("expired-token")).rejects.toThrow("UNAUTHORIZED");
    });

    it("extracts error message from JSON error response body (400)", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ error: "Invalid filename extension" }),
      });

      await expect(listImages("token")).rejects.toThrow("Invalid filename extension");
    });

    it("handles non-JSON error response body (500) gracefully", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        statusText: "Internal Server Error",
        json: async () => {
          throw new Error("not json");
        },
      });

      await expect(listImages("token")).rejects.toThrow(/500/);
    });
  });

  describe("getUploadUrl", () => {
    it("sends POST request with JSON payload to /upload-url", async () => {
      const mockResponse = {
        imageId: "01ARZ3NDEKTSV4RRFFQ69G5FAV",
        uploadUrl: "https://bucket.s3.amazonaws.com",
        fields: { key: "user/img.png" },
      };

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 201,
        json: async () => mockResponse,
      });
      globalThis.fetch = mockFetch;

      const result = await getUploadUrl("mock-token", {
        filename: "test.png",
        contentType: "image/png",
      });

      expect(result).toEqual(mockResponse);
      const [url, init] = mockFetch.mock.calls[0] as [string, RequestInit];
      expect(url).toContain("/upload-url");
      expect(init.method).toBe("POST");
      const headers = new Headers(init.headers);
      expect(headers.get("Authorization")).toBe("Bearer mock-token");
      expect(headers.get("Content-Type")).toBe("application/json");
      expect(init.body).toBe(
        JSON.stringify({ filename: "test.png", contentType: "image/png" })
      );
    });
  });

  describe("uploadToS3", () => {
    it("submits multipart FormData with policy fields and binary file to S3", async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 204,
      });
      globalThis.fetch = mockFetch;

      const file = new File(["dummy content"], "photo.jpg", { type: "image/jpeg" });
      const fields = {
        key: "user-123/img-456.jpg",
        bucket: "input-bucket",
        "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
      };

      await uploadToS3("https://input-bucket.s3.amazonaws.com", fields, file);

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const [url, init] = mockFetch.mock.calls[0] as [string, RequestInit];
      expect(url).toBe("https://input-bucket.s3.amazonaws.com");
      expect(init.method).toBe("POST");
      expect(init.body).toBeInstanceOf(FormData);

      const formData = init.body as FormData;
      expect(formData.get("key")).toBe("user-123/img-456.jpg");
      expect(formData.get("bucket")).toBe("input-bucket");
      expect(formData.get("X-Amz-Algorithm")).toBe("AWS4-HMAC-SHA256");
      expect(formData.get("file")).toBe(file);
    });

    it("rejects on S3 HTTP 403 error", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 403,
      });

      const file = new File(["dummy content"], "photo.jpg", { type: "image/jpeg" });
      await expect(
        uploadToS3("https://bucket.s3.amazonaws.com", {}, file)
      ).rejects.toThrow("Direct S3 upload rejected (403)");
    });
  });

  describe("uploadImage", () => {
    it("validates file type and size before uploading", async () => {
      const textFile = new File(["text"], "notes.txt", { type: "text/plain" });
      await expect(uploadImage("token", textFile)).rejects.toThrow(
        "Only JPEG and PNG images are supported."
      );

      const zeroByteFile = new File([], "empty.jpg", { type: "image/jpeg" });
      await expect(uploadImage("token", zeroByteFile)).rejects.toThrow(
        "File size must be between 1 byte and 15 MB."
      );
    });
  });
});
