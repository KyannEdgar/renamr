import { describe, expect, it } from "vitest";
import { brandTokens } from "./tokens";

// WCAG 2.1 relative luminance calculation
function getLuminance(hex: string): number {
  const cleanHex = hex.replace("#", "");
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function getContrastRatio(hex1: string, hex2: string): number {
  const lum1 = getLuminance(hex1);
  const lum2 = getLuminance(hex2);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("Brand Design Tokens & WCAG Contrast Verification", () => {
  it("defines the exact Renamr. brand specifications", () => {
    // Primary Brand Colors
    expect(brandTokens.name).toBe("Renamr.");
    expect(brandTokens.colors.accentPrimary).toBe("#990011"); // Primary Accent: Deep Crimson
    expect(brandTokens.colors.bgBase).toBe("#fcf6f5"); // Primary Surface: Warm Porcelain
    expect(brandTokens.colors.surfaceCard).toBe("#ffffff"); // Crisp White
    expect(brandTokens.colors.textMain).toBe("#1a1818"); // Text Main: High-contrast Charcoal
    expect(brandTokens.colors.textMuted).toBe("#6e6665"); // Text Muted: Warm Gray
    expect(brandTokens.colors.borderSubtle).toBe("#e8e1e0"); // Borders: Subtle Boundary

    // Typography Tokens
    expect(brandTokens.typography.displayFamily).toContain("Coolvetica");
    expect(brandTokens.typography.bodyFamily).toContain("Plus Jakarta Sans");
    expect(brandTokens.typography.letterSpacingDisplay).toBe("-0.024em"); // Letter-spacing tracking -24
  });

  describe("WCAG 2.1 AA and AAA Color Contrast Conformance", () => {
    it("Primary Accent (#990011) against Porcelain (#FCF6F5) exceeds WCAG AAA (7:1)", () => {
      const ratio = getContrastRatio(
        brandTokens.colors.accentPrimary,
        brandTokens.colors.bgBase
      );
      // Required for AAA normal text is >= 7.0:1
      expect(ratio).toBeGreaterThan(7.0);
    });

    it("Primary Accent (#990011) against White Card (#FFFFFF) exceeds WCAG AAA (7:1)", () => {
      const ratio = getContrastRatio(
        brandTokens.colors.accentPrimary,
        brandTokens.colors.surfaceCard
      );
      expect(ratio).toBeGreaterThan(7.0);
    });

    it("Text Main (#1A1818) against Porcelain (#FCF6F5) exceeds WCAG AAA (7:1)", () => {
      const ratio = getContrastRatio(
        brandTokens.colors.textMain,
        brandTokens.colors.bgBase
      );
      expect(ratio).toBeGreaterThan(15.0);
    });

    it("Text Muted (#6E6665) against Porcelain (#FCF6F5) meets WCAG AA (4.5:1)", () => {
      const ratio = getContrastRatio(
        brandTokens.colors.textMuted,
        brandTokens.colors.bgBase
      );
      expect(ratio).toBeGreaterThan(4.5);
    });

    it("Dark Mode Accent (#FF4D5E) against Dark Background (#121010) meets WCAG AA (4.5:1)", () => {
      const ratio = getContrastRatio(
        brandTokens.colors.dark.accentPrimary,
        brandTokens.colors.dark.bgBase
      );
      expect(ratio).toBeGreaterThan(4.5);
    });

    it("Dark Mode Text (#F5EBEA) against Dark Background (#121010) exceeds WCAG AAA (7:1)", () => {
      const ratio = getContrastRatio(
        brandTokens.colors.dark.textMain,
        brandTokens.colors.dark.bgBase
      );
      expect(ratio).toBeGreaterThan(13.0);
    });
  });
});
