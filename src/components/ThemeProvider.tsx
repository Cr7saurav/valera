"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type ValeraTheme = "light" | "dark";

interface ThemeContextValue {
  theme: ValeraTheme;
  toggleTheme: () => void;
  setTheme: (theme: ValeraTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
  setTheme: () => {},
});

/**
 * Defaults to "light" (Royal Ivory #F7F3EA + Imperial Burgundy #310D19 Heritage Day Palette)
 * with toggle to "dark" (Deep Oxblood #230811 + Imperial Burgundy Evening Salon).
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ValeraTheme>("light");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("lr_theme") as ValeraTheme | null;
      const initial: ValeraTheme = saved === "dark" ? "dark" : "light";
      setThemeState(initial);
      document.documentElement.setAttribute("data-theme", initial);
    } catch {
      document.documentElement.setAttribute("data-theme", "light");
    }
  }, []);

  function setTheme(next: ValeraTheme) {
    setThemeState(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("lr_theme", next);
    } catch {
      // ignore storage errors
    }
  }

  function toggleTheme() {
    setTheme(theme === "light" ? "dark" : "light");
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useValeraTheme() {
  return useContext(ThemeContext);
}
