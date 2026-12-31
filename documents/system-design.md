# FileSure — Company Story & Financial Intelligence Platform
# System Design Document

**Document type:** Technical system design  
**Product:** FileSure Company Story  
**Version:** 1.0  
**Date:** 31 December 2026  
**Based on:** Product Requirements Document (PRD) v1.0  
**Architecture:** Frontend-only, deterministic data-processing architecture  
**Deployment target:** Publicly accessible web application

---

## 1. Purpose

This document describes the technical design for FileSure Company Story. It translates the approved PRD into an implementable frontend architecture, data-processing pipeline, domain models, business rules, UI structure, error-handling strategy, and verification plan.

The system converts a supplied MCA-style JSON dataset into a clear, chronological and transparent company-intelligence dashboard.

The design must preserve four distinct layers of information:

1. **Source data:** the original filing records, unchanged.
2. **Normalised data:** validated and standardised representations used by the application.
3. **Calculated insights:** financial metrics and derived values.
4. **Detected issues:** deterministic data-quality and unusual-movement findings.

The application must never silently rewrite source values or present a calculated interpretation as though it were directly reported by a filing.

## 2. Design Goals

The architecture is designed to:

- Explain a company's history, financial performance and potential data-quality concerns within approximately one minute.
- Represent all valid source filings, including non-financial filings.
- Normalise rupees, lakhs and crores before financial comparison.
- Select revised financial statements for primary calculations while retaining original versions.
- Detect duplicates without deleting source records.
- Preserve missing values as unavailable, not zero.
- Distinguish unusual financial movements from confirmed data errors.
- Make every anomaly explainable through its rule, severity, affected records and handling.
- Keep calculations deterministic and reproducible in TypeScript.
- Remain usable on desktop, tablet and mobile.
- Avoid unnecessary backend services, authentication, databases or AI dependencies for V1.

## 3. Scope and Constraints

### 3.1 Included in V1

- One supplied company's JSON dataset.
- JSON loading, validation and defensive parsing.
- Company overview.
- Chronological company timeline.
- Financial metrics and charts.
- Year-over-year calculations and profit margins.
- Filing history and filters.
- Duplicate and revised-filing handling.
- Rule-based anomaly detection.
- Data-quality explanations.
- Responsive layouts.
- Empty, malformed and incomplete-data states.
- Public deployment.

### 3.2 Explicitly Excluded

The system will not implement:

- User registration or authentication.
- Multi-company search.
- Live MCA API integration or real-time filing updates.
- Backend database.
- Payments or subscriptions.
- AI chatbot or LLM-based financial conclusions.
- Automated legal or financial advice.
- Downloadable reports or PDF generation.
- Live original-document retrieval.
- User-specific dashboards.

### 3.3 Technical Constraints

- The supplied JSON is processed in the browser.
- The original JSON remains immutable.
- The application uses a deterministic TypeScript data engine.
- The actual `filings.json` must be inspected before finalising the raw-data adapter. The PRD describes the dataset and its business rules, but does not provide a complete machine-readable JSON schema.
- No credentials or private API keys are required in the frontend.
- The implementation should remain small enough for the three-hour assignment.

## 4. High-Level Architecture

### 4.1 Architecture Style

Use a **single-page React application with a layered, frontend-only architecture**.

The application is divided into:

1. Data source layer
2. Ingestion and validation layer
3. Normalisation and processing layer
4. Domain engines
5. Application state / view-model layer
6. Presentation layer

No backend is required for the supplied static dataset.

### 4.2 System Context

```mermaid
flowchart TD
    A["public/data/filings.json"] --> B["Data Loader"]
    B --> C["Schema Validation"]
    C --> D["Validated Source Records"]
    D --> E["Normalisation Pipeline"]
    E --> F["Canonical Filing Records"]
    F --> G["Deduplication and Revision Resolution"]
    G --> H["Processed Company Dataset"]

    H --> I["Timeline Engine"]
    H --> J["Financial Engine"]
    H --> K["Anomaly Engine"]
    H --> L["Filing Explorer Engine"]

    I --> M["Dashboard View Models"]
    J --> M
    K --> M
    L --> M

    M --> N["React Presentation Layer"]
    N --> O["Overview"]
    N --> P["Company Timeline"]
    N --> Q["Financial Performance"]
    N --> R["Data Insights"]
    N --> S["Filing History"]
```

### 4.3 Runtime Flow

