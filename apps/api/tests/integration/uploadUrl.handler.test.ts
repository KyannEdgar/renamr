import { describe, it, expect, vi, beforeEach } from "vitest";
import { createUploadUrlHandler } from "../../src/handlers/uploadUrl.handler";
import { UploadService } from "../../src/services/upload.service";
import { createApiGatewayEvent } from "../fixtures/events";
import { AppError } from "../../src/domain/errors";

describe("uploadUrlHandler Integration", () => {
  let mockUploadService: UploadService;
  let handler: ReturnType<typeof createUploadUrlHandler>;

  beforeEach(() => {
    mockUploadService = {
      createUploadUrl: vi.fn().mockResolvedValue({
        imageId: "01ARZ3NDEKTSV4RRFFQ69G5FAV",
        uploadUrl: "https://test-bucket.s3.amazonaws.com/",
        fields: {
          key: "user-123/01ARZ3NDEKTSV4RRFFQ69G5FAV.jpg",
          "Content-Type": "image/jpeg",
        },
      }),
    } as unknown as UploadService;

    handler = createUploadUrlHandler(mockUploadService);
  });

  it("returns 401 Unauthorized when authorizer claims are missing", async () => {
    const event = createApiGatewayEvent();
    (event.requestContext as any).authorizer = undefined;

    const response = await handler(event);
    expect(response.statusCode).toBe(401);
    expect(JSON.parse(response.body as string)).toEqual({ error: "Unauthorized" });
  });

  it("returns 401 Unauthorized when sub contains path traversal or invalid characters", async () => {
    const event = createApiGatewayEvent({ userId: "user/../../admin" });

    const response = await handler(event);
    expect(response.statusCode).toBe(401);
  });

  it("returns 400 Bad Request when request body is not valid JSON", async () => {
    const event = createApiGatewayEvent({ userId: "user-123" });
    event.body = "invalid-json{";

    const response = await handler(event);
    expect(response.statusCode).toBe(400);
    expect(JSON.parse(response.body as string)).toEqual({
      error: "Invalid JSON request body",
    });
  });

  it("returns 400 Bad Request when filename is missing or empty", async () => {
    const event = createApiGatewayEvent({
      userId: "user-123",
      body: { contentType: "image/jpeg" },
    });

    const response = await handler(event);
    expect(response.statusCode).toBe(400);
    expect(JSON.parse(response.body as string).error).toContain("filename is required");
  });

  it("returns 400 Bad Request when contentType is invalid", async () => {
    const event = createApiGatewayEvent({
      userId: "user-123",
      body: { filename: "image.gif", contentType: "image/gif" },
    });

    const response = await handler(event);
    expect(response.statusCode).toBe(400);
    expect(JSON.parse(response.body as string)).toEqual({
      error: "contentType must be image/jpeg or image/png",
    });
  });

  it("returns 201 Created with upload URL and fields on valid request", async () => {
    const event = createApiGatewayEvent({
      userId: "user-123",
      body: { filename: "dog.jpg", contentType: "image/jpeg" },
    });

    const response = await handler(event);
    expect(response.statusCode).toBe(201);
    const body = JSON.parse(response.body as string);
    expect(body.imageId).toBe("01ARZ3NDEKTSV4RRFFQ69G5FAV");
    expect(body.uploadUrl).toBe("https://test-bucket.s3.amazonaws.com/");
    expect(body.fields).toBeDefined();

    expect(mockUploadService.createUploadUrl).toHaveBeenCalledWith("user-123", {
      filename: "dog.jpg",
      contentType: "image/jpeg",
    });
  });

  it("returns mapped status code when service throws AppError", async () => {
    vi.mocked(mockUploadService.createUploadUrl).mockRejectedValueOnce(
      new AppError("Quota exceeded", 429)
    );

    const event = createApiGatewayEvent({
      userId: "user-123",
      body: { filename: "dog.jpg", contentType: "image/jpeg" },
    });

    const response = await handler(event);
    expect(response.statusCode).toBe(429);
    expect(JSON.parse(response.body as string)).toEqual({ error: "Quota exceeded" });
  });

  it("returns 500 Internal server error on unexpected unhandled error", async () => {
    vi.mocked(mockUploadService.createUploadUrl).mockRejectedValueOnce(
      new Error("Unexpected crash")
    );

    const event = createApiGatewayEvent({
      userId: "user-123",
      body: { filename: "dog.jpg", contentType: "image/jpeg" },
    });

    const response = await handler(event);
    expect(response.statusCode).toBe(500);
    expect(JSON.parse(response.body as string)).toEqual({
      error: "Internal server error",
    });
  });
});
