"use client";

import { Moon, Sun } from "lucide-react";
import { useValeraTheme } from "./ThemeProvider";

export function ThemeToggleButton() {
  const { theme, toggleTheme } = useValeraTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to Warm Ivory Light Mode" : "Switch to Deep Forest Dark Mode"}
      title={isDark ? "Light Mode (Ivory)" : "Dark Mode (Evening)"}
      className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition sm:min-h-[38px] sm:px-3 sm:py-1.5 ${
        isDark
          ? "border-[#C5A373]/45 bg-[#172820] text-[#F7F3EA] hover:border-[#E2C188]"
          : "border-[#172820]/20 bg-[#F7F3EA] text-[#172820] hover:border-[#947347]"
      }`}
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-[#E2C188]" />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-[#947347]" />
          <span className="hidden sm:inline">Dark</span>
        </>
      )}
    </button>
  );
}
