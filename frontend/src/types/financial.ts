export interface FinancialSeriesPoint {
  fy: string;
  revenue: number | null;
  profit: number | null;
  margin?: number | null;
  missing: boolean;
  note?: string;
}

export interface FinancialSummaryMetric {
  label: string;
  value: string;
  tone: 'primary' | 'gold' | 'teal' | 'warning';
}

export interface FinancialSnapshotData {
  subtitle: string;
  footnote: string;
  series: FinancialSeriesPoint[];
  metrics: FinancialSummaryMetric[];
}

export type FinancialKpiId = 'latest-revenue' | 'latest-profit' | 'profit-margin' | 'revenue-growth';

export interface FinancialKpiItem {
  id: FinancialKpiId;
  title: string;
  value: string;
  subtitle: string;
  tone: 'gold' | 'teal';
  nowrapValue?: boolean;
  balanceSubtitle?: boolean;
}

export interface GrowthAnalysisRow {
  fy: string;
  label: string;
  tone: 'positive' | 'negative' | 'muted';
  highlighted?: boolean;
  wrapLabel?: boolean;
}

export interface ProfitabilityStatusSlot {
  shortLabel: string;
  status: 'profitable' | 'loss' | 'missing';
}

export interface HistoricalRecordRow {
  fy: string;
  badge?: {
    label: string;
    tone: 'teal' | 'gold';
  };
  revenueText: string;
  profitText: string;
  marginText: string;
  growthText: string;
  profitTone: 'teal' | 'negative' | 'muted';
  marginTone: 'teal' | 'negative' | 'muted';
  growthTone: 'teal' | 'negative' | 'muted';
  statusLabel: 'Profitable' | 'Loss' | 'Break-even' | 'Missing';
  isMissingRow?: boolean;
  isLatestRow?: boolean;
  highlightRevenueGold?: boolean;
}

export interface FinancialPerformancePayload {
  companyChip: string;
  currentPeriodBadge: string;
  companyStrip: {
    monogram: string;
    name: string;
    cin: string;
    latestFy: string;
    recordsLabel: string;
    unitLabel: string;
  };
  kpis: FinancialKpiItem[];
  series: FinancialSeriesPoint[];
  revenueGrowthRows: GrowthAnalysisRow[];
  profitGrowthRows: GrowthAnalysisRow[];
  statusSlots: ProfitabilityStatusSlot[];
  statusSlotsSubtitle: string;
  statusSummary: {
    profitable: string;
    loss: string;
    missing: string;
  };
  bestYear: {
    highestRevenue: string;
    highestRevenueFy: string;
    highestProfit: string;
    highestProfitFy: string;
  };
  observation: {
    eyebrow: string;
    title: string;
    currentLabel: string;
    currentRevenue: string;
    previousLabel: string;
    previousRevenue: string;
    reportedChange: string;
    body: string;
  } | null;
  tableSubtitle: string;
  historicalRecords: HistoricalRecordRow[];
  methodology: {
    sourceNote: string;
    bullets: Array<{
      text: string;
      dotTone: 'gold' | 'teal';
    }>;
    disclaimer: string;
  };
}