1. The application starts and requests the local JSON asset.
2. The loader handles network and JSON parsing failures.
3. Zod validates the root object and available company/filing fields.
4. Valid records are mapped into canonical internal types.
5. Dates and financial amounts are normalised without mutating source objects.
6. Duplicate records are identified and linked to a canonical record.
7. Revised account filings are resolved for primary financial calculations.
8. Independent engines produce timeline events, financial metrics, anomalies and filing view models.
9. React components render the resulting data.
10. User interactions, such as filing filters or timeline selections, operate on derived view models rather than changing source data.

## 5. Technology Stack

| Technology | Responsibility |
|---|---|
| React | Component-based user interface |
| TypeScript | Typed domain models and application logic |
| Vite | Local development and production build |
| Tailwind CSS | Responsive styling and design tokens |
| Recharts | Revenue and profit visualisation |
| Lucide React | Consistent interface icons |
| date-fns | Date formatting and date utilities |
| Zod | Runtime validation of JSON structures |
| Vercel | Public deployment |
| GitHub | Source control and public repository |

Use the versions compatible with the generated project and lockfile. Do not introduce a backend or additional infrastructure unless a verified dataset requirement makes it necessary.

## 6. Suggested Project Structure

```text
filesure-company-story/
│
├── public/
│   └── data/
│       └── filings.json
│
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppShell.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── SectionNavigation.tsx
│   │   ├── overview/
│   │   │   ├── CompanyOverview.tsx
│   │   │   ├── MetricCard.tsx
│   │   │   └── CompanyProfile.tsx
│   │   ├── timeline/
│   │   │   ├── CompanyTimeline.tsx
│   │   │   └── TimelineEvent.tsx
│   │   ├── financials/
│   │   │   ├── FinancialPerformance.tsx
│   │   │   ├── RevenueChart.tsx
│   │   │   ├── ProfitChart.tsx
│   │   │   └── FinancialMetric.tsx
│   │   ├── insights/
│   │   │   ├── DataInsights.tsx
│   │   │   ├── AnomalyCard.tsx
│   │   │   └── SeverityIndicator.tsx
│   │   └── filings/
│   │       ├── FilingExplorer.tsx
│   │       ├── FilingTable.tsx
│   │       └── FilingFilters.tsx
│   │
│   ├── services/
│   │   └── dataLoader.ts
│   │
│   ├── lib/
│   │   ├── validation.ts
│   │   ├── normalization.ts
│   │   ├── deduplication.ts
│   │   ├── revisionResolver.ts
│   │   ├── calculations.ts
│   │   ├── timelineBuilder.ts
│   │   ├── anomalyDetection.ts
│   │   └── formatters.ts
│   │
│   ├── types/
│   │   ├── source.ts
│   │   ├── filing.ts
│   │   ├── financial.ts
│   │   ├── timeline.ts
│   │   └── anomaly.ts
│   │
│   ├── hooks/
│   │   ├── useCompanyData.ts
│   │   └── useFilingFilters.ts
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── tests/
│   ├── normalization.test.ts
│   ├── calculations.test.ts
│   ├── deduplication.test.ts
│   ├── revisionResolver.test.ts
│   ├── anomalyDetection.test.ts
│   └── timelineBuilder.test.ts
│
├── ai-chats/
│   └── [actual complete conversation exports]
│
├── README.md
├── package.json
└── vite.config.ts
```

The `ai-chats` directory must contain actual, complete AI conversation exports, one file per conversation. It must not contain recreated summaries in place of the required exports.

## 7. Data Architecture

### 7.1 Data Ownership and Immutability

The raw dataset is the source of truth. It must not be edited in place.

Use a one-way transformation:

```text
Raw JSON
  -> Validated source records
  -> Canonical records
  -> Resolved records
  -> Derived metrics and events
  -> UI view models
```

Every canonical record should retain a reference to its source record or source filing identifier. Derived values should retain enough metadata to explain their origin.

### 7.2 Data Layers

| Layer | Contains | Can it modify source data? |
|---|---|---|
| Raw | Parsed original JSON | No |
| Validated | Records passing structural checks | No |
| Canonical | Normalised dates, types and units | No |
| Resolved | Canonical duplicate/revision selection | No |
| Derived | Metrics, timeline events and anomalies | No |
| View model | Display-ready labels and filtered rows | No |

### 7.3 Canonical Domain Types

The following are **internal application types**, not claims about the exact raw JSON property names. The adapter must map the actual supplied dataset into these types after inspection.

