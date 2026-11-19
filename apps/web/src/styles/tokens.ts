/**
 * Brand Identity & Visual Design Tokens for "Renamr."
 * Single source of truth for programmatic styling, theme constants, and tests.
 */

export const brandTokens = {
  name: "Renamr.",
  period: ".",
  colors: {
    accentPrimary: "#990011", // Deep Crimson / Burgundy Wine
    accentHover: "#7d000e",
    accentActive: "#5f000b",
    accentSubtle: "rgba(153, 0, 17, 0.08)",
    accentFocus: "rgba(153, 0, 17, 0.25)",

    // Surfaces & Backgrounds
    bgBase: "#fcf6f5", // Warm Porcelain
    surfaceCard: "#ffffff", // Crisp White
    surfaceElevated: "#ffffff",

    // Typography & Neutrals
    textMain: "#1a1818", // High-contrast Charcoal
    textMuted: "#6e6665", // Warm Gray
    textSubtle: "#998e8d",
    textInverse: "#ffffff",

    // Borders & Dividers
    borderSubtle: "#e8e1e0", // Subtle Boundary Border
    borderHover: "#c4b8b6",

    // Semantic Status
    statusSuccessBg: "#ecfdf5",
    statusSuccessText: "#065f46",
    statusWarningBg: "#fffbeb",
    statusWarningText: "#92400e",
    statusErrorBg: "#fef2f2",
    statusErrorText: "#990011",

    // Dark Mode Tokens
    dark: {
      accentPrimary: "#ff4d5e",
      accentHover: "#ff6b79",
      accentSubtle: "rgba(255, 77, 94, 0.12)",
      bgBase: "#121010",
      surfaceCard: "#1c1919",
      surfaceElevated: "#242020",
      textMain: "#f5ebea",
      textMuted: "#a39998",
      borderSubtle: "#2e2828",
      borderHover: "#483f3e",
    },
  },
  typography: {
    displayFamily: '"Coolvetica", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    bodyFamily: '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    letterSpacingDisplay: "-0.024em", // tracking -24
    letterSpacingTight: "-0.015em",
    letterSpacingNormal: "0em",
  },
  elevation: {
    shadowCard: "0 1px 3px rgba(26, 24, 24, 0.04), 0 4px 12px rgba(26, 24, 24, 0.02)",
    shadowHover: "0 4px 12px rgba(153, 0, 17, 0.06), 0 12px 28px rgba(26, 24, 24, 0.05)",
    shadowFloat: "0 12px 32px rgba(26, 24, 24, 0.08)",
  },
} as const;
