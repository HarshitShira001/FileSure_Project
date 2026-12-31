import rawFilingsJson from '../data/filings.json';

export interface RawSourceFiling {
  id?: string | null;
  form?: string | null;
  filed?: string | null;
  financial_year?: string | null;
  unit?: string | null;
  revenue?: number | null;
  profit?: number | null;
  note?: string | null;
  directors?: string[];
  capital_inr?: number | null;
  shareholders?: number | null;
  shares?: number | null;
  raised_inr?: number | null;
  lender?: string | null;
  amount_inr?: number | null;
  name?: string | null;
  [key: string]: unknown;
}

export interface RawDatasetFile {
  note?: string;
  company: string;
  filings: RawSourceFiling[];
}

export type DateFormatKind = 'YYYY-MM-DD' | 'DD/MM/YYYY' | 'UNKNOWN';

export interface ParsedSourceDate {
  valid: boolean;
  ts: number | null;
  iso: string | null;
  year: number | null;
  month: number | null;
  day: number | null;
  format: DateFormatKind;
  formattedShort: string;
  formattedLong: string;
  original: string;
}

export interface IssueRecordNote {
  category: string;
  severity: 'High' | 'Medium' | 'Informational';
  explanation: string;
  handling: string;
}

export interface NormalizedFilingRecord {
  uid: string;
  sourceIndex: number;
  filingId: string;
  form: string;
  financialYear: string | null;
  parsedDate: ParsedSourceDate;
  reportedUnit: string | null;
  unitSupported: boolean;
  revenueSource: number | null;
  profitSource: number | null;
  revenueLakhs: number | null;
  profitLakhs: number | null;
  capitalInr: number | null;
  capitalLakhs: number | null;
  shares: number | null;
  raisedInr: number | null;
  raisedLakhs: number | null;
  lender: string | null;
  amountInr: number | null;
  amountCrore: number | null;
  amountLakhs: number | null;
  shareholders: number | null;
  directors: string[] | null;
  directorName: string | null;
  sourceNote: string | null;
  isDuplicate: boolean;
  duplicateOfUid: string | null;
  hasDuplicateSibling: boolean;
  isRevised: boolean;
  revisesId: string | null;
  isSuperseded: boolean;
  supersededById: string | null;
  isAmbiguousRevision: boolean;
  isMissingData: boolean;
  chronologyWarning: string | null;
  unusualMovementNote: string | null;
  issues: IssueRecordNote[];
  raw: RawSourceFiling;
}

export interface FinancialYearEntry {
  fy: string;
  fyDisplay: string;
  startYear: number;
  endYear: number;
  missing: boolean;
  record: NormalizedFilingRecord | null;
  originalSupersededRecord: NormalizedFilingRecord | null;
  revenueLakhs: number | null;
  profitLakhs: number | null;
  marginPct: number | null;
  revenueGrowthPct: number | null;
  profitGrowthPct: number | null;
  profitDeltaLakhs: number | null;
  priorFy: string | null;
  priorMissing: boolean;
  status: 'profitable' | 'loss' | 'break-even' | 'missing' | 'unavailable';
  isUnusualRevenueDrop: boolean;
  isRevised: boolean;
  hasDuplicate: boolean;
  isLatest: boolean;
}

export interface LoanConflictFinding {
  repayment: NormalizedFilingRecord;
  registration: NormalizedFilingRecord;
  lender: string;
  amountCrore: number;
  daysBefore: number;
}

export interface DirectorTransitionGroup {
  dateIso: string;
  dateFormattedLong: string;
  dateFormattedShort: string;
  departures: NormalizedFilingRecord[];
  appointments: NormalizedFilingRecord[];
}

export interface DetectedAnomaly {
  id: string;
  code:
    | 'DUPLICATE_FILING_ID'
    | 'REVISED_STATEMENT'
    | 'AMBIGUOUS_MULTIPLE_ACCOUNTS'
    | 'MISSING_FINANCIAL_YEAR'
    | 'LOAN_CHRONOLOGY_CONFLICT'
    | 'UNUSUAL_REVENUE_DROP'
    | 'MIXED_DATE_FORMATS'
    | 'INVALID_FILING_DATE'
    | 'UNSUPPORTED_FINANCIAL_UNIT'
    | 'DIRECTOR_TRANSITION';
  title: string;
  shortTitle: string;
  severity: 'high' | 'medium' | 'info';
  severityLabel: 'High' | 'Medium' | 'Informational';
  summary: string;
  referenceText: string;
  detectionRule: string;
  processingDecision: string;
  handlingResult: string;
  handlingTone: 'teal' | 'gold' | 'negative';
  statusTag: string;
  secondaryBadge?: {
    label: string;
    tone: 'positive' | 'muted';
  };
  affectedRecords: NormalizedFilingRecord[];
  duplicateMeta?: {
    canonical: NormalizedFilingRecord;
    duplicates: NormalizedFilingRecord[];
    differingFormats: boolean;
  };
  revisionMeta?: {
    fyDisplay: string;
    original: NormalizedFilingRecord;
    revised: NormalizedFilingRecord;
    revDeltaLakhs: number;
    profDeltaLakhs: number;
  };
  missingFyMeta?: {
    fy: string;
    fyDisplay: string;
    prevFyDisplay: string | null;
    nextFyDisplay: string | null;
  };
  loanConflictMeta?: LoanConflictFinding;
  unusualDropMeta?: {
    prevEntry: FinancialYearEntry;
    dropEntry: FinancialYearEntry;
    nextEntry: FinancialYearEntry | null;
  };
  mixedDateMeta?: {
    formats: DateFormatKind[];
    sampleRecords: NormalizedFilingRecord[];
  };
  directorMeta?: DirectorTransitionGroup;
}

