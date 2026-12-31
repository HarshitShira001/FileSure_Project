import type { InsightSeverity } from '../../types/anomaly';

interface SeverityIndicatorProps {
  severity: InsightSeverity;
  label: string;
}

export function SeverityIndicator({ severity, label }: SeverityIndicatorProps) {
  const pillClass =
    severity === 'high'
      ? 'px-2 py-0.5 rounded-full bg-status-negative/15 border border-status-negative/30 text-status-negative font-label text-label-sm'
      : severity === 'medium'
        ? 'px-2 py-0.5 rounded-full bg-gold-accent/15 border border-gold-accent/30 text-gold-accent font-label text-label-sm'
        : 'px-2 py-0.5 rounded-full bg-teal-accent/15 border border-teal-accent/30 text-teal-accent font-label text-label-sm';

  return <span className={pillClass}>{label}</span>;
}
