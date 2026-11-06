"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { CustomersToolbar } from "./CustomersToolbar";
import { CustomersTable } from "./CustomersTable";
import { CustomersFooter } from "./CustomersFooter";
import { CsvImportDialog } from "../csv/CsvImportDialog";
import { useCustomers } from "@/hooks/use-customers";
import { 
  useExportCustomers, 
  useImportCustomers, 
  useDownloadCustomerTemplate 
} from "@/hooks/use-csv";
import {
  useCustomerFilterStore,
  parseCustomerFiltersFromURL,
  serializeCustomerFiltersToURL,
} from "@/store/use-customer-filter-store";
import type { CustomersQuery } from "@ordexe/shared/types/customer";
import { Button } from "@ordexe/ui/components/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { usePlanLimitHandler } from "@/hooks/use-plan-limit-handler";

interface CustomersViewProps {
  storePublicId: string;
}

export function CustomersView({ storePublicId }: CustomersViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();
  const searchParamsRef = useRef(searchParams);
  const [isInitialized, setIsInitialized] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);

  useEffect(() => {
    searchParamsRef.current = searchParams;
  }, [searchParams]);

  const {
    searchQuery,
    isWholesale,
    pageSize,
    currentPage,
    setCurrentPage,
    setAllFilters,
  } = useCustomerFilterStore();

  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);

  useEffect(() => {
    const parsed = parseCustomerFiltersFromURL(searchParams);
    const current = useCustomerFilterStore.getState();

    const isSame =
      current.searchQuery === parsed.searchQuery &&
      current.currentPage === parsed.currentPage &&
      current.pageSize === parsed.pageSize &&
      current.isWholesale === parsed.isWholesale;

    queueMicrotask(() => {
      if (!isSame) {
        setAllFilters(parsed);
        setDebouncedSearch(parsed.searchQuery || "");
      }
      setIsInitialized(true);
    });
  }, [searchParamsString, searchParams, setAllFilters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      if (searchQuery !== debouncedSearch) {
        setCurrentPage(1);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, debouncedSearch, setCurrentPage]);

  useEffect(() => {
    if (!isInitialized) {
      return;
    }

    const queryString = serializeCustomerFiltersToURL({
      searchQuery: debouncedSearch,
      isWholesale,
      currentPage,
      pageSize,
    });

    if (searchParamsRef.current.toString() !== queryString) {
      const newUrl = `${pathname}${queryString ? `?${queryString}` : ""}`;
      router.replace(newUrl, { scroll: false });
    }
  }, [debouncedSearch, isWholesale, currentPage, pageSize, pathname, router, isInitialized]);

  const queryParams: CustomersQuery = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      isWholesale: isWholesale,
      page: currentPage,
      limit: pageSize,
    }),
    [debouncedSearch, isWholesale, currentPage, pageSize],
  );

  const { data, isLoading, isError } = useCustomers(storePublicId, queryParams);
  
  const { mutate: exportCustomers } = useExportCustomers(storePublicId);
  const { mutateAsync: importCustomersAsync, isPending: isImporting } = useImportCustomers(storePublicId);
  const handlePlanLimit = usePlanLimitHandler(storePublicId);

  // The dialog shows the error inline; a plan restriction also offers an upgrade.
  const handleImportFile = async (file: File) => {
    try {
      return await importCustomersAsync(file);
    } catch (error) {
      handlePlanLimit(error);
      throw error;
    }
  };
  const { mutate: downloadTemplate } = useDownloadCustomerTemplate(storePublicId);

  const handleExport = () => {
    exportCustomers(queryParams);
  };

  const handleImport = () => {
    setImportDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Customers</h2>
        </div>
        <Button size="sm" asChild>
          <Link href={`/admin/stores/${storePublicId}/customers/new`}>
            <Plus />
            Add customer
          </Link>
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        <CustomersToolbar storePublicId={storePublicId} onExportClick={handleExport} onImportClick={handleImport} />

        {isError ? (
          <div className="p-8 text-center bg-destructive/5 text-destructive font-medium text-sm">
            Failed to load customers. Please refresh the page or try again
            later.
          </div>
        ) : (
          <CustomersTable
            storePublicId={storePublicId}
            customers={data?.customers}
            isLoading={isLoading}
          />
        )}

        {data?.meta && <CustomersFooter totalCount={data.meta.total} />}
      </div>

      <CsvImportDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        title="Import Customers"
        description="Upload a CSV file to import customers."
        templateFileName="customers-template.csv"
        onDownloadTemplate={() => downloadTemplate()}
        onImport={handleImportFile}
        isPending={isImporting}
      />
    </div>
  );
}
