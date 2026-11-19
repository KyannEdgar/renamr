import { describe, it, expect } from "vitest";
import { detectImageType } from "../../../src/shared/magicBytes";
import {
  VALID_JPEG_BYTES,
  VALID_PNG_BYTES,
  SPOOFED_WEBP_BYTES,
  EXECUTABLE_MZ_BYTES,
  HTML_TEXT_BYTES,
  TRUNCATED_JPEG_BYTES,
  TRUNCATED_PNG_BYTES,
  EMPTY_BYTES,
} from "../../fixtures/images";

describe("detectImageType (Magic Bytes Verification)", () => {
  it("accepts valid JPEG magic bytes", () => {
    const result = detectImageType(VALID_JPEG_BYTES);
    expect(result).toEqual({
      valid: true,
      mimeType: "image/jpeg",
      extension: "jpg",
    });
  });

  it("accepts valid PNG magic bytes", () => {
    const result = detectImageType(VALID_PNG_BYTES);
    expect(result).toEqual({
      valid: true,
      mimeType: "image/png",
      extension: "png",
    });
  });

  it("rejects spoofed WebP payloads", () => {
    const result = detectImageType(SPOOFED_WEBP_BYTES);
    expect(result).toEqual({ valid: false });
  });

  it("rejects executable MZ binary disguised as image", () => {
    const result = detectImageType(EXECUTABLE_MZ_BYTES);
    expect(result).toEqual({ valid: false });
  });

  it("rejects HTML/script disguised as image", () => {
    const result = detectImageType(HTML_TEXT_BYTES);
    expect(result).toEqual({ valid: false });
  });

  it("rejects truncated headers without crashing", () => {
    expect(detectImageType(TRUNCATED_JPEG_BYTES)).toEqual({ valid: false });
    expect(detectImageType(TRUNCATED_PNG_BYTES)).toEqual({ valid: false });
  });

  it("rejects empty buffer", () => {
    expect(detectImageType(EMPTY_BYTES)).toEqual({ valid: false });
  });
});
