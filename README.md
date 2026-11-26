# Workforce Explorer

A small hiring-data dashboard built with React, strict TypeScript, Vite and Recharts.
Built as the build task for the Revelio Labs Frontend Engineer (intern) role through AkiraChix Studio.

- **Live demo:** _add your Vercel link here_
- **Code:** _add this repository's link here_

## What it does

**Overview**
- Filter 240 companies by name, industry, country and minimum open postings.
- Summary cards and a monthly postings and hires chart that both update with the filters.
- A sortable table with pagination (15 rows per page). Click a column heading to sort, click again to reverse.

**Compare**
- Pick any two companies and see their metrics side by side, with the difference (A minus B) and a monthly postings chart for both.

**States and extras**
- Loading, empty and error states, with a Try again button on errors.
- A "Simulate the data service" control (Normal, Slow, Error, No data) so every state can be seen without a backend.
- Dark mode, remembered between visits and defaulting to the system setting.
- Works at phone width. Wide tables scroll sideways inside their own box, and the company column stays in view.

## About the data (please read)

The data is **synthetic**. It is generated in `src/data/generate.ts` from a fixed random seed, so everyone sees the same numbers. Company names are invented, and the figures describe no real company or real hiring trend. This is a sample dataset for demonstrating the interface, not Revelio data.

About 10 to 15 percent of the optional fields (attrition, time to fill, salary, remote share) are left empty on purpose, so the interface has to show how it handles incomplete data.

## Choices I made and why

- **Missing data is `null`, never `0`.** A zero would look like a real measurement. Missing values show as "n/a", sort to the bottom in both directions, are left out of medians, and the Compare view shows "n/a" instead of a made-up difference.
- **Logic lives in plain functions** (`src/lib/table.ts`): filtering, sorting, pagination, medians, monthly totals. They are easy to test without rendering anything, and the components stay small.
- **TanStack Query for the data request.** It gives loading, error and retry states and request cancellation, instead of hand-written flags. `src/api.ts` is a stand-in for a real API call: it waits, and can be told to be slow, fail or return nothing.
- **Strict TypeScript, no `any`.** Sort columns are a union type, the industry filter is checked with a type guard instead of a cast, and fields that can be missing are typed `number | null` so the compiler forces every use to handle that.
- **Charts have a text version.** Under each chart, "View chart data as a table" shows the exact numbers, for screen reader users and for anyone who wants to check a value.
- **Accessibility basics.** A skip link, labelled inputs, sort buttons with `aria-sort`, visible keyboard focus, live regions for result counts, and colours chosen with contrast in mind. I have not run an automated accessibility audit yet.
- **Theme in one place.** Colours are CSS variables, and the chart colours come from the same theme setting so charts follow dark mode.

## Run it

```bash
npm install
npm run dev        # local development
npm test           # unit tests for the filtering, sorting and statistics logic
npm run build      # type-check, then production build
```

## Testing

`src/lib/table.test.ts` has unit tests (Vitest) for sorting with missing values, filters, pagination, medians, monthly totals, difference formatting and the data generator. There are no component or browser tests yet.

## What I would improve next

- **Virtualise the table** (for example with TanStack Virtual) and move filtering and sorting to the server, so it stays fast with hundreds of thousands of rows. Pagination is enough for 240 rows, not for a real terminal.
- **Component and end-to-end tests:** React Testing Library for the table and filters, Playwright for the main flows and screenshots.
- **A searchable company picker** in Compare. A plain dropdown is long with 240 companies.
- **Keep filters, sort and compared companies in the URL** so a view can be shared as a link.
- **Compare roles or skills**, not only companies, and mark missing months on the charts.
- **Run an accessibility audit** with axe and a screen reader, then fix what it finds.
- **Replace the stand-in API** with a real endpoint, agree its shape with the backend team, and add request caching rules.
