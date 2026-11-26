import { describe, expect, it } from "vitest";
import { generateCompanies } from "../data/generate";
import { formatDelta, formatInt, formatMonth } from "./format";
import {
  aggregateMonthly,
  definedNumbers,
  delta,
  filterCompanies,
  median,
  pageCount,
  paginate,
  sortCompanies,
  summarize,
  type Filters,
} from "./table";
import type { Company } from "../types";

function makeCompany(overrides: Partial<Company> = {}): Company {
  return {
    id: "co-x",
    name: "Test Co",
    industry: "Software",
    country: "Kenya",
    headcount: 100,
    openPostings: 10,
    hires12m: 50,
    attritionRate: 10,
    medianTimeToFillDays: 30,
    medianSalaryUsd: 80000,
    remoteShare: 50,
    monthly: [
      { month: "2026-08", postings: 8, hires: 4 },
      { month: "2026-09", postings: 10, hires: 5 },
    ],
    ...overrides,
  };
}

const NO_FILTERS: Filters = { query: "", industry: "all", country: "all", minPostings: 0 };

describe("median", () => {
  it("returns the middle value for an odd count", () => {
    expect(median([5, 1, 3])).toBe(3);
  });

  it("averages the two middle values for an even count", () => {
    expect(median([4, 1, 3, 2])).toBe(2.5);
  });

  it("returns null for an empty list instead of 0", () => {
    expect(median([])).toBeNull();
  });
});

describe("definedNumbers", () => {
  it("drops null values and keeps zeros", () => {
    expect(definedNumbers([1, null, 0, 3, null])).toEqual([1, 0, 3]);
  });
});

describe("sortCompanies", () => {
  const a = makeCompany({ id: "a", name: "A", attritionRate: 5 });
  const b = makeCompany({ id: "b", name: "B", attritionRate: null });
  const c = makeCompany({ id: "c", name: "C", attritionRate: 15 });

  it("sorts ascending and puts missing values last", () => {
    expect(sortCompanies([b, c, a], "attritionRate", "asc").map((x) => x.id)).toEqual(["a", "c", "b"]);
  });

  it("sorts descending and still puts missing values last", () => {
    expect(sortCompanies([a, b, c], "attritionRate", "desc").map((x) => x.id)).toEqual(["c", "a", "b"]);
  });

  it("sorts text columns alphabetically", () => {
    const list = [makeCompany({ id: "z", name: "Zed" }), makeCompany({ id: "m", name: "Mia" })];
    expect(sortCompanies(list, "name", "asc").map((x) => x.id)).toEqual(["m", "z"]);
  });

  it("does not change the list it was given", () => {
    const input = [c, a];
    sortCompanies(input, "name", "asc");
    expect(input.map((x) => x.id)).toEqual(["c", "a"]);
  });
});

describe("filterCompanies", () => {
  const list = [
    makeCompany({ id: "1", name: "Kestrel Labs", industry: "Software", country: "Kenya", openPostings: 40 }),
    makeCompany({ id: "2", name: "Orchid Bank", industry: "Finance", country: "Germany", openPostings: 5 }),
    makeCompany({ id: "3", name: "Harbor Freight", industry: "Logistics", country: "Kenya", openPostings: 20 }),
  ];

  it("returns everything when no filter is set", () => {
    expect(filterCompanies(list, NO_FILTERS)).toHaveLength(3);
  });

  it("matches the name search regardless of case", () => {
    expect(filterCompanies(list, { ...NO_FILTERS, query: "  kESTREL " }).map((x) => x.id)).toEqual(["1"]);
  });

  it("filters by industry and by country", () => {
    expect(filterCompanies(list, { ...NO_FILTERS, industry: "Finance" }).map((x) => x.id)).toEqual(["2"]);
    expect(filterCompanies(list, { ...NO_FILTERS, country: "Kenya" }).map((x) => x.id)).toEqual(["1", "3"]);
  });

  it("applies the minimum postings filter and combines filters", () => {
    expect(filterCompanies(list, { ...NO_FILTERS, minPostings: 20 }).map((x) => x.id)).toEqual(["1", "3"]);
    expect(
      filterCompanies(list, { ...NO_FILTERS, country: "Kenya", minPostings: 30 }).map((x) => x.id),
    ).toEqual(["1"]);
  });
});

