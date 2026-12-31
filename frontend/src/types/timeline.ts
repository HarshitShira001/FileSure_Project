export interface TimelineHighlightItem {
  id: string;
  date: string;
  categoryTag: string;
  title: string;
  description: string;
  balanceDescription?: boolean;
}

export type TimelineCategoryKey =
  | 'incorporation'
  | 'accounts'
  | 'annual_return'
  | 'director'
  | 'share_allotment'
  | 'loan'
  | 'unknown';

export interface RawTimelineFiling {
  filing_id: string;
  filing_type: string;
  filing_date: string;
  financial_year?: string | null;
  capital_lakhs?: number;
  capital_raw?: string;
  directors?: string[];
  director_name?: string;
  revenue_lakhs?: number;
  profit_lakhs?: number;
  reported_unit?: string;
  shareholders_count?: number;
  shares_allotted?: number;
  funds_raised_lakhs?: number;
  lender?: string;
  loan_amount_crore?: number;
  chronology_warning?: string;
  duplicate_warning?: string;
  anomaly_note?: string;
  is_duplicate_record?: boolean;
  is_superseded?: boolean;
  superseded_by?: string;
  is_revised?: boolean;
  revises_id?: string;
  notes?: string;
}

export interface ParsedFilingDate {
  valid: boolean;
  ts: number | null;
  year: number | null;
  formatted: string;
  original: string;
}

export interface TimelineRecordEventItem {
  uid: string;
  kind: 'event';
  record: RawTimelineFiling;
  duplicateRecord: RawTimelineFiling | null;
  supersededRecord: RawTimelineFiling | null;
  category: TimelineCategoryKey;
  parsedDate: ParsedFilingDate;
}

export interface TimelineGapItem {
  uid: string;
  kind: 'gap';
  category: 'accounts';
  parsedDate: ParsedFilingDate;
  fyDisplay: string;
  title: string;
  description: string;
}

export type TimelineEntry = TimelineRecordEventItem | TimelineGapItem;

export interface TimelineMilestone {
  tag: string;
  title: string;
  date: string;
  fid: string;
  accentClass: string;
}

export interface CompanyTimelinePayload {
  companyName: string;
  monogram: string;
  coverageLabel: string;
  coverageSubLabel: string;
  incorporationYear: string;
  latestFy: string;
  totalFilings: number;
  totalFilingsSub: string;
  companyAgeLabel: string;
  companyAgeSub: string;
  financialYearsCount: number;
  financialYearsSub: string;
  corporateEventsCount: number;
  gapMarkerSummary: string;
  availableYears: string[];
  entries: TimelineEntry[];
  undatedEntries: TimelineRecordEventItem[];
  milestones: TimelineMilestone[];
}
