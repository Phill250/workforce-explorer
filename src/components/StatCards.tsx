import { formatDays, formatInt, formatPercent } from "../lib/format";
import type { Summary } from "../lib/table";

export function StatCards({ summary }: { summary: Summary }) {
  const items: readonly { label: string; value: string }[] = [
    { label: "Companies", value: formatInt(summary.companies) },
    { label: "Open postings", value: formatInt(summary.openPostings) },
    { label: "Hires, last 12 months", value: formatInt(summary.hires12m) },
    { label: "Median time to fill", value: formatDays(summary.medianTimeToFillDays) },
    { label: "Median attrition", value: formatPercent(summary.medianAttritionRate) },
  ];

  return (
    <dl className="stat-grid">
      {items.map((item) => (
        <div className="stat" key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
