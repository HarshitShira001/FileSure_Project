import { formatFyAscii, formatFyDisplay, type NormalizedFilingRecord, type ProcessedCompanyDataset } from '../services/filingsEngine';
import type { CompanyOverviewPayload } from '../types/api';
import type { NavItem } from '../types/company';
import type { DataQualityHighlightItem, SeverityLevel } from '../types/anomaly';
import type { TimelineHighlightItem } from '../types/timeline';
import { formatLakhsFull } from '../utils/formatters';

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', href: '#overview' },
  {
    id: 'financial-performance',
    label: 'Financial Performance',
    href: '#financial-performance',
  },
  { id: 'data-insights', label: 'Data Insights', href: '#data-insights' },
  { id: 'company-timeline', label: 'Company Timeline', href: '#company-timeline' },
  { id: 'filing-history', label: 'Filing History', href: '#filing-history' },
  { id: 'company-profile', label: 'Company Profile', href: '#company-profile' },
];

function buildKeyDevelopment(
  rec: NormalizedFilingRecord,
  ds: ProcessedCompanyDataset,
): TimelineHighlightItem {
  const formLower = rec.form.toLowerCase();
  if (formLower === 'accounts' && rec.isRevised) {
    return {
      id: `dev-${rec.uid}`,
      date: rec.parsedDate.formattedShort,
      categoryTag: `Revised · ${rec.filingId}`,
      title: `Revised ${rec.financialYear ? formatFyAscii(rec.financialYear) : ''} Statement`.trim(),
      description: `${
        rec.revisesId ? `Superseded ${rec.revisesId}; ` : ''
      }revenue updated to ${formatLakhsFull(rec.revenueLakhs ?? 0)}, profit to ${formatLakhsFull(rec.profitLakhs ?? 0)}.`,
    };
  }
  if (formLower === 'accounts') {
    return {
      id: `dev-${rec.uid}`,
      date: rec.parsedDate.formattedShort,
      categoryTag: `Accounts · ${rec.filingId}`,
      title: `${rec.financialYear ? formatFyAscii(rec.financialYear) : ''} Annual Accounts Filed`.trim(),
      description: `Reported ${formatLakhsFull(rec.revenueLakhs ?? 0)} revenue and ${formatLakhsFull(rec.profitLakhs ?? 0)} net profit.`,
    };
  }
  if (formLower === 'share allotment') {
    return {
      id: `dev-${rec.uid}`,
      date: rec.parsedDate.formattedShort,
      categoryTag: `Capital · ${rec.filingId}`,
      title: 'Share Allotment Completed',
      description: `Allotted ${(rec.shares ?? 0).toLocaleString('en-IN')} shares raising ${formatLakhsFull(rec.raisedLakhs ?? 0)} in new capital.`,
    };
  }
  if (formLower === 'loan registered') {
    const conflict = ds.loanConflicts.find((c) => c.registration.uid === rec.uid);
    return {
      id: `dev-${rec.uid}`,
      date: rec.parsedDate.formattedShort,
      categoryTag: `Debt · ${rec.filingId}`,
      title: `Loan Registered with ${rec.lender ?? 'Lender'}`,
      description: `Registered ${formatLakhsFull(rec.amountLakhs ?? 0)} facility${
        conflict ? ` (repayment recorded ${conflict.repayment.parsedDate.formattedShort})` : ''
      }.`,
      balanceDescription: true,
    };
  }
  if (formLower === 'incorporation') {
    const dirs = rec.directors && rec.directors.length > 0 ? ` by ${rec.directors.join(' and ')}` : '';
    return {
      id: `dev-${rec.uid}`,
      date: rec.parsedDate.formattedShort,
      categoryTag: `Incorporation · ${rec.filingId}`,
      title: 'Company Incorporation',
      description: `Founded with ${formatLakhsFull(rec.capitalLakhs ?? 0)} capital${dirs}.`,
    };
  }
  return {
    id: `dev-${rec.uid}`,
    date: rec.parsedDate.formattedShort,
    categoryTag: `${rec.form} · ${rec.filingId}`,
    title: rec.form,
    description: rec.sourceNote ?? `Filed on ${rec.parsedDate.formattedShort}.`,
  };
}

