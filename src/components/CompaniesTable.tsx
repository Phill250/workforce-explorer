import { useEffect, useMemo, useState } from "react";
import type { Company } from "../types";
import { formatDays, formatInt, formatPercent, formatUsd } from "../lib/format";
import { pageCount, paginate, sortCompanies, type SortDirection, type SortKey } from "../lib/table";
import { EmptyState } from "./states";

const PAGE_SIZE = 15;

interface Column {
  key: SortKey;
  label: string;
  numeric: boolean;
  render: (company: Company) => string;
}

const COLUMNS: readonly Column[] = [
  { key: "name", label: "Company", numeric: false, render: (c) => c.name },
  { key: "industry", label: "Industry", numeric: false, render: (c) => c.industry },
  { key: "country", label: "Country", numeric: false, render: (c) => c.country },
  { key: "headcount", label: "Headcount", numeric: true, render: (c) => formatInt(c.headcount) },
  { key: "openPostings", label: "Open postings", numeric: true, render: (c) => formatInt(c.openPostings) },
  { key: "hires12m", label: "Hires (12 mo)", numeric: true, render: (c) => formatInt(c.hires12m) },
  { key: "attritionRate", label: "Attrition", numeric: true, render: (c) => formatPercent(c.attritionRate) },
  { key: "medianTimeToFillDays", label: "Time to fill", numeric: true, render: (c) => formatDays(c.medianTimeToFillDays) },
  { key: "medianSalaryUsd", label: "Median salary", numeric: true, render: (c) => formatUsd(c.medianSalaryUsd) },
  { key: "remoteShare", label: "Remote", numeric: true, render: (c) => formatPercent(c.remoteShare, 0) },
];

const TEXT_COLUMNS: readonly SortKey[] = ["name", "industry", "country"];

function ariaSort(active: boolean, direction: SortDirection): "ascending" | "descending" | "none" {
  if (!active) return "none";
  return direction === "asc" ? "ascending" : "descending";
}

export function CompaniesTable({ companies }: { companies: readonly Company[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("openPostings");
  const [direction, setDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(1);

  // A new set of results should start on the first page.
  useEffect(() => {
    setPage(1);
  }, [companies]);

  const sorted = useMemo(() => sortCompanies(companies, sortKey, direction), [companies, sortKey, direction]);
  const totalPages = pageCount(sorted.length, PAGE_SIZE);
  const currentPage = Math.min(page, totalPages);
  const rows = paginate(sorted, currentPage, PAGE_SIZE);

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setDirection((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setDirection(TEXT_COLUMNS.includes(key) ? "asc" : "desc");
    }
    setPage(1);
  }

  if (companies.length === 0) {
    return (
      <EmptyState title="No companies match these filters">
        Try removing a filter or searching for a different name.
      </EmptyState>
    );
  }

  const first = (currentPage - 1) * PAGE_SIZE + 1;
  const last = Math.min(currentPage * PAGE_SIZE, sorted.length);

  return (
    <div>
      <div className="table-wrap" role="region" aria-label="Companies table, scrolls sideways on small screens" tabIndex={0}>
        <table>
          <caption className="sr-only">
            Companies and their hiring metrics. Column headings are buttons that sort the table.
          </caption>
          <thead>
            <tr>
              {COLUMNS.map((column, index) => {
                const active = column.key === sortKey;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    className={`${column.numeric ? "num" : ""} ${index === 0 ? "sticky-col" : ""}`.trim()}
                    aria-sort={ariaSort(active, direction)}
                  >
                    <button type="button" className="sort-btn" onClick={() => handleSort(column.key)}>
                      {column.label}
                      <span aria-hidden="true">{active ? (direction === "asc" ? "▲" : "▼") : ""}</span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((company) => (
              <tr key={company.id}>
                {COLUMNS.map((column, index) =>
                  index === 0 ? (
                    <th key={column.key} scope="row" className="sticky-col">
                      {column.render(company)}
                    </th>
                  ) : (
                    <td key={column.key} className={column.numeric ? "num" : undefined}>
                      {column.render(company)}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <nav className="pagination" aria-label="Table pages">
        <span aria-live="polite">
          Showing {formatInt(first)} to {formatInt(last)} of {formatInt(sorted.length)}
        </span>
        <div className="pagination-buttons">
          <button type="button" className="btn" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>
            Previous
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            className="btn"
            disabled={currentPage >= totalPages}
            onClick={() => setPage(currentPage + 1)}
          >
            Next
          </button>
        </div>
      </nav>
    </div>
  );
}
