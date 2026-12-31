import { useEffect, useMemo, useState } from 'react';
import type { CompanyTimelinePayload, TimelineCategoryKey } from '../../types/timeline';
import { Header } from '../layout/Header';
import { getEventVisualMeta, TimelineEvent } from './TimelineEvent';

interface CompanyTimelineProps {
  data: CompanyTimelinePayload;
  focusFilingId?: string | null;
  onClearFocusFilingId?: () => void;
  onNavigateOverview: () => void;
  onNavigateInsights: () => void;
  onNavigateFilings: (filingId?: string) => void;
}

export function CompanyTimeline({
  data,
  focusFilingId,
  onClearFocusFilingId,
  onNavigateOverview,
  onNavigateInsights,
  onNavigateFilings,
}: CompanyTimelineProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TimelineCategoryKey>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [allExpanded, setAllExpanded] = useState(false);

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = data.entries.filter((ev) => {
      if (ev.kind === 'gap') {
        if (query) {
          return `financial data gap ${ev.fyDisplay.toLowerCase()} ${ev.description.toLowerCase()} missing accounts`.includes(query);
        }
        if (typeFilter !== 'all' && typeFilter !== 'accounts') return false;
        if (
          yearFilter !== 'all' &&
          yearFilter !== String(ev.parsedDate.year) &&
          yearFilter !== String((ev.parsedDate.year ?? 0) - 1)
        ) {
          return false;
        }
        return true;
      }
      const r = ev.record;
      if (typeFilter !== 'all' && ev.category !== typeFilter) return false;
      if (yearFilter !== 'all' && String(ev.parsedDate.year) !== yearFilter) return false;
      if (query) {
        const vis = getEventVisualMeta(r);
        const haystack = [
          r.filing_id,
          r.filing_type,
          r.filing_date,
          r.financial_year ?? '',
          r.director_name ?? '',
          (r.directors ?? []).join(' '),
          r.lender ?? '',
          r.notes ?? '',
          vis.title,
          vis.summary,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const ta = a.parsedDate.valid && a.parsedDate.ts !== null ? a.parsedDate.ts : 0;
      const tb = b.parsedDate.valid && b.parsedDate.ts !== null ? b.parsedDate.ts : 0;
      return sortOrder === 'asc' ? ta - tb : tb - ta;
    });
  }, [data.entries, searchQuery, typeFilter, yearFilter, sortOrder]);

  const hasActiveFilter =
    searchQuery.trim() !== '' || typeFilter !== 'all' || yearFilter !== 'all';
  const eventCount = filteredEntries.filter((e) => e.kind === 'event').length;
  const gapIncluded = filteredEntries.some((e) => e.kind === 'gap');

  const handleResetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setYearFilter('all');
  };

  const handleToggleItem = (uid: string) => {
    setExpandedIds((prev) => {
      const next = { ...prev };
      if (next[uid]) {
        delete next[uid];
      } else {
        next[uid] = true;
      }
      return next;
    });
  };

  const handleToggleAll = () => {
    if (allExpanded) {
      setExpandedIds({});
      setAllExpanded(false);
      return;
    }
    const next: Record<string, boolean> = {};
    data.entries.forEach((ev) => {
      if (ev.kind === 'event') next[ev.uid] = true;
    });
    setExpandedIds(next);
    setAllExpanded(true);
  };

  useEffect(() => {
    if (!focusFilingId) return;
    const timer = window.setTimeout(() => {
      const target = document.getElementById(`event-${focusFilingId}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      onClearFocusFilingId?.();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [focusFilingId, onClearFocusFilingId]);

  const handleFilingJump = (filingId: string) => {
    onNavigateFilings(filingId);
  };

  const handleMilestoneClick = (filingId: string) => {
    const target = document.getElementById(`event-${filingId}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <>
      <Header
        breadcrumbCurrent="Company Timeline"
        titleLead="Company"
        titleAccent="Timeline"
        subtitle="Explore the company's journey through important filings, financial milestones and corporate developments."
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
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                <line x1="16" x2="16" y1="2" y2="6" />
                <line x1="8" x2="8" y1="2" y2="6" />
                <line x1="3" x2="21" y1="10" y2="10" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-label-md text-text-primary">
                {data.coverageLabel}
              </span>
              <span className="font-mono text-mono-sm text-text-muted tabular-nums">
                {data.coverageSubLabel}
              </span>
            </div>
          </div>
        }
      />

      {/* Company Identity Strip */}
      <section
        aria-label="Company Identity"
        className="bg-surface-elevated border border-border-subtle rounded-md px-gutter-lg py-gutter-md flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
      >
        <div className="flex items-center gap-gutter-md min-w-0">
          <div className="w-10 h-10 rounded-md bg-brown-dark border border-border-highlight flex items-center justify-center shrink-0">
            <span className="font-headline text-title-md text-gold-accent tracking-wide">
              {data.monogram}
            </span>
          </div>
          <div className="min-w-0">
            <h2 className="font-headline text-headline-md text-text-primary truncate">
              {data.companyName}
            </h2>
            <p className="font-body text-body-sm text-text-muted">
              Chronological corporate and financial filing ledger
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-gutter-lg gap-y-gutter-sm lg:justify-end">
          <div className="flex flex-col">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              Incorporation Year
            </span>
            <span className="font-mono text-mono-sm text-gold-accent tabular-nums mt-0.5">
              {data.incorporationYear}
            </span>
          </div>
          <span className="hidden sm:block h-7 w-px bg-border-subtle" aria-hidden="true" />
          <div className="flex flex-col">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              Latest Financial Year
            </span>
            <span className="font-mono text-mono-sm text-teal-accent tabular-nums mt-0.5">
              {data.latestFy}
            </span>
          </div>
          <span className="hidden sm:block h-7 w-px bg-border-subtle" aria-hidden="true" />
          <div className="flex flex-col">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              Total Filing Records
            </span>
            <span className="font-mono text-mono-sm text-text-primary tabular-nums mt-0.5">
              {data.totalFilings}
            </span>
          </div>
        </div>
      </section>

      {/* 4 Timeline Summary Cards */}
      <section
        aria-label="Timeline Summary Metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        <article className="h-full bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              Company Age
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
                <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
                <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
                <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
              </svg>
            </span>
          </div>
          <div>
            <p className="font-display text-headline-lg text-gold-accent tabular-nums">
              {data.companyAgeLabel}
            </p>
            <p className="font-body text-body-sm text-text-secondary mt-1">{data.companyAgeSub}</p>
          </div>
        </article>

        <article className="h-full bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              Total Filings
            </span>
            <span
              className="w-8 h-8 rounded bg-surface-elevated border border-border-subtle flex items-center justify-center text-text-primary shrink-0"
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
            <p className="font-display text-headline-lg text-text-primary tabular-nums">
              {data.totalFilings}
            </p>
            <p className="font-body text-body-sm text-text-secondary mt-1">
              {data.totalFilingsSub}
            </p>
          </div>
        </article>

        <article className="h-full bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              Financial Years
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
                <path d="M3 3v18h18" />
                <path d="M18 17V9" />
                <path d="M13 17V5" />
                <path d="M8 17v-3" />
              </svg>
            </span>
          </div>
          <div>
            <p className="font-display text-headline-lg text-teal-accent tabular-nums">
              {data.financialYearsCount}
            </p>
            <p className="font-body text-body-sm text-text-secondary mt-1">
              {data.financialYearsSub}
            </p>
          </div>
        </article>

        <article className="h-full bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              Corporate Events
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
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </span>
          </div>
          <div>
            <p className="font-display text-headline-lg text-gold-highlight tabular-nums">
              {data.corporateEventsCount}
            </p>
            <p className="font-body text-body-sm text-text-secondary text-balance mt-1">
              Incorporation, equity, loans &amp; board.
            </p>
          </div>
        </article>
      </section>

      {/* Timeline Filters */}
      <section
        aria-label="Timeline Filters"
        className="bg-surface-card border border-border-subtle rounded-md p-gutter-md flex flex-col gap-gutter-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-gutter-sm items-center">
          <div className="lg:col-span-5 relative">
            <label htmlFor="timeline-search" className="sr-only">
              Search company events
            </label>
            <svg
              className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              id="timeline-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search company events..."
              className="w-full pl-9 pr-3 py-2 rounded bg-surface-elevated border border-border-subtle text-text-primary placeholder:text-text-muted font-body text-body-sm focus:outline-none focus:border-border-highlight focus:ring-1 focus:ring-gold-accent/40 transition-colors duration-state-change"
            />
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="filter-type" className="sr-only">
              Event Type
            </label>
            <select
              id="filter-type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | TimelineCategoryKey)}
              className="w-full px-3 py-2 rounded bg-surface-elevated border border-border-subtle text-text-primary font-body text-body-sm focus:outline-none focus:border-border-highlight focus:ring-1 focus:ring-gold-accent/40 transition-colors duration-state-change"
            >
              <option value="all">All Events</option>
              <option value="incorporation">Incorporation</option>
              <option value="accounts">Annual Accounts</option>
              <option value="annual_return">Annual Returns</option>
              <option value="director">Director Changes</option>
              <option value="share_allotment">Share Allotments</option>
              <option value="loan">Loan Activities</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="filter-year" className="sr-only">
              Year
            </label>
            <select
              id="filter-year"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="w-full px-3 py-2 rounded bg-surface-elevated border border-border-subtle text-text-primary font-body text-body-sm focus:outline-none focus:border-border-highlight focus:ring-1 focus:ring-gold-accent/40 transition-colors duration-state-change"
            >
              <option value="all">All Years</option>
              {data.availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="filter-sort" className="sr-only">
              Sort Order
            </label>
            <select
              id="filter-sort"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              className="w-full px-3 py-2 rounded bg-surface-elevated border border-border-subtle text-gold-accent font-label text-label-md focus:outline-none focus:border-border-highlight focus:ring-1 focus:ring-gold-accent/40 transition-colors duration-state-change"
            >
              <option value="asc">Oldest First</option>
              <option value="desc">Newest First</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border-subtle/60">
          <p className="font-mono text-mono-sm text-text-muted tabular-nums">
            Showing {eventCount} timeline events
            {gapIncluded ? data.gapMarkerSummary : ''}
          </p>
          {hasActiveFilter ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="font-label text-label-sm text-gold-accent hover:text-gold-highlight underline underline-offset-4 transition-colors duration-state-change"
            >
              Reset Filters
            </button>
          ) : null}
        </div>
      </section>

      {/* Main Company Timeline */}
      <section aria-labelledby="journey-heading" className="flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
            <div>
              <h2 id="journey-heading" className="font-headline text-headline-md text-text-primary">
                The Company&apos;s Journey
              </h2>
              <p className="font-body text-body-sm text-text-muted">
                A chronological view of important events recorded in the company&apos;s filings.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleAll}
            className="shrink-0 self-start sm:self-end px-3 py-1.5 rounded bg-surface-elevated border border-border-subtle text-text-secondary hover:text-gold-accent hover:border-border-highlight font-label text-label-md whitespace-nowrap transition-colors duration-state-change"
          >
            {allExpanded ? 'Collapse All Details' : 'Expand All Details'}
          </button>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="bg-surface-card border border-border-subtle rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <div className="w-10 h-10 rounded-full bg-brown-dark border border-border-highlight flex items-center justify-center text-gold-accent">
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>
            <h3 className="font-title text-title-md text-text-primary">
              No matching timeline events
            </h3>
            <p className="font-body text-body-sm text-text-secondary max-w-md">
              No corporate or financial filings match your current search query or filter selection.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-1 px-4 py-2 rounded bg-brown-dark border border-border-highlight text-gold-accent hover:text-gold-highlight font-label text-label-md transition-colors duration-state-change"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div id="timeline-wrapper" className="relative pl-6 sm:pl-8">
            <div
              id="timeline-spine"
              className="absolute left-[11px] sm:left-[15px] top-3 bottom-3 w-px bg-border-highlight/60"
              aria-hidden="true"
            />

            <ol id="timeline-list" className="flex flex-col gap-gutter-md">
              {filteredEntries.map((ev, idx) => {
                if (ev.kind === 'gap') {
                  return (
                    <li key={ev.uid} id={ev.uid} className="relative pl-6 sm:pl-8">
                      <span
                        className="absolute -left-[21px] sm:-left-[23px] top-4 w-5 h-5 rounded-full bg-brown-dark border-2 border-status-warning flex items-center justify-center text-status-warning"
                        aria-hidden="true"
                      >
                        <svg
                          className="w-3 h-3"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 9v4" />
                          <path d="M12 17h.01" />
                        </svg>
                      </span>
                      <div className="bg-brown-dark/45 border border-dashed border-border-highlight rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                        <div className="flex flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded-full bg-gold-accent/15 border border-gold-accent/30 text-gold-accent font-label text-label-sm">
                              Financial Data Gap
                            </span>
                            <span className="font-mono text-mono-sm text-gold-accent tabular-nums">
                              {ev.fyDisplay}
                            </span>
                          </div>
                          <p className="font-body text-body-sm text-text-secondary">
                            {ev.description}
                          </p>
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
                      </div>
                    </li>
                  );
                }

                return (
                  <TimelineEvent
                    key={ev.uid}
                    event={ev}
                    isAlt={idx % 2 === 1}
                    isExpanded={Boolean(expandedIds[ev.uid])}
                    onToggle={handleToggleItem}
                    onNavigateInsights={onNavigateInsights}
                    onFilingJump={handleFilingJump}
                  />
                );
              })}
            </ol>
          </div>
        )}
      </section>

      {/* Company Milestones Visual Summary */}
      <section aria-labelledby="milestones-heading" className="flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-1 h-5 rounded-full bg-teal-accent shrink-0" aria-hidden="true" />
          <div>
            <h2 id="milestones-heading" className="font-headline text-title-lg text-text-primary">
              Company Milestones
            </h2>
            <p className="font-body text-body-sm text-text-muted">
              Key supported developments anchored directly to source filing identifiers.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-gutter-sm items-stretch">
          {data.milestones.map((m) => (
            <button
              key={m.fid}
              type="button"
              onClick={() => handleMilestoneClick(m.fid)}
              className="text-left h-full bg-surface-card border border-border-subtle hover:border-border-highlight rounded-md p-gutter-md flex flex-col justify-between gap-1.5 transition-colors duration-state-change"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
                  {m.tag}
                </span>
                <span className="font-mono text-mono-sm text-text-muted">{m.fid}</span>
              </div>
              <p className={`font-title text-title-sm ${m.accentClass}`}>{m.title}</p>
              <p className="font-mono text-mono-sm text-text-secondary tabular-nums">{m.date}</p>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
