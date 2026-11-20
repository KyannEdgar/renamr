import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
      className="p-2 rounded-full border border-black/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.05] hover:bg-white/80 dark:hover:bg-white/10 hover:border-primary-neon/50 text-text transition-all duration-200 flex items-center justify-center cursor-pointer shadow-sm active:scale-95"
      title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
    >
      {theme === "light" ? (
        <Moon className="w-4 h-4 text-slate-700 hover:text-primary transition-colors" />
      ) : (
        <Sun className="w-4 h-4 text-amber-400 hover:text-amber-300 transition-colors" />
      )}
    </button>
  );
}
