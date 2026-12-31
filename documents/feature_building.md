# FileSure — Feature Building Plan

**Product:** FileSure — Company Story & Financial Intelligence Platform  
**Document:** Feature-by-feature implementation roadmap  
**Version:** 1.0  
**Date:** 31 December 2026

---

## 1. Purpose

This document defines the exact order in which FileSure Company Story should be built.

- Build features in the sequence listed below.
- Complete and test one feature before moving to the next.
- Keep the frontend, backend API and PostgreSQL database aligned.
- Preserve original filing records and make every calculated insight traceable to its source.
- Do not add features outside the agreed V1 scope without updating the PRD and technical documents.

## 2. Product Scope

### 2.1 V1 Features

- Single-company intelligence dashboard for the supplied company dataset.
- Company profile and overview.
- Filing data import, validation and normalisation.
- PostgreSQL persistence.
- Company timeline.
- Financial performance and charts.
- Filing history and filters.
- Rule-based data-quality and anomaly insights.
- Responsive desktop, tablet and mobile interface.
- Clear loading, empty, partial-data and error states.

### 2.2 Not Included in V1

- User registration, login or role-based access.
- Multi-company search or comparison.
- Live MCA integration or automatic real-time updates.
- AI chatbot or LLM-generated financial conclusions.
- Legal or financial advice.
- Payments or subscriptions.
- Downloadable PDF reports.
- Live retrieval of original MCA documents.
- User-specific dashboards.

---

## 3. Agreed Technical Foundation

The current architecture decision is:

```text
React + TypeScript Frontend
          |
          | HTTPS / REST API
          v
Backend API
          |
          +---- Ingestion and validation
          +---- Normalisation and resolution
          +---- Financial calculation service
          +---- Timeline service
          +---- Anomaly detection service
          +---- Repository / database access
          |
          v
      PostgreSQL
```

### 3.1 Core Rules

- The browser must never connect directly to PostgreSQL.
- Database credentials must remain on the backend.
- The backend is responsible for importing, validating and processing filing data.
- PostgreSQL is the persistent source for application queries.
- Preserve every original filing record, including duplicates and revised versions.
- Store the original source payload separately from normalised columns.
- Use `NUMERIC` for financial values, not floating-point database types.
- Use `NULL` for missing financial values; never convert missing values to zero.
- Keep source-reported facts separate from calculated metrics and detected issues.
- Do not invent missing source fields. Map the adapter only after inspecting the actual `filings.json`.

### 3.2 Main Database Tables

Build the database around the entities documented in `database_design.md`:

- `companies` — company identity and profile.
- `dataset_imports` — dataset import attempts and versions.
- `filings` — original filing records.
- `financial_statements` — normalised financial information.
- `filing_relationships` — duplicate and original/revised relationships.
- `company_events` — timeline events.
- `data_quality_issues` — validation and anomaly findings.
- `issue_filings` — links between issues and affected filings.

---

# 4. Feature Building Sequence

## Phase 0 — Project Setup and Foundation

### Feature 0.1 — Repository and Project Setup

- [ ] Create the main project repository.
- [ ] Set up the frontend application using React, TypeScript and Vite.
- [ ] Set up the backend application using the backend framework selected for implementation.
- [ ] Add environment-based configuration.
- [ ] Add formatting, linting and basic scripts.
- [ ] Create a clear separation between frontend, backend, database and documentation.
- [ ] Add `.gitignore` and `.env.example`.
- [ ] Ensure secrets and database credentials are not committed.

**Completion criteria**

- Frontend starts successfully.
- Backend starts successfully.
- Frontend can reach the backend health endpoint.
- Environment variables are loaded without exposing secrets.

### Feature 0.2 — Folder Structure

Use a structure similar to the following. Adapt framework-specific filenames when the backend framework is finalised.

