import { describe, expect, it } from 'vitest';
import {
  formatFyAscii,
  formatFyDisplay,
  parseSourceDate,
  PROCESSED_COMPANY_DATASET,
  processFilingsDataset,
} from '../src/services/filingsEngine';

describe('parseSourceDate', () => {
  it('parses ISO YYYY-MM-DD dates accurately', () => {
    const parsed = parseSourceDate('2016-07-11');
    expect(parsed.valid).toBe(true);
    expect(parsed.iso).toBe('2016-07-11');
    expect(parsed.format).toBe('YYYY-MM-DD');
    expect(parsed.year).toBe(2016);
    expect(parsed.formattedShort).toBe('11 Jul 2016');
    expect(parsed.formattedLong).toBe('11 July 2016');
  });

  it('parses DD/MM/YYYY dates into the same canonical ISO value as YYYY-MM-DD', () => {
    const dmy = parseSourceDate('29/10/2019');
    const iso = parseSourceDate('2019-10-29');
    expect(dmy.valid).toBe(true);
    expect(dmy.format).toBe('DD/MM/YYYY');
    expect(dmy.iso).toBe(iso.iso);
    expect(dmy.ts).toBe(iso.ts);
  });

  it('rejects impossible calendar dates and unsupported formats', () => {
    expect(parseSourceDate('2023-02-29').valid).toBe(false);
    expect(parseSourceDate('31/04/2020').valid).toBe(false);
    expect(parseSourceDate('Oct 29, 2019').valid).toBe(false);
    expect(parseSourceDate('not-a-date').valid).toBe(false);
    expect(parseSourceDate('').valid).toBe(false);
    expect(parseSourceDate(null).valid).toBe(false);
  });
});

describe('FY formatting helpers', () => {
  it('formats financial years with ASCII hyphen and en-dash variants', () => {
    expect(formatFyAscii('2024-25')).toBe('FY 2024-25');
    expect(formatFyDisplay('2024-25')).toBe('FY 2024–25');
  });
});

describe('PROCESSED_COMPANY_DATASET (live frontend/src/data/filings.json)', () => {
  const ds = PROCESSED_COMPANY_DATASET;

  it('loads Tarangini Packaging Private Limited with all 19 source records and 18 unique IDs', () => {
    expect(ds.companyName).toBe('Tarangini Packaging Private Limited');
    expect(ds.companyShortName).toBe('Tarangini Packaging');
    expect(ds.monogram).toBe('TP');
    expect(ds.sourceNote).toBe('This company and every figure are made up.');
    expect(ds.totalSourceFilings).toBe(19);
    expect(ds.uniqueFilingIdsCount).toBe(18);
    expect(ds.duplicateRecordsCount).toBe(1);
    expect(ds.distinctCategories.length).toBe(8);
  });

  it('identifies incorporation date correctly as 2016-07-11 (not 2020-01-20 loan date)', () => {
    expect(ds.incorporationRecord?.filingId).toBe('S1001');
    expect(ds.incorporationRecord?.parsedDate.iso).toBe('2016-07-11');
    expect(ds.incorporationYear).toBe(2016);
  });

  it('normalizes rupees, lakhs, and crores into ₹ Lakhs accurately', () => {
    const fy1617 = ds.reportedFinancialYears.find((y) => y.fy === '2016-17');
    const fy2223 = ds.reportedFinancialYears.find((y) => y.fy === '2022-23');
    const fy2425 = ds.reportedFinancialYears.find((y) => y.fy === '2024-25');
    expect(fy1617?.revenueLakhs).toBe(18.4);
    expect(fy1617?.profitLakhs).toBe(-3.1);
    expect(fy1617?.status).toBe('loss');
    expect(fy2223?.revenueLakhs).toBe(638);
    expect(fy2223?.profitLakhs).toBe(54);
    expect(fy2425?.revenueLakhs).toBe(1124.6);
    expect(fy2425?.profitLakhs).toBe(102.3);
  });

  it('deduplicates S1081 without losing the duplicate record from source records', () => {
    const s1081Records = ds.records.filter((r) => r.filingId === 'S1081');
    expect(s1081Records).toHaveLength(2);
    expect(s1081Records.filter((r) => r.isDuplicate)).toHaveLength(1);
    expect(s1081Records.filter((r) => r.hasDuplicateSibling)).toHaveLength(1);

    const fy1819 = ds.reportedFinancialYears.find((y) => y.fy === '2018-19');
    expect(fy1819?.revenueLakhs).toBe(214.7);
    expect(fy1819?.profitLakhs).toBe(18.2);
  });

  it('selects revised S1171 as primary for FY 2021-22 while retaining superseded S1166', () => {
    const fy2122 = ds.reportedFinancialYears.find((y) => y.fy === '2021-22');
    expect(fy2122?.isRevised).toBe(true);
    expect(fy2122?.record?.filingId).toBe('S1171');
    expect(fy2122?.revenueLakhs).toBe(412.9);
    expect(fy2122?.profitLakhs).toBe(29.8);
    expect(fy2122?.originalSupersededRecord?.filingId).toBe('S1166');
    expect(fy2122?.originalSupersededRecord?.revenueLakhs).toBe(402.9);
    expect(fy2122?.originalSupersededRecord?.profitLakhs).toBe(31.5);
  });

  it('preserves missing FY 2020-21 as null/missing and does not compute growth across the gap', () => {
    expect(ds.financialYears).toHaveLength(9);
    expect(ds.reportedFinancialYears).toHaveLength(8);
    expect(ds.missingFinancialYears.map((m) => m.fy)).toEqual(['2020-21']);

    const fy2021 = ds.financialYears.find((y) => y.fy === '2020-21');
    const fy2122 = ds.financialYears.find((y) => y.fy === '2021-22');
    expect(fy2021?.missing).toBe(true);
    expect(fy2021?.revenueLakhs).toBeNull();
    expect(fy2021?.profitLakhs).toBeNull();
    expect(fy2021?.marginPct).toBeNull();
    expect(fy2122?.priorMissing).toBe(true);
    expect(fy2122?.revenueGrowthPct).toBeNull();
    expect(fy2122?.profitGrowthPct).toBeNull();
  });

  it('computes growth, margins, and P&L status correctly for consecutive years', () => {
    const fy1718 = ds.reportedFinancialYears.find((y) => y.fy === '2017-18');
    const fy1920 = ds.reportedFinancialYears.find((y) => y.fy === '2019-20');
    const fy2324 = ds.reportedFinancialYears.find((y) => y.fy === '2023-24');
    const fy2425 = ds.reportedFinancialYears.find((y) => y.fy === '2024-25');

    expect(fy1718?.profitGrowthPct).toBeNull(); // turnaround from loss to profit
    expect(fy1718?.revenueGrowthPct).toBeCloseTo(423.913, 2);
    expect(fy1920?.status).toBe('loss');
    expect(fy2324?.isUnusualRevenueDrop).toBe(true);
    expect(fy2324?.revenueGrowthPct).toBeCloseTo(-98.6034, 2);
    expect(fy2425?.marginPct).toBeCloseTo(9.0966, 2);
    expect(fy2425?.revenueGrowthPct).toBeCloseTo(12521.7733, 2);
  });

  it('detects all 7 deterministic anomaly categories with exact severity breakdown (4H / 2M / 1I)', () => {
    expect(ds.anomalies).toHaveLength(7);
    expect(ds.anomalies.filter((a) => a.severity === 'high')).toHaveLength(4);
    expect(ds.anomalies.filter((a) => a.severity === 'medium')).toHaveLength(2);
    expect(ds.anomalies.filter((a) => a.severity === 'info')).toHaveLength(1);
    expect(ds.anomalies.map((a) => a.code)).toEqual(
      expect.arrayContaining([
        'DUPLICATE_FILING_ID',
        'REVISED_STATEMENT',
        'MISSING_FINANCIAL_YEAR',
        'LOAN_CHRONOLOGY_CONFLICT',
        'UNUSUAL_REVENUE_DROP',
        'MIXED_DATE_FORMATS',
        'DIRECTOR_TRANSITION',
      ]),
    );
  });

  it('flags Sample Bank loan chronology conflict (204 days reversed) without altering source dates', () => {
    expect(ds.loanConflicts).toHaveLength(1);
    const conflict = ds.loanConflicts[0];
    expect(conflict.repayment.filingId).toBe('S1190');
    expect(conflict.repayment.parsedDate.iso).toBe('2019-06-30');
    expect(conflict.registration.filingId).toBe('S1102');
    expect(conflict.registration.parsedDate.iso).toBe('2020-01-20');
    expect(conflict.daysBefore).toBe(204);
  });

  it('keeps same-day director departure and appointment on 2020-12-02 separate', () => {
    expect(ds.directorTransitions).toHaveLength(1);
    const grp = ds.directorTransitions[0];
    expect(grp.dateIso).toBe('2020-12-02');
    expect(grp.departures.map((r) => r.directorName)).toEqual(['Arvind Rao']);
    expect(grp.appointments.map((r) => r.directorName)).toEqual(['Farah Khan']);
  });
});

