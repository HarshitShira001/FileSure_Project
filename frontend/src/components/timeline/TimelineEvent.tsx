import type { RawTimelineFiling, TimelineRecordEventItem } from '../../types/timeline';
import { formatLakhsFull } from '../../utils/formatters';

interface EventVisualMeta {
  title: string;
  badge: string;
  badgeClass: string;
  markerClass: string;
  summary: string;
}

export function getEventVisualMeta(record: RawTimelineFiling, dateFormatted?: string): EventVisualMeta {
  const t = record.filing_type;
  const dateLabel = dateFormatted ?? record.filing_date;
  if (t === 'Incorporation') {
    const capText =
      typeof record.capital_lakhs === 'number'
        ? formatLakhsFull(record.capital_lakhs)
        : record.capital_raw ?? 'undisclosed';
    return {
      title: 'Company Incorporated',
      badge: 'Incorporation',
      badgeClass: 'bg-brown-dark border border-border-highlight text-gold-accent',
      markerClass: 'bg-brown-dark border-gold-accent text-gold-accent',
      summary: `Established on ${dateLabel} with ${capText} initial capital${
        record.directors && record.directors.length > 0
          ? ` and founding directors ${record.directors.join(' & ')}`
          : ''
      }.`,
    };
  }
  if (t === 'Accounts') {
    const revStr =
      typeof record.revenue_lakhs === 'number' ? formatLakhsFull(record.revenue_lakhs) : '—';
    const profStr =
      typeof record.profit_lakhs === 'number' ? formatLakhsFull(record.profit_lakhs) : '—';
    return {
      title: 'Annual Financial Statements Filed',
      badge: 'Annual Accounts',
      badgeClass: 'bg-teal-deep/40 border border-teal-accent/30 text-teal-accent',
      markerClass: 'bg-surface-elevated border-teal-accent text-teal-accent',
      summary: `FY ${(record.financial_year ?? '').replace('-', '–')} · Revenue: ${revStr} · Net Profit: ${profStr}.`,
    };
  }
  if (t === 'Annual return') {
    return {
      title: 'Annual Return Filed',
      badge: 'Annual Return',
      badgeClass: 'bg-brown-dark/80 border border-border-subtle text-gold-highlight',
      markerClass: 'bg-surface-elevated border-gold-accent/70 text-gold-highlight',
      summary: `Statutory annual return for FY ${(record.financial_year ?? '').replace('-', '–')}${
        record.shareholders_count ? ` · ${record.shareholders_count} shareholders on record.` : '.'
      }`,
    };
  }
  if (t === 'Director joined') {
    return {
      title: 'New Director Appointed',
      badge: 'Director Appointment',
      badgeClass: 'bg-teal-deep/40 border border-teal-accent/30 text-teal-accent',
      markerClass: 'bg-surface-elevated border-teal-accent text-teal-accent',
      summary: `${record.director_name ?? 'Director'} appointed to the board of directors effective ${dateLabel}.`,
    };
  }
  if (t === 'Director left') {
    return {
      title: 'Director Departure',
      badge: 'Director Departure',
      badgeClass: 'bg-status-negative/15 border border-status-negative/30 text-status-negative',
      markerClass: 'bg-surface-elevated border-status-negative text-status-negative',
      summary: `${record.director_name ?? 'Director'} ceased to be a director effective ${dateLabel}.`,
    };
  }
  if (t === 'Share allotment') {
    const shares =
      typeof record.shares_allotted === 'number'
        ? record.shares_allotted.toLocaleString('en-IN')
        : '—';
    const funds =
      typeof record.funds_raised_lakhs === 'number'
        ? formatLakhsFull(record.funds_raised_lakhs)
        : '—';
    return {
      title: 'Share Allotment Recorded',
      badge: 'Share Allotment',
      badgeClass: 'bg-brown-dark border border-border-highlight text-gold-accent',
      markerClass: 'bg-brown-dark border-gold-accent text-gold-accent',
      summary: `${shares} shares allotted, raising ${funds}.`,
    };
  }
  if (t === 'Loan registered') {
    const amt =
      typeof record.loan_amount_crore === 'number'
        ? `₹${record.loan_amount_crore.toFixed(2)} Crore`
        : '—';
    return {
      title: 'Loan Registered',
      badge: 'Loan Registration',
      badgeClass: 'bg-teal-deep/40 border border-teal-accent/30 text-teal-accent',
      markerClass: 'bg-surface-elevated border-teal-accent text-teal-accent',
      summary: `Facility of ${amt} registered with ${record.lender ?? 'lender'}.`,
    };
  }
  if (t === 'Loan repaid') {
    const amt =
      typeof record.loan_amount_crore === 'number'
        ? `₹${record.loan_amount_crore.toFixed(2)} Crore`
        : '—';
    return {
      title: 'Loan Repayment Recorded',
      badge: 'Loan Repayment',
      badgeClass: 'bg-brown-dark border border-border-highlight text-gold-accent',
      markerClass: 'bg-brown-dark border-gold-accent text-gold-accent',
      summary: `Repayment record for ${record.lender ?? 'lender'} (${amt}) dated ${dateLabel}.`,
    };
  }

  return {
    title: t || 'Other Corporate Filing',
    badge: 'Unclassified Filing',
    badgeClass: 'bg-surface-elevated border border-border-subtle text-text-secondary',
    markerClass: 'bg-surface-elevated border-border-subtle text-text-secondary',
    summary: record.notes || 'Source filing preserved with neutral classification.',
  };
}

