import { describe, it, expect } from "vitest";
import {
  imagePathParamsSchema,
  listImagesQuerySchema,
  IMAGE_ID_REGEX,
} from "../../../src/schemas/params.schema";

describe("params.schema & IMAGE_ID_REGEX", () => {
  it("validates valid 26-character ULID imageId", () => {
    const validUlids = [
      "01ARZ3NDEKTSV4RRFFQ69G5FAV",
      "01HZY437XYZ9876543210ABCDE",
      "01arz3ndektsv4rrffq69g5fav", // case-insensitive regex
    ];
    for (const imageId of validUlids) {
      expect(IMAGE_ID_REGEX.test(imageId)).toBe(true);
      const result = imagePathParamsSchema.safeParse({ imageId });
      expect(result.success).toBe(true);
    }
  });

  it("rejects path traversal and malformed imageId values", () => {
    const invalidIds = [
      "../etc/passwd",
      "01ARZ3NDEKTSV4RRFFQ69G5FA", // 25 chars (too short)
      "01ARZ3NDEKTSV4RRFFQ69G5FAVV", // 27 chars (too long)
      "01ARZ3NDEKTSV4RRFFQ69G5FA!",
      "01ARZ3NDEKTSV4RRFFQ69G5FA/test",
    ];
    for (const imageId of invalidIds) {
      expect(IMAGE_ID_REGEX.test(imageId)).toBe(false);
      const result = imagePathParamsSchema.safeParse({ imageId });
      expect(result.success).toBe(false);
    }
  });

  it("defaults limit to 50 when omitted", () => {
    const result = listImagesQuerySchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.limit).toBe(50);
    }
  });

  it("parses valid custom limit string", () => {
    const result = listImagesQuerySchema.safeParse({ limit: "25" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.limit).toBe(25);
    }
  });

  it("rejects limit out of 1..100 range or non-numeric", () => {
    expect(listImagesQuerySchema.safeParse({ limit: "0" }).success).toBe(false);
    expect(listImagesQuerySchema.safeParse({ limit: "101" }).success).toBe(false);
    expect(listImagesQuerySchema.safeParse({ limit: "-5" }).success).toBe(false);
    expect(listImagesQuerySchema.safeParse({ limit: "abc" }).success).toBe(false);
  });
});
