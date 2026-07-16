"use client";

import React from "react";
import { useCategory } from "@/hooks/use-categories";
import { CategoryFormView } from "./CategoryFormView";
import { Skeleton } from "@/components/ui/skeleton";

interface CategoryEditViewProps {
  storeId: string;
  categoryId: string;
}

export function CategoryEditView({
  storeId,
  categoryId,
}: CategoryEditViewProps) {
  const { category, isLoading, isError } = useCategory(storeId, categoryId);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 pb-20">
        <div className="flex items-center justify-between gap-4 pb-2 border-b border-border/60">
          <div className="flex items-center gap-3">
            <Skeleton className="size-9 rounded-md" />
            <div>
              <Skeleton className="h-7 w-48 rounded-md" />
              <Skeleton className="h-3 w-64 rounded-md mt-1" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-20 rounded-md" />
            <Skeleton className="h-9 w-28 rounded-md" />
          </div>
        </div>

        <div className="space-y-6">
          <Skeleton className="h-80 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !category) {
    return (
      <div className="max-w-5xl mx-auto p-8 text-center rounded-2xl border border-destructive/20 bg-destructive/5 text-destructive space-y-2">
        <h3 className="font-heading font-semibold text-base">
          Failed to load category
        </h3>
        <p className="text-xs text-muted-foreground">
          The requested product category could not be found or failed to load.
        </p>
      </div>
    );
  }

  return <CategoryFormView storeId={storeId} initialData={category} />;
}
