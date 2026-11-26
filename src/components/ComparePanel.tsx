import { useMemo, useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Company } from "../types";
import { useChartColors } from "../theme";
import { formatDays, formatDelta, formatInt, formatMonth, formatPercent, formatUsd } from "../lib/format";
import { delta } from "../lib/table";
import { ChartDataTable } from "./ChartDataTable";
import { EmptyState } from "./states";

interface MetricRow {
  label: string;
  get: (company: Company) => number | null;
  format: (value: number | null) => string;
}

const METRICS: readonly MetricRow[] = [
  { label: "Headcount", get: (c) => c.headcount, format: formatInt },
  { label: "Open postings", get: (c) => c.openPostings, format: formatInt },
  { label: "Hires, last 12 months", get: (c) => c.hires12m, format: formatInt },
  { label: "Attrition (annual)", get: (c) => c.attritionRate, format: (v) => formatPercent(v) },
  { label: "Median time to fill", get: (c) => c.medianTimeToFillDays, format: formatDays },
  { label: "Median advertised salary", get: (c) => c.medianSalaryUsd, format: formatUsd },
  { label: "Remote share of postings", get: (c) => c.remoteShare, format: (v) => formatPercent(v, 0) },
];

export function ComparePanel({ companies }: { companies: readonly Company[] }) {
  const colors = useChartColors();

  const byName = useMemo(() => [...companies].sort((a, b) => a.name.localeCompare(b.name)), [companies]);
  const topTwo = useMemo(
    () => [...companies].sort((a, b) => b.openPostings - a.openPostings).slice(0, 2),
    [companies],
  );

  const [idA, setIdA] = useState(topTwo[0]?.id ?? "");
  const [idB, setIdB] = useState(topTwo[1]?.id ?? "");

  const a = companies.find((company) => company.id === idA);
  const b = companies.find((company) => company.id === idB);

  const controls = (
    <div className="card compare-controls">
      <label className="field">
        <span>Company A</span>
        <select value={idA} onChange={(event) => setIdA(event.target.value)}>
          {byName.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name} ({company.industry})
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        className="btn"
        onClick={() => {
          setIdA(idB);
          setIdB(idA);
        }}
      >
        Swap A and B
      </button>

      <label className="field">
        <span>Company B</span>
        <select value={idB} onChange={(event) => setIdB(event.target.value)}>
          {byName.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name} ({company.industry})
            </option>
          ))}
        </select>
      </label>
    </div>
  );

  if (a === undefined || b === undefined) {
    return (
      <>
        {controls}
        <EmptyState title="Pick two companies to compare" />
      </>
    );
  }

  const chartRows = a.monthly.map((point, index) => ({
    label: formatMonth(point.month),
    a: point.postings,
    b: b.monthly[index].postings,
  }));

  return (
    <>
      {controls}
      {a.id === b.id && <p className="note">You picked the same company twice. Choose a different one for B.</p>}

      <section className="card" aria-labelledby="compare-table-heading">
        <h2 id="compare-table-heading">Side by side</h2>
        <div className="table-wrap" role="region" aria-label="Comparison table, scrolls sideways on small screens" tabIndex={0}>
          <table>
            <caption className="sr-only">
              Comparison of {a.name} and {b.name}. Missing values are shown as n/a and have no difference.
            </caption>
            <thead>
              <tr>
                <th scope="col">Metric</th>
                <th scope="col" className="num">{a.name}</th>
                <th scope="col" className="num">{b.name}</th>
                <th scope="col" className="num">Difference (A minus B)</th>
              </tr>
            </thead>
            <tbody>
              {METRICS.map((metric) => {
                const valueA = metric.get(a);
                const valueB = metric.get(b);
                return (
                  <tr key={metric.label}>
                    <th scope="row">{metric.label}</th>
                    <td className="num">{metric.format(valueA)}</td>
                    <td className="num">{metric.format(valueB)}</td>
                    <td className="num">{formatDelta(delta(valueA, valueB), metric.format)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <figure className="card chart-card">
        <figcaption>
          <h2>Job postings by month</h2>
        </figcaption>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartRows} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
              <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={{ fill: colors.text, fontSize: 12 }} stroke={colors.grid} />
              <YAxis
                width={56}
                tick={{ fill: colors.text, fontSize: 12 }}
                stroke={colors.grid}
                tickFormatter={(value: number) => formatInt(value)}
              />
              <Tooltip
                contentStyle={{
                  background: colors.tooltipBackground,
                  border: `1px solid ${colors.tooltipBorder}`,
                  borderRadius: 8,
                }}
                labelStyle={{ color: colors.text }}
              />
              <Legend wrapperStyle={{ color: colors.text }} />
              <Line type="monotone" dataKey="a" name={`A: ${a.name}`} stroke={colors.a} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="b" name={`B: ${b.name}`} stroke={colors.b} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <ChartDataTable
          caption={`Monthly job postings for ${a.name} and ${b.name}`}
          seriesNames={[`A: ${a.name}`, `B: ${b.name}`]}
          rows={chartRows.map((row) => ({ label: row.label, values: [row.a, row.b] }))}
        />
      </figure>
    </>
  );
}
