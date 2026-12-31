# FileSure — Company Story & Financial Intelligence Platform
# Database Design Document

**Document type:** Database architecture and schema specification  
**Product:** FileSure Company Story  
**Version:** 1.0  
**Date:** 31 December 2026  
**Database:** PostgreSQL  
**Based on:** `prd.md`, `system-design.md`, and `api-design.md`  
**Architecture decision:** PostgreSQL-backed application (updated from the original frontend-only V1 design)

---

## 1. Purpose

This document defines the database architecture for FileSure Company Story. It describes how company information, original MCA-style filing records, normalised filing data, financial statements, timeline events, duplicate relationships, revisions, and detected data-quality issues will be stored in PostgreSQL.

The database must support the product requirements:

- Present a company's history chronologically.
- Consolidate financial information across financial years and units.
- Preserve original filing records without modifying source evidence.
- Detect duplicate filings without deleting source records.
- Prefer revised account statements for primary financial calculations while retaining original versions.
- Represent missing values as unavailable, not zero.
- Store explainable data-quality findings and unusual movements.
- Keep source facts separate from normalised data and calculated insights.

This design introduces a backend and database because the project direction has now explicitly changed to use PostgreSQL. It supersedes the earlier no-database decision in the V1 sections of the PRD, System Design and API Design. Those documents should be updated to reflect this architecture before implementation.

## 2. Database Selection

### 2.1 Selected database: PostgreSQL

PostgreSQL is selected because the domain contains strongly related entities and requires reliable handling of financial records.

Reasons:

1. **Relational structure:** Companies, filings, financial statements, directors, events and anomalies have clear relationships.
2. **Data integrity:** Foreign keys, unique constraints, check constraints and transactions protect record consistency.
3. **Financial precision:** `NUMERIC` supports exact decimal values and avoids floating-point rounding errors in stored financial amounts.
4. **JSONB support:** Original filing payloads can be retained even when the raw source schema varies between filing types.
5. **Query capability:** SQL supports financial-year filtering, company timelines, filing exploration and reporting.
6. **Extensibility:** The schema can later support multiple companies and additional filing categories.

### 2.2 Supporting storage

PostgreSQL stores structured records and original JSON payloads. If original MCA PDF/document files are introduced in a future version, store the binary files in object storage (for example, S3-compatible storage) and keep their metadata and object keys in PostgreSQL. Do not store large document binaries directly in the relational tables unless a specific requirement justifies it.

## 3. Scope and Assumptions

### 3.1 Included

- One company initially, with a schema that supports multiple companies.
- Dataset import tracking.
- Original filing record preservation.
- Canonical filing metadata.
- Financial statement values and financial-year association.
- Original/revised filing relationships.
- Duplicate filing relationships.
- Company timeline events.
- Rule-based anomaly/data-quality findings.
- Financial summary queries.
- Auditability and source traceability.

### 3.2 Not included in the current scope

- User accounts, authentication and permissions.
- Multi-tenant organisations or subscription billing.
- Live MCA integration.
- Original filing document binaries.
- AI-generated financial conclusions.
- Automated legal or financial advice.
- User-specific dashboards.

These can be added in a later product phase if the PRD is expanded.

### 3.3 Dataset-specific facts to preserve

The PRD and System Design identify these cases, which the database and ingestion process must support:

- The supplied dataset contains 19 filing records.
- There are eight distinct financial years with accounts across nine slots from FY 2016–17 to FY 2024–25; FY 2020–21 is missing.
- Filing ID `S1081` appears twice for FY 2018–19 and must be flagged as a duplicate while both source records remain available.
- FY 2021–22 has original accounts (₹402.9 lakh revenue and ₹31.5 lakh profit) and revised accounts (₹412.9 lakh revenue and ₹29.8 lakh profit). The revised statement is primary for financial calculations; the original remains accessible.
- Director changes on 2 December 2020 must produce two separate events: Arvind Rao leaves and Farah Khan joins.
- A loan repayment dated 30 June 2019 predates company registration on 20 January 2020; preserve the source dates and flag the chronology issue.
- Revenue falls from ₹638 lakh to ₹8.91 lakh between FY 2022–23 and FY 2023–24 (approximately 98.6%); this is an unusual movement to highlight, not proof of fraud or a confirmed data error.

