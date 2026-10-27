"use client";

import React from "react";
import { ChevronLeft, ChevronRight, ChevronsUpDown } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@ordexe/ui/components/dropdown-menu";

interface CategoriesFooterProps {
  totalCount: number;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  currentPage: number;
  onPageChange: (page: number) => void;
}

const PAGE_SIZES = [10, 25, 50, 100];

export function CategoriesFooter({
  totalCount,
  pageSize,
  onPageSizeChange,
  currentPage,
  onPageChange,
}: CategoriesFooterProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  return (
    <div className="flex items-center justify-between gap-4 p-4 bg-card border-t border-border flex-wrap">
      <div className="text-xs sm:text-sm font-medium text-muted-foreground">
        Total <span className="font-semibold text-foreground">{totalCount}</span>
      </div>

      <div className="flex items-center gap-3">
        {/* Page Size Selector */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="gap-2 cursor-pointer"
            >
              <span>{pageSize}</span>
              <ChevronsUpDown className="size-3.5 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-20">
            {PAGE_SIZES.map((size) => (
              <DropdownMenuItem
                key={size}
                onSelect={() => onPageSizeChange(size)}
                className="cursor-pointer justify-between"
              >
                <span>{size}</span>
                {size === pageSize && <span>✓</span>}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Pagination Controls */}
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={!canPrev}
            onClick={() => onPageChange(currentPage - 1)}
            aria-label="Previous page"
            className="cursor-pointer"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={!canNext}
            onClick={() => onPageChange(currentPage + 1)}
            aria-label="Next page"
            className="cursor-pointer"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
