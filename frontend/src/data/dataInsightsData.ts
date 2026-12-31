import {
  formatFyDisplay,
  type DetectedAnomaly,
  type ProcessedCompanyDataset,
} from '../services/filingsEngine';
import type {
  AffectedRecordRow,
  AnomalyDetailItem,
  DataInsightsPayload,
  FilingConsistencyItem,
  MonitorRevenueBar,
} from '../types/anomaly';
import { formatLakhsFull } from '../utils/formatters';

function formatLakhsL(value: number): string {
  const formatted = Math.abs(value).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${value < 0 ? '-' : ''}₹${formatted} L`;
}

function mapAnomalyDetail(
  a: DetectedAnomaly,
  idx: number,
  ds: ProcessedCompanyDataset,
): AnomalyDetailItem {
  const index = String(idx + 1).padStart(2, '0');
  const item: AnomalyDetailItem = {
    id: a.id,
    index,
    title: a.title,
    severity: a.severity,
    severityLabel: a.severityLabel,
    secondaryBadge: a.secondaryBadge,
    description: a.summary,
    referenceText: a.referenceText,
    highlightReferenceGold: a.code === 'MISSING_FINANCIAL_YEAR',
    detectionRule: a.detectionRule,
    processingDecision: a.processingDecision,
    handlingResult: a.handlingResult,
    handlingTone: a.handlingTone,
  };

  if (a.code === 'REVISED_STATEMENT' && a.revisionMeta) {
    const { original, revised } = a.revisionMeta;
    item.visual = {
      type: 'revision-comparison',
      originalLabel: `Original (${original.filingId} · ${original.parsedDate.formattedShort})`,
      originalSummary: `Revenue: ${formatLakhsFull(original.revenueLakhs ?? 0)} · Profit: ${formatLakhsFull(original.profitLakhs ?? 0)}`,
      originalStatus: 'Superseded',
      revisedLabel: `Revised (${revised.filingId} · ${revised.parsedDate.formattedShort})`,
      revisedSummary: `Revenue: ${formatLakhsFull(revised.revenueLakhs ?? 0)} · Profit: ${formatLakhsFull(revised.profitLakhs ?? 0)}`,
      revisedStatus: 'Primary',
    };
  } else if (a.code === 'LOAN_CHRONOLOGY_CONFLICT' && a.loanConflictMeta) {
    const lc = a.loanConflictMeta;
    item.visual = {
      type: 'reversed-chronology',
      firstLabel: `1. Repayment (${lc.repayment.filingId})`,
      firstDate: lc.repayment.parsedDate.formattedLong,
      badgeText: `Reversed Sequence (−${lc.daysBefore} days)`,
      secondLabel: `2. Registration (${lc.registration.filingId})`,
      secondDate: lc.registration.parsedDate.formattedLong,
    };
  } else if (a.code === 'UNUSUAL_REVENUE_DROP' && a.unusualDropMeta) {
    const { prevEntry, dropEntry } = a.unusualDropMeta;
    const prevRev = prevEntry.revenueLakhs ?? 0;
    const dropRev = dropEntry.revenueLakhs ?? 0;
    const maxRev = Math.max(prevRev, dropRev, 1);
    item.visual = {
      type: 'revenue-drop-bars',
      bars: [
        {
          fy: prevEntry.fyDisplay,
          widthPct: Number(((prevRev / maxRev) * 100).toFixed(1)),
          amountLabel: formatLakhsL(prevRev),
          tone: 'gold',
        },
        {
          fy: dropEntry.fyDisplay,
          widthPct: Number(Math.max(1.4, (dropRev / maxRev) * 100).toFixed(1)),
          amountLabel: formatLakhsL(dropRev),
          tone: 'negative',
        },
      ],
    };
    item.handlingLink = {
      label: 'View in Financial Performance →',
      targetSection: 'financial-performance',
    };
  } else if (a.code === 'MIXED_DATE_FORMATS' && a.mixedDateMeta) {
    item.referenceText = undefined;
    item.formatChips = a.mixedDateMeta.formats;
  } else if (a.code === 'DIRECTOR_TRANSITION' && a.directorMeta) {
    const dep = a.directorMeta.departures.map((r) => r.directorName ?? 'Director').join(', ') || 'None';
    const app = a.directorMeta.appointments.map((r) => r.directorName ?? 'Director').join(', ') || 'None';
    item.visual = {
      type: 'director-summary',
      departureName: dep,
      appointmentName: app,
      actionLabel: 'Explore Company Timeline →',
      actionTarget: 'Company Timeline',
    };
  }

  void ds;
  return item;
}

function buildAffectedRecords(ds: ProcessedCompanyDataset): AffectedRecordRow[] {
  const rows: AffectedRecordRow[] = [];
  const addedUids = new Set<string>();

  const pushRecord = (
    recId: string,
    row: AffectedRecordRow,
  ) => {
    if (addedUids.has(recId)) return;
    addedUids.add(recId);
    rows.push(row);
  };

  // Duplicate pairs
  for (const a of ds.anomalies) {
    if (a.code !== 'DUPLICATE_FILING_ID' || !a.duplicateMeta) continue;
    const { canonical, duplicates } = a.duplicateMeta;
    pushRecord(canonical.uid, {
      id: canonical.uid,
      filingId: canonical.filingId,
      filingType: canonical.form,
      financialYear: canonical.financialYear ? formatFyDisplay(canonical.financialYear) : '—',
      financialYearTone: canonical.financialYear ? 'secondary' : 'muted',
      originalDate: canonical.parsedDate.original,
      originalDateTone: canonical.parsedDate.format !== 'YYYY-MM-DD' ? 'gold' : 'secondary',
      detectedIssue: a.duplicateMeta.differingFormats
        ? 'Mixed date format & duplicate ID'
        : 'Duplicate filing identifier',
      statusLabel: 'Canonical Retained',
      statusTone: 'teal',
    });
    for (const dup of duplicates) {
      pushRecord(dup.uid, {
        id: dup.uid,
        filingId: dup.filingId,
        filingIdBadge: { label: 'Duplicate', tone: 'negative' },
        filingType: dup.form,
        financialYear: dup.financialYear ? formatFyDisplay(dup.financialYear) : '—',
        financialYearTone: dup.financialYear ? 'secondary' : 'muted',
        originalDate: dup.parsedDate.original,
        originalDateTone: 'secondary',
        detectedIssue: 'Duplicate filing identifier',
        statusLabel: 'Preserved in Audit',
        statusTone: 'positive',
      });
    }
  }

  // Loan conflicts
  for (const lc of ds.loanConflicts) {
    pushRecord(lc.registration.uid, {
      id: lc.registration.uid,
      filingId: lc.registration.filingId,
      filingType: lc.registration.form,
      financialYear: '—',
      financialYearTone: 'muted',
      originalDate: lc.registration.parsedDate.original,
      originalDateTone: 'secondary',
      detectedIssue: 'Loan chronology inconsistency',
      statusLabel: 'Flagged for Review',
      statusTone: 'negative',
    });
    pushRecord(lc.repayment.uid, {
      id: lc.repayment.uid,
      filingId: lc.repayment.filingId,
      filingType: lc.repayment.form,
      financialYear: '—',
      financialYearTone: 'muted',
      originalDate: lc.repayment.parsedDate.original,
      originalDateTone: 'negative',
      detectedIssue: 'Repayment precedes registration',
      statusLabel: 'Flagged for Review',
      statusTone: 'negative',
    });
  }

  // Missing financial years
  for (const mf of ds.missingFinancialYears) {
    rows.push({
      id: `missing-${mf.fy}`,
      filingId: 'Not available',
      filingType: 'Accounts',
      financialYear: mf.fyDisplay,
      financialYearTone: 'gold',
      originalDate: 'Not available',
      originalDateTone: 'muted',
      detectedIssue: 'Missing financial year',
      statusLabel: 'Marked Unavailable',
      statusTone: 'gold',
      isMissingRow: true,
      mutedIdAndType: true,
    });
  }

  // Director transitions (grouped row for compact audit overview)
  for (const grp of ds.directorTransitions) {
    const allRecs = [...grp.departures, ...grp.appointments];
    const combinedId = allRecs.map((r) => r.filingId).join(' / ');
    rows.push({
      id: `dir-${grp.dateIso}`,
      filingId: combinedId,
      filingType:
        grp.departures.length > 0 && grp.appointments.length > 0
          ? 'Director left / joined'
          : allRecs[0].form,
      financialYear: '—',
      financialYearTone: 'muted',
      originalDate: grp.dateIso,
      originalDateTone: 'secondary',
      detectedIssue: 'Board director changes',
      statusLabel: 'Tracked Separately',
      statusTone: 'teal',
    });
  }

  // Revised statements
  for (const a of ds.anomalies) {
    if (a.code !== 'REVISED_STATEMENT' || !a.revisionMeta) continue;
    const { original, revised } = a.revisionMeta;
    pushRecord(original.uid, {
      id: original.uid,
      filingId: original.filingId,
      filingType: original.form,
      financialYear: original.financialYear ? formatFyDisplay(original.financialYear) : '—',
      financialYearTone: 'secondary',
      originalDate: original.parsedDate.original,
      originalDateTone: 'secondary',
      detectedIssue: 'Superseded by revised statement',
      statusLabel: 'Superseded',
      statusTone: 'muted',
    });
    pushRecord(revised.uid, {
      id: revised.uid,
      filingId: revised.filingId,
      filingIdBadge: { label: 'Revised', tone: 'teal' },
      filingType: revised.form,
      financialYear: revised.financialYear ? formatFyDisplay(revised.financialYear) : '—',
      financialYearTone: 'secondary',
      originalDate: revised.parsedDate.original,
      originalDateTone: 'secondary',
      detectedIssue: 'Revised financial values',
      statusLabel: 'Primary Record',
      statusTone: 'teal',
    });
  }

  // Unusual revenue drop record
  if (ds.unusualRevenueDrop?.dropEntry.record) {
    const { dropEntry } = ds.unusualRevenueDrop;
    const rec = dropEntry.record!;
    pushRecord(rec.uid, {
      id: rec.uid,
      filingId: rec.filingId,
      filingType: rec.form,
      financialYear: dropEntry.fyDisplay,
      financialYearTone: 'gold',
      originalDate: rec.parsedDate.original,
      originalDateTone: 'secondary',
      detectedIssue: `Unusual revenue movement (${(dropEntry.revenueGrowthPct ?? 0).toFixed(1)}%)`,
      statusLabel: 'Preserved & Flagged',
      statusTone: 'gold',
    });
  }

  return rows;
}

export function buildDataInsightsPayload(ds: ProcessedCompanyDataset): DataInsightsPayload {
  const highCount = ds.anomalies.filter((a) => a.severity === 'high').length;
  const mediumCount = ds.anomalies.filter((a) => a.severity === 'medium').length;
  const infoCount = ds.anomalies.filter((a) => a.severity === 'info').length;
  const totalCount = ds.anomalies.length;

  const pct = (n: number) => (totalCount > 0 ? Number(((n / totalCount) * 100).toFixed(2)) : 0);

  // Monitor bars around the unusual drop (or last 3 reported FYs as fallback)
  let monitorBars: MonitorRevenueBar[] = [];
  let monitorSubtitle = 'Comparison of recent reported revenue figures.';
  if (ds.unusualRevenueDrop) {
    const { prevEntry, dropEntry, nextEntry } = ds.unusualRevenueDrop;
    monitorBars = [
      {
        fy: prevEntry.fyDisplay,
        val: prevEntry.revenueLakhs ?? 0,
        warn: false,
        label: formatLakhsL(prevEntry.revenueLakhs ?? 0),
      },
      {
        fy: dropEntry.fyDisplay,
        val: dropEntry.revenueLakhs ?? 0,
        warn: true,
        label: `${formatLakhsL(dropEntry.revenueLakhs ?? 0)} (${(dropEntry.revenueGrowthPct ?? 0).toFixed(1)}%)`,
      },
    ];
    if (nextEntry) {
      monitorBars.push({
        fy: nextEntry.fyDisplay,
        val: nextEntry.revenueLakhs ?? 0,
        warn: false,
        label: formatLakhsL(nextEntry.revenueLakhs ?? 0),
      });
    }
    monitorSubtitle = `A substantial revenue decline was reported in ${dropEntry.fyDisplay}${
      nextEntry ? `, followed by a significant increase in ${nextEntry.fyDisplay}` : ''
    }.`;
  } else {
    monitorBars = ds.reportedFinancialYears.slice(-3).map((fy) => ({
      fy: fy.fyDisplay,
      val: fy.revenueLakhs ?? 0,
      warn: false,
      label: formatLakhsL(fy.revenueLakhs ?? 0),
    }));
  }

  const filingConsistency: FilingConsistencyItem[] = [];
  const dupAnom = ds.anomalies.find((a) => a.code === 'DUPLICATE_FILING_ID');
  if (dupAnom?.duplicateMeta) {
    filingConsistency.push({
      title: 'Duplicate Filing Identifier',
      meta: `${dupAnom.duplicateMeta.canonical.filingId} (×${dupAnom.duplicateMeta.duplicates.length + 1})`,
      dotTone: 'negative',
      metaTone: 'muted',
    });
  }
  const revAnom = ds.anomalies.find((a) => a.code === 'REVISED_STATEMENT');
  if (revAnom?.revisionMeta) {
    filingConsistency.push({
      title: 'Revised Financial Statement',
      meta: `${revAnom.revisionMeta.revised.filingId} primary`,
      dotTone: 'negative',
      metaTone: 'teal',
    });
  }
  if (ds.missingFinancialYears.length > 0) {
    filingConsistency.push({
      title: 'Missing Financial Year',
      meta: ds.missingFinancialYears.map((m) => m.fyDisplay).join(', '),
      dotTone: 'warning',
      metaTone: 'gold',
    });
  }
  if (ds.dateFormatsUsed.length > 1) {
    filingConsistency.push({
      title: 'Mixed Date Formats',
      meta: ds.dateFormatsUsed
        .map((f) => (f === 'YYYY-MM-DD' ? 'ISO' : f))
        .join(' & '),
      dotTone: 'warning',
      metaTone: 'muted',
    });
  }

  return {
    companyName: ds.companyName,
    headerMeta: `${ds.totalSourceFilings} Source Filings · ${ds.reportedFinancialYears.length} FYs · ${totalCount} Categories`,
    summaryCards: [
      {
        id: 'total-issues',
        title: 'Total Issues',
        value: String(totalCount),
        subtitle: 'Identified data-quality observations.',
        tone: 'gold',
      },
      {
        id: 'high-severity',
        title: 'High Severity',
        value: String(highCount),
        subtitle: 'Issues requiring further investigation.',
        tone: 'negative',
      },
      {
        id: 'medium-severity',
        title: 'Medium Severity',
        value: String(mediumCount),
        subtitle: 'Data inconsistencies and missing records.',
        tone: 'gold',
      },
      {
        id: 'informational',
        title: 'Informational',
        value: String(infoCount),
        subtitle: 'Important company record changes.',
        tone: 'teal',
      },
    ],
    riskOverview: {
      statusLabel: highCount > 0 ? 'Status: Review Recommended' : 'Status: Consistent',
      totalCategoriesLabel: `${totalCount} total categories`,
      distribution: [
        { key: 'high', label: `High Severity (${highCount})`, count: highCount, widthPct: pct(highCount) },
        {
          key: 'medium',
          label: `Medium Severity (${mediumCount})`,
          count: mediumCount,
          widthPct: pct(mediumCount),
        },
        { key: 'info', label: `Informational (${infoCount})`, count: infoCount, widthPct: pct(infoCount) },
      ],
      note: 'Detected observations are based on deterministic checks against the supplied filing dataset. They do not establish fraud or legal non-compliance.',
    },
    filterCounts: {
      all: totalCount,
      high: highCount,
      medium: mediumCount,
      info: infoCount,
    },
    anomalies: ds.anomalies.map((a, idx) => mapAnomalyDetail(a, idx, ds)),
    monitorSubtitle,
    monitorBars,
    panelBSubtitle: `Key structural observations across the ${ds.totalSourceFilings} source records`,
    filingConsistency,
    handlingPillars: [
      {
        eyebrow: '01 — Detect',
        title: 'Identify',
        description:
          'Identify duplicate identifiers, missing financial years, inconsistent dates, revised records and unusual financial movements.',
        tone: 'gold',
      },
      {
        eyebrow: '02 — Validate',
        title: 'Compare',
        description:
          'Compare original filing records, financial values, dates and available metadata.',
        tone: 'teal',
      },
      {
        eyebrow: '03 — Preserve & Explain',
        title: 'Traceability',
        description:
          'Retain source information, apply transparent processing rules and explain every detected observation.',
        tone: 'gold',
      },
    ],
    affectedRecords: buildAffectedRecords(ds),
    disclaimer:
      'FileSure identifies potential inconsistencies using deterministic rules applied to the supplied company filing dataset. A detected anomaly is an observation requiring attention, not proof of fraud, misconduct or statutory non-compliance. Original source records are preserved, and processing decisions are made transparently.',
  };
}
