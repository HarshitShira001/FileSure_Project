# FileSure — Company Story & Financial Intelligence Platform
# API Design Document

**Document type:** API and service contract design  
**Product:** FileSure Company Story  
**Version:** 1.0  
**Date:** 31 December 2026  
**Source documents:** `prd.md` v1.0 and `system-design.md` v1.0  
**API style:** Frontend service/module APIs with one static JSON resource  
**Deployment:** Vite-built React application hosted publicly

---

## 1. Purpose

This document defines the interfaces through which FileSure's frontend loads, validates, processes and exposes company filing data to the dashboard.

It is based on the product requirements and system architecture. Its purpose is to ensure that components use consistent data contracts and that the ingestion, normalisation, financial, timeline, anomaly and filing modules remain independently testable.

## 2. Important Architecture Decision

### 2.1 No Backend REST API in V1

The PRD explicitly excludes a backend database, live MCA API integration, authentication, real-time filing updates and user-specific dashboards. The system design specifies a frontend-only React application that processes the supplied JSON in the browser.

Therefore, V1 does **not** define or require REST endpoints such as:

- `GET /api/companies`
- `GET /api/companies/:id`
- `GET /api/financials`
- `POST /api/filings`

Adding an Express/FastAPI server or database solely to support these routes would contradict the approved V1 architecture.

### 2.2 Interfaces Included in V1

V1 has two kinds of interfaces:

1. **Static resource interface:** the browser loads `filings.json` from the application's public assets.
2. **Internal TypeScript service APIs:** typed functions pass data between the loader, validator, processing engines and React presentation layer.

The internal interfaces below are application contracts, not publicly exposed network endpoints.

### 2.3 Static Data Resource

| Property | Contract |
|---|---|
| Resource | `/data/filings.json` |
| Method | `GET` (browser static asset request) |
| Request body | None |
| Authentication | Not required |
| Response | Supplied company and filing JSON |
| Consumer | `dataLoader.ts` |
| Source | `public/data/filings.json` |
| Update model | Static deployment asset; no live refresh guarantee |

The exact raw JSON field names and nesting must be confirmed by inspecting the supplied `filings.json`. The API design does not invent a raw schema.

## 3. API Design Principles

- TypeScript interfaces are the contract between modules.
- Raw source records remain immutable.
- Validation occurs before business processing.
- Normalised and calculated values retain source traceability.
- Missing values use `null` or explicit unavailable states, never fabricated zero values.
- Unknown filing types are preserved.
- Duplicate and revised records remain available for audit/display.
- Financial calculations and anomaly detection are deterministic.
- Errors are represented as typed results and do not crash the whole dashboard.
- UI components consume view-ready data and do not independently recalculate business rules.

## 4. System API Map

```mermaid
flowchart TD
    A["React Application"] --> B["Company Data Service"]
    B --> C["Data Loader"]
    C --> D["Static Resource: /data/filings.json"]
    C --> E["Schema Validator"]
    E --> F["Raw Data Adapter"]
    F --> G["Normalisation Service"]
    G --> H["Duplicate Resolver"]
    H --> I["Revision Resolver"]

    I --> J["Financial API"]
    I --> K["Timeline API"]
    I --> L["Anomaly API"]
    I --> M["Filing Query API"]

    J --> N["Dashboard Data Contract"]
    K --> N
    L --> N
    M --> N
    N --> A
```

## 5. Common Data Contracts

The following types describe the application's canonical data. They are not the raw JSON schema. The raw adapter must map actual dataset fields into these contracts after inspection.

### 5.1 Common Enumerations

```ts
export type FilingKind =
  | "incorporation"
  | "accounts"
  | "annual_return"
  | "share_allotment"
  | "loan_registered"
  | "loan_repaid"
  | "director_joined"
  | "director_left"
  | "unknown";

export type FinancialUnit = "INR" | "LAKH" | "CRORE";

export type RevisionStatus =
  | "original"
  | "revised"
  | "unspecified";

export type AnomalySeverity =
  | "high"
  | "medium"
  | "informational";

export type DataStatus =
  | "available"
  | "missing"
  | "invalid"
  | "unsupported";
```