```text
filesure-company-story/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       │   ├── layout/
│       │   ├── overview/
│       │   ├── timeline/
│       │   ├── financials/
│       │   ├── insights/
│       │   └── filings/
│       ├── pages/
│       ├── services/
│       ├── hooks/
│       ├── types/
│       ├── utils/
│       ├── App.tsx
│       └── main.tsx
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   │   ├── ingestion/
│   │   │   ├── normalization/
│   │   │   ├── financial/
│   │   │   ├── timeline/
│   │   │   └── anomaly/
│   │   ├── repositories/
│   │   ├── validators/
│   │   ├── types/
│   │   └── app entry point
│   └── tests/
│
├── database/
│   ├── migrations/
│   ├── seeds/
│   └── schema/
│
├── data/
│   └── filings.json
│
├── docs/
│   ├── prd.md
│   ├── system-design.md
│   ├── api-design.md
│   ├── database_design.md
│   └── feature_building.md
│
├── tests/
├── README.md
├── .env.example
└── .gitignore
```

- [ ] Keep the supplied dataset in a controlled project data location.
- [ ] Do not expose database connection strings in frontend environment variables.
- [ ] Keep generated build output and local environment files out of Git.

---

## Phase 1 — Database and Backend Foundation

### Feature 1.1 — PostgreSQL Connection

- [ ] Install and configure PostgreSQL locally or use the selected hosted PostgreSQL service.
- [ ] Create the project database.
- [ ] Configure the backend database connection using environment variables.
- [ ] Add connection pooling appropriate to the selected backend stack.
- [ ] Add a database health check.
- [ ] Handle connection failures with a clear backend error.

**Completion criteria**

- Backend can connect to PostgreSQL.
- Backend health endpoint reports database availability.
- No database credentials are present in frontend code or Git.

### Feature 1.2 — Database Schema and Migrations

- [ ] Create the `companies` table.
- [ ] Create the `dataset_imports` table.
- [ ] Create the `filings` table.
- [ ] Create the `financial_statements` table.
- [ ] Create the `filing_relationships` table.
- [ ] Create the `company_events` table.
- [ ] Create the `data_quality_issues` table.
- [ ] Create the `issue_filings` table.
- [ ] Add primary keys, foreign keys, unique constraints and check constraints.
- [ ] Add indexes for company, filing ID, financial year, filing date and issue queries.
- [ ] Store original source records in JSONB.
- [ ] Add migration scripts and verify both migration and rollback behaviour where supported.

**Completion criteria**

- All required tables can be created through migrations.
- Relationships and constraints work as documented in `database_design.md`.
- Financial amounts use exact numeric storage.
- Original filing payloads can be retained without losing unknown source fields.

### Feature 1.3 — Backend API Foundation

- [ ] Create the backend application entry point.
- [ ] Add route, controller, service and repository separation.
- [ ] Add request validation.
- [ ] Add a consistent JSON response structure.
- [ ] Add centralised error handling.
- [ ] Add a health endpoint, for example `GET /api/health`.
- [ ] Configure allowed frontend origins.
- [ ] Add request logging without logging secrets or unnecessary sensitive payloads.

**Completion criteria**

- Backend starts and responds to health checks.
- Invalid requests return a predictable error response.
- Route handlers do not contain database business logic directly.

---

## Phase 2 — Dataset Ingestion and Data Integrity

### Feature 2.1 — Source Dataset Inspection

- [ ] Inspect the complete supplied `filings.json`.
- [ ] Confirm the actual root structure.
- [ ] Identify exact company and filing property names.
- [ ] Identify all actual filing type values.
- [ ] Identify date formats and financial unit labels.
- [ ] Identify optional and missing fields.
- [ ] Record the actual mapping in the ingestion adapter.
- [ ] Do not assume property names based only on examples in documentation.

**Completion criteria**

- The adapter is based on the real dataset schema.
- Every source record can be accounted for.
- Unknown fields and filing types are preserved in the raw payload.

### Feature 2.2 — Dataset Import

- [ ] Implement a controlled dataset import operation.
- [ ] Create a `dataset_imports` record for each import attempt.
- [ ] Read and parse the supplied JSON on the backend.
- [ ] Validate the root object and filing collection.
- [ ] Validate individual filing records.
- [ ] Associate imported records with the correct company.
- [ ] Save each original source record in `filings`.
- [ ] Preserve invalid or partially valid records where safe, with validation findings.
- [ ] Record import totals: received, accepted, rejected or flagged.
- [ ] Use a database transaction so a failed import does not leave a partially committed dataset.
- [ ] Make re-import behaviour explicit and safe.

