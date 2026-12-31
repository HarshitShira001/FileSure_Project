import type { CompanyProfileData, OverviewKpiItem } from './company';
import type { FinancialSnapshotData } from './financial';
import type { TimelineHighlightItem } from './timeline';
import type { DataQualityHighlightItem } from './anomaly';

export interface CompanyOverviewPayload {
  currentPeriodBadge: string;
  company: CompanyProfileData;
  kpis: OverviewKpiItem[];
  financialSnapshot: FinancialSnapshotData;
  keyDevelopments: TimelineHighlightItem[];
  dataQualityIssues: DataQualityHighlightItem[];
}