### 5.2 Company Contract

```ts
export interface Company {
  name: string;
  incorporationDate: string | null;
  incorporationYear: number | null;
  sourceFields: Record<string, unknown>;
}
```

### 5.3 Financial Amount Contract

```ts
export interface FinancialAmount {
  sourceValue: number | null;
  sourceUnit: string | null;
  valueInINR: number | null;
  valueInLakhs: number | null;
  status: DataStatus;
}
```

`sourceValue` and `sourceUnit` preserve what was reported. Normalised values are derived fields. If a unit is unsupported, the normalised values must be `null` and status must be `unsupported`.

### 5.4 Canonical Filing Contract

```ts
export interface CanonicalFiling {
  filingId: string | null;
  kind: FilingKind;
  sourceType: string;
  filingDate: string | null;
  rawDate: string | null;
  dateStatus: "valid" | "missing" | "invalid";
  financialYear: string | null;
  revisionStatus: RevisionStatus;
  revenue: FinancialAmount | null;
  profit: FinancialAmount | null;
  sourceIndex: number;
  sourceRecord: unknown;
  validationIssues: string[];
  duplicateOfSourceIndex: number | null;
}
```

### 5.5 Anomaly Contract

```ts
export interface DataAnomaly {
  id: string;
  ruleCode: string;
  title: string;
  description: string;
  severity: AnomalySeverity;
  category: string;
  affectedSourceIndices: number[];
  affectedFilingIds: string[];
  handlingExplanation: string;
}
```

### 5.6 Timeline Contract

```ts
export interface TimelineEvent {
  id: string;
  date: string | null;
  dateStatus: "valid" | "missing" | "invalid";
  kind: FilingKind;
  title: string;
  description: string;
  filingId: string | null;
  sourceIndex: number;
}
```

### 5.7 Financial Year Contract

```ts
export interface FinancialYearRecord {
  financialYear: string;
  revenueLakhs: number | null;
  profitLakhs: number | null;
  revenueGrowthPercent: number | null;
  profitGrowthPercent: number | null;
  profitMarginPercent: number | null;
  profitStatus: "profit" | "loss" | "break_even" | "unavailable";
  isMissing: boolean;
  hasRevision: boolean;
  selectedFilingId: string | null;
  selectedSourceIndex: number | null;
  originalFilingIds: string[];
}
```

## 6. API 01 — Data Loader

**File:** `src/services/dataLoader.ts`

### 6.1 Responsibility

Load the static JSON resource and convert transport/parsing failures into a recoverable result. It must not perform financial calculations or anomaly detection.

### 6.2 Function Contract

```ts
export interface LoadResult<T> {
  success: boolean;
  data: T | null;
  error: DataError | null;
}

export interface DataError {
  code:
    | "FETCH_FAILED"
    | "HTTP_ERROR"
    | "INVALID_JSON"
    | "INVALID_ROOT";
  message: string;
}

export async function loadCompanyDataset(
  resourceUrl?: string
): Promise<LoadResult<unknown>>;
```

### 6.3 Default Resource

```ts
const DEFAULT_DATA_URL = "/data/filings.json";
```

### 6.4 Behaviour

1. Request the configured static resource.
2. Check the HTTP response status.
3. Parse the response as JSON.
4. Return the parsed value without mutating it.
5. Return a typed error if fetching, HTTP response handling or JSON parsing fails.
6. Pass successfully parsed JSON to the validation layer.

### 6.5 Error Responses

| Code | Meaning | UI handling |
|---|---|---|
| `FETCH_FAILED` | Resource request failed | Show recoverable data-loading error |
| `HTTP_ERROR` | Server returned a non-success status | Show resource unavailable message |
| `INVALID_JSON` | Response is not valid JSON | Show malformed dataset message |
| `INVALID_ROOT` | Parsed value does not match required root structure | Show invalid dataset message |

The loader should not silently return an empty company when the resource fails.

## 7. API 02 — Validation and Raw Data Adapter

