import { formatFyDisplay, type ProcessedCompanyDataset } from '../services/filingsEngine';
import type { CompanyProfilePagePayload, ProfileCategoryCount } from '../types/company';

const CATEGORY_STYLE_MAP: Array<{
  key: string;
  label: string;
  barColor: string;
  textColor: string;
}> = [
  {
    key: 'Incorporation',
    label: 'Incorporation',
    barColor: 'bg-gold-accent',
    textColor: 'text-gold-accent',
  },
  {
    key: 'Accounts',
    label: 'Accounts',
    barColor: 'bg-teal-accent',
    textColor: 'text-teal-accent',
  },
  {
    key: 'Annual return',
    label: 'Annual Return',
    barColor: 'bg-gold-highlight',
    textColor: 'text-gold-highlight',
  },
  {
    key: 'Share allotment',
    label: 'Share Allotment',
    barColor: 'bg-teal-deep',
    textColor: 'text-teal-accent',
  },
  {
    key: 'Loan registered',
    label: 'Loan Registered',
    barColor: 'bg-brown-warm',
    textColor: 'text-text-primary',
  },
  {
    key: 'Loan repaid',
    label: 'Loan Repaid',
    barColor: 'bg-status-warning',
    textColor: 'text-gold-accent',
  },
  {
    key: 'Director joined',
    label: 'Director Joined',
    barColor: 'bg-status-positive',
    textColor: 'text-status-positive',
  },
  {
    key: 'Director left',
    label: 'Director Left',
    barColor: 'bg-status-negative',
    textColor: 'text-status-negative',
  },
];

function buildCategoryCounts(ds: ProcessedCompanyDataset): ProfileCategoryCount[] {
  const total = ds.totalSourceFilings;
  const result: ProfileCategoryCount[] = [];

  for (const def of CATEGORY_STYLE_MAP) {
    const count = ds.categoryCounts[def.key] ?? 0;
    if (count === 0) continue;
    result.push({
      key: def.key,
      label: def.label,
      count,
      widthPct: total > 0 ? Number(((count / total) * 100).toFixed(2)) : 0,
      barColor: def.barColor,
      textColor: def.textColor,
    });
  }

  // Include any unknown/unclassified categories present in filings.json
  for (const cat of ds.distinctCategories) {
    if (CATEGORY_STYLE_MAP.some((d) => d.key === cat)) continue;
    const count = ds.categoryCounts[cat] ?? 0;
    result.push({
      key: cat,
      label: cat,
      count,
      widthPct: total > 0 ? Number(((count / total) * 100).toFixed(2)) : 0,
      barColor: 'bg-text-muted',
      textColor: 'text-text-secondary',
    });
  }

  return result;
}

