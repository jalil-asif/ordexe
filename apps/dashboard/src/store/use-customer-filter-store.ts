import type { ReadonlyURLSearchParams } from 'next/navigation';
import { create } from 'zustand';

export interface CustomerFilterState {
  searchQuery: string;
  isWholesale?: boolean;
  pageSize: number;
  currentPage: number;
}

interface CustomerFilterStore extends CustomerFilterState {
  setSearchQuery: (searchQuery: string) => void;
  setIsWholesale: (isWholesale?: boolean) => void;
  setPageSize: (pageSize: number) => void;
  setCurrentPage: (currentPage: number) => void;
  setAllFilters: (filters: Partial<CustomerFilterState>) => void;
  resetFilters: () => void;
}

const initialState: CustomerFilterState = {
  searchQuery: '',
  isWholesale: undefined,
  pageSize: 50,
  currentPage: 1,
};

export const useCustomerFilterStore = create<CustomerFilterStore>((set) => ({
  ...initialState,
  setSearchQuery: (searchQuery) => set({ searchQuery, currentPage: 1 }),
  setIsWholesale: (isWholesale) => set({ isWholesale, currentPage: 1 }),
  setPageSize: (pageSize) => set({ pageSize, currentPage: 1 }),
  setCurrentPage: (currentPage) => set({ currentPage }),
  setAllFilters: (filters) => set((state) => ({ ...state, ...filters })),
  resetFilters: () => set(initialState),
}));

export function parseCustomerFiltersFromURL(
  searchParams: ReadonlyURLSearchParams | URLSearchParams,
): Partial<CustomerFilterState> {
  const isWholesaleParam = searchParams.get('isWholesale');
  
  return {
    searchQuery: searchParams.get('search') || '',
    isWholesale: isWholesaleParam === 'true' ? true : isWholesaleParam === 'false' ? false : undefined,
    currentPage: parseInt(searchParams.get('page') || '1', 10) || 1,
    pageSize: parseInt(searchParams.get('limit') || '50', 10) || 50,
  };
}

export function serializeCustomerFiltersToURL(state: {
  searchQuery?: string;
  isWholesale?: boolean;
  currentPage?: number;
  pageSize?: number;
}): string {
  const params = new URLSearchParams();
  if (state.searchQuery) params.set('search', state.searchQuery);
  if (state.isWholesale !== undefined) params.set('isWholesale', String(state.isWholesale));
  if (state.currentPage && state.currentPage > 1)
    params.set('page', String(state.currentPage));
  if (state.pageSize && state.pageSize !== 50)
    params.set('limit', String(state.pageSize));

  return params.toString();
}
