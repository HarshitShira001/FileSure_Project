import { useRef, useState } from 'react';
import type {
  AffectedRecordRow,
  DataInsightsPayload,
  InsightFilterValue,
  InsightSummaryCard,
  MonitorRevenueBar,
} from '../../types/anomaly';
import { Header } from '../layout/Header';
import { AnomalyCard } from './AnomalyCard';

interface DataInsightsProps {
  data: DataInsightsPayload;
  onNavigateOverview: () => void;
  onNavigateFinancials: () => void;
  onNavigateTimeline: () => void;
  onNavigateFilings: () => void;
}

const FILTER_OPTIONS: Array<{ value: InsightFilterValue; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'info', label: 'Info' },
];

function SummaryCardIcon({ id }: { id: InsightSummaryCard['id'] }) {
  switch (id) {
    case 'total-issues':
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
          <circle cx="12" cy="12" r="10" />
          <line x1="12" x2="12" y1="8" y2="12" />
          <line x1="12" x2="12.01" y1="16" y2="16" />
        </svg>
      );
    case 'high-severity':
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
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </svg>
      );
    case 'medium-severity':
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
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" x2="12" y1="9" y2="13" />
          <line x1="12" x2="12.01" y1="17" y2="17" />
        </svg>
      );
    case 'informational':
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
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
      );
  }
}

