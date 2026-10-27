"use client";

import { ChevronLeft, ChevronRight, ChevronsUpDown } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@ordexe/ui/components/dropdown-menu";

const PAGE_SIZES = [10, 25, 50, 100];

interface PlatformPaginationFooterProps {
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export function PlatformPaginationFooter({
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
}: PlatformPaginationFooterProps) {
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="flex items-center justify-between gap-4 p-4 bg-card border-t border-border flex-wrap">
      <div className="text-xs sm:text-sm font-medium text-muted-foreground">
        Total <span className="font-semibold text-foreground">{total}</span>
        <span className="ml-2">
          · Page {page} of {totalPages}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2" aria-label="Rows per page">
              <span>{limit}</span>
              <ChevronsUpDown className="size-3.5 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-20">
            {PAGE_SIZES.map((size) => (
              <DropdownMenuItem
                key={size}
                onSelect={() => onLimitChange(size)}
                className="cursor-pointer justify-between"
              >
                <span>{size}</span>
                {size === limit && <span>✓</span>}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