describe("pagination", () => {
  const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  it("returns the right slice for each page", () => {
    expect(paginate(items, 2, 4)).toEqual([5, 6, 7, 8]);
    expect(paginate(items, 3, 4)).toEqual([9, 10]);
  });

  it("always reports at least one page", () => {
    expect(pageCount(10, 4)).toBe(3);
    expect(pageCount(0, 4)).toBe(1);
  });
});

describe("aggregateMonthly", () => {
  it("adds up each month across companies without changing the originals", () => {
    const first = makeCompany();
    const second = makeCompany({ monthly: [{ month: "2026-09", postings: 3, hires: 1 }] });

    expect(aggregateMonthly([first, second])).toEqual([
      { month: "2026-08", postings: 8, hires: 4 },
      { month: "2026-09", postings: 13, hires: 6 },
    ]);
    expect(first.monthly[1].postings).toBe(10);
  });

  it("returns an empty list for no companies", () => {
    expect(aggregateMonthly([])).toEqual([]);
  });
});

describe("summarize", () => {
  it("totals counts and ignores missing values in medians", () => {
    const summary = summarize([
      makeCompany({ openPostings: 10, medianTimeToFillDays: 30, attritionRate: 10 }),
      makeCompany({ openPostings: 20, medianTimeToFillDays: null, attritionRate: 20 }),
      makeCompany({ openPostings: 30, medianTimeToFillDays: 50, attritionRate: null }),
    ]);
    expect(summary.companies).toBe(3);
    expect(summary.openPostings).toBe(60);
    expect(summary.medianTimeToFillDays).toBe(40);
    expect(summary.medianAttritionRate).toBe(15);
  });

  it("reports missing medians as null for an empty list", () => {
    const summary = summarize([]);
    expect(summary.companies).toBe(0);
    expect(summary.medianTimeToFillDays).toBeNull();
  });
});

describe("delta and formatting", () => {
  it("returns null when either side is missing", () => {
    expect(delta(5, null)).toBeNull();
    expect(delta(null, 5)).toBeNull();
    expect(delta(8, 5)).toBe(3);
  });

  it("never shows a number for a missing difference", () => {
    expect(formatDelta(null, formatInt)).toBe("n/a");
    expect(formatDelta(0, formatInt)).toBe("No difference");
    expect(formatDelta(1500, formatInt)).toBe("+1,500");
    expect(formatDelta(-1500, formatInt)).toBe("-1,500");
  });

  it("formats months and missing numbers", () => {
    expect(formatMonth("2026-03")).toBe("Mar 26");
    expect(formatInt(null)).toBe("n/a");
  });
});

describe("generateCompanies", () => {
  it("produces the same data for the same seed", () => {
    expect(generateCompanies(40, 7)).toEqual(generateCompanies(40, 7));
  });

  it("gives every company a unique name and twelve months of data", () => {
    const companies = generateCompanies(240);
    expect(new Set(companies.map((c) => c.name)).size).toBe(240);
    expect(companies.every((c) => c.monthly.length === 12)).toBe(true);
  });

  it("keeps open postings equal to the latest month", () => {
    const companies = generateCompanies(60);
    expect(companies.every((c) => c.openPostings === c.monthly[11].postings)).toBe(true);
  });

  it("includes some missing values, so the interface is forced to handle them", () => {
    const companies = generateCompanies(240);
    expect(companies.some((c) => c.attritionRate === null)).toBe(true);
    expect(companies.some((c) => c.attritionRate !== null)).toBe(true);
  });
});
