import type { FilingStatus, ProcessedFilingItem } from '../../types/filing';

export function getFilingStatusBadgeClass(status: FilingStatus): string {
  if (status === 'Revised') {
    return 'bg-brown-dark border border-border-highlight text-gold-accent';
  }
  if (status === 'Duplicate') {
    return 'bg-status-negative/15 border border-status-negative/30 text-status-negative';
  }
  if (status === 'Flagged') {
    return 'bg-gold-accent/15 border border-gold-accent/30 text-gold-accent';
  }
  return 'bg-surface-elevated border border-border-subtle text-text-secondary';
}

function FilingTypeIcon({ filingType, colorClass }: { filingType: string; colorClass: string }) {
  const cls = `w-4 h-4 shrink-0 ${colorClass}`;
  switch (filingType) {
    case 'Incorporation':
      return (
        <svg
          className={cls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
          <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
        </svg>
      );
    case 'Accounts':
      return (
        <svg
          className={cls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M8 18v-2" />
          <path d="M12 18v-4" />
          <path d="M16 18v-6" />
        </svg>
      );
    case 'Annual return':
      return (
        <svg
          className={cls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect width="8" height="4" x="8" y="2" rx="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        </svg>
      );
    case 'Share allotment':
      return (
        <svg
          className={cls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="8" cy="8" r="6" />
          <path d="M18.09 10.37A6 6 0 1 1 10.34 18" />
        </svg>
      );
    case 'Loan registered':
      return (
        <svg
          className={cls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="3" x2="21" y1="22" y2="22" />
          <polygon points="12 2 20 7 4 7" />
        </svg>
      );
    case 'Loan repaid':
      return (
        <svg
          className={cls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v8" />
          <path d="m8 12 4 4 4-4" />
        </svg>
      );
    case 'Director joined':
      return (
        <svg
          className={cls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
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
          className={cls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <line x1="22" x2="16" y1="11" y2="11" />
        </svg>
      );
    default:
      return (
        <svg
          className={cls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
  }
}

interface FilingTableProps {
  filings: ProcessedFilingItem[];
  totalCount: number;
  searchQuery: string;
  onSelectFiling: (item: ProcessedFilingItem) => void;
  onResetFilters: () => void;
}

export function FilingTable({
  filings,
  totalCount,
  searchQuery,
  onSelectFiling,
  onResetFilters,
}: FilingTableProps) {
  if (totalCount === 0) {
    return (
      <div className="bg-surface-elevated border border-border-subtle rounded p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
        <h3 className="font-title text-title-md text-text-primary">
          No company filing records are currently available.
        </h3>
        <p className="font-body text-body-sm text-text-secondary max-w-md">
          The filing dataset is empty.
        </p>
      </div>
    );
  }

  if (filings.length === 0) {
    return (
      <div className="bg-surface-elevated border border-border-subtle rounded p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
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
          {searchQuery.trim()
            ? 'No filings match your search.'
            : 'No filing records found for the selected filters.'}
        </h3>
        <p className="font-body text-body-sm text-text-secondary max-w-md">
          Try adjusting your search keywords or clearing active filters to inspect all {totalCount}{' '}
          source records.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-1 px-4 py-2 rounded bg-brown-dark border border-border-highlight text-gold-accent hover:text-gold-highlight font-label text-label-md transition-colors duration-state-change"
        >
          Reset Filters
        </button>
      </div>
    );
  }

  return (
    <div id="table-container" className="overflow-x-auto border border-border-subtle rounded">
      <table className="w-full min-w-[920px] text-left border-collapse">
        <thead>
          <tr className="bg-surface-elevated border-b border-border-subtle">
            <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
              Filing ID
            </th>
            <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
              Filing Type
            </th>
            <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
              Filing Date
            </th>
            <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
              Financial Year
            </th>
            <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
              Filing Details
            </th>
            <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
              Status
            </th>
            <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider text-right">
              Action
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle font-body text-body-sm tabular-nums">
          {filings.map((item) => {
            const r = item.raw;
            const fyDisplay = r.financial_year
              ? `FY ${r.financial_year.replace('-', '–')}`
              : 'Not Applicable';

            return (
              <tr
                key={item.uid}
                className="hover:bg-surface-elevated/80 transition-colors duration-state-change group"
              >
                <td className="px-gutter-md py-3 font-mono text-mono-sm text-text-primary whitespace-nowrap">
                  {r.filing_id}
                  {r.is_duplicate_record ? (
                    <span className="ml-1 text-status-negative font-label text-label-sm">
                      (Dup)
                    </span>
                  ) : null}
                </td>
                <td className="px-gutter-md py-3 whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <FilingTypeIcon
                      filingType={r.filing_type}
                      colorClass={item.typeInfo.colorClass}
                    />
                    <span className="text-text-primary font-medium">{item.typeInfo.label}</span>
                  </div>
                </td>
                <td
                  className={`px-gutter-md py-3 whitespace-nowrap font-mono text-mono-sm ${
                    item.parsedDate.valid ? 'text-text-secondary' : 'text-status-negative'
                  }`}
                >
                  {item.parsedDate.formatted}
                </td>
                <td
                  className={`px-gutter-md py-3 whitespace-nowrap ${
                    r.financial_year
                      ? 'font-mono text-mono-sm text-text-secondary'
                      : 'text-text-muted'
                  }`}
                >
                  {fyDisplay}
                </td>
                <td className="px-gutter-md py-3 text-text-secondary max-w-md">
                  <p className="text-pretty">{item.summary}</p>
                </td>
                <td className="px-gutter-md py-3 whitespace-nowrap">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${getFilingStatusBadgeClass(
                      item.status,
                    )}`}
                  >
                    {item.status}
                  </span>
                </td>
                <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onSelectFiling(item)}
                    className="px-2.5 py-1 rounded bg-surface-elevated border border-border-subtle group-hover:border-border-highlight text-gold-accent hover:text-gold-highlight font-label text-label-sm transition-colors duration-state-change"
                  >
                    View Details
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
