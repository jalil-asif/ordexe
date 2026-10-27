"use client";

import React from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@ordexe/ui/components/input";
import { Button } from "@ordexe/ui/components/button";
import type { DiscountFilters } from "./DiscountFilterSheet";
import { DISCOUNT_FILTER_STATUS } from "@/types/discount";

interface DiscountsToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  filters: DiscountFilters;
  onOpenFilters: () => void;
}

export function DiscountsToolbar({
  searchQuery,
  onSearchChange,
  filters,
  onOpenFilters,
}: DiscountsToolbarProps) {
  // Count active filters
  const activeFiltersCount =
    (filters.status !== DISCOUNT_FILTER_STATUS.ALL ? 1 : 0) +
    (filters.type !== DISCOUNT_FILTER_STATUS.ALL ? 1 : 0) +
    (filters.applyType !== DISCOUNT_FILTER_STATUS.ALL ? 1 : 0);

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 bg-card border-b border-border">
      {/* Search Input on Left */}
      <div className="flex items-center gap-2.5 flex-1 w-full sm:w-auto">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by discount code, name"
            className="pl-9 w-full h-10 text-sm"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={onOpenFilters}
          className="h-10 gap-2 px-3.5 shrink-0 cursor-pointer ms-auto"
        >
          <SlidersHorizontal className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filters</span>
          {activeFiltersCount > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
              {activeFiltersCount}
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}