**Completion criteria**

- Import results are auditable.
- Re-importing does not silently create unintended duplicate datasets.
- Original source values remain available.
- A malformed individual record does not corrupt unrelated valid records.

### Feature 2.3 — Date Normalisation

- [ ] Support only date formats confirmed in the source dataset.
- [ ] Parse supported date strings.
- [ ] Convert valid dates to a consistent internal date representation.
- [ ] Preserve the original date string in the raw source payload.
- [ ] Mark unparseable dates as invalid.
- [ ] Do not invent dates for missing values.
- [ ] Exclude invalid dates from chronological ordering.
- [ ] Keep filing dates distinct from operational timestamps.

**Completion criteria**

- Supported date formats produce the same canonical date.
- Invalid and missing dates remain identifiable.
- Source date text is not overwritten.

### Feature 2.4 — Financial Unit Normalisation

- [ ] Identify the unit attached to every financial source amount.
- [ ] Support rupees, lakhs and crores only where confirmed by the dataset.
- [ ] Convert amounts into the common internal unit defined in `database_design.md`.
- [ ] Preserve source amount and source unit.
- [ ] Use exact numeric arithmetic where practical.
- [ ] Flag unsupported units instead of guessing.
- [ ] Preserve missing amounts as `NULL`.

**Completion criteria**

- Equivalent values in rupees, lakhs and crores normalise consistently.
- Unsupported units cannot silently enter financial calculations.
- Source and normalised amounts remain traceable.

### Feature 2.5 — Duplicate Filing Detection

- [ ] Group records by non-empty filing identifier.
- [ ] Compare records sharing an identifier using relevant source fields and normalised values.
- [ ] Identify the known duplicate `S1081` for FY 2018–19.
- [ ] Keep all source records in the filing history.
- [ ] Create an explicit duplicate relationship.
- [ ] Select one canonical record for financial calculations when equivalence is established.
- [ ] Create a data-quality issue with affected filing references.
- [ ] Avoid deleting records based only on a matching identifier.

**Completion criteria**

- Duplicate records remain visible in the source filing history.
- Duplicate financial values are not double-counted.
- The application can explain which record is used and why.

### Feature 2.6 — Revised Filing Resolution

- [ ] Identify account filings marked as original or revised.
- [ ] Link the original and revised records.
- [ ] Use the explicitly revised FY 2021–22 statement for primary calculations.
- [ ] Retain the original statement for reference.
- [ ] Never add original and revised amounts together.
- [ ] Flag ambiguous revision status rather than guessing.
- [ ] Store the resolution decision and source references.

**Completion criteria**

- FY 2021–22 primary financial figures come from the revised statement.
- Original figures remain accessible.
- The user can understand why the primary values were selected.

---

## Phase 3 — Core Domain Features

### Feature 3.1 — Company Profile

- [ ] Read company identity from the imported company record.
- [ ] Display the company name.
- [ ] Display incorporation information when available.
- [ ] Display other profile attributes only when present in the source data.
- [ ] Show a clear unavailable state for missing profile information.
- [ ] Do not add unsupported company facts.

**Completion criteria**

- Company identity is sourced from PostgreSQL.
- Missing profile fields do not create misleading placeholders or invented values.

### Feature 3.2 — Company Overview Metrics

- [ ] Calculate total source filing count.
- [ ] Calculate canonical filing count separately where relevant.
- [ ] Find the latest available financial year.
- [ ] Display latest reported revenue.
- [ ] Display latest reported profit or loss.
- [ ] Display the number of data-quality issue groups.
- [ ] Define and consistently use the meaning of every displayed count.
- [ ] Link summary metrics to the underlying sections where useful.

**Completion criteria**

- Overview metrics match the stored and processed data.
- Source filing count is not confused with deduplicated financial statement count.
- Reported and calculated values are visually distinguishable.

### Feature 3.3 — Company Timeline

- [ ] Generate timeline events from supported filing types.
- [ ] Include incorporation events.
- [ ] Include annual accounts events.
- [ ] Include annual return events.
- [ ] Include director appointment events.
- [ ] Include director departure events.
- [ ] Include share allotment events.
- [ ] Include loan registration events.
- [ ] Include loan repayment events.
- [ ] Preserve unknown filing types as unclassified events.
- [ ] Sort valid dated events chronologically.
- [ ] Keep invalid-date or undated events accessible separately.
- [ ] Link each event to its source filing.
- [ ] Keep same-date events separate when they represent different events.

