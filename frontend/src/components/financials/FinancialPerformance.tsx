import type {
  FinancialPerformancePayload,
  GrowthAnalysisRow,
  HistoricalRecordRow,
  ProfitabilityStatusSlot,
} from '../../types/financial';
import { Header } from '../layout/Header';
import { FinancialMetric } from './FinancialMetric';
import { RevenueChart } from './RevenueChart';
import { ProfitChart } from './ProfitChart';

interface FinancialPerformanceProps {
  data: FinancialPerformancePayload;
  onNavigateOverview: () => void;
  onNavigateInsights: () => void;
}

function getGrowthLabelClass(row: GrowthAnalysisRow): string {
  if (row.wrapLabel) {
    if (row.tone === 'positive') return 'font-body text-body-sm text-teal-accent text-right';
    if (row.tone === 'negative') return 'font-body text-body-sm text-status-negative text-right';
    return 'font-body text-body-sm text-text-muted text-right';
  }
  if (row.tone === 'positive') return 'font-label text-label-md text-teal-accent tabular-nums';
  if (row.tone === 'negative') return 'font-label text-label-md text-status-negative tabular-nums';
  return 'font-label text-label-md text-text-muted';
}

function getStatusTileClass(status: ProfitabilityStatusSlot['status']): string {
  switch (status) {
    case 'loss':
      return 'py-1.5 rounded-sm bg-status-negative/15 border border-status-negative/30 text-status-negative';
    case 'profitable':
      return 'py-1.5 rounded-sm bg-teal-accent/15 border border-teal-accent/30 text-teal-accent';
    default:
      return 'py-1.5 rounded-sm bg-surface-elevated border border-border-subtle text-text-muted';
  }
}

function getTableValueColor(tone: HistoricalRecordRow['profitTone']): string {
  switch (tone) {
    case 'teal':
      return 'text-teal-accent';
    case 'negative':
      return 'text-status-negative';
    default:
      return 'text-text-muted';
  }
}

function getTableStatusBadgeClass(status: HistoricalRecordRow['statusLabel']): string {
  switch (status) {
    case 'Profitable':
      return 'px-2 py-0.5 rounded-full bg-teal-accent/15 text-teal-accent font-label text-label-sm';
    case 'Loss':
      return 'px-2 py-0.5 rounded-full bg-status-negative/15 text-status-negative font-label text-label-sm';
    case 'Break-even':
      return 'px-2 py-0.5 rounded-full bg-gold-accent/15 text-gold-accent font-label text-label-sm';
    default:
      return 'px-2 py-0.5 rounded-full bg-surface-elevated border border-border-subtle text-text-muted font-label text-label-sm';
  }
}

