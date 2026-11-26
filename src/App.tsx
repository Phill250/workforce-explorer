import { useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchCompanies } from "./api";
import type { Company, SimulationMode } from "./types";
import { DEFAULT_FILTERS, aggregateMonthly, filterCompanies, summarize, type Filters } from "./lib/table";
import { formatInt } from "./lib/format";
import { Header } from "./components/Header";
import { DemoControls } from "./components/DemoControls";
import { FiltersBar } from "./components/FiltersBar";
import { StatCards } from "./components/StatCards";
import { TrendChart } from "./components/TrendChart";
import { CompaniesTable } from "./components/CompaniesTable";
import { ComparePanel } from "./components/ComparePanel";
import { EmptyState, ErrorState, LoadingState } from "./components/states";

type View = "overview" | "compare";

// A stable empty list keeps the memoised calculations below from re-running on every render.
const NO_COMPANIES: Company[] = [];

export default function App() {
  const [mode, setMode] = useState<SimulationMode>("normal");
  const [view, setView] = useState<View>("overview");
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

  const query = useQuery<Company[], Error>({
    queryKey: ["companies", mode],
    queryFn: ({ signal }) => fetchCompanies(mode, signal),
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });

  const companies = query.data ?? NO_COMPANIES;
  const filtered = useMemo(() => filterCompanies(companies, filters), [companies, filters]);
  const summary = useMemo(() => summarize(filtered), [filtered]);
  const monthly = useMemo(() => aggregateMonthly(filtered), [filtered]);
  const countries = useMemo(() => [...new Set(companies.map((c) => c.country))].sort(), [companies]);

  let content: ReactNode;
  if (query.isPending) {
    content = <LoadingState label="Loading company data..." />;
  } else if (query.isError) {
    content = (
      <ErrorState
        message={query.error?.message ?? "Unknown error"}
        onRetry={() => void query.refetch()}
        retrying={query.isFetching}
      />
    );
  } else if (companies.length === 0) {
    content = (
      <EmptyState
        title="No company data available"
        action={
          <button type="button" className="btn btn-primary" onClick={() => setMode("normal")}>
            Load the sample data
          </button>
        }
      >
        The data service returned no companies.
      </EmptyState>
    );
  } else if (view === "compare") {
    content = <ComparePanel companies={companies} />;
  } else {
    content = (
      <>
        <FiltersBar filters={filters} countries={countries} onChange={setFilters} />
        <p className="result-count" aria-live="polite">
          Showing {formatInt(filtered.length)} of {formatInt(companies.length)} companies
        </p>
        <StatCards summary={summary} />
        <TrendChart monthly={monthly} />
        <section className="card" aria-labelledby="table-heading">
          <h2 id="table-heading">Companies</h2>
          <CompaniesTable companies={filtered} />
        </section>
      </>
    );
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <div className="container">
        <Header />
        <div className="toolbar">
          <div className="view-switch" role="group" aria-label="Choose a view">
            <button type="button" className="btn" aria-pressed={view === "overview"} onClick={() => setView("overview")}>
              Overview
            </button>
            <button type="button" className="btn" aria-pressed={view === "compare"} onClick={() => setView("compare")}>
              Compare two companies
            </button>
          </div>
          <DemoControls mode={mode} onChange={setMode} />
        </div>
        <main id="main" tabIndex={-1} className="stack">
          {content}
        </main>
      </div>
    </>
  );
}
