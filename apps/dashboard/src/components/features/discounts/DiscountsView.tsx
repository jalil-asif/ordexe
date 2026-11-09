"use client";

import React, { useState, useMemo } from "react";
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
import { useStoreAccess } from "@/hooks/use-store-access";
import { toast } from "sonner";
import type { Discount } from "@/types/discount";
import { DISCOUNT_FILTER_STATUS } from "@/types/discount";
import moment from "moment";

interface DiscountsViewProps {
  storePublicId: string;
}

export function DiscountsView({ storePublicId }: DiscountsViewProps) {
  const router = useRouter();
  const { discounts, isLoading, isError } = useDiscounts(storePublicId);
  const { canDelete } = useStoreAccess(storePublicId);

  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<DiscountFilters>({
    status: DISCOUNT_FILTER_STATUS.ALL,
    type: DISCOUNT_FILTER_STATUS.ALL,
    applyType: DISCOUNT_FILTER_STATUS.ALL,
  });
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const [pageSize, setPageSize] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);

  const { mutateAsync: deleteDiscountAsync } = useDeleteDiscount();

  const filteredDiscounts = useMemo(() => {
    const now = moment();

    const result = discounts.filter((d) => {
      const startDate = moment(d.startDate);
      const endDate = d.endDate ? moment(d.endDate) : null;
      const isCurActive =
        d.isActive &&
        startDate.isSameOrBefore(now) &&
        (!d.hasEndDate || !endDate || endDate.isSameOrAfter(now));

      // Status filter
      if (filters.status === DISCOUNT_FILTER_STATUS.ACTIVE) {
        if (!isCurActive) return false;
      } else if (filters.status === DISCOUNT_FILTER_STATUS.INACTIVE) {
        if (isCurActive) return false;
      }

      // Type filter
      if (filters.type !== DISCOUNT_FILTER_STATUS.ALL && d.type !== filters.type) {
        return false;
      }

      // Apply type filter
      if (filters.applyType !== DISCOUNT_FILTER_STATUS.ALL && d.appliesTo !== filters.applyType) {
        return false;
      }

      // Search query filter (by discount code, title)
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      const matchTitle = d.title.toLowerCase().includes(q);
      const matchCode = d.code?.toLowerCase().includes(q) ?? false;
      return matchTitle || matchCode;
    });

    return result;
  }, [discounts, searchQuery, filters]);

  // Paginate discounts
  const paginatedDiscounts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredDiscounts.slice(start, start + pageSize);
  }, [filteredDiscounts, currentPage, pageSize]);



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
            discounts={paginatedDiscounts}
            isLoading={isLoading}
            onEdit={handleEditDiscount}
            onDelete={canDelete ? handleDeleteSingleDiscount : undefined}
          />
        )}

        <DiscountsFooter
          totalCount={filteredDiscounts.length}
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