**File:** `src/lib/validation.ts`

### 7.1 Responsibility

Validate the root JSON structure and map actual raw records into safe canonical source representations. Zod is used for runtime validation.

### 7.2 Function Contracts

```ts
export interface ValidationIssue {
  code: string;
  message: string;
  sourceIndex: number | null;
  field: string | null;
}

export interface ValidationResult {
  success: boolean;
  company: Company | null;
  filings: CanonicalFiling[];
  issues: ValidationIssue[];
  fatalError: DataError | null;
}

export function validateAndMapDataset(
  input: unknown
): ValidationResult;
```

### 7.3 Responsibilities

- Validate root object and required company/filing structure.
- Validate that the filings collection is an array.
- Map actual source field names to canonical fields.
- Preserve unknown source properties.
- Preserve each source record and its original array index.
- Map recognised filing type values to `FilingKind`.
- Map unrecognised filing types to `unknown`.
- Record missing or malformed fields.
- Keep safe individual records when possible.
- Return a fatal error only when the dataset cannot be processed safely as a whole.

### 7.4 Validation Rules

| Input condition | API result |
|---|---|
| Invalid root | `success: false`, fatal error |
| Missing or non-array filings collection | Fatal structural error |
| Empty filings array | Valid result with `filings: []` |
| Unknown filing type | Preserve as `kind: "unknown"` |
| Missing optional field | Keep `null` and record issue if relevant |
| Malformed individual record | Preserve safe record data and attach issue where possible |
| Unsupported unit | Preserve source amount; normalisation later marks unsupported |

The adapter must not assume raw property names from this document. Exact mappings are an implementation verification item.

## 8. API 03 — Normalisation Service

**File:** `src/lib/normalization.ts`

### 8.1 Responsibility

Convert valid source dates and financial amounts into canonical forms without changing source values.

### 8.2 Function Contracts

```ts
export interface DateNormalizationResult {
  isoDate: string | null;
  status: "valid" | "missing" | "invalid";
  rawValue: string | null;
}

export function normalizeFilingDate(
  value: unknown
): DateNormalizationResult;

export function normalizeFinancialAmount(
  value: number | null,
  unit: string | null
): FinancialAmount;
```

### 8.3 Supported Date Formats

- `YYYY-MM-DD`
- `DD/MM/YYYY`

Valid dates are converted internally to ISO `YYYY-MM-DD`. Unsupported or invalid dates must not be guessed.

### 8.4 Financial Unit Conversion

| Source unit | INR multiplier |
|---|---:|
| INR / Rupees | 1 |
| Lakh / Lakhs | 100,000 |
| Crore / Crores | 10,000,000 |

The exact accepted string variants must be confirmed from the real dataset.

```ts
export function toINR(
  value: number,
  unit: string
): number | null;

export function toLakhs(
  value: number,
  unit: string
): number | null;
```

### 8.5 Normalisation Rules

- Preserve source value and source unit.
- Do not mutate the raw record.
- Missing amounts remain unavailable.
- Unsupported units return `null` for comparable values.
- Negative profit is valid financial data and must remain negative.
- Do not use `0` as a replacement for missing values.

## 9. API 04 — Duplicate Detection

**File:** `src/lib/deduplication.ts`

### 9.1 Responsibility

Identify duplicate filing records and provide canonical-record references without deleting source records.

### 9.2 Function Contracts

```ts
export interface DuplicateGroup {
  filingId: string;
  canonicalSourceIndex: number;
  duplicateSourceIndices: number[];
}

export interface DeduplicationResult {
  records: CanonicalFiling[];
  duplicateGroups: DuplicateGroup[];
}

export function detectDuplicateFilings(
  filings: CanonicalFiling[]
): DeduplicationResult;
```

### 9.3 Rules

- Group records by non-empty filing ID.
- Compare records sharing the identifier to verify that they represent the same filing.
- Account for normalised date representations when comparing records.
- Retain one canonical record for financial calculations.
- Preserve duplicate source records in the full filing collection.
- Attach duplicate metadata for filing-history display.
- Do not discard records merely because they share an identifier if their contents materially differ; surface ambiguity for review.

