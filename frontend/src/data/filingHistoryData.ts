import {
  formatFyDisplay,
  type NormalizedFilingRecord,
  type ProcessedCompanyDataset,
} from '../services/filingsEngine';
import type {
  FilingHistoryPayload,
  FilingStatus,
  FilingTypeDisplay,
  ProcessedFilingItem,
  RawFilingRecord,
} from '../types/filing';
import { formatLakhsFull } from '../utils/formatters';

function getTypeDisplay(type: string): FilingTypeDisplay {
  const lower = type.toLowerCase();
  const map: Record<string, FilingTypeDisplay> = {
    incorporation: { label: 'Incorporation', colorClass: 'text-gold-accent' },
    accounts: { label: 'Accounts', colorClass: 'text-teal-accent' },
    'annual return': { label: 'Annual Return', colorClass: 'text-gold-highlight' },
    'share allotment': { label: 'Share Allotment', colorClass: 'text-gold-accent' },
    'loan registered': { label: 'Loan Registered', colorClass: 'text-teal-accent' },
    'loan repaid': { label: 'Loan Repaid', colorClass: 'text-gold-accent' },
    'director joined': { label: 'Director Joined', colorClass: 'text-teal-accent' },
    'director left': { label: 'Director Left', colorClass: 'text-status-negative' },
  };
  return map[lower] ?? { label: type || 'Unknown', colorClass: 'text-text-secondary' };
}

function computeStatus(rec: NormalizedFilingRecord): FilingStatus {
  if (rec.isDuplicate) return 'Duplicate';
  if (rec.isRevised) return 'Revised';
  if (rec.issues.length > 0) return 'Flagged';
  return 'Original';
}

function buildSummaryText(rec: NormalizedFilingRecord): string {
  const lower = rec.form.toLowerCase();
  if (lower === 'incorporation') {
    const capText =
      rec.capitalInr !== null ? `₹${rec.capitalInr.toLocaleString('en-IN')}` : 'unavailable';
    const dirs = rec.directors && rec.directors.length > 0 ? ` (${rec.directors.join(', ')})` : '';
    return `Company incorporated with ${capText} capital${dirs}.`;
  }
  if (lower === 'accounts') {
    const prefix = rec.isRevised
      ? 'Revised statement · '
      : rec.isSuperseded
        ? 'Original (superseded) · '
        : '';
    const rev = rec.revenueLakhs !== null ? formatLakhsFull(rec.revenueLakhs) : 'Unavailable';
    const prof = rec.profitLakhs !== null ? formatLakhsFull(rec.profitLakhs) : 'Unavailable';
    return `${prefix}Revenue ${rev}, Profit ${prof}.`;
  }
  if (lower === 'annual return') {
    return `Annual return filed${
      rec.shareholders !== null ? ` (${rec.shareholders} shareholders).` : '.'
    }`;
  }
  if (lower === 'share allotment') {
    return `${(rec.shares ?? 0).toLocaleString('en-IN')} shares allotted raising ${formatLakhsFull(rec.raisedLakhs ?? 0)}.`;
  }
  if (lower === 'loan registered') {
    return `Loan registered with ${rec.lender ?? 'lender'} (₹${(rec.amountCrore ?? 0).toFixed(2)} Crore).`;
  }
  if (lower === 'loan repaid') {
    return `Loan repayment recorded for ${rec.lender ?? 'lender'} (₹${(rec.amountCrore ?? 0).toFixed(2)} Crore).`;
  }
  if (lower === 'director joined') {
    return `Appointment of ${rec.directorName ?? 'director'} as director.`;
  }
  if (lower === 'director left') {
    return `Departure of ${rec.directorName ?? 'director'} from board.`;
  }
  return rec.sourceNote ?? 'Some filing details are preserved in the raw source record.';
}

function buildRecordNotes(rec: NormalizedFilingRecord): string | undefined {
  const lower = rec.form.toLowerCase();
  if (rec.isRevised && rec.revisesId) {
    return `Revised financial statement (${rec.sourceNote ?? 'Revised'}). Supersedes ${rec.revisesId} for primary calculations.`;
  }
  if (rec.isSuperseded && rec.supersededById) {
    return `Original filing superseded by revised statement ${rec.supersededById}.`;
  }
  if (rec.isDuplicate) {
    return `Duplicate source record preserved for traceability (original date format: ${rec.parsedDate.original}).`;
  }
  if (rec.unusualMovementNote) {
    return rec.unusualMovementNote;
  }
  if (rec.chronologyWarning) {
    return rec.chronologyWarning;
  }
  if (lower === 'accounts' && rec.reportedUnit && rec.reportedUnit !== 'Lakhs') {
    return `Reported in ${rec.reportedUnit} in source dataset; normalized to ₹ Lakhs.`;
  }
  return rec.sourceNote ?? undefined;
}

