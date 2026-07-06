"use client";

import React from "react";
import { Search, Filter, ArrowUpDown, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface ProductsToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onFilterClick?: () => void;
  onSortClick?: () => void;
  onExportClick?: () => void;
}

export function ProductsToolbar({
  searchQuery,
  onSearchChange,
  onFilterClick,
  onSortClick,
  onExportClick,
}: ProductsToolbarProps) {
  return (
    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-4 bg-card border-b border-border">
      {/* Search Input */}
      <div className="relative flex-1 min-w-0">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
        <Input
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by product, variant names or SKU"
          className="pl-9 w-full"
        />
      </div>

      {/* Action Controls */}
      <div className="flex items-center justify-end gap-2 shrink-0">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onFilterClick}
          aria-label="Filter products"
        >
          <Filter className="size-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onSortClick}
          aria-label="Sort products"
        >
          <ArrowUpDown className="size-4" />
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onExportClick}
          className="gap-1.5"
        >
          <Upload className="size-3.5" />
          <span>Export</span>
        </Button>
      </div>
    </div>
  );
}
