import { create } from 'zustand';
import type { HrScholarshipStatus } from '../model/types';

interface ScholarshipsUiState {
  page: number;
  search: string;
  status: HrScholarshipStatus | 'all';
  sort: 'createdAt' | 'deadline' | 'amount';
  order: 'asc' | 'desc';
  advancedFilterOpen: boolean;
  setPage: (page: number) => void;
  setSearch: (search: string) => void;
  setStatus: (status: HrScholarshipStatus | 'all') => void;
  setSort: (sort: 'createdAt' | 'deadline' | 'amount') => void;
  setOrder: (order: 'asc' | 'desc') => void;
  setAdvancedFilterOpen: (open: boolean) => void;
  resetFilters: () => void;
}

const defaultState = {
  page: 1,
  search: '',
  status: 'all' as HrScholarshipStatus | 'all',
  sort: 'createdAt' as const,
  order: 'desc' as const,
  advancedFilterOpen: false
};

export const useScholarshipsUiStore = create<ScholarshipsUiState>((set) => ({
  ...defaultState,
  setPage: (page) => set({ page }),
  setSearch: (search) => set({ search, page: 1 }),
  setStatus: (status) => set({ status, page: 1 }),
  setSort: (sort) => set({ sort, page: 1 }),
  setOrder: (order) => set({ order, page: 1 }),
  setAdvancedFilterOpen: (advancedFilterOpen) => set({ advancedFilterOpen }),
  resetFilters: () => set(defaultState)
}));

