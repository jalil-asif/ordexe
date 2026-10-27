"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { OrdersToolbar } from "./OrdersToolbar";
import { OrdersTable } from "./OrdersTable";
import { useOrders } from "@/hooks/use-orders";
import {
  useOrderFilterStore,
  parseOrderFiltersFromURL,
  serializeOrderFiltersToURL,
} from "@/store/use-order-filter-store";
import { OrdersFooter } from "./OrdersFooter";
import type { OrdersQuery, OrderStatus, PaymentStatus } from "@ordexe/shared/types/order";
import { Button } from "@ordexe/ui/components/button";
import { Plus } from "lucide-react";
import Link from "next/link";

import { useExportOrders } from "@/hooks/use-csv";

interface OrdersViewProps {
  storeId: string;
}

export function OrdersView({ storeId }: OrdersViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();
  const searchParamsRef = useRef(searchParams);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    searchParamsRef.current = searchParams;
  }, [searchParams]);

  const {
    searchQuery,
    selectedStatus,
    selectedPaymentStatus,
    pageSize,
    currentPage,
    setCurrentPage,
    setAllFilters,
  } = useOrderFilterStore();

  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);

  useEffect(() => {
    const parsed = parseOrderFiltersFromURL(searchParams);
    const current = useOrderFilterStore.getState();

    const isSame =
      current.searchQuery === parsed.searchQuery &&
      current.currentPage === parsed.currentPage &&
      current.pageSize === parsed.pageSize &&
      current.selectedStatus.join(",") ===
        (parsed.selectedStatus?.join(",") || "") &&
      current.selectedPaymentStatus.join(",") ===
        (parsed.selectedPaymentStatus?.join(",") || "");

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

    const queryString = serializeOrderFiltersToURL({
      searchQuery: debouncedSearch,
      selectedStatus,
      selectedPaymentStatus,
      currentPage,
      pageSize,
    });

    if (searchParamsRef.current.toString() !== queryString) {
      const newUrl = `${pathname}${queryString ? `?${queryString}` : ""}`;
      router.replace(newUrl, { scroll: false });
    }
  }, [
    debouncedSearch,
    selectedStatus,
    selectedPaymentStatus,
    currentPage,
    pageSize,
    pathname,
    router,
    isInitialized,
  ]);

  const queryParams: OrdersQuery = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      status: selectedStatus.length
        ? (selectedStatus[0] as OrderStatus)
        : undefined,
      paymentStatus: selectedPaymentStatus.length
        ? (selectedPaymentStatus[0] as PaymentStatus)
        : undefined,
      page: currentPage,
      limit: pageSize,
    }),
    [
      debouncedSearch,
      selectedStatus,
      selectedPaymentStatus,
      currentPage,
      pageSize,
    ],
  );

  const { data, isLoading, isError } = useOrders(storeId, queryParams);
  const { mutate: exportOrders } = useExportOrders(storeId);

  const handleExport = () => {
    exportOrders(queryParams);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Orders</h2>
        </div>
        <Button size="sm" asChild>
          <Link href={`/admin/stores/${storeId}/orders/new`}>
            <Plus />
            Create order
          </Link>
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <OrdersToolbar storeId={storeId} onExportClick={handleExport} />

        {isError ? (
          <div className="p-8 text-center bg-destructive/5 text-destructive font-medium text-sm">
            Failed to load orders. Please refresh the page or try again later.
          </div>
        ) : (
          <OrdersTable
            storeId={storeId}
            orders={data?.orders}
            isLoading={isLoading}
          />
        )}

        {data?.meta && <OrdersFooter totalCount={data.meta.total} />}
      </div>
    </div>
  );
}
