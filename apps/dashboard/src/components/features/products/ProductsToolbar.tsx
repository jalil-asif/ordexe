"use client";

import React, { useState } from "react";
import { UpgradeBanner } from "@/components/features/billing/UpgradeBanner";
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
  // A click on a locked Export shows the banner here, not a dialog.
  const [exportLocked, setExportLocked] = useState(false);

  return (
    <div className="bg-card border-b border-border">
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-4">
        {/* Search Input */}
        <ProductsSearch />

        {/* Action Controls */}
        <div className="flex items-center justify-end gap-2 shrink-0">
          <ProductsFilter storePublicId={storePublicId} />
          <ProductsSort />

          <CsvActionButton
            storePublicId={storePublicId}
            action="export"
            onClick={onExportClick}
            onLocked={() => setExportLocked(true)}
          />
        </div>
      </div>

      {exportLocked && (
        <div className="px-4 pb-4">
          <UpgradeBanner storePublicId={storePublicId} feature="csv-export" />
        </div>
      )}
    </div>
  );
}
