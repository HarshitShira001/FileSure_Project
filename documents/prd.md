# Product Requirements Document (PRD)

# FileSure — Company Story & Financial Intelligence Platform

**Product specification**  
**Take-home assignment**  
**Company Story**  
Transforming company filings into meaningful business insights.

| Attribute | Details |
|---|---|
| Product | FileSure Company Story |
| Product type | Web-based company intelligence dashboard |
| Primary users | CAs, lawyers, business owners |
| Platform | Responsive web application |
| Data source | Provided MCA-style JSON dataset |
| Deployment | Publicly accessible website |
| Project duration | Approximately 3 hours |

**Version:** 1.0  
**Date:** 31 December 2026  
**Prepared for:** FileSure

---

## 1. Product Overview

### 1.1 Background

Indian companies submit various statutory filings throughout their lifecycle. These filings contain important information about company registration, directors, financial performance, shareholders, capital, loans and annual returns.

However, this information is distributed across multiple filings and is difficult for an ordinary business owner to interpret.

FileSure aims to simplify this experience by converting raw company filing records into a structured, chronological and easy-to-understand company story.

### 1.2 Product Vision

Build a company intelligence experience that allows users to understand a company's history, financial performance and potential compliance or data-quality concerns within one minute.

### 1.3 Problem Statement

Users currently face four major problems:

1. Raw filing records are difficult to understand.
2. Financial information may use different units, making comparisons difficult.
3. Important events are scattered across multiple filing records.
4. Data inconsistencies and financial warning signs can remain unnoticed.

### 1.4 Proposed Solution

A responsive dashboard that:

- Converts filings into a chronological company timeline.
- Consolidates financial information into comparable metrics.
- Visualises revenue and profit trends.
- Identifies unusual, missing, duplicate or inconsistent data.
- Explains detected problems and how they were handled.
- Presents everything in a clean, professional interface.

---

## 2. Goals and Objectives

### 2.1 Primary Goals

| ID | Goal | Expected outcome |
|---|---|---|
| G1 | Company storytelling | Understand company history quickly |
| G2 | Financial visibility | Compare revenue and profit across years |
| G3 | Anomaly detection | Identify hidden data problems |
| G4 | Data transparency | Explain how inconsistent data is handled |
| G5 | Accessibility | Work across desktop and mobile |
| G6 | Usability | No instructions required for first-time visitors |

### 2.2 Success Criteria

- All valid filings are represented in the application.
- Financial values are normalised before comparison.
- Duplicate records are detected.
- Revised financial statements are handled correctly.
- Financial calculations are accurate.
- Missing and invalid values do not crash the application.
- The dashboard remains usable on mobile devices.
- Users can distinguish reported facts from calculated insights.

---

## 3. Target Audience

### 3.1 Chartered Accountants (CAs)

Need to review annual filings, financial statements, changes and inconsistencies quickly.

### 3.2 Lawyers

Need a clear view of company history, director changes, statutory events and financial records.

### 3.3 Business Owners

Need to understand company performance, growth, losses and important business events without interpreting raw filings.

---

## 4. Scope of the Product

### 4.1 In Scope — Version 1

- Single-company dashboard.
- JSON-based filing ingestion.
- Company overview.
- Company history timeline.
- Financial performance dashboard.
- Revenue and profit charts.
- Year-over-year growth calculations.
- Profit margin calculations.
- Filing history.
- Data anomaly detection.
- Revised filing identification.
- Data-quality explanations.
- Empty, invalid and missing-data handling.
- Responsive desktop and mobile layouts.

### 4.2 Out of Scope — Version 1

- User registration and authentication.
- Multiple company search.
- Live MCA API integration.
- Real-time filing updates.
- Backend database.
- Payment and subscription management.
- AI chatbot.
- Automated legal or financial advice.
- Downloadable reports and PDF generation.
- Live document retrieval.
- User-specific dashboards.

These features may be considered in future versions but are not necessary for the take-home assignment.

---

## 5. Dataset Analysis and Business Rules

This section is particularly important because the assignment explicitly says the evaluators know the problems embedded in the dataset.