**Known dataset behaviour**

- Arvind Rao's departure and Farah Khan's appointment on 2 December 2020 must appear as two separate events.

**Completion criteria**

- Every safely representable source filing is reflected in the timeline.
- Timeline order uses valid source dates.
- No additional relationships or events are inferred.

### Feature 3.4 — Financial History Builder

- [ ] Select the primary account filing for each financial year.
- [ ] Apply duplicate and revision resolution before aggregation.
- [ ] Build one financial history entry per available financial year.
- [ ] Preserve years with missing accounts as missing.
- [ ] Keep revenue and profit independently nullable.
- [ ] Link each financial year to the selected source filing.
- [ ] Include revision metadata where applicable.

**Completion criteria**

- No duplicate or revised filing is double-counted.
- Missing FY 2020–21 is represented as unavailable, not zero.
- Each displayed financial figure can be traced to a filing.

### Feature 3.5 — Financial Calculations

- [ ] Calculate revenue growth when valid inputs exist.
- [ ] Calculate profit growth when meaningful.
- [ ] Calculate profit margin when revenue is non-zero and required values exist.
- [ ] Classify positive profit, negative profit, break-even and unavailable states.
- [ ] Handle transitions between profit and loss with clear textual context.
- [ ] Do not calculate growth across a missing financial year as if the years were consecutive.
- [ ] Avoid division by zero.
- [ ] Keep calculation precision and display rounding separate.
- [ ] Label derived values as calculated metrics.

**Completion criteria**

- Results follow the formulas in `prd.md` and `system-design.md`.
- Missing inputs return unavailable states.
- Negative profit is treated as a reported loss, not invalid data.

### Feature 3.6 — Financial Performance Visualisation

- [ ] Build a revenue trend chart.
- [ ] Build a profit trend chart.
- [ ] Display financial years on the horizontal axis.
- [ ] Display the selected financial unit clearly.
- [ ] Distinguish missing years from zero values.
- [ ] Add readable tooltips.
- [ ] Add chart legends and accessible text context.
- [ ] Display revenue growth and profit margin where available.
- [ ] Ensure charts work on desktop and mobile.
- [ ] Avoid charting invalid or unsupported values as zero.

**Completion criteria**

- Charts use resolved, normalised financial data.
- Tooltips show understandable values and periods.
- Users can distinguish reported amounts from derived percentages.

### Feature 3.7 — Data-Quality and Anomaly Detection

Implement deterministic, explainable rules.

- [ ] Detect duplicate filing identifiers.
- [ ] Detect invalid or unparseable dates.
- [ ] Detect missing financial years.
- [ ] Detect multiple account filings for the same financial year.
- [ ] Detect revised statements and expose the resolution.
- [ ] Detect loan chronology inconsistencies.
- [ ] Detect unusual revenue movements using a documented threshold.
- [ ] Identify negative profit as an informational financial condition.
- [ ] Detect missing required financial fields.
- [ ] Detect unsupported financial units.
- [ ] Assign severity separately from certainty.
- [ ] Store a stable rule code for every issue.
- [ ] Store issue title and explanation.
- [ ] Store affected filing references.
- [ ] Store how the application handled the issue.
- [ ] Avoid unsupported claims of fraud, misconduct or confirmed filing error.

**Known dataset findings to verify**

- Duplicate filing ID `S1081` for FY 2018–19.
- Revised FY 2021–22 accounts: original ₹402.9 lakh revenue and ₹31.5 lakh profit; revised ₹412.9 lakh revenue and ₹29.8 lakh profit.
- Missing FY 2020–21 accounts.
- Loan repayment dated 30 June 2019 before loan registration dated 20 January 2020; both reference Sample Bank and ₹1.2 crore.
- Revenue movement from ₹638 lakh in FY 2022–23 to ₹8.91 lakh in FY 2023–24, approximately a 98.6% decrease.
- Director departure and appointment events on 2 December 2020.

**Completion criteria**

