import { describe, it, expect } from "vitest";
import { uploadRequestSchema } from "../../../src/schemas/upload.schema";

describe("uploadRequestSchema", () => {
  it("validates valid JPEG upload request", () => {
    const input = {
      filename: "photo.jpg",
      contentType: "image/jpeg",
    };
    const result = uploadRequestSchema.safeParse(input);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.filename).toBe("photo.jpg");
      expect(result.data.contentType).toBe("image/jpeg");
    }
  });

  it("validates valid PNG upload request with whitespace trimmed", () => {
    const input = {
      filename: "  screenshot.png  ",
      contentType: "image/png",
    };
    const result = uploadRequestSchema.safeParse(input);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.filename).toBe("screenshot.png");
      expect(result.data.contentType).toBe("image/png");
    }
  });

  it("rejects missing filename", () => {
    const input = { contentType: "image/jpeg" };
    const result = uploadRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
  });

  it("rejects empty string filename", () => {
    const input = { filename: "", contentType: "image/jpeg" };
    const result = uploadRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain("filename is required");
    }
  });

  it("rejects whitespace-only filename", () => {
    const input = { filename: "    ", contentType: "image/jpeg" };
    const result = uploadRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
  });

  it("rejects filename exceeding 255 characters", () => {
    const longName = "a".repeat(256);
    const input = { filename: longName, contentType: "image/jpeg" };
    const result = uploadRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain("255 characters");
    }
  });

  it("rejects unsupported MIME types", () => {
    const unsupported = ["image/webp", "image/gif", "text/plain", "application/pdf"];
    for (const type of unsupported) {
      const result = uploadRequestSchema.safeParse({
        filename: "test.file",
        contentType: type,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe(
          "contentType must be image/jpeg or image/png"
        );
      }
    }
  });

  it("rejects unexpected extra keys due to strict schema", () => {
    const input = {
      filename: "test.jpg",
      contentType: "image/jpeg",
      maliciousField: true,
    };
    const result = uploadRequestSchema.safeParse(input);
    expect(result.success).toBe(false);
  });
});