function EventCategoryIcon({ filingType }: { filingType: string }) {
  switch (filingType) {
    case 'Incorporation':
      return (
        <svg
          className="w-3.5 h-3.5"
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
      );
    case 'Accounts':
      return (
        <svg
          className="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <path d="M8 18v-2" />
          <path d="M12 18v-4" />
          <path d="M16 18v-6" />
        </svg>
      );
    case 'Annual return':
      return (
        <svg
          className="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <path d="M12 11h4" />
          <path d="M12 16h4" />
          <path d="M8 11h.01" />
          <path d="M8 16h.01" />
        </svg>
      );
    case 'Director joined':
      return (
        <svg
          className="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <line x1="19" x2="19" y1="8" y2="14" />
          <line x1="22" x2="16" y1="11" y2="11" />
        </svg>
      );
    case 'Director left':
      return (
        <svg
          className="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <line x1="22" x2="16" y1="11" y2="11" />
        </svg>
      );
    case 'Share allotment':
      return (
        <svg
          className="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="8" cy="8" r="6" />
          <path d="M18.09 10.37A6 6 0 1 1 10.34 18" />
          <path d="M7 6h1v4" />
          <path d="m16.71 13.88.7.71-2.82 2.82" />
        </svg>
      );
    case 'Loan registered':
      return (
        <svg
          className="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="3" x2="21" y1="22" y2="22" />
          <line x1="6" x2="6" y1="18" y2="11" />
          <line x1="10" x2="10" y1="18" y2="11" />
          <line x1="14" x2="14" y1="18" y2="11" />
          <line x1="18" x2="18" y1="18" y2="11" />
          <polygon points="12 2 20 7 4 7" />
        </svg>
      );
    case 'Loan repaid':
      return (
        <svg
          className="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v8" />
          <path d="m8 12 4 4 4-4" />
        </svg>
      );
    default:
      return (
        <svg
          className="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v4" />
          <path d="M12 16h.01" />
        </svg>
      );
  }
}

interface TimelineEventProps {
  event: TimelineRecordEventItem;
  isAlt: boolean;
  isExpanded: boolean;
  onToggle: (uid: string) => void;
  onNavigateInsights: () => void;
  onFilingJump: (filingId: string) => void;
}

