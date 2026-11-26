export const INDUSTRIES = [
  "Software",
  "Finance",
  "Healthcare",
  "Retail",
  "Manufacturing",
  "Energy",
  "Education",
  "Logistics",
] as const;

export type Industry = (typeof INDUSTRIES)[number];

export interface MonthlyPoint {
  /** ISO year-month, for example "2026-03". */
  month: string;
  postings: number;
  hires: number;
}

export interface Company {
  id: string;
  name: string;
  industry: Industry;
  country: string;
  headcount: number;
  openPostings: number;
  hires12m: number;
  /** Annual attrition in percent. null means the value was not reported. */
  attritionRate: number | null;
  /** Median days from posting to accepted offer. null means not reported. */
  medianTimeToFillDays: number | null;
  /** Median advertised salary in USD. null means not reported. */
  medianSalaryUsd: number | null;
  /** Share of postings that are remote, in percent. null means not reported. */
  remoteShare: number | null;
  monthly: MonthlyPoint[];
}

/** Lets reviewers see how the UI behaves when the data service misbehaves. */
export type SimulationMode = "normal" | "slow" | "error" | "empty";
