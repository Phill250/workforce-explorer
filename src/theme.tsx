import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readInitialTheme(): Theme {
  try {
    const saved = window.localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Storage can be blocked; fall back to the system preference.
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem("theme", theme);
    } catch {
      // Ignore: the choice just will not persist.
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }, []);

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context === null) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}

export interface ChartColors {
  a: string;
  b: string;
  grid: string;
  text: string;
  tooltipBackground: string;
  tooltipBorder: string;
}

const CHART_COLORS: Record<Theme, ChartColors> = {
  light: {
    a: "#2563eb",
    b: "#c2410c",
    grid: "#d8dee8",
    text: "#475569",
    tooltipBackground: "#ffffff",
    tooltipBorder: "#d8dee8",
  },
  dark: {
    a: "#60a5fa",
    b: "#fbbf24",
    grid: "#27344f",
    text: "#9fb0c8",
    tooltipBackground: "#111a2e",
    tooltipBorder: "#27344f",
  },
};

/** Chart libraries draw with inline colours, so they read the theme from here. */
export function useChartColors(): ChartColors {
  return CHART_COLORS[useTheme().theme];
}
