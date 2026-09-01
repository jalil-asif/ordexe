"use client";

import React from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductsSearch } from "./ProductsSearch";
import { ProductsFilter } from "./ProductsFilter";
import { ProductsSort } from "./ProductsSort";

interface ProductsToolbarProps {
  storeId: string;
  onExportClick?: () => void;
}

export function ProductsToolbar({
  storeId,
  onExportClick,
}: ProductsToolbarProps) {
  return (
    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-4 bg-card border-b border-border">
      {/* Search Input */}
      <ProductsSearch />

      {/* Action Controls */}
      <div className="flex items-center justify-end gap-2 shrink-0">
        <ProductsFilter storeId={storeId} />
        <ProductsSort />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onExportClick}
          className="gap-1.5"
        >
          <Download className="size-3.5" />
          <span>Export</span>
        </Button>
      </div>
    </div>
  );
}