export function buildCompanyProfilePayload(
  ds: ProcessedCompanyDataset,
): CompanyProfilePagePayload {
  const firstFy = ds.financialYears[0];
  const lastFy = ds.financialYears[ds.financialYears.length - 1];
  const missingList = ds.missingFinancialYears.map((m) => m.fyDisplay).join(', ');
  const lossList = ds.reportedFinancialYears
    .filter((f) => f.status === 'loss')
    .map((f) => f.fyDisplay);
  const convertedFys = ds.reportedFinancialYears
    .filter((f) => f.record?.reportedUnit && f.record.reportedUnit !== 'Lakhs')
    .map((f) => `${f.record!.reportedUnit} (${f.fyDisplay})`);
  const dupIds = ds.anomalies
    .filter((a) => a.code === 'DUPLICATE_FILING_ID')
    .map((a) => a.duplicateMeta?.canonical.filingId)
    .filter(Boolean)
    .join(', ');

  const fyCoverageValue =
    firstFy && lastFy
      ? `${ds.reportedFinancialYears.length} (${firstFy.fyDisplay} to ${lastFy.fy.replace('-', '–')}${
          missingList ? `; ${missingList.replace('FY ', '')} missing` : ''
        })`
      : String(ds.reportedFinancialYears.length);

  return {
    datasetName: `Dataset: ${ds.sourceFileName}`,
    headerStatus: `Records processed: ${ds.totalSourceFilings} · Completed`,
    monogram: ds.monogram,
    companyName: ds.companyName,
    companyTagline: ds.sourceNote
      ? `Source note: ${ds.sourceNote}`
      : 'Source dataset imported from filings.json',
    identityCards: [
      { label: 'CIN', value: 'Not available in source data', tone: 'secondary' },
      {
        label: 'Incorporation Date',
        value: ds.incorporationRecord
          ? `${ds.incorporationRecord.parsedDate.formattedShort} (${ds.incorporationRecord.filingId})`
          : 'Not available in source data',
        tone: 'gold',
      },
      { label: 'Company Status', value: 'Not available in source data', tone: 'secondary' },
      {
        label: 'Latest FY & Records',
        value: `${ds.latestFinancialYear ? ds.latestFinancialYear.fyDisplay : 'Unavailable'} · ${ds.totalSourceFilings} Records`,
        tone: 'teal',
      },
    ],
    corporateInfoRows: [
      { label: 'Legal Company Name', value: ds.companyName, tone: 'primary' },
      { label: 'CIN', value: 'Not available in source data', tone: 'secondary' },
      {
        label: 'Incorporation Date',
        value: ds.incorporationRecord?.parsedDate.formattedLong ?? 'Not available in source data',
        mono: Boolean(ds.incorporationRecord),
        tone: 'primary',
      },
      {
        label: 'Incorporation Year',
        value: ds.incorporationYear ? String(ds.incorporationYear) : 'Not available',
        mono: Boolean(ds.incorporationYear),
        tone: 'gold',
      },
      {
        label: 'Latest Financial Year',
        value: ds.latestFinancialYear ? ds.latestFinancialYear.fyDisplay : 'Not available',
        mono: Boolean(ds.latestFinancialYear),
        tone: 'teal',
      },
      {
        label: 'Total Filing Records',
        value: String(ds.totalSourceFilings),
        mono: true,
        tone: 'primary',
      },
      {
        label: 'Financial Years with Accounts',
        value: fyCoverageValue,
        mono: true,
        tone: 'teal',
      },
      { label: 'Dataset File Name', value: ds.sourceFileName, mono: true, tone: 'gold' },
    ],
    coverageCards: [
      {
        label: 'Total Records',
        value: String(ds.totalSourceFilings),
        subtitle: 'Filing records available in the supplied dataset.',
        tone: 'gold',
      },
      {
        label: 'Financial Years',
        value: String(ds.reportedFinancialYears.length),
        subtitle: 'Distinct financial years with accounts.',
        tone: 'teal',
      },
      {
        label: 'Incorporation Year',
        value: ds.incorporationYear ? String(ds.incorporationYear) : '—',
        subtitle: 'Year the company was incorporated.',
        tone: 'gold-highlight',
      },
      {
        label: 'Latest Financial Year',
        value: ds.latestFinancialYear ? ds.latestFinancialYear.fy.replace('-', '–') : '—',
        subtitle: 'Most recent financial period available.',
        tone: 'teal',
      },
    ],
    categoryCounts: buildCategoryCounts(ds),
    totalRecords: ds.totalSourceFilings,
    methodologySteps: [
      {
        id: 'step-01',
        stepLabel: 'STEP 01',
        title: 'Raw Data Collection',
        description: `FileSure reads the supplied ${ds.sourceFileName} dataset containing corporate filing records for ${ds.companyName}.`,
        staticFooterLines: [
          `Source file: ${ds.sourceFileName}`,
          `Input format: JSON · ${ds.totalSourceFilings} records`,
        ],
      },
      {
        id: 'step-02',
        stepLabel: 'STEP 02',
        title: 'Validation & Cleaning',
        description:
          'Records are checked for missing fields, invalid values, inconsistent date formats, duplicate filing identifiers and unsupported financial units.',
        toggleLabel: 'View validation rules →',
        extraDetail: [
          dupIds ? `Flags duplicate IDs (${dupIds})` : 'Checks for duplicate IDs',
          ds.dateFormatsUsed.length > 1
            ? `mixed date formats (${ds.dateFormatsUsed.join(' vs ')})`
            : 'date format consistency',
          ds.loanConflicts.length > 0 ? 'and reversed loan sequences' : 'and sequence checks',
        ]
          .join(', ')
          .concat(' without deleting source rows.'),
      },
      {
        id: 'step-03',
        stepLabel: 'STEP 03',
        title: 'Standardisation',
        description:
          'Financial values are converted into a common unit, dates are normalised internally, and filing records are mapped into a consistent structure.',
        toggleLabel: 'View normalisation scope →',
        extraDetail:
          convertedFys.length > 0
            ? `Converts ${convertedFys.join(' and ')} into ₹ Lakhs while retaining original source unit metadata.`
            : 'Retains original source unit metadata and normalizes all amounts into ₹ Lakhs.',
      },
      {
        id: 'step-04',
        stepLabel: 'STEP 04',
        title: 'Analytics & Insights',
        description:
          'Processed records are used to generate company timelines, financial metrics, filing history and data-quality alerts.',
        toggleLabel: 'View generated outputs →',
        extraDetail: `Powers Overview KPIs, Financial Performance trends, ${ds.anomalies.length} deterministic Data Insights, Company Timeline, and Filing History.`,
      },
    ],
    ruleNotes: {
      revenueGrowthNote:
        missingList.length > 0
          ? `Measures the percentage change in revenue compared with the previous available financial year. Growth is not calculated across missing financial years (such as ${missingList}).`
          : 'Measures the percentage change in revenue compared with the previous consecutive financial year.',
      profitAndLossNote:
        lossList.length > 0
          ? `Positive values represent profit, while negative values represent losses (e.g. ${lossList.join(' and ')}). Negative profit values are never converted into zero.`
          : 'Positive values represent profit, while negative values represent losses. Negative profit values are never converted into zero.',
    },
    anomalyHandlingRows: ds.anomalies.map((a) => {
      let issueLabel = a.shortTitle;
      if (a.code === 'DUPLICATE_FILING_ID' && a.duplicateMeta) {
        issueLabel = `Duplicate Filing (${a.duplicateMeta.canonical.filingId})`;
      } else if (a.code === 'REVISED_STATEMENT' && a.revisionMeta) {
        issueLabel = `Revised Financial Statement (${a.revisionMeta.fyDisplay})`;
      } else if (a.code === 'MISSING_FINANCIAL_YEAR' && a.missingFyMeta) {
        issueLabel = `Missing Financial Year (${a.missingFyMeta.fyDisplay})`;
      } else if (a.code === 'LOAN_CHRONOLOGY_CONFLICT' && a.loanConflictMeta) {
        issueLabel = `Inconsistent Loan Chronology (${a.loanConflictMeta.repayment.filingId} / ${a.loanConflictMeta.registration.filingId})`;
      } else if (a.code === 'UNUSUAL_REVENUE_DROP' && a.unusualDropMeta) {
        issueLabel = `Unusual Revenue Movement (${a.unusualDropMeta.dropEntry.fyDisplay})`;
      } else if (a.code === 'DIRECTOR_TRANSITION' && a.directorMeta) {
        const ids = [...a.directorMeta.departures, ...a.directorMeta.appointments]
          .map((r) => r.filingId)
          .join(' / ');
        issueLabel = `Director Changes (${ids})`;
      }
      return {
        issue: issueLabel,
        severity: a.severityLabel,
        detection: a.detectionRule,
        handling: a.processingDecision,
        status: a.statusTag,
      };
    }),
    principles: [
      {
        id: 'source',
        title: 'Source Preservation',
        description:
          'Original filing records are preserved. FileSure does not silently overwrite source information.',
        tone: 'gold',
      },
      {
        id: 'calculations',
        title: 'Transparent Calculations',
        description:
          'Calculated metrics are distinguishable from values directly reported in source filings.',
        tone: 'teal',
      },
      {
        id: 'no-fabrication',
        title: 'No Fabricated Values',
        description: 'Missing or invalid financial values are never replaced with invented numbers.',
        tone: 'gold',
      },
      {
        id: 'explainable',
        title: 'Explainable Anomalies',
        description:
          'Detected inconsistencies are presented with their source context and handling explanation.',
        tone: 'teal',
      },
    ],
  };
}

export { formatFyDisplay };
