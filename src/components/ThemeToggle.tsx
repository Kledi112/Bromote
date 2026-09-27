import { Moon, Sun } from "lucide-react";
import { useTheme } from "../lib/theme";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      title={isLight ? "Switch to dark mode" : "Switch to light mode"}
      className={`flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--accent)]/30 bg-[var(--surface)] text-[var(--ink)]/70 transition-colors hover:bg-[var(--accent)]/15 hover:text-[var(--ink)] ${className}`}
    >
      {isLight ? (
        <Moon className="h-[17px] w-[17px]" aria-hidden="true" />
      ) : (
        <Sun className="h-[17px] w-[17px]" aria-hidden="true" />
      )}
    </button>
  );
}
