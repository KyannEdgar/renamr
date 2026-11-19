import { describe, it, expect } from "vitest";
import { buildFilenameFromLabels, slugify } from "../../../src/shared/labelNaming";
import {
  HIERARCHICAL_DOG_LABELS,
  LOW_CONFIDENCE_LABELS,
  SPECIAL_CHAR_LABELS,
  EMPTY_LABELS,
} from "../../fixtures/rekognition";

describe("labelNaming & slugify", () => {
  it("strips parent categories and ranks specific leaf labels by confidence", () => {
    const result = buildFilenameFromLabels(HIERARCHICAL_DOG_LABELS, "jpg");
    expect(result.filename).toBe("golden-retriever-park.jpg");
    expect(result.labels).toEqual([
      { name: "Golden Retriever", confidence: 95.25 },
      { name: "Park", confidence: 91.1 },
    ]);
  });

  it("falls back to unlabeled-image when no labels meet confidence threshold", () => {
    const result = buildFilenameFromLabels(LOW_CONFIDENCE_LABELS, "png");
    expect(result.filename).toBe("unlabeled-image.png");
    expect(result.labels).toEqual([]);
  });

  it("falls back to unlabeled-image on empty label list", () => {
    const result = buildFilenameFromLabels(EMPTY_LABELS, "jpg");
    expect(result.filename).toBe("unlabeled-image.jpg");
    expect(result.labels).toEqual([]);
  });

  it("sanitizes unicode accents, diacritics, and special characters", () => {
    expect(slugify("Café & Espresso!")).toBe("cafe-espresso");
    expect(slugify("Dog --- @@@ --- Cat")).toBe("dog-cat");
    expect(slugify("---Leading and Trailing---")).toBe("leading-and-trailing");
  });

  it("handles special characters in label naming", () => {
    const result = buildFilenameFromLabels(SPECIAL_CHAR_LABELS, "jpg");
    expect(result.filename).toBe("cafe-espresso-dog-cat.jpg");
  });

  it("respects maxBasenameLength constraint (80 chars)", () => {
    const veryLongLabel = [
      {
        Name: "Supercalifragilisticexpialidocious Unbelievably Long Animal Species Name That Keeps Going And Going",
        Confidence: 99.0,
        Parents: [],
      },
    ];
    const result = buildFilenameFromLabels(veryLongLabel, "jpg");
    const baseName = result.filename.replace(".jpg", "");
    expect(baseName.length).toBeLessThanOrEqual(80);
  });
});
