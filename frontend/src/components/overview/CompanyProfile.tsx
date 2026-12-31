import type { CompanyProfileData } from '../../types/company';

interface CompanyProfileProps {
  company: CompanyProfileData;
}

export function CompanyProfile({ company }: CompanyProfileProps) {
  return (
    <section
      aria-label="Company Identity"
      className="identity-glow bg-surface-card border border-border-highlight rounded-md p-gutter-lg flex flex-col gap-gutter-lg"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="flex items-start sm:items-center gap-gutter-md">
          <div
            className="w-12 h-12 shrink-0 rounded bg-brown-dark border border-border-highlight flex items-center justify-center"
            aria-hidden="true"
          >
            <span className="font-headline text-headline-md text-gold-accent tracking-tight">
              {company.monogram}
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-label text-label-sm text-gold-accent uppercase tracking-widest mb-1">
              {company.classification}
            </p>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-text-primary text-balance">
              {company.name}
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-gutter-sm shrink-0">
          <span className="px-3 py-1 rounded-full bg-brown-dark border border-border-subtle font-mono text-mono-sm text-text-secondary tabular-nums">
            {company.sourceFilingsBadge}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md pt-gutter-md border-t border-border-subtle">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
            CIN
          </span>
          <span className="font-mono text-mono-sm text-text-secondary">{company.cinLabel}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
            Incorporation Date
          </span>
          <span className="font-title text-title-sm text-text-primary tabular-nums">
            {company.incorporationDate}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
            Dataset Coverage
          </span>
          <span className="font-title text-title-sm text-teal-accent">
            {company.datasetCoverage}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
            Latest Financial Year
          </span>
          <span className="font-title text-title-sm text-gold-accent tabular-nums">
            {company.latestFinancialYear}
          </span>
        </div>
      </div>
    </section>
  );
}
