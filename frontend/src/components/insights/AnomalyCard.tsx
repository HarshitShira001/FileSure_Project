import { useState } from 'react';
import type { AnomalyDetailItem } from '../../types/anomaly';
import { SeverityIndicator } from './SeverityIndicator';

interface AnomalyCardProps {
  item: AnomalyDetailItem;
  onNavigateFinancials: () => void;
  onNavigateTimeline: () => void;
}

export function AnomalyCard({
  item,
  onNavigateFinancials,
  onNavigateTimeline,
}: AnomalyCardProps) {
  const [expanded, setExpanded] = useState(false);

  const hoverBorderClass =
    item.severity === 'info' ? 'hover:border-teal-accent/40' : 'hover:border-border-highlight';
  const indexColorClass = item.severity === 'info' ? 'text-teal-accent' : 'text-gold-accent';
  const handlingTextColor =
    item.handlingTone === 'gold'
      ? 'text-gold-accent'
      : item.handlingTone === 'negative'
        ? 'text-status-negative'
        : 'text-teal-accent';
  const refColorClass = item.highlightReferenceGold ? 'text-gold-accent' : 'text-text-muted';

  return (
    <article
      className={`anomaly-card bg-surface-card border border-border-subtle ${hoverBorderClass} rounded-md p-gutter-lg flex flex-col gap-gutter-md transition-colors duration-state-change`}
      data-severity={item.severity}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-sm">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`font-mono text-mono-sm tabular-nums ${indexColorClass}`}>
              {item.index}
            </span>
            <h3 className="font-title text-title-md text-text-primary">{item.title}</h3>
            <SeverityIndicator severity={item.severity} label={item.severityLabel} />
            {item.secondaryBadge ? (
              <span
                className={
                  item.secondaryBadge.tone === 'positive'
                    ? 'px-2 py-0.5 rounded-full bg-status-positive/15 border border-status-positive/30 text-status-positive font-label text-label-sm'
                    : 'px-2 py-0.5 rounded-full bg-surface-elevated border border-border-subtle text-text-muted font-label text-label-sm'
                }
              >
                {item.secondaryBadge.label}
              </span>
            ) : null}
          </div>
          <p className="font-body text-body-sm text-text-secondary">{item.description}</p>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          {item.formatChips ? (
            <div className="flex items-center gap-1.5">
              {item.formatChips.map((chip, idx) => (
                <span
                  key={chip}
                  className={
                    idx === 1
                      ? 'px-2 py-0.5 rounded bg-surface-elevated border border-border-highlight font-mono text-mono-sm text-gold-accent'
                      : 'px-2 py-0.5 rounded bg-surface-elevated border border-border-subtle font-mono text-mono-sm text-text-secondary'
                  }
                >
                  {chip}
                </span>
              ))}
            </div>
          ) : item.referenceText ? (
            <span className={`font-mono text-mono-sm tabular-nums ${refColorClass}`}>
              {item.referenceText}
            </span>
          ) : null}

          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
            className="toggle-details-btn px-3 py-1.5 rounded bg-surface-elevated border border-border-subtle text-gold-accent hover:border-border-highlight font-label text-label-md whitespace-nowrap transition-colors duration-state-change"
          >
            {expanded ? 'Hide Details' : 'View Details'}
          </button>
        </div>
      </div>

      {/* Specialized Visual Block */}
      {item.visual?.type === 'revision-comparison' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          <div className="bg-surface-secondary border border-border-subtle rounded p-gutter-sm flex items-center justify-between gap-2">
            <div>
              <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
                {item.visual.originalLabel}
              </span>
              <p className="font-body text-body-sm text-text-secondary tabular-nums mt-0.5">
                {item.visual.originalSummary}
              </p>
            </div>
            <span className="font-label text-label-sm text-text-muted shrink-0">
              {item.visual.originalStatus}
            </span>
          </div>
          <div className="bg-surface-elevated border border-teal-accent/35 rounded p-gutter-sm flex items-center justify-between gap-2">
            <div>
              <span className="font-label text-label-sm text-teal-accent uppercase tracking-wider">
                {item.visual.revisedLabel}
              </span>
              <p className="font-body text-body-sm text-text-primary tabular-nums mt-0.5">
                {item.visual.revisedSummary}
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-teal-accent/15 text-teal-accent font-label text-label-sm shrink-0">
              {item.visual.revisedStatus}
            </span>
          </div>
        </div>
      ) : null}

      {item.visual?.type === 'reversed-chronology' ? (
        <div className="bg-surface-secondary border border-status-negative/25 rounded p-gutter-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-status-negative" aria-hidden="true" />
            <div>
              <span className="font-label text-label-sm text-status-negative uppercase">
                {item.visual.firstLabel}
              </span>
              <p className="font-mono text-mono-sm text-text-primary tabular-nums">
                {item.visual.firstDate}
              </p>
            </div>
          </div>
          <span className="font-label text-label-sm text-status-negative px-2 py-0.5 rounded bg-status-negative/10">
            {item.visual.badgeText}
          </span>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-gold-accent" aria-hidden="true" />
            <div>
              <span className="font-label text-label-sm text-gold-accent uppercase">
                {item.visual.secondLabel}
              </span>
              <p className="font-mono text-mono-sm text-text-primary tabular-nums">
                {item.visual.secondDate}
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {item.visual?.type === 'revenue-drop-bars' ? (
        <div className="bg-surface-secondary border border-border-subtle rounded p-gutter-sm flex flex-col gap-2">
          {item.visual.bars.map((bar) => (
            <div key={bar.fy} className="flex items-center gap-3">
              <span
                className={`font-mono text-mono-sm w-20 shrink-0 tabular-nums ${
                  bar.tone === 'negative' ? 'text-status-negative' : 'text-text-secondary'
                }`}
              >
                {bar.fy}
              </span>
              <div className="flex-1 h-3 bg-surface-canvas rounded overflow-hidden">
                <div
                  className={`h-full rounded ${
                    bar.tone === 'negative' ? 'bg-status-negative' : 'bg-gold-accent'
                  }`}
                  style={{ width: `${bar.widthPct}%` }}
                />
              </div>
              <span
                className={`font-mono text-mono-sm w-24 text-right tabular-nums ${
                  bar.tone === 'negative' ? 'text-status-negative' : 'text-gold-accent'
                }`}
              >
                {bar.amountLabel}
              </span>
            </div>
          ))}
        </div>
      ) : null}

      {item.visual?.type === 'director-summary' ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-gutter-md font-body text-body-sm">
            <span className="text-text-secondary">
              Departure:{' '}
              <strong className="text-text-primary font-medium">
                {item.visual.departureName}
              </strong>
            </span>
            <span className="text-text-secondary">
              Appointment:{' '}
              <strong className="text-teal-accent font-medium">
                {item.visual.appointmentName}
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={onNavigateTimeline}
            className="font-label text-label-md text-gold-accent hover:text-gold-highlight transition-colors duration-state-change"
          >
            {item.visual.actionLabel}
          </button>
        </div>
      ) : null}

      {/* Expandable Details */}
      {expanded ? (
        <div className="anomaly-details pt-gutter-md border-t border-border-subtle grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <div className="bg-surface-secondary border border-border-subtle rounded p-gutter-sm">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              Detection Rule
            </span>
            <p className="font-body text-body-sm text-text-secondary mt-1">{item.detectionRule}</p>
          </div>
          <div className="bg-surface-secondary border border-border-subtle rounded p-gutter-sm">
            <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
              Processing Decision
            </span>
            <p className="font-body text-body-sm text-text-secondary mt-1">
              {item.processingDecision}
            </p>
          </div>
          <div
            className={`bg-surface-secondary border border-border-subtle rounded p-gutter-sm ${
              item.handlingLink ? 'flex flex-col justify-between gap-2' : ''
            }`}
          >
            <div>
              <span className="font-label text-label-sm text-text-muted uppercase tracking-wider">
                Final Handling Result
              </span>
              <p className={`font-body text-body-sm mt-1 ${handlingTextColor}`}>
                {item.handlingResult}
              </p>
            </div>
            {item.handlingLink ? (
              <a
                href="#financial-performance"
                onClick={(event) => {
                  event.preventDefault();
                  onNavigateFinancials();
                }}
                className="font-label text-label-md text-gold-accent hover:text-gold-highlight"
              >
                {item.handlingLink.label}
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
    </article>
  );
}
