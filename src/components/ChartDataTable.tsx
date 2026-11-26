import { formatInt } from "../lib/format";

export interface ChartRow {
  label: string;
  values: readonly number[];
}

/** A text version of a chart, for screen readers and for anyone who wants the exact numbers. */
export function ChartDataTable({
  caption,
  seriesNames,
  rows,
}: {
  caption: string;
  seriesNames: readonly string[];
  rows: readonly ChartRow[];
}) {
  return (
    <details className="chart-data">
      <summary>View chart data as a table</summary>
      <div className="table-wrap">
        <table>
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              {seriesNames.map((name, index) => (
                <th key={`${name}-${index}`} scope="col" className="num">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                {row.values.map((value, index) => (
                  <td key={index} className="num">
                    {formatInt(value)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
