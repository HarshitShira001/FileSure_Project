import type { TimelineHighlightItem } from '../../types/timeline';

interface KeyDevelopmentsProps {
  items: TimelineHighlightItem[];
  onViewAll: () => void;
}

export function KeyDevelopments({ items, onViewAll }: KeyDevelopmentsProps) {
  return (
    <section
      aria-labelledby="key-developments-heading"
      className="h-full bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-lg"
    >
      <div>
        <div className="flex items-center justify-between gap-gutter-sm mb-gutter-lg">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
            <h2
              id="key-developments-heading"
              className="font-headline text-headline-md text-text-primary"
            >
              Key Developments
            </h2>
          </div>
          <button
            type="button"
            onClick={onViewAll}
            className="shrink-0 inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-surface-elevated border border-border-subtle text-gold-accent hover:border-border-highlight hover:text-gold-highlight transition-colors duration-state-change ease-state-change"
          >
            <span className="font-label text-label-md whitespace-nowrap">View All</span>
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

        {/* Vertical Timeline */}
        <ol className="relative border-l border-border-highlight ml-2 flex flex-col gap-gutter-md">
          {items.map((item) => (
            <li key={item.id} className="pl-gutter-md relative">
              <span
                className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-gold-accent ring-4 ring-surface-card"
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-gold-accent tabular-nums">
                  {item.date}
                </span>
                <span className="font-label text-label-sm text-teal-accent">
                  {item.categoryTag}
                </span>
              </div>
              <h3 className="font-title text-title-sm text-text-primary mt-0.5">{item.title}</h3>
              <p
                className={`font-body text-body-sm text-text-secondary mt-0.5 ${
                  item.balanceDescription ? 'text-balance' : ''
                }`}
              >
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
