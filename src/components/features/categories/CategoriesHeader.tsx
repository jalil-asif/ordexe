"use client";

import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CategoriesHeaderProps {
  storeId?: string;
  onAddCategory?: () => void;
}

export function CategoriesHeader({
  storeId,
  onAddCategory,
}: CategoriesHeaderProps) {
  const addButton = (
    <Button
      type="button"
      size="sm"
      onClick={onAddCategory}
      className="gap-1.5 w-full sm:w-auto cursor-pointer"
    >
      <Plus className="size-4" />
      <span>Add category</span>
    </Button>
  );

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-foreground">
          Product Categories
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Organize your catalog into structured collections for storefront navigation.
        </p>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap">
        {storeId ? (
          <Link href={`/admin/stores/${storeId}/categories/new`}>
            {addButton}
          </Link>
        ) : (
          addButton
        )}
      </div>
    </div>
  );
}