**Source dataset:** `filings.json`

### 5.1 Company Information

The provided dataset represents:

**Tarangini Packaging Private Limited**  
Fictional company · All figures are synthetic

| Dataset attribute | Value |
|---|---:|
| Total filing records | 19 |
| Financial years with accounts | 8 distinct years |
| Incorporation year | 2016 |
| Latest financial year | 2024–25 |

The data contains the following types of records:

| Filing type | Information |
|---|---|
| Incorporation | Company establishment and initial directors |
| Accounts | Revenue, profit and financial year |
| Annual return | Shareholder count |
| Share allotment | Shares issued and funds raised |
| Loan registered | Loan details |
| Loan repaid | Loan repayment |
| Director joined | New director appointment |
| Director left | Director departure |

### 5.2 Financial Data Normalisation

One major challenge is that financial values are reported using three different units:

- Rupees
- Lakhs
- Crores

All financial values must be converted into a common unit before calculations.

**Standardisation rules:**

\[
1\text{ Lakh}=100,000\text{ INR}
\]

\[
1\text{ Crore}=100\text{ Lakhs}
\]

The application should internally store financial values in INR (or consistently in lakhs), and format them for display.

### 5.3 Normalised Financial History

The following values are calculated from the supplied records. For FY 2021–22, the revised filing is selected as the primary statement.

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

**Important data rules:**

- The missing FY 2020–21 must not be filled with zero.
- The FY 2023–24 revenue drop should be highlighted as an unusual reported change, not automatically classified as an incorrect filing.

### 5.4 Identified Data Anomalies and Handling Requirements

These are the initial issues visible in the actual supplied dataset. They must be verified through application logic and reflected in the final dashboard.

#### Issue 01 — Duplicate Filing

**Priority:** High

Filing ID `S1081` appears twice for FY 2018–19 with identical financial values, but different date formats.

**Handling:**

- Detect matching filing IDs.
- Retain one canonical financial record.
- Preserve the duplicate in the filing audit history.
- Display a duplicate warning.

#### Issue 02 — Mixed Date Formats

**Priority:** Medium

Dates appear in both `YYYY-MM-DD` and `DD/MM/YYYY` formats.

**Handling:**

- Parse supported formats.
- Convert internally to ISO dates.
- Display dates consistently.
- Flag dates that cannot be parsed.

#### Issue 03 — Revised Financial Statement

**Priority:** High

FY 2021–22 contains two account filings:

- Original: ₹402.9 lakh revenue, ₹31.5 lakh profit.
- Revised: ₹412.9 lakh revenue, ₹29.8 lakh profit.

**Handling:**

- Identify the filing marked Revised.
- Use the revised statement for primary financial calculations.
- Retain the original for historical reference.
- Explain why the reported figures differ.

#### Issue 04 — Missing Financial Year

**Priority:** Medium

No Accounts filing is present for FY 2020–21.

**Handling:**

- Display the year as missing.
- Do not interpolate or assume financial values.
- Identify the gap in the timeline.

#### Issue 05 — Loan Chronology Inconsistency

**Priority:** High

The loan repayment record is dated 30 June 2019, whereas the loan registration record is dated 20 January 2020. Both refer to Sample Bank and ₹1.2 crore.

**Handling:**

- Detect repayment preceding registration.
- Highlight the chronological inconsistency.
- Do not automatically reorder or change source dates.
- Avoid claiming the loan was repaid successfully without further evidence.

#### Issue 06 — Unusual Financial Movement

**Priority:** High

FY 2022–23 revenue is ₹638 lakh, while FY 2023–24 revenue is ₹8.91 lakh. This represents an approximately 98.6% decrease.

**Handling:**

- Calculate year-over-year changes.
- Highlight the substantial decline.
- Preserve the originally reported figures.
- Describe it as a potential anomaly, not proven fraud or a confirmed data error.

#### Issue 07 — Director Changes

**Priority:** Informational

Arvind Rao leaves and Farah Khan joins on 2 December 2020.

**Handling:**

