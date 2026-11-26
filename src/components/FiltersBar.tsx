import { INDUSTRIES } from "../types";
import { DEFAULT_FILTERS, type Filters } from "../lib/table";

function isIndustryFilter(value: string): value is Filters["industry"] {
  return value === "all" || (INDUSTRIES as readonly string[]).includes(value);
}

export function FiltersBar({
  filters,
  countries,
  onChange,
}: {
  filters: Filters;
  countries: readonly string[];
  onChange: (next: Filters) => void;
}) {
  return (
    <form
      className="card filters"
      role="search"
      aria-label="Filter companies"
      onSubmit={(event) => event.preventDefault()}
    >
      <label className="field">
        <span>Search by name</span>
        <input
          type="search"
          value={filters.query}
          placeholder="For example: Kestrel"
          onChange={(event) => onChange({ ...filters, query: event.target.value })}
        />
      </label>

      <label className="field">
        <span>Industry</span>
        <select
          value={filters.industry}
          onChange={(event) => {
            const value = event.target.value;
            if (isIndustryFilter(value)) onChange({ ...filters, industry: value });
          }}
        >
          <option value="all">All industries</option>
          {INDUSTRIES.map((industry) => (
            <option key={industry} value={industry}>
              {industry}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Country</span>
        <select
          value={filters.country}
          onChange={(event) => onChange({ ...filters, country: event.target.value })}
        >
          <option value="all">All countries</option>
          {countries.map((country) => (
            <option key={country} value={country}>
              {country}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Minimum open postings</span>
        <input
          type="number"
          min={0}
          step={5}
          value={filters.minPostings}
          onChange={(event) => {
            const value = Number(event.target.value);
            onChange({ ...filters, minPostings: Number.isFinite(value) && value >= 0 ? value : 0 });
          }}
        />
      </label>

      <button type="button" className="btn" onClick={() => onChange(DEFAULT_FILTERS)}>
        Reset filters
      </button>
    </form>
  );
}
