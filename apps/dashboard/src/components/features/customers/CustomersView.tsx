"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { CustomersToolbar } from "./CustomersToolbar";
import { CustomersTable } from "./CustomersTable";
import { CustomersFooter } from "./CustomersFooter";
import { CsvImportDialog } from "../csv/CsvImportDialog";
import { useCustomers } from "@/hooks/use-customers";
import { 
  useExportCsv, 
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
import { Can } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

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
    tags,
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
      current.tags.join(",") === (parsed.tags?.join(",") ?? "");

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
      tags,
      currentPage,
      pageSize,
    });

    if (searchParamsRef.current.toString() !== queryString) {
      const newUrl = `${pathname}${queryString ? `?${queryString}` : ""}`;
      router.replace(newUrl, { scroll: false });
    }
  }, [debouncedSearch, tags, currentPage, pageSize, pathname, router, isInitialized]);

  const queryParams: CustomersQuery = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      tags: tags.length ? tags.join(",") : undefined,
      page: currentPage,
      limit: pageSize,
    }),
    [debouncedSearch, tags, currentPage, pageSize],
  );

  const { data, isLoading, isError } = useCustomers(storePublicId, queryParams);
  
  const { mutate: exportCustomers } = useExportCsv(storePublicId, "customers");
  const { mutate: downloadTemplate } = useDownloadCustomerTemplate(storePublicId);

  const handleExport = () => {
    exportCustomers();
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
        <Can permission={Permission.CUSTOMERS_CREATE}>
          <Button size="sm" asChild>
            <Link href={`/admin/stores/${storePublicId}/customers/new`}>
              <Plus />
              Add customer
            </Link>
          </Button>
        </Can>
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
            customers={data?.data}
            isLoading={isLoading}
          />
        )}

        {data?.meta && <CustomersFooter totalCount={data.meta.totalItems} />}
      </div>

      <CsvImportDialog
        storePublicId={storePublicId}
        type="customers"
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        title="Import Customers"
        description="Upload a CSV file to import customers."
        templateFileName="customers-example.csv"
        onDownloadTemplate={() => downloadTemplate()}
      />
    </div>
  );
}
