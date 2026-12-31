import { useState } from 'react';
import type { AnomalyHandlingRow, CompanyProfilePagePayload, MethodologyStepItem } from '../../types/company';
import { Header } from '../layout/Header';

interface CompanyProfilePageProps {
  data: CompanyProfilePagePayload;
  onNavigateOverview: () => void;
  onNavigateInsights: () => void;
  onShowToast: (message: string) => void;
}

function StepIcon({ id }: { id: MethodologyStepItem['id'] }) {
  switch (id) {
    case 'step-01':
      return (
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M3 5v14a9 3 0 0 0 18 0V5" />
          <path d="M3 12a9 3 0 0 0 18 0" />
        </svg>
      );
    case 'step-02':
      return (
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'step-03':
      return (
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
          <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
          <path d="M16 16h5v5" />
        </svg>
      );
    default:
      return (
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 3v18h18" />
          <path d="m19 9-5 5-4-4-3 3" />
        </svg>
      );
  }
}

function PrincipleIcon({ id }: { id: 'source' | 'calculations' | 'no-fabrication' | 'explainable' }) {
  switch (id) {
    case 'source':
      return (
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
        </svg>
      );
    case 'calculations':
      return (
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="16" height="20" x="4" y="2" rx="2" />
          <line x1="8" x2="16" y1="6" y2="6" />
          <line x1="8" x2="16" y1="14" y2="14" />
          <line x1="8" x2="12" y1="18" y2="18" />
        </svg>
      );
    case 'no-fabrication':
      return (
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="4.93" x2="19.07" y1="4.93" y2="19.07" />
        </svg>
      );
    case 'explainable':
      return (
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
      );
  }
}

function getSeverityBadgeClass(severity: AnomalyHandlingRow['severity']): string {
  if (severity === 'High') {
    return 'bg-status-negative/15 border border-status-negative/30 text-status-negative';
  }
  if (severity === 'Medium') {
    return 'bg-gold-accent/15 border border-gold-accent/30 text-gold-accent';
  }
  return 'bg-teal-deep/40 border border-teal-accent/30 text-teal-accent';
}

export function CompanyProfilePage({
  data,
  onNavigateOverview,
  onNavigateInsights,
  onShowToast,
}: CompanyProfilePageProps) {
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({});

  const toggleStep = (id: string) => {
    setExpandedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyCompanyName = () => {
    const name = data.companyName;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(name).then(
        () => onShowToast(`Copied "${name}" to clipboard.`),
        () => onShowToast(`Company name: ${name}.`),
      );
    } else {
      onShowToast(`Company name: ${name}.`);
    }
  };

  return (
    <>
      <Header
        breadcrumbCurrent="Company Profile"
        titleLead="Company"
        titleAccent="Profile"
        titleTrail="& Methodology"
        subtitle="Everything you need to understand the company, its records and how FileSure turns filings into reliable insights."
        currentPeriodBadge=""
        onBreadcrumbHome={onNavigateOverview}
        rightSlot={
          <div className="flex items-center gap-gutter-sm self-start sm:self-end shrink-0 bg-surface-card border border-border-subtle rounded-md px-gutter-md py-gutter-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-accent shrink-0" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="font-mono text-mono-sm text-text-primary">{data.datasetName}</span>
              <span className="font-mono text-mono-sm text-teal-accent tabular-nums">
                {data.headerStatus}
              </span>
            </div>
          </div>
        }
      />

      {/* Company Identity Section */}
      <section
        aria-label="Company Identity Profile"
        className="bg-brown-dark/55 border border-border-highlight rounded-md p-gutter-lg xl:p-gutter-xl flex flex-col gap-gutter-lg"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div className="w-12 h-12 rounded-md bg-surface-elevated border border-border-highlight flex items-center justify-center shrink-0">
              <span className="font-headline text-headline-md text-gold-accent">
                {data.monogram}
              </span>
            </div>
            <div className="flex items-start gap-gutter-sm">
              <span
                className="w-1 h-8 rounded-full bg-gold-accent mt-1 shrink-0"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-display text-headline-lg text-text-primary">
                  {data.companyName}
                </h2>
                <p className="font-label text-label-md text-gold-highlight mt-0.5">
                  {data.companyTagline}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyCompanyName}
            className="shrink-0 self-start sm:self-center inline-flex items-center gap-gutter-xs px-3 py-1.5 rounded bg-surface-elevated border border-border-subtle hover:border-border-highlight text-gold-accent hover:text-gold-highlight font-label text-label-md transition-colors duration-state-change"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
            </svg>
            <span>Copy Company Name</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md pt-gutter-md border-t border-border-subtle">
          {data.identityCards.map((card) => (
            <div
              key={card.label}
              className="bg-surface-card/80 border border-border-subtle rounded p-gutter-md"
            >
              <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
                {card.label}
              </span>
              <p
                className={
                  card.tone === 'gold'
                    ? 'font-mono text-mono-sm text-gold-accent tabular-nums mt-1'
                    : card.tone === 'teal'
                      ? 'font-mono text-mono-sm text-teal-accent tabular-nums mt-1'
                      : 'font-body text-body-sm text-text-secondary mt-1'
                }
              >
                {card.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Corporate Information */}
      <section
        aria-labelledby="corporate-info-heading"
        className="bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex items-center gap-gutter-sm">
          <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
          <h2
            id="corporate-info-heading"
            className="font-headline text-headline-md text-text-primary"
          >
            Corporate Information
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
          {data.corporateInfoRows.map((row) => (
            <div
              key={row.label}
              className="bg-surface-elevated border border-border-subtle rounded px-gutter-md py-3 flex items-center justify-between gap-2"
            >
              <span className="font-label text-label-md text-text-muted">{row.label}</span>
              <span
                className={`${row.mono ? 'font-mono text-mono-sm tabular-nums' : 'font-body text-body-sm'} ${
                  row.tone === 'gold'
                    ? 'text-gold-accent'
                    : row.tone === 'teal'
                      ? 'text-teal-accent'
                      : row.tone === 'secondary'
                        ? 'text-text-secondary'
                        : 'text-text-primary'
                } text-right`}
              >
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Dataset Coverage Section */}
      <section aria-labelledby="coverage-heading" className="flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
          <div>
            <h2 id="coverage-heading" className="font-headline text-headline-md text-text-primary">
              Dataset Coverage
            </h2>
            <p className="font-body text-body-sm text-text-muted">
              An overview of the corporate records available for this company.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch">
          {data.coverageCards.map((card) => (
            <article
              key={card.label}
              className="h-full bg-surface-card border border-border-subtle hover:border-border-highlight rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm transition-colors duration-state-change"
            >
              <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
                {card.label}
              </span>
              <div>
                <p
                  className={`font-display text-headline-lg tabular-nums ${
                    card.tone === 'teal'
                      ? 'text-teal-accent'
                      : card.tone === 'gold-highlight'
                        ? 'text-gold-highlight'
                        : 'text-gold-accent'
                  }`}
                >
                  {card.value}
                </p>
                <p className="font-body text-body-sm text-text-secondary mt-1">{card.subtitle}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Filing Categories Breakdown */}
        <div className="bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-title text-title-md text-text-primary">
              Filing Category Distribution
            </h3>
            <span className="font-mono text-mono-sm text-text-muted tabular-nums">
              Computed from {data.totalRecords} source records
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-surface-elevated">
            {data.categoryCounts.map((c) => (
              <div
                key={c.key}
                className={c.barColor}
                style={{ width: `${c.widthPct}%` }}
                title={`${c.label}: ${c.count}`}
              />
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
            {data.categoryCounts.map((c) => (
              <div
                key={c.key}
                className="bg-surface-elevated border border-border-subtle rounded p-gutter-sm flex items-center justify-between gap-2"
              >
                <span className="font-body text-body-sm text-text-secondary">{c.label}</span>
                <span className={`font-mono text-mono-sm tabular-nums ${c.textColor}`}>
                  {c.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Data Source & Processing Methodology */}
      <section aria-labelledby="methodology-heading" className="flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
          <div>
            <h2
              id="methodology-heading"
              className="font-headline text-headline-md text-text-primary"
            >
              How FileSure Processes Company Data
            </h2>
            <p className="font-body text-body-sm text-text-muted">
              From raw corporate filings to structured company intelligence.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch">
          {data.methodologySteps.map((step) => {
            const isOpen = Boolean(expandedSteps[step.id]);
            return (
              <article
                key={step.id}
                className="h-full bg-surface-elevated border border-border-subtle hover:border-border-highlight rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm transition-colors duration-state-change"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-gutter-sm">
                    <span className="font-mono text-mono-sm text-gold-accent">
                      {step.stepLabel}
                    </span>
                    <span
                      className="w-8 h-8 rounded bg-teal-deep/40 border border-teal-accent/30 flex items-center justify-center text-teal-accent shrink-0"
                      aria-hidden="true"
                    >
                      <StepIcon id={step.id} />
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-text-primary">{step.title}</h3>
                  <p className="font-body text-body-sm text-text-secondary mt-1.5 text-pretty">
                    {step.description}
                  </p>
                </div>

                {step.staticFooterLines ? (
                  <div className="pt-gutter-sm border-t border-border-subtle font-mono text-mono-sm text-text-muted flex flex-col gap-0.5">
                    {step.staticFooterLines.map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                  </div>
                ) : (
                  <div>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleStep(step.id)}
                      className="w-full text-left font-label text-label-sm text-gold-accent hover:text-gold-highlight pt-gutter-sm border-t border-border-subtle"
                    >
                      {isOpen ? 'Hide details ↑' : step.toggleLabel}
                    </button>
                    {isOpen && step.extraDetail ? (
                      <p className="font-body text-body-sm text-text-muted pt-1">
                        {step.extraDetail}
                      </p>
                    ) : null}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Financial Calculation Rules */}
      <section aria-labelledby="calc-heading" className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-end justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
            <div>
              <h2 id="calc-heading" className="font-headline text-headline-md text-text-primary">
                Financial Calculation Rules
              </h2>
              <p className="font-body text-body-sm text-text-muted">
                How financial figures are standardised and calculated.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-surface-elevated border border-border-subtle font-label text-label-sm text-text-primary">
              Reported Values
            </span>
            <span className="px-2.5 py-1 rounded-full bg-teal-deep/40 border border-teal-accent/30 font-label text-label-sm text-teal-accent">
              Calculated Values
            </span>
            <span className="px-2.5 py-1 rounded-full bg-gold-accent/15 border border-gold-accent/30 font-label text-label-sm text-gold-accent">
              Missing Values
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
          {/* Rule 01 */}
          <article className="bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-gold-accent">RULE 01</span>
              <span className="px-2 py-0.5 rounded-full bg-surface-elevated border border-border-subtle font-label text-label-sm text-text-secondary">
                Reported Values
              </span>
            </div>
            <h3 className="font-title text-title-md text-text-primary">Currency Normalisation</h3>
            <p className="font-body text-body-sm text-text-secondary text-pretty">
              Source financial values can be represented in Rupees, Lakhs, or Crores. All values are
              converted into ₹ Lakhs before comparison.
            </p>
            <div className="bg-surface-elevated border border-border-highlight/50 rounded p-gutter-sm font-mono text-mono-sm text-gold-highlight flex flex-col gap-1">
              <span>1 Lakh = ₹1,00,000</span>
              <span>1 Crore = 100 Lakhs</span>
            </div>
          </article>

          {/* Rule 02 */}
          <article className="bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-gold-accent">RULE 02</span>
              <span className="px-2 py-0.5 rounded-full bg-teal-deep/40 border border-teal-accent/30 font-label text-label-sm text-teal-accent">
                Calculated Values
              </span>
            </div>
            <h3 className="font-title text-title-md text-text-primary">Revenue Growth</h3>
            <div className="bg-surface-elevated border border-border-subtle rounded p-gutter-sm font-mono text-mono-sm text-teal-accent">
              Revenue Growth (%) = ((Current Year Revenue − Previous Year Revenue) / Previous Year
              Revenue) × 100
            </div>
            <p className="font-body text-body-sm text-text-secondary text-pretty">
              {data.ruleNotes.revenueGrowthNote}
            </p>
          </article>

          {/* Rule 03 */}
          <article className="bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-mono-sm text-gold-accent">RULE 03</span>
              <span className="px-2 py-0.5 rounded-full bg-teal-deep/40 border border-teal-accent/30 font-label text-label-sm text-teal-accent">
                Calculated Values
              </span>
            </div>
            <h3 className="font-title text-title-md text-text-primary">Profit Margin</h3>
            <div className="bg-surface-elevated border border-border-subtle rounded p-gutter-sm font-mono text-mono-sm text-teal-accent">
              Profit Margin (%) = (Profit / Revenue) × 100
            </div>
            <p className="font-body text-body-sm text-text-secondary text-pretty">
              Shows the percentage of revenue retained as profit. Missing values and zero-revenue
              denominators are handled safely without division errors.
            </p>
          </article>

          {/* Rule 04 & Rule 05 */}
          <div className="flex flex-col gap-gutter-md">
            <article className="bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-gold-accent">RULE 04</span>
                <span className="px-2 py-0.5 rounded-full bg-surface-elevated border border-border-subtle font-label text-label-sm text-text-secondary">
                  Reported Values
                </span>
              </div>
              <h3 className="font-title text-title-md text-text-primary">Profit and Loss</h3>
              <p className="font-body text-body-sm text-text-secondary text-pretty">
                {data.ruleNotes.profitAndLossNote}
              </p>
            </article>

            <article className="bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-gold-accent">RULE 05</span>
                <span className="px-2 py-0.5 rounded-full bg-gold-accent/15 border border-gold-accent/30 font-label text-label-sm text-gold-accent">
                  Missing Values
                </span>
              </div>
              <h3 className="font-title text-title-md text-text-primary">Missing Financial Data</h3>
              <p className="font-body text-body-sm text-text-secondary text-pretty">
                Missing financial information must be represented as unavailable, not as zero.
                FileSure never interpolates or fabricates missing financial values.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Data Quality & Anomaly Handling */}
      <section
        aria-labelledby="inconsistencies-heading"
        className="bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="inconsistencies-heading"
                className="font-headline text-headline-md text-text-primary"
              >
                How FileSure Handles Data Inconsistencies
              </h2>
              <p className="font-body text-body-sm text-text-muted">
                Every inconsistency is preserved, identified and explained rather than silently
                corrected.
              </p>
            </div>
          </div>
          <a
            href="#data-insights"
            onClick={(e) => {
              e.preventDefault();
              onNavigateInsights();
            }}
            className="shrink-0 self-start sm:self-center px-3 py-1.5 rounded bg-surface-elevated border border-border-subtle text-gold-accent hover:border-border-highlight font-label text-label-md whitespace-nowrap transition-colors duration-state-change"
          >
            Open Data Insights →
          </a>
        </div>

        <div className="overflow-x-auto border border-border-subtle rounded">
          <table className="w-full min-w-[820px] text-left border-collapse">
            <thead>
              <tr className="bg-surface-elevated border-b border-border-subtle">
                <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
                  Data Issue
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
                  Detection Method
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
                  FileSure Handling
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle font-body text-body-sm">
              {data.anomalyHandlingRows.map((a) => (
                <tr
                  key={a.issue}
                  className="hover:bg-surface-elevated/70 transition-colors duration-state-change"
                >
                  <td className="px-gutter-md py-3 align-top">
                    <p className="font-title text-title-sm text-text-primary">{a.issue}</p>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full font-label text-label-sm ${getSeverityBadgeClass(
                        a.severity,
                      )}`}
                    >
                      {a.severity}
                    </span>
                  </td>
                  <td className="px-gutter-md py-3 text-text-secondary align-top max-w-xs">
                    {a.detection}
                  </td>
                  <td className="px-gutter-md py-3 text-text-primary align-top max-w-xs">
                    {a.handling}
                  </td>
                  <td className="px-gutter-md py-3 align-top whitespace-nowrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-surface-elevated border border-border-subtle font-label text-label-sm text-text-secondary">
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Our Data Principles */}
      <section aria-labelledby="principles-heading" className="flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-1 h-6 rounded-full bg-teal-accent shrink-0" aria-hidden="true" />
          <h2 id="principles-heading" className="font-headline text-headline-md text-text-primary">
            Our Data Principles
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch">
          {data.principles.map((p) => (
            <article
              key={p.id}
              className="h-full bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-sm"
            >
              <span
                className={`w-8 h-8 rounded border flex items-center justify-center shrink-0 ${
                  p.tone === 'gold'
                    ? 'bg-brown-dark border-border-highlight text-gold-accent'
                    : 'bg-teal-deep/40 border-teal-accent/30 text-teal-accent'
                }`}
                aria-hidden="true"
              >
                <PrincipleIcon id={p.id} />
              </span>
              <h3 className="font-title text-title-md text-text-primary">{p.title}</h3>
              <p className="font-body text-body-sm text-text-secondary text-pretty">
                {p.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Important Data Disclaimer */}
      <section
        aria-labelledby="disclaimer-heading"
        className="bg-brown-dark border border-border-highlight rounded-md p-gutter-lg flex flex-col gap-gutter-sm"
      >
        <div className="flex items-center gap-gutter-sm">
          <svg
            className="w-5 h-5 text-gold-highlight shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4" />
            <path d="M12 8h.01" />
          </svg>
          <h2 id="disclaimer-heading" className="font-headline text-headline-md text-gold-highlight">
            Important Information
          </h2>
        </div>
        <p className="font-body text-body-sm text-text-primary text-pretty max-w-4xl">
          This dashboard is generated using the supplied synthetic company filing dataset. Financial
          metrics and insights are derived from the available records using defined processing and
          calculation rules.
        </p>
        <p className="font-body text-body-sm text-text-secondary text-pretty max-w-4xl">
          Detected anomalies indicate potential data inconsistencies or unusual reported
          information. They do not independently establish fraud, legal violations or incorrect
          filings. The information is intended for company-data exploration and demonstration
          purposes. It should not be treated as legal, financial or investment advice.
        </p>
      </section>

      {/* Minimal Footer */}
      <footer className="pt-gutter-md border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-gutter-sm text-text-muted">
        <span className="font-label text-label-md text-text-secondary">
          FileSure — Company Intelligence
        </span>
        <span className="font-label text-label-md">Company Profile &amp; Methodology</span>
        <span className="font-mono text-mono-sm">Version 1.0</span>
      </footer>
    </>
  );
}
