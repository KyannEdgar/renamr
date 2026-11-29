import { useContext } from "react";
import { ThemeContext } from "../contexts/ThemeContext";
import type { Theme, ThemeContextValue } from "../types";

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

/**
 * Returns the active theme without throwing when rendered standalone in unit tests
 * outside ThemeProvider.
 */
export function useOptionalTheme(): Theme {
  const context = useContext(ThemeContext);
  if (context) return context.theme;
  if (typeof document !== "undefined") {
    return document.documentElement.getAttribute("data-theme") === "dark"
      ? "dark"
      : "light";
  }
  return "light";
}
