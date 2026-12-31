import type { FilingStatus } from '../../types/filing';

interface FilingFiltersProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  typeFilter: string;
  onTypeChange: (val: string) => void;
  typeOptions: Array<{ value: string; label: string }>;
  fyFilter: string;
  onFyChange: (val: string) => void;
  fyOptions: Array<{ value: string; label: string }>;
  statusFilter: 'all' | FilingStatus;
  onStatusChange: (val: 'all' | FilingStatus) => void;
  sortDir: 'desc' | 'asc';
  onSortChange: (val: 'desc' | 'asc') => void;
  shownCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  onReset: () => void;
}

export function FilingFilters({
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeChange,
  typeOptions,
  fyFilter,
  onFyChange,
  fyOptions,
  statusFilter,
  onStatusChange,
  sortDir,
  onSortChange,
  shownCount,
  totalCount,
  hasActiveFilters,
  onReset,
}: FilingFiltersProps) {
  return (
    <section
      aria-label="Filing Search and Filter Toolbar"
      className="bg-surface-card border border-border-subtle rounded-md p-gutter-md flex flex-col gap-gutter-sm"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-gutter-sm items-center">
        {/* Search Input */}
        <div className="sm:col-span-2 lg:col-span-4 relative">
          <label htmlFor="filing-search" className="sr-only">
            Search filings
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
            id="filing-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by filing ID, filing type or keyword..."
            className="w-full pl-9 pr-3 py-2 rounded bg-surface-elevated border border-border-subtle text-text-primary placeholder:text-text-muted font-body text-body-sm focus:outline-none focus:border-border-highlight focus:ring-1 focus:ring-gold-accent/40 transition-colors duration-state-change"
          />
        </div>

        {/* Filing Type */}
        <div className="lg:col-span-2">
          <label htmlFor="filter-type" className="sr-only">
            Filing Type
          </label>
          <select
            id="filter-type"
            value={typeFilter}
            onChange={(e) => onTypeChange(e.target.value)}
            className="w-full px-3 py-2 rounded bg-surface-elevated border border-border-subtle text-text-primary font-body text-body-sm focus:outline-none focus:border-border-highlight focus:ring-1 focus:ring-gold-accent/40 transition-colors duration-state-change"
          >
            <option value="all">All Filing Types</option>
            {typeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Financial Year */}
        <div className="lg:col-span-2">
          <label htmlFor="filter-fy" className="sr-only">
            Financial Year
          </label>
          <select
            id="filter-fy"
            value={fyFilter}
            onChange={(e) => onFyChange(e.target.value)}
            className="w-full px-3 py-2 rounded bg-surface-elevated border border-border-subtle text-text-primary font-body text-body-sm focus:outline-none focus:border-border-highlight focus:ring-1 focus:ring-gold-accent/40 transition-colors duration-state-change"
          >
            <option value="all">All Financial Years</option>
            {fyOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Filing Status */}
        <div className="lg:col-span-2">
          <label htmlFor="filter-status" className="sr-only">
            Filing Status
          </label>
          <select
            id="filter-status"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value as 'all' | FilingStatus)}
            className="w-full px-3 py-2 rounded bg-surface-elevated border border-border-subtle text-text-primary font-body text-body-sm focus:outline-none focus:border-border-highlight focus:ring-1 focus:ring-gold-accent/40 transition-colors duration-state-change"
          >
            <option value="all">All Statuses</option>
            <option value="Original">Original</option>
            <option value="Revised">Revised</option>
            <option value="Duplicate">Duplicate</option>
            <option value="Flagged">Flagged</option>
          </select>
        </div>

        {/* Sort Control */}
        <div className="lg:col-span-2">
          <label htmlFor="filter-sort" className="sr-only">
            Sort Order
          </label>
          <select
            id="filter-sort"
            value={sortDir}
            onChange={(e) => onSortChange(e.target.value as 'desc' | 'asc')}
            className="w-full px-3 py-2 rounded bg-surface-elevated border border-border-subtle text-gold-accent font-label text-label-md focus:outline-none focus:border-border-highlight focus:ring-1 focus:ring-gold-accent/40 transition-colors duration-state-change"
          >
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border-subtle/60">
        <p className="font-mono text-mono-sm text-text-muted tabular-nums">
          Showing {shownCount} of {totalCount} filings
        </p>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onReset}
            className="font-label text-label-sm text-gold-accent hover:text-gold-highlight underline underline-offset-4 transition-colors duration-state-change"
          >
            Reset Filters
          </button>
        ) : null}
      </div>
    </section>
  );
}