export function buildFilingHistoryPayload(ds: ProcessedCompanyDataset): FilingHistoryPayload {
  const filings: ProcessedFilingItem[] = ds.records.map((rec) => {
    const primaryIssue = rec.issues[0];
    const raw: RawFilingRecord = {
      filing_id: rec.filingId,
      filing_type: rec.form,
      filing_date: rec.parsedDate.original,
      financial_year: rec.financialYear ?? undefined,
      capital_lakhs: rec.capitalLakhs ?? undefined,
      capital_raw:
        rec.capitalInr !== null ? `₹${rec.capitalInr.toLocaleString('en-IN')}` : undefined,
      directors: rec.directors ?? undefined,
      director_name: rec.directorName ?? undefined,
      revenue_lakhs: rec.revenueLakhs ?? undefined,
      profit_lakhs: rec.profitLakhs ?? undefined,
      reported_unit: rec.reportedUnit ?? undefined,
      shareholders_count: rec.shareholders ?? undefined,
      shares_allotted: rec.shares ?? undefined,
      funds_raised_lakhs: rec.raisedLakhs ?? undefined,
      lender: rec.lender ?? undefined,
      loan_amount_crore: rec.amountCrore ?? undefined,
      is_duplicate_record: rec.isDuplicate,
      is_superseded: rec.isSuperseded,
      superseded_by: rec.supersededById ?? undefined,
      is_revised: rec.isRevised,
      revises_id: rec.revisesId ?? undefined,
      issue: primaryIssue,
      notes: buildRecordNotes(rec),
      rawPayload: rec.raw as Record<string, unknown>,
    };

    return {
      uid: rec.uid,
      raw,
      parsedDate: {
        valid: rec.parsedDate.valid,
        ts: rec.parsedDate.ts,
        formatted: rec.parsedDate.formattedShort,
        original: rec.parsedDate.original,
      },
      status: computeStatus(rec),
      typeInfo: getTypeDisplay(rec.form),
      summary: buildSummaryText(rec),
    };
  });

  const revisedFys = ds.records
    .filter((r) => r.isRevised && r.financialYear)
    .map((r) => formatFyDisplay(r.financialYear!));

  return {
    companyName: ds.companyName,
    monogram: ds.monogram,
    ledgerLabel:
      ds.earliestValidYear && ds.latestValidYear
        ? `Filing Ledger: ${ds.earliestValidYear}–${ds.latestValidYear}`
        : 'Filing Ledger',
    ledgerSubLabel: `${ds.totalSourceFilings} Source Records · ${ds.uniqueFilingIdsCount} Unique IDs`,
    incorporationYear: ds.incorporationYear ? String(ds.incorporationYear) : '—',
    totalFilings: ds.totalSourceFilings,
    fyWithAccountsCount: ds.reportedFinancialYears.length,
    latestFy: ds.latestFinancialYear ? ds.latestFinancialYear.fy.replace('-', '–') : '—',
    categoriesCount: ds.distinctCategories.length,
    revisedCount: ds.revisedFilingsCount,
    revisedSubLabel:
      revisedFys.length > 0
        ? `Supersedes original ${revisedFys.join(', ')} filing.`
        : 'No revised filings in dataset.',
    flaggedCount: ds.flaggedRecordsCount,
    missingFyNotices: ds.missingFinancialYears.map((gap) => ({
      fy: gap.fy,
      title: `${gap.fyDisplay} Accounts Unavailable`,
      description: `No Accounts filing is present for ${gap.fyDisplay} in the source extract. No fabricated filing record is shown in this table.`,
    })),
    typeOptions: ds.distinctCategories.map((cat) => ({
      value: cat,
      label: getTypeDisplay(cat).label,
    })),
    fyOptions: ds.availableFys.map((fy) => ({
      value: fy,
      label: formatFyDisplay(fy),
    })),
    filings,
  };
}
