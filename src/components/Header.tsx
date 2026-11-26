import { useTheme } from "../theme";

export function Header() {
  const { theme, toggleTheme } = useTheme();
  return (
    <header className="app-header">
      <div>
        <h1>Workforce Explorer</h1>
        <p className="muted">
          Sample dataset: 240 synthetic companies, Oct 2025 to Sep 2026. Not real company data.
        </p>
      </div>
      <button type="button" className="btn" onClick={toggleTheme} aria-pressed={theme === "dark"}>
        Dark mode
      </button>
    </header>
  );
}
