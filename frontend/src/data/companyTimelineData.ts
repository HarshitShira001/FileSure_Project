import {
  formatFyDisplay,
  type NormalizedFilingRecord,
  type ProcessedCompanyDataset,
} from '../services/filingsEngine';
import type {
  CompanyTimelinePayload,
  RawTimelineFiling,
  TimelineCategoryKey,
  TimelineEntry,
  TimelineMilestone,
  TimelineRecordEventItem,
} from '../types/timeline';
import { formatLakhsFull } from '../utils/formatters';

function getCategoryKey(type: string): TimelineCategoryKey {
  const lower = type.toLowerCase();
  if (lower === 'incorporation') return 'incorporation';
  if (lower === 'accounts') return 'accounts';
  if (lower === 'annual return') return 'annual_return';
  if (lower === 'director joined' || lower === 'director left') return 'director';
  if (lower === 'share allotment') return 'share_allotment';
  if (lower === 'loan registered' || lower === 'loan repaid') return 'loan';
  return 'unknown';
}

function toTimelineFiling(rec: NormalizedFilingRecord): RawTimelineFiling {
  return {
    filing_id: rec.filingId,
    filing_type: rec.form,
    filing_date: rec.parsedDate.original,
    financial_year: rec.financialYear,
    capital_lakhs: rec.capitalLakhs ?? undefined,
    capital_raw: rec.capitalInr !== null ? `₹${rec.capitalInr.toLocaleString('en-IN')}` : undefined,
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
    chronology_warning: rec.chronologyWarning ?? undefined,
    duplicate_warning: rec.hasDuplicateSibling
      ? `Duplicate filing identifier ${rec.filingId} detected in source extract.`
      : undefined,
    anomaly_note: rec.unusualMovementNote ?? undefined,
    is_duplicate_record: rec.isDuplicate,
    is_superseded: rec.isSuperseded,
    superseded_by: rec.supersededById ?? undefined,
    is_revised: rec.isRevised,
    revises_id: rec.revisesId ?? undefined,
    notes: rec.sourceNote ?? undefined,
  };
}

