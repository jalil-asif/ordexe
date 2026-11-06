import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  exportProducts,
  exportOrders,
  exportCustomers,
  importProducts,
  importCustomers,
  downloadProductTemplate,
  downloadCustomerTemplate,
  type CsvImportResult,
} from '@/services/csv.service';
import { ProductsQuery } from '@ordexe/shared/types/product';
import { OrdersQuery } from '@ordexe/shared/types/order';
import { CustomersQuery } from '@ordexe/shared/types/customer';
import { customersKeys } from '@/hooks/use-customers';
import { ApiError } from '@ordexe/shared/lib/https';
import { usePlanLimitHandler } from '@/hooks/use-plan-limit-handler';
import { storefrontSectionsQueryKey } from '@/lib/query-keys';

export function useExportProducts(storePublicId: string) {
  const handlePlanLimit = usePlanLimitHandler(storePublicId);
  return useMutation({
    mutationFn: (query?: ProductsQuery) => exportProducts(storePublicId, query),
    onMutate: () => {
      toast.loading('Exporting products...', { id: 'export-products' });
    },
    onSuccess: () => {
      toast.success('Products exported successfully', { id: 'export-products' });
    },
    onError: (error: ApiError) => {
      if (handlePlanLimit(error)) {
        toast.dismiss('export-products');
        return;
      }
      toast.error(error.message || 'Failed to export products', { id: 'export-products' });
    },
  });
}

export function useExportOrders(storePublicId: string) {
  const handlePlanLimit = usePlanLimitHandler(storePublicId);
  return useMutation({
    mutationFn: (query?: OrdersQuery) => exportOrders(storePublicId, query),
    onMutate: () => {
      toast.loading('Exporting orders...', { id: 'export-orders' });
    },
    onSuccess: () => {
      toast.success('Orders exported successfully', { id: 'export-orders' });
    },
    onError: (error: ApiError) => {
      if (handlePlanLimit(error)) {
        toast.dismiss('export-orders');
        return;
      }
      toast.error(error.message || 'Failed to export orders', { id: 'export-orders' });
    },
  });
}

export function useExportCustomers(storePublicId: string) {
  const handlePlanLimit = usePlanLimitHandler(storePublicId);
  return useMutation({
    mutationFn: (query?: CustomersQuery) => exportCustomers(storePublicId, query),
    onMutate: () => {
      toast.loading('Exporting customers...', { id: 'export-customers' });
    },
    onSuccess: () => {
      toast.success('Customers exported successfully', { id: 'export-customers' });
    },
    onError: (error: ApiError) => {
      if (handlePlanLimit(error)) {
        toast.dismiss('export-customers');
        return;
      }
      toast.error(error.message || 'Failed to export customers', { id: 'export-customers' });
    },
  });
}

export function useImportProducts(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation<CsvImportResult, ApiError, File>({
    mutationFn: (file: File) => importProducts(storePublicId, file),
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ["stores", storePublicId, "products"] });
        // New categories from the file are added to the storefront too.
        queryClient.invalidateQueries({ queryKey: storefrontSectionsQueryKey(storePublicId) });
      }
    },
  });
}

export function useImportCustomers(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation<CsvImportResult, ApiError, File>({
    mutationFn: (file: File) => importCustomers(storePublicId, file),
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: customersKeys.all(storePublicId) });
      }
    },
  });
}

export function useDownloadProductTemplate(storePublicId: string) {
  return useMutation({
    mutationFn: () => downloadProductTemplate(storePublicId),
    onError: (error: ApiError) => {
      toast.error(error.message || 'Failed to download template');
    },
  });
}

export function useDownloadCustomerTemplate(storePublicId: string) {
  return useMutation({
    mutationFn: () => downloadCustomerTemplate(storePublicId),
    onError: (error: ApiError) => {
      toast.error(error.message || 'Failed to download template');
    },
  });
}
