import { describe, it, expect, vi, beforeEach } from "vitest";
import { createMetadataHandler } from "../../src/handlers/metadata.handler";
import { MetadataService } from "../../src/services/metadata.service";
import { createApiGatewayEvent } from "../fixtures/events";
import { NotFoundError } from "../../src/domain/errors";
import { MOCK_COMPLETED_ITEM } from "../fixtures/items";

describe("metadataHandler Integration", () => {
  let mockMetadataService: MetadataService;
  let handler: ReturnType<typeof createMetadataHandler>;

  beforeEach(() => {
    mockMetadataService = {
      getImage: vi.fn().mockResolvedValue(MOCK_COMPLETED_ITEM),
      listImages: vi.fn().mockResolvedValue([MOCK_COMPLETED_ITEM]),
    } as unknown as MetadataService;

    handler = createMetadataHandler(mockMetadataService);
  });

  it("returns 401 Unauthorized when authorizer claims are missing", async () => {
    const event = createApiGatewayEvent();
    (event.requestContext as any).authorizer = undefined;

    const response = await handler(event);
    expect(response.statusCode).toBe(401);
  });

  describe("GET /images/{imageId}", () => {
    it("returns 200 with item object when image exists", async () => {
      const event = createApiGatewayEvent({
        userId: "user-123",
        pathParameters: { imageId: "01ARZ3NDEKTSV4RRFFQ69G5FAV" },
      });

      const response = await handler(event);
      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body as string);
      expect(body.item).toEqual(MOCK_COMPLETED_ITEM);
      expect(mockMetadataService.getImage).toHaveBeenCalledWith(
        "user-123",
        "01ARZ3NDEKTSV4RRFFQ69G5FAV"
      );
    });

    it("returns 404 Not Found when image does not exist", async () => {
      vi.mocked(mockMetadataService.getImage).mockRejectedValueOnce(
        new NotFoundError("Image not found")
      );

      const event = createApiGatewayEvent({
        userId: "user-123",
        pathParameters: { imageId: "01ARZ3NDEKTSV4RRFFQ69G5FAV" },
      });

      const response = await handler(event);
      expect(response.statusCode).toBe(404);
      expect(JSON.parse(response.body as string)).toEqual({ error: "Image not found" });
    });

    it("returns 400 Bad Request when imageId has invalid format (path traversal / bad ULID)", async () => {
      const event = createApiGatewayEvent({
        userId: "user-123",
        pathParameters: { imageId: "../../malicious" },
      });

      const response = await handler(event);
      expect(response.statusCode).toBe(400);
      expect(mockMetadataService.getImage).not.toHaveBeenCalled();
    });
  });

  describe("GET /images", () => {
    it("returns 200 with items array on valid query", async () => {
      const event = createApiGatewayEvent({
        userId: "user-123",
        queryStringParameters: { limit: "20" },
      });

      const response = await handler(event);
      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body as string);
      expect(body.items).toHaveLength(1);
      expect(mockMetadataService.listImages).toHaveBeenCalledWith("user-123", 20);
    });

    it("defaults to limit=50 when limit query param is omitted", async () => {
      const event = createApiGatewayEvent({ userId: "user-123" });

      const response = await handler(event);
      expect(response.statusCode).toBe(200);
      expect(mockMetadataService.listImages).toHaveBeenCalledWith("user-123", 50);
    });

    it("returns 400 Bad Request when limit query param is invalid", async () => {
      const event = createApiGatewayEvent({
        userId: "user-123",
        queryStringParameters: { limit: "999" },
      });

      const response = await handler(event);
      expect(response.statusCode).toBe(400);
      expect(mockMetadataService.listImages).not.toHaveBeenCalled();
    });
  });

  it("returns 500 on unexpected service errors", async () => {
    vi.mocked(mockMetadataService.listImages).mockRejectedValueOnce(
      new Error("Unexpected crash")
    );

    const event = createApiGatewayEvent({ userId: "user-123" });

    const response = await handler(event);
    expect(response.statusCode).toBe(500);
    expect(JSON.parse(response.body as string)).toEqual({
      error: "Internal server error",
    });
  });
});