### 9.4 Known Expected Finding

Filing ID `S1081` appears twice for FY 2018–19 with identical financial values and different date formats. The engine must identify the duplicate and prevent double counting.

## 10. API 05 — Revision Resolver

**File:** `src/lib/revisionResolver.ts`

### 10.1 Responsibility

Select the correct primary account filing for each financial year while retaining original and revised records.

### 10.2 Function Contract

```ts
export interface RevisionResolution {
  financialYear: string;
  primaryFiling: CanonicalFiling | null;
  originalFilings: CanonicalFiling[];
  allAccountFilings: CanonicalFiling[];
  hasRevision: boolean;
  resolutionNote: string | null;
}

export function resolveAccountRevisions(
  filings: CanonicalFiling[]
): RevisionResolution[];
```

### 10.3 Rules

- Group account filings by financial year.
- Prefer a filing explicitly marked Revised for primary financial calculations.
- Retain original account filings.
- Do not add original and revised amounts together.
- If revision precedence is ambiguous, do not silently infer the correct version; return an ambiguity note.
- Preserve all source filings for the filing explorer.

### 10.4 Known Expected Finding

For FY 2021–22:

- Original: ₹402.9 lakh revenue and ₹31.5 lakh profit.
- Revised: ₹412.9 lakh revenue and ₹29.8 lakh profit.

The revised statement must be selected for primary metrics.

## 11. API 06 — Financial Calculation Engine

**File:** `src/lib/calculations.ts`

### 11.1 Responsibility

Produce reproducible financial metrics using normalised account records. This module must not read UI state or modify source filings.

### 11.2 Function Contracts

```ts
export function calculateRevenueGrowth(
  current: number | null,
  previous: number | null
): number | null;

export function calculateProfitGrowth(
  current: number | null,
  previous: number | null
): number | null;

export function calculateProfitMargin(
  profit: number | null,
  revenue: number | null
): number | null;

export function getProfitStatus(
  profit: number | null
): "profit" | "loss" | "break_even" | "unavailable";

export function buildFinancialHistory(
  resolutions: RevisionResolution[]
): FinancialYearRecord[];
```

### 11.3 Formula Contracts

**Revenue growth**

\[
\frac{Revenue_{current}-Revenue_{previous}}
{Revenue_{previous}}\times100
\]

**Profit growth**

\[
\frac{Profit_{current}-Profit_{previous}}
{|Profit_{previous}|}\times100
\]

**Profit margin**

\[
\frac{Profit}{Revenue}\times100
\]

### 11.4 Calculation Rules

- Return `null` if a required input is missing.
- Return `null` if the previous revenue/profit denominator is zero.
- Compare consecutive financial years only when both values are available.
- Do not calculate growth across FY 2020–21 as though the years were consecutive.
- For loss-to-profit or profit-to-loss transitions, provide a textual transition in the presentation layer instead of a misleading percentage.
- Keep negative profit values.
- Use revised statements as primary values.
- Do not round intermediate values; round only for display.

### 11.5 Expected Reference History

The generated history should match the PRD's supplied normalised reference values after the source dataset is processed:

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

This is a verification reference, not a replacement for runtime processing of `filings.json`.

## 12. API 07 — Timeline Builder

**File:** `src/lib/timelineBuilder.ts`

### 12.1 Responsibility

Convert every supported filing type into a readable company event.

### 12.2 Function Contract

```ts
export function buildCompanyTimeline(
  filings: CanonicalFiling[]
): TimelineEvent[];
```

### 12.3 Event Mapping

| Filing kind | Event representation |
|---|---|
| `incorporation` | Company established |
| `accounts` | Annual financial statements filed |
| `annual_return` | Annual return filed |
| `share_allotment` | Shares allotted / funds raised |
| `loan_registered` | Loan registration |
| `loan_repaid` | Loan repayment filing |
| `director_joined` | Director appointment |
| `director_left` | Director departure |
| `unknown` | Unclassified filing event |

### 12.4 Rules

