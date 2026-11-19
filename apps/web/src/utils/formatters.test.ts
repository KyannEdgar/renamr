import { describe, expect, it } from "vitest";
import {
  formatConfidence,
  formatDate,
  formatFileSize,
  truncateText,
} from "./formatters";

describe("formatters", () => {
  describe("formatFileSize", () => {
    it("formats 0 and negative bytes", () => {
      expect(formatFileSize(-10)).toBe("0 B");
      expect(formatFileSize(500)).toBe("500 B");
    });

    it("formats KB, MB, GB sizes correctly", () => {
      expect(formatFileSize(1024)).toBe("1.0 KB");
      expect(formatFileSize(1024 * 1024 * 2.5)).toBe("2.5 MB");
      expect(formatFileSize(1024 * 1024 * 1024 * 1.2)).toBe("1.2 GB");
    });
  });

  describe("formatDate", () => {
    it("formats valid ISO timestamp", () => {
      const iso = "2026-11-18T12:00:00Z";
      const formatted = formatDate(iso);
      expect(formatted).not.toBe(iso);
      expect(formatted).toContain("2026");
    });

    it("returns original string on invalid date", () => {
      expect(formatDate("not-a-date")).toBe("not-a-date");
    });
  });

  describe("formatConfidence", () => {
    it("rounds confidence to nearest integer with percent sign", () => {
      expect(formatConfidence(98.6)).toBe("99%");
      expect(formatConfidence(74.2)).toBe("74%");
    });
  });

  describe("truncateText", () => {
    it("preserves text within max length and truncates text exceeding it", () => {
      expect(truncateText("short text", 20)).toBe("short text");
      expect(truncateText("This is a very long string that should be truncated", 15)).toBe(
        "This is a very ..."
      );
      expect(truncateText("")).toBe("");
    });
  });
});