export interface ProcessedCompanyDataset {
  sourceFileName: string;
  sourceNote: string;
  companyName: string;
  companyShortName: string;
  monogram: string;
  classification: string;
  referenceDateIso: string;
  incorporationRecord: NormalizedFilingRecord | null;
  incorporationYear: number | null;
  companyAgeYears: number | null;
  earliestValidYear: number | null;
  latestValidYear: number | null;
  totalSourceFilings: number;
  uniqueFilingIdsCount: number;
  duplicateRecordsCount: number;
  distinctCategories: string[];
  categoryCounts: Record<string, number>;
  records: NormalizedFilingRecord[];
  financialYears: FinancialYearEntry[];
  reportedFinancialYears: FinancialYearEntry[];
  missingFinancialYears: FinancialYearEntry[];
  latestFinancialYear: FinancialYearEntry | null;
  bestRevenueYear: FinancialYearEntry | null;
  bestProfitYear: FinancialYearEntry | null;
  profitableYearsCount: number;
  lossYearsCount: number;
  breakEvenYearsCount: number;
  missingYearsCount: number;
  corporateEventsCount: number;
  revisedFilingsCount: number;
  flaggedRecordsCount: number;
  dateFormatsUsed: DateFormatKind[];
  invalidDateRecords: NormalizedFilingRecord[];
  loanConflicts: LoanConflictFinding[];
  directorTransitions: DirectorTransitionGroup[];
  unusualRevenueDrop: {
    prevEntry: FinancialYearEntry;
    dropEntry: FinancialYearEntry;
    nextEntry: FinancialYearEntry | null;
  } | null;
  anomalies: DetectedAnomaly[];
  availableYears: string[];
  availableFys: string[];
}

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const MONTH_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const UNUSUAL_REVENUE_DROP_THRESHOLD_PCT = -50;
const REFERENCE_DATE_ISO = '2026-12-31';

export function formatFyDisplay(fy: string): string {
  return `FY ${fy.replace('-', '–')}`;
}

export function formatFyAscii(fy: string): string {
  return `FY ${fy}`;
}

export function parseSourceDate(raw: string | null | undefined): ParsedSourceDate {
  if (!raw || typeof raw !== 'string' || raw.trim() === '') {
    return {
      valid: false,
      ts: null,
      iso: null,
      year: null,
      month: null,
      day: null,
      format: 'UNKNOWN',
      formattedShort: 'Date unavailable',
      formattedLong: 'Date unavailable',
      original: typeof raw === 'string' && raw.trim() ? raw.trim() : 'Missing',
    };
  }

  const trimmed = raw.trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  const dmyMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);

  let y: number;
  let m: number;
  let d: number;
  let format: DateFormatKind;

  if (isoMatch) {
    y = parseInt(isoMatch[1], 10);
    m = parseInt(isoMatch[2], 10);
    d = parseInt(isoMatch[3], 10);
    format = 'YYYY-MM-DD';
  } else if (dmyMatch) {
    d = parseInt(dmyMatch[1], 10);
    m = parseInt(dmyMatch[2], 10);
    y = parseInt(dmyMatch[3], 10);
    format = 'DD/MM/YYYY';
  } else {
    return {
      valid: false,
      ts: null,
      iso: null,
      year: null,
      month: null,
      day: null,
      format: 'UNKNOWN',
      formattedShort: 'Date unavailable or invalid',
      formattedLong: 'Date unavailable or invalid',
      original: trimmed,
    };
  }

  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return {
      valid: false,
      ts: null,
      iso: null,
      year: null,
      month: null,
      day: null,
      format: 'UNKNOWN',
      formattedShort: 'Date unavailable or invalid',
      formattedLong: 'Date unavailable or invalid',
      original: trimmed,
    };
  }

  const dd = String(d).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  return {
    valid: true,
    ts: dt.getTime(),
    iso: `${y}-${mm}-${dd}`,
    year: y,
    month: m,
    day: d,
    format,
    formattedShort: `${dd} ${MONTH_SHORT[m - 1]} ${y}`,
    formattedLong: `${dd} ${MONTH_LONG[m - 1]} ${y}`,
    original: trimmed,
  };
}

function roundFinancial(value: number): number {
  return Math.round((value + Number.EPSILON) * 10000) / 10000;
}

function normalizeAmountToLakhs(
  value: number | null | undefined,
  unit: string | null | undefined,
): { amountLakhs: number | null; unitSupported: boolean } {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return { amountLakhs: null, unitSupported: unit ? isSupportedUnit(unit) : true };
  }
  if (!unit || typeof unit !== 'string') {
    return { amountLakhs: null, unitSupported: false };
  }
  switch (unit.trim().toLowerCase()) {
    case 'rupees':
    case 'rupee':
    case 'inr':
      return { amountLakhs: roundFinancial(value / 100000), unitSupported: true };
    case 'lakhs':
    case 'lakh':
      return { amountLakhs: roundFinancial(value), unitSupported: true };
    case 'crores':
    case 'crore':
      return { amountLakhs: roundFinancial(value * 100), unitSupported: true };
    default:
      return { amountLakhs: null, unitSupported: false };
  }
}

function isSupportedUnit(unit: string): boolean {
  const normalized = unit.trim().toLowerCase();
  return [
    'rupees',
    'rupee',
    'inr',
    'lakhs',
    'lakh',
    'crores',
    'crore',
  ].includes(normalized);
}

function parseFinancialYear(fy: string | null | undefined): { start: number; end: number } | null {
  if (!fy || typeof fy !== 'string') return null;
  const match = /^(\d{4})-(\d{2})$/.exec(fy.trim());
  if (!match) return null;
  const start = parseInt(match[1], 10);
  const endTwoDigit = parseInt(match[2], 10);
  const endCentury = Math.floor(start / 100) * 100;
  const end = endCentury + endTwoDigit;
  return { start, end: end < start ? end + 100 : end };
}

function formatFyFromStartYear(start: number): string {
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
}