describe('processFilingsDataset edge cases', () => {
  it('handles empty datasets safely without throwing or fabricating values', () => {
    const empty = processFilingsDataset({ company: 'Empty Co', filings: [] }, 'empty.json');
    expect(empty.totalSourceFilings).toBe(0);
    expect(empty.financialYears).toHaveLength(0);
    expect(empty.latestFinancialYear).toBeNull();
    expect(empty.anomalies).toHaveLength(0);
    expect(empty.companyAgeYears).toBeNull();
  });

  it('flags invalid dates, unsupported units, and ambiguous multiple statements', () => {
    const custom = processFilingsDataset({
      company: 'Edge Case Corp',
      filings: [
        {
          id: 'E1',
          form: 'Accounts',
          filed: 'invalid-date',
          financial_year: '2022-23',
          unit: 'millions',
          revenue: 5,
          profit: 1,
        },
        {
          id: 'E2',
          form: 'Accounts',
          filed: '2023-10-01',
          financial_year: '2023-24',
          unit: 'lakhs',
          revenue: 100,
          profit: 0,
        },
        {
          id: 'E3',
          form: 'Accounts',
          filed: '2023-11-01',
          financial_year: '2023-24',
          unit: 'lakhs',
          revenue: 0,
          profit: 0,
        },
        {
          id: 'E4',
          form: 'Custom Mystery Form',
          filed: '2024-01-15',
          financial_year: null,
        },
      ],
    });

    expect(custom.invalidDateRecords).toHaveLength(1);
    expect(custom.records.find((r) => r.filingId === 'E1')?.unitSupported).toBe(false);
    expect(custom.records.find((r) => r.filingId === 'E3')?.revenueLakhs).toBe(0);
    expect(custom.anomalies.map((a) => a.code)).toEqual(
      expect.arrayContaining([
        'INVALID_FILING_DATE',
        'UNSUPPORTED_FINANCIAL_UNIT',
        'AMBIGUOUS_MULTIPLE_ACCOUNTS',
      ]),
    );
    const fy2324 = custom.reportedFinancialYears.find((y) => y.fy === '2023-24');
    expect(fy2324?.marginPct).toBeNull(); // avoids division by zero
    expect(fy2324?.status).toBe('break-even');
    expect(custom.distinctCategories).toContain('Custom Mystery Form');
  });
});