```ts
type FilingKind =
  | "incorporation"
  | "accounts"
  | "annual_return"
  | "share_allotment"
  | "loan_registered"
  | "loan_repaid"
  | "director_joined"
  | "director_left"
  | "unknown";

type FinancialUnit = "INR" | "LAKH" | "CRORE";

interface Company {
  name: string;
  incorporationDate?: string;
  incorporationYear?: number;
  sourceFields: Record<string, unknown>;
}

interface FinancialAmount {
  sourceValue: number;
  sourceUnit: FinancialUnit | string;
  valueInINR?: number;
  valueInLakhs?: number;
  isValid: boolean;
}

interface CanonicalFiling {
  filingId?: string;
  kind: FilingKind;
  sourceType: string;
  filingDate?: string;
  rawDate?: string;
  financialYear?: string;
  revisionStatus?: "original" | "revised" | "unspecified";
  revenue?: FinancialAmount;
  profit?: FinancialAmount;
  sourceIndex: number;
  sourceRecord: unknown;
  validationIssues: string[];
}

interface FilingDuplicateGroup {
  canonicalSourceIndex: number;
  duplicateSourceIndices: number[];
  filingId: string;
}

interface FinancialYearRecord {
  financialYear: string;
  revenueLakhs: number | null;
  profitLakhs: number | null;
  selectedFilingId?: string;
  selectedSourceIndex?: number;
  isMissing: boolean;
  hasRevision: boolean;
  originalFilingIds: string[];
}

interface TimelineEvent {
  id: string;
  date: string | null;
  kind: FilingKind;
  title: string;
  description: string;
  filingId?: string;
  sourceIndex: number;
  dateStatus: "valid" | "missing" | "invalid";
}

type AnomalySeverity = "high" | "medium" | "informational";

interface DataAnomaly {
  id: string;
  ruleCode: string;
  title: string;
  description: string;
  severity: AnomalySeverity;
  affectedSourceIndices: number[];
  affectedFilingIds: string[];
  handlingExplanation: string;
  category: string;
}
```

### 7.4 Raw JSON Adapter

`dataLoader.ts` is responsible for loading the JSON and passing it to validation. `validation.ts` should validate the real root shape and record shape using Zod.

The raw adapter must:

- Map actual raw field names to canonical names.
- Preserve unknown source properties.
- Preserve the original record and source index.
- Map known filing types to the canonical `FilingKind`.
- Map unsupported filing types to `unknown`, not discard them.
- Return validation issues for malformed records.
- Avoid assuming a property exists merely because it is present in this design document.

If the root JSON is invalid, return a recoverable load error. If the root is valid but individual records are malformed, preserve the valid records and surface record-level validation issues where safe.

## 8. Data Ingestion and Validation

### 8.1 Loading Sequence

```mermaid
sequenceDiagram
    participant UI as React App
    participant Loader as Data Loader
    participant Validator as Zod Validator
    participant Engine as Processing Pipeline

    UI->>Loader: Load filings.json
    Loader->>Loader: Fetch and parse JSON
    alt Fetch or JSON parse fails
        Loader-->>UI: Recoverable load error
    else JSON parsed
        Loader->>Validator: Validate root and records
        Validator-->>Loader: Valid records + issues
        Loader->>Engine: Process validated dataset
        Engine-->>UI: Processed company data
    end
```

### 8.2 Validation Responsibilities

Validate:

- Root object.
- Company information.
- Filings array.
- Filing record shape.
- Filing identifiers where present.
- Filing dates where present.
- Financial values and units for account records.
- Filing-specific fields needed to create timeline descriptions.

Handle:

- Missing fields.
- `null` values.
- Unexpected data types.
- Empty filings array.
- Unknown filing types.
- Unsupported units.
- Invalid dates.
- Records with incomplete financial fields.

### 8.3 Validation Outcomes

| Condition | Behaviour |
|---|---|
| JSON fetch fails | Show data-loading error |
| JSON cannot be parsed | Show malformed JSON error |
| Root structure invalid | Show invalid dataset error |
| Filings array empty | Show empty filings state |
| Individual record incomplete | Keep safe source record and flag validation issue |
| Unknown filing type | Preserve as unclassified record/event |
| Financial field missing | Mark unavailable; do not use zero |
| Date unparseable | Flag and exclude from date-based ordering |

## 9. Normalisation Pipeline

### 9.1 Date Normalisation

The dataset may contain:

- `YYYY-MM-DD`
- `DD/MM/YYYY`

Rules:

1. Parse only explicitly supported formats.
2. Convert successfully parsed dates to ISO `YYYY-MM-DD` internally.
3. Keep the raw date string for traceability.
4. Display valid dates consistently.
5. Mark unparseable dates as invalid.
6. Do not invent a date for missing or invalid values.
7. Do not use invalid dates to establish chronology.

### 9.2 Financial Unit Normalisation

All financial comparisons must use one common unit. Use INR internally and optionally derive lakhs for display/chart readability.

