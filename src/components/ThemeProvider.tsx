"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type ValeraTheme = "dark" | "light";

interface ThemeContextValue {
  theme: ValeraTheme;
  toggleTheme: () => void;
  setTheme: (theme: ValeraTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  toggleTheme: () => {},
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ValeraTheme>("dark");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("valera_theme") as ValeraTheme | null;
      const initial: ValeraTheme = saved === "light" ? "light" : "dark";
      setThemeState(initial);
      document.documentElement.setAttribute("data-theme", initial);
    } catch {
      document.documentElement.setAttribute("data-theme", "dark");
    }
  }, []);

  function setTheme(next: ValeraTheme) {
    setThemeState(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("valera_theme", next);
    } catch {
      // ignore storage errors
    }
  }

  function toggleTheme() {
    setTheme(theme === "dark" ? "light" : "dark");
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