- Same input always produces the same findings.
- Every issue explains what was detected and how it was handled.
- Unusual movement is not presented as proof of fraud.
- Original source values remain unchanged.

---

## Phase 4 — Backend Read APIs

Implement endpoints in alignment with `api-design.md`. Exact route names should follow the final API contract.

### Feature 4.1 — Company API

- [ ] Return company profile details.
- [ ] Return company summary metrics.
- [ ] Return a clear not-found response when the company does not exist.
- [ ] Validate identifiers and query parameters.

### Feature 4.2 — Financial API

- [ ] Return financial history by financial year.
- [ ] Return normalised revenue and profit.
- [ ] Return calculated growth and margin values.
- [ ] Return selected filing and revision references.
- [ ] Support appropriate financial-year filtering if defined in the API contract.

### Feature 4.3 — Timeline API

- [ ] Return chronological company events.
- [ ] Include event type, event date, description and source filing reference.
- [ ] Support pagination if required by the API contract.
- [ ] Handle undated events explicitly.

### Feature 4.4 — Filing API

- [ ] Return source filing records.
- [ ] Support filtering by filing type.
- [ ] Support filtering by financial year.
- [ ] Support search only if specified in the API contract.
- [ ] Support pagination and stable ordering.
- [ ] Include duplicate and revised status.
- [ ] Keep original records visible.

### Feature 4.5 — Data Insights API

- [ ] Return data-quality issue groups.
- [ ] Include severity, rule code and description.
- [ ] Include affected filing references.
- [ ] Include handling explanation.
- [ ] Support severity or category filters only where defined in the API contract.

**Completion criteria for Phase 4**

- Frontend can retrieve each dashboard section through the backend.
- Responses follow the documented DTOs.
- Validation and error responses are consistent.
- API results do not expose database credentials or internal implementation details.

---

## Phase 5 — Frontend User Experience

### Feature 5.1 — Application Shell and Navigation

- [ ] Build the FileSure application header.
- [ ] Display company identity in the header or profile area.
- [ ] Add navigation for Overview, Company Timeline, Financial Performance, Filing History and Data Insights.
- [ ] Add active-section indication.
- [ ] Keep navigation usable on tablet and mobile.
- [ ] Build a consistent page container and spacing system.
- [ ] Use a restrained, professional financial-intelligence visual language.

### Feature 5.2 — Overview Screen

- [ ] Display company profile summary.
- [ ] Display filing count.
- [ ] Display latest available financial year.
- [ ] Display latest revenue and profit.
- [ ] Display data-quality issue count.
- [ ] Add concise links or navigation actions to detailed sections.
- [ ] Show source or methodology context where needed.

### Feature 5.3 — Timeline Screen

- [ ] Display dated events in chronological order.
- [ ] Visually distinguish event categories.
- [ ] Display event date and readable description.
- [ ] Provide access to source filing information.
- [ ] Show undated or invalid-date events separately.
- [ ] Keep same-day events distinct.

### Feature 5.4 — Financial Performance Screen

- [ ] Display revenue and profit charts.
- [ ] Display financial-year values.
- [ ] Display growth and margin metrics when available.
- [ ] Clearly identify missing years.
- [ ] Display profit/loss status.
- [ ] Explain revised statement selection.
- [ ] Provide source filing context for financial figures.

### Feature 5.5 — Filing History Screen

- [ ] Display filing ID.
- [ ] Display filing type.
- [ ] Display filing date.
- [ ] Display financial year where available.
- [ ] Display relevant filing details.
- [ ] Display duplicate and revised status.
- [ ] Add filing-type filter.
- [ ] Add financial-year filter.
- [ ] Add clear filter-reset behaviour.
- [ ] Preserve access to duplicate and original filings.
- [ ] Use a responsive table or mobile-friendly record layout.

### Feature 5.6 — Data Insights Screen

- [ ] Display detected issue groups.
- [ ] Display severity and issue category.
- [ ] Explain what was detected.
- [ ] Explain why it matters without overstating certainty.
- [ ] Show affected filing references.
- [ ] Explain the handling or resolution applied.
- [ ] Distinguish missing-data conditions from unusual movements and structural issues.
- [ ] Display an explicit no-issues state when no findings exist.

