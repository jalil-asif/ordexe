import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getCustomers,
  getCustomerById,
  updateCustomer,
  createCustomer,
  deleteCustomer,
  bulkDeleteCustomers,
} from '@/services/customer.service';
import type { CustomersQuery } from '@ordexe/shared/types/customer';
import { toastMutationError } from "@/lib/mutation-errors";

export const customersKeys = {
  all: (storeId: string) => ['customers', storeId] as const,
  list: (storeId: string, query: CustomersQuery) => ['customers', storeId, query] as const,
  detail: (storeId: string, id: string) => ['customer', storeId, id] as const,
};

export function useCustomers(storeId: string, query: CustomersQuery) {
  return useQuery({
    queryKey: customersKeys.list(storeId, query),
    queryFn: () => getCustomers(storeId, query),
    enabled: Boolean(storeId),
  });
}

export function useCustomer(storeId: string, customerId: string) {
  return useQuery({
    queryKey: customersKeys.detail(storeId, customerId),
    queryFn: () => getCustomerById(storeId, customerId),
    enabled: Boolean(storeId) && Boolean(customerId),
  });
}

export function useUpdateCustomer(storeId: string, customerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      name?: string;
      phone?: string;
      email?: string;
      tags?: string[];
      isWholesale?: boolean;
      notes?: string;
    }) =>
      updateCustomer(storeId, customerId, payload),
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
      notes?: string;
    }) => createCustomer(storeId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customersKeys.all(storeId) });
    },
  });
}

export function useDeleteCustomer(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (customerId: string) => deleteCustomer(storeId, customerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customersKeys.all(storeId) });
    },
    onError: toastMutationError,
  });
}

export function useBulkDeleteCustomers(storeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (customerIds: string[]) => bulkDeleteCustomers(storeId, customerIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customersKeys.all(storeId) });
    },
    onError: toastMutationError,
  });
}
