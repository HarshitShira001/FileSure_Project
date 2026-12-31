import { useCallback, useMemo, useState } from 'react';
import type { FilingStatus, ProcessedFilingItem } from '../types/filing';

export function useFilingFilters(filings: ProcessedFilingItem[]) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [fyFilter, setFyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | FilingStatus>('all');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');

  const filteredFilings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = filings.filter((item) => {
      const r = item.raw;
      if (typeFilter !== 'all' && r.filing_type !== typeFilter) return false;
      if (fyFilter !== 'all' && r.financial_year !== fyFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (q) {
        const hay = [
          r.filing_id,
          r.filing_type,
          item.typeInfo.label,
          r.filing_date,
          r.financial_year ?? '',
          r.director_name ?? '',
          (r.directors ?? []).join(' '),
          r.lender ?? '',
          r.notes ?? '',
          item.summary,
          item.status,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const ta = a.parsedDate.valid && a.parsedDate.ts !== null ? a.parsedDate.ts : 0;
      const tb = b.parsedDate.valid && b.parsedDate.ts !== null ? b.parsedDate.ts : 0;
      return sortDir === 'asc' ? ta - tb : tb - ta;
    });
  }, [filings, searchQuery, typeFilter, fyFilter, statusFilter, sortDir]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    typeFilter !== 'all' ||
    fyFilter !== 'all' ||
    statusFilter !== 'all';

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setTypeFilter('all');
    setFyFilter('all');
    setStatusFilter('all');
  }, []);

  return {
    searchQuery,
    setSearchQuery,
    typeFilter,
    setTypeFilter,
    fyFilter,
    setFyFilter,
    statusFilter,
    setStatusFilter,
    sortDir,
    setSortDir,
    filteredFilings,
    hasActiveFilters,
    resetFilters,
  };
}
