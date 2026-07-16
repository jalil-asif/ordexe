"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CategoryFormHeaderProps {
  storeId: string;
  isEditing?: boolean;
  isSubmitting?: boolean;
}

export function CategoryFormHeader({
  storeId,
  isEditing = false,
  isSubmitting = false,
}: CategoryFormHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <Link href={`/admin/stores/${storeId}/categories`}>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Back to categories"
            className="size-9 cursor-pointer -ml-2"
          >
            <ArrowLeft className="size-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-heading font-semibold">
            {isEditing ? "Edit Category" : "Create Category"}
          </h1>
        </div>
      </div>

      {/* Right: Cancel & Save Buttons */}
      <div className="flex items-center gap-2.5">
        <Link href={`/admin/stores/${storeId}/categories`}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="cursor-pointer"
          >
            Cancel
          </Button>
        </Link>
        <Button
          type="submit"
          size="sm"
          disabled={isSubmitting}
          className="cursor-pointer shadow-sm px-5 font-medium"
        >
          {isSubmitting ? "Saving..." : "Save Category"}
        </Button>
      </div>
    </div>
  );
}