### Feature 5.7 — Loading, Empty and Error States

- [ ] Add an initial loading state.
- [ ] Add a backend connection error state.
- [ ] Add a company-not-found state.
- [ ] Add an empty filing history state.
- [ ] Add an empty financial data state.
- [ ] Add a partial financial data state.
- [ ] Add a no-anomalies state.
- [ ] Add a recoverable error state for failed section requests.
- [ ] Avoid showing fabricated sample metrics in production UI.

---

## Phase 6 — Responsive Design and Accessibility

### Feature 6.1 — Desktop Layout

- [ ] Use an organised multi-column dashboard layout.
- [ ] Keep important company and financial information visible.
- [ ] Give charts enough space for labels and tooltips.
- [ ] Keep filing tables readable.

### Feature 6.2 — Tablet Layout

- [ ] Reduce the number of columns.
- [ ] Adapt navigation and card widths.
- [ ] Prevent charts and tables from overflowing the viewport.

### Feature 6.3 — Mobile Layout

- [ ] Stack summary cards.
- [ ] Use mobile-friendly navigation.
- [ ] Make timeline events readable.
- [ ] Make charts usable at narrow widths.
- [ ] Use a deliberate responsive filing-table layout.
- [ ] Keep controls large enough to use comfortably.

### Feature 6.4 — Accessibility

- [ ] Maintain readable colour contrast.
- [ ] Support keyboard navigation.
- [ ] Add visible focus states.
- [ ] Label filters and interactive controls.
- [ ] Do not communicate severity through colour alone.
- [ ] Provide text context for chart information.
- [ ] Use semantic headings and table structure.

---

## Phase 7 — Testing and Verification

### Feature 7.1 — Unit Tests

- [ ] Date parsing and normalisation.
- [ ] Financial unit conversion.
- [ ] Revenue growth.
- [ ] Profit growth.
- [ ] Profit margin.
- [ ] Profit/loss classification.
- [ ] Duplicate detection.
- [ ] Revised filing selection.
- [ ] Timeline event generation.
- [ ] Each anomaly detection rule.

### Feature 7.2 — Backend and Database Tests

- [ ] Database connection and migrations.
- [ ] Dataset import success.
- [ ] Dataset import failure and transaction rollback.
- [ ] Re-import behaviour.
- [ ] Foreign-key and uniqueness constraints.
- [ ] API request validation.
- [ ] API response structure.
- [ ] Pagination and filters.
- [ ] Error handling.

### Feature 7.3 — Integration Tests

- [ ] Import the actual `filings.json`.
- [ ] Validate and normalise all source records.
- [ ] Resolve duplicates and revisions.
- [ ] Generate financial history.
- [ ] Generate timeline events.
- [ ] Generate data-quality issues.
- [ ] Fetch dashboard data through the API.
- [ ] Verify frontend displays the API results correctly.

### Feature 7.4 — Required Dataset Acceptance Checks

- [ ] `S1081` is identified as a duplicate and is not double-counted.
- [ ] Mixed date formats are parsed consistently.
- [ ] Revised FY 2021–22 figures are used for primary financial calculations.
- [ ] Original FY 2021–22 figures remain available.
- [ ] FY 2020–21 is shown as missing, not zero.
- [ ] Loan chronology inconsistency is flagged without changing source dates.
- [ ] Revenue decline from FY 2022–23 to FY 2023–24 is highlighted as unusual.
- [ ] Negative profit is displayed as a loss.
- [ ] Director changes on 2 December 2020 appear as separate events.
- [ ] Unknown filing types remain visible as unclassified records.
- [ ] Malformed records do not crash the entire dashboard.

### Feature 7.5 — Cross-Device Verification

- [ ] Test a desktop viewport.
- [ ] Test a tablet viewport.
- [ ] Test a mobile viewport.
- [ ] Test current Chrome and Edge.
- [ ] Check keyboard navigation and visible focus states.
- [ ] Check charts, tables and navigation for overflow.

---

## Phase 8 — Deployment and Submission

### Feature 8.1 — Production Configuration

