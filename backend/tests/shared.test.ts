import { describe, expect, it } from "vitest";
import type { Label } from "@aws-sdk/client-rekognition";
import { detectImageType } from "../src/shared/magicBytes";
import { buildFilenameFromLabels, slugify } from "../src/shared/labelNaming";

describe("detectImageType", () => {
  it("accepts valid JPEG magic bytes", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    expect(detectImageType(jpeg)).toEqual({
      valid: true,
      mimeType: "image/jpeg",
      extension: "jpg",
    });
  });

  it("accepts valid PNG magic bytes", () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
    expect(detectImageType(png)).toEqual({
      valid: true,
      mimeType: "image/png",
      extension: "png",
    });
  });

  it("rejects spoofed or unsupported payloads (e.g., WebP/plain text)", () => {
    const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00]);
    expect(detectImageType(webp)).toEqual({ valid: false });
    expect(detectImageType(new Uint8Array([]))).toEqual({ valid: false });
  });
});

describe("buildFilenameFromLabels", () => {
  it("strips parent categories and ranks specific leaf labels by confidence", () => {
    const labels: Label[] = [
      { Name: "Animal", Confidence: 99.5, Parents: [] },
      { Name: "Mammal", Confidence: 99.1, Parents: [{ Name: "Animal" }] },
      { Name: "Dog", Confidence: 98.4, Parents: [{ Name: "Animal" }, { Name: "Mammal" }] },
      {
        Name: "Golden Retriever",
        Confidence: 95.25,
        Parents: [{ Name: "Dog" }, { Name: "Mammal" }],
      },
      { Name: "Outdoors", Confidence: 94.0, Parents: [] },
      { Name: "Park", Confidence: 91.1, Parents: [{ Name: "Outdoors" }] },
      { Name: "Grass", Confidence: 72.0, Parents: [] }, // Below threshold
    ];

    const result = buildFilenameFromLabels(labels, "jpg");
    expect(result.filename).toBe("golden-retriever-park.jpg");
    expect(result.labels).toEqual([
      { name: "Golden Retriever", confidence: 95.25 },
      { name: "Park", confidence: 91.1 },
    ]);
  });

  it("falls back to unlabeled-image when no labels meet confidence threshold", () => {
    const labels: Label[] = [{ Name: "Blur", Confidence: 45.0, Parents: [] }];
    const result = buildFilenameFromLabels(labels, "png");
    expect(result.filename).toBe("unlabeled-image.png");
    expect(result.labels).toEqual([]);
  });

  it("sanitizes punctuation and diacritics", () => {
    expect(slugify("Caf\u00e9 & Espresso!")).toBe("cafe-espresso");
  });
});