- Represent both changes as separate timeline events.
- Display the effective filing date.
- Avoid assuming any additional director relationship or ownership change.

### 5.5 Financial Calculation Rules

The application must use consistent formulas.

**Revenue growth:**

\[
\frac{Revenue_{current}-Revenue_{previous}}
{Revenue_{previous}}\times100
\]

**Profit growth:**

\[
\frac{Profit_{current}-Profit_{previous}}
{|Profit_{previous}|}\times100
\]

For profit growth, when the previous profit is zero or when interpreting a transition between loss and profit, use an appropriate textual description rather than presenting a misleading percentage.

**Profit margin:**

\[
\frac{Profit}{Revenue}\times100
\]

**Additional rules:**

- Compare consecutive financial years only when both values are available.
- Do not calculate growth across missing financial years as though they were consecutive.
- Handle negative profits correctly.
- Never silently replace missing or suspicious values.
- Keep source values and normalised values separately traceable.

---

## 6. Functional Requirements

This section defines what each part of the application must do.

### FR-01: Data Ingestion and Validation

The application must:

- Load the supplied JSON file.
- Validate the root object.
- Validate company and filings fields.
- Handle missing or malformed records.
- Handle unexpected filing types.
- Handle an empty filings array.
- Prevent invalid data from crashing the application.

**Expected result:** A validated dataset ready for processing.

### FR-02: Company Overview

Display:

- Company name.
- Incorporation information.
- Total filing count.
- Latest available financial year.
- Latest reported revenue and profit.
- Number of identified data-quality issues.

The dashboard must distinguish original filing counts from deduplicated financial statements.

### FR-03: Company Timeline

Generate chronological events from all filing types.

Events should include:

- Incorporation.
- Annual accounts.
- Annual returns.
- Director appointments and departures.
- Share allotments.
- Loan registration and repayment.

The timeline should support readable event descriptions and dates.

### FR-04: Financial Analytics

Display:

- Revenue trend.
- Profit trend.
- Revenue growth.
- Profit growth.
- Profit margins.
- Profit/loss status.
- Financial year comparisons.

Charts must use normalised values.

### FR-05: Anomaly Detection

Implement rule-based checks for:

- Duplicate filing identifiers.
- Invalid dates.
- Missing financial years.
- Multiple account filings.
- Revised statements.
- Loan chronology inconsistencies.
- Unusual revenue movements.
- Negative profits.
- Missing financial fields.
- Unsupported units.

Each issue must have a description, severity, affected records and handling explanation.

### FR-06: Filing Explorer

Provide a filing history section containing:

- Filing ID.
- Filing type.
- Filing date.
- Financial year, if available.
- Relevant filing information.
- Duplicate/revised status.

Allow users to filter by filing type and financial year.

### FR-07: Responsive Interface

The interface must adapt to different screen sizes.

- **Desktop:** Multi-column dashboard and expanded charts.
- **Tablet:** Reduced-column layout.
- **Mobile:** Stacked cards, horizontally scrollable charts where needed, and accessible timeline.

### FR-08: Empty and Error States

The application must provide meaningful messages when:

- JSON cannot be loaded.
- JSON has invalid structure.
- No filings exist.
- No financial statements exist.
- Financial information is incomplete.
- No anomalies are detected.

---

## 7. User Interface and Page Structure

The application should follow a single-page dashboard architecture.

### 7.1 Recommended Navigation

| Navigation item | Description |
|---|---|
| FileSure / Company profile | Company identity and profile |
| Overview | Company summary and key metrics |
| Company timeline | Chronological company events |
| Financial performance | Revenue, profit and growth |
| Filing history | Original filing records |
| Data insights | Anomalies and data quality |

### 7.2 Page Layout

| Section | Main components |
|---|---|
| Header | Logo, company identity, status |
| Overview | Summary cards, latest financial metrics |
| Timeline | Chronological event cards |
| Financials | Revenue/profit chart, comparison cards |
| Insights | Anomaly cards, severity indicators |
| Filings | Searchable/filterable filing table |
| Footer | Data source and methodology disclaimer |

### 7.3 Design Requirements