```ts
function toINR(value: number, unit: string): number | null {
  switch (unit.toUpperCase()) {
    case "INR":
    case "RUPEES":
      return value;
    case "LAKH":
    case "LAKHS":
      return value * 100_000;
    case "CRORE":
    case "CRORES":
      return value * 10_000_000;
    default:
      return null;
  }
}
```

Conversions:

- 1 lakh = 100,000 INR.
- 1 crore = 10,000,000 INR.
- 1 crore = 100 lakhs.

The exact set of accepted unit labels must be based on the actual dataset. Unsupported units must be flagged, not guessed.

Store source value and source unit alongside the normalised value. Do not overwrite the source amount.

### 9.3 Missing Values

- Missing revenue remains `null` / unavailable.
- Missing profit remains `null` / unavailable.
- A missing financial year is not equivalent to zero revenue or zero profit.
- Do not interpolate or estimate missing financial data.
- Calculations requiring unavailable inputs must return unavailable with an explanatory state.

## 10. Duplicate and Revision Resolution

### 10.1 Duplicate Filing Detection

The known duplicate is filing ID `S1081`, appearing twice for FY 2018–19 with identical financial values but different date formats.

Detection:

1. Group records by a non-empty filing identifier.
2. Compare records sharing the identifier.
3. Identify duplicate copies using the actual record fields and normalised date/value comparison.
4. Keep one canonical record for financial calculations.
5. Retain all original records in the source/audit collection.
6. Generate a high-severity duplicate warning with affected record references.

Do not globally delete a record merely because two records share an identifier. The comparison should verify that they represent the same filing, and the duplicate rule should be explainable.

### 10.2 Revised Financial Statements

FY 2021–22 has two account filings:

| Version | Revenue | Profit |
|---|---:|---:|
| Original | ₹402.9 lakh | ₹31.5 lakh |
| Revised | ₹412.9 lakh | ₹29.8 lakh |

Rules:

- Identify the filing explicitly marked Revised.
- Select the revised filing as the primary financial statement for FY 2021–22.
- Retain the original filing for historical comparison and audit traceability.
- Do not add original and revised amounts together.
- Explain that the primary figures differ because the later filing is marked revised.
- If revision status is ambiguous, do not silently infer precedence; surface the ambiguity.

### 10.3 Resolution Output

The resolution stage should produce:

- All source filings.
- Canonical filing references.
- Duplicate groups.
- Primary account filing per financial year.
- Original/revised filing relationships.

The filing explorer should still show source filings and their duplicate/revised status.

## 11. Financial Engine

### 11.1 Financial History

The PRD's normalised reference history is:

| Financial year | Revenue (₹ lakh) | Profit (₹ lakh) |
|---|---:|---:|
| 2016–17 | 18.40 | -3.10 |
| 2017–18 | 96.40 | 4.10 |
| 2018–19 | 214.70 | 18.20 |
| 2019–20 | 198.30 | -22.60 |
| 2020–21 | Missing | Missing |
| 2021–22 | 412.90 | 29.80 |
| 2022–23 | 638.00 | 54.00 |
| 2023–24 | 8.91 | 0.77 |
| 2024–25 | 1,124.60 | 102.30 |

This table is a reference for verification. Runtime financial values must be derived from the supplied dataset and the defined resolution rules, not hardcoded as the application's data source.

### 11.2 Revenue Growth

```ts
function calculateRevenueGrowth(
  current: number | null,
  previous: number | null
): number | null {
  if (current === null || previous === null || previous === 0) {
    return null;
  }

  return ((current - previous) / previous) * 100;
}
```

Compare consecutive financial years only when both values are available. Do not calculate growth across FY 2020–21 as if the years were consecutive.

### 11.3 Profit Growth

```ts
function calculateProfitGrowth(
  current: number | null,
  previous: number | null
): number | null {
  if (current === null || previous === null || previous === 0) {
    return null;
  }

  return ((current - previous) / Math.abs(previous)) * 100;
}
```

When profit changes from loss to profit, or profit to loss, show a clear textual transition rather than relying on a percentage that may be misleading.

### 11.4 Profit Margin

```ts
function calculateProfitMargin(
  profit: number | null,
  revenue: number | null
): number | null {
  if (profit === null || revenue === null || revenue === 0) {
    return null;
  }

  return (profit / revenue) * 100;
}
```

### 11.5 Financial Status

- Profit greater than zero: profit.
- Profit less than zero: loss.
- Profit equal to zero: break-even.
- Missing profit: unavailable.

Negative profits must be displayed as losses, not treated as invalid values.

### 11.6 Financial Engine Output

For every financial year, provide:

- Revenue in the common unit.
- Profit in the common unit.
- Revenue growth, if valid.
- Profit growth, if meaningful.
- Profit margin, if valid.
- Profit/loss status.
- Selected filing reference.
- Revision metadata.
- Missing-data state.

