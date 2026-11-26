const integerFormat = new Intl.NumberFormat("en-US");
const usdFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const MISSING = "n/a";

export function formatInt(value: number | null): string {
  return value === null ? MISSING : integerFormat.format(value);
}

export function formatPercent(value: number | null, digits = 1): string {
  return value === null ? MISSING : `${value.toFixed(digits)}%`;
}

export function formatDays(value: number | null): string {
  return value === null ? MISSING : `${integerFormat.format(value)} days`;
}

export function formatUsd(value: number | null): string {
  return value === null ? MISSING : usdFormat.format(value);
}

/** "2026-03" becomes "Mar 26". */
export function formatMonth(month: string): string {
  const [year, monthNumber] = month.split("-");
  const name = MONTH_NAMES[Number(monthNumber) - 1] ?? month;
  return `${name} ${year.slice(2)}`;
}

/**
 * Formats a difference between two values. Returns "n/a" when either side was
 * missing, so the interface never shows a made-up number.
 */
export function formatDelta(diff: number | null, format: (value: number | null) => string): string {
  if (diff === null) return MISSING;
  if (diff === 0) return "No difference";
  return `${diff > 0 ? "+" : "-"}${format(Math.abs(diff))}`;
}
