import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import type { NavSectionId } from '../../types/company';

interface AppShellProps {
  activeSection: NavSectionId;
  onSelectSection: (section: NavSectionId, label: string) => void;
  toastMessage: string | null;
  children: ReactNode;
}

export function AppShell({
  activeSection,
  onSelectSection,
  toastMessage,
  children,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleOpenMobile = useCallback(() => setMobileOpen(true), []);
  const handleCloseMobile = useCallback(() => setMobileOpen(false), []);

  return (
    <>
      <div className="min-h-screen flex flex-col lg:flex-row">
        <Sidebar
          activeSection={activeSection}
          mobileOpen={mobileOpen}
          onOpenMobile={handleOpenMobile}
          onCloseMobile={handleCloseMobile}
          onSelectSection={onSelectSection}
        />

        {/* Main Content Area */}
        <main className="flex-1 lg:pl-[224px] min-w-0">
          <div className="max-w-[1280px] mx-auto px-gutter-md sm:px-gutter-lg xl:px-page-margin py-gutter-lg xl:py-gutter-xl pb-24 flex flex-col gap-section">
            {children}
          </div>
        </main>
      </div>

      {/* Subtle Navigation Feedback Toast */}
      <div
        id="nav-toast"
        role="status"
        aria-live="polite"
        hidden={!toastMessage}
        className="fixed bottom-6 right-6 z-50 bg-surface-elevated border border-border-highlight rounded-md px-gutter-md py-gutter-sm shadow-lg flex items-center gap-gutter-sm"
      >
        <span className="w-2 h-2 rounded-full bg-gold-accent" aria-hidden="true" />
        <span className="font-body text-body-sm text-text-primary">{toastMessage}</span>
      </div>
    </>
  );
}

export function useNavToast() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const showNavNotice = useCallback((targetName: string) => {
    setToastMessage(
      targetName.endsWith('.')
        ? targetName
        : targetName === 'Overview'
          ? 'Viewing Screen 01: Company Overview'
          : targetName === 'Financial Performance'
            ? 'Viewing Screen 02: Financial Performance'
            : targetName === 'Data Insights'
              ? 'Viewing Screen 03: Data Insights & Anomalies'
              : targetName === 'Company Timeline'
                ? 'Viewing Screen 04: Company Timeline'
                : targetName === 'Filing History'
                  ? 'Viewing Screen 05: Filing History'
                  : targetName === 'Company Profile'
                    ? 'Viewing Screen 06: Company Profile & Methodology'
                    : `${targetName} is planned for the next screen build.`,
    );
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      timerRef.current = null;
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return { toastMessage, showNavNotice };
}
