import type { ReactNode } from 'react';

interface HeaderProps {
  breadcrumbCurrent?: string;
  titleLead?: string;
  titleAccent?: string;
  titleTrail?: string;
  subtitle?: string;
  companyChip?: string;
  currentPeriodBadge: string;
  onBreadcrumbHome?: () => void;
  rightSlot?: ReactNode;
}

export function Header({
  breadcrumbCurrent = 'Overview',
  titleLead = 'Company',
  titleAccent = 'Overview',
  titleTrail,
  subtitle = "Understand the company's journey, financial position and important developments.",
  companyChip,
  currentPeriodBadge,
  onBreadcrumbHome,
  rightSlot,
}: HeaderProps) {
  return (
    <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
      <div className="flex flex-col gap-gutter-xs">
        <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-xs text-text-muted">
          {onBreadcrumbHome ? (
            <a
              href="#overview"
              onClick={(event) => {
                event.preventDefault();
                onBreadcrumbHome();
              }}
              className="font-label text-label-md hover:text-text-primary transition-colors duration-state-change"
            >
              Companies
            </a>
          ) : (
            <span className="font-label text-label-md">Companies</span>
          )}
          <span aria-hidden="true">/</span>
          <span className="font-label text-label-md text-gold-accent">{breadcrumbCurrent}</span>
        </nav>
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-text-primary text-balance">
          {titleLead} <em className="italic text-gold-accent">{titleAccent}</em>
          {titleTrail ? ` ${titleTrail}` : null}
        </h1>
        <p className="font-body text-body-md text-text-secondary text-pretty max-w-prose">
          {subtitle}
        </p>
      </div>

      {rightSlot ?? (
        <div className="flex flex-wrap items-center gap-gutter-sm self-start sm:self-end shrink-0">
          {companyChip ? (
            <span className="px-3 py-1.5 rounded-full bg-surface-card border border-border-subtle font-label text-label-md text-text-secondary">
              {companyChip}
            </span>
          ) : null}
          <span
            role="status"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-card border border-border-subtle text-text-primary"
          >
            <span className="w-2 h-2 rounded-full bg-teal-accent" aria-hidden="true" />
            <span className="font-label text-label-md">{currentPeriodBadge}</span>
          </span>
        </div>
      )}
    </header>
  );
}
