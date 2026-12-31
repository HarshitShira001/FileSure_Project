import type { ProcessedCompanyDataset } from '../services/filingsEngine';
import type {
  FinancialPerformancePayload,
  GrowthAnalysisRow,
  HistoricalRecordRow,
} from '../types/financial';
import { formatLakhsFull } from '../utils/formatters';

function formatLakhsL(value: number): string {
  const formatted = Math.abs(value).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${value < 0 ? '-' : ''}₹${formatted} L`;
}

function formatCompactDrop(value: number): string {
  return Number.isInteger(value) ? `₹${value}L` : `₹${value.toFixed(2)}L`;
}

export function buildFinancialPerformancePayload(
  ds: ProcessedCompanyDataset,
): FinancialPerformancePayload {
  const latest = ds.latestFinancialYear;
  const firstFy = ds.financialYears[0];
  const lastFy = ds.financialYears[ds.financialYears.length - 1];
  const prevToLatest =
    ds.financialYears.length >= 2 ? ds.financialYears[ds.financialYears.length - 2] : null;

  const revenueGrowthRows: GrowthAnalysisRow[] = [];
  const profitGrowthRows: GrowthAnalysisRow[] = [];

  for (let i = 1; i < ds.financialYears.length; i += 1) {
    const cur = ds.financialYears[i];
    const prev = ds.financialYears[i - 1];

    // Revenue growth row
    if (cur.missing) {
      revenueGrowthRows.push({
        fy: cur.fyDisplay,
        label: 'Unavailable (Missing FY)',
        tone: 'muted',
      });
    } else if (cur.priorMissing) {
      revenueGrowthRows.push({
        fy: cur.fyDisplay,
        label: 'Unavailable (Prior FY missing)',
        tone: 'muted',
      });
    } else if (cur.revenueGrowthPct === null) {
      revenueGrowthRows.push({
        fy: cur.fyDisplay,
        label: 'Unavailable',
        tone: 'muted',
      });
    } else if (cur.isUnusualRevenueDrop) {
      revenueGrowthRows.push({
        fy: cur.fyDisplay,
        label: `↓ ${cur.revenueGrowthPct.toFixed(2)}% (${formatCompactDrop(prev.revenueLakhs ?? 0)} → ${formatCompactDrop(cur.revenueLakhs ?? 0)})`,
        tone: 'negative',
        highlighted: true,
      });
    } else {
      const sign = cur.revenueGrowthPct >= 0 ? '+' : '';
      const arrow = cur.revenueGrowthPct >= 0 ? '↑' : '↓';
      revenueGrowthRows.push({
        fy: cur.fyDisplay,
        label: `${arrow} ${sign}${cur.revenueGrowthPct.toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}%`,
        tone: cur.revenueGrowthPct >= 0 ? 'positive' : 'negative',
      });
    }

    // Profit growth row
    if (cur.missing) {
      profitGrowthRows.push({
        fy: cur.fyDisplay,
        label: 'Unavailable (Missing FY)',
        tone: 'muted',
      });
    } else if (cur.priorMissing) {
      profitGrowthRows.push({
        fy: cur.fyDisplay,
        label:
          cur.profitLakhs !== null
            ? `Unavailable (Returned to ${cur.profitLakhs >= 0 ? '+' : ''}${formatLakhsL(cur.profitLakhs).replace(' L', 'L')} after gap)`
            : 'Unavailable (Prior FY missing)',
        tone: 'muted',
        wrapLabel: true,
      });
    } else if (prev.profitLakhs !== null && cur.profitLakhs !== null) {
      if (prev.profitLakhs < 0 && cur.profitLakhs >= 0) {
        profitGrowthRows.push({
          fy: cur.fyDisplay,
          label: `Loss-to-profit turnaround (${formatLakhsL(prev.profitLakhs).replace(' L', 'L')} → +${formatLakhsL(cur.profitLakhs).replace(' L', 'L')})`,
          tone: 'positive',
          wrapLabel: true,
        });
      } else if (prev.profitLakhs >= 0 && cur.profitLakhs < 0) {
        profitGrowthRows.push({
          fy: cur.fyDisplay,
          label: `Swung to loss (+${formatLakhsL(prev.profitLakhs).replace(' L', 'L')} → ${formatLakhsL(cur.profitLakhs).replace(' L', 'L')})`,
          tone: 'negative',
          wrapLabel: true,
        });
      } else if (cur.profitGrowthPct !== null && cur.profitDeltaLakhs !== null) {
        const arrow = cur.profitGrowthPct >= 0 ? '↑' : '↓';
        const pSign = cur.profitGrowthPct >= 0 ? '+' : '';
        const dSign = cur.profitDeltaLakhs >= 0 ? '+' : '';
        profitGrowthRows.push({
          fy: cur.fyDisplay,
          label: `${arrow} ${pSign}${cur.profitGrowthPct.toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}% (${dSign}${formatLakhsL(cur.profitDeltaLakhs).replace(' L', 'L')})`,
          tone: cur.profitGrowthPct >= 0 ? 'positive' : 'negative',
        });
      } else {
        profitGrowthRows.push({
          fy: cur.fyDisplay,
          label: 'Unavailable',
          tone: 'muted',
        });
      }
    } else {
      profitGrowthRows.push({
        fy: cur.fyDisplay,
        label: 'Unavailable',
        tone: 'muted',
      });
    }
  }

  const historicalRecords: HistoricalRecordRow[] = ds.financialYears.map((fy) => {
    if (fy.missing) {
      return {
        fy: fy.fyDisplay,
        revenueText: 'Unavailable',
        profitText: 'Unavailable',
        marginText: 'Unavailable',
        growthText: 'Unavailable',
        profitTone: 'muted',
        marginTone: 'muted',
        growthTone: 'muted',
        statusLabel: 'Missing',
        isMissingRow: true,
      };
    }

    const growthText =
      fy.revenueGrowthPct === null
        ? 'Unavailable'
        : `${fy.revenueGrowthPct >= 0 ? '+' : ''}${fy.revenueGrowthPct.toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}%`;

    const badge = fy.isRevised
      ? { label: 'Revised', tone: 'teal' as const }
      : fy.isUnusualRevenueDrop
        ? { label: 'Warning', tone: 'gold' as const }
        : undefined;

    return {
      fy: fy.fyDisplay,
      badge,
      revenueText: fy.revenueLakhs !== null ? formatLakhsL(fy.revenueLakhs) : 'Unavailable',
      profitText: fy.profitLakhs !== null ? formatLakhsL(fy.profitLakhs) : 'Unavailable',
      marginText: fy.marginPct !== null ? `${fy.marginPct.toFixed(2)}%` : 'Unavailable',
      growthText,
      profitTone:
        fy.profitLakhs === null ? 'muted' : fy.profitLakhs < 0 ? 'negative' : 'teal',
      marginTone:
        fy.marginPct === null ? 'muted' : fy.marginPct < 0 ? 'negative' : 'teal',
      growthTone:
        fy.revenueGrowthPct === null
          ? 'muted'
          : fy.revenueGrowthPct < 0
            ? 'negative'
            : 'teal',
      statusLabel:
        fy.status === 'loss'
          ? 'Loss'
          : fy.status === 'break-even'
            ? 'Break-even'
            : 'Profitable',
      isLatestRow: fy.isLatest,
      highlightRevenueGold: fy.isUnusualRevenueDrop,
    };
  });

  const drop = ds.unusualRevenueDrop;

  return {
    companyChip: ds.companyShortName,
    currentPeriodBadge: latest ? `Current · ${latest.fyDisplay}` : 'Current · Unavailable',
    companyStrip: {
      monogram: ds.monogram,
      name: ds.companyName,
      cin: 'Not in extract',
      latestFy: latest ? latest.fyDisplay : 'Unavailable',
      recordsLabel: `${ds.reportedFinancialYears.length} Financial Years`,
      unitLabel: 'INR · ₹ Lakhs',
    },
    kpis: [
      {
        id: 'latest-revenue',
        title: 'Latest Revenue',
        value:
          latest?.revenueLakhs !== null && latest?.revenueLakhs !== undefined
            ? formatLakhsL(latest.revenueLakhs)
            : 'Unavailable',
        subtitle: latest?.record ? `${latest.fyDisplay} (${latest.record.filingId})` : 'Unavailable',
        tone: 'gold',
        nowrapValue: true,
      },
      {
        id: 'latest-profit',
        title: 'Latest Profit',
        value:
          latest?.profitLakhs !== null && latest?.profitLakhs !== undefined
            ? formatLakhsL(latest.profitLakhs)
            : 'Unavailable',
        subtitle: latest?.record ? `${latest.fyDisplay} (${latest.record.filingId})` : 'Unavailable',
        tone: 'teal',
        nowrapValue: true,
      },
      {
        id: 'profit-margin',
        title: 'Profit Margin',
        value:
          latest?.marginPct !== null && latest?.marginPct !== undefined
            ? `${latest.marginPct.toFixed(2)}%`
            : 'Unavailable',
        subtitle: 'Profit as a percentage of revenue.',
        tone: 'gold',
        balanceSubtitle: true,
      },
      {
        id: 'revenue-growth',
        title: 'Revenue Growth',
        value:
          latest?.revenueGrowthPct !== null && latest?.revenueGrowthPct !== undefined
            ? `${latest.revenueGrowthPct >= 0 ? '+' : ''}${latest.revenueGrowthPct.toLocaleString('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}%`
            : 'Unavailable',
        subtitle:
          prevToLatest && !prevToLatest.missing && prevToLatest.revenueLakhs !== null
            ? `Compared with ${prevToLatest.fyDisplay} (${formatCompactDrop(prevToLatest.revenueLakhs)}).`
            : 'Consecutive prior year unavailable.',
        tone: 'teal',
        nowrapValue: true,
        balanceSubtitle: true,
      },
    ],
    series: ds.financialYears.map((fy) => {
      let note: string | undefined;
      if (fy.missing) {
        note = 'Missing financial year';
      } else if (fy.isRevised && fy.record) {
        note = `Revised ${fy.record.filingId} (primary)`;
      } else if (fy.hasDuplicate && fy.record) {
        note = `Duplicate ID ${fy.record.filingId}`;
      } else if (fy.isUnusualRevenueDrop && fy.record) {
        note = `Unusual revenue movement (${fy.record.filingId})`;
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
        fy: fy.fy.replace('-', '–'),
        revenue: fy.revenueLakhs,
        profit: fy.profitLakhs,
        margin: fy.marginPct,
        missing: fy.missing,
        note,
      };
    }),
    revenueGrowthRows,
    profitGrowthRows,
    statusSlots: ds.financialYears.map((fy) => ({
      shortLabel: fy.fy.slice(2).replace('-', '–'),
      status: fy.missing ? 'missing' : fy.status === 'loss' ? 'loss' : 'profitable',
    })),
    statusSlotsSubtitle: `${ds.financialYears.length} financial-year slots`,
    statusSummary: {
      profitable: `${ds.profitableYearsCount} Profitable`,
      loss: `${ds.lossYearsCount} Loss`,
      missing: `${ds.missingYearsCount} Missing`,
    },
    bestYear: {
      highestRevenue:
        ds.bestRevenueYear?.revenueLakhs !== null && ds.bestRevenueYear?.revenueLakhs !== undefined
          ? formatLakhsFull(ds.bestRevenueYear.revenueLakhs)
          : 'Unavailable',
      highestRevenueFy: ds.bestRevenueYear?.fyDisplay ?? 'Unavailable',
      highestProfit:
        ds.bestProfitYear?.profitLakhs !== null && ds.bestProfitYear?.profitLakhs !== undefined
          ? formatLakhsFull(ds.bestProfitYear.profitLakhs)
          : 'Unavailable',
      highestProfitFy: ds.bestProfitYear?.fyDisplay ?? 'Unavailable',
    },
    observation: drop
      ? {
          eyebrow: `Attention · ${drop.dropEntry.fyDisplay}`,
          title: 'An Unusual Revenue Movement',
          currentLabel: `${drop.dropEntry.fyDisplay} Revenue`,
          currentRevenue: formatLakhsFull(drop.dropEntry.revenueLakhs ?? 0),
          previousLabel: `Previous Year (${drop.prevEntry.fyDisplay})`,
          previousRevenue: formatLakhsFull(drop.prevEntry.revenueLakhs ?? 0),
          reportedChange: `Approximately ${(drop.dropEntry.revenueGrowthPct ?? 0).toFixed(1)}%`,
          body: `The company reported a substantial decline in revenue during ${drop.dropEntry.fyDisplay} compared with the previous financial year. This movement requires further investigation.`,
        }
      : null,
    tableSubtitle:
      firstFy && lastFy
        ? `All ${ds.financialYears.length} financial-year slots from ${firstFy.fyDisplay} through ${lastFy.fyDisplay} (normalized to ₹ Lakhs)`
        : 'Normalized to ₹ Lakhs',
    historicalRecords,
    methodology: {
      sourceNote: `Source: Provided MCA-style filing dataset (${ds.sourceFileName}).`,
      bullets: [
        {
          text: 'All financial values are normalised into a common unit before comparison.',
          dotTone: 'gold',
        },
        {
          text: 'Revised financial statements take precedence over original statements for primary calculations.',
          dotTone: 'gold',
        },
        {
          text: 'Missing financial values are preserved as unavailable rather than treated as zero.',
          dotTone: 'teal',
        },
        {
          text: 'Growth percentages are calculated only between comparable consecutive financial years.',
          dotTone: 'teal',
        },
      ],
      disclaimer:
        'Financial figures represent reported filing information and calculated insights. Unusual movements should be investigated and are not proof of financial misconduct.',
    },
  };
}
