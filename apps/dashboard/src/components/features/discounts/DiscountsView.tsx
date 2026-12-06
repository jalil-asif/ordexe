"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { DiscountsHeader } from "./DiscountsHeader";
import { DiscountsToolbar } from "./DiscountsToolbar";
import { DiscountsTable } from "./DiscountsTable";
import { DiscountsFooter } from "./DiscountsFooter";
import {
  DiscountFilterSheet,
  type DiscountFilters,
} from "./DiscountFilterSheet";
import { useDiscounts, useDeleteDiscount } from "@/hooks/use-discounts";
import { useCan } from "@/hooks/use-permissions";
import { useDebounce } from "@/hooks/use-debounce";
import { toast } from "sonner";
import type { Discount } from "@/types/discount";
import { DISCOUNT_FILTER_STATUS } from "@/types/discount";
import { Permission } from "@/lib/permissions";

interface DiscountsViewProps {
  storePublicId: string;
}

export function DiscountsView({ storePublicId }: DiscountsViewProps) {
  const router = useRouter();
  const canDelete = useCan(Permission.DISCOUNTS_DELETE);

  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery.trim(), 300);
  const [filters, setFilters] = useState<DiscountFilters>({
    status: DISCOUNT_FILTER_STATUS.ALL,
    type: DISCOUNT_FILTER_STATUS.ALL,
    applyType: DISCOUNT_FILTER_STATUS.ALL,
  });
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const [pageSize, setPageSize] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);

  const { ALL } = DISCOUNT_FILTER_STATUS;
  const { discounts, totalItems, isLoading, isError } = useDiscounts(storePublicId, {
    search: debouncedSearch || undefined,
    status: filters.status === ALL ? undefined : filters.status,
    type: filters.type === ALL ? undefined : filters.type,
    appliesTo: filters.applyType === ALL ? undefined : filters.applyType,
    page: currentPage,
    limit: pageSize,
  });

  const { mutateAsync: deleteDiscountAsync } = useDeleteDiscount();


  const handleEditDiscount = (disc: Discount) => {
    router.push(`/admin/stores/${storePublicId}/discounts/${disc.publicId}`);
  };

  const handleDeleteSingleDiscount = async (disc: Discount) => {
    try {
      await deleteDiscountAsync({ storePublicId, discountPublicId: disc.publicId });
      toast.success("Discount Deleted", {
        description: `"${disc.title}" has been permanently removed.`,
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete discount";
      toast.error("Deletion Failed", { description: msg });
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <DiscountsHeader storePublicId={storePublicId} />

      {/* Main Table Card Container */}
      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <DiscountsToolbar
          searchQuery={searchQuery}
          onSearchChange={(val) => {
            setSearchQuery(val);
            setCurrentPage(1);
          }}
          filters={filters}
          onOpenFilters={() => setFilterSheetOpen(true)}
        />

        {isError ? (
          <div className="p-8 text-center bg-destructive/5 text-destructive font-medium text-sm">
            Failed to load discounts. Please refresh the page or check your
            connection.
          </div>
        ) : (
          <DiscountsTable
            storePublicId={storePublicId}
            discounts={discounts}
            isLoading={isLoading}
            onEdit={handleEditDiscount}
            onDelete={canDelete ? handleDeleteSingleDiscount : undefined}
          />
        )}

        <DiscountsFooter
          totalCount={totalItems}
          pageSize={pageSize}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Filter Sheet matching screenshot */}
      <DiscountFilterSheet
        open={filterSheetOpen}
        onOpenChange={setFilterSheetOpen}
        filters={filters}
        onFilterChange={(newFilters) => {
          setFilters(newFilters);
          setCurrentPage(1);
        }}
        onClearFilters={() => {
          setFilters({ status: DISCOUNT_FILTER_STATUS.ALL, type: DISCOUNT_FILTER_STATUS.ALL, applyType: DISCOUNT_FILTER_STATUS.ALL });
          setCurrentPage(1);
        }}
      />
    </div>
  );
}
