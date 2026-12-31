import { useEffect, useState } from 'react';
import type { FilingHistoryPayload, ProcessedFilingItem } from '../../types/filing';
import { useFilingFilters } from '../../hooks/useFilingFilters';
import { formatLakhsFull } from '../../utils/formatters';
import { Header } from '../layout/Header';
import { FilingFilters } from './FilingFilters';
import { FilingTable, getFilingStatusBadgeClass } from './FilingTable';

interface FilingExplorerProps {
  data: FilingHistoryPayload;
  initialFilingId?: string | null;
  onClearInitialFilingId?: () => void;
  onNavigateOverview: () => void;
  onNavigateInsights: () => void;
  onNavigateTimeline: (filingId?: string) => void;
}

function buildRelevantFields(item: ProcessedFilingItem): Array<{ label: string; value: string }> {
  const r = item.raw;
  const fields: Array<{ label: string; value: string }> = [];

  if (r.filing_type === 'Accounts') {
    fields.push({
      label: 'Normalized Revenue',
      value: formatLakhsFull(r.revenue_lakhs ?? 0),
    });
    fields.push({
      label: 'Normalized Net Profit',
      value: formatLakhsFull(r.profit_lakhs ?? 0),
    });
    fields.push({
      label: 'Statement Version',
      value: r.is_revised
        ? 'Revised (Primary)'
        : r.is_superseded
          ? `Original (Superseded${r.superseded_by ? ` by ${r.superseded_by}` : ''})`
          : 'Original',
    });
    if (r.reported_unit) fields.push({ label: 'Source Unit', value: r.reported_unit });
  } else if (r.filing_type === 'Annual return') {
    if (typeof r.shareholders_count === 'number') {
      fields.push({ label: 'Shareholder Count', value: String(r.shareholders_count) });
    }
  } else if (r.filing_type === 'Share allotment') {
    fields.push({
      label: 'Shares Allotted',
      value: (r.shares_allotted ?? 0).toLocaleString('en-IN'),
    });
    if (typeof r.funds_raised_lakhs === 'number') {
      fields.push({ label: 'Funds Raised', value: formatLakhsFull(r.funds_raised_lakhs) });
    }
  } else if (r.filing_type === 'Loan registered' || r.filing_type === 'Loan repaid') {
    fields.push({ label: 'Lender', value: r.lender ?? '—' });
    fields.push({
      label: 'Loan Amount',
      value: `₹${(r.loan_amount_crore ?? 0).toFixed(2)} Crore`,
    });
    fields.push({ label: 'Event Date', value: item.parsedDate.formatted });
  } else if (r.filing_type === 'Director joined' || r.filing_type === 'Director left') {
    fields.push({ label: 'Director Name', value: r.director_name ?? '—' });
    fields.push({
      label: r.filing_type === 'Director joined' ? 'Appointment Date' : 'Departure Date',
      value: item.parsedDate.formatted,
    });
  } else if (r.filing_type === 'Incorporation') {
    fields.push({ label: 'Incorporation Date', value: item.parsedDate.formatted });
    fields.push({ label: 'Initial Capital', value: r.capital_raw ?? '—' });
    fields.push({ label: 'Founding Directors', value: (r.directors ?? []).join(', ') });
  }

  return fields;
}

