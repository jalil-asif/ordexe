"use client";

import React from "react";
import { Plus, Upload, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProductsHeaderProps {
  onAddProduct?: () => void;
  onImport?: () => void;
  onBulkEdit?: () => void;
}

export function ProductsHeader({
  onAddProduct,
  onImport,
  onBulkEdit,
}: ProductsHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-foreground">
        Products
      </h1>

      <div className="flex items-center gap-2.5 flex-wrap">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onImport}
          className="flex-1 sm:flex-none"
        >
          <Upload className="size-3.5 mr-1.5" />
          <span>Import</span>
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onBulkEdit}
          className="flex-1 sm:flex-none"
        >
          <Edit3 className="size-3.5 mr-1.5" />
          <span>Bulk edit</span>
        </Button>

        <Button
          type="button"
          size="sm"
          onClick={onAddProduct}
          className="gap-1.5 w-full sm:w-auto"
        >
          <Plus className="size-4" />
          <span>Add product</span>
        </Button>
      </div>
    </div>
  );
}