function RevenueMonitorChart({ bars }: { bars: MonitorRevenueBar[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState<{ bar: MonitorRevenueBar; left: number } | null>(null);

  const width = 460;
  const height = 200;
  const padL = 54;
  const padR = 16;
  const padT = 24;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxV = 1200;
  const colW = plotW / bars.length;
  const bw = 44;

  const showTooltip = (bar: MonitorRevenueBar, cx: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    const w = rect?.width ?? width;
    const left = Math.min(Math.max(8, (cx / width) * w - 70), Math.max(8, w - 170));
    setHovered({ bar, left });
  };

  return (
    <div id="monitor-chart-container" ref={containerRef} className="relative w-full h-[210px]">
      <svg
        id="monitor-chart"
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full overflow-visible"
        role="img"
        aria-label="Revenue comparison FY 2022-23, FY 2023-24, FY 2024-25"
      >
        {[1200, 600, 0].map((tick) => {
          const y = padT + ((maxV - tick) / maxV) * plotH;
          return (
            <g key={tick}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke={tick === 0 ? 'rgba(220, 190, 110, 0.35)' : 'rgba(220, 190, 110, 0.10)'}
                strokeDasharray={tick === 0 ? undefined : '3,3'}
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fill="#858477"
                fontSize="10.5"
                fontFamily="Spline Sans Mono, monospace"
              >
                {tick === 0 ? '₹0' : `₹${tick}L`}
              </text>
            </g>
          );
        })}

        {bars.map((d, i) => {
          const cx = padL + i * colW + colW / 2;
          const barH = Math.max(4, (d.val / maxV) * plotH);
          const barY = padT + plotH - barH;
          return (
            <g key={d.fy}>
              <rect
                x={cx - bw / 2}
                y={barY}
                width={bw}
                height={barH}
                fill={d.warn ? '#F87171' : '#E7B83F'}
                rx={4}
              />
              <text
                x={cx}
                y={barY - 7}
                textAnchor="middle"
                fill={d.warn ? '#F87171' : '#F5F3EC'}
                fontSize="10.5"
                fontFamily="Spline Sans Mono, monospace"
              >
                {d.label}
              </text>
              <text
                x={cx}
                y={height - 8}
                textAnchor="middle"
                fill={d.warn ? '#F87171' : '#B4B0A4'}
                fontSize="11"
                fontFamily="Inter, sans-serif"
              >
                {d.fy}
              </text>
              <rect
                x={padL + i * colW}
                y={padT}
                width={colW}
                height={plotH}
                fill="transparent"
                className="cursor-pointer outline-none"
                tabIndex={0}
                aria-label={`${d.fy}: ${d.label}`}
                onMouseEnter={() => showTooltip(d, cx)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => showTooltip(d, cx)}
                onBlur={() => setHovered(null)}
              />
            </g>
          );
        })}
      </svg>

      {hovered ? (
        <div
          id="monitor-tooltip"
          role="tooltip"
          style={{ left: `${hovered.left}px`, top: '6px' }}
          className="pointer-events-none absolute z-20 bg-surface-elevated border border-border-highlight rounded p-gutter-xs shadow-lg font-mono text-mono-sm text-text-primary"
        >
          {hovered.bar.fy}: {hovered.bar.label}
        </div>
      ) : null}
    </div>
  );
}

function getAffectedStatusClass(tone: AffectedRecordRow['statusTone']): string {
  switch (tone) {
    case 'teal':
      return 'px-2 py-0.5 rounded-full bg-teal-accent/15 text-teal-accent font-label text-label-sm';
    case 'positive':
      return 'px-2 py-0.5 rounded-full bg-status-positive/15 text-status-positive font-label text-label-sm';
    case 'negative':
      return 'px-2 py-0.5 rounded-full bg-status-negative/15 text-status-negative font-label text-label-sm';
    case 'gold':
      return 'px-2 py-0.5 rounded-full bg-gold-accent/15 text-gold-accent font-label text-label-sm';
    default:
      return 'px-2 py-0.5 rounded-full bg-surface-elevated border border-border-subtle text-text-muted font-label text-label-sm';
  }
}

export function DataInsights({
  data,
  onNavigateOverview,
  onNavigateFinancials,
  onNavigateTimeline,
  onNavigateFilings,
}: DataInsightsProps) {
  const [activeFilter, setActiveFilter] = useState<InsightFilterValue>('all');

  const visibleAnomalies =
    activeFilter === 'all'
      ? data.anomalies
      : data.anomalies.filter((item) => item.severity === activeFilter);

  return (
    <>
      <Header
        breadcrumbCurrent="Data Insights"
        titleLead="Data"
        titleAccent="Insights"
        titleTrail="& Anomalies"
        subtitle="Discover unusual financial movements, filing inconsistencies and data-quality issues hidden within company records."
        currentPeriodBadge=""
        onBreadcrumbHome={onNavigateOverview}
        rightSlot={
          <div className="flex flex-col items-start sm:items-end gap-1 self-start sm:self-end shrink-0 bg-surface-card border border-border-subtle rounded-md px-gutter-md py-gutter-sm">
            <span className="font-title text-title-sm text-text-primary">{data.companyName}</span>
            <span className="font-mono text-mono-sm text-text-muted tabular-nums">
              {data.headerMeta}
            </span>
          </div>
        }
      />

      {/* 4 Data Quality Summary Cards */}
      <section
        aria-label="Company Data Quality Summary"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        {data.summaryCards.map((card) => {
          const hoverClass =
            card.tone === 'negative'
              ? 'hover:border-status-negative/40'
              : card.tone === 'teal'
                ? 'hover:border-teal-accent/40'
                : 'hover:border-border-highlight';
          const iconBoxClass =
            card.tone === 'negative'
              ? 'bg-status-negative/15 border-status-negative/30 text-status-negative'
              : card.tone === 'teal'
                ? 'bg-teal-deep/40 border-teal-accent/30 text-teal-accent'
                : 'bg-brown-dark border-border-highlight text-gold-accent';
          const valueColorClass =
            card.tone === 'negative'
              ? 'text-status-negative'
              : card.tone === 'teal'
                ? 'text-teal-accent'
                : 'text-gold-accent';

          return (
            <article
              key={card.id}
              className={`h-full bg-surface-card border border-border-subtle ${hoverClass} rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md transition-colors duration-state-change ease-state-change`}
            >
              <header className="flex items-center justify-between gap-gutter-sm">
                <h3 className="font-label text-label-md text-text-secondary uppercase tracking-wider">
                  {card.title}
                </h3>
                <span
                  className={`w-8 h-8 rounded border flex items-center justify-center ${iconBoxClass}`}
                  aria-hidden="true"
                >
                  <SummaryCardIcon id={card.id} />
                </span>
              </header>
              <div>
                <p className={`font-title text-title-lg tabular-nums ${valueColorClass}`}>
                  {card.value}
                </p>
                <p className="font-body text-body-sm text-text-muted mt-1 text-balance">
                  {card.subtitle}
                </p>
              </div>
            </article>
          );
        })}
      </section>

      {/* Anomaly Overview */}
      <section
        aria-labelledby="risk-overview-heading"
        className="bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="risk-overview-heading"
                className="font-headline text-headline-md text-text-primary"
              >
                Company Risk &amp; Data Quality Overview
              </h2>
              <p className="font-body text-body-sm text-text-muted">
                A consolidated view of unusual movements and inconsistencies detected across company
                filings.
              </p>
            </div>
          </div>
          <span className="self-start sm:self-center px-3 py-1 rounded-full bg-brown-dark border border-border-highlight font-label text-label-sm text-gold-accent shrink-0">
            {data.riskOverview.statusLabel}
          </span>
        </div>

        {/* Horizontal Severity Distribution Bar */}
        <div className="bg-surface-secondary border border-border-subtle rounded p-gutter-md flex flex-col gap-gutter-sm">
          <div
            className="flex h-3 w-full rounded-full overflow-hidden gap-1 bg-surface-canvas p-0.5"
            role="img"
            aria-label="Severity distribution: 4 High, 2 Medium, 1 Informational"
          >
            {data.riskOverview.distribution.map((segment) => {
              const segClass =
                segment.key === 'high'
                  ? 'h-full rounded-l-full bg-status-negative'
                  : segment.key === 'medium'
                    ? 'h-full bg-status-warning'
                    : 'h-full rounded-r-full bg-teal-accent';
              return (
                <div
                  key={segment.key}
                  className={segClass}
                  style={{ width: `${segment.widthPct}%` }}
                  title={`${segment.label}`}
                />
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-1">
            <div className="flex flex-wrap items-center gap-gutter-md">
              {data.riskOverview.distribution.map((segment) => {
                const dotClass =
                  segment.key === 'high'
                    ? 'w-2.5 h-2.5 rounded-sm bg-status-negative'
                    : segment.key === 'medium'
                      ? 'w-2.5 h-2.5 rounded-sm bg-status-warning'
                      : 'w-2.5 h-2.5 rounded-sm bg-teal-accent';
                return (
                  <span
                    key={segment.key}
                    className="inline-flex items-center gap-1.5 font-label text-label-md text-text-secondary tabular-nums"
                  >
                    <span className={dotClass} aria-hidden="true" />
                    {segment.label}
                  </span>
                );
              })}
            </div>
            <span className="font-mono text-mono-sm text-text-muted tabular-nums">
              {data.riskOverview.totalCategoriesLabel}
            </span>
          </div>
        </div>

        <p className="font-body text-body-sm text-text-muted">{data.riskOverview.note}</p>
      </section>

      {/* Detected Anomalies (7 Detailed Expandable Cards) */}
      <section aria-labelledby="detected-anomalies-heading" className="flex flex-col gap-gutter-md">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="detected-anomalies-heading"
                className="font-headline text-headline-md text-text-primary"
              >
                Detected Data Anomalies
              </h2>
              <p className="font-body text-body-sm text-text-muted">
                Review each finding, understand the affected records and see how the system handles
                the issue.
              </p>
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter anomalies by severity"
          >
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setActiveFilter(option.value)}
                  className={
                    isActive
                      ? 'filter-btn px-3 py-1.5 rounded-full bg-brown-dark border border-border-highlight font-label text-label-sm text-gold-accent transition-colors duration-state-change'
                      : 'filter-btn px-3 py-1.5 rounded-full bg-surface-card border border-border-subtle font-label text-label-sm text-text-secondary hover:text-text-primary transition-colors duration-state-change'
                  }
                >
                  {option.label} ({data.filterCounts[option.value]})
                </button>
              );
            })}
          </div>
        </div>

        <div id="anomaly-list" className="flex flex-col gap-gutter-md">
          {visibleAnomalies.map((item) => (
            <AnomalyCard
              key={item.id}
              item={item}
              onNavigateFinancials={onNavigateFinancials}
              onNavigateTimeline={onNavigateTimeline}
            />
          ))}
        </div>
      </section>

      {/* Financial Warning Visualisation: Financial Irregularity Monitor */}
      <section aria-labelledby="monitor-heading" className="flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
          <h2 id="monitor-heading" className="font-headline text-headline-md text-text-primary">
            Financial Irregularity Monitor
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
          {/* Panel A: Revenue Movement */}
          <article className="h-full bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div>
              <h3 className="font-title text-title-md text-text-primary">
                Panel A — Revenue Movement
              </h3>
              <p className="font-body text-body-sm text-text-muted mt-0.5">
                {data.monitorSubtitle}
              </p>
            </div>

            <div className="bg-surface-secondary border border-border-subtle rounded p-gutter-md relative">
              <RevenueMonitorChart bars={data.monitorBars} />
            </div>
          </article>

          {/* Panel B: Filing Consistency */}
          <article className="h-full bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div>
              <h3 className="font-title text-title-md text-text-primary">
                Panel B — Filing Consistency
              </h3>
              <p className="font-body text-body-sm text-text-muted mt-0.5">
                {data.panelBSubtitle}
              </p>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {data.filingConsistency.map((row) => (
                <div
                  key={row.title}
                  className="bg-surface-elevated border border-border-subtle rounded p-gutter-sm flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        row.dotTone === 'negative' ? 'bg-status-negative' : 'bg-status-warning'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="font-title text-title-sm text-text-primary">{row.title}</span>
                  </div>
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      row.metaTone === 'teal'
                        ? 'text-teal-accent'
                        : row.metaTone === 'gold'
                          ? 'text-gold-accent'
                          : 'text-text-muted'
                    }`}
                  >
                    {row.meta}
                  </span>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>

      {/* Data Processing and Handling Summary */}
      <section aria-labelledby="handling-summary-heading" className="flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
          <h2
            id="handling-summary-heading"
            className="font-headline text-headline-md text-text-primary"
          >
            How FileSure Handles Data Issues
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
          {data.handlingPillars.map((pillar) => (
            <article
              key={pillar.eyebrow}
              className="h-full bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-sm"
            >
              <span
                className={`font-mono text-mono-sm ${
                  pillar.tone === 'teal' ? 'text-teal-accent' : 'text-gold-accent'
                }`}
              >
                {pillar.eyebrow}
              </span>
              <h3 className="font-title text-title-md text-text-primary">{pillar.title}</h3>
              <p className="font-body text-body-sm text-text-secondary text-pretty">
                {pillar.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Source Record Transparency Table */}
      <section
        aria-labelledby="affected-records-heading"
        className="bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="affected-records-heading"
                className="font-headline text-headline-md text-text-primary"
              >
                Affected Filing Records
              </h2>
              <p className="font-body text-body-sm text-text-muted">
                Traceability to original source records in the company filing dataset
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onNavigateFilings}
            className="shrink-0 self-start sm:self-center px-3 py-1.5 rounded bg-surface-elevated border border-border-subtle text-gold-accent hover:border-border-highlight font-label text-label-md whitespace-nowrap transition-colors duration-state-change"
          >
            Open Filing History →
          </button>
        </div>

        <div className="overflow-x-auto border border-border-subtle rounded">
          <table className="w-full min-w-[760px] text-left border-collapse">
            <thead>
              <tr className="bg-surface-elevated border-b border-border-subtle">
                <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
                  Filing ID
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
                  Filing Type
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
                  Financial Year
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
                  Original Date
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
                  Detected Issue
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-text-muted uppercase tracking-wider">
                  Processing Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle font-body text-body-sm tabular-nums">
              {data.affectedRecords.map((row) => (
                <tr
                  key={row.id}
                  className={
                    row.isMissingRow
                      ? 'bg-surface-secondary/60 hover:bg-surface-elevated/70 transition-colors duration-state-change'
                      : 'hover:bg-surface-elevated/70 transition-colors duration-state-change'
                  }
                >
                  <td
                    className={`px-gutter-md py-3 font-mono text-mono-sm ${
                      row.mutedIdAndType ? 'text-text-muted' : 'text-text-primary'
                    }`}
                  >
                    {row.filingId}
                    {row.filingIdBadge ? (
                      <span
                        className={
                          row.filingIdBadge.tone === 'negative'
                            ? 'ml-1 px-1.5 py-0.5 rounded bg-status-negative/15 text-status-negative font-label text-label-sm'
                            : 'ml-1 px-1.5 py-0.5 rounded bg-teal-accent/15 text-teal-accent font-label text-label-sm'
                        }
                      >
                        {row.filingIdBadge.label}
                      </span>
                    ) : null}
                  </td>
                  <td
                    className={`px-gutter-md py-3 ${
                      row.mutedIdAndType ? 'text-text-muted' : 'text-text-secondary'
                    }`}
                  >
                    {row.filingType}
                  </td>
                  <td
                    className={`px-gutter-md py-3 ${
                      row.financialYearTone === 'gold'
                        ? 'font-mono text-mono-sm text-gold-accent'
                        : row.financialYearTone === 'secondary'
                          ? 'font-mono text-mono-sm text-text-secondary'
                          : 'text-text-muted'
                    }`}
                  >
                    {row.financialYear}
                  </td>
                  <td
                    className={`px-gutter-md py-3 ${
                      row.originalDateTone === 'gold'
                        ? 'font-mono text-mono-sm text-gold-accent'
                        : row.originalDateTone === 'negative'
                          ? 'font-mono text-mono-sm text-status-negative'
                          : row.originalDateTone === 'secondary'
                            ? 'font-mono text-mono-sm text-text-secondary'
                            : 'text-text-muted'
                    }`}
                  >
                    {row.originalDate}
                  </td>
                  <td className="px-gutter-md py-3 text-text-primary">{row.detectedIssue}</td>
                  <td className="px-gutter-md py-3">
                    <span className={getAffectedStatusClass(row.statusTone)}>
                      {row.statusLabel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Important Disclaimer */}
      <section
        aria-labelledby="disclaimer-heading"
        className="bg-brown-dark border border-border-highlight rounded-md p-gutter-lg flex flex-col gap-gutter-sm"
      >
        <h2 id="disclaimer-heading" className="font-headline text-headline-md text-gold-highlight">
          Understanding These Observations
        </h2>
        <p className="font-body text-body-sm text-text-primary text-pretty max-w-prose">
          {data.disclaimer}
        </p>
      </section>
    </>
  );
}