export function FinancialPerformance({
  data,
  onNavigateOverview,
  onNavigateInsights,
}: FinancialPerformanceProps) {
  return (
    <>
      <Header
        breadcrumbCurrent="Financial Performance"
        titleLead="Financial"
        titleAccent="Performance"
        subtitle="Explore the company's financial journey through revenue, profitability and year-over-year performance."
        companyChip={data.companyChip}
        currentPeriodBadge={data.currentPeriodBadge}
        onBreadcrumbHome={onNavigateOverview}
      />

      {/* Compact Company Identification Strip */}
      <section
        aria-label="Company Identification"
        className="bg-surface-elevated border border-border-subtle rounded-md px-gutter-lg py-gutter-md flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
      >
        <div className="flex items-center gap-gutter-sm">
          <span
            className="w-8 h-8 shrink-0 rounded bg-brown-dark border border-border-highlight flex items-center justify-center font-headline text-title-md text-gold-accent"
            aria-hidden="true"
          >
            {data.companyStrip.monogram}
          </span>
          <h2 className="font-headline text-headline-md text-text-primary">
            {data.companyStrip.name}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-x-gutter-lg gap-y-gutter-xs text-body-sm">
          <div className="flex items-center gap-1.5">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              CIN
            </span>
            <span className="font-mono text-mono-sm text-text-secondary">
              {data.companyStrip.cin}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              Latest FY
            </span>
            <span className="font-label text-label-md text-gold-accent tabular-nums">
              {data.companyStrip.latestFy}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              Records
            </span>
            <span className="font-label text-label-md text-text-primary tabular-nums">
              {data.companyStrip.recordsLabel}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              Unit
            </span>
            <span className="font-label text-label-md text-teal-accent">
              {data.companyStrip.unitLabel}
            </span>
          </div>
        </div>
      </section>

      {/* 4 Financial KPI Cards */}
      <section
        aria-label="Financial KPIs"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        {data.kpis.map((item) => (
          <FinancialMetric key={item.id} item={item} />
        ))}
      </section>

      {/* Revenue and Profit Analysis */}
      <section
        aria-labelledby="perf-overview-heading"
        className="bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-lg"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="perf-overview-heading"
                className="font-headline text-headline-md text-text-primary"
              >
                Financial Performance Overview
              </h2>
              <p className="font-body text-body-sm text-text-muted">
                A year-by-year comparison of reported revenue and profitability.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md">
            <span className="inline-flex items-center gap-1.5 font-label text-label-md text-text-secondary">
              <span className="w-2.5 h-2.5 rounded-sm bg-gold-accent" aria-hidden="true" />
              Revenue (₹L)
            </span>
            <span className="inline-flex items-center gap-1.5 font-label text-label-md text-text-secondary">
              <span className="w-2.5 h-2.5 rounded-sm bg-teal-accent" aria-hidden="true" />
              Profit (₹L)
            </span>
            <span className="inline-flex items-center gap-1.5 font-label text-label-md text-text-secondary">
              <span className="w-2.5 h-2.5 rounded-sm bg-status-negative" aria-hidden="true" />
              Loss (₹L)
            </span>
          </div>
        </div>

        <RevenueChart series={data.series} />
      </section>

      {/* Year-over-Year Growth Analysis */}
      <section aria-labelledby="growth-analysis-heading" className="flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
          <h2
            id="growth-analysis-heading"
            className="font-headline text-headline-md text-text-primary"
          >
            Growth &amp; Performance Analysis
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
          {/* Card 01: Revenue Growth */}
          <article className="h-full bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-border-subtle">
              <div>
                <h3 className="font-title text-title-md text-text-primary">Revenue Growth</h3>
                <p className="font-body text-body-sm text-text-muted">
                  Consecutive financial-year comparisons only
                </p>
              </div>
              <span className="font-label text-label-sm text-gold-accent uppercase tracking-wider">
                YoY %
              </span>
            </header>

            <div className="flex flex-col gap-gutter-xs">
              {data.revenueGrowthRows.map((row, idx) => {
                const isLast = idx === data.revenueGrowthRows.length - 1;
                const fyColor = row.highlighted || isLast
                  ? 'text-text-primary'
                  : row.tone === 'muted'
                    ? 'text-text-muted'
                    : 'text-text-secondary';

                return (
                  <div
                    key={row.fy}
                    className={
                      row.highlighted
                        ? 'flex items-center justify-between py-1.5 px-2 -mx-2 rounded bg-status-negative/10 border border-status-negative/25'
                        : `flex items-center justify-between py-1.5 ${
                            isLast ? '' : 'border-b border-border-subtle/60'
                          }`
                    }
                  >
                    <span className={`font-mono text-mono-sm tabular-nums ${fyColor}`}>
                      {row.fy}
                    </span>
                    <span className={getGrowthLabelClass(row)}>{row.label}</span>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Card 02: Profit Growth */}
          <article className="h-full bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-border-subtle">
              <div>
                <h3 className="font-title text-title-md text-text-primary">Profit Growth</h3>
                <p className="font-body text-body-sm text-text-muted">
                  Profitability transitions and consecutive changes
                </p>
              </div>
              <span className="font-label text-label-sm text-teal-accent uppercase tracking-wider">
                Net Profit
              </span>
            </header>

            <div className="flex flex-col gap-gutter-xs">
              {data.profitGrowthRows.map((row, idx) => {
                const isLast = idx === data.profitGrowthRows.length - 1;
                const fyColor = isLast
                  ? 'text-text-primary'
                  : row.tone === 'muted'
                    ? 'text-text-muted'
                    : 'text-text-secondary';

                return (
                  <div
                    key={row.fy}
                    className={`flex items-center justify-between gap-2 py-1.5 ${
                      isLast ? '' : 'border-b border-border-subtle/60'
                    }`}
                  >
                    <span className={`font-mono text-mono-sm tabular-nums shrink-0 ${fyColor}`}>
                      {row.fy}
                    </span>
                    <span className={getGrowthLabelClass(row)}>{row.label}</span>
                  </div>
                );
              })}
            </div>
          </article>
        </div>
      </section>

      {/* Profitability Analysis: Understanding Profitability */}
      <section aria-labelledby="profitability-heading" className="flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
          <h2
            id="profitability-heading"
            className="font-headline text-headline-md text-text-primary"
          >
            Understanding Profitability
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* A. Profit Margin Trend (6 cols) */}
          <article className="lg:col-span-6 bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div>
              <h3 className="font-title text-title-md text-text-primary">Profit Margin Trend</h3>
              <p className="font-body text-body-sm text-text-muted mt-0.5">
                Profit Margin = (Profit / Revenue) × 100
              </p>
            </div>
            <ProfitChart series={data.series} />
          </article>

          {/* B. Profit and Loss Status (3 cols) */}
          <article className="lg:col-span-3 bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div>
              <h3 className="font-title text-title-md text-text-primary">
                Profit &amp; Loss Status
              </h3>
              <p className="font-body text-body-sm text-text-muted mt-0.5">
                {data.statusSlotsSubtitle}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-3 gap-1.5 font-mono text-mono-sm tabular-nums text-center">
                {data.statusSlots.map((slot) => (
                  <span key={slot.shortLabel} className={getStatusTileClass(slot.status)}>
                    {slot.shortLabel}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-subtle font-label text-label-sm">
                <span className="text-teal-accent">{data.statusSummary.profitable}</span>
                <span className="text-status-negative">{data.statusSummary.loss}</span>
                <span className="text-text-muted">{data.statusSummary.missing}</span>
              </div>
            </div>
          </article>

          {/* C. Best Performing Year (3 cols) */}
          <article className="lg:col-span-3 bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div>
              <h3 className="font-title text-title-md text-text-primary">Best Performing Year</h3>
              <p className="font-body text-body-sm text-text-muted mt-0.5">Peak reported figures</p>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              <div className="bg-surface-elevated border border-border-subtle rounded p-gutter-sm">
                <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
                  Highest Revenue
                </span>
                <p className="font-title text-title-md text-gold-accent tabular-nums mt-0.5">
                  {data.bestYear.highestRevenue}
                </p>
                <span className="font-mono text-mono-sm text-text-secondary tabular-nums">
                  {data.bestYear.highestRevenueFy}
                </span>
              </div>
              <div className="bg-surface-elevated border border-border-subtle rounded p-gutter-sm">
                <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
                  Highest Profit
                </span>
                <p className="font-title text-title-md text-teal-accent tabular-nums mt-0.5">
                  {data.bestYear.highestProfit}
                </p>
                <span className="font-mono text-mono-sm text-text-secondary tabular-nums">
                  {data.bestYear.highestProfitFy}
                </span>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Important Financial Observation */}
      {data.observation ? (
        <section
          aria-labelledby="observation-heading"
          className="observation-glow bg-brown-dark border border-border-highlight rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="w-8 h-8 rounded bg-surface-card border border-border-highlight flex items-center justify-center text-gold-accent shrink-0"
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
                  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                  <path d="M12 9v4" />
                  <path d="M12 17h.01" />
                </svg>
              </span>
              <div>
                <span className="font-label text-label-sm text-gold-accent uppercase tracking-widest">
                  {data.observation.eyebrow}
                </span>
                <h2
                  id="observation-heading"
                  className="font-headline text-headline-md text-gold-highlight"
                >
                  {data.observation.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onNavigateInsights}
              className="shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-card border border-border-highlight text-gold-accent hover:text-gold-highlight transition-colors duration-state-change"
            >
              <span className="font-label text-label-md whitespace-nowrap">
                Explore Data Insights →
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md bg-surface-card/70 border border-border-subtle rounded p-gutter-md">
            <div>
              <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
                {data.observation.currentLabel}
              </span>
              <p className="font-title text-title-md text-text-primary tabular-nums mt-0.5">
                {data.observation.currentRevenue}
              </p>
            </div>
            <div>
              <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
                {data.observation.previousLabel}
              </span>
              <p className="font-title text-title-md text-text-secondary tabular-nums mt-0.5">
                {data.observation.previousRevenue}
              </p>
            </div>
            <div>
              <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
                Reported Change
              </span>
              <p className="font-title text-title-md text-status-negative tabular-nums mt-0.5">
                {data.observation.reportedChange}
              </p>
            </div>
          </div>

          <p className="font-body text-body-md text-text-primary text-pretty max-w-prose">
            {data.observation.body}
          </p>
        </section>
      ) : null}

      {/* Historical Financial Records Table */}
      <section
        aria-labelledby="records-table-heading"
        className="bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex items-center gap-gutter-sm">
          <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
          <div>
            <h2
              id="records-table-heading"
              className="font-headline text-headline-md text-text-primary"
            >
              Historical Financial Records
            </h2>
            <p className="font-body text-body-sm text-text-muted">{data.tableSubtitle}</p>
          </div>
        </div>

        <div className="overflow-x-auto border border-border-subtle rounded">
          <table className="w-full min-w-[720px] text-left border-collapse">
            <thead>
              <tr className="bg-surface-elevated border-b border-border-subtle">
                <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
                  Financial Year
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider text-right">
                  Revenue
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider text-right">
                  Profit
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider text-right">
                  Profit Margin
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider text-right">
                  Revenue Growth
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
                  Financial Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle font-body text-body-sm tabular-nums">
              {data.historicalRecords.map((row) => (
                <tr
                  key={row.fy}
                  className={
                    row.isMissingRow
                      ? 'bg-surface-secondary/60 hover:bg-surface-elevated/70 transition-colors duration-state-change'
                      : 'hover:bg-surface-elevated/70 transition-colors duration-state-change'
                  }
                >
                  <td
                    className={`px-gutter-md py-3 font-mono text-mono-sm ${
                      row.isLatestRow
                        ? 'text-gold-accent'
                        : row.isMissingRow
                          ? 'text-text-muted'
                          : 'text-text-primary'
                    }`}
                  >
                    {row.fy}
                    {row.badge ? (
                      <span
                        className={
                          row.badge.tone === 'teal'
                            ? 'ml-1.5 px-1.5 py-0.5 rounded bg-teal-accent/15 text-teal-accent font-label text-label-sm'
                            : 'ml-1.5 px-1.5 py-0.5 rounded bg-gold-accent/15 text-gold-accent font-label text-label-sm'
                        }
                      >
                        {row.badge.label}
                      </span>
                    ) : null}
                  </td>
                  <td
                    className={`px-gutter-md py-3 text-right ${
                      row.isLatestRow
                        ? 'text-gold-accent font-medium'
                        : row.highlightRevenueGold
                          ? 'text-gold-accent'
                          : row.isMissingRow
                            ? 'text-text-muted'
                            : 'text-text-primary'
                    }`}
                  >
                    {row.revenueText}
                  </td>
                  <td
                    className={`px-gutter-md py-3 text-right ${getTableValueColor(row.profitTone)} ${
                      row.isLatestRow ? 'font-medium' : ''
                    }`}
                  >
                    {row.profitText}
                  </td>
                  <td
                    className={`px-gutter-md py-3 text-right ${getTableValueColor(row.marginTone)}`}
                  >
                    {row.marginText}
                  </td>
                  <td
                    className={`px-gutter-md py-3 text-right ${getTableValueColor(row.growthTone)}`}
                  >
                    {row.growthText}
                  </td>
                  <td className="px-gutter-md py-3">
                    <span className={getTableStatusBadgeClass(row.statusLabel)}>
                      {row.statusLabel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Financial Methodology Note */}
      <section
        aria-labelledby="methodology-heading"
        className="bg-surface-secondary border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs">
          <h2 id="methodology-heading" className="font-headline text-headline-md text-text-primary">
            How We Calculate Financial Performance
          </h2>
          <span className="font-mono text-mono-sm text-text-muted">
            {data.methodology.sourceNote}
          </span>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm font-body text-body-sm text-text-secondary">
          {data.methodology.bullets.map((bullet) => (
            <li key={bullet.text} className="flex items-start gap-2">
              <span
                className={`w-1.5 h-1.5 rounded-full mt-2 shrink-0 ${
                  bullet.dotTone === 'gold' ? 'bg-gold-accent' : 'bg-teal-accent'
                }`}
                aria-hidden="true"
              />
              <span>{bullet.text}</span>
            </li>
          ))}
        </ul>

        <p className="font-body text-body-sm text-text-muted pt-gutter-sm border-t border-border-subtle">
          {data.methodology.disclaimer}
        </p>
      </section>
    </>
  );
}
