import { useCallback, useEffect, useState } from 'react';
import { AppShell, useNavToast } from '../components/layout/AppShell';
import { CompanyOverview } from '../components/overview/CompanyOverview';
import { FinancialPerformance } from '../components/financials/FinancialPerformance';
import { DataInsights } from '../components/insights/DataInsights';
import { CompanyTimeline } from '../components/timeline/CompanyTimeline';
import { FilingExplorer } from '../components/filings/FilingExplorer';
import { CompanyProfilePage } from '../components/profile/CompanyProfilePage';
import { useCompanyData } from '../hooks/useCompanyData';
import type { NavSectionId } from '../types/company';

function readSectionFromHash(): NavSectionId {
  if (typeof window === 'undefined') return 'overview';
  if (window.location.hash === '#financial-performance') return 'financial-performance';
  if (window.location.hash === '#data-insights') return 'data-insights';
  if (window.location.hash === '#company-timeline') return 'company-timeline';
  if (window.location.hash === '#filing-history') return 'filing-history';
  if (window.location.hash === '#company-profile') return 'company-profile';
  return 'overview';
}

export function DashboardPage() {
  const {
    data,
    financialPerformance,
    dataInsights,
    companyTimeline,
    filingHistory,
    companyProfile,
  } = useCompanyData();
  const { toastMessage, showNavNotice } = useNavToast();
  const [activeSection, setActiveSection] = useState<NavSectionId>(readSectionFromHash);
  const [selectedFilingId, setSelectedFilingId] = useState<string | null>(null);
  const [focusTimelineFilingId, setFocusTimelineFilingId] = useState<string | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      setActiveSection(readSectionFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const companyName = data.company.name;
    const titles: Record<NavSectionId, string> = {
      overview: `FileSure — Company Overview | ${companyName}`,
      'financial-performance': `FileSure — Financial Performance | ${companyName}`,
      'data-insights': `FileSure — Data Insights & Anomalies | ${companyName}`,
      'company-timeline': `FileSure — Company Timeline | ${companyName}`,
      'filing-history': `FileSure — Filing History | ${companyName}`,
      'company-profile': `FileSure — Company Profile & Methodology | ${companyName}`,
    };
    document.title = titles[activeSection];
  }, [activeSection, data.company.name]);

  const navigateTo = useCallback((section: NavSectionId) => {
    setActiveSection(section);
    const targetHash = `#${section}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleNavigateFilings = useCallback(
    (filingId?: string) => {
      setSelectedFilingId(filingId ?? null);
      navigateTo('filing-history');
    },
    [navigateTo],
  );

  const handleNavigateTimeline = useCallback(
    (filingId?: string) => {
      setFocusTimelineFilingId(filingId ?? null);
      navigateTo('company-timeline');
    },
    [navigateTo],
  );

  const handleSelectSection = useCallback(
    (section: NavSectionId, _label: string) => {
      if (section === 'filing-history') setSelectedFilingId(null);
      if (section === 'company-timeline') setFocusTimelineFilingId(null);
      navigateTo(section);
    },
    [navigateTo],
  );

  const clearSelectedFilingId = useCallback(() => setSelectedFilingId(null), []);
  const clearFocusTimelineFilingId = useCallback(() => setFocusTimelineFilingId(null), []);

  return (
    <AppShell
      activeSection={activeSection}
      onSelectSection={handleSelectSection}
      toastMessage={toastMessage}
    >
      {activeSection === 'financial-performance' ? (
        <FinancialPerformance
          data={financialPerformance}
          onNavigateOverview={() => navigateTo('overview')}
          onNavigateInsights={() => navigateTo('data-insights')}
        />
      ) : activeSection === 'data-insights' ? (
        <DataInsights
          data={dataInsights}
          onNavigateOverview={() => navigateTo('overview')}
          onNavigateFinancials={() => navigateTo('financial-performance')}
          onNavigateTimeline={() => handleNavigateTimeline()}
          onNavigateFilings={() => handleNavigateFilings()}
        />
      ) : activeSection === 'company-timeline' ? (
        <CompanyTimeline
          data={companyTimeline}
          focusFilingId={focusTimelineFilingId}
          onClearFocusFilingId={clearFocusTimelineFilingId}
          onNavigateOverview={() => navigateTo('overview')}
          onNavigateInsights={() => navigateTo('data-insights')}
          onNavigateFilings={handleNavigateFilings}
        />
      ) : activeSection === 'filing-history' ? (
        <FilingExplorer
          data={filingHistory}
          initialFilingId={selectedFilingId}
          onClearInitialFilingId={clearSelectedFilingId}
          onNavigateOverview={() => navigateTo('overview')}
          onNavigateInsights={() => navigateTo('data-insights')}
          onNavigateTimeline={handleNavigateTimeline}
        />
      ) : activeSection === 'company-profile' ? (
        <CompanyProfilePage
          data={companyProfile}
          onNavigateOverview={() => navigateTo('overview')}
          onNavigateInsights={() => navigateTo('data-insights')}
          onShowToast={showNavNotice}
        />
      ) : (
        <CompanyOverview
          data={data}
          onNavigateInsights={() => navigateTo('data-insights')}
          onNavigateTimeline={() => handleNavigateTimeline()}
        />
      )}
    </AppShell>
  );
}
