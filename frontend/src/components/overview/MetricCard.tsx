import type { OverviewKpiItem } from '../../types/company';

interface MetricCardProps {
  item: OverviewKpiItem;
}

function KpiIcon({ id }: { id: OverviewKpiItem['id'] }) {
  switch (id) {
    case 'total-filings':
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
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      );
    case 'latest-revenue':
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
          <path d="M6 3h12" />
          <path d="M6 8h12" />
          <path d="m6 13 8.5 8" />
          <path d="M6 13h3" />
          <path d="M9 13c6.667 0 6.667-10 0-10" />
        </svg>
      );
    case 'latest-profit':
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
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
      );
    case 'financial-years':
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
          <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
          <line x1="16" x2="16" y1="2" y2="6" />
          <line x1="8" x2="8" y1="2" y2="6" />
          <line x1="3" x2="21" y1="10" y2="10" />
        </svg>
      );
  }
}

export function MetricCard({ item }: MetricCardProps) {
  const isGold = item.tone === 'gold';

  return (
    <article
      className={`h-full bg-surface-card border border-border-subtle ${
        isGold ? 'hover:border-border-highlight' : 'hover:border-teal-accent/40'
      } rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md transition-colors duration-state-change ease-state-change`}
    >
      <header className="flex items-center justify-between gap-gutter-sm">
        <h3 className="font-label text-label-md text-text-secondary uppercase tracking-wider">
          {item.title}
        </h3>
        <span
          className={`w-8 h-8 rounded border flex items-center justify-center ${
            isGold
              ? 'bg-brown-dark border-border-highlight text-gold-accent'
              : 'bg-teal-deep/40 border-teal-accent/30 text-teal-accent'
          }`}
          aria-hidden="true"
        >
          <KpiIcon id={item.id} />
        </span>
      </header>
      <div>
        <p
          className={`font-title text-title-lg tabular-nums ${
            isGold ? 'text-gold-accent' : 'text-teal-accent'
          } ${item.nowrapValue ? 'whitespace-nowrap' : ''}`}
        >
          {item.value}
        </p>
        <p
          className={`font-body text-body-sm text-text-muted mt-1 ${
            item.balanceSubtitle ? 'text-balance' : ''
          }`}
        >
          {item.subtitle}
        </p>
      </div>
    </article>
  );
}