- [ ] Configure production frontend environment variables.
- [ ] Configure production backend environment variables.
- [ ] Configure hosted PostgreSQL.
- [ ] Run production database migrations.
- [ ] Configure CORS for the deployed frontend origin.
- [ ] Ensure secrets are stored in the hosting provider's secret manager.
- [ ] Configure health checks and production logging.

### Feature 8.2 — Deployment

- [ ] Deploy the backend.
- [ ] Deploy the frontend.
- [ ] Connect frontend API base URL to the deployed backend.
- [ ] Verify backend-to-PostgreSQL connectivity.
- [ ] Import the supplied dataset into production database.
- [ ] Verify the deployed dashboard.
- [ ] Test all primary sections and filters.
- [ ] Check the application at desktop and mobile sizes.

### Feature 8.3 — Documentation and Take-Home Submission

- [ ] Update `README.md` with setup and run instructions.
- [ ] Document environment variables without including real secret values.
- [ ] Document database migration and dataset import steps.
- [ ] Document the API endpoints.
- [ ] Document data-quality rules and known dataset findings.
- [ ] Explain important implementation decisions.
- [ ] Add screenshots or a short demo if required by the assignment.
- [ ] Push the final code to GitHub.
- [ ] Verify the public deployment URL.
- [ ] Prepare the actual AI conversation exports if required by the assignment.

---

# 5. Recommended Build Order at a Glance

Build in this order. Do not start polishing every screen before the data pipeline is reliable.

1. [ ] Project and folder setup.
2. [ ] PostgreSQL connection.
3. [ ] Database schema and migrations.
4. [ ] Backend API foundation.
5. [ ] Inspect and map the actual JSON dataset.
6. [ ] Dataset import and validation.
7. [ ] Date and financial-unit normalisation.
8. [ ] Duplicate detection.
9. [ ] Revised filing resolution.
10. [ ] Company profile and overview data.
11. [ ] Timeline generation.
12. [ ] Financial history and calculations.
13. [ ] Anomaly detection.
14. [ ] Backend read APIs.
15. [ ] Frontend application shell and navigation.
16. [ ] Overview screen.
17. [ ] Timeline screen.
18. [ ] Financial performance screen.
19. [ ] Filing history screen and filters.
20. [ ] Data insights screen.
21. [ ] Loading, empty and error states.
22. [ ] Responsive design and accessibility.
23. [ ] Unit, integration and acceptance testing.
24. [ ] Deployment and submission documentation.

---

# 6. Definition of Done

A feature is complete only when:

- [ ] Its behaviour matches the PRD and technical design documents.
- [ ] Its data comes from the agreed source or backend API.
- [ ] Validation and error cases are handled.
- [ ] It does not mutate original source filing data.
- [ ] Calculated values are reproducible and traceable.
- [ ] Relevant tests pass.
- [ ] The UI is responsive where the feature has a UI.
- [ ] No fabricated values or unsupported claims are displayed.
- [ ] The feature works with the actual supplied dataset.
- [ ] Related documentation is updated when an implementation decision changes.

# 7. Important Implementation Notes

- Treat `prd.md` as the product scope and functional requirements reference.
- Treat `system-design.md` as the technical processing and application architecture reference, but update its older frontend-only decision to the current backend + PostgreSQL architecture before implementation.
- Treat `api-design.md` as the API contract reference, and update it to make backend REST APIs the primary application data interface.
- Treat `database_design.md` as the current PostgreSQL schema and persistence reference.
- Treat this file as the implementation sequence, not as a replacement for the other documents.
- The current PRD and system-design documents contain an earlier frontend-only architecture. The PostgreSQL decision is newer; reconcile those documents before treating all architecture statements as final.
- Exact raw JSON property mappings must be verified against the actual `filings.json` before writing the ingestion adapter.
- Keep the V1 implementation focused on the supplied company's story. Do not spend the assignment time building authentication, multi-company search or unrelated platform features.

---

## Final Product Outcome

The completed FileSure Company Story application should allow a user to:

1. Understand the company's profile and history quickly.
2. Follow important company events in chronological order.
3. Compare revenue and profit across available financial years.
4. Explore the original filing records.
5. Identify duplicate, revised, missing or inconsistent records.
6. Understand unusual financial movements without being given unsupported conclusions.
7. Trace important figures and insights back to their source filings.
