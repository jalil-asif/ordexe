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
  all: (storePublicId: string) => ['customers', storePublicId] as const,
  list: (storePublicId: string, query: CustomersQuery) => ['customers', storePublicId, query] as const,
  detail: (storePublicId: string, customerPublicId: string) =>
    ['customer', storePublicId, customerPublicId] as const,
};

export function useCustomers(storePublicId: string, query: CustomersQuery) {
  return useQuery({
    queryKey: customersKeys.list(storePublicId, query),
    queryFn: () => getCustomers(storePublicId, query),
    enabled: Boolean(storePublicId),
  });
}

export function useCustomer(storePublicId: string, customerPublicId: string) {
  return useQuery({
    queryKey: customersKeys.detail(storePublicId, customerPublicId),
    queryFn: () => getCustomerById(storePublicId, customerPublicId),
    enabled: Boolean(storePublicId) && Boolean(customerPublicId),
  });
}

export function useUpdateCustomer(storePublicId: string, customerPublicId: string) {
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
      updateCustomer(storePublicId, customerPublicId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customersKeys.all(storePublicId) });
      queryClient.invalidateQueries({ queryKey: customersKeys.detail(storePublicId, customerPublicId) });
    },
  });
}

export function useCreateCustomer(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      name: string;
      phone?: string;
      email?: string;
      tags?: string[];
      isWholesale?: boolean;
      notes?: string;
    }) => createCustomer(storePublicId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customersKeys.all(storePublicId) });
    },
  });
}

export function useDeleteCustomer(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (customerPublicId: string) => deleteCustomer(storePublicId, customerPublicId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customersKeys.all(storePublicId) });
    },
    onError: toastMutationError,
  });
}

export function useBulkDeleteCustomers(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (customerPublicIds: string[]) => bulkDeleteCustomers(storePublicId, customerPublicIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customersKeys.all(storePublicId) });
    },
    onError: toastMutationError,
  });
}
