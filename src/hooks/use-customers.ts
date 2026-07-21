import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/https';
import type { Customer, CustomersQuery, PaginatedCustomersResponse } from '@/types/customer';

export const customersKeys = {
  all: (storeId: string) => ['customers', storeId] as const,
  list: (storeId: string, query: CustomersQuery) => ['customers', storeId, query] as const,
  detail: (storeId: string, id: string) => ['customer', storeId, id] as const,
};

export function useCustomers(storeId: string, query: CustomersQuery) {
  return useQuery({
    queryKey: customersKeys.list(storeId, query),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (query.search) params.set('search', query.search);
      if (query.isWholesale !== undefined) params.set('isWholesale', String(query.isWholesale));
      if (query.page) params.set('page', String(query.page));
      if (query.limit) params.set('limit', String(query.limit));

      const response = await api.get<PaginatedCustomersResponse>(
        `/stores/${storeId}/customers?${params.toString()}`
      );
      return {
        customers: response.data,
        meta: {
          total: response.total,
          page: response.page,
          limit: response.limit,
          totalPages: Math.ceil(response.total / response.limit),
        },
      };
    },
    enabled: Boolean(storeId),
  });
}

export function useCustomer(storeId: string, customerId: string) {
  return useQuery({
    queryKey: customersKeys.detail(storeId, customerId),
    queryFn: () => api.get<Customer>(`/stores/${storeId}/customers/${customerId}`),
    enabled: Boolean(storeId) && Boolean(customerId),
  });
}

export function useUpdateCustomer(storeId: string, customerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { tags?: string[]; isWholesale?: boolean; storeCredit?: number; notes?: string }) =>
      api.patch<Customer>(`/stores/${storeId}/customers/${customerId}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customersKeys.all(storeId) });
      queryClient.invalidateQueries({ queryKey: customersKeys.detail(storeId, customerId) });
    },
  });
}

export function useCreateCustomer(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      name: string;
      phone?: string;
      email?: string;
      tags?: string[];
      isWholesale?: boolean;
      storeCredit?: number;
      notes?: string;
    }) => api.post<Customer>(`/stores/${storeId}/customers`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customersKeys.all(storeId) });
    },
  });
}

export function useDeleteCustomer(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (customerId: string) =>
      api.delete(`/stores/${storeId}/customers/${customerId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customersKeys.all(storeId) });
    },
  });
}

export function useBulkDeleteCustomers(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (customerIds: string[]) => {
      await Promise.all(
        customerIds.map((id) => api.delete(`/stores/${storeId}/customers/${id}`))
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customersKeys.all(storeId) });
    },
  });
}