export function buildCompanyTimelinePayload(ds: ProcessedCompanyDataset): CompanyTimelinePayload {
  const duplicateByCanonical = new Map<string, RawTimelineFiling>();
  const supersededByRevisedId = new Map<string, RawTimelineFiling>();

  for (const rec of ds.records) {
    if (rec.isDuplicate && rec.duplicateOfUid) {
      duplicateByCanonical.set(rec.duplicateOfUid, toTimelineFiling(rec));
    }
    if (rec.isSuperseded && rec.supersededById) {
      supersededByRevisedId.set(rec.supersededById, toTimelineFiling(rec));
    }
  }

  const entries: TimelineEntry[] = [];
  const undatedEntries: TimelineRecordEventItem[] = [];

  for (const rec of ds.records) {
    if (rec.isDuplicate || rec.isSuperseded) continue;

    const item: TimelineRecordEventItem = {
      uid: rec.uid,
      kind: 'event',
      record: toTimelineFiling(rec),
      duplicateRecord: duplicateByCanonical.get(rec.uid) ?? null,
      supersededRecord: supersededByRevisedId.get(rec.filingId) ?? null,
      category: getCategoryKey(rec.form),
      parsedDate: {
        valid: rec.parsedDate.valid,
        ts: rec.parsedDate.ts,
        year: rec.parsedDate.year,
        formatted: rec.parsedDate.formattedShort,
        original: rec.parsedDate.original,
      },
    };

    if (rec.parsedDate.valid) {
      entries.push(item);
    } else {
      undatedEntries.push(item);
    }
  }

  // Insert explicit Financial Data Gap markers for every missing FY
  for (const gap of ds.missingFinancialYears) {
    entries.push({
      uid: `gap_fy_${gap.fy}`,
      kind: 'gap',
      category: 'accounts',
      parsedDate: {
        valid: true,
        ts: Date.UTC(gap.endYear, 9, 15),
        year: gap.endYear,
        formatted: gap.fyDisplay,
        original: 'Missing',
      },
      fyDisplay: gap.fyDisplay,
      title: 'Financial Data Gap',
      description: `No Accounts filing is present for ${gap.fyDisplay}.`,
    });
  }

  // Build up to 6 key milestones dynamically from real records
  const milestones: TimelineMilestone[] = [];
  const firstAccounts = ds.reportedFinancialYears[0]?.record ?? null;
  const shareAllotment = ds.records.find((r) => r.form.toLowerCase() === 'share allotment') ?? null;
  const loanReg = ds.records.find((r) => r.form.toLowerCase() === 'loan registered') ?? null;
  const dirJoin = ds.records.find((r) => r.form.toLowerCase() === 'director joined') ?? null;
  const latestAccounts = ds.latestFinancialYear?.record ?? null;

  if (ds.incorporationRecord) {
    milestones.push({
      tag: 'Incorporation',
      title: 'Founded',
      date: ds.incorporationRecord.parsedDate.formattedShort,
      fid: ds.incorporationRecord.filingId,
      accentClass: 'text-gold-accent',
    });
  }
  if (firstAccounts) {
    milestones.push({
      tag: 'First Accounts',
      title: firstAccounts.financialYear ? formatFyDisplay(firstAccounts.financialYear) : 'Accounts',
      date: firstAccounts.parsedDate.formattedShort,
      fid: firstAccounts.filingId,
      accentClass: 'text-teal-accent',
    });
  }
  if (shareAllotment) {
    milestones.push({
      tag: 'Share Capital',
      title: `${(shareAllotment.shares ?? 0).toLocaleString('en-IN')} Shares`,
      date: shareAllotment.parsedDate.formattedShort,
      fid: shareAllotment.filingId,
      accentClass: 'text-gold-accent',
    });
  }
  if (loanReg) {
    milestones.push({
      tag: 'Loan Facility',
      title: `₹${(loanReg.amountCrore ?? 0).toFixed(2)} Cr Loan`,
      date: loanReg.parsedDate.formattedShort,
      fid: loanReg.filingId,
      accentClass: 'text-teal-accent',
    });
  }
  if (dirJoin) {
    milestones.push({
      tag: 'Governance',
      title: 'Board Transition',
      date: dirJoin.parsedDate.formattedShort,
      fid: dirJoin.filingId,
      accentClass: 'text-gold-highlight',
    });
  }
  if (latestAccounts) {
    milestones.push({
      tag: 'Latest Accounts',
      title: `${formatLakhsFull(latestAccounts.revenueLakhs ?? 0).replace(' Lakh', 'L')} Rev`,
      date: latestAccounts.parsedDate.formattedShort,
      fid: latestAccounts.filingId,
      accentClass: 'text-teal-accent',
    });
  }

  const missingLabel =
    ds.missingFinancialYears.length > 0
      ? ` (${ds.missingFinancialYears.map((m) => m.fyDisplay).join(', ')} missing)`
      : '';

  return {
    companyName: ds.companyName,
    monogram: ds.monogram,
    coverageLabel:
      ds.earliestValidYear && ds.latestValidYear
        ? `Filing Coverage: ${ds.earliestValidYear}–${ds.latestValidYear}`
        : 'Filing Coverage: Unavailable',
    coverageSubLabel: `Extract Verified · ${ds.totalSourceFilings} Source Records`,
    incorporationYear: ds.incorporationYear ? String(ds.incorporationYear) : '—',
    latestFy: ds.latestFinancialYear ? ds.latestFinancialYear.fy.replace('-', '–') : '—',
    totalFilings: ds.totalSourceFilings,
    totalFilingsSub:
      ds.duplicateRecordsCount > 0
        ? `${ds.uniqueFilingIdsCount} unique IDs + ${ds.duplicateRecordsCount} duplicate preserved.`
        : `${ds.uniqueFilingIdsCount} unique filing identifiers.`,
    companyAgeLabel: ds.companyAgeYears !== null ? `${ds.companyAgeYears} Years` : 'Unavailable',
    companyAgeSub: ds.incorporationRecord
      ? `Incorporated ${ds.incorporationRecord.parsedDate.formattedShort} (ref. Dec ${ds.referenceDateIso.slice(0, 4)}).`
      : 'Incorporation date unavailable.',
    financialYearsCount: ds.reportedFinancialYears.length,
    financialYearsSub: `FYs with accounts${missingLabel}.`,
    corporateEventsCount: ds.corporateEventsCount,
    gapMarkerSummary:
      ds.missingFinancialYears.length > 0
        ? ` + ${ds.missingFinancialYears.map((m) => m.fyDisplay).join(', ')} data gap marker`
        : '',
    availableYears: ds.availableYears,
    entries,
    undatedEntries,
    milestones,
  };
}
