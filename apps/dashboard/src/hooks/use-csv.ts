import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  exportCsv,
  getCsvExportDownload,
  getCsvExports,
  getCsvImport,
  getCsvImportDownload,
  getCsvImports,
  startCsvImport,
  uploadCsvImport,
  downloadProductTemplate,
  downloadCustomerTemplate,
  type CsvExportType,
  type CsvImport,
  type CsvImportStart,
  type CsvImportType,
} from '@/services/csv.service';
import { customersKeys } from '@/hooks/use-customers';
import { ApiError } from '@ordexe/shared/lib/https';
import { usePlanLimitHandler } from '@/hooks/use-plan-limit-handler';
import { storefrontSectionsQueryKey } from '@/lib/query-keys';

/** How often the history page asks again while something waits or runs. */
const HISTORY_POLL_MS = 5000;

const isRunning = (rows: { status: string }[] | undefined) =>
  rows?.some((row) => row.status === 'waiting' || row.status === 'processing') ?? false;

const csvImportsKey = (storePublicId: string) => ['csv-imports', storePublicId, 'list'] as const;
const csvExportsKey = (storePublicId: string) => ['csv-exports', storePublicId] as const;

/** The store's imports of the last 7 days, newest first. */
export function useCsvImports(storePublicId: string) {
  return useQuery({
    queryKey: csvImportsKey(storePublicId),
    queryFn: () => getCsvImports(storePublicId),
    // Imports and exports change elsewhere: ask again on every visit.
    staleTime: 0,
    refetchInterval: (query) => (isRunning(query.state.data?.data) ? HISTORY_POLL_MS : false),
  });
}

/** The store's exports of the last 7 days, newest first; admins only. */
export function useCsvExports(storePublicId: string, enabled: boolean) {
  return useQuery({
    queryKey: csvExportsKey(storePublicId),
    queryFn: () => getCsvExports(storePublicId),
    enabled,
    staleTime: 0,
    refetchInterval: (query) => (isRunning(query.state.data?.data) ? HISTORY_POLL_MS : false),
  });
}

/** Downloads a completed export through its signed link (served as an attachment). */
export function useDownloadCsvExport(storePublicId: string) {
  return useMutation({
    mutationFn: (exportId: string) => getCsvExportDownload(storePublicId, exportId),
    onSuccess: ({ url }) => window.location.assign(url),
    onError: (error: ApiError) => {
      toast.error(error.message || 'Failed to download the export');
    },
  });
}

/** Downloads an import's uploaded file through its signed link. */
export function useDownloadCsvImport(storePublicId: string) {
  return useMutation({
    mutationFn: (importId: string) => getCsvImportDownload(storePublicId, importId),
    onSuccess: ({ url }) => window.location.assign(url),
    onError: (error: ApiError) => {
      toast.error(error.message || 'Failed to download the file');
    },
  });
}

/** Queues the export; the download link comes by email (10 an hour, then 429). */
export function useExportCsv(storePublicId: string, type: CsvExportType) {
  const handlePlanLimit = usePlanLimitHandler(storePublicId);
  const id = `export-${type}`;
  return useMutation({
    mutationFn: () => exportCsv(storePublicId, type),
    onMutate: () => {
      toast.loading(`Starting the ${type} export...`, { id });
    },
    onSuccess: ({ message }) => {
      toast.success(message, {
        id,
        description: 'You can also download it from Imports & exports.',
      });
    },
    onError: (error: ApiError) => {
      if (handlePlanLimit(error)) {
        toast.dismiss(id);
        return;
      }
      toast.error(error.message || `Failed to export ${type}`, { id });
    },
  });
}

const csvImportKey = (storePublicId: string, importId: string | null) =>
  ['csv-imports', storePublicId, importId] as const;

/** How often a running import is asked about. */
const IMPORT_POLL_MS = 2000;

/** Uploads the file as a draft; a plan without CSV import also offers an upgrade. */
export function useUploadCsvImport(storePublicId: string, type: CsvImportType) {
  const queryClient = useQueryClient();
  const handlePlanLimit = usePlanLimitHandler(storePublicId);
  return useMutation<CsvImport, ApiError, File>({
    mutationFn: (file) => uploadCsvImport(storePublicId, type, file),
    onSuccess: (data) => {
      queryClient.setQueryData(csvImportKey(storePublicId, data.publicId), data);
    },
    onError: (error) => {
      handlePlanLimit(error);
    },
  });
}

/**
 * An import, asked again while it waits or runs. Once it completes, the
 * products or customers it added are fetched again.
 */
export function useCsvImport(storePublicId: string, importId: string | null) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: csvImportKey(storePublicId, importId),
    queryFn: async () => {
      const data = await getCsvImport(storePublicId, importId as string);
      if (data.status === 'completed' && data.type === 'products') {
        queryClient.invalidateQueries({ queryKey: ['stores', storePublicId, 'products'] });
        // New categories from the file are added to the storefront too.
        queryClient.invalidateQueries({ queryKey: storefrontSectionsQueryKey(storePublicId) });
      }
      if (data.status === 'completed' && data.type === 'customers') {
        queryClient.invalidateQueries({ queryKey: customersKeys.all(storePublicId) });
      }
      return data;
    },
    enabled: Boolean(importId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === 'waiting' || status === 'processing' ? IMPORT_POLL_MS : false;
    },
  });
}

export function useStartCsvImport(storePublicId: string) {
  const queryClient = useQueryClient();
  return useMutation<CsvImport, ApiError, CsvImportStart & { importId: string }>({
    mutationFn: ({ importId, ...body }) => startCsvImport(storePublicId, importId, body),
    onSuccess: (data) => {
      queryClient.setQueryData(csvImportKey(storePublicId, data.publicId), data);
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