- Preserve a reference to the source filing.
- Use normalised ISO date when valid.
- Sort valid dates chronologically.
- Do not invent dates.
- Keep missing/invalid-date events accessible but mark them as undated or requiring review.
- Keep director join and departure events separate, even on the same date.
- Do not infer ownership changes or legal relationships.

### 12.5 Known Expected Director Events

On 2 December 2020, create two separate events:

- Arvind Rao leaves.
- Farah Khan joins.

## 13. API 08 — Anomaly Detection

**File:** `src/lib/anomalyDetection.ts`

### 13.1 Responsibility

Run deterministic checks against canonical and resolved data and return explainable anomaly objects.

### 13.2 Function Contract

```ts
export interface AnomalyInput {
  filings: CanonicalFiling[];
  financialHistory: FinancialYearRecord[];
  duplicateGroups: DuplicateGroup[];
  revisionResolutions: RevisionResolution[];
}

export function detectAnomalies(
  input: AnomalyInput
): DataAnomaly[];
```

### 13.3 Rule Catalogue

| Rule code | Rule | Expected severity |
|---|---|---|
| `DUPLICATE_FILING` | Duplicate filing identifier | High |
| `INVALID_DATE` | Date cannot be parsed | Medium |
| `MISSING_FINANCIAL_YEAR` | Accounts missing for a financial-year slot | Medium |
| `MULTIPLE_ACCOUNT_FILINGS` | Multiple account records exist for a year | High when revision handling is relevant |
| `REVISED_STATEMENT` | Revised statement identified | High |
| `LOAN_CHRONOLOGY` | Repayment predates registration | High |
| `UNUSUAL_REVENUE_MOVEMENT` | Substantial reported revenue movement | High for known case |
| `NEGATIVE_PROFIT` | Reported profit is negative | Informational |
| `MISSING_FINANCIAL_FIELDS` | Account filing lacks required values | Medium |
| `UNSUPPORTED_UNIT` | Financial unit cannot be converted | Medium |

### 13.4 Anomaly Object Requirements

Every detected issue must include:

- Rule code.
- Title.
- Description.
- Severity.
- Affected source indices.
- Affected filing IDs.
- Handling explanation.

### 13.5 Known Expected Findings

1. Duplicate `S1081` filing.
2. Mixed date formats, with invalid dates flagged if any are found.
3. Revised FY 2021–22 account statement.
4. Missing FY 2020–21 accounts.
5. Loan repayment dated 30 June 2019 before registration dated 20 January 2020; both refer to Sample Bank and ₹1.2 crore.
6. FY 2023–24 revenue movement from ₹638 lakh to ₹8.91 lakh, approximately a 98.6% decrease.
7. Director departure and appointment on 2 December 2020 as informational timeline events.

The revenue movement must be described as unusual or potentially anomalous, not proven fraud or a confirmed data error. The loan dates must not be changed or reordered. The application must not claim successful repayment without further evidence.

### 13.6 Threshold Configuration

The PRD specifies the known revenue movement but does not define a universal percentage threshold for all companies. The implementation should make any threshold a named, documented rule constant and verify that it catches the known case. Do not present an invented threshold as a PRD requirement.

## 14. API 09 — Filing Query and Filtering

**File:** `src/lib/filingQuery.ts` or the filing selector in the filing feature.

### 14.1 Responsibility

Provide a filtered view of the complete source filing collection for the Filing Explorer.

### 14.2 Query Contract

```ts
export interface FilingFilters {
  filingType?: FilingKind | "all";
  financialYear?: string | "all";
}

export interface FilingQueryResult {
  records: CanonicalFiling[];
  totalCount: number;
  filteredCount: number;
}

export function filterFilings(
  filings: CanonicalFiling[],
  filters: FilingFilters
): FilingQueryResult;
```

### 14.3 Rules

- Support filtering by filing type.
- Support filtering by financial year.
- Keep duplicate and revised filings visible.
- Preserve unknown filing types.
- Do not mutate the original filing collection.
- Missing financial year must remain distinguishable from a specific year.
- Filing count in company overview must represent original source filing count, not only deduplicated financial statements.

