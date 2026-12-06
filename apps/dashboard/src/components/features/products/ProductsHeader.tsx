"use client";

import React from "react";
import { Plus } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { CsvActionButton } from "@/components/features/csv/CsvActionButton";
import { Can } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

interface ProductsHeaderProps {
  storePublicId: string;
  onAddProduct?: () => void;
  onImport?: () => void;
  onBulkEdit?: () => void;
}

export function ProductsHeader({
  storePublicId,
  onAddProduct,
  onImport,
}: ProductsHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <h1 className="text-2xl font-heading font-semibold tracking-tight text-foreground">
        Products
      </h1>

      <div className="flex items-center gap-2.5 flex-wrap">
        <CsvActionButton storePublicId={storePublicId} action="history" />
        <CsvActionButton
          storePublicId={storePublicId}
          action="import"
          onClick={onImport}
          className="flex-1 sm:flex-none"
        />

        <Can permission={Permission.PRODUCTS_CREATE}>
          <Button
            type="button"
            size="sm"
            onClick={onAddProduct}
            className="gap-1.5 w-full sm:w-auto"
          >
            <Plus className="size-4" />
            <span>Add product</span>
          </Button>
        </Can>
      </div>
    </div>
  );
}