All charts must use normalised values and must not replace missing values with zero.

## 12. Timeline Engine

### 12.1 Supported Event Types

Create events from every supported filing type:

| Filing type | Timeline event |
|---|---|
| Incorporation | Company established |
| Accounts | Annual financial statements filed |
| Annual return | Annual return filed, including shareholder count when available |
| Share allotment | Shares allotted / funds raised |
| Loan registered | Loan registration |
| Loan repaid | Loan repayment filing |
| Director joined | Director appointment |
| Director left | Director departure |
| Unknown | Unclassified filing event |

### 12.2 Timeline Rules

- Create an event for every source filing that can safely be represented.
- Keep filing ID and source index references.
- Use the normalised filing date.
- Sort valid dates chronologically.
- Do not invent dates for records with invalid or missing dates.
- Keep invalid-date events accessible in a separate undated/needs-review group or clearly marked section.
- Preserve separate director appointment and departure events, even when they share a date.
- Do not infer relationships, ownership changes or legal conclusions beyond the source data.

### 12.3 Known Director Change

On 2 December 2020:

- Arvind Rao leaves.
- Farah Khan joins.

Render these as two separate events using their effective filing date. Do not infer any additional relationship between the individuals.

## 13. Anomaly Detection Engine

### 13.1 Principles

The anomaly engine is deterministic and rule-based. It must:

- Produce the same result for the same input.
- Never use an LLM to calculate or classify financial facts.
- Preserve original values.
- Explain the rule and its handling.
- Identify affected filing records.
- Separate severity from certainty.
- Avoid unsupported claims of fraud, misconduct or confirmed filing error.

### 13.2 Required Rules

| Rule | Detection | Severity | Required handling |
|---|---|---|---|
| Duplicate filing identifier | Same filing ID appears in duplicate records after comparison | High | Keep one canonical financial record; preserve duplicate in audit history |
| Mixed / invalid date | Supported date formats are parsed; unparseable values are flagged | Medium | Normalise supported formats; exclude invalid dates from chronology |
| Revised accounts | Multiple account filings for a year, one explicitly revised | High | Use revised statement for primary calculations; retain original |
| Missing financial year | Expected year slot has no Accounts filing | Medium | Display unavailable; do not interpolate |
| Loan chronology | Repayment date precedes registration date for the same referenced loan | High | Highlight dates; do not reorder or change source records |
| Unusual revenue movement | Consecutive available-year revenue movement crosses the implemented review threshold | High for the known case | Highlight as potential anomaly; preserve reported values |
| Director changes | Director joined/left records | Informational | Show separate dated timeline events |
| Negative profit | Reported profit is below zero | Informational | Display as loss |
| Missing financial fields | Account record lacks required financial values | Medium | Mark unavailable and identify affected record |
| Unsupported financial unit | Unit is not in the supported conversion map | Medium | Do not convert; flag the amount as unavailable for comparable calculations |

### 13.3 Known Dataset Findings

#### A. Duplicate S1081

- Filing ID: `S1081`.
- Financial year: FY 2018–19.
- Two records have identical financial values and different date formats.
- Keep one canonical financial record.
- Preserve both source records in the filing audit history.
- Show a high-severity duplicate warning.

#### B. Revised FY 2021–22 Accounts

- Original: ₹402.9 lakh revenue and ₹31.5 lakh profit.
- Revised: ₹412.9 lakh revenue and ₹29.8 lakh profit.
- Use revised values for primary financial metrics.
- Retain original values and explain the difference.

#### C. Missing FY 2020–21

- No Accounts filing exists.
- Display the year as missing.
- Do not fill it with zero or interpolate it.
- Do not calculate growth across the missing year as though it were consecutive.

#### D. Loan Chronology Inconsistency

- Repayment record: 30 June 2019.
- Registration record: 20 January 2020.
- Both refer to Sample Bank and ₹1.2 crore.
- Highlight that repayment is dated before registration.
- Do not change the source dates or claim successful repayment without further evidence.

#### E. Unusual Revenue Movement

- FY 2022–23 revenue: ₹638 lakh.
- FY 2023–24 revenue: ₹8.91 lakh.
- Approximate reported decrease: 98.6%.
- Highlight the movement as unusual.
- Preserve both reported figures.
- Do not label it as proven fraud or a confirmed data error.

#### F. Director Changes

- Arvind Rao leaves on 2 December 2020.
- Farah Khan joins on 2 December 2020.
- Show two separate informational timeline events.

### 13.4 Anomaly Result Contract

Every anomaly should expose:

