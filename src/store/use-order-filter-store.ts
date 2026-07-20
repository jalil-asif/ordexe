import type { ReadonlyURLSearchParams } from 'next/navigation';
import { create } from 'zustand';

export interface OrderFilterState {
  searchQuery: string;
  selectedStatus: string[]; // 'PENDING', 'CONFIRMED', etc.
  selectedPaymentStatus: string[]; // 'PAID', 'UNPAID', etc.
  pageSize: number;
  currentPage: number;
}

interface OrderFilterStore extends OrderFilterState {
  setSearchQuery: (searchQuery: string) => void;
  setSelectedStatus: (status: string[]) => void;
  setSelectedPaymentStatus: (paymentStatus: string[]) => void;
  setPageSize: (pageSize: number) => void;
  setCurrentPage: (currentPage: number) => void;
  setAllFilters: (filters: Partial<OrderFilterState>) => void;
  resetFilters: () => void;
}

const initialState: OrderFilterState = {
  searchQuery: '',
  selectedStatus: [],
  selectedPaymentStatus: [],
  pageSize: 50,
  currentPage: 1,
};

export const useOrderFilterStore = create<OrderFilterStore>((set) => ({
  ...initialState,
  setSearchQuery: (searchQuery) => set({ searchQuery, currentPage: 1 }),
  setSelectedStatus: (selectedStatus) =>
    set({ selectedStatus, currentPage: 1 }),
  setSelectedPaymentStatus: (selectedPaymentStatus) =>
    set({ selectedPaymentStatus, currentPage: 1 }),
  setPageSize: (pageSize) => set({ pageSize, currentPage: 1 }),
  setCurrentPage: (currentPage) => set({ currentPage }),
  setAllFilters: (filters) => set((state) => ({ ...state, ...filters })),
  resetFilters: () => set(initialState),
}));

const EMPTY_ARRAY: string[] = [];

export function parseOrderFiltersFromURL(
  searchParams: ReadonlyURLSearchParams | URLSearchParams,
): Partial<OrderFilterState> {
  const status = searchParams.get('status')?.split(',').filter(Boolean);
  const paymentStatus = searchParams
    .get('paymentStatus')
    ?.split(',')
    .filter(Boolean);

  return {
    searchQuery: searchParams.get('search') || '',
    selectedStatus: status && status.length > 0 ? status : EMPTY_ARRAY,
    selectedPaymentStatus:
      paymentStatus && paymentStatus.length > 0 ? paymentStatus : EMPTY_ARRAY,
    currentPage: parseInt(searchParams.get('page') || '1', 10) || 1,
    pageSize: parseInt(searchParams.get('limit') || '50', 10) || 50,
  };
}

export function serializeOrderFiltersToURL(state: {
  searchQuery?: string;
  selectedStatus?: string[];
  selectedPaymentStatus?: string[];
  currentPage?: number;
  pageSize?: number;
}): string {
  const params = new URLSearchParams();
  if (state.searchQuery) params.set('search', state.searchQuery);
  if (state.selectedStatus && state.selectedStatus.length > 0)
    params.set('status', state.selectedStatus.join(','));
  if (state.selectedPaymentStatus && state.selectedPaymentStatus.length > 0)
    params.set('paymentStatus', state.selectedPaymentStatus.join(','));
  if (state.currentPage && state.currentPage > 1)
    params.set('page', String(state.currentPage));
  if (state.pageSize && state.pageSize !== 50)
    params.set('limit', String(state.pageSize));

  return params.toString();
}
