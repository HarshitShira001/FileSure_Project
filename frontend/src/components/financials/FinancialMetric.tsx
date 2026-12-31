import type { FinancialKpiId, FinancialKpiItem } from '../../types/financial';

interface FinancialMetricProps {
  item: FinancialKpiItem;
}

function FinancialKpiIcon({ id }: { id: FinancialKpiId }) {
  switch (id) {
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
    case 'profit-margin':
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
          <line x1="19" x2="5" y1="5" y2="19" />
          <circle cx="6.5" cy="6.5" r="2.5" />
          <circle cx="17.5" cy="17.5" r="2.5" />
        </svg>
      );
    case 'revenue-growth':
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
          <path d="M12 19V5" />
          <path d="m5 12 7-7 7 7" />
        </svg>
      );
  }
}

export function FinancialMetric({ item }: FinancialMetricProps) {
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
          <FinancialKpiIcon id={item.id} />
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
