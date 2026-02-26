# IATI Data Quality Dashboard

A Next.js dashboard that visualises RAG-rated data quality metrics for IATI activities, fetched from the backend [iati-cloud.dqa](https://github.com/zimmerman-team/iati-cloud.dqa).

---

## Overview

The dashboard assesses IATI activity data against a set of attribute and document validation rules and presents the results as:

- **RAG donut charts** — Overall, Organisational Data, Programme Data, and Document Publication ratings
- **Programme Attributes table** — per-attribute pass/fail percentages (title, description, dates, sector, location, participating organisations)
- **Document Publication table** — business case, logical framework, and annual review compliance rates
- **Organisation summary** — active programme/project counts and total budget for the current financial year
- **Failed Activities table** — searchable, filterable list of all activities with at least one failing check, with per-check failure messages

Filters at the top of the page (organisation, country/region, sector) drive the data query via URL search params; the page re-fetches server-side on every change.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14.2 (App Router) |
| Language | TypeScript 5, React 18 |
| Styling | styled-components v6 |
| Charts | recharts v2 |
| Runtime | Node.js 20 |
| Container | Docker (multi-stage Alpine build) |

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Local development

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.staging.example .env
# Edit .env and set DQA_API_URL and DQA_API_KEY

# 3. Start the dev server
npm run dev
# → http://localhost:3000
```

### Build for production

```bash
npm run build
npm run start
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DQA_API_URL` | Yes | Base URL of the DQA backend API |
| `DQA_API_KEY` | Yes | API key sent in the `Authorization` header |
| `STAGING_PORT` | No (Docker only) | Host port for the staging container (default: `8080`) |

Copy `.env.staging.example` as a starting point — it documents all variables with comments.

---

## Docker / Staging Deployment

The repository includes a three-stage `Dockerfile` (deps → builder → minimal Alpine runner) and a `docker-compose.yml`.

```bash
# Start (builds if image doesn't exist)
docker compose up -d --build

# Access at http://<server-ip>:3001   (or the port mapped in docker-compose.yml)

# Stop and remove containers
docker compose down

# Force a clean rebuild
docker compose build --no-cache && docker compose up -d
```

Environment variables for the container are read from `.env.staging` at runtime (not baked into the image). The compose file uses `required: false` so it starts cleanly even without that file.

---

## Architecture

```
page.tsx (server component)
  └── getDQAData(organisation, { countries, sectors })   ← src/lib/data.ts
        └── POST /dqa  (DQA_API_URL, DQA_API_KEY)
              └── DQAResponse
  └── <Dashboard data={...} />  (client component)
        ├── <FilterBar />          — reads/writes URL search params
        ├── <RagSection />         — computes + renders 4 donut charts
        ├── <AttributesTable />    — programme attribute pass rates, clickable filter
        ├── <SummaryCard />        — programmes, projects, total budget
        ├── <DocumentTable />      — document publication rates, clickable filter
        └── <FailedActivitiesTable /> — filtered/searchable activity failure list
```

**Filter flow:** FilterBar updates URL params via `router.replace`. Next.js re-renders the server component with the new `searchParams`, which calls `getDQAData` again with the selected filters. No client-side data fetching.

**Styled-components SSR:** `src/lib/registry.tsx` implements the server-side style injection required by Next.js App Router. Applied in `src/app/layout.tsx`.

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout — styled-components SSR registry
│   ├── page.tsx            # Server entry point — fetches data, passes to Dashboard
│   └── globals.css
├── components/
│   ├── Dashboard.tsx       # Top-level client component, owns filter state
│   ├── FilterBar.tsx       # Organisation / Country / Sector dropdowns
│   ├── RagSection.tsx      # 4 donut charts + RAG computation
│   ├── DonutChart.tsx      # Single recharts PieChart ring
│   ├── AttributesTable.tsx # Programme attributes with click-to-filter
│   ├── DocumentTable.tsx   # Document publication with click-to-filter
│   ├── SummaryCard.tsx     # Active programmes/projects/budget
│   ├── FailedActivitiesTable.tsx  # Failed activities, search + filter
│   └── RulesModal.tsx      # Popup: full validation rule reference
├── lib/
│   ├── data.ts             # getDQAData() — swap body to switch data source
│   └── registry.tsx        # styled-components SSR registry
└── types/
    └── index.ts            # TypeScript interfaces mirroring apispec.json
```

---

## Switching to a Different Data Source

All data loading is isolated in `src/lib/data.ts`. The `getDQAData()` function currently calls the DQA API. To use a local JSON file instead (e.g., for offline development), replace the function body with:

```typescript
const mod = await import('../../path/to/example_data.json')
return mod.default as unknown as DQAResponse
```

The TODO comment in that file shows the full API call signature for reference.

---

## Notes

_This project was co-developed with AI to accelerate feature delivery. All code has been manually reviewed and tested for quality._

The FilterBar is currently hard-coded for specific organisations and countries, as it is just to display the output of the DQA.