export function TimelineEvent({
  event,
  isAlt,
  isExpanded,
  onToggle,
  onNavigateInsights,
  onFilingJump,
}: TimelineEventProps) {
  const r = event.record;
  const vis = getEventVisualMeta(r, event.parsedDate.formatted);
  const cardBg = r.chronology_warning
    ? 'bg-surface-card border-status-negative/35'
    : isAlt
      ? 'bg-surface-elevated/85 border-border-subtle'
      : 'bg-surface-card border-border-subtle';

  const detailFields: Array<{ label: string; value: string; mono?: boolean }> = [
    { label: 'Filing ID', value: r.filing_id, mono: true },
    { label: 'Filing Type', value: r.filing_type },
    { label: 'Original Filing Date', value: event.parsedDate.original, mono: true },
  ];
  if (r.financial_year) {
    detailFields.push({
      label: 'Financial Year',
      value: `FY ${r.financial_year.replace('-', '–')}`,
      mono: true,
    });
  }
  if (r.director_name) detailFields.push({ label: 'Director Name', value: r.director_name });
  if (r.directors && r.directors.length > 0) {
    detailFields.push({ label: 'Founding Directors', value: r.directors.join(', ') });
  }
  if (r.capital_raw) {
    detailFields.push({ label: 'Initial Capital', value: `${r.capital_raw} (₹1.00 Lakh)`, mono: true });
  }
  if (typeof r.shares_allotted === 'number') {
    detailFields.push({
      label: 'Shares Allotted',
      value: r.shares_allotted.toLocaleString('en-IN'),
      mono: true,
    });
  }
  if (typeof r.funds_raised_lakhs === 'number') {
    detailFields.push({
      label: 'Funds Raised',
      value: formatLakhsFull(r.funds_raised_lakhs),
      mono: true,
    });
  }
  if (r.lender) detailFields.push({ label: 'Lender', value: r.lender });
  if (typeof r.loan_amount_crore === 'number') {
    detailFields.push({
      label: 'Loan Amount',
      value: `₹${r.loan_amount_crore.toFixed(2)} Crore`,
      mono: true,
    });
  }
  if (typeof r.revenue_lakhs === 'number') {
    detailFields.push({
      label: 'Normalized Revenue',
      value: formatLakhsFull(r.revenue_lakhs),
      mono: true,
    });
  }
  if (typeof r.profit_lakhs === 'number') {
    detailFields.push({
      label: 'Normalized Net Profit',
      value: formatLakhsFull(r.profit_lakhs),
      mono: true,
    });
  }
  if (r.reported_unit) detailFields.push({ label: 'Source Unit', value: r.reported_unit });
  if (typeof r.shareholders_count === 'number') {
    detailFields.push({
      label: 'Shareholders Recorded',
      value: String(r.shareholders_count),
      mono: true,
    });
  }

  return (
    <li id={`event-${r.filing_id}`} className="relative pl-6 sm:pl-8">
      <span
        className={`absolute -left-[23px] sm:-left-[25px] top-5 w-6 h-6 rounded-full border-2 flex items-center justify-center ${vis.markerClass}`}
        aria-hidden="true"
      >
        <EventCategoryIcon filingType={r.filing_type} />
      </span>

      <article
        className={`timeline-card border rounded-md p-gutter-md sm:p-gutter-lg hover:border-border-highlight transition-colors duration-state-change ${cardBg}`}
        data-uid={event.uid}
      >
        <button
          type="button"
          className="w-full text-left flex flex-col gap-gutter-xs focus:outline-none"
          aria-expanded={isExpanded}
          onClick={() => onToggle(event.uid)}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-mono-sm text-gold-accent tabular-nums">
                {event.parsedDate.formatted}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${vis.badgeClass}`}>
                {vis.badge}
              </span>
              {r.is_revised ? (
                <span className="px-2 py-0.5 rounded-full bg-teal-accent/15 border border-teal-accent/30 text-teal-accent font-label text-label-sm">
                  Revised
                </span>
              ) : null}
              {r.duplicate_warning ? (
                <span className="px-2 py-0.5 rounded-full bg-gold-accent/15 border border-gold-accent/30 text-gold-accent font-label text-label-sm">
                  Duplicate ID Flagged
                </span>
              ) : null}
              {r.anomaly_note ? (
                <span className="px-2 py-0.5 rounded-full bg-status-negative/15 border border-status-negative/30 text-status-negative font-label text-label-sm">
                  -98.6% Movement
                </span>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-mono text-mono-sm text-text-muted tabular-nums">
                {r.filing_id}
              </span>
              <span className="w-6 h-6 rounded bg-surface-secondary border border-border-subtle flex items-center justify-center text-text-secondary">
                <svg
                  className={`w-3.5 h-3.5 transition-transform duration-state-change ${
                    isExpanded ? 'rotate-180' : ''
                  }`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </div>
          </div>

          <h3 className="font-title text-title-md text-text-primary mt-0.5">{vis.title}</h3>
          <p className="font-body text-body-sm text-text-secondary text-pretty">{vis.summary}</p>
        </button>

        {r.chronology_warning ? (
          <div className="mt-gutter-sm bg-status-negative/10 border border-status-negative/30 rounded px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="font-body text-body-sm text-status-negative">
              {r.chronology_warning}
            </span>
            <a
              href="#data-insights"
              onClick={(e) => {
                e.preventDefault();
                onNavigateInsights();
              }}
              className="shrink-0 font-label text-label-sm text-gold-accent hover:text-gold-highlight whitespace-nowrap"
            >
              View Data Insight →
            </a>
          </div>
        ) : null}

        {isExpanded ? (
          <div className="event-details pt-gutter-md mt-gutter-md border-t border-border-subtle">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-gutter-sm">
              <span className="px-2 py-0.5 rounded bg-surface-secondary border border-border-subtle font-label text-label-sm text-gold-accent uppercase tracking-wider">
                Source Record
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onFilingJump(r.filing_id);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-elevated border border-border-subtle hover:border-border-highlight text-gold-accent hover:text-gold-highlight font-label text-label-sm transition-colors duration-state-change"
              >
                View in Filing History →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
              {detailFields.map((f) => (
                <div
                  key={f.label}
                  className="bg-surface-secondary border border-border-subtle rounded px-3 py-2"
                >
                  <p className="font-label text-label-sm text-text-muted uppercase tracking-wider">
                    {f.label}
                  </p>
                  <p
                    className={`${
                      f.mono ? 'font-mono text-mono-sm tabular-nums' : 'font-body text-body-sm'
                    } text-text-primary mt-0.5`}
                  >
                    {f.value}
                  </p>
                </div>
              ))}
            </div>

            {event.supersededRecord ? (
              <div className="mt-gutter-sm grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
                <div className="bg-surface-secondary border border-border-subtle rounded p-gutter-sm">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-mono-sm text-text-muted">
                      ORIGINAL · {event.supersededRecord.filing_id} (
                      {event.supersededRecord.filing_date})
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-surface-elevated border border-border-subtle text-text-muted font-label text-label-sm">
                      Superseded
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-text-secondary tabular-nums">
                    Revenue:{' '}
                    {formatLakhsFull(event.supersededRecord.revenue_lakhs ?? 0)} · Profit:{' '}
                    {formatLakhsFull(event.supersededRecord.profit_lakhs ?? 0)}
                  </p>
                </div>
                <div className="bg-teal-deep/20 border border-teal-accent/40 rounded p-gutter-sm">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-mono-sm text-teal-accent">
                      REVISED · {r.filing_id} ({r.filing_date})
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-teal-accent/15 text-teal-accent font-label text-label-sm">
                      Primary
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-text-primary tabular-nums">
                    Revenue: {formatLakhsFull(r.revenue_lakhs ?? 0)} · Profit:{' '}
                    {formatLakhsFull(r.profit_lakhs ?? 0)}
                  </p>
                </div>
              </div>
            ) : null}

            {event.duplicateRecord ? (
              <div className="mt-gutter-sm bg-brown-dark/60 border border-border-highlight rounded p-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="font-label text-label-sm text-gold-accent">
                    Duplicate Record Preserved in Source Audit
                  </p>
                  <p className="font-body text-body-sm text-text-secondary mt-0.5">
                    Duplicate ID{' '}
                    <span className="font-mono text-mono-sm text-text-primary">
                      {event.duplicateRecord.filing_id}
                    </span>{' '}
                    dated{' '}
                    <span className="font-mono text-mono-sm text-text-primary">
                      {event.duplicateRecord.filing_date}
                    </span>{' '}
                    has identical values and is not shown as a second milestone.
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
            ) : null}
          </div>
        ) : null}
      </article>
    </li>
  );
}
