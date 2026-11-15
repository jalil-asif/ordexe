"use client";

import React from "react";
import { useCategory } from "@/hooks/use-categories";
import { useRedirectWhenMissing } from "@/hooks/use-redirect-when-missing";
import { CategoryFormView } from "./CategoryFormView";
import { Skeleton } from "@ordexe/ui/components/skeleton";

interface CategoryEditViewProps {
  storePublicId: string;
  categoryPublicId: string;
}

export function CategoryEditView({
  storePublicId,
  categoryPublicId,
}: CategoryEditViewProps) {
  const { category, isLoading, isError, error } = useCategory(storePublicId, categoryPublicId);
  const notFound = useRedirectWhenMissing(
    error,
    `/admin/stores/${storePublicId}/categories`,
    "Category",
  );

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 pb-20">
        <div className="flex items-center justify-between gap-4 pb-2">
          <div className="flex items-center gap-3">
            <Skeleton className="size-9 rounded-md" />
            <Skeleton className="h-7 w-40 rounded-md" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-20 rounded-md" />
            <Skeleton className="h-9 w-20 rounded-md" />
          </div>
        </div>

        <Skeleton className="h-6 w-24 rounded-full" />

        <div className="space-y-6">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (notFound) return null;

  if (isError || !category) {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center rounded-2xl border border-destructive/20 bg-destructive/5 text-destructive space-y-2">
        <h3 className="font-heading font-semibold text-base">
          Failed to load category
        </h3>
        <p className="text-xs text-muted-foreground">
          The requested product category could not be found or failed to load.
        </p>
      </div>
    );
  }

  return <CategoryFormView storePublicId={storePublicId} initialData={category} />;
}