The design should look like a premium financial intelligence product rather than a generic admin template.

**Visual direction:**

- Background: Warm white or subtle neutral.
- Primary colour: Deep navy.
- Accent colour: Restrained blue or teal.
- Success: Muted green.
- Warning: Amber.
- Critical: Muted red.
- Typography: Inter or a similar professional sans-serif.
- Cards: Subtle borders and restrained shadows.
- Charts: Minimal gridlines, clear legends and readable labels.

Avoid excessive gradients, oversized decorative graphics and unnecessary animations.

---

## 8. System Architecture

### 8.1 Recommended Architecture

A frontend-only architecture is sufficient for this assignment.

```text
filings.json
    |
    v
Original company filing dataset
    |
    v
Data ingestion and validation
(Schema checks · Missing values · Type validation)
    |
    v
Data processing layer
(Date parsing · Unit conversion · Deduplication · Revision handling)
    |
    +--------------------+--------------------+--------------------+
    |                    |                    |
    v                    v                    v
Timeline engine     Financial engine     Anomaly engine
Company events      Metrics and growth   Data quality rules
    |                    |                    |
    +--------------------+--------------------+
                         |
                         v
                    Filing engine
                    Filing records
                         |
                         v
               React presentation layer
       Dashboard · Charts · Timeline · Insights · Filing explorer
```

### 8.2 Technology Stack

| Technology | Purpose |
|---|---|
| React | UI development |
| TypeScript | Type safety |
| Vite | Development and build |
| Tailwind CSS | Responsive styling |
| Recharts | Financial visualisation |
| Lucide React | Icons |
| date-fns | Date parsing and formatting |
| Zod | JSON validation |
| Vercel | Deployment |
| GitHub | Version control |