These are test/reference facts, not values to hardcode into production tables. Runtime records must be imported from the supplied dataset.

## 4. High-Level Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Backend API]
    B --> C[Application Services]
    C --> D[Ingestion and Validation]
    D --> E[Normalisation and Resolution]
    E --> F[(PostgreSQL)]
    C --> G[Financial Engine]
    C --> H[Timeline Engine]
    C --> I[Anomaly Engine]
    G --> F
    H --> F
    I --> F
    F --> C
    C --> B
    B --> A
```

### 4.1 Responsibilities

| Layer | Responsibility |
|---|---|
| React frontend | Display overview, timeline, financials, insights and filings |
| Backend API | Validate requests, enforce business rules and return response DTOs |
| Ingestion service | Import raw dataset and preserve source payloads |
| Normalisation service | Map source fields, dates and financial units to canonical values |
| Resolution service | Identify duplicates and select revised statements |
| Financial service | Calculate financial-year metrics and growth |
| Timeline service | Produce chronological company events |
| Anomaly service | Run deterministic data-quality rules |
| PostgreSQL | Persist source, canonical and derived records |

**Important:** The browser must never connect directly to PostgreSQL. Database credentials remain on the server. The frontend communicates with a backend API.

## 5. Data Modelling Principles

1. **Preserve source evidence:** Store each imported source record as JSONB and do not overwrite it during normalisation.
2. **Separate source and canonical data:** Keep raw payloads separate from mapped columns used by application queries.
3. **Use stable identifiers:** Use UUID primary keys internally; retain source filing IDs as external identifiers.
4. **Use exact numeric types:** Use `NUMERIC`, not `FLOAT` or `REAL`, for financial values.
5. **Do not invent missing data:** Use `NULL` for unavailable values.
6. **Retain duplicate records:** Duplicate detection creates a relationship/issue; it does not delete source rows.
7. **Retain revised records:** Store original and revised filings and link them explicitly.
8. **Keep derived data traceable:** A financial value, timeline event or anomaly must point back to its source filing(s).
9. **Use UTC timestamps:** Store operational timestamps as `TIMESTAMPTZ`; keep filing/effective dates as `DATE`.
10. **Do not hardcode dataset facts:** Import actual values from the source JSON.

## 6. Entity Relationship Diagram

```mermaid
erDiagram
    companies ||--o{ dataset_imports : has
    dataset_imports ||--o{ filings : imports
    companies ||--o{ filings : owns
    filings ||--o| financial_statements : contains
    filings ||--o{ filing_relationships : participates
    filings ||--o{ company_events : generates
    companies ||--o{ company_events : has
    companies ||--o{ data_quality_issues : has
    dataset_imports ||--o{ data_quality_issues : produces
    filings ||--o{ issue_filings : affects
    data_quality_issues ||--o{ issue_filings : references
```

### 6.1 Main entities

| Table | Purpose |
|---|---|
| `companies` | Company identity and profile |
| `dataset_imports` | Tracks each dataset ingestion attempt/version |
| `filings` | One row per source filing record, including duplicates |
| `financial_statements` | Normalised financial values for account filings |
| `filing_relationships` | Duplicate and original/revised relationships |
| `company_events` | Timeline-ready company events |
| `data_quality_issues` | Explainable anomaly and validation findings |
| `issue_filings` | Many-to-many link between issues and affected filings |

## 7. PostgreSQL Schema

The SQL below is a proposed logical schema. It does not assume exact raw JSON property names. The ingestion adapter must be mapped after inspecting the actual `filings.json`.

### 7.1 Extensions and common types

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE filing_kind AS ENUM (
    'incorporation',
    'accounts',
    'annual_return',
    'share_allotment',
    'loan_registered',
    'loan_repaid',
    'director_joined',
    'director_left',
    'unknown'
);

CREATE TYPE revision_status AS ENUM (
    'original',
    'revised',
    'unspecified'
);

CREATE TYPE relationship_type AS ENUM (
    'duplicate_of',
    'revised_version_of',
    'related_to'
);

CREATE TYPE issue_severity AS ENUM (
    'high',
    'medium',
    'informational'
);

CREATE TYPE issue_status AS ENUM (
    'open',
    'reviewed',
    'resolved',
    'dismissed'
);

CREATE TYPE import_status AS ENUM (
    'pending',
    'processing',
    'completed',
    'completed_with_warnings',
    'failed'
);
```

### 7.2 `companies`

Stores the company profile. Multiple companies can be supported later even though the current assignment begins with one supplied company.

```sql
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cin VARCHAR(32) UNIQUE,
    name TEXT NOT NULL,
    incorporation_date DATE,
    incorporation_year SMALLINT,
    status VARCHAR(50),
    source_fields JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT companies_incorporation_year_check
        CHECK (
            incorporation_year IS NULL
            OR incorporation_year BETWEEN 1800 AND 2200
        )
);
```

`source_fields` retains additional company properties that do not yet have dedicated columns. Do not guess a CIN or status if the supplied dataset does not contain it.

### 7.3 `dataset_imports`

Tracks ingestion attempts. It allows the application to identify which dataset version produced a filing or anomaly.

```sql
CREATE TABLE dataset_imports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id),
    source_name TEXT NOT NULL,
    source_version VARCHAR(100),
    source_checksum CHAR(64),
    status import_status NOT NULL DEFAULT 'pending',
    total_records INTEGER NOT NULL DEFAULT 0,
    accepted_records INTEGER NOT NULL DEFAULT 0,
    rejected_records INTEGER NOT NULL DEFAULT 0,
    warning_count INTEGER NOT NULL DEFAULT 0,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    error_summary TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT dataset_imports_counts_nonnegative
        CHECK (
            total_records >= 0
            AND accepted_records >= 0
            AND rejected_records >= 0
            AND warning_count >= 0
        )
);
```

Recommended `source_name` for the assignment: `filings.json`. Compute `source_checksum` from the file bytes in the backend to detect identical imports. The checksum is not a substitute for record-level duplicate detection.

### 7.4 `filings`

One row represents one source filing record. If the source JSON contains the same filing twice, both records are stored with distinct internal IDs and their original source positions.

```sql
CREATE TABLE filings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id),
    import_id UUID NOT NULL REFERENCES dataset_imports(id),

    source_record_index INTEGER NOT NULL,
    source_filing_id TEXT,
    source_filing_type TEXT,
    filing_kind filing_kind NOT NULL DEFAULT 'unknown',

    filing_date DATE,
    raw_filing_date TEXT,
    financial_year VARCHAR(9),
    revision_status revision_status NOT NULL DEFAULT 'unspecified',

    is_valid BOOLEAN NOT NULL DEFAULT TRUE,
    validation_issues JSONB NOT NULL DEFAULT '[]'::jsonb,

    -- Immutable copy of the original source record.
    raw_payload JSONB NOT NULL,

    -- Optional adapter-produced canonical fields not represented above.
    canonical_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT filings_source_index_nonnegative
        CHECK (source_record_index >= 0),

    CONSTRAINT filings_financial_year_format
        CHECK (
            financial_year IS NULL
            OR financial_year ~ '^[0-9]{4}-[0-9]{2}$'
        ),

    CONSTRAINT filings_import_source_index_unique
        UNIQUE (import_id, source_record_index)
);
```

Important implementation notes:

- `source_filing_id` is not globally unique because duplicate source IDs are part of the known dataset.
- `source_filing_type` preserves the original type label.
- `filing_kind` is the mapped canonical category.
- `raw_filing_date` preserves the exact source representation, including invalid values.
- `filing_date` is populated only when the date can be parsed safely.
- `raw_payload` must not be modified by normalisation, duplicate resolution or anomaly detection.
- `source_record_index` preserves the source record's position within an import.

### 7.5 `financial_statements`

Stores normalised financial data for account filings. A filing may have one associated financial statement.

```sql
CREATE TABLE financial_statements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    filing_id UUID NOT NULL UNIQUE REFERENCES filings(id) ON DELETE RESTRICT,

    financial_year VARCHAR(9) NOT NULL,

    revenue_source_value NUMERIC(24, 4),
    revenue_source_unit VARCHAR(30),
    revenue_inr NUMERIC(30, 4),
    revenue_lakhs NUMERIC(24, 4),

    profit_source_value NUMERIC(24, 4),
    profit_source_unit VARCHAR(30),
    profit_inr NUMERIC(30, 4),
    profit_lakhs NUMERIC(24, 4),

    is_primary_for_year BOOLEAN NOT NULL DEFAULT FALSE,
    is_complete BOOLEAN NOT NULL DEFAULT TRUE,
    normalisation_issues JSONB NOT NULL DEFAULT '[]'::jsonb,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT financial_statements_year_format
        CHECK (financial_year ~ '^[0-9]{4}-[0-9]{2}$'),

    CONSTRAINT financial_statements_nonnegative_revenue
        CHECK (revenue_source_value IS NULL OR revenue_source_value >= 0)
);
```

Notes:

- Negative profit is valid and must be retained.
- Revenue is constrained as non-negative for this product's expected dataset; remove this constraint if the source domain later permits negative revenue adjustments.
- A missing revenue or profit remains `NULL`.
- Keep both original source amount/unit and normalised amount.
- `revenue_lakhs` and `profit_lakhs` are convenient display/query values; INR columns are the normalised base.
- Do not create a statement row for non-account filings.
- The source filing remains the authority for whether a statement is original or revised.

Only one financial statement per company and financial year should be primary. Because this rule spans tables, enforce it through a transaction-safe service operation or a trigger. A partial unique index can enforce the condition after adding `company_id` and `financial_year` to this table, or by using a dedicated primary-selection table. Recommended simpler option: add `company_id` to `financial_statements` and create the index below.

```sql
ALTER TABLE financial_statements
    ADD COLUMN company_id UUID REFERENCES companies(id);

CREATE UNIQUE INDEX uq_primary_statement_per_company_year
    ON financial_statements (company_id, financial_year)
    WHERE is_primary_for_year = TRUE;
```

The ingestion service must populate `company_id` consistently from the related filing.

### 7.6 `filing_relationships`

Stores explicit relationships between filing records. It supports duplicate and revised filing handling without deleting either source record.

```sql
CREATE TABLE filing_relationships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_filing_id UUID NOT NULL REFERENCES filings(id) ON DELETE RESTRICT,
    related_filing_id UUID NOT NULL REFERENCES filings(id) ON DELETE RESTRICT,
    relationship relationship_type NOT NULL,
    explanation TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT filing_relationships_not_self
        CHECK (source_filing_id <> related_filing_id),

    CONSTRAINT filing_relationships_unique
        UNIQUE (source_filing_id, related_filing_id, relationship)
);
```

Relationship conventions:

- `duplicate_of`: source filing is a duplicate copy of the related filing. The canonical record should be identified consistently by the ingestion/resolution service.
- `revised_version_of`: revised filing points to the original filing it replaces for primary financial calculations.
- `related_to`: general relationship where neither duplicate nor revision semantics apply.

Do not infer a revision relationship solely because two filings share a financial year. Use an explicit revised indicator or verified source evidence.

### 7.7 `company_events`

Stores timeline events derived from source filings. The event is derived data; its source filing remains unchanged.

```sql
CREATE TABLE company_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id),
    filing_id UUID REFERENCES filings(id) ON DELETE RESTRICT,

    event_type filing_kind NOT NULL,
    event_date DATE,
    raw_event_date TEXT,
    date_status VARCHAR(20) NOT NULL DEFAULT 'valid',

    title TEXT NOT NULL,
    description TEXT NOT NULL,
    event_data JSONB NOT NULL DEFAULT '{}'::jsonb,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT company_events_date_status_check
        CHECK (date_status IN ('valid', 'missing', 'invalid'))
);
```

Examples:

- Incorporation event.
- Accounts filed event.
- Annual return event.
- Director joined event.
- Director left event.
- Share allotment event.
- Loan registered event.
- Loan repaid event.

The director changes on 2 December 2020 must be represented as two separate event rows. If a source filing produces multiple events, it may be referenced by multiple rows.

### 7.8 `data_quality_issues`

Stores deterministic validation and anomaly results with an explanation and handling details.

```sql
CREATE TABLE data_quality_issues (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id),
    import_id UUID REFERENCES dataset_imports(id),

    rule_code VARCHAR(100) NOT NULL,
    category VARCHAR(80) NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    severity issue_severity NOT NULL,
    status issue_status NOT NULL DEFAULT 'open',

    handling_explanation TEXT NOT NULL,
    detected_value JSONB NOT NULL DEFAULT '{}'::jsonb,
    expected_value JSONB NOT NULL DEFAULT '{}'::jsonb,

    detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ
);
```

Suggested rule codes:

| Rule code | Meaning |
|---|---|
| `DUPLICATE_FILING_ID` | Duplicate filing identifier/record |
| `INVALID_FILING_DATE` | Date cannot be parsed |
| `MISSING_FINANCIAL_YEAR` | Expected financial year has no account statement |
| `MULTIPLE_ACCOUNT_FILINGS` | More than one account filing exists for a year |
| `REVISED_FINANCIAL_STATEMENT` | Revised accounts are present |
| `LOAN_CHRONOLOGY_CONFLICT` | Loan event predates incorporation or conflicts chronologically |
| `UNUSUAL_REVENUE_MOVEMENT` | Large revenue movement between comparable years |
| `NEGATIVE_PROFIT` | Reported profit is negative |
| `MISSING_FINANCIAL_FIELD` | Revenue or profit is unavailable |
| `UNSUPPORTED_FINANCIAL_UNIT` | Unit cannot be safely normalised |

Severity must be assigned by the deterministic rule configuration. An unusual movement is not automatically a confirmed data error. Do not describe any anomaly as fraud.

### 7.9 `issue_filings`

Links an issue to one or more affected source filings.

```sql
CREATE TABLE issue_filings (
    issue_id UUID NOT NULL REFERENCES data_quality_issues(id) ON DELETE CASCADE,
    filing_id UUID NOT NULL REFERENCES filings(id) ON DELETE RESTRICT,
    PRIMARY KEY (issue_id, filing_id)
);
```

A missing financial year may not have a filing to reference. In that case, store the affected financial year in `detected_value` and leave the issue without a filing link.

## 8. Financial Data Rules

### 8.1 Unit conversion

Use the following conversion factors:

| Source unit | INR multiplier |
|---|---:|
| INR / Rupees | 1 |
| Lakh / Lakhs | 100,000 |
| Crore / Crores | 10,000,000 |

Store source value and source unit. If the unit is unsupported, do not guess; set the normalised value to `NULL` and create an issue.

### 8.2 Financial-year selection

For each company and financial year:

1. Keep all source account filings.
2. Identify original and revised filings from source evidence.
3. Select the revised filing as primary when it is explicitly marked revised and the relationship is clear.
4. Keep the original filing and link it to the revised filing.
5. If revision status is ambiguous, do not silently choose; surface a data-quality issue.
6. Do not add original and revised values together.

### 8.3 Missing financial years

FY 2020–21 is missing in the known reference dataset. Represent the missing year in the financial-year series returned by the service, not by inserting a fake zero-value financial statement.

A calendar of expected years can be generated by the financial service. The database should only store actual source statements.

### 8.4 Calculated metrics

The database stores reported and normalised financial facts. The financial service calculates:

**Revenue growth**

`((current_revenue - previous_revenue) / previous_revenue) * 100`

**Profit growth**

`((current_profit - previous_profit) / ABS(previous_profit)) * 100`

**Profit margin**

`(profit / revenue) * 100`

Return `NULL`/unavailable when required values are missing or the denominator is zero. Do not calculate growth across a missing financial year as though the years were consecutive. Handle loss-to-profit transitions with an explanatory label where a percentage would be misleading.

Derived metrics can be calculated on request for the current dataset size. If later performance measurements justify caching, add a versioned summary table or materialized view and document its refresh strategy. Do not duplicate calculated values without a clear invalidation policy.

## 9. Indexing Strategy

Create indexes for the main query paths.

```sql
CREATE INDEX idx_filings_company_date
    ON filings (company_id, filing_date DESC);

CREATE INDEX idx_filings_company_financial_year
    ON filings (company_id, financial_year);

CREATE INDEX idx_filings_source_id
    ON filings (company_id, source_filing_id);

CREATE INDEX idx_filings_kind
    ON filings (company_id, filing_kind);

CREATE INDEX idx_filings_import
    ON filings (import_id);

CREATE INDEX idx_financial_statements_company_year
    ON financial_statements (company_id, financial_year);

CREATE INDEX idx_company_events_company_date
    ON company_events (company_id, event_date);

CREATE INDEX idx_issues_company_severity_status
    ON data_quality_issues (company_id, severity, status);

CREATE INDEX idx_filings_raw_payload_gin
    ON filings USING GIN (raw_payload);
```

The JSONB GIN index is useful only if the application needs to query inside raw payloads. If all queries use canonical columns, omit it to reduce index size and write overhead.

## 10. Data Ingestion and Transaction Workflow

Each import should be processed in a controlled sequence.

```mermaid
sequenceDiagram
    participant API as Backend API
    participant Importer as Ingestion Service
    participant DB as PostgreSQL
    participant Rules as Processing Engines

    API->>Importer: Submit dataset
    Importer->>DB: Create import record (processing)
    Importer->>Importer: Parse and validate source JSON
    Importer->>DB: Insert company and source filing rows
    Importer->>Rules: Normalise and resolve filings
    Rules->>DB: Insert financial statements and relationships
    Rules->>DB: Insert timeline events and issues
    Importer->>DB: Mark import completed / warnings
    Importer-->>API: Import summary
```

### 10.1 Recommended transaction boundaries

- Create the `dataset_imports` row first so failed imports remain observable.
- Validate the root JSON before inserting filing records.
- Insert company and filing records in a transaction.
- Insert normalised financial statements and filing relationships in a transaction.
- Generate timeline events and anomaly findings in a transaction.
- Update import status and counts after processing.
- If a stage fails, roll back that stage and mark the import failed with a safe error summary.
- Never delete the previous successful import automatically when a new import fails.

### 10.2 Re-import behaviour

For the assignment, use a deterministic import policy:

- Calculate a checksum of the source file.
- If the same checksum has already completed successfully for the same company, avoid creating an unnecessary duplicate import unless a forced re-import is requested.
- If the file changes, create a new import record.
- Preserve previous imports for auditability.
- The application should identify which import is active for dashboard queries. This can be implemented with an `is_active` flag on `dataset_imports` plus a transaction that ensures only one active import per company, or with a separate active-import mapping table.

If using `is_active`, add:

```sql
ALTER TABLE dataset_imports
    ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT FALSE;

CREATE UNIQUE INDEX uq_active_import_per_company
    ON dataset_imports (company_id)
    WHERE is_active = TRUE;
```

Switch active imports transactionally only after the new import has completed successfully.

## 11. Query Design

### 11.1 Company overview

The overview endpoint should read company identity, filing count, latest primary financial year, latest available revenue/profit and open issue counts. Use aggregate queries over the active import's filings and financial statements.

### 11.2 Filing history

```sql
SELECT
    f.id,
    f.source_filing_id,
    f.source_filing_type,
    f.filing_kind,
    f.filing_date,
    f.financial_year,
    f.revision_status,
    f.validation_issues
FROM filings f
JOIN dataset_imports di ON di.id = f.import_id
WHERE f.company_id = $1
  AND di.is_active = TRUE
  AND ($2::filing_kind IS NULL OR f.filing_kind = $2)
  AND ($3::varchar IS NULL OR f.financial_year = $3)
ORDER BY f.filing_date DESC NULLS LAST, f.source_record_index;
```

### 11.3 Financial history

```sql
SELECT
    fs.financial_year,
    fs.revenue_lakhs,
    fs.profit_lakhs,
    fs.revenue_inr,
    fs.profit_inr,
    fs.filing_id
FROM financial_statements fs
JOIN filings f ON f.id = fs.filing_id
JOIN dataset_imports di ON di.id = f.import_id
WHERE fs.company_id = $1
  AND di.is_active = TRUE
  AND fs.is_primary_for_year = TRUE
ORDER BY fs.financial_year;
```

The service should fill expected missing financial-year slots in its response without creating fabricated database records.

### 11.4 Timeline

```sql
SELECT
    id,
    event_type,
    event_date,
    date_status,
    title,
    description,
    filing_id,
    event_data
FROM company_events
WHERE company_id = $1
ORDER BY event_date ASC NULLS LAST, created_at ASC;
```

### 11.5 Data insights

```sql
SELECT
    id,
    rule_code,
    category,
    title,
    description,
    severity,
    status,
    handling_explanation,
    detected_value,
    expected_value,
    detected_at
FROM data_quality_issues
WHERE company_id = $1
ORDER BY
    CASE severity
        WHEN 'high' THEN 1
        WHEN 'medium' THEN 2
        ELSE 3
    END,
    detected_at DESC;
```

## 12. Backend API Alignment

The existing `api-design.md` was written for a frontend-only application and defines `/data/filings.json` plus internal TypeScript service interfaces. With PostgreSQL, the API design must be updated to define a backend service and REST endpoints.

Suggested V1 backend endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/companies/:companyId` | Company profile |
| `GET` | `/api/companies/:companyId/overview` | Overview metrics |
| `GET` | `/api/companies/:companyId/filings` | Filing list with type/year filters |
| `GET` | `/api/companies/:companyId/financials` | Primary financial-year series |
| `GET` | `/api/companies/:companyId/timeline` | Chronological company events |
| `GET` | `/api/companies/:companyId/insights` | Data-quality findings |
| `POST` | `/api/companies/:companyId/imports` | Import supplied JSON dataset |
| `GET` | `/api/imports/:importId` | Import status and summary |

These are proposed backend routes for the new architecture. They are not part of the original frontend-only API document and must be added there as an explicit architecture update.

### 12.1 Backend rules

- Use parameterised SQL or a reputable ORM/query builder.
- Validate request parameters and payloads server-side.
- Never expose database credentials to the browser.
- Return typed response DTOs rather than raw database rows.
- Apply pagination to filing history.
- Return clear `400`, `404`, `409` and `500` errors as appropriate.
- Do not expose stack traces or SQL errors to clients.

## 13. Security and Data Protection

- Keep PostgreSQL credentials in server-side environment variables or a secrets manager.
- Use separate database roles for migrations and application runtime.
- The runtime role should have only the permissions it needs.
- Use TLS for remote database connections.
- Restrict database network access to the backend service.
- Use parameterised queries to prevent SQL injection.
- Validate and size-limit JSON imports.
- Do not store secrets in `raw_payload`.
- Avoid logging full filing payloads if they may contain personal or confidential information.
- Back up the database and test restore procedures before production use.
- Use a managed PostgreSQL provider for production rather than exposing a database port publicly.

## 14. Suggested Project Structure

```text
filesure-company-story/
│
├── client/
│   └── src/
│       ├── components/
│       ├── hooks/
│       ├── services/
│       └── types/
│
├── server/
│   └── src/
│       ├── config/
│       │   └── database.ts
│       ├── routes/
│       │   ├── companies.routes.ts
│       │   ├── filings.routes.ts
│       │   ├── financials.routes.ts
│       │   ├── timeline.routes.ts
│       │   ├── insights.routes.ts
│       │   └── imports.routes.ts
│       ├── controllers/
│       ├── services/
│       │   ├── ingestion.service.ts
│       │   ├── normalization.service.ts
│       │   ├── deduplication.service.ts
│       │   ├── revision.service.ts
│       │   ├── financial.service.ts
│       │   ├── timeline.service.ts
│       │   └── anomaly.service.ts
│       ├── repositories/
│       ├── validators/
│       └── app.ts
│
├── database/
│   ├── migrations/
│   │   ├── 001_create_types.sql
│   │   ├── 002_create_companies.sql
│   │   ├── 003_create_imports.sql
│   │   ├── 004_create_filings.sql
│   │   ├── 005_create_financial_statements.sql
│   │   ├── 006_create_relationships.sql
│   │   ├── 007_create_events_and_issues.sql
│   │   └── 008_create_indexes.sql
│   └── seeds/
│       └── development.sql
│
├── public/
├── tests/
├── ai-chats/
├── prd.md
├── system-design.md
├── api-design.md
├── database_design.md
├── README.md
└── package.json
```

This is a suggested structure. Keep the actual frontend/backend framework and ORM consistent with the project's implementation choices.

## 15. Testing Strategy

### 15.1 Schema tests

- Company can be inserted with valid data.
- Filing must reference an existing company and import.
- Filing source index is unique within an import.
- Duplicate source filing IDs can coexist.
- Financial statement must reference one filing only.
- Financial values accept decimals and negative profit.
- Missing revenue/profit is stored as `NULL`.
- Filing relationship cannot point to itself.
- Issue-to-filing links enforce valid references.
- Only one primary statement exists per company/year.

### 15.2 Dataset acceptance tests

| Test ID | Scenario | Expected result |
|---|---|---|
| DB-01 | Import supplied dataset | 19 source filing rows are retained |
| DB-02 | Duplicate `S1081` | Both source rows remain; duplicate relationship/issue is created |
| DB-03 | Revised FY 2021–22 accounts | Original and revised rows remain; revised is primary |
| DB-04 | Missing FY 2020–21 | No fake financial statement is inserted |
| DB-05 | Mixed INR/lakh/crore units | Normalised INR and lakh values are correct |
| DB-06 | Negative profit | Negative value is preserved |
| DB-07 | Invalid filing date | Raw date remains; parsed date is `NULL`; issue is created |
| DB-08 | Unknown filing type | Original type and payload remain; canonical kind is `unknown` |
| DB-09 | Loan chronology conflict | Both source dates remain; anomaly is generated |
| DB-10 | Director changes | Two separate timeline events are created |
| DB-11 | Unusual revenue movement | Rule-based issue is created; no fraud claim is made |
| DB-12 | Re-import same file | Checksum policy prevents accidental duplicate import |

### 15.3 Financial reference checks

Use the PRD/System Design reference values to validate ingestion and calculation results:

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

These values are verification references, not seed data. The database must be populated from the actual source JSON.

## 16. Migration and Deployment

### 16.1 Local development

Use a local PostgreSQL instance or Docker Compose. Keep credentials in a local `.env` file that is excluded from Git.

Example environment variables:

```env
DATABASE_URL=postgresql://app_user:replace_me@localhost:5432/filesure
DB_SSL=false
```

Do not commit real passwords or production connection strings.

### 16.2 Production

Use managed PostgreSQL with:

- Private or restricted network access.
- TLS enabled.
- Automated backups.
- Separate migration and runtime credentials.
- Connection pooling.
- Monitoring for connection count, storage, CPU and slow queries.

Run migrations as a deployment step before the backend starts serving traffic.

### 16.3 Migration policy

- Migrations are version-controlled and immutable after deployment.
- Do not edit a migration that has already run in shared environments.
- Create a new migration for schema changes.
- Test migrations against a copy of the supplied dataset.
- Back up production data before destructive schema changes.

## 17. Decisions and Open Verification Items

### 17.1 Locked decisions

1. PostgreSQL is the relational database.
2. Backend services access PostgreSQL; the browser does not.
3. Original filing records are stored in JSONB and retained.
4. Canonical fields are stored in typed columns for reliable querying.
5. Financial amounts use `NUMERIC`.
6. Duplicate and revised filings are linked, not deleted.
7. Missing financial data remains `NULL`.
8. Timeline and anomaly records retain source references.
9. Calculations remain deterministic and rule-based.
10. The schema supports multiple companies, although the initial dataset contains one.

### 17.2 Verify before implementation

- Inspect the actual `filings.json` root structure and every raw property name.
- Confirm how the company identity is represented.
- Confirm all filing type labels and their mapping to `filing_kind`.
- Confirm exact date formats and financial unit labels.
- Confirm the source representation of original/revised status.
- Confirm how director, loan and share-allotment details are represented.
- Confirm whether a source filing ID is present on every record.
- Confirm whether a filing can contain multiple financial statement values.

Do not invent raw JSON field names. Implement the adapter only after inspecting the actual dataset.

## 18. Required Documentation Updates

This database design changes the architecture agreed in the earlier documents. Before implementation, update:

### `system-design.md`

- Replace the frontend-only architecture with React + backend API + PostgreSQL.
- Add backend service and repository layers.
- Move ingestion and database persistence to the server.
- Keep deterministic processing and source-data immutability.
- Update deployment and security sections.

### `api-design.md`

- Replace the static-only resource as the primary data interface with backend REST endpoints.
- Add request/response DTOs, pagination, filtering and error contracts.
- Document the dataset import endpoint.
- Keep internal processing services as backend modules.

### `prd.md`

- Update the scope and architecture constraints to permit a backend and PostgreSQL.
- Keep authentication, multi-company search and live MCA integration out of scope unless separately approved.
- Clarify that the current supplied dataset is imported into PostgreSQL.

Until these documents are updated, this file should be treated as the proposed database architecture change, not as evidence that the previous frontend-only requirements have already been revised.

## 19. Final Database Decision

**PostgreSQL is the selected database for the revised FileSure architecture.**

The core design principle is:

**Preserve every original filing, normalise it into reliable relational data, and make every financial insight or anomaly traceable to its source.**

This gives FileSure a clean foundation for the current company-story dashboard while allowing future expansion to multiple companies and larger filing histories.
