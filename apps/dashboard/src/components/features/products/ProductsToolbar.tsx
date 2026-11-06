"use client";

import React from "react";
import { CsvActionButton } from "@/components/features/csv/CsvActionButton";
import { ProductsSearch } from "./ProductsSearch";
import { ProductsFilter } from "./ProductsFilter";
import { ProductsSort } from "./ProductsSort";

interface ProductsToolbarProps {
  storePublicId: string;
  onExportClick?: () => void;
}

export function ProductsToolbar({
  storePublicId,
  onExportClick,
}: ProductsToolbarProps) {
  return (
    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-4 bg-card border-b border-border">
      {/* Search Input */}
      <ProductsSearch />

      {/* Action Controls */}
      <div className="flex items-center justify-end gap-2 shrink-0">
        <ProductsFilter storePublicId={storePublicId} />
        <ProductsSort />

        <CsvActionButton storePublicId={storePublicId} action="export" onClick={onExportClick} />
      </div>
    </div>
  );
}
