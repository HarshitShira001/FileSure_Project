export type SeverityLevel = 'high' | 'warning' | 'info';

export interface DataQualityHighlightItem {
  id: string;
  title: string;
  severity: SeverityLevel;
  severityLabel: 'High' | 'Warning' | 'Info';
  description: string;
  reference: string;
}

export type InsightSeverity = 'high' | 'medium' | 'info';

export type InsightFilterValue = 'all' | InsightSeverity;

export interface InsightSummaryCard {
  id: 'total-issues' | 'high-severity' | 'medium-severity' | 'informational';
  title: string;
  value: string;
  subtitle: string;
  tone: 'gold' | 'negative' | 'teal';
}

export interface RevisionComparisonVisual {
  type: 'revision-comparison';
  originalLabel: string;
  originalSummary: string;
  originalStatus: string;
  revisedLabel: string;
  revisedSummary: string;
  revisedStatus: string;
}

export interface ReversedChronologyVisual {
  type: 'reversed-chronology';
  firstLabel: string;
  firstDate: string;
  badgeText: string;
  secondLabel: string;
  secondDate: string;
}

export interface RevenueDropBarsVisual {
  type: 'revenue-drop-bars';
  bars: Array<{
    fy: string;
    widthPct: number;
    amountLabel: string;
    tone: 'gold' | 'negative';
  }>;
}

export interface DirectorSummaryVisual {
  type: 'director-summary';
  departureName: string;
  appointmentName: string;
  actionLabel: string;
  actionTarget: string;
}

export type AnomalyVisual =
  | RevisionComparisonVisual
  | ReversedChronologyVisual
  | RevenueDropBarsVisual
  | DirectorSummaryVisual;

export interface AnomalyDetailItem {
  id: string;
  index: string;
  title: string;
  severity: InsightSeverity;
  severityLabel: 'High' | 'Medium' | 'Informational';
  secondaryBadge?: {
    label: string;
    tone: 'positive' | 'muted';
  };
  description: string;
  referenceText?: string;
  highlightReferenceGold?: boolean;
  formatChips?: string[];
  visual?: AnomalyVisual;
  detectionRule: string;
  processingDecision: string;
  handlingResult: string;
  handlingTone: 'teal' | 'gold' | 'negative';
  handlingLink?: {
    label: string;
    targetSection: 'financial-performance';
  };
}

export interface MonitorRevenueBar {
  fy: string;
  val: number;
  warn: boolean;
  label: string;
}

export interface FilingConsistencyItem {
  title: string;
  meta: string;
  dotTone: 'negative' | 'warning';
  metaTone: 'muted' | 'teal' | 'gold';
}

export interface HandlingPillar {
  eyebrow: string;
  title: string;
  description: string;
  tone: 'gold' | 'teal';
}

export interface AffectedRecordRow {
  id: string;
  filingId: string;
  filingIdBadge?: {
    label: string;
    tone: 'negative' | 'teal';
  };
  filingType: string;
  financialYear: string;
  financialYearTone: 'secondary' | 'gold' | 'muted';
  originalDate: string;
  originalDateTone: 'secondary' | 'gold' | 'negative' | 'muted';
  detectedIssue: string;
  statusLabel: string;
  statusTone: 'teal' | 'positive' | 'negative' | 'gold' | 'muted';
  isMissingRow?: boolean;
  mutedIdAndType?: boolean;
}

export interface DataInsightsPayload {
  companyName: string;
  headerMeta: string;
  summaryCards: InsightSummaryCard[];
  riskOverview: {
    statusLabel: string;
    totalCategoriesLabel: string;
    distribution: Array<{
      key: InsightSeverity;
      label: string;
      count: number;
      widthPct: number;
    }>;
    note: string;
  };
  filterCounts: Record<InsightFilterValue, number>;
  anomalies: AnomalyDetailItem[];
  monitorSubtitle: string;
  monitorBars: MonitorRevenueBar[];
  panelBSubtitle: string;
  filingConsistency: FilingConsistencyItem[];
  handlingPillars: HandlingPillar[];
  affectedRecords: AffectedRecordRow[];
  disclaimer: string;
}