export function FilingExplorer({
  data,
  initialFilingId,
  onClearInitialFilingId,
  onNavigateOverview,
  onNavigateInsights,
  onNavigateTimeline,
}: FilingExplorerProps) {
  const filters = useFilingFilters(data.filings);
  const [selectedFiling, setSelectedFiling] = useState<ProcessedFilingItem | null>(null);

  useEffect(() => {
    if (!initialFilingId) return;
    const match = data.filings.find((f) => f.raw.filing_id === initialFilingId);
    if (match) {
      setSelectedFiling(match);
    }
    onClearInitialFilingId?.();
  }, [initialFilingId, data.filings, onClearInitialFilingId]);

  useEffect(() => {
    if (!selectedFiling) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedFiling(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedFiling]);

  const rawPairs: Array<[string, string]> = selectedFiling
    ? Object.entries(selectedFiling.raw.rawPayload).map(([key, value]) => [
        key,
        Array.isArray(value)
          ? value.join(', ')
          : value === null || value === undefined
            ? 'null'
            : typeof value === 'object'
              ? JSON.stringify(value)
              : String(value),
      ])
    : [];

  return (
    <>
      <Header
        breadcrumbCurrent="Filing History"
        titleLead="Filing"
        titleAccent="History"
        subtitle="Explore the company's statutory records, financial statements and corporate filings in one place."
        currentPeriodBadge=""
        onBreadcrumbHome={onNavigateOverview}
        rightSlot={
          <div className="flex items-center gap-gutter-sm self-start sm:self-end shrink-0 bg-surface-card border border-border-subtle rounded-md px-gutter-md py-gutter-sm">
            <div
              className="w-8 h-8 rounded bg-brown-dark border border-border-highlight flex items-center justify-center text-gold-accent shrink-0"
              aria-hidden="true"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" x2="8" y1="13" y2="13" />
                <line x1="16" x2="8" y1="17" y2="17" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-label-md text-text-primary">{data.ledgerLabel}</span>
              <span className="font-mono text-mono-sm text-text-muted tabular-nums">
                {data.ledgerSubLabel}
              </span>
            </div>
          </div>
        }
      />

      {/* Company Identity Strip */}
      <section
        aria-label="Company Identity"
        className="bg-surface-elevated border border-border-subtle rounded-md px-gutter-lg py-gutter-md flex flex-col xl:flex-row xl:items-center justify-between gap-gutter-md"
      >
        <div className="flex items-center gap-gutter-md min-w-0 shrink-0">
          <div className="w-10 h-10 rounded-md bg-brown-dark border border-border-highlight flex items-center justify-center shrink-0">
            <span className="font-headline text-title-md text-gold-accent tracking-wide">
              {data.monogram}
            </span>
          </div>
          <div className="min-w-0">
            <h2 className="font-headline text-headline-md text-text-primary whitespace-normal sm:whitespace-nowrap">
              {data.companyName}
            </h2>
            <p className="font-body text-body-sm text-text-muted">
              Complete corporate and financial filing explorer
            </p>
          </div>
        </div>

        <div className="flex flex-wrap xl:flex-nowrap items-center gap-x-gutter-md gap-y-gutter-sm xl:justify-end shrink-0">
          <div className="flex flex-col shrink-0">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider whitespace-nowrap">
              Incorporation Year
            </span>
            <span className="font-mono text-mono-sm text-gold-accent tabular-nums mt-0.5">
              {data.incorporationYear}
            </span>
          </div>
          <span className="hidden sm:block h-7 w-px bg-border-subtle shrink-0" aria-hidden="true" />
          <div className="flex flex-col shrink-0">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider whitespace-nowrap">
              Total Filing Records
            </span>
            <span className="font-mono text-mono-sm text-text-primary tabular-nums mt-0.5">
              {data.totalFilings}
            </span>
          </div>
          <span className="hidden sm:block h-7 w-px bg-border-subtle shrink-0" aria-hidden="true" />
          <div className="flex flex-col shrink-0">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider whitespace-nowrap">
              FYs with Accounts
            </span>
            <span className="font-mono text-mono-sm text-teal-accent tabular-nums mt-0.5">
              {data.fyWithAccountsCount}
            </span>
          </div>
          <span className="hidden sm:block h-7 w-px bg-border-subtle shrink-0" aria-hidden="true" />
          <div className="flex flex-col shrink-0">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider whitespace-nowrap">
              Latest Financial Year
            </span>
            <span className="font-mono text-mono-sm text-gold-accent tabular-nums mt-0.5">
              {data.latestFy}
            </span>
          </div>
        </div>
      </section>

      {/* 4 Filing Summary Cards */}
      <section
        aria-label="Filing Summary Metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        <article className="h-full bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              Total Filings
            </span>
            <span
              className="w-8 h-8 rounded bg-brown-dark border border-border-highlight flex items-center justify-center text-gold-accent shrink-0"
              aria-hidden="true"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </span>
          </div>
          <div>
            <p className="font-display text-headline-lg text-gold-accent tabular-nums">
              {data.totalFilings}
            </p>
            <p className="font-body text-body-sm text-text-secondary text-balance mt-1">
              All source records preserved in ledger.
            </p>
          </div>
        </article>

        <article className="h-full bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              Filing Categories
            </span>
            <span
              className="w-8 h-8 rounded bg-teal-deep/40 border border-teal-accent/30 flex items-center justify-center text-teal-accent shrink-0"
              aria-hidden="true"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="7" height="7" x="3" y="3" rx="1" />
                <rect width="7" height="7" x="14" y="3" rx="1" />
                <rect width="7" height="7" x="14" y="14" rx="1" />
                <rect width="7" height="7" x="3" y="14" rx="1" />
              </svg>
            </span>
          </div>
          <div>
            <p className="font-display text-headline-lg text-teal-accent tabular-nums">
              {data.categoriesCount}
            </p>
            <p className="font-body text-body-sm text-text-secondary text-balance mt-1">
              Distinct filing types in dataset.
            </p>
          </div>
        </article>

        <article className="h-full bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              Revised Filings
            </span>
            <span
              className="w-8 h-8 rounded bg-brown-dark border border-border-highlight flex items-center justify-center text-gold-highlight shrink-0"
              aria-hidden="true"
            >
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
            </span>
          </div>
          <div>
            <p className="font-display text-headline-lg text-gold-highlight tabular-nums">
              {data.revisedCount}
            </p>
            <p className="font-body text-body-sm text-text-secondary text-balance mt-1">
              {data.revisedSubLabel}
            </p>
          </div>
        </article>

        <article className="h-full bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              Data Quality Flags
            </span>
            <span
              className="w-8 h-8 rounded bg-status-negative/15 border border-status-negative/30 flex items-center justify-center text-status-negative shrink-0"
              aria-hidden="true"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                <path d="M12 9v4" />
                <path d="M12 17h.01" />
              </svg>
            </span>
          </div>
          <div>
            <p className="font-display text-headline-lg text-status-negative tabular-nums">
              {data.flaggedCount}
            </p>
            <p className="font-body text-body-sm text-text-secondary text-balance mt-1">
              Records with audit or chronology notes.
            </p>
          </div>
        </article>
      </section>

      {/* Search & Filter Toolbar */}
      <FilingFilters
        searchQuery={filters.searchQuery}
        onSearchChange={filters.setSearchQuery}
        typeFilter={filters.typeFilter}
        onTypeChange={filters.setTypeFilter}
        typeOptions={data.typeOptions}
        fyFilter={filters.fyFilter}
        onFyChange={filters.setFyFilter}
        fyOptions={data.fyOptions}
        statusFilter={filters.statusFilter}
        onStatusChange={filters.setStatusFilter}
        sortDir={filters.sortDir}
        onSortChange={filters.setSortDir}
        shownCount={filters.filteredFilings.length}
        totalCount={data.totalFilings}
        hasActiveFilters={filters.hasActiveFilters}
        onReset={filters.resetFilters}
      />

      {/* Main Filing Records Table */}
      <section
        aria-labelledby="filings-table-heading"
        className="bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="filings-table-heading"
                className="font-headline text-headline-md text-text-primary"
              >
                Company Filings
              </h2>
              <p className="font-body text-body-sm text-text-muted">
                A complete record of available company filings from the supplied dataset.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-gutter-xs self-start sm:self-center">
            <a
              href="#data-insights"
              onClick={(e) => {
                e.preventDefault();
                onNavigateInsights();
              }}
              className="px-3 py-1.5 rounded bg-surface-elevated border border-border-subtle text-gold-accent hover:border-border-highlight font-label text-label-md whitespace-nowrap transition-colors duration-state-change"
            >
              Data Insights →
            </a>
          </div>
        </div>

        <FilingTable
          filings={filters.filteredFilings}
          totalCount={data.totalFilings}
          searchQuery={filters.searchQuery}
          onSelectFiling={setSelectedFiling}
          onResetFilters={filters.resetFilters}
        />
      </section>

      {/* Missing Financial Year Transparency Note(s) */}
      {data.missingFyNotices.map((notice) => (
        <section
          key={notice.fy}
          aria-label="Missing Financial Year Notice"
          className="bg-brown-dark/50 border border-border-highlight rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
        >
          <div className="flex items-start gap-gutter-sm">
            <span
              className="w-2 h-2 rounded-full bg-status-warning mt-1.5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="font-title text-title-sm text-gold-highlight">{notice.title}</p>
              <p className="font-body text-body-sm text-text-secondary text-pretty">
                {notice.description}
              </p>
            </div>
          </div>
          <a
            href="#data-insights"
            onClick={(e) => {
              e.preventDefault();
              onNavigateInsights();
            }}
            className="shrink-0 font-label text-label-md text-gold-accent hover:text-gold-highlight whitespace-nowrap"
          >
            View Data Insight →
          </a>
        </section>
      ))}

      {/* Right-Side Filing Details Drawer */}
      {selectedFiling ? (
        <>
          <div
            id="drawer-backdrop"
            className="fixed inset-0 z-40 bg-surface-canvas/80"
            onClick={() => setSelectedFiling(null)}
          />
          <aside
            id="details-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-heading"
            className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-surface-elevated border-l border-border-highlight shadow-2xl flex flex-col justify-between overflow-y-auto"
          >
            <div className="p-gutter-lg flex flex-col gap-gutter-lg">
              <div className="flex items-start justify-between gap-gutter-sm pb-gutter-md border-b border-border-subtle">
                <div>
                  <span className="font-label text-label-sm text-gold-accent uppercase tracking-wider">
                    Source Record Inspector
                  </span>
                  <h2 id="drawer-heading" className="font-headline text-headline-md text-text-primary mt-0.5">
                    Filing Details
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close filing details"
                  onClick={() => setSelectedFiling(null)}
                  className="w-8 h-8 rounded bg-surface-card border border-border-subtle text-text-secondary hover:text-gold-accent hover:border-border-highlight flex items-center justify-center transition-colors duration-state-change"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              </div>

              <div className="flex flex-col gap-gutter-lg">
                {/* 1. Record Information */}
                <section>
                  <h3 className="font-label text-label-sm text-text-muted uppercase tracking-wider mb-gutter-sm">
                    Record Information
                  </h3>
                  <div className="grid grid-cols-2 gap-gutter-sm">
                    <div className="bg-surface-card border border-border-subtle rounded p-gutter-sm">
                      <p className="font-label text-label-sm text-text-muted">Filing ID</p>
                      <p className="font-mono text-mono-sm text-gold-accent mt-0.5">
                        {selectedFiling.raw.filing_id}
                      </p>
                    </div>
                    <div className="bg-surface-card border border-border-subtle rounded p-gutter-sm">
                      <p className="font-label text-label-sm text-text-muted">Filing Status</p>
                      <p className="mt-0.5">
                        <span
                          className={`px-2 py-0.5 rounded-full font-label text-label-sm ${getFilingStatusBadgeClass(
                            selectedFiling.status,
                          )}`}
                        >
                          {selectedFiling.status}
                        </span>
                      </p>
                    </div>
                    <div className="bg-surface-card border border-border-subtle rounded p-gutter-sm">
                      <p className="font-label text-label-sm text-text-muted">Filing Type</p>
                      <p className="font-body text-body-sm text-text-primary mt-0.5">
                        {selectedFiling.typeInfo.label}
                      </p>
                    </div>
                    <div className="bg-surface-card border border-border-subtle rounded p-gutter-sm">
                      <p className="font-label text-label-sm text-text-muted">Filing Date</p>
                      <p className="font-mono text-mono-sm text-text-primary mt-0.5">
                        {selectedFiling.parsedDate.formatted}
                      </p>
                    </div>
                    {selectedFiling.raw.financial_year ? (
                      <div className="col-span-2 bg-surface-card border border-border-subtle rounded p-gutter-sm">
                        <p className="font-label text-label-sm text-text-muted">Financial Year</p>
                        <p className="font-mono text-mono-sm text-teal-accent mt-0.5">
                          FY {selectedFiling.raw.financial_year.replace('-', '–')}
                        </p>
                      </div>
                    ) : null}
                  </div>
                </section>

                {/* 2. Filing Description */}
                <section>
                  <h3 className="font-label text-label-sm text-text-muted uppercase tracking-wider mb-gutter-sm">
                    Filing Description
                  </h3>
                  <div className="bg-surface-card border border-border-subtle rounded p-gutter-md">
                    <p className="font-body text-body-sm text-text-primary text-pretty">
                      {selectedFiling.summary}
                    </p>
                    {selectedFiling.raw.notes ? (
                      <p className="font-body text-body-sm text-text-secondary mt-1.5">
                        {selectedFiling.raw.notes}
                      </p>
                    ) : null}
                  </div>
                </section>

                {/* 3. Relevant Information */}
                <section>
                  <h3 className="font-label text-label-sm text-text-muted uppercase tracking-wider mb-gutter-sm">
                    Relevant Information
                  </h3>
                  <div className="bg-surface-card border border-border-subtle rounded divide-y divide-border-subtle">
                    {buildRelevantFields(selectedFiling).map((f) => (
                      <div
                        key={f.label}
                        className="px-gutter-md py-2.5 flex items-center justify-between gap-2"
                      >
                        <span className="font-label text-label-sm text-text-secondary">
                          {f.label}
                        </span>
                        <span className="font-mono text-mono-sm text-text-primary tabular-nums text-right">
                          {f.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* 4. Data Quality Information */}
                <section>
                  <h3 className="font-label text-label-sm text-text-muted uppercase tracking-wider mb-gutter-sm">
                    Data Quality Information
                  </h3>
                  {selectedFiling.raw.issue ? (
                    <div className="bg-status-negative/10 border border-status-negative/30 rounded p-gutter-md flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-title-sm text-status-negative">
                          {selectedFiling.raw.issue.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-status-negative/15 text-status-negative font-label text-label-sm">
                          {selectedFiling.raw.issue.severity}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-text-primary">
                        {selectedFiling.raw.issue.explanation}
                      </p>
                      <p className="font-body text-body-sm text-text-secondary">
                        <strong className="text-gold-accent font-medium">Handling:</strong>{' '}
                        {selectedFiling.raw.issue.handling}
                      </p>
                    </div>
                  ) : (
                    <div className="bg-surface-card border border-border-subtle rounded p-gutter-md flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full bg-status-positive shrink-0"
                        aria-hidden="true"
                      />
                      <span className="font-body text-body-sm text-text-secondary">
                        No data-quality issue detected for this record.
                      </span>
                    </div>
                  )}
                </section>

                {/* 5. Source Record */}
                <section>
                  <h3 className="font-label text-label-sm text-gold-accent uppercase tracking-wider mb-gutter-sm">
                    Source Record
                  </h3>
                  <div className="bg-surface-secondary border border-border-subtle rounded divide-y divide-border-subtle font-mono text-mono-sm">
                    {rawPairs.map(([key, value]) => (
                      <div
                        key={key}
                        className="px-gutter-md py-2 flex items-center justify-between gap-2"
                      >
                        <span className="text-text-muted">{key}</span>
                        <span className="text-text-primary">{value}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-gutter-lg border-t border-border-subtle bg-surface-card flex flex-wrap items-center justify-between gap-gutter-sm">
              <button
                type="button"
                onClick={() => setSelectedFiling(null)}
                className="px-4 py-2 rounded bg-surface-elevated border border-border-subtle text-text-secondary hover:text-text-primary font-label text-label-md transition-colors duration-state-change"
              >
                Close
              </button>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                {selectedFiling.raw.issue || selectedFiling.raw.is_revised ? (
                  <a
                    href="#data-insights"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedFiling(null);
                      onNavigateInsights();
                    }}
                    className="px-3 py-2 rounded bg-status-negative/15 border border-status-negative/30 text-status-negative hover:bg-status-negative/20 font-label text-label-md transition-colors duration-state-change"
                  >
                    View Related Insight
                  </a>
                ) : null}
                <a
                  href={`#company-timeline`}
                  onClick={(e) => {
                    e.preventDefault();
                    const fid = selectedFiling.raw.filing_id;
                    setSelectedFiling(null);
                    onNavigateTimeline(fid);
                  }}
                  className="px-4 py-2 rounded bg-brown-dark border border-border-highlight text-gold-accent hover:text-gold-highlight font-label text-label-md transition-colors duration-state-change"
                >
                  View on Company Timeline →
                </a>
              </div>
            </div>
          </aside>
        </>
      ) : null}
    </>
  );
}
