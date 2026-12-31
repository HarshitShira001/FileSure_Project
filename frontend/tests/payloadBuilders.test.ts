import { describe, expect, it } from 'vitest';
import { PROCESSED_COMPANY_DATASET } from '../src/services/filingsEngine';
import { buildOverviewPayload } from '../src/data/overviewData';
import { buildFinancialPerformancePayload } from '../src/data/financialPerformanceData';
import { buildDataInsightsPayload } from '../src/data/dataInsightsData';
import { buildCompanyTimelinePayload } from '../src/data/companyTimelineData';
import { buildFilingHistoryPayload } from '../src/data/filingHistoryData';
import { buildCompanyProfilePayload } from '../src/data/companyProfileData';
import { formatLakhsCompact, formatLakhsFull } from '../src/utils/formatters';

describe('formatters', () => {
  it('formats positive and negative lakh figures consistently', () => {
    expect(formatLakhsCompact(1124.6)).toBe('₹1124.60L');
    expect(formatLakhsCompact(-22.6)).toBe('-₹22.60L');
    expect(formatLakhsFull(1124.6)).toBe('₹1,124.60 Lakh');
    expect(formatLakhsFull(-3.1)).toBe('-₹3.10 Lakh');
  });
});

describe('All 6 screen payload builders stay consistent with filings.json', () => {
  const ds = PROCESSED_COMPANY_DATASET;

  it('Screen 1: Overview payload', () => {
    const ov = buildOverviewPayload(ds);
    expect(ov.company.name).toBe('Tarangini Packaging Private Limited');
    expect(ov.kpis).toHaveLength(4);
    expect(ov.kpis[0].value).toBe('19');
    expect(ov.kpis[1].value).toBe('₹1,124.60 Lakh');
    expect(ov.kpis[2].value).toBe('₹102.30 Lakh');
    expect(ov.kpis[3].value).toBe('8');
    expect(ov.financialSnapshot.series).toHaveLength(9);
    expect(ov.financialSnapshot.series.find((p) => p.fy === '2020-21')?.missing).toBe(true);
    expect(ov.dataQualityIssues).toHaveLength(5);
    expect(ov.keyDevelopments).toHaveLength(6);
  });

  it('Screen 2: Financial Performance payload', () => {
    const fp = buildFinancialPerformancePayload(ds);
    expect(fp.historicalRecords).toHaveLength(9);
    expect(fp.statusSlots).toHaveLength(9);
    expect(fp.statusSummary.profitable).toBe('6 Profitable');
    expect(fp.statusSummary.loss).toBe('2 Loss');
    expect(fp.statusSummary.missing).toBe('1 Missing');
    expect(fp.observation?.reportedChange).toBe('Approximately -98.6%');
    expect(fp.bestYear.highestRevenue).toBe('₹1,124.60 Lakh');
    expect(fp.bestYear.highestProfit).toBe('₹102.30 Lakh');
  });

  it('Screen 3: Data Insights payload', () => {
    const di = buildDataInsightsPayload(ds);
    expect(di.filterCounts).toEqual({ all: 7, high: 4, medium: 2, info: 1 });
    expect(di.anomalies).toHaveLength(7);
    expect(di.monitorBars).toHaveLength(3);
    expect(di.affectedRecords).toHaveLength(9);
  });

  it('Screen 4: Company Timeline payload', () => {
    const tl = buildCompanyTimelinePayload(ds);
    expect(tl.totalFilings).toBe(19);
    expect(tl.entries.filter((e) => e.kind === 'event')).toHaveLength(17);
    expect(tl.entries.filter((e) => e.kind === 'gap')).toHaveLength(1);
    expect(tl.undatedEntries).toHaveLength(0);
    expect(tl.milestones).toHaveLength(6);
    expect(tl.entries.some((e) => e.kind === 'event' && e.record.filing_id === 'S1015')).toBe(true);
    expect(tl.entries.some((e) => e.kind === 'event' && e.record.filing_id === 'S1043')).toBe(true);
    expect(tl.entries.some((e) => e.kind === 'event' && e.record.filing_id === 'S1205')).toBe(true);
  });

  it('Screen 5: Filing History payload', () => {
    const fh = buildFilingHistoryPayload(ds);
    expect(fh.totalFilings).toBe(19);
    expect(fh.filings).toHaveLength(19);
    expect(fh.categoriesCount).toBe(8);
    expect(fh.revisedCount).toBe(1);
    expect(fh.flaggedCount).toBe(6);
    expect(fh.missingFyNotices).toHaveLength(1);
    expect(fh.missingFyNotices[0].fy).toBe('2020-21');
    // Raw payload is preserved verbatim on every record
    const dup = fh.filings.find((f) => f.raw.is_duplicate_record);
    expect(dup?.raw.rawPayload.filed).toBe('2019-10-29');
  });

  it('Screen 6: Company Profile payload', () => {
    const cp = buildCompanyProfilePayload(ds);
    expect(cp.totalRecords).toBe(19);
    expect(cp.anomalyHandlingRows).toHaveLength(7);
    const totalCatSum = cp.categoryCounts.reduce((acc, c) => acc + c.count, 0);
    expect(totalCatSum).toBe(19);
    expect(cp.companyTagline).toContain('made up');
  });
});
