import { useEffect } from 'react';
import { PRIMARY_NAV_ITEMS } from '../../data/overviewData';
import type { NavSectionId } from '../../types/company';

interface SidebarProps {
  activeSection: NavSectionId;
  mobileOpen: boolean;
  onOpenMobile: () => void;
  onCloseMobile: () => void;
  onSelectSection: (section: NavSectionId, label: string) => void;
}

function NavIcon({ id, active }: { id: NavSectionId; active: boolean }) {
  const iconClass = active ? 'w-4 h-4 shrink-0 text-gold-accent' : 'w-4 h-4 shrink-0';

  switch (id) {
    case 'overview':
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect width="7" height="9" x="3" y="3" rx="1" />
          <rect width="7" height="5" x="14" y="3" rx="1" />
          <rect width="7" height="9" x="14" y="12" rx="1" />
          <rect width="7" height="5" x="3" y="16" rx="1" />
        </svg>
      );
    case 'financial-performance':
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 3v18h18" />
          <path d="m19 9-5 5-4-4-3 3" />
        </svg>
      );
    case 'data-insights':
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </svg>
      );
    case 'company-timeline':
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case 'filing-history':
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" x2="8" y1="13" y2="13" />
          <line x1="16" x2="8" y1="17" y2="17" />
        </svg>
      );
    case 'company-profile':
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
          <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
          <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
          <path d="M10 6h4" />
          <path d="M10 10h4" />
          <path d="M10 14h4" />
        </svg>
      );
  }
}

export function Sidebar({
  activeSection,
  mobileOpen,
  onOpenMobile,
  onCloseMobile,
  onSelectSection,
}: SidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-gutter-md py-gutter-sm bg-surface-sidebar border-b border-border-subtle">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-2 h-2 rounded-full bg-gold-accent" aria-hidden="true" />
          <span className="font-title text-title-md text-text-primary tracking-tight">
            File<span className="text-gold-accent">Sure</span>
          </span>
        </div>
        <button
          id="mobile-menu-btn"
          type="button"
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
          aria-controls="sidebar"
          onClick={onOpenMobile}
          className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface-card border border-border-subtle text-text-secondary hover:text-gold-accent hover:border-border-highlight transition-colors duration-state-change ease-state-change"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="4" x2="20" y1="12" y2="12" />
            <line x1="4" x2="20" y1="6" y2="6" />
            <line x1="4" x2="20" y1="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Mobile Sidebar Backdrop */}
      <div
        id="sidebar-backdrop"
        className="fixed inset-0 z-30 bg-surface-canvas/80 lg:hidden"
        hidden={!mobileOpen}
        onClick={onCloseMobile}
      />

      {/* Left Sidebar (Fixed 224px on Desktop) */}
      <aside
        id="sidebar"
        aria-label="Primary Navigation"
        className={`fixed inset-y-0 left-0 z-40 w-[224px] shrink-0 bg-surface-sidebar border-r border-border-subtle flex flex-col justify-between min-h-screen transform transition-transform duration-surface-enter ease-surface-enter lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="px-gutter-lg pt-gutter-lg pb-gutter-md border-b border-border-subtle">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-gutter-sm">
                <span className="w-2 h-2 rounded-full bg-gold-accent" aria-hidden="true" />
                <span className="font-title text-title-lg text-text-primary tracking-tight">
                  File<span className="text-gold-accent">Sure</span>
                </span>
              </div>
              <button
                id="mobile-close-btn"
                type="button"
                aria-label="Close navigation menu"
                onClick={onCloseMobile}
                className="lg:hidden text-text-muted hover:text-text-primary p-1"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>
            <p className="font-label text-label-sm text-text-muted uppercase tracking-widest mt-1">
              Company Intelligence
            </p>
          </div>

          {/* 6 Navigation Items */}
          <nav className="px-gutter-sm py-gutter-lg flex flex-col gap-gutter-xs">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isActive = item.id === activeSection;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    onSelectSection(item.id, item.label);
                    if (window.innerWidth < 1024) onCloseMobile();
                  }}
                  className={
                    isActive
                      ? 'relative flex items-center gap-gutter-sm px-3 py-2.5 rounded bg-brown-dark border border-border-highlight text-gold-accent transition-colors duration-state-change ease-state-change'
                      : 'flex items-center gap-gutter-sm px-3 py-2.5 rounded border border-transparent text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors duration-state-change ease-state-change'
                  }
                >
                  {isActive ? (
                    <span
                      className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-gold-accent"
                      aria-hidden="true"
                    />
                  ) : null}
                  <NavIcon id={item.id} active={isActive} />
                  <span className="font-label text-label-lg whitespace-nowrap">{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="px-gutter-lg py-gutter-md border-t border-border-subtle">
          <p className="font-label text-label-md text-text-secondary">Company Story</p>
          <p className="font-mono text-mono-sm text-text-muted mt-0.5">Version 1.0</p>
        </div>
      </aside>
    </>
  );
}