### 8.3 Suggested Folder Structure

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
│   │   ├── overview/
│   │   ├── timeline/
│   │   ├── financials/
│   │   ├── insights/
│   │   └── filings/
│   │
│   ├── services/
│   │   └── dataLoader.ts
│   │
│   ├── lib/
│   │   ├── validation.ts
│   │   ├── normalization.ts
│   │   ├── calculations.ts
│   │   └── anomalyDetection.ts
│   │
│   ├── types/
│   │   └── filing.ts
│   │
│   ├── hooks/
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── ai-chats/
│   └── chat-export.md
│
├── tests/
│
├── README.md
├── package.json
└── vite.config.ts
```

The `ai-chats` directory should contain the actual complete conversation exports, not a rewritten summary. Add one file per conversation.

---

## 9. Data Handling and Integrity Requirements

This is a critical technical section.

The system must preserve the difference between:

1. Original source data.
2. Normalised data.
3. Calculated metrics.
4. Detected anomalies.

### 9.1 Data Processing Rules

| Scenario | Expected behaviour |
|---|---|
| Duplicate filing | Identify and avoid double counting |
| Revised accounts | Prefer revised statement for primary financial calculations |
| Different units | Convert into a common unit |
| Missing year | Show unavailable |
| Invalid date | Flag and exclude from date-based ordering if unparseable |
| Negative profit | Display as loss |
| Revenue decline | Calculate and highlight |
| Unknown filing type | Preserve and show as an unclassified event |
| Invalid JSON | Display a recoverable error state |

**Important design decision:** Never delete original records from the dataset. Maintain source traceability even when a record is excluded from financial calculations.

The anomaly engine should be deterministic and rule-based. AI-generated financial conclusions should not be necessary for correct calculations.

---

## 10. Non-Functional Requirements

| Category | Requirement |
|---|---|
| Performance | Load and process the provided dataset efficiently |
| Reliability | Invalid records must not crash the dashboard |
| Security | No sensitive credentials or API keys in frontend |
| Accessibility | Readable contrast, keyboard navigation and labels |
| Responsiveness | Support mobile, tablet and desktop |
| Maintainability | Separate data processing from presentation |
| Accuracy | All financial calculations must be reproducible |
| Transparency | Show source and calculation methodology |
| Compatibility | Support modern Chrome, Edge, Firefox and Safari |

---

## 11. Testing and Acceptance Criteria

The following tests should be completed before deployment.

### 11.1 Test Cases

| Test ID | Test scenario | Expected result |
|---|---|---|
| TC-01 | Load original JSON | Company dashboard renders |
| TC-02 | Duplicate S1081 | Duplicate detected |
| TC-03 | Mixed financial units | Values normalised correctly |
| TC-04 | Revised FY 2021–22 accounts | Revised statement selected |
| TC-05 | Missing FY 2020–21 | Missing year displayed |
| TC-06 | Loan repayment before registration | Chronology warning displayed |
| TC-07 | Negative profit | Loss displayed correctly |
| TC-08 | Large revenue decline | Approximately 98.6% decline identified |
| TC-09 | Empty filings array | Empty state displayed |
| TC-10 | Malformed JSON | Error state displayed |
| TC-11 | Unknown filing type | Record preserved |
| TC-12 | Mobile viewport | No broken layout or unusable navigation |

### 11.2 Definition of Done

- [ ] All valid source records are represented.
- [ ] Duplicate and revised filings are correctly handled.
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

---

## 12. Development Priorities

Given the three-hour time limit, prioritise features based on evaluation weight and business value.

| Priority | Feature | Importance |
|---|---|---|
| P0 | JSON ingestion and validation | Critical |
| P0 | Financial normalisation | Critical |
| P0 | Anomaly detection | Critical |
| P0 | Financial dashboard | Critical |
| P0 | Company timeline | Critical |
| P1 | Filing explorer and filters | High |
| P1 | Responsive design | High |
| P1 | Error and empty states | High |
| P2 | Advanced animations | Low |
| P2 | Additional visual effects | Low |

### 12.1 Suggested Three-Hour Execution Plan

**Total: 180 minutes**

| Time | Phase | Tasks |
|---|---|---|
| 0–25 min | Dataset inspection and architecture | Understand JSON, identify anomalies and define data rules |
| 25–65 min | Data processing and calculations | Build validation, normalisation, revision handling and anomaly engine |
| 65–115 min | Core dashboard | Build overview, timeline, financial charts and insights |
| 115–145 min | Design and responsiveness | Polish desktop and mobile layouts |
| 145–165 min | Testing and bug fixes | Validate financial results, edge cases and interactions |
| 165–180 min | Deployment and submission preparation | Deploy, push code and verify public access |

Keep AI chat exports and video preparation in mind throughout the work rather than leaving all evidence collection until the final minute.

---

## 13. Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Incorrect AI-generated calculations | Verify with independent manual calculations |
| Duplicate financial records | Stable deduplication rules |
| Incorrect revision selection | Explicit revision precedence |
| Misleading financial trends | Show source values and methodology |
| Inconsistent date parsing | Strict supported date formats |
| Missing data | Display unavailable rather than zero |
| Mobile layout issues | Test multiple viewport sizes |
| Time overrun | Prioritise P0 features |

---

## 14. Future Enhancements

Not part of the current submission, but potential product extensions:

- Search for any Indian company using CIN/LLPIN.
- Live MCA data integration.
- Original filing document viewer.
- Director appointment and resignation history.
- Company-to-company financial comparison.
- AI-generated company summaries with source references.
- Compliance risk indicators.
- Downloadable company intelligence reports.
- Historical financial benchmarking.

---

## 15. Final Product Definition

### V1 Product Objective

**One company. One clear story.**

FileSure Company Story transforms scattered company filings into a single, transparent and understandable business intelligence experience.

The user should be able to answer three questions within one minute:

1. What happened to this company over time?
2. How did its financial performance change?
3. Are there any inconsistencies or warning signs worth investigating?

**Product principle:** Present facts accurately, explain calculations transparently, and never hide uncertainty.

---

## 16. Important Implementation Decisions

Before starting development, lock these decisions:

1. **Use a deterministic data engine:** Financial calculations and anomaly detection must be implemented in TypeScript, not delegated to an LLM.
2. **Keep source data immutable:** The original JSON must remain untouched.
3. **Use revised statements as primary records:** Preserve earlier versions for comparison.
4. **Separate warnings from errors:** A financial decline is not automatically a data error.
5. **Make the timeline event-driven:** Every supported filing type should produce a meaningful event.
6. **Design for the business owner first:** Technical filing identifiers should be available but should not dominate the experience.

### Dataset Count Clarification

The JSON contains 19 filing records, but there are only **eight distinct financial years with accounts**, not nine. There are nine financial-year slots from FY 2016–17 through FY 2024–25, with FY 2020–21 missing. The requirements and test cases above use the corrected interpretation.

---

## 17. Assignment Evaluation and Submission Requirements

### 17.1 Evaluation Breakdown

| Evaluation area | Marks |
|---|---:|
| AI steering | 35/100 |
| System architecture | 20/100 |
| Functionality | 20/100 |
| Presentation | 15/100 |
| Design | 10/100 |
| **Total** | **100/100** |

AI steering carries 35% of the total marks. Evaluators expect the developer to:

- Give AI clear instructions.
- Provide sufficient project context.
- Review the generated code.
- Identify incorrect AI outputs.
- Correct AI mistakes.
- Explain why particular technical decisions were made.

### 17.2 Required Submission Items

1. **Live website**
   - Public URL hosted on Vercel, Netlify, GitHub Pages, etc.

2. **Public GitHub repository**
   - Complete source code, README and project files.

3. **Full AI conversations**
   - Create an `ai-chats` folder in the repository.
   - Save every AI conversation as a complete `.md` file using a chat export extension.
   - Do not ask AI to recreate the conversation.

4. **Project demonstration video**
   - Approximately 5 minutes, maximum 10 minutes.
   - Show your face and screen.
   - Demonstrate the website, architecture, AI decisions, an actual AI mistake and how you fixed it.

**Important:** Without the AI chats and video, the project will not be reviewed.

### 17.3 Demonstration Video Content

Explain naturally:

1. What you built and how a customer uses it.
2. How the JSON becomes the final dashboard.
3. How you detect anomalies.
4. Why you chose your technology stack.
5. What AI initially got wrong.
6. How you identified and corrected that mistake.

You should be able to explain your own code and decisions.

---

## 18. Product and Project Constraints

- The assignment is a three-hour take-home project.
- The implementation should remain simple and focused.
- A frontend-only architecture is sufficient unless the actual dataset requires something unusual.
- The JSON can be processed on the frontend.
- The actual dataset must be inspected before writing frontend code.
- Hidden data problems must be verified against the supplied dataset rather than assumed.
- The application should not be built as a generic admin dashboard.
- The experience should feel like a real feature of FileSure.in, designed for CAs, lawyers, investors and business owners.
- The first screen should answer:
  - What happened to this company?
  - How has its financial performance changed?
  - Are there any warning signs I should know about?

**Submission deadline:** 31 December 2026 at 11:59 PM IST.

---

## 19. Recommended Development Strategy

1. **Understand the JSON first**
   - Inspect the complete dataset, identify its structure, financial fields, filing types and hidden inconsistencies.

2. **Plan the data-processing architecture**
   - Build a reliable transformation layer that converts raw filings into structured company events and financial summaries.

3. **Build the dashboard**
   - Overview, financial charts, company timeline and anomaly detection.

4. **Handle edge cases**
   - Empty JSON, invalid data, duplicate filings, missing values and unusually large filing histories.

5. **Polish the UI**
   - Premium typography, spacing, colours, responsive layouts and useful interactions.

6. **Test, deploy and document**
   - Push everything to GitHub, deploy publicly and prepare AI chat exports and the demonstration video.

---

## 20. Final Product Principle

The ideal experience should allow a user to understand the company's journey in approximately one minute without manually reading dozens of MCA filings.

The product must preserve original source data, distinguish facts from calculated insights, explain detected anomalies, and clearly communicate uncertainty. Suspicious values must be highlighted rather than silently changed.

**My recommendation:** Freeze this PRD as the product specification and create a separate technical implementation plan before generating components. This will help steer AI consistently, verify its output, and demonstrate architectural understanding during the evaluation.