function deriveMonogram(companyName: string): string {
  const words = companyName
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  if (words.length === 0) return 'CO';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function deriveCompanyShortName(companyName: string): string {
  return companyName
    .replace(/\s+Private\s+Limited$/i, '')
    .replace(/\s+Pvt\.?\s+Ltd\.?$/i, '')
    .replace(/\s+Limited$/i, '')
    .trim();
}

function deriveClassification(companyName: string): string {
  const isPvtLtd = /private\s+limited|pvt\.?\s+ltd\.?/i.test(companyName);
  const isPublicLtd = !isPvtLtd && /\blimited\b|\bltd\.?\b/i.test(companyName);
  const entityType = isPvtLtd ? 'Private Limited' : isPublicLtd ? 'Limited Company' : 'Company Record';

  const words = companyName
    .replace(/private\s+limited|pvt\.?\s+ltd\.?|limited|ltd\.?/gi, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const sectorWord = words.length >= 2 ? words[words.length - 1] : null;
  return sectorWord ? `${entityType} · ${sectorWord}` : entityType;
}

function isDuplicateEquivalent(a: NormalizedFilingRecord, b: NormalizedFilingRecord): boolean {
  return (
    a.form.toLowerCase() === b.form.toLowerCase() &&
    a.financialYear === b.financialYear &&
    a.parsedDate.iso === b.parsedDate.iso &&
    a.revenueLakhs === b.revenueLakhs &&
    a.profitLakhs === b.profitLakhs &&
    a.amountInr === b.amountInr &&
    a.shareholders === b.shareholders &&
    a.directorName === b.directorName
  );
}

function formatLakhsLabel(value: number): string {
  const abs = Math.abs(value).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${value < 0 ? '-' : ''}₹${abs}L`;
}

function formatLakhsFullLocal(value: number): string {
  const abs = Math.abs(value).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${value < 0 ? '-' : ''}₹${abs} Lakh`;
}

function capitalizeUnit(unit: string | null): string | null {
  if (!unit) return null;
  return unit.charAt(0).toUpperCase() + unit.slice(1).toLowerCase();
}

export function processFilingsDataset(
  dataset: RawDatasetFile,
  sourceFileName = 'filings.json',
): ProcessedCompanyDataset {
  const companyName = (dataset.company || '').trim() || 'Unknown Company';
  const sourceNote = (dataset.note || '').trim();
  const rawList = Array.isArray(dataset.filings) ? dataset.filings : [];

  // 1. Normalize each raw record without mutating the source payload
  const records: NormalizedFilingRecord[] = rawList.map((raw, idx) => {
    const filingId = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `MISSING_ID_${idx + 1}`;
    const form = typeof raw.form === 'string' && raw.form.trim() ? raw.form.trim() : 'Unknown';
    const financialYear =
      typeof raw.financial_year === 'string' && raw.financial_year.trim()
        ? raw.financial_year.trim()
        : null;
    const parsedDate = parseSourceDate(raw.filed);
    const reportedUnit =
      typeof raw.unit === 'string' && raw.unit.trim() ? raw.unit.trim().toLowerCase() : null;

    const revNorm =
      form.toLowerCase() === 'accounts'
        ? normalizeAmountToLakhs(raw.revenue, reportedUnit)
        : { amountLakhs: null, unitSupported: true };
    const profNorm =
      form.toLowerCase() === 'accounts'
        ? normalizeAmountToLakhs(raw.profit, reportedUnit)
        : { amountLakhs: null, unitSupported: true };

    const unitSupported = revNorm.unitSupported && profNorm.unitSupported;
    const capitalInr = typeof raw.capital_inr === 'number' && Number.isFinite(raw.capital_inr) ? raw.capital_inr : null;
    const raisedInr = typeof raw.raised_inr === 'number' && Number.isFinite(raw.raised_inr) ? raw.raised_inr : null;
    const amountInr = typeof raw.amount_inr === 'number' && Number.isFinite(raw.amount_inr) ? raw.amount_inr : null;

    const isMissingData =
      form.toLowerCase() === 'accounts' &&
      (revNorm.amountLakhs === null || profNorm.amountLakhs === null);

    return {
      uid: `${filingId}_${idx}`,
      sourceIndex: idx,
      filingId,
      form,
      financialYear,
      parsedDate,
      reportedUnit: capitalizeUnit(reportedUnit),
      unitSupported,
      revenueSource: typeof raw.revenue === 'number' ? raw.revenue : null,
      profitSource: typeof raw.profit === 'number' ? raw.profit : null,
      revenueLakhs: revNorm.amountLakhs,
      profitLakhs: profNorm.amountLakhs,
      capitalInr,
      capitalLakhs: capitalInr !== null ? roundFinancial(capitalInr / 100000) : null,
      shares: typeof raw.shares === 'number' && Number.isFinite(raw.shares) ? raw.shares : null,
      raisedInr,
      raisedLakhs: raisedInr !== null ? roundFinancial(raisedInr / 100000) : null,
      lender: typeof raw.lender === 'string' && raw.lender.trim() ? raw.lender.trim() : null,
      amountInr,
      amountCrore: amountInr !== null ? roundFinancial(amountInr / 10000000) : null,
      amountLakhs: amountInr !== null ? roundFinancial(amountInr / 100000) : null,
      shareholders:
        typeof raw.shareholders === 'number' && Number.isFinite(raw.shareholders)
          ? raw.shareholders
          : null,
      directors: Array.isArray(raw.directors)
        ? raw.directors.filter((d): d is string => typeof d === 'string' && d.trim().length > 0)
        : null,
      directorName: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : null,
      sourceNote: typeof raw.note === 'string' && raw.note.trim() ? raw.note.trim() : null,
      isDuplicate: false,
      duplicateOfUid: null,
      hasDuplicateSibling: false,
      isRevised: false,
      revisesId: null,
      isSuperseded: false,
      supersededById: null,
      isAmbiguousRevision: false,
      isMissingData,
      chronologyWarning: null,
      unusualMovementNote: null,
      issues: [],
      raw,
    };
  });

  // 2. Duplicate detection (group by non-empty filingId)
  const idGroups = new Map<string, NormalizedFilingRecord[]>();
  for (const rec of records) {
    if (rec.filingId.startsWith('MISSING_ID_')) continue;
    const list = idGroups.get(rec.filingId) ?? [];
    list.push(rec);
    idGroups.set(rec.filingId, list);
  }

  const anomalies: DetectedAnomaly[] = [];

  for (const [filingId, group] of idGroups.entries()) {
    if (group.length < 2) continue;
    const canonical = group[0];
    const duplicates = group.slice(1).filter((candidate) => isDuplicateEquivalent(canonical, candidate));
    if (duplicates.length === 0) continue;

    canonical.hasDuplicateSibling = true;
    const formats = Array.from(new Set(group.map((g) => g.parsedDate.original)));
    const differingFormats = new Set(group.map((g) => g.parsedDate.format)).size > 1;
    const fyText = canonical.financialYear ? ` for ${formatFyDisplay(canonical.financialYear)}` : '';

    canonical.issues.push({
      category: differingFormats
        ? 'Duplicate Filing Identifier & Mixed Date Format'
        : 'Duplicate Filing Identifier',
      severity: 'High',
      explanation: differingFormats
        ? `Duplicate filing identifier ${filingId} detected with differing date formats (${formats.join(' vs ')}).`
        : `Duplicate filing identifier ${filingId} appears ${group.length} times with identical normalized values.`,
      handling: 'Canonical record retained for financial series; duplicate preserved in source ledger.',
    });

    for (const dup of duplicates) {
      dup.isDuplicate = true;
      dup.duplicateOfUid = canonical.uid;
      dup.issues.push({
        category: 'Duplicate Filing Identifier',
        severity: 'High',
        explanation: 'Duplicate filing identifier detected. Both source records are preserved for traceability.',
        handling: 'Preserved in audit ledger; excluded from double-counting in financial metrics.',
      });
    }

    const finSnippet =
      canonical.revenueLakhs !== null && canonical.profitLakhs !== null
        ? `identical revenue (${formatLakhsLabel(canonical.revenueLakhs)}) & profit (${formatLakhsLabel(canonical.profitLakhs)})`
        : 'identical source values';

    anomalies.push({
      id: `dup-${filingId.toLowerCase()}`,
      code: 'DUPLICATE_FILING_ID',
      title: 'Duplicate Filing Detected',
      shortTitle: 'Duplicate Filing Identifier',
      severity: 'high',
      severityLabel: 'High',
      summary: `The filing identifier ${filingId} appears ${group.length} times${fyText} with identical values${
        differingFormats ? ' but different date formats' : ''
      }.`,
      referenceText: canonical.financialYear
        ? `${filingId} · ${formatFyDisplay(canonical.financialYear)}`
        : filingId,
      detectionRule: `Matching filing ID (${filingId}), ${finSnippet}${
        differingFormats ? `, differing date representations (${formats.join(' vs ')})` : ''
      }.`,
      processingDecision: `One canonical record is retained${
        canonical.financialYear ? ` for ${formatFyDisplay(canonical.financialYear)} metrics` : ''
      } to prevent double counting.`,
      handlingResult: 'Canonical record active; duplicate source entry preserved in Filing History.',
      handlingTone: 'teal',
      statusTag: 'Preserved in Audit',
      secondaryBadge: {
        label: 'Duplicate record preserved',
        tone: 'positive',
      },
      affectedRecords: [canonical, ...duplicates],
      duplicateMeta: {
        canonical,
        duplicates,
        differingFormats,
      },
    });
  }

  // 3. Revision resolution for Accounts filings by financial year
  const accountsByFy = new Map<string, NormalizedFilingRecord[]>();
  for (const rec of records) {
    if (rec.isDuplicate) continue;
    if (rec.form.toLowerCase() !== 'accounts' || !rec.financialYear) continue;
    const list = accountsByFy.get(rec.financialYear) ?? [];
    list.push(rec);
    accountsByFy.set(rec.financialYear, list);
  }

  const primaryByFy = new Map<string, NormalizedFilingRecord>();
  const supersededByFy = new Map<string, NormalizedFilingRecord>();

  for (const [fy, group] of accountsByFy.entries()) {
    if (group.length === 1) {
      primaryByFy.set(fy, group[0]);
      continue;
    }

    const sorted = [...group].sort((a, b) => (a.parsedDate.ts ?? 0) - (b.parsedDate.ts ?? 0));
    const revisedCandidates = sorted.filter((rec) =>
      (rec.sourceNote ?? '').toLowerCase().includes('revised'),
    );

    if (revisedCandidates.length === 1) {
      const revised = revisedCandidates[0];
      const originals = sorted.filter((rec) => rec.uid !== revised.uid);
      const original = originals[0];
      revised.isRevised = true;
      revised.revisesId = original.filingId;
      original.isSuperseded = true;
      original.supersededById = revised.filingId;

      primaryByFy.set(fy, revised);
      supersededByFy.set(fy, original);

      original.issues.push({
        category: 'Superseded Financial Statement',
        severity: 'Informational',
        explanation: `Original ${formatFyDisplay(fy)} filing superseded by revised statement ${revised.filingId}${
          revised.revenueLakhs !== null && revised.profitLakhs !== null
            ? ` (Revenue ${formatLakhsLabel(revised.revenueLakhs)}, Profit ${formatLakhsLabel(revised.profitLakhs)})`
            : ''
        }.`,
        handling: `Retained for historical reference; ${revised.filingId} is used for primary calculations.`,
      });

      const revDelta =
        revised.revenueLakhs !== null && original.revenueLakhs !== null
          ? roundFinancial(revised.revenueLakhs - original.revenueLakhs)
          : 0;
      const profDelta =
        revised.profitLakhs !== null && original.profitLakhs !== null
          ? roundFinancial(revised.profitLakhs - original.profitLakhs)
          : 0;

      anomalies.push({
        id: `revised-${fy}`,
        code: 'REVISED_STATEMENT',
        title: 'Revised Financial Statement',
        shortTitle: 'Revised Financial Statement',
        severity: 'high',
        severityLabel: 'High',
        summary: `Two financial statements are available for the same financial year (${formatFyDisplay(fy)}) with different reported figures.`,
        referenceText: `${formatFyDisplay(fy)} · ${original.filingId} → ${revised.filingId}`,
        detectionRule: `Multiple Accounts filings for ${formatFyDisplay(fy)} with variance of ${
          revDelta >= 0 ? '+' : ''
        }${formatLakhsLabel(revDelta)} revenue and ${profDelta >= 0 ? '+' : ''}${formatLakhsLabel(profDelta)} profit.`,
        processingDecision: `The revised filing (${revised.filingId}) is selected as the primary record for financial calculations.`,
        handlingResult: `${revised.filingId} drives Overview & Performance metrics; ${original.filingId} remains preserved for comparison.`,
        handlingTone: 'teal',
        statusTag: 'Revised Primary',
        affectedRecords: [original, revised],
        revisionMeta: {
          fyDisplay: formatFyDisplay(fy),
          original,
          revised,
          revDeltaLakhs: revDelta,
          profDeltaLakhs: profDelta,
        },
      });
    } else {
      // Ambiguous multiple statements — select latest valid date and flag
      const chosen = sorted[sorted.length - 1];
      primaryByFy.set(fy, chosen);
      for (const rec of sorted) {
        rec.isAmbiguousRevision = true;
      }
      anomalies.push({
        id: `ambiguous-${fy}`,
        code: 'AMBIGUOUS_MULTIPLE_ACCOUNTS',
        title: 'Multiple Account Filings Detected',
        shortTitle: 'Multiple Account Filings',
        severity: 'medium',
        severityLabel: 'Medium',
        summary: `Multiple Accounts filings exist for ${formatFyDisplay(fy)} without an explicit revision marker.`,
        referenceText: `${formatFyDisplay(fy)} · ${sorted.map((s) => s.filingId).join(' / ')}`,
        detectionRule: `${sorted.length} Accounts records found for ${formatFyDisplay(fy)} without an explicit Revised note.`,
        processingDecision: `Selected latest dated record (${chosen.filingId}) for series display while flagging ambiguity.`,
        handlingResult: 'All statements remain preserved in Filing History for manual review.',
        handlingTone: 'gold',
        statusTag: 'Ambiguous Revision',
        affectedRecords: sorted,
      });
    }
  }

  // 4. Build continuous financial-year series & detect missing FYs
  const parsedFyStarts = Array.from(primaryByFy.keys())
    .map((fy) => parseFinancialYear(fy))
    .filter((p): p is { start: number; end: number } => p !== null)
    .sort((a, b) => a.start - b.start);

  const financialYears: FinancialYearEntry[] = [];
  if (parsedFyStarts.length > 0) {
    const minStart = parsedFyStarts[0].start;
    const maxStart = parsedFyStarts[parsedFyStarts.length - 1].start;

    for (let start = minStart; start <= maxStart; start += 1) {
      const fy = formatFyFromStartYear(start);
      const record = primaryByFy.get(fy) ?? null;
      const originalSupersededRecord = supersededByFy.get(fy) ?? null;
      const missing = record === null;

      const revenueLakhs = record?.revenueLakhs ?? null;
      const profitLakhs = record?.profitLakhs ?? null;
      const marginPct =
        revenueLakhs !== null && revenueLakhs !== 0 && profitLakhs !== null
          ? roundFinancial((profitLakhs / revenueLakhs) * 100)
          : null;

      const status: FinancialYearEntry['status'] = missing
        ? 'missing'
        : profitLakhs === null
          ? 'unavailable'
          : profitLakhs > 0
            ? 'profitable'
            : profitLakhs < 0
              ? 'loss'
              : 'break-even';

      financialYears.push({
        fy,
        fyDisplay: formatFyDisplay(fy),
        startYear: start,
        endYear: start + 1,
        missing,
        record,
        originalSupersededRecord,
        revenueLakhs,
        profitLakhs,
        marginPct,
        revenueGrowthPct: null,
        profitGrowthPct: null,
        profitDeltaLakhs: null,
        priorFy: start > minStart ? formatFyFromStartYear(start - 1) : null,
        priorMissing: false,
        status,
        isUnusualRevenueDrop: false,
        isRevised: Boolean(record?.isRevised),
        hasDuplicate: Boolean(record?.hasDuplicateSibling),
        isLatest: start === maxStart,
      });
    }
  }

  // 5. Compute consecutive-year growth & detect unusual revenue drops
  let unusualRevenueDrop: ProcessedCompanyDataset['unusualRevenueDrop'] = null;

  for (let i = 0; i < financialYears.length; i += 1) {
    const cur = financialYears[i];
    if (i === 0 || cur.missing) continue;
    const prev = financialYears[i - 1];
    if (prev.missing) {
      cur.priorMissing = true;
      continue;
    }

    if (
      prev.revenueLakhs !== null &&
      prev.revenueLakhs !== 0 &&
      cur.revenueLakhs !== null
    ) {
      cur.revenueGrowthPct = roundFinancial(
        ((cur.revenueLakhs - prev.revenueLakhs) / Math.abs(prev.revenueLakhs)) * 100,
      );
    }

    if (prev.profitLakhs !== null && cur.profitLakhs !== null) {
      cur.profitDeltaLakhs = roundFinancial(cur.profitLakhs - prev.profitLakhs);
      if (prev.profitLakhs > 0 && cur.profitLakhs > 0) {
        cur.profitGrowthPct = roundFinancial(
          ((cur.profitLakhs - prev.profitLakhs) / prev.profitLakhs) * 100,
        );
      }
    }

    if (
      cur.revenueGrowthPct !== null &&
      cur.revenueGrowthPct <= UNUSUAL_REVENUE_DROP_THRESHOLD_PCT
    ) {
      cur.isUnusualRevenueDrop = true;
      const nextEntry = i + 1 < financialYears.length && !financialYears[i + 1].missing
        ? financialYears[i + 1]
        : null;

      if (!unusualRevenueDrop) {
        unusualRevenueDrop = { prevEntry: prev, dropEntry: cur, nextEntry };
      }

      if (cur.record) {
        cur.record.unusualMovementNote = `Unusual revenue movement (${cur.revenueGrowthPct.toFixed(2)}% vs ${prev.fyDisplay}); preserved as reported.`;
        cur.record.issues.push({
          category: 'Unusual Revenue Movement',
          severity: 'High',
          explanation: `Reported revenue decreased by ${cur.revenueGrowthPct.toFixed(2)}% from ${prev.fyDisplay} (${formatLakhsLabel(prev.revenueLakhs ?? 0)}) to ${cur.fyDisplay} (${formatLakhsLabel(cur.revenueLakhs ?? 0)}).`,
          handling: 'Preserved as reported without altering source values.',
        });
      }
    }
  }

  // Emit missing financial year anomalies
  const missingFinancialYears = financialYears.filter((f) => f.missing);
  for (let i = 0; i < missingFinancialYears.length; i += 1) {
    const gap = missingFinancialYears[i];
    const idx = financialYears.findIndex((f) => f.fy === gap.fy);
    const prevFyDisplay = idx > 0 ? financialYears[idx - 1].fyDisplay : null;
    const nextFyDisplay = idx < financialYears.length - 1 ? financialYears[idx + 1].fyDisplay : null;

    anomalies.push({
      id: `missing-fy-${gap.fy}`,
      code: 'MISSING_FINANCIAL_YEAR',
      title: 'Missing Financial Year',
      shortTitle: 'Missing Financial Year',
      severity: 'medium',
      severityLabel: 'Medium',
      summary: `No Accounts filing is present for ${gap.fyDisplay}${
        prevFyDisplay && nextFyDisplay ? ` between ${prevFyDisplay} and ${nextFyDisplay}` : ''
      }.`,
      referenceText: gap.fyDisplay,
      detectionRule: `Financial history sequence contains a gap; no revenue or profit figures exist for ${gap.fyDisplay}.`,
      processingDecision: `${gap.fyDisplay} is marked as unavailable. No values are interpolated or treated as zero.`,
      handlingResult: 'Charts show a dashed gap; YoY growth is omitted across the missing year.',
      handlingTone: 'gold',
      statusTag: 'Gap Preserved',
      secondaryBadge: {
        label: 'Data Gap Preserved',
        tone: 'muted',
      },
      affectedRecords: [],
      missingFyMeta: {
        fy: gap.fy,
        fyDisplay: gap.fyDisplay,
        prevFyDisplay,
        nextFyDisplay,
      },
    });
  }

  // 6. Loan chronology check (repayment dated before registration for same lender & amount)
  const loanRegistrations = records.filter(
    (r) => !r.isDuplicate && r.form.toLowerCase() === 'loan registered' && r.parsedDate.valid,
  );
  const loanRepayments = records.filter(
    (r) => !r.isDuplicate && r.form.toLowerCase() === 'loan repaid' && r.parsedDate.valid,
  );

  const loanConflicts: LoanConflictFinding[] = [];
  for (const rep of loanRepayments) {
    const match = loanRegistrations.find(
      (reg) =>
        reg.lender !== null &&
        rep.lender !== null &&
        reg.lender.toLowerCase() === rep.lender.toLowerCase() &&
        reg.amountInr !== null &&
        rep.amountInr !== null &&
        reg.amountInr === rep.amountInr &&
        rep.parsedDate.ts !== null &&
        reg.parsedDate.ts !== null &&
        rep.parsedDate.ts < reg.parsedDate.ts,
    );
    if (!match || rep.parsedDate.ts === null || match.parsedDate.ts === null) continue;

    const daysBefore = Math.round((match.parsedDate.ts - rep.parsedDate.ts) / 86400000);
    const conflict: LoanConflictFinding = {
      repayment: rep,
      registration: match,
      lender: match.lender ?? 'Lender',
      amountCrore: match.amountCrore ?? 0,
      daysBefore,
    };
    loanConflicts.push(conflict);

    const warning = 'Chronological inconsistency detected: repayment is dated before loan registration.';
    rep.chronologyWarning = warning;
    match.chronologyWarning = warning;

    rep.issues.push({
      category: 'Loan Chronology Inconsistency',
      severity: 'High',
      explanation: `Loan repayment record (${rep.parsedDate.formattedLong}) is dated earlier than loan registration ${match.filingId} (${match.parsedDate.formattedLong}).`,
      handling: 'Both original dates are preserved without reordering or claiming successful repayment.',
    });
    match.issues.push({
      category: 'Loan Chronology Inconsistency',
      severity: 'High',
      explanation: `Loan registration (${match.parsedDate.formattedLong}) is dated after the corresponding repayment record ${rep.filingId} (${rep.parsedDate.formattedLong}).`,
      handling: 'Preserved with chronology warning for compliance review.',
    });

    anomalies.push({
      id: `loan-conflict-${rep.filingId.toLowerCase()}-${match.filingId.toLowerCase()}`,
      code: 'LOAN_CHRONOLOGY_CONFLICT',
      title: 'Loan Chronology Inconsistency',
      shortTitle: 'Loan Chronology Inconsistency',
      severity: 'high',
      severityLabel: 'High',
      summary: `The ${conflict.lender} (₹${conflict.amountCrore.toFixed(2)} Crore) repayment record is dated earlier than the corresponding loan registration record.`,
      referenceText: `${rep.filingId} / ${match.filingId}`,
      detectionRule: `Reported repayment date (${rep.parsedDate.formattedShort}) precedes loan registration date (${match.parsedDate.formattedShort}) for ${conflict.lender} ₹${conflict.amountCrore.toFixed(2)} Cr.`,
      processingDecision: 'Both original dates are preserved without assuming the loan was successfully repaid.',
      handlingResult: `Chronological inconsistency flagged for verification across ${rep.filingId} and ${match.filingId}.`,
      handlingTone: 'negative',
      statusTag: 'Flagged for Review',
      affectedRecords: [match, rep],
      loanConflictMeta: conflict,
    });
  }

  // Emit unusual revenue movement anomaly after loan conflict to match Stitch ordering
  if (unusualRevenueDrop) {
    const { prevEntry, dropEntry, nextEntry } = unusualRevenueDrop;
    const scaleNote =
      prevEntry.record?.reportedUnit &&
      dropEntry.record?.reportedUnit &&
      prevEntry.record.reportedUnit !== dropEntry.record.reportedUnit
        ? ` between ${prevEntry.record.filingId} (${prevEntry.record.reportedUnit.toLowerCase()}) and ${dropEntry.record.filingId} (${dropEntry.record.reportedUnit.toLowerCase()})`
        : '';

    anomalies.push({
      id: `unusual-revenue-${dropEntry.fy}`,
      code: 'UNUSUAL_REVENUE_DROP',
      title: 'Unusual Revenue Movement',
      shortTitle: 'Unusual Revenue Movement',
      severity: 'high',
      severityLabel: 'High',
      summary: `Reported revenue decreased substantially between ${prevEntry.fyDisplay} (${formatLakhsFullLocal(prevEntry.revenueLakhs ?? 0)}) and ${dropEntry.fyDisplay} (${formatLakhsFullLocal(dropEntry.revenueLakhs ?? 0)}) — approximately ${(dropEntry.revenueGrowthPct ?? 0).toFixed(1)}%.`,
      referenceText: `${prevEntry.fyDisplay} → ${dropEntry.fy.replace('-', '–')}`,
      detectionRule: `Consecutive-year revenue variance of ${(dropEntry.revenueGrowthPct ?? 0).toFixed(2)}%${scaleNote}.`,
      processingDecision: 'Original reported figures are preserved without automatically classifying the filing as incorrect.',
      handlingResult: nextEntry
        ? `Highlighted for investigation alongside ${nextEntry.fyDisplay} recovery.`
        : 'Highlighted for investigation based on the reported year-over-year change.',
      handlingTone: 'gold',
      statusTag: 'Flagged in Series',
      affectedRecords: dropEntry.record ? [dropEntry.record] : [],
      unusualDropMeta: unusualRevenueDrop,
    });
  }

  // 7. Mixed date format detection
  const formatSet = new Set<DateFormatKind>();
  const nonIsoRecords: NormalizedFilingRecord[] = [];
  for (const rec of records) {
    if (rec.parsedDate.valid && rec.parsedDate.format !== 'UNKNOWN') {
      formatSet.add(rec.parsedDate.format);
      if (rec.parsedDate.format !== 'YYYY-MM-DD') {
        nonIsoRecords.push(rec);
      }
    }
  }
  const dateFormatsUsed = Array.from(formatSet);
  if (dateFormatsUsed.length > 1) {
    const sample = nonIsoRecords[0];
    const isoCounterpart = sample
      ? records.find(
          (r) =>
            r.uid !== sample.uid &&
            r.parsedDate.format === 'YYYY-MM-DD' &&
            r.parsedDate.iso === sample.parsedDate.iso,
        )
      : undefined;

    anomalies.push({
      id: 'mixed-date-formats',
      code: 'MIXED_DATE_FORMATS',
      title: 'Mixed Date Formats',
      shortTitle: 'Mixed Date Formats',
      severity: 'medium',
      severityLabel: 'Medium',
      summary: 'The dataset contains filing dates in multiple formats, which can affect chronological sorting and event generation.',
      referenceText: dateFormatsUsed.join(' & '),
      detectionRule: sample
        ? `Detected ${sample.parsedDate.original} (${sample.parsedDate.format}) alongside ISO ${
            isoCounterpart ? isoCounterpart.parsedDate.original : 'dates'
          } (YYYY-MM-DD)${sample.filingId ? ` in ${sample.filingId} records` : ''}.`
        : `Multiple date formats detected: ${dateFormatsUsed.join(', ')}.`,
      processingDecision: 'Supported dates are parsed into a consistent internal ISO date format; unparseable dates are flagged.',
      handlingResult: 'Timeline sorting uses normalized ISO dates while preserving original strings.',
      handlingTone: 'teal',
      statusTag: 'Normalised Internally',
      affectedRecords: nonIsoRecords,
      mixedDateMeta: {
        formats: dateFormatsUsed,
        sampleRecords: nonIsoRecords,
      },
    });
  }

  // 8. Invalid date & unsupported unit checks (only emit if triggered)
  const invalidDateRecords = records.filter((r) => !r.parsedDate.valid);
  if (invalidDateRecords.length > 0) {
    anomalies.push({
      id: 'invalid-dates',
      code: 'INVALID_FILING_DATE',
      title: 'Invalid or Missing Filing Dates',
      shortTitle: 'Invalid Filing Dates',
      severity: 'medium',
      severityLabel: 'Medium',
      summary: `${invalidDateRecords.length} filing record(s) contain unparseable or missing filing dates.`,
      referenceText: invalidDateRecords.map((r) => r.filingId).join(', '),
      detectionRule: 'Filing date string failed YYYY-MM-DD and DD/MM/YYYY calendar validation.',
      processingDecision: 'Original date text is retained; records are excluded from chronological sorting.',
      handlingResult: 'Displayed separately in undated/invalid-date section.',
      handlingTone: 'gold',
      statusTag: 'Excluded from Sort',
      affectedRecords: invalidDateRecords,
    });
  }

  const unsupportedUnitRecords = records.filter((r) => !r.unitSupported);
  if (unsupportedUnitRecords.length > 0) {
    anomalies.push({
      id: 'unsupported-units',
      code: 'UNSUPPORTED_FINANCIAL_UNIT',
      title: 'Unsupported Financial Unit',
      shortTitle: 'Unsupported Financial Unit',
      severity: 'high',
      severityLabel: 'High',
      summary: `${unsupportedUnitRecords.length} Accounts record(s) use an unsupported financial unit.`,
      referenceText: unsupportedUnitRecords.map((r) => r.filingId).join(', '),
      detectionRule: 'Source unit is outside the supported set (rupees, lakhs, crores).',
      processingDecision: 'Amounts are not converted or guessed; raw values remain preserved.',
      handlingResult: 'Excluded from normalized numeric calculations.',
      handlingTone: 'negative',
      statusTag: 'Flagged for Review',
      affectedRecords: unsupportedUnitRecords,
    });
  }

  // 9. Director transitions (same-day departures & appointments kept separate in timeline)
  const dirByDate = new Map<string, DirectorTransitionGroup>();
  for (const rec of records) {
    if (rec.isDuplicate || !rec.parsedDate.valid || !rec.parsedDate.iso) continue;
    const formLower = rec.form.toLowerCase();
    if (formLower !== 'director left' && formLower !== 'director joined') continue;
    const existing = dirByDate.get(rec.parsedDate.iso) ?? {
      dateIso: rec.parsedDate.iso,
      dateFormattedLong: rec.parsedDate.formattedLong,
      dateFormattedShort: rec.parsedDate.formattedShort,
      departures: [],
      appointments: [],
    };
    if (formLower === 'director left') existing.departures.push(rec);
    else existing.appointments.push(rec);
    dirByDate.set(rec.parsedDate.iso, existing);
  }

  const directorTransitions = Array.from(dirByDate.values()).filter(
    (g) => g.departures.length > 0 || g.appointments.length > 0,
  );

  for (const grp of directorTransitions) {
    const allRecs = [...grp.departures, ...grp.appointments];
    const depNames = grp.departures.map((r) => r.directorName ?? 'Director').join(', ');
    const appNames = grp.appointments.map((r) => r.directorName ?? 'Director').join(', ');
    const refIds = allRecs.map((r) => r.filingId).join('/');

    anomalies.push({
      id: `director-${grp.dateIso}`,
      code: 'DIRECTOR_TRANSITION',
      title: 'Director Changes',
      shortTitle: 'Director Changes',
      severity: 'info',
      severityLabel: 'Informational',
      summary:
        grp.departures.length > 0 && grp.appointments.length > 0
          ? `${allRecs.length} director-related changes are recorded on ${grp.dateFormattedLong}: departure of ${depNames} and appointment of ${appNames}.`
          : `Director change recorded on ${grp.dateFormattedLong}.`,
      referenceText: `${grp.dateFormattedShort} · ${refIds}`,
      detectionRule: `${
        grp.departures.length > 0 && grp.appointments.length > 0 ? 'Same-day board departure' : 'Board change'
      } (${allRecs.map((r) => r.filingId).join(', ')}) on ${grp.dateIso}.`,
      processingDecision: 'Both events are preserved separately without inferring ownership changes or relationships.',
      handlingResult: 'Displayed as distinct governance milestones in Company Timeline.',
      handlingTone: 'teal',
      statusTag: 'Tracked Separately',
      affectedRecords: allRecs,
      directorMeta: grp,
    });
  }

  // 10. Aggregate summary metrics
  const categoryCounts: Record<string, number> = {};
  const distinctCategories: string[] = [];
  const uniqueIds = new Set<string>();
  const yearsSet = new Set<number>();
  const fySet = new Set<string>();
  let corporateEventsCount = 0;

  for (const rec of records) {
    uniqueIds.add(rec.filingId);
    if (categoryCounts[rec.form] === undefined) {
      distinctCategories.push(rec.form);
      categoryCounts[rec.form] = 0;
    }
    categoryCounts[rec.form] += 1;
    if (rec.parsedDate.valid && rec.parsedDate.year !== null) {
      yearsSet.add(rec.parsedDate.year);
    }
    if (rec.financialYear) {
      fySet.add(rec.financialYear);
    }
    if (
      [
        'incorporation',
        'director joined',
        'director left',
        'share allotment',
        'loan registered',
        'loan repaid',
      ].includes(rec.form.toLowerCase())
    ) {
      corporateEventsCount += 1;
    }
  }

  const incorporationRecord =
    records.find((r) => r.form.toLowerCase() === 'incorporation') ?? null;
  const incorporationYear = incorporationRecord?.parsedDate.year ?? null;
  const refParsed = parseSourceDate(REFERENCE_DATE_ISO);
  const companyAgeYears =
    incorporationRecord?.parsedDate.ts !== null &&
    incorporationRecord?.parsedDate.ts !== undefined &&
    refParsed.ts !== null
      ? Math.floor((refParsed.ts - incorporationRecord.parsedDate.ts) / (365.25 * 24 * 3600 * 1000))
      : null;

  const sortedYears = Array.from(yearsSet).sort((a, b) => a - b);
  const reportedFinancialYears = financialYears.filter((f) => !f.missing);
  const latestFinancialYear =
    reportedFinancialYears.length > 0
      ? reportedFinancialYears[reportedFinancialYears.length - 1]
      : null;

  const bestRevenueYear = reportedFinancialYears.reduce<FinancialYearEntry | null>((best, cur) => {
    if (cur.revenueLakhs === null) return best;
    if (!best || best.revenueLakhs === null || cur.revenueLakhs > best.revenueLakhs) return cur;
    return best;
  }, null);

  const bestProfitYear = reportedFinancialYears.reduce<FinancialYearEntry | null>((best, cur) => {
    if (cur.profitLakhs === null) return best;
    if (!best || best.profitLakhs === null || cur.profitLakhs > best.profitLakhs) return cur;
    return best;
  }, null);

  return {
    sourceFileName,
    sourceNote,
    companyName,
    companyShortName: deriveCompanyShortName(companyName),
    monogram: deriveMonogram(companyName),
    classification: deriveClassification(companyName),
    referenceDateIso: REFERENCE_DATE_ISO,
    incorporationRecord,
    incorporationYear,
    companyAgeYears,
    earliestValidYear: sortedYears.length > 0 ? sortedYears[0] : null,
    latestValidYear: sortedYears.length > 0 ? sortedYears[sortedYears.length - 1] : null,
    totalSourceFilings: records.length,
    uniqueFilingIdsCount: uniqueIds.size,
    duplicateRecordsCount: records.filter((r) => r.isDuplicate).length,
    distinctCategories,
    categoryCounts,
    records,
    financialYears,
    reportedFinancialYears,
    missingFinancialYears,
    latestFinancialYear,
    bestRevenueYear,
    bestProfitYear,
    profitableYearsCount: reportedFinancialYears.filter((f) => f.status === 'profitable').length,
    lossYearsCount: reportedFinancialYears.filter((f) => f.status === 'loss').length,
    breakEvenYearsCount: reportedFinancialYears.filter((f) => f.status === 'break-even').length,
    missingYearsCount: missingFinancialYears.length,
    corporateEventsCount,
    revisedFilingsCount: records.filter((r) => r.isRevised).length,
    flaggedRecordsCount: records.filter((r) => r.isDuplicate || r.issues.length > 0).length,
    dateFormatsUsed,
    invalidDateRecords,
    loanConflicts,
    directorTransitions,
    unusualRevenueDrop,
    anomalies,
    availableYears: sortedYears.map(String),
    availableFys: Array.from(fySet).sort(),
  };
}

export const PROCESSED_COMPANY_DATASET: ProcessedCompanyDataset = processFilingsDataset(
  rawFilingsJson as RawDatasetFile,
  'filings.json',
);
