import type { CompanyOverviewPayload } from '../../types/api';
import { Header } from '../layout/Header';
import { CompanyProfile } from './CompanyProfile';
import { MetricCard } from './MetricCard';
import { FinancialSnapshot } from './FinancialSnapshot';
import { KeyDevelopments } from './KeyDevelopments';
import { DataQualityPanel } from './DataQualityPanel';

interface CompanyOverviewProps {
  data: CompanyOverviewPayload;
  onNavigateInsights: () => void;
  onNavigateTimeline: () => void;
}

export function CompanyOverview({
  data,
  onNavigateInsights,
  onNavigateTimeline,
}: CompanyOverviewProps) {
  return (
    <>
      <Header currentPeriodBadge={data.currentPeriodBadge} />

      <CompanyProfile company={data.company} />

      {/* 4 KPI Cards */}
      <section
        aria-label="Key Performance Indicators"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        {data.kpis.map((item) => (
          <MetricCard key={item.id} item={item} />
        ))}
      </section>

      <FinancialSnapshot snapshot={data.financialSnapshot} />

      {/* Two-Column Lower Section: Key Developments & Data Quality */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
        <KeyDevelopments items={data.keyDevelopments} onViewAll={onNavigateTimeline} />
        <DataQualityPanel items={data.dataQualityIssues} onViewDetails={onNavigateInsights} />
      </div>
    </>
  );
}
