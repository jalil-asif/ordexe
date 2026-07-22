"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { CustomersToolbar } from "./CustomersToolbar";
import { CustomersTable } from "./CustomersTable";
import { CustomersFooter } from "./CustomersFooter";
import { useCustomers } from "@/hooks/use-customers";
import {
  useCustomerFilterStore,
  parseCustomerFiltersFromURL,
  serializeCustomerFiltersToURL,
} from "@/store/use-customer-filter-store";
import type { CustomersQuery } from "@/types/customer";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";

interface CustomersViewProps {
  storeId: string;
}

export function CustomersView({ storeId }: CustomersViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();
  const searchParamsRef = useRef(searchParams);
  const isInitialMount = useRef(true);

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

    if (!isSame) {
      queueMicrotask(() => {
        setAllFilters(parsed);
        setDebouncedSearch(parsed.searchQuery || "");
      });
    }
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
    if (isInitialMount.current) {
      isInitialMount.current = false;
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
  }, [debouncedSearch, isWholesale, currentPage, pageSize, pathname, router]);

  const queryParams: CustomersQuery = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      isWholesale: isWholesale,
      page: currentPage,
      limit: pageSize,
    }),
    [debouncedSearch, isWholesale, currentPage, pageSize],
  );

  const { data, isLoading, isError } = useCustomers(storeId, queryParams);

  // const handleExport = () => {
  // Export functionality
  // };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Customers</h2>
        </div>
        <Button size="sm" asChild>
          <Link href={`/admin/stores/${storeId}/customers/new`}>
            <Plus />
            Add customer
          </Link>
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        <CustomersToolbar />

        {isError ? (
          <div className="p-8 text-center bg-destructive/5 text-destructive font-medium text-sm">
            Failed to load customers. Please refresh the page or try again
            later.
          </div>
        ) : (
          <CustomersTable
            storeId={storeId}
            customers={data?.customers}
            isLoading={isLoading}
          />
        )}

        {data?.meta && <CustomersFooter totalCount={data.meta.total} />}
      </div>
    </div>
  );
}
