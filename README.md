# FileSure — Company Story & Financial Intelligence Platform

Frontend-only dashboard (**React + TypeScript + Vite + Tailwind CSS**) converting MCA-style company filings from `frontend/src/data/filings.json` into a chronological, auditable company story.

## Project Structure

```text
filesure_project/
├── ai-chats/        # Raw unedited Markdown (.md) AI conversation exports
├── documents/       # Product specs, Stitch HTML exports, and original filings.json
├── frontend/        # Self-contained React + TypeScript + Vite dashboard app
│   └── src/data/filings.json
├── tests/e2e/       # End-to-end test placeholder
├── .gitignore
└── package.json
```

## Run Locally

```bash
npm run dev        # Start Vite dev server at http://localhost:5173/
npm run typecheck  # Typecheck frontend
npm run build      # Typecheck + production build into frontend/dist/
npm run preview    # Preview production build
```

## Screens

- `#overview` — Company Overview
- `#financial-performance` — Financial Performance
- `#data-insights` — Data Insights & Anomalies
- `#company-timeline` — Company Timeline
- `#filing-history` — Filing History (with source record inspector drawer)
- `#company-profile` — Company Profile & Methodology
