export type NavSectionId =
  | 'overview'
  | 'financial-performance'
  | 'data-insights'
  | 'company-timeline'
  | 'filing-history'
  | 'company-profile';

export interface NavItem {
  id: NavSectionId;
  label: string;
  href: string;
}

export interface CompanyProfileData {
  monogram: string;
  classification: string;
  name: string;
  sourceFilingsBadge: string;
  cinLabel: string;
  incorporationDate: string;
  datasetCoverage: string;
  latestFinancialYear: string;
}

export type KpiTone = 'gold' | 'teal';

export interface OverviewKpiItem {
  id: 'total-filings' | 'latest-revenue' | 'latest-profit' | 'financial-years';
  title: string;
  value: string;
  subtitle: string;
  tone: KpiTone;
  nowrapValue?: boolean;
  balanceSubtitle?: boolean;
}

export interface ProfileCategoryCount {
  key: string;
  label: string;
  count: number;
  widthPct: number;
  barColor: string;
  textColor: string;
}

export interface MethodologyStepItem {
  id: string;
  stepLabel: string;
  title: string;
  description: string;
  staticFooterLines?: string[];
  toggleLabel?: string;
  extraDetail?: string;
}

export interface AnomalyHandlingRow {
  issue: string;
  severity: 'High' | 'Medium' | 'Informational';
  detection: string;
  handling: string;
  status: string;
}

export interface CompanyProfilePagePayload {
  datasetName: string;
  headerStatus: string;
  monogram: string;
  companyName: string;
  companyTagline: string;
  identityCards: Array<{
    label: string;
    value: string;
    tone: 'secondary' | 'gold' | 'teal';
  }>;
  corporateInfoRows: Array<{
    label: string;
    value: string;
    mono?: boolean;
    tone: 'primary' | 'secondary' | 'gold' | 'teal';
  }>;
  coverageCards: Array<{
    label: string;
    value: string;
    subtitle: string;
    tone: 'gold' | 'teal' | 'gold-highlight';
  }>;
  categoryCounts: ProfileCategoryCount[];
  totalRecords: number;
  methodologySteps: MethodologyStepItem[];
  ruleNotes: {
    revenueGrowthNote: string;
    profitAndLossNote: string;
  };
  anomalyHandlingRows: AnomalyHandlingRow[];
  principles: Array<{
    id: 'source' | 'calculations' | 'no-fabrication' | 'explainable';
    title: string;
    description: string;
    tone: 'gold' | 'teal';
  }>;
}
