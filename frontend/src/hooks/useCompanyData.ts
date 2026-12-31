import { useMemo } from 'react';
import { PROCESSED_COMPANY_DATASET } from '../services/filingsEngine';
import { buildOverviewPayload } from '../data/overviewData';
import { buildFinancialPerformancePayload } from '../data/financialPerformanceData';
import { buildDataInsightsPayload } from '../data/dataInsightsData';
import { buildCompanyTimelinePayload } from '../data/companyTimelineData';
import { buildFilingHistoryPayload } from '../data/filingHistoryData';
import { buildCompanyProfilePayload } from '../data/companyProfileData';
import type { CompanyOverviewPayload } from '../types/api';
import type { FinancialPerformancePayload } from '../types/financial';
import type { DataInsightsPayload } from '../types/anomaly';
import type { CompanyTimelinePayload } from '../types/timeline';
import type { FilingHistoryPayload } from '../types/filing';
import type { CompanyProfilePagePayload } from '../types/company';

interface UseCompanyDataResult {
  data: CompanyOverviewPayload;
  financialPerformance: FinancialPerformancePayload;
  dataInsights: DataInsightsPayload;
  companyTimeline: CompanyTimelinePayload;
  filingHistory: FilingHistoryPayload;
  companyProfile: CompanyProfilePagePayload;
  loading: boolean;
  error: string | null;
}

export function useCompanyData(): UseCompanyDataResult {
  return useMemo(
    () => ({
      data: buildOverviewPayload(PROCESSED_COMPANY_DATASET),
      financialPerformance: buildFinancialPerformancePayload(PROCESSED_COMPANY_DATASET),
      dataInsights: buildDataInsightsPayload(PROCESSED_COMPANY_DATASET),
      companyTimeline: buildCompanyTimelinePayload(PROCESSED_COMPANY_DATASET),
      filingHistory: buildFilingHistoryPayload(PROCESSED_COMPANY_DATASET),
      companyProfile: buildCompanyProfilePayload(PROCESSED_COMPANY_DATASET),
      loading: false,
      error: null,
    }),
    [],
  );
}
