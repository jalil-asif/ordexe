"use client";

import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { Can } from "@/components/guards/Access";
import { Permission } from "@/lib/permissions";

interface CategoriesHeaderProps {
  storePublicId?: string;
  onAddCategory?: () => void;
}

export function CategoriesHeader({
  storePublicId,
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
        <h1 className="text-2xl font-heading font-semibold">
          Product Categories
        </h1>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap">
        <Can permission={Permission.CATEGORIES_CREATE}>
          {storePublicId ? (
            <Link href={`/admin/stores/${storePublicId}/categories/new`}>
              {addButton}
            </Link>
          ) : (
            addButton
          )}
        </Can>
      </div>
    </div>
  );
}