No server-side pagination or search endpoint is needed for the supplied V1 dataset.

## 15. API 10 — Company Dashboard Service

**File:** `src/hooks/useCompanyData.ts` and/or `src/services/companyDataService.ts`

### 15.1 Responsibility

Coordinate the pipeline once and expose a single processed result to the React application.

### 15.2 Dashboard Contract

```ts
export interface CompanyDashboardData {
  company: Company | null;
  sourceRecordCount: number;
  canonicalFilings: CanonicalFiling[];
  duplicateGroups: DuplicateGroup[];
  financialHistory: FinancialYearRecord[];
  timelineEvents: TimelineEvent[];
  anomalies: DataAnomaly[];
  validationIssues: ValidationIssue[];
}

export type CompanyDataState =
  | { status: "loading" }
  | { status: "success"; data: CompanyDashboardData }
  | { status: "error"; error: DataError };
```

### 15.3 Service Contract

```ts
export async function getCompanyDashboardData():
  Promise<CompanyDataState>;
```

### 15.4 Execution Order

1. Load static JSON.
2. Validate root and filing records.
3. Map raw data to canonical records.
4. Normalise dates and financial amounts.
5. Detect duplicates.
6. Resolve account revisions.
7. Build financial history.
8. Build company timeline.
9. Detect anomalies.
10. Return dashboard data.

The service must not return a success state when a fatal loading/root-validation error prevents processing.

If individual records are malformed but the rest of the dataset can be safely processed, return the valid dashboard data together with validation issues.

## 16. API 11 — Overview Selector

**File:** `src/lib/overviewSelector.ts` or overview feature selector.

### 16.1 Responsibility

Create overview metrics from processed dashboard data. It must not independently recalculate financial formulas.

### 16.2 Contract

```ts
export interface CompanyOverviewSummary {
  companyName: string;
  incorporationDate: string | null;
  incorporationYear: number | null;
  totalSourceFilings: number;
  latestFinancialYear: string | null;
  latestRevenueLakhs: number | null;
  latestProfitLakhs: number | null;
  anomalyGroupCount: number;
}

export function buildCompanyOverview(
  data: CompanyDashboardData
): CompanyOverviewSummary;
```

### 16.3 Rules

- Use the latest available financial year, not simply the latest year slot.
- Use selected/revised financial values for latest financial metrics.
- Preserve missing values.
- Count original source filings separately from canonical/deduplicated records.
- Define anomaly count as the number of anomaly groups returned by the anomaly engine, not the number of affected source records.

## 17. API Error Handling

### 17.1 Error Categories

| Category | Example | Handling |
|---|---|---|
| Resource error | JSON file unavailable | Global recoverable error state |
| Parse error | Invalid JSON syntax | Global malformed-data state |
| Schema error | Invalid root shape | Global invalid-dataset state |
| Record validation issue | Missing filing field | Continue where safe and report issue |
| Date issue | Unparseable date | Preserve record, exclude from date ordering |
| Financial issue | Missing revenue or profit | Display unavailable |
| Unit issue | Unsupported financial unit | Exclude from comparable calculations and flag |
| Empty state | No filings | Show empty filing state |
| No accounts | No financial statements | Show financial empty state |
| No anomalies | No rule triggered | Show explicit no-issues-detected state |

### 17.2 Error Handling Rules

- Do not throw unhandled errors from record-level parsing.
- Do not silently drop records.
- Do not silently replace unavailable values with zero.
- Do not silently change suspicious source values.
- Keep error and warning states distinct.
- Show partial data if safe processing is possible.
- Keep validation issues traceable to their source record.

## 18. API Security

V1 uses a public static JSON resource and browser-side processing.

- No authentication or authorisation API is required.
- No API secrets or private keys should be placed in frontend code.
- No user data is collected by these interfaces.
- Do not add mutation endpoints.
- Treat JSON values as untrusted data.
- Render source strings as text, not executable HTML.
- Do not claim the static resource is live MCA data.

## 19. Testing the API Contracts

