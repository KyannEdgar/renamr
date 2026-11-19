import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockClient } from "aws-sdk-client-mock";
import {
  S3Client,
  GetObjectCommand,
  CopyObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { S3StorageService } from "../../../src/repositories/storage.service";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

vi.mock("@aws-sdk/s3-presigned-post", () => ({
  createPresignedPost: vi.fn().mockResolvedValue({
    url: "https://mock-bucket.s3.amazonaws.com/",
    fields: {
      key: "user-123/img.jpg",
      "Content-Type": "image/jpeg",
    },
  }),
}));

vi.mock("@aws-sdk/s3-request-presigner", () => ({
  getSignedUrl: vi.fn().mockResolvedValue("https://mock-presigned-url.com/file"),
}));

describe("S3StorageService", () => {
  const s3Mock = mockClient(S3Client);
  let storageService: S3StorageService;

  beforeEach(() => {
    s3Mock.reset();
    storageService = new S3StorageService(new S3Client({}));
  });

  it("reads header bytes via GetObjectCommand with byte range", async () => {
    const bytes = new Uint8Array([0xff, 0xd8, 0xff]);
    s3Mock.on(GetObjectCommand).resolves({
      Body: {
        transformToByteArray: async () => bytes,
      } as any,
    });

    const result = await storageService.readHeaderBytes("test-bucket", "test-key");
    expect(result).toEqual(bytes);
    expect(s3Mock.calls()).toHaveLength(1);
    expect(s3Mock.call(0).args[0].input).toEqual({
      Bucket: "test-bucket",
      Key: "test-key",
      Range: "bytes=0-15",
    });
  });

  it("returns empty Uint8Array when Body is missing", async () => {
    s3Mock.on(GetObjectCommand).resolves({});
    const result = await storageService.readHeaderBytes("test-bucket", "test-key");
    expect(result).toEqual(new Uint8Array());
  });

  it("copies object to destination with encoded copy source", async () => {
    s3Mock.on(CopyObjectCommand).resolves({});

    await storageService.copyObject(
      "source-bucket",
      "user/img.jpg",
      "dest-bucket",
      "user/img.jpg",
      "image/jpeg"
    );

    expect(s3Mock.calls()).toHaveLength(1);
    expect(s3Mock.call(0).args[0].input).toEqual({
      Bucket: "dest-bucket",
      Key: "user/img.jpg",
      CopySource: "source-bucket/user/img.jpg",
      ContentType: "image/jpeg",
      MetadataDirective: "REPLACE",
    });
  });

  it("deletes object from bucket", async () => {
    s3Mock.on(DeleteObjectCommand).resolves({});

    await storageService.deleteObject("test-bucket", "test-key");

    expect(s3Mock.calls()).toHaveLength(1);
    expect(s3Mock.call(0).args[0].input).toEqual({
      Bucket: "test-bucket",
      Key: "test-key",
    });
  });

  it("generates presigned POST policy", async () => {
    const result = await storageService.createPresignedUpload(
      "test-bucket",
      "test-key",
      "image/jpeg"
    );

    expect(createPresignedPost).toHaveBeenCalled();
    expect(result.url).toBe("https://mock-bucket.s3.amazonaws.com/");
    expect(result.fields).toBeDefined();
  });

  it("generates presigned GET preview and download URLs", async () => {
    const previewUrl = await storageService.createPresignedGetUrl("test-bucket", "test-key");
    expect(previewUrl).toBe("https://mock-presigned-url.com/file");

    const downloadUrl = await storageService.createPresignedDownloadUrl(
      "test-bucket",
      "test-key",
      "download.jpg"
    );
    expect(downloadUrl).toBe("https://mock-presigned-url.com/file");
    expect(getSignedUrl).toHaveBeenCalled();
  });
});
