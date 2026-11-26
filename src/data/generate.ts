import { INDUSTRIES, type Company, type Industry, type MonthlyPoint } from "../types";

/**
 * Small seeded random number generator (mulberry32).
 * A fixed seed means every visitor, and every test run, sees the same dataset.
 */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rng = () => number;

const FIRST_WORDS: readonly string[] = [
  "Kestrel", "Orchid", "Harbor", "Juniper", "Summit", "Alder", "Cobalt", "Fennel",
  "Granite", "Lumen", "Marlow", "Nimbus", "Onyx", "Pelican", "Quarry", "Rowan",
  "Saffron", "Tamarind", "Umber", "Verity", "Willow", "Yarrow", "Zephyr", "Arbor",
  "Birch", "Cedar", "Dune", "Ember", "Flint", "Glade", "Heron", "Indigo",
  "Jasper", "Kite", "Larch", "Maple", "Nectar", "Opal", "Pine", "Quill",
];

const SECOND_WORDS: Record<Industry, readonly string[]> = {
  Software: ["Labs", "Systems", "Cloud", "Analytics", "Works", "Digital"],
  Finance: ["Capital", "Partners", "Trust", "Bank", "Holdings", "Credit"],
  Healthcare: ["Health", "Clinic", "Biosciences", "Care", "Pharma", "Medical"],
  Retail: ["Stores", "Goods", "Market", "Outfitters", "Trading", "Supply"],
  Manufacturing: ["Industries", "Works", "Fabrication", "Components", "Foundry", "Tooling"],
  Energy: ["Power", "Renewables", "Grid", "Fuel", "Solar", "Energy"],
  Education: ["Academy", "Institute", "Learning", "College", "Schools", "Press"],
  Logistics: ["Freight", "Logistics", "Shipping", "Transit", "Cargo", "Couriers"],
};

const COUNTRIES: readonly string[] = [
  "United States",
  "United Kingdom",
  "Germany",
  "India",
  "Kenya",
  "Brazil",
  "Canada",
  "Singapore",
];

function pick<T>(rng: Rng, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)];
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/** Returns null with the given probability, to model values a company did not report. */
function maybe(rng: Rng, missingChance: number, make: () => number): number | null {
  return rng() < missingChance ? null : make();
}

function uniqueName(rng: Rng, industry: Industry, used: Set<string>): string {
  for (;;) {
    const name = `${pick(rng, FIRST_WORDS)} ${pick(rng, SECOND_WORDS[industry])}`;
    if (!used.has(name)) {
      used.add(name);
      return name;
    }
  }
}

/** The twelve months from Oct 2025 to Sep 2026 as "YYYY-MM" strings. */
export function lastTwelveMonths(): string[] {
  const months: string[] = [];
  let year = 2025;
  let month = 10;
  for (let i = 0; i < 12; i += 1) {
    months.push(`${year}-${String(month).padStart(2, "0")}`);
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return months;
}

/**
 * Builds a synthetic hiring dataset. Company names are invented and the numbers
 * describe no real company. A share of the optional fields is left null on purpose
 * so the interface has to cope with incomplete data.
 */
export function generateCompanies(count: number, seed = 20261005): Company[] {
  const rng = mulberry32(seed);
  const months = lastTwelveMonths();
  const usedNames = new Set<string>();
  const companies: Company[] = [];

  for (let i = 0; i < count; i += 1) {
    const industry = pick(rng, INDUSTRIES);
    const name = uniqueName(rng, industry, usedNames);
    const headcount = Math.round(200 * Math.pow(60, rng()));
    const basePostings = headcount * (0.01 + rng() * 0.03);
    const slope = (rng() - 0.4) * 0.6;

    const monthly: MonthlyPoint[] = months.map((month, index) => {
      const progress = index / (months.length - 1);
      const postings = Math.max(
        1,
        Math.round(basePostings * (1 + slope * progress) * (0.85 + rng() * 0.3)),
      );
      const hires = Math.max(0, Math.round(postings * (0.35 + rng() * 0.3)));
      return { month, postings, hires };
    });

    const latest = monthly[monthly.length - 1];

    companies.push({
      id: `co-${String(i + 1).padStart(3, "0")}`,
      name,
      industry,
      country: pick(rng, COUNTRIES),
      headcount,
      openPostings: latest.postings,
      hires12m: monthly.reduce((sum, point) => sum + point.hires, 0),
      attritionRate: maybe(rng, 0.12, () => round1(6 + rng() * 22)),
      medianTimeToFillDays: maybe(rng, 0.1, () => Math.round(18 + rng() * 50)),
      medianSalaryUsd: maybe(rng, 0.15, () => Math.round((45000 + rng() * 120000) / 1000) * 1000),
      remoteShare: maybe(rng, 0.1, () => Math.round(rng() * 100)),
      monthly,
    });
  }

  return companies;
}