- Stable rule code.
- Human-readable title.
- Description of what was detected.
- Severity.
- Affected filing IDs and source references.
- Explanation of how the application handled it.
- Whether the item is a confirmed structural issue, a missing-data condition, or an unusual reported movement.

The UI must not show an anomaly count that includes duplicate copies inconsistently. Define whether the count represents issue groups or affected records and use that definition consistently.

## 14. Filing Explorer

### 14.1 Required Fields

The filing history must show:

- Filing ID.
- Filing type.
- Filing date.
- Financial year, when available.
- Relevant filing information.
- Duplicate or revised status.

### 14.2 Filtering

Support filtering by:

- Filing type.
- Financial year.

Filters operate on the filing view model. They must not mutate the underlying dataset.

### 14.3 Record Visibility

- Preserve duplicate source filings and identify their duplicate status.
- Preserve original and revised account filings.
- Preserve unknown filing types as unclassified records.
- Show missing values as unavailable.
- Keep technical filing identifiers available without making them dominate the overall company story.

## 15. Application State and Data Flow

### 15.1 Suggested Data State

The application can keep a single processed company-data object in memory:

```ts
interface CompanyDashboardData {
  company: Company;
  sourceRecordCount: number;
  canonicalFilings: CanonicalFiling[];
  duplicateGroups: FilingDuplicateGroup[];
  financialHistory: FinancialYearRecord[];
  timelineEvents: TimelineEvent[];
  anomalies: DataAnomaly[];
  validationIssues: string[];
  loadStatus: "loading" | "success" | "error";
  loadError?: string;
}
```

This is a conceptual state contract. Adapt it to the actual source schema and implementation needs.

### 15.2 State Management

For the V1 scope, React state and focused hooks are sufficient. A global state library is not required.

- Load and process data once at application startup.
- Keep processed source-derived data read-only.
- Store UI state such as active section and filing filters separately.
- Derive filtered filing rows from the original processed filing collection.
- Avoid duplicating derived financial values in multiple component states.

### 15.3 Data Flow by Feature

| Feature | Input | Engine | Output |
|---|---|---|---|
| Overview | Company + processed filings + financial history + anomalies | Overview selector | Summary cards |
| Timeline | Canonical filings | Timeline engine | Chronological events |
| Financials | Resolved account filings | Financial engine | Metrics and chart series |
| Insights | Canonical and resolved records | Anomaly engine | Anomaly cards |
| Filing history | All source filings + resolution metadata | Filing selector | Filterable filing rows |

## 16. UI and Presentation Architecture

### 16.1 Single-Page Structure

The application uses one responsive dashboard with section navigation:

1. FileSure / Company profile
2. Overview
3. Company timeline
4. Financial performance
5. Filing history
6. Data insights

The first screen should quickly answer:

- What happened to this company?
- How has its financial performance changed?
- Are there warning signs worth knowing about?

### 16.2 Main Sections

| Section | Main content |
|---|---|
| Header | FileSure identity, company identity and status |
| Overview | Company profile, summary cards, latest financial metrics, issue count |
| Timeline | Chronological event cards |
| Financial performance | Revenue and profit charts, growth, margin and comparisons |
| Data insights | Severity, description, affected records and handling explanation |
| Filing history | Searchable/filterable filing table |
| Footer | Data source and methodology disclaimer |

### 16.3 Visual Design System

Follow the PRD's premium financial-intelligence direction:

- Background: warm white or subtle neutral.
- Primary: deep navy.
- Accent: restrained blue or teal.
- Success: muted green.
- Warning: amber.
- Critical: muted red.
- Typography: Inter or similar professional sans-serif.
- Cards: subtle borders and restrained shadows.
- Charts: minimal gridlines, clear legends and readable labels.

Avoid:

- Generic admin-template styling.
- Excessive gradients.
- Oversized decorative graphics.
- Unnecessary animations.
- Decorative elements that compete with financial information.

### 16.4 Responsive Behaviour

| Viewport | Layout |
|---|---|
| Desktop | Multi-column dashboard and expanded charts |
| Tablet | Reduced-column layout and adjusted navigation |
| Mobile | Stacked cards, accessible timeline and horizontally scrollable charts where needed |

Tables must remain readable on small screens. Use a deliberate responsive table strategy rather than allowing the whole page to overflow horizontally.

### 16.5 Accessibility

- Maintain readable text/background contrast.
- Provide labels for controls and filters.
- Support keyboard navigation.
- Do not communicate severity through colour alone.
- Provide chart legends and textual metric context.
- Ensure interactive controls have visible focus states.

## 17. Error, Empty and Partial-Data States

