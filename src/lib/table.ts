import type { Company, Industry, MonthlyPoint } from "../types";

export type SortKey =
  | "name"
  | "industry"
  | "country"
  | "headcount"
  | "openPostings"
  | "hires12m"
  | "attritionRate"
  | "medianTimeToFillDays"
  | "medianSalaryUsd"
  | "remoteShare";

export type SortDirection = "asc" | "desc";

export interface Filters {
  query: string;
  industry: Industry | "all";
  country: string;
  minPostings: number;
}

export const DEFAULT_FILTERS: Filters = {
  query: "",
  industry: "all",
  country: "all",
  minPostings: 0,
};

export function filterCompanies(companies: readonly Company[], filters: Filters): Company[] {
  const query = filters.query.trim().toLowerCase();
  return companies.filter(
    (company) =>
      (query === "" || company.name.toLowerCase().includes(query)) &&
      (filters.industry === "all" || company.industry === filters.industry) &&
      (filters.country === "all" || company.country === filters.country) &&
      company.openPostings >= filters.minPostings,
  );
}

/**
 * Sorts a copy of the list. Missing (null) values always go last, in both
 * directions, so incomplete rows never crowd the top of the table.
 */
export function sortCompanies(
  companies: readonly Company[],
  key: SortKey,
  direction: SortDirection,
): Company[] {
  const factor = direction === "asc" ? 1 : -1;
  return [...companies].sort((a, b) => {
    const left = a[key];
    const right = b[key];
    if (left === null && right === null) return a.name.localeCompare(b.name);
    if (left === null) return 1;
    if (right === null) return -1;
    if (typeof left === "string" && typeof right === "string") {
      return factor * left.localeCompare(right) || a.name.localeCompare(b.name);
    }
    if (typeof left === "number" && typeof right === "number") {
      return factor * (left - right) || a.name.localeCompare(b.name);
    }
    return 0;
  });
}

export function paginate<T>(items: readonly T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

export function pageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

export function definedNumbers(values: readonly (number | null)[]): number[] {
  return values.filter((value): value is number => value !== null);
}

export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

export interface Summary {
  companies: number;
  openPostings: number;
  hires12m: number;
  medianTimeToFillDays: number | null;
  medianAttritionRate: number | null;
}

export function summarize(companies: readonly Company[]): Summary {
  return {
    companies: companies.length,
    openPostings: companies.reduce((sum, company) => sum + company.openPostings, 0),
    hires12m: companies.reduce((sum, company) => sum + company.hires12m, 0),
    medianTimeToFillDays: median(definedNumbers(companies.map((c) => c.medianTimeToFillDays))),
    medianAttritionRate: median(definedNumbers(companies.map((c) => c.attritionRate))),
  };
}

/** Adds up postings and hires per month across all the given companies. */
export function aggregateMonthly(companies: readonly Company[]): MonthlyPoint[] {
  const byMonth = new Map<string, MonthlyPoint>();
  for (const company of companies) {
    for (const point of company.monthly) {
      const existing = byMonth.get(point.month);
      if (existing) {
        existing.postings += point.postings;
        existing.hires += point.hires;
      } else {
        byMonth.set(point.month, { ...point });
      }
    }
  }
  return [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month));
}

/** a minus b, or null when either value is missing. */
export function delta(a: number | null, b: number | null): number | null {
  return a === null || b === null ? null : a - b;
}
