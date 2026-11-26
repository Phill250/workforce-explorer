import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MonthlyPoint } from "../types";
import { useChartColors } from "../theme";
import { formatInt, formatMonth } from "../lib/format";
import { ChartDataTable } from "./ChartDataTable";
import { EmptyState } from "./states";

export function TrendChart({ monthly }: { monthly: readonly MonthlyPoint[] }) {
  const colors = useChartColors();

  if (monthly.length === 0) {
    return <EmptyState title="No trend to show">No companies match the current filters.</EmptyState>;
  }

  const data = monthly.map((point) => ({
    label: formatMonth(point.month),
    postings: point.postings,
    hires: point.hires,
  }));

  return (
    <figure className="card chart-card">
      <figcaption>
        <h2>Postings and hires by month</h2>
        <p className="muted">Totals across the companies that match the filters.</p>
      </figcaption>

      <div className="chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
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
            <Line type="monotone" dataKey="postings" name="Job postings" stroke={colors.a} strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="hires" name="Hires" stroke={colors.b} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <ChartDataTable
        caption="Job postings and hires for each month"
        seriesNames={["Job postings", "Hires"]}
        rows={data.map((row) => ({ label: row.label, values: [row.postings, row.hires] }))}
      />
    </figure>
  );
}