| Situation | UI response |
|---|---|
| JSON cannot be loaded | Clear recoverable loading/data error |
| JSON structure invalid | Invalid dataset message |
| No filings exist | Empty filing state |
| No financial statements exist | Financial empty state |
| Financial information incomplete | Show available metrics and mark missing fields |
| No anomalies detected | Explicit no-issues-detected state |
| Some records malformed | Show valid records and disclose validation issues |
| Unknown filing type | Show unclassified filing/event |
| Invalid date | Mark date unavailable/invalid and omit from chronological ordering |
| Unsupported unit | Mark amount unavailable for comparison and show the unit issue |

The dashboard should not fail completely because one filing is malformed if the remaining records can be processed safely.

## 18. Security and Privacy

- The application reads a public, supplied static JSON file.
- No authentication or user-specific data is part of V1.
- Do not add API keys, secrets or credentials to frontend source.
- Do not introduce unnecessary external data requests.
- Do not imply that the static dataset is live MCA data.
- Display the source and methodology disclaimer in the interface.
- Treat source values as data, not executable content.

## 19. Performance and Reliability

- Load the dataset once and reuse the processed result.
- Keep transformation functions pure where practical.
- Avoid repeating expensive processing inside individual UI components.
- Use stable keys for filing and timeline lists.
- Handle malformed records defensively.
- Avoid charting invalid or unavailable values as zero.
- Keep the implementation lightweight and compatible with modern Chrome, Edge, Firefox and Safari.

The supplied dataset is small, so a complex caching, server-processing or database architecture is unnecessary.

## 20. Testing Strategy

### 20.1 Unit Tests

Test pure functions independently:

- Date parsing and formatting.
- Financial unit conversion.
- Revenue growth.
- Profit growth.
- Profit margin.
- Profit/loss classification.
- Duplicate detection.
- Revised statement selection.
- Timeline event construction.
- Each anomaly rule.

### 20.2 Integration Tests

Verify the complete processing pipeline:

1. Load the supplied JSON.
2. Validate the dataset.
3. Normalise records.
4. Resolve duplicates and revisions.
5. Generate financial history.
6. Generate timeline events.
7. Detect anomalies.
8. Render the dashboard from processed output.

### 20.3 Acceptance Test Matrix

| Test ID | Scenario | Expected result |
|---|---|---|
| TC-01 | Load original JSON | Company dashboard renders |
| TC-02 | Duplicate S1081 | Duplicate detected and not double-counted |
| TC-03 | Mixed financial units | Values normalised correctly |
| TC-04 | Revised FY 2021–22 accounts | Revised statement selected for primary metrics |
| TC-05 | Missing FY 2020–21 | Missing year displayed, not zero |
| TC-06 | Loan repayment before registration | Chronology warning displayed without changing dates |
| TC-07 | Negative profit | Loss displayed correctly |
| TC-08 | Large revenue decline | Approximately 98.6% decrease identified |
| TC-09 | Empty filings array | Empty state displayed |
| TC-10 | Malformed JSON | Recoverable error state displayed |
| TC-11 | Unknown filing type | Record preserved as unclassified |
| TC-12 | Mobile viewport | No broken layout or unusable navigation |

### 20.4 Definition of Done

- [ ] All valid source records are represented.
- [ ] Duplicate and revised filings are handled correctly.
- [ ] Financial calculations are verified.
- [ ] All identified anomalies are surfaced.
- [ ] Every anomaly explains how it was handled.
- [ ] Timeline and financial charts are interactive.
- [ ] Empty and error states work.
- [ ] Mobile and desktop layouts work.
- [ ] Public deployment is accessible without login.
- [ ] GitHub repository is public.
- [ ] Actual AI chat exports are included.
- [ ] Demonstration video is ready.

## 21. Deployment Architecture

### 21.1 Build and Hosting

Use Vite to build the static frontend and Vercel to host the public application.

```mermaid
flowchart LR
    A["GitHub Repository"] --> B["Vercel Build"]
    B --> C["Static Production Assets"]
    C --> D["Public FileSure Website"]
    D --> E["Browser Loads React App"]
    E --> F["Browser Loads public/data/filings.json"]
    F --> G["Client-side Processing"]
    G --> H["Company Dashboard"]
```

### 21.2 Deployment Checklist

- Confirm `filings.json` is included in the production build under the expected public path.
- Run the production build locally.
- Verify the dashboard against the production build.
- Deploy to Vercel.
- Open the public URL in a fresh browser session.
- Verify all sections, filters, charts and responsive layouts.
- Verify that no development-only paths or local filesystem dependencies remain.

## 22. Three-Hour Implementation Plan

