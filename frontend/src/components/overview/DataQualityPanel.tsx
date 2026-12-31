import type { DataQualityHighlightItem, SeverityLevel } from '../../types/anomaly';

interface DataQualityPanelProps {
  items: DataQualityHighlightItem[];
  onViewDetails: () => void;
}

function getSeverityDotClass(severity: SeverityLevel): string {
  switch (severity) {
    case 'high':
      return 'w-2 h-2 rounded-full bg-status-negative shrink-0';
    case 'warning':
      return 'w-2 h-2 rounded-full bg-status-warning shrink-0';
    case 'info':
      return 'w-2 h-2 rounded-full bg-teal-accent shrink-0';
  }
}

function getSeverityBadgeClass(severity: SeverityLevel): string {
  switch (severity) {
    case 'high':
      return 'px-2 py-0.5 rounded-full bg-status-negative/15 border border-status-negative/30 text-status-negative font-label text-label-sm shrink-0';
    case 'warning':
      return 'px-2 py-0.5 rounded-full bg-gold-accent/15 border border-gold-accent/30 text-gold-accent font-label text-label-sm shrink-0';
    case 'info':
      return 'px-2 py-0.5 rounded-full bg-teal-accent/15 border border-teal-accent/30 text-teal-accent font-label text-label-sm shrink-0';
  }
}

export function DataQualityPanel({ items, onViewDetails }: DataQualityPanelProps) {
  return (
    <section
      aria-labelledby="data-quality-heading"
      className="h-full bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-lg"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-lg">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
            <h2
              id="data-quality-heading"
              className="font-headline text-headline-md text-text-primary"
            >
              Data Quality &amp; Attention
            </h2>
            <span
              role="status"
              className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-brown-dark border border-border-highlight text-gold-accent tabular-nums shrink-0"
            >
              <span className="font-label text-label-sm">{items.length}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onViewDetails}
            className="shrink-0 inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-surface-elevated border border-border-subtle text-gold-accent hover:border-border-highlight hover:text-gold-highlight transition-colors duration-state-change ease-state-change"
          >
            <span className="font-label text-label-md whitespace-nowrap">View Details</span>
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
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Detected Findings */}
        <div className="flex flex-col gap-gutter-sm">
          {items.map((issue) => (
            <article
              key={issue.id}
              className="bg-surface-elevated border border-border-subtle rounded p-gutter-md flex flex-col gap-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={getSeverityDotClass(issue.severity)} aria-hidden="true" />
                  <h3 className="font-title text-title-sm text-text-primary">{issue.title}</h3>
                </div>
                <span className={getSeverityBadgeClass(issue.severity)}>
                  {issue.severityLabel}
                </span>
              </div>
              <p className="font-body text-body-sm text-text-secondary">{issue.description}</p>
              <div className="flex items-center justify-between pt-1">
                <span className="font-mono text-mono-sm text-text-muted tabular-nums">
                  {issue.reference}
                </span>
                <button
                  type="button"
                  onClick={onViewDetails}
                  className="font-label text-label-md text-gold-accent hover:text-gold-highlight transition-colors duration-state-change"
                >
                  View Details
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