export function buildOverviewPayload(ds: ProcessedCompanyDataset): CompanyOverviewPayload {
  const latest = ds.latestFinancialYear;
  const firstFy = ds.financialYears[0];
  const lastFy = ds.financialYears[ds.financialYears.length - 1];
  const missingGapShort =
    ds.missingFinancialYears.length > 0
      ? ` (${ds.missingFinancialYears.map((m) => m.fy).join(', ')} gap)`
      : '';

  const dupCount = ds.duplicateRecordsCount;
  const dupIds = ds.anomalies
    .filter((a) => a.code === 'DUPLICATE_FILING_ID')
    .map((a) => a.duplicateMeta?.canonical.filingId)
    .filter(Boolean)
    .join(', ');

  const totalFilingsSub =
    dupCount > 0
      ? `${ds.uniqueFilingIdsCount} unique IDs · ${dupCount} duplicate${dupCount > 1 ? 's' : ''} ${dupIds}`
      : `${ds.uniqueFilingIdsCount} unique filing IDs`;

  const latestMarginText =
    latest && latest.marginPct !== null
      ? `${latest.marginPct.toFixed(2)}% net margin in ${formatFyAscii(latest.fy)}`
      : 'Margin unavailable';

  const latestGrowthText =
    latest && latest.revenueGrowthPct !== null
      ? `${latest.revenueGrowthPct >= 0 ? '+' : ''}${latest.revenueGrowthPct.toLocaleString('en-IN', {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        })}%${ds.unusualRevenueDrop ? '*' : ''}`
      : 'Unavailable';

  const footnoteParts: string[] = [];
  if (ds.unusualRevenueDrop) {
    const drop = ds.unusualRevenueDrop.dropEntry;
    footnoteParts.push(
      `*${formatFyAscii(drop.fy)} (₹${(drop.revenueLakhs ?? 0).toFixed(2)}L) is flagged for unusual movement`,
    );
  }
  if (ds.missingFinancialYears.length > 0) {
    footnoteParts.push(
      `growth is not computed across missing ${ds.missingFinancialYears.map((m) => formatFyAscii(m.fy)).join(', ')}.`,
    );
  }

  const revisedAnomaly = ds.anomalies.find((a) => a.code === 'REVISED_STATEMENT');
  const snapshotParts = ['Normalized to ₹ Lakhs'];
  if (revisedAnomaly?.revisionMeta) {
    snapshotParts.push(
      `Revised ${revisedAnomaly.revisionMeta.revised.filingId} used for ${formatFyAscii(revisedAnomaly.revisionMeta.revised.financialYear ?? '')}`,
    );
  }
  if (ds.missingFinancialYears.length > 0) {
    snapshotParts.push(
      `Missing ${ds.missingFinancialYears.map((m) => formatFyAscii(m.fy)).join(', ')} preserved`,
    );
  }

  // Build up to 6 key developments from real filings (latest accounts, revised, board transition, loan, share allotment, incorporation)
  const devItems: TimelineHighlightItem[] = [];
  if (latest?.record) devItems.push(buildKeyDevelopment(latest.record, ds));
  for (const r of ds.records) {
    if (r.isRevised && r.uid !== latest?.record?.uid) {
      devItems.push(buildKeyDevelopment(r, ds));
    }
  }
  for (const grp of ds.directorTransitions) {
    const allRecs = [...grp.departures, ...grp.appointments];
    const depNames = grp.departures.map((r) => r.directorName ?? 'Director').join(', ');
    const appNames = grp.appointments.map((r) => r.directorName ?? 'Director').join(', ');
    devItems.push({
      id: `dev-dir-${grp.dateIso}`,
      date: grp.dateFormattedShort,
      categoryTag: `Governance · ${allRecs.map((r) => r.filingId).join('/')}`,
      title: 'Board Director Transition',
      description: [
        depNames ? `${depNames} departed` : null,
        appNames ? `${appNames} joined the board of directors` : null,
      ]
        .filter(Boolean)
        .join('; ')
        .concat('.'),
    });
  }
  for (const r of ds.records) {
    const formLower = r.form.toLowerCase();
    if (formLower === 'loan registered' || formLower === 'share allotment' || formLower === 'incorporation') {
      devItems.push(buildKeyDevelopment(r, ds));
    }
  }

  // Sort developments newest-first by finding date or keep natural descending chronology
  const keyDevelopments = devItems.slice(0, 6);

  // Pick top 5 data-quality highlights from real anomaly engine
  const highlightOrder = [
    'DUPLICATE_FILING_ID',
    'LOAN_CHRONOLOGY_CONFLICT',
    'MISSING_FINANCIAL_YEAR',
    'UNUSUAL_REVENUE_DROP',
    'REVISED_STATEMENT',
  ];
  const dataQualityIssues: DataQualityHighlightItem[] = [];
  for (const code of highlightOrder) {
    const found = ds.anomalies.find((a) => a.code === code);
    if (!found) continue;
    let severity: SeverityLevel = 'info';
    let severityLabel: DataQualityHighlightItem['severityLabel'] = 'Info';
    if (code === 'DUPLICATE_FILING_ID' || code === 'LOAN_CHRONOLOGY_CONFLICT') {
      severity = 'high';
      severityLabel = 'High';
    } else if (code === 'MISSING_FINANCIAL_YEAR' || code === 'UNUSUAL_REVENUE_DROP') {
      severity = 'warning';
      severityLabel = 'Warning';
    }

    let description = found.summary;
    if (code === 'DUPLICATE_FILING_ID' && found.duplicateMeta) {
      const c = found.duplicateMeta.canonical;
      const d = found.duplicateMeta.duplicates[0];
      description = `Two ${c.financialYear ? formatFyAscii(c.financialYear) : ''} accounts filings share ID ${c.filingId} with different date formats (${c.parsedDate.original} and ${d.parsedDate.original}).`;
    } else if (code === 'LOAN_CHRONOLOGY_CONFLICT' && found.loanConflictMeta) {
      const lc = found.loanConflictMeta;
      description = `${lc.lender} loan repayment (${lc.repayment.parsedDate.formattedShort}) is dated before loan registration (${lc.registration.parsedDate.formattedShort}).`;
    } else if (code === 'MISSING_FINANCIAL_YEAR' && found.missingFyMeta) {
      const mf = found.missingFyMeta;
      description = `No accounts or annual return filing exists for ${formatFyAscii(mf.fy)}${
        mf.prevFyDisplay && mf.nextFyDisplay
          ? ` between ${mf.prevFyDisplay.replace('FY ', '').replace('–', '-')} and ${mf.nextFyDisplay.replace('FY ', '').replace('–', '-')}`
          : ''
      }.`;
    } else if (code === 'UNUSUAL_REVENUE_DROP' && found.unusualDropMeta) {
      const { prevEntry, dropEntry, nextEntry } = found.unusualDropMeta;
      description = `Reported revenue drops from ₹${(prevEntry.revenueLakhs ?? 0).toFixed(2)}L (${prevEntry.fy}) to ₹${(dropEntry.revenueLakhs ?? 0).toFixed(2)}L (${dropEntry.fy})${
        nextEntry ? `, then rises to ₹${(nextEntry.revenueLakhs ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}L` : ''
      }; verify unit scale.`;
    } else if (code === 'REVISED_STATEMENT' && found.revisionMeta) {
      const rm = found.revisionMeta;
      description = `Revised ${rm.fyDisplay.replace('–', '-')} accounts (${rm.revised.filingId}) supersede ${rm.original.filingId}; primary figures reflect the revised filing.`;
    }

    dataQualityIssues.push({
      id: found.id,
      title: found.shortTitle,
      severity,
      severityLabel,
      description,
      reference:
        code === 'LOAN_CHRONOLOGY_CONFLICT' || code === 'MISSING_FINANCIAL_YEAR'
          ? found.referenceText.replace('–', '-')
          : code === 'UNUSUAL_REVENUE_DROP' && found.unusualDropMeta?.dropEntry.record
            ? `${found.unusualDropMeta.dropEntry.record.filingId} · ${formatFyAscii(found.unusualDropMeta.dropEntry.fy)}`
            : code === 'REVISED_STATEMENT' && found.revisionMeta
              ? `${found.revisionMeta.revised.filingId} · ${formatFyAscii(found.revisionMeta.revised.financialYear ?? '')}`
              : found.referenceText.replace('–', '-'),
    });
  }

  return {
    currentPeriodBadge: latest ? `Current · ${formatFyAscii(latest.fy)}` : 'Current · Unavailable',
    company: {
      monogram: ds.monogram,
      classification: ds.classification,
      name: ds.companyName,
      sourceFilingsBadge: `${ds.totalSourceFilings} Source Filings`,
      cinLabel: 'Not disclosed in extract',
      incorporationDate: ds.incorporationRecord?.parsedDate.formattedShort ?? 'Not disclosed',
      datasetCoverage:
        ds.earliestValidYear && ds.latestValidYear
          ? `Active · ${ds.earliestValidYear} – ${ds.latestValidYear}`
          : 'Coverage unavailable',
      latestFinancialYear: latest ? formatFyAscii(latest.fy) : 'Unavailable',
    },
    kpis: [
      {
        id: 'total-filings',
        title: 'Total Filings',
        value: String(ds.totalSourceFilings),
        subtitle: totalFilingsSub,
        tone: 'gold',
        balanceSubtitle: true,
      },
      {
        id: 'latest-revenue',
        title: 'Latest Revenue',
        value: latest?.revenueLakhs !== null && latest?.revenueLakhs !== undefined
          ? formatLakhsFull(latest.revenueLakhs)
          : 'Unavailable',
        subtitle: latest?.record
          ? `${formatFyAscii(latest.fy)} accounts (${latest.record.filingId})`
          : 'No accounts filing',
        tone: 'teal',
        nowrapValue: true,
        balanceSubtitle: true,
      },
      {
        id: 'latest-profit',
        title: 'Latest Profit',
        value: latest?.profitLakhs !== null && latest?.profitLakhs !== undefined
          ? formatLakhsFull(latest.profitLakhs)
          : 'Unavailable',
        subtitle: latestMarginText,
        tone: 'gold',
        nowrapValue: true,
        balanceSubtitle: true,
      },
      {
        id: 'financial-years',
        title: 'Financial Years',
        value: String(ds.reportedFinancialYears.length),
        subtitle:
          firstFy && lastFy
            ? `${formatFyAscii(firstFy.fy)} to ${lastFy.fy}${missingGapShort}`
            : 'No financial years reported',
        tone: 'teal',
      },
    ],
    financialSnapshot: {
      subtitle: snapshotParts.join(' · '),
      footnote:
        footnoteParts.length > 0
          ? footnoteParts.join('; ')
          : 'Normalized across all available financial years in the supplied dataset.',
      series: ds.financialYears.map((fy) => {
        let note: string | undefined;
        if (fy.missing) {
          note = 'Missing financial year';
        } else if (fy.isRevised && fy.originalSupersededRecord && fy.record) {
          note = `Revised ${fy.record.filingId} (supersedes ${fy.originalSupersededRecord.filingId})`;
        } else if (fy.hasDuplicate && fy.record) {
          note = `Duplicate ID ${fy.record.filingId}`;
        } else if (fy.isUnusualRevenueDrop && fy.record) {
          note = `Unusual movement (${fy.record.filingId})`;
        } else if (fy.status === 'loss' && fy.record) {
          note = `Loss reported (${fy.record.filingId})`;
        } else if (fy.isLatest && fy.record) {
          note = `Latest filing (${fy.record.filingId})`;
        } else if (fy.record?.reportedUnit && fy.record.reportedUnit !== 'Lakhs') {
          note = `Unit: ${fy.record.reportedUnit} (${fy.record.filingId})`;
        } else if (fy.record) {
          note = fy.record.filingId;
        }
        return {
          fy: fy.fy,
          revenue: fy.revenueLakhs,
          profit: fy.profitLakhs,
          missing: fy.missing,
          note,
        };
      }),
      metrics: [
        {
          label: 'Latest Financial Year',
          value: latest ? formatFyAscii(latest.fy) : 'Unavailable',
          tone: 'primary',
        },
        {
          label: 'Latest Revenue',
          value:
            latest?.revenueLakhs !== null && latest?.revenueLakhs !== undefined
              ? formatLakhsFull(latest.revenueLakhs)
              : 'Unavailable',
          tone: 'gold',
        },
        {
          label: 'Latest Profit',
          value:
            latest?.profitLakhs !== null && latest?.profitLakhs !== undefined
              ? formatLakhsFull(latest.profitLakhs)
              : 'Unavailable',
          tone: 'teal',
        },
        {
          label: 'Profit Margin',
          value: latest?.marginPct !== null && latest?.marginPct !== undefined
            ? `${latest.marginPct.toFixed(2)}%`
            : 'Unavailable',
          tone: 'primary',
        },
        {
          label: 'Revenue Growth (YoY)',
          value: latestGrowthText,
          tone: ds.unusualRevenueDrop ? 'warning' : 'teal',
        },
      ],
    },
    keyDevelopments,
    dataQualityIssues,
  };
}

export { formatFyDisplay };
