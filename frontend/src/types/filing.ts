export type FilingStatus = 'Original' | 'Revised' | 'Duplicate' | 'Flagged';

export interface FilingDataQualityNote {
  category: string;
  severity: 'High' | 'Medium' | 'Informational';
  explanation: string;
  handling: string;
}

export interface RawFilingRecord {
  filing_id: string;
  filing_type: string;
  filing_date: string;
  financial_year?: string;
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
  is_duplicate_record?: boolean;
  is_superseded?: boolean;
  superseded_by?: string;
  is_revised?: boolean;
  revises_id?: string;
  issue?: FilingDataQualityNote;
  notes?: string;
  rawPayload: Record<string, unknown>;
}

export interface ParsedFilingDateInfo {
  valid: boolean;
  ts: number | null;
  formatted: string;
  original: string;
}

export interface FilingTypeDisplay {
  label: string;
  colorClass: string;
}

export interface ProcessedFilingItem {
  uid: string;
  raw: RawFilingRecord;
  parsedDate: ParsedFilingDateInfo;
  status: FilingStatus;
  typeInfo: FilingTypeDisplay;
  summary: string;
}

export interface FilingHistoryPayload {
  companyName: string;
  monogram: string;
  ledgerLabel: string;
  ledgerSubLabel: string;
  incorporationYear: string;
  totalFilings: number;
  fyWithAccountsCount: number;
  latestFy: string;
  categoriesCount: number;
  revisedCount: number;
  revisedSubLabel: string;
  flaggedCount: number;
  missingFyNotices: Array<{
    fy: string;
    title: string;
    description: string;
  }>;
  typeOptions: Array<{ value: string; label: string }>;
  fyOptions: Array<{ value: string; label: string }>;
  filings: ProcessedFilingItem[];
}