### 19.1 Unit Tests

| Module | Required tests |
|---|---|
| Data loader | Successful fetch, HTTP failure, invalid JSON |
| Validator | Valid root, invalid root, empty filings, unknown filing type |
| Normalisation | Both date formats, invalid date, INR/lakh/crore conversions, unsupported unit |
| Deduplication | Duplicate S1081, distinct records sharing an ID, source preservation |
| Revision resolver | Original/revised selection, original retained, ambiguous revision |
| Financial engine | Growth, margin, zero denominator, negative profit, missing year |
| Timeline builder | Every filing type, invalid dates, separate director events |
| Anomaly engine | All required anomaly rules and severity/affected records |
| Filing query | Type filter, year filter, all records, unknown type |
| Dashboard service | Complete pipeline, fatal load error, partial record issues |

### 19.2 Required Integration Checks

- The loaded dataset produces 19 source filing records when the supplied source is the PRD-described dataset.
- The source filing count remains distinct from deduplicated account records.
- S1081 is not double-counted in financial calculations.
- Revised FY 2021–22 values are selected.
- FY 2020–21 remains missing.
- The loan chronology warning is generated without altering dates.
- The approximately 98.6% revenue decrease is identified.
- Negative profits are displayed as losses.
- Unknown filing types remain represented.
- Empty and malformed data states render without crashing.

## 20. API-to-PRD Traceability

| PRD requirement | API contract |
|---|---|
| FR-01 Data ingestion and validation | Data Loader; Validation and Raw Data Adapter |
| FR-02 Company overview | Company Dashboard Service; Overview Selector |
| FR-03 Company timeline | Timeline Builder |
| FR-04 Financial analytics | Normalisation Service; Financial Calculation Engine |
| FR-05 Anomaly detection | Anomaly Detection API |
| FR-06 Filing explorer | Filing Query and Filtering API |
| FR-07 Responsive interface | Presentation layer consumes API view models; responsive layout is a UI concern |
| FR-08 Empty and error states | Loader, validation and common error contracts |
| Source-data integrity | Canonical contracts, duplicate resolver and revision resolver |
| Deterministic processing | Financial and anomaly APIs |
| Public deployment | Static resource interface and Vercel hosting |

## 21. Future API Possibilities — Not V1

The following may be considered only in a future version and must not be implemented as part of the current take-home scope without an explicit product change:

- Company search by CIN/LLPIN.
- Live MCA data integration.
- Backend company and filing endpoints.
- User authentication and user-specific dashboards.
- Original filing document retrieval.
- AI-generated company summaries with source references.
- Downloadable reports.
- Company-to-company comparisons.

If these capabilities are introduced later, the API should be versioned and designed alongside the new backend/security/data requirements.

## 22. Open Verification Items

Before implementing the raw adapter, inspect the actual `filings.json` and confirm:

- Root JSON property names and nesting.
- Company identity and incorporation field names.
- Filing identifier field.
- Filing type strings and variants.
- Filing date field and all observed date representations.
- Financial year field.
- Revenue and profit field names.
- Unit labels and variants.
- Revised-status representation.
- Loan matching fields for bank and amount.
- Director name fields and event types.
- Fields required to describe annual returns and share allotments.

These details are not specified as exact JSON property names in the PRD or system design. They must be confirmed from the actual dataset rather than guessed.

## 23. Final API Decisions

1. V1 does not expose a custom backend REST API.
2. The only network resource required is the static `GET /data/filings.json` asset.
3. All business operations are exposed as typed internal TypeScript functions.
4. Zod validates the real JSON structure before processing.
5. The raw dataset remains immutable and traceable.
6. Duplicate records are identified but retained.
7. Revised statements are selected for primary calculations while original statements remain accessible.
8. Financial calculations use normalised values and explicit missing states.
9. Anomaly detection is deterministic and explainable.
10. UI components consume processed contracts rather than implementing business rules themselves.

---

**API principle:** Keep the V1 interface simple, typed, deterministic and transparent. Do not introduce backend endpoints where local TypeScript service contracts satisfy the product requirements.