| Time | Phase | Engineering work |
|---|---|---|
| 0–25 min | Dataset and architecture | Inspect actual JSON, map fields, verify anomalies and define canonical types |
| 25–65 min | Data engine | Implement validation, normalisation, duplicate/revision handling, calculations and anomaly rules |
| 65–115 min | Dashboard | Build overview, timeline, financial charts and insights |
| 115–145 min | UI and responsiveness | Apply design system and responsive layouts |
| 145–165 min | Verification | Run calculations and edge-case tests; fix defects |
| 165–180 min | Submission | Deploy, push public repository and verify access |

Prioritise P0 functionality: JSON ingestion, financial normalisation, anomaly detection, financial dashboard and company timeline. Filing filters, responsive polish and error states are P1 and should follow without compromising correctness.

## 23. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Incorrect financial calculations | Pure calculation functions and independent manual verification |
| Duplicate financial records | Stable duplicate grouping and canonical record selection |
| Incorrect revision selection | Explicit revised-status precedence and retained original |
| Misleading financial trends | Display source values, missing states and methodology |
| Inconsistent date parsing | Strictly support documented formats |
| Missing data treated as zero | Use nullable values and explicit unavailable UI |
| Unsupported units | Flag and exclude from comparable calculations |
| Mobile layout problems | Test desktop, tablet and mobile viewports |
| Time overrun | Implement P0 features before polish |
| AI-generated implementation mistakes | Review code, test rules and document corrections |

## 24. Submission and Demonstration Requirements

The technical implementation is not complete until the required assignment evidence is prepared.

### 24.1 Submission Items

1. Public live website.
2. Public GitHub repository containing source code, README and project files.
3. `ai-chats` directory containing full, actual AI conversation exports as Markdown files.
4. Approximately five-minute project demonstration video, with a maximum duration of ten minutes.

Without the AI chat exports and demonstration video, the project will not be reviewed.

### 24.2 Demonstration Video

The video should show the developer's face and screen and explain:

1. What was built and how a customer uses it.
2. How JSON becomes the final dashboard.
3. How anomalies are detected.
4. Why the technology stack was selected.
5. An actual mistake made by AI.
6. How that mistake was identified and corrected.

The developer must be able to explain the code and architectural decisions.

## 25. Traceability to the PRD

| PRD area | System design coverage |
|---|---|
| Product vision and goals | Sections 1–2 |
| Scope and constraints | Section 3 |
| Dataset and business rules | Sections 7–13 |
| Financial normalisation and formulas | Sections 9 and 11 |
| Functional requirements FR-01 to FR-08 | Sections 8–17 |
| Page structure and design | Section 16 |
| System architecture and stack | Sections 4–6 |
| Data integrity | Sections 7–10 |
| Non-functional requirements | Sections 18–19 |
| Testing and acceptance | Section 20 |
| Deployment | Section 21 |
| Three-hour execution plan | Section 22 |
| Risks and mitigation | Section 23 |
| Submission requirements | Section 24 |

## 26. Open Verification Items

These items must be confirmed against the actual `filings.json` before implementation. They are intentionally not guessed in this document.

- Exact JSON root property names and nesting.
- Exact company field names and incorporation-date representation.
- Exact filing type strings and their variants.
- Exact filing date property and all observed date formats.
- Exact financial field names and unit labels.
- Exact revised-status representation.
- Exact loan reference fields used to match registration and repayment records.
- Exact director and shareholder field names.
- Whether any records contain malformed values beyond the cases listed in the PRD.

Once inspected, document the mapping in the raw JSON adapter and add fixtures/tests for the actual data.

## 27. Final Architecture Decisions

1. **Frontend-only V1:** React processes the supplied JSON in the browser.
2. **Deterministic data engine:** TypeScript performs financial calculations and anomaly detection; no LLM is involved in correctness-critical logic.
3. **Immutable source:** Original JSON records are never modified or deleted.
4. **Explicit resolution:** Duplicate records are not double-counted; revised statements take precedence for primary calculations.
5. **Transparent uncertainty:** Missing, invalid and suspicious values remain visible as such.
6. **Event-driven timeline:** Every supported filing type creates a meaningful event.
7. **Separated responsibilities:** Validation, normalisation, calculations, anomaly detection and UI rendering remain separate.
8. **Business-owner-first presentation:** The company story and business meaning lead; technical filing identifiers remain available for inspection.
9. **No unsupported conclusions:** An unusual movement is a potential anomaly, not proof of fraud or an incorrect filing.
10. **Submission evidence is part of completion:** Public deployment, actual AI chat exports and the demonstration video are required deliverables.

---

**Product principle:** Present facts accurately, explain calculations transparently, and never hide uncertainty.

**V1 objective:** One company. One clear story.
